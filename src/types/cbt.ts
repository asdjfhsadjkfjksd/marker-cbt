export type ThemeId = 'original' | 'forest' | 'mono' | 'dark'

export type FontSize = 'sm' | 'md' | 'lg'

export type CertId =
  | 'eip'
  | 'sqld'
  | 'com1'
  | 'khistory'
  | 'linux2'
  | 'adsp'
  | 'word'
  | 'forklift'
  | 'elec'
  | 'driver'
  | 'toeic'
  | 'jlptn3'

export type CertCategory =
  | 'IT·개발'
  | '데이터·DB'
  | 'OA·사무'
  | '기술·안전'
  | '취업·교양'
  | '어학'

export type ScoringType =
  | 'standard'
  | 'khistory'
  | 'pass-no-fail'
  | 'driver'
  | 'toeic-rc'
  | 'jlpt-n3'

export type ToolbarPosition = 'top' | 'sidebar'

export interface CustomColors {
  pageBg: string | null
  cardBg: string | null
  accent: string | null
}

export type CustomColorKey = keyof CustomColors

export type AnswerIndex = 0 | 1 | 2 | 3

export type QuestionChoices = [string, string, string, string]

export type ExamMode = 'exam' | 'practice' | 'study'

export interface ExamSetupOptions {
  mode: ExamMode
  selectedSubjects: string[]
  durationMinutes: number | null
  shuffleQuestions: boolean
  shuffleChoices: boolean
}

export interface UserPreferences {
  theme: ThemeId
  fontSize: FontSize
  fontScale: number
  customColors: CustomColors
  toolbarPosition: ToolbarPosition
  hideTimer: boolean
  hideOmr: boolean
  hideMarkerToolbar: boolean
}

export interface Certificate {
  id: CertId
  name: string
  category: CertCategory
  examDurationMinutes: number
  passingScore: number
  subjectCutoffScore: number
  hasSubjectCutoff: boolean
  scoringType: ScoringType
  gradeNote?: string
  subjects: string[]
}

export interface Question {
  id: string
  certId: CertId
  subject: string
  body: string
  code?: string
  sql?: string
  formula?: string
  choices: QuestionChoices
  answerIndex: AnswerIndex
  explanation: string
  choiceExplanations?: [string, string, string, string]
  isCustom?: boolean
}

export type StrokeTool = 'highlighter' | 'pen' | 'whiteout'

export interface StrokePoint {
  x: number
  y: number
}

export interface DrawingStroke {
  id: string
  tool: StrokeTool
  color: string
  width: number
  points: StrokePoint[]
}

export interface ExamSession {
  id: string
  certId: CertId
  mode: ExamMode
  elapsedSec: number
  questionIds: string[]
  choiceOrders: Record<string, number[]>
  isUnlimitedTime: boolean
  remainingSec: number | null
  selectedSubjects: string[]
  answers: Record<string, AnswerIndex | null>
  eliminatedChoices: Record<string, AnswerIndex[]>
  bookmarkedQuestionIds: string[]
  currentQuestionIndex: number
  questionTimings?: Record<string, number>
}

export interface SubjectScore {
  subject: string
  correct: number
  total: number
  score: number
  isFailed: boolean
  passedCutoff: boolean
}

export interface ExamRecord {
  id: string
  certId: CertId
  certIds: CertId[]
  mode: ExamMode
  isPartialSubject: boolean
  selectedSubjects?: string[]
  completedAt: string
  elapsedSec: number
  totalScore: number
  passed: boolean
  questionIds: string[]
  answers: Record<string, AnswerIndex | null>
  bookmarkedQuestionIds: string[]
  wrongQuestionIds: string[]
  graduatedInAttemptCount?: number
  subjectScores: SubjectScore[]
  failedSubjects: string[]
  questionTimings?: Record<string, number>
}

export type QuestionNotes = Record<string, string>

export type QuestionDrawings = Record<string, DrawingStroke[]>
