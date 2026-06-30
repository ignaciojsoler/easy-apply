<script lang="ts">
  import { onMount } from 'svelte'
  import { PROVIDERS, getProvider } from '../lib/providers'
  import { getCV, setCV, clearCV, getSettings, setSettings } from '../lib/storage'
  import { parseCV } from '../lib/cv-parser'
  import type { CVData, UserSettings } from '../types'

  let cv: CVData | null = null
  let settings: UserSettings = { providerId: 'deepseek', apiKey: '', model: 'deepseek-chat', customBaseURL: '' }
  let saveStatus: '' | 'saving' | 'saved' | 'error' = ''
  let cvStatus: '' | 'parsing' | 'done' | 'error' = ''
  let cvError = ''
  let isDragging = false
  let fileInput: HTMLInputElement

  $: currentProvider = getProvider(settings.providerId)
  $: showCustomURL = settings.providerId === 'custom' || settings.providerId === 'ollama'
  $: showApiKey = currentProvider.needsKey

  onMount(async () => {
    ;[cv, settings] = await Promise.all([getCV(), getSettings()])
  })

  function onProviderChange() {
    const provider = getProvider(settings.providerId)
    settings.model = provider.defaultModel
    settings.customBaseURL = provider.baseURL
  }

  async function handleFileSelect(file: File) {
    if (!file) return
    cvStatus = 'parsing'
    cvError = ''

    try {
      const rawText = await parseCV(file)
      if (!rawText.trim()) throw new Error('Could not extract text from the file. Try a text-based PDF.')

      const newCV: CVData = { rawText, fileName: file.name, uploadedAt: Date.now() }
      await setCV(newCV)
      cv = newCV
      cvStatus = 'done'
    } catch (err: unknown) {
      cvError = err instanceof Error ? err.message : 'Failed to parse CV'
      cvStatus = 'error'
    }
  }

  function onFileInputChange(e: Event) {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (file) handleFileSelect(file)
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    isDragging = false
    const file = e.dataTransfer?.files[0]
    if (file) handleFileSelect(file)
  }

  async function handleClearCV() {
    await clearCV()
    cv = null
    cvStatus = ''
  }

  async function handleSave() {
    saveStatus = 'saving'
    try {
      await setSettings(settings)
      saveStatus = 'saved'
      setTimeout(() => { saveStatus = '' }, 2000)
    } catch {
      saveStatus = 'error'
    }
  }

  function formatDate(ts: number): string {
    return new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
  }
</script>

<div class="page">
  <div class="container">
    <header>
      <div class="logo">
        <span class="logo-icon">✦</span>
        <h1>Easy Apply</h1>
      </div>
      <p class="subtitle">Configure your AI provider and upload your CV</p>
    </header>

    <!-- CV Section -->
    <section class="card">
      <h2>Your CV</h2>

      {#if cv}
        <div class="cv-info-row">
          <div class="cv-detail">
            <span class="cv-name">📄 {cv.fileName}</span>
            <span class="cv-date">Uploaded {formatDate(cv.uploadedAt)} · {Math.round(cv.rawText.length / 1000)}k chars extracted</span>
          </div>
          <button class="btn btn-danger-sm" on:click={handleClearCV}>Remove</button>
        </div>

        <button class="btn btn-secondary" on:click={() => fileInput.click()}>Replace CV</button>
      {:else}
        <div
          class="drop-zone"
          class:dragging={isDragging}
          on:dragover|preventDefault={() => { isDragging = true }}
          on:dragleave={() => { isDragging = false }}
          on:drop={onDrop}
          on:click={() => fileInput.click()}
          role="button"
          tabindex="0"
          on:keydown={(e) => e.key === 'Enter' && fileInput.click()}
        >
          <span class="drop-icon">📄</span>
          <p>Drop your CV here or <strong>click to browse</strong></p>
          <p class="drop-hint">PDF or TXT supported</p>
        </div>
      {/if}

      <input
        bind:this={fileInput}
        type="file"
        accept=".pdf,.txt,.docx"
        hidden
        on:change={onFileInputChange}
      />

      {#if cvStatus === 'parsing'}
        <p class="status-msg parsing">⏳ Extracting text from your CV...</p>
      {:else if cvStatus === 'done'}
        <p class="status-msg success">✓ CV uploaded successfully!</p>
      {:else if cvStatus === 'error'}
        <p class="status-msg error">✕ {cvError}</p>
      {/if}
    </section>

    <!-- AI Provider Section -->
    <section class="card">
      <h2>AI Provider</h2>

      <div class="field">
        <label for="provider">Provider</label>
        <select id="provider" bind:value={settings.providerId} on:change={onProviderChange}>
          {#each PROVIDERS as provider}
            <option value={provider.id}>
              {provider.name}{provider.free ? ' (free tier)' : ''}
            </option>
          {/each}
        </select>
        {#if currentProvider.notes}
          <p class="field-hint">{currentProvider.notes}</p>
        {/if}
      </div>

      <div class="field">
        <label for="model">Model</label>
        <input
          id="model"
          type="text"
          bind:value={settings.model}
          placeholder="e.g. deepseek-chat"
        />
        <p class="field-hint">You can use any model name supported by the provider</p>
      </div>

      {#if showApiKey}
        <div class="field">
          <label for="apikey">API Key</label>
          <input
            id="apikey"
            type="password"
            bind:value={settings.apiKey}
            placeholder={currentProvider.keyPlaceholder}
            autocomplete="off"
          />
          <p class="field-hint">Stored locally in your browser. Never sent to our servers.</p>
        </div>
      {/if}

      {#if showCustomURL}
        <div class="field">
          <label for="baseurl">Base URL</label>
          <input
            id="baseurl"
            type="text"
            bind:value={settings.customBaseURL}
            placeholder="http://localhost:11434/v1"
          />
        </div>
      {/if}

      <button class="btn btn-primary" on:click={handleSave} disabled={saveStatus === 'saving'}>
        {#if saveStatus === 'saving'}Saving...
        {:else if saveStatus === 'saved'}✓ Saved!
        {:else}Save Settings{/if}
      </button>

      {#if saveStatus === 'error'}
        <p class="status-msg error">Failed to save settings.</p>
      {/if}
    </section>

    <!-- Provider quick-reference -->
    <section class="card providers-table">
      <h2>Supported Providers</h2>
      <table>
        <thead>
          <tr>
            <th>Provider</th>
            <th>Free tier</th>
            <th>Best model</th>
          </tr>
        </thead>
        <tbody>
          {#each PROVIDERS as p}
            <tr>
              <td>{p.name}</td>
              <td>{p.free ? '✓' : '—'}</td>
              <td><code>{p.defaultModel || 'custom'}</code></td>
            </tr>
          {/each}
        </tbody>
      </table>
    </section>
  </div>
</div>

<style>
  .page {
    min-height: 100vh;
    padding: 40px 20px;
    background: #0f172a;
  }

  .container {
    max-width: 560px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  header { text-align: center; }

  .logo {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    margin-bottom: 6px;
  }

  .logo-icon { color: #6366f1; font-size: 24px; }

  h1 { font-size: 24px; font-weight: 700; }

  .subtitle { color: #64748b; font-size: 14px; }

  .card {
    background: #1e293b;
    border-radius: 14px;
    padding: 24px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  h2 { font-size: 16px; font-weight: 600; color: #f1f5f9; }

  .drop-zone {
    border: 2px dashed #334155;
    border-radius: 10px;
    padding: 32px 20px;
    text-align: center;
    cursor: pointer;
    transition: border-color 0.15s, background 0.15s;
    color: #64748b;
    font-size: 14px;
  }

  .drop-zone:hover, .drop-zone.dragging {
    border-color: #6366f1;
    background: #1a2035;
    color: #e2e8f0;
  }

  .drop-icon { font-size: 36px; display: block; margin-bottom: 8px; }

  .drop-hint { font-size: 12px; margin-top: 4px; color: #475569; }

  .cv-info-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    background: #0f172a;
    border-radius: 8px;
    padding: 12px 14px;
  }

  .cv-detail { display: flex; flex-direction: column; gap: 3px; }

  .cv-name { font-size: 13px; font-weight: 600; color: #e2e8f0; }

  .cv-date { font-size: 11px; color: #64748b; }

  .field {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  label {
    font-size: 13px;
    font-weight: 500;
    color: #94a3b8;
  }

  input, select {
    background: #0f172a;
    border: 1px solid #334155;
    border-radius: 8px;
    padding: 10px 12px;
    font-size: 14px;
    color: #e2e8f0;
    outline: none;
    transition: border-color 0.15s;
    width: 100%;
    font-family: inherit;
  }

  input:focus, select:focus { border-color: #6366f1; }

  select option { background: #1e293b; }

  .field-hint { font-size: 11px; color: #475569; }

  .btn {
    padding: 11px 16px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    border: none;
    transition: opacity 0.15s;
    font-family: inherit;
  }

  .btn:disabled { opacity: 0.5; cursor: not-allowed; }

  .btn-primary {
    background: #6366f1;
    color: white;
    width: 100%;
  }

  .btn-primary:hover:not(:disabled) { background: #4f46e5; }

  .btn-secondary {
    background: #334155;
    color: #e2e8f0;
  }

  .btn-secondary:hover { background: #475569; }

  .btn-danger-sm {
    background: #450a0a;
    color: #f87171;
    padding: 6px 12px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    border: none;
    white-space: nowrap;
    flex-shrink: 0;
    font-family: inherit;
  }

  .btn-danger-sm:hover { background: #7f1d1d; }

  .status-msg {
    font-size: 13px;
    padding: 10px 14px;
    border-radius: 8px;
  }

  .status-msg.parsing { background: #1e293b; color: #94a3b8; }
  .status-msg.success { background: #052e16; color: #4ade80; }
  .status-msg.error { background: #2d0a0a; color: #f87171; }

  .providers-table table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }

  .providers-table th {
    text-align: left;
    color: #64748b;
    font-weight: 500;
    padding: 6px 8px;
    border-bottom: 1px solid #334155;
  }

  .providers-table td {
    padding: 8px 8px;
    color: #94a3b8;
    border-bottom: 1px solid #1e3a5f20;
  }

  .providers-table tr:last-child td { border-bottom: none; }

  code {
    background: #0f172a;
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 11px;
    color: #818cf8;
  }
</style>
