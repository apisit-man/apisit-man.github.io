/**
 * Main Application & Interaction Controller - Logic Forge (English)
 */

(function () {
  'use strict';

  const { GATE_TYPES, CircuitGraph, GateNode } = window.LogicForge;
  const CanvasRenderer = window.LogicForge.CanvasRenderer;
  const { LEVELS, CampaignEvaluator } = window.LogicForge.Levels;
  const audio = window.LogicForge.Audio;

  class App {
    constructor() {
      this.canvas = document.getElementById('circuit-canvas');
      this.graph = new CircuitGraph();
      this.renderer = new CanvasRenderer(this.canvas, this.graph);

      this.currentLevelIndex = 0;
      this.isSandbox = false;
      this.completedLevels = new Set(
        JSON.parse(localStorage.getItem('logic_forge_completed') || '[]')
      );

      // Dragging states
      this.draggedNode = null;
      this.dragOffset = { x: 0, y: 0 };
      this.wireDragStart = null; // { nodeId, pinIndex, isOutput }
      this.isInteracting = false;

      this.initUI();
      this.initEvents();
      this.loadLevel(0);
      this.startLoop();
    }

    initUI() {
      this.levelTitleEl = document.getElementById('level-title');
      this.levelDescEl = document.getElementById('level-desc');
      this.truthTableBodyEl = document.getElementById('truth-table-body');
      this.toolboxEl = document.getElementById('toolbox-gates');
      this.victoryModalEl = document.getElementById('victory-modal');
      this.modeBadgeEl = document.getElementById('mode-badge');

      document.getElementById('btn-reset').addEventListener('click', () => {
        audio.playClick();
        if (this.isSandbox) {
          this.initSandbox();
        } else {
          this.loadLevel(this.currentLevelIndex);
        }
      });

      document.getElementById('btn-sandbox-toggle').addEventListener('click', () => {
        audio.playClick();
        if (this.isSandbox) {
          this.loadLevel(this.currentLevelIndex);
        } else {
          this.initSandbox();
        }
      });

      document.getElementById('btn-next-level').addEventListener('click', () => {
        audio.playClick();
        this.victoryModalEl.classList.add('hidden');
        if (this.currentLevelIndex < LEVELS.length - 1) {
          this.loadLevel(this.currentLevelIndex + 1);
        } else {
          this.initSandbox();
        }
      });

      document.getElementById('btn-close-modal').addEventListener('click', () => {
        this.victoryModalEl.classList.add('hidden');
      });

      // Export / Import in sandbox
      const exportBtn = document.getElementById('btn-export');
      const importBtn = document.getElementById('btn-import');
      if (exportBtn) {
        exportBtn.addEventListener('click', () => {
          const json = this.graph.exportJSON();
          navigator.clipboard.writeText(json).then(() => {
            alert('Circuit JSON copied to clipboard!');
          });
        });
      }
      if (importBtn) {
        importBtn.addEventListener('click', () => {
          const json = prompt('Paste your circuit JSON here:');
          if (json) {
            try {
              this.graph = CircuitGraph.importJSON(json);
              this.renderer.graph = this.graph;
              this.graph.evaluate();
            } catch (e) {
              alert('Invalid JSON: ' + e.message);
            }
          }
        });
      }
    }

    loadLevel(index) {
      this.isSandbox = false;
      this.currentLevelIndex = index;
      const lvl = LEVELS[index];

      this.modeBadgeEl.textContent = `Campaign: Level ${index + 1}/${LEVELS.length}`;
      this.levelTitleEl.textContent = lvl.title;
      this.levelDescEl.textContent = lvl.description;
      document.getElementById('btn-sandbox-toggle').textContent = '🛠️ Sandbox Mode';

      // Clear & Setup Graph
      this.graph = new CircuitGraph();
      this.renderer.graph = this.graph;

      // Add Fixed Inputs
      lvl.inputs.forEach((inp) => {
        const node = this.graph.addNode('INPUT', inp.x, inp.y);
        node.customLabel = inp.label;
      });

      // Add Fixed Outputs
      lvl.outputs.forEach((out) => {
        const node = this.graph.addNode('OUTPUT', out.x, out.y);
        node.customLabel = out.label;
      });

      this.updateToolbox(lvl.allowedGates);
      this.updateTruthTableUI(lvl);
      this.graph.evaluate();
    }

    initSandbox() {
      this.isSandbox = true;
      this.modeBadgeEl.textContent = 'Free Experiment Mode (Sandbox)';
      this.levelTitleEl.textContent = 'Free Logic Circuit Lab';
      this.levelDescEl.textContent = 'Drag, place, and wire logic gates freely with no fixed objectives. Build any circuit you like!';
      document.getElementById('btn-sandbox-toggle').textContent = '🏆 Back to Campaign';

      this.graph = new CircuitGraph();
      this.renderer.graph = this.graph;

      // Add default 2 inputs & 1 output
      const inA = this.graph.addNode('INPUT', 60, 120);
      inA.customLabel = 'A';
      const inB = this.graph.addNode('INPUT', 60, 260);
      inB.customLabel = 'B';
      const out = this.graph.addNode('OUTPUT', 600, 190);
      out.customLabel = 'OUT';

      this.updateToolbox(Object.keys(GATE_TYPES));
      this.renderSandboxTruthTable();
      this.graph.evaluate();
    }

    updateToolbox(allowedGateKeys) {
      this.toolboxEl.innerHTML = '';
      allowedGateKeys.forEach((key) => {
        const def = GATE_TYPES[key];
        if (!def) return;
        const btn = document.createElement('button');
        btn.className = 'toolbox-chip';
        btn.textContent = `+ ${def.label}`;
        btn.setAttribute('data-gate-type', key);

        btn.addEventListener('click', () => {
          audio.playClick();
          // Spawn near canvas center
          const cx = Math.max(220, this.renderer.width / 2 - 48);
          const cy = Math.max(150, this.renderer.height / 2 - 32 + (Math.random() * 60 - 30));
          const node = this.graph.addNode(key, cx, cy);
          this.renderer.selectedNodeId = node.id;
          this.graph.evaluate();
          this.checkProgress();
        });

        this.toolboxEl.appendChild(btn);
      });
    }

    updateTruthTableUI(level) {
      const thead = document.getElementById('truth-table-head');
      const tbody = document.getElementById('truth-table-body');
      thead.innerHTML = '';
      tbody.innerHTML = '';

      // Header row
      const trH = document.createElement('tr');
      level.inputs.forEach((inp) => {
        const th = document.createElement('th');
        th.textContent = inp.label;
        trH.appendChild(th);
      });
      level.outputs.forEach((out) => {
        const th = document.createElement('th');
        th.textContent = `Target (${out.label})`;
        trH.appendChild(th);
      });
      const thStatus = document.createElement('th');
      thStatus.textContent = 'Status';
      trH.appendChild(thStatus);
      thead.appendChild(trH);

      // Body rows
      level.truthTable.forEach((row, rIdx) => {
        const tr = document.createElement('tr');
        tr.id = `tt-row-${rIdx}`;
        row.inputs.forEach((v) => {
          const td = document.createElement('td');
          td.textContent = v;
          tr.appendChild(td);
        });
        row.expected.forEach((v) => {
          const td = document.createElement('td');
          td.textContent = v;
          td.className = 'font-bold';
          tr.appendChild(td);
        });
        const tdStatus = document.createElement('td');
        tdStatus.className = 'status-cell';
        tdStatus.textContent = '⏳ Pending';
        tr.appendChild(tdStatus);
        tbody.appendChild(tr);
      });
    }

    renderSandboxTruthTable() {
      const thead = document.getElementById('truth-table-head');
      const tbody = document.getElementById('truth-table-body');
      thead.innerHTML = '<tr><th>IN</th><th>OUT</th><th>Status</th></tr>';
      tbody.innerHTML = '<tr><td colspan="3" class="text-center py-2 text-slate-400">Free Mode (Sandbox) — No fixed truth table</td></tr>';
    }

    initEvents() {
      const getPos = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        return {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top
        };
      };

      this.canvas.addEventListener('pointerdown', (e) => {
        this.isInteracting = true;
        const pos = getPos(e);

        // 1. Check if clicked on a Pin
        const pinHit = this.findPinAt(pos.x, pos.y);
        if (pinHit) {
          if (pinHit.type === 'output') {
            // Start dragging wire from output pin
            this.wireDragStart = pinHit;
            this.renderer.activeWire = {
              fromNodeId: pinHit.nodeId,
              fromPinIndex: pinHit.index,
              curX: pos.x,
              curY: pos.y
            };
          } else {
            // Clicked on an input pin: if connected, remove that wire
            const existingWire = this.graph.wires.find(
              (w) => w.toNodeId === pinHit.nodeId && w.toPinIndex === pinHit.index
            );
            if (existingWire) {
              this.graph.removeWire(existingWire.id);
              audio.playDisconnect();
              this.graph.evaluate();
              this.checkProgress();
            }
          }
          return;
        }

        // 2. Check if clicked on a Node
        const node = this.findNodeAt(pos.x, pos.y);
        if (node) {
          this.renderer.selectedNodeId = node.id;

          // If it's an INPUT Switch, toggle its state!
          if (node.type === 'INPUT') {
            node.state = node.state === 1 ? 0 : 1;
            audio.playClick();
            this.graph.evaluate();
            this.checkProgress();
          } else {
            // Start dragging node
            this.draggedNode = node;
            this.dragOffset = {
              x: pos.x - node.x,
              y: pos.y - node.y
            };
          }
          return;
        }

        // 3. Clicked empty space
        this.renderer.selectedNodeId = null;
      });

      window.addEventListener('pointermove', (e) => {
        if (!this.isInteracting && !this.wireDragStart && !this.draggedNode) {
          // Hover detection for pins
          const pos = getPos(e);
          this.renderer.hoveredPin = this.findPinAt(pos.x, pos.y);
          return;
        }

        const pos = getPos(e);

        // Update wire drag
        if (this.wireDragStart && this.renderer.activeWire) {
          this.renderer.activeWire.curX = pos.x;
          this.renderer.activeWire.curY = pos.y;
          this.renderer.hoveredPin = this.findPinAt(pos.x, pos.y);
        }

        // Update node drag
        if (this.draggedNode) {
          this.draggedNode.x = Math.max(10, Math.min(this.renderer.width - this.draggedNode.width - 10, pos.x - this.dragOffset.x));
          this.draggedNode.y = Math.max(10, Math.min(this.renderer.height - this.draggedNode.height - 10, pos.y - this.dragOffset.y));
          this.draggedNode.updatePinPositions();
        }
      });

      window.addEventListener('pointerup', (e) => {
        if (!this.isInteracting) return;
        this.isInteracting = false;
        const pos = getPos(e);

        // Finish wire dragging
        if (this.wireDragStart) {
          const targetPin = this.findPinAt(pos.x, pos.y);
          if (
            targetPin &&
            targetPin.type === 'input' &&
            targetPin.nodeId !== this.wireDragStart.nodeId
          ) {
            // Connect!
            this.graph.addWire(
              this.wireDragStart.nodeId,
              this.wireDragStart.index,
              targetPin.nodeId,
              targetPin.index
            );
            audio.playConnect();
            this.graph.evaluate();
            this.checkProgress();
          }
          this.wireDragStart = null;
          this.renderer.activeWire = null;
        }

        this.draggedNode = null;
      });

      // Delete key deletes selected gate
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Delete' || e.key === 'Backspace') {
          const selId = this.renderer.selectedNodeId;
          if (selId) {
            const node = this.graph.getNode(selId);
            // Don't delete fixed level inputs/outputs in campaign mode
            if (!this.isSandbox && (node.type === 'INPUT' || node.type === 'OUTPUT')) {
              return;
            }
            this.graph.removeNode(selId);
            this.renderer.selectedNodeId = null;
            audio.playDisconnect();
            this.graph.evaluate();
            this.checkProgress();
          }
        }
      });
    }

    findPinAt(x, y) {
      const HIT_RADIUS = 16; // Generous for mobile touch
      for (const node of this.graph.nodes) {
        node.updatePinPositions();
        for (const pin of [...node.inputs, ...node.outputs]) {
          const dx = pin.x - x;
          const dy = pin.y - y;
          if (dx * dx + dy * dy <= HIT_RADIUS * HIT_RADIUS) {
            return pin;
          }
        }
      }
      return null;
    }

    findNodeAt(x, y) {
      for (let i = this.graph.nodes.length - 1; i >= 0; i--) {
        const node = this.graph.nodes[i];
        if (
          x >= node.x &&
          x <= node.x + node.width &&
          y >= node.y &&
          y <= node.y + node.height
        ) {
          return node;
        }
      }
      return null;
    }

    checkProgress() {
      if (this.isSandbox) return;
      const lvl = LEVELS[this.currentLevelIndex];
      const result = CampaignEvaluator.evaluateLevel(this.graph, lvl);

      // Update table rows UI
      result.tableResults.forEach((pass, idx) => {
        const rowEl = document.getElementById(`tt-row-${idx}`);
        if (!rowEl) return;
        const statusCell = rowEl.querySelector('.status-cell');
        if (pass) {
          rowEl.classList.add('row-passed');
          statusCell.textContent = '✅ Pass';
        } else {
          rowEl.classList.remove('row-passed');
          statusCell.textContent = '⏳ Pending';
        }
      });

      // Victory condition
      if (result.allPassed && !this.victoryModalEl.classList.contains('active')) {
        audio.playVictory();
        this.completedLevels.add(lvl.id);
        localStorage.setItem(
          'logic_forge_completed',
          JSON.stringify([...this.completedLevels])
        );

        setTimeout(() => {
          this.victoryModalEl.classList.remove('hidden');
        }, 300);
      }
    }

    startLoop() {
      const frame = (time) => {
        this.renderer.render(time);
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
  });
})();
