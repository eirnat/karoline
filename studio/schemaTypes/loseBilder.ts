import {defineArrayMember, defineField, defineType} from 'sanity'
import {FolderIcon} from '@sanity/icons/Folder'
import {BilderInput} from '../components/BilderInput'

// Bilder som skal vises frem, men som ikke hører hjemme i et oppdrag.
// De får ingen egen side og vises ikke i oppdragslistene.
export const loseBilder = defineType({
  name: 'loseBilder',
  title: 'Løse bilder',
  type: 'document',
  icon: FolderIcon,
  fields: [
    defineField({
      name: 'bilder',
      title: 'Bilder',
      type: 'array',
      of: [defineArrayMember({type: 'bilde'})],
      options: {layout: 'grid'},
      components: {input: BilderInput},
      description:
        'Dra inn bilder som ikke hører til et fast album. De vises ikke som et eget oppdrag. Stjerne legger bildet i galleriet, huset legger det i karusellen på forsiden.',
    }),
  ],
  preview: {
    prepare: () => ({title: 'Løse bilder'}),
  },
})
