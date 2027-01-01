import { catalogue } from '../data/calculator-catalogue.ts'
import { calculateParts, type House } from '../domain/calculator.ts'

export type { House, Line, Result } from '../domain/calculator.ts'

// The page uses the example catalogue; the rules can also be tested with a different one.
export const calculate = (house: House) => calculateParts(house, catalogue)
// Prices are stored as cents: show 66910 as "669,10 €" without changing the saved value.
export const euros = (cents: number) => `${(cents / 100).toFixed(2).replace('.', ',')} €`
