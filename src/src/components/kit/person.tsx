import { UserIcon } from 'lucide-react'
import { initials } from '#/components/kit/initials.ts'
import { Avatar, AvatarFallback, AvatarImage } from '#/components/ui/avatar.tsx'
import { cn } from '#/lib/utils.ts'

/**
 * A person by name, with their photo or their initials beside it, as a list shows an owner or an
 * assignee. Compact, the avatar alone, the name as the tooltip: for a dense row. An empty name is
 * Unassigned, with an empty avatar.
 */
export function Person({
  name,
  image = null,
  compact = false,
  className,
}: {
  name: string
  /** The person's photo. Their initials show while it loads and when it fails. */
  image?: string | null
  compact?: boolean
  className?: string
}) {
  const label = name === '' ? 'Unassigned' : name
  return (
    <span
      data-kit="person"
      className={cn('inline-flex min-w-0 items-center gap-2', className)}
      title={compact ? label : undefined}
    >
      <Avatar size="sm" aria-label={compact ? label : undefined}>
        {image ? <AvatarImage src={image} alt="" /> : null}
        <AvatarFallback>
          {name === '' ? <UserIcon className="size-3.5" /> : initials(name)}
        </AvatarFallback>
      </Avatar>
      {compact ? null : <span className="truncate">{label}</span>}
    </span>
  )
}
