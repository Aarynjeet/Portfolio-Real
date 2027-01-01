import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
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
      'I build full-stack apps and investigate security alerts.',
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

  it('groups the main sections and makes the resume available from Home', () => {
    const { container } = render(<App />)
    expect(
      Array.from(container.querySelectorAll('main > section'), (el) => el.id),
    ).toEqual(['top', 'projects', 'experience', 'about'])
    expect(container.querySelectorAll('#experience section')).toHaveLength(5)
    expect(container.querySelectorAll('.stack li')).toHaveLength(10)
    expect(
      container.querySelectorAll(
        'header a[href="/resume.pdf"],#top a[href="/resume.pdf"]',
      ),
    ).toHaveLength(2)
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
  it('uses a native portrait disclosure', async () => {
    const user = userEvent.setup()
    const { container } = render(<App />)
    const details =
      container.querySelector<HTMLDetailsElement>('.portrait details')!
    expect(details.open).toBe(false)
    await user.click(details.querySelector('summary')!)
    expect(details.open).toBe(true)
    expect(details.textContent).toContain('Beyblade anime art style')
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
    const { container } = render(<App />)
    await userEvent.click(
      screen.getByRole('button', { name: 'SIEM monitoring' }),
    )
    expect(container.querySelector('.evidence a')?.getAttribute('href')).toBe(
      '#role-safeaeon',
    )
  })
  it('shows undated certificates', () => {
    const { container } = render(<App />)
    expect(container.querySelector('#certifications')?.textContent).toContain(
      'CPR/AED Level C',
    )
    expect(container.querySelector('#certifications')?.textContent).not.toMatch(
      /Issued|Expires|undefined/,
    )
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

describe('portfolio appearance', () => {
  it('remembers the keyboard selection and leaves sound off', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<App />)
    const dragon = screen.getByRole('button', { name: 'Dragon' })
    dragon.focus()
    await user.keyboard('{Enter}')
    expect(document.documentElement.dataset.look).toBe('violet')
    unmount()
    render(<App />)
    expect(
      screen
        .getByRole('button', { name: 'Dragon' })
        .getAttribute('aria-pressed'),
    ).toBe('true')
    expect(
      screen
        .getByRole('button', { name: 'Thunder sound' })
        .getAttribute('aria-pressed'),
    ).toBe('false')
    await user.click(screen.getByRole('button', { name: 'Pegasus' }))
    expect(document.documentElement.dataset.look).toBe('pegasus')
    localStorage.clear()
  })
  it('previews ember without replacing the saved preference', () => {
    history.replaceState(null, '', '/?dragon=ember')
    try {
      render(<App />)
      expect(document.documentElement.dataset.look).toBe('ember')
      expect(localStorage.getItem('creature')).toBeNull()
    } finally {
      history.replaceState(null, '', '/')
    }
  })
})
