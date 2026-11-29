/**
 * Levels Data & Campaign Evaluator - Logic Forge (English)
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.LogicForge = root.LogicForge || {};
    root.LogicForge.Levels = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const LEVELS = [
    {
      id: 1,
      title: 'Level 1: Introduction to the AND Gate',
      subtitle: 'Both inputs required',
      description: 'Understand the AND gate: the output is 1 only when both inputs A and B are 1. Drag an AND gate onto the board and wire it up so the output matches the truth table.',
      allowedGates: ['AND'],
      inputs: [{ label: 'A', x: 60, y: 120 }, { label: 'B', x: 60, y: 260 }],
      outputs: [{ label: 'OUT', x: 580, y: 190 }],
      truthTable: [
        { inputs: [0, 0], expected: [0] },
        { inputs: [0, 1], expected: [0] },
        { inputs: [1, 0], expected: [0] },
        { inputs: [1, 1], expected: [1] }
      ]
    },
    {
      id: 2,
      title: 'Level 2: Choices with the OR Gate',
      subtitle: 'Any input triggers',
      description: 'Understand the OR gate: as long as at least one input is 1 (or both are 1), the output immediately becomes 1.',
      allowedGates: ['OR'],
      inputs: [{ label: 'A', x: 60, y: 120 }, { label: 'B', x: 60, y: 260 }],
      outputs: [{ label: 'OUT', x: 580, y: 190 }],
      truthTable: [
        { inputs: [0, 0], expected: [0] },
        { inputs: [0, 1], expected: [1] },
        { inputs: [1, 0], expected: [1] },
        { inputs: [1, 1], expected: [1] }
      ]
    },
    {
      id: 3,
      title: 'Level 3: Flipping Signals with the NOT Gate (Inverter)',
      subtitle: 'Turns 0 into 1 and 1 into 0',
      description: 'The NOT gate inverts the state of a signal. Wire a circuit so the output lights up when switch A is off (0) and turns off when switch A is on (1).',
      allowedGates: ['NOT'],
      inputs: [{ label: 'A', x: 60, y: 190 }],
      outputs: [{ label: 'OUT', x: 580, y: 190 }],
      truthTable: [
        { inputs: [0], expected: [1] },
        { inputs: [1], expected: [0] }
      ]
    },
    {
      id: 4,
      title: 'Level 4: The Difference of the XOR Gate',
      subtitle: 'Exclusive OR — inputs must differ',
      description: 'The XOR gate outputs 1 only when the two inputs have different values (0 and 1, or 1 and 0) — ideal for a two-way staircase light switch.',
      allowedGates: ['XOR', 'AND', 'OR'],
      inputs: [{ label: 'A', x: 60, y: 120 }, { label: 'B', x: 60, y: 260 }],
      outputs: [{ label: 'OUT', x: 580, y: 190 }],
      truthTable: [
        { inputs: [0, 0], expected: [0] },
        { inputs: [0, 1], expected: [1] },
        { inputs: [1, 0], expected: [1] },
        { inputs: [1, 1], expected: [0] }
      ]
    },
    {
      id: 5,
      title: 'Level 5: The Versatile NAND Gate',
      subtitle: 'Build an Inverter using a NAND Gate',
      description: 'NAND is a Universal Gate that can be combined to build any other gate. Find a way to wire a NAND gate so it acts like a NOT gate (feed input A into both pins of the NAND gate).',
      allowedGates: ['NAND'],
      inputs: [{ label: 'A', x: 60, y: 190 }],
      outputs: [{ label: 'OUT', x: 580, y: 190 }],
      truthTable: [
        { inputs: [0], expected: [1] },
        { inputs: [1], expected: [0] }
      ]
    },
    {
      id: 6,
      title: 'Level 6: Majority Vote System',
      subtitle: 'If 2 out of 3 agree, the light turns on',
      description: 'There are 3 committee members (A, B, C). Build a logic circuit that outputs 1 when at least 2 members send a 1 signal (Hint: (A AND B) OR (B AND C) OR (A AND C)).',
      allowedGates: ['AND', 'OR'],
      inputs: [
        { label: 'A', x: 60, y: 80 },
        { label: 'B', x: 60, y: 190 },
        { label: 'C', x: 60, y: 300 }
      ],
      outputs: [{ label: 'VOTE', x: 620, y: 190 }],
      truthTable: [
        { inputs: [0, 0, 0], expected: [0] },
        { inputs: [0, 0, 1], expected: [0] },
        { inputs: [0, 1, 0], expected: [0] },
        { inputs: [0, 1, 1], expected: [1] },
        { inputs: [1, 0, 0], expected: [0] },
        { inputs: [1, 0, 1], expected: [1] },
        { inputs: [1, 1, 0], expected: [1] },
        { inputs: [1, 1, 1], expected: [1] }
      ]
    },
    {
      id: 7,
      title: 'Level 7: Binary Addition (Half-Adder)',
      subtitle: 'The first step toward a CPU arithmetic unit',
      description: 'Build a Half-Adder circuit to compute A + B: send the sum bit to the SUM bulb (A XOR B) and the carry bit to the CARRY bulb (A AND B).',
      allowedGates: ['XOR', 'AND'],
      inputs: [{ label: 'A', x: 60, y: 120 }, { label: 'B', x: 60, y: 260 }],
      outputs: [
        { label: 'SUM', x: 620, y: 120 },
        { label: 'CARRY', x: 620, y: 260 }
      ],
      truthTable: [
        { inputs: [0, 0], expected: [0, 0] },
        { inputs: [0, 1], expected: [1, 0] },
        { inputs: [1, 0], expected: [1, 0] },
        { inputs: [1, 1], expected: [0, 1] }
      ]
    },
    {
      id: 8,
      title: 'Level 8: Signal Selector (2-to-1 Multiplexer)',
      subtitle: 'Data channel selector switch',
      description: 'Multiplexer: when SEL = 0, route data from A to OUT; when SEL = 1, route data from B to OUT.',
      allowedGates: ['AND', 'OR', 'NOT'],
      inputs: [
        { label: 'A', x: 60, y: 90 },
        { label: 'SEL', x: 60, y: 190 },
        { label: 'B', x: 60, y: 290 }
      ],
      outputs: [{ label: 'OUT', x: 620, y: 190 }],
      truthTable: [
        { inputs: [0, 0, 0], expected: [0] },
        { inputs: [0, 0, 1], expected: [0] },
        { inputs: [1, 0, 0], expected: [1] },
        { inputs: [1, 0, 1], expected: [1] },
        { inputs: [0, 1, 0], expected: [0] },
        { inputs: [0, 1, 1], expected: [1] },
        { inputs: [1, 1, 0], expected: [0] },
        { inputs: [1, 1, 1], expected: [1] }
      ]
    }
  ];

  class CampaignEvaluator {
    static evaluateLevel(graph, level) {
      const inputs = level.inputs.map((inp) =>
        graph.nodes.find((n) => n.type === 'INPUT' && n.customLabel === inp.label)
      );
      const outputs = level.outputs.map((out) =>
        graph.nodes.find((n) => n.type === 'OUTPUT' && n.customLabel === out.label)
      );

      // Verify all designated inputs & outputs are connected
      if (inputs.some((n) => !n) || outputs.some((n) => !n)) {
        return {
          allPassed: false,
          missingNodes: true,
          tableResults: []
        };
      }

      // Check if output is floating (no incoming wires)
      const isFloating = outputs.some(
        (out) => !graph.wires.some((w) => w.toNodeId === out.id)
      );
      if (isFloating) {
        return {
          allPassed: false,
          floating: true,
          tableResults: level.truthTable.map(() => false)
        };
      }

      const tableResults = [];
      let allPassed = true;

      // Preserve current user input states
      const savedStates = inputs.map((n) => n.state);

      for (const row of level.truthTable) {
        // Set inputs according to row
        row.inputs.forEach((val, idx) => {
          inputs[idx].state = val;
        });

        graph.evaluate();

        // Check if output matches expected
        const rowPass = row.expected.every(
          (expVal, idx) => outputs[idx].state === expVal
        );

        tableResults.push(rowPass);
        if (!rowPass) allPassed = false;
      }

      // Restore user input states
      inputs.forEach((n, idx) => {
        n.state = savedStates[idx];
      });
      graph.evaluate();

      return {
        allPassed,
        missingNodes: false,
        tableResults
      };
    }
  }

  return {
    LEVELS,
    CampaignEvaluator
  };
});
