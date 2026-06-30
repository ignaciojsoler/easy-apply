import { fillForm } from '../lib/ai'
import type { BackgroundMessage, BackgroundResponse } from '../types'

chrome.runtime.onMessage.addListener(
  (message: BackgroundMessage, _sender, sendResponse: (r: BackgroundResponse) => void) => {
    if (message.type !== 'FILL_FORM') return false

    const { fields, cvText, settings } = message

    fillForm(fields, cvText, settings)
      .then((instructions) => {
        sendResponse({ type: 'FILL_RESULT', instructions })
      })
      .catch((err: Error) => {
        sendResponse({ type: 'FILL_RESULT', instructions: [], error: err.message })
      })

    // Return true to keep the message channel open for async response
    return true
  }
)
