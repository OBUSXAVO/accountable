import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { keys } from '../api/queries'
import type { Contact, Organization } from '../api/types'
import { renderWithData } from '../test/render'
import { DealForm, parseProbability, parseValue, PROBABILITY_MESSAGE } from './DealForm'

const organizations: Organization[] = [
  { id: 1, name: 'Acme', website: null, industry: null, notes: null },
  { id: 2, name: 'Globex', website: null, industry: null, notes: null },
]

const contact = (id: number, name: string, organization_id: number | null): Contact => ({
  id,
  first_name: name,
  last_name: null,
  name,
  email: null,
  phone: null,
  job_title: null,
  organization_id,
  organization_name: null,
  status: 'lead',
})

const contacts = [contact(1, 'Ana', 1), contact(2, 'Bruno', 1), contact(3, 'Carla', 2), contact(4, 'Libre', null)]

function renderForm(props: Partial<Parameters<typeof DealForm>[0]> = {}) {
  return renderWithData(<DealForm onClose={() => {}} {...props} />, [
    [keys.organizations, organizations],
    [keys.contacts, contacts],
  ])
}

const contactOptions = () =>
  within(screen.getByLabelText('Contacto principal'))
    .getAllByRole('option')
    .map((o) => o.textContent)
    .slice(1)

afterEach(() => vi.restoreAllMocks())

describe('DealForm', () => {
  it('offers only the contacts of the chosen organization', async () => {
    renderForm()
    expect(screen.getByLabelText('Contacto principal')).toBeDisabled()
    await userEvent.selectOptions(screen.getByLabelText('Organización'), 'Acme')
    expect(contactOptions()).toEqual(['Ana', 'Bruno'])
    await userEvent.selectOptions(screen.getByLabelText('Contacto principal'), 'Bruno')
    await userEvent.selectOptions(screen.getByLabelText('Organización'), 'Globex')
    expect(contactOptions()).toEqual(['Carla'])
    expect(screen.getByLabelText('Contacto principal')).toHaveValue('')
  })

  it('fills the probability when the stage is chosen', async () => {
    renderForm()
    expect(screen.getByLabelText('Probabilidad (%)')).toHaveValue('10')
    await userEvent.selectOptions(screen.getByLabelText('Etapa'), 'Negociación')
    expect(screen.getByLabelText('Probabilidad (%)')).toHaveValue('75')
    await userEvent.selectOptions(screen.getByLabelText('Etapa'), 'Perdido')
    expect(screen.getByLabelText('Probabilidad (%)')).toHaveValue('0')
  })

  it('starts with the stage of the column it was opened from', () => {
    renderForm({ defaults: { stage: 'qualified' } })
    expect(screen.getByLabelText('Etapa')).toHaveValue('qualified')
    expect(screen.getByLabelText('Probabilidad (%)')).toHaveValue('25')
  })

  it.each(['101', '-1', '50,5', '50.5', 'abc'])('rejects the probability %s', async (value) => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    renderForm()
    const input = screen.getByLabelText('Probabilidad (%)')
    await userEvent.clear(input)
    await userEvent.type(input, value)
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(await screen.findByText(PROBABILITY_MESSAGE)).toBeInTheDocument()
    expect(fetchSpy).not.toHaveBeenCalled()
  })
})

describe('form parsers', () => {
  it('reads probabilities as whole numbers from 0 to 100', () => {
    expect(parseProbability('0')).toBe(0)
    expect(parseProbability('100')).toBe(100)
    expect(parseProbability('101')).toBeNull()
    expect(parseProbability('7.5')).toBeNull()
  })

  it('reads values with or without thousands separators', () => {
    expect(parseValue('12500')).toBe(12500)
    expect(parseValue('12.500')).toBe(12500)
    expect(parseValue('12 500')).toBe(12500)
    expect(parseValue('12,50')).toBeNull()
    expect(parseValue('-3')).toBeNull()
  })
})
