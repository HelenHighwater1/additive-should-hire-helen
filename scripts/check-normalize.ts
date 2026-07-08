/**
 * Sanity check for the normalizer (run with `npx tsx scripts/check-normalize.ts`).
 * Exercises the definition-of-done selection: 1065 + 1041 + CA-565.
 */
import { normalize, recordToJson } from '../src/lib/normalize.ts'
import { FORMS } from '../src/data/forms.ts'

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error(`FAIL: ${msg}`)
    process.exitCode = 1
  } else {
    console.log(`ok: ${msg}`)
  }
}

// Every mapping targets a known canonical path or special bucket.
import { CANONICAL_FIELDS } from '../src/data/canonicalSchema.ts'
const knownPaths = new Set([
  ...CANONICAL_FIELDS.map((f) => f.path),
  'state_adjustments',
  'footnotes',
])
for (const form of FORMS) {
  for (const field of form.fields) {
    for (const m of field.mappings) {
      if (m.targetPath !== null) {
        assert(knownPaths.has(m.targetPath), `${field.id} → ${m.targetPath} is a known path`)
      }
    }
  }
}

const result = normalize(['fed-1065', 'fed-1041', 'ca-565'])

assert(result.records.length === 2, 'two entity records (partnership, trust)')

const lp = result.records.find((r) => r.entityId === 'harborline-lp')!
const trust = result.records.find((r) => r.entityId === 'whitfield-trust')!

assert(lp.values['income.ordinary_business'] === 84300, 'LP ordinary business = 84,300')
assert(lp.values['income.guaranteed_payments'] === 30000, 'LP guaranteed payments 4a+4b = 30,000')
assert(lp.jurisdictions.length === 2, 'LP record spans US-FED + US-CA')
assert(lp.stateAdjustments.length === 2, 'CA produces two state adjustments')
assert(lp.footnotes.length === 2, 'LP has Box 11 statement + UBTI footnotes')
assert(
  trust.values['income.interest'] === 6210,
  'trust Box 1 lands in income.interest (collision handled)',
)
assert(
  trust.values['income.ordinary_business'] === 14200,
  'trust Box 6 lands in income.ordinary_business',
)
assert(
  trust.values['income.guaranteed_payments'] === null &&
    trust.nullReasons['income.guaranteed_payments'] !== undefined,
  'trust guaranteed payments is null WITH reason',
)
assert(result.residuals.length === 1, '1041 tax-exempt interest lands in residual bucket')
assert(
  (result.contributionsByPath.get('deductions.section_199A_qbi')?.length ?? 0) === 2,
  '199A fed via two addresses (20Z, 14I)',
)
assert(lp.provenance.length > 0, 'provenance recorded')

// CA-only selection still produces values (overlay fills gaps).
const caOnly = normalize(['ca-565'])
assert(
  caOnly.records[0].values['income.ordinary_business'] === 84300,
  'CA-only selection fills ordinary business from column (b)',
)

console.log('\n--- sample canonical JSON (partnership) ---')
console.log(JSON.stringify(recordToJson(lp), null, 2))
