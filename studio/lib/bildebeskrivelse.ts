import type {AgentActionPath, AgentActionPathSegment, SanityClient} from '@sanity/client'
import type {Path} from 'sanity'

// Sanitys innebygde bildebeskrivelse skriver alltid engelsk, og den virker ikke
// på bilder som ligger i en liste. Transform med egen instruks gjør begge deler.

export const BILDEBESKRIVELSE =
  'Skriv én kort setning på norsk bokmål, slik den skal stå som alternativ tekst. Ikke begynn med «Bildet viser» eller «Et bilde av». Ikke gjett navn, følelser eller relasjoner. Beskriv bare det som faktisk synes: personer, sted, lys og handling.'

export type BildeMaal = {path: AgentActionPath}

function erObjekt(verdi: unknown): verdi is Record<string, unknown> {
  return typeof verdi === 'object' && verdi !== null
}

function harBilde(verdi: Record<string, unknown>) {
  return erObjekt(verdi.asset) && typeof verdi.asset._ref === 'string'
}

// Finner bilder uten tekst, og husker stien med _key slik at riktig bilde i lista treffes.
export function finnBilderUtenBeskrivelse(verdi: unknown, sti: AgentActionPath = []): BildeMaal[] {
  if (Array.isArray(verdi)) {
    return verdi.flatMap((ledd) => {
      if (!erObjekt(ledd) || typeof ledd._key !== 'string') return []
      return finnBilderUtenBeskrivelse(ledd, [...sti, {_key: ledd._key}])
    })
  }
  if (!erObjekt(verdi)) return []

  const treff: BildeMaal[] = []
  const alt = typeof verdi.alt === 'string' ? verdi.alt.trim() : ''
  if (verdi._type === 'bilde' && harBilde(verdi) && !alt) {
    treff.push({path: [...sti, 'alt']})
  }

  for (const [nokkel, barn] of Object.entries(verdi)) {
    if (nokkel.startsWith('_')) continue
    treff.push(...finnBilderUtenBeskrivelse(barn, [...sti, nokkel]))
  }
  return treff
}

export function stiTilBilde(path: Path, key: string): AgentActionPath {
  const sti: AgentActionPathSegment[] = []
  for (const ledd of path) {
    if (typeof ledd === 'string') {
      sti.push(ledd)
      continue
    }
    if (typeof ledd === 'object' && ledd && '_key' in ledd && typeof ledd._key === 'string') {
      sti.push({_key: ledd._key})
      continue
    }
    throw new Error('Kan ikke foreslå beskrivelse for dette feltet')
  }
  return [...sti, {_key: key}, 'alt']
}

// Ett kall per bilde. Flere mål i samme kall slås sammen til felles forelder,
// og da mister hvert bilde sin egen bildebeskrivelse.
export async function foreslaaBeskrivelser(
  client: SanityClient,
  args: {
    schemaId: string
    documentId: string
    maal: BildeMaal[]
    onFremdrift?: (ferdig: number, totalt: number) => void
  },
): Promise<void> {
  const {schemaId, documentId, maal, onFremdrift} = args
  for (let i = 0; i < maal.length; i++) {
    await client.agent.action.transform({
      schemaId,
      documentId,
      instruction: BILDEBESKRIVELSE,
      target: {
        path: maal[i].path,
        operation: {type: 'image-description'},
        instruction: BILDEBESKRIVELSE,
      },
    })
    onFremdrift?.(i + 1, maal.length)
  }
}

export function feilmelding(feil: unknown): string {
  if (feil && typeof feil === 'object' && 'message' in feil && typeof feil.message === 'string') {
    return feil.message
  }
  return 'Noe gikk galt'
}
