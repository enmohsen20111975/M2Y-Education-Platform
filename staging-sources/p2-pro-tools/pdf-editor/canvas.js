import { state } from './state.js';
import { currentToolState } from './properties.js';
import { getCurrentToolSettings } from './properties.js';
import { listenToSelection } from './properties.js';

// Create a page element and canvas container
export function createPageElement({ index, width, height }) {
  const el = document.createElement('div');
  el.className = 'page';
  el.style.width = width + 'px';
  el.style.height = height + 'px';
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', `Page ${index + 1}`);

  const label = document.createElement('div');
  label.className = 'page-label';
  label.textContent = `Page ${index + 1}`;
  el.appendChild(label);

  const canvasEl = document.createElement('canvas');
  canvasEl.width = width;
  canvasEl.height = height;
  el.appendChild(canvasEl);
  return el;
}

export function setupPageCanvas(pageEl, width, height) {
  const canvasEl = pageEl.querySelector('canvas');
  const canvas = new fabric.Canvas(canvasEl, {
    width,
    height,
    backgroundColor: '#ffffff',
    selection: true,
    preserveObjectStacking: true,
  });

  // Track history with undo/redo helpers
  const history = { stack: [], position: -1, isRestoring: false };
  canvas.__history = history;

  const pushHistory = () => {
    if (history.isRestoring) return;
    const json = canvas.toJSON(['name', 'layer', 'meta']);
    if (history.position < history.stack.length - 1) {
      history.stack = history.stack.slice(0, history.position + 1);
    }
    history.stack.push(json);
    history.position = history.stack.length - 1;
  };

  const restoreFromHistory = () => {
    if (history.position < 0 || history.position >= history.stack.length) return;
    history.isRestoring = true;
    canvas.loadFromJSON(history.stack[history.position], () => {
      history.isRestoring = false;
      canvas.requestRenderAll();
    });
  };

  canvas.undo = () => {
    if (history.position <= 0) return;
    history.position -= 1;
    restoreFromHistory();
  };

  canvas.redo = () => {
    if (history.position >= history.stack.length - 1) return;
    history.position += 1;
    restoreFromHistory();
  };

  canvas.saveHistorySnapshot = pushHistory;

  canvas.on('object:added', pushHistory);
  canvas.on('object:modified', pushHistory);
  canvas.on('object:removed', pushHistory);

  // Simple tool system
  let currentTool = 'select';
  canvas.on('tool:change', (e) => {
    currentTool = e.tool;
    currentToolState.tool = e.tool;
  });
  
  // Always enable selection mode by default; drawing tools will override
  canvas.selection = true;
  canvas.isDrawingMode = false;
  
  // Listen to selection changes
  listenToSelection(canvas);

  // Drawing handlers
  let isDown = false;
  let start;
  let temp;
  
  canvas.on('mouse:down', (opt) => {
    isDown = true;
    const p = canvas.getPointer(opt.e);
    start = p;
    const settings = getCurrentToolSettings();
    
    switch (currentTool) {
      case 'rect':
        temp = new fabric.Rect({ left: p.x, top: p.y, width: 1, height: 1, fill: settings.fillColor === '#ffffff' ? 'rgba(0,0,0,0.05)' : settings.fillColor, stroke: settings.strokeColor, strokeWidth: settings.strokeWidth, opacity: settings.opacity });
        canvas.add(temp);
        break;
      case 'circle':
        temp = new fabric.Circle({ left: p.x, top: p.y, radius: 1, fill: settings.fillColor === '#ffffff' ? 'rgba(0,0,0,0.05)' : settings.fillColor, stroke: settings.strokeColor, strokeWidth: settings.strokeWidth, opacity: settings.opacity, originX: 'center', originY: 'center' });
        canvas.add(temp);
        break;
      case 'line':
        temp = new fabric.Line([p.x, p.y, p.x, p.y], { stroke: settings.strokeColor, strokeWidth: settings.strokeWidth, opacity: settings.opacity });
        canvas.add(temp);
        break;
      case 'arrow': {
        const line = new fabric.Line([p.x, p.y, p.x, p.y], { stroke: settings.strokeColor, strokeWidth: settings.strokeWidth, strokeLineCap: 'round', opacity: settings.opacity });
        const head = new fabric.Triangle({ width: 12, height: 14, fill: settings.strokeColor, left: p.x, top: p.y, originX: 'center', originY: 'center', angle: 90, opacity: settings.opacity });
        temp = { line, head };
        canvas.add(line);
        canvas.add(head);
        break;
      }
      case 'pen':
        canvas.isDrawingMode = true;
        canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
        canvas.freeDrawingBrush.color = settings.strokeColor;
        canvas.freeDrawingBrush.width = settings.strokeWidth;
        break;
      case 'text': {
        const tb = new fabric.Textbox('Text', { left: p.x, top: p.y, fontSize: settings.fontSize, fill: settings.strokeColor, fontFamily: settings.fontFamily, fontWeight: settings.textBold ? 'bold' : 'normal', fontStyle: settings.textItalic ? 'italic' : 'normal', underline: settings.textUnderline });
        canvas.add(tb);
        canvas.setActiveObject(tb);
        tb.enterEditing();
        break;
      }
      case 'redact':
        temp = new fabric.Rect({ left: p.x, top: p.y, width: 1, height: 1, fill: '#000' });
        canvas.add(temp);
        break;
      case 'highlight':
        temp = new fabric.Rect({ left: p.x, top: p.y, width: 1, height: 1, fill: 'rgba(255, 235, 59, 0.35)', stroke: 'rgba(255, 193, 7, 0.6)', strokeWidth: 1, opacity: settings.opacity });
        canvas.add(temp);
        break;
      case 'underline':
        temp = new fabric.Line([p.x, p.y, p.x, p.y], { stroke: settings.strokeColor, strokeWidth: settings.strokeWidth, strokeLineCap: 'round', opacity: settings.opacity });
        canvas.add(temp);
        break;
      case 'strikeout':
        temp = new fabric.Line([p.x, p.y, p.x, p.y], { stroke: settings.strokeColor, strokeWidth: settings.strokeWidth, strokeLineCap: 'round', opacity: settings.opacity });
        canvas.add(temp);
        break;
      case 'note': {
        const note = new fabric.Textbox('Note', { left: p.x, top: p.y, fontSize: settings.fontSize, fill: '#3d3a2a', backgroundColor: '#fff3cd', padding: 6, width: 160, borderColor: '#f6c343', strokeWidth: 0, cornerColor: '#f0ad4e', fontFamily: settings.fontFamily });
        canvas.add(note);
        canvas.setActiveObject(note);
        note.enterEditing();
        temp = note;
        break;
      }
      case 'signature': {
        const input = document.getElementById('signature-file');
        if (!input) { console.warn('Signature file input not found'); break; }

        // Attach a one-time change handler to place the image at click position
        const placeSignature = (file) => {
          if (!file) return;
          const url = URL.createObjectURL(file);
          fabric.Image.fromURL(url, (img) => {
            URL.revokeObjectURL(url);
            if (!img) return;
            img.set({ left: p.x, top: p.y, originX: 'center', originY: 'center', scaleX: 0.5, scaleY: 0.5 });
            canvas.add(img);
            canvas.setActiveObject(img);
            canvas.requestRenderAll();
          });
        };

        const handler = (e) => {
          const file = e.target.files?.[0];
          placeSignature(file);
          input.value = '';
          input.removeEventListener('change', handler);
        };

        input.addEventListener('change', handler);
        input.click();
        // Do not proceed with drag-draw logic
        isDown = false;
        return;
      }
      case 'measure':
        temp = new fabric.Line([p.x, p.y, p.x, p.y], { stroke: settings.strokeColor, strokeWidth: settings.strokeWidth, strokeLineCap: 'round', strokeDashArray: [6, 4], meta: { measure: true }, opacity: settings.opacity });
        canvas.add(temp);
        break;
      case 'ellipse':
        temp = new fabric.Ellipse({ left: p.x, top: p.y, rx: 1, ry: 1, fill: settings.fillColor === '#ffffff' ? 'rgba(0,0,0,0.05)' : settings.fillColor, stroke: settings.strokeColor, strokeWidth: settings.strokeWidth, opacity: settings.opacity, originX: 'center', originY: 'center' });
        canvas.add(temp);
        break;
      case 'triangle':
        temp = new fabric.Triangle({ left: p.x, top: p.y, width: 1, height: 1, fill: settings.fillColor === '#ffffff' ? 'rgba(0,0,0,0.05)' : settings.fillColor, stroke: settings.strokeColor, strokeWidth: settings.strokeWidth, opacity: settings.opacity });
        canvas.add(temp);
        break;
      case 'polygon':
        temp = new fabric.Polygon([{x: 0, y: -50}, {x: 50, y: 0}, {x: 0, y: 50}, {x: -50, y: 0}], { left: p.x, top: p.y, fill: settings.fillColor === '#ffffff' ? 'rgba(0,0,0,0.05)' : settings.fillColor, stroke: settings.strokeColor, strokeWidth: settings.strokeWidth, opacity: settings.opacity, scaleX: 0.1, scaleY: 0.1 });
        canvas.add(temp);
        break;
      case 'star': {
        const points = [];
        const spikes = 5;
        const outerRadius = 50;
        const innerRadius = 25;
        for (let i = 0; i < spikes * 2; i++) {
          const radius = i % 2 === 0 ? outerRadius : innerRadius;
          const angle = (Math.PI * i) / spikes;
          points.push({ x: Math.cos(angle) * radius, y: Math.sin(angle) * radius });
        }
        temp = new fabric.Polygon(points, { left: p.x, top: p.y, fill: settings.fillColor === '#ffffff' ? 'rgba(0,0,0,0.05)' : settings.fillColor, stroke: settings.strokeColor, strokeWidth: settings.strokeWidth, opacity: settings.opacity, scaleX: 0.1, scaleY: 0.1 });
        canvas.add(temp);
        break;
      }
      default:
        break;
    }
  });
  canvas.on('mouse:move', (opt) => {
    if (!isDown) return; const p = canvas.getPointer(opt.e);
    switch (currentTool) {
      case 'rect': temp.set({ left: Math.min(start.x, p.x), top: Math.min(start.y, p.y), width: Math.abs(p.x - start.x), height: Math.abs(p.y - start.y) }); canvas.requestRenderAll(); break;
      case 'circle': temp.set({ radius: Math.hypot(p.x - start.x, p.y - start.y) / 2, left: (p.x + start.x) / 2, top: (p.y + start.y) / 2 }); canvas.requestRenderAll(); break;
      case 'ellipse': {
        const rx = Math.abs(p.x - start.x) / 2;
        const ry = Math.abs(p.y - start.y) / 2;
        temp.set({ rx: rx, ry: ry, left: (p.x + start.x) / 2, top: (p.y + start.y) / 2 });
        canvas.requestRenderAll();
        break;
      }
      case 'triangle': temp.set({ left: Math.min(start.x, p.x), top: Math.min(start.y, p.y), width: Math.abs(p.x - start.x), height: Math.abs(p.y - start.y) }); canvas.requestRenderAll(); break;
      case 'polygon':
      case 'star': {
        const scale = Math.hypot(p.x - start.x, p.y - start.y) / 100;
        temp.set({ scaleX: scale, scaleY: scale });
        canvas.requestRenderAll();
        break;
      }
      case 'line': temp.set({ x2: p.x, y2: p.y }); canvas.requestRenderAll(); break;
      case 'arrow': {
        const line = temp?.line; const head = temp?.head;
        if (!line || !head) break;
        line.set({ x2: p.x, y2: p.y });
        const angle = (Math.atan2(p.y - start.y, p.x - start.x) * 180) / Math.PI;
        head.set({ left: p.x, top: p.y, angle: angle + 90 });
        canvas.requestRenderAll();
        break;
      }
      case 'highlight': temp.set({ left: Math.min(start.x, p.x), top: Math.min(start.y, p.y), width: Math.abs(p.x - start.x), height: Math.abs(p.y - start.y) }); canvas.requestRenderAll(); break;
      case 'redact': temp.set({ left: Math.min(start.x, p.x), top: Math.min(start.y, p.y), width: Math.abs(p.x - start.x), height: Math.abs(p.y - start.y) }); canvas.requestRenderAll(); break;
      case 'underline': temp.set({ x2: p.x, y2: start.y }); canvas.requestRenderAll(); break;
      case 'strikeout': temp.set({ x2: p.x, y2: start.y }); canvas.requestRenderAll(); break;
      case 'measure': temp.set({ x2: p.x, y2: p.y }); canvas.requestRenderAll(); break;
      default: break;
    }
  });
  canvas.on('mouse:up', () => {
    if (currentTool === 'arrow' && temp && temp.line && temp.head) {
      const group = new fabric.Group([temp.line, temp.head], { hasRotatingPoint: true, lockScalingFlip: true });
      canvas.remove(temp.line);
      canvas.remove(temp.head);
      canvas.add(group);
      temp = null;
    }
    if (currentTool === 'measure' && temp && temp.x1 !== undefined) {
      const len = Math.hypot(temp.x2 - temp.x1, temp.y2 - temp.y1);
      const midX = (temp.x1 + temp.x2) / 2;
      const midY = (temp.y1 + temp.y2) / 2;
      const label = new fabric.Text(`${Math.round(len)} px`, { left: midX, top: midY - 14, fontSize: 12, fill: '#0d6efd', originX: 'center', originY: 'center' });
      const group = new fabric.Group([temp, label], { hasRotatingPoint: true, lockScalingFlip: true });
      canvas.remove(temp);
      canvas.add(group);
      temp = null;
    }
    isDown = false;
    canvas.isDrawingMode = false;
    // Always restore selection mode after drawing
    canvas.selection = true;
  });

  // Image insertion via paste
  window.addEventListener('paste', async (e) => {
    const item = Array.from(e.clipboardData?.items || []).find((i) => i.type.startsWith('image/'));
    if (!item) return;
    const file = item.getAsFile(); const url = URL.createObjectURL(file);
    fabric.Image.fromURL(url, (img) => { img.set({ left: width/4, top: height/4, scaleX: 0.5, scaleY: 0.5 }); canvas.add(img); URL.revokeObjectURL(url); });
  });

  // Export helper
  canvas.toPNG = () => canvas.toDataURL({ format: 'png', multiplier: 1 });

  // Capture initial state for undo/redo
  if (canvas.saveHistorySnapshot) {
    canvas.saveHistorySnapshot();
  }

  return canvas;
}
