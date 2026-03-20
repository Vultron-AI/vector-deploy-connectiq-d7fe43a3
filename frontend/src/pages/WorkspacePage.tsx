import { useState, useEffect, useRef, useCallback } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui'
import { uploadsApi } from '@/services/uploads'
import type { UploadedFile, ChatMessageData } from '@/services/uploads'

/* ─── File Upload Panel ─── */
function FileUploadPanel({
  files,
  activeFile,
  onSelect,
  onUpload,
  uploading,
}: {
  files: UploadedFile[]
  activeFile: UploadedFile | null
  onSelect: (f: UploadedFile) => void
  onUpload: (f: File) => void
  uploading: boolean
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragOver(false)
      const file = e.dataTransfer.files[0]
      if (file) onUpload(file)
    },
    [onUpload]
  )

  return (
    <div className="flex flex-col h-full">
      <div
        className="px-4 py-3 flex items-center justify-between shrink-0"
        style={{ borderBottom: '1px solid var(--color-border)' }}
      >
        <span
          className="text-xs font-semibold uppercase tracking-widest"
          style={{ color: 'var(--color-muted)', fontFamily: "'JetBrains Mono', monospace" }}
        >
          Files
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '12px' }}
        >
          {uploading ? '...' : '+ Upload'}
        </Button>
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) onUpload(file)
            e.target.value = ''
          }}
          data-testid="file-input"
        />
      </div>

      {/* Drop zone / file list */}
      <div className="flex-1 overflow-y-auto">
        {files.length === 0 ? (
          <div
            className="m-3 rounded-[var(--radius-md)] flex items-center justify-center transition-colors duration-150 cursor-pointer"
            style={{
              border: `2px dashed ${dragOver ? 'var(--color-accent)' : 'var(--color-border)'}`,
              background: dragOver ? 'var(--color-focus-ring)' : 'transparent',
              minHeight: '120px',
            }}
            onDragOver={(e) => {
              e.preventDefault()
              setDragOver(true)
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            data-testid="drop-zone"
          >
            <div className="text-center px-4">
              <svg
                className="mx-auto mb-2"
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="var(--color-muted)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              <p
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: '11px',
                  color: 'var(--color-muted)',
                }}
              >
                Drop a file or click to upload
              </p>
            </div>
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {files.map((f) => (
              <button
                key={f.id}
                onClick={() => onSelect(f)}
                className="w-full text-left px-3 py-2.5 rounded-[var(--radius-md)] transition-colors duration-100"
                style={{
                  background: activeFile?.id === f.id ? 'var(--color-focus-ring)' : 'transparent',
                  border:
                    activeFile?.id === f.id
                      ? '1px solid var(--lp-accent-border-light)'
                      : '1px solid transparent',
                  fontFamily: "'JetBrains Mono', monospace",
                }}
                data-testid={`file-item-${f.id}`}
              >
                <div
                  className="text-xs truncate"
                  style={{
                    color: activeFile?.id === f.id ? 'var(--color-accent)' : 'var(--color-fg)',
                    fontWeight: activeFile?.id === f.id ? 600 : 400,
                  }}
                >
                  {f.original_filename}
                </div>
                <div className="text-[10px] mt-0.5" style={{ color: 'var(--color-muted)' }}>
                  {formatSize(f.file_size)}
                </div>
              </button>
            ))}

            {/* Inline drop zone when files exist */}
            <div
              className="mt-2 rounded-[var(--radius-md)] flex items-center justify-center cursor-pointer transition-colors duration-150"
              style={{
                border: `1px dashed ${dragOver ? 'var(--color-accent)' : 'var(--color-border)'}`,
                background: dragOver ? 'var(--color-focus-ring)' : 'transparent',
                minHeight: '48px',
              }}
              onDragOver={(e) => {
                e.preventDefault()
                setDragOver(true)
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
            >
              <span
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: '10px',
                  color: 'var(--color-muted)',
                }}
              >
                + more files
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/* ─── Chat Panel ─── */
function ChatPanel({
  file,
  messages,
  onSend,
  sending,
}: {
  file: UploadedFile | null
  messages: ChatMessageData[]
  onSend: (msg: string) => void
  sending: boolean
}) {
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = input.trim()
    if (!trimmed || sending) return
    onSend(trimmed)
    setInput('')
  }

  if (!file) {
    return (
      <div className="flex-1 flex items-center justify-center" data-testid="chat-empty">
        <div className="text-center">
          <svg
            className="mx-auto mb-3 opacity-30"
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--color-muted)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          <p
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '12px',
              color: 'var(--color-muted)',
            }}
          >
            Upload a file to start chatting
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* File header */}
      <div
        className="px-4 py-3 shrink-0 flex items-center gap-2"
        style={{ borderBottom: '1px solid var(--color-border)' }}
      >
        <div
          className="w-2 h-2 rounded-full shrink-0"
          style={{ background: 'var(--color-success)' }}
        />
        <span
          className="text-xs truncate"
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            color: 'var(--color-fg)',
            fontWeight: 500,
          }}
          data-testid="chat-file-name"
        >
          {file.original_filename}
        </span>
        <span
          className="text-[10px] ml-auto shrink-0"
          style={{ color: 'var(--color-muted)', fontFamily: "'JetBrains Mono', monospace" }}
        >
          {formatSize(file.file_size)}
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4" data-testid="chat-messages">
        {messages.length === 0 && (
          <div
            className="text-center py-8"
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '12px',
              color: 'var(--color-muted)',
            }}
          >
            Ask the AI anything about this file
          </div>
        )}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className="max-w-[80%] px-3.5 py-2.5 rounded-[var(--radius-lg)]"
              style={{
                background:
                  msg.role === 'user' ? 'var(--color-fg)' : 'var(--palette-warm-100)',
                color: msg.role === 'user' ? 'var(--color-surface)' : 'var(--color-fg)',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '13px',
                lineHeight: '1.6',
              }}
            >
              {msg.content}
            </div>
          </div>
        ))}
        {sending && (
          <div className="flex justify-start">
            <div
              className="px-3.5 py-2.5 rounded-[var(--radius-lg)]"
              style={{
                background: 'var(--palette-warm-100)',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '13px',
                color: 'var(--color-muted)',
              }}
            >
              <span className="animate-pulse">thinking...</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="shrink-0 px-4 py-3 flex gap-2"
        style={{ borderTop: '1px solid var(--color-border)' }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about this file..."
          disabled={sending}
          className="flex-1 h-10 px-3 rounded-[var(--radius-md)] text-sm outline-none transition-colors"
          style={{
            background: 'var(--palette-warm-50)',
            border: '1px solid var(--color-border)',
            color: 'var(--color-fg)',
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '13px',
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = 'var(--color-accent)'
            e.currentTarget.style.boxShadow = '0 0 0 3px var(--color-focus-ring)'
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = 'var(--color-border)'
            e.currentTarget.style.boxShadow = 'none'
          }}
          data-testid="chat-input"
        />
        <Button
          type="submit"
          disabled={sending || !input.trim()}
          size="default"
          style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '13px' }}
          data-testid="chat-send"
        >
          Send
        </Button>
      </form>
    </div>
  )
}

/* ─── Helpers ─── */
function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/* ─── Main Workspace ─── */
export function WorkspacePage() {
  const { user, logout } = useAuth()
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [activeFile, setActiveFile] = useState<UploadedFile | null>(null)
  const [messages, setMessages] = useState<ChatMessageData[]>([])
  const [uploading, setUploading] = useState(false)
  const [sending, setSending] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Load files on mount
  useEffect(() => {
    uploadsApi.list().then(setFiles).catch(console.error)
  }, [])

  // Load chat history when active file changes
  useEffect(() => {
    if (!activeFile) {
      setMessages([])
      return
    }
    uploadsApi.getChatHistory(activeFile.id).then(setMessages).catch(console.error)
  }, [activeFile])

  const handleUpload = useCallback(async (file: File) => {
    setUploading(true)
    try {
      const uploaded = await uploadsApi.upload(file)
      setFiles((prev) => [uploaded, ...prev])
      setActiveFile(uploaded)
      setSidebarOpen(false)
    } catch (err) {
      console.error('Upload failed:', err)
    } finally {
      setUploading(false)
    }
  }, [])

  const handleSend = useCallback(
    async (message: string) => {
      if (!activeFile) return
      setSending(true)
      try {
        const response = await uploadsApi.sendMessage(activeFile.id, message)
        setMessages((prev) => [...prev, response.user_message, response.assistant_message])
      } catch (err) {
        console.error('Send failed:', err)
      } finally {
        setSending(false)
      }
    },
    [activeFile]
  )

  return (
    <div className="h-screen flex flex-col" style={{ background: 'var(--color-bg)' }}>
      {/* Top bar */}
      <header
        className="shrink-0 flex items-center justify-between px-4 h-12"
        style={{
          background: 'var(--color-surface)',
          borderBottom: '1px solid var(--color-border)',
        }}
        data-testid="header"
      >
        <div className="flex items-center gap-3">
          {/* Mobile hamburger */}
          <button
            className="md:hidden flex items-center justify-center w-8 h-8 rounded-[var(--radius-sm)]"
            style={{ color: 'var(--color-fg)' }}
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>

          <div
            className="w-6 h-6 rounded-[var(--radius-sm)] flex items-center justify-center"
            style={{ background: 'var(--color-accent)' }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </div>
          <span
            className="text-sm font-bold"
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              color: 'var(--color-fg)',
              letterSpacing: '-0.02em',
            }}
          >
            ConnectIQ
          </span>
        </div>

        <div className="flex items-center gap-3">
          {user && (
            <span
              className="hidden sm:inline text-xs"
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                color: 'var(--color-muted)',
              }}
            >
              {user.email}
            </span>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={logout}
            style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '12px' }}
            data-testid="logout-button"
          >
            Logout
          </Button>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Mobile overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/20 z-10 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
            md:translate-x-0
            fixed md:static z-20 md:z-auto
            w-64 h-full shrink-0 transition-transform duration-200
          `}
          style={{
            background: 'var(--color-surface)',
            borderRight: '1px solid var(--color-border)',
          }}
          data-testid="sidebar"
        >
          <FileUploadPanel
            files={files}
            activeFile={activeFile}
            onSelect={(f) => {
              setActiveFile(f)
              setSidebarOpen(false)
            }}
            onUpload={handleUpload}
            uploading={uploading}
          />
        </aside>

        {/* Main chat area */}
        <main className="flex-1 flex flex-col min-w-0" data-testid="chat-panel">
          <ChatPanel
            file={activeFile}
            messages={messages}
            onSend={handleSend}
            sending={sending}
          />
        </main>
      </div>
    </div>
  )
}
