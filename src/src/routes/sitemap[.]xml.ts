import { createFileRoute } from '@tanstack/react-router'
import { sitemapXml } from '#/server/sdk-server'

// Answers /sitemap.xml. It renders no page, so it has no page settings. It finds each page that every
// visitor can open in the app's routes. Add each public record page, with the query that page reads:
//   sitemapXml({ records: [{ query: bikesQuery, path: (bike) => `/bikes/${recordSlug(bike.id, bike.fields.name)}`, lastModified: (bike) => bike.fields.updatedAt ?? bike.fields.createdAt }] })
export const Route = createFileRoute('/sitemap.xml')({
  server: { handlers: { GET: sitemapXml({ records: [] }) } },
})
