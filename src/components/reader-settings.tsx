'use client'

import { ALargeSmallIcon } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

const STORAGE_KEY = 'reader_settings_v1'

/** Each value becomes a `data-reader-*` attribute on <html>, styled in typography.css */
const GROUPS = [
  {
    key: 'size',
    label: 'Text size',
    options: [
      { value: 'small', label: 'Small' },
      { value: 'default', label: 'Default' },
      { value: 'large', label: 'Large' },
      { value: 'largest', label: 'Largest' }
    ]
  },
  {
    key: 'font',
    label: 'Typeface',
    options: [
      { value: 'default', label: 'Sans serif' },
      { value: 'serif', label: 'Serif' }
    ]
  },
  {
    key: 'spacing',
    label: 'Line spacing',
    options: [
      { value: 'default', label: 'Default' },
      { value: 'relaxed', label: 'Relaxed' }
    ]
  }
] as const

type Settings = Record<(typeof GROUPS)[number]['key'], string>

const DEFAULTS: Settings = { size: 'default', font: 'default', spacing: 'default' }

const loadSettings = (): Settings => {
  try {
    const parsed = JSON.parse(globalThis.localStorage.getItem(STORAGE_KEY) ?? '{}') as unknown
    if (typeof parsed !== 'object' || parsed === null) return DEFAULTS

    const settings = { ...DEFAULTS }
    for (const { key, options } of GROUPS) {
      const value: unknown = Reflect.get(parsed, key)
      const option = options.find((item) => item.value === value)
      if (option) settings[key] = option.value
    }
    return settings
  } catch {
    return DEFAULTS
  }
}

const applySettings = (settings: Settings) => {
  for (const { key } of GROUPS) {
    document.documentElement.setAttribute(`data-reader-${key}`, settings[key])
  }
}

/** Text size, typeface and line spacing for articles, remembered in this browser. */
const ReaderSettings = () => {
  const [settings, setSettings] = useState(DEFAULTS)

  useEffect(() => {
    const stored = loadSettings()
    setSettings(stored)
    applySettings(stored)
  }, [])

  const update = (next: Settings) => {
    setSettings(next)
    applySettings(next)
    try {
      globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // The settings still apply to this visit
    }
  }

  const isDefault = GROUPS.every(({ key }) => settings[key] === DEFAULTS[key])

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          size='icon'
          className='rounded-full'
          aria-label='Reading settings'
          title='Reading settings'
        >
          <ALargeSmallIcon className='size-5' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-52'>
        {GROUPS.map(({ key, label, options }) => (
          <DropdownMenuRadioGroup
            key={key}
            aria-label={label}
            value={settings[key]}
            onValueChange={(value) => update({ ...settings, [key]: value })}
          >
            <DropdownMenuLabel>{label}</DropdownMenuLabel>
            {options.map((option) => (
              <DropdownMenuRadioItem
                key={option.value}
                value={option.value}
                // Keeps the menu open, so settings can be compared
                onSelect={(e) => e.preventDefault()}
              >
                {option.label}
              </DropdownMenuRadioItem>
            ))}
            <DropdownMenuSeparator />
          </DropdownMenuRadioGroup>
        ))}
        <DropdownMenuItem disabled={isDefault} onSelect={() => update(DEFAULTS)}>
          Reset to default
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default ReaderSettings
