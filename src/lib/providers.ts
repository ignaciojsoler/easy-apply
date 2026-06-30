export interface Provider {
  id: string
  name: string
  baseURL: string
  defaultModel: string
  free: boolean
  needsKey: boolean
  keyPlaceholder: string
  notes?: string
}

export const PROVIDERS: Provider[] = [
  {
    id: 'deepseek',
    name: 'DeepSeek',
    baseURL: 'https://api.deepseek.com/v1',
    defaultModel: 'deepseek-chat',
    free: true,
    needsKey: true,
    keyPlaceholder: 'sk-...',
    notes: 'Very cheap, excellent quality. Get key at platform.deepseek.com',
  },
  {
    id: 'qwen',
    name: 'Qwen (Alibaba)',
    baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    defaultModel: 'qwen-turbo',
    free: true,
    needsKey: true,
    keyPlaceholder: 'sk-...',
    notes: 'Free tier available. Get key at dashscope.aliyuncs.com',
  },
  {
    id: 'gemini',
    name: 'Gemini (Google)',
    baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai',
    defaultModel: 'gemini-2.0-flash',
    free: true,
    needsKey: true,
    keyPlaceholder: 'AIza...',
    notes: 'Free tier available. Get key at aistudio.google.com',
  },
  {
    id: 'openai',
    name: 'OpenAI',
    baseURL: 'https://api.openai.com/v1',
    defaultModel: 'gpt-4o-mini',
    free: false,
    needsKey: true,
    keyPlaceholder: 'sk-...',
    notes: 'Paid. Get key at platform.openai.com',
  },
  {
    id: 'anthropic',
    name: 'Claude (Anthropic)',
    baseURL: 'https://api.anthropic.com/v1',
    defaultModel: 'claude-haiku-4-5-20251001',
    free: false,
    needsKey: true,
    keyPlaceholder: 'sk-ant-...',
    notes: 'Paid. Get key at console.anthropic.com',
  },
  {
    id: 'ollama',
    name: 'Ollama (local)',
    baseURL: 'http://localhost:11434/v1',
    defaultModel: 'llama3',
    free: true,
    needsKey: false,
    keyPlaceholder: 'ollama',
    notes: '100% local and free. Install Ollama and pull a model first.',
  },
  {
    id: 'custom',
    name: 'Custom / Other',
    baseURL: '',
    defaultModel: '',
    free: true,
    needsKey: true,
    keyPlaceholder: 'API key',
    notes: 'Any OpenAI-compatible API endpoint.',
  },
]

export function getProvider(id: string): Provider {
  return PROVIDERS.find((p) => p.id === id) ?? PROVIDERS[0]
}
