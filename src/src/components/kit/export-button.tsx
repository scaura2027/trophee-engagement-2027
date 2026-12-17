import { useEffect, useRef, useState } from 'react'
import { formatNumber, useFormatting } from '#/vendor/softr/index.js'
import { DownloadIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '#/components/ui/button.tsx'
import { Spinner } from '#/components/ui/spinner.tsx'
import { toCsv } from '#/lib/csv.ts'
import type { ExportFile } from '#/lib/csv.ts'
import { todayIn } from '#/lib/today.ts'

/** The words of the button and its notices. `truncated` holds `{rows}` where the count goes. */
export type ExportLabels = {
  trigger: string
  pending: string
  failed: string
  truncated: string
}

const DEFAULT_LABELS: ExportLabels = {
  trigger: 'Export CSV',
  pending: 'Preparing the file…',
  failed: 'Could not prepare the file.',
  truncated: 'The file was cut at {rows} rows.',
}

/**
 * A list page's Export button: downloads what `load` returns as a CSV file named `fileName` and today's date.
 * `load` runs at the click, so the file holds the search and filters on screen then. The button shows it is
 * preparing and is disabled until the read ends. Words come from `labels`.
 */
export function ExportButton({
  fileName,
  load,
  labels = {},
  className,
}: {
  /** The file's name without the date or the extension, such as the entity's plural. */
  fileName: string
  /** Reads the records to export, as the page's search and filters have it, up to the server's cap, with `truncated` set when it cut them. */
  load: () => Promise<ExportFile>
  labels?: Partial<ExportLabels>
  className?: string
}) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const formatting = useFormatting()
  const [pending, setPending] = useState(false)
  // Two clicks can land before the disabled state renders, so a click while a read runs is also dropped here.
  const reading = useRef(false)
  const button = useRef<HTMLButtonElement>(null)
  const refocus = useRef(false)

  // A disabled button drops focus. It comes back when the read ends, unless the visitor moved on.
  useEffect(() => {
    if (pending || !refocus.current) return
    refocus.current = false
    if (document.activeElement === document.body) button.current?.focus()
  }, [pending])

  async function download() {
    if (reading.current) return
    reading.current = true
    refocus.current = true
    setPending(true)
    try {
      const file = await load()
      save(
        new Blob([toCsv(file)], { type: 'text/csv;charset=utf-8' }),
        `${fileName} ${todayIn(formatting.timeZone).day}.csv`,
      )
      if (file.truncated === true) {
        toast.info(
          text.truncated.replace('{rows}', formatNumber(file.rows.length, formatting)),
        )
      }
    } catch (error) {
      console.error(error)
      toast.error(text.failed)
    } finally {
      reading.current = false
      setPending(false)
    }
  }

  return (
    <Button
      ref={button}
      data-kit="export-button"
      variant="outline"
      className={className}
      disabled={pending}
      aria-busy={pending}
      onClick={() => void download()}
    >
      {pending ? <Spinner aria-hidden="true" /> : <DownloadIcon />}
      {pending ? text.pending : text.trigger}
    </Button>
  )
}

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  // The browser reads the file after the click, and a big one takes a while.
  setTimeout(() => URL.revokeObjectURL(url), 40_000)
}
