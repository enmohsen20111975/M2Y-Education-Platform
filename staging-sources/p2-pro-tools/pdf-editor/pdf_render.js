// Render existing PDF pages using pdf.js and set as Fabric canvas backgrounds.
// This module is optional; it requires pdf.js loaded via CDN.

export async function renderPDFBackgrounds(bytes, pageSizes) {
  const pdfjsLib = window['pdfjs-dist/build/pdf'];
  if (!pdfjsLib) {
    console.warn('pdf.js not available; skipping page rendering.');
    return [];
  }
  // Configure worker
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

  console.log('Starting PDF rendering for', pageSizes.length, 'pages');
  const loadingTask = pdfjsLib.getDocument({ data: bytes });
  const pdf = await loadingTask.promise;
  console.log('PDF loaded successfully, numPages:', pdf.numPages);

  const urls = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const ps = pageSizes[i - 1];
    const viewport = page.getViewport({ scale: 1 });
    
    console.log(`Rendering page ${i}: viewport size ${viewport.width}x${viewport.height}, target size ${ps.width}x${ps.height}`);

    // Normalize to target page size; pdf.js units are CSS pixels at scale=1.
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(ps.width);
    canvas.height = Math.round(ps.height);
    const ctx = canvas.getContext('2d');
    
    // Fill with white background first
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const scale = Math.min(ps.width / viewport.width, ps.height / viewport.height);
    const renderContext = {
      canvasContext: ctx,
      viewport: page.getViewport({ scale: scale }),
      intent: 'display',
      enableWebGL: false,
    };
    await page.render(renderContext).promise;
    const dataUrl = canvas.toDataURL('image/png');
    urls.push(dataUrl);
    console.log(`Page ${i} rendered successfully, dataUrl length:`, dataUrl.length);
  }
  console.log('All pages rendered successfully');
  return urls;
}

export function applyBackgroundToFabric(canvas, dataUrl) {
  return new Promise((resolve) => {
    if (!dataUrl) {
      console.warn('No dataUrl provided for background');
      return resolve();
    }
    
    fabric.Image.fromURL(dataUrl, (img) => {
      if (!img) {
        console.error('Failed to load background image');
        return resolve();
      }
      
      // Scale the image to fit the canvas
      const scaleX = canvas.width / img.width;
      const scaleY = canvas.height / img.height;
      
      canvas.setBackgroundImage(img, () => { 
        canvas.requestRenderAll(); 
        console.log('Background applied to canvas');
        if (typeof canvas.saveHistorySnapshot === 'function') {
          canvas.saveHistorySnapshot();
        }
        resolve(); 
      }, { 
        originX: 'left', 
        originY: 'top', 
        left: 0, 
        top: 0, 
        scaleX: scaleX, 
        scaleY: scaleY 
      });
    }, { crossOrigin: 'anonymous' });
  });
}
