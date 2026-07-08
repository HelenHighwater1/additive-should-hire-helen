import type { CanonicalField } from '../types.ts'

export const SCHEMA_VERSION = '1.0'

/**
 * The canonical target shape. Order here drives render order in the schema panel.
 */
export const CANONICAL_FIELDS: CanonicalField[] = [
  // entity
  { path: 'entity.entity_type', label: 'entity_type', group: 'entity', type: 'enum' },
  { path: 'entity.ein', label: 'ein', group: 'entity', type: 'string' },
  { path: 'entity.name', label: 'name', group: 'entity', type: 'string' },
  { path: 'entity.tax_year', label: 'tax_year', group: 'entity', type: 'number' },
  { path: 'entity.jurisdiction', label: 'jurisdiction', group: 'entity', type: 'enum' },

  // partner
  { path: 'partner.recipient_type', label: 'recipient_type', group: 'partner', type: 'enum' },
  { path: 'partner.ownership_pct_start', label: 'ownership_pct_start', group: 'partner', type: 'number' },
  { path: 'partner.ownership_pct_end', label: 'ownership_pct_end', group: 'partner', type: 'number' },

  // income
  {
    path: 'income.ordinary_business',
    label: 'ordinary_business',
    group: 'income',
    type: 'number',
    description: 'Ordinary business income (loss) from trade or business activities.',
  },
  {
    path: 'income.net_rental_real_estate',
    label: 'net_rental_real_estate',
    group: 'income',
    type: 'number',
  },
  {
    path: 'income.guaranteed_payments',
    label: 'guaranteed_payments',
    group: 'income',
    type: 'number',
    description: 'Partnership-only concept. Null with reason for S corps and trusts.',
  },
  { path: 'income.interest', label: 'interest', group: 'income', type: 'number' },
  { path: 'income.ordinary_dividends', label: 'ordinary_dividends', group: 'income', type: 'number' },
  { path: 'income.qualified_dividends', label: 'qualified_dividends', group: 'income', type: 'number' },
  {
    path: 'income.net_short_term_capital_gain',
    label: 'net_short_term_capital_gain',
    group: 'income',
    type: 'number',
  },
  {
    path: 'income.net_long_term_capital_gain',
    label: 'net_long_term_capital_gain',
    group: 'income',
    type: 'number',
  },
  { path: 'income.section_1231_gain', label: 'section_1231_gain', group: 'income', type: 'number' },
  { path: 'income.other_income', label: 'other_income', group: 'income', type: 'array' },

  // deductions
  { path: 'deductions.section_179', label: 'section_179', group: 'deductions', type: 'number' },
  {
    path: 'deductions.charitable_contributions',
    label: 'charitable_contributions',
    group: 'deductions',
    type: 'number',
  },
  {
    path: 'deductions.investment_interest_expense',
    label: 'investment_interest_expense',
    group: 'deductions',
    type: 'number',
  },
  {
    path: 'deductions.section_199A_qbi',
    label: 'section_199A_qbi',
    group: 'deductions',
    type: 'number',
    description:
      'Same concept, three addresses: 1065 Box 20 code Z, 1120-S Box 17 code V, 1041 Box 14 code I.',
  },

  // state + footnotes (array groups rendered specially)
  { path: 'state_adjustments', label: 'state_adjustments', group: 'state', type: 'array' },
  { path: 'footnotes', label: 'footnotes', group: 'footnotes', type: 'array' },
]

export const GROUP_LABELS: Record<CanonicalField['group'], string> = {
  entity: 'entity',
  partner: 'partner',
  income: 'income',
  deductions: 'deductions',
  credits: 'credits',
  state: 'state_adjustments',
  footnotes: 'footnotes',
}
