import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { MouseEvent as ReactMouseEvent } from 'react'
import { ExamView } from './components/ExamView'
import { Header } from './components/Header'
import { HomeView } from './components/HomeView'
import { QuestionManagerView } from './components/QuestionManagerView'
import { ResultView } from './components/ResultView'
import { ReviewView } from './components/ReviewView'
import { certificates } from './data/questions'
import { useCBTStorage } from './hooks/useCBTStorage'
import type {
  AnswerIndex,
  CertId,
  ExamRecord,
  ExamSession,
  ExamSetupOptions,
  Question,
} from './types/cbt'
import './App.css'

type AppScreen = 'home' | 'exam' | 'result' | 'review' | 'question-manager'

function shuffle<T>(items: T[]): T[] {
  const shuffledItems = [...items]
  for (let index = shuffledItems.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[shuffledItems[index], shuffledItems[swapIndex]] = [
      shuffledItems[swapIndex],
      shuffledItems[index],
    ]
  }
  return shuffledItems
}

function belongsToSelectedSubject(question: Question, selectedSubjects: string[]) {
  if (selectedSubjects.length === 0) return true
  if (question.certId !== 'khistory') return selectedSubjects.includes(question.subject)
  return selectedSubjects.some((subject) => {
    if (subject === '전근대사') return question.subject !== '근현대사'
    if (subject === '근현대사') return question.subject === '근현대사'
    return question.subject === subject
  })
}

function App() {
  const storage = useCBTStorage()
  const allQuestions = storage.allQuestions
  const [screen, setScreen] = useState<AppScreen>('home')
  const [lastResult, setLastResult] = useState<ExamRecord | null>(null)
  const [showExitConfirmation, setShowExitConfirmation] = useState(false)
  const homeExitDialogRef = useRef<HTMLElement | null>(null)
  const homeExitTriggerRef = useRef<HTMLElement | null>(null)

  const closeHomeExitConfirmation = useCallback(() => {
    setShowExitConfirmation(false)
    const trigger = homeExitTriggerRef.current
    homeExitTriggerRef.current = null
    if (trigger) window.requestAnimationFrame(() => trigger.focus())
  }, [])

  useLayoutEffect(() => {
    const root = document.documentElement
    if (storage.preferences.fontScale >= 1.15) {
      root.dataset.fontLarge = 'true'
    } else {
      delete root.dataset.fontLarge
    }

    return () => {
      delete root.dataset.fontLarge
    }
  }, [storage.preferences.fontScale])

  const activeCertificate = storage.examSession
    ? certificates.find((certificate) => certificate.id === storage.examSession?.certId)
    : undefined

  const confirmReplaceSession = () => {
    if (
      storage.examSession &&
      !window.confirm(
        '다른 시험이 진행 중입니다. 새 시험을 시작하면 기존 임시 저장 기록을 덮어씁니다. 계속할까요?',
      )
    ) {
      return false
    }
    return true
  }

  const beginSession = (
    examQuestions: Question[],
    mode: ExamSession['mode'],
    selectedSubjects: string[],
    durationMinutes: number | null,
    shuffleChoices: boolean,
  ): boolean => {
    if (examQuestions.length === 0 || !confirmReplaceSession()) return false
    const certId = examQuestions[0].certId
    const answers: Record<string, AnswerIndex | null> = {}
    const eliminatedChoices: Record<string, AnswerIndex[]> = {}
    const choiceOrders: Record<string, number[]> = {}
    examQuestions.forEach((question) => {
      answers[question.id] = null
      eliminatedChoices[question.id] = []
      const originalOrder = [0, 1, 2, 3]
      choiceOrders[question.id] = shuffleChoices
        ? shuffle(originalOrder)
        : originalOrder
    })

    const newSession: ExamSession = {
      id: `${certId}-${Date.now()}`,
      certId,
      mode,
      elapsedSec: 0,
      questionIds: examQuestions.map((question) => question.id),
      choiceOrders,
      isUnlimitedTime: durationMinutes === null,
      remainingSec:
        durationMinutes === null ? null : durationMinutes * 60,
      selectedSubjects,
      answers,
      eliminatedChoices,
      bookmarkedQuestionIds: examQuestions
        .map((question) => question.id)
        .filter((questionId) => storage.bookmarkedQuestionIds.includes(questionId)),
      currentQuestionIndex: 0,
    }

    setLastResult(null)
    storage.saveExamSession(newSession)
    setScreen('exam')
    return true
  }

  const startExam = (certId: CertId, options: ExamSetupOptions): boolean => {
    const certificate = certificates.find((item) => item.id === certId)
    if (!certificate) return false
    const filteredQuestions = allQuestions.filter(
      (question) =>
        question.certId === certId &&
        belongsToSelectedSubject(question, options.selectedSubjects),
    )
    const examQuestions = options.shuffleQuestions
      ? shuffle(filteredQuestions)
      : filteredQuestions
    return beginSession(
      examQuestions,
      options.mode,
      options.selectedSubjects,
      options.durationMinutes,
      options.shuffleChoices,
    )
  }

  const startFocusedPractice = (questionIds: string[]): boolean => {
    const requestedIds = new Set(questionIds)
    const focusedQuestions = allQuestions.filter((question) => requestedIds.has(question.id))
    return beginSession(focusedQuestions, 'practice', [], null, false)
  }

  const resumeExam = () => {
    if (storage.examSession) {
      const resolvedSession = storage.resolveExamSession(storage.examSession)
      if (!resolvedSession) {
        setScreen('home')
        return
      }
      resolvedSession.bookmarkedQuestionIds.forEach((questionId) => {
        if (!storage.bookmarkedQuestionIds.includes(questionId)) {
          storage.toggleBookmark(questionId)
        }
      })
      setLastResult(null)
      setScreen('exam')
    }
  }

  useEffect(() => {
    if (!showExitConfirmation) return
    const dialog = homeExitDialogRef.current
    if (!dialog) return

    const focusableElements = () =>
      Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex="-1"])',
        ),
      )
    focusableElements()[0]?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        closeHomeExitConfirmation()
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

    window.addEventListener('keydown', handleKeyDown, true)
    return () => window.removeEventListener('keydown', handleKeyDown, true)
  }, [closeHomeExitConfirmation, showExitConfirmation])

  const navigateHome = (event?: ReactMouseEvent<HTMLButtonElement>) => {
    if (document.querySelector('[aria-modal="true"]')) return
    if (screen === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    if (screen === 'exam' && storage.examSession) {
      homeExitTriggerRef.current =
        event?.currentTarget ??
        (document.activeElement instanceof HTMLElement ? document.activeElement : null)
      setShowExitConfirmation(true)
      return
    }
    setScreen('home')
  }

  const saveExamAndNavigateHome = () => {
    if (storage.examSession) storage.saveExamSession(storage.examSession)
    closeHomeExitConfirmation()
    setScreen('home')
  }

  const examCompleted = useCallback((record: ExamRecord) => {
    const graduatedInAttemptCount = storage.recordExamOutcome(record)
    const completedRecord = { ...record, graduatedInAttemptCount }
    storage.addExamRecord(completedRecord)
    setLastResult(completedRecord)
    setScreen('result')
  }, [storage.addExamRecord, storage.recordExamOutcome])

  return (
    <div className="app-shell">
      <Header
        storage={storage}
        onNavigateHome={navigateHome}
      />

      {showExitConfirmation && screen === 'exam' && storage.examSession && (
        <div className="modal-backdrop" role="presentation">
          <style>{`
            .home-exit-dialog{width:min(400px,100%);padding:24px}
            .home-exit-dialog h2{font-size:1.15rem;line-height:1.5}
          `}</style>
          <section
            ref={homeExitDialogRef}
            className="submit-dialog home-exit-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="home-exit-dialog-title"
            tabIndex={-1}
          >
            <h2 id="home-exit-dialog-title">
              진행 중인 시험을 임시저장하고 홈으로 이동할까요?
            </h2>
            <div className="dialog-actions">
              <button
                className="button button-secondary"
                type="button"
                onClick={closeHomeExitConfirmation}
              >
                계속 풀기
              </button>
              <button
                className="button button-primary"
                type="button"
                onClick={saveExamAndNavigateHome}
              >
                임시저장 후 홈으로
              </button>
            </div>
          </section>
        </div>
      )}

      {screen === 'exam' && storage.examSession && activeCertificate ? (
        <ExamView
          certificate={activeCertificate}
          allQuestions={allQuestions}
          initialSession={storage.examSession}
          storage={storage}
          onExit={() => setScreen('home')}
          onComplete={examCompleted}
        />
      ) : screen === 'result' && lastResult ? (
        <ResultView
          record={lastResult}
          certificate={certificates.find((item) => item.id === lastResult.certId) ?? certificates[0]}
          allQuestions={allQuestions}
          storage={storage}
          onRetryWrong={startFocusedPractice}
          onOpenReview={() => setScreen('review')}
          onHome={() => setScreen('home')}
        />
      ) : screen === 'review' ? (
        <ReviewView
          storage={storage}
          allQuestions={allQuestions}
          onStartReview={startFocusedPractice}
          onHome={() => setScreen('home')}
        />
      ) : screen === 'question-manager' ? (
        <QuestionManagerView
          storage={storage}
          allQuestions={allQuestions}
          onHome={() => setScreen('home')}
        />
      ) : (
        <HomeView
          storage={storage}
          allQuestions={allQuestions}
          onStartExam={startExam}
          onResumeExam={resumeExam}
          onOpenReview={() => setScreen('review')}
          onOpenQuestionManager={() => setScreen('question-manager')}
        />
      )}
    </div>
  )
}

export default App
