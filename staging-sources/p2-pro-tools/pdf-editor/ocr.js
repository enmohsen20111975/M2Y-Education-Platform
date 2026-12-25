// OCR module using Tesseract.js for text extraction from images/PDFs
import { state } from './state.js';
import { showToast } from './toast.js';

let ocrWorker = null;
let isOcrRunning = false;

function canvasToDataUrl(canvas) {
  try {
    return canvas.toDataURL({ format: 'png' });
  } catch (err) {
    console.error('Failed to capture canvas for OCR', err);
    throw new Error('Could not read canvas (image may be cross-origin).');
  }
}

function imageObjectToDataUrl(obj) {
  const el = obj.getElement?.();
  if (!el) throw new Error('No image element to read');
  const temp = document.createElement('canvas');
  const width = obj.width * obj.scaleX;
  const height = obj.height * obj.scaleY;
  temp.width = width;
  temp.height = height;
  const ctx = temp.getContext('2d');
  ctx.drawImage(el, 0, 0, width, height);
  try {
    return temp.toDataURL('image/png');
  } catch (err) {
    console.error('Failed to serialize image for OCR', err);
    throw new Error('Could not read image (blocked by CORS)');
  }
}

// Preprocess image data for better OCR results (Grayscale + Binarization)
async function preprocessDataUrl(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;

      // Simple binarization
      for (let i = 0; i < data.length; i += 4) {
        // Grayscale
        const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
        // Threshold (128 is a common default, can be tweaked)
        const color = avg > 128 ? 255 : 0;
        data[i] = color;
        data[i + 1] = color;
        data[i + 2] = color;
      }

      ctx.putImageData(imgData, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = reject;
    img.src = dataUrl;
  });
}

// Initialize OCR worker
async function initOcrWorker() {
  if (ocrWorker) return ocrWorker;

  try {
    showToast('Initializing OCR engine...', 'info');
    const { createWorker } = window.Tesseract;
    ocrWorker = await createWorker();
    await ocrWorker.load();
    await ocrWorker.loadLanguage('eng');
    await ocrWorker.initialize('eng');
    showToast('OCR engine ready', 'success');
    return ocrWorker;
  } catch (err) {
    console.error('Failed to initialize OCR:', err);
    showToast('Failed to initialize OCR: ' + err.message, 'error');
    return null;
  }
}

// Extract text from current page canvas
export async function extractTextFromPage() {
  if (isOcrRunning) {
    showToast('OCR already running...', 'info');
    return;
  }

  const page = state.doc?.pages[state.activePageIndex];
  if (!page?.canvas) {
    showToast('No page selected', 'error');
    return;
  }

  isOcrRunning = true;
  const btn = document.getElementById('btn-ocr');
  if (btn) btn.disabled = true;

  try {
    // Get canvas image data
    const worker = await initOcrWorker();
    if (!worker) {
      throw new Error('OCR worker initialization failed');
    }

    showToast('Extracting text from page...', 'info');

    // Get the canvas as an image
    let dataUrl = canvasToDataUrl(page.canvas);

    // Preprocess image
    showToast('Preprocessing image...', 'info');
    dataUrl = await preprocessDataUrl(dataUrl);

    // Run OCR
    const result = await worker.recognize(dataUrl);
    const text = result.data.text;

    if (!text.trim()) {
      showToast('No text detected in image', 'warning');
      isOcrRunning = false;
      if (btn) btn.disabled = false;
      return;
    }

    // Show extracted text in modal/alert
    showOcrResultsModal(text);
    showToast('Text extracted successfully', 'success');
  } catch (err) {
    console.error('OCR error:', err);
    showToast('OCR failed: ' + err.message, 'error');
  } finally {
    isOcrRunning = false;
    if (btn) btn.disabled = false;
  }
}

// Extract text from selected image object
export async function extractTextFromObject() {
  if (isOcrRunning) {
    showToast('OCR already running...', 'info');
    return;
  }

  const page = state.doc?.pages[state.activePageIndex];
  if (!page?.canvas) {
    showToast('No page selected', 'error');
    return;
  }

  const obj = page.canvas.getActiveObject();
  if (!obj || !obj.isType('image')) {
    showToast('Please select an image to extract text from', 'error');
    return;
  }

  isOcrRunning = true;
  const btn = document.getElementById('btn-ocr');
  if (btn) btn.disabled = true;

  try {
    const worker = await initOcrWorker();
    if (!worker) {
      throw new Error('OCR worker initialization failed');
    }

    showToast('Extracting text from image...', 'info');

    // Get image element from fabric object
    let dataUrl = imageObjectToDataUrl(obj);

    // Preprocess image
    showToast('Preprocessing image...', 'info');
    dataUrl = await preprocessDataUrl(dataUrl);

    // Run OCR
    const result = await worker.recognize(dataUrl);
    const text = result.data.text;

    if (!text.trim()) {
      showToast('No text detected in image', 'warning');
      isOcrRunning = false;
      if (btn) btn.disabled = false;
      return;
    }

    // Show extracted text in modal
    showOcrResultsModal(text);
    showToast('Text extracted successfully', 'success');
  } catch (err) {
    console.error('OCR error:', err);
    showToast('OCR failed: ' + err.message, 'error');
  } finally {
    isOcrRunning = false;
    if (btn) btn.disabled = false;
  }
}

// Show OCR results in a modal
function showOcrResultsModal(text) {
  // Remove existing modal if present
  const existing = document.getElementById('ocr-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'ocr-modal';
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-content ocr-modal">
      <div class="modal-header">
        <h2>Extracted Text</h2>
        <button class="modal-close" aria-label="Close">&times;</button>
      </div>
      <div class="modal-body">
        <textarea id="ocr-text-area" readonly style="width: 100%; height: 300px; padding: 10px; border: 1px solid #ccc; border-radius: 4px; font-family: monospace; font-size: 13px; resize: vertical;">${escapeHtml(text)}</textarea>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" id="ocr-copy-btn">Copy Text</button>
        <button class="btn btn-secondary" id="ocr-insert-btn">Insert as Text</button>
        <button class="btn btn-primary" id="ocr-close-btn">Close</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  // Close button
  modal.querySelector('.modal-close').addEventListener('click', () => modal.remove());
  modal.querySelector('#ocr-close-btn').addEventListener('click', () => modal.remove());

  // Copy button
  modal.querySelector('#ocr-copy-btn').addEventListener('click', () => {
    const textarea = modal.querySelector('#ocr-text-area');
    textarea.select();
    document.execCommand('copy');
    showToast('Text copied to clipboard', 'success');
  });

  // Insert as text button
  modal.querySelector('#ocr-insert-btn').addEventListener('click', () => {
    const textarea = modal.querySelector('#ocr-text-area');
    insertExtractedTextToCanvas(textarea.value);
    modal.remove();
  });

  // Close modal when clicking outside
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });
}

// Insert extracted text to canvas as a text object
function insertExtractedTextToCanvas(text) {
  const page = state.doc?.pages[state.activePageIndex];
  if (!page?.canvas) {
    showToast('No page selected', 'error');
    return;
  }

  try {
    const textObj = new fabric.Textbox(text, {
      left: 50,
      top: 50,
      width: 300,
      fontSize: 12,
      fontFamily: 'Arial',
      fill: '#222222',
      editable: true,
    });

    page.canvas.add(textObj);
    page.canvas.setActiveObject(textObj);
    page.canvas.renderAll();
    showToast('Text inserted to canvas', 'success');
  } catch (err) {
    console.error('Error inserting text:', err);
    showToast('Failed to insert text: ' + err.message, 'error');
  }
}

// Escape HTML special characters
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

// Batch OCR - extract text from multiple pages
export async function batchOcrPages(startPage = 0, endPage = null) {
  if (isOcrRunning) {
    showToast('OCR already running...', 'info');
    return;
  }

  if (!state.doc?.pages || state.doc.pages.length === 0) {
    showToast('No pages to process', 'error');
    return;
  }

  endPage = endPage ?? state.doc.pages.length - 1;
  const pageCount = endPage - startPage + 1;

  if (pageCount <= 0) {
    showToast('Invalid page range', 'error');
    return;
  }

  isOcrRunning = true;
  const btn = document.getElementById('btn-ocr');
  if (btn) btn.disabled = true;

  const worker = await initOcrWorker();
  if (!worker) {
    showToast('OCR worker initialization failed', 'error');
    isOcrRunning = false;
    if (btn) btn.disabled = false;
    return;
  }

  const results = [];

  try {
    for (let i = startPage; i <= endPage; i++) {
      showToast(`Processing page ${i + 1} of ${endPage + 1}...`, 'info');

      const page = state.doc.pages[i];
      if (!page?.canvas) continue;

      try {
        const canvasEl = page.canvas.getElement();
        const result = await worker.recognize(canvasEl);
        results.push({
          page: i + 1,
          text: result.data.text,
        });
      } catch (err) {
        console.error(`Failed to OCR page ${i + 1}:`, err);
        results.push({
          page: i + 1,
          text: `[Error: ${err.message}]`,
        });
      }
    }

    // Show results
    const combinedText = results.map((r) => `--- Page ${r.page} ---\n${r.text}`).join('\n\n');
    showOcrResultsModal(combinedText);
    showToast(`Batch OCR completed: ${results.length} pages processed`, 'success');
  } catch (err) {
    console.error('Batch OCR error:', err);
    showToast('Batch OCR failed: ' + err.message, 'error');
  } finally {
    isOcrRunning = false;
    if (btn) btn.disabled = false;
  }
}

// Cleanup OCR worker
export async function cleanupOcrWorker() {
  if (ocrWorker) {
    try {
      await ocrWorker.terminate();
      ocrWorker = null;
    } catch (err) {
      console.error('Error terminating OCR worker:', err);
    }
  }
}

// Initialize OCR button handler
export function initOcrControls() {
  const ocrBtn = document.getElementById('btn-ocr');
  if (ocrBtn) {
    ocrBtn.addEventListener('click', async () => {
      const page = state.doc?.pages[state.activePageIndex];
      const obj = page?.canvas?.getActiveObject();

      // If an image is selected, OCR that image; otherwise OCR the whole page
      if (obj && obj.isType('image')) {
        await extractTextFromObject();
      } else {
        await extractTextFromPage();
      }
    });
  }

  // Cleanup on page unload
  window.addEventListener('beforeunload', cleanupOcrWorker);
}
