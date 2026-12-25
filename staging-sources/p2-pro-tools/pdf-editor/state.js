// Global app state. Minimal and explicit to avoid complexity.
export const state = {
  doc: null, // { type: 'blank'|'existing', pdfBytes?: Uint8Array, pageSizes: Array<{width:number,height:number}>, pages: Array<Page> }
  activePageIndex: 0,
  zoom: 1,
  theme: 'light',
  lang: 'en',
};

export function createBlankDoc({ width = 612, height = 792, pages = 1 } = {}) {
  const pageSizes = Array.from({ length: pages }, () => ({ width, height }));
  return {
    type: 'blank',
    pageSizes,
    pages: [],
  };
}

export function setDoc(doc) {
  state.doc = doc;
  state.activePageIndex = 0;
}

export function setZoom(z) {
  state.zoom = z;
}

export function setTheme(t) {
  state.theme = t;
}

export function setLang(l) {
  state.lang = l;
}

export function getActiveCanvas() {
  const page = state.doc?.pages?.[state.activePageIndex];
  return page?.canvas || null;
}

// Page model binds to a Fabric canvas instance
export class Page {
  constructor({ index, width, height, canvas }) {
    this.index = index;
    this.width = width;
    this.height = height;
    this.canvas = canvas; // fabric.Canvas
    this.history = new History();
  }
}

// Simple history stack per page based on fabric JSON
class History {
  constructor() {
    this.stack = [];
    this.position = -1;
  }
  push(canvas) {
    const json = canvas.toJSON(['name', 'layer', 'meta']);
    // truncate future
    if (this.position < this.stack.length - 1) {
      this.stack = this.stack.slice(0, this.position + 1);
    }
    this.stack.push(json);
    this.position = this.stack.length - 1;
  }
  canUndo() { return this.position > 0; }
  canRedo() { return this.position < this.stack.length - 1; }
  undo(canvas) {
    if (!this.canUndo()) return;
    this.position -= 1;
    canvas.loadFromJSON(this.stack[this.position], () => canvas.requestRenderAll());
  }
  redo(canvas) {
    if (!this.canRedo()) return;
    this.position += 1;
    canvas.loadFromJSON(this.stack[this.position], () => canvas.requestRenderAll());
  }
}
