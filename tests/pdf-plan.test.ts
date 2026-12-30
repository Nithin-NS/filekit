import { describe, expect, it } from 'vitest'
import { parsePageRange, pdfError, pdfName, pdfToolIds, splitRanges } from '../app/lib/pdf-plan'

describe('PDF page planning', () => {
  it('accepts ordered ranges and removes duplicate page numbers', () => {
    expect(parsePageRange('3,1-2,2', 4)).toEqual([2, 0, 1])
    expect(splitRanges('1-2; 4', 4)).toEqual([[0, 1], [3]])
  })
  it('rejects malformed and out-of-bounds selections', () => {
    expect(() => parsePageRange('0', 3)).toThrow(/between 1 and 3/)
    expect(() => parsePageRange('2-4', 3)).toThrow(/between 1 and 3/)
    expect(() => parsePageRange('4-2', 4)).toThrow()
    expect(() => parsePageRange('1,,2', 3)).toThrow(/Use page numbers/)
  })
  it('exposes the 20 requested tools and clear PDF errors', () => {
    expect(pdfToolIds.size).toBe(20)
    expect(pdfName('report.pdf', 'part-1')).toBe('report-part-1.pdf')
    expect(pdfError(new Error('PasswordException'))).toMatch(/Password-protected/)
    expect(pdfError(new Error('Invalid PDF structure'))).toMatch(/malformed/)
  })
})
