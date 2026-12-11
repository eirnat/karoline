import {useMemo} from 'react'
import {SparklesIcon} from '@sanity/icons/Sparkles'
import {defineAssistFieldAction, type AssistFieldActionProps} from '@sanity/assist'
import {useClient} from 'sanity'
import {useToast} from '@sanity/ui/toast'
import {feilmelding, finnBilderUtenBeskrivelse, foreslaaBeskrivelser} from '../lib/bildebeskrivelse'

export function useFeltHandlinger(props: AssistFieldActionProps) {
  const {actionType, schemaId, documentIdForAction, path, schemaType, parentSchemaType, getDocumentValue} =
    props
  const client = useClient({apiVersion: 'vX'})
  const toast = useToast()

  return useMemo(() => {
    if (actionType === 'document') {
      return [
        defineAssistFieldAction({
          title: 'Foreslå bildebeskrivelser på norsk',
          icon: SparklesIcon,
          onAction: async () => {
            const maal = finnBilderUtenBeskrivelse(getDocumentValue())
            if (maal.length === 0) {
              toast.push({status: 'info', title: 'Ingen bilder mangler beskrivelse'})
              return
            }
            let skrevet = 0
            try {
              await foreslaaBeskrivelser(client, {
                schemaId,
                documentId: documentIdForAction,
                maal,
                onFremdrift: (ferdig) => {
                  skrevet = ferdig
                },
              })
              toast.push({
                status: 'success',
                title: maal.length === 1 ? 'La inn én beskrivelse' : `La inn ${maal.length} beskrivelser`,
              })
            } catch (feil) {
              const ekstra = skrevet > 0 ? ` ${skrevet} ble skrevet før feilen.` : ''
              toast.push({
                status: 'error',
                title: 'Kunne ikke foreslå beskrivelser',
                description: `${feilmelding(feil)}${ekstra}`,
              })
            }
          },
        }),
      ]
    }

    if (schemaType.name !== 'alt' || parentSchemaType?.name !== 'bilde') return []

    return [
      defineAssistFieldAction({
        title: 'Foreslå beskrivelse på norsk',
        icon: SparklesIcon,
        onAction: async () => {
          try {
            await foreslaaBeskrivelser(client, {
              schemaId,
              documentId: documentIdForAction,
              maal: [{path}],
            })
          } catch (feil) {
            toast.push({
              status: 'error',
              title: 'Kunne ikke foreslå beskrivelse',
              description: feilmelding(feil),
            })
          }
        },
      }),
    ]
  }, [
    actionType,
    client,
    documentIdForAction,
    getDocumentValue,
    parentSchemaType?.name,
    path,
    schemaId,
    schemaType.name,
    toast,
  ])
}
