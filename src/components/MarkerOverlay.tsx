import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import type { MarkerToolSelection } from './MarkerToolbar'
import type { DrawingStroke, StrokePoint, StrokeTool, ThemeId } from '../types/cbt'

type MarkerOverlayProps = {
  questionId: string
  strokes: DrawingStroke[]
  theme: ThemeId
  drawingMode: boolean
  activeTool: MarkerToolSelection
  color: string
  width: number
  whitePeek: boolean
  onAddStroke: (stroke: DrawingStroke) => void
  onEraseStroke: (strokeId: string) => void
}

type OverlaySize = {
  width: number
  height: number
}

function strokePath(stroke: DrawingStroke, size: OverlaySize): string {
  const points = stroke.points.map((point) => ({
    x: point.x * size.width,
    y: point.y * size.height,
  }))
  if (points.length === 0) return ''

  const firstPoint = points[0]
  const initialPath = `M ${firstPoint.x.toFixed(2)} ${firstPoint.y.toFixed(2)}`
  if (points.length === 1) {
    return `${initialPath} L ${firstPoint.x.toFixed(2)} ${firstPoint.y.toFixed(2)}`
  }

  return `${initialPath} ${points
    .slice(1)
    .map((point) => `L ${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
    .join(' ')}`
}

export function MarkerOverlay({
  questionId,
  strokes,
  theme,
  drawingMode,
  activeTool,
  color,
  width,
  whitePeek,
  onAddStroke,
  onEraseStroke,
}: MarkerOverlayProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const pointerIdRef = useRef<number | null>(null)
  const draftRef = useRef<DrawingStroke | null>(null)
  const [size, setSize] = useState<OverlaySize>({ width: 0, height: 0 })
  const [draftStroke, setDraftStroke] = useState<{
    questionId: string
    stroke: DrawingStroke
  } | null>(null)
  const tapeColor = theme === 'dark' ? '#343B48' : '#DDDAD0'

  useEffect(() => {
    const svg = svgRef.current
    const container = svg?.parentElement
    if (!svg || !container) return

    const resizeObserver = new ResizeObserver((entries) => {
      if (entries.length === 0) return
      setSize({ width: container.clientWidth, height: container.clientHeight })
    })
    resizeObserver.observe(container)
    return () => resizeObserver.disconnect()
  }, [])

  useEffect(() => {
    draftRef.current = null
    pointerIdRef.current = null
  }, [questionId])

  const getNormalizedPoint = (
    event: ReactPointerEvent<SVGSVGElement>,
  ): StrokePoint | null => {
    const bounds = event.currentTarget.getBoundingClientRect()
    if (bounds.width === 0 || bounds.height === 0) return null
    return {
      x: Math.min(Math.max((event.clientX - bounds.left) / bounds.width, 0), 1),
      y: Math.min(Math.max((event.clientY - bounds.top) / bounds.height, 0), 1),
    }
  }

  const eraseAtPoint = (point: StrokePoint) => {
    strokes.forEach((stroke) => {
      const isNearStroke = stroke.points.some((strokePoint) => {
        const xDistance = (strokePoint.x - point.x) * size.width
        const yDistance = (strokePoint.y - point.y) * size.height
        return Math.hypot(xDistance, yDistance) <= 14
      })
      if (isNearStroke) onEraseStroke(stroke.id)
    })
  }

  const handlePointerDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (!drawingMode || size.width === 0 || size.height === 0) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    pointerIdRef.current = event.pointerId

    const point = getNormalizedPoint(event)
    if (!point) return
    if (activeTool === 'eraser') {
      eraseAtPoint(point)
      return
    }

    const strokeTool: StrokeTool = activeTool
    const strokeColor = strokeTool === 'whiteout' ? tapeColor : color
    const stroke: DrawingStroke = {
      id: `${questionId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      tool: strokeTool,
      color: strokeColor,
      width,
      points: [point],
    }
    draftRef.current = stroke
    setDraftStroke({ questionId, stroke })
  }

  const handlePointerMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (!drawingMode || pointerIdRef.current !== event.pointerId) return
    const point = getNormalizedPoint(event)
    if (!point) return

    if (activeTool === 'eraser') {
      eraseAtPoint(point)
      return
    }

    const draft = draftRef.current
    const previousPoint = draft?.points[draft.points.length - 1]
    if (!draft || !previousPoint) return
    const distance = Math.hypot(
      (point.x - previousPoint.x) * size.width,
      (point.y - previousPoint.y) * size.height,
    )
    if (distance < 2.5) return

    const nextDraft = { ...draft, points: [...draft.points, point] }
    draftRef.current = nextDraft
    setDraftStroke({ questionId, stroke: nextDraft })
  }

  const finishPointer = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (pointerIdRef.current !== event.pointerId) return
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    pointerIdRef.current = null
    const draft = draftRef.current
    draftRef.current = null
    setDraftStroke(null)
    if (draft) onAddStroke(draft)
  }

  const visibleStrokes =
    draftStroke?.questionId === questionId
      ? [...strokes, draftStroke.stroke]
      : strokes

  return (
    <>
      <style>{`
        .marker-overlay{position:absolute;z-index:5;top:0;left:0;overflow:visible}
        .marker-overlay.is-solving{pointer-events:none}
        .marker-overlay.is-drawing{pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none}
        .marker-overlay.select-none{user-select:none;-webkit-user-select:none}
        .marker-overlay path{transition:opacity 180ms ease}
      `}</style>
      <svg
        ref={svgRef}
        className={`marker-overlay select-none ${drawingMode ? 'is-drawing' : 'is-solving'}`}
        viewBox={`0 0 ${Math.max(size.width, 1)} ${Math.max(size.height, 1)}`}
        preserveAspectRatio="none"
        style={{ width: size.width, height: size.height }}
        role="application"
        aria-label={drawingMode ? '필기 모드 오버레이' : '기존 마커 필기'}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointer}
        onPointerCancel={finishPointer}
      >
        {drawingMode && (
          <rect
            width={size.width}
            height={size.height}
            fill="transparent"
            pointerEvents="all"
          />
        )}
        {visibleStrokes.map((stroke) => {
          const isHighlighter = stroke.tool === 'highlighter'
          const isWhiteout = stroke.tool === 'whiteout'
          const isDark = theme === 'dark'
          const opacity = isHighlighter
            ? isDark
              ? 0.35
              : 0.42
            : isWhiteout
              ? whitePeek
                ? 0.15
                : 0.98
              : 0.95
          const blendMode = isHighlighter && !isDark ? 'multiply' : 'normal'

          return (
            <path
              key={stroke.id}
              d={strokePath(stroke, size)}
              fill="none"
              stroke={isWhiteout ? tapeColor : stroke.color}
              strokeWidth={stroke.width}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              opacity={opacity}
              style={{ mixBlendMode: blendMode }}
            />
          )
        })}
      </svg>
    </>
  )
}
