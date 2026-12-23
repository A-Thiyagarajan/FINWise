import { describe, expect, it } from 'vitest';
import ExcelJS from 'exceljs';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { createCSVBlob, createExcelBuffer, createPdfBlob } from './financialExports';

const sample = {
  title: 'FINWise — EMI Calculator',
  summary: 'Monthly payment ₹14,347',
  inputs: { Principal: 1000000, Rate: '12%' },
  headers: ['Month', 'Payment', 'Balance'],
  rows: [[1, '₹14,347', '₹995,653'], [2, '₹14,347', '₹991,263']],
};

describe('generated financial exports', () => {
  it('creates an escaped UTF-8 CSV with report, inputs, and schedule rows', async () => {
    const csv = await createCSVBlob({ ...sample, inputs: { ...sample.inputs, Note: 'quoted, "value"' }, rows: [...sample.rows, ['=HYPERLINK("x")', 'line\nbreak', ''] ] }).text();
    expect(csv).toContain('FINWise — EMI Calculator');
    expect(csv).toContain('quoted, ""value""');
    expect(csv).toContain("'=HYPERLINK(");
    expect(csv).toContain('line\nbreak');
  });

  it('creates a readable Excel workbook with matching report and table values', async () => {
    const buffer = await createExcelBuffer(sample);
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer);
    const sheet = workbook.getWorksheet('Calculation');
    expect(sheet.getCell('B1').value).toBe('FINWise — EMI Calculator');
    expect(sheet.getCell('B2').value).toBe('Monthly payment ₹14,347');
    expect(sheet.getCell('A5').value).toBe('Principal');
    expect(sheet.getCell('B5').value).toBe(1000000);
    expect(sheet.getCell('A8').value).toBe('Month');
    expect(sheet.getCell('B9').value).toBe('₹14,347');
  });

  it('creates a valid PDF whose parsed text contains report inputs and results', async () => {
    const pdf = await createPdfBlob(sample);
    expect(pdf.type).toContain('application/pdf');
    expect(pdf.size).toBeGreaterThan(1000);
    const document = await getDocument({ data: new Uint8Array(await pdf.arrayBuffer()), useSystemFonts: true, disableFontFace: true }).promise;
    const pages = await Promise.all(Array.from({ length: document.numPages }, async (_, index) => (await (await document.getPage(index + 1)).getTextContent()).items.map((item) => item.str).join('')));
    const text = pages.join('').replace(/\s/g, '');
    expect(text).toContain('FINWise—EMICalculator');
    expect(text).toContain('Summary:Monthlypayment');
    expect(text).toContain('Principal:1000000');
    expect(text).toContain('14,347');
    expect(text).toContain('995,653');
    expect(text).toContain('Month');
    expect(text).toContain('Payment');
  });
});
