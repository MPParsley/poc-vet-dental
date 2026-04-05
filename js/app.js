/**
 * Equine Dental Chart - Main Application
 */
document.addEventListener('DOMContentLoaded', () => {
  // ---- Condition Library ----
  const CONDITIONS_INCISORS = [
    'Tooth overgrow',
    'Malocclusion class II',
    'Malocclusion class III',
    'Ventral curvature',
    'Dorsal curvature',
    'Diagonal',
    '400 Arcade longer',
    '300 Arcade longer',
  ];

  const CONDITIONS_GENERAL = [
    'Enamel points',
    'Hooks',
    'Ramps',
    'Wave mouth',
    'Step mouth',
    'Shear mouth',
    'Golf',
    'Transverse ridges',
    'Capping',
    'Fracture',
    'Diastema',
    'Periodontitis',
    'Periodontal pocket',
    'Infundibulum caries',
    'Peripheral caries',
    'Pulp exposure',
    'Open pulpa 1',
    'Open pulpa 2',
    'Open pulpa 3',
    'Apical infection',
    'EOTRH',
    'Tooth impacted, blind',
    'Supernumerary tooth',
    'Missing tooth',
    'Deciduous cap retained',
    'Wolf tooth present',
    'Brachygnathia',
    'Prognathia',
    'Wonde wang (cheek wound)',
    'Wonde tong (tongue wound)',
    'Bit seat required',
    'Mobile',
  ];

  // ---- Populate Condition Library ----
  function populateConditions(listId, items) {
    const ul = document.getElementById(listId);
    items.forEach(cond => {
      const li = document.createElement('li');
      li.textContent = cond;
      li.addEventListener('click', () => applyConditionToSelected(cond));
      ul.appendChild(li);
    });
  }

  populateConditions('conditions-incisors', CONDITIONS_INCISORS);
  populateConditions('conditions-general', CONDITIONS_GENERAL);

  // ---- Initialize Chart ----
  const svgEl = document.getElementById('dental-chart');
  DentalChart.render(svgEl);

  // ---- Initialize Drawing Layer ----
  const canvasEl = document.getElementById('drawing-canvas');
  DrawingLayer.init(canvasEl);

  // ---- State ----
  let selectedTooth = null;
  const toothData = {}; // { '101': { diagnosis: '', pd: false, mi: false, ca: false, eo: false }, ... }

  // Initialize tooth data for all teeth
  for (const id of Object.keys(DentalChart.allTeeth)) {
    toothData[id] = { diagnosis: '', pd: false, mi: false, ca: false, eo: false };
  }

  // ---- Build Diagnosis Tables ----
  function buildTable(tbodyId, quadrant) {
    const tbody = document.getElementById(tbodyId);
    const start = quadrant * 100 + 1;
    const end = quadrant * 100 + 11;

    for (let i = start; i <= end; i++) {
      const id = String(i);
      const tr = document.createElement('tr');
      tr.dataset.tooth = id;

      tr.innerHTML = `
        <td>${id}</td>
        <td><input type="text" data-field="diagnosis" data-tooth="${id}" placeholder="—"></td>
        <td><input type="checkbox" data-field="pd" data-tooth="${id}"></td>
        <td><input type="checkbox" data-field="mi" data-tooth="${id}"></td>
        <td><input type="checkbox" data-field="ca" data-tooth="${id}"></td>
        <td><input type="checkbox" data-field="eo" data-tooth="${id}"></td>
      `;

      // Click row to select tooth
      tr.querySelector('td:first-child').addEventListener('click', () => selectTooth(id));

      // Sync inputs to state
      tr.querySelectorAll('input').forEach(inp => {
        const field = inp.dataset.field;
        const tooth = inp.dataset.tooth;
        inp.addEventListener('change', () => {
          if (inp.type === 'checkbox') {
            toothData[tooth][field] = inp.checked;
          } else {
            toothData[tooth][field] = inp.value;
          }
          updateToothVisuals(tooth);
        });
        inp.addEventListener('input', () => {
          if (inp.type === 'text') {
            toothData[tooth][field] = inp.value;
            updateToothVisuals(tooth);
          }
        });
      });

      tbody.appendChild(tr);
    }
  }

  buildTable('table-100', 1);
  buildTable('table-200', 2);
  buildTable('table-300', 3);
  buildTable('table-400', 4);

  // ---- Tooth Selection ----
  function selectTooth(id) {
    // Deselect previous
    if (selectedTooth) {
      const prev = svgEl.querySelector(`[data-tooth="${selectedTooth}"]`);
      if (prev) prev.classList.remove('selected');
    }

    selectedTooth = id;
    const el = svgEl.querySelector(`[data-tooth="${id}"]`);
    if (el) el.classList.add('selected');

    // Highlight table row
    document.querySelectorAll('.tooth-table tr').forEach(tr => tr.classList.remove('selected-row'));
    const row = document.querySelector(`tr[data-tooth="${id}"]`);
    if (row) {
      row.classList.add('selected-row');
      row.querySelector('input[data-field="diagnosis"]').focus();
    }
  }

  // SVG tooth click handler
  svgEl.addEventListener('click', (e) => {
    const toothEl = e.target.closest('[data-tooth]');
    if (toothEl) {
      selectTooth(toothEl.dataset.tooth);
    }
  });

  // ---- Apply condition from library ----
  function applyConditionToSelected(condition) {
    if (!selectedTooth) {
      // If no tooth selected, try to apply to the first empty
      alert('Please select a tooth first by clicking on the chart or table.');
      return;
    }
    const data = toothData[selectedTooth];
    if (data.diagnosis) {
      data.diagnosis += ', ' + condition;
    } else {
      data.diagnosis = condition;
    }
    syncTableFromState(selectedTooth);
    updateToothVisuals(selectedTooth);
  }

  function syncTableFromState(id) {
    const row = document.querySelector(`tr[data-tooth="${id}"]`);
    if (!row) return;
    const data = toothData[id];
    row.querySelector('input[data-field="diagnosis"]').value = data.diagnosis;
    row.querySelector('input[data-field="pd"]').checked = data.pd;
    row.querySelector('input[data-field="mi"]').checked = data.mi;
    row.querySelector('input[data-field="ca"]').checked = data.ca;
    row.querySelector('input[data-field="eo"]').checked = data.eo;
  }

  function updateToothVisuals(id) {
    const shape = svgEl.querySelector(`[data-tooth="${id}"]`);
    if (!shape) return;
    const data = toothData[id];
    const hasDiag = data.diagnosis.trim() !== '' || data.pd || data.mi || data.ca || data.eo;
    shape.classList.toggle('has-diagnosis', hasDiag);

    // Highlight table row
    const row = document.querySelector(`tr[data-tooth="${id}"]`);
    if (row) row.classList.toggle('has-data', hasDiag);
  }

  // ---- Toolbar Handlers ----
  // Tool selection
  document.querySelectorAll('.tool-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      DrawingLayer.setTool(btn.dataset.tool);
    });
  });

  // Size selection
  document.querySelectorAll('.size-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      DrawingLayer.setSize(parseInt(btn.dataset.size));
    });
  });

  // Color selection
  document.querySelectorAll('.color-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      DrawingLayer.setColor(btn.dataset.color);
    });
  });

  // Clear drawing
  document.getElementById('btn-clear-drawing').addEventListener('click', () => {
    if (confirm('Clear all annotations from the chart?')) {
      DrawingLayer.clearAll();
    }
  });

  // Undo
  document.getElementById('btn-undo').addEventListener('click', () => DrawingLayer.undo());

  // Toggle tooth numbers
  document.getElementById('toggle-numbers').addEventListener('change', (e) => {
    document.querySelectorAll('.tooth-label').forEach(lbl => {
      lbl.classList.toggle('hidden', !e.target.checked);
    });
  });

  // ---- Set today's date ----
  document.getElementById('exam-date').valueAsDate = new Date();

  // ---- Save / Load / New / Print ----
  function gatherState() {
    return {
      version: 1,
      patient: {
        ownerName: document.getElementById('owner-name').value,
        ownerAddress: document.getElementById('owner-address').value,
        ownerEmail: document.getElementById('owner-email').value,
        horseName: document.getElementById('horse-name').value,
        horseBreed: document.getElementById('horse-breed').value,
        horseAge: document.getElementById('horse-age').value,
        horseSex: document.getElementById('horse-sex').value,
        examDate: document.getElementById('exam-date').value,
        veterinarian: document.getElementById('veterinarian').value,
        location: document.getElementById('location').value,
      },
      notes: {
        anamnesis: document.getElementById('anamnesis').value,
        diagnosis: document.getElementById('diagnosis-text').value,
        treatment: document.getElementById('treatment').value,
        aftercare: document.getElementById('aftercare').value,
        notes: document.getElementById('notes').value,
      },
      teeth: JSON.parse(JSON.stringify(toothData)),
      drawing: DrawingLayer.getStrokes(),
    };
  }

  function restoreState(state) {
    if (!state || state.version !== 1) {
      alert('Invalid chart file.');
      return;
    }

    // Patient info
    const p = state.patient || {};
    document.getElementById('owner-name').value = p.ownerName || '';
    document.getElementById('owner-address').value = p.ownerAddress || '';
    document.getElementById('owner-email').value = p.ownerEmail || '';
    document.getElementById('horse-name').value = p.horseName || '';
    document.getElementById('horse-breed').value = p.horseBreed || '';
    document.getElementById('horse-age').value = p.horseAge || '';
    document.getElementById('horse-sex').value = p.horseSex || '';
    document.getElementById('exam-date').value = p.examDate || '';
    document.getElementById('veterinarian').value = p.veterinarian || '';
    document.getElementById('location').value = p.location || '';

    // Notes
    const n = state.notes || {};
    document.getElementById('anamnesis').value = n.anamnesis || '';
    document.getElementById('diagnosis-text').value = n.diagnosis || '';
    document.getElementById('treatment').value = n.treatment || '';
    document.getElementById('aftercare').value = n.aftercare || '';
    document.getElementById('notes').value = n.notes || '';

    // Teeth
    if (state.teeth) {
      for (const [id, data] of Object.entries(state.teeth)) {
        if (toothData[id]) {
          Object.assign(toothData[id], data);
          syncTableFromState(id);
          updateToothVisuals(id);
        }
      }
    }

    // Drawing
    DrawingLayer.setStrokes(state.drawing || []);
  }

  document.getElementById('btn-save').addEventListener('click', () => {
    const state = gatherState();
    const json = JSON.stringify(state, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const horseName = document.getElementById('horse-name').value || 'chart';
    const date = document.getElementById('exam-date').value || 'undated';
    a.href = url;
    a.download = `equine-dental-${horseName.replace(/\s+/g, '-')}-${date}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById('btn-load').addEventListener('click', () => {
    document.getElementById('file-load').click();
  });

  document.getElementById('file-load').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const state = JSON.parse(reader.result);
        restoreState(state);
      } catch (err) {
        alert('Failed to load chart: ' + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  document.getElementById('btn-new').addEventListener('click', () => {
    if (!confirm('Start a new chart? Unsaved changes will be lost.')) return;
    // Reset all
    for (const id of Object.keys(toothData)) {
      toothData[id] = { diagnosis: '', pd: false, mi: false, ca: false, eo: false };
      syncTableFromState(id);
      updateToothVisuals(id);
    }
    document.querySelectorAll('.patient-info input, .patient-info select').forEach(el => {
      if (el.type === 'date') el.valueAsDate = new Date();
      else el.value = '';
    });
    document.querySelectorAll('.clinical-notes textarea').forEach(el => el.value = '');
    DrawingLayer.clearAll();
    if (selectedTooth) {
      const el = svgEl.querySelector(`[data-tooth="${selectedTooth}"]`);
      if (el) el.classList.remove('selected');
      selectedTooth = null;
    }
  });

  document.getElementById('btn-print').addEventListener('click', () => window.print());

  // ---- Keyboard Shortcuts ----
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'z') {
      e.preventDefault();
      DrawingLayer.undo();
    }
    if (e.ctrlKey && e.key === 's') {
      e.preventDefault();
      document.getElementById('btn-save').click();
    }
    // Escape deselects
    if (e.key === 'Escape') {
      if (selectedTooth) {
        const el = svgEl.querySelector(`[data-tooth="${selectedTooth}"]`);
        if (el) el.classList.remove('selected');
        selectedTooth = null;
      }
      // Switch to pointer
      document.querySelector('[data-tool="pointer"]').click();
    }
  });
});
