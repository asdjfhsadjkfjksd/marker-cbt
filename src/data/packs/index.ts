import type { Question } from '../../types/cbt'
import { CULTURE_PACK_QUESTIONS } from './culturePack'
import { DATA_PACK_QUESTIONS } from './dataPack'
import { IT_PACK_QUESTIONS } from './itPack'
import { LANG_PACK_QUESTIONS } from './langPack'
import { OA_PACK_QUESTIONS } from './oaPack'
import { TECH_PACK_QUESTIONS } from './techPack'

export const PACK_QUESTIONS: Question[] = [
  ...IT_PACK_QUESTIONS,
  ...DATA_PACK_QUESTIONS,
  ...OA_PACK_QUESTIONS,
  ...TECH_PACK_QUESTIONS,
  ...CULTURE_PACK_QUESTIONS,
  ...LANG_PACK_QUESTIONS,
]
