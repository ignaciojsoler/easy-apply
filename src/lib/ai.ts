import type { FormField, FillInstruction, UserSettings } from '../types'
import { getProvider } from './providers'

export async function fillForm(
  fields: FormField[],
  cvText: string,
  settings: UserSettings
): Promise<FillInstruction[]> {
  const provider = getProvider(settings.providerId)
  const baseURL = settings.providerId === 'custom' || settings.providerId === 'ollama'
    ? (settings.customBaseURL || provider.baseURL)
    : provider.baseURL

  const fieldList = fields
    .map((f) => {
      let desc = `- id: "${f.id}", label: "${f.label}", type: "${f.type}"`
      if (f.options && f.options.length > 0) {
        desc += `, options: [${f.options.slice(0, 20).map((o) => `"${o}"`).join(', ')}]`
      }
      return desc
    })
    .join('\n')

  const prompt = `You are helping fill a job application form. Using the candidate's CV below, fill in each form field with the most appropriate value.

CANDIDATE CV:
${cvText}

FORM FIELDS:
${fieldList}

INSTRUCTIONS:
- Return ONLY a JSON array, no markdown, no explanation.
- Each item: { "fieldId": "<id from above>", "value": "<value to fill>" }
- For select fields, pick one of the provided options (exact text match).
- Skip fields you cannot confidently fill — omit them from the array.
- For fields asking about skills, experience, motivation letters: write natural, professional text based on the CV.
- For checkboxes or boolean fields: use "true" or "false".
- Never invent information not present in the CV.

JSON array:`

  const isAnthropic = settings.providerId === 'anthropic'
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  let body: string
  let url: string

  if (isAnthropic) {
    headers['x-api-key'] = settings.apiKey
    headers['anthropic-version'] = '2023-06-01'
    url = `${baseURL}/messages`
    body = JSON.stringify({
      model: settings.model,
      max_tokens: 2048,
      messages: [{ role: 'user', content: prompt }],
    })
  } else {
    headers['Authorization'] = `Bearer ${settings.apiKey}`
    url = `${baseURL}/chat/completions`
    body = JSON.stringify({
      model: settings.model,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 2048,
      temperature: 0.1,
    })
  }

  const response = await fetch(url, { method: 'POST', headers, body })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`AI API error ${response.status}: ${errorText}`)
  }

  const data = await response.json()

  let rawContent: string
  if (isAnthropic) {
    rawContent = data.content?.[0]?.text ?? ''
  } else {
    rawContent = data.choices?.[0]?.message?.content ?? ''
  }

  return parseInstructions(rawContent)
}

function parseInstructions(raw: string): FillInstruction[] {
  // Strip potential markdown code fences
  const cleaned = raw
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim()

  try {
    const parsed = JSON.parse(cleaned)
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item): item is FillInstruction =>
          typeof item === 'object' &&
          typeof item.fieldId === 'string' &&
          typeof item.value === 'string'
      )
    }
  } catch {
    // Try to extract JSON array with regex as fallback
    const match = cleaned.match(/\[[\s\S]*\]/)
    if (match) {
      try {
        return JSON.parse(match[0])
      } catch {
        // ignore
      }
    }
  }

  return []
}
