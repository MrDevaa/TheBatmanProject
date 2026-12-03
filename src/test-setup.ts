// API du navigateur absentes de jsdom, nécessaires à GSAP et Lenis.
// matchMedia répond « oui » à tout : prefers-reduced-motion est donc actif et
// les animations sont désactivées pendant les tests.
import { vi } from 'vitest'

window.matchMedia ??= ((query: string) => ({
  matches: true,
  media: query,
  onchange: null,
  addListener: vi.fn(),
  removeListener: vi.fn(),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  dispatchEvent: vi.fn(),
})) as unknown as typeof window.matchMedia

window.scrollTo = vi.fn() as unknown as typeof window.scrollTo
