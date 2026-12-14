import { useEffect, useState } from 'react'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '#/components/ui/combobox.tsx'
import { Label } from '#/components/ui/label.tsx'
import { Skeleton } from '#/components/ui/skeleton.tsx'
import { searchSelection } from '#/server/selection.ts'

export type SelectionOption = { value: string; label: string }

export function SelectionPicker({
  id,
  label,
  kind,
  selected,
  onSelect,
}: {
  id: string
  label: string
  kind: 'club' | 'manifestation'
  selected: SelectionOption | null
  onSelect: (option: SelectionOption | null) => void
}) {
  const [term, setTerm] = useState('')
  const [options, setOptions] = useState<SelectionOption[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  useEffect(() => {
    let cancelled = false
    const timer = setTimeout(() => {
      setStatus('loading')
      searchSelection({ data: { kind, term, offset: null } })
        .then((result) => {
          if (cancelled) return
          setOptions(
            result.options.map((option) => ({
              value: option.id,
              label: option.label,
            })),
          )
          setStatus('ready')
        })
        .catch(() => {
          if (!cancelled) setStatus('error')
        })
    }, 250)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [kind, term])

  const items =
    selected !== null &&
    !options.some((option) => option.value === selected.value)
      ? [selected, ...options]
      : options

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Combobox
        items={items}
        value={selected}
        onValueChange={(option) => onSelect(option)}
        inputValue={term}
        onInputValueChange={(value) => {
          if (selected === null || value !== selected.label) setTerm(value)
        }}
        itemToStringLabel={(option) => option.label}
        isItemEqualToValue={(a, b) => a.value === b.value}
        filter={null}
      >
        <ComboboxInput
          id={id}
          placeholder="Tapez pour rechercher"
          className="w-full"
          showClear
        />
        <ComboboxContent>
          <ComboboxEmpty>Aucun résultat</ComboboxEmpty>
          <ComboboxList>
            {(option: SelectionOption) => (
              <ComboboxItem key={option.value} value={option}>
                {option.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      {status === 'loading' && options.length === 0 ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ) : null}
      {status === 'error' ? (
        <p className="text-sm text-destructive">
          La recherche n'a pas abouti. Réessayez dans un instant.
        </p>
      ) : null}
    </div>
  )
}
