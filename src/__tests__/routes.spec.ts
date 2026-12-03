import { describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia } from 'pinia'
import App from '@/App.vue'
import router from '@/router'
import { vReveal } from '@/directives/reveal'

const pages: [string, RegExp][] = [
  ['/', /THE BATMAN/],
  ['/films', /Les films/],
  ['/films/the-dark-knight-2008', /The Dark Knight/],
  ['/reseau', /Qui est lié/],
  ['/personnages', /Les alliés/],
  ['/ennemis', /La galerie des ennemis/],
  ['/acteurs', /Les acteurs de Batman/],
  ['/arsenal', /L'arsenal/],
  ['/univers', /L'univers étendu/],
  ['/gotham', /Carte de Gotham/],
  ['/batcomputer', /Batcomputer/],
  ['/quiz', /Les énigmes du Sphinx/],
  ['/films/inconnu', /Perdu dans Gotham/],
  ['/nimporte-quoi', /Perdu dans Gotham/],
]

describe('toutes les pages s’affichent', () => {
  it.each(pages)('%s', async (path, title) => {
    const errors: unknown[] = []
    const warn = vi.spyOn(console, 'warn').mockImplementation((...args) => errors.push(args))
    await router.push(path)
    await router.isReady()
    const wrapper = mount(App, {
      global: {
        plugins: [createPinia(), router],
        directives: { reveal: vReveal },
        stubs: { Transition: false },
      },
      attachTo: document.body,
    })
    await flushPromises()
    expect(wrapper.find('h1').text()).toMatch(title)
    expect(errors).toEqual([])
    warn.mockRestore()
    wrapper.unmount()
  })
})
