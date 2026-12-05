import { describe, expect, it } from 'vitest'
import { blocks } from '@/blocks'
import { pageEditables, parseSitePath, richTextParagraphs } from '@/lib/site-edit'

describe('parseSitePath', () => {
  it('finds the language and the page', () => {
    expect(parseSitePath('/')).toEqual({ locale: 'en', slug: 'home' })
    expect(parseSitePath('/visit')).toEqual({ locale: 'en', slug: 'visit' })
    expect(parseSitePath('/es')).toEqual({ locale: 'es', slug: 'home' })
    expect(parseSitePath('/zh-hant/visit/?x=1#top')).toEqual({ locale: 'zh-Hant', slug: 'visit' })
  })
  it('has no page for listings and other routes', () => {
    expect(parseSitePath('/listings').slug).toBeNull()
    expect(parseSitePath('/es/listings/ava')).toEqual({ locale: 'es', slug: null })
    expect(parseSitePath('/locations').slug).toBeNull()
  })
})

const text = (t: string) => ({ type: 'text', text: t })
const rich = {
  root: {
    children: [
      { type: 'heading', children: [text('How it works')] },
      { type: 'paragraph', children: [text('Tell us '), text('about yourself.')] },
      { type: 'paragraph', children: [] },
    ],
  },
}

describe('richTextParagraphs', () => {
  it('returns each block of text, joined, without empty ones', () => {
    expect(richTextParagraphs(rich)).toEqual(['How it works', 'Tell us about yourself.'])
    expect(richTextParagraphs(null)).toEqual([])
  })
})

describe('pageEditables', () => {
  const page = {
    id: 7,
    layout: [
      { id: 'a1', blockType: 'hero', heading: ' Someone is looking for you ', subheading: 'Always free.', ctaLabel: 'Meet the members', ctaHref: '/listings' },
      { id: 'b2', blockType: 'content', body: rich },
      { id: 'c3', blockType: 'listingGrid', heading: '', limit: 6 },
      { blockType: 'hero', heading: 'No id: skipped' },
    ],
  }
  const items = pageEditables(page, blocks)

  it('lists the words of each section, not links, numbers or empty fields', () => {
    expect(items.filter((i) => i.kind === 'text').map((i) => [i.key, i.text, i.multiline])).toEqual([
      ['a1.heading', 'Someone is looking for you', false],
      ['a1.subheading', 'Always free.', true],
      ['a1.ctaLabel', 'Meet the members', false],
    ])
  })
  it('sends rich text to its admin form, one entry per paragraph', () => {
    const links = items.filter((i) => i.kind === 'link')
    expect(links.map((i) => i.text)).toEqual(['How it works', 'Tell us about yourself.'])
    expect(links.every((i) => i.adminUrl === '/admin/collections/pages/7')).toBe(true)
  })
  it('labels each entry with its section and field in both admin languages', () => {
    expect(items[0].label.zh).toBe('顶部大图和标语 · 标题')
    expect(items[0].label.en).toContain('Heading')
  })
})
