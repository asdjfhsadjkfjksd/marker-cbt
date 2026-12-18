import { useMemo, useState } from 'react'
import { CHOICE_EXPLANATIONS } from '../data/choiceExplanations'
import { CERTIFICATES } from '../data/questions'
import { useCBTStorage } from '../hooks/useCBTStorage'
import type { AnswerIndex, Certificate, ExamRecord, Question } from '../types/cbt'

type ResultFilter = 'all' | 'wrong' | 'bookmarked'

type ResultViewProps = {
  record: ExamRecord
  certificate: Certificate
  allQuestions: Question[]
  storage: ReturnType<typeof useCBTStorage>
  onRetryWrong: (questionIds: string[]) => boolean
  onOpenReview: () => void
  onHome: () => void
}

function formatDuration(seconds: number): string {
  return `${Math.floor(seconds / 60)}분 ${String(seconds % 60).padStart(2, '0')}초`
}

function formatQuestionDuration(seconds: number): string {
  const roundedSeconds = Math.max(1, Math.round(seconds))
  if (roundedSeconds < 60) return `${roundedSeconds}초`
  return `${Math.floor(roundedSeconds / 60)}분 ${String(roundedSeconds % 60).padStart(2, '0')}초`
}

function getChoiceReason(question: Question, index: AnswerIndex): string {
  const explanations =
    question.choiceExplanations ?? CHOICE_EXPLANATIONS[question.id]
  return explanations?.[index] ?? '선지별 해설이 준비되어 있지 않습니다.'
}

function getResultLabel(
  record: ExamRecord,
  certificate: Certificate,
  isPartialSubject: boolean,
  hasCutoffFailure: boolean,
): string {
  if (isPartialSubject) return '과목 집중 연습 완료'
  if (record.mode === 'practice') return '연습 학습 완료'

  switch (certificate.scoringType) {
    case 'standard':
      if (record.totalScore < certificate.passingScore) return '불합격'
      return hasCutoffFailure ? '불합격 (과락 발생)' : '합격'
    case 'khistory':
      if (record.totalScore >= 80) return '1급 합격'
      return record.totalScore >= certificate.passingScore ? '합격' : '불합격'
    case 'pass-no-fail':
      return record.totalScore >= certificate.passingScore ? '합격' : '불합격'
    case 'driver':
      if (record.totalScore >= 70) return '1·2종 합격'
      return record.totalScore >= 60 ? '2종 합격' : '불합격'
    case 'toeic-rc': {
      const expectedScore = Math.max(
        5,
        Math.round(((record.totalScore / 100) * 495) / 5) * 5,
      )
      return `예상 RC ${expectedScore}점 / 495점`
    }
    case 'jlpt-n3':
      return `예상 ${Math.round((record.totalScore / 100) * 120)}점 / 120점`
  }
}

export function ResultView({
  record,
  certificate,
  allQuestions,
  storage,
  onRetryWrong,
  onOpenReview,
  onHome,
}: ResultViewProps) {
  const [filter, setFilter] = useState<ResultFilter>('all')
  const certIds = record.certIds.length > 0 ? record.certIds : [record.certId]
  const resultCertificates = certIds
    .map((certId) => CERTIFICATES.find((item) => item.id === certId))
    .filter((item): item is Certificate => item !== undefined)
  const isPartialSubject = record.isPartialSubject || certIds.length > 1
  const bookmarkedIds = new Set([
    ...record.bookmarkedQuestionIds,
    ...storage.bookmarkedQuestionIds,
  ])
  const resultQuestions = useMemo(() => {
    const questionsById = new Map(allQuestions.map((question) => [question.id, question]))
    return record.questionIds
      .map((questionId) => questionsById.get(questionId))
      .filter((question): question is Question => question !== undefined)
  }, [allQuestions, record.questionIds])
  const wrongQuestions = resultQuestions.filter(
    (question) => record.answers[question.id] !== question.answerIndex,
  )
  const wrongIds = new Set(wrongQuestions.map((question) => question.id))
  const filteredQuestions = resultQuestions.filter((question) => {
    if (filter === 'wrong') return wrongIds.has(question.id)
    if (filter === 'bookmarked') return bookmarkedIds.has(question.id)
    return true
  })
  const timedQuestions = resultQuestions
    .map((question, index) => ({
      question,
      index,
      seconds: record.questionTimings?.[question.id] ?? 0,
    }))
    .filter(({ seconds }) => Number.isFinite(seconds) && seconds > 0)
  const averageQuestionTime =
    timedQuestions.length > 0
      ? timedQuestions.reduce((total, item) => total + item.seconds, 0) /
        timedQuestions.length
      : 0
  const longestQuestions = [...timedQuestions]
    .sort((left, right) => right.seconds - left.seconds)
    .slice(0, 3)
  const scoredTotal = record.subjectScores.reduce((sum, score) => sum + score.total, 0)
  const correctCount =
    scoredTotal > 0
      ? record.subjectScores.reduce((sum, score) => sum + score.correct, 0)
      : Object.entries(record.answers).filter(
          ([questionId, answer]) =>
            answer !== null &&
            allQuestions.find((question) => question.id === questionId)?.answerIndex === answer,
        ).length
  const totalCount = scoredTotal || record.questionIds.length
  const hasCutoffFailure = record.subjectScores.some((score) => score.isFailed)
  const resultLabel = getResultLabel(
    record,
    certificate,
    isPartialSubject,
    hasCutoffFailure,
  )
  const isPassed = ['합격', '1급 합격', '1·2종 합격'].includes(resultLabel)
  const isEstimate =
    certificate.scoringType === 'toeic-rc' ||
    certificate.scoringType === 'jlpt-n3'
  const headlineScore =
    certificate.scoringType === 'toeic-rc'
      ? Math.max(5, Math.round(((record.totalScore / 100) * 495) / 5) * 5)
      : certificate.scoringType === 'jlpt-n3'
        ? Math.round((record.totalScore / 100) * 120)
        : record.totalScore
  const headlineSuffix =
    certificate.scoringType === 'toeic-rc'
      ? '점 / 495점'
      : certificate.scoringType === 'jlpt-n3'
        ? '점 / 120점'
        : '점'
  const filterOptions: { id: ResultFilter; label: string }[] = [
    { id: 'all', label: '전체 문항' },
    { id: 'wrong', label: `틀린 문항만 (${wrongIds.size})` },
    { id: 'bookmarked', label: `북마크 문항만 (${bookmarkedIds.size})` },
  ]

  return (
    <main className="result-report page-shell">
      <style>{`
        .result-report{padding:42px 0 76px}
        .result-report *{box-sizing:border-box}
        .result-hero{display:grid;grid-template-columns:1fr auto;gap:12px 24px;align-items:center;padding:26px;border:1px solid var(--color-card-border);border-radius:12px;background:var(--color-card);color:var(--color-card-text)}
        .result-hero h1{margin:0;font-size:clamp(1.6rem,3vw,2.25rem);letter-spacing:-.04em}
        .result-verdict{grid-column:2;grid-row:1/3;min-width:132px;padding:12px 16px;border-radius:8px;background:color-mix(in srgb,var(--color-danger) 10%,var(--color-card));color:var(--color-danger);font-weight:750;text-align:center}
        .result-verdict.is-success{background:color-mix(in srgb,var(--status-correct) 10%,var(--color-card));color:var(--status-correct)}
        .result-verdict.is-learning{background:color-mix(in srgb,var(--color-primary) 10%,var(--color-card));color:var(--color-primary)}
        .result-score-row{display:flex;flex-wrap:wrap;gap:12px 22px;align-items:baseline;color:var(--color-card-muted);font-size:.85rem}
        .result-score-large{color:var(--color-card-text);font-size:clamp(2.4rem,5vw,3.8rem);font-weight:760;letter-spacing:-.06em;line-height:1}
        .result-score-large span{font-size:.95rem;letter-spacing:0}
        .result-stat{white-space:nowrap}
        .result-subjects{margin-top:30px}
        .result-subjects h2,.result-question-section h2{margin:0 0 15px;font-size:1.24rem;letter-spacing:-.03em}
        .subject-score-list{display:grid;gap:10px}
        .subject-score-card{padding:15px 17px;border:1px solid var(--color-border);border-radius:9px;background:var(--color-card)}
        .subject-score-head{display:flex;justify-content:space-between;gap:12px;margin-bottom:10px;font-size:.86rem}
        .subject-score-head strong{font-variant-numeric:tabular-nums}
        .subject-score-head .is-failed{color:var(--color-danger)}
        .subject-score-track{height:8px;overflow:hidden;border-radius:99px;background:color-mix(in srgb,var(--color-border) 35%,transparent)}
        .subject-score-fill{height:100%;border-radius:inherit;background:var(--color-primary)}
        .subject-score-card.is-failed .subject-score-fill{background:var(--color-danger)}
        .result-question-section{margin-top:38px}
        .result-filter-tabs{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:14px}
        .result-filter-tab{padding:8px 11px;border:1px solid var(--color-border);border-radius:7px;background:var(--color-card);color:var(--color-muted);font:inherit;font-size:.78rem}
        .result-filter-tab[aria-pressed=true]{border-color:var(--color-primary);background:var(--color-primary);color:var(--color-on-primary,var(--color-card))}
        .result-question-list{display:grid;gap:12px}
        .result-question-card{padding:17px;border:1px solid var(--color-border);border-left-width:4px;border-radius:10px;color:var(--color-text)}
        .result-question-card.is-wrong{border-color:var(--card-wrong-border);border-left-color:var(--card-wrong-accent);background:var(--card-wrong-bg)}
        .result-question-card.is-correct{border-color:var(--card-correct-border);border-left-color:var(--card-correct-accent);background:var(--card-correct-bg)}
        .result-question-card pre.font-mono{overflow-x:auto;font-family:var(--mono);font-size:.82rem;line-height:1.55;white-space:pre-wrap;word-break:break-word}
        .result-question-title{display:flex;flex-wrap:wrap;align-items:center;gap:7px;margin:0 0 10px;font-size:.92rem}
        .result-question-title .is-correct,.result-question-title .is-wrong{padding:3px 8px;border:1px solid;border-radius:999px;font-size:.72rem}
        .result-question-title .is-correct{border-color:var(--choice-correct-border);background:var(--choice-correct-badge-bg);color:var(--choice-correct-badge-text)}
        .result-question-title .is-wrong{border-color:var(--choice-wrong-border);background:var(--choice-wrong-badge-bg);color:var(--choice-wrong-badge-text)}
        .result-answer-summary{display:flex;flex-wrap:wrap;gap:7px 18px;margin:0;color:var(--color-text);font-size:.82rem;line-height:1.6}
        .result-answer-summary .answer-label{margin-right:5px;color:var(--color-muted);font-size:.76rem}
        .result-answer-summary strong{font-weight:650}
        .result-choice-detail{margin-top:12px;border-top:1px solid var(--color-border);padding-top:10px}
        .result-choice-detail summary{cursor:pointer;color:var(--color-primary);font-size:.82rem;font-weight:650}
        .result-choice-detail ul{display:grid;gap:0;padding:0;list-style:none;color:var(--color-muted);font-size:.8rem;line-height:1.6}
        .result-choice-detail li{display:flex;flex-wrap:wrap;align-items:baseline;gap:7px;padding:8px 0;border-bottom:1px solid color-mix(in srgb,var(--color-border) 28%,transparent)}
        .result-choice-copy{flex:1 1 260px}
        .result-actions{display:flex;flex-wrap:wrap;gap:9px;margin-top:30px}
        .result-empty{padding:28px;border:1px dashed var(--color-border);border-radius:10px;color:var(--color-muted);text-align:center}
        .result-grade-note{margin:8px 0 0;color:var(--color-muted);font-size:.8rem}
        .result-graduation-notice{margin:12px 0 0;padding:10px 12px;border:1px solid color-mix(in srgb,var(--color-primary) 24%,var(--color-border));border-radius:8px;background:color-mix(in srgb,var(--color-primary) 6%,var(--color-card));color:var(--color-primary);font-size:.82rem;line-height:1.55;word-break:keep-all;overflow-wrap:break-word}
        .result-graduation-notice strong{font-variant-numeric:tabular-nums}
        .dwell-insight{display:grid;gap:12px;margin-top:24px;padding:17px;border:1px solid var(--color-border);border-radius:10px;background:var(--color-card);color:var(--color-text);word-break:keep-all;overflow-wrap:break-word}
        .dwell-insight h2{margin:0;font-size:1.04rem}
        .dwell-average{margin:0;color:var(--color-muted);font-size:.86rem}
        .dwell-top-list{display:grid;gap:7px}
        .dwell-top-item{display:flex;width:100%;min-width:0;align-items:center;gap:10px;padding:9px 10px;border:1px solid var(--color-border);border-radius:8px;background:var(--color-card);color:var(--color-text);font:inherit;text-align:left}
        .dwell-top-item:hover{border-color:var(--color-primary)}
        .dwell-top-number{flex:0 0 auto;color:var(--color-muted);font-size:.78rem}
        .dwell-top-preview{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.82rem}
        .dwell-top-time{flex:0 0 auto;font-size:.8rem}
        .dwell-status{flex:0 0 auto;padding:3px 7px;border-radius:999px;font-size:.68rem}
        .dwell-status.is-correct{background:var(--badge-correct-bg);color:var(--badge-correct-text)}
        .dwell-status.is-wrong{background:var(--badge-wrong-bg);color:var(--badge-wrong-text)}
        .result-question-card{word-break:keep-all;overflow-wrap:break-word;scroll-margin-top:24px}
        @media(max-width:640px){.result-report{padding-top:25px}.result-hero{grid-template-columns:1fr;padding:20px}.result-verdict{grid-column:1;grid-row:auto;justify-self:start}}
      `}</style>

      <p className="eyebrow">LEARNING REPORT · {record.mode.toUpperCase()}</p>
      <section className="result-hero" aria-label="시험 결과 요약">
        <div>
          <h1>{resultCertificates.map((item) => item.name).join(' · ')}</h1>
          {certIds.length === 1 && certificate.gradeNote && (
            <p className="result-grade-note">{certificate.gradeNote}</p>
          )}
        </div>
        <div
          className={`result-verdict${isPassed ? ' is-success' : isPartialSubject || record.mode === 'practice' || isEstimate ? ' is-learning' : ''}`}
          role="status"
        >
          {resultLabel}
        </div>
        <div className="result-score-row">
          <strong className="result-score-large tabular-nums">
            {headlineScore}<span>{headlineSuffix}</span>
          </strong>
          <span className="result-stat tabular-nums">
            맞힌 문항 {correctCount}/{totalCount}
          </span>
          <span className="result-stat tabular-nums">
            소요 시간 {formatDuration(record.elapsedSec)}
          </span>
          <span className="result-stat">
            모드 {record.mode === 'exam' ? '실전' : record.mode === 'practice' ? '연습' : '암기'}
          </span>
        </div>
      </section>

      {(record.graduatedInAttemptCount ?? 0) > 0 && (
        <p className="result-graduation-notice" role="status">
          연속 2회 정답으로 오답{' '}
          <strong>{record.graduatedInAttemptCount}</strong>문항이 자동 졸업했습니다.
        </p>
      )}

      {timedQuestions.length > 0 && (
        <section className="dwell-insight" aria-labelledby="dwell-insight-heading">
          <p className="dwell-average tabular-nums">
            문항당 평균 풀이 시간 · 평균 {formatQuestionDuration(averageQuestionTime)}
          </p>
          <h2 id="dwell-insight-heading">시간이 오래 걸린 문제 TOP 3</h2>
          <div className="dwell-top-list">
            {longestQuestions.map(({ question, index, seconds }) => {
              const isCorrect = record.answers[question.id] === question.answerIndex
              return (
                <button
                  className="dwell-top-item"
                  type="button"
                  key={question.id}
                  onClick={() =>
                    document
                      .getElementById(`result-question-${question.id}`)
                      ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                  }
                >
                  <span className="dwell-top-number tabular-nums">{index + 1}번</span>
                  <span className="dwell-top-preview">{question.body}</span>
                  <span className="dwell-top-time tabular-nums">
                    {formatQuestionDuration(seconds)}
                  </span>
                  <span className={`dwell-status ${isCorrect ? 'is-correct' : 'is-wrong'}`}>
                    {isCorrect ? '정답' : '오답'}
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      )}

      <section className="result-subjects" aria-labelledby="subject-report-heading">
        <h2 id="subject-report-heading">과목별 성적 분석</h2>
        <div className="subject-score-list">
          {record.subjectScores.map((score) => (
            <article
              className={`subject-score-card${score.isFailed ? ' is-failed' : ''}`}
              key={score.subject}
            >
              <div className="subject-score-head">
                <span>
                  {score.subject}
                  {score.isFailed && (
                    <strong className="is-failed">
                      {certificate.scoringType === 'jlpt-n3'
                        ? ' · 기준점 미달(과락 위험)'
                        : ' · 과락'}
                    </strong>
                  )}
                </span>
                <strong className="tabular-nums">
                  {score.correct}/{score.total} · {score.score}점
                </strong>
              </div>
              <div
                className="subject-score-track"
                role="progressbar"
                aria-label={`${score.subject} 성적`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={score.score}
              >
                <div className="subject-score-fill" style={{ width: `${score.score}%` }} />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="result-question-section" aria-labelledby="question-review-heading">
        <h2 id="question-review-heading">문항별 정오와 해설</h2>
        <div className="result-filter-tabs" role="group" aria-label="결과 문항 필터">
          {filterOptions.map((option) => (
            <button
              className="result-filter-tab"
              type="button"
              key={option.id}
              aria-pressed={filter === option.id}
              onClick={() => setFilter(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>
        {filteredQuestions.length === 0 ? (
          <p className="result-empty">이 필터에 해당하는 문항이 없습니다.</p>
        ) : (
          <div className="result-question-list">
            {filteredQuestions.map((question, index) => {
              const answer = record.answers[question.id] ?? null
              const isCorrect = answer === question.answerIndex
              return (
                <article
                  className={`result-question-card${isCorrect ? ' is-correct' : ' is-wrong'}`}
                  key={question.id}
                  id={`result-question-${question.id}`}
                >
                  <h3 className="result-question-title">
                    <span>{index + 1}. {question.subject}</span>
                    <strong className={isCorrect ? 'is-correct' : 'is-wrong'}>
                      {answer === null ? '미응답 · 오답' : isCorrect ? '정답' : '오답'}
                    </strong>
                  </h3>
                  <p>{question.body}</p>
                  {question.code && (
                    <pre className="question-content-block font-mono">
                      <code>{question.code}</code>
                    </pre>
                  )}
                  {question.sql && (
                    <pre className="question-content-block font-mono">
                      <code>{question.sql}</code>
                    </pre>
                  )}
                  {question.formula && (
                    <pre className="question-content-block font-mono">
                      <code>{question.formula}</code>
                    </pre>
                  )}
                  <p className="result-answer-summary">
                    <span>
                      <span className="answer-label">내 답</span>
                      <strong>
                        {answer === null ? '미응답' : `${answer + 1}번 · ${question.choices[answer]}`}
                      </strong>
                    </span>
                    <span>
                      <span className="answer-label">정답</span>
                      <strong>
                        {question.answerIndex + 1}번 · {question.choices[question.answerIndex]}
                      </strong>
                    </span>
                  </p>
                  <details className="result-choice-detail">
                    <summary>선지별 이유와 핵심 해설 보기</summary>
                    <ul>
                      {question.choices.map((choice, choiceIndex) => {
                        const answerIndex = choiceIndex as AnswerIndex
                        return (
                          <li
                            className={`${answerIndex === question.answerIndex ? 'is-answer' : ''}${answerIndex === answer && !isCorrect ? ' is-wrong' : ''}`}
                            key={`${question.id}-${choiceIndex}`}
                          >
                            <span className="result-choice-copy">
                              {choiceIndex + 1}번 · {choice} — {getChoiceReason(question, answerIndex)}
                            </span>
                            {answerIndex === question.answerIndex && (
                              <span className="choice-status-badge is-correct">✓ 정답</span>
                            )}
                            {answerIndex === answer && !isCorrect && (
                              <span className="choice-status-badge is-wrong">× 내 오답</span>
                            )}
                          </li>
                        )
                      })}
                    </ul>
                    <p><strong>핵심 해설:</strong> {question.explanation}</p>
                  </details>
                </article>
              )
            })}
          </div>
        )}
      </section>

      <div className="result-actions">
        {wrongQuestions.length > 0 && (
          <button
            className="button button-primary"
            type="button"
            onClick={() =>
              onRetryWrong(wrongQuestions.map((question) => question.id))
            }
          >
            틀린 {wrongQuestions.length}문항 바로 다시 풀기
          </button>
        )}
        <button className="button button-secondary" type="button" onClick={onOpenReview}>
          오답·북마크 복습장 가기
        </button>
        <button className="button button-quiet" type="button" onClick={onHome}>
          홈으로 돌아가기
        </button>
      </div>
    </main>
  )
}
