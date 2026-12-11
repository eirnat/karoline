// Én gammel adresse, for eksempel /post/lyra-og-stian.
// Samme regel brukes når viderekoblingene skrives i web/scripts/redirects.mjs.

const MONSTER = /^\/(?:[A-Za-z0-9][A-Za-z0-9._~-]*)(?:\/[A-Za-z0-9][A-Za-z0-9._~-]*)*\/?$/

export const GAMMEL_ADRESSE_FEIL =
  'Må være én adresse som starter med /, for eksempel /post/lyra-og-stian. Uten mellomrom, spørretegn eller annet nettsted.'

export function gammelAdresseFeil(verdi) {
  if (verdi == null || verdi === '') return ''
  const tekst = String(verdi)
  if (tekst !== tekst.trim() || !MONSTER.test(tekst)) return GAMMEL_ADRESSE_FEIL
  return ''
}

// Tom streng når adressen ikke kan brukes. Skråstrek på slutten tas bort.
export function normaliserGammelAdresse(verdi) {
  if (gammelAdresseFeil(verdi)) return ''
  const sti = String(verdi).replace(/\/$/, '')
  return sti === '' ? '' : sti
}
