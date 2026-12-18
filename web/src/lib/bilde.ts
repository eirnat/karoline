import {createImageUrlBuilder} from '@sanity/image-url'
import {sanityConfig} from './sanity'
import type {Bilde} from './typer'

const builder = createImageUrlBuilder(sanityConfig)

export function harBilde(b: Bilde | undefined): b is NonNullable<Bilde> & {asset: {_ref: string}} {
  return Boolean(b && b.asset && b.asset._ref)
}

// Én URL. Med både bredde og høyde beskjæres bildet rundt fokuspunktet Karoline satte.
export function bildeUrl(b: Bilde, bredde: number, forhold?: number, filnavn?: string) {
  if (!harBilde(b)) return ''
  let u = builder.image(b).width(bredde).auto('format').quality(80)
  if (forhold) u = u.height(Math.round(bredde / forhold)).fit('crop')
  if (filnavn) u = u.vanityName(filnavn)
  return u.url()
}

export function srcset(b: Bilde, bredder: number[], forhold?: number, filnavn?: string) {
  return bredder.map((w) => `${bildeUrl(b, w, forhold, filnavn)} ${w}w`).join(', ')
}

// Faste nøytrale toner som vises når et bilde mangler, slik som i skissene
const TONER = ['#8d7b6c', '#927a5c', '#7a6858', '#a08b76', '#6e5d50', '#9a8674']
export const tone = (i: number) => TONER[((i % TONER.length) + TONER.length) % TONER.length]

type Utsnitt = {top?: number; bottom?: number; left?: number; right?: number}

function erUtsnitt(crop: unknown): crop is Utsnitt {
  return Boolean(crop) && typeof crop === 'object'
}

// Forholdet slik bildet faktisk vises. Utsnitt satt i Studio tas med,
// så rammen matcher filen og ingenting kuttes i oppsettet.
export function visningsforhold(b: Bilde, reserve = 1.5) {
  const ar = b?.dim?.aspectRatio
  if (!ar) return reserve
  if (!erUtsnitt(b?.crop)) return ar
  const bredde = 1 - (b.crop.left || 0) - (b.crop.right || 0)
  const hoyde = 1 - (b.crop.top || 0) - (b.crop.bottom || 0)
  if (bredde <= 0.05 || hoyde <= 0.05) return ar
  return (ar * bredde) / hoyde
}

export function forholdFra(b: Bilde, reserve = 1.5) {
  return visningsforhold(b, reserve)
}

// Ansattbilder uten ekte bildefil skjules på forsiden og i bunnteksten.
export function visAnsatt(k: {slug?: string; bilde?: Bilde; reservebilde?: Bilde}) {
  if (k.slug !== 'ansattbilder') return true
  return harBilde(k.bilde ?? null) || harBilde(k.reservebilde ?? null)
}
