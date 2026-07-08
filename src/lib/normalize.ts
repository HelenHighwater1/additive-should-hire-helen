import type {
  Contribution,
  Entity,
  FormDefinition,
  FormId,
  Jurisdiction,
  NormalizationResult,
  NormalizedRecord,
  ProvenanceEntry,
  ResidualItem,
  StructuralNull,
} from '../types.ts'
import { ENTITIES } from '../data/entities.ts'
import { FORMS_BY_ID } from '../data/forms.ts'

function formatCurrency(value: number): string {
  const abs = Math.abs(value).toLocaleString('en-US')
  return value < 0 ? `(${abs})` : abs
}

export function formatAmount(value: number, kind?: 'currency' | 'percent'): string {
  if (kind === 'percent') return `${value}%`
  return formatCurrency(value)
}

function emptyRecord(entity: Entity): NormalizedRecord {
  return {
    entityId: entity.id,
    entity,
    jurisdictions: [],
    values: {},
    nullReasons: {},
    stateAdjustments: [],
    footnotes: [],
    provenance: [],
  }
}

const ENTITY_TYPE_LABEL: Record<Entity['entityType'], string> = {
  partnership: 'partnership',
  s_corp: 's_corp',
  trust: 'trust',
}

/**
 * Pure normalization: selected forms in, one canonical record per issuing
 * entity out, with every value traceable to a source line.
 */
export function normalize(selectedFormIds: FormId[]): NormalizationResult {
  const forms = selectedFormIds
    .map((id) => FORMS_BY_ID.get(id))
    .filter((f): f is FormDefinition => f !== undefined)

  const records = new Map<string, NormalizedRecord>()
  const contributionsByPath = new Map<string, Contribution[]>()
  const structuralNulls: StructuralNull[] = []
  const residuals: ResidualItem[] = []
  let footnoteCounter = 0

  const addContribution = (path: string, contribution: Contribution) => {
    const list = contributionsByPath.get(path) ?? []
    list.push(contribution)
    contributionsByPath.set(path, list)
  }

  for (const form of forms) {
    const entity = ENTITIES[form.entityId]
    let record = records.get(form.entityId)
    if (!record) {
      record = emptyRecord(entity)
      records.set(form.entityId, record)
    }
    if (!record.jurisdictions.includes(form.jurisdiction)) {
      record.jurisdictions.push(form.jurisdiction)
    }

    for (const field of form.fields) {
      for (const mapping of field.mappings) {
        const value = mapping.value ?? field.amounts[0]?.value ?? null
        const display =
          field.display ?? (value !== null ? formatAmount(value, field.amounts[0]?.kind) : '—')

        if (mapping.targetPath === null) {
          residuals.push({
            sourceFieldId: field.id,
            formId: form.id,
            line: field.line,
            label: field.label,
            display,
            note: mapping.note,
          })
          addContribution('__residual__', {
            formId: form.id,
            fieldId: field.id,
            line: field.line,
            transform: 'residual',
            note: mapping.note,
            value,
            display,
          })
          continue
        }

        const provenanceEntry: ProvenanceEntry = {
          target: mapping.targetPath,
          sourceForm: form.shortName,
          sourceLine: field.line,
          transform: mapping.transform,
          note: mapping.note,
        }
        record.provenance.push(provenanceEntry)

        addContribution(mapping.targetPath, {
          formId: form.id,
          fieldId: field.id,
          line: field.line,
          transform: mapping.transform,
          note: mapping.note,
          value,
          display,
        })

        if (mapping.targetPath === 'state_adjustments' && mapping.adjustment) {
          record.stateAdjustments.push({
            jurisdiction: form.jurisdiction,
            sourceFieldId: field.id,
            ...mapping.adjustment,
          })
          continue
        }

        if (mapping.targetPath === 'footnotes' && mapping.footnote) {
          footnoteCounter += 1
          record.footnotes.push({
            id: `fn-${footnoteCounter}`,
            sourceFieldId: field.id,
            ...mapping.footnote,
          })
          continue
        }

        // Numeric slot. State overlays/allocations never overwrite a federal
        // value already present; they only fill gaps (e.g. CA-only selection).
        const existing = record.values[mapping.targetPath]
        if (existing === undefined || existing === null) {
          record.values[mapping.targetPath] = value
        } else if (mapping.accumulate && value !== null) {
          record.values[mapping.targetPath] = existing + value
        }
      }
    }

    // Structural nulls: fields that CANNOT exist for this entity type.
    for (const sn of form.structuralNulls ?? []) {
      if (record.values[sn.path] === undefined) {
        record.values[sn.path] = null
        record.nullReasons[sn.path] = sn.reason
        structuralNulls.push({ path: sn.path, entityId: form.entityId, reason: sn.reason })
      }
    }
  }

  return {
    records: [...records.values()],
    contributionsByPath,
    structuralNulls,
    residuals,
  }
}

/** Render one normalized record as the canonical JSON object from the spec. */
export function recordToJson(record: NormalizedRecord): Record<string, unknown> {
  const v = (path: string) => record.values[path] ?? null

  const jurisdiction =
    record.jurisdictions.length === 1 ? record.jurisdictions[0] : record.jurisdictions.join(' + ')

  return {
    schema_version: '1.0',
    entity: {
      entity_type: ENTITY_TYPE_LABEL[record.entity.entityType],
      ein: record.entity.ein,
      name: record.entity.name,
      tax_year: record.entity.taxYear,
      jurisdiction,
    },
    partner: {
      recipient_type: record.entity.recipientType,
      ownership_pct_start: record.entity.ownershipPctStart ?? null,
      ownership_pct_end: record.entity.ownershipPctEnd ?? null,
    },
    income: {
      ordinary_business: v('income.ordinary_business'),
      net_rental_real_estate: v('income.net_rental_real_estate'),
      guaranteed_payments: v('income.guaranteed_payments'),
      interest: v('income.interest'),
      ordinary_dividends: v('income.ordinary_dividends'),
      qualified_dividends: v('income.qualified_dividends'),
      net_short_term_capital_gain: v('income.net_short_term_capital_gain'),
      net_long_term_capital_gain: v('income.net_long_term_capital_gain'),
      section_1231_gain: v('income.section_1231_gain'),
      other_income: v('income.other_income') !== null ? [v('income.other_income')] : [],
    },
    deductions: {
      section_179: v('deductions.section_179'),
      charitable_contributions: v('deductions.charitable_contributions'),
      investment_interest_expense: v('deductions.investment_interest_expense'),
      section_199A_qbi: v('deductions.section_199A_qbi'),
    },
    null_reasons: record.nullReasons,
    state_adjustments: record.stateAdjustments.map((sa) => ({
      jurisdiction: sa.jurisdiction,
      field: sa.field,
      federal: sa.federalAmount,
      adjustment: sa.adjustment,
      state_amount: sa.stateAmount,
      reason: sa.reason,
    })),
    footnotes: record.footnotes.map((fn) => ({
      id: fn.id,
      topic: fn.topic,
      text: fn.text,
      linked_fields: fn.linkedFields,
      structured: fn.structured,
    })),
    provenance: record.provenance.map((p) => ({
      target: p.target,
      source_form: p.sourceForm,
      source_line: p.sourceLine,
      transform: p.transform,
    })),
  }
}

export const JURISDICTION_LABEL: Record<Jurisdiction, string> = {
  'US-FED': 'Federal',
  'US-CA': 'California',
  'US-NY': 'New York',
  'US-IL': 'Illinois',
}
