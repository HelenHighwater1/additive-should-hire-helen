import type { Entity, EntityId } from '../types.ts'

/**
 * Three fictional issuing entities. The partnership files federal + CA + NY + IL,
 * so the state forms overlay the same underlying federal amounts — that keeps the
 * one-to-many fan-out (federal value → state triple) internally consistent.
 */
export const ENTITIES: Record<EntityId, Entity> = {
  'harborline-lp': {
    id: 'harborline-lp',
    entityType: 'partnership',
    name: 'Harborline Ventures LP',
    ein: '82-4471903',
    taxYear: 2024,
    recipientType: 'individual',
    ownershipPctStart: 12.5,
    ownershipPctEnd: 12.5,
  },
  'sablepoint-inc': {
    id: 'sablepoint-inc',
    entityType: 's_corp',
    name: 'Sablepoint Capital Inc.',
    ein: '47-8812650',
    taxYear: 2024,
    recipientType: 'individual',
    ownershipPctStart: 18.0,
    ownershipPctEnd: 18.0,
  },
  'whitfield-trust': {
    id: 'whitfield-trust',
    entityType: 'trust',
    name: 'Whitfield Family Trust',
    ein: '31-6620488',
    taxYear: 2024,
    recipientType: 'individual',
    // A 1041 K-1 has no partner-ownership concept — deliberately absent.
  },
}
