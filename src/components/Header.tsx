import { useCallback, useRef, useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { useCBTStorage } from '../hooks/useCBTStorage'
import { BrandLogo } from './BrandLogo'
import { SettingsPopover } from './SettingsPopover'

type HeaderProps = {
  storage: ReturnType<typeof useCBTStorage>
  onNavigateHome: () => void
}

export function Header({ storage, onNavigateHome }: HeaderProps) {
  const [settingsOpen, setSettingsOpen] = useState(false)
  const settingsTriggerRef = useRef<HTMLButtonElement>(null)
  const closeSettings = useCallback((restoreFocus = false) => {
    setSettingsOpen(false)
    if (restoreFocus) {
      window.requestAnimationFrame(() => settingsTriggerRef.current?.focus())
    }
  }, [])
  const hasStorageError = Object.keys(storage.storageErrors).length > 0

  return (
    <header className={`app-header${settingsOpen ? ' is-settings-open' : ''}`}>
      <style>{`
        .app-header{padding-inline:max(28px,calc((100vw - 1160px) / 2))}
        @media(max-width:760px){.app-header{padding-inline:16px}}
        .app-header .brand-mark{cursor:pointer;transition:opacity 140ms ease,transform 140ms ease}
        .app-header .brand-mark:hover{opacity:.82;transform:scale(.98)}
        .app-header .brand-mark:focus-visible{outline:2px solid var(--color-primary);outline-offset:4px;border-radius:10px}
      `}</style>
      <button
        className="brand-mark"
        type="button"
        onClick={onNavigateHome}
        aria-label="홈으로 이동"
        title="홈으로 이동"
      >
        <BrandLogo />
      </button>

      <div className="header-controls">
        <div className="settings-anchor" style={{ position: 'relative' }}>
          <style>{`
            .settings-anchor .setting-button{display:inline-flex;align-items:center;gap:7px;padding:7px 11px;border:1px solid color-mix(in srgb,var(--color-border) 52%,transparent);border-radius:8px;background:var(--color-card);color:var(--color-text);transition:background-color 120ms ease,border-color 120ms ease}
            .settings-anchor .setting-button:hover{border-color:var(--color-primary);background:color-mix(in srgb,var(--color-primary) 7%,var(--color-card))}
          `}</style>
          <button
            ref={settingsTriggerRef}
            className="setting-button"
            type="button"
            data-settings-trigger
            aria-haspopup="dialog"
            aria-expanded={settingsOpen}
            aria-controls="marker-settings-popover"
            onClick={() => {
              if (settingsOpen) closeSettings(true)
              else setSettingsOpen(true)
            }}
          >
            <SlidersHorizontal size={15} strokeWidth={1.8} aria-hidden="true" />
            화면 설정
          </button>
          {settingsOpen && (
            <SettingsPopover
              id="marker-settings-popover"
              storage={storage}
              onClose={closeSettings}
            />
          )}
        </div>
        {hasStorageError && (
          <span className="storage-warning" role="status" title={Object.values(storage.storageErrors).join(' ')}>
            저장 확인 필요
          </span>
        )}
      </div>
    </header>
  )
}
