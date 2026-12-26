import { WB_GRID_SIZE, type WbBounds, type WbElement, type WhiteboardDoc, type WhiteboardHistory } from "./types";

/**
 * Pure immutable whiteboard operations (S3-OPERA MEGA-F): add/move/delete,
 * snap-to-grid, bounding boxes and a bounded undo/redo history — every
 * function returns a NEW document and never mutates its input (unit-tested).
 */

let idCounter = 0;

export function createElementId(): string {
  idCounter += 1;
  return `el-${idCounter}`;
}

export function addElement(doc: WhiteboardDoc, element: WbElement): WhiteboardDoc {
  return { ...doc, elements: [...doc.elements, element] };
}

export function deleteElement(doc: WhiteboardDoc, id: string): WhiteboardDoc {
  return { ...doc, elements: doc.elements.filter((element) => element.id !== id) };
}

/** Translates any element by (dx, dy) without touching the source doc. */
export function moveElement(doc: WhiteboardDoc, id: string, dx: number, dy: number): WhiteboardDoc {
  return {
    ...doc,
    elements: doc.elements.map((element) => {
      if (element.id !== id) return element;
      if (element.kind === "stroke") {
        return { ...element, points: element.points.map((point) => ({ x: point.x + dx, y: point.y + dy })) };
      }
      if (element.kind === "line" || element.kind === "arrow") {
        return { ...element, x1: element.x1 + dx, y1: element.y1 + dy, x2: element.x2 + dx, y2: element.y2 + dy };
      }
      return { ...element, x: element.x + dx, y: element.y + dy };
    }),
  };
}

/** Edits a text element's content (used for bilingual note editing). */
export function setTextElement(doc: WhiteboardDoc, id: string, text: string): WhiteboardDoc {
  return {
    ...doc,
    elements: doc.elements.map((element) =>
      element.kind === "text" && element.id === id ? { ...element, text } : element,
    ),
  };
}

export function snap(value: number, gridSize: number = WB_GRID_SIZE): number {
  return Math.round(value / gridSize) * gridSize;
}

/** Snaps every anchor coordinate of one element onto the grid. */
export function snapElement(element: WbElement, gridSize: number = WB_GRID_SIZE): WbElement {
  if (element.kind === "stroke") {
    return { ...element, points: element.points.map((point) => ({ x: snap(point.x, gridSize), y: snap(point.y, gridSize) })) };
  }
  if (element.kind === "line" || element.kind === "arrow") {
    return { ...element, x1: snap(element.x1, gridSize), y1: snap(element.y1, gridSize), x2: snap(element.x2, gridSize), y2: snap(element.y2, gridSize) };
  }
  return { ...element, x: snap(element.x, gridSize), y: snap(element.y, gridSize) };
}

export function snapDoc(doc: WhiteboardDoc): WhiteboardDoc {
  return { ...doc, elements: doc.elements.map((element) => snapElement(element, doc.gridSize)) };
}

export function toggleGrid(doc: WhiteboardDoc): WhiteboardDoc {
  return { ...doc, grid: !doc.grid };
}

export function elementBounds(element: WbElement): WbBounds {
  if (element.kind === "stroke") {
    const xs = element.points.map((point) => point.x);
    const ys = element.points.map((point) => point.y);
    return { minX: Math.min(...xs), minY: Math.min(...ys), maxX: Math.max(...xs), maxY: Math.max(...ys) };
  }
  if (element.kind === "line" || element.kind === "arrow") {
    return {
      minX: Math.min(element.x1, element.x2), minY: Math.min(element.y1, element.y2),
      maxX: Math.max(element.x1, element.x2), maxY: Math.max(element.y1, element.y2),
    };
  }
  if (element.kind === "text") {
    return {
      minX: element.x, minY: element.y - element.fontSize,
      maxX: element.x + element.text.length * element.fontSize * 0.62, maxY: element.y + element.fontSize * 0.3,
    };
  }
  return {
    minX: element.x, minY: element.y,
    maxX: element.x + element.width, maxY: element.y + element.height,
  };
}

export function docBounds(doc: WhiteboardDoc): WbBounds {
  if (doc.elements.length === 0) return { minX: 0, minY: 0, maxX: 800, maxY: 600 };
  const boxes = doc.elements.map(elementBounds);
  return {
    minX: Math.min(...boxes.map((box) => box.minX)),
    minY: Math.min(...boxes.map((box) => box.minY)),
    maxX: Math.max(...boxes.map((box) => box.maxX)),
    maxY: Math.max(...boxes.map((box) => box.maxY)),
  };
}

/** Commits a new present state (bounded past, cleared future). */
export function commit(history: WhiteboardHistory, next: WhiteboardDoc): WhiteboardHistory {
  return { past: [...history.past, history.present].slice(-50), present: next, future: [] };
}

export function undo(history: WhiteboardHistory): WhiteboardHistory {
  if (history.past.length === 0) return history;
  const past = [...history.past];
  const present = past.pop() as WhiteboardDoc;
  return { past, present, future: [history.present, ...history.future].slice(0, 50) };
}

export function redo(history: WhiteboardHistory): WhiteboardHistory {
  if (history.future.length === 0) return history;
  const [present, ...future] = history.future;
  return { past: [...history.past, history.present].slice(-50), present, future };
}

export function initialHistory(doc: WhiteboardDoc): WhiteboardHistory {
  return { past: [], present: doc, future: [] };
}

export function emptyDoc(grid = true): WhiteboardDoc {
  return { version: 1, grid, gridSize: WB_GRID_SIZE, elements: [] };
}
