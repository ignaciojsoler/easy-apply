import type { CVData, UserSettings } from '../types'

const CV_KEY = 'easy_apply_cv'
const SETTINGS_KEY = 'easy_apply_settings'

const DEFAULT_SETTINGS: UserSettings = {
  providerId: 'deepseek',
  apiKey: '',
  model: 'deepseek-chat',
  customBaseURL: '',
}

export async function getCV(): Promise<CVData | null> {
  const result = await chrome.storage.local.get(CV_KEY)
  return (result[CV_KEY] as CVData) ?? null
}

export async function setCV(cv: CVData): Promise<void> {
  await chrome.storage.local.set({ [CV_KEY]: cv })
}

export async function clearCV(): Promise<void> {
  await chrome.storage.local.remove(CV_KEY)
}

export async function getSettings(): Promise<UserSettings> {
  const result = await chrome.storage.local.get(SETTINGS_KEY)
  return { ...DEFAULT_SETTINGS, ...(result[SETTINGS_KEY] as Partial<UserSettings>) }
}

export async function setSettings(settings: UserSettings): Promise<void> {
  await chrome.storage.local.set({ [SETTINGS_KEY]: settings })
}
