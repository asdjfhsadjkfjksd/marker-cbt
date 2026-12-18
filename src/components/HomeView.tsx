import { useEffect, useState } from 'react'
import { Play } from 'lucide-react'
import { CERTIFICATES } from '../data/questions'
import { useCBTStorage } from '../hooks/useCBTStorage'
import { ExamSetupModal } from './ExamSetupModal'
import type {
  CertCategory,
  CertId,
  Certificate,
  ExamSetupOptions,
  Question,
} from '../types/cbt'

type HomeViewProps = {
  storage: ReturnType<typeof useCBTStorage>
  allQuestions: Question[]
  onStartExam: (certId: CertId, options: ExamSetupOptions) => boolean
  onResumeExam: () => void
  onOpenReview: () => void
  onOpenQuestionManager: () => void
}

type CategoryFilter = '전체' | CertCategory

const categoryFilters: CategoryFilter[] = [
  '전체',
  'IT·개발',
  '데이터·DB',
  'OA·사무',
  '기술·안전',
  '취업·교양',
  '어학',
]

function getEvaluationNote(certificate: Certificate): string {
  switch (certificate.scoringType) {
    case 'standard':
      return (
        certificate.gradeNote ??
        `평균 ${certificate.passingScore}점 이상 · 과목별 ${certificate.subjectCutoffScore}점 미만 과락`
      )
    case 'khistory':
      return certificate.gradeNote ?? '과락 없음 · 60점 이상 합격 · 80점 이상 1급'
    case 'pass-no-fail':
      return certificate.gradeNote ?? `${certificate.passingScore}점 이상 합격 · 과락 없음`
    case 'driver':
      return '2종 60점 / 1종 70점 이상 · 과락 없음'
    case 'toeic-rc':
      return 'RC 495점 환산 점수제 · 청해 제외'
    case 'jlpt-n3':
      return '180점 중 95점 · 영역별 기준점 적용 · 청해 제외'
  }
}

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes}분 ${String(remainingSeconds).padStart(2, '0')}초`
}

export function HomeView({
  storage,
  allQuestions,
  onStartExam,
  onResumeExam,
  onOpenReview,
  onOpenQuestionManager,
}: HomeViewProps) {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('전체')
  const [setupCertificate, setSetupCertificate] = useState<Certificate | null>(null)
  const { examRecords, examSession } = storage
  const sessionCertificate = examSession
    ? CERTIFICATES.find((certificate) => certificate.id === examSession.certId)
    : undefined
  const resumableQuestions = examSession
    ? examSession.questionIds.length > 0
      ? allQuestions.filter((question) => examSession.questionIds.includes(question.id))
      : allQuestions.filter((question) => question.certId === examSession.certId)
    : []
  useEffect(() => {
    if (examSession && resumableQuestions.length === 0) {
      storage.clearExamSession()
    }
  }, [examSession, resumableQuestions.length, storage.clearExamSession])
  const answeredCount = examSession
    ? resumableQuestions.filter(
        (question) =>
          examSession.answers[question.id] !== null &&
          examSession.answers[question.id] !== undefined,
      ).length
    : 0
  const visibleCertificates =
    activeCategory === '전체'
      ? CERTIFICATES
      : CERTIFICATES.filter((certificate) => certificate.category === activeCategory)
  const passedRecords = examRecords.filter((record) => {
    const certificate = CERTIFICATES.find((item) => item.id === record.certId)
    return (
      record.passed &&
      record.mode === 'exam' &&
      !record.isPartialSubject &&
      certificate?.scoringType !== 'toeic-rc' &&
      certificate?.scoringType !== 'jlpt-n3'
    )
  }).length

  const clearSavedSession = () => {
    if (
      window.confirm(
        '진행 중인 시험 기록을 삭제할까요? 삭제한 답안과 진행 상태는 복구할 수 없습니다.',
      )
    ) {
      storage.clearExamSession()
    }
  }

  return (
    <main className="home-view page-shell">
      <style>{`
        .home-view.page-shell{width:min(1160px,calc(100% - 48px))}
        .home-view .home-intro{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(300px,.9fr);align-items:center;gap:clamp(28px,4vw,56px)}
        .home-view .intro-copy{min-width:0}
        .home-view .intro-copy h1{max-width:760px;font-size:clamp(32px,3.6vw,49.6px);font-weight:800;line-height:1.22;letter-spacing:-.03em}
        .home-view .hero-line{display:block}
        .home-view .hero-brand-highlight{display:inline-block;padding:.125rem .5rem;border-radius:.18em;background:color-mix(in srgb,var(--color-highlight) 34%,transparent);box-decoration-break:clone;-webkit-box-decoration-break:clone;vertical-align:baseline}
        .home-view .intro-description{max-width:580px;margin-top:18px;font-size:.98rem;line-height:1.6}
        .home-view .eyebrow,.home-view .summary-number,.home-view .card-question-count,.home-view .review-entry-counts{font-family:var(--sans);font-variant-numeric:tabular-nums}
        .home-view .study-summary{width:100%;min-width:0;align-content:center;gap:16px;padding:20px}
        .study-summary{flex-wrap:wrap}
        .home-view .category-tabs{flex-wrap:wrap;overflow-x:visible}
        .review-entry{display:flex;flex:1 0 100%;align-items:center;gap:8px;padding:9px 11px;border:1px solid color-mix(in srgb,var(--color-border) 45%,transparent);border-radius:7px;background:transparent;color:var(--color-text);font:inherit;font-size:.76rem;text-align:left}
        .review-entry:hover{border-color:var(--color-primary);background:color-mix(in srgb,var(--color-primary) 5%,var(--color-card))}
        .review-entry-counts{margin-left:auto;color:var(--color-muted);font-size:.68rem}
        .manager-entry{display:flex;flex:1 0 100%;align-items:center;gap:8px;padding:9px 11px;border:1px solid color-mix(in srgb,var(--color-border) 45%,transparent);border-radius:7px;background:var(--color-card);color:var(--color-text);font:inherit;font-size:.76rem;text-align:left}
        .manager-entry:hover{border-color:var(--color-primary);background:color-mix(in srgb,var(--color-primary) 5%,var(--color-card))}
        .exam-setup-dialog .exam-shuffle-options button:nth-child(2){display:none}
        .exam-setup-dialog .exam-shuffle-options::after{align-self:center;color:var(--color-muted);font-size:.72rem;content:'선지 순서는 원본 그대로 유지됩니다.'}
        @media(max-width:1023px){.home-view .home-intro{grid-template-columns:minmax(0,1fr);align-items:start;gap:24px}}
        html[data-font-large='true'] .home-view .home-intro{grid-template-columns:minmax(0,1fr);align-items:start;gap:24px}
        @media(max-width:760px){.home-view.page-shell{width:calc(100% - 32px)}}
      `}</style>
      <section className="home-intro">
        <div className="intro-copy">
          <p className="eyebrow">MARKER · CERTIFICATE CBT</p>
          <h1>
            <span className="hero-line">중요한 건 짚어주고,</span>
            <span className="hero-line">
              <span className="hero-brand-highlight">정답만</span> 정확히 찍다
            </span>
          </h1>
          <p className="intro-description">
            짧은 문제 풀이부터 실전 시험까지, 나에게 맞는 자격증 학습을 시작하세요.
          </p>
        </div>
        <div className="study-summary" aria-label="누적 응시 요약">
          <div>
            <span className="summary-number tabular-nums">{examRecords.length}</span>
            <span className="summary-label">누적 응시</span>
          </div>
          <div>
            <span className="summary-number tabular-nums">{passedRecords}</span>
            <span className="summary-label">합격 기록</span>
          </div>
          <button className="review-entry" type="button" onClick={onOpenReview}>
            오답·북마크 복습장
            <span className="review-entry-counts tabular-nums">
              오답 {storage.wrongQuestionIds.length} · 북마크 {storage.bookmarkedQuestionIds.length}
            </span>
          </button>
          <button className="manager-entry" type="button" onClick={onOpenQuestionManager}>
            내 문제 추가
            <span className="review-entry-counts tabular-nums">
              내 문제 {storage.customQuestions.length}
            </span>
          </button>
        </div>
      </section>

      {examSession && sessionCertificate && resumableQuestions.length > 0 && (
        <section className="resume-banner" aria-labelledby="resume-title">
          <div className="resume-mark" aria-hidden="true">
            <Play size={19} fill="currentColor" strokeWidth={1.8} />
          </div>
          <div className="resume-copy">
            <p className="eyebrow">풀이 중인 시험 이어 풀기</p>
            <h2 id="resume-title">
              {sessionCertificate.name}
              <span className={`resume-mode-badge is-${examSession.mode}`}>
                {examSession.mode === 'exam'
                  ? '실전'
                  : examSession.mode === 'practice'
                    ? '연습'
                    : '암기'}
              </span>
            </h2>
            <p>
              <span className="tabular-nums">
                {answeredCount}/{resumableQuestions.length}문항 응답
              </span>
              <span className="meta-separator">·</span>
              {examSession.currentQuestionIndex + 1}/{resumableQuestions.length}번 문항
              {' · '}남은 시간{' '}
              {examSession.isUnlimitedTime || examSession.remainingSec === null
                ? '무제한'
                : formatTime(examSession.remainingSec)}
            </p>
          </div>
          <div className="resume-actions">
            <button className="button button-primary" type="button" onClick={onResumeExam}>
              이어 풀기
            </button>
            <button className="button button-quiet" type="button" onClick={clearSavedSession}>
              기록 지우기
            </button>
          </div>
        </section>
      )}

      <section className="certificate-section" aria-labelledby="certificate-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">CHOOSE YOUR CERTIFICATE</p>
            <h2 id="certificate-heading">무엇을 준비하고 있나요?</h2>
          </div>
          <span className="question-count-note tabular-nums">현재 {allQuestions.length}개 연습 문항</span>
        </div>

        <div className="category-tabs" role="group" aria-label="자격증 분야 필터">
          {categoryFilters.map((category) => (
            <button
              className={`category-tab${activeCategory === category ? ' is-active' : ''}`}
              type="button"
              key={category}
              aria-pressed={activeCategory === category}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="certificate-grid">
          {visibleCertificates.map((certificate) => {
            const count = allQuestions.filter(
              (question) => question.certId === certificate.id,
            ).length
            const bestScore = examRecords
              .filter((record) => record.certId === certificate.id)
              .reduce<number | null>(
                (best, record) =>
                  best === null ? record.totalScore : Math.max(best, record.totalScore),
                null,
              )

            return (
              <article className="certificate-card" key={certificate.id}>
                <div className="card-topline">
                  <span className="category-badge">{certificate.category}</span>
                  <span className="card-question-count tabular-nums">{count}문항</span>
                </div>
                <h3>{certificate.name}</h3>
                <div className="certificate-meta">
                  <p className="grade-note">{getEvaluationNote(certificate)}</p>
                  <p>{certificate.examDurationMinutes}분 · 실전 모의 응시</p>
                </div>
                <div className="card-footer">
                  <span className="best-score">
                    {bestScore === null ? (
                      '아직 응시 기록이 없어요'
                    ) : (
                      <>
                        내 최고 점수 <strong className="tabular-nums">{bestScore}점</strong>
                      </>
                    )}
                  </span>
                  <button
                    className="button button-primary"
                    type="button"
                    disabled={count === 0}
                    onClick={() => setSetupCertificate(certificate)}
                  >
                    {count === 0 ? '문항 준비 중' : '학습 시작하기'}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </section>
      {setupCertificate && (
        <ExamSetupModal
          certificate={setupCertificate}
          allQuestions={allQuestions}
          onClose={() => setSetupCertificate(null)}
          onStart={(options) => {
            if (
              onStartExam(setupCertificate.id, {
                ...options,
                shuffleChoices: false,
              })
            ) {
              setSetupCertificate(null)
            }
          }}
        />
      )}
    </main>
  )
}
