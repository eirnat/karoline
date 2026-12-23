// Tekstene på prissidene. Bildene ligger i public/priser/.
// Sanity kan overstyre feltene når dokumentene er publisert.

import {harBilde} from './bilde'
import type {Bilde} from './typer'

export type PrisBildeFil = {
  src: string
  alt: string
  width: number
  height: number
}

export type SeoFelt = {tittel?: string; beskrivelse?: string}

function tekst(verdi: unknown, reserve: string) {
  return typeof verdi === 'string' && verdi.trim() ? verdi : reserve
}

function tekster(verdi: unknown, reserve: string[]) {
  if (!Array.isArray(verdi)) return reserve
  const rene = verdi.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
  return rene.length ? rene : reserve
}

function blokker(
  verdi: unknown,
  reserve: {tittel: string; avsnitt: string[]}[],
) {
  if (!Array.isArray(verdi) || !verdi.length) return reserve
  return verdi.map((rad, i) => {
    const r = (rad ?? {}) as {tittel?: string; avsnitt?: string[]}
    const fallback = reserve[i]
    return {
      tittel: tekst(r.tittel, fallback?.tittel ?? ''),
      avsnitt: tekster(r.avsnitt, fallback?.avsnitt ?? []),
    }
  })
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

export type BryllupPakke = {
  tittel: string
  pris: string
  avsnitt: string[]
  cta: boolean
  mork: boolean
  speil: boolean
  bilde: PrisBildeFil
  sanityBilde?: Bilde
}

export const bryllupPris = {
  etikett: 'Bryllupsfotografering',
  tittel: 'Priser og bryllupspakker',
  ingress: 'Bilder som tar dere tilbake til dagen',
  intro: [
    'En bryllupsdag går fort. Det er mange mennesker, store følelser og små øyeblikk som utspiller seg, ofte uten at dere selv får med dere alt.',
    'Som bryllupsfotograf ønsker jeg at dere skal kunne senke skuldrene, være til stede og nyte dagen sammen med menneskene dere er glade i. Jeg tar vare på øyeblikkene underveis.',
    'Med erfaring fra godt over 100 bryllup vet jeg hvor mye god planlegging, trygghet og rom for spontanitet har å si. Enten dere ønsker å dokumentere hele dagen eller bare deler av den, har jeg ulike fotopakker dere kan velge mellom.',
  ],
  cta: 'Sjekk om datoen deres er ledig',
  pakker: [
    {
      tittel: 'Heldagsfotografering',
      pris: '10 timer | 40 000 kr',
      avsnitt: [
        'For dere som ønsker å bevare historien om hele bryllupsdagen.',
        'Jeg følger dere fra forberedelsene hos frisøren morgenen til festen er godt i gang på kvelden. Fra forventningene tidlig på dagen til vielsen, portrettene, talene, latteren og de spontane øyeblikkene rundt middagsbordet.',
        'Med heldagsfotografering får jeg også muligheten til å dokumentere alt det fine som skjer imellom. De små detaljene, gjestene deres og øyeblikkene dere kanskje ikke selv fikk med dere.',
        'Ved booking av heldagsfotografering får dere også 20 % rabatt på forlovelsesfotografering.',
      ],
      cta: true,
      mork: true,
      speil: false,
      bilde: {
        src: '/priser/bryllupbilde1.jpg',
        alt: 'Brudeparet skjærer bryllupskaken, bruden ler og brudgommen vinker',
        width: 682,
        height: 1024,
      },
    },
    {
      tittel: 'Halvdagsfotografering',
      pris: '6 timer | 32 500 kr',
      avsnitt: [
        'For dere som ønsker å dokumentere forberedelsene og de store øyeblikkene frem til bryllupsfesten.',
        'Jeg er gjerne med fra frisøren, gjennom vielsen og til vi har tatt bryllupsportrettene. Noen velger også å droppe bilder fra forberedelsene og vil heller ha et par timer fotografering fra middagen. Vi planlegger timene sammen, slik at vi får mest mulig ut av tiden og dokumentert det som betyr mest for dere.',
      ],
      cta: true,
      mork: false,
      speil: true,
      bilde: {
        src: '/priser/bryllupbilde2.jpg',
        alt: 'To kvinner ved vinduet i morgenlys, den ene i hvit kåpe med et glass i hånden',
        width: 682,
        height: 1024,
      },
    },
    {
      tittel: 'Vielse og portretter',
      pris: '27 000 kr',
      avsnitt: [
        'For dere som ønsker å forevige øyeblikket dere sier ja til hverandre, og få naturlige og personlige portretter som nygifte.',
        'Jeg dokumenterer vielsen og stemningen rundt den, før vi sammen finner fine omgivelser for bryllupsportrettene. Det viktigste for meg er at bildene gjenspeiler hvem dere er, og at fotograferingen blir en fin del av dagen.',
      ],
      cta: true,
      mork: true,
      speil: false,
      bilde: {
        src: '/priser/bryllupbilde3.jpg',
        alt: 'Brudeparet i sanddynene, han løfter henne mens hun holder buketten',
        width: 682,
        height: 1024,
      },
    },
    {
      tittel: 'Forlovelsesfotografering',
      pris: '6 000 kr',
      avsnitt: [
        'En fin anledning til å bli bedre kjent før bryllupet, bli litt tryggere foran kameraet og samtidig få fine bilder av dere to.',
        'Vi finner et sted som passer dere, gjerne ute i naturen, og setter av tid til en avslappet fotografering uten forventninger om stive eller oppstilte poseringer.',
        'Bildene kan blant annet brukes til invitasjoner, bryllupsnettsiden eller som et fint minne fra tiden som forlovet. Eller bare som en dokumentasjon av dere to som kjærester.',
      ],
      cta: false,
      mork: false,
      speil: true,
      bilde: {
        src: '/priser/bryllupbilde4.jpg',
        alt: 'Par som holder rundt hverandre i en gressmark i kveldslys',
        width: 682,
        height: 1024,
      },
    },
  ] satisfies BryllupPakke[],
  inkludertTittel: 'Dette er inkludert i alle bryllupspakkene',
  inkludert: [
    {
      tittel: 'En god planleggingssamtale',
      avsnitt: [
        'I forkant av bryllupet setter vi av litt over en time til å bli bedre kjent og gå gjennom planene for dagen. Vi snakker om ønsker, behov, tidsplan og aktuelle steder for fotografering.',
        'Etter å ha fotografert godt over 100 bryllup har jeg samlet mange erfaringer, tips og triks som jeg deler med dere.',
      ],
    },
    {
      tittel: 'En trygg og avslappet fotografering',
      avsnitt: [
        'På selve bryllupsdagen er jeg litt som en flue på veggen. Jeg følger med på det som skjer, fanger stemningen og de naturlige øyeblikkene, samtidig som jeg guider dere når det er behov for det.',
        'Dere trenger verken å være vant til å stå foran kameraet eller vite hvordan dere skal posere. Det tar vi sammen.',
      ],
    },
  ],
  praktiskTittel: 'Praktisk informasjon',
  praktisk: [
    {
      tittel: 'Ekstra timer',
      avsnitt: [
        'Ønsker dere at jeg blir litt lenger? Fotograferingen kan utvides etter avtale for 2 500 kr per ekstra time.',
      ],
    },
    {
      tittel: 'Reise og overnatting',
      avsnitt: [
        'Jeg har base i Bergen og fotograferer bryllup på hele Vestlandet, blant annet i Hardanger, Stavanger og på Jæren. Jeg reiser også gjerne lenger.',
        'Eventuelle reise- og overnattingskostnader kommer i tillegg. Vi finner sammen en løsning som er både praktisk og rimelig. Ved fotografering i Bergen og Sandnes tilkommer ingen overnattingskostnader.',
      ],
    },
  ],
  avslutningTittel: 'Skal vi bli bedre kjent?',
  avslutningTekst: [
    'Fortell meg gjerne litt om dere, hvor dere skal gifte dere og hva dere ser for dere på bryllupsdagen.',
    'Er dere usikre på hvilken fotopakke som passer best, hjelper jeg dere gjerne med å finne ut av det.',
    'Jeg gleder meg til å høre fra dere!',
  ],
}

export type BryllupPrisInnhold = {
  etikett: string
  tittel: string
  ingress: string
  intro: string[]
  cta: string
  pakker: BryllupPakke[]
  inkludertTittel: string
  inkludert: {tittel: string; avsnitt: string[]}[]
  praktiskTittel: string
  praktisk: {tittel: string; avsnitt: string[]}[]
  avslutningTittel: string
  avslutningTekst: string[]
  seo?: SeoFelt
}

export type FamiliePrisInnhold = {
  etikett: string
  tittel: string
  intro: string[]
  andreTittel: string
  andreAvsnitt: string[]
  pris: string
  prisUnder: string
  prisInnledning: string
  punkter: string[]
  prisFot: string
  avslutningTittel: string
  avslutningTekst: string
  filHoyre: PrisBildeFil
  filVenstre: PrisBildeFil
  filBunn: PrisBildeFil
  sanityHoyre?: Bilde
  sanityVenstre?: Bilde
  sanityBunn?: Bilde
  seo?: SeoFelt
}

export function slaaSammenBryllup(fraSanity: unknown): BryllupPrisInnhold {
  const s = (fraSanity ?? {}) as Record<string, unknown>
  const pakkerSanity = Array.isArray(s.pakker) && s.pakker.length ? s.pakker : bryllupPris.pakker
  return {
    etikett: tekst(s.etikett, bryllupPris.etikett),
    tittel: tekst(s.tittel, bryllupPris.tittel),
    ingress: tekst(s.ingress, bryllupPris.ingress),
    intro: tekster(s.intro, bryllupPris.intro),
    cta: tekst(s.knappetekst, bryllupPris.cta),
    pakker: pakkerSanity.map((rad, i) => {
      const r = (rad ?? {}) as {
        tittel?: string
        pris?: string
        avsnitt?: string[]
        visKnapp?: boolean
        cta?: boolean
        bilde?: Bilde | PrisBildeFil
      }
      const fallback = bryllupPris.pakker[i] ?? bryllupPris.pakker[bryllupPris.pakker.length - 1]
      const sanityBilde = r.bilde && typeof r.bilde === 'object' && 'asset' in r.bilde ? (r.bilde as Bilde) : undefined
      return {
        tittel: tekst(r.tittel, fallback.tittel),
        pris: tekst(r.pris, fallback.pris),
        avsnitt: tekster(r.avsnitt, fallback.avsnitt),
        cta: typeof r.visKnapp === 'boolean' ? r.visKnapp : typeof r.cta === 'boolean' ? r.cta : fallback.cta,
        mork: i % 2 === 0,
        speil: i % 2 === 1,
        bilde: fallback.bilde,
        sanityBilde: harBilde(sanityBilde ?? null) ? sanityBilde : undefined,
      }
    }),
    inkludertTittel: tekst(s.inkludertTittel, bryllupPris.inkludertTittel),
    inkludert: blokker(s.inkludert, bryllupPris.inkludert),
    praktiskTittel: tekst(s.praktiskTittel, bryllupPris.praktiskTittel),
    praktisk: blokker(s.praktisk, bryllupPris.praktisk),
    avslutningTittel: tekst(s.avslutningTittel, bryllupPris.avslutningTittel),
    avslutningTekst: tekster(s.avslutningTekst, bryllupPris.avslutningTekst),
    seo: s.seo && typeof s.seo === 'object' ? (s.seo as SeoFelt) : undefined,
  }
}

export function slaaSammenFamilie(fraSanity: unknown): FamiliePrisInnhold {
  const s = (fraSanity ?? {}) as Record<string, unknown>
  const bilde = (verdi: unknown) => (harBilde((verdi as Bilde) ?? null) ? (verdi as Bilde) : undefined)
  return {
    etikett: tekst(s.etikett, familiePris.etikett),
    tittel: tekst(s.tittel, familiePris.tittel),
    intro: tekster(s.intro, familiePris.intro),
    andreTittel: tekst(s.andreTittel, familiePris.andreTittel),
    andreAvsnitt: tekster(s.andreAvsnitt, familiePris.andreAvsnitt),
    pris: tekst(s.pris, familiePris.pris),
    prisUnder: tekst(s.prisUnder, familiePris.prisUnder),
    prisInnledning: tekst(s.prisInnledning, familiePris.prisInnledning),
    punkter: tekster(s.punkter, familiePris.punkter),
    prisFot: tekst(s.prisFot, familiePris.prisFot),
    avslutningTittel: tekst(s.avslutningTittel, familiePris.avslutningTittel),
    avslutningTekst: tekst(s.avslutningTekst, familiePris.avslutningTekst),
    filHoyre: familiePris.bilder.hoyre,
    filVenstre: familiePris.bilder.venstre,
    filBunn: familiePris.bilder.bunn,
    sanityHoyre: bilde(s.bildeHoyre),
    sanityVenstre: bilde(s.bildeVenstre),
    sanityBunn: bilde(s.bildeBunn),
    seo: s.seo && typeof s.seo === 'object' ? (s.seo as SeoFelt) : undefined,
  }
}
