(() => {
  "use strict";

  const GRID = 20;
  const STORAGE_KEY = "circuit_designer_state_v1";

  // =========================================================
  // 部品定義 (すべてのピンは20pxグリッド上に配置)
  // =========================================================
  const COMPONENT_DEFS = {
    vdc: {
      name: "直流電源",
      category: "電源・接地",
      prefix: "V",
      defaultValue: "5V",
      valueLabel: "電圧 (例: 5V, 12V)",
      bounds: { x: -24, y: -40, w: 48, h: 80 },
      pins: [
        { id: "pos", name: "+", x: 0, y: -40 },
        { id: "neg", name: "-", x: 0, y: 40 }
      ],
      renderSvg: () => `
        <line class="comp-body" x1="0" y1="-40" x2="0" y2="-16"/>
        <line class="comp-body" x1="0" y1="16" x2="0" y2="40"/>
        <circle class="comp-fill" cx="0" cy="0" r="16"/>
        <path class="comp-body" d="M-4 -6h8M0 -10v8M-4 7h8" stroke-width="1.8"/>
      `
    },
    battery: {
      name: "電池",
      category: "電源・接地",
      prefix: "BT",
      defaultValue: "1.5V",
      valueLabel: "電圧 (例: 1.5V, 3V, 9V)",
      bounds: { x: -24, y: -40, w: 48, h: 80 },
      pins: [
        { id: "pos", name: "+", x: 0, y: -40 },
        { id: "neg", name: "-", x: 0, y: 40 }
      ],
      renderSvg: () => `
        <line class="comp-body" x1="0" y1="-40" x2="0" y2="-6"/>
        <line class="comp-body" x1="-18" y1="-6" x2="18" y2="-6"/>
        <line class="comp-body" x1="-9" y1="6" x2="9" y2="6" style="stroke-width: 3.8"/>
        <line class="comp-body" x1="0" y1="6" x2="0" y2="40"/>
        <text x="-14" y="-12" text-anchor="middle" fill="#94a3b8" font-size="10" font-weight="bold">+</text>
      `
    },
    vcc: {
      name: "VCC",
      category: "電源・接地",
      prefix: "VCC",
      defaultValue: "5V",
      valueLabel: "供給電圧",
      bounds: { x: -20, y: -24, w: 40, h: 44 },
      pins: [{ id: "out", name: "VCC", x: 0, y: 20 }],
      renderSvg: () => `
        <line class="comp-body" x1="0" y1="20" x2="0" y2="-4"/>
        <path class="comp-body" d="M-12 -4h24M0 -16l-8 12h16z" fill="rgba(249,115,22,0.2)"/>
      `
    },
    gnd: {
      name: "GND (接地)",
      category: "電源・接地",
      prefix: "GND",
      defaultValue: "0V",
      valueLabel: "基準電位",
      bounds: { x: -20, y: -20, w: 40, h: 42 },
      pins: [{ id: "in", name: "GND", x: 0, y: -20 }],
      renderSvg: () => `
        <line class="comp-body" x1="0" y1="-20" x2="0" y2="0"/>
        <line class="comp-body" x1="-14" y1="0" x2="14" y2="0"/>
        <line class="comp-body" x1="-9" y1="6" x2="9" y2="6"/>
        <line class="comp-body" x1="-4" y1="12" x2="4" y2="12"/>
      `
    },
    resistor: {
      name: "抵抗",
      category: "受動部品",
      prefix: "R",
      defaultValue: "1kΩ",
      valueLabel: "抵抗値 (例: 330Ω, 1kΩ, 10kΩ)",
      bounds: { x: -40, y: -16, w: 80, h: 32 },
      pins: [
        { id: "p1", name: "1", x: -40, y: 0 },
        { id: "p2", name: "2", x: 40, y: 0 }
      ],
      renderSvg: () => `
        <line class="comp-body" x1="-40" y1="0" x2="-22" y2="0"/>
        <path class="comp-body" d="M-22 0 L-18 -8 L-11 8 L-4 -8 L3 8 L10 -8 L17 8 L22 0"/>
        <line class="comp-body" x1="22" y1="0" x2="40" y2="0"/>
      `
    },
    capacitor: {
      name: "コンデンサ",
      category: "受動部品",
      prefix: "C",
      defaultValue: "10uF",
      valueLabel: "静電容量",
      bounds: { x: -40, y: -18, w: 80, h: 36 },
      pins: [
        { id: "p1", name: "1", x: -40, y: 0 },
        { id: "p2", name: "2", x: 40, y: 0 }
      ],
      renderSvg: () => `
        <line class="comp-body" x1="-40" y1="0" x2="-5" y2="0"/>
        <line class="comp-body" x1="-5" y1="-13" x2="-5" y2="13" stroke-width="2.5"/>
        <line class="comp-body" x1="5" y1="-13" x2="5" y2="13" stroke-width="2.5"/>
        <line class="comp-body" x1="5" y1="0" x2="40" y2="0"/>
      `
    },
    inductor: {
      name: "インダクタ",
      category: "受動部品",
      prefix: "L",
      defaultValue: "10mH",
      valueLabel: "インダクタンス",
      bounds: { x: -40, y: -16, w: 80, h: 32 },
      pins: [
        { id: "p1", name: "1", x: -40, y: 0 },
        { id: "p2", name: "2", x: 40, y: 0 }
      ],
      renderSvg: () => `
        <line class="comp-body" x1="-40" y1="0" x2="-24" y2="0"/>
        <path class="comp-body" d="M-24 0 A6 8 0 0 1 -12 0 A6 8 0 0 1 0 0 A6 8 0 0 1 12 0 A6 8 0 0 1 24 0"/>
        <line class="comp-body" x1="24" y1="0" x2="40" y2="0"/>
      `
    },
    diode: {
      name: "ダイオード",
      category: "半導体・発光",
      prefix: "D",
      defaultValue: "1N4148",
      valueLabel: "型番 / Vf",
      bounds: { x: -40, y: -16, w: 80, h: 32 },
      pins: [
        { id: "a", name: "A", x: -40, y: 0 },
        { id: "k", name: "K", x: 40, y: 0 }
      ],
      renderSvg: () => `
        <line class="comp-body" x1="-40" y1="0" x2="-10" y2="0"/>
        <polygon class="comp-fill" points="-10,-10 10,0 -10,10"/>
        <line class="comp-body" x1="10" y1="-11" x2="10" y2="11" stroke-width="2.5"/>
        <line class="comp-body" x1="10" y1="0" x2="40" y2="0"/>
      `
    },
    led: {
      name: "LED",
      category: "半導体・発光",
      prefix: "LED",
      defaultValue: "Red",
      valueLabel: "順電圧 / 名称",
      hasColor: true,
      bounds: { x: -40, y: -22, w: 80, h: 40 },
      pins: [
        { id: "a", name: "A", x: -40, y: 0 },
        { id: "k", name: "K", x: 40, y: 0 }
      ],
      renderSvg: (comp, simState) => {
        const color = comp.color || "#ef4444";
        const lit = simState && simState.lit;
        const glowAttr = lit ? `filter="url(#led-glow)" fill="${color}" stroke="${color}"` : `fill="${color}33"`;
        return `
          ${lit ? `<circle cx="0" cy="0" r="18" fill="${color}" opacity="0.28" filter="url(#led-glow)"/>` : ""}
          <line class="comp-body" x1="-40" y1="0" x2="-10" y2="0"/>
          <polygon class="comp-body" points="-10,-10 10,0 -10,10" ${glowAttr}/>
          <line class="comp-body" x1="10" y1="-11" x2="10" y2="11" stroke-width="2.5"/>
          <line class="comp-body" x1="10" y1="0" x2="40" y2="0"/>
          <path class="comp-body" d="M2 -14l6 -6M8 -14l6 -6" stroke="${lit ? color : "#94a3b8"}" stroke-width="1.5"/>
        `;
      }
    },
    switch: {
      name: "スイッチ",
      category: "スイッチ・計測",
      prefix: "SW",
      defaultValue: "SPST",
      valueLabel: "名称",
      hasSwitch: true,
      bounds: { x: -40, y: -20, w: 80, h: 36 },
      pins: [
        { id: "p1", name: "1", x: -40, y: 0 },
        { id: "p2", name: "2", x: 40, y: 0 }
      ],
      renderSvg: (comp) => {
        const closed = !!comp.closed;
        return `
          <line class="comp-body" x1="-40" y1="0" x2="-14" y2="0"/>
          <line class="comp-body" x1="14" y1="0" x2="40" y2="0"/>
          <circle class="comp-fill" cx="-14" cy="0" r="3"/>
          <circle class="comp-fill" cx="14" cy="0" r="3"/>
          <line class="comp-body" x1="-14" y1="0" x2="14" y2="${closed ? "0" : "-14"}" stroke="${closed ? "#22c55e" : "#f8fafc"}" stroke-width="2.5"/>
        `;
      }
    },
    probe: {
      name: "電圧プローブ",
      category: "スイッチ・計測",
      prefix: "P",
      defaultValue: "V",
      valueLabel: "ラベル",
      bounds: { x: -20, y: -24, w: 40, h: 44 },
      pins: [{ id: "in", name: "IN", x: 0, y: 20 }],
      renderSvg: () => `
        <line class="comp-body" x1="0" y1="20" x2="0" y2="2"/>
        <circle class="comp-fill" cx="0" cy="-8" r="10"/>
        <text x="0" y="-4" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="bold">V</text>
      `
    },
    ammeter: {
      name: "電流計",
      category: "スイッチ・計測",
      prefix: "A",
      defaultValue: "0.1Ω",
      valueLabel: "内部抵抗 (例: 0.1Ω)",
      bounds: { x: -40, y: -20, w: 80, h: 40 },
      pins: [
        { id: "p1", name: "+", x: -40, y: 0 },
        { id: "p2", name: "-", x: 40, y: 0 }
      ],
      renderSvg: () => `
        <line class="comp-body" x1="-40" y1="0" x2="-16" y2="0"/>
        <line class="comp-body" x1="16" y1="0" x2="40" y2="0"/>
        <circle class="comp-fill" cx="0" cy="0" r="16"/>
        <text x="0" y="5" text-anchor="middle" fill="#38bdf8" font-size="14" font-weight="bold">A</text>
        <text x="-24" y="-5" text-anchor="middle" fill="#94a3b8" font-size="10" font-weight="bold">+</text>
      `
    },
    voltmeter: {
      name: "電圧計",
      category: "スイッチ・計測",
      prefix: "VM",
      defaultValue: "DC V",
      valueLabel: "ラベル / レンジ",
      bounds: { x: -40, y: -20, w: 80, h: 40 },
      pins: [
        { id: "p1", name: "+", x: -40, y: 0 },
        { id: "p2", name: "-", x: 40, y: 0 }
      ],
      renderSvg: () => `
        <line class="comp-body" x1="-40" y1="0" x2="-16" y2="0"/>
        <line class="comp-body" x1="16" y1="0" x2="40" y2="0"/>
        <circle class="comp-fill" cx="0" cy="0" r="16"/>
        <text x="0" y="5" text-anchor="middle" fill="#facc15" font-size="14" font-weight="bold">V</text>
        <text x="-24" y="-5" text-anchor="middle" fill="#94a3b8" font-size="10" font-weight="bold">+</text>
      `
    },
    npn: {
      name: "NPNトランジスタ",
      category: "半導体・発光",
      prefix: "Q",
      defaultValue: "2N2222",
      valueLabel: "型番",
      bounds: { x: -40, y: -40, w: 70, h: 80 },
      pins: [
        { id: "b", name: "B", x: -40, y: 0 },
        { id: "c", name: "C", x: 20, y: -40 },
        { id: "e", name: "E", x: 20, y: 40 }
      ],
      renderSvg: () => `
        <circle class="comp-fill" cx="4" cy="0" r="20"/>
        <line class="comp-body" x1="-40" y1="0" x2="-4" y2="0"/>
        <line class="comp-body" x1="-4" y1="-12" x2="-4" y2="12" stroke-width="3"/>
        <line class="comp-body" x1="-4" y1="-6" x2="20" y2="-24"/>
        <line class="comp-body" x1="20" y1="-24" x2="20" y2="-40"/>
        <line class="comp-body" x1="-4" y1="6" x2="20" y2="24"/>
        <line class="comp-body" x1="20" y1="24" x2="20" y2="40"/>
        <polygon fill="#e2e8f0" points="16,21 9,20 13,14"/>
      `
    },
    and: {
      name: "ANDゲート",
      category: "論理ゲート",
      prefix: "U",
      defaultValue: "AND",
      valueLabel: "型番 / 備考",
      bounds: { x: -40, y: -28, w: 80, h: 56 },
      pins: [
        { id: "a", name: "A", x: -40, y: -20 },
        { id: "b", name: "B", x: -40, y: 20 },
        { id: "y", name: "Y", x: 40, y: 0 }
      ],
      renderSvg: () => `
        <line class="comp-body" x1="-40" y1="-20" x2="-20" y2="-20"/>
        <line class="comp-body" x1="-40" y1="20" x2="-20" y2="20"/>
        <line class="comp-body" x1="24" y1="0" x2="40" y2="0"/>
        <path class="comp-fill" d="M-20 -26 H2 A24 26 0 0 1 2 26 H-20 Z"/>
      `
    },
    or: {
      name: "ORゲート",
      category: "論理ゲート",
      prefix: "U",
      defaultValue: "OR",
      valueLabel: "型番 / 備考",
      bounds: { x: -40, y: -28, w: 80, h: 56 },
      pins: [
        { id: "a", name: "A", x: -40, y: -20 },
        { id: "b", name: "B", x: -40, y: 20 },
        { id: "y", name: "Y", x: 40, y: 0 }
      ],
      renderSvg: () => `
        <line class="comp-body" x1="-40" y1="-20" x2="-16" y2="-20"/>
        <line class="comp-body" x1="-40" y1="20" x2="-16" y2="20"/>
        <line class="comp-body" x1="24" y1="0" x2="40" y2="0"/>
        <path class="comp-fill" d="M-22 -26 Q-10 0 -22 26 Q8 26 24 0 Q8 -26 -22 -26 Z"/>
      `
    },
    not: {
      name: "NOTゲート",
      category: "論理ゲート",
      prefix: "U",
      defaultValue: "NOT",
      valueLabel: "型番 / 備考",
      bounds: { x: -40, y: -22, w: 80, h: 44 },
      pins: [
        { id: "a", name: "A", x: -40, y: 0 },
        { id: "y", name: "Y", x: 40, y: 0 }
      ],
      renderSvg: () => `
        <line class="comp-body" x1="-40" y1="0" x2="-18" y2="0"/>
        <polygon class="comp-fill" points="-18,-18 14,0 -18,18"/>
        <circle class="comp-fill" cx="19" cy="0" r="4"/>
        <line class="comp-body" x1="23" y1="0" x2="40" y2="0"/>
      `
    },
    nand: {
      name: "NANDゲート",
      category: "論理ゲート",
      prefix: "U",
      defaultValue: "NAND",
      valueLabel: "型番 / 備考",
      bounds: { x: -40, y: -28, w: 80, h: 56 },
      pins: [
        { id: "a", name: "A", x: -40, y: -20 },
        { id: "b", name: "B", x: -40, y: 20 },
        { id: "y", name: "Y", x: 40, y: 0 }
      ],
      renderSvg: () => `
        <line class="comp-body" x1="-40" y1="-20" x2="-20" y2="-20"/>
        <line class="comp-body" x1="-40" y1="20" x2="-20" y2="20"/>
        <path class="comp-fill" d="M-20 -26 H0 A20 26 0 0 1 0 26 H-20 Z"/>
        <circle class="comp-fill" cx="24" cy="0" r="4"/>
        <line class="comp-body" x1="28" y1="0" x2="40" y2="0"/>
      `
    },
    xor: {
      name: "XORゲート",
      category: "論理ゲート",
      prefix: "U",
      defaultValue: "XOR",
      valueLabel: "型番 / 備考",
      bounds: { x: -40, y: -28, w: 80, h: 56 },
      pins: [
        { id: "a", name: "A", x: -40, y: -20 },
        { id: "b", name: "B", x: -40, y: 20 },
        { id: "y", name: "Y", x: 40, y: 0 }
      ],
      renderSvg: () => `
        <line class="comp-body" x1="-40" y1="-20" x2="-20" y2="-20"/>
        <line class="comp-body" x1="-40" y1="20" x2="-20" y2="20"/>
        <path class="comp-body" d="M-25 -24 Q-13 0 -25 24"/>
        <path class="comp-fill" d="M-19 -26 Q-7 0 -19 26 Q10 26 24 0 Q10 -26 -19 -26 Z"/>
        <line class="comp-body" x1="24" y1="0" x2="40" y2="0"/>
      `
    }
  };

  // =========================================================
  // アプリ状態
  // =========================================================
  const state = {
    components: [],
    wires: [],
    selectedId: null,
    selectedType: null, // "component" | "wire"
    tool: "select",     // "select" | "wire" | "pan"
    placingType: null,  // パレットクリック配置用
    gridSnap: true,
    showOpenEndDots: false,
    simRunning: false,
    simResults: {
      netVoltages: new Map(), // netId -> number | null
      wireNet: new Map(),     // wireId -> netId
      pinNet: new Map(),      // "compId:pinId" -> netId
      compStates: new Map()   // compId -> object
    },
    view: { x: 0, y: 0, zoom: 1 },
    history: [],
    historyIndex: -1
  };

  // インタラクション一時状態
  const interact = {
    draggingComp: null,
    dragOffset: { x: 0, y: 0 },
    dragStartPos: null,
    didMove: false,
    panning: false,
    panStart: { x: 0, y: 0 },
    viewStart: { x: 0, y: 0 },
    wirePoints: null, // 配線中の点配列
    mouseWorld: { x: 0, y: 0 }
  };

  // DOM参照
  const svg = document.getElementById("schematic-svg");
  const viewport = document.getElementById("viewport");
  const layerWires = document.getElementById("layer-wires");
  const layerJunctions = document.getElementById("layer-junctions");
  const layerComponents = document.getElementById("layer-components");
  const layerOverlays = document.getElementById("layer-overlays");
  const layerPreview = document.getElementById("layer-preview");

  const statusMode = document.getElementById("status-mode");
  const statusCoords = document.getElementById("status-coords");
  const statusCounts = document.getElementById("status-counts");
  const statusMsg = document.getElementById("status-message");
  const zoomDisplay = document.getElementById("zoom-display");

  const btnUndo = document.getElementById("btn-undo");
  const btnRedo = document.getElementById("btn-redo");
  const btnRotate = document.getElementById("btn-rotate");
  const btnDelete = document.getElementById("btn-delete");
  const btnSim = document.getElementById("btn-sim");
  const simLabel = document.getElementById("sim-label");
  const btnGridSnap = document.getElementById("btn-grid-snap");
  const btnOpenEndDot = document.getElementById("btn-open-end-dot");

  const noSelectionEl = document.getElementById("no-selection");
  const propFormEl = document.getElementById("prop-form");
  const wireSelectionEl = document.getElementById("wire-selection");
  const propType = document.getElementById("prop-type");
  const propRef = document.getElementById("prop-ref");
  const propValue = document.getElementById("prop-value");
  const propValueLabel = document.getElementById("prop-value-label");
  const propColorGroup = document.getElementById("prop-color-group");
  const propColor = document.getElementById("prop-color");
  const propSwitchGroup = document.getElementById("prop-switch-group");
  const propSwitchToggle = document.getElementById("prop-switch-toggle");
  const propAngleVal = document.getElementById("prop-angle-val");
  const propSimInfo = document.getElementById("prop-sim-info");
  const propSimDetail = document.getElementById("prop-sim-detail");
  const wireSimDetail = document.getElementById("wire-sim-detail");
  const bomTbody = document.getElementById("bom-tbody");

  // =========================================================
  // ユーティリティ
  // =========================================================
  function uid(prefix = "id") {
    return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
  }

  function snap(val) {
    return state.gridSnap ? Math.round(val / GRID) * GRID : Math.round(val);
  }

  function clientToWorld(clientX, clientY) {
    const rect = svg.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    return {
      x: (sx - state.view.x) / state.view.zoom,
      y: (sy - state.view.y) / state.view.zoom
    };
  }

  function rotatePoint(x, y, angleDeg) {
    const rad = (angleDeg * Math.PI) / 180;
    const cos = Math.round(Math.cos(rad));
    const sin = Math.round(Math.sin(rad));
    return {
      x: x * cos - y * sin,
      y: x * sin + y * cos
    };
  }

  function getCompPinsWorld(comp) {
    const def = COMPONENT_DEFS[comp.type];
    return def.pins.map(p => {
      const rp = rotatePoint(p.x, p.y, comp.angle || 0);
      return {
        id: p.id,
        name: p.name,
        x: comp.x + rp.x,
        y: comp.y + rp.y
      };
    });
  }

  function nextRefDes(type) {
    const def = COMPONENT_DEFS[type];
    const prefix = def.prefix;
    let num = 1;
    const existing = new Set(state.components.map(c => c.ref));
    while (existing.has(`${prefix}${num}`)) {
      num++;
    }
    return `${prefix}${num}`;
  }

  function parseValueNumber(str, defaultVal = 1000) {
    if (!str) return defaultVal;
    const m = String(str).trim().match(/^([0-9]*\.?[0-9]+)\s*([kKmMuUnNpP]?)/);
    if (!m) return defaultVal;
    let num = parseFloat(m[1]);
    const unit = m[2];
    if (unit === "k" || unit === "K") num *= 1e3;
    else if (unit === "M") num *= 1e6;
    else if (unit === "m") num *= 1e-3;
    else if (unit === "u" || unit === "U") num *= 1e-6;
    else if (unit === "n" || unit === "N") num *= 1e-9;
    else if (unit === "p" || unit === "P") num *= 1e-12;
    return num;
  }

  function showMessage(msg, timeout = 2800) {
    statusMsg.textContent = msg;
    clearTimeout(showMessage._timer);
    if (msg && timeout > 0) {
      showMessage._timer = setTimeout(() => {
        statusMsg.textContent = "";
      }, timeout);
    }
  }

  // =========================================================
  // 履歴 (Undo / Redo) と保存
  // =========================================================
  function pushHistory() {
    const snapshot = JSON.stringify({
      components: state.components,
      wires: state.wires
    });
    if (state.historyIndex >= 0 && state.history[state.historyIndex] === snapshot) {
      return;
    }
    state.history = state.history.slice(0, state.historyIndex + 1);
    state.history.push(snapshot);
    if (state.history.length > 50) {
      state.history.shift();
    } else {
      state.historyIndex++;
    }
    updateUndoRedoButtons();
    saveToStorage();
  }

  function undo() {
    if (state.historyIndex <= 0) return;
    state.historyIndex--;
    restoreSnapshot(state.history[state.historyIndex]);
    showMessage("元に戻しました");
  }

  function redo() {
    if (state.historyIndex >= state.history.length - 1) return;
    state.historyIndex++;
    restoreSnapshot(state.history[state.historyIndex]);
    showMessage("やり直しました");
  }

  function restoreSnapshot(json) {
    const data = JSON.parse(json);
    state.components = data.components || [];
    state.wires = data.wires || [];
    state.selectedId = null;
    state.selectedType = null;
    updateUndoRedoButtons();
    saveToStorage();
    renderAll();
  }

  function updateUndoRedoButtons() {
    btnUndo.disabled = state.historyIndex <= 0;
    btnRedo.disabled = state.historyIndex >= state.history.length - 1;
  }

  function saveToStorage() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ components: state.components, wires: state.wires })
      );
    } catch {
      // ignore quota errors
    }
  }

  // =========================================================
  // ネットリスト構築 & 簡易シミュレーション
  // =========================================================
  function pointOnSegment(px, py, ax, ay, bx, by) {
    const eps = 1e-4;
    if (Math.abs(ax - bx) < eps && Math.abs(px - ax) < eps) {
      return py >= Math.min(ay, by) - eps && py <= Math.max(ay, by) + eps;
    }
    if (Math.abs(ay - by) < eps && Math.abs(py - ay) < eps) {
      return px >= Math.min(ax, bx) - eps && px <= Math.max(ax, bx) + eps;
    }
    return false;
  }

  function buildNetlist() {
    // ワイヤーとピンの接続関係をUnion-Findでまとめる
    const parent = new Map();
    const find = (k) => {
      if (!parent.has(k)) parent.set(k, k);
      if (parent.get(k) !== k) parent.set(k, find(parent.get(k)));
      return parent.get(k);
    };
    const union = (a, b) => {
      const ra = find(a);
      const rb = find(b);
      if (ra !== rb) parent.set(ra, rb);
    };

    const coordMap = new Map(); // "x,y" -> nodeKey
    const registerCoord = (x, y, key) => {
      const ck = `${Math.round(x)},${Math.round(y)}`;
      if (coordMap.has(ck)) {
        union(coordMap.get(ck), key);
      } else {
        coordMap.set(ck, key);
        find(key);
      }
    };

    // ワイヤー登録
    state.wires.forEach((w) => {
      const wk = `w:${w.id}`;
      find(wk);
      w.points.forEach((pt) => registerCoord(pt.x, pt.y, wk));
    });

    // ピン登録
    state.components.forEach((comp) => {
      getCompPinsWorld(comp).forEach((p) => {
        const pk = `p:${comp.id}:${p.id}`;
        registerCoord(p.x, p.y, pk);
      });
    });

    // T字接続: 他のワイヤー端点やピンが、ワイヤー線分上にあれば結合
    state.wires.forEach((w) => {
      const wk = `w:${w.id}`;
      for (let i = 0; i < w.points.length - 1; i++) {
        const a = w.points[i];
        const b = w.points[i + 1];
        // ピンチェック
        state.components.forEach((comp) => {
          getCompPinsWorld(comp).forEach((p) => {
            if (pointOnSegment(p.x, p.y, a.x, a.y, b.x, b.y)) {
              union(wk, `p:${comp.id}:${p.id}`);
            }
          });
        });
        // 他ワイヤーの端点チェック
        state.wires.forEach((w2) => {
          if (w2.id === w.id) return;
          w2.points.forEach((pt) => {
            if (pointOnSegment(pt.x, pt.y, a.x, a.y, b.x, b.y)) {
              union(wk, `w:${w2.id}`);
            }
          });
        });
      }
    });

    const wireNet = new Map();
    const pinNet = new Map();
    state.wires.forEach((w) => wireNet.set(w.id, find(`w:${w.id}`)));
    state.components.forEach((c) => {
      getCompPinsWorld(c).forEach((p) => {
        pinNet.set(`${c.id}:${p.id}`, find(`p:${c.id}:${p.id}`));
      });
    });

    return { wireNet, pinNet };
  }

  function runSimulation() {
    const { wireNet, pinNet } = buildNetlist();
    const netVoltages = new Map();
    const compStates = new Map();

    // 固定電源ネットを収集
    const fixedNets = new Map(); // netId -> voltage
    state.components.forEach((c) => {
      if (c.type === "gnd") {
        fixedNets.set(pinNet.get(`${c.id}:in`), 0);
      } else if (c.type === "vcc") {
        const v = parseValueNumber(c.value, 5);
        fixedNets.set(pinNet.get(`${c.id}:out`), v);
      } else if (c.type === "vdc" || c.type === "battery") {
        const v = parseValueNumber(c.value, c.type === "battery" ? 1.5 : 5);
        const nPos = pinNet.get(`${c.id}:pos`);
        const nNeg = pinNet.get(`${c.id}:neg`);
        fixedNets.set(nNeg, 0);
        fixedNets.set(nPos, v);
      }
    });

    fixedNets.forEach((v, n) => netVoltages.set(n, v));

    // 反復ソルバ (ガウス・ザイデル緩和 + 非線形/論理素子)
    for (let iter = 0; iter < 24; iter++) {
      const accum = new Map(); // netId -> { sumGV, sumG }
      const addEdge = (n1, n2, g) => {
        const v1 = netVoltages.get(n1);
        const v2 = netVoltages.get(n2);
        if (v2 !== undefined && !fixedNets.has(n1)) {
          const a = accum.get(n1) || { sumGV: 0, sumG: 0 };
          a.sumGV += g * v2;
          a.sumG += g;
          accum.set(n1, a);
        }
        if (v1 !== undefined && !fixedNets.has(n2)) {
          const a = accum.get(n2) || { sumGV: 0, sumG: 0 };
          a.sumGV += g * v1;
          a.sumG += g;
          accum.set(n2, a);
        }
      };

      state.components.forEach((c) => {
        if (c.type === "resistor") {
          const r = Math.max(1, parseValueNumber(c.value, 1000));
          addEdge(pinNet.get(`${c.id}:p1`), pinNet.get(`${c.id}:p2`), 1 / r);
        } else if (c.type === "ammeter") {
          const r = Math.max(0.05, parseValueNumber(c.value, 0.1));
          addEdge(pinNet.get(`${c.id}:p1`), pinNet.get(`${c.id}:p2`), 1 / r);
        } else if (c.type === "inductor") {
          // DC定常では導通
          addEdge(pinNet.get(`${c.id}:p1`), pinNet.get(`${c.id}:p2`), 10);
        } else if (c.type === "switch" && c.closed) {
          addEdge(pinNet.get(`${c.id}:p1`), pinNet.get(`${c.id}:p2`), 100);
        } else if (c.type === "diode" || c.type === "led") {
          const nA = pinNet.get(`${c.id}:a`);
          const nK = pinNet.get(`${c.id}:k`);
          const vA = netVoltages.get(nA);
          const vK = netVoltages.get(nK);
          const vf = c.type === "led" ? 1.8 : 0.7;
          if (vA !== undefined && vK !== undefined && vA - vK >= vf - 0.05) {
            // 順方向導通モデル
            if (!fixedNets.has(nK)) {
              const a = accum.get(nK) || { sumGV: 0, sumG: 0 };
              a.sumGV += 0.05 * Math.max(0, vA - vf);
              a.sumG += 0.05;
              accum.set(nK, a);
            }
            if (!fixedNets.has(nA)) {
              const a = accum.get(nA) || { sumGV: 0, sumG: 0 };
              a.sumGV += 0.05 * (vK + vf);
              a.sumG += 0.05;
              accum.set(nA, a);
            }
          } else if (vA !== undefined && vK === undefined && vA > vf) {
            const a = accum.get(nK) || { sumGV: 0, sumG: 0 };
            a.sumGV += 0.01 * (vA - vf);
            a.sumG += 0.01;
            accum.set(nK, a);
          }
        } else if (c.type === "npn") {
          const nB = pinNet.get(`${c.id}:b`);
          const nC = pinNet.get(`${c.id}:c`);
          const nE = pinNet.get(`${c.id}:e`);
          const vB = netVoltages.get(nB);
          const vE = netVoltages.get(nE);
          if (vB !== undefined && vE !== undefined && vB - vE >= 0.65) {
            addEdge(nC, nE, 0.2);
          }
        } else if (["and", "or", "not", "nand", "xor"].includes(c.type)) {
          const vA = netVoltages.get(pinNet.get(`${c.id}:a`));
          const vB = c.type === "not" ? 0 : netVoltages.get(pinNet.get(`${c.id}:b`));
          const inA = vA !== undefined && vA >= 2.0;
          const inB = vB !== undefined && vB >= 2.0;
          let out = false;
          if (c.type === "and") out = inA && inB;
          else if (c.type === "or") out = inA || inB;
          else if (c.type === "not") out = !inA;
          else if (c.type === "nand") out = !(inA && inB);
          else if (c.type === "xor") out = inA !== inB;

          const nY = pinNet.get(`${c.id}:y`);
          if (!fixedNets.has(nY)) {
            netVoltages.set(nY, out ? 5.0 : 0.0);
          }
          compStates.set(c.id, { out });
        }
      });

      accum.forEach((a, n) => {
        if (a.sumG > 0 && !fixedNets.has(n)) {
          netVoltages.set(n, a.sumGV / a.sumG);
        }
      });
    }

    // LED点灯判定・部品ごとの詳細計算
    state.components.forEach((c) => {
      if (c.type === "led") {
        const vA = netVoltages.get(pinNet.get(`${c.id}:a`));
        const vK = netVoltages.get(pinNet.get(`${c.id}:k`));
        const lit = vA !== undefined && vK !== undefined && vA - vK >= 1.5;
        compStates.set(c.id, {
          lit,
          vA,
          vK,
          vd: vA !== undefined && vK !== undefined ? vA - vK : null
        });
      } else if (c.type === "probe") {
        const v = netVoltages.get(pinNet.get(`${c.id}:in`));
        compStates.set(c.id, { voltage: v });
      } else if (c.type === "voltmeter") {
        const v1 = netVoltages.get(pinNet.get(`${c.id}:p1`));
        const v2 = netVoltages.get(pinNet.get(`${c.id}:p2`));
        const voltage = v1 !== undefined && v2 !== undefined ? v1 - v2 : null;
        compStates.set(c.id, { v1, v2, voltage });
      } else if (c.type === "ammeter") {
        const v1 = netVoltages.get(pinNet.get(`${c.id}:p1`));
        const v2 = netVoltages.get(pinNet.get(`${c.id}:p2`));
        const r = Math.max(0.05, parseValueNumber(c.value, 0.1));
        const currentMa =
          v1 !== undefined && v2 !== undefined ? ((v1 - v2) / r) * 1000 : null;
        compStates.set(c.id, { v1, v2, currentMa });
      } else if (c.type === "resistor") {
        const v1 = netVoltages.get(pinNet.get(`${c.id}:p1`));
        const v2 = netVoltages.get(pinNet.get(`${c.id}:p2`));
        const r = Math.max(1, parseValueNumber(c.value, 1000));
        const currentMa =
          v1 !== undefined && v2 !== undefined ? ((v1 - v2) / r) * 1000 : null;
        compStates.set(c.id, { v1, v2, currentMa });
      }
    });

    state.simResults = { netVoltages, wireNet, pinNet, compStates };
  }

  // =========================================================
  // 描画 (SVG)
  // =========================================================
  function updateViewportTransform() {
    viewport.setAttribute(
      "transform",
      `translate(${state.view.x}, ${state.view.y}) scale(${state.view.zoom})`
    );
    zoomDisplay.textContent = `${Math.round(state.view.zoom * 100)}%`;
  }

  function renderAll() {
    if (state.simRunning) {
      runSimulation();
    }
    renderWires();
    renderJunctions();
    renderComponents();
    renderOverlays();
    updateInspector();
    renderBOM();
    updateStatusBar();
  }

  function renderWires() {
    layerWires.innerHTML = "";
    state.wires.forEach((w) => {
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.classList.add("wire-group");
      if (state.selectedType === "wire" && state.selectedId === w.id) {
        g.classList.add("selected");
      }
      g.dataset.id = w.id;

      const d = w.points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`).join(" ");

      const hit = document.createElementNS("http://www.w3.org/2000/svg", "path");
      hit.setAttribute("d", d);
      hit.classList.add("wire-hit");

      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", d);
      path.classList.add("wire-path");

      if (state.simRunning) {
        const netId = state.simResults.wireNet.get(w.id);
        const v = state.simResults.netVoltages.get(netId);
        if (v === undefined || v === null) {
          path.classList.add("sim-float");
        } else if (v <= 0.1) {
          path.classList.add("sim-gnd");
        } else if (v < 2.0) {
          path.classList.add("sim-low");
        } else {
          path.classList.add("sim-high");
        }
      }

      g.appendChild(hit);
      g.appendChild(path);
      layerWires.appendChild(g);
    });
  }

  function renderJunctions() {
    layerJunctions.innerHTML = "";
    // 同じ座標に3本以上のワイヤー端/セグメント交点がある場合に丸を描画
    const wireEndCounts = new Map();
    const addPt = (x, y) => {
      const k = `${Math.round(x)},${Math.round(y)}`;
      wireEndCounts.set(k, (wireEndCounts.get(k) || 0) + 1);
    };
    state.wires.forEach((w) => {
      if (w.points.length >= 2) {
        addPt(w.points[0].x, w.points[0].y);
        addPt(w.points[w.points.length - 1].x, w.points[w.points.length - 1].y);
      }
    });

    // 全ピンの座標セット
    const pinCoords = new Set();
    state.components.forEach((c) => {
      getCompPinsWorld(c).forEach((p) => {
        pinCoords.add(`${Math.round(p.x)},${Math.round(p.y)}`);
      });
    });

    // T字接続点もチェック
    const tConnectedKeys = new Set();
    state.wires.forEach((w) => {
      const endpoints = [w.points[0], w.points[w.points.length - 1]];
      endpoints.forEach((pt) => {
        state.wires.forEach((w2) => {
          if (w2.id === w.id) return;
          for (let i = 0; i < w2.points.length - 1; i++) {
            const a = w2.points[i];
            const b = w2.points[i + 1];
            const isEndpoint =
              (pt.x === a.x && pt.y === a.y) || (pt.x === b.x && pt.y === b.y);
            if (!isEndpoint && pointOnSegment(pt.x, pt.y, a.x, a.y, b.x, b.y)) {
              const k = `${Math.round(pt.x)},${Math.round(pt.y)}`;
              wireEndCounts.set(k, 3);
              tConnectedKeys.add(k);
            }
          }
        });
      });
    });

    wireEndCounts.forEach((cnt, key) => {
      if (cnt >= 3) {
        const [x, y] = key.split(",").map(Number);
        const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        dot.setAttribute("cx", x);
        dot.setAttribute("cy", y);
        dot.setAttribute("r", 4);
        dot.classList.add("junction-dot");
        layerJunctions.appendChild(dot);
      }
    });

    // 未接続の配線先端に丸を描画 (オプション)
    if (state.showOpenEndDots) {
      state.wires.forEach((w) => {
        if (w.points.length < 2) return;
        const endpoints = [w.points[0], w.points[w.points.length - 1]];
        endpoints.forEach((pt) => {
          const k = `${Math.round(pt.x)},${Math.round(pt.y)}`;
          const isConnected =
            pinCoords.has(k) ||
            tConnectedKeys.has(k) ||
            (wireEndCounts.get(k) || 0) >= 2;
          if (!isConnected) {
            const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            dot.setAttribute("cx", pt.x);
            dot.setAttribute("cy", pt.y);
            dot.setAttribute("r", 4);
            dot.classList.add("wire-open-end");
            if (state.simRunning) {
              const netId = state.simResults.wireNet.get(w.id);
              const v = state.simResults.netVoltages.get(netId);
              if (v === undefined || v === null) dot.classList.add("sim-float");
              else if (v <= 0.1) dot.classList.add("sim-gnd");
              else if (v < 2.0) dot.classList.add("sim-low");
              else dot.classList.add("sim-high");
            }
            layerJunctions.appendChild(dot);
          }
        });
      });
    }
  }

  function renderComponents() {
    layerComponents.innerHTML = "";
    state.components.forEach((comp) => {
      const def = COMPONENT_DEFS[comp.type];
      if (!def) return;

      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.classList.add("comp-group");
      if (state.selectedType === "component" && state.selectedId === comp.id) {
        g.classList.add("selected");
      }
      g.dataset.id = comp.id;
      g.setAttribute("transform", `translate(${comp.x}, ${comp.y})`);

      // 回転対象グループ
      const inner = document.createElementNS("http://www.w3.org/2000/svg", "g");
      inner.setAttribute("transform", `rotate(${comp.angle || 0})`);

      const b = def.bounds;
      const selectBox = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      selectBox.setAttribute("x", b.x - 4);
      selectBox.setAttribute("y", b.y - 4);
      selectBox.setAttribute("width", b.w + 8);
      selectBox.setAttribute("height", b.h + 8);
      selectBox.setAttribute("rx", 4);
      selectBox.classList.add("comp-select-box");
      selectBox.setAttribute("fill", "transparent");

      const simState = state.simRunning ? state.simResults.compStates.get(comp.id) : null;
      inner.innerHTML = def.renderSvg(comp, simState);
      inner.insertBefore(selectBox, inner.firstChild);

      // ピン描画
      def.pins.forEach((p) => {
        const hit = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        hit.setAttribute("cx", p.x);
        hit.setAttribute("cy", p.y);
        hit.setAttribute("r", 9);
        hit.classList.add("pin-hit");
        hit.dataset.compId = comp.id;
        hit.dataset.pinId = p.id;

        const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        dot.setAttribute("cx", p.x);
        dot.setAttribute("cy", p.y);
        dot.setAttribute("r", 3.2);
        dot.classList.add("pin-dot");

        inner.appendChild(hit);
        inner.appendChild(dot);
      });

      g.appendChild(inner);

      // ラベル (回転させず読みやすく表示)
      const labelRef = document.createElementNS("http://www.w3.org/2000/svg", "text");
      labelRef.setAttribute("x", 0);
      labelRef.setAttribute("y", -28);
      labelRef.setAttribute("text-anchor", "middle");
      labelRef.classList.add("comp-label-ref");
      labelRef.textContent = comp.ref || "";

      const labelVal = document.createElementNS("http://www.w3.org/2000/svg", "text");
      labelVal.setAttribute("x", 0);
      labelVal.setAttribute("y", 36);
      labelVal.setAttribute("text-anchor", "middle");
      labelVal.classList.add("comp-label-val");
      labelVal.textContent = comp.value || "";

      g.appendChild(labelRef);
      if (comp.type !== "gnd" && comp.type !== "probe") {
        g.appendChild(labelVal);
      }

      layerComponents.appendChild(g);
    });
  }

  function createOverlayBadge(x, y, text) {
    const width = Math.max(52, text.length * 7.5 + 14);
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("transform", `translate(${x}, ${y})`);

    const bg = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    bg.setAttribute("x", -width / 2);
    bg.setAttribute("y", -12);
    bg.setAttribute("width", width);
    bg.setAttribute("height", 18);
    bg.classList.add("probe-badge-bg");

    const txt = document.createElementNS("http://www.w3.org/2000/svg", "text");
    txt.setAttribute("x", 0);
    txt.setAttribute("y", 1);
    txt.setAttribute("text-anchor", "middle");
    txt.classList.add("probe-badge-text");
    txt.textContent = text;

    g.appendChild(bg);
    g.appendChild(txt);
    layerOverlays.appendChild(g);
  }

  function renderOverlays() {
    layerOverlays.innerHTML = "";
    if (!state.simRunning) return;

    state.components.forEach((comp) => {
      const st = state.simResults.compStates.get(comp.id);
      if (comp.type === "probe") {
        const text =
          st && st.voltage !== undefined && st.voltage !== null
            ? `${st.voltage.toFixed(2)}V`
            : "---";
        createOverlayBadge(comp.x, comp.y - 34, text);
      } else if (comp.type === "voltmeter") {
        const text =
          st && st.voltage !== undefined && st.voltage !== null
            ? `${st.voltage.toFixed(2)}V`
            : "---";
        createOverlayBadge(comp.x, comp.y - 38, text);
      } else if (comp.type === "ammeter") {
        let text = "---";
        if (st && st.currentMa !== null && st.currentMa !== undefined) {
          text =
            Math.abs(st.currentMa) >= 1000
              ? `${(st.currentMa / 1000).toFixed(2)}A`
              : `${st.currentMa.toFixed(1)}mA`;
        }
        createOverlayBadge(comp.x, comp.y - 38, text);
      }
    });
  }

  function renderWirePreview() {
    layerPreview.innerHTML = "";
    if (state.tool === "wire" && interact.wirePoints && interact.wirePoints.length > 0) {
      const last = interact.wirePoints[interact.wirePoints.length - 1];
      const cur = interact.mouseWorld;
      const pts = [...interact.wirePoints];
      // 直交ルーティング (水平優先L字)
      if (cur.x !== last.x && cur.y !== last.y) {
        pts.push({ x: cur.x, y: last.y });
      }
      pts.push({ x: cur.x, y: cur.y });

      const d = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`).join(" ");
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", d);
      path.classList.add("wire-preview");
      layerPreview.appendChild(path);
    } else if (state.placingType) {
      const def = COMPONENT_DEFS[state.placingType];
      if (!def) return;
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.setAttribute("transform", `translate(${interact.mouseWorld.x}, ${interact.mouseWorld.y})`);
      g.setAttribute("opacity", "0.55");
      g.innerHTML = def.renderSvg({}, null);
      layerPreview.appendChild(g);
    }
  }

  // =========================================================
  // インスペクタ & BOM
  // =========================================================
  function updateInspector() {
    const hasComp = state.selectedType === "component";
    const hasWire = state.selectedType === "wire";

    btnRotate.disabled = !hasComp;
    btnDelete.disabled = !(hasComp || hasWire);

    noSelectionEl.classList.toggle("hidden", hasComp || hasWire);
    propFormEl.classList.toggle("hidden", !hasComp);
    wireSelectionEl.classList.toggle("hidden", !hasWire);

    if (hasComp) {
      const comp = state.components.find((c) => c.id === state.selectedId);
      if (!comp) return;
      const def = COMPONENT_DEFS[comp.type];
      propType.value = def.name;
      propRef.value = comp.ref || "";
      propValue.value = comp.value || "";
      propValueLabel.textContent = def.valueLabel || "値";
      propAngleVal.textContent = `${comp.angle || 0}°`;

      propColorGroup.classList.toggle("hidden", !def.hasColor);
      if (def.hasColor) {
        propColor.value = comp.color || "#ef4444";
      }

      propSwitchGroup.classList.toggle("hidden", !def.hasSwitch);
      if (def.hasSwitch) {
        propSwitchToggle.textContent = comp.closed ? "ON (導通)" : "OFF (開放)";
        propSwitchToggle.classList.toggle("on", !!comp.closed);
      }

      propSimInfo.classList.toggle("hidden", !state.simRunning);
      if (state.simRunning) {
        const lines = [];
        def.pins.forEach((p) => {
          const nid = state.simResults.pinNet.get(`${comp.id}:${p.id}`);
          const v = state.simResults.netVoltages.get(nid);
          lines.push(`Pin ${p.name}: ${v !== undefined ? v.toFixed(2) + "V" : "未接続"}`);
        });
        const st = state.simResults.compStates.get(comp.id);
        if (comp.type === "led" && st) {
          lines.push(`状態: ${st.lit ? "点灯中" : "消灯"}`);
        } else if ((comp.type === "resistor" || comp.type === "ammeter") && st && st.currentMa !== null) {
          lines.push(`電流: ${st.currentMa.toFixed(2)} mA`);
        } else if (comp.type === "voltmeter" && st && st.voltage !== null) {
          lines.push(`電位差: ${st.voltage.toFixed(2)} V`);
        }
        propSimDetail.innerHTML = lines.join("<br>");
      }
    } else if (hasWire) {
      if (state.simRunning) {
        const nid = state.simResults.wireNet.get(state.selectedId);
        const v = state.simResults.netVoltages.get(nid);
        wireSimDetail.textContent =
          v !== undefined ? `電位: ${v.toFixed(2)} V` : "電位: 未接続 (フローティング)";
      } else {
        wireSimDetail.textContent = "シミュレーションOFF";
      }
    }
  }

  function renderBOM() {
    bomTbody.innerHTML = "";
    const sorted = [...state.components].sort((a, b) =>
      (a.ref || "").localeCompare(b.ref || "", undefined, { numeric: true })
    );
    sorted.forEach((comp) => {
      const def = COMPONENT_DEFS[comp.type];
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${comp.ref || "-"}</td>
        <td>${def ? def.name : comp.type}</td>
        <td>${comp.value || "-"}</td>
      `;
      tr.addEventListener("click", () => {
        state.selectedType = "component";
        state.selectedId = comp.id;
        renderAll();
      });
      bomTbody.appendChild(tr);
    });
  }

  function updateStatusBar() {
    const modeNames = { select: "選択", wire: "配線", pan: "画面移動" };
    statusMode.textContent = state.placingType
      ? `配置中: ${COMPONENT_DEFS[state.placingType].name}`
      : `モード: ${modeNames[state.tool] || state.tool}`;
    statusCounts.textContent = `部品: ${state.components.length} / 配線: ${state.wires.length}`;
  }

  // =========================================================
  // パレット生成
  // =========================================================
  function buildPalette(filter = "") {
    const list = document.getElementById("palette-list");
    list.innerHTML = "";
    const kw = filter.trim().toLowerCase();

    const categories = new Map();
    Object.entries(COMPONENT_DEFS).forEach(([type, def]) => {
      if (kw && !def.name.toLowerCase().includes(kw) && !type.toLowerCase().includes(kw)) {
        return;
      }
      if (!categories.has(def.category)) categories.set(def.category, []);
      categories.get(def.category).push({ type, def });
    });

    categories.forEach((items, catName) => {
      const catEl = document.createElement("div");
      catEl.classList.add("palette-category");

      const title = document.createElement("div");
      title.classList.add("palette-cat-title");
      title.textContent = catName;
      catEl.appendChild(title);

      const grid = document.createElement("div");
      grid.classList.add("palette-grid");

      items.forEach(({ type, def }) => {
        const item = document.createElement("button");
        item.type = "button";
        item.classList.add("palette-item");
        if (state.placingType === type) item.classList.add("placing");
        item.draggable = true;
        item.innerHTML = `
          <svg viewBox="-46 -32 92 64">${def.renderSvg({}, null)}</svg>
          <span class="palette-item-label">${def.name}</span>
        `;
        item.addEventListener("click", () => {
          state.placingType = state.placingType === type ? null : type;
          setTool("select");
          buildPalette(document.getElementById("palette-search").value);
          updateStatusBar();
          if (state.placingType) {
            showMessage(`${def.name}: キャンバスをクリックして配置 (Escで解除)`);
          }
        });
        item.addEventListener("dragstart", (e) => {
          e.dataTransfer.setData("text/plain", type);
        });
        grid.appendChild(item);
      });

      catEl.appendChild(grid);
      list.appendChild(catEl);
    });
  }

  // =========================================================
  // 操作アクション
  // =========================================================
  function setTool(tool) {
    state.tool = tool;
    if (tool !== "wire") {
      interact.wirePoints = null;
      layerPreview.innerHTML = "";
    }
    document.querySelectorAll(".tool-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tool === tool);
    });
    svg.classList.toggle("mode-wire", tool === "wire");
    svg.classList.toggle("mode-pan", tool === "pan");
    updateStatusBar();
  }

  function addComponent(type, x, y) {
    const def = COMPONENT_DEFS[type];
    if (!def) return null;
    const comp = {
      id: uid("c"),
      type,
      ref: nextRefDes(type),
      value: def.defaultValue,
      x: snap(x),
      y: snap(y),
      angle: 0
    };
    if (def.hasColor) comp.color = "#ef4444";
    if (def.hasSwitch) comp.closed = false;
    state.components.push(comp);
    state.selectedType = "component";
    state.selectedId = comp.id;
    pushHistory();
    renderAll();
    return comp;
  }

  function rotateSelected() {
    if (state.selectedType !== "component") return;
    const comp = state.components.find((c) => c.id === state.selectedId);
    if (!comp) return;
    comp.angle = ((comp.angle || 0) + 90) % 360;
    pushHistory();
    renderAll();
  }

  function deleteSelected() {
    if (!state.selectedId) return;
    if (state.selectedType === "component") {
      state.components = state.components.filter((c) => c.id !== state.selectedId);
    } else if (state.selectedType === "wire") {
      state.wires = state.wires.filter((w) => w.id !== state.selectedId);
    }
    state.selectedId = null;
    state.selectedType = null;
    pushHistory();
    renderAll();
  }

  function findNearbyPin(wx, wy, threshold = 14) {
    for (const comp of state.components) {
      for (const p of getCompPinsWorld(comp)) {
        if (Math.hypot(p.x - wx, p.y - wy) <= threshold) {
          return p;
        }
      }
    }
    return null;
  }

  function finishWire(endPt) {
    if (!interact.wirePoints || interact.wirePoints.length === 0) return;
    const last = interact.wirePoints[interact.wirePoints.length - 1];
    const pts = [...interact.wirePoints];
    if (endPt.x !== last.x && endPt.y !== last.y) {
      pts.push({ x: endPt.x, y: last.y });
    }
    if (endPt.x !== last.x || endPt.y !== last.y) {
      pts.push({ x: endPt.x, y: endPt.y });
    }
    if (pts.length >= 2) {
      state.wires.push({ id: uid("w"), points: pts });
      pushHistory();
    }
    interact.wirePoints = null;
    layerPreview.innerHTML = "";
    renderAll();
  }

  function zoomBy(factor, cx, cy) {
    const rect = svg.getBoundingClientRect();
    const px = cx !== undefined ? cx : rect.width / 2;
    const py = cy !== undefined ? cy : rect.height / 2;
    const newZoom = Math.min(3, Math.max(0.25, state.view.zoom * factor));
    const ratio = newZoom / state.view.zoom;
    state.view.x = px - (px - state.view.x) * ratio;
    state.view.y = py - (py - state.view.y) * ratio;
    state.view.zoom = newZoom;
    updateViewportTransform();
  }

  function fitToView() {
    const rect = svg.getBoundingClientRect();
    if (state.components.length === 0 && state.wires.length === 0) {
      state.view = { x: rect.width / 2, y: rect.height / 2, zoom: 1 };
      updateViewportTransform();
      return;
    }
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    state.components.forEach((c) => {
      minX = Math.min(minX, c.x - 60);
      minY = Math.min(minY, c.y - 60);
      maxX = Math.max(maxX, c.x + 60);
      maxY = Math.max(maxY, c.y + 60);
    });
    state.wires.forEach((w) => {
      w.points.forEach((p) => {
        minX = Math.min(minX, p.x - 20);
        minY = Math.min(minY, p.y - 20);
        maxX = Math.max(maxX, p.x + 20);
        maxY = Math.max(maxY, p.y + 20);
      });
    });
    const bw = Math.max(120, maxX - minX);
    const bh = Math.max(120, maxY - minY);
    const zoom = Math.min(1.8, Math.max(0.3, Math.min(rect.width / bw, rect.height / bh) * 0.82));
    state.view.zoom = zoom;
    state.view.x = rect.width / 2 - ((minX + maxX) / 2) * zoom;
    state.view.y = rect.height / 2 - ((minY + maxY) / 2) * zoom;
    updateViewportTransform();
  }

  // =========================================================
  // サンプル回路プリセット
  // =========================================================
  const PRESETS = {
    "led-basic": {
      components: [
        { id: "c1", type: "vdc", ref: "V1", value: "5V", x: -160, y: 0, angle: 0 },
        { id: "c2", type: "switch", ref: "SW1", value: "Power", x: -60, y: -80, angle: 0, closed: true },
        { id: "c3", type: "resistor", ref: "R1", value: "330Ω", x: 60, y: -80, angle: 0 },
        { id: "c4", type: "led", ref: "LED1", value: "Red", x: 140, y: 0, angle: 90, color: "#ef4444" },
        { id: "c5", type: "gnd", ref: "GND1", value: "0V", x: -160, y: 100, angle: 0 }
      ],
      wires: [
        { id: "w1", points: [{ x: -160, y: -40 }, { x: -160, y: -80 }, { x: -100, y: -80 }] },
        { id: "w2", points: [{ x: -20, y: -80 }, { x: 20, y: -80 }] },
        { id: "w3", points: [{ x: 100, y: -80 }, { x: 140, y: -80 }, { x: 140, y: -40 }] },
        { id: "w4", points: [{ x: 140, y: 40 }, { x: 140, y: 80 }, { x: -160, y: 80 }, { x: -160, y: 40 }] },
        { id: "w5", points: [{ x: -160, y: 40 }, { x: -160, y: 80 }] }
      ]
    },
    "voltage-divider": {
      components: [
        { id: "c1", type: "vdc", ref: "V1", value: "10V", x: -120, y: 0, angle: 0 },
        { id: "c2", type: "resistor", ref: "R1", value: "1kΩ", x: 40, y: -40, angle: 90 },
        { id: "c3", type: "resistor", ref: "R2", value: "1kΩ", x: 40, y: 60, angle: 90 },
        { id: "c4", type: "probe", ref: "P1", value: "Vout", x: 120, y: -10, angle: 0 },
        { id: "c5", type: "gnd", ref: "GND1", value: "0V", x: -120, y: 120, angle: 0 }
      ],
      wires: [
        { id: "w1", points: [{ x: -120, y: -40 }, { x: -120, y: -80 }, { x: 40, y: -80 }] },
        { id: "w2", points: [{ x: 40, y: 0 }, { x: 40, y: 20 }] },
        { id: "w3", points: [{ x: 40, y: 10 }, { x: 120, y: 10 }] },
        { id: "w4", points: [{ x: 40, y: 100 }, { x: -120, y: 100 }, { x: -120, y: 40 }] }
      ]
    },
    "logic-and": {
      components: [
        { id: "c1", type: "vcc", ref: "VCC1", value: "5V", x: -200, y: -100, angle: 0 },
        { id: "c2", type: "switch", ref: "SW1", value: "Input A", x: -120, y: -40, angle: 0, closed: true },
        { id: "c3", type: "switch", ref: "SW2", value: "Input B", x: -120, y: 40, angle: 0, closed: true },
        { id: "c4", type: "and", ref: "U1", value: "AND", x: 20, y: 0, angle: 0 },
        { id: "c5", type: "resistor", ref: "R1", value: "330Ω", x: 120, y: 0, angle: 0 },
        { id: "c6", type: "led", ref: "LED1", value: "Green", x: 200, y: 60, angle: 90, color: "#22c55e" },
        { id: "c7", type: "gnd", ref: "GND1", value: "0V", x: 200, y: 140, angle: 0 }
      ],
      wires: [
        { id: "w1", points: [{ x: -200, y: -80 }, { x: -200, y: -40 }, { x: -160, y: -40 }] },
        { id: "w2", points: [{ x: -200, y: -40 }, { x: -200, y: 40 }, { x: -160, y: 40 }] },
        { id: "w3", points: [{ x: -80, y: -40 }, { x: -40, y: -40 }, { x: -40, y: -20 }, { x: -20, y: -20 }] },
        { id: "w4", points: [{ x: -80, y: 40 }, { x: -40, y: 40 }, { x: -40, y: 20 }, { x: -20, y: 20 }] },
        { id: "w5", points: [{ x: 60, y: 0 }, { x: 80, y: 0 }] },
        { id: "w6", points: [{ x: 160, y: 0 }, { x: 200, y: 0 }, { x: 200, y: 20 }] },
        { id: "w7", points: [{ x: 200, y: 100 }, { x: 200, y: 120 }] }
      ]
    }
  };

  function loadPreset(key, autoSim = false) {
    const preset = PRESETS[key];
    if (!preset) return;
    state.components = JSON.parse(JSON.stringify(preset.components));
    state.wires = JSON.parse(JSON.stringify(preset.wires));
    state.selectedId = null;
    state.selectedType = null;
    if (autoSim) {
      setSimulation(true);
    }
    pushHistory();
    renderAll();
    fitToView();
  }

  function setSimulation(running) {
    state.simRunning = running;
    btnSim.classList.toggle("running", running);
    simLabel.textContent = running ? "シミュレーション: ON" : "シミュレーション: OFF";
    renderAll();
  }

  // =========================================================
  // イベントリスナー
  // =========================================================
  svg.addEventListener("pointerdown", (e) => {
    const world = clientToWorld(e.clientX, e.clientY);
    const sx = snap(world.x);
    const sy = snap(world.y);

    // 中ボタンまたはパンモード
    if (e.button === 1 || state.tool === "pan") {
      interact.panning = true;
      interact.panStart = { x: e.clientX, y: e.clientY };
      interact.viewStart = { x: state.view.x, y: state.view.y };
      svg.classList.add("panning");
      return;
    }

    // 右クリックで配線キャンセルまたは配置キャンセル
    if (e.button === 2) {
      if (interact.wirePoints) {
        interact.wirePoints = null;
        layerPreview.innerHTML = "";
        showMessage("配線をキャンセルしました");
      } else if (state.placingType) {
        state.placingType = null;
        buildPalette(document.getElementById("palette-search").value);
        updateStatusBar();
      }
      return;
    }

    if (e.button !== 0) return;

    // 部品配置モード
    if (state.placingType) {
      addComponent(state.placingType, sx, sy);
      return;
    }

    // 配線モード
    if (state.tool === "wire") {
      const pin = findNearbyPin(world.x, world.y);
      const pt = pin ? { x: pin.x, y: pin.y } : { x: sx, y: sy };

      if (!interact.wirePoints) {
        interact.wirePoints = [pt];
      } else {
        const last = interact.wirePoints[interact.wirePoints.length - 1];
        if (pin) {
          finishWire(pt);
        } else {
          // 経由点追加
          if (pt.x !== last.x && pt.y !== last.y) {
            interact.wirePoints.push({ x: pt.x, y: last.y });
          }
          if (pt.x !== last.x || pt.y !== last.y) {
            interact.wirePoints.push(pt);
          }
          // ダブルクリック相当や既存ワイヤー上なら確定
          if (e.detail >= 2) {
            finishWire(pt);
          }
        }
      }
      return;
    }

    // 選択モード: ピンをクリックしたら配線開始ショートカット
    const pinEl = e.target.closest(".pin-hit");
    if (pinEl) {
      const comp = state.components.find((c) => c.id === pinEl.dataset.compId);
      if (comp) {
        const pin = getCompPinsWorld(comp).find((p) => p.id === pinEl.dataset.pinId);
        if (pin) {
          setTool("wire");
          interact.wirePoints = [{ x: pin.x, y: pin.y }];
          return;
        }
      }
    }

    // 部品クリック
    const compEl = e.target.closest(".comp-group");
    if (compEl) {
      const id = compEl.dataset.id;
      state.selectedType = "component";
      state.selectedId = id;
      const comp = state.components.find((c) => c.id === id);
      interact.draggingComp = comp;
      interact.dragOffset = { x: world.x - comp.x, y: world.y - comp.y };
      interact.dragStartPos = { x: comp.x, y: comp.y };
      interact.didMove = false;
      renderAll();
      return;
    }

    // 配線クリック
    const wireEl = e.target.closest(".wire-group");
    if (wireEl) {
      state.selectedType = "wire";
      state.selectedId = wireEl.dataset.id;
      renderAll();
      return;
    }

    // 何もない場所をクリック -> 選択解除
    state.selectedType = null;
    state.selectedId = null;
    renderAll();
  });

  window.addEventListener("pointermove", (e) => {
    const world = clientToWorld(e.clientX, e.clientY);
    const sx = snap(world.x);
    const sy = snap(world.y);
    const pin = findNearbyPin(world.x, world.y);
    interact.mouseWorld = pin ? { x: pin.x, y: pin.y } : { x: sx, y: sy };
    statusCoords.textContent = `X: ${interact.mouseWorld.x}, Y: ${interact.mouseWorld.y}`;

    if (interact.panning) {
      state.view.x = interact.viewStart.x + (e.clientX - interact.panStart.x);
      state.view.y = interact.viewStart.y + (e.clientY - interact.panStart.y);
      updateViewportTransform();
      return;
    }

    if (interact.draggingComp) {
      const nx = snap(world.x - interact.dragOffset.x);
      const ny = snap(world.y - interact.dragOffset.y);
      if (nx !== interact.draggingComp.x || ny !== interact.draggingComp.y) {
        interact.draggingComp.x = nx;
        interact.draggingComp.y = ny;
        interact.didMove = true;
        renderAll();
      }
      return;
    }

    if (interact.wirePoints || state.placingType) {
      renderWirePreview();
    }
  });

  window.addEventListener("pointerup", () => {
    if (interact.panning) {
      interact.panning = false;
      svg.classList.remove("panning");
    }
    if (interact.draggingComp) {
      const comp = interact.draggingComp;
      if (interact.didMove) {
        pushHistory();
      } else if (comp.type === "switch" && state.simRunning) {
        // シミュレーション中にスイッチをクリックでON/OFF切替
        comp.closed = !comp.closed;
        pushHistory();
        renderAll();
      }
      interact.draggingComp = null;
    }
  });

  svg.addEventListener("contextmenu", (e) => e.preventDefault());

  svg.addEventListener("wheel", (e) => {
    e.preventDefault();
    const rect = svg.getBoundingClientRect();
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    zoomBy(factor, e.clientX - rect.left, e.clientY - rect.top);
  }, { passive: false });

  // パレットからのドラッグ＆ドロップ
  svg.addEventListener("dragover", (e) => e.preventDefault());
  svg.addEventListener("drop", (e) => {
    e.preventDefault();
    const type = e.dataTransfer.getData("text/plain");
    if (COMPONENT_DEFS[type]) {
      const world = clientToWorld(e.clientX, e.clientY);
      addComponent(type, world.x, world.y);
    }
  });

  // キーボードショートカット
  window.addEventListener("keydown", (e) => {
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      if (e.shiftKey) redo();
      else undo();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
      e.preventDefault();
      redo();
    } else if (e.key === "v" || e.key === "V") {
      setTool("select");
    } else if (e.key === "w" || e.key === "W") {
      setTool("wire");
    } else if (e.key === "h" || e.key === "H") {
      setTool("pan");
    } else if (e.key === "r" || e.key === "R") {
      rotateSelected();
    } else if (e.key === "Delete" || e.key === "Backspace") {
      deleteSelected();
    } else if (e.key === " ") {
      e.preventDefault();
      setSimulation(!state.simRunning);
    } else if (e.key === "Escape") {
      interact.wirePoints = null;
      state.placingType = null;
      layerPreview.innerHTML = "";
      buildPalette(document.getElementById("palette-search").value);
      setTool("select");
    }
  });

  // ツールバーボタン
  document.querySelectorAll(".tool-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.placingType = null;
      buildPalette(document.getElementById("palette-search").value);
      setTool(btn.dataset.tool);
    });
  });

  btnUndo.addEventListener("click", undo);
  btnRedo.addEventListener("click", redo);
  btnRotate.addEventListener("click", rotateSelected);
  btnDelete.addEventListener("click", deleteSelected);
  btnSim.addEventListener("click", () => setSimulation(!state.simRunning));

  document.getElementById("btn-zoom-in").addEventListener("click", () => zoomBy(1.2));
  document.getElementById("btn-zoom-out").addEventListener("click", () => zoomBy(0.83));
  document.getElementById("btn-zoom-fit").addEventListener("click", fitToView);

  btnGridSnap.addEventListener("click", () => {
    state.gridSnap = !state.gridSnap;
    btnGridSnap.classList.toggle("active", state.gridSnap);
  });

  btnOpenEndDot.addEventListener("click", () => {
    state.showOpenEndDots = !state.showOpenEndDots;
    btnOpenEndDot.classList.toggle("active", state.showOpenEndDots);
    renderJunctions();
    showMessage(
      state.showOpenEndDots ? "未接続の配線先端に丸を表示します" : "先端の丸を非表示にしました"
    );
  });

  // サンプル・出力・保存
  document.getElementById("preset-select").addEventListener("change", (e) => {
    if (e.target.value) {
      loadPreset(e.target.value, true);
      showMessage("サンプル回路を読み込みました");
      e.target.value = "";
    }
  });

  document.getElementById("btn-clear").addEventListener("click", () => {
    if (state.components.length === 0 && state.wires.length === 0) return;
    if (!confirm("キャンバス上のすべての部品と配線を削除しますか？")) return;
    state.components = [];
    state.wires = [];
    state.selectedId = null;
    state.selectedType = null;
    pushHistory();
    renderAll();
  });

  document.getElementById("btn-export-json").addEventListener("click", () => {
    const data = JSON.stringify({ components: state.components, wires: state.wires }, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "circuit-schematic.json";
    a.click();
    URL.revokeObjectURL(url);
    showMessage("JSONファイルを保存しました");
  });

  document.getElementById("input-import-json").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        state.components = Array.isArray(data.components) ? data.components : [];
        state.wires = Array.isArray(data.wires) ? data.wires : [];
        state.selectedId = null;
        state.selectedType = null;
        pushHistory();
        renderAll();
        fitToView();
        showMessage("回路データを読み込みました");
      } catch {
        alert("JSONファイルの読み込みに失敗しました。");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  });

  // =========================================================
  // 画像エクスポート (SVG / PNG / JPG)
  // =========================================================
  function computeCircuitBounds() {
    if (state.components.length === 0 && state.wires.length === 0) {
      return { minX: -200, minY: -150, width: 400, height: 300 };
    }
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    state.components.forEach((c) => {
      minX = Math.min(minX, c.x - 65);
      minY = Math.min(minY, c.y - 65);
      maxX = Math.max(maxX, c.x + 65);
      maxY = Math.max(maxY, c.y + 65);
    });
    state.wires.forEach((w) => {
      w.points.forEach((p) => {
        minX = Math.min(minX, p.x - 24);
        minY = Math.min(minY, p.y - 24);
        maxX = Math.max(maxX, p.x + 24);
        maxY = Math.max(maxY, p.y + 24);
      });
    });
    const pad = 20;
    minX = Math.floor(minX - pad);
    minY = Math.floor(minY - pad);
    maxX = Math.ceil(maxX + pad);
    maxY = Math.ceil(maxY + pad);
    return {
      minX,
      minY,
      width: Math.max(120, maxX - minX),
      height: Math.max(120, maxY - minY)
    };
  }

  function buildExportSvg({ bgMode, wireColorMode, customWireColor }) {
    const bounds = computeCircuitBounds();
    const isLight = bgMode === "white";
    const bgColor = bgMode === "dark" ? "#0b1120" : bgMode === "white" ? "#ffffff" : "none";

    const clone = svg.cloneNode(true);
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("viewBox", `${bounds.minX} ${bounds.minY} ${bounds.width} ${bounds.height}`);
    clone.setAttribute("width", String(bounds.width));
    clone.setAttribute("height", String(bounds.height));
    clone.removeAttribute("class");

    const gridBg = clone.querySelector("#grid-bg");
    if (gridBg) gridBg.remove();
    const previewLayer = clone.querySelector("#layer-preview");
    if (previewLayer) previewLayer.remove();

    // ヒット判定や選択枠などエディタ専用要素を除去
    clone.querySelectorAll(".wire-hit, .pin-hit, .comp-select-box").forEach((el) => el.remove());
    clone.querySelectorAll(".selected").forEach((el) => el.classList.remove("selected"));

    const vp = clone.querySelector("#viewport");
    if (vp) {
      vp.setAttribute("transform", "");
      if (bgColor !== "none") {
        const bgRect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        bgRect.setAttribute("x", String(bounds.minX));
        bgRect.setAttribute("y", String(bounds.minY));
        bgRect.setAttribute("width", String(bounds.width));
        bgRect.setAttribute("height", String(bounds.height));
        bgRect.setAttribute("fill", bgColor);
        vp.insertBefore(bgRect, vp.firstChild);
      }
    }

    const useCustom = wireColorMode === "custom";
    const bodyColor = useCustom ? customWireColor : isLight ? "#0f172a" : "#e2e8f0";
    const fillColor = isLight ? "#ffffff" : "#1e293b";
    const refColor = useCustom ? customWireColor : isLight ? "#0f172a" : "#f8fafc";
    const valColor = useCustom ? customWireColor : isLight ? "#475569" : "#94a3b8";
    const pinFill = useCustom ? customWireColor : "#38bdf8";
    const pinStroke = isLight ? "#ffffff" : "#0b1120";
    const openEndFill = bgColor !== "none" ? bgColor : fillColor;
    const badgeStroke = useCustom ? customWireColor : "#38bdf8";
    const badgeText = useCustom ? customWireColor : "#facc15";
    const badgeBg = isLight ? "#ffffff" : "#0f172a";

    if (useCustom) {
      clone.querySelectorAll("#layer-components *").forEach((el) => {
        const s = el.getAttribute("stroke");
        if (s && s !== "none" && s !== "transparent") {
          el.setAttribute("stroke", customWireColor);
        }
        const f = el.getAttribute("fill");
        if (
          f &&
          f !== "none" &&
          f !== "transparent" &&
          !el.classList.contains("comp-fill") &&
          !el.classList.contains("pin-dot")
        ) {
          el.setAttribute("fill", customWireColor);
        }
      });
    }

    const wireRule = useCustom
      ? `
          .wire-path,
          .wire-path.sim-high,
          .wire-path.sim-low,
          .wire-path.sim-gnd,
          .wire-path.sim-float { stroke: ${customWireColor}; }
          .junction-dot { fill: ${customWireColor}; }
          .wire-open-end,
          .wire-open-end.sim-high,
          .wire-open-end.sim-low,
          .wire-open-end.sim-gnd,
          .wire-open-end.sim-float { stroke: ${customWireColor}; }
        `
      : `
          .wire-path { stroke: #38bdf8; }
          .wire-path.sim-high { stroke: #f97316; }
          .wire-path.sim-low { stroke: #3b82f6; }
          .wire-path.sim-gnd { stroke: #22c55e; }
          .wire-path.sim-float { stroke: #64748b; }
          .junction-dot { fill: #38bdf8; }
          .wire-open-end { stroke: #38bdf8; }
          .wire-open-end.sim-high { stroke: #f97316; }
          .wire-open-end.sim-low { stroke: #3b82f6; }
          .wire-open-end.sim-gnd { stroke: #22c55e; }
          .wire-open-end.sim-float { stroke: #64748b; }
        `;

    const styleEl = document.createElementNS("http://www.w3.org/2000/svg", "style");
    styleEl.textContent = `
      text { font-family: "Segoe UI", "Hiragino Kaku Gothic ProN", "Yu Gothic UI", sans-serif; }
      .comp-body { stroke: ${bodyColor}; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; fill: none; }
      .comp-fill { fill: ${fillColor}; stroke: ${bodyColor}; stroke-width: 2; }
      .comp-label-ref { fill: ${refColor}; font-size: 11px; font-weight: 700; font-family: Consolas, monospace; }
      .comp-label-val { fill: ${valColor}; font-size: 10px; font-family: Consolas, monospace; }
      .pin-dot { fill: ${pinFill}; stroke: ${pinStroke}; stroke-width: 1.2; }
      .wire-path { fill: none; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; }
      .wire-open-end { fill: ${openEndFill}; stroke-width: 2.2; }
      .probe-badge-bg { fill: ${badgeBg}; stroke: ${badgeStroke}; stroke-width: 1.5; rx: 4; }
      .probe-badge-text { fill: ${badgeText}; font-size: 11px; font-weight: 700; font-family: Consolas, monospace; }
      ${wireRule}
    `;
    clone.insertBefore(styleEl, clone.firstChild);

    const serializer = new XMLSerializer();
    return {
      source: '<?xml version="1.0" encoding="UTF-8"?>\n' + serializer.serializeToString(clone),
      width: bounds.width,
      height: bounds.height
    };
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const exportModal = document.getElementById("export-modal");
  const exportFormatEl = document.getElementById("export-format");
  const exportBgEl = document.getElementById("export-bg");
  const exportWireModeEl = document.getElementById("export-wire-mode");
  const exportWireColorGroup = document.getElementById("export-wire-color-group");
  const exportWireColorEl = document.getElementById("export-wire-color");
  const exportWireColorHexEl = document.getElementById("export-wire-color-hex");
  const exportScaleGroup = document.getElementById("export-scale-group");
  const exportScaleEl = document.getElementById("export-scale");

  function syncExportModalFields() {
    const fmt = exportFormatEl.value;
    exportScaleGroup.classList.toggle("hidden", fmt === "svg");
    exportWireColorGroup.classList.toggle("hidden", exportWireModeEl.value !== "custom");
  }

  document.getElementById("btn-export-image").addEventListener("click", () => {
    syncExportModalFields();
    exportModal.classList.remove("hidden");
  });

  document.getElementById("btn-close-export").addEventListener("click", () => {
    exportModal.classList.add("hidden");
  });

  document.getElementById("btn-cancel-export").addEventListener("click", () => {
    exportModal.classList.add("hidden");
  });

  exportModal.addEventListener("click", (e) => {
    if (e.target === exportModal) {
      exportModal.classList.add("hidden");
    }
  });

  exportFormatEl.addEventListener("change", syncExportModalFields);
  exportWireModeEl.addEventListener("change", syncExportModalFields);

  exportWireColorEl.addEventListener("input", () => {
    exportWireColorHexEl.value = exportWireColorEl.value;
  });

  exportWireColorHexEl.addEventListener("input", () => {
    if (/^#[0-9a-fA-F]{6}$/.test(exportWireColorHexEl.value)) {
      exportWireColorEl.value = exportWireColorHexEl.value;
    }
  });

  document.getElementById("btn-confirm-export").addEventListener("click", () => {
    const format = exportFormatEl.value;
    let bgMode = exportBgEl.value;
    if (format === "jpg" && bgMode === "transparent") {
      bgMode = "white";
    }
    const wireColorMode = exportWireModeEl.value;
    const customWireColor = exportWireColorEl.value || "#38bdf8";
    const scale = parseFloat(exportScaleEl.value) || 2;

    const { source, width, height } = buildExportSvg({
      bgMode,
      wireColorMode,
      customWireColor
    });

    if (format === "svg") {
      const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
      triggerDownload(blob, "circuit-schematic.svg");
      exportModal.classList.add("hidden");
      showMessage("SVG画像を出力しました");
      return;
    }

    const svgBlob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      const ctx = canvas.getContext("2d");
      if (format === "jpg") {
        ctx.fillStyle = bgMode === "dark" ? "#0b1120" : "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);

      const mime = format === "png" ? "image/png" : "image/jpeg";
      const ext = format === "png" ? "png" : "jpg";
      canvas.toBlob(
        (blob) => {
          if (blob) {
            triggerDownload(blob, `circuit-schematic.${ext}`);
            showMessage(`${ext.toUpperCase()}画像を出力しました`);
          }
          exportModal.classList.add("hidden");
        },
        mime,
        0.94
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      alert("画像の変換に失敗しました。");
    };
    img.src = url;
  });

  // プロパティパネル入力
  propRef.addEventListener("input", () => {
    const comp = state.components.find((c) => c.id === state.selectedId);
    if (comp) {
      comp.ref = propRef.value;
      renderAll();
    }
  });
  propRef.addEventListener("change", pushHistory);

  propValue.addEventListener("input", () => {
    const comp = state.components.find((c) => c.id === state.selectedId);
    if (comp) {
      comp.value = propValue.value;
      renderAll();
    }
  });
  propValue.addEventListener("change", pushHistory);

  propColor.addEventListener("change", () => {
    const comp = state.components.find((c) => c.id === state.selectedId);
    if (comp) {
      comp.color = propColor.value;
      pushHistory();
      renderAll();
    }
  });

  propSwitchToggle.addEventListener("click", () => {
    const comp = state.components.find((c) => c.id === state.selectedId);
    if (comp) {
      comp.closed = !comp.closed;
      pushHistory();
      renderAll();
    }
  });

  document.getElementById("prop-rotate-btn").addEventListener("click", rotateSelected);
  document.getElementById("prop-delete-btn").addEventListener("click", deleteSelected);
  document.getElementById("wire-delete-btn").addEventListener("click", deleteSelected);

  // タブ切替
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-content").forEach((c) => c.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(`tab-${btn.dataset.tab}`).classList.add("active");
    });
  });

  // BOM CSVコピー
  document.getElementById("btn-copy-bom").addEventListener("click", () => {
    const rows = [["RefDes", "Type", "Value"]];
    state.components.forEach((c) => {
      rows.push([c.ref || "", COMPONENT_DEFS[c.type]?.name || c.type, c.value || ""]);
    });
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    navigator.clipboard.writeText(csv).then(() => showMessage("部品表(CSV)をコピーしました"));
  });

  // パレット検索
  document.getElementById("palette-search").addEventListener("input", (e) => {
    buildPalette(e.target.value);
  });

  // =========================================================
  // 初期化
  // =========================================================
  function init() {
    buildPalette();
    let loaded = false;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        if (Array.isArray(data.components) && data.components.length > 0) {
          state.components = data.components;
          state.wires = Array.isArray(data.wires) ? data.wires : [];
          pushHistory();
          renderAll();
          fitToView();
          loaded = true;
        }
      }
    } catch {
      // ignore
    }
    if (!loaded) {
      loadPreset("led-basic", true);
    }
  }

  init();
})();
