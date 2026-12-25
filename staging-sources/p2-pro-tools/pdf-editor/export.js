import { state } from './state.js';
import { createBlankPDFDoc, loadExistingPDF } from './pdf.js';

const { PDFDocument } = window.PDFLib || {};

export async function exportFlattened() {
  let pdfDoc;
  let isExisting = false;

  if (state.doc.type === 'existing' && state.doc.pdfBytes && state.doc.pdfBytes.length > 0) {
    try {
      console.log('Loading existing PDF for export, bytes length:', state.doc.pdfBytes.length);
      pdfDoc = await loadExistingPDF(state.doc.pdfBytes);
      isExisting = true;
      console.log('Successfully loaded existing PDF');
    } catch (e) {
      console.error('Failed to load existing PDF for export:', e);
      console.warn('Falling back to blank doc');
      pdfDoc = await createBlankPDFDoc();
    }
  } else {
    console.log('No existing PDF bytes or blank document, creating blank doc');
    pdfDoc = await createBlankPDFDoc();
  }

  // Ensure page count matches current state
  const existingPages = pdfDoc.getPageCount();
  const desiredPages = state.doc.pageSizes.length;

  if (existingPages < desiredPages) {
    for (let i = existingPages; i < desiredPages; i++) {
      const ps = state.doc.pageSizes[i];
      pdfDoc.addPage([ps.width, ps.height]);
    }
  } else if (existingPages > desiredPages) {
    // remove extra pages from the end
    for (let i = existingPages - 1; i >= desiredPages; i--) {
      pdfDoc.removePage(i);
    }
  }

  // For each page, render ONLY the annotations to PNG and draw onto the PDF
  for (let i = 0; i < desiredPages; i++) {
    const page = pdfDoc.getPage(i);
    const fabricPage = state.doc.pages[i];
    if (!fabricPage) {
      console.warn(`Fabric page ${i} not found, skipping`);
      continue;
    }

    try {
      let dataUrl;

      if (isExisting) {
        // Export annotations only so the original PDF content stays intact
        const originalBg = fabricPage.canvas.backgroundImage;
        fabricPage.canvas.backgroundImage = null;
        fabricPage.canvas.renderAll();
        dataUrl = fabricPage.canvas.toDataURL({ format: 'png', multiplier: 2 });
        fabricPage.canvas.backgroundImage = originalBg;
        fabricPage.canvas.renderAll();
      } else {
        // Fallback: capture full canvas (background + annotations) to preserve appearance
        dataUrl = fabricPage.canvas.toDataURL({ format: 'png', multiplier: 2 });
      }

      const pngBytes = dataURLToUint8Array(dataUrl);
      const embeddedPng = await pdfDoc.embedPng(pngBytes);
      const { width, height } = page.getSize();
      page.drawImage(embeddedPng, { x: 0, y: 0, width, height });
    } catch (err) {
      console.error(`Error processing page ${i} for export:`, err);
    }
  }

  const bytes = await pdfDoc.save({ addDefaultPage: false });
  return bytes;
}

// Export a flattened PDF for specific page indices (0-based).
export async function exportFlattenedRange(indices) {
  // Normalize and sort indices
  const wanted = Array.from(new Set(indices.filter((i) => i >= 0 && i < state.doc.pageSizes.length))).sort((a, b) => a - b);
  const newDoc = await PDFDocument.create();

  // Load source PDF if available
  let srcDoc = null;
  if (state.doc.type === 'existing' && state.doc.pdfBytes) {
    try {
      srcDoc = await loadExistingPDF(state.doc.pdfBytes);
    } catch (e) {
      console.warn('Failed to load source PDF for splitting, falling back to blank pages', e);
    }
  }

  // Copy pages or create blank ones
  if (srcDoc) {
    // We must map 'wanted' indices to valid indices in srcDoc
    // Note: state.doc.pages might have more pages than srcDoc if user added new blank pages
    const srcPageCount = srcDoc.getPageCount();
    const validSrcIndices = wanted.filter(i => i < srcPageCount);
    const newBlankIndices = wanted.filter(i => i >= srcPageCount);

    if (validSrcIndices.length > 0) {
      const copyPages = await newDoc.copyPages(srcDoc, validSrcIndices);
      copyPages.forEach((p) => newDoc.addPage(p));
    }

    // Add blank pages for any new pages added in editor
    for (const idx of newBlankIndices) {
      const ps = state.doc.pageSizes[idx];
      newDoc.addPage([ps.width, ps.height]);
    }
  } else {
    // Create blank pages with the same sizes
    for (const idx of wanted) {
      const ps = state.doc.pageSizes[idx];
      newDoc.addPage([ps.width, ps.height]);
    }
  }

  // Burn overlays
  // Note: newDoc pages are now 0..N, corresponding to the order in 'wanted'
  for (let i = 0; i < wanted.length; i++) {
    const page = newDoc.getPage(i);
    const srcIndex = wanted[i];
    const fabricPage = state.doc.pages[srcIndex];
    if (!fabricPage) continue;

    // 1. Hide background
    const originalBg = fabricPage.canvas.backgroundImage;
    fabricPage.canvas.backgroundImage = null;
    fabricPage.canvas.renderAll();

    // 2. Export annotations
    const dataUrl = fabricPage.canvas.toDataURL({ format: 'png', multiplier: 2 });

    // 3. Restore background
    fabricPage.canvas.backgroundImage = originalBg;
    fabricPage.canvas.renderAll();

    // 4. Embed and draw
    const pngBytes = dataURLToUint8Array(dataUrl);
    const embeddedPng = await newDoc.embedPng(pngBytes);
    const { width, height } = page.getSize();
    page.drawImage(embeddedPng, { x: 0, y: 0, width, height });
  }

  return await newDoc.save({ addDefaultPage: false });
}

function dataURLToUint8Array(dataUrl) {
  const parts = dataUrl.split(',');
  const base64 = parts[1];
  const raw = atob(base64);
  const arr = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
  return arr;
}
