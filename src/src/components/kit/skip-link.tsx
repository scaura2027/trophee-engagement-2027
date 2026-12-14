import { cn } from '#/lib/utils.ts'

/** The words of the skip link, for an app in another language. */
export type SkipLinkLabels = {
  /** The link's text. "Skip to content" when left out. */
  link?: string
}

/**
 * The first element of a layout, for keyboard visitors. It shows only on focus and jumps past the
 * header or the sidebar to the element with the id `main-content`. Put that id on the layout's `main`,
 * with `tabIndex={-1}`, so the focus moves there too.
 */
export function SkipLink({
  className,
  labels,
}: {
  className?: string
  labels?: SkipLinkLabels
}) {
  const text = { link: 'Skip to content', ...labels }

  return (
    <a
      data-kit="skip-link"
      href="#main-content"
      className={cn(
        'sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:shadow-md focus:ring-2 focus:ring-ring',
        className,
      )}
    >
      {text.link}
    </a>
  )
}
