import { createFileRoute } from '@tanstack/react-router'

// Reçoit un justificatif envoyé par le formulaire de dépôt ou par la saisie de la Ligue.
export const Route = createFileRoute('/api/upload')({
  server: {
    handlers: {
      POST: async ({ request }: { request: Request }) => {
        const { MAX_BYTES, isAllowed, saveFile } = await import('#/server/files.ts')
        try {
          const form = await request.formData()
          const file = form.get('file')
          if (!(file instanceof File)) {
            return Response.json({ error: 'Aucun fichier reçu.' }, { status: 400 })
          }
          if (file.size > MAX_BYTES) {
            return Response.json(
              { error: 'Ce fichier dépasse 4 Mo. Réduisez-le puis réessayez.' },
              { status: 413 },
            )
          }
          if (!isAllowed(file.name)) {
            return Response.json(
              { error: 'Ce type de fichier n’est pas accepté (PDF, images ou documents).' },
              { status: 415 },
            )
          }
          const { id } = await saveFile(file)
          return Response.json({
            id,
            url: `/api/fichier/${id}`,
            filename: file.name,
            type: file.type || 'application/octet-stream',
            size: file.size,
          })
        } catch (error) {
          console.error('[upload] échec', error)
          return Response.json({ error: 'L’envoi a échoué.' }, { status: 500 })
        }
      },
    },
  },
})
