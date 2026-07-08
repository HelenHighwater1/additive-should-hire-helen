import type { FormDefinition } from '../types.ts'

/**
 * Source form definitions with verified line references.
 *
 * The partnership (Harborline Ventures LP) issues the federal 1065 K-1 plus
 * CA / NY / IL state K-1 equivalents, so state amounts overlay the same
 * federal numbers and stay internally consistent. The S corp and trust issue
 * federal-only K-1s.
 *
 * Line references verified against:
 * - 2024 Schedule K-1 (Form 1065) + Partner's Instructions (irs.gov)
 * - 2024 Schedule K-1 (Form 1120-S) + Shareholder's Instructions (irs.gov)
 * - 2024 Schedule K-1 (Form 1041) + Beneficiary's Instructions (irs.gov)
 * - 2024 CA Schedule K-1 (565) + Partner's Instructions (ftb.ca.gov)
 * - 2024 NY Form IT-204-IP + Instructions (tax.ny.gov)
 * - 2024 IL Schedule K-1-P + Instructions (tax.illinois.gov)
 */

const FED_1065: FormDefinition = {
  id: 'fed-1065',
  entityId: 'harborline-lp',
  jurisdiction: 'US-FED',
  shortName: 'K-1 (1065)',
  title: 'Schedule K-1 (Form 1065)',
  subtitle: "Partner's Share of Income, Deductions, Credits, etc. — Partnership",
  tier: 'deep',
  source: '2024 Schedule K-1 (Form 1065) and Partner’s Instructions, irs.gov',
  fields: [
    {
      id: '1065.box1',
      line: 'Box 1',
      label: 'Ordinary business income (loss)',
      amounts: [{ value: 84300 }],
      mappings: [{ targetPath: 'income.ordinary_business', transform: 'direct' }],
      edgeCaseIds: ['box1-collision'],
    },
    {
      id: '1065.box2',
      line: 'Box 2',
      label: 'Net rental real estate income (loss)',
      amounts: [{ value: 12150 }],
      mappings: [{ targetPath: 'income.net_rental_real_estate', transform: 'direct' }],
    },
    {
      id: '1065.box4a',
      line: 'Box 4a',
      label: 'Guaranteed payments for services',
      amounts: [{ value: 24000 }],
      mappings: [
        {
          targetPath: 'income.guaranteed_payments',
          transform: 'direct',
          note: 'Summed with Box 4b into total guaranteed payments (Box 4c).',
          value: 24000,
          accumulate: true,
        },
      ],
      edgeCaseIds: ['structural-absence'],
    },
    {
      id: '1065.box4b',
      line: 'Box 4b',
      label: 'Guaranteed payments for capital',
      amounts: [{ value: 6000 }],
      mappings: [
        {
          targetPath: 'income.guaranteed_payments',
          transform: 'direct',
          note: 'Summed with Box 4a into total guaranteed payments (Box 4c).',
          value: 6000,
          accumulate: true,
        },
      ],
      edgeCaseIds: ['structural-absence'],
    },
    {
      id: '1065.box5',
      line: 'Box 5',
      label: 'Interest income',
      amounts: [{ value: 3736 }],
      mappings: [{ targetPath: 'income.interest', transform: 'direct' }],
      edgeCaseIds: ['box1-collision'],
    },
    {
      id: '1065.box6a',
      line: 'Box 6a',
      label: 'Ordinary dividends',
      amounts: [{ value: 5420 }],
      mappings: [{ targetPath: 'income.ordinary_dividends', transform: 'direct' }],
    },
    {
      id: '1065.box6b',
      line: 'Box 6b',
      label: 'Qualified dividends',
      amounts: [{ value: 4180 }],
      mappings: [{ targetPath: 'income.qualified_dividends', transform: 'direct' }],
    },
    {
      id: '1065.box8',
      line: 'Box 8',
      label: 'Net short-term capital gain (loss)',
      amounts: [{ value: 2215 }],
      mappings: [{ targetPath: 'income.net_short_term_capital_gain', transform: 'direct' }],
    },
    {
      id: '1065.box9a',
      line: 'Box 9a',
      label: 'Net long-term capital gain (loss)',
      amounts: [{ value: 18640 }],
      mappings: [{ targetPath: 'income.net_long_term_capital_gain', transform: 'direct' }],
    },
    {
      id: '1065.box10',
      line: 'Box 10',
      label: 'Net section 1231 gain (loss)',
      amounts: [{ value: 7900 }],
      mappings: [{ targetPath: 'income.section_1231_gain', transform: 'direct' }],
    },
    {
      id: '1065.box11',
      line: 'Box 11, Code ZZ',
      label: 'Other income (loss)',
      amounts: [{ value: 2350 }],
      display: 'STMT',
      mappings: [
        {
          targetPath: 'income.other_income',
          transform: 'footnote_link',
          note: '"See attached statement" — the amount only exists in the footnote.',
          value: 2350,
        },
        {
          targetPath: 'footnotes',
          transform: 'footnote_link',
          footnote: {
            topic: 'Other income — attached statement',
            text: 'Includes §988 foreign currency gain of $1,460 and §1293 QEF income of $890. Character and sourcing detail provided on attached statement.',
            linkedFields: ['income.other_income[0]'],
            structured: true,
          },
        },
      ],
      edgeCaseIds: ['footnotes-first-class'],
    },
    {
      id: '1065.box12',
      line: 'Box 12',
      label: 'Section 179 deduction',
      amounts: [{ value: 4500 }],
      mappings: [{ targetPath: 'deductions.section_179', transform: 'direct' }],
    },
    {
      id: '1065.box13a',
      line: 'Box 13, Code A',
      label: 'Cash contributions (60%)',
      amounts: [{ value: 2000 }],
      mappings: [
        {
          targetPath: 'deductions.charitable_contributions',
          transform: 'code_to_field',
          note: 'Code A under "Other deductions" → promoted to a named field.',
        },
      ],
    },
    {
      id: '1065.box13h',
      line: 'Box 13, Code H',
      label: 'Investment interest expense',
      amounts: [{ value: 3988 }],
      mappings: [
        {
          targetPath: 'deductions.investment_interest_expense',
          transform: 'code_to_field',
          note: 'Same concept lives at Box 12 code H on an 1120-S K-1.',
        },
      ],
    },
    {
      id: '1065.box20z',
      line: 'Box 20, Code Z',
      label: 'Section 199A information',
      amounts: [{ value: 84300 }],
      display: 'STMT',
      mappings: [
        {
          targetPath: 'deductions.section_199A_qbi',
          transform: 'code_to_field',
          note: 'QBI reported via statement. Same concept = 1120-S Box 17 code V, 1041 Box 14 code I.',
          value: 84300,
        },
      ],
      edgeCaseIds: ['199a-relocation'],
    },
    {
      id: '1065.box20v',
      line: 'Box 20, Code V',
      label: 'Unrelated business taxable income',
      amounts: [{ value: 355 }],
      mappings: [
        {
          targetPath: 'footnotes',
          transform: 'footnote_link',
          note: 'On a 1065, code V means UBTI. On an 1120-S, code V means §199A. Codes collide across forms.',
          footnote: {
            topic: 'UBTI',
            text: 'Unrelated business taxable income of $355 — relevant only to tax-exempt partners; disregarded on Form 1040.',
            linkedFields: [],
            structured: true,
          },
        },
      ],
      edgeCaseIds: ['199a-relocation'],
    },
  ],
}

const FED_1120S: FormDefinition = {
  id: 'fed-1120s',
  entityId: 'sablepoint-inc',
  jurisdiction: 'US-FED',
  shortName: 'K-1 (1120-S)',
  title: 'Schedule K-1 (Form 1120-S)',
  subtitle: "Shareholder's Share of Income, Deductions, Credits, etc. — S Corporation",
  tier: 'deep',
  source: '2024 Schedule K-1 (Form 1120-S) and Shareholder’s Instructions, irs.gov',
  structuralNulls: [
    {
      path: 'income.guaranteed_payments',
      reason:
        'Guaranteed payments do not exist for S corporations — shareholder-employees are paid W-2 wages instead. Null with reason, not missing.',
    },
  ],
  fields: [
    {
      id: '1120s.box1',
      line: 'Box 1',
      label: 'Ordinary business income (loss)',
      amounts: [{ value: 61750 }],
      mappings: [
        {
          targetPath: 'income.ordinary_business',
          transform: 'direct',
          note: 'Same box number and meaning as 1065 Box 1 — but a different form.',
        },
      ],
      edgeCaseIds: ['box1-collision'],
    },
    {
      id: '1120s.box4',
      line: 'Box 4',
      label: 'Interest income',
      amounts: [{ value: 1880 }],
      mappings: [
        {
          targetPath: 'income.interest',
          transform: 'rename',
          note: 'Interest lives at Box 4 here, Box 5 on a 1065, Box 1 on a 1041.',
        },
      ],
      edgeCaseIds: ['box1-collision'],
    },
    {
      id: '1120s.box5a',
      line: 'Box 5a',
      label: 'Ordinary dividends',
      amounts: [{ value: 2940 }],
      mappings: [{ targetPath: 'income.ordinary_dividends', transform: 'rename' }],
    },
    {
      id: '1120s.box5b',
      line: 'Box 5b',
      label: 'Qualified dividends',
      amounts: [{ value: 2400 }],
      mappings: [{ targetPath: 'income.qualified_dividends', transform: 'rename' }],
    },
    {
      id: '1120s.box7',
      line: 'Box 7',
      label: 'Net short-term capital gain (loss)',
      amounts: [{ value: 1120 }],
      mappings: [{ targetPath: 'income.net_short_term_capital_gain', transform: 'rename' }],
    },
    {
      id: '1120s.box8a',
      line: 'Box 8a',
      label: 'Net long-term capital gain (loss)',
      amounts: [{ value: 9860 }],
      mappings: [{ targetPath: 'income.net_long_term_capital_gain', transform: 'rename' }],
    },
    {
      id: '1120s.box9',
      line: 'Box 9',
      label: 'Net section 1231 gain (loss)',
      amounts: [{ value: 3340 }],
      mappings: [{ targetPath: 'income.section_1231_gain', transform: 'rename' }],
    },
    {
      id: '1120s.box11',
      line: 'Box 11',
      label: 'Section 179 deduction',
      amounts: [{ value: 2750 }],
      mappings: [{ targetPath: 'deductions.section_179', transform: 'rename' }],
    },
    {
      id: '1120s.box12a',
      line: 'Box 12, Code A',
      label: 'Cash contributions (60%)',
      amounts: [{ value: 1500 }],
      mappings: [{ targetPath: 'deductions.charitable_contributions', transform: 'code_to_field' }],
    },
    {
      id: '1120s.box12h',
      line: 'Box 12, Code H',
      label: 'Investment interest expense',
      amounts: [{ value: 1240 }],
      mappings: [
        {
          targetPath: 'deductions.investment_interest_expense',
          transform: 'code_to_field',
          note: 'Same concept as 1065 Box 13 code H — one box over.',
        },
      ],
    },
    {
      id: '1120s.box17v',
      line: 'Box 17, Code V',
      label: 'Section 199A information',
      amounts: [{ value: 61750 }],
      display: 'STMT',
      mappings: [
        {
          targetPath: 'deductions.section_199A_qbi',
          transform: 'code_to_field',
          note: 'Same concept as 1065 Box 20 code Z — different box AND different code letter. And on a 1065, code V means UBTI.',
          value: 61750,
        },
      ],
      edgeCaseIds: ['199a-relocation'],
    },
  ],
}

const FED_1041: FormDefinition = {
  id: 'fed-1041',
  entityId: 'whitfield-trust',
  jurisdiction: 'US-FED',
  shortName: 'K-1 (1041)',
  title: 'Schedule K-1 (Form 1041)',
  subtitle: "Beneficiary's Share of Income, Deductions, Credits, etc. — Trust / Estate",
  tier: 'deep',
  source: '2024 Schedule K-1 (Form 1041) and Beneficiary’s Instructions, irs.gov',
  structuralNulls: [
    {
      path: 'income.guaranteed_payments',
      reason: 'Guaranteed payments are a partnership concept — no trust equivalent exists.',
    },
    {
      path: 'partner.ownership_pct_start',
      reason: 'Trust beneficiaries have distribution interests, not ownership percentages.',
    },
    {
      path: 'partner.ownership_pct_end',
      reason: 'Trust beneficiaries have distribution interests, not ownership percentages.',
    },
  ],
  fields: [
    {
      id: '1041.box1',
      line: 'Box 1',
      label: 'Interest income',
      amounts: [{ value: 6210 }],
      mappings: [
        {
          targetPath: 'income.interest',
          transform: 'rename',
          note: 'Box 1 means INTEREST on a 1041 K-1 — the same box number is ordinary business income on 1065/1120-S.',
        },
      ],
      edgeCaseIds: ['box1-collision'],
    },
    {
      id: '1041.box2a',
      line: 'Box 2a',
      label: 'Ordinary dividends',
      amounts: [{ value: 11340 }],
      mappings: [{ targetPath: 'income.ordinary_dividends', transform: 'rename' }],
    },
    {
      id: '1041.box2b',
      line: 'Box 2b',
      label: 'Qualified dividends',
      amounts: [{ value: 9870 }],
      mappings: [{ targetPath: 'income.qualified_dividends', transform: 'rename' }],
    },
    {
      id: '1041.box3',
      line: 'Box 3',
      label: 'Net short-term capital gain',
      amounts: [{ value: 1480 }],
      mappings: [{ targetPath: 'income.net_short_term_capital_gain', transform: 'rename' }],
    },
    {
      id: '1041.box4a',
      line: 'Box 4a',
      label: 'Net long-term capital gain',
      amounts: [{ value: 22910 }],
      mappings: [{ targetPath: 'income.net_long_term_capital_gain', transform: 'rename' }],
    },
    {
      id: '1041.box6',
      line: 'Box 6',
      label: 'Ordinary business income',
      amounts: [{ value: 14200 }],
      mappings: [
        {
          targetPath: 'income.ordinary_business',
          transform: 'rename',
          note: 'Ordinary business income moved to Box 6 — Box 1 is taken by interest on this form.',
        },
      ],
      edgeCaseIds: ['box1-collision'],
    },
    {
      id: '1041.box7',
      line: 'Box 7',
      label: 'Net rental real estate income',
      amounts: [{ value: 5600 }],
      mappings: [{ targetPath: 'income.net_rental_real_estate', transform: 'rename' }],
    },
    {
      id: '1041.box14a',
      line: 'Box 14, Code A',
      label: 'Tax-exempt interest',
      amounts: [{ value: 1150 }],
      mappings: [
        {
          targetPath: null,
          transform: 'residual',
          note: 'No canonical slot — retained in the residual bucket, never dropped.',
        },
      ],
    },
    {
      id: '1041.box14i',
      line: 'Box 14, Code I',
      label: 'Section 199A information',
      amounts: [{ value: 14200 }],
      display: 'STMT',
      mappings: [
        {
          targetPath: 'deductions.section_199A_qbi',
          transform: 'code_to_field',
          note: 'Third address for the same concept: 1065 Box 20 code Z, 1120-S Box 17 code V, 1041 Box 14 code I.',
          value: 14200,
        },
      ],
      edgeCaseIds: ['199a-relocation'],
    },
  ],
}

const CA_565: FormDefinition = {
  id: 'ca-565',
  entityId: 'harborline-lp',
  jurisdiction: 'US-CA',
  shortName: 'CA K-1 (565)',
  title: 'California Schedule K-1 (565)',
  subtitle: "Partner's Share of Income, Deductions, Credits, etc. — CA Franchise Tax Board",
  tier: 'deep',
  columns: ['(b) Federal amounts', '(c) CA adjustment', '(d) CA law total'],
  source: '2024 CA Schedule K-1 (565) and Partner’s Instructions, ftb.ca.gov',
  fields: [
    {
      id: 'ca565.line1',
      line: 'Line 1',
      label: 'Ordinary income (loss) from trade or business activities',
      amounts: [
        { label: '(b)', value: 84300 },
        { label: '(c)', value: -2850 },
        { label: '(d)', value: 81450 },
      ],
      mappings: [
        {
          targetPath: 'income.ordinary_business',
          transform: 'state_overlay',
          note: 'One federal value becomes a (federal, adjustment, CA-law) triple.',
          value: 84300,
        },
        {
          targetPath: 'state_adjustments',
          transform: 'state_overlay',
          adjustment: {
            field: 'income.ordinary_business',
            federalAmount: 84300,
            adjustment: -2850,
            stateAmount: 81450,
            reason: 'CA/federal depreciation difference (CA does not conform to bonus depreciation).',
          },
        },
      ],
      edgeCaseIds: ['one-to-many'],
    },
    {
      id: 'ca565.line2',
      line: 'Line 2',
      label: 'Net income (loss) from rental real estate activities',
      amounts: [
        { label: '(b)', value: 12150 },
        { label: '(c)', value: 0 },
        { label: '(d)', value: 12150 },
      ],
      mappings: [
        {
          targetPath: 'income.net_rental_real_estate',
          transform: 'state_overlay',
          note: 'No CA adjustment this year — the triple still exists structurally.',
          value: 12150,
        },
      ],
      edgeCaseIds: ['one-to-many'],
    },
    {
      id: 'ca565.line4c',
      line: 'Line 4c',
      label: 'Total guaranteed payments',
      amounts: [
        { label: '(b)', value: 30000 },
        { label: '(c)', value: 0 },
        { label: '(d)', value: 30000 },
      ],
      mappings: [
        {
          targetPath: 'income.guaranteed_payments',
          transform: 'state_overlay',
          note: 'CA rolls 4a+4b into a printed total on line 4c.',
          value: 30000,
        },
      ],
    },
    {
      id: 'ca565.line5',
      line: 'Line 5',
      label: 'Interest income',
      amounts: [
        { label: '(b)', value: 3736 },
        { label: '(c)', value: 0 },
        { label: '(d)', value: 3736 },
      ],
      mappings: [{ targetPath: 'income.interest', transform: 'state_overlay', value: 3736 }],
    },
    {
      id: 'ca565.line12',
      line: 'Line 12',
      label: 'Expense deduction for recovery property (IRC Section 179)',
      amounts: [
        { label: '(b)', value: 4500 },
        { label: '(c)', value: -1200 },
        { label: '(d)', value: 3300 },
      ],
      mappings: [
        {
          targetPath: 'deductions.section_179',
          transform: 'state_overlay',
          value: 4500,
        },
        {
          targetPath: 'state_adjustments',
          transform: 'state_overlay',
          adjustment: {
            field: 'deductions.section_179',
            federalAmount: 4500,
            adjustment: -1200,
            stateAmount: 3300,
            reason: 'CA caps the §179 deduction at $25,000 and does not conform to federal limits.',
          },
        },
      ],
      edgeCaseIds: ['one-to-many'],
    },
  ],
}

const NY_204IP: FormDefinition = {
  id: 'ny-204ip',
  entityId: 'harborline-lp',
  jurisdiction: 'US-NY',
  shortName: 'NY IT-204-IP',
  title: 'New York Form IT-204-IP',
  subtitle: "New York Partner's Schedule K-1 — NYS Department of Taxation and Finance",
  tier: 'light',
  columns: ['B – Federal K-1 amount', 'C – New York State amount'],
  source: '2024 Form IT-204-IP and Instructions, tax.ny.gov',
  fields: [
    {
      id: 'ny204ip.line1',
      line: 'Line 1',
      label: 'Ordinary business income (loss)',
      amounts: [
        { label: 'B', value: 84300 },
        { label: 'C', value: 21075 },
      ],
      mappings: [
        {
          targetPath: 'income.ordinary_business',
          transform: 'allocation',
          note: 'Column C carves out the NY-source share — an allocation concept with no federal equivalent.',
          value: 84300,
        },
        {
          targetPath: 'state_adjustments',
          transform: 'allocation',
          adjustment: {
            field: 'income.ordinary_business',
            federalAmount: 84300,
            adjustment: null,
            stateAmount: 21075,
            reason: 'NY-source allocation of ordinary business income.',
          },
        },
      ],
    },
    {
      id: 'ny204ip.line4',
      line: 'Line 4',
      label: 'Guaranteed payments',
      amounts: [
        { label: 'B', value: 30000 },
        { label: 'C', value: 7500 },
      ],
      mappings: [
        {
          targetPath: 'income.guaranteed_payments',
          transform: 'allocation',
          note: 'NY prints guaranteed payments as a single line — federal splits services (4a) and capital (4b).',
          value: 30000,
        },
      ],
    },
    {
      id: 'ny204ip.line5',
      line: 'Line 5',
      label: 'Interest income',
      amounts: [
        { label: 'B', value: 3736 },
        { label: 'C', value: 934 },
      ],
      mappings: [{ targetPath: 'income.interest', transform: 'allocation', value: 3736 }],
    },
    {
      id: 'ny204ip.line10',
      line: 'Line 10',
      label: 'Net section 1231 gain (loss)',
      amounts: [
        { label: 'B', value: 7900 },
        { label: 'C', value: 1975 },
      ],
      mappings: [{ targetPath: 'income.section_1231_gain', transform: 'allocation', value: 7900 }],
    },
    {
      id: 'ny204ip.line20a',
      line: 'Line 20a (EA-217)',
      label: 'New York State additions',
      amounts: [{ value: 1120 }],
      mappings: [
        {
          targetPath: 'state_adjustments',
          transform: 'allocation',
          adjustment: {
            field: 'income.ordinary_business',
            federalAmount: 84300,
            adjustment: 1120,
            stateAmount: 85420,
            reason: 'NY addition modification (coded EA item) to federal income.',
          },
        },
      ],
    },
    {
      id: 'ny204ip.line29a',
      line: 'Line 29a',
      label: "Partner's share of New York source gross income",
      amounts: [{ value: 412500 }],
      mappings: [
        {
          targetPath: null,
          transform: 'residual',
          note: 'A gross-receipts concept with no federal or canonical equivalent — kept in the residual bucket.',
        },
      ],
    },
    {
      id: 'ny204ip.line29b',
      line: 'Line 29b',
      label: 'MCTD Zone 1 allocation percentage',
      amounts: [{ value: 18.5, kind: 'percent' }],
      mappings: [
        {
          targetPath: null,
          transform: 'residual',
          note: 'Metro commuter district allocation — exists only in New York.',
        },
      ],
    },
  ],
}

const IL_K1P: FormDefinition = {
  id: 'il-k1p',
  entityId: 'harborline-lp',
  jurisdiction: 'US-IL',
  shortName: 'IL K-1-P',
  title: 'Illinois Schedule K-1-P',
  subtitle:
    "Partner's or Shareholder's Share of Income, Deductions, Credits, and Recapture — IL Dept. of Revenue",
  tier: 'light',
  columns: ["A – Member's share", 'B – Apportioned to Illinois'],
  source: '2024 IL Schedule K-1-P and Instructions K-1-P(1)/(2), tax.illinois.gov',
  fields: [
    {
      id: 'ilk1p.line20',
      line: 'Step 4, Line 20',
      label: 'Ordinary income or loss from trade or business activity',
      amounts: [
        { label: 'A', value: 84300 },
        { label: 'B', value: 10116 },
      ],
      mappings: [
        {
          targetPath: 'income.ordinary_business',
          transform: 'allocation',
          note: 'Column B = column A × the partnership’s IL apportionment factor (12%).',
          value: 84300,
        },
        {
          targetPath: 'state_adjustments',
          transform: 'allocation',
          adjustment: {
            field: 'income.ordinary_business',
            federalAmount: 84300,
            adjustment: null,
            stateAmount: 10116,
            reason: 'IL apportionment of business income (12% factor).',
          },
        },
      ],
    },
    {
      id: 'ilk1p.line21',
      line: 'Step 4, Line 21',
      label: 'Net income or loss from rental real estate activities',
      amounts: [
        { label: 'A', value: 12150 },
        { label: 'B', value: 1458 },
      ],
      mappings: [
        { targetPath: 'income.net_rental_real_estate', transform: 'allocation', value: 12150 },
      ],
    },
    {
      id: 'ilk1p.line23',
      line: 'Step 4, Line 23',
      label: 'Interest',
      amounts: [
        { label: 'A', value: 3736 },
        { label: 'B', value: 448 },
      ],
      mappings: [{ targetPath: 'income.interest', transform: 'allocation', value: 3736 }],
    },
    {
      id: 'ilk1p.line26',
      line: 'Step 4, Line 26',
      label: 'Net short-term capital gain or loss',
      amounts: [
        { label: 'A', value: 2215 },
        { label: 'B', value: 266 },
      ],
      mappings: [
        { targetPath: 'income.net_short_term_capital_gain', transform: 'allocation', value: 2215 },
      ],
    },
    {
      id: 'ilk1p.line27',
      line: 'Step 4, Line 27',
      label: 'Net long-term capital gain or loss',
      amounts: [
        { label: 'A', value: 18640 },
        { label: 'B', value: 2237 },
      ],
      mappings: [
        { targetPath: 'income.net_long_term_capital_gain', transform: 'allocation', value: 18640 },
      ],
    },
    {
      id: 'ilk1p.line29',
      line: 'Step 4, Line 29',
      label: 'Guaranteed payments to partner (federal Form 1065 only)',
      amounts: [
        { label: 'A', value: 30000 },
        { label: 'B', value: 3600 },
      ],
      mappings: [
        {
          targetPath: 'income.guaranteed_payments',
          transform: 'allocation',
          note: 'Illinois prints the partnership-only caveat directly on the form.',
          value: 30000,
        },
      ],
      edgeCaseIds: ['structural-absence'],
    },
    {
      id: 'ilk1p.line30',
      line: 'Step 4, Line 30',
      label: 'Net Section 1231 gain or loss (other than casualty or theft)',
      amounts: [
        { label: 'A', value: 7900 },
        { label: 'B', value: 948 },
      ],
      mappings: [{ targetPath: 'income.section_1231_gain', transform: 'allocation', value: 7900 }],
    },
  ],
}

export const FORMS: FormDefinition[] = [FED_1065, FED_1120S, FED_1041, CA_565, NY_204IP, IL_K1P]

export const FORMS_BY_ID = new Map(FORMS.map((f) => [f.id, f]))
