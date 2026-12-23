// Tekstene på prissidene. Bildene til familie ligger i public/priser/.
// Bryllupsbildene hentes fra Sanity når siden bygges.

export type PrisBildeFil = {
  src: string
  alt: string
  width: number
  height: number
}

export const familiePris = {
  etikett: 'Lifestyle & familiefotografering',
  tittel: 'Bilder av livet, akkurat slik det er',
  intro: [
    'Naturlige, levende og tidløse familiebilder med et øye for det ekte, nære og spontane.',
    'Under fotograferingen følger vi barnas tempo og gir rom for lek, latter, nysgjerrighet og små pauser underveis. Jeg ønsker å dokumentere personlighetene, sjarmen, energien og alle de fine øyeblikkene som kjennetegner livet akkurat nå.',
    'Det trenger ikke være perfekt eller oppstilt – det fineste er ofte det som oppstår helt naturlig.',
  ],
  andreTittel: 'En fotografering på deres premisser',
  andreAvsnitt: [
    'Enten dere ønsker å forevige ettåringen, søsken eller hele familien, tilpasser vi fotograferingen etter deres ønsker og behov. Vi kan fotografere hjemme hos dere, ute i naturen eller kombinere de to.',
  ],
  pris: '6 000 – 7 000 kr',
  prisUnder: 'inkl. mva',
  prisInnledning: 'Fotograferingen tilpasses dere:',
  punkter: [
    'Ettårsfotografering',
    'Barne- og søskenfotografering',
    'Familiefotografering',
    'Lifestylefotografering hjemme',
    'Fotografering ute i naturen.',
  ],
  prisFot: 'Prisen avhenger av fotograferingens omfang og deres ønsker.',
  avslutningTittel: 'La oss ta vare på denne tiden',
  avslutningTekst:
    'Fortell meg litt om dere og hva dere ønsker å forevige, så finner vi sammen en løsning som passer for dere.',
  bilder: {
    hoyre: {
      src: '/priser/familiebilde1.jpg',
      alt: 'Mor og barn ved vannkanten, barnet strekker hånden mot vannet',
      width: 682,
      height: 1024,
    },
    venstre: {
      src: '/priser/familiebilde2.jpg',
      alt: 'Familie samlet i sofaen, den eldste sitter på skuldrene til far',
      width: 682,
      height: 1024,
    },
    bunn: {
      src: '/priser/familiebilde3.jpg',
      alt: 'Barnas føtter i sandaler på gresset',
      width: 1024,
      height: 682,
    },
  },
}

export const bryllupPris = {
  etikett: 'Bryllupsfotografering',
  tittel: 'Naturlige, levende og tidløse bryllupsbilder',
  intro: [
    'Naturlige, levende og tidløse bryllupsbilder med et øye for det ekte, nære og spontane.',
    'Med erfaring fra godt over 100 bryllup er jeg opptatt av å skape en trygg og avslappet atmosfære der dere kan senke skuldrene, være dere selv og nyte dagen. Jeg dokumenterer de store følelsene, de små detaljene og alt det fine som skjer imellom.',
  ],
  andreTittel: 'Ulike pakker tilpasset dagen deres',
  andreAvsnitt: [
    'Enten dere ønsker å forevige hele bryllupsdagen eller bare deler av den, tilbyr jeg ulike fotopakker tilpasset deres ønsker og behov.',
    'Alle pakkene inkluderer en planleggingssamtale hvor vi blir bedre kjent og går gjennom deres ønsker for dagen. Bildene blir levert i et nettgalleri hvor dere kan laste ned bildene i høy oppløsning.',
    'Jeg holder til i Bergen og fotograferer bryllup i Hardanger, Stavanger, på Jæren og resten av Vestlandet, og reiser gjerne lenger.',
  ],
  pris: 'Fra 27 000 til 40 000 kr',
  prisUnder: 'inkl. mva · 2027',
  prisInnledning: 'Bryllupspakkene:',
  punkter: [
    'Heldagsfotografering (ca. 10 timer): 40 000 kr',
    'Halvdagsfotografering (ca. 6 timer): 32 500 kr',
    'Vielse og portretter: 27 000 kr',
  ],
  prisFot:
    'Alle priser er inkludert mva. Eventuelle reise- og overnattingskostnader kommer i tillegg. Ved heldagsfotografering får dere vanligvis mellom 400 og 600 bilder.',
  avslutningTittel: 'Skal dere gifte dere?',
  avslutningTekst:
    'Fortell meg om dagen deres – hvor, når og hva som betyr mest for dere. Så sjekker jeg om datoen er ledig.',
}
