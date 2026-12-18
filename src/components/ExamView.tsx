import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { MouseEvent as ReactMouseEvent } from 'react'
import { Calculator, Wrench } from 'lucide-react'
import { CHOICE_EXPLANATIONS } from '../data/choiceExplanations'
import { certificates } from '../data/questions'
import { useCBTStorage } from '../hooks/useCBTStorage'
import { MiniCalculator } from './MiniCalculator'
import { MarkerOverlay } from './MarkerOverlay'
import { MarkerToolbar, type MarkerToolSelection } from './MarkerToolbar'
import type {
  AnswerIndex,
  Certificate,
  ExamRecord,
  ExamSession,
  Question,
} from '../types/cbt'

type OmrFilter = 'all' | 'unanswered' | 'bookmarked'

type ExamViewProps = {
  certificate: Certificate
  allQuestions: Question[]
  initialSession: ExamSession
  storage: ReturnType<typeof useCBTStorage>
  onExit: () => void
  onComplete: (record: ExamRecord) => void
}

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
}

function getQuestionContent(question: Question): { label: string; content: string }[] {
  const content: { label: string; content: string }[] = []
  if (question.code) content.push({ label: 'CODE', content: question.code })
  if (question.sql) content.push({ label: 'SQL', content: question.sql })
  if (question.formula) content.push({ label: 'FORMULA', content: question.formula })
  return content
}

function isAnswerIndex(value: number | undefined): value is AnswerIndex {
  return value === 0 || value === 1 || value === 2 || value === 3
}

function createExamRecord(
  certificate: Certificate,
  examQuestions: Question[],
  session: ExamSession,
  allQuestions: Question[],
): ExamRecord {
  const certificateIds = [...new Set(examQuestions.map((question) => question.certId))]
  const correctCount = examQuestions.reduce(
    (count, question) =>
      count + Number(session.answers[question.id] === question.answerIndex),
    0,
  )
  const totalScore =
    examQuestions.length === 0
      ? 0
      : Math.round((correctCount / examQuestions.length) * 100)
  const groupedQuestions = new Map<string, { subject: string; questions: Question[] }>()
  examQuestions.forEach((question) => {
    const subject = question.certId === 'khistory'
      ? question.subject === '근현대사' ? '근현대사' : '전근대사'
      : question.subject
    const key = `${question.certId}:${subject}`
    const group = groupedQuestions.get(key)
    if (group) group.questions.push(question)
    else groupedQuestions.set(key, { subject, questions: [question] })
  })
  const subjectScores = [...groupedQuestions.entries()].map(([key, group]) => {
    const certId = key.slice(0, key.indexOf(':')) as Certificate['id']
    const subjectCertificate = certificates.find((item) => item.id === certId) ?? certificate
    const correct = group.questions.reduce(
      (count, question) =>
        count + Number(session.answers[question.id] === question.answerIndex),
      0,
    )
    const total = group.questions.length
    const score = total === 0 ? 0 : Math.round((correct / total) * 100)
    const isFailed =
      subjectCertificate.hasSubjectCutoff && score < subjectCertificate.subjectCutoffScore
    const label =
      certificateIds.length > 1
        ? `${subjectCertificate.name} · ${group.subject}`
        : group.subject
    return {
      subject: label,
      correct,
      total,
      score,
      isFailed,
      passedCutoff: !isFailed,
    }
  })
  const failedSubjects = subjectScores
    .filter((subjectScore) => subjectScore.isFailed)
    .map((subjectScore) => subjectScore.subject)
  const isPartialSubject =
    certificateIds.length !== 1 ||
    session.selectedSubjects.length > 0 ||
    examQuestions.length <
      allQuestions.filter((question) => question.certId === certificate.id).length
  const wrongQuestionIds = examQuestions
    .filter((question) => session.answers[question.id] !== question.answerIndex)
    .map((question) => question.id)

  return {
    id: `${certificate.id}-${Date.now()}`,
    certId: certificate.id,
    certIds: certificateIds,
    mode: session.mode,
    isPartialSubject,
    selectedSubjects: session.selectedSubjects,
    completedAt: new Date().toISOString(),
    elapsedSec: session.elapsedSec,
    totalScore,
    questionIds: examQuestions.map((question) => question.id),
    answers: session.answers,
    bookmarkedQuestionIds: session.bookmarkedQuestionIds.filter((questionId) =>
      examQuestions.some((question) => question.id === questionId),
    ),
    wrongQuestionIds,
    passed:
      session.mode === 'exam' &&
      !isPartialSubject &&
      totalScore >= certificate.passingScore &&
      failedSubjects.length === 0,
    subjectScores,
    failedSubjects,
    questionTimings: session.questionTimings,
  }
}

export function ExamView({
  certificate,
  allQuestions,
  initialSession,
  storage,
  onExit,
  onComplete,
}: ExamViewProps) {
  const certificateQuestions = useMemo(
    () => {
      const byId = new Map(allQuestions.map((question) => [question.id, question]))
      const orderedIds =
        initialSession.questionIds.length > 0
          ? initialSession.questionIds
          : allQuestions
              .filter((question) => question.certId === certificate.id)
              .map((question) => question.id)
      return orderedIds
        .map((questionId) => byId.get(questionId))
        .filter((question): question is Question => question !== undefined)
    },
    [allQuestions, certificate.id, initialSession.questionIds],
  )
  const [session, setSession] = useState(initialSession)
  const examQuestions = useMemo(() => {
    const questionsById = new Map(
      certificateQuestions.map((question) => [question.id, question]),
    )
    const orderedIds =
      session.questionIds.length > 0
        ? session.questionIds
        : certificateQuestions.map((question) => question.id)
    return orderedIds
      .map((id) => questionsById.get(id))
      .filter((question): question is Question => question !== undefined)
  }, [certificateQuestions, session.questionIds])
  const examCertificateIds = [...new Set(examQuestions.map((question) => question.certId))]
  const [showSubmitConfirmation, setShowSubmitConfirmation] = useState(false)
  const submitDialogRef = useRef<HTMLElement | null>(null)
  const submitTriggerRef = useRef<HTMLElement | null>(null)
  const restoredBackupVersionRef = useRef(0)
  const [omrFilter, setOmrFilter] = useState<OmrFilter>('all')
  const [toolsOpen, setToolsOpen] = useState(false)
  const [calculatorOpen, setCalculatorOpen] = useState(false)
  const [hideStudyAnswers, setHideStudyAnswers] = useState(false)
  const [revealedQuestionId, setRevealedQuestionId] = useState<string | null>(
    null,
  )
  const timingRef = useRef<{
    elapsedMs: Record<string, number>
    activeQuestionId: string | null
    startedAt: number | null
  }>({
    elapsedMs: Object.fromEntries(
      Object.entries(initialSession.questionTimings ?? {}).map(([questionId, seconds]) => [
        questionId,
        seconds * 1000,
      ]),
    ),
    activeQuestionId: null,
    startedAt: null,
  })
  const toolsAnchorRef = useRef<HTMLDivElement>(null)
  const [drawingMode, setDrawingMode] = useState(false)
  const [activeMarkerTool, setActiveMarkerTool] = useState<MarkerToolSelection>(
    'highlighter',
  )
  const [markerColor, setMarkerColor] = useState('#F59E0B')
  const [markerWidth, setMarkerWidth] = useState(22)
  const [whitePeek, setWhitePeek] = useState(false)
  const markerSessionKey = JSON.stringify([
    initialSession.id,
    initialSession.certId,
    initialSession.mode,
    initialSession.questionIds,
  ])
  const [initializedMarkerSessionKey, setInitializedMarkerSessionKey] = useState<
    string | null
  >(null)
  const shouldResetMarkerSession =
    initializedMarkerSessionKey !== markerSessionKey
  const markerToolbarHidden =
    shouldResetMarkerSession || storage.preferences.hideMarkerToolbar
  const markerDrawingMode = drawingMode && !shouldResetMarkerSession
  const setMarkerToolbarHidden = useCallback(
    (hidden: boolean) => {
      storage.setHideMarkerToolbar(hidden)
      setDrawingMode(!hidden)
    },
    [storage.setHideMarkerToolbar],
  )
  useLayoutEffect(() => {
    if (!shouldResetMarkerSession) return
    setMarkerToolbarHidden(true)
    setInitializedMarkerSessionKey(markerSessionKey)
  }, [markerSessionKey, setMarkerToolbarHidden, shouldResetMarkerSession])
  const submittedRef = useRef(false)
  const submitRef = useRef<() => void>(() => undefined)
  const studyExitRef = useRef<() => void>(() => undefined)
  const closeSubmitConfirmation = useCallback(() => {
    setShowSubmitConfirmation(false)
    const trigger = submitTriggerRef.current
    submitTriggerRef.current = null
    if (trigger) window.requestAnimationFrame(() => trigger.focus())
  }, [])
  const saveExamSession = storage.saveExamSession
  const sessionRef = useRef(session)
  sessionRef.current = session
  const {
    addExamRecord,
    clearExamSession,
    clearQuestionDrawings,
    drawings,
    eraseStroke,
    recordQuestionResult,
  } = storage
  const undoLastStroke = storage.undoLastStroke
  const undoQuestionStroke = useCallback(
    (questionId: string) => {
      const strokes = drawings[questionId] ?? []
      const removedStroke = strokes[strokes.length - 1]
      undoLastStroke(questionId)
      if (
        removedStroke?.tool === 'whiteout' &&
        !strokes.some(
          (stroke) => stroke.id !== removedStroke.id && stroke.tool === 'whiteout',
        )
      ) {
        setWhitePeek(false)
      }
    },
    [drawings, undoLastStroke],
  )
  const eraseQuestionStroke = useCallback(
    (questionId: string, strokeId: string) => {
      const strokes = drawings[questionId] ?? []
      const erasedStroke = strokes.find((stroke) => stroke.id === strokeId)
      eraseStroke(questionId, strokeId)
      if (
        erasedStroke?.tool === 'whiteout' &&
        !strokes.some(
          (stroke) => stroke.id !== strokeId && stroke.tool === 'whiteout',
        )
      ) {
        setWhitePeek(false)
      }
    },
    [drawings, eraseStroke],
  )
  const clearQuestionStrokes = useCallback(
    (questionId: string) => {
      clearQuestionDrawings(questionId)
      setWhitePeek(false)
    },
    [clearQuestionDrawings],
  )
  const flushQuestionTiming = useCallback(() => {
    const timing = timingRef.current
    if (timing.activeQuestionId && timing.startedAt !== null) {
      const now = performance.now()
      timing.elapsedMs[timing.activeQuestionId] =
        (timing.elapsedMs[timing.activeQuestionId] ?? 0) +
        Math.max(0, now - timing.startedAt)
      timing.startedAt = now
    }
    return Object.fromEntries(
      Object.entries(timing.elapsedMs)
        .filter(([, milliseconds]) => milliseconds > 0)
        .map(([questionId, milliseconds]) => [questionId, milliseconds / 1000]),
    )
  }, [])

  useEffect(() => {
    if (!toolsOpen) return
    const handlePointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return
      if (toolsAnchorRef.current?.contains(event.target)) return
      if (
        event.target instanceof Element &&
        event.target.closest('[data-exam-tool="mini-calculator"]')
      ) {
        return
      }
      setToolsOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [toolsOpen])

  const safeQuestionIndex = Math.min(
    Math.max(session.currentQuestionIndex, 0),
    Math.max(examQuestions.length - 1, 0),
  )
  const currentQuestion = examQuestions[safeQuestionIndex]
  const unansweredQuestions = examQuestions.filter(
    (question) =>
      session.answers[question.id] === null ||
      session.answers[question.id] === undefined,
  )
  const unansweredCount = unansweredQuestions.length
  const bookmarkedQuestions = examQuestions.filter((question) =>
    session.bookmarkedQuestionIds.includes(question.id),
  )
  const filteredOmrQuestions = examQuestions
    .map((question, index) => ({ question, index }))
    .filter(({ question }) => {
      if (omrFilter === 'unanswered') {
        return (
          session.answers[question.id] === null ||
          session.answers[question.id] === undefined
        )
      }
      if (omrFilter === 'bookmarked') {
        return session.bookmarkedQuestionIds.includes(question.id)
      }
      return true
    })

  useEffect(() => {
    if (!submittedRef.current) saveExamSession(session)
  }, [saveExamSession, session])

  useEffect(() => {
    const timing = timingRef.current
    const activeQuestionId = currentQuestion?.id ?? null
    if (timing.activeQuestionId !== activeQuestionId) {
      const questionTimings = flushQuestionTiming()
      timing.activeQuestionId = activeQuestionId
      timing.startedAt = null
      setSession((current) => ({ ...current, questionTimings }))
    }

    const updatePauseState = () => {
      const shouldPause =
        document.hidden || Boolean(document.querySelector('[aria-modal="true"]'))
      if (shouldPause && timing.startedAt !== null) {
        const questionTimings = flushQuestionTiming()
        timing.startedAt = null
        setSession((current) => ({ ...current, questionTimings }))
        saveExamSession({
          ...sessionRef.current,
          questionTimings,
        })
      } else if (!shouldPause && timing.activeQuestionId && timing.startedAt === null) {
        timing.startedAt = performance.now()
      }
    }

    updatePauseState()
    document.addEventListener('visibilitychange', updatePauseState)
    const observer = new MutationObserver(updatePauseState)
    if (document.body) observer.observe(document.body, { childList: true, subtree: true })
    const intervalId = window.setInterval(() => {
      if (timing.startedAt === null) return
      const questionTimings = flushQuestionTiming()
      setSession((current) => ({ ...current, questionTimings }))
    }, 1000)

    return () => {
      document.removeEventListener('visibilitychange', updatePauseState)
      observer.disconnect()
      window.clearInterval(intervalId)
    }
  }, [currentQuestion?.id, flushQuestionTiming, saveExamSession])

  useEffect(() => {
    if (
      storage.backupRestoreVersion === 0 ||
      storage.backupRestoreVersion === restoredBackupVersionRef.current
    ) {
      return
    }
    restoredBackupVersionRef.current = storage.backupRestoreVersion
    if (!storage.examSession) return
    submittedRef.current = false
    const restoredSession = storage.resolveExamSession(storage.examSession)
    if (!restoredSession) {
      onExit()
      return
    }
    setSession(restoredSession)
  }, [onExit, storage.backupRestoreVersion, storage.examSession, storage.resolveExamSession])

  useEffect(() => {
    const timerId = window.setInterval(() => {
      setSession((current) => {
        if (
          submittedRef.current ||
          (!current.isUnlimitedTime &&
            (current.remainingSec === null || current.remainingSec <= 0))
        ) {
          return current
        }
        return {
          ...current,
          elapsedSec: current.elapsedSec + 1,
          remainingSec:
            current.isUnlimitedTime || current.remainingSec === null
              ? null
              : current.remainingSec - 1,
        }
      })
    }, 1000)
    return () => window.clearInterval(timerId)
  }, [])

  const submitExam = useCallback(() => {
    if (submittedRef.current || examQuestions.length === 0) return
    submittedRef.current = true
    const finalSession = {
      ...session,
      questionTimings: flushQuestionTiming(),
    }
    timingRef.current.startedAt = null
    const record = createExamRecord(certificate, examQuestions, finalSession, allQuestions)

    examQuestions.forEach((question) =>
      recordQuestionResult(
        question.id,
        finalSession.answers[question.id] === question.answerIndex,
      ),
    )
    addExamRecord(record)
    clearExamSession()
    onComplete(record)
  }, [
    addExamRecord,
    allQuestions,
    certificate,
    clearExamSession,
    examQuestions,
    flushQuestionTiming,
    onComplete,
    recordQuestionResult,
    session,
  ])

  const finishPractice = useCallback(() => {
    if (submittedRef.current || examQuestions.length === 0) return
    submittedRef.current = true
    const finalSession = {
      ...session,
      questionTimings: flushQuestionTiming(),
    }
    timingRef.current.startedAt = null
    const record = createExamRecord(certificate, examQuestions, finalSession, allQuestions)

    examQuestions.forEach((question) =>
      recordQuestionResult(
        question.id,
        finalSession.answers[question.id] === question.answerIndex,
      ),
    )
    clearExamSession()
    onComplete(record)
  }, [
    allQuestions,
    certificate,
    clearExamSession,
    examQuestions,
    flushQuestionTiming,
    onComplete,
    recordQuestionResult,
    session,
  ])

  const exitStudy = useCallback(() => {
    if (submittedRef.current) return
    submittedRef.current = true
    clearExamSession()
    onExit()
  }, [clearExamSession, onExit])

  useEffect(() => {
    submitRef.current = session.mode === 'practice' ? finishPractice : submitExam
    studyExitRef.current = exitStudy
  }, [exitStudy, finishPractice, session.mode, submitExam])

  useEffect(() => {
    if (
      !session.isUnlimitedTime &&
      session.remainingSec === 0 &&
      !submittedRef.current
    ) {
      if (session.mode === 'study') studyExitRef.current()
      else submitRef.current()
    }
  }, [session.isUnlimitedTime, session.mode, session.remainingSec])

  useEffect(() => {
    if (!showSubmitConfirmation) return
    const dialog = submitDialogRef.current
    if (!dialog) return

    const focusableElements = () =>
      Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex="-1"])',
        ),
      )
    focusableElements()[0]?.focus()

    const handleModalKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        closeSubmitConfirmation()
        return
      }
      if (event.key !== 'Tab') return

      const focusable = focusableElements()
      if (focusable.length === 0) {
        event.preventDefault()
        dialog.focus()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const activeElement = document.activeElement
      if (event.shiftKey && (activeElement === first || !dialog.contains(activeElement))) {
        event.preventDefault()
        last.focus()
      } else if (
        !event.shiftKey &&
        (activeElement === last || !dialog.contains(activeElement))
      ) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', handleModalKeyDown, true)
    return () => window.removeEventListener('keydown', handleModalKeyDown, true)
  }, [closeSubmitConfirmation, showSubmitConfirmation])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (Boolean(document.querySelector('[aria-modal="true"]'))) return

      const settingsOpen = Boolean(
        document.querySelector('[data-overlay="settings-popover"]'),
      )
      if (settingsOpen) return

      if (event.key === 'Escape') {
        if (toolsOpen) {
          setToolsOpen(false)
          event.preventDefault()
          event.stopPropagation()
          return
        }
        if (calculatorOpen) {
          setCalculatorOpen(false)
          event.preventDefault()
          event.stopPropagation()
        }
        return
      }

      if (calculatorOpen) return

      const activeElement = document.activeElement
      const eventTarget = event.target instanceof Element ? event.target : null
      const isEditing =
        (activeElement instanceof HTMLElement &&
          (activeElement.isContentEditable ||
            activeElement.matches('input, textarea, select') ||
            activeElement.closest('[contenteditable]') !== null)) ||
        (eventTarget !== null &&
          eventTarget.closest('input, textarea, select, [contenteditable]') !== null)
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.repeat ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        isEditing ||
        (eventTarget !== null &&
          eventTarget.closest('[data-shortcuts-disabled]') !== null)
      ) {
        return
      }

      const current = examQuestions[session.currentQuestionIndex]
      if (!current) return

      const isSpaceKey = event.key === ' ' || event.code === 'Space'
      const isControlTarget =
        (activeElement instanceof Element &&
          activeElement.closest('input, textarea, button, select') !== null) ||
        (eventTarget !== null &&
          eventTarget.closest('input, textarea, button, select') !== null)
      if (
        isSpaceKey &&
        session.mode === 'study' &&
        hideStudyAnswers &&
        !toolsOpen &&
        !isControlTarget &&
        !eventTarget?.closest(
          '[data-overlay="tools-popover"], [data-exam-tool="mini-calculator"]',
        )
      ) {
        setRevealedQuestionId((revealedId) =>
          revealedId === current.id ? null : current.id,
        )
        event.preventDefault()
        return
      }

      if (event.key.toLowerCase() === 'm') {
        if (markerToolbarHidden) {
          setMarkerToolbarHidden(false)
        } else {
          setDrawingMode((currentMode) => !currentMode)
        }
        event.preventDefault()
        return
      }

      if (event.key >= '1' && event.key <= '4' && session.mode !== 'study') {
        const displayChoiceIndex = Number(event.key) - 1
        if (displayChoiceIndex >= current.choices.length) return
        const answerIndex =
          session.choiceOrders[current.id]?.[displayChoiceIndex] ??
          displayChoiceIndex
        if (!isAnswerIndex(answerIndex)) return
        if (session.mode === 'practice') {
          storage.recordQuestionResult(
            current.id,
            answerIndex === current.answerIndex,
          )
        }
        setSession((previous) => ({
          ...previous,
          answers: { ...previous.answers, [current.id]: answerIndex },
          eliminatedChoices: {
            ...previous.eliminatedChoices,
            [current.id]: (previous.eliminatedChoices[current.id] ?? []).filter(
              (choice) => choice !== answerIndex,
            ),
          },
        }))
        event.preventDefault()
        return
      }

      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        const direction = event.key === 'ArrowLeft' ? -1 : 1
        const nextIndex = Math.min(
          Math.max(session.currentQuestionIndex + direction, 0),
          examQuestions.length - 1,
        )
        moveToQuestion(nextIndex)
        event.preventDefault()
        return
      }

      if (event.key.toLowerCase() === 'b') {
        storage.toggleBookmark(current.id)
        setSession((previous) => {
          const bookmarked = previous.bookmarkedQuestionIds.includes(current.id)
          return {
            ...previous,
            bookmarkedQuestionIds: bookmarked
              ? previous.bookmarkedQuestionIds.filter((id) => id !== current.id)
              : [...previous.bookmarkedQuestionIds, current.id],
          }
        })
        event.preventDefault()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [
    examQuestions,
    session.currentQuestionIndex,
    session.choiceOrders,
    session.mode,
    hideStudyAnswers,
    toolsOpen,
    calculatorOpen,
    markerToolbarHidden,
    setMarkerToolbarHidden,
    storage.toggleBookmark,
    storage.recordQuestionResult,
  ])

  const updateAnswer = (answerIndex: AnswerIndex) => {
    if (!currentQuestion) return
    if (session.mode === 'practice') {
      storage.recordQuestionResult(
        currentQuestion.id,
        answerIndex === currentQuestion.answerIndex,
      )
    }
    setSession((current) => ({
      ...current,
      answers: { ...current.answers, [currentQuestion.id]: answerIndex },
      eliminatedChoices: {
        ...current.eliminatedChoices,
        [currentQuestion.id]: (
          current.eliminatedChoices[currentQuestion.id] ?? []
        ).filter((choice) => choice !== answerIndex),
      },
    }))
  }

  const toggleElimination = (answerIndex: AnswerIndex) => {
    if (!currentQuestion) return
    setSession((current) => {
      const eliminated = current.eliminatedChoices[currentQuestion.id] ?? []
      const nextEliminated = eliminated.includes(answerIndex)
        ? eliminated.filter((choice) => choice !== answerIndex)
        : [...eliminated, answerIndex]

      return {
        ...current,
        eliminatedChoices: {
          ...current.eliminatedChoices,
          [currentQuestion.id]: nextEliminated,
        },
      }
    })
  }

  const toggleBookmark = () => {
    if (!currentQuestion) return
    storage.toggleBookmark(currentQuestion.id)
    setSession((current) => {
      const bookmarked = current.bookmarkedQuestionIds.includes(currentQuestion.id)
      return {
        ...current,
        bookmarkedQuestionIds: bookmarked
          ? current.bookmarkedQuestionIds.filter((id) => id !== currentQuestion.id)
          : [...current.bookmarkedQuestionIds, currentQuestion.id],
      }
    })
  }

  const moveToQuestion = (index: number) => {
    if (index === session.currentQuestionIndex) return
    const questionTimings = flushQuestionTiming()
    timingRef.current.activeQuestionId = null
    timingRef.current.startedAt = null
    setRevealedQuestionId(null)
    setSession((current) => ({
      ...current,
      currentQuestionIndex: index,
      questionTimings,
    }))
  }

  const selectMarkerTool = (tool: MarkerToolSelection) => {
    setActiveMarkerTool(tool)
    if (tool === 'highlighter') {
      setMarkerColor('#F59E0B')
      setMarkerWidth(22)
    } else if (tool === 'pen') {
      setMarkerColor(storage.preferences.theme === 'dark' ? '#F3F4F6' : '#141413')
      setMarkerWidth(4)
    } else if (tool === 'whiteout') {
      setMarkerColor(storage.preferences.theme === 'dark' ? '#343B48' : '#DDDAD0')
      setMarkerWidth(28)
    }
  }

  const requestSubmit = (event?: ReactMouseEvent<HTMLButtonElement>) => {
    if (session.mode === 'study') return
    if (unansweredCount > 0) {
      submitTriggerRef.current =
        event?.currentTarget ??
        (document.activeElement instanceof HTMLElement ? document.activeElement : null)
      setShowSubmitConfirmation(true)
      return
    }
    if (session.mode === 'practice') finishPractice()
    else submitExam()
  }

  const exitToHome = () => {
    if (session.mode === 'study') {
      exitStudy()
      return
    }
    const finalSession = { ...session, questionTimings: flushQuestionTiming() }
    timingRef.current.startedAt = null
    storage.saveExamSession(finalSession)
    onExit()
  }

  if (!currentQuestion) {
    return (
      <main className="page-shell empty-exam">
        <p>이 자격증에는 아직 등록된 문항이 없습니다.</p>
        <button className="button button-primary" type="button" onClick={exitToHome}>
          홈으로 돌아가기
        </button>
      </main>
    )
  }

  const selectedAnswer = session.answers[currentQuestion.id] ?? null
  const eliminatedAnswers = session.eliminatedChoices[currentQuestion.id] ?? []
  const bookmarkedIds = session.bookmarkedQuestionIds
  const questionStrokes = drawings[currentQuestion.id] ?? []
  const hasWhiteout = questionStrokes.some((stroke) => stroke.tool === 'whiteout')
  const choiceOrder = session.choiceOrders[currentQuestion.id] ?? [0, 1, 2, 3]
  const choiceExplanations =
    currentQuestion.choiceExplanations ?? CHOICE_EXPLANATIONS[currentQuestion.id]
  const choiceReason = (index: AnswerIndex) =>
    choiceExplanations?.[index] ?? '이 문항에는 선지별 해설이 준비되어 있지 않습니다.'
  const displayNumberForOriginal = (index: AnswerIndex) => choiceOrder.indexOf(index) + 1
  const correctDisplayNumber = displayNumberForOriginal(currentQuestion.answerIndex)
  const isPractice = session.mode === 'practice'
  const isStudy = session.mode === 'study'
  const isMemorizeRevealed = revealedQuestionId === currentQuestion.id
  const showStudyAnswers = !hideStudyAnswers || isMemorizeRevealed
  const completionLabel = isPractice ? '학습 완료 및 결과 보기' : '답안 제출'

  return (
    <main className="exam-view">
      <style>{`
        .exam-toolbar-view-controls{display:flex;flex:0 0 auto;flex-wrap:wrap;gap:5px}
        .exam-toolbar-view-toggle{min-height:30px;padding:5px 8px;border:1px solid color-mix(in srgb,var(--color-border) 50%,transparent);border-radius:6px;background:var(--color-card);color:var(--color-muted);font:inherit;font-size:.68rem;white-space:nowrap}
        .exam-toolbar-view-toggle[aria-pressed=true]{border-color:var(--color-primary);background:var(--color-primary);color:var(--color-on-primary,var(--color-card))}
        .exam-tools-anchor{position:relative;z-index:45}
        .exam-tools-button{display:inline-flex;min-height:32px;align-items:center;gap:6px;padding:6px 10px;border:1px solid color-mix(in srgb,var(--color-border) 55%,transparent);border-radius:8px;background:var(--color-card);color:var(--color-text);font:inherit;font-size:.74rem;font-weight:650}
        .exam-tools-button[aria-pressed=true]{border-color:var(--color-primary);background:color-mix(in srgb,var(--color-primary) 9%,var(--color-card));color:var(--color-primary)}
        .exam-tools-popover{position:absolute;top:calc(100% + 9px);right:0;width:min(340px,calc(100vw - 24px));padding:14px;border:1px solid color-mix(in srgb,var(--color-border) 52%,transparent);border-radius:11px;background:var(--color-card);color:var(--color-text);box-shadow:0 14px 36px rgba(0,0,0,.18)}
        .exam-tools-popover h2{margin:0 0 10px;font-size:.9rem;font-weight:700}
        .exam-tools-section{display:grid;gap:5px;padding:10px 0;border-top:1px solid color-mix(in srgb,var(--color-border) 30%,transparent)}
        .exam-tools-section-title{margin:0 0 3px;color:var(--color-muted);font-size:.68rem;font-weight:700}
        .exam-tools-row,.exam-tools-calculator{display:flex;width:100%;min-height:34px;align-items:center;justify-content:space-between;gap:10px;padding:6px 8px;border:0;border-radius:7px;background:transparent;color:var(--color-text);font:inherit;font-size:.75rem;text-align:left}
        .exam-tools-row:hover,.exam-tools-calculator:hover{background:color-mix(in srgb,var(--color-primary) 6%,var(--color-card))}
        .exam-tools-switch{position:relative;width:32px;height:18px;flex:0 0 auto;border-radius:99px;background:color-mix(in srgb,var(--color-border) 55%,transparent);transition:background 120ms ease}
        .exam-tools-switch::after{position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:var(--color-card);content:'';transition:transform 120ms ease}
        .exam-tools-row[aria-checked=true] .exam-tools-switch{background:var(--color-primary)}
        .exam-tools-row[aria-checked=true] .exam-tools-switch::after{transform:translateX(14px)}
        .exam-tools-calculator{justify-content:flex-start}
        .exam-tools-calculator[aria-pressed=true]{color:var(--color-primary);font-weight:700}
        .exam-tools-shortcuts{display:grid;grid-template-columns:1fr 1fr;gap:7px;color:var(--color-muted);font-size:.7rem}
        .exam-tools-shortcuts span{display:flex;align-items:center;gap:5px}
        .exam-tools-shortcuts kbd{min-width:28px;padding:2px 5px;border:1px solid color-mix(in srgb,var(--color-border) 45%,transparent);border-radius:5px;background:color-mix(in srgb,var(--color-background) 55%,var(--color-card));color:var(--color-text);font:inherit;font-size:.65rem;text-align:center}
        .exam-layout.is-omr-hidden{grid-template-columns:minmax(0,980px);justify-content:center}
        .answer-row .answer-choice.is-correct{border:2px solid var(--choice-correct-border);background:var(--choice-correct-bg);color:var(--choice-correct-text)}
        .answer-row .answer-choice.is-incorrect{border:2px solid var(--choice-wrong-border);background:var(--choice-wrong-bg);color:var(--choice-wrong-text)}
        .answer-choice.is-correct .answer-marker{border-color:var(--choice-correct-border);background:var(--badge-correct-bg);color:var(--badge-correct-text)}
        .answer-choice.is-incorrect .answer-marker{border-color:var(--choice-wrong-border);background:var(--badge-wrong-bg);color:var(--badge-wrong-text)}
        .answer-choice.is-muted{opacity:.6}
        .exam-view .eliminate-button{width:auto;min-width:44px;min-height:40px;flex:0 0 auto;padding:8px 12px;white-space:nowrap;line-height:1}
        .answer-status.is-correct{color:var(--choice-correct-text);font-weight:750}
        .answer-status.is-incorrect{color:var(--choice-wrong-text);font-weight:750}
        .learning-feedback{margin-top:18px;padding:18px;border:1px solid var(--color-border);border-radius:12px;background:var(--color-card)}
        .learning-feedback h3{margin:0 0 8px;font-size:1rem}
        .learning-feedback h3.is-correct{color:var(--feedback-correct-text)}
        .learning-feedback h3.is-incorrect{color:var(--feedback-incorrect-text)}
        .learning-feedback p{margin:6px 0;color:var(--color-muted);line-height:1.6}
        .learning-feedback .feedback-emphasis{padding:10px 12px;border-left:3px solid var(--color-primary);background:color-mix(in srgb,var(--color-primary) 7%,var(--color-card));color:var(--color-text)}
        .learning-feedback .feedback-emphasis.is-incorrect{border:2px solid var(--choice-wrong-border);border-left-width:4px;background:var(--choice-wrong-bg);color:var(--choice-wrong-text)}
        .learning-feedback ul{display:grid;gap:7px;margin:12px 0 0;padding-left:22px;color:var(--color-muted);line-height:1.5}
        .omr-number.is-correct{border:2px solid var(--choice-correct-border);background:var(--choice-correct-bg);color:var(--choice-correct-text)}
        .omr-number.is-incorrect{border:2px solid var(--choice-wrong-border);background:var(--choice-wrong-bg);color:var(--choice-wrong-text)}
        .omr-filter-row{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 9px}
        .omr-filter-pill{min-height:29px;padding:5px 8px;border:1px solid color-mix(in srgb,var(--color-border) 55%,transparent);border-radius:999px;background:var(--color-card);color:var(--color-muted);font:inherit;font-size:.68rem}
        .omr-filter-pill[aria-pressed=true]{border-color:var(--color-primary);background:color-mix(in srgb,var(--color-primary) 9%,var(--color-card));color:var(--color-primary);font-weight:700}
        .omr-filter-empty{margin:12px 0;padding:10px 0;color:var(--color-muted);font-size:.76rem;text-align:center}
        .submit-dialog .dialog-actions{flex-wrap:wrap}
        .submit-dialog .dialog-actions .button{min-height:36px}
        .exam-timer-toggle{padding:0;border:0;border-radius:8px;background:transparent;color:inherit;font:inherit;cursor:pointer}
        .exam-timer-toggle:hover .timer-label{color:var(--color-primary)}
        .exam-timer-hidden-toggle{min-height:32px;padding:6px 10px;border:1px solid color-mix(in srgb,var(--color-border) 52%,transparent);border-radius:999px;background:var(--color-card);color:var(--color-muted);font:inherit;font-size:.74rem;cursor:pointer}
        .exam-timer-hidden-toggle:hover{border-color:var(--color-primary);color:var(--color-primary)}
        .study-answer-toggle[aria-pressed=true]{border-color:var(--color-primary);background:color-mix(in srgb,var(--color-primary) 9%,var(--color-card));color:var(--color-primary)}
        .study-reveal-button{width:100%;margin-top:14px;min-height:48px;border:1px solid var(--color-primary);border-radius:9px;background:color-mix(in srgb,var(--color-primary) 8%,var(--color-card));color:var(--color-primary);font:inherit;font-weight:750}
        @media(max-width:760px){.submit-dialog .dialog-actions{flex-direction:column}}
        @media(max-width:760px){.exam-toolbar-view-controls{width:100%;order:3}.exam-layout.is-omr-hidden{grid-template-columns:minmax(0,1fr)}}
      `}</style>
      <div className="exam-toolbar">
        <div className="exam-title">
          <p className="eyebrow">{isStudy ? '암기 회독' : isPractice ? '연습 모드' : '실전 CBT'}</p>
          <h1>{examCertificateIds.length > 1 ? '통합 복습' : certificate.name}</h1>
        </div>
        {!storage.preferences.hideTimer ? (
          <button
            className={`exam-timer exam-timer-toggle tabular-nums${!session.isUnlimitedTime && (session.remainingSec ?? 0) < 180 ? ' is-warning' : ''}`}
            type="button"
            title="클릭하여 타이머 숨김/표시"
            aria-pressed="true"
            aria-label={`남은 시간 ${session.isUnlimitedTime ? '무제한' : formatTime(session.remainingSec ?? 0)}, 클릭하여 타이머 숨김`}
            data-shortcuts-disabled
            onClick={() => storage.setHideTimer(true)}
          >
            <span className="timer-label">남은 시간</span>
            <strong aria-live="off">
              {session.isUnlimitedTime ? '무제한' : formatTime(session.remainingSec ?? 0)}
            </strong>
          </button>
        ) : (
          <button
            className="exam-timer-hidden-toggle"
            type="button"
            title="클릭하여 타이머 숨김/표시"
            aria-pressed="false"
            aria-label="타이머 숨김, 클릭하여 표시"
            data-shortcuts-disabled
            onClick={() => storage.setHideTimer(false)}
          >
            타이머 숨김 · 보기
          </button>
        )}
        <div className="exam-toolbar-view-controls" role="group" aria-label="시험장 보기 제어">
          <div className="exam-tools-anchor" ref={toolsAnchorRef}>
            <button
              className="exam-tools-button"
              type="button"
              aria-expanded={toolsOpen}
              aria-pressed={toolsOpen || calculatorOpen}
              aria-controls="exam-tools-popover"
              onClick={() => setToolsOpen((open) => !open)}
            >
              <Wrench size={14} aria-hidden="true" />
              도구
            </button>
            {toolsOpen && (
              <div
                className="exam-tools-popover"
                id="exam-tools-popover"
                role="dialog"
                aria-label="시험장 도구"
                data-overlay="tools-popover"
              >
                <h2>도구</h2>
                <section className="exam-tools-section" aria-labelledby="exam-display-tools">
                  <h3 className="exam-tools-section-title" id="exam-display-tools">화면 표시</h3>
                  <button
                    className="exam-tools-row"
                    type="button"
                    role="switch"
                    aria-checked={!storage.preferences.hideTimer}
                    onClick={() => storage.setHideTimer(!storage.preferences.hideTimer)}
                  >
                    <span>타이머 표시</span>
                    <span className="exam-tools-switch" aria-hidden="true" />
                  </button>
                  <button
                    className="exam-tools-row"
                    type="button"
                    role="switch"
                    aria-checked={!storage.preferences.hideOmr}
                    onClick={() => storage.setHideOmr(!storage.preferences.hideOmr)}
                  >
                    <span>OMR 답안지 표시</span>
                    <span className="exam-tools-switch" aria-hidden="true" />
                  </button>
                </section>
                <section className="exam-tools-section" aria-labelledby="exam-aux-tools">
                  <h3 className="exam-tools-section-title" id="exam-aux-tools">보조 도구</h3>
                  <button
                    className="exam-tools-calculator"
                    type="button"
                    aria-pressed={calculatorOpen}
                    onClick={() => setCalculatorOpen((open) => !open)}
                  >
                    <Calculator size={15} aria-hidden="true" />
                    미니 계산기
                    <span>{calculatorOpen ? '열림' : '열기'}</span>
                  </button>
                </section>
                <section className="exam-tools-section" aria-labelledby="exam-shortcuts-title">
                  <h3 className="exam-tools-section-title" id="exam-shortcuts-title">단축키 안내</h3>
                  <div className="exam-tools-shortcuts">
                    <span><kbd>1–4</kbd> 답 선택</span>
                    <span><kbd>← / →</kbd> 문항 이동</span>
                    <span><kbd>B</kbd> 북마크</span>
                    <span><kbd>우클릭</kbd> 보기 소거</span>
                  </div>
                </section>
              </div>
            )}
          </div>
          <button
            className="exam-toolbar-view-toggle"
            type="button"
            aria-pressed={markerToolbarHidden}
            onClick={() =>
              setMarkerToolbarHidden(!markerToolbarHidden)
            }
          >
            {markerToolbarHidden ? '필기 바 보기' : '필기 바 숨김'}
          </button>
        </div>
        <div className="exam-toolbar-actions">
          {isStudy ? (
            <>
              <button
                className="button button-secondary study-answer-toggle"
                type="button"
                aria-pressed={hideStudyAnswers}
                onClick={() => {
                  if (!hideStudyAnswers) setRevealedQuestionId(null)
                  setHideStudyAnswers((hidden) => !hidden)
                }}
              >
                정답 가리기
              </button>
              <button className="button button-secondary" type="button" onClick={exitToHome}>
                학습 종료(홈으로)
              </button>
            </>
          ) : (
            <>
              <button className="button button-secondary" type="button" onClick={exitToHome}>
                임시저장 후 나가기
              </button>
              <button className="button button-primary" type="button" onClick={requestSubmit}>
                {completionLabel}
              </button>
            </>
          )}
        </div>
      </div>

      <div className={`exam-layout${storage.preferences.hideOmr ? ' is-omr-hidden' : ''}`}>
        <section
          className="question-card"
          aria-labelledby="question-title"
          style={{ position: 'relative' }}
        >
          <div className="question-heading">
            <div className="question-heading-copy">
              <span className="subject-badge">{currentQuestion.subject}</span>
              <p className="question-number">
                QUESTION <strong className="tabular-nums">{safeQuestionIndex + 1}</strong>
                <span> / {examQuestions.length}</span>
              </p>
            </div>
            <button
              className={`bookmark-button${bookmarkedIds.includes(currentQuestion.id) ? ' is-bookmarked' : ''}`}
              type="button"
              onClick={toggleBookmark}
              aria-pressed={bookmarkedIds.includes(currentQuestion.id)}
            >
              <span aria-hidden="true">{bookmarkedIds.includes(currentQuestion.id) ? '★' : '☆'}</span>
              {bookmarkedIds.includes(currentQuestion.id) ? '북마크됨' : '북마크'}
              <kbd>B</kbd>
            </button>
          </div>

          <MarkerToolbar
            theme={storage.preferences.theme}
            drawingMode={markerDrawingMode}
            activeTool={activeMarkerTool}
            color={markerColor}
            width={markerWidth}
            hasStrokes={questionStrokes.length > 0}
            hasWhiteout={hasWhiteout}
            whitePeek={whitePeek}
            position={storage.preferences.toolbarPosition}
            isHidden={markerToolbarHidden}
            onToggleMode={() => setDrawingMode((currentMode) => !currentMode)}
            onToggleHide={() =>
              setMarkerToolbarHidden(!markerToolbarHidden)
            }
            onTogglePosition={() =>
              storage.setToolbarPosition(
                storage.preferences.toolbarPosition === 'top' ? 'sidebar' : 'top',
              )
            }
            onSelectTool={selectMarkerTool}
            onColorChange={setMarkerColor}
            onWidthChange={setMarkerWidth}
            onToggleWhitePeek={() => setWhitePeek((current) => !current)}
            onUndo={() => undoQuestionStroke(currentQuestion.id)}
            onClear={() => clearQuestionStrokes(currentQuestion.id)}
          />

          {currentQuestion.body.startsWith('[자료]') ? (
            <div className="historical-source" id="question-title">
              <span>사료 · 자료</span>
              <p>{currentQuestion.body.replace(/^\[자료\]\s*/, '')}</p>
            </div>
          ) : (
            <h2 className="question-prompt" id="question-title">
              {currentQuestion.body}
            </h2>
          )}

          {getQuestionContent(currentQuestion).map((block) => (
            <div className="question-content-block" key={block.label}>
              <span>{block.label}</span>
              <pre>{block.content}</pre>
            </div>
          ))}

          <div className="answer-list" role="group" aria-label="답안 선택">
            {choiceOrder.map((originalIndex, displayIndex) => {
              if (!isAnswerIndex(originalIndex)) return null
              const answerIndex = originalIndex
              const choice = currentQuestion.choices[answerIndex]
              const isSelected = selectedAnswer === answerIndex
              const isEliminated = eliminatedAnswers.includes(answerIndex)
              const showCorrectAnswer =
                (isStudy && showStudyAnswers) || (isPractice && selectedAnswer !== null)
              const isCorrect = showCorrectAnswer && answerIndex === currentQuestion.answerIndex
              const isIncorrect =
                isPractice &&
                isSelected &&
                answerIndex !== currentQuestion.answerIndex
              const isMutedChoice =
                (isPractice && selectedAnswer !== null && !isCorrect && !isIncorrect) ||
                (isStudy && showStudyAnswers && !isCorrect)

              return (
                <div
                  className={`answer-row${isSelected ? ' is-selected' : ''}${isEliminated ? ' is-eliminated' : ''}`}
                  key={`${currentQuestion.id}-${answerIndex}`}
                  onContextMenu={(event) => {
                    event.preventDefault()
                    toggleElimination(answerIndex)
                  }}
                >
                  <button
                    className={`answer-choice${isCorrect ? ' is-correct' : ''}${isIncorrect ? ' is-incorrect' : ''}${isMutedChoice ? ' is-muted' : ''}`}
                    type="button"
                    aria-pressed={isSelected}
                    disabled={isStudy}
                    onClick={() => updateAnswer(answerIndex)}
                  >
                    <span className="answer-marker">{displayIndex + 1}</span>
                    <span className="answer-text">{choice}</span>
                    {isSelected && (
                      <span className={`answer-status${isCorrect ? ' is-correct' : isIncorrect ? ' is-incorrect' : ''}`}>
                        선택됨
                      </span>
                    )}
                    {isCorrect && !isSelected && (
                      <span className="choice-status-badge is-correct">✓ 정답</span>
                    )}
                    {isCorrect && isSelected && (
                      <span className="choice-status-badge is-correct">✓ 정답</span>
                    )}
                    {isIncorrect && <span className="choice-status-badge is-wrong">× 오답</span>}
                    {isEliminated && <span className="answer-status">소거됨</span>}
                  </button>
                  <button
                    className="eliminate-button"
                    type="button"
                    aria-label={`선지 ${displayIndex + 1} ${isEliminated ? '소거 취소' : '소거'}`}
                    aria-pressed={isEliminated}
                    title="보기 소거(취소선)"
                    onClick={(event) => {
                      event.stopPropagation()
                      toggleElimination(answerIndex)
                    }}
                  >
                    {isEliminated ? '해제' : '소거'}
                  </button>
                </div>
              )
            })}
          </div>

          {isStudy && hideStudyAnswers && (
            <button
              className="study-reveal-button"
              type="button"
              onClick={() =>
                setRevealedQuestionId((revealedId) =>
                  revealedId === currentQuestion.id ? null : currentQuestion.id,
                )
              }
            >
              {isMemorizeRevealed ? '정답 · 해설 숨기기 (Space)' : '정답 · 해설 확인 (Space)'}
            </button>
          )}

          {isPractice && selectedAnswer !== null && (
            <section className="learning-feedback" aria-live="polite">
              <h3 className={selectedAnswer === currentQuestion.answerIndex ? 'is-correct' : 'is-incorrect'}>
                {selectedAnswer === currentQuestion.answerIndex
                  ? '정답입니다'
                  : `내가 고른 ${displayNumberForOriginal(selectedAnswer)}번이 틀린 이유`}
              </h3>
              {selectedAnswer !== currentQuestion.answerIndex && (
                <p className="feedback-emphasis is-incorrect">{choiceReason(selectedAnswer)}</p>
              )}
              <p>
                <strong>정답 {correctDisplayNumber}번 근거</strong>{' '}
                {choiceReason(currentQuestion.answerIndex)}
              </p>
              <p>
                <strong>핵심 해설</strong> {currentQuestion.explanation}
              </p>
              <ul>
                {currentQuestion.choices.map((_, originalIndex) => {
                  if (!isAnswerIndex(originalIndex) || originalIndex === selectedAnswer) return null
                  return (
                    <li key={`${currentQuestion.id}-reason-${originalIndex}`}>
                      {displayNumberForOriginal(originalIndex)}번: {choiceReason(originalIndex)}
                    </li>
                  )
                })}
              </ul>
            </section>
          )}

          {isStudy && showStudyAnswers && (
            <section className="learning-feedback" aria-label="정답과 해설">
              <h3>정답 {correctDisplayNumber}번</h3>
              <p className="feedback-emphasis">{choiceReason(currentQuestion.answerIndex)}</p>
              <p><strong>핵심 해설</strong> {currentQuestion.explanation}</p>
              <ul>
                {currentQuestion.choices.map((_, originalIndex) => {
                  if (!isAnswerIndex(originalIndex)) return null
                  return (
                    <li key={`${currentQuestion.id}-study-reason-${originalIndex}`}>
                      {displayNumberForOriginal(originalIndex)}번: {choiceReason(originalIndex)}
                    </li>
                  )
                })}
              </ul>
            </section>
          )}

          <div className="question-navigation">
            <button
              className="button button-secondary"
              type="button"
              disabled={safeQuestionIndex === 0}
              onClick={() => moveToQuestion(safeQuestionIndex - 1)}
            >
              ← 이전 문항
            </button>
            <p className="exam-shortcut-hint">
              단축키: 1–4 답 선택 · ←/→ 문제 이동 · B 북마크 · 보기 우클릭 소거
            </p>
            <button
              className="button button-secondary"
              type="button"
              disabled={safeQuestionIndex === examQuestions.length - 1}
              onClick={() => moveToQuestion(safeQuestionIndex + 1)}
            >
              다음 문항 →
            </button>
          </div>
          <MarkerOverlay
            key={currentQuestion.id}
            questionId={currentQuestion.id}
            strokes={questionStrokes}
            theme={storage.preferences.theme}
            drawingMode={markerDrawingMode}
            activeTool={activeMarkerTool}
            color={markerColor}
            width={markerWidth}
            whitePeek={whitePeek}
            onAddStroke={(stroke) => storage.addStroke(currentQuestion.id, stroke)}
            onEraseStroke={(strokeId) => eraseQuestionStroke(currentQuestion.id, strokeId)}
          />
        </section>

        {!storage.preferences.hideOmr && (
        <aside className="omr-panel" aria-label="전체 문항 답안지">
          <div className="omr-heading">
            <div>
              <p className="eyebrow">ANSWER SHEET</p>
              <h2>답안지</h2>
            </div>
            <span className="omr-progress tabular-nums">
              {examQuestions.length - unansweredCount}/{examQuestions.length}
            </span>
          </div>
          <div className="omr-legend">
            <span><i className="legend-dot answered" /> 답안</span>
            {isPractice && (
              <>
                <span><i className="legend-dot is-correct" /> 정답</span>
                <span><i className="legend-dot is-incorrect" /> 오답</span>
              </>
            )}
            <span><i className="legend-dot current" /> 현재</span>
            <span><i className="legend-star">★</i> 북마크</span>
          </div>
          <div className="omr-filter-row" role="group" aria-label="문항 번호판 필터">
            <button
              className="omr-filter-pill"
              type="button"
              aria-pressed={omrFilter === 'all'}
              onClick={() => setOmrFilter('all')}
            >
              전체
            </button>
            <button
              className="omr-filter-pill"
              type="button"
              aria-pressed={omrFilter === 'unanswered'}
              onClick={() => setOmrFilter('unanswered')}
            >
              미응답 ({unansweredQuestions.length})
            </button>
            <button
              className="omr-filter-pill"
              type="button"
              aria-pressed={omrFilter === 'bookmarked'}
              onClick={() => setOmrFilter('bookmarked')}
            >
              북마크 ({bookmarkedQuestions.length})
            </button>
          </div>
          {filteredOmrQuestions.length === 0 ? (
            <p className="omr-filter-empty" role="status">
              {omrFilter === 'unanswered'
                ? '모든 문항에 답안을 선택했습니다'
                : '북마크한 문항이 없습니다'}
            </p>
          ) : (
          <div className="omr-grid">
            {filteredOmrQuestions.map(({ question, index }) => {
              const hasAnswer =
                session.answers[question.id] !== null &&
                session.answers[question.id] !== undefined
              const isCorrect =
                isPractice && hasAnswer && session.answers[question.id] === question.answerIndex
              const isIncorrect = isPractice && hasAnswer && !isCorrect
              const isCurrent = safeQuestionIndex === index
              const isBookmarked = bookmarkedIds.includes(question.id)
              const stateLabel = [
                isCurrent ? '현재 문항' : '',
                hasAnswer ? '답안 표시됨' : '미응답',
                isCorrect ? '정답' : '',
                isIncorrect ? '오답' : '',
                isBookmarked ? '북마크' : '',
              ]
                .filter(Boolean)
                .join(', ')

              return (
                <button
                  className={`omr-number${isCurrent ? ' is-current' : ''}${hasAnswer ? ' is-answered' : ''}${isCorrect ? ' is-correct' : ''}${isIncorrect ? ' is-incorrect' : ''}${isBookmarked ? ' is-bookmarked' : ''}`}
                  type="button"
                  key={question.id}
                  aria-label={`${index + 1}번 문항, ${stateLabel}`}
                  aria-current={isCurrent ? 'step' : undefined}
                  onClick={() => moveToQuestion(index)}
                >
                  <span>{index + 1}</span>
                  {hasAnswer && <small aria-hidden="true">✓</small>}
                  {isBookmarked && <i aria-hidden="true">★</i>}
                </button>
              )
            })}
          </div>
          )}
          <p className="omr-help">번호를 선택하면 해당 문항으로 이동합니다.</p>
          {!isStudy && (
            <button className="button button-primary omr-submit" type="button" onClick={requestSubmit}>
              {completionLabel}
            </button>
          )}
        </aside>
        )}
      </div>

      {calculatorOpen && (
        <MiniCalculator onClose={() => setCalculatorOpen(false)} />
      )}

      {showSubmitConfirmation && (
        <div className="modal-backdrop" role="presentation">
          <section
            ref={submitDialogRef}
            className="submit-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="submit-dialog-title"
            aria-describedby="submit-dialog-description"
            tabIndex={-1}
          >
            <p className="eyebrow">제출 확인</p>
            <h2 id="submit-dialog-title">미응답 문항이 있습니다</h2>
            <p id="submit-dialog-description">
              아직 풀지 않은 문항이 {unansweredCount}개 있습니다.
            </p>
            <div className="dialog-actions">
              <button
                className="button button-primary"
                type="button"
                onClick={() => {
                  const firstUnansweredIndex = examQuestions.findIndex(
                    (question) =>
                      session.answers[question.id] === null ||
                      session.answers[question.id] === undefined,
                  )
                  closeSubmitConfirmation()
                  if (firstUnansweredIndex >= 0) moveToQuestion(firstUnansweredIndex)
                }}
              >
                안 푼 첫 문제로 이동
              </button>
              <button
                className="button button-secondary"
                type="button"
                onClick={() => {
                  closeSubmitConfirmation()
                  submitRef.current()
                }}
              >
                그대로 제출
              </button>
              <button
                className="button button-quiet"
                type="button"
                onClick={closeSubmitConfirmation}
              >
                취소
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  )
}
