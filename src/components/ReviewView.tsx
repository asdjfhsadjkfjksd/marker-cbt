import { useMemo, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { CHOICE_EXPLANATIONS } from '../data/choiceExplanations'
import { CERTIFICATES } from '../data/questions'
import { useCBTStorage } from '../hooks/useCBTStorage'
import { MarkerOverlay } from './MarkerOverlay'
import type { CertId, Question } from '../types/cbt'

type ReviewFilter = 'all' | 'wrong' | 'bookmarked'
type CertificateFilter = CertId | 'all'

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

  return (
    <main className="review-view page-shell">
      <style>{`
        .review-view{padding:42px 0 76px}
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
                  color="#F59E0B"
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
