// Tools palette HTML generator and manager
import {
  createLink, removeLink, openLink,
  addTextField, addCheckbox, addRadioButton, addDropdown,
  drawConnector, drawTable, drawGrid, addWatermark,
  extractAllText, exportAsMarkdown, exportAsPlainText, exportAsJSON,
  insertPageAt, duplicatePage, deletePage, rotatePage,
  initAdvancedFeatures
} from './advanced-features.js';
import { showToast } from './toast.js';
import { state } from './state.js';

export function initToolsPalette() {
  // Floating panel is disabled in favor of main properties panel integration
  // createToolsPaletteUI(); 
  initAdvancedFeatures();
  bindToolsEvents();
}

function bindToolsEvents() {
  // Listen for clicks on any element with data-action attribute
  document.body.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (btn) {
      handleToolAction({ currentTarget: btn });
    }
  });
}

async function handleToolAction(e) {
  const action = e.currentTarget.dataset.action;

  switch (action) {
    case 'createLink':
      createLink();
      break;
    case 'removeLink':
      removeLink();
      break;
    case 'openLink':
      openLink();
      break;
    case 'showBookmarks':
      showBookmarkDialog();
      break;
    case 'addTextField':
      addTextField();
      break;
    case 'addCheckbox':
      addCheckbox();
      break;
    case 'addRadioButton':
      addRadioButton();
      break;
    case 'addDropdown':
      addDropdown();
      break;
    case 'drawConnector':
      drawConnector();
      break;
    case 'drawTable':
      showTableDialog();
      break;
    case 'drawGrid':
      showGridDialog();
      break;
    case 'addWatermark':
      showWatermarkDialog();
      break;
    case 'insertPage':
      insertPageAt(state.activePageIndex + 1);
      break;
    case 'duplicatePage':
      duplicatePage(state.activePageIndex);
      break;
    case 'deletePage':
      deletePage(state.activePageIndex);
      break;
    case 'rotatePage':
      rotatePage(state.activePageIndex);
      break;
    case 'showSearch':
      showSearchDialog();
      break;
    case 'buildIndex':
      buildDocumentIndex();
      break;
    case 'exportMarkdown':
      await exportAsMarkdown();
      break;
    case 'exportText':
      await exportAsPlainText();
      break;
    case 'exportJSON':
      exportAsJSON();
      break;
  }
}

function showBookmarkDialog() {
  const modal = createModal('Bookmarks', `
    <div id="bookmarks-list" style="max-height: 300px; overflow-y: auto; margin-bottom: 15px;"></div>
    <input type="text" id="bookmark-title" placeholder="Bookmark title" style="width: 100%; padding: 8px; margin-bottom: 10px; border: 1px solid #ccc; border-radius: 4px;" />
    <div style="display: flex; gap: 10px;">
      <button class="btn btn-primary" id="add-bookmark-btn">Add Bookmark</button>
      <button class="btn btn-secondary" id="close-bookmark-btn">Close</button>
    </div>
  `);

  document.getElementById('add-bookmark-btn').addEventListener('click', () => {
    const title = document.getElementById('bookmark-title').value;
    if (title) {
      window.bookmarkManager.addBookmark(title, state.activePageIndex);
      document.getElementById('bookmark-title').value = '';
    }
  });

  document.getElementById('close-bookmark-btn').addEventListener('click', () => {
    modal.remove();
  });

  window.bookmarkManager.render();
}

function showTableDialog() {
  const rows = prompt('Number of rows:', '3');
  const cols = prompt('Number of columns:', '3');
  if (rows && cols) {
    drawTable(parseInt(rows), parseInt(cols));
  }
}

function showGridDialog() {
  const rows = prompt('Number of rows:', '5');
  const cols = prompt('Number of columns:', '5');
  const size = prompt('Cell size (pixels):', '50');
  if (rows && cols && size) {
    drawGrid(parseInt(rows), parseInt(cols), parseInt(size));
  }
}

function showWatermarkDialog() {
  const text = prompt('Watermark text:', 'DRAFT');
  if (text) {
    addWatermark(text);
  }
}

function showSearchDialog() {
  const modal = createModal('Find & Replace', `
    <input type="text" id="search-query" placeholder="Search text..." style="width: 100%; padding: 8px; margin-bottom: 10px; border: 1px solid #ccc; border-radius: 4px;" />
    <div id="search-results" style="max-height: 200px; overflow-y: auto; margin-bottom: 15px; border: 1px solid #eee; padding: 10px; border-radius: 4px;"></div>
    <div style="display: flex; gap: 10px;">
      <button class="btn btn-primary" id="search-btn">Search</button>
      <button class="btn btn-secondary" id="close-search-btn">Close</button>
    </div>
  `);

  document.getElementById('search-btn').addEventListener('click', () => {
    const query = document.getElementById('search-query').value;
    if (query) {
      const results = window.contentIndex.globalSearch(query);
      const resultsDiv = document.getElementById('search-results');
      resultsDiv.innerHTML = Object.entries(results)
        .map(([page, items]) => `
          <div style="margin-bottom: 10px;">
            <strong>${page}</strong>
            <ul style="margin: 5px 0;">
              ${items.map(item => `<li>${item.match}</li>`).join('')}
            </ul>
          </div>
        `)
        .join('');
    }
  });

  document.getElementById('close-search-btn').addEventListener('click', () => {
    modal.remove();
  });
}

function buildDocumentIndex() {
  const index = [];
  state.doc?.pages.forEach((page, idx) => {
    const content = window.contentIndex.buildIndex(page.canvas);
    index.push({ page: idx + 1, content });
  });
  showToast(`Document indexed: ${index.length} pages`, 'success');
}

function createModal(title, content) {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h2>${title}</h2>
        <button class="modal-close" aria-label="Close">&times;</button>
      </div>
      <div class="modal-body">
        ${content}
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  modal.querySelector('.modal-close').addEventListener('click', () => modal.remove());
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });

  return modal;
}

function addPaletteStyles() {
  const style = document.createElement('style');
  style.textContent = `
    .tools-palette-panel {
      position: fixed;
      right: 0;
      top: 80px;
      width: 280px;
      max-height: calc(100vh - 100px);
      background: var(--bg);
      border-left: 1px solid var(--border);
      box-shadow: var(--shadow-lg);
      z-index: 100;
      overflow-y: auto;
      transition: transform 0.3s ease;
    }

    .tools-palette-panel.collapsed {
      transform: translateX(100%);
    }

    .palette-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 15px;
      border-bottom: 1px solid var(--border-light);
      position: sticky;
      top: 0;
      background: var(--bg);
      z-index: 101;
    }

    .palette-header h3 {
      margin: 0;
      font-size: 14px;
      font-weight: 600;
    }

    .palette-toggle {
      background: none;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--text);
      padding: 4px;
    }

    .palette-content {
      padding: 10px;
    }

    .tool-category {
      margin-bottom: 15px;
      border: 1px solid var(--border-light);
      border-radius: var(--radius-md);
      overflow: hidden;
    }

    .category-header {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px;
      background: var(--bg-secondary);
      border-bottom: 1px solid var(--border-light);
      font-size: 12px;
      font-weight: 600;
      color: var(--text-muted);
    }

    .category-header .material-icons {
      font-size: 16px;
    }

    .tool-buttons {
      display: flex;
      flex-direction: column;
      gap: 5px;
      padding: 8px;
    }

    .tool-mini-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      background: var(--bg);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-sm);
      cursor: pointer;
      font-size: 12px;
      color: var(--text);
      transition: all 0.2s;
    }

    .tool-mini-btn:hover {
      background: var(--bg-secondary);
      border-color: var(--accent);
      color: var(--accent);
    }

    .tool-mini-btn .material-icons {
      font-size: 16px;
    }

    @media (max-width: 1024px) {
      .tools-palette-panel {
        width: 250px;
      }
    }

    @media (max-width: 768px) {
      .tools-palette-panel {
        width: 100%;
        right: -100%;
        top: auto;
        bottom: 0;
        border-left: none;
        border-top: 1px solid var(--border);
        max-height: 60vh;
      }

      .tools-palette-panel.collapsed {
        transform: translateY(100%);
      }
    }
  `;
  document.head.appendChild(style);
}
