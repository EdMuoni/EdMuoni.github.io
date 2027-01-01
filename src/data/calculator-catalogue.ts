import type { Part } from '../domain/calculator.ts'

export const catalogue: readonly Part[] = [
  { kind: 'breaker', size: 10, name: 'ABB S201-B10', price: 850 },
  { kind: 'breaker', size: 10, name: 'Schneider Easy9 B10A', price: 790 },
  { kind: 'breaker', size: 16, name: 'ABB S201-B16', price: 920 },
  { kind: 'breaker', size: 16, name: 'Schneider Easy9 B16A', price: 850 },
  { kind: 'breaker', size: 32, name: 'ABB S201-B32', price: 1280 },
  { kind: 'cable', size: 1.5, name: 'NYM-J 3×1.5 mm²', price: 120 },
  { kind: 'cable', size: 2.5, name: 'NYM-J 3×2.5 mm²', price: 185 },
  { kind: 'cable', size: 6, name: 'NYM-J 3×6 mm²', price: 360 },
  { kind: 'enclosure', name: 'ABB Mistral41F, 12\u00a0modules', price: 2850 },
  { kind: 'rcd', name: 'ABB F202 RCD, 40\u00a0A', price: 4200 },
]
