import { createFileRoute } from '@tanstack/react-router'

// Sert un justificatif par son identifiant (un UUID impossible à deviner).
export const Route = createFileRoute('/api/fichier/$id')({
  server: {
    handlers: {
      GET: async ({ params }: { params: { id: string } }) => {
        const { isInline, readFile } = await import('#/server/files.ts')
        const file = await readFile(params.id)
        if (file === null) return new Response('Fichier introuvable.', { status: 404 })
        const disposition = isInline(file.type) ? 'inline' : 'attachment'
        return new Response(new Uint8Array(file.bytes), {
          headers: {
            'Content-Type': file.type,
            'Content-Disposition': `${disposition}; filename*=UTF-8''${encodeURIComponent(file.nom)}`,
            'Cache-Control': 'private, max-age=3600',
            'X-Content-Type-Options': 'nosniff',
            'Content-Security-Policy': 'sandbox',
          },
        })
      },
    },
  },
})
