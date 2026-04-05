/**
 * Drawing / Annotation layer for the dental chart
 * Supports: pencil, circle, cross (X), line, eraser
 */
const DrawingLayer = (() => {
  let canvas, ctx;
  let isDrawing = false;
  let currentTool = 'pointer';
  let currentColor = '#2563eb';
  let currentSize = 3;
  let strokes = []; // array of stroke objects for undo
  let currentStroke = null;
  let startPoint = null;

  function init(canvasEl) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d');
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    canvas.addEventListener('mousedown', onStart);
    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('mouseup', onEnd);
    canvas.addEventListener('mouseleave', onEnd);

    // Touch support
    canvas.addEventListener('touchstart', e => { e.preventDefault(); onStart(touchToMouse(e)); }, { passive: false });
    canvas.addEventListener('touchmove', e => { e.preventDefault(); onMove(touchToMouse(e)); }, { passive: false });
    canvas.addEventListener('touchend', e => { e.preventDefault(); onEnd(touchToMouse(e)); }, { passive: false });
  }

  function touchToMouse(e) {
    const touch = e.touches[0] || e.changedTouches[0];
    return { clientX: touch.clientX, clientY: touch.clientY, target: e.target };
  }

  function resizeCanvas() {
    const container = canvas.parentElement;
    const svg = container.querySelector('svg');
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    redraw();
  }

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }

  function onStart(e) {
    if (currentTool === 'pointer') return;
    isDrawing = true;
    const pos = getPos(e);
    startPoint = pos;

    if (currentTool === 'pencil') {
      currentStroke = {
        type: 'pencil',
        color: currentColor,
        size: currentSize,
        points: [pos],
      };
    } else if (currentTool === 'eraser') {
      eraseAt(pos);
    }
  }

  function onMove(e) {
    if (!isDrawing) return;
    const pos = getPos(e);

    if (currentTool === 'pencil' && currentStroke) {
      currentStroke.points.push(pos);
      redraw();
      drawStroke(currentStroke);
    } else if (currentTool === 'eraser') {
      eraseAt(pos);
    } else if (['circle', 'cross', 'line'].includes(currentTool)) {
      // Preview
      redraw();
      previewShape(startPoint, pos);
    }
  }

  function onEnd(e) {
    if (!isDrawing) return;
    isDrawing = false;
    const pos = getPos(e);

    if (currentTool === 'pencil' && currentStroke) {
      strokes.push(currentStroke);
      currentStroke = null;
    } else if (currentTool === 'circle' && startPoint) {
      const r = Math.hypot(pos.x - startPoint.x, pos.y - startPoint.y);
      if (r > 3) {
        strokes.push({
          type: 'circle',
          color: currentColor,
          size: currentSize,
          cx: startPoint.x,
          cy: startPoint.y,
          r: r,
        });
      }
    } else if (currentTool === 'cross' && startPoint) {
      const size = Math.max(Math.abs(pos.x - startPoint.x), Math.abs(pos.y - startPoint.y));
      if (size > 3) {
        strokes.push({
          type: 'cross',
          color: currentColor,
          size: currentSize,
          cx: (startPoint.x + pos.x) / 2,
          cy: (startPoint.y + pos.y) / 2,
          extent: size / 2,
        });
      }
    } else if (currentTool === 'line' && startPoint) {
      const dist = Math.hypot(pos.x - startPoint.x, pos.y - startPoint.y);
      if (dist > 3) {
        strokes.push({
          type: 'line',
          color: currentColor,
          size: currentSize,
          x1: startPoint.x,
          y1: startPoint.y,
          x2: pos.x,
          y2: pos.y,
        });
      }
    }

    startPoint = null;
    redraw();
  }

  function previewShape(from, to) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = currentColor;
    ctx.lineWidth = currentSize;

    if (currentTool === 'circle') {
      const r = Math.hypot(to.x - from.x, to.y - from.y);
      ctx.beginPath();
      ctx.arc(from.x, from.y, r, 0, Math.PI * 2);
      ctx.stroke();
    } else if (currentTool === 'cross') {
      const cx = (from.x + to.x) / 2;
      const cy = (from.y + to.y) / 2;
      const ext = Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y)) / 2;
      ctx.beginPath();
      ctx.moveTo(cx - ext, cy - ext);
      ctx.lineTo(cx + ext, cy + ext);
      ctx.moveTo(cx + ext, cy - ext);
      ctx.lineTo(cx - ext, cy + ext);
      ctx.stroke();
    } else if (currentTool === 'line') {
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawStroke(stroke) {
    ctx.save();
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = stroke.size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    switch (stroke.type) {
      case 'pencil': {
        if (stroke.points.length < 2) break;
        ctx.beginPath();
        ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
        for (let i = 1; i < stroke.points.length; i++) {
          ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
        }
        ctx.stroke();
        break;
      }
      case 'circle': {
        ctx.beginPath();
        ctx.arc(stroke.cx, stroke.cy, stroke.r, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'cross': {
        ctx.beginPath();
        ctx.moveTo(stroke.cx - stroke.extent, stroke.cy - stroke.extent);
        ctx.lineTo(stroke.cx + stroke.extent, stroke.cy + stroke.extent);
        ctx.moveTo(stroke.cx + stroke.extent, stroke.cy - stroke.extent);
        ctx.lineTo(stroke.cx - stroke.extent, stroke.cy + stroke.extent);
        ctx.stroke();
        break;
      }
      case 'line': {
        ctx.beginPath();
        ctx.moveTo(stroke.x1, stroke.y1);
        ctx.lineTo(stroke.x2, stroke.y2);
        ctx.stroke();
        break;
      }
    }

    ctx.restore();
  }

  function eraseAt(pos) {
    const eraseRadius = currentSize * 5;
    const before = strokes.length;

    strokes = strokes.filter(s => {
      if (s.type === 'pencil') {
        return !s.points.some(p => Math.hypot(p.x - pos.x, p.y - pos.y) < eraseRadius);
      } else if (s.type === 'circle') {
        return Math.hypot(s.cx - pos.x, s.cy - pos.y) > eraseRadius + s.r;
      } else if (s.type === 'cross') {
        return Math.hypot(s.cx - pos.x, s.cy - pos.y) > eraseRadius + s.extent;
      } else if (s.type === 'line') {
        const mx = (s.x1 + s.x2) / 2;
        const my = (s.y1 + s.y2) / 2;
        return Math.hypot(mx - pos.x, my - pos.y) > eraseRadius;
      }
      return true;
    });

    if (strokes.length !== before) redraw();
  }

  function redraw() {
    if (!ctx) return;
    const w = canvas.width / window.devicePixelRatio;
    const h = canvas.height / window.devicePixelRatio;
    ctx.clearRect(0, 0, w, h);
    strokes.forEach(s => drawStroke(s));
  }

  function undo() {
    strokes.pop();
    redraw();
  }

  function clearAll() {
    strokes = [];
    redraw();
  }

  function setTool(tool) {
    currentTool = tool;
    const container = canvas.parentElement;
    if (tool === 'pointer') {
      container.classList.remove('drawing-active');
    } else {
      container.classList.add('drawing-active');
    }
  }

  function setColor(color) { currentColor = color; }
  function setSize(size) { currentSize = size; }
  function getStrokes() { return JSON.parse(JSON.stringify(strokes)); }
  function setStrokes(data) { strokes = data || []; redraw(); }

  return { init, setTool, setColor, setSize, undo, clearAll, redraw, resizeCanvas, getStrokes, setStrokes };
})();
