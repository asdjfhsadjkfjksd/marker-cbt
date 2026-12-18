import { useMemo, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { CHOICE_EXPLANATIONS } from '../data/choiceExplanations'
import { CERTIFICATES } from '../data/questions'
import { useCBTStorage } from '../hooks/useCBTStorage'
import { MarkerOverlay } from './MarkerOverlay'
import type { CertId, Question } from '../types/cbt'

type ReviewFilter = 'all' | 'wrong' | 'bookmarked'
type CertificateFilter = CertId | 'all'

function getSubjectBucket(question: Question): string {
  if (question.certId === 'khistory') {
    return question.subject === '근현대사' ? '근현대사' : '전근대사'
  }
  return question.subject
}

function getCertificateName(certId: CertId): string {
  return CERTIFICATES.find((certificate) => certificate.id === certId)?.name ?? certId
}

function formatAttemptDate(completedAt: string): string {
  const date = new Date(completedAt)
  return Number.isNaN(date.getTime()) ? completedAt : date.toLocaleDateString('ko-KR')
}

type ReviewViewProps = {
  storage: ReturnType<typeof useCBTStorage>
  allQuestions: Question[]
  onStartReview: (questionIds: string[]) => boolean
  onHome: () => void
}

export function ReviewView({
  storage,
  allQuestions,
  onStartReview,
  onHome,
}: ReviewViewProps) {
  const [filter, setFilter] = useState<ReviewFilter>('all')
  const [certificateFilter, setCertificateFilter] = useState<CertificateFilter>('all')
  const [whitePeek, setWhitePeek] = useState(false)
  const [showAnswers, setShowAnswers] = useState(true)
  const wrongIds = useMemo(() => new Set(storage.wrongQuestionIds), [storage.wrongQuestionIds])
  const bookmarkedIds = useMemo(
    () => new Set(storage.bookmarkedQuestionIds),
    [storage.bookmarkedQuestionIds],
  )
  const reviewQuestions = useMemo(
    () =>
      allQuestions.filter(
        (question) =>
          wrongIds.has(question.id) ||
          bookmarkedIds.has(question.id),
      ),
    [allQuestions, bookmarkedIds, wrongIds],
  )
  const filteredQuestions = reviewQuestions.filter((question) => {
    if (certificateFilter !== 'all' && question.certId !== certificateFilter) return false
    if (filter === 'wrong') return wrongIds.has(question.id)
    if (filter === 'bookmarked') return bookmarkedIds.has(question.id)
    return true
  })
  const recentAttempts = useMemo(
    () =>
      storage.examRecords
        .filter(
          (record) =>
            certificateFilter === 'all' ||
            record.certIds.includes(certificateFilter),
        )
        .filter(
          (record) =>
            Number.isFinite(Date.parse(record.completedAt)) &&
            Number.isFinite(record.totalScore) &&
            record.totalScore >= 0 &&
            record.totalScore <= 100,
        )
        .sort(
          (left, right) =>
            Date.parse(left.completedAt) - Date.parse(right.completedAt),
        )
        .slice(-10),
    [certificateFilter, storage.examRecords],
  )
  const trendPoints = recentAttempts.map((record, index) => ({
    record,
    x: 18 + index * (284 / Math.max(recentAttempts.length - 1, 1)),
    y: 10 + (100 - record.totalScore) * 0.8,
  }))
  const latestAttempt = recentAttempts[recentAttempts.length - 1]
  const previousAttempt = recentAttempts[recentAttempts.length - 2]
  const latestDelta =
    latestAttempt && previousAttempt
      ? latestAttempt.totalScore - previousAttempt.totalScore
      : null
  const weakestSubject = useMemo(() => {
    const questionsById = new Map(allQuestions.map((question) => [question.id, question]))
    const availableSubjectIds = new Set(
      allQuestions
        .filter(
          (question) =>
            certificateFilter === 'all' || question.certId === certificateFilter,
        )
        .map((question) => `${question.certId}:${getSubjectBucket(question)}`),
    )
    const totals = new Map<
      string,
      { certId: CertId; subject: string; correct: number; total: number }
    >()

    storage.examRecords.forEach((record) => {
      const recordCertIds = record.certIds.length > 0 ? record.certIds : [record.certId]
      if (
        certificateFilter !== 'all' &&
        !recordCertIds.includes(certificateFilter)
      ) {
        return
      }
      new Set(record.questionIds).forEach((questionId) => {
        const question = questionsById.get(questionId)
        if (!question || !recordCertIds.includes(question.certId)) return
        if (
          certificateFilter !== 'all' &&
          question.certId !== certificateFilter
        ) {
          return
        }
        const subject = getSubjectBucket(question)
        const key = `${question.certId}:${subject}`
        const aggregate = totals.get(key) ?? {
          certId: question.certId,
          subject,
          correct: 0,
          total: 0,
        }
        aggregate.total += 1
        if (record.answers[questionId] === question.answerIndex) {
          aggregate.correct += 1
        }
        totals.set(key, aggregate)
      })
    })

    const weakest = [...totals.entries()]
      .filter(([key, aggregate]) => aggregate.total > 0 && availableSubjectIds.has(key))
      .sort(([, left], [, right]) => {
        const accuracyDelta =
          left.correct / left.total - right.correct / right.total
        return accuracyDelta || right.total - left.total
      })[0]?.[1]
    if (!weakest) return null

    return {
      ...weakest,
      accuracy: Math.round((weakest.correct / weakest.total) * 100),
      questionIds: allQuestions
        .filter(
          (question) =>
            question.certId === weakest.certId &&
            getSubjectBucket(question) === weakest.subject,
        )
        .map((question) => question.id),
    }
  }, [allQuestions, certificateFilter, storage.examRecords])
  const wrongNoteCount = storage.wrongQuestionIds.filter((questionId) => {
    if (certificateFilter === 'all') return true
    return allQuestions.some(
      (question) =>
        question.id === questionId && question.certId === certificateFilter,
    )
  }).length
  const graduatedNoteCount = storage.graduatedWrongNoteIds.filter((questionId) => {
    if (certificateFilter === 'all') return true
    return allQuestions.some(
      (question) =>
        question.id === questionId && question.certId === certificateFilter,
    )
  }).length

  return (
    <main className="review-view page-shell">
      <style>{`
        .review-view{padding:42px 0 76px;font-variant-numeric:tabular-nums}
        .review-view-header{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:15px;margin-bottom:24px}
        .review-view-header h1{margin:0;font-size:clamp(1.8rem,4vw,2.6rem);letter-spacing:-.05em}
        .review-view-header p:last-child{margin:7px 0 0;color:var(--color-muted);font-size:.87rem}
        .review-view .eyebrow{font-family:var(--sans);font-variant-numeric:tabular-nums}
        .review-home-button{display:inline-flex;align-items:center;gap:7px;min-height:38px;padding:8px 12px;border:1px solid color-mix(in srgb,var(--color-border) 52%,transparent);border-radius:8px;background:var(--color-card);color:var(--color-text);font:inherit;font-size:.8rem;transition:background 150ms ease,border-color 150ms ease}
        .review-home-button:hover{border-color:var(--color-primary);background:color-mix(in srgb,var(--color-primary) 6%,var(--color-card))}
        .review-controls{display:grid;gap:12px;padding:17px;border:1px solid var(--color-border);border-radius:10px;background:var(--color-card)}
        .review-filter-row{display:flex;flex-wrap:wrap;gap:7px}
        .review-filter-row select{min-width:min(100%,260px);min-height:40px;padding:8px 12px;border:1px solid color-mix(in srgb,var(--color-border) 62%,transparent);border-radius:12px;background:var(--color-card);color:var(--color-text);font:inherit;font-size:.78rem;text-align:left}
        .review-filter-row select:focus-visible{outline:2px solid var(--color-primary);outline-offset:2px}
        .review-filter-button{padding:8px 11px;border:1px solid var(--color-border);border-radius:7px;background:var(--color-card);color:var(--color-muted);font:inherit;font-size:.78rem}
        .review-filter-button[aria-pressed=true]{border-color:var(--color-primary);background:var(--color-primary);color:var(--color-on-primary,var(--color-card))}
        .review-global-actions{display:flex;flex-wrap:wrap;align-items:center;gap:9px}
        .review-global-actions .button{font-size:.78rem}
        .review-count{margin-left:auto;color:var(--color-muted);font-family:var(--sans);font-size:.76rem;font-variant-numeric:tabular-nums}
        .review-cards{display:grid;gap:14px;margin-top:18px}
        .review-card{position:relative;overflow:hidden;padding:18px;border:1px solid var(--color-border);border-left-width:4px;border-radius:10px;background:var(--color-card);color:var(--color-text)}
        .review-card.is-wrong{border-color:var(--card-wrong-border);border-left-color:var(--card-wrong-accent);background:var(--card-wrong-bg)}
        .review-card.is-bookmarked-only{border-left-color:var(--color-border)}
        .review-card-head{display:flex;flex-wrap:wrap;justify-content:space-between;gap:9px;align-items:flex-start;margin-bottom:12px}
        .review-card-titles{display:grid;flex:1 1 300px;gap:4px;min-width:0}
        .review-card-category{margin:0;color:var(--color-muted);font-size:.72rem;font-weight:550;line-height:1.4}
        .review-card-head .review-question-stem{margin:0;color:var(--color-text);font-size:.98rem;font-weight:650;line-height:1.55}
        .review-card-badges{display:flex;flex-wrap:wrap;gap:6px}
        .review-card-badge{padding:4px 7px;border-radius:99px;background:color-mix(in srgb,var(--color-primary) 9%,var(--color-card));color:var(--color-primary);font-size:.67rem;font-weight:650}
        .review-card-badge.is-wrong{border:1px solid var(--choice-wrong-border);background:var(--badge-wrong-bg);color:var(--badge-wrong-text)}
        .review-card-badge.is-graduation{border:1px solid color-mix(in srgb,var(--color-primary) 32%,var(--color-border));background:color-mix(in srgb,var(--color-primary) 7%,var(--color-card));color:var(--color-primary);font-variant-numeric:tabular-nums}
        .review-card-body{position:relative;z-index:1}
        .review-options{display:grid;gap:0;width:100%;margin:12px 0}
        .review-option{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;width:100%;box-sizing:border-box;padding:8px 0;border:0;border-bottom:1px solid color-mix(in srgb,var(--color-border) 28%,transparent);border-radius:0;color:var(--color-text);font-size:.84rem;line-height:1.5}
        .review-option.is-answer{color:var(--color-text)}
        .review-explanation{width:100%;margin:0;padding:9px 0 0;border:0;background:transparent;font-size:.82rem;line-height:1.6}
        .review-card-actions{display:flex;flex-wrap:wrap;gap:7px;margin-top:13px}
        .review-card-actions .button{min-height:34px;padding:7px 10px;font-size:.75rem}
        .review-empty{margin-top:18px;padding:42px 20px;border:1px dashed var(--color-border);border-radius:10px;color:var(--color-muted);text-align:center}
        .review-empty h2{margin:0 0 8px;color:var(--color-text);font-size:1.1rem}
        .review-empty p{margin:0 0 16px}
        .review-graduation-summary{margin:0;padding:11px 13px;border:1px solid var(--color-border);border-radius:8px;background:var(--color-card);color:var(--color-muted);font-size:.8rem;line-height:1.5;word-break:keep-all;overflow-wrap:break-word}
        .review-graduation-summary strong{color:var(--color-text);font-variant-numeric:tabular-nums}
        .review-insights{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;margin-top:18px;min-width:0;word-break:keep-all;overflow-wrap:break-word}
        .review-insight-card{min-width:0;padding:16px;border:1px solid var(--color-border);border-radius:10px;background:var(--color-card);color:var(--color-text)}
        .review-insight-card h2{margin:0 0 9px;font-size:.95rem;line-height:1.45}
        .review-insight-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:8px}
        .review-insight-head h2{margin:0}
        .review-trend-latest{display:flex;flex-wrap:wrap;gap:7px;align-items:baseline;font-size:.82rem;font-variant-numeric:tabular-nums}
        .review-trend-delta.is-up{color:var(--status-correct)}
        .review-trend-delta.is-down{color:var(--color-danger)}
        .review-trend-chart{display:block;width:100%;height:auto;overflow:visible}
        .review-trend-chart text{fill:var(--color-muted);font-family:var(--sans);font-size:9px;font-variant-numeric:tabular-nums}
        .review-trend-hint{margin:9px 0 0;color:var(--color-muted);font-size:.8rem;line-height:1.5}
        .review-trend-caption{margin:7px 0 0;color:var(--color-muted);font-size:.72rem}
        .review-weakest{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:12px;min-width:0}
        .review-weakest-copy{display:grid;gap:4px;min-width:0}
        .review-weakest-copy p{margin:0;color:var(--color-muted);font-size:.78rem}
        .review-weakest-copy strong{font-size:.9rem;overflow-wrap:break-word}
        .review-weakest-meta{display:flex;flex-wrap:wrap;align-items:center;gap:7px}
        .review-weakest-accuracy{font-size:.8rem;font-variant-numeric:tabular-nums}
        .review-weakest-badge{padding:4px 8px;border-radius:999px;font-size:.68rem;font-weight:650}
        .review-weakest-badge.is-danger{background:var(--badge-wrong-bg);color:var(--badge-wrong-text)}
        .review-weakest-badge.is-recommended{background:color-mix(in srgb,var(--color-primary) 10%,var(--color-card));color:var(--color-primary)}
        .review-weakest .button{max-width:100%;white-space:normal;word-break:keep-all}
        @media(max-width:520px){.review-weakest{grid-template-columns:minmax(0,1fr)}.review-weakest .button{width:100%}}
      `}</style>

      <header className="review-view-header">
        <div>
          <p className="eyebrow">MARKER · REVIEW DESK</p>
          <h1>오답·북마크 복습장</h1>
          <p>틀린 문제와 헷갈린 문제를 필기와 함께 다시 살펴보세요.</p>
        </div>
        <button className="review-home-button" type="button" onClick={onHome}>
          <ArrowLeft size={16} aria-hidden="true" />
          홈으로
        </button>
      </header>

      <section className="review-controls" aria-label="복습 필터와 도구">
        <div className="review-filter-row" role="group" aria-label="복습 종류">
          {([
            ['all', '전체 복습'],
            ['wrong', `오답만 (${storage.wrongQuestionIds.length})`],
            ['bookmarked', `북마크(헷갈림)만 (${storage.bookmarkedQuestionIds.length})`],
          ] as const).map(([id, label]) => (
            <button
              className="review-filter-button"
              type="button"
              key={id}
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="review-filter-row" htmlFor="review-certificate-filter">
          <span>자격증</span>
          <select
            className="review-filter-button"
            id="review-certificate-filter"
            value={certificateFilter}
            onChange={(event) =>
              setCertificateFilter(event.currentTarget.value as CertificateFilter)
            }
          >
            <option value="all">전체 자격증</option>
            {CERTIFICATES.map((certificate) => (
              <option value={certificate.id} key={certificate.id}>
                {certificate.name} (
                {allQuestions.filter((question) => question.certId === certificate.id).length})
              </option>
            ))}
          </select>
        </label>
        <div className="review-global-actions">
          <button
            className="button button-primary"
            type="button"
            disabled={filteredQuestions.length === 0}
            onClick={() => onStartReview(filteredQuestions.map((question) => question.id))}
          >
            필터된 {filteredQuestions.length}문항 집중 재응시
          </button>
          <button
            className="button button-secondary"
            type="button"
            aria-pressed={whitePeek}
            onClick={() => setWhitePeek((current) => !current)}
          >
            {whitePeek ? '화이트 다시 덮기' : '화이트 엿보기 전체 토글'}
          </button>
          <button
            className="button button-secondary"
            type="button"
            aria-pressed={showAnswers}
            onClick={() => setShowAnswers((current) => !current)}
          >
            정답·해설 {showAnswers ? '가리기' : '보기'}
          </button>
          <span className="review-count tabular-nums">{filteredQuestions.length}문항</span>
        </div>
      </section>

      <p className="review-graduation-summary">
        현재 오답 <strong>{wrongNoteCount}</strong>문항 · 자동 졸업{' '}
        <strong>{graduatedNoteCount}</strong>문항
      </p>

      <section className="review-insights" aria-label="점수 추이와 취약 과목 분석">
        <article className="review-insight-card">
          <div className="review-insight-head">
            <h2>최근 점수 추이</h2>
            {latestAttempt && latestDelta !== null && (
              <span className="review-trend-latest">
                <strong>최근 {latestAttempt.totalScore}점</strong>
                <span
                  className={`review-trend-delta${latestDelta > 0 ? ' is-up' : latestDelta < 0 ? ' is-down' : ''}`}
                >
                  ({latestDelta > 0 ? '+' : ''}{latestDelta}점)
                </span>
              </span>
            )}
          </div>
          {recentAttempts.length < 2 ? (
            <p className="review-trend-hint">
              2회 이상 응시하면 점수 추이 그래프가 표시됩니다.
            </p>
          ) : (
            <>
              <svg
                className="review-trend-chart"
                viewBox="0 0 320 110"
                role="img"
                aria-label="최근 10회 응시 점수 추이"
              >
                <line
                  x1="18"
                  x2="302"
                  y1="42"
                  y2="42"
                  stroke="var(--color-border)"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
                <text x="1" y="39">60점</text>
                <polyline
                  points={trendPoints.map(({ x, y }) => `${x},${y}`).join(' ')}
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  strokeWidth="2.5"
                />
                {trendPoints.map(({ record, x, y }) => (
                  <circle
                    key={record.id}
                    cx={x}
                    cy={y}
                    r="4"
                    fill="var(--color-card)"
                    stroke="var(--color-primary)"
                    strokeWidth="2"
                  >
                    <title>
                      {record.certIds
                        .map((certId) => getCertificateName(certId))
                        .join(' · ')}{' '}
                      · {formatAttemptDate(record.completedAt)} · {record.totalScore}점
                    </title>
                  </circle>
                ))}
              </svg>
              {latestAttempt && (
                <p className="review-trend-caption">
                  {latestAttempt.certIds
                    .map((certId) => getCertificateName(certId))
                    .join(' · ')}{' '}
                  · {formatAttemptDate(latestAttempt.completedAt)}
                </p>
              )}
            </>
          )}
        </article>

        {weakestSubject && (
          <article className="review-insight-card">
            <h2>과락 위험 1순위 과목</h2>
            <div className="review-weakest">
              <div className="review-weakest-copy">
                <p>{getCertificateName(weakestSubject.certId)}</p>
                <strong>{weakestSubject.subject}</strong>
                <div className="review-weakest-meta">
                  <span className="review-weakest-accuracy">
                    누적 정답률 {weakestSubject.accuracy}%
                  </span>
                  <span
                    className={`review-weakest-badge${weakestSubject.accuracy < 40 ? ' is-danger' : ' is-recommended'}`}
                  >
                    {weakestSubject.accuracy < 40 ? '과락 주의' : '집중 보완 추천'}
                  </span>
                </div>
              </div>
              <button
                className="button button-primary"
                type="button"
                disabled={weakestSubject.questionIds.length === 0}
                onClick={() => onStartReview(weakestSubject.questionIds)}
              >
                이 과목만 집중 연습
              </button>
            </div>
          </article>
        )}
      </section>

      {filteredQuestions.length === 0 ? (
        <section className="review-empty">
          <h2>복습할 문항이 없습니다</h2>
          <p>문제를 풀며 오답을 쌓거나 북마크해 두면 여기에 모아볼 수 있어요.</p>
          <button className="button button-primary" type="button" onClick={onHome}>
            홈에서 학습 시작하기
          </button>
        </section>
      ) : (
        <div className="review-cards">
          {filteredQuestions.map((question) => {
            const isWrong = wrongIds.has(question.id)
            const isBookmarked = bookmarkedIds.has(question.id)
            const strokes = storage.drawings[question.id] ?? []
            const choiceExplanations =
              question.choiceExplanations ?? CHOICE_EXPLANATIONS[question.id]
            return (
              <article
                className={`review-card${isWrong ? ' is-wrong' : ' is-bookmarked-only'}`}
                key={question.id}
              >
                <div className="review-card-body">
                  <div className="review-card-head">
                    <div className="review-card-titles">
                      <p className="review-card-category">
                      {CERTIFICATES.find((certificate) => certificate.id === question.certId)?.name ??
                        question.certId}{' '}
                      · {question.subject}
                      </p>
                      <h2 className="review-question-stem">{question.body}</h2>
                    </div>
                    <div className="review-card-badges">
                      {isWrong && <span className="review-card-badge is-wrong">오답</span>}
                      {isWrong && storage.wrongNoteStreaks[question.id] === 1 && (
                        <span className="review-card-badge is-graduation">
                          졸업까지 1회 남음
                        </span>
                      )}
                      {isBookmarked && <span className="review-card-badge">북마크</span>}
                      {question.isCustom === true && (
                        <span className="review-card-badge">내 문제</span>
                      )}
                    </div>
                  </div>
                  {question.code && <pre className="question-content-block"><code>{question.code}</code></pre>}
                  {question.sql && <pre className="question-content-block"><code>{question.sql}</code></pre>}
                  {question.formula && <pre className="question-content-block"><code>{question.formula}</code></pre>}
                  {showAnswers && (
                    <>
                      <div className="review-options">
                        {question.choices.map((choice, index) => (
                          <div
                            className={`review-option${index === question.answerIndex ? ' is-answer' : ''}`}
                            key={`${question.id}-choice-${index}`}
                          >
                            <span>{index + 1}. {choice}</span>
                            {index === question.answerIndex && (
                              <span className="choice-status-badge is-correct">정답</span>
                            )}
                          </div>
                        ))}
                      </div>
                      <p className="review-explanation">
                        <strong>정답 근거:</strong>{' '}
                        {choiceExplanations?.[question.answerIndex] ?? '선지별 해설이 준비되어 있지 않습니다.'}
                        <br />
                        <strong>핵심 해설:</strong> {question.explanation}
                      </p>
                    </>
                  )}
                  <div className="review-card-actions">
                    {isWrong && (
                      <button
                        className="button button-secondary"
                        type="button"
                        onClick={() => storage.removeWrongQuestion(question.id)}
                      >
                        복습 완료(오답 해제)
                      </button>
                    )}
                    {isBookmarked && (
                      <button
                        className="button button-quiet"
                        type="button"
                        onClick={() => storage.toggleBookmark(question.id)}
                      >
                        북마크 해제
                      </button>
                    )}
                  </div>
                </div>
                <MarkerOverlay
                  questionId={question.id}
                  strokes={strokes}
                  theme={storage.preferences.theme}
                  drawingMode={false}
                  activeTool="highlighter"
                  color="var(--color-highlight)"
                  width={22}
                  whitePeek={whitePeek}
                  onAddStroke={() => undefined}
                  onEraseStroke={() => undefined}
                />
              </article>
            )
          })}
        </div>
      )}
    </main>
  )
}
