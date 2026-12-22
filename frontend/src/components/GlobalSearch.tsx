import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useDeferredValue, useEffect, useId, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router'
import { api } from '../api/client'
import type { SearchResults } from '../api/types'
import { Icon } from './Icon'
import { usePopover } from './usePopover'

const GROUPS = [
  { kind: 'organizations', title: 'Organizaciones', path: '/organizaciones' },
  { kind: 'contacts', title: 'Contactos', path: '/contactos' },
  { kind: 'deals', title: 'Acuerdos', path: '/acuerdos' },
  { kind: 'products', title: 'Productos', path: '/productos' },
] as const

/** Finds any record from the top bar. The focus stays in the box while the arrows move the choice. */
export function GlobalSearch() {
  const [text, setText] = useState('')
  const [active, setActive] = useState(0)
  const { open, setOpen, ref } = usePopover()
  const navigate = useNavigate()
  const listId = useId()

  const term = useDeferredValue(text.trim())
  const { data, isError, isPlaceholderData } = useQuery({
    queryKey: ['search', term],
    queryFn: () => api<SearchResults>(`/search?q=${encodeURIComponent(term)}`),
    enabled: term !== '',
    placeholderData: keepPreviousData,
  })
  const groups = GROUPS.map((group) => ({
    ...group,
    items: (data?.[group.kind] ?? []).map((item) => ({ ...item, to: `${group.path}/${item.id}` })),
  })).filter((group) => group.items.length > 0)
  const options = groups.flatMap((group) => group.items)
  const showing = open && text.trim() !== '' && (Boolean(data) || isError)
  // While the next search is on its way, the list still shows the previous one.
  const current = term === text.trim() && !isPlaceholderData
  const optionId = (to: string) => `${listId}${to}`

  const activeId = showing && options[active] ? optionId(options[active].to) : undefined
  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' })
  }, [activeId])

  const go = (to: string) => {
    setOpen(false)
    setText('')
    void navigate(to)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') return setOpen(false)
    if (!showing || options.length === 0) return
    if (event.key === 'Enter' && current) go(options[active].to)
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    setActive((active + step + options.length) % options.length)
  }

  return (
    <div className="global-search" ref={ref}>
      <div className="search-box">
        <Icon name="search" size={16} />
        <input
          type="text"
          role="combobox"
          aria-label="Buscar en todo"
          aria-expanded={showing}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeId}
          placeholder="Buscar en todo"
          autoComplete="off"
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            setActive(0)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onBlur={(event) => {
            if (!ref.current?.contains(event.relatedTarget)) setOpen(false)
          }}
          onKeyDown={onKeyDown}
        />
      </div>
      {showing && (
        <div className="search-results" id={listId} role="listbox" aria-label="Resultados">
          {isError && <p className="muted">No se pudo buscar. Inténtalo de nuevo.</p>}
          {!isError && options.length === 0 && <p className="muted">No hay resultados para «{text.trim()}»</p>}
          {!isError &&
            groups.map((group) => (
              <div key={group.kind} role="group" aria-label={group.title}>
                <span className="search-group">{group.title}</span>
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    id={optionId(item.to)}
                    type="button"
                    role="option"
                    tabIndex={-1}
                    aria-selected={options[active]?.to === item.to}
                    onMouseEnter={() => setActive(options.findIndex((option) => option.to === item.to))}
                    onClick={() => go(item.to)}
                  >
                    <span>{item.name}</span>
                    {item.organization_name && <span className="sub">{item.organization_name}</span>}
                  </button>
                ))}
              </div>
            ))}
        </div>
      )}
    </div>
  )
}
