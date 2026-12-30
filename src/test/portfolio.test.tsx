import { describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { work } from '../data/work'
import App from '../App'

import { Contact } from '../components/Contact'

import { contact as links } from '../data/site'

describe('portfolio content and destinations', () => {
  it('has one H1, unique section IDs, and a real destination for every anchor', () => {
    const { container } = render(<App />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(
      'Aarynjeet',
    )
    const ids = [...container.querySelectorAll('[id]')].map(
      (element) => element.id,
    )
    expect(new Set(ids).size).toBe(ids.length)
    for (const link of container.querySelectorAll<HTMLAnchorElement>(
      'a[href^="#"]',
    )) {
      if (link.hash.startsWith('#project-')) {
        expect(work.some((item) => '#project-' + item.id === link.hash)).toBe(
          true,
        )
      } else
        expect(
          container.querySelector(link.getAttribute('href')!),
        ).not.toBeNull()
    }
    for (const link of container.querySelectorAll<HTMLAnchorElement>(
      'a[target="_blank"]',
    )) {
      expect(link.rel).toContain('noopener')
    }
  })

  it('offers the public profiles and the resume links', () => {
    render(<App />)
    expect(
      screen.getAllByRole('link', { name: 'GitHub' })[0].getAttribute('href'),
    ).toBe(links.github)
    expect(
      screen.getAllByRole('link', { name: 'LinkedIn' })[0].getAttribute('href'),
    ).toBe(links.linkedin)
    expect(
      screen.getByRole('link', { name: 'View Resume' }).getAttribute('href'),
    ).toBe('/resume.pdf')
    expect(
      screen
        .getByRole('link', { name: 'Download Resume' })
        .getAttribute('download'),
    ).toBe('resume.pdf')
  })

  it('links the same PDF from the Classic intro and Resume section', () => {
    const { container } = render(<App classic />)
    for (const selector of ['#top aside', '#resume']) {
      const group = within(container.querySelector<HTMLElement>(selector)!)
      const view = group.getByRole('link', { name: 'View Resume' })
      expect(view.getAttribute('href')).toBe('/resume.pdf')
      expect(view.getAttribute('target')).toBe('_blank')
      const download = group.getByRole('link', { name: 'Download Resume' })
      expect(download.getAttribute('href')).toBe('/resume.pdf')
      expect(download.getAttribute('download')).toBe('resume.pdf')
    }
  })

  it('filters the work and keeps ongoing research unlinked', async () => {
    render(<App />)
    await userEvent.click(
      screen.getByRole('button', { name: 'Machine Learning' }),
    )
    expect(screen.getByText('1 project')).toBeDefined()
    expect(screen.getByText('Circumplex')).toBeDefined()
    expect(screen.queryByText('VolunteerFlow')).toBeNull()
    expect(document.querySelector('article a[href^=http]')).toBeNull()
  })
})

describe('keyboard and disclosures', () => {
  it('closes mobile navigation after selecting a destination and on Escape', async () => {
    const user = userEvent.setup()
    const { container } = render(<App />)
    const toggle = container.querySelector('header summary')!
    await user.click(toggle)
    expect(String(toggle.parentElement!.hasAttribute('open'))).toBe('true')
    await user.click(
      within(screen.getByRole('navigation', { name: 'Sections' })).getByRole(
        'link',
        { name: 'Projects' },
      ),
    )
    expect(String(toggle.parentElement!.hasAttribute('open'))).toBe('false')
    await user.click(toggle)
    await user.keyboard('{Escape}')
    expect(String(toggle.parentElement!.hasAttribute('open'))).toBe('false')
    expect(document.activeElement).toBe(toggle)
  })

  it('makes skip-to-content the first keyboard focus target', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.tab()
    expect(document.activeElement).toBe(
      screen.getByRole('link', { name: 'Skip to content' }),
    )
  })

  it('uses native, operable technical disclosures', async () => {
    const user = userEvent.setup()
    const { container } = render(<App />)
    const details = container.querySelector<HTMLDetailsElement>(
      '#experience details',
    )!
    expect(details.open).toBe(false)
    await user.click(details.querySelector('summary')!)
    expect(details.open).toBe(true)
    expect(details.textContent).toContain('SIEM')
  })
})

describe('contact', () => {
  it('copies the supplied email and announces confirmation', async () => {
    const user = userEvent.setup()
    const write = vi
      .spyOn(navigator.clipboard, 'writeText')
      .mockResolvedValue(undefined)
    render(<Contact />)
    await user.click(screen.getByRole('button', { name: 'Copy email address' }))
    expect(write).toHaveBeenCalledWith('gillaarynjeet@gmail.com')
    expect(screen.getByRole('status').textContent).toBe(
      'Email address copied to clipboard.',
    )
  })

  it('offers manual copying if clipboard access is denied', async () => {
    const user = userEvent.setup()
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(
      new Error('Denied'),
    )
    render(<Contact />)
    await user.click(screen.getByRole('button', { name: 'Copy email address' }))
    expect(screen.getByRole('status').textContent).toContain('Address selected')
    expect(window.getSelection()?.toString()).toBe('gillaarynjeet@gmail.com')
  })
})

describe('shared data and optional sections', () => {
  it('reveals the roles behind a skill', async () => {
    const { container } = render(<App classic />)
    await userEvent.click(
      screen.getByRole('button', { name: 'SIEM monitoring' }),
    )
    expect(container.querySelector('.evidence a')?.getAttribute('href')).toBe(
      '#role-safeaeon',
    )
  })
  it('keeps the classic renderer independent and shows undated certificates', () => {
    const { container } = render(<App classic />)
    expect(container.querySelector('canvas,.sky')).toBeNull()
    expect(container.querySelector('#certifications')?.textContent).toContain(
      'CPR/AED Level C',
    )
    expect(container.querySelector('#certifications')?.textContent).not.toMatch(
      /Issued|Expires|undefined/,
    )
    expect(container.querySelector<HTMLDetailsElement>('.beyond')?.open).toBe(
      false,
    )
    expect(
      container.querySelectorAll('#experience details[open]'),
    ).toHaveLength(4)
  })
  it('lists skills without creating unsupported connections', async () => {
    const { container } = render(<App />)
    await userEvent.click(screen.getByRole('button', { name: 'Haskell' }))
    expect(container.querySelector('.evidence a')).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'REST APIs' }))
    expect(container.querySelector('.evidence a')?.getAttribute('href')).toBe(
      '#project-volunteerflow',
    )
  })
  it('keeps research in progress without a destination', () => {
    const research = work.find((p) => p.id === 'circumplex')
    expect(research?.status).toBe('In Progress')
    expect(research?.repo || research?.live).toBeUndefined()
  })
})
