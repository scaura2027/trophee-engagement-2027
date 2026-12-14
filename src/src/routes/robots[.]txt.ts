import { createFileRoute } from '@tanstack/react-router'
import { robotsTxt } from '@softr/sdk/server'

// Answers /robots.txt. It renders no page, so it has no page settings.
export const Route = createFileRoute('/robots.txt')({
  server: { handlers: { GET: robotsTxt() } },
})
