import {defineArrayMember, defineField, defineType} from 'sanity'
import {UsersIcon} from '@sanity/icons/Users'

const avsnitt = (name: string, title: string, group: string) =>
  defineField({
    name,
    title,
    type: 'array',
    group,
    of: [defineArrayMember({type: 'text', rows: 3})],
  })

export const prisFamilie = defineType({
  name: 'prisFamilie',
  title: 'Priser: Familiefotografering',
  type: 'document',
  icon: UsersIcon,
  groups: [
    {name: 'innhold', title: 'Innhold', default: true},
    {name: 'pris', title: 'Pris'},
    {name: 'bilder', title: 'Bilder'},
    {name: 'seo', title: 'Søk'},
  ],
  fields: [
    defineField({name: 'etikett', title: 'Liten etikett over tittelen', type: 'string', group: 'innhold'}),
    defineField({name: 'tittel', title: 'Tittel', type: 'string', group: 'innhold', validation: (r) => r.required()}),
    avsnitt('intro', 'Innledning', 'innhold'),
    defineField({name: 'andreTittel', title: 'Andre overskrift', type: 'string', group: 'innhold'}),
    avsnitt('andreAvsnitt', 'Andre tekst', 'innhold'),
    defineField({
      name: 'pris',
      title: 'Pris',
      type: 'string',
      group: 'pris',
      description: 'Slik den skal stå, for eksempel «6 000 – 7 000 kr».',
    }),
    defineField({name: 'prisUnder', title: 'Tekst under prisen', type: 'string', group: 'pris'}),
    defineField({name: 'prisInnledning', title: 'Innledning over listen', type: 'string', group: 'pris'}),
    defineField({
      name: 'punkter',
      title: 'Hva fotograferingen kan være',
      type: 'array',
      group: 'pris',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({name: 'prisFot', title: 'Tekst under listen', type: 'string', group: 'pris'}),
    defineField({name: 'avslutningTittel', title: 'Avslutning: overskrift', type: 'string', group: 'innhold'}),
    defineField({name: 'avslutningTekst', title: 'Avslutning: tekst', type: 'text', rows: 3, group: 'innhold'}),
    defineField({name: 'bildeHoyre', title: 'Bilde ved innledningen', type: 'bilde', group: 'bilder'}),
    defineField({name: 'bildeVenstre', title: 'Bilde ved andre tekst', type: 'bilde', group: 'bilder'}),
    defineField({name: 'bildeBunn', title: 'Bilde nederst', type: 'bilde', group: 'bilder'}),
    defineField({name: 'seo', type: 'seo', group: 'seo'}),
  ],
  preview: {prepare: () => ({title: 'Priser: Familiefotografering'})},
})
