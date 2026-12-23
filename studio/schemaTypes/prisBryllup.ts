import {defineArrayMember, defineField, defineType} from 'sanity'
import {HeartIcon} from '@sanity/icons/Heart'

const avsnitt = (name: string, title: string, group: string) =>
  defineField({
    name,
    title,
    type: 'array',
    group,
    of: [defineArrayMember({type: 'text', rows: 3})],
  })

const tekstblokk = (name: string) =>
  defineArrayMember({
    type: 'object',
    name,
    fields: [
      defineField({name: 'tittel', title: 'Overskrift', type: 'string'}),
      defineField({
        name: 'avsnitt',
        title: 'Tekst',
        type: 'array',
        of: [defineArrayMember({type: 'text', rows: 3})],
      }),
    ],
    preview: {select: {title: 'tittel'}},
  })

export const prisBryllup = defineType({
  name: 'prisBryllup',
  title: 'Priser: Bryllupsfotografering',
  type: 'document',
  icon: HeartIcon,
  groups: [
    {name: 'intro', title: 'Innledning', default: true},
    {name: 'pakker', title: 'Pakker'},
    {name: 'nederst', title: 'Nederst på siden'},
    {name: 'seo', title: 'Søk'},
  ],
  fields: [
    defineField({name: 'etikett', title: 'Liten etikett over tittelen', type: 'string', group: 'intro'}),
    defineField({name: 'tittel', title: 'Tittel', type: 'string', group: 'intro', validation: (r) => r.required()}),
    defineField({name: 'ingress', title: 'Ingress', type: 'string', group: 'intro'}),
    avsnitt('intro', 'Innledning', 'intro'),
    defineField({
      name: 'knappetekst',
      title: 'Tekst på knappen',
      type: 'string',
      group: 'intro',
      description: 'Brukes på pakkene og nederst på siden.',
    }),
    defineField({
      name: 'pakker',
      title: 'Pakker',
      type: 'array',
      group: 'pakker',
      description: 'Rekkefølgen styrer visningen. Annenhver pakke får mørk bakgrunn, og bildet bytter side.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'bryllupPakke',
          fields: [
            defineField({name: 'tittel', title: 'Navn', type: 'string', validation: (r) => r.required()}),
            defineField({
              name: 'pris',
              title: 'Pris',
              type: 'string',
              description: 'Slik den skal stå, for eksempel «10 timer | 40 000 kr».',
            }),
            defineField({
              name: 'avsnitt',
              title: 'Tekst',
              type: 'array',
              of: [defineArrayMember({type: 'text', rows: 3})],
            }),
            defineField({
              name: 'visKnapp',
              title: 'Vis knappen under teksten',
              type: 'boolean',
              initialValue: true,
            }),
            defineField({name: 'bilde', title: 'Bilde', type: 'bilde'}),
          ],
          preview: {select: {title: 'tittel', subtitle: 'pris', media: 'bilde'}},
        }),
      ],
    }),
    defineField({name: 'inkludertTittel', title: 'Overskrift: inkludert', type: 'string', group: 'nederst'}),
    defineField({
      name: 'inkludert',
      title: 'Dette er inkludert',
      type: 'array',
      group: 'nederst',
      of: [tekstblokk('inkludertBlokk')],
    }),
    defineField({name: 'praktiskTittel', title: 'Overskrift: praktisk informasjon', type: 'string', group: 'nederst'}),
    defineField({
      name: 'praktisk',
      title: 'Praktisk informasjon',
      type: 'array',
      group: 'nederst',
      description: 'Første felt vises til venstre, andre felt til høyre.',
      of: [tekstblokk('praktiskBlokk')],
    }),
    defineField({name: 'avslutningTittel', title: 'Avslutning: overskrift', type: 'string', group: 'nederst'}),
    avsnitt('avslutningTekst', 'Avslutning: tekst', 'nederst'),
    defineField({name: 'seo', type: 'seo', group: 'seo'}),
  ],
  preview: {prepare: () => ({title: 'Priser: Bryllupsfotografering'})},
})
