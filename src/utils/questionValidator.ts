import type { AnswerIndex, CertId, Question } from '../types/cbt'

export interface QuestionValidationResult {
  questions: Question[]
  errors: string[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function nonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function isAnswerIndex(value: unknown): value is AnswerIndex {
  return value === 0 || value === 1 || value === 2 || value === 3
}

function isCertId(value: string): value is CertId {
  return value === 'eip' || value === 'sqld' || value === 'com1' || value === 'khistory'
}

function isFourNonEmptyStrings(
  value: unknown,
): value is [string, string, string, string] {
  return (
    Array.isArray(value) &&
    value.length === 4 &&
    value.every(nonEmptyString)
  )
}

function trimFourStrings(
  values: [string, string, string, string],
): [string, string, string, string] {
  return [values[0].trim(), values[1].trim(), values[2].trim(), values[3].trim()]
}

function parseQuestionArray(rawText: string): unknown[] {
  let source = rawText.trim()
  const fencedContent = source.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i)
  if (fencedContent) {
    source = fencedContent[1].trim()
  } else {
    source = source.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim()
  }

  const parsed: unknown = JSON.parse(source)
  if (Array.isArray(parsed)) return parsed
  if (isRecord(parsed)) return [parsed]
  return []
}

export function buildAIPromptTemplate(certId: string, certName: string): string {
  return `당신은 자격증 학습용 객관식 문항 편집자입니다.
사용자가 지정하는 주제나 기출 개념을 바탕으로 ${certName} 연습 문항을 만들어 주세요. 실제 기출문제의 문장이나 보기를 그대로 복제하지 말고, 핵심 개념을 이해했는지 확인하는 새로운 문항으로 작성해 주세요.

응답은 설명이나 마크다운 없이 아래 규격의 JSON 배열만 출력하세요. 문항은 4지선다이며 answerIndex는 0부터 시작하는 정답 보기 인덱스입니다. code, sql, formula, choiceExplanations는 필요할 때만 포함하고 choiceExplanations를 포함하면 4개 보기 각각에 대한 간결한 이유를 작성하세요.

[
  {
    "certId": "${certId}",
    "subject": "과목명",
    "body": "새로 작성한 문제 지문",
    "choices": ["보기 1", "보기 2", "보기 3", "보기 4"],
    "answerIndex": 0,
    "explanation": "정답의 핵심 근거를 설명합니다.",
    "choiceExplanations": [
      "정답인 첫 번째 보기의 근거입니다.",
      "두 번째 보기가 오답인 이유입니다.",
      "세 번째 보기가 오답인 이유입니다.",
      "네 번째 보기가 오답인 이유입니다."
    ]
  }
]

이제 만들 문항의 주제나 개념을 입력해 주세요.`
}

export function validateImportedQuestions(
  rawText: string,
  defaultCertId: string,
  validCertIds: string[],
): QuestionValidationResult {
  let entries: unknown[]
  try {
    entries = parseQuestionArray(rawText)
  } catch (error) {
    const detail = error instanceof Error ? error.message : '알 수 없는 JSON 오류'
    return { questions: [], errors: [`JSON 파싱 오류: ${detail}`] }
  }

  if (entries.length === 0) {
    return {
      questions: [],
      errors: ['문항 배열이 비어 있거나 문항 객체가 아닙니다.'],
    }
  }

  const importedQuestions: Question[] = []
  const errors: string[] = []

  entries.forEach((entry, index) => {
    const itemNumber = index + 1
    const itemErrors: string[] = []
    if (!isRecord(entry)) {
      errors.push(`${itemNumber}번째 문항: JSON 객체여야 합니다.`)
      return
    }

    let certId: string
    if (
      entry.certId === undefined ||
      entry.certId === null ||
      entry.certId === ''
    ) {
      certId = defaultCertId
    } else if (typeof entry.certId === 'string') {
      certId = entry.certId.trim()
    } else {
      certId = ''
      itemErrors.push('자격증 ID는 문자열이어야 합니다.')
    }
    if (!validCertIds.includes(certId) || !isCertId(certId)) {
      itemErrors.push(`유효하지 않은 자격증 ID입니다: ${certId || '(없음)'}.`)
    }

    const subjectValue = nonEmptyString(entry.subject) ? entry.subject.trim() : undefined
    const bodyValue = nonEmptyString(entry.body) ? entry.body.trim() : undefined
    const explanationValue = nonEmptyString(entry.explanation)
      ? entry.explanation.trim()
      : undefined
    if (!subjectValue) {
      itemErrors.push('과목명(subject)은 비어 있지 않은 문자열이어야 합니다.')
    }
    if (!bodyValue) {
      itemErrors.push('문제 지문(body)은 비어 있지 않은 문자열이어야 합니다.')
    }

    let choices: [string, string, string, string] | undefined
    if (!Array.isArray(entry.choices) || entry.choices.length !== 4) {
      itemErrors.push('보기(choices)는 정확히 4개여야 합니다.')
    } else if (!isFourNonEmptyStrings(entry.choices)) {
      itemErrors.push('choices의 모든 보기는 비어 있지 않은 문자열이어야 합니다.')
    } else {
      choices = trimFourStrings(entry.choices)
    }

    if (!isAnswerIndex(entry.answerIndex)) {
      itemErrors.push('정답 인덱스(answerIndex)는 0, 1, 2, 3 중 정수여야 합니다.')
    }
    if (!explanationValue) {
      itemErrors.push('해설(explanation)은 비어 있지 않은 문자열이어야 합니다.')
    }

    let choiceExplanations: [string, string, string, string] | undefined
    if (entry.choiceExplanations !== undefined) {
      if (!isFourNonEmptyStrings(entry.choiceExplanations)) {
        itemErrors.push(
          'choiceExplanations는 비어 있지 않은 문자열 4개로 구성되어야 합니다.',
        )
      } else {
        choiceExplanations = trimFourStrings(entry.choiceExplanations)
      }
    }

    const optionalBlocks: ('code' | 'sql' | 'formula')[] = ['code', 'sql', 'formula']
    optionalBlocks.forEach((field) => {
      if (entry[field] !== undefined && !nonEmptyString(entry[field])) {
        itemErrors.push(`${field} 블록은 생략하거나 비어 있지 않은 문자열이어야 합니다.`)
      }
    })

    if (
      itemErrors.length > 0 ||
      !choices ||
      !subjectValue ||
      !bodyValue ||
      !explanationValue ||
      !isAnswerIndex(entry.answerIndex) ||
      !isCertId(certId)
    ) {
      itemErrors.forEach((reason) => errors.push(`${itemNumber}번째 문항: ${reason}`))
      return
    }

    const question: Question = {
      id: `custom-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
      certId,
      subject: subjectValue,
      body: bodyValue,
      choices,
      answerIndex: entry.answerIndex,
      explanation: explanationValue,
      ...(typeof entry.code === 'string' ? { code: entry.code.trim() } : {}),
      ...(typeof entry.sql === 'string' ? { sql: entry.sql.trim() } : {}),
      ...(typeof entry.formula === 'string' ? { formula: entry.formula.trim() } : {}),
      ...(choiceExplanations ? { choiceExplanations } : {}),
      isCustom: true,
    }
    importedQuestions.push(question)
  })

  return { questions: importedQuestions, errors }
}
