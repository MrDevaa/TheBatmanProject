import { describe, it, expect } from 'vitest'
import { defineComponent, h, nextTick, ref, useTemplateRef } from 'vue'
import { mount } from '@vue/test-utils'
import { useFocusTrap } from '../useFocusTrap'

const Dialog = defineComponent({
  props: { open: Boolean },
  setup(props) {
    const root = useTemplateRef<HTMLElement>('root')
    const active = ref(props.open)
    useFocusTrap(root, active)
    return { active }
  },
  render() {
    return h('div', [
      h('button', { id: 'outside' }, 'dehors'),
      h('div', { ref: 'root' }, [h('button', { id: 'a' }, 'A'), h('button', { id: 'b' }, 'B')]),
    ])
  },
})

function tab(shiftKey = false) {
  const event = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, cancelable: true })
  document.dispatchEvent(event)
  return event
}

describe('useFocusTrap', () => {
  it('fait boucler Tab dans le conteneur puis rend le focus', async () => {
    const wrapper = mount(Dialog, { attachTo: document.body })
    const outside = wrapper.find<HTMLButtonElement>('#outside').element
    const a = wrapper.find<HTMLButtonElement>('#a').element
    const b = wrapper.find<HTMLButtonElement>('#b').element
    // jsdom ne calcule pas la mise en page : on simule des éléments visibles
    for (const el of [a, b]) Object.defineProperty(el, 'offsetParent', { get: () => document.body })

    outside.focus()
    wrapper.vm.active = true
    await nextTick()

    b.focus()
    expect(tab().defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(a)

    expect(tab(true).defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(b)

    wrapper.vm.active = false
    await nextTick()
    expect(document.activeElement).toBe(outside)
    wrapper.unmount()
  })
})
