// Advanced PDF Editor Features
// Comprehensive toolset for professional PDF editing

import { state } from './state.js';
import { showToast } from './toast.js';
import { currentToolState } from './properties.js';

// ============================================================================
// LINK & ANNOTATION MANAGEMENT
// ============================================================================

export function createLink() {
  const page = state.doc?.pages[state.activePageIndex];
  if (!page?.canvas) {
    showToast('No page selected', 'error');
    return;
  }

  const obj = page.canvas.getActiveObject();
  if (!obj) {
    showToast('Select an object to add a link', 'error');
    return;
  }

  const url = prompt('Enter URL:', 'https://example.com');
  if (!url) return;

  obj.data = obj.data || {};
  obj.data.link = url;
  obj.strokeDashArray = [5, 5]; // Visual indicator for links
  page.canvas.renderAll();
  showToast(`Link added: ${url}`, 'success');
}

export function removeLink() {
  const page = state.doc?.pages[state.activePageIndex];
  const obj = page?.canvas?.getActiveObject();
  
  if (!obj || !obj.data?.link) {
    showToast('No link found on selected object', 'error');
    return;
  }

  delete obj.data.link;
  obj.strokeDashArray = null;
  page.canvas.renderAll();
  showToast('Link removed', 'success');
}

export function openLink() {
  const page = state.doc?.pages[state.activePageIndex];
  const obj = page?.canvas?.getActiveObject();
  
  if (!obj || !obj.data?.link) {
    showToast('No link found on selected object', 'error');
    return;
  }

  window.open(obj.data.link, '_blank');
}

// ============================================================================
// BOOKMARK & TABLE OF CONTENTS
// ============================================================================

export class BookmarkManager {
  constructor() {
    this.bookmarks = [];
  }

  addBookmark(title, pageIndex) {
    this.bookmarks.push({ title, pageIndex, id: Date.now() });
    showToast(`Bookmark added: "${title}"`, 'success');
    this.render();
  }

  removeBookmark(id) {
    this.bookmarks = this.bookmarks.filter(b => b.id !== id);
    this.render();
  }

  goToBookmark(pageIndex) {
    if (pageIndex >= 0 && pageIndex < state.doc?.pages.length) {
      state.activePageIndex = pageIndex;
      const pageBtn = document.querySelector(`[data-page-index="${pageIndex}"]`);
      pageBtn?.click();
    }
  }

  render() {
    const container = document.getElementById('bookmarks-list');
    if (!container) return;

    container.innerHTML = this.bookmarks
      .map(b => `
        <div class="bookmark-item">
          <button class="bookmark-link" data-page="${b.pageIndex}">
            📌 ${b.title} (Page ${b.pageIndex + 1})
          </button>
          <button class="bookmark-delete" data-id="${b.id}" title="Delete">×</button>
        </div>
      `)
      .join('');

    container.querySelectorAll('.bookmark-link').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.goToBookmark(parseInt(e.target.dataset.page));
      });
    });

    container.querySelectorAll('.bookmark-delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.removeBookmark(parseInt(e.target.dataset.id));
      });
    });
  }

  export() {
    return JSON.stringify(this.bookmarks);
  }

  import(json) {
    this.bookmarks = JSON.parse(json);
    this.render();
  }
}

// ============================================================================
// FORM FIELDS & INTERACTIVE ELEMENTS
// ============================================================================

export function addTextField() {
  const page = state.doc?.pages[state.activePageIndex];
  if (!page?.canvas) {
    showToast('No page selected', 'error');
    return;
  }

  const textbox = new fabric.Textbox('Enter text...', {
    left: 50,
    top: 50,
    width: 200,
    fontSize: 12,
    fontFamily: 'Arial',
    fill: '#222222',
    borderColor: '#0d6efd',
    strokeWidth: 1,
    editable: true,
  });

  textbox.data = { isFormField: true, fieldType: 'text' };
  page.canvas.add(textbox);
  page.canvas.setActiveObject(textbox);
  page.canvas.renderAll();
  showToast('Text field added', 'success');
}

export function addCheckbox() {
  const page = state.doc?.pages[state.activePageIndex];
  if (!page?.canvas) {
    showToast('No page selected', 'error');
    return;
  }

  const checkbox = new fabric.Rect({
    left: 50,
    top: 50,
    width: 20,
    height: 20,
    fill: 'white',
    stroke: '#0d6efd',
    strokeWidth: 2,
    data: { isFormField: true, fieldType: 'checkbox', checked: false },
  });

  checkbox.on('mousedown', function() {
    this.data.checked = !this.data.checked;
    this.set({ fill: this.data.checked ? '#0d6efd' : 'white' });
    page.canvas.renderAll();
  });

  page.canvas.add(checkbox);
  page.canvas.setActiveObject(checkbox);
  page.canvas.renderAll();
  showToast('Checkbox field added', 'success');
}

export function addRadioButton() {
  const page = state.doc?.pages[state.activePageIndex];
  if (!page?.canvas) {
    showToast('No page selected', 'error');
    return;
  }

  const radio = new fabric.Circle({
    left: 50,
    top: 50,
    radius: 10,
    fill: 'white',
    stroke: '#0d6efd',
    strokeWidth: 2,
    data: { isFormField: true, fieldType: 'radio', selected: false },
  });

  radio.on('mousedown', function() {
    this.data.selected = !this.data.selected;
    this.set({ fill: this.data.selected ? '#0d6efd' : 'white' });
    page.canvas.renderAll();
  });

  page.canvas.add(radio);
  page.canvas.setActiveObject(radio);
  page.canvas.renderAll();
  showToast('Radio button added', 'success');
}

export function addDropdown() {
  const page = state.doc?.pages[state.activePageIndex];
  if (!page?.canvas) {
    showToast('No page selected', 'error');
    return;
  }

  const options = prompt('Enter options (comma-separated):', 'Option 1, Option 2, Option 3');
  if (!options) return;

  const dropdown = new fabric.Text('Dropdown', {
    left: 50,
    top: 50,
    fontSize: 12,
    fontFamily: 'Arial',
    fill: '#222222',
    data: {
      isFormField: true,
      fieldType: 'dropdown',
      options: options.split(',').map(o => o.trim()),
      selectedIndex: 0,
    },
  });

  page.canvas.add(dropdown);
  page.canvas.setActiveObject(dropdown);
  page.canvas.renderAll();
  showToast('Dropdown field added', 'success');
}

// ============================================================================
// ANNOTATION LAYERS & ORGANIZATION
// ============================================================================

export class LayerManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.layers = [];
  }

  createLayer(name) {
    const layer = {
      id: Date.now(),
      name: name || `Layer ${this.layers.length + 1}`,
      objects: [],
      visible: true,
    };
    this.layers.push(layer);
    return layer;
  }

  addObjectToLayer(obj, layerId) {
    const layer = this.layers.find(l => l.id === layerId);
    if (layer) {
      layer.objects.push(obj);
      obj.layerId = layerId;
    }
  }

  toggleLayerVisibility(layerId) {
    const layer = this.layers.find(l => l.id === layerId);
    if (layer) {
      layer.visible = !layer.visible;
      layer.objects.forEach(obj => {
        obj.visible = layer.visible;
      });
      this.canvas.renderAll();
    }
  }

  deleteLayer(layerId) {
    this.layers = this.layers.filter(l => l.id !== layerId);
  }

  reorderLayers(layerId, direction) {
    const idx = this.layers.findIndex(l => l.id === layerId);
    if (idx === -1) return;

    if (direction === 'up' && idx > 0) {
      [this.layers[idx], this.layers[idx - 1]] = [this.layers[idx - 1], this.layers[idx]];
    } else if (direction === 'down' && idx < this.layers.length - 1) {
      [this.layers[idx], this.layers[idx + 1]] = [this.layers[idx + 1], this.layers[idx]];
    }
  }
}

// ============================================================================
// PAGE MANAGEMENT & NAVIGATION
// ============================================================================

export function insertPageAt(pageIndex) {
  if (!state.doc) {
    showToast('No document open', 'error');
    return;
  }

  const newPage = {
    width: 800,
    height: 600,
    canvas: null,
    pdfPage: null,
  };

  state.doc.pages.splice(pageIndex, 0, newPage);
  showToast(`Page inserted at position ${pageIndex + 1}`, 'success');
}

export function duplicatePage(pageIndex) {
  if (!state.doc?.pages[pageIndex]) {
    showToast('Invalid page index', 'error');
    return;
  }

  const originalPage = state.doc.pages[pageIndex];
  const newPage = {
    width: originalPage.width,
    height: originalPage.height,
    canvas: null,
    pdfPage: originalPage.pdfPage,
  };

  state.doc.pages.splice(pageIndex + 1, 0, newPage);
  showToast(`Page duplicated`, 'success');
}

export function deletePage(pageIndex) {
  if (!state.doc?.pages || state.doc.pages.length <= 1) {
    showToast('Cannot delete the last page', 'error');
    return;
  }

  state.doc.pages.splice(pageIndex, 1);
  state.activePageIndex = Math.max(0, pageIndex - 1);
  showToast(`Page deleted`, 'success');
}

export function reorderPages(fromIndex, toIndex) {
  if (!state.doc?.pages) return;

  const [page] = state.doc.pages.splice(fromIndex, 1);
  state.doc.pages.splice(toIndex, 0, page);
  showToast(`Page moved`, 'success');
}

export function rotatePage(pageIndex, degrees = 90) {
  const page = state.doc?.pages[pageIndex];
  if (!page?.canvas) return;

  // Swap width and height for 90/270 degree rotations
  if (degrees % 180 !== 0) {
    [page.width, page.height] = [page.height, page.width];
  }

  // Rotate all objects
  page.canvas.forEachObject((obj) => {
    obj.rotate((obj.angle || 0) + degrees);
  });

  page.canvas.renderAll();
  showToast(`Page rotated ${degrees}°`, 'success');
}

export function scalePageContent(pageIndex, scale) {
  const page = state.doc?.pages[pageIndex];
  if (!page?.canvas) return;

  page.canvas.forEachObject((obj) => {
    obj.scaleX = (obj.scaleX || 1) * scale;
    obj.scaleY = (obj.scaleY || 1) * scale;
    obj.left *= scale;
    obj.top *= scale;
  });

  page.canvas.renderAll();
  showToast(`Page scaled to ${Math.round(scale * 100)}%`, 'success');
}

// ============================================================================
// ADVANCED DRAWING TOOLS
// ============================================================================

export function drawConnector(type = 'straight') {
  // straight, curved, angled
  const page = state.doc?.pages[state.activePageIndex];
  if (!page?.canvas) {
    showToast('No page selected', 'error');
    return;
  }

  const connector = new fabric.Line([50, 50], [150, 150], {
    stroke: currentToolState.strokeColor || '#000000',
    strokeWidth: currentToolState.strokeWidth || 2,
    data: { connectorType: type },
  });

  page.canvas.add(connector);
  page.canvas.setActiveObject(connector);
  page.canvas.renderAll();
  showToast('Connector added - drag to position', 'success');
}

export function drawTable(rows, cols) {
  const page = state.doc?.pages[state.activePageIndex];
  if (!page?.canvas) {
    showToast('No page selected', 'error');
    return;
  }

  const cellWidth = 80;
  const cellHeight = 35;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const rect = new fabric.Rect({
        left: 50 + c * cellWidth,
        top: 50 + r * cellHeight,
        width: cellWidth,
        height: cellHeight,
        fill: r === 0 ? '#e8f0f7' : 'white',
        stroke: '#333333',
        strokeWidth: 1,
        data: { tableCell: true, row: r, col: c },
      });
      page.canvas.add(rect);

      // Add header text
      if (r === 0) {
        const text = new fabric.Text(`Col ${c + 1}`, {
          left: 50 + c * cellWidth + 15,
          top: 50 + r * cellHeight + 10,
          fontSize: 11,
          fontFamily: 'Arial',
          fontWeight: 'bold',
          fill: '#000000',
          selectable: false,
        });
        page.canvas.add(text);
      }
    }
  }

  page.canvas.renderAll();
  showToast(`Table ${rows}×${cols} created`, 'success');
}

export function drawGrid(rows, cols, cellSize = 50) {
  const page = state.doc?.pages[state.activePageIndex];
  if (!page?.canvas) {
    showToast('No page selected', 'error');
    return;
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const rect = new fabric.Rect({
        left: 30 + c * cellSize,
        top: 30 + r * cellSize,
        width: cellSize,
        height: cellSize,
        fill: 'transparent',
        stroke: '#dddddd',
        strokeWidth: 1,
        selectable: false,
      });
      page.canvas.add(rect);
    }
  }

  page.canvas.renderAll();
  showToast(`Grid ${rows}×${cols} (${cellSize}px) created`, 'success');
}

export function addWatermark(text) {
  const page = state.doc?.pages[state.activePageIndex];
  if (!page?.canvas) {
    showToast('No page selected', 'error');
    return;
  }

  const watermark = new fabric.Text(text.toUpperCase(), {
    left: page.canvas.width / 2 - 120,
    top: page.canvas.height / 2 - 40,
    fontSize: 56,
    fontFamily: 'Arial',
    fontWeight: 'bold',
    fill: 'rgba(200, 200, 200, 0.15)',
    angle: -45,
    evented: false,
    selectable: false,
    data: { isWatermark: true },
  });

  page.canvas.add(watermark);
  page.canvas.sendToBack(watermark);
  page.canvas.renderAll();
  showToast(`Watermark added: "${text}"`, 'success');
}

// ============================================================================
// CONTENT SEARCH & INDEXING
// ============================================================================

export class ContentIndex {
  constructor() {
    this.index = {};
  }

  buildIndex(canvas) {
    const canvasText = [];
    canvas.forEachObject((obj) => {
      if (obj.text) canvasText.push(obj.text);
      if (obj.data?.link) canvasText.push(obj.data.link);
    });
    return canvasText;
  }

  search(query, pageIndex) {
    const page = state.doc?.pages[pageIndex];
    if (!page?.canvas) return [];

    const results = [];
    const lowerQuery = query.toLowerCase();

    page.canvas.forEachObject((obj) => {
      if (obj.text?.toLowerCase().includes(lowerQuery)) {
        results.push({ type: 'text', obj, match: obj.text });
      }
      if (obj.data?.link?.toLowerCase().includes(lowerQuery)) {
        results.push({ type: 'link', obj, match: obj.data.link });
      }
    });

    return results;
  }

  globalSearch(query) {
    const allResults = {};
    state.doc?.pages.forEach((page, idx) => {
      const results = this.search(query, idx);
      if (results.length > 0) {
        allResults[`Page ${idx + 1}`] = results;
      }
    });
    return allResults;
  }

  highlightResults(results) {
    results.forEach((result) => {
      result.obj.set({ stroke: '#ffeb3b', strokeWidth: 2 });
    });
  }
}

// ============================================================================
// DOCUMENT SECURITY & PERMISSIONS
// ============================================================================

export class DocumentSecurity {
  constructor() {
    this.permissions = {
      print: true,
      edit: true,
      copy: true,
      comment: true,
    };
  }

  setPassword(password) {
    this.password = password;
    showToast('Password protection enabled', 'success');
  }

  setPermissions(perms) {
    this.permissions = { ...this.permissions, ...perms };
  }

  canEdit() {
    return this.permissions.edit;
  }

  canPrint() {
    return this.permissions.print;
  }

  canCopy() {
    return this.permissions.copy;
  }

  canComment() {
    return this.permissions.comment;
  }
}

// ============================================================================
// CONTENT EXTRACTION & EXPORT
// ============================================================================

export async function extractAllText() {
  const allText = [];

  for (let i = 0; i < state.doc?.pages.length; i++) {
    const page = state.doc.pages[i];
    const pageText = [];

    page.canvas?.forEachObject((obj) => {
      if (obj.text) pageText.push(obj.text);
    });

    allText.push({
      pageIndex: i,
      text: pageText.join('\n'),
    });
  }

  return allText;
}

export async function exportAsMarkdown() {
  try {
    const text = await extractAllText();
    if (!text || text.length === 0) {
      showToast('No content to export', 'error');
      return;
    }

    const markdown = text
      .map((page) => `## Page ${page.pageIndex + 1}\n\n${page.text}`)
      .join('\n\n---\n\n');

    downloadFile(markdown, 'document.md', 'text/markdown');
    showToast('Exported as Markdown', 'success');
  } catch (err) {
    showToast('Export failed: ' + err.message, 'error');
  }
}

export async function exportAsPlainText() {
  try {
    const text = await extractAllText();
    if (!text || text.length === 0) {
      showToast('No content to export', 'error');
      return;
    }

    const plainText = text.map((page) => `PAGE ${page.pageIndex + 1}\n${page.text}`).join('\n\n---\n\n');
    downloadFile(plainText, 'document.txt', 'text/plain');
    showToast('Exported as Text', 'success');
  } catch (err) {
    showToast('Export failed: ' + err.message, 'error');
  }
}

export function exportAsJSON() {
  try {
    const data = {
      title: state.doc?.title || 'Untitled',
      exportDate: new Date().toISOString(),
      pageCount: state.doc?.pages.length || 0,
      pages: state.doc?.pages.map((page, idx) => {
        const objects = [];
        page.canvas?.forEachObject((obj) => {
          objects.push({
            type: obj.type,
            text: obj.text || '',
            left: obj.left,
            top: obj.top,
            width: obj.width,
            height: obj.height,
            fill: obj.fill,
            stroke: obj.stroke,
          });
        });
        return { pageIndex: idx, objectCount: objects.length, objects };
      }),
    };

    downloadFile(JSON.stringify(data, null, 2), 'document.json', 'application/json');
    showToast('Exported as JSON', 'success');
  } catch (err) {
    showToast('Export failed: ' + err.message, 'error');
  }
}

function downloadFile(content, filename, mimeType) {
  try {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 100);
  } catch (err) {
    console.error('Download failed:', err);
    showToast('Download failed', 'error');
  }
}

// ============================================================================
// ANNOTATION COMMENTS & NOTES
// ============================================================================

export class CommentManager {
  constructor() {
    this.comments = [];
  }

  addComment(pageIndex, objId, text, author = 'Anonymous') {
    const comment = {
      id: Date.now(),
      pageIndex,
      objId,
      text,
      author,
      timestamp: new Date().toISOString(),
      replies: [],
    };
    this.comments.push(comment);
    return comment;
  }

  replyToComment(commentId, text, author = 'Anonymous') {
    const comment = this.comments.find((c) => c.id === commentId);
    if (comment) {
      comment.replies.push({
        id: Date.now(),
        text,
        author,
        timestamp: new Date().toISOString(),
      });
    }
  }

  getCommentsForPage(pageIndex) {
    return this.comments.filter((c) => c.pageIndex === pageIndex);
  }

  deleteComment(commentId) {
    this.comments = this.comments.filter((c) => c.id !== commentId);
  }
}

// ============================================================================
// INITIALIZATION
// ============================================================================

export function initAdvancedFeatures() {
  // Create global instances
  window.bookmarkManager = new BookmarkManager();
  window.contentIndex = new ContentIndex();
  window.documentSecurity = new DocumentSecurity();
  window.commentManager = new CommentManager();

  console.log('Advanced features initialized');
}
