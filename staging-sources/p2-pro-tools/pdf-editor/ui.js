import { state, setDoc, setZoom, getActiveCanvas } from './state.js';
import { setupPageCanvas, createPageElement } from './canvas.js';
import { createBlankPDFDoc, loadExistingPDFMeta, mergePDFs } from './pdf.js';
import { renderPDFBackgrounds, applyBackgroundToFabric } from './pdf_render.js';
import { updatePropertiesStatus } from './properties.js';
import { exportFlattened, exportFlattenedRange } from './export.js';
import { initProperties } from './properties.js';
import { showSuccess, showError, showInfo } from './toast.js';

const $ = (sel) => document.querySelector(sel);
const MIN_ZOOM = 0.25;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.1;

function showProgressOverlay(message = 'Working...', percent = 0) {
  const overlay = document.getElementById('loading-overlay');
  const textEl = overlay?.querySelector('.loading-text');
  const fillEl = overlay?.querySelector('.progress-fill');
  const percentEl = overlay?.querySelector('.progress-text');
  if (overlay) overlay.style.display = 'flex';
  if (textEl) textEl.textContent = message;
  if (fillEl) fillEl.style.width = `${Math.min(100, Math.max(0, percent))}%`;
  if (percentEl) percentEl.textContent = `${Math.round(percent)}%`;
}

function hideProgressOverlay() {
  const overlay = document.getElementById('loading-overlay');
  if (overlay) overlay.style.display = 'none';
  const fillEl = overlay?.querySelector('.progress-fill');
  const percentEl = overlay?.querySelector('.progress-text');
  if (fillEl) fillEl.style.width = '0%';
  if (percentEl) percentEl.textContent = '0%';
}

function smartInputPrompt({ title, label, placeholder = '', defaultValue = '', description = '', submitLabel = 'Confirm', type = 'text', validator }) {
  return new Promise((resolve) => {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal-content smart-modal">
        <div class="modal-header">
          <h2>${title || 'Input'}</h2>
          <button class="modal-close" aria-label="Close">&times;</button>
        </div>
        <form id="smart-form" class="modal-body smart-form">
          <label class="smart-label">${label || 'Value'}
            <input class="smart-input" type="${type}" name="smart-input" placeholder="${placeholder}" value="${defaultValue}" autocomplete="off" />
          </label>
          ${description ? `<p class="smart-help">${description}</p>` : ''}
          <p class="smart-error" style="display:none"></p>
        </form>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-action="cancel">Cancel</button>
          <button type="submit" form="smart-form" class="btn btn-primary" data-action="submit">${submitLabel}</button>
        </div>
      </div>
    `;

    const close = (value = null) => { modal.remove(); resolve(value); };
    modal.querySelector('.modal-close').addEventListener('click', () => close(null));
    modal.addEventListener('click', (e) => { if (e.target === modal) close(null); });
    modal.querySelector('[data-action="cancel"]').addEventListener('click', () => close(null));

    const form = modal.querySelector('form');
    const input = modal.querySelector('.smart-input');
    const errorEl = modal.querySelector('.smart-error');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const value = input.value.trim();
      if (validator) {
        const error = validator(value);
        if (error) {
          if (errorEl) {
            errorEl.textContent = error;
            errorEl.style.display = 'block';
          }
          return;
        }
      }
      close(value);
    });

    document.body.appendChild(modal);
    setTimeout(() => input?.focus(), 50);
  });
}

function applyZoom(zoom, { syncInput = true } = {}) {
  const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
  setZoom(clamped);
  const percent = Math.round(clamped * 100);
  const zoomInput = document.getElementById('zoom-input');
  if (syncInput && zoomInput) zoomInput.value = String(percent);
  const zoomDisplay = document.getElementById('zoom-display');
  if (zoomDisplay) zoomDisplay.textContent = `${percent}%`;
  (state.doc?.pages || []).forEach((p) => {
    if (p.canvas) {
      p.canvas.setZoom(clamped);
      p.canvas.requestRenderAll();
    }
  });
}

export async function initUI() {
  bindToolbar();
  bindSidebar();
  bindShortcuts();
  initProperties();
  renderTheme();
  renderLang();
  await newBlankDoc();
}

function undoActive() {
  const canvas = getActiveCanvas();
  if (canvas?.undo) {
    canvas.undo();
    refreshThumbnails();
  }
}

function redoActive() {
  const canvas = getActiveCanvas();
  if (canvas?.redo) {
    canvas.redo();
    refreshThumbnails();
  }
}

async function newBlankDoc() {
  const doc = { type: 'blank', pageSizes: [{ width: 612, height: 792 }], pages: [] };
  setDoc(doc);
  renderPages();
  showInfo('New blank document created');
  updatePageInfo();
}

function bindToolbar() {
  $('#btn-new').addEventListener('click', async () => { await newBlankDoc(); });
  $('#btn-open').addEventListener('click', () => $('#file-input').click());
  $('#btn-save').addEventListener('click', async () => { await save(); });
  $('#btn-print').addEventListener('click', () => { window.print(); showInfo('Print dialog opened'); });
  $('#btn-merge').addEventListener('click', () => $('#file-merge').click());
  $('#btn-split').addEventListener('click', async () => { await splitRange(); });
  $('#btn-undo').addEventListener('click', () => undoActive());
  $('#btn-redo').addEventListener('click', () => redoActive());

  $('#file-input').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const overlay = document.getElementById('loading-overlay');
    const progressFill = document.getElementById('progress-fill');
    const progressText = document.getElementById('progress-text');
    try {
      // Show loading overlay
      if (overlay) overlay.style.display = 'flex';
      if (progressFill) progressFill.style.width = '10%';
      if (progressText) progressText.textContent = '10%';

      const bytes = new Uint8Array(await file.arrayBuffer());
      if (progressFill) progressFill.style.width = '30%';
      if (progressText) progressText.textContent = '30%';

      const meta = await loadExistingPDFMeta(bytes);
      if (progressFill) progressFill.style.width = '50%';
      if (progressText) progressText.textContent = '50%';

      setDoc({ type: 'existing', pdfBytes: bytes, pageSizes: meta.pageSizes, pages: [] });
      renderPages();
      if (progressFill) progressFill.style.width = '70%';
      if (progressText) progressText.textContent = '70%';

      try {
        const backgrounds = await renderPDFBackgrounds(bytes, meta.pageSizes);
        if (progressFill) progressFill.style.width = '90%';
        if (progressText) progressText.textContent = '90%';

        await Promise.all(state.doc.pages.map((p, idx) => applyBackgroundToFabric(p.canvas, backgrounds[idx])));
      } catch (err) { console.warn('PDF rendering failed:', err); }

      if (progressFill) progressFill.style.width = '100%';
      if (progressText) progressText.textContent = '100%';

      showSuccess(`Loaded PDF: ${file.name} (${meta.pageSizes.length} pages)`);
      updatePageInfo();
      updatePropertiesStatus();
    } catch (err) {
      showError('Failed to load PDF');
      console.error(err);
    } finally {
      e.target.value = '';
      // Hide loading overlay after a brief delay
      setTimeout(() => {
        if (overlay) overlay.style.display = 'none';
        if (progressFill) progressFill.style.width = '0%';
        if (progressText) progressText.textContent = '0%';
      }, 500);
    }
  });

  $('#file-merge').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const insertInput = await smartInputPrompt({
        title: 'Merge PDF',
        label: 'Insert at page number',
        placeholder: 'Default: end of document',
        defaultValue: String(state.doc.pageSizes.length + 1),
        description: `Current pages: ${state.doc.pageSizes.length}. Enter 1-${state.doc.pageSizes.length + 1}. Leave blank to append.`,
        validator: (val) => {
          if (!val) return null;
          const num = Number.parseInt(val, 10);
          if (Number.isNaN(num) || num < 1) return 'Enter a valid positive page number';
          if (num > state.doc.pageSizes.length + 1) return `Max allowed is ${state.doc.pageSizes.length + 1}`;
          return null;
        },
      });
      if (insertInput === null) { e.target.value = ''; return; }

      // Prompt for source pages
      const sourceRangeInput = await smartInputPrompt({
        title: 'Select Pages to Import',
        label: 'Pages from new file',
        placeholder: 'e.g., 1-3,5 (Default: all)',
        defaultValue: '',
        description: 'Leave blank to import all pages.',
        validator: (val) => {
          if (!val.trim()) return null; // Allow empty for all
          // Simple validation format check
          if (!/^[\d\s,-]+$/.test(val)) return 'Invalid format. Use numbers, commas, and hyphens.';
          return null;
        }
      });
      if (sourceRangeInput === null) { e.target.value = ''; return; }

      showProgressOverlay('Reading PDF...', 10);
      const bytes = new Uint8Array(await file.arrayBuffer());

      // Parse source indices if provided
      let sourceIndices = null;
      if (sourceRangeInput.trim()) {
        // Convert 1-based user input to 0-based indices for PDFLib
        sourceIndices = parseRange(sourceRangeInput, 99999)
          .map((i) => i - 1)
          .filter((i) => i >= 0);
      }

      // Convert 1-based insert position to 0-based index and clamp
      const insertIndex = insertInput ? Math.max(0, Math.min(state.doc.pageSizes.length, Number.parseInt(insertInput, 10) - 1)) : state.doc.pageSizes.length;
      const currentSizes = state.doc.pageSizes; // fallback sizing if base bytes missing

      const { bytes: newBytes, pageSizes } = await mergePDFs(state.doc.pdfBytes, bytes, insertIndex, currentSizes, sourceIndices);

      showProgressOverlay('Rendering merged PDF...', 50);
      const backgrounds = await renderPDFBackgrounds(newBytes, pageSizes);

      // Update state
      const newDoc = {
        type: 'existing',
        pdfBytes: newBytes,
        pageSizes: pageSizes,
        pages: []
      };
      setDoc(newDoc);

      // Initialize pages with backgrounds
      renderPages();
      // Apply backgrounds if available, otherwise leave white
      if (backgrounds && backgrounds.length) {
        await Promise.all(state.doc.pages.map((p, idx) => applyBackgroundToFabric(p.canvas, backgrounds[idx])));
      }
      // Update thumbnails after render/apply
      refreshThumbnails();

      showSuccess('PDF merged successfully');
      updatePageInfo();
      updatePropertiesStatus();
    } catch (err) {
      console.error(err);
      showError('Failed to merge PDF');
    } finally {
      e.target.value = '';
      hideProgressOverlay();
    }
  });

  bindZoomControls();

  $('#btn-theme').addEventListener('click', toggleTheme);

  // Monitor canvas area scroll to update active page based on visible page
  const canvasArea = document.getElementById('canvas-area');
  if (canvasArea) {
    canvasArea.addEventListener('scroll', () => {
      const pages = canvasArea.querySelectorAll('.page');
      if (!pages.length) return;
      // Find which page is most visible (centered)
      const areaRect = canvasArea.getBoundingClientRect();
      let mostVisible = 0;
      let maxVisibility = 0;
      pages.forEach((page, idx) => {
        const pageRect = page.getBoundingClientRect();
        const visibility = Math.max(0, Math.min(pageRect.bottom, areaRect.bottom) - Math.max(pageRect.top, areaRect.top));
        if (visibility > maxVisibility) {
          maxVisibility = visibility;
          mostVisible = idx;
        }
      });
      if (mostVisible !== state.activePageIndex) {
        setActivePage(mostVisible);
      }
    }, { passive: true });
  }
}

function bindShortcuts() {
  document.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    const key = e.key.toLowerCase();
    const cmd = e.metaKey || e.ctrlKey;
    if (cmd && !e.shiftKey && key === 'z') {
      e.preventDefault();
      undoActive();
    }
    if (cmd && (key === 'y' || (e.shiftKey && key === 'z'))) {
      e.preventDefault();
      redoActive();
    }
  });
}

function bindZoomControls() {
  const zoomInput = $('#zoom-input');
  if (zoomInput) {
    zoomInput.addEventListener('input', (e) => {
      const val = Number(e.target.value) || 100;
      applyZoom(val / 100, { syncInput: false });
    });
    zoomInput.addEventListener('change', (e) => {
      const val = Number(e.target.value) || 100;
      applyZoom(val / 100);
    });
  }

  $('#btn-zoom-in').addEventListener('click', () => applyZoom(state.zoom + ZOOM_STEP));
  $('#btn-zoom-out').addEventListener('click', () => applyZoom(state.zoom - ZOOM_STEP));

  const fitToWidth = () => {
    const page = state.doc.pages[state.activePageIndex];
    if (!page) return;
    const areaW = $('#canvas-area').clientWidth - 32;
    const zoom = areaW / page.width;
    applyZoom(zoom);
  };

  $('#btn-zoom-fit').addEventListener('click', fitToWidth);
  $('#btn-zoom-width').addEventListener('click', fitToWidth);

  applyZoom(state.zoom);
}

function bindSidebar() {
  $('#btn-add-page').addEventListener('click', () => {
    state.doc.pageSizes.push(structuredClone(state.doc.pageSizes[state.doc.pageSizes.length - 1]));
    renderPages();
    showSuccess('Page added');
    updatePageInfo();
    refreshThumbnails();
  });
  $('#btn-delete-page').addEventListener('click', () => {
    if (state.doc.pageSizes.length <= 1) { showError('Cannot delete the last page'); return; }
    state.doc.pageSizes.splice(state.activePageIndex, 1);
    renderPages();
    showSuccess('Page deleted');
    updatePageInfo();
    refreshThumbnails();
  });
}

export function renderPages() {
  const area = $('#canvas-area');
  area.innerHTML = '';
  state.doc.pages.length = 0;
  const thumbs = $('#thumb-list');
  thumbs.innerHTML = '';
  state.doc.pageSizes.forEach((ps, i) => {
    const pageEl = createPageElement({ index: i, width: ps.width, height: ps.height });
    area.appendChild(pageEl);
    const canvas = setupPageCanvas(pageEl, ps.width, ps.height);
    canvas.setZoom(state.zoom);
    canvas.requestRenderAll();
    state.doc.pages.push({ index: i, width: ps.width, height: ps.height, canvas, history: canvas.__history });
    const th = document.createElement('li');
    th.className = 'thumb';
    th.draggable = true;
    th.dataset.index = String(i);
    th.innerHTML = `<span class="label">Page ${i + 1}</span><img alt="Page ${i + 1} preview" src="${canvas.toDataURL({ format: 'png' })}" />`;
    th.addEventListener('click', () => setActivePage(i));
    thumbs.appendChild(th);
  });
  setActivePage(Math.min(state.activePageIndex || 0, state.doc.pageSizes.length - 1));
  // Initial thumbnail render
  refreshThumbnails();
  // Update status indicator
  if (window.updatePropertiesStatus) window.updatePropertiesStatus();
}

// Export for use in other modules
if (typeof window !== 'undefined') window.updatePropertiesStatus = updatePropertiesStatus;

function setActivePage(i) {
  state.activePageIndex = i;
  document.querySelectorAll('.thumb').forEach((el) => el.classList.toggle('active', Number(el.dataset.index) === i));
  // Scroll the selected page into view in the canvas area
  const area = document.getElementById('canvas-area');
  const pageEl = area?.querySelector(`.page[aria-label="Page ${i + 1}"]`);
  if (pageEl && typeof pageEl.scrollIntoView === 'function') {
    pageEl.scrollIntoView({ behavior: 'smooth', block: 'start', inline: 'nearest' });
  }
  applyZoom(state.zoom);
  updatePageInfo();
  // Update properties status when switching pages
  if (window.updatePropertiesStatus) window.updatePropertiesStatus();
}

function refreshThumbnails() {
  const thumbs = document.querySelectorAll('#thumb-list .thumb');
  thumbs.forEach((th) => {
    const idx = Number(th.dataset.index);
    const page = state.doc.pages[idx];
    const img = th.querySelector('img');
    if (page && img) {
      img.src = page.canvas.toDataURL({ format: 'png' });
    }
  });
}

function updatePageInfo() {
  const pageInfo = document.getElementById('page-info');
  if (pageInfo && state.doc) {
    pageInfo.textContent = `Page ${state.activePageIndex + 1} of ${state.doc.pageSizes.length}`;
  }
}

async function save() {
  try {
    showProgressOverlay('Saving PDF...', 10);
    // Ensure canvases are initialized for all pages before export
    if (!state.doc?.pages || state.doc.pages.length !== state.doc.pageSizes.length) {
      renderPages();
    }
    showProgressOverlay('Preparing pages...', 35);
    const bytes = await exportFlattened();
    showProgressOverlay('Generating file...', 70);
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const timestamp = new Date().toISOString().slice(0, 19).replace(/[:.]/g, '-');
    a.download = `document-${timestamp}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
    showProgressOverlay('Done', 100);
    showSuccess('PDF saved successfully');
  } catch (e) {
    console.error(e);
    showError('Failed to save PDF');
  } finally {
    setTimeout(() => hideProgressOverlay(), 300);
  }
}

async function splitRange() {
  if (!state.doc?.pageSizes?.length) { showError('No document loaded'); return; }

  const total = state.doc.pageSizes.length;
  const input = await smartInputPrompt({
    title: 'Export Page Range',
    label: 'Pages to export',
    placeholder: 'e.g., 1-3,5',
    defaultValue: `1-${total}`,
    description: `Total pages: ${total}. Use commas for multiple ranges.`,
    validator: (val) => {
      if (!val.trim()) return 'Please enter at least one page number';
      const indices = parseRange(val, total);
      return indices.length ? null : 'No valid pages found in that range';
    },
  });

  if (input === null) return;
  const indices = parseRange(input, total);
  if (!indices.length) { showError('No valid pages selected'); return; }
  try {
    showProgressOverlay('Exporting pages...', 15);
    const bytes = await exportFlattenedRange(indices);
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = indices.length === 1 ? `page-${indices[0] + 1}.pdf` : `pages-${input.replace(/\s+/g, '')}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
    showSuccess(`Exported pages: ${input}`);
  } catch (err) {
    console.error(err);
    showError('Failed to export pages');
  } finally {
    setTimeout(() => hideProgressOverlay(), 250);
  }
}

function parseRange(str, total) {
  return Array.from(new Set(str.split(',').flatMap((part) => {
    const cleaned = part.trim();
    if (!cleaned) return [];
    if (cleaned.includes('-')) {
      const [a, b] = cleaned.split('-').map((n) => Number.parseInt(n, 10));
      if (Number.isNaN(a) || Number.isNaN(b)) return [];
      const start = Math.max(1, Math.min(a, b));
      const end = Math.min(total, Math.max(a, b));
      return Array.from({ length: end - start + 1 }, (_, i) => start - 1 + i);
    }
    const num = Number.parseInt(cleaned, 10);
    if (Number.isNaN(num)) return [];
    if (num < 1 || num > total) return [];
    return [num - 1];
  })).values()).sort((a, b) => a - b);
}

function toggleTheme() {
  const html = document.documentElement;
  const current = html.getAttribute('data-theme') || 'light';
  const next = current === 'light' ? 'dark' : 'light';
  html.setAttribute('data-theme', next);
  const icon = document.querySelector('#btn-theme .material-icons');
  if (icon) icon.textContent = next === 'dark' ? 'light_mode' : 'dark_mode';
  showInfo(`${next.charAt(0).toUpperCase() + next.slice(1)} theme activated`);
}

function renderTheme() { document.documentElement.setAttribute('data-theme', 'light'); }
function renderLang() { /* TODO: i18n hook */ }
export function setStatus(msg) { document.getElementById('status').textContent = msg; }
