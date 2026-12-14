import { Monitor, Moon, Palette, Sun } from 'lucide-react'
import { useTheme } from '#/components/ThemeProvider.tsx'
import { Tabs, TabsList, TabsTrigger } from '#/components/ui/tabs.tsx'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '#/components/ui/tooltip.tsx'
import { cn } from '#/lib/utils.ts'

const THEMES = [
  { value: 'system', icon: Monitor },
  { value: 'light', icon: Sun },
  { value: 'dark', icon: Moon },
] as const

/** The words of the theme switch, for an app in another language. */
export type ThemeSwitchLabels = {
  /** The row's name. "Theme" when left out. */
  title?: string
  /** The choice that follows the device. "Match your device" when left out. */
  system?: string
  /** "Light" when left out. */
  light?: string
  /** "Dark" when left out. */
  dark?: string
}

/**
 * A Theme row for the visitor's account menu: light, dark, or the device's setting. It is not a menu
 * item, so a click changes the theme and keeps the menu open. Give it the inset of the items around it.
 */
export function ThemeSwitch({
  className,
  labels,
}: {
  className?: string
  labels?: ThemeSwitchLabels
}) {
  const { theme, setTheme } = useTheme()
  const text = {
    title: 'Theme',
    system: 'Match your device',
    light: 'Light',
    dark: 'Dark',
    ...labels,
  }

  return (
    <div
      data-kit="theme-switch"
      className={cn('flex items-center gap-2 text-sm', className)}
    >
      <Palette className="size-4" />
      {text.title}
      <Tabs
        value={theme}
        onValueChange={(value) => {
          const next = THEMES.find((option) => option.value === value)
          if (next !== undefined) setTheme(next.value)
        }}
        className="ml-auto"
      >
        <TabsList>
          {THEMES.map((option) => (
            <Tooltip key={option.value}>
              <TabsTrigger
                value={option.value}
                aria-label={text[option.value]}
                render={<TooltipTrigger />}
              >
                <option.icon />
              </TabsTrigger>
              <TooltipContent>{text[option.value]}</TooltipContent>
            </Tooltip>
          ))}
        </TabsList>
      </Tabs>
    </div>
  )
}
