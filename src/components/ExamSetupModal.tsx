import { useEffect, useMemo, useState } from 'react'
import type { Certificate, ExamMode, ExamSetupOptions, Question } from '../types/cbt'

type ExamSetupModalProps = {
  certificate: Certificate
  allQuestions: Question[]
  onClose: () => void
  onStart: (options: ExamSetupOptions) => void
}

type TimePreset = 'exam' | '5' | '10' | 'unlimited' | 'custom'

function belongsToSubject(
  question: Question,
  certificate: Certificate,
  subject: string,
): boolean {
  if (certificate.id !== 'khistory') return question.subject === subject
  return subject === '전근대사'
    ? question.subject !== '근현대사'
    : question.subject === '근현대사'
}

const modes: {
  id: ExamMode
  label: string
  description: string
}[] = [
  { id: 'exam', label: '실전 모드', description: '끝까지 풀고 제출하면 점수와 과락을 판정합니다.' },
  { id: 'practice', label: '연습 모드', description: '보기마다 바로 채점하고 틀린 이유를 확인합니다.' },
  { id: 'study', label: '암기 모드', description: '정답과 해설을 펼쳐 두고 빠르게 회독합니다.' },
]

function clampMinutes(value: number): number {
  if (!Number.isFinite(value)) return 1
  return Math.min(Math.max(Math.round(value), 1), 180)
}

export function ExamSetupModal({
  certificate,
  allQuestions,
  onClose,
  onStart,
}: ExamSetupModalProps) {
  const [mode, setMode] = useState<ExamMode>('exam')
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([])
  const [timePreset, setTimePreset] = useState<TimePreset>('exam')
  const [customMinutes, setCustomMinutes] = useState(String(certificate.examDurationMinutes))
  const [shuffleQuestions, setShuffleQuestions] = useState(false)
  const [shuffleChoices, setShuffleChoices] = useState(false)

  const certificateQuestions = useMemo(
    () => allQuestions.filter((question) => question.certId === certificate.id),
    [allQuestions, certificate.id],
  )
  const availableSubjects = useMemo(
    () =>
      [...new Set([
        ...certificate.subjects,
        ...certificateQuestions.map((question) => question.subject),
      ])],
    [certificate.subjects, certificateQuestions],
  )
  const currentSubjects =
    selectedSubjects.length === 0 ? availableSubjects : selectedSubjects
  const selectedQuestionCount =
    selectedSubjects.length === 0
      ? certificateQuestions.length
      : certificateQuestions.filter((question) =>
          selectedSubjects.some((subject) =>
            belongsToSubject(question, certificate, subject),
          ),
        ).length

  useEffect(() => {
    setTimePreset(mode === 'exam' ? 'exam' : 'unlimited')
  }, [mode])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
        event.preventDefault()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const toggleSubject = (subject: string) => {
    const activeSubjects =
      selectedSubjects.length === 0 ? [...availableSubjects] : selectedSubjects
    const nextSubjects = activeSubjects.includes(subject)
      ? activeSubjects.filter((item) => item !== subject)
      : [...activeSubjects, subject]
    setSelectedSubjects(
      nextSubjects.length === availableSubjects.length ? [] : nextSubjects,
    )
  }

  const selectAllSubjects = () => {
    setSelectedSubjects([])
  }

  const start = () => {
    if (selectedQuestionCount === 0) return
    const durationMinutes =
      timePreset === 'unlimited'
        ? null
        : timePreset === 'exam'
          ? certificate.examDurationMinutes
          : timePreset === '5'
            ? 5
            : timePreset === '10'
              ? 10
              : clampMinutes(Number(customMinutes))

    onStart({
      mode,
      selectedSubjects,
      durationMinutes,
      shuffleQuestions,
      shuffleChoices,
    })
  }

  return (
    <div
      className="exam-setup-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <style>{`
        .exam-setup-backdrop{position:fixed;z-index:60;inset:0;display:grid;place-items:center;overflow-y:auto;padding:20px;background:rgba(15,17,21,.58)}
        .exam-setup-dialog{width:min(720px,100%);max-height:calc(100vh - 40px);overflow-y:auto;padding:clamp(20px,4vw,32px);border:1px solid color-mix(in srgb,var(--color-border) 45%,transparent);border-radius:12px;background:var(--color-card);color:var(--color-text);box-shadow:0 18px 48px rgba(0,0,0,.24)}
        .exam-setup-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;margin-bottom:20px}
        .exam-setup-heading h2{margin:2px 0 0;font-size:1.45rem;font-weight:650;letter-spacing:-.04em}
        .exam-setup-close{width:34px;height:34px;border:1px solid color-mix(in srgb,var(--color-border) 45%,transparent);border-radius:7px;background:var(--color-card);color:var(--color-text);font-size:1.1rem}
        .exam-setup-section{margin-top:19px;padding-top:17px;border-top:1px solid color-mix(in srgb,var(--color-border) 32%,transparent)}
        .exam-setup-section h3{margin:0 0 10px;font-size:.86rem;font-weight:700}
        .exam-mode-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
        .exam-mode-card{min-height:110px;padding:12px;text-align:left;border:1px solid color-mix(in srgb,var(--color-border) 42%,transparent);border-radius:8px;background:var(--color-card);color:var(--color-text)}
        .exam-mode-card[aria-pressed=true]{border-color:var(--color-primary);box-shadow:inset 0 0 0 1px var(--color-primary)}
        .exam-mode-card strong{display:block;margin-bottom:5px;font-size:.82rem}
        .exam-mode-card span{display:block;color:var(--color-muted);font-size:.7rem;line-height:1.45}
        .exam-subject-chips,.exam-time-presets{display:flex;flex-wrap:wrap;gap:7px}
        .exam-setup-chip,.exam-time-button{min-height:32px;padding:6px 10px;border:1px solid color-mix(in srgb,var(--color-border) 45%,transparent);border-radius:999px;background:var(--color-card);color:var(--color-text);font:inherit;font-size:.75rem}
        .exam-setup-chip[aria-pressed=true],.exam-time-button[aria-pressed=true]{border-color:var(--color-primary);background:var(--color-primary);color:var(--color-on-primary,var(--color-card));font-weight:700}
        .exam-selected-count{margin:10px 0 0;color:var(--color-muted);font-size:.75rem}
        .exam-time-settings{display:grid;gap:10px}
        .exam-time-custom{display:flex;align-items:center;gap:8px;color:var(--color-muted);font-size:.76rem}
        .exam-time-custom input{width:84px;min-height:32px;padding:5px 8px;border:1px solid color-mix(in srgb,var(--color-border) 50%,transparent);border-radius:6px;background:var(--color-card);color:var(--color-text);font:inherit}
        .exam-shuffle-options{display:flex;flex-wrap:wrap;gap:8px}
        .exam-setup-start{display:flex;width:100%;justify-content:center;margin-top:22px}
        .exam-setup-start button{min-width:190px}
        @media(max-width:600px){.exam-setup-backdrop{align-items:start;padding:12px}.exam-setup-dialog{max-height:calc(100vh - 24px);padding:18px}.exam-mode-grid{grid-template-columns:1fr}.exam-mode-card{min-height:unset}}
      `}</style>

      <section
        className="exam-setup-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="exam-setup-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="exam-setup-heading">
          <div>
            <p className="eyebrow">LEARNING SETUP · {certificate.name}</p>
            <h2 id="exam-setup-title">어떻게 학습할까요?</h2>
          </div>
          <button
            className="exam-setup-close"
            type="button"
            aria-label="설정 닫기"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <section className="exam-setup-section" aria-labelledby="exam-mode-title">
          <h3 id="exam-mode-title">학습 모드</h3>
          <div className="exam-mode-grid" role="group" aria-label="학습 모드 선택">
            {modes.map((item) => (
              <button
                className="exam-mode-card"
                type="button"
                key={item.id}
                aria-pressed={mode === item.id}
                onClick={() => setMode(item.id)}
              >
                <strong>{item.label}</strong>
                <span>{item.description}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="exam-setup-section" aria-labelledby="exam-subject-title">
          <h3 id="exam-subject-title">과목 선택</h3>
          <div className="exam-subject-chips" role="group" aria-label="출제 과목">
            <button
              className="exam-setup-chip"
              type="button"
              aria-pressed={selectedSubjects.length === 0}
              onClick={selectAllSubjects}
            >
              전체 과목
            </button>
            {availableSubjects.map((subject) => {
              const count = certificateQuestions.filter(
                (question) => belongsToSubject(question, certificate, subject),
              ).length
              return (
                <button
                  className="exam-setup-chip"
                  type="button"
                  key={subject}
                  aria-pressed={
                    selectedSubjects.length === 0 || currentSubjects.includes(subject)
                  }
                  onClick={() => toggleSubject(subject)}
                >
                  {subject} · {count}문항
                </button>
              )
            })}
          </div>
          <p className="exam-selected-count">
            선택된 문항 <strong className="tabular-nums">{selectedQuestionCount}</strong>개
          </p>
        </section>

        <section className="exam-setup-section" aria-labelledby="exam-time-title">
          <h3 id="exam-time-title">시험 시간</h3>
          <div className="exam-time-settings">
            <div className="exam-time-presets" role="group" aria-label="시험 시간 설정">
              <button
                className="exam-time-button"
                type="button"
                aria-pressed={timePreset === 'exam'}
                onClick={() => setTimePreset('exam')}
              >
                실전 기본 · {certificate.examDurationMinutes}분
              </button>
              <button
                className="exam-time-button"
                type="button"
                aria-pressed={timePreset === '5'}
                onClick={() => setTimePreset('5')}
              >
                5분
              </button>
              <button
                className="exam-time-button"
                type="button"
                aria-pressed={timePreset === '10'}
                onClick={() => setTimePreset('10')}
              >
                10분
              </button>
              <button
                className="exam-time-button"
                type="button"
                aria-pressed={timePreset === 'unlimited'}
                onClick={() => setTimePreset('unlimited')}
              >
                무제한
              </button>
            </div>
            <div className="exam-time-presets">
              <button
                className="exam-time-button"
                type="button"
                aria-pressed={timePreset === 'custom'}
                onClick={() => setTimePreset('custom')}
              >
                직접 입력
              </button>
              <label className="exam-time-custom">
                직접 입력(1~180분)
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={customMinutes}
                  aria-label="직접 입력 시간(분)"
                  onFocus={() => setTimePreset('custom')}
                  onChange={(event) => setCustomMinutes(event.currentTarget.value)}
                  onBlur={() =>
                    setCustomMinutes(String(clampMinutes(Number(customMinutes))))
                  }
                />
                분
              </label>
            </div>
          </div>
        </section>

        <section className="exam-setup-section" aria-labelledby="exam-shuffle-title">
          <h3 id="exam-shuffle-title">출제 옵션</h3>
          <div className="exam-shuffle-options">
            <button
              className="exam-setup-chip"
              type="button"
              aria-pressed={shuffleQuestions}
              onClick={() => setShuffleQuestions((value) => !value)}
            >
              문항 순서 섞기
            </button>
            <button
              className="exam-setup-chip"
              type="button"
              aria-pressed={shuffleChoices}
              onClick={() => setShuffleChoices((value) => !value)}
            >
              보기 순서 섞기
            </button>
          </div>
        </section>

        <div className="exam-setup-start">
          <button
            className="button button-primary"
            type="button"
            disabled={selectedQuestionCount === 0}
            onClick={start}
          >
            {selectedQuestionCount}문항 학습 시작
          </button>
        </div>
      </section>
    </div>
  )
}
