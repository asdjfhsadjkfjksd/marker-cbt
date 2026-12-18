import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { GripVertical } from 'lucide-react'
import type { StrokeTool, ThemeId, ToolbarPosition } from '../types/cbt'

export type MarkerToolSelection = StrokeTool | 'eraser'

type FloatingPosition = { x: number; y: number }

type PointerDrag = {
  pointerId: number
  startX: number
  startY: number
  origin: FloatingPosition
  dragging: boolean
}

const POSITION_STORAGE_KEY = 'marker_toolbar_pos_v1'
const POSITION_MARGIN = 12
const SNAP_TRANSITION_MS = 180

function getDefaultPosition(): FloatingPosition {
  return {
    x: 16,
    y:
      typeof window === 'undefined'
        ? 160
        : Math.max(POSITION_MARGIN, window.innerHeight - 76),
  }
}

function readSavedPosition(): FloatingPosition {
  try {
    const stored = window.localStorage.getItem(POSITION_STORAGE_KEY)
    if (stored === null) return getDefaultPosition()
    const parsed: unknown = JSON.parse(stored)
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'x' in parsed &&
      'y' in parsed &&
      typeof parsed.x === 'number' &&
      Number.isFinite(parsed.x) &&
      typeof parsed.y === 'number' &&
      Number.isFinite(parsed.y)
    ) {
      return { x: parsed.x, y: parsed.y }
    }
  } catch (error) {
    console.warn('마커 위치를 불러오지 못했습니다.', error)
  }
  return getDefaultPosition()
}

function clampPosition(
  position: FloatingPosition,
  element: HTMLElement | null,
): FloatingPosition {
  const width = element?.getBoundingClientRect().width ?? 0
  const height = element?.getBoundingClientRect().height ?? 0
  const viewportWidth = typeof window === 'undefined' ? 1024 : window.innerWidth
  const viewportHeight = typeof window === 'undefined' ? 768 : window.innerHeight
  const maxX = Math.max(POSITION_MARGIN, viewportWidth - width - POSITION_MARGIN)
  const maxY = Math.max(POSITION_MARGIN, viewportHeight - height - POSITION_MARGIN)

  return {
    x: Math.min(maxX, Math.max(POSITION_MARGIN, position.x)),
    y: Math.min(maxY, Math.max(POSITION_MARGIN, position.y)),
  }
}

type MarkerToolbarProps = {
  theme: ThemeId
  drawingMode: boolean
  activeTool: MarkerToolSelection
  color: string
  width: number
  hasStrokes: boolean
  hasWhiteout: boolean
  whitePeek: boolean
  position: ToolbarPosition
  isHidden: boolean
  onToggleMode: () => void
  onToggleHide: () => void
  onTogglePosition: () => void
  onSelectTool: (tool: MarkerToolSelection) => void
  onColorChange: (color: string) => void
  onWidthChange: (width: number) => void
  onToggleWhitePeek: () => void
  onUndo: () => void
  onClear: () => void
}

const highlighterColors = [
  { value: '#F59E0B', label: '앰버' },
  { value: '#10B981', label: '민트' },
  { value: '#F43F5E', label: '코랄' },
]

const tools: { id: MarkerToolSelection; label: string }[] = [
  { id: 'highlighter', label: '형광펜' },
  { id: 'pen', label: '볼펜' },
  { id: 'whiteout', label: '화이트' },
  { id: 'eraser', label: '지우개' },
]

export function MarkerToolbar({
  theme,
  drawingMode,
  activeTool,
  color,
  width,
  hasStrokes,
  hasWhiteout,
  whitePeek,
  position,
  isHidden,
  onToggleMode,
  onToggleHide,
  onTogglePosition,
  onSelectTool,
  onColorChange,
  onWidthChange,
  onToggleWhitePeek,
  onUndo,
  onClear,
}: MarkerToolbarProps) {
  const [floatingPosition, setFloatingPosition] = useState(readSavedPosition)
  const [isDragging, setIsDragging] = useState(false)
  const [isSnapping, setIsSnapping] = useState(false)
  const floatingElementRef = useRef<HTMLElement | null>(null)
  const pointerDragRef = useRef<PointerDrag | null>(null)
  const suppressClickRef = useRef(false)
  const snapTimeoutRef = useRef<number | null>(null)
  const isColorTool = activeTool === 'highlighter' || activeTool === 'pen'
  const isPen = activeTool === 'pen'
  const palette = isPen
    ? [
        {
          value: theme === 'dark' ? '#F3F4F6' : '#141413',
          label: theme === 'dark' ? '밝은 잉크' : '어두운 잉크',
        },
        { value: '#1D4ED8', label: '코발트' },
        { value: '#DC2626', label: '레드' },
      ]
    : highlighterColors
  const availableWidths =
    activeTool === 'highlighter'
      ? [14, 22, 32]
      : activeTool === 'pen'
        ? [2, 4, 7]
        : activeTool === 'whiteout'
          ? [18, 28, 42]
          : []

  const clearAll = () => {
    if (window.confirm('이 문제에 그린 필기를 모두 지울까요?')) {
      onClear()
    }
  }

  const clampCurrentPosition = useCallback(() => {
    setFloatingPosition((current) => {
      const clamped = clampPosition(current, floatingElementRef.current)
      return clamped.x === current.x && clamped.y === current.y
        ? current
        : clamped
    })
  }, [])

  useEffect(() => {
    if (isDragging) return
    try {
      window.localStorage.setItem(
        POSITION_STORAGE_KEY,
        JSON.stringify(floatingPosition),
      )
    } catch (error) {
      console.warn('마커 위치를 저장하지 못했습니다.', error)
    }
  }, [floatingPosition, isDragging])

  useEffect(() => {
    window.addEventListener('resize', clampCurrentPosition)
    return () => window.removeEventListener('resize', clampCurrentPosition)
  }, [clampCurrentPosition])

  useEffect(
    () => () => {
      if (snapTimeoutRef.current !== null) {
        window.clearTimeout(snapTimeoutRef.current)
      }
    },
    [],
  )

  useLayoutEffect(() => {
    clampCurrentPosition()
  }, [clampCurrentPosition, isHidden, position])

  const handlePointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    if (snapTimeoutRef.current !== null) {
      window.clearTimeout(snapTimeoutRef.current)
      snapTimeoutRef.current = null
    }
    setIsSnapping(false)
    pointerDragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      origin: floatingPosition,
      dragging: false,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const moveWithPointer = (
    event: ReactPointerEvent<HTMLElement>,
    drag: PointerDrag,
  ) => {
    const deltaX = event.clientX - drag.startX
    const deltaY = event.clientY - drag.startY
    if (!drag.dragging && Math.hypot(deltaX, deltaY) < 5) return
    drag.dragging = true
    setIsDragging(true)
    setFloatingPosition(
      clampPosition(
        { x: drag.origin.x + deltaX, y: drag.origin.y + deltaY },
        floatingElementRef.current,
      ),
    )
    event.preventDefault()
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const drag = pointerDragRef.current
    if (drag?.pointerId === event.pointerId) moveWithPointer(event, drag)
  }

  const handlePointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    const drag = pointerDragRef.current
    if (drag?.pointerId !== event.pointerId) return
    moveWithPointer(event, drag)
    if (drag.dragging) {
      suppressClickRef.current = true
      window.setTimeout(() => {
        suppressClickRef.current = false
      }, 0)
    }
    if (isHidden && drag.dragging) {
      const element = floatingElementRef.current
      const finalPosition = clampPosition(
        {
          x: drag.origin.x + event.clientX - drag.startX,
          y: drag.origin.y + event.clientY - drag.startY,
        },
        element,
      )
      const rightEdge = Math.max(
        POSITION_MARGIN,
        window.innerWidth -
          (element?.offsetWidth ?? element?.getBoundingClientRect().width ?? 0) -
          POSITION_MARGIN,
      )
      const snappedX =
        Math.abs(finalPosition.x - POSITION_MARGIN) <=
        Math.abs(finalPosition.x - rightEdge)
          ? POSITION_MARGIN
          : rightEdge
      setIsSnapping(true)
      setFloatingPosition({ x: snappedX, y: finalPosition.y })
      if (snapTimeoutRef.current !== null) {
        window.clearTimeout(snapTimeoutRef.current)
      }
      snapTimeoutRef.current = window.setTimeout(() => {
        setIsSnapping(false)
        snapTimeoutRef.current = null
      }, SNAP_TRANSITION_MS)
    }
    pointerDragRef.current = null
    setIsDragging(false)
  }

  const handlePointerCancel = (event: ReactPointerEvent<HTMLElement>) => {
    const drag = pointerDragRef.current
    if (drag?.pointerId !== event.pointerId) return
    if (drag.dragging) {
      suppressClickRef.current = true
      window.setTimeout(() => {
        suppressClickRef.current = false
      }, 0)
    }
    pointerDragRef.current = null
    setIsDragging(false)
  }

  const styles = `
    .marker-toolbar{--color-text:var(--color-card-text);--color-muted:var(--color-card-muted);--color-border:var(--color-card-border);position:fixed;z-index:30;display:flex;width:max-content;max-width:calc(100vw - 24px);max-height:calc(100vh - 24px);min-height:42px;align-items:center;gap:7px;overflow-x:auto;padding:5px 8px;border:1px solid color-mix(in srgb,var(--color-border) 52%,transparent);border-radius:9px;background:var(--color-card);box-shadow:0 8px 24px rgba(0,0,0,.15);white-space:nowrap;scrollbar-width:thin;touch-action:none;user-select:none}
    .marker-toolbar.is-dragging{box-shadow:0 12px 30px rgba(0,0,0,.22);transform:scale(1.02)}
    .marker-toolbar button,.marker-open-tab{font:inherit}
    .marker-drag-handle{display:inline-flex;min-width:24px;min-height:30px;flex:0 0 auto;align-items:center;justify-content:center;padding:4px;border:0;border-radius:5px;background:transparent;color:var(--color-muted);cursor:grab;touch-action:none;user-select:none}
    .marker-drag-handle:active{cursor:grabbing}
    .marker-toolbar.is-dragging,.marker-toolbar.is-dragging *{transition:none!important}
    .marker-toolbar .marker-mode-button,.marker-toolbar .marker-tool-button,.marker-toolbar .marker-action-button,.marker-toolbar .marker-width-button,.marker-toolbar .marker-layout-button{display:inline-flex;min-height:30px;align-items:center;justify-content:center;gap:5px;padding:5px 9px;border:1px solid color-mix(in srgb,var(--color-border) 48%,transparent);border-radius:6px;background:var(--color-card);color:var(--color-text);font-size:.72rem;cursor:pointer}
    .marker-toolbar .marker-tool-button[aria-pressed=true],.marker-toolbar .marker-width-button[aria-pressed=true]{border-color:var(--color-primary);background:var(--color-primary);color:var(--color-on-primary,var(--color-card));font-weight:700}
    .marker-toolbar .marker-mode-button{flex:0 0 auto;background:var(--color-text);color:var(--color-card)}
    .marker-toolbar .marker-mode-button[aria-pressed=true]{border-color:var(--color-primary);background:var(--color-primary);color:var(--color-on-primary,var(--color-card))}
    .marker-toolbar .marker-tool-button:disabled{cursor:not-allowed;opacity:.45}
    .marker-toolbar .marker-toolbar-divider{width:1px;height:22px;flex:0 0 auto;background:var(--color-border)}
    .marker-toolbar .marker-swatches,.marker-toolbar .marker-widths{display:inline-flex;flex:0 0 auto;align-items:center;gap:4px}
    .marker-toolbar .marker-swatch{width:19px;height:19px;padding:0;border:2px solid var(--color-card);border-radius:50%;box-shadow:0 0 0 1px color-mix(in srgb,var(--color-border) 65%,transparent);cursor:pointer}
    .marker-toolbar .marker-swatch[aria-pressed=true]{box-shadow:0 0 0 2px var(--color-primary)}
    .marker-toolbar .marker-color-picker{width:25px;height:25px;padding:2px;border:1px solid color-mix(in srgb,var(--color-border) 55%,transparent);border-radius:5px;background:var(--color-card);cursor:pointer}
    .marker-toolbar .marker-width-button{min-width:28px;padding-inline:6px;font-family:var(--sans);font-variant-numeric:tabular-nums}
    .marker-toolbar .marker-action-button,.marker-toolbar .marker-layout-button{font-size:.69rem}
    .marker-toolbar .marker-action-button[aria-pressed=true]{border-color:var(--color-highlight);background:color-mix(in srgb,var(--color-highlight) 15%,var(--color-card));color:var(--color-text)}
    .marker-toolbar .marker-action-button:disabled{cursor:not-allowed;opacity:.45}
    .marker-toolbar .marker-tool-button:not(:disabled):hover,.marker-toolbar .marker-action-button:not(:disabled):hover,.marker-toolbar .marker-width-button:hover,.marker-toolbar .marker-layout-button:hover{border-color:var(--color-primary)}
    .marker-toolbar .marker-color-picker:disabled{opacity:.45}
    .marker-toolbar .marker-tool-label{font-size:.68rem;color:var(--color-muted)}
    .marker-toolbar.is-sidebar{width:184px;max-height:calc(100vh - 24px);flex-direction:column;align-items:stretch;overflow-x:hidden;overflow-y:auto;padding:9px;white-space:normal}
    .marker-toolbar.is-sidebar .marker-toolbar-divider{width:100%;height:1px}
    .marker-toolbar.is-sidebar .marker-tool-button,.marker-toolbar.is-sidebar .marker-mode-button,.marker-toolbar.is-sidebar .marker-action-button,.marker-toolbar.is-sidebar .marker-layout-button{width:100%}
    .marker-toolbar.is-sidebar .marker-swatches,.marker-toolbar.is-sidebar .marker-widths{justify-content:space-between}
    .marker-toolbar.is-sidebar .marker-color-label{display:flex;align-items:center;justify-content:space-between}
    .marker-toolbar.is-sidebar .marker-toolbar-footer{display:grid;grid-template-columns:1fr 1fr;gap:5px}
    .marker-toolbar-footer{display:flex;flex:0 0 auto;align-items:center;gap:5px}
    .marker-open-tab{position:fixed;z-index:30;display:inline-flex;max-width:calc(100vw - 24px);min-height:36px;align-items:center;gap:4px;padding:7px 10px;border:1px solid var(--color-card-border);border-radius:999px;background:var(--color-card);color:var(--color-card-text);box-shadow:0 8px 24px rgba(0,0,0,.15);font-size:.75rem;white-space:nowrap;cursor:grab;touch-action:none;user-select:none;transition:box-shadow 120ms ease,transform 120ms ease}
    .marker-open-tab:active{cursor:grabbing}
    .marker-open-tab.is-dragging{box-shadow:0 12px 30px rgba(0,0,0,.22);transform:scale(1.02);transition:none}
    .marker-open-tab.is-snapping{transition:left 180ms ease-out}
  `

  if (isHidden) {
    return (
      <>
        <style>{styles}</style>
        <button
          ref={(element) => {
            floatingElementRef.current = element
          }}
          className={`marker-open-tab${isDragging ? ' is-dragging' : ''}${isSnapping ? ' is-snapping' : ''}`}
          type="button"
          style={{ left: floatingPosition.x, top: floatingPosition.y }}
          title="클릭하여 마커 열기 · 드래그하여 이동"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onLostPointerCapture={handlePointerCancel}
          onClick={(event) => {
            if (suppressClickRef.current) {
              suppressClickRef.current = false
              event.preventDefault()
              return
            }
            onToggleHide()
          }}
        >
          <GripVertical size={13} aria-hidden="true" />
          마커 열기
        </button>
      </>
    )
  }

  return (
    <>
      <style>{styles}</style>
      <div
        ref={(element) => {
          floatingElementRef.current = element
        }}
        className={`marker-toolbar${position === 'sidebar' ? ' is-sidebar' : ''}`}
        style={{
          left: floatingPosition.x,
          top: floatingPosition.y,
          transform: isDragging ? 'scale(1.02)' : undefined,
        }}
        role="toolbar"
        aria-label="마커 필기 도구"
      >
        <button
          className="marker-drag-handle"
          type="button"
          aria-label="마커 도구 이동"
          title="드래그하여 마커 도구 이동"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onLostPointerCapture={handlePointerCancel}
        >
          <GripVertical size={16} aria-hidden="true" />
        </button>
        <button
          className="marker-mode-button"
          type="button"
          aria-pressed={drawingMode}
          onClick={onToggleMode}
        >
          {drawingMode ? '필기 모드 켜짐 · 종료' : '마커 켜기'}
        </button>
        <span className="marker-toolbar-divider" aria-hidden="true" />
        {tools.map((tool) => (
          <button
            className="marker-tool-button"
            type="button"
            key={tool.id}
            aria-pressed={activeTool === tool.id}
            disabled={!drawingMode}
            onClick={() => onSelectTool(tool.id)}
          >
            {tool.label}
          </button>
        ))}

        <span className="marker-toolbar-divider" aria-hidden="true" />
        {isColorTool ? (
          <>
            <div className="marker-swatches" role="group" aria-label="추천 색상">
              {palette.map((swatch) => (
                <button
                  className="marker-swatch"
                  type="button"
                  key={swatch.value}
                  style={{ backgroundColor: swatch.value }}
                  aria-label={swatch.label}
                  aria-pressed={color.toUpperCase() === swatch.value}
                  disabled={!drawingMode}
                  onClick={() => onColorChange(swatch.value)}
                />
              ))}
            </div>
            <label className="marker-color-label" title="자유 색상">
              <span className="marker-tool-label">색</span>
              <input
                className="marker-color-picker"
                type="color"
                aria-label="자유 색상 선택"
                value={color}
                disabled={!drawingMode}
                onChange={(event) => onColorChange(event.currentTarget.value)}
              />
            </label>
          </>
        ) : (
          <span className="marker-tool-label">
            {activeTool === 'whiteout' ? '테마 맞춤 테이프' : '획 단위'}
          </span>
        )}

        {availableWidths.length > 0 && (
          <div className="marker-widths" role="group" aria-label="획 굵기">
            {availableWidths.map((optionWidth) => (
              <button
                className="marker-width-button"
                type="button"
                key={optionWidth}
                aria-label={`굵기 ${optionWidth}`}
                aria-pressed={width === optionWidth}
                disabled={!drawingMode}
                onClick={() => onWidthChange(optionWidth)}
              >
                {optionWidth}
              </button>
            ))}
          </div>
        )}

        <span className="marker-toolbar-divider" aria-hidden="true" />
        <button
          className="marker-action-button"
          type="button"
          aria-pressed={whitePeek}
          disabled={!hasWhiteout}
          onClick={onToggleWhitePeek}
        >
          {whitePeek ? '화이트 다시 덮기' : '화이트 엿보기'}
        </button>
        <button
          className="marker-action-button"
          type="button"
          disabled={!hasStrokes}
          onClick={onUndo}
        >
          되돌리기
        </button>
        <button
          className="marker-action-button"
          type="button"
          disabled={!hasStrokes}
          onClick={clearAll}
        >
          이 문제 필기 전체 지우기
        </button>
        <span className="marker-toolbar-divider" aria-hidden="true" />
        <div className="marker-toolbar-footer">
          <button
            className="marker-layout-button"
            type="button"
            aria-label={position === 'top' ? '좌측 사이드바에 배치' : '상단 바에 배치'}
            title={position === 'top' ? '좌측 사이드바에 배치' : '상단 바에 배치'}
            onClick={onTogglePosition}
          >
            {position === 'top' ? '↙' : '↗'}
          </button>
          <button
            className="marker-layout-button"
            type="button"
            aria-label="필기 도구 숨기기"
            title="필기 도구 숨기기"
            onClick={onToggleHide}
          >
            숨기기
          </button>
        </div>
      </div>
    </>
  )
}
