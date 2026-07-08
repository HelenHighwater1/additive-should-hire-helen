/** Core domain types for the K-1 normalization demo. */

export type FormId =
  | 'fed-1065'
  | 'fed-1120s'
  | 'fed-1041'
  | 'ca-565'
  | 'ny-204ip'
  | 'il-k1p'

export type EntityId = 'harborline-lp' | 'sablepoint-inc' | 'whitfield-trust'

export type EntityType = 'partnership' | 's_corp' | 'trust'

export type Jurisdiction = 'US-FED' | 'US-CA' | 'US-NY' | 'US-IL'

export interface Entity {
  id: EntityId
  entityType: EntityType
  name: string
  ein: string
  taxYear: number
  /** Recipient-side facts shown on the K-1 (Part II). */
  recipientType: 'individual' | 'entity'
  /** Not printed on a 1041 K-1 — optional. */
  ownershipPctStart?: number
  ownershipPctEnd?: number
}

/**
 * How a source value becomes a canonical value. Anything other than
 * `direct` gets a transform badge in the UI.
 */
export type TransformType =
  | 'direct' // same concept, flows straight into the slot
  | 'rename' // same concept, different terminology/position on the form
  | 'code_to_field' // buried under a box code (e.g. Box 20 code Z) → promoted to a field
  | 'state_overlay' // one federal value fans out to a state (federal, adjustment, state-law) view
  | 'allocation' // state allocation/apportionment of a federal amount
  | 'footnote_link' // "see attached statement" → structured footnote object
  | 'residual' // no canonical slot; lands in the residual bucket

export interface FieldMapping {
  /**
   * Canonical dot-path, e.g. 'income.ordinary_business'. Special targets:
   * 'state_adjustments', 'footnotes'. Null → residual bucket.
   */
  targetPath: string | null
  transform: TransformType
  /** Short human explanation surfaced in provenance/hover UI. */
  note?: string
  /** Canonical numeric value contributed; defaults to the field's first amount. */
  value?: number
  /** Add to an existing value instead of filling once (e.g. 1065 Boxes 4a + 4b). */
  accumulate?: boolean
  /** Required when targetPath is 'state_adjustments'. */
  adjustment?: {
    field: string
    federalAmount: number
    adjustment: number | null
    stateAmount: number
    reason: string
  }
  /** Required when targetPath is 'footnotes'. */
  footnote?: {
    topic: string
    text: string
    linkedFields: string[]
    structured: boolean
  }
}

export interface SourceAmount {
  /** Column/statement label when the form has more than one value per line. */
  label?: string
  value: number
  kind?: 'currency' | 'percent'
}

export interface SourceField {
  /** Globally unique, e.g. '1065.box1'. */
  id: string
  /** Line/box reference exactly as printed on the form, e.g. 'Box 20, Code Z'. */
  line: string
  /** Field label exactly as printed on the form. */
  label: string
  amounts: SourceAmount[]
  /** Display override when the box shows a marker instead of a number (e.g. 'STMT'). */
  display?: string
  mappings: FieldMapping[]
  /** Ids of edge cases this field participates in. */
  edgeCaseIds?: string[]
}

export interface FormDefinition {
  id: FormId
  entityId: EntityId
  jurisdiction: Jurisdiction
  /** Short name for chips/selectors, e.g. 'K-1 (1065)'. */
  shortName: string
  /** Full official title rendered on the document card. */
  title: string
  subtitle: string
  /** 'deep' forms carry the edge cases; 'light' forms prove the state-scale point. */
  tier: 'deep' | 'light'
  /** Column headers when the form is multi-column (CA/NY/IL). */
  columns?: string[]
  fields: SourceField[]
  /**
   * Canonical fields that CANNOT exist for this form's entity type —
   * normalized to null-with-reason rather than silently missing.
   */
  structuralNulls?: { path: string; reason: string }[]
  /** What was checked to verify the line references. */
  source: string
}

/** Canonical (target) schema definition — drives the schema tree UI. */
export interface CanonicalField {
  path: string
  label: string
  group: 'entity' | 'partner' | 'income' | 'deductions' | 'credits' | 'state' | 'footnotes'
  type: 'string' | 'number' | 'enum' | 'array'
  description?: string
}

// ---------- Normalization output ----------

export interface Contribution {
  formId: FormId
  fieldId: string
  line: string
  transform: TransformType
  note?: string
  /** Canonical numeric value contributed (null when the source is a marker like STMT). */
  value: number | null
  display: string
}

export interface StateAdjustment {
  jurisdiction: Jurisdiction
  field: string
  federalAmount: number
  adjustment: number | null
  stateAmount: number
  reason: string
  sourceFieldId: string
}

export interface Footnote {
  id: string
  topic: string
  text: string
  linkedFields: string[]
  structured: boolean
  sourceFieldId: string
}

export interface ProvenanceEntry {
  target: string
  sourceForm: string
  sourceLine: string
  transform: TransformType
  note?: string
}

export interface StructuralNull {
  path: string
  entityId: EntityId
  reason: string
}

export interface ResidualItem {
  sourceFieldId: string
  formId: FormId
  line: string
  label: string
  display: string
  note?: string
}

/** One canonical record per issuing entity (state forms overlay their parent record). */
export interface NormalizedRecord {
  entityId: EntityId
  entity: Entity
  jurisdictions: Jurisdiction[]
  values: Record<string, number | null>
  nullReasons: Record<string, string>
  stateAdjustments: StateAdjustment[]
  footnotes: Footnote[]
  provenance: ProvenanceEntry[]
}

export interface NormalizationResult {
  records: NormalizedRecord[]
  /** Canonical path → every source contribution across all selected forms. */
  contributionsByPath: Map<string, Contribution[]>
  structuralNulls: StructuralNull[]
  residuals: ResidualItem[]
}

export interface EdgeCase {
  id: string
  title: string
  summary: string
  /** Source field ids involved, used to spotlight rows in the UI. */
  fieldIds: string[]
  /** Canonical paths involved. */
  targetPaths: string[]
  /** Forms auto-selected when the case is activated. */
  forms: FormId[]
  /** Record tab that best shows the case. */
  recordEntity: EntityId
}
