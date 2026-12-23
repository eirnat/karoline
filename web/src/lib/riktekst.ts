// Gjør Sanity-tekst om til HTML, også bilder som ligger inne i teksten.
import {escapeHTML, toHTML} from '@portabletext/to-html'
import {bildeUrl, fokusPunkt, forholdFra, harBilde, srcset, tone} from './bilde'
import type {Bilde} from './typer'

function tryggLqip(lqip?: string) {
  if (!lqip?.startsWith('data:image/')) return ''
  if (/["'()\\\s]/.test(lqip)) return ''
  return lqip
}

function bildeTilHtml(bilde: Bilde, nr: number) {
  if (!bilde) return ''
  const alt = escapeHTML(bilde.alt || '')
  const tekst = bilde.bildetekst ? `<figcaption>${escapeHTML(bilde.bildetekst)}</figcaption>` : ''
  const ar = forholdFra(bilde, 3 / 2)
  if (!harBilde(bilde)) {
    if (!alt && !bilde.bildetekst) return ''
    return `<figure class="brodtekst__bilde"><div class="brodtekst__ramme" style="aspect-ratio:${ar};background:${tone(nr)}" role="img"${alt ? ` aria-label="${alt}"` : ''}></div>${tekst}</figure>`
  }
  const bredder = [480, 800, 1200, 1600]
  const src = escapeHTML(bildeUrl(bilde, 1200))
  const sett = escapeHTML(srcset(bilde, bredder))
  const lqip = tryggLqip(bilde.lqip)
  const fokus = fokusPunkt(bilde)
  const bakgrunn = lqip ? `background-image:url(${lqip});background-size:cover;background-position:${fokus};` : ''
  const hoyde = Math.round(1200 / ar)
  return `<figure class="brodtekst__bilde"><div class="brodtekst__ramme" style="aspect-ratio:${ar};${bakgrunn}"><img src="${src}" srcset="${sett}" sizes="(max-width: 768px) 100vw, 720px" alt="${alt}" loading="lazy" decoding="async" width="1200" height="${hoyde}" style="object-position:${fokus}" /></div>${tekst}</figure>`
}

export function tekstTilHtml(verdi: unknown) {
  if (!Array.isArray(verdi) || verdi.length === 0) return ''
  let bildeNr = 0
  return toHTML(verdi, {
    components: {
      types: {
        bilde: ({value}) => bildeTilHtml(value as Bilde, bildeNr++),
      },
    },
  })
}
