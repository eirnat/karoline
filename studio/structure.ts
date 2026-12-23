import type {DefaultDocumentNodeResolver, StructureResolver} from 'sanity/structure'
import {CogIcon} from '@sanity/icons/Cog'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {HelpCircleIcon} from '@sanity/icons/HelpCircle'
import {CommentIcon} from '@sanity/icons/Comment'
import {TagIcon} from '@sanity/icons/Tag'
import {HeartIcon} from '@sanity/icons/Heart'
import {UsersIcon} from '@sanity/icons/Users'
import {SunIcon} from '@sanity/icons/Sun'
import {UserIcon} from '@sanity/icons/User'
import {FolderIcon} from '@sanity/icons/Folder'
import {HomeIcon} from '@sanity/icons/Home'
import {ForsideRekkefolge} from './components/ForsideRekkefolge'

// Venstremenyen: én liste per kategori, så resten. Steder har ingen egen liste.
// Titlene hentes fra kategoridokumentene, så menyen følger navnet på nettsiden.
const KATEGORIER = [
  {id: 'kategori-bryllup', tittel: 'Bryllup', ikon: HeartIcon},
  {id: 'kategori-familie', tittel: 'Familie', ikon: UsersIcon},
  {id: 'kategori-tur', tittel: 'Kjærestebilder', ikon: SunIcon},
  {id: 'kategori-ansatt', tittel: 'Ansattbilder', ikon: UserIcon},
]

export const structure: StructureResolver = async (S, context) => {
  const rader = await context
    .getClient({apiVersion: '2026-11-26'})
    .fetch<{_id: string; navn?: string}[]>(`*[_id in $ids]{_id, navn}`, {ids: KATEGORIER.map((k) => k.id)})
  const navn = new Map(rader.map((r) => [r._id, r.navn]))
  const tittel = (k: (typeof KATEGORIER)[number]) => navn.get(k.id) || k.tittel

  return S.list()
    .title('Innhold')
    .items([
      ...KATEGORIER.map((k) =>
        S.listItem()
          .id(k.id.replace('kategori-', ''))
          .title(tittel(k))
          .icon(k.ikon)
          .child(
            S.documentList()
              .id(`liste-${k.id}`)
              .title(tittel(k))
              .schemaType('story')
              .apiVersion('2026-11-26')
              .filter('_type == "story" && kategori._ref == $kategori')
              .params({kategori: k.id})
              .defaultOrdering([{field: 'dato', direction: 'desc'}])
              .initialValueTemplates([
                S.initialValueTemplateItem('story-i-kategori', {kategoriId: k.id}).title(
                  k.id === 'kategori-bryllup' ? 'Nytt bryllup' : `Nytt oppdrag: ${tittel(k)}`,
                ),
              ]),
          ),
      ),
      S.listItem()
        .id('lose-bilder')
        .title('Løse bilder')
        .icon(FolderIcon)
        .child(S.document().schemaType('loseBilder').documentId('loseBilder').title('Løse bilder')),
      S.listItem()
        .id('forside-rekkefolge')
        .title('Rekkefølge på forsiden')
        .icon(HomeIcon)
        .child(
          S.component()
            .id('forside-rekkefolge')
            .title('Rekkefølge på forsiden')
            .component(ForsideRekkefolge),
        ),
      S.divider(),
      S.documentTypeListItem('page').title('Sider (Om, Kontakt)').icon(DocumentTextIcon),
      S.listItem()
        .id('pris-bryllup')
        .title('Priser: Bryllupsfotografering')
        .icon(HeartIcon)
        .child(S.document().schemaType('prisBryllup').documentId('prisBryllup').title('Priser: Bryllupsfotografering')),
      S.listItem()
        .id('pris-familie')
        .title('Priser: Familiefotografering')
        .icon(UsersIcon)
        .child(S.document().schemaType('prisFamilie').documentId('prisFamilie').title('Priser: Familiefotografering')),
      S.documentTypeListItem('faq').title('Spørsmål og svar').icon(HelpCircleIcon),
      S.documentTypeListItem('testimonial').title('Omtaler').icon(CommentIcon),
      S.documentTypeListItem('category').title('Tjenester').icon(TagIcon),
      S.divider(),
      S.listItem()
        .id('innstillinger')
        .title('Innstillinger')
        .icon(CogIcon)
        .child(S.document().schemaType('siteSettings').documentId('siteSettings').title('Innstillinger')),
    ])
}

export const defaultDocumentNode: DefaultDocumentNodeResolver = (S) => S.document().views([S.view.form()])
