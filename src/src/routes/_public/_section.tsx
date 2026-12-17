import { Outlet, createFileRoute } from '@tanstack/react-router'
import { definePage, guardRoute, pageHead } from '#/vendor/softr/index.js'

/** The frame every public section shares, under the public header: the landing page's measure. */
const pageSettings = definePage({
  visibility: { userGroupTypes: ['NON_LOGGED_IN_USERS', 'LOGGED_IN_USERS'] },
})

export const Route = createFileRoute('/_public/_section')({
  beforeLoad: guardRoute(pageSettings),
  head: pageHead(pageSettings),
  component: Section,
})

function Section() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <Outlet />
    </div>
  )
}
