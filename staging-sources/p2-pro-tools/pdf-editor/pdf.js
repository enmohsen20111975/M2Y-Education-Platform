import { state } from './state.js';

const { PDFDocument } = window.PDFLib || {};

export async function createBlankPDFDoc() {
  const pdfDoc = await PDFDocument.create();
  for (const ps of state.doc.pageSizes) {
    pdfDoc.addPage([ps.width, ps.height]);
  }
  return pdfDoc;
}

export async function loadExistingPDFMeta(bytes) {
  const pdfDoc = await PDFDocument.load(bytes, { updateMetadata: false });
  const pages = pdfDoc.getPages();
  const pageSizes = pages.map((p) => {
    const { width, height } = p.getSize();
    return { width, height };
  });
  return { pageSizes };
}

export async function loadExistingPDF(bytes) {
  return await PDFDocument.load(bytes);
}

// Merge another PDF into the current document at a given index.
// Returns { bytes, pageSizes }
export async function mergePDFs(baseBytes, otherBytes, insertIndex, currentPageSizesIfBlank, sourceIndices = null) {
  const otherDoc = await PDFDocument.load(otherBytes);
  const newDoc = await PDFDocument.create();

  // Build base source doc: if we have bytes, load; else synthesize from blank sizes.
  let baseDoc = null;
  if (baseBytes && baseBytes.length) {
    baseDoc = await PDFDocument.load(baseBytes);
  } else if (Array.isArray(currentPageSizesIfBlank) && currentPageSizesIfBlank.length) {
    // Create a temporary doc to represent blank pages
    baseDoc = await PDFDocument.create();
    for (const ps of currentPageSizesIfBlank) baseDoc.addPage([ps.width, ps.height]);
  } else {
    baseDoc = await PDFDocument.create();
  }

  const basePagesCount = baseDoc.getPageCount();
  const headCount = Math.max(0, Math.min(insertIndex, basePagesCount));

  // Copy head pages from base
  if (basePagesCount > 0 && headCount > 0) {
    const headPages = await newDoc.copyPages(baseDoc, Array.from({ length: headCount }, (_, i) => i));
    headPages.forEach((p) => newDoc.addPage(p));
  }

  // Copy pages from other
  let indicesToCopy;
  if (sourceIndices && Array.isArray(sourceIndices)) {
    // Filter invalid indices
    const otherCount = otherDoc.getPageCount();
    indicesToCopy = sourceIndices.filter(i => i >= 0 && i < otherCount);
  } else {
    // Copy all
    indicesToCopy = Array.from({ length: otherDoc.getPageCount() }, (_, i) => i);
  }

  if (indicesToCopy.length > 0) {
    const otherPages = await newDoc.copyPages(otherDoc, indicesToCopy);
    otherPages.forEach((p) => newDoc.addPage(p));
  }

  // Copy tail pages from base
  if (basePagesCount > headCount) {
    const tailIndices = Array.from({ length: basePagesCount - headCount }, (_, i) => headCount + i);
    const tailPages = await newDoc.copyPages(baseDoc, tailIndices);
    tailPages.forEach((p) => newDoc.addPage(p));
  }

  const bytes = await newDoc.save({ addDefaultPage: false });
  const pageSizes = newDoc.getPages().map((p) => p.getSize());
  return { bytes, pageSizes };
}
