const safeCell = (value) => {
  const text = String(value ?? '');
  return /^[\s]*[=+@]/.test(text) || /^[\s]*-[^\d]/.test(text) ? `'${text}` : text;
};

const xmlEscape = (value) => String(value ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const excelColumn = (index) => {
  let value = index + 1;
  let column = '';
  while (value) {
    value -= 1;
    column = String.fromCharCode(65 + (value % 26)) + column;
    value = Math.floor(value / 26);
  }
  return column;
};

export function createCSVBlob({ title, summary, inputs = {}, headers = [], rows = [] }) {
  const escape = (value) => {
    const text = safeCell(value);
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const inputRows = Object.entries(inputs).map(([key, value]) => [key, value]);
  const sections = [[['Report', title]], [['Summary', summary]], [['Input', 'Value'], ...inputRows]];
  if (headers.length) sections.push([headers, ...rows]);
  const body = sections.flatMap((section) => section.map((row) => row.map(escape).join(','))).join('\r\n');
  return new Blob([`\uFEFF${body}`], { type: 'text/csv;charset=utf-8' });
}

export async function createExcelBuffer({ title, summary, inputs = {}, headers = [], rows = [] }) {
  const { zipSync, strToU8 } = await import('fflate');
  const data = [['Report', safeCell(title)], ['Summary', safeCell(summary)], [], ['Input', 'Value'], ...Object.entries(inputs).map(([key, value]) => [safeCell(key), value])];
  if (headers.length) data.push([], headers, ...rows);
  const sheetRows = data.map((row, rowIndex) => {
    const cells = row.map((value, columnIndex) => {
      if (value === null || value === undefined || value === '') return '';
      const ref = `${excelColumn(columnIndex)}${rowIndex + 1}`;
      if (typeof value === 'number' && Number.isFinite(value)) return `<c r="${ref}"><v>${value}</v></c>`;
      if (typeof value === 'boolean') return `<c r="${ref}" t="b"><v>${value ? 1 : 0}</v></c>`;
      return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xmlEscape(safeCell(value))}</t></is></c>`;
    }).join('');
    return `<row r="${rowIndex + 1}">${cells}</row>`;
  }).join('');
  const files = {
    '[Content_Types].xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
    '_rels/.rels': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    'xl/workbook.xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Calculation" sheetId="1" r:id="rId1"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
    'xl/worksheets/sheet1.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${sheetRows}</sheetData></worksheet>`,
  };
  return zipSync(Object.fromEntries(Object.entries(files).map(([path, content]) => [path, strToU8(content)])), { level: 6 });
}

export async function createPdfBlob({ title, summary, inputs = {}, headers = [], rows = [] }) {
  const [{ jsPDF }, autoTableModule] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  const autoTable = autoTableModule.default;
  const doc = new jsPDF();
  doc.setFontSize(18);
  doc.text(String(title).slice(0, 90), 14, 20);
  doc.setFontSize(11);
  doc.text(`Summary: ${String(summary).slice(0, 150)}`, 14, 30);
  const inputsText = Object.entries(inputs).map(([key, value]) => `${key}: ${value}`).join(' | ').slice(0, 250);
  doc.text(`Inputs: ${inputsText || 'None'}`, 14, 39, { maxWidth: 180 });
  if (headers.length) autoTable(doc, { startY: 48, head: [headers.map(String)], body: rows.map((row) => row.map(String)), styles: { fontSize: 8 } });
  return doc.output('blob');
}

export function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
