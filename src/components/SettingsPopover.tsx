import { useEffect, useRef } from 'react'
import type { CustomColorKey, ThemeId } from '../types/cbt'
import { useCBTStorage } from '../hooks/useCBTStorage'

type SettingsPopoverProps = {
  id: string
  storage: ReturnType<typeof useCBTStorage>
  onClose: (restoreFocus?: boolean) => void
}

const themes: { id: ThemeId; label: string }[] = [
  { id: 'original', label: '오리지널' },
  { id: 'forest', label: '포레스트' },
  { id: 'mono', label: '모노' },
  { id: 'dark', label: '다크' },
]

const themeColors: Record<
  ThemeId,
  Record<CustomColorKey, string> & { correctColor: string; wrongColor: string }
> = {
  original: {
    pageBg: '#F7F5F0',
    cardBg: '#FFFFFF',
    accent: '#1D4ED8',
    correctColor: '#0F766E',
    wrongColor: '#C2410C',
  },
  forest: {
    pageBg: '#F2F5F1',
    cardBg: '#FFFFFF',
    accent: '#15803D',
    correctColor: '#2563EB',
    wrongColor: '#D97706',
  },
  mono: {
    pageBg: '#FAFAFA',
    cardBg: '#FFFFFF',
    accent: '#18181B',
    correctColor: '#475569',
    wrongColor: '#C2410C',
  },
  dark: {
    pageBg: '#0F1115',
    cardBg: '#171A21',
    accent: '#60A5FA',
    correctColor: '#38BDF8',
    wrongColor: '#FB7185',
  },
}

const colorOptions = [
  { key: 'pageBg', label: '페이지 배경색' },
  { key: 'cardBg', label: '문제·패널 카드색' },
  { key: 'accent', label: '포인트 강조색' },
] as const

const semanticColorOptions = [
  { key: 'correctColor', label: '정답 색', defaultKey: 'correctColor' },
  { key: 'wrongColor', label: '오답 색', defaultKey: 'wrongColor' },
] as const

export function SettingsPopover({ id, storage, onClose }: SettingsPopoverProps) {
  const popoverRef = useRef<HTMLDivElement>(null)
  const backupInputRef = useRef<HTMLInputElement>(null)
  const { preferences } = storage
  const defaults = themeColors[preferences.theme]

  useEffect(() => {
    const firstFocusable = popoverRef.current?.querySelector<HTMLElement>(
      'button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex="-1"])',
    )
    firstFocusable?.focus()

    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Element &&
        event.target.closest('[data-settings-trigger]')
      ) {
        return
      }
      if (
        popoverRef.current &&
        event.target instanceof Node &&
        !popoverRef.current.contains(event.target)
      ) {
        onClose()
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (document.querySelector('[aria-modal="true"]')) return
      event.preventDefault()
      event.stopPropagation()
      onClose(true)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  return (
    <div
      ref={popoverRef}
      id={id}
      className="settings-popover"
      role="dialog"
      aria-label="화면 설정"
      data-shortcuts-disabled
      data-overlay="settings-popover"
    >
      <style>{`
        .settings-popover{--color-text:var(--color-card-text);--color-muted:var(--color-card-muted);--color-border:var(--color-card-border);position:absolute;z-index:40;top:calc(100% + 10px);right:0;width:min(380px,calc(100vw - 32px));max-height:calc(100vh - 100px);overflow-y:auto;padding:17px;border:1px solid color-mix(in srgb,var(--color-border) 55%,transparent);border-radius:10px;background:var(--color-card);color:var(--color-text);box-shadow:0 16px 38px rgba(0,0,0,.18)}
        .settings-popover h2{margin:0 0 12px;font-size:1rem;font-weight:650}
        .settings-section{padding:13px 0;border-top:1px solid color-mix(in srgb,var(--color-border) 35%,transparent)}
        .settings-section:first-of-type{padding-top:0;border-top:0}
        .settings-section-title{margin:0 0 9px;color:var(--color-muted);font-size:.72rem;font-weight:700;letter-spacing:.04em}
        .settings-choice-row{display:flex;flex-wrap:wrap;gap:6px}
        .settings-font-scale{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px 12px}
        .settings-font-slider{width:100%;margin:0;accent-color:var(--color-primary)}
        .settings-font-value{min-width:48px;color:var(--color-text);font-size:.78rem;font-variant-numeric:tabular-nums;text-align:right}
        .settings-font-actions{display:flex;justify-content:flex-end;margin-top:8px}
        .settings-choice,.settings-reset,.settings-position{min-height:32px;padding:6px 9px;border:1px solid color-mix(in srgb,var(--color-border) 50%,transparent);border-radius:6px;background:var(--color-card);color:var(--color-text);font:inherit;font-size:.75rem}
        .settings-choice[aria-pressed=true],.settings-position[aria-pressed=true]{border-color:var(--color-primary);background:var(--color-primary);color:var(--color-on-primary,var(--color-card));font-weight:700}
        .settings-color-list{display:grid;gap:8px}
        .settings-color-row{display:grid;grid-template-columns:minmax(0,1fr) 42px auto;align-items:center;gap:9px;font-size:.78rem}
        .settings-color-picker{width:42px;height:30px;padding:2px;border:1px solid color-mix(in srgb,var(--color-border) 55%,transparent);border-radius:5px;background:var(--color-card)}
        .settings-reset{min-height:29px;padding:4px 7px;color:var(--color-muted);font-size:.68rem}
        .settings-reset:disabled{opacity:.45}
        .settings-color-actions{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:7px;margin-top:10px}
        .settings-position{display:inline-flex;align-items:center;gap:6px}
        .settings-backup-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px}
        .settings-backup-button{min-height:34px;padding:7px 10px;border:1px solid color-mix(in srgb,var(--color-border) 52%,transparent);border-radius:7px;background:var(--color-card);color:var(--color-text);font:inherit;font-size:.74rem;font-weight:600}
        .settings-backup-button:hover{border-color:var(--color-primary);background:color-mix(in srgb,var(--color-primary) 6%,var(--color-card))}
        .settings-backup-status{margin:8px 0 0;color:var(--color-muted);font-size:.7rem;line-height:1.45}
        @media(max-width:760px){.settings-popover{position:fixed;top:68px;right:12px}}
      `}</style>

      <h2>화면 설정</h2>
      <section className="settings-section" aria-labelledby="settings-theme-title">
        <h3 className="settings-section-title" id="settings-theme-title">기본 테마</h3>
        <div className="settings-choice-row" role="group" aria-label="기본 테마">
          {themes.map((theme) => (
            <button
              className="settings-choice"
              type="button"
              key={theme.id}
              aria-pressed={preferences.theme === theme.id}
              onClick={() => storage.setTheme(theme.id)}
            >
              {theme.label}
            </button>
          ))}
        </div>
      </section>

      <section className="settings-section" aria-labelledby="settings-font-title">
        <h3 className="settings-section-title" id="settings-font-title">글자 크기 배율</h3>
        <div className="settings-font-scale">
          <label className="settings-section-title" htmlFor="settings-font-scale">
            화면 글자와 간격 크기
          </label>
          <output className="settings-font-value" htmlFor="settings-font-scale">
            {Math.round(preferences.fontScale * 100)}%
          </output>
          <input
            className="settings-font-slider"
            id="settings-font-scale"
            type="range"
            min="85"
            max="135"
            step="5"
            value={Math.round(preferences.fontScale * 100)}
            aria-label="글자 크기 배율"
            onChange={(event) =>
              storage.setFontScale(Number(event.currentTarget.value) / 100)
            }
          />
        </div>
        <div className="settings-font-actions">
          <button
            className="settings-reset"
            type="button"
            disabled={preferences.fontScale === 1}
            onClick={storage.resetFontScale}
          >
            기본값 100% 복원
          </button>
        </div>
      </section>

      <section className="settings-section" aria-labelledby="settings-colors-title">
        <h3 className="settings-section-title" id="settings-colors-title">내 박스 색상 커스텀</h3>
        <div className="settings-color-list">
          {colorOptions.map(({ key, label }) => (
            <div className="settings-color-row" key={key}>
              <label htmlFor={`settings-color-${key}`}>{label}</label>
              <input
                id={`settings-color-${key}`}
                className="settings-color-picker"
                type="color"
                aria-label={label}
                value={preferences.customColors[key] ?? defaults[key]}
                onChange={(event) => storage.setCustomColor(key, event.currentTarget.value)}
              />
              <button
                className="settings-reset"
                type="button"
                disabled={preferences.customColors[key] === null}
                onClick={() => storage.setCustomColor(key, null)}
                aria-label={`${label} 초기화`}
              >
                개별 초기화
              </button>
            </div>
          ))}
        </div>
        <h3 className="settings-section-title settings-semantic-colors-title">
          정답·오답 색상
        </h3>
        <div className="settings-color-list">
          {semanticColorOptions.map(({ key, label, defaultKey }) => (
            <div className="settings-color-row" key={key}>
              <label htmlFor={`settings-color-${key}`}>{label}</label>
              <input
                id={`settings-color-${key}`}
                className="settings-color-picker"
                type="color"
                aria-label={label}
                value={storage.semanticColors[key] ?? defaults[defaultKey]}
                onChange={(event) =>
                  storage.setSemanticColor(key, event.currentTarget.value)
                }
              />
              <button
                className="settings-reset"
                type="button"
                disabled={storage.semanticColors[key] === null}
                onClick={() => storage.setSemanticColor(key, null)}
                aria-label={`${label} 테마 기본값으로 복원`}
              >
                기본값
              </button>
            </div>
          ))}
        </div>
        <div className="settings-color-actions">
          <button
            className="settings-reset"
            type="button"
            disabled={Object.values(preferences.customColors).every((color) => color === null)}
            onClick={storage.resetCustomColors}
          >
            배경·카드·포인트 기본값 복원
          </button>
          <button
            className="settings-reset"
            type="button"
            disabled={
              storage.semanticColors.correctColor === null &&
              storage.semanticColors.wrongColor === null
            }
            onClick={storage.resetSemanticColors}
          >
            정답·오답 색 기본값 복원
          </button>
        </div>
      </section>

      <section className="settings-section" aria-labelledby="settings-toolbar-title">
        <h3 className="settings-section-title" id="settings-toolbar-title">필기 도구(그림판) 배치</h3>
        <div className="settings-choice-row" role="group" aria-label="필기 도구 배치">
          <button
            className="settings-position"
            type="button"
            aria-pressed={preferences.toolbarPosition === 'top'}
            onClick={() => storage.setToolbarPosition('top')}
          >
            상단 바
          </button>
          <button
            className="settings-position"
            type="button"
            aria-pressed={preferences.toolbarPosition === 'sidebar'}
            onClick={() => storage.setToolbarPosition('sidebar')}
          >
            좌측 사이드바
          </button>
        </div>
      </section>

      <section className="settings-section" aria-labelledby="settings-backup-title">
        <h3 className="settings-section-title" id="settings-backup-title">학습 기록 백업</h3>
        <input
          ref={backupInputRef}
          hidden
          type="file"
          accept=".json,application/json"
          aria-label="마커 백업 파일 선택"
          onChange={(event) => {
            const file = event.currentTarget.files?.[0]
            if (file) void storage.importBackup(file)
            event.currentTarget.value = ''
          }}
        />
        <div className="settings-backup-actions">
          <button
            className="settings-backup-button"
            type="button"
            onClick={storage.exportBackup}
          >
            백업 저장
          </button>
          <button
            className="settings-backup-button"
            type="button"
            onClick={() => backupInputRef.current?.click()}
          >
            백업 복원
          </button>
        </div>
        {storage.backupStatus && (
          <p className="settings-backup-status" role="status" aria-live="polite">
            {storage.backupStatus}
          </p>
        )}
      </section>
    </div>
  )
}
