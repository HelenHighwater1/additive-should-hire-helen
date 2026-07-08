import type { EdgeCase } from '../types.ts'

/**
 * The five deliberately chosen hard cases. Each references real source fields
 * so the UI can spotlight the exact rows involved.
 */
export const EDGE_CASES: EdgeCase[] = [
  {
    id: 'box1-collision',
    title: 'Same box number, different meaning',
    summary:
      'Box 1 is ordinary business income on a 1065 or 1120-S — but on a 1041 it is interest income. A normalizer keyed on box numbers alone silently books interest as business income.',
    fieldIds: ['1065.box1', '1120s.box1', '1041.box1', '1041.box6'],
    targetPaths: ['income.ordinary_business', 'income.interest'],
    forms: ['fed-1065', 'fed-1120s', 'fed-1041'],
    recordEntity: 'whitfield-trust',
  },
  {
    id: '199a-relocation',
    title: 'Same concept, three addresses — and a code collision',
    summary:
      'Section 199A (QBI) info arrives at 1065 Box 20 code Z, 1120-S Box 17 code V, and 1041 Box 14 code I. Worse: on a 1065, code V means UBTI — the same letter means different things on different forms.',
    fieldIds: ['1065.box20z', '1120s.box17v', '1041.box14i', '1065.box20v'],
    targetPaths: ['deductions.section_199A_qbi'],
    forms: ['fed-1065', 'fed-1120s', 'fed-1041'],
    recordEntity: 'harborline-lp',
  },
  {
    id: 'structural-absence',
    title: 'Structural absence is data, not a gap',
    summary:
      'Guaranteed payments exist only for partnerships. For an S corp or trust the canonical field is null with a machine-readable reason — downstream software can distinguish "cannot exist" from "not extracted."',
    fieldIds: ['1065.box4a', '1065.box4b', 'ilk1p.line29'],
    targetPaths: ['income.guaranteed_payments'],
    forms: ['fed-1065', 'fed-1120s', 'fed-1041'],
    recordEntity: 'sablepoint-inc',
  },
  {
    id: 'one-to-many',
    title: 'One federal value fans out to a state triple',
    summary:
      'California restates each federal amount as (federal, CA adjustment, CA-law total). One number becomes three, and the adjustment must survive as a first-class state_adjustments entry.',
    fieldIds: ['ca565.line1', 'ca565.line12'],
    targetPaths: ['income.ordinary_business', 'deductions.section_179', 'state_adjustments'],
    forms: ['fed-1065', 'ca-565'],
    recordEntity: 'harborline-lp',
  },
  {
    id: 'footnotes-first-class',
    title: 'Footnotes are first-class data',
    summary:
      '1065 Box 11 says "STMT" — the actual amount and character exist only in an attached statement. The canonical schema links the footnote to the fields it explains instead of flattening it into a blob of text.',
    fieldIds: ['1065.box11'],
    targetPaths: ['income.other_income', 'footnotes'],
    forms: ['fed-1065'],
    recordEntity: 'harborline-lp',
  },
]

export const EDGE_CASES_BY_ID = new Map(EDGE_CASES.map((e) => [e.id, e]))
