<script lang="ts">
  import { onMount } from 'svelte'
  import { getCV, getSettings } from '../lib/storage'
  import type { CVData } from '../types'

  let cv: CVData | null = null
  let status: 'idle' | 'filling' | 'done' | 'error' = 'idle'
  let statusMessage = ''
  let filledCount = 0

  onMount(async () => {
    cv = await getCV()
  })

  function formatDate(ts: number): string {
    return new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
  }

  async function handleFill() {
    status = 'filling'
    statusMessage = 'Detecting form fields...'
    filledCount = 0

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
      if (!tab?.id) throw new Error('No active tab found')

      const response = await chrome.tabs.sendMessage(tab.id, { type: 'START_FILL' }) as {
        ok: boolean
        error?: string
        count?: number
      }

      if (!response.ok) throw new Error(response.error ?? 'Unknown error')

      filledCount = response.count ?? 0
      status = 'done'
      statusMessage = `Filled ${filledCount} field${filledCount !== 1 ? 's' : ''} successfully!`
    } catch (err: unknown) {
      status = 'error'
      statusMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
    }
  }

  function openOptions() {
    chrome.runtime.openOptionsPage()
  }

  function reset() {
    status = 'idle'
    statusMessage = ''
  }
</script>

<div class="popup">
  <header>
    <div class="logo">
      <span class="logo-icon">✦</span>
      <span class="logo-text">Easy Apply</span>
    </div>
    <button class="settings-btn" on:click={openOptions} title="Settings">⚙</button>
  </header>

  <main>
    {#if !cv}
      <div class="empty-state">
        <div class="empty-icon">📄</div>
        <p>No CV uploaded yet.</p>
        <button class="btn btn-primary" on:click={openOptions}>Upload CV in Settings</button>
      </div>
    {:else}
      <div class="cv-card">
        <div class="cv-icon">📄</div>
        <div class="cv-info">
          <div class="cv-name">{cv.fileName}</div>
          <div class="cv-date">Uploaded {formatDate(cv.uploadedAt)}</div>
        </div>
      </div>

      {#if status === 'idle'}
        <button class="btn btn-primary fill-btn" on:click={handleFill}>
          ✦ Fill This Page
        </button>
      {:else if status === 'filling'}
        <div class="status filling">
          <div class="spinner"></div>
          <span>{statusMessage}</span>
        </div>
      {:else if status === 'done'}
        <div class="status success">
          <span class="status-icon">✓</span>
          <span>{statusMessage}</span>
        </div>
        <button class="btn btn-secondary" on:click={reset}>Fill Again</button>
      {:else if status === 'error'}
        <div class="status error">
          <span class="status-icon">✕</span>
          <span>{statusMessage}</span>
        </div>
        <button class="btn btn-secondary" on:click={reset}>Try Again</button>
      {/if}
    {/if}
  </main>

  <footer>
    <button class="link-btn" on:click={openOptions}>Settings & API Key</button>
  </footer>
</div>

<style>
  .popup {
    display: flex;
    flex-direction: column;
    min-height: 200px;
    padding: 0;
  }

  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px 14px;
    border-bottom: 1px solid #1e293b;
  }

  .logo {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 700;
    font-size: 15px;
  }

  .logo-icon {
    color: #6366f1;
    font-size: 18px;
  }

  .settings-btn {
    background: none;
    border: none;
    color: #64748b;
    cursor: pointer;
    font-size: 18px;
    padding: 2px;
    line-height: 1;
    transition: color 0.15s;
  }

  .settings-btn:hover { color: #e2e8f0; }

  main {
    flex: 1;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding: 10px 0;
    color: #94a3b8;
    text-align: center;
    font-size: 14px;
  }

  .empty-icon { font-size: 36px; }

  .cv-card {
    display: flex;
    align-items: center;
    gap: 12px;
    background: #1e293b;
    border-radius: 10px;
    padding: 12px 14px;
  }

  .cv-icon { font-size: 24px; }

  .cv-name {
    font-size: 13px;
    font-weight: 600;
    color: #e2e8f0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 190px;
  }

  .cv-date { font-size: 11px; color: #64748b; margin-top: 2px; }

  .btn {
    width: 100%;
    padding: 11px 16px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    border: none;
    transition: opacity 0.15s, transform 0.1s;
  }

  .btn:active { transform: scale(0.98); }
  .btn:disabled { opacity: 0.5; cursor: not-allowed; }

  .btn-primary {
    background: #6366f1;
    color: white;
  }

  .btn-primary:hover { background: #4f46e5; }

  .btn-secondary {
    background: #1e293b;
    color: #e2e8f0;
  }

  .btn-secondary:hover { background: #334155; }

  .fill-btn { font-size: 15px; padding: 13px; }

  .status {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 14px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 500;
  }

  .status.filling { background: #1e293b; color: #94a3b8; }
  .status.success { background: #052e16; color: #4ade80; }
  .status.error { background: #2d0a0a; color: #f87171; }

  .status-icon { font-size: 16px; }

  .spinner {
    width: 16px;
    height: 16px;
    border: 2px solid #334155;
    border-top-color: #6366f1;
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
    flex-shrink: 0;
  }

  @keyframes spin { to { transform: rotate(360deg); } }

  footer {
    padding: 10px 20px 14px;
    display: flex;
    justify-content: center;
    border-top: 1px solid #1e293b;
  }

  .link-btn {
    background: none;
    border: none;
    color: #64748b;
    cursor: pointer;
    font-size: 12px;
    text-decoration: underline;
    text-underline-offset: 2px;
  }

  .link-btn:hover { color: #94a3b8; }
</style>
