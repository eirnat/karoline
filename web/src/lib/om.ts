// Karolines egne ord på Om meg. Studio kan overstyre intro (ingress),
// de sentrerte blokkene (tekst) og portrett (bilde) når feltene er fylt ut.
export const om = {
  etikett: 'Mennesket bak kameraet',
  tittel: ['Fotograf', 'Karoline Rage'],
  intro: [
    'Hei! Så kjekt at du har tatt turen innom. Kanskje lurer du på hvem som skjuler seg bak alle disse fotografiene og det store kamerahuset?',
    'Jeg heter Karoline Rage og har drevet som fotograf siden 2011. Jeg fikk mitt første kamera som 15-åring og forelsket meg i kameraets evne til å dokumentere og formidle det jeg så. Ett år senere fotograferte jeg mitt første bryllup, og resten er historie.',
  ],
  litt: {
    etikett: 'Litt om meg',
    tittel: 'En sprudlende rogalending',
    avsnitt: [
      'Kort fortalt er jeg kjent for å være en sprudlende rogalending som elsker å dokumentere livets små og store øyeblikk. Gjerne ute i vill natur, dersom det lar seg gjøre. Naturen er en av mine største inspirasjonskilder, og her tilbringer jeg så mye tid som mulig når jeg ikke fotograferer, redigerer bilder eller jobber som kommunikasjonsrådgiver.',
      'Gjennom fotograferingen får jeg møte mange fine mennesker og ta en liten del i livene deres. Det er noe helt spesielt med å få komme tett på andre mennesker og dokumentere historiene, øyeblikkene og kjærligheten som utspiller seg.',
    ],
  },
  metode: {
    etikett: 'Min tilnærming',
    innledning: 'Det er her jeg trives aller best.',
    sitat: ['Midt i det ekte,', 'nære og ærlige.'],
    avsnitt: [
      'Som fotograf er jeg opptatt av å skape en trygg og avslappet atmosfære der dere kan senke skuldrene og være dere selv. Jeg guider dere når det trengs, men gir også rom for at de naturlige og spontane øyeblikkene får utspille seg.',
      'Jeg ønsker å skape bilder som tar dere tilbake i tid og vekker følelser dere nesten hadde glemt. Bilder som ikke bare viser hvordan dagen så ut, men også hvordan den føltes. Slik kan øyeblikkene få leve videre i generasjoner.',
    ],
  },
  sted: {
    etikett: 'Bryllupsfotograf på Vestlandet',
    sitat: ['Fra fjord til fjell.', 'Og gjerne litt lenger.'],
    avsnitt: [
      'Jeg holder til i Bergen og fotograferer bryllup på hele Vestlandet, fra Bergen og Hardanger til Stavanger og resten av Jæren. Jeg reiser også gjerne lenger, og elsker å få oppleve nye steder.',
    ],
  },
  omtalerTittel: 'Fine ord',
  googleAnmeldelser: 'https://maps.app.goo.gl/o1H2ky63h99cJft78',
  avslutning: 'Fortell meg gjerne litt om dere og hva dere planlegger. Jeg gleder meg til å bli bedre kjent med dere!',
}

export function avsnittFraTekst(tekst: string) {
  const deler = tekst
    .split(/\n+/)
    .map((linje) => linje.trim())
    .filter(Boolean)
  return deler.length ? deler : [tekst.trim()]
}
