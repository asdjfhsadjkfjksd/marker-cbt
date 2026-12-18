import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent, KeyboardEvent as ReactKeyboardEvent } from 'react'
import { GripVertical } from 'lucide-react'

type FloatingPosition = { x: number; y: number }
type Operator = '+' | '-' | '×' | '÷'
type CalculatorAction =
  | '0'
  | '1'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '.'
  | '+'
  | '-'
  | '×'
  | '÷'
  | '%'
  | '±'
  | '⌫'
  | 'C'
  | '='

type PointerDrag = {
  pointerId: number
  startX: number
  startY: number
  origin: FloatingPosition
  dragging: boolean
}

type MiniCalculatorProps = {
  onClose: () => void
}

const POSITION_STORAGE_KEY = 'marker_mini_calculator_pos_v1'
const POSITION_MARGIN = 12

const calculatorKeys: {
  label: string
  action: CalculatorAction
  ariaLabel?: string
  kind?: 'operator' | 'utility' | 'equals'
}[] = [
  { label: 'C', action: 'C', ariaLabel: '계산기 초기화', kind: 'utility' },
  { label: '⌫', action: '⌫', ariaLabel: '마지막 숫자 지우기', kind: 'utility' },
  { label: '%', action: '%', ariaLabel: '백분율', kind: 'utility' },
  { label: '÷', action: '÷', kind: 'operator' },
  { label: '7', action: '7' },
  { label: '8', action: '8' },
  { label: '9', action: '9' },
  { label: '×', action: '×', kind: 'operator' },
  { label: '4', action: '4' },
  { label: '5', action: '5' },
  { label: '6', action: '6' },
  { label: '−', action: '-', kind: 'operator' },
  { label: '1', action: '1' },
  { label: '2', action: '2' },
  { label: '3', action: '3' },
  { label: '+', action: '+', kind: 'operator' },
  { label: '±', action: '±', ariaLabel: '부호 바꾸기', kind: 'utility' },
  { label: '0', action: '0' },
  { label: '.', action: '.' },
  { label: '=', action: '=', kind: 'equals' },
]

function getDefaultPosition(): FloatingPosition {
  return {
    x:
      typeof window === 'undefined'
        ? 720
        : Math.max(POSITION_MARGIN, window.innerWidth - 300),
    y: 100,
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
    console.warn('계산기 위치를 불러오지 못했습니다.', error)
  }
  return getDefaultPosition()
}

function clampPosition(
  position: FloatingPosition,
  element: HTMLElement | null,
): FloatingPosition {
  const bounds = element?.getBoundingClientRect()
  const width = bounds?.width ?? 0
  const height = bounds?.height ?? 0
  const viewportWidth = typeof window === 'undefined' ? 1024 : window.innerWidth
  const viewportHeight = typeof window === 'undefined' ? 768 : window.innerHeight

  return {
    x: Math.min(
      Math.max(POSITION_MARGIN, viewportWidth - width - POSITION_MARGIN),
      Math.max(POSITION_MARGIN, position.x),
    ),
    y: Math.min(
      Math.max(POSITION_MARGIN, viewportHeight - height - POSITION_MARGIN),
      Math.max(POSITION_MARGIN, position.y),
    ),
  }
}

function formatNumber(value: number): string | null {
  if (!Number.isFinite(value)) return null
  return String(Number(value.toPrecision(12)))
}

function calculate(left: number, right: number, operator: Operator): number | null {
  switch (operator) {
    case '+':
      return left + right
    case '-':
      return left - right
    case '×':
      return left * right
    case '÷':
      return right === 0 ? null : left / right
  }
}

export function MiniCalculator({ onClose }: MiniCalculatorProps) {
  const [floatingPosition, setFloatingPosition] = useState(readSavedPosition)
  const [isDragging, setIsDragging] = useState(false)
  const [display, setDisplay] = useState('0')
  const [expression, setExpression] = useState('')
  const [storedValue, setStoredValue] = useState<number | null>(null)
  const [pendingOperator, setPendingOperator] = useState<Operator | null>(null)
  const [startNewNumber, setStartNewNumber] = useState(false)
  const [hasError, setHasError] = useState(false)
  const calculatorRef = useRef<HTMLDivElement | null>(null)
  const dragRef = useRef<PointerDrag | null>(null)

  const clampCurrentPosition = useCallback(() => {
    setFloatingPosition((current) => {
      const clamped = clampPosition(current, calculatorRef.current)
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
      console.warn('계산기 위치를 저장하지 못했습니다.', error)
    }
  }, [floatingPosition, isDragging])

  useEffect(() => {
    window.addEventListener('resize', clampCurrentPosition)
    return () => window.removeEventListener('resize', clampCurrentPosition)
  }, [clampCurrentPosition])

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (
        document.querySelector(
          '[aria-modal="true"],[data-overlay="settings-popover"],[data-overlay="tools-popover"]',
        )
      ) {
        return
      }
      event.preventDefault()
      event.stopPropagation()
      onClose()
    }

    window.addEventListener('keydown', handleGlobalKeyDown, true)
    return () => window.removeEventListener('keydown', handleGlobalKeyDown, true)
  }, [onClose])

  useLayoutEffect(() => {
    clampCurrentPosition()
  }, [clampCurrentPosition])

  const clear = () => {
    setDisplay('0')
    setExpression('')
    setStoredValue(null)
    setPendingOperator(null)
    setStartNewNumber(false)
    setHasError(false)
  }

  const enterAction = useCallback(
    (action: CalculatorAction) => {
      if (action === 'C') {
        clear()
        return
      }

      if (hasError) {
        setHasError(false)
        setExpression('')
        setStoredValue(null)
        setPendingOperator(null)
        setStartNewNumber(false)
        if (/^\d$/.test(action)) {
          setDisplay(action)
          return
        }
        setDisplay(action === '.' ? '0.' : '0')
        return
      }

      if (/^\d$/.test(action)) {
        if (startNewNumber) {
          setDisplay(action)
          setStartNewNumber(false)
        } else {
          setDisplay((current) =>
            current === '0' ? action : `${current}${action}`,
          )
        }
        return
      }

      if (action === '.') {
        if (startNewNumber) {
          setDisplay('0.')
          setStartNewNumber(false)
        } else if (!display.includes('.')) {
          setDisplay((current) => `${current}.`)
        }
        return
      }

      if (action === '±') {
        setDisplay((current) => formatNumber(-Number(current)) ?? '0')
        setStartNewNumber(false)
        return
      }

      if (action === '%') {
        setDisplay((current) => formatNumber(Number(current) / 100) ?? '0')
        setStartNewNumber(false)
        return
      }

      if (action === '⌫') {
        setDisplay((current) => {
          const next = current.length <= 1 ? '0' : current.slice(0, -1)
          return next === '-' ? '0' : next
        })
        setStartNewNumber(false)
        return
      }

      if (action === '=') {
        if (storedValue === null || pendingOperator === null) return
        const result = calculate(storedValue, Number(display), pendingOperator)
        const formattedResult = result === null ? null : formatNumber(result)
        setExpression(`${storedValue} ${pendingOperator} ${display} =`)
        setPendingOperator(null)
        setStoredValue(null)
        setStartNewNumber(true)
        if (formattedResult === null) {
          setDisplay('오류')
          setHasError(true)
        } else {
          setDisplay(formattedResult)
        }
        return
      }

      if (
        action !== '+' &&
        action !== '-' &&
        action !== '×' &&
        action !== '÷'
      ) {
        return
      }

      let nextValue = Number(display)
      if (storedValue !== null && pendingOperator !== null && !startNewNumber) {
        const result = calculate(storedValue, nextValue, pendingOperator)
        const formattedResult = result === null ? null : formatNumber(result)
        if (formattedResult === null || result === null) {
          setExpression(`${storedValue} ${pendingOperator} ${display}`)
          setDisplay('오류')
          setHasError(true)
          return
        }
        nextValue = result
        setDisplay(formattedResult)
      } else if (storedValue !== null && startNewNumber) {
        nextValue = storedValue
      }
      setStoredValue(nextValue)
      setPendingOperator(action)
      setExpression(`${formatNumber(nextValue) ?? '0'} ${action}`)
      setStartNewNumber(true)
    },
    [display, hasError, pendingOperator, startNewNumber, storedValue],
  )

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const keyMap: Record<string, CalculatorAction> = {
      '*': '×',
      '/': '÷',
      Enter: '=',
      '=': '=',
      Backspace: '⌫',
      Delete: 'C',
    }
    const action = /^\d$/.test(event.key)
      ? (event.key as CalculatorAction)
      : event.key === '.' || event.key === '+' || event.key === '-' || event.key === '%'
        ? (event.key as CalculatorAction)
        : keyMap[event.key]
    if (action) {
      event.preventDefault()
      enterAction(action)
    }
  }

  const handlePointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      origin: floatingPosition,
      dragging: false,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const drag = dragRef.current
    if (drag?.pointerId !== event.pointerId) return
    const deltaX = event.clientX - drag.startX
    const deltaY = event.clientY - drag.startY
    if (!drag.dragging && Math.hypot(deltaX, deltaY) < 5) return
    drag.dragging = true
    setIsDragging(true)
    setFloatingPosition(
      clampPosition(
        { x: drag.origin.x + deltaX, y: drag.origin.y + deltaY },
        calculatorRef.current,
      ),
    )
    event.preventDefault()
  }

  const handlePointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    if (dragRef.current?.pointerId !== event.pointerId) return
    handlePointerMove(event)
    dragRef.current = null
    setIsDragging(false)
  }

  const handlePointerCancel = (event: ReactPointerEvent<HTMLElement>) => {
    if (dragRef.current?.pointerId !== event.pointerId) return
    dragRef.current = null
    setIsDragging(false)
  }

  return (
    <div
      ref={calculatorRef}
      className={`mini-calculator${isDragging ? ' is-dragging' : ''}`}
      data-exam-tool="mini-calculator"
      data-overlay="mini-calculator"
      role="dialog"
      aria-label="미니 계산기"
      style={{ left: floatingPosition.x, top: floatingPosition.y }}
      onKeyDown={handleKeyDown}
    >
      <style>{`
        .mini-calculator{position:fixed;z-index:55;width:min(280px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow-y:auto;border:1px solid color-mix(in srgb,var(--color-border) 58%,transparent);border-radius:13px;background:var(--color-card);color:var(--color-text);box-shadow:0 16px 42px rgba(0,0,0,.2);font-family:var(--sans);touch-action:none}
        .mini-calculator.is-dragging,.mini-calculator.is-dragging *{transition:none!important}
        .mini-calculator-titlebar{display:flex;min-height:39px;align-items:center;gap:6px;padding:7px 8px;border-bottom:1px solid color-mix(in srgb,var(--color-border) 34%,transparent);background:color-mix(in srgb,var(--color-background) 48%,var(--color-card));cursor:grab;touch-action:none;user-select:none}
        .mini-calculator-titlebar:active{cursor:grabbing}
        .mini-calculator-title{flex:1;color:var(--color-muted);font-size:.72rem;font-weight:650}
        .mini-calculator-close{display:inline-flex;width:27px;height:27px;align-items:center;justify-content:center;border:0;border-radius:6px;background:transparent;color:var(--color-muted);font:inherit;font-size:1rem}
        .mini-calculator-close:hover{background:color-mix(in srgb,var(--color-border) 14%,transparent);color:var(--color-text)}
        .mini-calculator-display{padding:10px 13px 12px;text-align:right}
        .mini-calculator-expression{height:1.2em;overflow:hidden;color:var(--color-muted);font-size:.72rem;text-overflow:ellipsis;white-space:nowrap}
        .mini-calculator-result{display:block;overflow:hidden;color:var(--color-text);font-size:1.8rem;font-weight:650;line-height:1.2;text-overflow:ellipsis;white-space:nowrap}
        .mini-calculator-result.is-error{color:var(--color-danger,#B91C1C);font-size:1.45rem}
        .mini-calculator-keys{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;padding:0 10px 10px}
        .mini-calculator-key{min-height:39px;border:1px solid color-mix(in srgb,var(--color-border) 34%,transparent);border-radius:8px;background:color-mix(in srgb,var(--color-background) 55%,var(--color-card));color:var(--color-text);font:inherit;font-size:.88rem;font-variant-numeric:tabular-nums}
        .mini-calculator-key:hover{border-color:var(--color-primary);background:color-mix(in srgb,var(--color-primary) 8%,var(--color-card))}
        .mini-calculator-key.is-utility{color:var(--color-muted);font-size:.76rem}
        .mini-calculator-key.is-operator{color:var(--color-primary);font-weight:700}
        .mini-calculator-key.is-equals{border-color:var(--color-primary);background:var(--color-primary);color:var(--color-on-primary,var(--color-card));font-weight:700}
        .mini-calculator-key.is-equals:hover{filter:brightness(.96)}
      `}</style>
      <div
        className="mini-calculator-titlebar"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onLostPointerCapture={handlePointerCancel}
      >
        <GripVertical size={14} aria-hidden="true" />
        <span className="mini-calculator-title">미니 계산기</span>
        <button
          className="mini-calculator-close"
          type="button"
          aria-label="미니 계산기 닫기"
          title="미니 계산기 닫기"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={onClose}
        >
          ×
        </button>
      </div>
      <div className="mini-calculator-display" aria-live="polite">
        <div className="mini-calculator-expression">{expression || '\u00a0'}</div>
        <output
          className={`mini-calculator-result tabular-nums${hasError ? ' is-error' : ''}`}
          aria-label="계산 결과"
        >
          {display}
        </output>
      </div>
      <div className="mini-calculator-keys">
        {calculatorKeys.map((key) => (
          <button
            className={`mini-calculator-key${key.kind ? ` is-${key.kind}` : ''}`}
            type="button"
            key={key.action}
            aria-label={key.ariaLabel ?? key.label}
            onClick={() => enterAction(key.action)}
          >
            {key.label}
          </button>
        ))}
      </div>
    </div>
  )
}
