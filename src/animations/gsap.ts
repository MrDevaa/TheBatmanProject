import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { CustomEase } from 'gsap/CustomEase'

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, CustomEase)

// Courbes « cinéma » : départ franc, arrivée très douce.
CustomEase.create('cinema', 'M0,0 C0.25,0.1 0.1,1 1,1')
CustomEase.create('curtain', 'M0,0 C0.7,0 0.2,1 1,1')

gsap.defaults({ ease: 'cinema', duration: 1 })

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  )
}

export { gsap, ScrollTrigger, SplitText }
