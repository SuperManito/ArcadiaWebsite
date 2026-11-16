'use client'
import { Combobox } from '@base-ui/react/combobox'
import { useRef, useState } from 'react'
import { Icon } from '@/components/Icon'
import { usePortalThemeStyle } from '@/components/ui/portal-theme'

export interface ComboboxOption {
  label: string
  value: string
}

interface CreatableComboboxProps {
  options: ComboboxOption[]
  value: string
  onValueChange: (value: string) => void
  onOptionsChange: (options: ComboboxOption[]) => void
  placeholder?: string
  className?: string
}

const itemClass = 'flex cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-[13px] outline-none data-[highlighted]:bg-fd-accent data-[highlighted]:text-fd-accent-foreground'

export function CreatableCombobox({ options, value, onValueChange, onOptionsChange, placeholder, className }: CreatableComboboxProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const portalTheme = usePortalThemeStyle(rootRef)
  const [query, setQuery] = useState('')
  const trimmed = query.trim()
  const filtered = options.filter(o => o.label.toLowerCase().includes(trimmed.toLowerCase()))
  const canCreate = trimmed.length > 0 && !options.some(o => o.value === trimmed || o.label === trimmed)
  const navItems = canCreate
    ? [
        ...filtered.map(o => o.value),
        trimmed,
      ]
    : filtered.map(o => o.value)

  function handleValueChange(next: string | null) {
    if (next == null)
      return
    if (canCreate && next === trimmed) {
      onOptionsChange([
        ...options,
        { label: trimmed, value: trimmed },
      ])
    }
    onValueChange(next)
  }

  return (
    <Combobox.Root
      items={navItems}
      value={value}
      onValueChange={handleValueChange}
      onInputValueChange={(inputValue, details) => {
        setQuery(details.reason === 'input-change' || details.reason === 'input-clear'
          ? inputValue
          : '')
      }}
      filter={null}
      autoHighlight
      itemToStringLabel={v => options.find(o => o.value === v)?.label ?? v}
    >
      <div ref={rootRef} className={`relative ${className ?? ''}`}>
        <Combobox.Input
          placeholder={placeholder}
          className="h-7 w-full text-ellipsis rounded-md border border-fd-border bg-fd-background px-2 pr-6 text-[13px] text-fd-foreground outline-none transition placeholder:text-fd-muted-foreground focus:border-fd-primary focus:ring-2 focus:ring-fd-primary/20"
        />
        <Combobox.Trigger className="absolute right-1 top-1/2 flex -translate-y-1/2 items-center text-fd-muted-foreground">
          <Icon size={14} width={14} height={14} style={{ display: 'block' }}>mdi:chevron-down</Icon>
        </Combobox.Trigger>
      </div>
      <Combobox.Portal>
        <Combobox.Positioner sideOffset={4} className="z-50">
          <Combobox.Popup style={portalTheme} className="max-h-64 min-w-(--anchor-width) overflow-auto rounded-md border border-fd-border bg-fd-popover text-fd-popover-foreground shadow-md">
            <Combobox.List className="p-1">
              {filtered.map(o => (
                <Combobox.Item key={o.value} value={o.value} className={itemClass}>
                  <span className="flex-1">{o.label}</span>
                  <Combobox.ItemIndicator className="flex text-fd-primary">
                    <Icon size={12} width={12} height={12} style={{ display: 'block' }}>mdi:check</Icon>
                  </Combobox.ItemIndicator>
                </Combobox.Item>
              ))}
              {canCreate && (
                <Combobox.Item value={trimmed} className={`${itemClass} text-fd-primary`}>
                  <Icon size={12} width={12} height={12} style={{ display: 'block' }}>mdi:plus</Icon>
                  <span>
                    添加「
                    {trimmed}
                    」
                  </span>
                </Combobox.Item>
              )}
              {filtered.length === 0 && !canCreate && (
                <div className="px-2 py-1 text-[13px] text-fd-muted-foreground">无匹配选项</div>
              )}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  )
}
