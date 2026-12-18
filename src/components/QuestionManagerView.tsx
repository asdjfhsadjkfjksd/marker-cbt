import { useMemo, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { CERTIFICATES } from '../data/questions'
import { useCBTStorage } from '../hooks/useCBTStorage'
import { buildAIPromptTemplate, validateImportedQuestions } from '../utils/questionValidator'
import type { AnswerIndex, CertId, Question } from '../types/cbt'

type ManagerTab = 'import' | 'create' | 'manage'
type CertificateFilter = CertId | 'all'

type QuestionManagerViewProps = {
  storage: ReturnType<typeof useCBTStorage>
  allQuestions: Question[]
  onHome: () => void
}

const LEGACY_CERTIFICATE_IDS = ['eip', 'sqld', 'com1', 'khistory']

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function validateManagerQuestions(
  rawText: string,
  defaultCertId: CertId,
  validCertIds: CertId[],
): ReturnType<typeof validateImportedQuestions> {
  let parsed: unknown
  try {
    let source = rawText.trim()
    const fencedContent = source.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i)
    if (fencedContent) {
      source = fencedContent[1].trim()
    } else {
      source = source.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim()
    }
    parsed = JSON.parse(source)
  } catch {
    return validateImportedQuestions(rawText, defaultCertId, LEGACY_CERTIFICATE_IDS)
  }

  if (!Array.isArray(parsed) && !isRecord(parsed)) {
    return validateImportedQuestions(rawText, defaultCertId, LEGACY_CERTIFICATE_IDS)
  }

  const entries = Array.isArray(parsed) ? parsed : [parsed]
  const resolvedCertIds: (CertId | null)[] = []
  const normalizedEntries = entries.map((entry) => {
    if (!isRecord(entry)) {
      resolvedCertIds.push(null)
      return entry
    }

    let resolvedCertId: CertId | null = null
    if (
      entry.certId === undefined ||
      entry.certId === null ||
      entry.certId === ''
    ) {
      resolvedCertId = defaultCertId
    } else if (typeof entry.certId === 'string') {
      const candidate = entry.certId.trim()
      resolvedCertId =
        validCertIds.find((certificateId) => certificateId === candidate) ?? null
    }
    resolvedCertIds.push(resolvedCertId)

    const certIdForLegacyValidator =
      resolvedCertId === null
        ? entry.certId
        : LEGACY_CERTIFICATE_IDS.includes(resolvedCertId)
          ? resolvedCertId
          : 'eip'
    return { ...entry, certId: certIdForLegacyValidator }
  })

  const normalizedInput = JSON.stringify(
    Array.isArray(parsed) ? normalizedEntries : normalizedEntries[0],
  )
  const result = validateImportedQuestions(
    normalizedInput,
    'eip',
    LEGACY_CERTIFICATE_IDS,
  )
  if (result.errors.length > 0) return result

  return {
    ...result,
    questions: result.questions.map((question, index) => ({
      ...question,
      certId: resolvedCertIds[index] ?? defaultCertId,
    })),
  }
}

const sampleQuestion = {
  certId: 'eip',
  subject: '소프트웨어 설계',
  body: '요구사항 변경이 설계와 시험에 미치는 영향을 연결해 확인하는 산출물은?',
  choices: [
    '요구사항 추적성 매트릭스',
    '데이터 사전',
    '배포 자동화 스크립트',
    '화면 전환 명세서',
  ],
  answerIndex: 0,
  explanation: '요구사항 추적성 매트릭스는 요구사항과 설계·구현·시험 산출물의 연결을 관리합니다.',
  choiceExplanations: [
    '요구사항에서 시험까지 추적 관계를 확인하는 데 사용합니다.',
    '데이터 항목과 의미를 정의하는 자료입니다.',
    '배포 작업을 자동화하는 스크립트입니다.',
    '화면 간 이동 흐름을 기록하는 문서입니다.',
  ],
}

export function QuestionManagerView({
  storage,
  allQuestions,
  onHome,
}: QuestionManagerViewProps) {
  const [activeTab, setActiveTab] = useState<ManagerTab>('import')
  const [selectedCertId, setSelectedCertId] = useState<CertId>('eip')
  const [certificateFilter, setCertificateFilter] = useState<CertificateFilter>('all')
  const [rawJson, setRawJson] = useState('')
  const [preview, setPreview] = useState<Question[]>([])
  const [errors, setErrors] = useState<string[]>([])
  const [notice, setNotice] = useState('')
  const [choiceReasonsExpanded, setChoiceReasonsExpanded] = useState(false)

  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [choices, setChoices] = useState<string[]>(['', '', '', ''])
  const [answerIndex, setAnswerIndex] = useState<AnswerIndex>(0)
  const [explanation, setExplanation] = useState('')
  const [choiceReasons, setChoiceReasons] = useState<string[]>(['', '', '', ''])

  const selectedCertificate =
    CERTIFICATES.find((certificate) => certificate.id === selectedCertId) ??
    CERTIFICATES[0]
  const subjectSuggestions = useMemo(
    () =>
      [...new Set(
        [
          ...selectedCertificate.subjects,
          ...allQuestions
            .filter((question) => question.certId === selectedCertId)
            .map((question) => question.subject),
        ],
      )],
    [allQuestions, selectedCertId, selectedCertificate],
  )
  const visibleCustomQuestions = storage.customQuestions.filter(
    (question) =>
      certificateFilter === 'all' || question.certId === certificateFilter,
  )
  const certificateLabel = (certId: CertId) =>
    CERTIFICATES.find((certificate) => certificate.id === certId)?.name ?? certId

  const setChoice = (index: number, value: string) => {
    setChoices((current) => current.map((choice, currentIndex) =>
      currentIndex === index ? value : choice,
    ))
  }

  const setChoiceReason = (index: number, value: string) => {
    setChoiceReasons((current) => current.map((reason, currentIndex) =>
      currentIndex === index ? value : reason,
    ))
  }

  const importQuestions = () => {
    const result = validateManagerQuestions(
      rawJson,
      selectedCertId,
      CERTIFICATES.map((certificate) => certificate.id),
    )
    setErrors(result.errors)
    if (result.errors.length > 0) {
      setPreview([])
      setNotice('')
      return
    }
    setPreview(result.questions)
    setNotice(result.questions.length > 0 ? '형식 검사를 통과했습니다. 미리보기를 확인해 주세요.' : '')
  }

  const registerQuestions = (newQuestions: Question[]) => {
    try {
      storage.addCustomQuestions(newQuestions)
      setNotice(`${newQuestions.length}문항을 내 문제집에 등록했습니다.`)
      setErrors([])
      setPreview([])
      setRawJson('')
      setActiveTab('manage')
    } catch (error) {
      setErrors([
        error instanceof Error ? error.message : '문항 등록 중 오류가 발생했습니다.',
      ])
      setNotice('')
    }
  }

  const copyText = async (value: string, successMessage: string) => {
    try {
      if (!navigator.clipboard) {
        throw new Error('현재 브라우저에서 클립보드 복사를 사용할 수 없습니다.')
      }
      await navigator.clipboard.writeText(value)
      setNotice(successMessage)
      setErrors([])
    } catch (error) {
      setErrors([
        error instanceof Error ? error.message : '클립보드 복사에 실패했습니다.',
      ])
      setNotice('')
    }
  }

  const addOneQuestion = () => {
    const hasChoiceReason = choiceReasons.some((reason) => reason.trim().length > 0)
    const candidate = {
      certId: selectedCertId,
      subject,
      body,
      choices,
      answerIndex,
      explanation,
      ...(hasChoiceReason ? { choiceExplanations: choiceReasons } : {}),
    }
    const result = validateManagerQuestions(
      JSON.stringify(candidate),
      selectedCertId,
      CERTIFICATES.map((certificate) => certificate.id),
    )
    setErrors(result.errors)
    if (result.errors.length > 0 || result.questions.length !== 1) {
      setNotice('')
      return
    }
    registerQuestions(result.questions)
    setSubject('')
    setBody('')
    setChoices(['', '', '', ''])
    setAnswerIndex(0)
    setExplanation('')
    setChoiceReasons(['', '', '', ''])
    setChoiceReasonsExpanded(false)
  }

  const clearAllQuestions = () => {
    if (
      storage.customQuestions.length > 0 &&
      window.confirm(
        `내 문제 ${storage.customQuestions.length}개를 모두 삭제할까요? 삭제 후에는 복구할 수 없습니다.`,
      )
    ) {
      storage.clearCustomQuestions()
      setNotice('내 문제를 모두 삭제했습니다.')
    }
  }

  return (
    <main className="question-manager page-shell">
      <style>{`
        .question-manager{padding:42px 0 80px}
        .manager-heading{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:14px;margin-bottom:24px}
        .manager-heading h1{margin:0;font-size:clamp(1.8rem,4vw,2.6rem);letter-spacing:-.05em}
        .manager-heading p:last-child{margin:7px 0 0;color:var(--color-muted);font-size:.87rem}
        .manager-home-button{display:inline-flex;align-items:center;gap:7px;min-height:38px;padding:8px 12px;border:1px solid color-mix(in srgb,var(--color-border) 52%,transparent);border-radius:8px;background:var(--color-card);color:var(--color-text);font:inherit;font-size:.8rem;transition:background 150ms ease,border-color 150ms ease}
        .manager-home-button:hover{border-color:var(--color-primary);background:color-mix(in srgb,var(--color-primary) 6%,var(--color-card))}
        .manager-tabs{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:18px;border-bottom:1px solid var(--color-border)}
        .manager-tab{padding:10px 12px;border:0;border-bottom:2px solid transparent;background:transparent;color:var(--color-muted);font:inherit;font-size:.81rem}
        .manager-tab[aria-selected=true]{border-bottom-color:var(--color-primary);color:var(--color-primary);font-weight:700}
        .manager-panel{padding:22px;border:1px solid var(--color-border);border-radius:11px;background:var(--color-card)}
        .manager-panel h2{margin:0 0 14px;font-size:1.05rem}
        .manager-form-grid{display:grid;gap:13px}
        .manager-field{display:grid;gap:6px;color:var(--color-text);font-size:.8rem;font-weight:650}
        .manager-field input,.manager-field select,.manager-field textarea{width:100%;min-height:38px;padding:9px 10px;border:1px solid var(--color-border);border-radius:7px;background:var(--color-card);color:var(--color-text);font:inherit;font-size:.82rem}
        .manager-field textarea{min-height:180px;resize:vertical;line-height:1.55}
        .manager-field input:focus,.manager-field textarea:focus,.manager-field select:focus{outline:2px solid color-mix(in srgb,var(--color-primary) 40%,transparent);outline-offset:1px}
        .manager-inline-actions,.manager-subject-suggestions,.manager-filter-row,.manager-card-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
        .manager-inline-actions{margin:10px 0 13px}
        .manager-subject-chip{padding:6px 9px;border:1px solid var(--color-border);border-radius:99px;background:var(--color-card);color:var(--color-muted);font:inherit;font-size:.72rem}
        .manager-choice-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
        .manager-choice-field{display:grid;grid-template-columns:22px 1fr;gap:7px;align-items:center}
        .manager-choice-field input[type=radio]{justify-self:center;accent-color:var(--color-primary)}
        .manager-choice-field input[type=text]{min-width:0;min-height:38px;padding:8px 10px;border:1px solid var(--color-border);border-radius:7px;background:var(--color-card);color:var(--color-text);font:inherit;font-size:.82rem}
        .manager-choice-field label{grid-column:2;color:var(--color-muted);font-size:.7rem}
        .manager-subsection{display:grid;gap:8px}
        .manager-subsection-toggle{justify-self:start;padding:0;border:0;background:transparent;color:var(--color-primary);font:inherit;font-size:.78rem;text-decoration:underline;text-underline-offset:3px}
        .manager-json-actions{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
        .manager-preview-list,.manager-question-list{display:grid;gap:10px;margin-top:16px}
        .manager-preview-card,.manager-question-card{padding:14px;border:1px solid var(--color-border);border-radius:8px;background:color-mix(in srgb,var(--color-background) 45%,var(--color-card))}
        .manager-preview-card h3,.manager-question-card h3{margin:0 0 7px;font-size:.87rem}
        .manager-preview-card p,.manager-question-card p{margin:5px 0;font-size:.8rem;line-height:1.5}
        .manager-answer-note{color:var(--color-muted)}
        .manager-warning{margin:14px 0;padding:13px 15px;border:1px solid color-mix(in srgb,var(--color-danger) 40%,transparent);border-radius:8px;background:color-mix(in srgb,var(--color-danger) 7%,var(--color-card));color:var(--color-danger);font-size:.8rem}
        .manager-warning ul{display:grid;gap:5px;margin:8px 0 0;padding-left:20px}
        .manager-notice{margin:12px 0;color:var(--color-primary);font-size:.8rem}
        .manager-filter-row{margin-bottom:13px}
        .manager-danger{margin-left:auto}
        .manager-empty{padding:26px 15px;color:var(--color-muted);text-align:center}
        .manager-submit-row{display:flex;justify-content:flex-end;margin-top:16px}
        @media(max-width:600px){.question-manager{padding-top:25px}.manager-panel{padding:16px}.manager-choice-grid{grid-template-columns:1fr}}
      `}</style>

      <header className="manager-heading">
        <div>
          <p className="eyebrow">MARKER · QUESTION BANK</p>
          <h1>내 문제집 관리</h1>
          <p>직접 만든 문항이나 AI가 만든 JSON을 추가해 학습에 활용하세요.</p>
        </div>
        <button className="manager-home-button" type="button" onClick={onHome}>
          <ArrowLeft size={16} aria-hidden="true" />
          홈으로
        </button>
      </header>

      <div className="manager-tabs" role="tablist" aria-label="문제집 관리 메뉴">
        <button
          className="manager-tab"
          type="button"
          role="tab"
          aria-selected={activeTab === 'import'}
          onClick={() => setActiveTab('import')}
        >
          JSON 일괄 가져오기 (AI 추천)
        </button>
        <button
          className="manager-tab"
          type="button"
          role="tab"
          aria-selected={activeTab === 'create'}
          onClick={() => setActiveTab('create')}
        >
          직접 1문항 추가
        </button>
        <button
          className="manager-tab"
          type="button"
          role="tab"
          aria-selected={activeTab === 'manage'}
          onClick={() => setActiveTab('manage')}
        >
          내가 등록한 문제 ({storage.customQuestions.length})
        </button>
      </div>

      {notice && <p className="manager-notice" role="status">{notice}</p>}
      {errors.length > 0 && (
        <div className="manager-warning" role="alert">
          <strong>확인할 항목이 있습니다.</strong>
          <ul>{errors.map((error, index) => <li key={`${index}-${error}`}>{error}</li>)}</ul>
        </div>
      )}

      {activeTab === 'import' && (
        <section className="manager-panel" role="tabpanel">
          <h2>AI 문항 JSON 가져오기</h2>
          <div className="manager-form-grid">
            <label className="manager-field">
              기본 자격증
              <select
                value={selectedCertId}
                onChange={(event) => setSelectedCertId(event.currentTarget.value as CertId)}
              >
                {CERTIFICATES.map((certificate) => (
                  <option value={certificate.id} key={certificate.id}>
                    {certificate.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="manager-json-actions">
            <button
              className="button button-primary"
              type="button"
              onClick={() =>
                void copyText(
                  buildAIPromptTemplate(selectedCertId, selectedCertificate.name),
                  'AI 문제 생성 프롬프트를 복사했습니다.',
                )
              }
            >
              AI 문제 생성 프롬프트 복사
            </button>
            <button
              className="button button-secondary"
              type="button"
              onClick={() => {
                setRawJson(
                  JSON.stringify(
                    [
                      {
                        ...sampleQuestion,
                        certId: selectedCertId,
                        subject:
                          subjectSuggestions[0] ??
                          selectedCertificate.subjects[0] ??
                          sampleQuestion.subject,
                      },
                    ],
                    null,
                    2,
                  ),
                )
                setPreview([])
                setErrors([])
                setNotice('샘플 JSON을 입력했습니다.')
              }}
            >
              샘플 JSON 넣기
            </button>
          </div>
          <label className="manager-field">
            JSON 문항 데이터
            <textarea
              value={rawJson}
              spellCheck={false}
              placeholder="문항 객체 하나 또는 문항 배열을 붙여 넣으세요."
              onChange={(event) => {
                setRawJson(event.currentTarget.value)
                setPreview([])
                setErrors([])
                setNotice('')
              }}
            />
          </label>
          <div className="manager-submit-row">
            <button
              className="button button-secondary"
              type="button"
              disabled={!rawJson.trim()}
              onClick={importQuestions}
            >
              형식 검사 &amp; 미리보기
            </button>
          </div>
          {preview.length > 0 && (
            <div className="manager-preview-list">
              {preview.map((question) => (
                <article className="manager-preview-card" key={question.id}>
                  <h3>{certificateLabel(question.certId)} · {question.subject}</h3>
                  <p>{question.body}</p>
                  <p className="manager-answer-note">
                    정답 {question.answerIndex + 1}번 · {question.choices[question.answerIndex]}
                  </p>
                </article>
              ))}
              <button
                className="button button-primary"
                type="button"
                onClick={() => registerQuestions(preview)}
              >
                {preview.length}문항 내 문제집에 등록
              </button>
            </div>
          )}
        </section>
      )}

      {activeTab === 'create' && (
        <section className="manager-panel" role="tabpanel">
          <h2>직접 1문항 추가</h2>
          <div className="manager-form-grid">
            <label className="manager-field">
              자격증
              <select
                value={selectedCertId}
                onChange={(event) => setSelectedCertId(event.currentTarget.value as CertId)}
              >
                {CERTIFICATES.map((certificate) => (
                  <option value={certificate.id} key={certificate.id}>
                    {certificate.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="manager-subsection">
              <label className="manager-field">
                과목명
                <input
                  type="text"
                  value={subject}
                  onChange={(event) => setSubject(event.currentTarget.value)}
                  placeholder="예: 데이터베이스 구축"
                />
              </label>
              {subjectSuggestions.length > 0 && (
                <div className="manager-subject-suggestions" aria-label="기존 과목 선택">
                  {subjectSuggestions.map((suggestion) => (
                    <button
                      className="manager-subject-chip"
                      type="button"
                      key={suggestion}
                      onClick={() => setSubject(suggestion)}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <label className="manager-field">
              문제 지문
              <textarea
                value={body}
                onChange={(event) => setBody(event.currentTarget.value)}
                placeholder="문제 내용을 입력하세요."
                style={{ minHeight: 88 }}
              />
            </label>
            <fieldset className="manager-subsection" style={{ border: 0, padding: 0, margin: 0 }}>
              <legend className="manager-field">4지선다 보기와 정답</legend>
              <div className="manager-choice-grid">
                {choices.map((choice, index) => (
                  <div className="manager-choice-field" key={index}>
                    <input
                      type="radio"
                      name="correct-answer"
                      value={index}
                      checked={answerIndex === index}
                      aria-label={`${index + 1}번을 정답으로 지정`}
                      onChange={() => setAnswerIndex(index as AnswerIndex)}
                    />
                    <input
                      type="text"
                      value={choice}
                      aria-label={`${index + 1}번 보기`}
                      placeholder={`${index + 1}번 보기`}
                      onChange={(event) => setChoice(index, event.currentTarget.value)}
                    />
                    <label>{index + 1}번 보기 · 정답 지정</label>
                  </div>
                ))}
              </div>
            </fieldset>
            <label className="manager-field">
              핵심 해설
              <textarea
                value={explanation}
                onChange={(event) => setExplanation(event.currentTarget.value)}
                placeholder="정답 근거와 핵심 개념을 설명하세요."
                style={{ minHeight: 88 }}
              />
            </label>
            <div className="manager-subsection">
              <button
                className="manager-subsection-toggle"
                type="button"
                aria-expanded={choiceReasonsExpanded}
                onClick={() => setChoiceReasonsExpanded((current) => !current)}
              >
                {choiceReasonsExpanded ? '선지별 오답 이유 접기' : '선택 항목 · 선지별 오답 이유 입력'}
              </button>
              {choiceReasonsExpanded && (
                <div className="manager-choice-grid">
                  {choiceReasons.map((reason, index) => (
                    <label className="manager-field" key={index}>
                      {index + 1}번 선지 이유
                      <input
                        type="text"
                        value={reason}
                        onChange={(event) => setChoiceReason(index, event.currentTarget.value)}
                        placeholder="정답 근거나 오답인 이유"
                      />
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="manager-submit-row">
            <button className="button button-primary" type="button" onClick={addOneQuestion}>
              문항 등록
            </button>
          </div>
        </section>
      )}

      {activeTab === 'manage' && (
        <section className="manager-panel" role="tabpanel">
          <div className="manager-heading">
            <h2>내가 등록한 문제 ({storage.customQuestions.length})</h2>
            <div className="manager-inline-actions">
              <button
                className="button button-secondary"
                type="button"
                disabled={storage.customQuestions.length === 0}
                onClick={() =>
                  void copyText(
                    JSON.stringify(storage.customQuestions, null, 2),
                    '내 문제 JSON 백업을 복사했습니다.',
                  )
                }
              >
                내 문제 JSON 백업 복사
              </button>
              <button
                className="button button-quiet manager-danger"
                type="button"
                disabled={storage.customQuestions.length === 0}
                onClick={clearAllQuestions}
              >
                전체 삭제
              </button>
            </div>
          </div>
          <div className="manager-filter-row" role="group" aria-label="등록 자격증 필터">
            <button
              className="manager-subject-chip"
              type="button"
              aria-pressed={certificateFilter === 'all'}
              onClick={() => setCertificateFilter('all')}
            >
              전체
            </button>
            {CERTIFICATES.map((certificate) => (
              <button
                className="manager-subject-chip"
                type="button"
                key={certificate.id}
                aria-pressed={certificateFilter === certificate.id}
                onClick={() => setCertificateFilter(certificate.id)}
              >
                {certificate.name}
              </button>
            ))}
          </div>
          {visibleCustomQuestions.length === 0 ? (
            <p className="manager-empty">등록된 문제가 없습니다.</p>
          ) : (
            <div className="manager-question-list">
              {visibleCustomQuestions.map((question) => (
                <article className="manager-question-card" key={question.id}>
                  <div className="manager-heading">
                    <div>
                      <h3>{certificateLabel(question.certId)} · {question.subject}</h3>
                      <p>{question.body}</p>
                      <p className="manager-answer-note">
                        정답 {question.answerIndex + 1}번 · {question.choices[question.answerIndex]}
                      </p>
                    </div>
                    <button
                      className="button button-quiet"
                      type="button"
                      onClick={() => {
                        if (window.confirm('이 문항을 삭제할까요?')) {
                          storage.deleteCustomQuestion(question.id)
                        }
                      }}
                    >
                      삭제
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  )
}
