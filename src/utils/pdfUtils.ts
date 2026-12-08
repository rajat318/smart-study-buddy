import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

export interface PdfValidationResult {
  valid: boolean;
  pageCount: number;
  byteSize: number;
  error?: string;
}

export interface SamplePdfMetadata {
  title: string;
  subjectCode?: string;
  subjectName: string;
  degreeLabel?: string;
  semester?: number;
  topic?: string;
  moduleName?: string;
  description?: string;
  topics?: string[];
  credits?: number;
  isPyq?: boolean;
  examYear?: number;
  examType?: string;
}

/**
 * Formats byte size identically across server and seed scripts.
 */
export const formatPdfByteSize = (bytes: number): string => {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0.1 KB';
  if (bytes < 1024 * 1024) return `${Math.max(0.1, bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

/**
 * Normalizes strings to WinAnsi-safe ASCII for built-in PDF StandardFonts.
 */
const toWinAnsiSafe = (raw: string | undefined): string => {
  if (!raw) return '';
  return String(raw)
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2022/g, '*')
    .replace(/\u2192/g, '->')
    .replace(/\u20B9/g, 'INR ')
    .replace(/[^\x20-\x7E\n]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

const wrapLines = (text: string, maxCharsPerLine = 84): string[] => {
  const safe = toWinAnsiSafe(text);
  if (!safe) return [];
  const words = safe.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxCharsPerLine) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
};

/**
 * Validates that a buffer is a structurally sound, readable PDF (>= 1 page)
 * rather than merely checking the leading `%PDF-` signature.
 */
export const validatePdfBuffer = async (buffer: Buffer): Promise<PdfValidationResult> => {
  if (!Buffer.isBuffer(buffer) || buffer.length < 64) {
    return { valid: false, pageCount: 0, byteSize: buffer?.length || 0, error: 'File is empty or too small to be a valid PDF.' };
  }

  const headerIndex = buffer.subarray(0, 1024).toString('latin1').indexOf('%PDF-');
  if (headerIndex !== 0) {
    return { valid: false, pageCount: 0, byteSize: buffer.length, error: 'Missing valid %PDF- file header.' };
  }

  try {
    const doc = await PDFDocument.load(buffer, { ignoreEncryption: false });
    const pageCount = doc.getPageCount();
    if (pageCount < 1) {
      return { valid: false, pageCount: 0, byteSize: buffer.length, error: 'PDF document contains zero readable pages.' };
    }
    return { valid: true, pageCount, byteSize: buffer.length };
  } catch (err: any) {
    return {
      valid: false,
      pageCount: 0,
      byteSize: buffer.length,
      error: err?.message || 'PDF structure could not be parsed cleanly.'
    };
  }
};

/**
 * Generates a real, multi-page (2 pages), ISO-compliant readable sample PDF
 * with relevant syllabus context clearly labeled as illustrative sample material.
 */
export const generateSampleAcademicPdf = async (meta: SamplePdfMetadata): Promise<Buffer> => {
  const doc = await PDFDocument.create();
  doc.setTitle(toWinAnsiSafe(meta.title) || 'Smart Study Buddy Sample PDF');
  doc.setAuthor('Smart Study Buddy Faculty');
  doc.setSubject(toWinAnsiSafe(meta.subjectName));
  doc.setCreator('Smart Study Buddy PDF Generator');

  const regularFont = await doc.embedFont(StandardFonts.Helvetica);
  const boldFont = await doc.embedFont(StandardFonts.HelveticaBold);

  const pageWidth = 595.28; // A4 width
  const pageHeight = 841.89; // A4 height
  const marginX = 48;
  const contentWidth = pageWidth - marginX * 2;

  const subjectTopics = (meta.topics && meta.topics.length > 0)
    ? meta.topics.map(toWinAnsiSafe).filter(Boolean)
    : [toWinAnsiSafe(meta.topic || 'Core Syllabus Foundations')];

  const degreeText = toWinAnsiSafe(meta.degreeLabel || 'Undergraduate Program');
  const semText = `Semester ${meta.semester || 1}`;
  const codePrefix = meta.subjectCode ? `[${toWinAnsiSafe(meta.subjectCode)}] ` : '';
  const bannerLabel = meta.isPyq
    ? `SAMPLE QUESTION PAPER REFERENCE (${meta.examYear || 2025} - ${toWinAnsiSafe(meta.examType || 'End-Sem')})`
    : 'SAMPLE STUDY NOTES - ILLUSTRATIVE ACADEMIC REFERENCE MATERIAL';

  // ==================== PAGE 1 ====================
  const page1 = doc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - 48;

  // Header band
  page1.drawRectangle({
    x: 0,
    y: pageHeight - 108,
    width: pageWidth,
    height: 108,
    color: rgb(0.11, 0.14, 0.25)
  });

  page1.drawText('SMART STUDY BUDDY - ACADEMIC LIBRARY', {
    x: marginX,
    y: pageHeight - 36,
    size: 10,
    font: boldFont,
    color: rgb(0.64, 0.72, 0.98)
  });

  const titleLines = wrapLines(meta.title || `${meta.subjectName} Reference Notes`, 56);
  let titleY = pageHeight - 60;
  for (const line of titleLines.slice(0, 2)) {
    page1.drawText(line, {
      x: marginX,
      y: titleY,
      size: 15,
      font: boldFont,
      color: rgb(1, 1, 1)
    });
    titleY -= 20;
  }

  y = pageHeight - 132;

  // Sample Watermark Banner
  page1.drawRectangle({
    x: marginX,
    y: y - 22,
    width: contentWidth,
    height: 26,
    color: rgb(0.93, 0.95, 1.0),
    borderColor: rgb(0.39, 0.45, 0.85),
    borderWidth: 1
  });
  page1.drawText(bannerLabel, {
    x: marginX + 10,
    y: y - 13,
    size: 9,
    font: boldFont,
    color: rgb(0.22, 0.27, 0.65)
  });

  y -= 44;

  // Metadata Box
  const metaRows = [
    `Subject: ${codePrefix}${toWinAnsiSafe(meta.subjectName)}`,
    `Program & Term: ${degreeText} | ${semText}${meta.credits ? ` | ${meta.credits} Credits` : ''}`,
    `Module / Primary Topic: ${toWinAnsiSafe(meta.moduleName || meta.topic || subjectTopics[0])}`
  ];

  for (const row of metaRows) {
    for (const line of wrapLines(row, 82)) {
      page1.drawText(line, {
        x: marginX,
        y,
        size: 10.5,
        font: boldFont,
        color: rgb(0.15, 0.19, 0.28)
      });
      y -= 16;
    }
  }

  y -= 10;
  page1.drawLine({
    start: { x: marginX, y },
    end: { x: pageWidth - marginX, y },
    thickness: 1,
    color: rgb(0.84, 0.87, 0.92)
  });
  y -= 24;

  // Section 1: Course Overview
  page1.drawText('1. Course Overview & Scope', {
    x: marginX,
    y,
    size: 13,
    font: boldFont,
    color: rgb(0.16, 0.22, 0.48)
  });
  y -= 20;

  const overviewParagraph =
    toWinAnsiSafe(meta.description) ||
    `Foundational study guide for ${toWinAnsiSafe(meta.subjectName)} covering core theory, practical implementation patterns, and semester examination preparation.`;
  for (const line of wrapLines(overviewParagraph, 84)) {
    page1.drawText(line, {
      x: marginX,
      y,
      size: 10.5,
      font: regularFont,
      color: rgb(0.2, 0.24, 0.32)
    });
    y -= 16;
  }

  y -= 14;

  // Section 2: Key Syllabus Units & Concepts
  page1.drawText('2. Core Syllabus Units & Learning Objectives', {
    x: marginX,
    y,
    size: 13,
    font: boldFont,
    color: rgb(0.16, 0.22, 0.48)
  });
  y -= 22;

  subjectTopics.forEach((topic, idx) => {
    if (y < 95) return;
    page1.drawText(`Unit ${idx + 1}: ${topic}`, {
      x: marginX + 6,
      y,
      size: 11,
      font: boldFont,
      color: rgb(0.12, 0.15, 0.24)
    });
    y -= 16;

    const unitDetail = `Understand fundamental principles, formal definitions, step-by-step problem solving techniques, and real-world applications of ${topic} in ${toWinAnsiSafe(meta.subjectName)}.`;
    for (const line of wrapLines(unitDetail, 80)) {
      if (y < 75) break;
      page1.drawText(line, {
        x: marginX + 14,
        y,
        size: 10,
        font: regularFont,
        color: rgb(0.28, 0.32, 0.4)
      });
      y -= 15;
    }
    y -= 8;
  });

  // Footer Page 1
  page1.drawText('Page 1 of 2 - Smart Study Buddy Sample Reference Material (Not an official university transcript)', {
    x: marginX,
    y: 34,
    size: 8.5,
    font: regularFont,
    color: rgb(0.45, 0.49, 0.56)
  });

  // ==================== PAGE 2 ====================
  const page2 = doc.addPage([pageWidth, pageHeight]);
  let y2 = pageHeight - 54;

  page2.drawText(`${codePrefix}${toWinAnsiSafe(meta.subjectName)} - Exam Revision & Practice`, {
    x: marginX,
    y: y2,
    size: 13,
    font: boldFont,
    color: rgb(0.16, 0.22, 0.48)
  });
  y2 -= 14;
  page2.drawLine({
    start: { x: marginX, y: y2 },
    end: { x: pageWidth - marginX, y: y2 },
    thickness: 1,
    color: rgb(0.84, 0.87, 0.92)
  });
  y2 -= 26;

  page2.drawText('3. Structured Revision Takeaways', {
    x: marginX,
    y: y2,
    size: 12.5,
    font: boldFont,
    color: rgb(0.14, 0.18, 0.3)
  });
  y2 -= 20;

  const takeaways = [
    `* Focus first on core definitions and edge cases around ${subjectTopics[0]}.`,
    `* Practice worked examples connecting ${subjectTopics.slice(0, 2).join(' and ')} to standard university exam problems.`,
    '* Review common conceptual pitfalls, complexity/trade-off comparisons, and diagram/step derivations before quizzes.',
    '* Cross-check these sample study pointers alongside faculty-uploaded lecture slides and verified PYQs.'
  ];
  for (const item of takeaways) {
    for (const line of wrapLines(item, 82)) {
      page2.drawText(line, {
        x: marginX + 6,
        y: y2,
        size: 10.5,
        font: regularFont,
        color: rgb(0.2, 0.24, 0.32)
      });
      y2 -= 16;
    }
    y2 -= 4;
  }

  y2 -= 16;
  page2.drawText('4. Sample Self-Check Practice Questions', {
    x: marginX,
    y: y2,
    size: 12.5,
    font: boldFont,
    color: rgb(0.14, 0.18, 0.3)
  });
  y2 -= 22;

  const sampleQuestions = [
    `Q1. Explain the foundational principles of ${subjectTopics[0]} with a clear, structured example.`,
    `Q2. Compare practical trade-offs or common failure modes encountered when applying ${subjectTopics[Math.min(1, subjectTopics.length - 1)]}.`,
    `Q3. Outline a step-by-step approach to solve an exam-level problem in ${toWinAnsiSafe(meta.subjectName)} (${semText}).`
  ];
  for (const q of sampleQuestions) {
    for (const line of wrapLines(q, 82)) {
      page2.drawText(line, {
        x: marginX + 6,
        y: y2,
        size: 10.5,
        font: regularFont,
        color: rgb(0.18, 0.22, 0.3)
      });
      y2 -= 16;
    }
    y2 -= 8;
  }

  page2.drawText('Page 2 of 2 - Generated as a valid sample PDF for Smart Study Buddy interactive preview & AI summarization', {
    x: marginX,
    y: 34,
    size: 8.5,
    font: regularFont,
    color: rgb(0.45, 0.49, 0.56)
  });

  const bytes = await doc.save();
  return Buffer.from(bytes);
};
