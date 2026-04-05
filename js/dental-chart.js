/**
 * Equine Dental Chart - SVG Renderer
 * Triadan numbering system for horses:
 *   Quadrant 1 (upper right): 101-111
 *   Quadrant 2 (upper left):  201-211
 *   Quadrant 3 (lower left):  301-311
 *   Quadrant 4 (lower right): 401-411
 *
 * Tooth types: 01-03 incisors, 04 canine, 05 wolf tooth, 06-08 premolars, 09-11 molars
 */

const DentalChart = (() => {
  const SVG_NS = 'http://www.w3.org/2000/svg';

  // Tooth positions relative to SVG viewBox (1200 x 700)
  // Layout: Left side = upper-right/lower-right (quadrants 1,4), Right side = upper-left/lower-left (quadrants 2,3)
  // Rostral (front/incisors) in center, caudal (back/molars) at edges

  // Incisors are displayed in a frontal view at the center top
  const incisorData = {
    // Upper incisors (frontal view, center-top)
    101: { x: 540, y: 80, w: 36, h: 44 },  // right central
    102: { x: 498, y: 75, w: 36, h: 44 },  // right middle
    103: { x: 456, y: 70, w: 36, h: 44 },  // right corner
    201: { x: 624, y: 80, w: 36, h: 44 },  // left central
    202: { x: 666, y: 75, w: 36, h: 44 },  // left middle
    203: { x: 708, y: 70, w: 36, h: 44 },  // left corner
    // Lower incisors (frontal view, center)
    401: { x: 540, y: 148, w: 30, h: 36 },
    402: { x: 504, y: 150, w: 30, h: 36 },
    403: { x: 468, y: 152, w: 30, h: 36 },
    301: { x: 630, y: 148, w: 30, h: 36 },
    302: { x: 666, y: 150, w: 30, h: 36 },
    303: { x: 702, y: 152, w: 30, h: 36 },
  };

  // Cheek teeth & canines/wolf teeth - lateral view
  // Quadrant 1 (upper right) - displayed on the LEFT side
  const q1Cheek = {
    104: { x: 395, y: 270, w: 22, h: 50 },  // canine
    105: { x: 365, y: 260, w: 18, h: 38 },  // wolf tooth
    106: { x: 330, y: 240, w: 40, h: 80 },  // PM2
    107: { x: 286, y: 235, w: 40, h: 85 },  // PM3
    108: { x: 242, y: 230, w: 40, h: 85 },  // PM4
    109: { x: 200, y: 228, w: 38, h: 82 },  // M1
    110: { x: 162, y: 226, w: 36, h: 78 },  // M2
    111: { x: 126, y: 224, w: 34, h: 72 },  // M3
  };

  // Quadrant 2 (upper left) - displayed on the RIGHT side
  const q2Cheek = {
    204: { x: 783, y: 270, w: 22, h: 50 },
    205: { x: 817, y: 260, w: 18, h: 38 },
    206: { x: 830, y: 240, w: 40, h: 80 },
    207: { x: 874, y: 235, w: 40, h: 85 },
    208: { x: 918, y: 230, w: 40, h: 85 },
    209: { x: 962, y: 228, w: 38, h: 82 },
    210: { x: 1002, y: 226, w: 36, h: 78 },
    211: { x: 1040, y: 224, w: 34, h: 72 },
  };

  // Quadrant 4 (lower right) - displayed on the LEFT side
  const q4Cheek = {
    404: { x: 395, y: 370, w: 22, h: 50 },
    405: { x: 365, y: 378, w: 18, h: 38 },  // wolf tooth (rare in lower)
    406: { x: 325, y: 380, w: 40, h: 80 },
    407: { x: 281, y: 385, w: 40, h: 82 },
    408: { x: 237, y: 388, w: 40, h: 82 },
    409: { x: 195, y: 390, w: 38, h: 78 },
    410: { x: 157, y: 392, w: 36, h: 75 },
    411: { x: 121, y: 394, w: 34, h: 70 },
  };

  // Quadrant 3 (lower left) - displayed on the RIGHT side
  const q3Cheek = {
    304: { x: 783, y: 370, w: 22, h: 50 },
    305: { x: 817, y: 378, w: 18, h: 38 },
    306: { x: 835, y: 380, w: 40, h: 80 },
    307: { x: 879, y: 385, w: 40, h: 82 },
    308: { x: 923, y: 388, w: 40, h: 82 },
    309: { x: 967, y: 390, w: 38, h: 78 },
    310: { x: 1007, y: 392, w: 36, h: 75 },
    311: { x: 1043, y: 394, w: 34, h: 70 },
  };

  const allTeeth = { ...incisorData, ...q1Cheek, ...q2Cheek, ...q3Cheek, ...q4Cheek };

  function createSVGElement(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, v);
    }
    return el;
  }

  function drawJawOutlines(svg) {
    const g = createSVGElement('g', { class: 'jaw-outlines' });

    // Upper right jaw (left side of image)
    g.appendChild(createSVGElement('path', {
      class: 'jaw-outline',
      d: `M 430,210
          C 420,220 410,240 390,260
          L 340,240 L 280,235 L 220,230 L 160,226 L 110,224
          C 85,224 70,240 65,260
          L 60,290 C 58,310 65,330 80,340
          L 110,296 L 160,304 L 220,312 L 280,318 L 340,322 L 390,330
          C 410,340 420,360 430,380
          L 430,210 Z`,
      fill: '#fefce820',
    }));

    // Upper left jaw (right side of image)
    g.appendChild(createSVGElement('path', {
      class: 'jaw-outline',
      d: `M 770,210
          C 780,220 790,240 810,260
          L 860,240 L 920,235 L 980,230 L 1040,226 L 1090,224
          C 1115,224 1130,240 1135,260
          L 1140,290 C 1142,310 1135,330 1120,340
          L 1090,296 L 1040,304 L 980,312 L 920,318 L 860,322 L 810,330
          C 790,340 780,360 770,380
          L 770,210 Z`,
      fill: '#fefce820',
    }));

    // Lower right jaw (left side)
    g.appendChild(createSVGElement('path', {
      class: 'jaw-outline',
      d: `M 430,360
          C 420,370 410,380 390,390
          L 330,382 L 270,387 L 210,392 L 155,394 L 110,396
          C 80,398 60,415 55,440
          L 50,470 C 48,495 60,510 85,510
          L 110,466 L 155,468 L 210,470 L 270,470 L 330,462 L 390,450
          C 410,440 420,430 430,420
          L 430,360 Z`,
      fill: '#fefce820',
    }));

    // Lower left jaw (right side)
    g.appendChild(createSVGElement('path', {
      class: 'jaw-outline',
      d: `M 770,360
          C 780,370 790,380 810,390
          L 870,382 L 930,387 L 990,392 L 1045,394 L 1090,396
          C 1120,398 1140,415 1145,440
          L 1150,470 C 1152,495 1140,510 1115,510
          L 1090,466 L 1045,468 L 990,470 L 930,470 L 870,462 L 810,450
          C 790,440 780,430 770,420
          L 770,360 Z`,
      fill: '#fefce820',
    }));

    // Incisive bone / front of skull outline
    g.appendChild(createSVGElement('path', {
      class: 'jaw-outline',
      d: `M 430,210 C 440,170 470,48 530,35
          L 600,30 L 670,35
          C 730,48 760,170 770,210`,
      fill: 'none',
    }));

    // Lower incisor area
    g.appendChild(createSVGElement('path', {
      class: 'jaw-outline',
      d: `M 430,380 C 435,340 460,200 530,190
          L 600,188 L 670,190
          C 740,200 765,340 770,380`,
      fill: 'none',
    }));

    // Orbits (eye sockets) - circles
    g.appendChild(createSVGElement('circle', {
      class: 'jaw-outline',
      cx: '395', cy: '195', r: '28',
    }));
    g.appendChild(createSVGElement('circle', {
      class: 'jaw-outline',
      cx: '805', cy: '195', r: '28',
    }));

    svg.appendChild(g);
  }

  function drawLabels(svg) {
    const g = createSVGElement('g', { class: 'chart-labels' });

    // Quadrant labels
    const labels = [
      { x: 260, y: 215, text: 'Upper Right (Q1)' },
      { x: 940, y: 215, text: 'Upper Left (Q2)' },
      { x: 260, y: 500, text: 'Lower Right (Q4)' },
      { x: 940, y: 500, text: 'Lower Left (Q3)' },
    ];

    labels.forEach(l => {
      g.appendChild(createSVGElement('text', {
        class: 'jaw-label',
        x: l.x,
        y: l.y,
        'text-anchor': 'middle',
      })).textContent = l.text;
    });

    // Rostral / Caudal direction labels
    const dirLabels = [
      { x: 600, y: 25, text: 'ROSTRAL', size: '10' },
      { x: 100, y: 340, text: 'CAUDAL', size: '10' },
      { x: 1100, y: 340, text: 'CAUDAL', size: '10' },
    ];

    dirLabels.forEach(l => {
      const t = createSVGElement('text', {
        x: l.x,
        y: l.y,
        'text-anchor': 'middle',
        'font-size': l.size,
        fill: '#94a3b8',
        'font-style': 'italic',
      });
      t.textContent = l.text;
      g.appendChild(t);
    });

    svg.appendChild(g);
  }

  function getToothShape(id, data) {
    const num = parseInt(id) % 100;
    const quadrant = Math.floor(parseInt(id) / 100);
    const isUpper = quadrant <= 2;

    // Incisors: rounded rectangles
    if (num <= 3) {
      return createSVGElement('rect', {
        x: data.x, y: data.y,
        width: data.w, height: data.h,
        rx: 6, ry: 6,
        class: 'tooth-shape',
        'data-tooth': id,
      });
    }

    // Canine: narrow, pointed
    if (num === 4) {
      const cx = data.x + data.w / 2;
      const tipY = isUpper ? data.y + data.h : data.y;
      const baseY = isUpper ? data.y : data.y + data.h;
      return createSVGElement('path', {
        d: `M ${cx - data.w/2},${baseY}
            Q ${cx - data.w/3},${(tipY + baseY) / 2} ${cx},${tipY}
            Q ${cx + data.w/3},${(tipY + baseY) / 2} ${cx + data.w/2},${baseY} Z`,
        class: 'tooth-shape',
        'data-tooth': id,
      });
    }

    // Wolf tooth: small circle
    if (num === 5) {
      const r = Math.min(data.w, data.h) / 2.2;
      return createSVGElement('circle', {
        cx: data.x + data.w / 2,
        cy: data.y + data.h / 2,
        r: r,
        class: 'tooth-shape',
        'data-tooth': id,
      });
    }

    // Cheek teeth (premolars & molars): wider rectangles with cusps
    // Draw as rectangle with wavy top edge to represent occlusal surface
    const isRight = quadrant === 1 || quadrant === 4; // displayed on left
    const cx = data.x + data.w / 2;
    const topY = data.y;
    const botY = data.y + data.h;
    const halfW = data.w / 2;

    // Root side has the "roots" fork, crown side is occlusal
    if (isUpper) {
      // Roots point up, occlusal (crown) faces down toward lower jaw
      return createSVGElement('path', {
        d: `M ${cx - halfW},${topY + 15}
            L ${cx - halfW * 0.6},${topY}
            L ${cx - halfW * 0.2},${topY + 8}
            L ${cx + halfW * 0.2},${topY}
            L ${cx + halfW * 0.6},${topY + 8}
            L ${cx + halfW},${topY + 15}
            L ${cx + halfW},${botY - 4}
            Q ${cx + halfW},${botY} ${cx + halfW - 4},${botY}
            L ${cx - halfW + 4},${botY}
            Q ${cx - halfW},${botY} ${cx - halfW},${botY - 4}
            Z`,
        class: 'tooth-shape',
        'data-tooth': id,
      });
    } else {
      // Roots point down, occlusal faces up
      return createSVGElement('path', {
        d: `M ${cx - halfW},${topY + 4}
            Q ${cx - halfW},${topY} ${cx - halfW + 4},${topY}
            L ${cx + halfW - 4},${topY}
            Q ${cx + halfW},${topY} ${cx + halfW},${topY + 4}
            L ${cx + halfW},${botY - 15}
            L ${cx + halfW * 0.6},${botY}
            L ${cx + halfW * 0.2},${botY - 8}
            L ${cx - halfW * 0.2},${botY}
            L ${cx - halfW * 0.6},${botY - 8}
            L ${cx - halfW},${botY - 15}
            Z`,
        class: 'tooth-shape',
        'data-tooth': id,
      });
    }
  }

  function drawTeeth(svg) {
    const toothGroup = createSVGElement('g', { id: 'teeth-group' });
    const labelGroup = createSVGElement('g', { id: 'labels-group' });

    for (const [id, data] of Object.entries(allTeeth)) {
      // Draw tooth shape
      const shape = getToothShape(id, data);
      toothGroup.appendChild(shape);

      // Draw label
      const num = parseInt(id) % 100;
      const quadrant = Math.floor(parseInt(id) / 100);
      const isUpper = quadrant <= 2;
      const isIncisor = num <= 3;

      let labelY;
      if (isIncisor) {
        labelY = isUpper ? data.y - 8 : data.y + data.h + 12;
      } else if (isUpper) {
        labelY = data.y - 10;
      } else {
        labelY = data.y + data.h + 14;
      }

      const label = createSVGElement('text', {
        class: 'tooth-label',
        x: data.x + data.w / 2,
        y: labelY,
        'data-tooth-label': id,
      });
      label.textContent = id;
      labelGroup.appendChild(label);
    }

    svg.appendChild(toothGroup);
    svg.appendChild(labelGroup);
  }

  // Cusp markings - decorative zig-zag lines on occlusal surfaces
  function drawCuspMarkings(svg) {
    const g = createSVGElement('g', { class: 'cusp-markings', fill: 'none', stroke: '#94a3b8', 'stroke-width': '0.8' });

    for (const [id, data] of Object.entries(allTeeth)) {
      const num = parseInt(id) % 100;
      if (num < 6) continue; // Only cheek teeth

      const quadrant = Math.floor(parseInt(id) / 100);
      const isUpper = quadrant <= 2;
      const cx = data.x + data.w / 2;
      const halfW = data.w / 2 - 6;

      // Draw a wavy line across the occlusal surface
      const oy = isUpper ? data.y + data.h - 12 : data.y + 12;
      const amp = 3;
      const segments = 4;
      let d = `M ${cx - halfW},${oy}`;
      for (let i = 1; i <= segments; i++) {
        const sx = cx - halfW + (halfW * 2 * i) / segments;
        const sy = oy + (i % 2 === 1 ? -amp : amp);
        d += ` L ${sx},${sy}`;
      }
      g.appendChild(createSVGElement('path', { d }));
    }

    svg.appendChild(g);
  }

  function render(svgElement) {
    svgElement.innerHTML = '';

    // Background
    svgElement.appendChild(createSVGElement('rect', {
      width: '1200', height: '700', fill: 'white', rx: '8',
    }));

    drawJawOutlines(svgElement);
    drawLabels(svgElement);
    drawTeeth(svgElement);
    drawCuspMarkings(svgElement);
  }

  return { render, allTeeth };
})();
