import {useCallback, useEffect, useState} from 'react'
import {useClient, useDataset, useProjectId} from 'sanity'
import {Box, Button, Card, Flex, Spinner, Stack, Text} from '@sanity/ui'
import {useToast} from '@sanity/ui/toast'
import {ArrowDownIcon} from '@sanity/icons/ArrowDown'
import {ArrowUpIcon} from '@sanity/icons/ArrowUp'
import {DragHandleIcon} from '@sanity/icons/DragHandle'
import {RefreshIcon} from '@sanity/icons/Refresh'

// Bildene som er huket av for forsiden, på tvers av oppdrag. Rekkefølgen lagres
// som et tall på hvert bilde, så karusellen kan følge den uten en egen liste.

type BildeRad = {
  _key?: string
  alt?: string
  forsidePlass?: number
  ref?: string
}

type Dokument = {
  _id: string
  _type: string
  navn?: string
  dato?: string
  iKarusell?: boolean
  bilder?: BildeRad[]
  omslag?: BildeRad | null
}

type Slot = {
  dokumentId: string
  nokkel: string
  felt: 'bilder' | 'omslag'
}

type Rad = {
  id: string
  kilde: string
  alt: string
  ref: string
  forsidePlass?: number
  reserve: number
  slotter: Slot[]
}

const SPORRING = `*[
  _id in ["loseBilder", "drafts.loseBilder"] ||
  (_type == "story" && (count(bilder[forside == true && defined(asset)]) > 0 || (iKarusell == true && defined(forsidebilde.asset))))
]{
  _id, _type, navn, dato, iKarusell,
  "bilder": bilder[forside == true && defined(asset)]{
    _key, alt, forsidePlass, "ref": asset._ref
  },
  "omslag": forsidebilde{_key, alt, forsidePlass, "ref": asset._ref}
}`

function publisertId(id: string) {
  return id.replace(/^drafts\./, '')
}

function bildeSti(nokkel: string) {
  const trygg = nokkel.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
  return `bilder[_key=="${trygg}"].forsidePlass`
}

function miniatyr(ref: string, projectId: string, dataset: string) {
  const [, id, dim, format] = ref.split('-')
  if (!id || !dim || !format) return null
  return `https://cdn.sanity.io/images/${projectId}/${dataset}/${id}-${dim}.${format}?w=240&h=160&fit=crop&auto=format`
}

function foretrekkUtkast(docs: Dokument[]) {
  const valgt = new Map<string, Dokument>()
  for (const dok of docs) {
    const base = publisertId(dok._id)
    const har = valgt.get(base)
    if (!har || dok._id.startsWith('drafts.')) valgt.set(base, dok)
  }
  return [...valgt.values()]
}

function byggRader(docs: Dokument[]): Rad[] {
  const valgt = foretrekkUtkast(docs)
  const lose = valgt.find((d) => publisertId(d._id) === 'loseBilder')
  const historier = valgt
    .filter((d) => d._type === 'story')
    .sort((a, b) => (b.dato || '').localeCompare(a.dato || ''))

  const rader: Rad[] = []
  let reserve = 0

  const legg = (dok: Dokument, bilde: BildeRad, felt: 'bilder' | 'omslag', kilde: string) => {
    if (!bilde.ref) return
    const nokkel = bilde._key || 'omslag'
    rader.push({
      id: `${publisertId(dok._id)}:${felt}:${nokkel}`,
      kilde,
      alt: bilde.alt?.trim() || 'Uten beskrivelse',
      ref: bilde.ref,
      forsidePlass: typeof bilde.forsidePlass === 'number' ? bilde.forsidePlass : undefined,
      reserve: reserve++,
      slotter: [{dokumentId: dok._id, nokkel, felt}],
    })
  }

  for (const bilde of lose?.bilder ?? []) legg(lose!, bilde, 'bilder', 'Løse bilder')
  for (const dok of historier) {
    const kilde = dok.navn?.trim() || 'Oppdrag'
    for (const bilde of dok.bilder ?? []) legg(dok, bilde, 'bilder', kilde)
  }
  for (const dok of historier) {
    if (!dok.iKarusell || !dok.omslag?.ref) continue
    legg(dok, dok.omslag, 'omslag', dok.navn?.trim() || 'Oppdrag')
  }

  const med = rader
    .filter((r) => r.forsidePlass !== undefined)
    .sort((a, b) => a.forsidePlass! - b.forsidePlass! || a.reserve - b.reserve)
  const uten = rader.filter((r) => r.forsidePlass === undefined)
  const unike: Rad[] = []
  for (const rad of [...med, ...uten]) {
    const finnes = unike.find((r) => r.ref === rad.ref)
    if (finnes) {
      finnes.slotter.push(...rad.slotter)
      continue
    }
    unike.push({...rad, slotter: [...rad.slotter]})
  }
  return unike
}

function flyttRad(rader: Rad[], fraId: string, tilId: string) {
  if (fraId === tilId) return rader
  const fra = rader.findIndex((r) => r.id === fraId)
  const til = rader.findIndex((r) => r.id === tilId)
  if (fra < 0 || til < 0) return rader
  const neste = [...rader]
  const [flyttet] = neste.splice(fra, 1)
  neste.splice(til, 0, flyttet)
  return neste
}

export function ForsideRekkefolge() {
  const client = useClient({apiVersion: '2026-11-26'})
  const projectId = useProjectId()
  const dataset = useDataset()
  const toast = useToast()
  const [rader, setRader] = useState<Rad[] | null>(null)
  const [lagret, setLagret] = useState('')
  const [lagrer, setLagrer] = useState(false)
  const [draId, setDraId] = useState<string | null>(null)
  const [maalId, setMaalId] = useState<string | null>(null)

  const hent = useCallback(async () => {
    const docs = await client.fetch<Dokument[]>(SPORRING, {}, {perspective: 'raw'})
    const neste = byggRader(docs)
    setRader(neste)
    setLagret(neste.map((r) => r.id).join('|'))
  }, [client])

  useEffect(() => {
    let aktiv = true
    hent().catch((feil: unknown) => {
      if (!aktiv) return
      setRader([])
      toast.push({
        status: 'error',
        title: 'Kunne ikke hente forsidebildene',
        description: feil instanceof Error ? feil.message : 'Noe gikk galt',
      })
    })
    return () => {
      aktiv = false
    }
  }, [hent, toast])

  const sorter = useCallback((fraId: string, tilId: string) => {
    setRader((prev) => (prev ? flyttRad(prev, fraId, tilId) : prev))
  }, [])

  const steg = useCallback((id: string, delta: number) => {
    setRader((prev) => {
      if (!prev) return prev
      const i = prev.findIndex((r) => r.id === id)
      const j = i + delta
      if (i < 0 || j < 0 || j >= prev.length) return prev
      return flyttRad(prev, id, prev[j].id)
    })
  }, [])

  const lagre = useCallback(async () => {
    if (!rader) return
    setLagrer(true)
    try {
      const baser = new Set<string>()
      for (const rad of rader) {
        for (const slot of rad.slotter) baser.add(publisertId(slot.dokumentId))
      }
      const ids = [...baser].flatMap((id) => [id, `drafts.${id}`])
      const docs = await client.fetch<{_id: string; nokler?: string[]; harOmslag?: boolean}[]>(
        `*[_id in $ids]{_id, "nokler": bilder[]._key, "harOmslag": defined(forsidebilde.asset)}`,
        {ids},
        {perspective: 'raw'},
      )
      const endringer = new Map<string, Record<string, number>>()
      rader.forEach((rad, index) => {
        const plass = index + 1
        for (const slot of rad.slotter) {
          const base = publisertId(slot.dokumentId)
          for (const dok of docs) {
            if (publisertId(dok._id) !== base) continue
            const treffer = slot.felt === 'omslag' ? dok.harOmslag : (dok.nokler ?? []).includes(slot.nokkel)
            if (!treffer) continue
            const sti = slot.felt === 'omslag' ? 'forsidebilde.forsidePlass' : bildeSti(slot.nokkel)
            const felt = endringer.get(dok._id) ?? {}
            felt[sti] = plass
            endringer.set(dok._id, felt)
          }
        }
      })
      if (endringer.size === 0) throw new Error('Fant ikke bildene som skulle oppdateres')
      let tx = client.transaction()
      for (const [id, felt] of endringer) tx = tx.patch(id, (p) => p.set(felt))
      await tx.commit()
      toast.push({status: 'success', title: 'Rekkefølgen er lagret'})
      await hent()
    } catch (feil) {
      toast.push({
        status: 'error',
        title: 'Kunne ikke lagre rekkefølgen',
        description: feil instanceof Error ? feil.message : 'Noe gikk galt',
      })
    } finally {
      setLagrer(false)
    }
  }, [client, hent, rader, toast])

  if (!rader) {
    return (
      <Box padding={5}>
        <Spinner muted />
      </Box>
    )
  }

  const urort = rader.map((r) => r.id).join('|') === lagret

  return (
    <Box padding={4}>
      <Stack gap={4}>
        <Flex align="center" justify="space-between" gap={3}>
          <Text size={1} muted>
            Dra bildene, eller bruk pilene. Karusellen viser dem i denne rekkefølgen. Et nytt bilde legger seg bakerst til du lagrer på nytt.
          </Text>
          <Flex gap={2} align="center">
            <Button
              icon={RefreshIcon}
              mode="bleed"
              text="Oppdater"
              disabled={lagrer || !urort}
              onClick={() =>
                void hent().catch((feil: unknown) => {
                  toast.push({
                    status: 'error',
                    title: 'Kunne ikke hente forsidebildene',
                    description: feil instanceof Error ? feil.message : 'Noe gikk galt',
                  })
                })
              }
            />
            <Button
              text={lagrer ? 'Lagrer…' : 'Lagre rekkefølgen'}
              tone="primary"
              disabled={urort || lagrer || rader.length === 0}
              onClick={() => void lagre()}
            />
          </Flex>
        </Flex>
        {rader.length === 0 ? (
          <Text size={1}>
            Ingen bilder er huket av for forsiden ennå. Bruk hus-knappen på et bilde i et oppdrag eller under Løse bilder.
          </Text>
        ) : (
          <Stack gap={2}>
            {rader.map((rad, index) => (
              <Card
                key={rad.id}
                padding={2}
                radius={2}
                shadow={1}
                tone={maalId === rad.id && draId && draId !== rad.id ? 'primary' : 'default'}
                onDragOver={(event) => {
                  event.preventDefault()
                  if (maalId !== rad.id) setMaalId(rad.id)
                }}
                onDrop={(event) => {
                  event.preventDefault()
                  const fra = event.dataTransfer.getData('text/plain') || draId
                  if (fra) sorter(fra, rad.id)
                  setDraId(null)
                  setMaalId(null)
                }}
              >
                <Flex align="center" gap={3}>
                  <Button
                    icon={DragHandleIcon}
                    mode="bleed"
                    padding={2}
                    draggable
                    aria-label={`Dra ${rad.kilde}`}
                    onDragStart={(event) => {
                      event.dataTransfer.effectAllowed = 'move'
                      event.dataTransfer.setData('text/plain', rad.id)
                      setDraId(rad.id)
                    }}
                    onDragEnd={() => {
                      setDraId(null)
                      setMaalId(null)
                    }}
                  />
                  <Text size={1} muted style={{width: 24, textAlign: 'right'}}>
                    {index + 1}
                  </Text>
                  {miniatyr(rad.ref, projectId, dataset) ? (
                    <img
                      src={miniatyr(rad.ref, projectId, dataset)!}
                      alt=""
                      draggable={false}
                      width={88}
                      height={64}
                      style={{width: 88, height: 64, objectFit: 'cover', borderRadius: 2, flex: 'none'}}
                    />
                  ) : (
                    <Box style={{width: 88, height: 64, background: '#eee', flex: 'none'}} />
                  )}
                  <Stack gap={2} flex={1}>
                    <Text size={1} weight="medium">
                      {rad.kilde}
                    </Text>
                    <Text size={1} muted>
                      {rad.alt}
                    </Text>
                  </Stack>
                  <Button
                    icon={ArrowUpIcon}
                    mode="bleed"
                    padding={3}
                    disabled={index === 0 || lagrer}
                    aria-label={`Flytt opp: ${rad.kilde}`}
                    onClick={() => steg(rad.id, -1)}
                  />
                  <Button
                    icon={ArrowDownIcon}
                    mode="bleed"
                    padding={3}
                    disabled={index === rader.length - 1 || lagrer}
                    aria-label={`Flytt ned: ${rad.kilde}`}
                    onClick={() => steg(rad.id, 1)}
                  />
                </Flex>
              </Card>
            ))}
          </Stack>
        )}
      </Stack>
    </Box>
  )
}
