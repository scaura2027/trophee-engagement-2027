import { createServerFn } from '@tanstack/react-start'
import { defineQuery } from '@softr/sdk'
import { ds } from '@softr/sdk/server'
import { z } from 'zod'

const clubsQuery = defineQuery({
  id: 'selectionClubs',
  datasourceId: '629e8687-b347-4f49-ac99-6bd700a447a5',
  fields: { nomDuClub: 'HkMRN' },
  permissions: { userGroupTypes: ['NON_LOGGED_IN_USERS', 'LOGGED_IN_USERS'] },
})

const manifestationsQuery = defineQuery({
  id: 'selectionManifestations',
  datasourceId: '5d2ac1d9-76c0-413f-9598-f298fe489ba8',
  fields: { nomDeLaManifestation: '7YelN' },
  permissions: { userGroupTypes: ['NON_LOGGED_IN_USERS', 'LOGGED_IN_USERS'] },
})

export const searchSelection = createServerFn()
  .validator(
    z.object({
      kind: z.enum(['club', 'manifestation']),
      term: z.string(),
      offset: z.number().nullable(),
    }),
  )
  .handler(({ data }) => {
    if (data.kind === 'club') {
      return ds.options(clubsQuery, {
        label: 'nomDuClub',
        term: data.term,
        offset: data.offset,
      })
    }
    return ds.options(manifestationsQuery, {
      label: 'nomDeLaManifestation',
      term: data.term,
      offset: data.offset,
    })
  })
