import { detectFields } from '../lib/form-detector'
import { getCV, getSettings } from '../lib/storage'
import type { StartFillMessage, FillResultMessage, FillInstruction } from '../types'

chrome.runtime.onMessage.addListener(
  (message: StartFillMessage, _sender, sendResponse: (r: { ok: boolean; error?: string; count?: number }) => void) => {
    if (message.type !== 'START_FILL') return false

    handleFill()
      .then((count) => sendResponse({ ok: true, count }))
      .catch((err: Error) => sendResponse({ ok: false, error: err.message }))

    return true
  }
)

async function handleFill(): Promise<number> {
  const [cv, settings] = await Promise.all([getCV(), getSettings()])

  if (!cv) throw new Error('No CV uploaded. Please upload your CV in the extension options.')
  if (!settings.apiKey && settings.providerId !== 'ollama') {
    throw new Error('No API key configured. Please set your API key in the extension options.')
  }

  const fields = detectFields()
  if (fields.length === 0) throw new Error('No fillable form fields found on this page.')

  // Serialize fields (no DOM elements — they can't cross message boundaries)
  const serializedFields = fields.map(({ id, label, type, name, tagName, options }) => ({
    id,
    label,
    type,
    name,
    tagName,
    options,
  }))

  const response = await chrome.runtime.sendMessage({
    type: 'FILL_FORM',
    fields: serializedFields,
    cvText: cv.rawText,
    settings,
  }) as FillResultMessage

  if (response.error) throw new Error(response.error)

  applyInstructions(response.instructions)
  return response.instructions.length
}

function applyInstructions(instructions: FillInstruction[]): void {
  for (const { fieldId, value } of instructions) {
    const el = document.querySelector<HTMLElement>(`[data-easy-apply-id="${fieldId}"]`)
    if (!el) continue

    if (el instanceof HTMLSelectElement) {
      fillSelect(el, value)
    } else if (el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement) {
      fillInput(el, value)
    }
  }
}

function fillInput(el: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  // Focus to trigger any focus-based listeners
  el.focus()

  // Use native input value setter to work with React/Vue controlled inputs
  const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
    el instanceof HTMLInputElement ? HTMLInputElement.prototype : HTMLTextAreaElement.prototype,
    'value'
  )?.set

  if (nativeInputValueSetter) {
    nativeInputValueSetter.call(el, value)
  } else {
    el.value = value
  }

  el.dispatchEvent(new Event('input', { bubbles: true }))
  el.dispatchEvent(new Event('change', { bubbles: true }))
  el.blur()
}

function fillSelect(el: HTMLSelectElement, value: string): void {
  const optionToSelect = Array.from(el.options).find(
    (o) => o.text.trim().toLowerCase() === value.trim().toLowerCase() ||
           o.value.toLowerCase() === value.trim().toLowerCase()
  )

  if (optionToSelect) {
    el.value = optionToSelect.value
    el.dispatchEvent(new Event('change', { bubbles: true }))
  }
}
