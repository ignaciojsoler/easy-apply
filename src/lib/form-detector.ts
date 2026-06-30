import type { FormField } from '../types'

const IGNORED_TYPES = new Set(['hidden', 'submit', 'reset', 'button', 'image', 'file', 'checkbox', 'radio'])

let fieldCounter = 0

export function detectFields(): FormField[] {
  fieldCounter = 0
  const fields: FormField[] = []

  const inputs = document.querySelectorAll<HTMLInputElement>('input')
  const textareas = document.querySelectorAll<HTMLTextAreaElement>('textarea')
  const selects = document.querySelectorAll<HTMLSelectElement>('select')

  inputs.forEach((el) => {
    if (IGNORED_TYPES.has(el.type)) return
    if (!isVisible(el)) return
    fields.push(elementToField(el))
  })

  textareas.forEach((el) => {
    if (!isVisible(el)) return
    fields.push(elementToField(el))
  })

  selects.forEach((el) => {
    if (!isVisible(el)) return
    fields.push(elementToSelectField(el))
  })

  return fields
}

function isVisible(el: HTMLElement): boolean {
  const style = window.getComputedStyle(el)
  if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false
  const rect = el.getBoundingClientRect()
  return rect.width > 0 && rect.height > 0
}

function elementToField(el: HTMLInputElement | HTMLTextAreaElement): FormField {
  const id = ensureId(el)
  return {
    id,
    label: resolveLabel(el),
    type: el instanceof HTMLInputElement ? el.type || 'text' : 'textarea',
    name: el.name || el.id || '',
    tagName: el.tagName.toLowerCase(),
  }
}

function elementToSelectField(el: HTMLSelectElement): FormField {
  const id = ensureId(el)
  const options = Array.from(el.options)
    .map((o) => o.text.trim())
    .filter(Boolean)

  return {
    id,
    label: resolveLabel(el),
    type: 'select',
    name: el.name || el.id || '',
    tagName: 'select',
    options,
  }
}

function ensureId(el: HTMLElement): string {
  if (!el.dataset.easyApplyId) {
    el.dataset.easyApplyId = `eaf_${++fieldCounter}`
  }
  return el.dataset.easyApplyId
}

function resolveLabel(el: HTMLElement): string {
  // 1. Explicit label[for]
  const id = (el as HTMLInputElement).id
  if (id) {
    const label = document.querySelector<HTMLLabelElement>(`label[for="${id}"]`)
    if (label) return label.innerText.trim()
  }

  // 2. aria-label
  const ariaLabel = el.getAttribute('aria-label')
  if (ariaLabel) return ariaLabel.trim()

  // 3. aria-labelledby
  const labelledBy = el.getAttribute('aria-labelledby')
  if (labelledBy) {
    const labelEl = document.getElementById(labelledBy)
    if (labelEl) return labelEl.innerText.trim()
  }

  // 4. placeholder
  const placeholder = (el as HTMLInputElement).placeholder
  if (placeholder) return placeholder.trim()

  // 5. name attribute
  const name = (el as HTMLInputElement).name
  if (name) return name.replace(/[-_]/g, ' ').trim()

  // 6. Closest ancestor label text
  const parentLabel = el.closest('label')
  if (parentLabel) return parentLabel.innerText.replace((el as HTMLInputElement).value || '', '').trim()

  // 7. Preceding sibling or parent text node
  const preceding = findPrecedingText(el)
  if (preceding) return preceding

  return 'unknown field'
}

function findPrecedingText(el: HTMLElement): string {
  let node: Node | null = el.previousSibling
  while (node) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent?.trim()
      if (text) return text
    }
    if (node.nodeType === Node.ELEMENT_NODE) {
      const text = (node as HTMLElement).innerText?.trim()
      if (text) return text
    }
    node = node.previousSibling
  }

  // Walk up one level and try parent's preceding text
  const parent = el.parentElement
  if (parent && parent.tagName !== 'FORM' && parent.tagName !== 'BODY') {
    return findPrecedingText(parent)
  }

  return ''
}
