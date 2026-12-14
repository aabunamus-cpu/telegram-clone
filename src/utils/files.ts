import { Platform } from 'react-native';
import type { AttachmentKind } from '@/types';

const MIME_TYPES: Record<string, string> = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  sheet: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint',
  img: 'image/png',
  txt: 'text/plain',
};

function extensionOf(name: string, kind?: AttachmentKind): string {
  const ext = name.split('.').pop()?.toLowerCase();
  if (ext && ext !== name.toLowerCase()) return ext;
  return kind ?? 'txt';
}

function ascii(value: string): string {
  return value.replace(/[^\x20-\x7E]/g, '?');
}

/**
 * Builds a small placeholder payload for a demo attachment. Real binaries are
 * not bundled with the prototype, but the download itself works end-to-end on
 * the web build so the file lands in the browser's downloads folder.
 */
function buildPayload(name: string): string {
  return [
    'Telegram Clone — demo attachment',
    '===============================',
    '',
    `File name: ${name}`,
    `Generated: ${new Date().toLocaleString()}`,
    '',
    'This file was produced locally by the Telegram Clone coursework demo.',
    'It stands in for the binary that a real Telegram download would stream.',
    '',
    '— built with Expo + React Native Web',
  ].join('\r\n');
}

function escapePdf(value: string): string {
  return ascii(value).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

/** Produces a tiny but valid PDF so downloaded PDF files actually open. */
function buildPdf(name: string): Blob {
  const lines = [
    ['Telegram Clone', 22],
    ['Demo download', 15],
    ['', 11],
    [`File: ${name}`, 12],
    [`Downloaded: ${new Date().toLocaleString()}`, 11],
    ['', 11],
    ['This PDF was generated locally by the', 11],
    ['Telegram Clone coursework prototype.', 11],
  ] as const;

  let content = '';
  let y = 790;
  for (const [line, size] of lines) {
    if (!line) {
      y -= 18;
      continue;
    }
    content += `BT /F1 ${size} Tf 56 ${y} Td (${escapePdf(line)}) Tj ET\n`;
    y -= size + 10;
  }

  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>',
    `<< /Length ${content.length} >>\nstream\n${content}endstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];
  objects.forEach((body, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
  return new Blob([pdf], { type: 'application/pdf' });
}

function buildSheet(name: string): Blob {
  const csv = [
    'Item,Value',
    `File,${name.replace(/,/g, ' ')}`,
    `Generated,${new Date().toLocaleString().replace(/,/g, ' ')}`,
    'Source,Telegram Clone demo',
    'Notes,Local coursework sample file',
  ].join('\r\n');
  return new Blob([`\uFEFF${csv}`], { type: MIME_TYPES.sheet });
}

function buildDoc(name: string): Blob {
  const body = [
    '{\\rtf1\\ansi\\deff0',
    '{\\fonttbl{\\f0 Calibri;}}',
    '\\f0\\fs36 Telegram Clone demo file\\par',
    '\\fs24',
    `File: ${ascii(name)}\\par`,
    `Downloaded: ${ascii(new Date().toLocaleString())}\\par`,
    '\\par',
    'This document was generated locally by the Telegram Clone coursework prototype.\\par',
    '}',
  ].join('\n');
  return new Blob([body], { type: MIME_TYPES.doc });
}

/* ------------------------------------------------------------------ */
/* Minimal ZIP writer (stored entries) — lets us build real Office    */
/* Open XML files without any dependency.                             */
/* ------------------------------------------------------------------ */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

interface ZipEntry {
  name: string;
  data: string;
}

function zip(entries: ZipEntry[]): Uint8Array {
  const encoder = new TextEncoder();
  const now = new Date();
  const dosTime = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xffff;
  const dosDate =
    (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xffff;

  const locals: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const dataBytes = encoder.encode(entry.data);
    const checksum = crc32(dataBytes);

    const local = new Uint8Array(30 + nameBytes.length + dataBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, checksum, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    local.set(nameBytes, 30);
    local.set(dataBytes, 30 + nameBytes.length);
    locals.push(local);

    const header = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(header.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, checksum, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    header.set(nameBytes, 46);
    central.push(header);

    offset += local.length;
  }

  const centralSize = central.reduce((total, part) => total + part.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);

  const result = new Uint8Array(offset + centralSize + end.length);
  let cursor = 0;
  for (const part of [...locals, ...central, end]) {
    result.set(part, cursor);
    cursor += part.length;
  }
  return result;
}

function xml(value: string): string {
  return ascii(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function zipBlob(bytes: Uint8Array, type: string | undefined): Blob {
  const buffer = new ArrayBuffer(bytes.length);
  new Uint8Array(buffer).set(bytes);
  return new Blob([buffer], { type });
}

/** Builds a valid, minimal XLSX spreadsheet with two columns of demo data. */
function buildXlsx(name: string): Blob {
  const rows: [string, string][] = [
    ['Item', 'Value'],
    ['File', name],
    ['Generated', new Date().toLocaleString()],
    ['Source', 'Telegram Clone demo'],
    ['Notes', 'Local coursework sample file'],
  ];
  const sheetData = rows
    .map(
      ([a, b], index) =>
        `<row r="${index + 1}"><c r="A${index + 1}" t="inlineStr"><is><t>${xml(a)}</t></is></c>` +
        `<c r="B${index + 1}" t="inlineStr"><is><t>${xml(b)}</t></is></c></row>`,
    )
    .join('');

  const entries: ZipEntry[] = [
    {
      name: '[Content_Types].xml',
      data:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
        '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
        '</Types>',
    },
    {
      name: '_rels/.rels',
      data:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
        '</Relationships>',
    },
    {
      name: 'xl/workbook.xml',
      data:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
        '<sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets>' +
        '</workbook>',
    },
    {
      name: 'xl/_rels/workbook.xml.rels',
      data:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' +
        '</Relationships>',
    },
    {
      name: 'xl/worksheets/sheet1.xml',
      data:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
        `<sheetData>${sheetData}</sheetData></worksheet>`,
    },
  ];
  return zipBlob(zip(entries), MIME_TYPES.xlsx);
}

/** Builds a valid, minimal DOCX document. */
function buildDocx(name: string): Blob {
  const paragraph = (text: string, bold = false) =>
    `<w:p><w:r><w:rPr>${bold ? '<w:b/>' : ''}<w:sz w:val="24"/></w:rPr>` +
    `<w:t xml:space="preserve">${xml(text)}</w:t></w:r></w:p>`;

  const body = [
    paragraph('Telegram Clone demo file', true),
    paragraph(''),
    paragraph(`File: ${name}`),
    paragraph(`Downloaded: ${new Date().toLocaleString()}`),
    paragraph(''),
    paragraph('This document was generated locally by the Telegram Clone coursework prototype.'),
  ].join('');

  const entries: ZipEntry[] = [
    {
      name: '[Content_Types].xml',
      data:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
        '</Types>',
    },
    {
      name: '_rels/.rels',
      data:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
        '</Relationships>',
    },
    {
      name: 'word/document.xml',
      data:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
        `<w:body>${body}</w:body></w:document>`,
    },
  ];
  return zipBlob(zip(entries), MIME_TYPES.docx);
}

/**
 * Triggers a real browser download on web. The file is generated locally, so it
 * works without a backend. On native there is no bundled file-system module in
 * this prototype, so the caller should surface a toast.
 */
export function downloadFile(name: string, kind?: AttachmentKind, uri?: string): boolean {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return false;
  try {
    if (uri) {
      const anchor = document.createElement('a');
      anchor.href = uri;
      anchor.download = name;
      anchor.rel = 'noopener';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      return true;
    }
    const extension = extensionOf(name, kind);
    const blob =
      extension === 'pdf'
        ? buildPdf(name)
        : extension === 'xlsx'
          ? buildXlsx(name)
          : extension === 'docx'
            ? buildDocx(name)
            : extension === 'sheet' || extension === 'csv'
              ? buildSheet(name)
              : extension === 'doc'
                ? buildDoc(name)
                : new Blob([buildPayload(name)], {
                    type: MIME_TYPES[extension] ?? 'application/octet-stream',
                  });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = name;
    anchor.rel = 'noopener';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return true;
  } catch {
    return false;
  }
}

/** Copies text to the clipboard, with a legacy fallback for older browsers. */
export async function copyText(value: string): Promise<boolean> {
  if (!value) return false;
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // fall through to the legacy path
  }

  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      return true;
    } catch {
      return false;
    }
  }
  return false;
}
