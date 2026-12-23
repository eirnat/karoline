// Legger inn dagens pristekster og bilder i Sanity, uten å overskrive dokumenter som allerede finnes.
import {createReadStream} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2026-11-26'})
const rot = join(dirname(fileURLToPath(import.meta.url)), '../../web/public/priser')

type BildeFelt = {
  _type: 'bilde'
  alt: string
  asset: {_type: 'reference'; _ref: string}
}

async function lastOpp(fil: string, alt: string): Promise<BildeFelt> {
  const asset = await client.assets.upload('image', createReadStream(join(rot, fil)), {filename: fil})
  return {_type: 'bilde', alt, asset: {_type: 'reference', _ref: asset._id}}
}

async function finnes(id: string) {
  return Boolean(await client.fetch(`defined(*[_id == $id][0]._id)`, {id}))
}

if (await finnes('prisBryllup')) {
  console.log('prisBryllup finnes allerede, hopper over.')
} else {
  const bryllupBilder = await Promise.all([
    lastOpp('bryllupbilde1.jpg', 'Brudeparet skjærer bryllupskaken, bruden ler og brudgommen vinker'),
    lastOpp('bryllupbilde2.jpg', 'To kvinner ved vinduet i morgenlys, den ene i hvit kåpe med et glass i hånden'),
    lastOpp('bryllupbilde3.jpg', 'Brudeparet i sanddynene, han løfter henne mens hun holder buketten'),
    lastOpp('bryllupbilde4.jpg', 'Par som holder rundt hverandre i en gressmark i kveldslys'),
  ])
  await client.create({
    _id: 'prisBryllup',
    _type: 'prisBryllup',
    etikett: 'Bryllupsfotografering',
    tittel: 'Priser og bryllupspakker',
    ingress: 'Bilder som tar dere tilbake til dagen',
    intro: [
      'En bryllupsdag går fort. Det er mange mennesker, store følelser og små øyeblikk som utspiller seg, ofte uten at dere selv får med dere alt.',
      'Som bryllupsfotograf ønsker jeg at dere skal kunne senke skuldrene, være til stede og nyte dagen sammen med menneskene dere er glade i. Jeg tar vare på øyeblikkene underveis.',
      'Med erfaring fra godt over 100 bryllup vet jeg hvor mye god planlegging, trygghet og rom for spontanitet har å si. Enten dere ønsker å dokumentere hele dagen eller bare deler av den, har jeg ulike fotopakker dere kan velge mellom.',
    ],
    knappetekst: 'Sjekk om datoen deres er ledig',
    pakker: [
      {
        _type: 'bryllupPakke',
        _key: 'heldag',
        tittel: 'Heldagsfotografering',
        pris: '10 timer | 40 000 kr',
        visKnapp: true,
        bilde: bryllupBilder[0],
        avsnitt: [
          'For dere som ønsker å bevare historien om hele bryllupsdagen.',
          'Jeg følger dere fra forberedelsene hos frisøren morgenen til festen er godt i gang på kvelden. Fra forventningene tidlig på dagen til vielsen, portrettene, talene, latteren og de spontane øyeblikkene rundt middagsbordet.',
          'Med heldagsfotografering får jeg også muligheten til å dokumentere alt det fine som skjer imellom. De små detaljene, gjestene deres og øyeblikkene dere kanskje ikke selv fikk med dere.',
          'Ved booking av heldagsfotografering får dere også 20 % rabatt på forlovelsesfotografering.',
        ],
      },
      {
        _type: 'bryllupPakke',
        _key: 'halvdag',
        tittel: 'Halvdagsfotografering',
        pris: '6 timer | 32 500 kr',
        visKnapp: true,
        bilde: bryllupBilder[1],
        avsnitt: [
          'For dere som ønsker å dokumentere forberedelsene og de store øyeblikkene frem til bryllupsfesten.',
          'Jeg er gjerne med fra frisøren, gjennom vielsen og til vi har tatt bryllupsportrettene. Noen velger også å droppe bilder fra forberedelsene og vil heller ha et par timer fotografering fra middagen. Vi planlegger timene sammen, slik at vi får mest mulig ut av tiden og dokumentert det som betyr mest for dere.',
        ],
      },
      {
        _type: 'bryllupPakke',
        _key: 'vielse',
        tittel: 'Vielse og portretter',
        pris: '27 000 kr',
        visKnapp: true,
        bilde: bryllupBilder[2],
        avsnitt: [
          'For dere som ønsker å forevige øyeblikket dere sier ja til hverandre, og få naturlige og personlige portretter som nygifte.',
          'Jeg dokumenterer vielsen og stemningen rundt den, før vi sammen finner fine omgivelser for bryllupsportrettene. Det viktigste for meg er at bildene gjenspeiler hvem dere er, og at fotograferingen blir en fin del av dagen.',
        ],
      },
      {
        _type: 'bryllupPakke',
        _key: 'forlovelse',
        tittel: 'Forlovelsesfotografering',
        pris: '6 000 kr',
        visKnapp: false,
        bilde: bryllupBilder[3],
        avsnitt: [
          'En fin anledning til å bli bedre kjent før bryllupet, bli litt tryggere foran kameraet og samtidig få fine bilder av dere to.',
          'Vi finner et sted som passer dere, gjerne ute i naturen, og setter av tid til en avslappet fotografering uten forventninger om stive eller oppstilte poseringer.',
          'Bildene kan blant annet brukes til invitasjoner, bryllupsnettsiden eller som et fint minne fra tiden som forlovet. Eller bare som en dokumentasjon av dere to som kjærester.',
        ],
      },
    ],
    inkludertTittel: 'Dette er inkludert i alle bryllupspakkene',
    inkludert: [
      {
        _type: 'inkludertBlokk',
        _key: 'planlegging',
        tittel: 'En god planleggingssamtale',
        avsnitt: [
          'I forkant av bryllupet setter vi av litt over en time til å bli bedre kjent og gå gjennom planene for dagen. Vi snakker om ønsker, behov, tidsplan og aktuelle steder for fotografering.',
          'Etter å ha fotografert godt over 100 bryllup har jeg samlet mange erfaringer, tips og triks som jeg deler med dere.',
        ],
      },
      {
        _type: 'inkludertBlokk',
        _key: 'trygg',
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
        _type: 'praktiskBlokk',
        _key: 'ekstra',
        tittel: 'Ekstra timer',
        avsnitt: ['Ønsker dere at jeg blir litt lenger? Fotograferingen kan utvides etter avtale for 2 500 kr per ekstra time.'],
      },
      {
        _type: 'praktiskBlokk',
        _key: 'reise',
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
  })
  console.log('Opprettet prisBryllup.')
}

if (await finnes('prisFamilie')) {
  console.log('prisFamilie finnes allerede, hopper over.')
} else {
  const familieBilder = await Promise.all([
    lastOpp('familiebilde1.jpg', 'Mor og barn ved vannkanten, barnet strekker hånden mot vannet'),
    lastOpp('familiebilde2.jpg', 'Familie samlet i sofaen, den eldste sitter på skuldrene til far'),
    lastOpp('familiebilde3.jpg', 'Barnas føtter i sandaler på gresset'),
  ])
  await client.create({
    _id: 'prisFamilie',
    _type: 'prisFamilie',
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
    bildeHoyre: familieBilder[0],
    bildeVenstre: familieBilder[1],
    bildeBunn: familieBilder[2],
  })
  console.log('Opprettet prisFamilie.')
}
