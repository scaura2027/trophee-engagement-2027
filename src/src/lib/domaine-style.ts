import { Accessibility, Flag, Leaf, Venus } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

/** Each domain's colour comes from the logo's four puzzle pieces. */
export type DomaineStyle = {
  icon: LucideIcon
  /** A solid fill with its readable text colour. */
  fill: string
  /** A small round marker in the domain's colour. */
  dot: string
  /** A top edge in the domain's colour. */
  edge: string
}

const FALLBACK: DomaineStyle = {
  icon: Flag,
  fill: 'bg-muted text-foreground',
  dot: 'bg-muted-foreground',
  edge: 'border-t-muted-foreground',
}

const STYLES: Record<string, DomaineStyle> = {
  paratriathlon: {
    icon: Accessibility,
    fill: 'bg-domain-para text-domain-para-foreground',
    dot: 'bg-domain-para',
    edge: 'border-t-domain-para',
  },
  feminisation: {
    icon: Venus,
    fill: 'bg-domain-femi text-domain-femi-foreground',
    dot: 'bg-domain-femi',
    edge: 'border-t-domain-femi',
  },
  'developpement-durable': {
    icon: Leaf,
    fill: 'bg-domain-dd text-domain-dd-foreground',
    dot: 'bg-domain-dd',
    edge: 'border-t-domain-dd',
  },
  arbitrage: {
    icon: Flag,
    fill: 'bg-domain-arbi text-domain-arbi-foreground',
    dot: 'bg-domain-arbi',
    edge: 'border-t-domain-arbi',
  },
}

export function domaineStyle(slug: string): DomaineStyle {
  return STYLES[slug] ?? FALLBACK
}
