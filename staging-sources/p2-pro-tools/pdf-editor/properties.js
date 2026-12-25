// Properties panel management for live object editing
import { state, getActiveCanvas } from './state.js';

// Global tool state accessible to canvas.js
export let currentToolState = {
  tool: 'select',
  strokeColor: '#222222',
  fillColor: '#ffffff',
  strokeWidth: 2,
  opacity: 1,
  fontFamily: 'Arial',
  fontSize: 16,
  textBold: false,
  textItalic: false,
  textUnderline: false,
};

export function initProperties() {
  bindToolButtons();
  bindColorControls();
  bindStrokeAndOpacity();
  bindObjectActions();
  bindZoomDisplay();
  bindAdvancedControls();
  bindPropertyTabs();
  bindAdvancedTools();
  bindAdvancedPanelToggle();
  bindPropertiesPanelButton();
  updatePropertiesStatus();
}

export function getCurrentToolSettings() {
  return currentToolState;
}

function bindToolButtons() {
  // Find all tool buttons - use the actual class in HTML which is .tool-btn-wide
  const toolButtons = document.querySelectorAll('.tool-btn-wide[data-tool]');
  
  console.log(`Found ${toolButtons.length} tool buttons to bind`);
  
  if (toolButtons.length === 0) {
    console.warn('WARNING: No tool buttons with data-tool attribute found!');
    console.warn('Expected selector: .tool-btn-wide[data-tool]');
    console.log('Available buttons:', document.querySelectorAll('.tool-btn-wide').length);
    return;
  }
  
  toolButtons.forEach((btn) => {
    // Skip if already bound (has listener)
    if (btn.hasAttribute('data-bound')) return;
    btn.setAttribute('data-bound', 'true');
    
    const tool = btn.getAttribute('data-tool');
    console.log(`Binding tool button: ${tool}`);
    
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      currentToolState.tool = tool;
      console.log('✓ Tool selected:', tool);

      // Update UI - mark this button as active
      document.querySelectorAll('.tool-btn-wide').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      // Fire tool change event on active canvas
      const canvas = getActiveCanvas();
      if (canvas) {
        console.log('✓ Firing tool:change on canvas for tool:', tool);
        canvas.fire('tool:change', { tool });
        canvas.isDrawingMode = tool === 'pen' || tool === 'signature';
        canvas.selection = tool === 'select';
        canvas.requestRenderAll();
      } else {
        console.warn('✗ ERROR: No active canvas to fire tool:change');
      }

      // Show/hide text properties
      const textProps = document.getElementById('text-properties');
      if (textProps) {
        textProps.style.display = tool === 'text' || tool === 'note' ? 'block' : 'none';
      }
      updatePropertiesStatus();
    });
  });
}

export function updatePropertiesStatus() {
  const statusEl = document.getElementById('properties-status');
  if (!statusEl) return;
  const pageIndex = state.activePageIndex + 1;
  const canvas = getActiveCanvas();
  const tool = currentToolState.tool;
  
  if (!state.doc) {
    statusEl.textContent = 'No document loaded';
    statusEl.style.color = '#dc3545';
  } else if (!canvas) {
    statusEl.textContent = `Page ${pageIndex}: waiting...`;
    statusEl.style.color = '#ffc107';
  } else {
    statusEl.textContent = `Page ${pageIndex} • ${tool}`;
    statusEl.style.color = '#198754';
  }
}

function bindColorControls() {
  const strokeInput = document.getElementById('stroke-color');
  const fillInput = document.getElementById('fill-color');

  strokeInput?.addEventListener('input', (e) => {
    currentToolState.strokeColor = e.target.value;
    updateColorHex(strokeInput);
    applyToSelectedObject('stroke', currentToolState.strokeColor);
  });

  fillInput?.addEventListener('input', (e) => {
    currentToolState.fillColor = e.target.value;
    updateColorHex(fillInput);
    applyToSelectedObject('fill', currentToolState.fillColor);
  });

  // Color presets
  document.querySelectorAll('.color-preset').forEach((btn) => {
    btn.addEventListener('click', () => {
      const color = btn.dataset.color;
      if (currentToolState.tool === 'text' || currentToolState.tool === 'note') {
        strokeInput.value = color;
        currentToolState.strokeColor = color;
        updateColorHex(strokeInput);
        applyToSelectedObject('fill', color);
      } else {
        strokeInput.value = color;
        currentToolState.strokeColor = color;
        updateColorHex(strokeInput);
        applyToSelectedObject('stroke', color);
      }
    });
  });

  // Color presets
  document.querySelectorAll('.color-preset').forEach((btn) => {
    btn.addEventListener('click', () => {
      const color = btn.dataset.color;
      if (currentToolState.tool === 'text' || currentToolState.tool === 'note') {
        strokeInput.value = color;
        currentToolState.strokeColor = color;
        updateColorHex(strokeInput);
        applyToSelectedObject('fill', color);
      } else {
        strokeInput.value = color;
        currentToolState.strokeColor = color;
        updateColorHex(strokeInput);
        applyToSelectedObject('stroke', color);
      }
    });
  });
}

function bindStrokeAndOpacity() {
  const strokeWidth = document.getElementById('stroke-width');
  const opacity = document.getElementById('opacity');

  strokeWidth?.addEventListener('input', (e) => {
    currentToolState.strokeWidth = Number(e.target.value);
    e.target.nextElementSibling.textContent = currentToolState.strokeWidth;
    applyToSelectedObject('strokeWidth', currentToolState.strokeWidth);
  });

  opacity?.addEventListener('input', (e) => {
    currentToolState.opacity = Number(e.target.value) / 100;
    e.target.nextElementSibling.textContent = e.target.value + '%';
    applyToSelectedObject('opacity', currentToolState.opacity);
  });
}

function bindTextControls() {
  const fontFamily = document.getElementById('font-family');
  const fontSize = document.getElementById('font-size');
  const boldBtn = document.getElementById('text-bold');
  const italicBtn = document.getElementById('text-italic');
  const underlineBtn = document.getElementById('text-underline');

  fontFamily?.addEventListener('change', (e) => {
    currentToolState.fontFamily = e.target.value;
    applyToSelectedObject('fontFamily', currentToolState.fontFamily);
  });

  fontSize?.addEventListener('input', (e) => {
    currentToolState.fontSize = Number(e.target.value);
    e.target.nextElementSibling.textContent = currentToolState.fontSize;
    applyToSelectedObject('fontSize', currentToolState.fontSize);
  });

  boldBtn?.addEventListener('click', () => {
    currentToolState.textBold = !currentToolState.textBold;
    boldBtn.classList.toggle('active', currentToolState.textBold);
    applyToSelectedObject('fontWeight', currentToolState.textBold ? 'bold' : 'normal');
  });

  italicBtn?.addEventListener('click', () => {
    currentToolState.textItalic = !currentToolState.textItalic;
    italicBtn.classList.toggle('active', currentToolState.textItalic);
    applyToSelectedObject('fontStyle', currentToolState.textItalic ? 'italic' : 'normal');
  });

  underlineBtn?.addEventListener('click', () => {
    currentToolState.textUnderline = !currentToolState.textUnderline;
    underlineBtn.classList.toggle('active', currentToolState.textUnderline);
    applyToSelectedObject('underline', currentToolState.textUnderline);
  });
}

function bindObjectActions() {
  document.getElementById('btn-delete-object')?.addEventListener('click', () => {
    const canvas = getActiveCanvas();
    const obj = canvas?.getActiveObject();
    if (obj) {
      canvas.remove(obj);
      canvas.requestRenderAll();
    }
  });

  document.getElementById('btn-duplicate-object')?.addEventListener('click', () => {
    const canvas = getActiveCanvas();
    const obj = canvas?.getActiveObject();
    if (obj) {
      obj.clone((cloned) => {
        cloned.set({ left: obj.left + 10, top: obj.top + 10 });
        canvas.add(cloned);
        canvas.setActiveObject(cloned);
        canvas.requestRenderAll();
      });
    }
  });

  document.getElementById('btn-bring-front')?.addEventListener('click', () => {
    const canvas = getActiveCanvas();
    const obj = canvas?.getActiveObject();
    if (obj) {
      canvas.bringToFront(obj);
      canvas.requestRenderAll();
    }
  });

  document.getElementById('btn-send-back')?.addEventListener('click', () => {
    const canvas = getActiveCanvas();
    const obj = canvas?.getActiveObject();
    if (obj) {
      canvas.sendToBack(obj);
      canvas.requestRenderAll();
    }
  });
}

function bindZoomDisplay() {
  const zoomInput = document.getElementById('zoom-input');
  const zoomDisplay = document.getElementById('zoom-display');
  const zoomIn = document.getElementById('btn-zoom-in');
  const zoomOut = document.getElementById('btn-zoom-out');

  zoomInput?.addEventListener('input', (e) => {
    if (zoomDisplay) zoomDisplay.textContent = e.target.value + '%';
  });

  zoomIn?.addEventListener('click', () => {
    if (zoomInput) {
      const val = Math.min(400, Number(zoomInput.value) + 25);
      zoomInput.value = val;
      zoomInput.dispatchEvent(new Event('input'));
      zoomInput.dispatchEvent(new Event('change'));
    }
  });

  zoomOut?.addEventListener('click', () => {
    if (zoomInput) {
      const val = Math.max(25, Number(zoomInput.value) - 25);
      zoomInput.value = val;
      zoomInput.dispatchEvent(new Event('input'));
      zoomInput.dispatchEvent(new Event('change'));
    }
  });
}

function applyToSelectedObject(prop, value) {
  const canvas = getActiveCanvas();
  const obj = canvas?.getActiveObject();
  if (obj) {
    obj.set(prop, value);
    canvas.requestRenderAll();
  }
}

function updateColorHex(inputElement) {
  const hexSpan = inputElement?.nextElementSibling;
  if (hexSpan && hexSpan.classList.contains('color-hex')) {
    hexSpan.textContent = inputElement.value.toUpperCase();
  }
}

// Listen to canvas selection changes to update properties panel
export function listenToSelection(canvas) {
  canvas.on('selection:created', updatePropertiesFromSelection);
  canvas.on('selection:updated', updatePropertiesFromSelection);
  canvas.on('selection:cleared', clearProperties);
}

function updatePropertiesFromSelection(e) {
  const obj = e.selected?.[0];
  if (!obj) return;

  // Update stroke color
  if (obj.stroke) {
    currentToolState.strokeColor = obj.stroke;
    const strokeInput = document.getElementById('stroke-color');
    if (strokeInput) {
      strokeInput.value = currentToolState.strokeColor;
      updateColorHex(strokeInput);
    }
  }

  // Update fill color
  if (obj.fill) {
    currentToolState.fillColor = obj.fill;
    const fillInput = document.getElementById('fill-color');
    if (fillInput) {
      fillInput.value = currentToolState.fillColor;
      updateColorHex(fillInput);
    }
  }

  // Update stroke width
  if (obj.strokeWidth !== undefined) {
    currentToolState.strokeWidth = obj.strokeWidth;
    const strokeWidth = document.getElementById('stroke-width');
    if (strokeWidth && strokeWidth.nextElementSibling) {
      strokeWidth.value = currentToolState.strokeWidth;
      strokeWidth.nextElementSibling.textContent = currentToolState.strokeWidth;
    }
  }

  // Update opacity
  if (obj.opacity !== undefined) {
    currentToolState.opacity = obj.opacity;
    const opacity = document.getElementById('opacity');
    if (opacity && opacity.nextElementSibling) {
      opacity.value = Math.round(currentToolState.opacity * 100);
      opacity.nextElementSibling.textContent = opacity.value + '%';
    }
  }

  // Update advanced properties
  const rotation = document.getElementById('rotation');
  if (rotation && rotation.nextElementSibling && obj.angle !== undefined) {
    rotation.value = Math.round(obj.angle);
    rotation.nextElementSibling.textContent = Math.round(obj.angle) + '°';
  }

  const scaleX = document.getElementById('scale-x');
  if (scaleX && scaleX.nextElementSibling && obj.scaleX !== undefined) {
    scaleX.value = Math.round(obj.scaleX * 100);
    scaleX.nextElementSibling.textContent = Math.round(obj.scaleX * 100) + '%';
  }

  const scaleY = document.getElementById('scale-y');
  if (scaleY && scaleY.nextElementSibling && obj.scaleY !== undefined) {
    scaleY.value = Math.round(obj.scaleY * 100);
    scaleY.nextElementSibling.textContent = Math.round(obj.scaleY * 100) + '%';
  }

  const lockPosition = document.getElementById('lock-position');
  if (lockPosition) {
    lockPosition.checked = obj.lockMovementX || obj.lockMovementY || false;
  }
}

function clearProperties() {
  // Reset to defaults when nothing is selected
}

function bindAdvancedControls() {
  const rotation = document.getElementById('rotation');
  const scaleX = document.getElementById('scale-x');
  const scaleY = document.getElementById('scale-y');
  const lockAspect = document.getElementById('lock-aspect');
  const lockPosition = document.getElementById('lock-position');

  rotation?.addEventListener('input', (e) => {
    const angle = Number(e.target.value);
    e.target.nextElementSibling.textContent = angle + '°';
    applyToSelectedObject('angle', angle);
  });

  scaleX?.addEventListener('input', (e) => {
    const scale = Number(e.target.value) / 100;
    e.target.nextElementSibling.textContent = e.target.value + '%';

    const page = state.doc?.pages[state.activePageIndex];
    const obj = page?.canvas?.getActiveObject();
    if (obj) {
      obj.set('scaleX', scale);

      // If aspect ratio is locked, also update scaleY
      if (lockAspect?.checked) {
        obj.set('scaleY', scale);
        if (scaleY) {
          scaleY.value = e.target.value;
          scaleY.nextElementSibling.textContent = e.target.value + '%';
        }
      }
      page.canvas.requestRenderAll();
    }
  });

  scaleY?.addEventListener('input', (e) => {
    const scale = Number(e.target.value) / 100;
    e.target.nextElementSibling.textContent = e.target.value + '%';

    const page = state.doc?.pages[state.activePageIndex];
    const obj = page?.canvas?.getActiveObject();
    if (obj) {
      obj.set('scaleY', scale);

      // If aspect ratio is locked, also update scaleX
      if (lockAspect?.checked) {
        obj.set('scaleX', scale);
        if (scaleX) {
          scaleX.value = e.target.value;
          scaleX.nextElementSibling.textContent = e.target.value + '%';
        }
      }
      page.canvas.requestRenderAll();
    }
  });

  lockAspect?.addEventListener('change', (e) => {
    const page = state.doc?.pages[state.activePageIndex];
    const obj = page?.canvas?.getActiveObject();
    if (obj) {
      obj.set('lockUniScaling', e.target.checked);
      page.canvas.requestRenderAll();
    }
  });

  lockPosition?.addEventListener('change', (e) => {
    const page = state.doc?.pages[state.activePageIndex];
    const obj = page?.canvas?.getActiveObject();
    if (obj) {
      obj.set('lockMovementX', e.target.checked);
      obj.set('lockMovementY', e.target.checked);
      page.canvas.requestRenderAll();
    }
  });
}

function bindPropertiesPanelButton() {
  const btn = document.getElementById('btn-properties-panel');
  const panel = document.getElementById('properties-panel');
  btn?.addEventListener('click', () => {
    // Just ensure panel is visible if we were to toggle it (currently it's always visible in layout)
    if (panel) panel.focus();
  });
}

function bindAdvancedPanelToggle() {
  const toggle = document.getElementById('btn-advanced-panel');
  toggle?.addEventListener('click', () => {
    // No-op or toggle sidebar visibility if needed in future
  });
}

function bindPropertyTabs() {
  const tabs = document.querySelectorAll('.prop-tab-btn');
  const contents = document.querySelectorAll('.prop-tab-content');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;

      // Update active tab
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      // Show content
      contents.forEach(c => {
        if (c.id === `tab-${target}`) {
          c.style.display = 'block';
          c.classList.add('active');
        } else {
          c.style.display = 'none';
          c.classList.remove('active');
        }
      });

      // Re-bind tool buttons when tab changes (in case they weren't bound before)
      bindToolButtons();
    });
  });
}

function bindAdvancedTools() {
  // Handle toolbar advanced tools button - now switches to Properties tab
  const advancedToolsBtn = document.getElementById('btn-advanced-tools');
  advancedToolsBtn?.addEventListener('click', () => {
    const propTab = document.querySelector('.prop-tab-btn[data-tab="properties"]');
    if (propTab) {
      propTab.click();
    }
  });

  // Shadow effects
  const shadowBlur = document.getElementById('shadow-blur');
  const shadowOffset = document.getElementById('shadow-offset');
  const shadowColor = document.getElementById('shadow-color');

  shadowBlur?.addEventListener('input', (e) => {
    const blur = Number(e.target.value);
    e.target.nextElementSibling.textContent = blur;

    const page = state.doc?.pages[state.activePageIndex];
    const obj = page?.canvas?.getActiveObject();
    if (obj) {
      obj.set('shadow', new fabric.Shadow({
        color: shadowColor?.value || '#000000',
        blur: blur,
        offsetX: Number(shadowOffset?.value || 0),
        offsetY: Number(shadowOffset?.value || 0)
      }));
      page.canvas.requestRenderAll();
    }
  });

  shadowOffset?.addEventListener('input', (e) => {
    const offset = Number(e.target.value);
    e.target.nextElementSibling.textContent = offset;

    const page = state.doc?.pages[state.activePageIndex];
    const obj = page?.canvas?.getActiveObject();
    if (obj) {
      obj.set('shadow', new fabric.Shadow({
        color: shadowColor?.value || '#000000',
        blur: Number(shadowBlur?.value || 0),
        offsetX: offset,
        offsetY: offset
      }));
      page.canvas.requestRenderAll();
    }
  });

  shadowColor?.addEventListener('input', (e) => {
    updateColorHex(shadowColor);

    const page = state.doc?.pages[state.activePageIndex];
    const obj = page?.canvas?.getActiveObject();
    if (obj) {
      obj.set('shadow', new fabric.Shadow({
        color: e.target.value,
        blur: Number(shadowBlur?.value || 0),
        offsetX: Number(shadowOffset?.value || 0),
        offsetY: Number(shadowOffset?.value || 0)
      }));
      page.canvas.requestRenderAll();
    }
  });

  // Filters
  document.getElementById('btn-filter-grayscale')?.addEventListener('click', () => {
    applyFilter(new fabric.Image.filters.Grayscale());
  });

  document.getElementById('btn-filter-sepia')?.addEventListener('click', () => {
    applyFilter(new fabric.Image.filters.Sepia());
  });

  document.getElementById('btn-filter-invert')?.addEventListener('click', () => {
    applyFilter(new fabric.Image.filters.Invert());
  });

  document.getElementById('btn-filter-blur')?.addEventListener('click', () => {
    applyFilter(new fabric.Image.filters.Blur({ blur: 0.5 }));
  });

  // Transform buttons
  document.getElementById('btn-flip-horizontal')?.addEventListener('click', () => {
    const page = state.doc?.pages[state.activePageIndex];
    const obj = page?.canvas?.getActiveObject();
    if (obj) {
      obj.set('flipX', !obj.flipX);
      page.canvas.requestRenderAll();
    }
  });

  document.getElementById('btn-flip-vertical')?.addEventListener('click', () => {
    const page = state.doc?.pages[state.activePageIndex];
    const obj = page?.canvas?.getActiveObject();
    if (obj) {
      obj.set('flipY', !obj.flipY);
      page.canvas.requestRenderAll();
    }
  });

  document.getElementById('btn-rotate-left')?.addEventListener('click', () => {
    const page = state.doc?.pages[state.activePageIndex];
    const obj = page?.canvas?.getActiveObject();
    if (obj) {
      obj.rotate((obj.angle || 0) - 90);
      page.canvas.requestRenderAll();
    }
  });

  document.getElementById('btn-rotate-right')?.addEventListener('click', () => {
    const page = state.doc?.pages[state.activePageIndex];
    const obj = page?.canvas?.getActiveObject();
    if (obj) {
      obj.rotate((obj.angle || 0) + 90);
      page.canvas.requestRenderAll();
    }
  });
}

function applyFilter(filter) {
  const page = state.doc?.pages[state.activePageIndex];
  const obj = page?.canvas?.getActiveObject();
  if (obj && obj.filters) {
    obj.filters.push(filter);
    obj.applyFilters();
    page.canvas.requestRenderAll();
  }
}
