import {useCallback, useEffect, useMemo, useState} from 'react'
import {
  getDraftId,
  set,
  unset,
  useClient,
  useDataset,
  useFormValue,
  useProjectId,
  useWorkspaceSchemaId,
  type ArrayOfObjectsInputProps,
} from 'sanity'
import {Badge, Box, Button, Card, Checkbox, Flex, Stack, Text, TextInput} from '@sanity/ui'
import {useToast} from '@sanity/ui/toast'
import {StarFilledIcon} from '@sanity/icons/StarFilled'
import {StarIcon} from '@sanity/icons/Star'
import {HomeIcon} from '@sanity/icons/Home'
import {ThLargeIcon} from '@sanity/icons/ThLarge'
import {ThListIcon} from '@sanity/icons/ThList'
import {CropIcon} from '@sanity/icons/Crop'
import {SparklesIcon} from '@sanity/icons/Sparkles'
import {feilmelding, foreslaaBeskrivelser, stiTilBilde} from '../lib/bildebeskrivelse'

// Hurtigredigering av bildetekster: bytt mellom Sanitys vanlige rutenett og en liste
// der beskrivelse, bildetekst, galleri og forside kan settes uten å åpne hvert bilde.

type Bilde = {
  _key: string
  _type: 'bilde'
  asset?: {_ref: string}
  alt?: string
  bildetekst?: string
  favoritt?: boolean
  forside?: boolean
}

const MODUS_NOKKEL = 'karoline-bilder-modus'
const GULL = '#B7791F'

function lesModus(): 'rutenett' | 'liste' {
  try {
    return window.localStorage.getItem(MODUS_NOKKEL) === 'liste' ? 'liste' : 'rutenett'
  } catch {
    return 'rutenett'
  }
}

function miniatyrUrl(ref: string | undefined, projectId: string, dataset: string) {
  // image-<id>-<bredde>x<høyde>-<format>  →  cdn-adresse med beskjæring
  if (!ref) return null
  const [, id, dim, format] = ref.split('-')
  if (!id || !dim || !format) return null
  return `https://cdn.sanity.io/images/${projectId}/${dataset}/${id}-${dim}.${format}?w=160&h=120&fit=crop&auto=format`
}

export function BilderInput(props: ArrayOfObjectsInputProps) {
  const {value, onChange, onItemOpen, path, renderDefault, readOnly} = props
  const bilder = (value || []) as Bilde[]
  const projectId = useProjectId()
  const dataset = useDataset()
  const schemaId = useWorkspaceSchemaId()
  const dokumentId = useFormValue(['_id'])
  const client = useClient({apiVersion: 'vX'})
  const toast = useToast()

  const [modus, setModus] = useState<'rutenett' | 'liste'>('rutenett')
  const [bareMangler, setBareMangler] = useState(false)
  const [jobber, setJobber] = useState<string | null>(null)
  const [fremdrift, setFremdrift] = useState<{ferdig: number; totalt: number} | null>(null)
  useEffect(() => setModus(lesModus()), [])

  const velgModus = useCallback((m: 'rutenett' | 'liste') => {
    setModus(m)
    try {
      window.localStorage.setItem(MODUS_NOKKEL, m)
    } catch {
      // nettleseren tillater ikke lagring – valget gjelder bare denne gangen
    }
  }, [])

  const antallFavoritter = bilder.filter((b) => b.favoritt).length
  const antallForside = bilder.filter((b) => b.forside).length
  const antallMangler = bilder.filter((b) => b.asset && !b.alt?.trim()).length

  const skrivFelt = useCallback(
    (key: string, felt: 'alt' | 'bildetekst', tekst: string) => {
      const ren = tekst.trim()
      onChange(ren ? set(ren, [{_key: key}, felt]) : unset([{_key: key}, felt]))
    },
    [onChange],
  )

  const byttValg = useCallback(
    (key: string, felt: 'favoritt' | 'forside', naa: boolean | undefined) => {
      // Tar bildet av forsiden: plassen fjernes, så det havner bakerst hvis det hukes av igjen.
      if (felt === 'forside' && naa) {
        onChange([set(false, [{_key: key}, 'forside']), unset([{_key: key}, 'forsidePlass'])])
        return
      }
      onChange(set(!naa, [{_key: key}, felt]))
    },
    [onChange],
  )

  const foreslaa = useCallback(
    async (maal: {path: ReturnType<typeof stiTilBilde>}[], merke: string) => {
      const id = typeof dokumentId === 'string' ? getDraftId(dokumentId) : ''
      if (!id) {
        toast.push({status: 'error', title: 'Bildet er ikke lagret ennå'})
        return
      }
      setJobber(merke)
      setFremdrift({ferdig: 0, totalt: maal.length})
      let skrevet = 0
      try {
        await foreslaaBeskrivelser(client, {
          schemaId,
          documentId: id,
          maal,
          onFremdrift: (ferdig, totalt) => {
            skrevet = ferdig
            setFremdrift({ferdig, totalt})
          },
        })
        toast.push({
          status: 'success',
          title: maal.length === 1 ? 'La inn én beskrivelse' : `La inn ${maal.length} beskrivelser`,
        })
      } catch (feil) {
        const ekstra = skrevet > 0 ? ` ${skrevet} ble skrevet før feilen.` : ''
        toast.push({
          status: 'error',
          title: 'Kunne ikke foreslå beskrivelse',
          description: `${feilmelding(feil)}${ekstra}`,
        })
      } finally {
        setJobber(null)
        setFremdrift(null)
      }
    },
    [client, dokumentId, schemaId, toast],
  )

  const foreslaaEn = useCallback(
    (key: string) => foreslaa([{path: stiTilBilde(path, key)}], key),
    [foreslaa, path],
  )

  const foreslaaManglende = useCallback(() => {
    const maal = bilder
      .filter((b) => b.asset && !b.alt?.trim())
      .map((b) => ({path: stiTilBilde(path, b._key)}))
    if (maal.length === 0) return
    return foreslaa(maal, 'alle')
  }, [bilder, foreslaa, path])

  const synlige = useMemo(
    () =>
      bilder
        .map((b, i) => ({b, nr: i + 1}))
        .filter(({b}) => !bareMangler || (b.asset && !b.alt?.trim())),
    [bilder, bareMangler],
  )

  return (
    <Stack gap={3}>
      <Flex align="center" justify="space-between" gap={3} wrap="wrap">
        <Flex align="center" gap={2} wrap="wrap">
          <Text size={1} muted>
            {bilder.length} bilder
          </Text>
          <Badge tone="caution" padding={2} style={{background: '#F4ECDD', color: '#6B4A10'}}>
            ★ {antallFavoritter} {antallFavoritter === 1 ? 'favoritt' : 'favoritter'} i galleriet
          </Badge>
          <Badge tone="primary" padding={2}>
            {antallForside} på forsiden
          </Badge>
          {antallMangler > 0 ? (
            <Badge tone="caution" padding={2}>
              {antallMangler} mangler bildebeskrivelse
            </Badge>
          ) : bilder.length > 0 ? (
            <Badge tone="positive" padding={2}>
              Alle bildene har beskrivelse
            </Badge>
          ) : null}
          {antallMangler > 0 ? (
            <Button
              icon={SparklesIcon}
              text={
                jobber === 'alle' && fremdrift
                  ? `${fremdrift.ferdig} av ${fremdrift.totalt}`
                  : 'Foreslå beskrivelser'
              }
              mode="ghost"
              tone="primary"
              fontSize={1}
              padding={2}
              disabled={Boolean(readOnly) || jobber !== null}
              loading={jobber === 'alle'}
              onClick={() => void foreslaaManglende()}
            />
          ) : null}
        </Flex>
        <Flex gap={1}>
          <Button
            icon={ThLargeIcon}
            text="Rutenett"
            mode={modus === 'rutenett' ? 'default' : 'ghost'}
            tone={modus === 'rutenett' ? 'primary' : 'default'}
            onClick={() => velgModus('rutenett')}
            aria-pressed={modus === 'rutenett'}
            fontSize={1}
            padding={2}
          />
          <Button
            icon={ThListIcon}
            text="Liste"
            mode={modus === 'liste' ? 'default' : 'ghost'}
            tone={modus === 'liste' ? 'primary' : 'default'}
            onClick={() => velgModus('liste')}
            aria-pressed={modus === 'liste'}
            fontSize={1}
            padding={2}
          />
        </Flex>
      </Flex>

      {modus === 'rutenett' ? (
        renderDefault(props)
      ) : (
        <Stack gap={2}>
          <Flex align="center" gap={2} as="label" style={{cursor: 'pointer'}}>
            <Checkbox checked={bareMangler} onChange={() => setBareMangler((v) => !v)} />
            <Text size={1}>Vis bare de som mangler beskrivelse</Text>
          </Flex>

          <Card border radius={2} overflow="hidden">
            {synlige.length === 0 ? (
              <Box padding={4}>
                <Text size={1} align="center" muted>
                  {bilder.length === 0
                    ? 'Ingen bilder ennå. Bytt til Rutenett for å dra inn bilder.'
                    : 'Ingen bilder mangler beskrivelse. Bra jobbet!'}
                </Text>
              </Box>
            ) : (
              synlige.map(({b, nr}) => (
                <BildeRad
                  key={b._key}
                  bilde={b}
                  nr={nr}
                  miniatyr={miniatyrUrl(b.asset?._ref, projectId, dataset)}
                  readOnly={Boolean(readOnly)}
                  foreslaar={jobber === b._key}
                  kanForeslaa={jobber === null}
                  onSkriv={skrivFelt}
                  onValg={byttValg}
                  onForeslaa={() => void foreslaaEn(b._key)}
                  onFokus={() => onItemOpen([...path, {_key: b._key}])}
                />
              ))
            )}
          </Card>
          <Text size={1} muted>
            Skriv rett i feltene – Tab hopper til neste. Teksten lagres når du går ut av feltet. «Foreslå»
            skriver et utkast på norsk som du kan rette. Bytt til Rutenett for å laste opp flere bilder.
          </Text>
        </Stack>
      )}
    </Stack>
  )
}

type RadProps = {
  bilde: Bilde
  nr: number
  miniatyr: string | null
  readOnly: boolean
  foreslaar: boolean
  kanForeslaa: boolean
  onSkriv: (key: string, felt: 'alt' | 'bildetekst', tekst: string) => void
  onValg: (key: string, felt: 'favoritt' | 'forside', naa: boolean | undefined) => void
  onForeslaa: () => void
  onFokus: () => void
}

function BildeRad({
  bilde,
  nr,
  miniatyr,
  readOnly,
  foreslaar,
  kanForeslaa,
  onSkriv,
  onValg,
  onForeslaa,
  onFokus,
}: RadProps) {
  const [alt, setAlt] = useState(bilde.alt || '')
  const [tekst, setTekst] = useState(bilde.bildetekst || '')

  // Hold feltene i takt hvis noen andre endrer bildet samtidig
  useEffect(() => setAlt(bilde.alt || ''), [bilde.alt])
  useEffect(() => setTekst(bilde.bildetekst || ''), [bilde.bildetekst])

  const mangler = Boolean(bilde.asset) && !alt.trim()

  return (
    <Card
      padding={2}
      borderBottom
      tone={mangler ? 'caution' : 'default'}
      style={{display: 'grid', gridTemplateColumns: '72px 28px minmax(0, 1.4fr) minmax(0, 1fr) auto auto', gap: 12, alignItems: 'center'}}
    >
      <Box
        style={{
          width: 72,
          height: 54,
          borderRadius: 4,
          background: '#ddd',
          overflow: 'hidden',
          outline: bilde.favoritt ? `3px solid ${GULL}` : undefined,
          outlineOffset: -3,
        }}
      >
        {miniatyr ? (
          <img src={miniatyr} alt="" style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}} />
        ) : null}
      </Box>
      <Text size={1} muted>
        {nr}
      </Text>
      <Stack gap={1}>
        <Flex gap={1} align="center">
          <Box flex={1}>
            <TextInput
              value={alt}
              placeholder="Hva viser bildet? Én setning."
              aria-label={`Bildebeskrivelse for bilde ${nr}`}
              readOnly={readOnly}
              onChange={(e) => setAlt(e.currentTarget.value)}
              onBlur={() => alt !== (bilde.alt || '') && onSkriv(bilde._key, 'alt', alt)}
              onKeyDown={(e) => e.key === 'Enter' && onSkriv(bilde._key, 'alt', alt)}
              fontSize={1}
            />
          </Box>
          {bilde.asset ? (
            <Button
              icon={SparklesIcon}
              text="Foreslå"
              mode="bleed"
              fontSize={1}
              padding={2}
              loading={foreslaar}
              disabled={readOnly || !kanForeslaa}
              onClick={onForeslaa}
            />
          ) : null}
        </Flex>
        {mangler ? (
          <Text size={0} style={{color: '#7A4300'}}>
            Mangler beskrivelse
          </Text>
        ) : null}
      </Stack>
      <TextInput
        value={tekst}
        placeholder="Bildetekst (valgfritt)"
        aria-label={`Bildetekst for bilde ${nr}`}
        readOnly={readOnly}
        onChange={(e) => setTekst(e.currentTarget.value)}
        onBlur={() => tekst !== (bilde.bildetekst || '') && onSkriv(bilde._key, 'bildetekst', tekst)}
        onKeyDown={(e) => e.key === 'Enter' && onSkriv(bilde._key, 'bildetekst', tekst)}
        fontSize={1}
      />
      <Flex>
        <Button
          mode="bleed"
          padding={3}
          disabled={readOnly}
          icon={bilde.favoritt ? <StarFilledIcon style={{color: GULL}} /> : <StarIcon />}
          aria-pressed={Boolean(bilde.favoritt)}
          aria-label={bilde.favoritt ? `Fjern fra galleriet: bilde ${nr}` : `Vis i galleriet: bilde ${nr}`}
          onClick={() => onValg(bilde._key, 'favoritt', bilde.favoritt)}
        />
        <Button
          mode={bilde.forside ? 'default' : 'bleed'}
          padding={3}
          disabled={readOnly}
          icon={HomeIcon}
          aria-pressed={Boolean(bilde.forside)}
          aria-label={bilde.forside ? `Fjern fra forsiden: bilde ${nr}` : `Vis på forsiden: bilde ${nr}`}
          onClick={() => onValg(bilde._key, 'forside', bilde.forside)}
        />
      </Flex>
      <Button mode="bleed" icon={CropIcon} text="Fokuspunkt" fontSize={1} padding={2} onClick={onFokus} />
    </Card>
  )
}
