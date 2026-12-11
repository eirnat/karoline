import {defineField, defineType} from 'sanity'
import {ImageIcon} from '@sanity/icons/Image'

// Ett bilde: fokuspunkt, beskrivelse, bildetekst, galleri og forside.
export const bilde = defineType({
  name: 'bilde',
  title: 'Bilde',
  type: 'image',
  icon: ImageIcon,
  options: {hotspot: true, metadata: ['lqip', 'palette']},
  fields: [
    defineField({
      name: 'alt',
      title: 'Bildebeskrivelse',
      type: 'string',
      description:
        'Én setning på norsk om hva bildet viser. Leses av Google, KI-tjenester og skjermlesere – vises ikke på siden. «Foreslå» lager et utkast du kan rette.',
      validation: (rule) => rule.required().warning('Mangler bildebeskrivelse'),
    }),
    defineField({
      name: 'bildetekst',
      title: 'Bildetekst',
      type: 'string',
      description: 'Valgfritt. Vises under bildet på oppdragssiden. For løse bilder brukes den som etikett i galleriet.',
    }),
    defineField({
      name: 'favoritt',
      title: 'Favoritt – vis bildet i galleriet',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'forside',
      title: 'Vis på forsiden',
      type: 'boolean',
      description:
        'Vises i karusellen øverst på forsiden. Rekkefølgen styrer du under «Rekkefølge på forsiden».',
      initialValue: false,
      // Forsidebildet på oppdraget styres av «Vis i karusellen», ikke dette feltet.
      hidden: ({path}) => path[0] === 'forsidebilde',
    }),
    defineField({
      name: 'forsidePlass',
      title: 'Plass på forsiden',
      type: 'number',
      hidden: true,
      description: 'Settes fra Rekkefølge på forsiden. Lavere tall vises først.',
    }),
    defineField({
      name: 'kategori',
      title: 'Kategori i galleriet',
      type: 'reference',
      to: [{type: 'category'}],
      options: {disableNew: true},
      description: 'Valgfritt. Brukes bare til filteret i galleriet. Uten kategori vises bildet under «Alle».',
      hidden: ({document}) => document?._type !== 'loseBilder',
    }),
  ],
  preview: {
    select: {media: 'asset', alt: 'alt', favoritt: 'favoritt', forside: 'forside'},
    prepare: ({media, alt, favoritt, forside}) => ({
      media,
      title: alt || 'Mangler beskrivelse',
      subtitle:
        [favoritt ? '★ Galleri' : null, forside ? 'Forside' : null].filter(Boolean).join(' · ') || undefined,
    }),
  },
})
