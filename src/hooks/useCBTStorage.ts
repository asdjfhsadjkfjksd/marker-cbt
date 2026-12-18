import { useCallback, useEffect, useMemo, useState } from 'react'
import type {
  AnswerIndex,
  CertId,
  CustomColorKey,
  CustomColors,
  DrawingStroke,
  ExamMode,
  ExamRecord,
  ExamSession,
  FontSize,
  Question,
  QuestionDrawings,
  QuestionNotes,
  StrokePoint,
  StrokeTool,
  ToolbarPosition,
  ThemeId,
  UserPreferences,
} from '../types/cbt'
import {
  deriveSemanticColorVariables,
  getReadableTextColor,
  isDarkBackground,
  getSubtleBorderColor,
  getSubtleMutedColor,
} from '../utils/colorContrast'
import { CERTIFICATES, questions as BUILT_IN_QUESTIONS } from '../data/questions'
import { PACK_QUESTIONS } from '../data/packs'

const STORAGE_KEYS = {
  preferences: 'marker_cbt_v1_preferences',
  examSession: 'marker_cbt_v1_exam_session',
  examRecords: 'marker_cbt_v1_exam_records',
  wrongQuestions: 'marker_cbt_v1_wrong_questions',
  wrongNoteStreaks: 'marker_cbt_v1_wrong_note_streaks',
  graduatedWrongQuestions: 'marker_cbt_v1_graduated_wrong_questions',
  bookmarks: 'marker_cbt_v1_bookmarks',
  notes: 'marker_cbt_v1_notes',
  drawings: 'marker_cbt_v1_drawings',
  customQuestions: 'marker_cbt_v1_custom_questions',
} as const

type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS]

const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'original',
  fontSize: 'md',
  fontScale: 1,
  customColors: { pageBg: null, cardBg: null, accent: null },
  toolbarPosition: 'top',
  hideTimer: false,
  hideOmr: false,
  hideMarkerToolbar: true,
}

type SemanticColorKey = 'correctColor' | 'wrongColor'
type SemanticColors = Record<SemanticColorKey, string | null>

const DEFAULT_SEMANTIC_COLORS: SemanticColors = {
  correctColor: null,
  wrongColor: null,
}

type StoredCustomColors = Partial<CustomColors> &
  Partial<Record<SemanticColorKey, string | null>>

type StoredUserPreferences = Pick<UserPreferences, 'theme' | 'fontSize'> &
  Partial<Omit<UserPreferences, 'theme' | 'fontSize' | 'customColors'>> & {
    customColors?: StoredCustomColors
  }

type StoredExamSession = Pick<
  ExamSession,
  | 'id'
  | 'certId'
  | 'answers'
  | 'eliminatedChoices'
  | 'bookmarkedQuestionIds'
  | 'currentQuestionIndex'
> &
  Partial<
    Omit<
      ExamSession,
      | 'id'
      | 'certId'
      | 'answers'
      | 'eliminatedChoices'
      | 'bookmarkedQuestionIds'
      | 'currentQuestionIndex'
    >
  > & {
    remainingTimeSeconds?: number
  }

type StoredSubjectScore = {
  subject: string
  score: number
  correct?: number
  total?: number
  isFailed?: boolean
  passedCutoff?: boolean
}

type StoredExamRecord = {
  id: string
  certId: CertId
  certIds?: CertId[]
  mode?: ExamMode
  isPartialSubject?: boolean
  selectedSubjects?: string[]
  completedAt: string
  elapsedSec?: number
  totalScore: number
  passed: boolean
  questionIds?: string[]
  answers?: Record<string, AnswerIndex | null>
  bookmarkedQuestionIds?: string[]
  wrongQuestionIds?: string[]
  graduatedInAttemptCount?: number
  subjectScores: StoredSubjectScore[]
  failedSubjects: string[]
  questionTimings?: Record<string, number>
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isHexColor(value: unknown): value is string {
  return typeof value === 'string' && /^#[\da-f]{6}$/i.test(value)
}

function isThemeId(value: unknown): value is ThemeId {
  return value === 'original' || value === 'forest' || value === 'mono' || value === 'dark'
}

function isFontSize(value: unknown): value is FontSize {
  return value === 'sm' || value === 'md' || value === 'lg'
}

function isExamMode(value: unknown): value is ExamMode {
  return value === 'exam' || value === 'practice' || value === 'study'
}

function isCertId(value: unknown): value is CertId {
  return (
    value === 'eip' ||
    value === 'sqld' ||
    value === 'com1' ||
    value === 'khistory' ||
    value === 'linux2' ||
    value === 'adsp' ||
    value === 'word' ||
    value === 'forklift' ||
    value === 'elec' ||
    value === 'driver' ||
    value === 'toeic' ||
    value === 'jlptn3'
  )
}

function isAnswerIndex(value: unknown): value is AnswerIndex {
  return value === 0 || value === 1 || value === 2 || value === 3
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item: unknown) => typeof item === 'string')
}

function isWrongNoteStreaks(value: unknown): value is Record<string, number> {
  return (
    isRecord(value) &&
    Object.values(value).every(
      (streak: unknown) =>
        typeof streak === 'number' && Number.isInteger(streak) && streak >= 0,
    )
  )
}

function isStoredCustomColors(value: unknown): value is StoredCustomColors {
  return (
    isRecord(value) &&
    (value.pageBg === undefined || value.pageBg === null || isHexColor(value.pageBg)) &&
    (value.cardBg === undefined || value.cardBg === null || isHexColor(value.cardBg)) &&
    (value.accent === undefined || value.accent === null || isHexColor(value.accent)) &&
    (value.correctColor === undefined ||
      value.correctColor === null ||
      isHexColor(value.correctColor)) &&
    (value.wrongColor === undefined ||
      value.wrongColor === null ||
      isHexColor(value.wrongColor))
  )
}

function isStoredUserPreferences(value: unknown): value is StoredUserPreferences {
  return (
    isRecord(value) &&
    isThemeId(value.theme) &&
    isFontSize(value.fontSize) &&
    (value.fontScale === undefined ||
      (typeof value.fontScale === 'number' &&
        Number.isFinite(value.fontScale) &&
        value.fontScale >= 0.85 &&
        value.fontScale <= 1.35)) &&
    (value.customColors === undefined || isStoredCustomColors(value.customColors)) &&
    (value.toolbarPosition === undefined ||
      value.toolbarPosition === 'top' ||
      value.toolbarPosition === 'sidebar') &&
    (value.hideTimer === undefined || typeof value.hideTimer === 'boolean') &&
    (value.hideOmr === undefined || typeof value.hideOmr === 'boolean') &&
    (value.hideMarkerToolbar === undefined || typeof value.hideMarkerToolbar === 'boolean')
  )
}

function mergeUserPreferences(value: StoredUserPreferences): UserPreferences {
  return {
    ...DEFAULT_PREFERENCES,
    ...value,
    fontScale: value.fontScale ?? DEFAULT_PREFERENCES.fontScale,
    customColors: {
      pageBg: value.customColors?.pageBg ?? null,
      cardBg: value.customColors?.cardBg ?? null,
      accent: value.customColors?.accent ?? null,
    },
  }
}

function isAnswersRecord(value: unknown): value is Record<string, AnswerIndex | null> {
  return (
    isRecord(value) &&
    Object.values(value).every((answer: unknown) => answer === null || isAnswerIndex(answer))
  )
}

function isQuestionTimingsRecord(value: unknown): value is Record<string, number> {
  return (
    isRecord(value) &&
    Object.values(value).every(
      (seconds: unknown) =>
        typeof seconds === 'number' && Number.isFinite(seconds) && seconds >= 0,
    )
  )
}

function isQuestion(value: unknown): value is Question {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    value.id.trim().length > 0 &&
    isCertId(value.certId) &&
    typeof value.subject === 'string' &&
    value.subject.trim().length > 0 &&
    typeof value.body === 'string' &&
    value.body.trim().length > 0 &&
    Array.isArray(value.choices) &&
    value.choices.length === 4 &&
    value.choices.every((choice: unknown) =>
      typeof choice === 'string' && choice.trim().length > 0,
    ) &&
    isAnswerIndex(value.answerIndex) &&
    typeof value.explanation === 'string' &&
    value.explanation.trim().length > 0 &&
    (value.code === undefined ||
      (typeof value.code === 'string' && value.code.trim().length > 0)) &&
    (value.sql === undefined ||
      (typeof value.sql === 'string' && value.sql.trim().length > 0)) &&
    (value.formula === undefined ||
      (typeof value.formula === 'string' && value.formula.trim().length > 0)) &&
    (value.choiceExplanations === undefined ||
      (Array.isArray(value.choiceExplanations) &&
        value.choiceExplanations.length === 4 &&
        value.choiceExplanations.every(
          (reason: unknown) =>
            typeof reason === 'string' && reason.trim().length > 0,
        ))) &&
    (value.isCustom === undefined || typeof value.isCustom === 'boolean')
  )
}

function isStoredCustomQuestions(value: unknown): value is Question[] {
  if (!Array.isArray(value)) return false
  const builtInIds = new Set(
    [...BUILT_IN_QUESTIONS, ...PACK_QUESTIONS].map((question) => question.id),
  )
  const customIds = new Set<string>()
  return value.every((question: unknown) => {
    if (
      !isQuestion(question) ||
      question.isCustom === false ||
      builtInIds.has(question.id) ||
      customIds.has(question.id)
    ) {
      return false
    }
    customIds.add(question.id)
    return true
  })
}

function isEliminatedChoicesRecord(value: unknown): value is Record<string, AnswerIndex[]> {
  return (
    isRecord(value) &&
    Object.values(value).every(
      (choices: unknown) =>
        Array.isArray(choices) && choices.every((choice: unknown) => isAnswerIndex(choice)),
    )
  )
}

function isChoiceOrder(value: unknown): value is number[] {
  return (
    Array.isArray(value) &&
    value.length === 4 &&
    value.every((index: unknown) => isAnswerIndex(index)) &&
    new Set(value).size === 4
  )
}

function isChoiceOrdersRecord(value: unknown): value is Record<string, number[]> {
  return isRecord(value) && Object.values(value).every((order: unknown) => isChoiceOrder(order))
}

function isStoredExamSession(value: unknown): value is StoredExamSession {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    isCertId(value.certId) &&
    isAnswersRecord(value.answers) &&
    isEliminatedChoicesRecord(value.eliminatedChoices) &&
    isStringArray(value.bookmarkedQuestionIds) &&
    Number.isInteger(value.currentQuestionIndex) &&
    typeof value.currentQuestionIndex === 'number' &&
    value.currentQuestionIndex >= 0 &&
    (value.mode === undefined || isExamMode(value.mode)) &&
    (value.questionIds === undefined || isStringArray(value.questionIds)) &&
    (value.choiceOrders === undefined || isChoiceOrdersRecord(value.choiceOrders)) &&
    (value.questionTimings === undefined ||
      isQuestionTimingsRecord(value.questionTimings)) &&
    (value.isUnlimitedTime === undefined || typeof value.isUnlimitedTime === 'boolean') &&
    (value.remainingSec === undefined ||
      value.remainingSec === null ||
      (typeof value.remainingSec === 'number' &&
        Number.isFinite(value.remainingSec) &&
        value.remainingSec >= 0)) &&
    (value.selectedSubjects === undefined || isStringArray(value.selectedSubjects)) &&
    (value.elapsedSec === undefined ||
      (typeof value.elapsedSec === 'number' &&
        Number.isFinite(value.elapsedSec) &&
        value.elapsedSec >= 0)) &&
    (value.remainingTimeSeconds === undefined ||
      (typeof value.remainingTimeSeconds === 'number' &&
        Number.isFinite(value.remainingTimeSeconds) &&
        value.remainingTimeSeconds >= 0))
  )
}

function normalizeExamSession(value: StoredExamSession): ExamSession {
  const { remainingTimeSeconds, ...storedSession } = value
  const isUnlimitedTime = value.isUnlimitedTime ?? false
  const remainingSec = isUnlimitedTime
    ? null
    : typeof value.remainingSec === 'number'
      ? value.remainingSec
      : remainingTimeSeconds ?? 0

  return {
    ...storedSession,
    mode: value.mode ?? 'exam',
    elapsedSec: value.elapsedSec ?? 0,
    questionIds: value.questionIds ?? Object.keys(value.answers),
    choiceOrders: value.choiceOrders ?? {},
    isUnlimitedTime,
    remainingSec,
    selectedSubjects: value.selectedSubjects ?? [],
  }
}

function filterQuestionRecord<T>(
  record: Record<string, T>,
  validQuestionIds: Set<string>,
): Record<string, T> {
  const filtered: Record<string, T> = {}
  Object.entries(record).forEach(([questionId, value]) => {
    if (validQuestionIds.has(questionId)) filtered[questionId] = value
  })
  return filtered
}

function reconcileExamSession(
  session: ExamSession,
  availableQuestions: Question[],
): ExamSession | null {
  const availableIds = new Set(availableQuestions.map((question) => question.id))
  const sourceQuestionIds =
    session.questionIds.length > 0
      ? session.questionIds
      : availableQuestions
          .filter((question) => question.certId === session.certId)
          .map((question) => question.id)
  const questionIds = sourceQuestionIds.filter((questionId) =>
    availableIds.has(questionId),
  )
  if (questionIds.length === 0) return null

  const validQuestionIds = new Set(questionIds)
  const removedBeforeCurrent = sourceQuestionIds
    .slice(0, session.currentQuestionIndex)
    .filter((questionId) => !availableIds.has(questionId)).length

  return {
    ...session,
    questionIds,
    answers: filterQuestionRecord(session.answers, validQuestionIds),
    eliminatedChoices: filterQuestionRecord(
      session.eliminatedChoices,
      validQuestionIds,
    ),
    choiceOrders: filterQuestionRecord(session.choiceOrders, validQuestionIds),
    questionTimings:
      session.questionTimings === undefined
        ? undefined
        : filterQuestionRecord(session.questionTimings, validQuestionIds),
    bookmarkedQuestionIds: session.bookmarkedQuestionIds.filter((questionId) =>
      validQuestionIds.has(questionId),
    ),
    currentQuestionIndex: Math.min(
      Math.max(session.currentQuestionIndex - removedBeforeCurrent, 0),
      questionIds.length - 1,
    ),
  }
}

function isStoredSubjectScore(value: unknown): value is StoredSubjectScore {
  return (
    isRecord(value) &&
    typeof value.subject === 'string' &&
    typeof value.score === 'number' &&
    Number.isFinite(value.score) &&
    value.score >= 0 &&
    value.score <= 100 &&
    (value.correct === undefined ||
      (Number.isInteger(value.correct) && typeof value.correct === 'number' && value.correct >= 0)) &&
    (value.total === undefined ||
      (Number.isInteger(value.total) && typeof value.total === 'number' && value.total >= 0)) &&
    (value.isFailed === undefined || typeof value.isFailed === 'boolean') &&
    (value.passedCutoff === undefined || typeof value.passedCutoff === 'boolean')
  )
}

function isStoredExamRecord(value: unknown): value is StoredExamRecord {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    isCertId(value.certId) &&
    typeof value.completedAt === 'string' &&
    typeof value.totalScore === 'number' &&
    Number.isFinite(value.totalScore) &&
    value.totalScore >= 0 &&
    value.totalScore <= 100 &&
    typeof value.passed === 'boolean' &&
    Array.isArray(value.subjectScores) &&
    value.subjectScores.every((score: unknown) => isStoredSubjectScore(score)) &&
    isStringArray(value.failedSubjects) &&
    (value.mode === undefined || isExamMode(value.mode)) &&
    (value.selectedSubjects === undefined || isStringArray(value.selectedSubjects)) &&
    (value.certIds === undefined ||
      (Array.isArray(value.certIds) && value.certIds.every((certId: unknown) => isCertId(certId)))) &&
    (value.isPartialSubject === undefined || typeof value.isPartialSubject === 'boolean') &&
    (value.elapsedSec === undefined ||
      (typeof value.elapsedSec === 'number' &&
        Number.isFinite(value.elapsedSec) &&
        value.elapsedSec >= 0)) &&
    (value.questionIds === undefined || isStringArray(value.questionIds)) &&
    (value.answers === undefined || isAnswersRecord(value.answers)) &&
    (value.bookmarkedQuestionIds === undefined || isStringArray(value.bookmarkedQuestionIds)) &&
    (value.wrongQuestionIds === undefined || isStringArray(value.wrongQuestionIds)) &&
    (value.graduatedInAttemptCount === undefined ||
      (Number.isInteger(value.graduatedInAttemptCount) &&
        typeof value.graduatedInAttemptCount === 'number' &&
        value.graduatedInAttemptCount >= 0)) &&
    (value.questionTimings === undefined ||
      isQuestionTimingsRecord(value.questionTimings))
  )
}

function normalizeExamRecord(record: StoredExamRecord): ExamRecord {
  const subjectScores = record.subjectScores.map((score) => {
    const isFailed = score.isFailed ?? score.passedCutoff === false
    return {
      subject: score.subject,
      correct: score.correct ?? 0,
      total: score.total ?? 0,
      score: score.score,
      isFailed,
      passedCutoff: score.passedCutoff ?? !isFailed,
    }
  })
  return {
    ...record,
    certIds: record.certIds ?? [record.certId],
    mode: record.mode ?? 'exam',
    isPartialSubject:
      record.isPartialSubject ?? (record.selectedSubjects?.length ?? 0) > 0,
    elapsedSec: record.elapsedSec ?? 0,
    questionIds: record.questionIds ?? Object.keys(record.answers ?? {}),
    answers: record.answers ?? {},
    bookmarkedQuestionIds: record.bookmarkedQuestionIds ?? [],
    wrongQuestionIds: record.wrongQuestionIds ?? [],
    subjectScores,
  }
}

function isStrokeTool(value: unknown): value is StrokeTool {
  return value === 'highlighter' || value === 'pen' || value === 'whiteout'
}

function isStrokePoint(value: unknown): value is StrokePoint {
  return (
    isRecord(value) &&
    typeof value.x === 'number' &&
    Number.isFinite(value.x) &&
    value.x >= 0 &&
    value.x <= 1 &&
    typeof value.y === 'number' &&
    Number.isFinite(value.y) &&
    value.y >= 0 &&
    value.y <= 1
  )
}

function isDrawingStroke(value: unknown): value is DrawingStroke {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    isStrokeTool(value.tool) &&
    typeof value.color === 'string' &&
    typeof value.width === 'number' &&
    Number.isFinite(value.width) &&
    value.width > 0 &&
    Array.isArray(value.points) &&
    value.points.every((point: unknown) => isStrokePoint(point))
  )
}

function isQuestionDrawings(value: unknown): value is QuestionDrawings {
  return (
    isRecord(value) &&
    Object.values(value).every(
      (strokes: unknown) =>
        Array.isArray(strokes) && strokes.every((stroke: unknown) => isDrawingStroke(stroke)),
    )
  )
}

function isQuestionNotes(value: unknown): value is QuestionNotes {
  return (
    isRecord(value) &&
    Object.values(value).every((note: unknown) => typeof note === 'string')
  )
}

function readStorage<T>(
  key: string,
  fallback: T,
  isValid: (value: unknown) => value is T,
  reportError: (key: string, message: string | null) => void,
): T {
  try {
    if (typeof window === 'undefined') return fallback

    const serialized = window.localStorage.getItem(key)
    if (serialized === null) {
      reportError(key, null)
      return fallback
    }

    const value: unknown = JSON.parse(serialized)
    if (!isValid(value)) {
      reportError(key, '저장된 데이터 형식이 올바르지 않아 기본값을 사용합니다.')
      return fallback
    }

    reportError(key, null)
    return value
  } catch {
    reportError(key, '저장 데이터를 읽지 못해 기본값을 사용합니다.')
    return fallback
  }
}

function writeStorage<T>(
  key: string,
  value: T,
  reportError: (key: string, message: string | null) => void,
): void {
  try {
    if (typeof window === 'undefined') return

    const serialized = JSON.stringify(value)
    if (serialized === undefined) {
      throw new Error('데이터를 JSON으로 변환할 수 없습니다.')
    }
    window.localStorage.setItem(key, serialized)
    reportError(key, null)
  } catch {
    reportError(key, '저장에 실패했습니다. 브라우저 저장 공간을 확인해 주세요.')
  }
}

function deleteStorage(
  key: string,
  reportError: (key: string, message: string | null) => void,
): void {
  try {
    if (typeof window === 'undefined') return
    window.localStorage.removeItem(key)
    reportError(key, null)
  } catch {
    reportError(key, '저장된 데이터를 삭제하지 못했습니다.')
  }
}

export function useCBTStorage() {
  const [initialStorage] = useState(() => {
    const errors: Record<string, string> = {}
    const reportError = (key: string, message: string | null) => {
      if (message === null) {
        delete errors[key]
      } else {
        errors[key] = message
      }
    }

    const storedPreferences = readStorage<StoredUserPreferences>(
      STORAGE_KEYS.preferences,
      { theme: DEFAULT_PREFERENCES.theme, fontSize: DEFAULT_PREFERENCES.fontSize },
      isStoredUserPreferences,
      reportError,
    )
    const customQuestions = readStorage(
      STORAGE_KEYS.customQuestions,
      [],
      isStoredCustomQuestions,
      reportError,
    ).map((question) => ({ ...question, isCustom: true }))
    const availableQuestions = [
      ...BUILT_IN_QUESTIONS,
      ...PACK_QUESTIONS,
      ...customQuestions,
    ]
    const storedSession = readStorage<StoredExamSession | null>(
      STORAGE_KEYS.examSession,
      null,
      (value: unknown): value is StoredExamSession | null =>
        value === null || isStoredExamSession(value),
      reportError,
    )

    return {
      errors,
      preferences: mergeUserPreferences(storedPreferences),
      semanticColors: {
        correctColor:
          storedPreferences.customColors?.correctColor ??
          DEFAULT_SEMANTIC_COLORS.correctColor,
        wrongColor:
          storedPreferences.customColors?.wrongColor ??
          DEFAULT_SEMANTIC_COLORS.wrongColor,
      },
      examSession:
        storedSession === null
          ? null
          : reconcileExamSession(
              normalizeExamSession(storedSession),
              availableQuestions,
            ),
      examRecords: readStorage(
        STORAGE_KEYS.examRecords,
        [],
        (value: unknown): value is StoredExamRecord[] =>
          Array.isArray(value) &&
          value.every((record: unknown) => isStoredExamRecord(record)),
        reportError,
      ).map(normalizeExamRecord),
      wrongQuestionIds: readStorage(
        STORAGE_KEYS.wrongQuestions,
        [],
        isStringArray,
        reportError,
      ),
      wrongNoteStreaks: readStorage(
        STORAGE_KEYS.wrongNoteStreaks,
        {},
        isWrongNoteStreaks,
        reportError,
      ),
      graduatedWrongNoteIds: readStorage(
        STORAGE_KEYS.graduatedWrongQuestions,
        [],
        isStringArray,
        reportError,
      ),
      bookmarkedQuestionIds: readStorage(
        STORAGE_KEYS.bookmarks,
        [],
        isStringArray,
        reportError,
      ),
      notes: readStorage(STORAGE_KEYS.notes, {}, isQuestionNotes, reportError),
      drawings: readStorage(
        STORAGE_KEYS.drawings,
        {},
        isQuestionDrawings,
        reportError,
      ),
      customQuestions,
    }
  })

  const [storageErrors, setStorageErrors] = useState<Record<string, string>>(
    initialStorage.errors,
  )
  const [preferences, setPreferences] = useState<UserPreferences>(
    initialStorage.preferences,
  )
  const [semanticColors, setSemanticColors] = useState<SemanticColors>(
    initialStorage.semanticColors,
  )
  const [examSession, setExamSession] = useState<ExamSession | null>(
    initialStorage.examSession,
  )
  const [examRecords, setExamRecords] = useState<ExamRecord[]>(initialStorage.examRecords)
  const [wrongQuestionIds, setWrongQuestionIds] = useState<string[]>(
    initialStorage.wrongQuestionIds,
  )
  const [wrongNoteStreaks, setWrongNoteStreaks] = useState<Record<string, number>>(
    initialStorage.wrongNoteStreaks,
  )
  const [graduatedWrongNoteIds, setGraduatedWrongNoteIds] = useState<string[]>(
    initialStorage.graduatedWrongNoteIds,
  )
  const [bookmarkedQuestionIds, setBookmarkedQuestionIds] = useState<string[]>(
    initialStorage.bookmarkedQuestionIds,
  )
  const [notes, setNotes] = useState<QuestionNotes>(initialStorage.notes)
  const [drawings, setDrawings] = useState<QuestionDrawings>(initialStorage.drawings)
  const [customQuestions, setCustomQuestions] = useState<Question[]>(
    initialStorage.customQuestions,
  )
  const [backupStatus, setBackupStatus] = useState<string | null>(null)
  const [backupRestoreVersion, setBackupRestoreVersion] = useState(0)
  const allQuestions = useMemo(
    () => [...BUILT_IN_QUESTIONS, ...PACK_QUESTIONS, ...customQuestions],
    [customQuestions],
  )
  const resolveExamSession = useCallback(
    (session: ExamSession | null): ExamSession | null => {
      const resolved = session
        ? reconcileExamSession(session, allQuestions)
        : null
      setExamSession(resolved)
      return resolved
    },
    [allQuestions],
  )

  useEffect(() => {
    setExamSession((current) =>
      current ? reconcileExamSession(current, allQuestions) : null,
    )
  }, [allQuestions])

  const reportStorageError = useCallback((key: string, message: string | null) => {
    setStorageErrors((current) => {
      if (message === null) {
        if (!(key in current)) return current
        const next = { ...current }
        delete next[key]
        return next
      }
      return { ...current, [key]: message }
    })
  }, [])

  const exportBackup = useCallback(() => {
    try {
      const data: Partial<Record<StorageKey, unknown>> = {}
      Object.values(STORAGE_KEYS).forEach((key) => {
        const serialized = window.localStorage.getItem(key)
        if (serialized !== null) {
          const value: unknown = JSON.parse(serialized)
          data[key] = value
        }
      })

      const payload = {
        app: 'marker-cbt',
        version: 1,
        exportedAt: new Date().toISOString(),
        data,
      }
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
      })
      const downloadUrl = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = `marker-backup-${new Date().toISOString().slice(0, 10)}.json`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 0)
      setBackupStatus('백업 파일을 저장했습니다.')
    } catch {
      setBackupStatus('백업 파일을 저장하지 못했습니다. 저장 공간을 확인해 주세요.')
    }
  }, [])

  const importBackup = useCallback(async (file: File) => {
    try {
      const parsed: unknown = JSON.parse(await file.text())
      if (
        !isRecord(parsed) ||
        parsed.app !== 'marker-cbt' ||
        parsed.version !== 1 ||
        !isRecord(parsed.data)
      ) {
        throw new Error('올바르지 않은 백업 파일입니다.')
      }

      const data = parsed.data
      const hasDataKey = (key: StorageKey) =>
        Object.prototype.hasOwnProperty.call(data, key)
      const importedKeys = Object.values(STORAGE_KEYS).filter(hasDataKey)
      if (importedKeys.length === 0) {
        throw new Error('복원할 학습 기록이 없습니다.')
      }

      importedKeys.forEach((key) => {
        const value = data[key]
        let isValid = false
        switch (key) {
          case STORAGE_KEYS.preferences:
            isValid = isStoredUserPreferences(value)
            break
          case STORAGE_KEYS.examSession:
            isValid = value === null || isStoredExamSession(value)
            break
          case STORAGE_KEYS.examRecords:
            isValid =
              Array.isArray(value) &&
              value.every((record: unknown) => isStoredExamRecord(record))
            break
          case STORAGE_KEYS.wrongQuestions:
          case STORAGE_KEYS.bookmarks:
            isValid = isStringArray(value)
            break
          case STORAGE_KEYS.wrongNoteStreaks:
            isValid = isWrongNoteStreaks(value)
            break
          case STORAGE_KEYS.graduatedWrongQuestions:
            isValid = isStringArray(value)
            break
          case STORAGE_KEYS.notes:
            isValid = isQuestionNotes(value)
            break
          case STORAGE_KEYS.drawings:
            isValid = isQuestionDrawings(value)
            break
          case STORAGE_KEYS.customQuestions:
            isValid = isStoredCustomQuestions(value)
            break
        }
        if (!isValid) {
          throw new Error('백업 데이터 형식이 올바르지 않습니다.')
        }
      })

      if (hasDataKey(STORAGE_KEYS.preferences)) {
        const value = data[STORAGE_KEYS.preferences]
        if (isStoredUserPreferences(value)) {
          setPreferences(mergeUserPreferences(value))
          setSemanticColors({
            correctColor: value.customColors?.correctColor ?? null,
            wrongColor: value.customColors?.wrongColor ?? null,
          })
        }
      }
      if (hasDataKey(STORAGE_KEYS.examSession)) {
        const value = data[STORAGE_KEYS.examSession]
        if (value === null) {
          setExamSession(null)
        } else if (isStoredExamSession(value)) {
          setExamSession(normalizeExamSession(value))
        }
        setBackupRestoreVersion((current) => current + 1)
      }
      if (hasDataKey(STORAGE_KEYS.examRecords)) {
        const value = data[STORAGE_KEYS.examRecords]
        if (Array.isArray(value)) {
          const records: ExamRecord[] = []
          value.forEach((record: unknown) => {
            if (isStoredExamRecord(record)) records.push(normalizeExamRecord(record))
          })
          setExamRecords(records)
        }
      }
      if (hasDataKey(STORAGE_KEYS.wrongQuestions)) {
        const value = data[STORAGE_KEYS.wrongQuestions]
        if (isStringArray(value)) setWrongQuestionIds(value)
      }
      if (hasDataKey(STORAGE_KEYS.wrongNoteStreaks)) {
        const value = data[STORAGE_KEYS.wrongNoteStreaks]
        if (isWrongNoteStreaks(value)) setWrongNoteStreaks(value)
      } else if (hasDataKey(STORAGE_KEYS.wrongQuestions)) {
        setWrongNoteStreaks({})
      }
      if (hasDataKey(STORAGE_KEYS.graduatedWrongQuestions)) {
        const value = data[STORAGE_KEYS.graduatedWrongQuestions]
        if (isStringArray(value)) setGraduatedWrongNoteIds(value)
      } else if (hasDataKey(STORAGE_KEYS.wrongQuestions)) {
        setGraduatedWrongNoteIds([])
      }
      if (hasDataKey(STORAGE_KEYS.bookmarks)) {
        const value = data[STORAGE_KEYS.bookmarks]
        if (isStringArray(value)) setBookmarkedQuestionIds(value)
      }
      if (hasDataKey(STORAGE_KEYS.notes)) {
        const value = data[STORAGE_KEYS.notes]
        if (isQuestionNotes(value)) setNotes(value)
      }
      if (hasDataKey(STORAGE_KEYS.drawings)) {
        const value = data[STORAGE_KEYS.drawings]
        if (isQuestionDrawings(value)) setDrawings(value)
      }
      if (hasDataKey(STORAGE_KEYS.customQuestions)) {
        const value = data[STORAGE_KEYS.customQuestions]
        if (isStoredCustomQuestions(value)) {
          setCustomQuestions(value.map((question) => ({ ...question, isCustom: true })))
        }
      }

      setStorageErrors((current) => {
        const next = { ...current }
        importedKeys.forEach((key) => delete next[key])
        return next
      })
      setBackupStatus('학습 기록을 복원했습니다.')
    } catch {
      setBackupStatus('올바른 마커 백업 파일이 아닙니다.')
    }
  }, [])

  useEffect(() => {
    if (typeof document === 'undefined') return
    const root = document.documentElement
    root.dataset.theme = preferences.theme
    root.dataset.fontSize = preferences.fontSize

    const rootStyle = root.style
    rootStyle.setProperty('--font-scale', String(preferences.fontScale))
    const customProperties = [
      '--color-background',
      '--color-card',
      '--color-text',
      '--color-muted',
      '--color-border',
      '--color-primary',
      '--color-on-primary',
      '--color-card-text',
      '--color-card-muted',
      '--color-card-border',
      '--status-correct',
      '--status-wrong',
      '--card-correct-bg',
      '--card-correct-border',
      '--card-correct-accent',
      '--card-wrong-bg',
      '--card-wrong-border',
      '--card-wrong-accent',
      '--choice-correct-bg',
      '--choice-correct-border',
      '--choice-correct-text',
      '--choice-wrong-bg',
      '--choice-wrong-border',
      '--choice-wrong-text',
      '--badge-correct-bg',
      '--badge-correct-text',
      '--badge-wrong-bg',
      '--badge-wrong-text',
    ]
    customProperties.forEach((property) => rootStyle.removeProperty(property))

    const { pageBg, cardBg, accent } = preferences.customColors
    if (pageBg) rootStyle.setProperty('--color-background', pageBg)
    if (cardBg) rootStyle.setProperty('--color-card', cardBg)
    if (accent) {
      rootStyle.setProperty('--color-primary', accent)
      rootStyle.setProperty('--color-on-primary', getReadableTextColor(accent))
    }

    if (pageBg) {
      rootStyle.setProperty('--color-text', getReadableTextColor(pageBg))
      rootStyle.setProperty('--color-muted', getSubtleMutedColor(pageBg))
      rootStyle.setProperty('--color-border', getSubtleBorderColor(pageBg))
    }
    if (cardBg) {
      rootStyle.setProperty('--color-card-text', getReadableTextColor(cardBg))
      rootStyle.setProperty('--color-card-muted', getSubtleMutedColor(cardBg))
      rootStyle.setProperty('--color-card-border', getSubtleBorderColor(cardBg))
    }
    const statusBackground =
      cardBg ?? (preferences.theme === 'dark' ? '#171A21' : '#FFFFFF')
    const darkStatusBackground = isDarkBackground(statusBackground)
    const semanticOverrides: { status: SemanticColorKey; color: string | null }[] = [
      { status: 'correctColor', color: semanticColors.correctColor },
      { status: 'wrongColor', color: semanticColors.wrongColor },
    ]
    semanticOverrides.forEach(({ status, color }) => {
      if (!color) return
      const state = status === 'correctColor' ? 'correct' : 'wrong'
      const variables = deriveSemanticColorVariables(
        color,
        darkStatusBackground,
        state,
      )
      Object.entries(variables).forEach(([property, value]) => {
        rootStyle.setProperty(property, value)
      })
    })
  }, [preferences, semanticColors])

  useEffect(() => {
    writeStorage(
      STORAGE_KEYS.preferences,
      {
        ...preferences,
        customColors: {
          ...preferences.customColors,
          ...semanticColors,
        },
      },
      reportStorageError,
    )
  }, [preferences, reportStorageError, semanticColors])

  useEffect(() => {
    if (examSession === null) {
      deleteStorage(STORAGE_KEYS.examSession, reportStorageError)
      return
    }
    writeStorage(STORAGE_KEYS.examSession, examSession, reportStorageError)
  }, [examSession, reportStorageError])

  useEffect(() => {
    writeStorage(STORAGE_KEYS.examRecords, examRecords, reportStorageError)
  }, [examRecords, reportStorageError])

  useEffect(() => {
    writeStorage(STORAGE_KEYS.wrongQuestions, wrongQuestionIds, reportStorageError)
  }, [reportStorageError, wrongQuestionIds])

  useEffect(() => {
    writeStorage(STORAGE_KEYS.wrongNoteStreaks, wrongNoteStreaks, reportStorageError)
  }, [reportStorageError, wrongNoteStreaks])

  useEffect(() => {
    writeStorage(
      STORAGE_KEYS.graduatedWrongQuestions,
      graduatedWrongNoteIds,
      reportStorageError,
    )
  }, [graduatedWrongNoteIds, reportStorageError])

  useEffect(() => {
    writeStorage(STORAGE_KEYS.bookmarks, bookmarkedQuestionIds, reportStorageError)
  }, [bookmarkedQuestionIds, reportStorageError])

  useEffect(() => {
    writeStorage(STORAGE_KEYS.notes, notes, reportStorageError)
  }, [notes, reportStorageError])

  useEffect(() => {
    writeStorage(STORAGE_KEYS.drawings, drawings, reportStorageError)
  }, [drawings, reportStorageError])

  useEffect(() => {
    writeStorage(STORAGE_KEYS.customQuestions, customQuestions, reportStorageError)
  }, [customQuestions, reportStorageError])

  const setTheme = (theme: ThemeId) => {
    setPreferences((current) => ({
      ...current,
      theme,
      customColors: { pageBg: null, cardBg: null, accent: null },
    }))
  }

  const setFontSize = (fontSize: FontSize) => {
    setPreferences((current) => ({ ...current, fontSize }))
  }

  const setFontScale = (fontScale: number) => {
    if (!Number.isFinite(fontScale)) {
      throw new Error('글자 크기 배율은 유효한 숫자여야 합니다.')
    }
    const boundedScale = Math.min(1.35, Math.max(0.85, fontScale))
    setPreferences((current) => ({
      ...current,
      fontScale: Math.round(boundedScale * 100) / 100,
    }))
  }

  const resetFontScale = () => {
    setPreferences((current) => ({ ...current, fontScale: 1 }))
  }

  const setCustomColor = (key: CustomColorKey, color: string | null) => {
    if (color !== null && !isHexColor(color)) {
      throw new Error('색상은 #RRGGBB 형식이어야 합니다.')
    }
    setPreferences((current) => ({
      ...current,
      customColors: { ...current.customColors, [key]: color },
    }))
  }

  const setSemanticColor = (key: SemanticColorKey, color: string | null) => {
    if (color !== null && !isHexColor(color)) {
      throw new Error('색상은 #RRGGBB 형식이어야 합니다.')
    }
    setSemanticColors((current) => ({ ...current, [key]: color }))
  }

  const resetSemanticColors = () => {
    setSemanticColors(DEFAULT_SEMANTIC_COLORS)
  }

  const resetCustomColors = () => {
    setPreferences((current) => ({
      ...current,
      customColors: { pageBg: null, cardBg: null, accent: null },
    }))
  }

  const setToolbarPosition = (toolbarPosition: ToolbarPosition) => {
    setPreferences((current) => ({ ...current, toolbarPosition }))
  }

  const setHideTimer = (hideTimer: boolean) => {
    setPreferences((current) => ({ ...current, hideTimer }))
  }

  const setHideOmr = (hideOmr: boolean) => {
    setPreferences((current) => ({ ...current, hideOmr }))
  }

  const setHideMarkerToolbar = (hideMarkerToolbar: boolean) => {
    setPreferences((current) => ({ ...current, hideMarkerToolbar }))
  }

  const saveExamSession = useCallback((session: ExamSession) => {
    setExamSession(session)
  }, [])

  const updateExamSession = (
    update: (current: ExamSession | null) => ExamSession | null,
  ) => {
    setExamSession(update)
  }

  const clearExamSession = useCallback(() => {
    setExamSession(null)
  }, [])

  const addExamRecord = useCallback((record: ExamRecord) => {
    const certificate = CERTIFICATES.find((item) => item.id === record.certId)
    const savedRecord =
      certificate?.scoringType === 'toeic-rc' ||
      certificate?.scoringType === 'jlpt-n3'
        ? { ...record, passed: false }
        : record
    setExamRecords((current) => {
      const existingIndex = current.findIndex((item) => item.id === savedRecord.id)
      if (existingIndex < 0) return [...current, savedRecord]
      return current.map((item) => (item.id === savedRecord.id ? savedRecord : item))
    })
  }, [])

  const addWrongQuestion = useCallback((questionId: string) => {
    setWrongQuestionIds((current) =>
      current.includes(questionId) ? current : [...current, questionId],
    )
  }, [])

  const removeWrongQuestion = useCallback((questionId: string) => {
    setWrongQuestionIds((current) => current.filter((id) => id !== questionId))
    setWrongNoteStreaks((current) => {
      if (!(questionId in current)) return current
      const next = { ...current }
      delete next[questionId]
      return next
    })
  }, [])

  const clearWrongQuestions = useCallback((certId?: CertId) => {
    if (!certId) {
      setWrongQuestionIds([])
      setWrongNoteStreaks({})
      return
    }
    const certQuestionIds = new Set(
      allQuestions
        .filter((question) => question.certId === certId)
        .map((question) => question.id),
    )
    setWrongQuestionIds((current) => current.filter((id) => !certQuestionIds.has(id)))
    setWrongNoteStreaks((current) => {
      const next = { ...current }
      certQuestionIds.forEach((questionId) => delete next[questionId])
      return next
    })
  }, [allQuestions])

  // Defer per-answer notifications so streaks change only after submission.
  const recordQuestionResult = useCallback(
    (_questionId: string, _isCorrect: boolean) => undefined,
    [],
  )

  const recordExamOutcome = useCallback(
    (record: ExamRecord): number => {
      if (record.mode === 'study') return 0

      const questionsById = new Map(allQuestions.map((question) => [question.id, question]))
      const nextWrongIds = new Set(wrongQuestionIds)
      const nextStreaks = { ...wrongNoteStreaks }
      const graduatedInAttempt: string[] = []

      new Set(record.questionIds).forEach((questionId) => {
        const question = questionsById.get(questionId)
        if (!question) return

        if (record.answers[questionId] !== question.answerIndex) {
          nextWrongIds.add(questionId)
          nextStreaks[questionId] = 0
          return
        }

        if (!nextWrongIds.has(questionId)) return
        const streak = (nextStreaks[questionId] ?? 0) + 1
        if (streak >= 2) {
          nextWrongIds.delete(questionId)
          delete nextStreaks[questionId]
          graduatedInAttempt.push(questionId)
        } else {
          nextStreaks[questionId] = streak
        }
      })

      setWrongQuestionIds([...nextWrongIds])
      setWrongNoteStreaks(nextStreaks)
      if (graduatedInAttempt.length > 0) {
        setGraduatedWrongNoteIds((current) => [
          ...new Set([...current, ...graduatedInAttempt]),
        ])
      }
      return graduatedInAttempt.length
    },
    [allQuestions, wrongNoteStreaks, wrongQuestionIds],
  )

  const toggleBookmark = (questionId: string) => {
    setBookmarkedQuestionIds((current) =>
      current.includes(questionId)
        ? current.filter((id) => id !== questionId)
        : [...current, questionId],
    )
  }

  const saveNote = (questionId: string, note: string) => {
    setNotes((current) => {
      if (note.length === 0) {
        const next = { ...current }
        delete next[questionId]
        return next
      }
      return { ...current, [questionId]: note }
    })
  }

  const addStroke = (questionId: string, stroke: DrawingStroke) => {
    setDrawings((current) => ({
      ...current,
      [questionId]: [...(current[questionId] ?? []), stroke],
    }))
  }

  const undoLastStroke = (questionId: string) => {
    setDrawings((current) => {
      const strokes = current[questionId]
      if (!strokes || strokes.length === 0) return current
      const next = { ...current }
      const remaining = strokes.slice(0, -1)
      if (remaining.length === 0) {
        delete next[questionId]
      } else {
        next[questionId] = remaining
      }
      return next
    })
  }

  const eraseStroke = (questionId: string, strokeId: string) => {
    setDrawings((current) => {
      const strokes = current[questionId]
      if (!strokes) return current
      const remaining = strokes.filter((stroke) => stroke.id !== strokeId)
      if (remaining.length === strokes.length) return current
      const next = { ...current }
      if (remaining.length === 0) {
        delete next[questionId]
      } else {
        next[questionId] = remaining
      }
      return next
    })
  }

  const clearQuestionDrawings = (questionId: string) => {
    setDrawings((current) => {
      if (!(questionId in current)) return current
      const next = { ...current }
      delete next[questionId]
      return next
    })
  }

  const cleanupQuestionReferences = useCallback((questionIds: string[]) => {
    const removedIds = new Set(questionIds)
    if (removedIds.size === 0) return

    setWrongQuestionIds((current) => current.filter((id) => !removedIds.has(id)))
    setWrongNoteStreaks((current) => {
      const next = { ...current }
      removedIds.forEach((id) => delete next[id])
      return next
    })
    setBookmarkedQuestionIds((current) => current.filter((id) => !removedIds.has(id)))
    setDrawings((current) => {
      const next = { ...current }
      removedIds.forEach((id) => delete next[id])
      return next
    })
    setNotes((current) => {
      const next = { ...current }
      removedIds.forEach((id) => delete next[id])
      return next
    })
    setExamSession((current) => {
      if (!current) return null
      const removedIndexes = current.questionIds.reduce<number[]>(
        (indexes, questionId, index) => {
          if (removedIds.has(questionId)) indexes.push(index)
          return indexes
        },
        [],
      )
      const questionIds = current.questionIds.filter((id) => !removedIds.has(id))
      if (questionIds.length === 0) return null

      const answers = { ...current.answers }
      const eliminatedChoices = { ...current.eliminatedChoices }
      const choiceOrders = { ...current.choiceOrders }
      removedIds.forEach((id) => {
        delete answers[id]
        delete eliminatedChoices[id]
        delete choiceOrders[id]
      })
      const removedBeforeCurrent = removedIndexes.filter(
        (index) => index < current.currentQuestionIndex,
      ).length
      return {
        ...current,
        questionIds,
        answers,
        eliminatedChoices,
        choiceOrders,
        bookmarkedQuestionIds: current.bookmarkedQuestionIds.filter(
          (id) => !removedIds.has(id),
        ),
        currentQuestionIndex: Math.min(
          Math.max(current.currentQuestionIndex - removedBeforeCurrent, 0),
          questionIds.length - 1,
        ),
      }
    })
  }, [])

  const addCustomQuestions = useCallback(
    (newQuestions: Question[]) => {
      const knownIds = new Set(allQuestions.map((question) => question.id))
      const addedIds = new Set<string>()
      newQuestions.forEach((question) => {
        if (!isQuestion(question)) {
          throw new Error('등록할 문항 데이터의 형식이 올바르지 않습니다.')
        }
        if (knownIds.has(question.id) || addedIds.has(question.id)) {
          throw new Error(`이미 등록된 문항 ID입니다: ${question.id}`)
        }
        addedIds.add(question.id)
      })
      setCustomQuestions((current) => [
        ...current,
        ...newQuestions.map((question) => ({ ...question, isCustom: true })),
      ])
    },
    [allQuestions],
  )

  const deleteCustomQuestion = useCallback(
    (questionId: string) => {
      if (!customQuestions.some((question) => question.id === questionId)) return
      setCustomQuestions((current) =>
        current.filter((question) => question.id !== questionId),
      )
      cleanupQuestionReferences([questionId])
    },
    [cleanupQuestionReferences, customQuestions],
  )

  const clearCustomQuestions = useCallback(() => {
    const customIds = customQuestions.map((question) => question.id)
    if (customIds.length === 0) return
    setCustomQuestions([])
    cleanupQuestionReferences(customIds)
  }, [cleanupQuestionReferences, customQuestions])

  return {
    preferences,
    setTheme,
    setFontSize,
    setFontScale,
    resetFontScale,
    setCustomColor,
    resetCustomColors,
    semanticColors,
    setSemanticColor,
    resetSemanticColors,
    setToolbarPosition,
    setHideTimer,
    setHideOmr,
    setHideMarkerToolbar,
    examSession,
    saveExamSession,
    resolveExamSession,
    updateExamSession,
    clearExamSession,
    examRecords,
    addExamRecord,
    wrongQuestionIds,
    wrongNoteStreaks,
    graduatedWrongNoteIds,
    addWrongQuestion,
    removeWrongQuestion,
    graduateQuestion: removeWrongQuestion,
    clearWrongQuestions,
    recordQuestionResult,
    recordExamOutcome,
    bookmarkedQuestionIds,
    toggleBookmark,
    notes,
    saveNote,
    drawings,
    customQuestions,
    allQuestions,
    addCustomQuestions,
    deleteCustomQuestion,
    clearCustomQuestions,
    addStroke,
    undoLastStroke,
    eraseStroke,
    clearQuestionDrawings,
    backupStatus,
    exportBackup,
    importBackup,
    backupRestoreVersion,
    storageErrors,
  }
}
