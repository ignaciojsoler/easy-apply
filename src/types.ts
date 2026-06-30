export interface CVData {
  rawText: string
  fileName: string
  uploadedAt: number
}

export interface UserSettings {
  providerId: string
  apiKey: string
  model: string
  customBaseURL?: string
}

export interface FormField {
  id: string
  label: string
  type: string
  name: string
  tagName: string
  options?: string[]
}

export interface FillInstruction {
  fieldId: string
  value: string
}

export interface FillFormMessage {
  type: 'FILL_FORM'
  fields: FormField[]
  cvText: string
  settings: UserSettings
}

export interface FillResultMessage {
  type: 'FILL_RESULT'
  instructions: FillInstruction[]
  error?: string
}

export interface StartFillMessage {
  type: 'START_FILL'
}

export type BackgroundMessage = FillFormMessage
export type BackgroundResponse = FillResultMessage
