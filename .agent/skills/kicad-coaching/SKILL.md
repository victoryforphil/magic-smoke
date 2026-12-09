---
name: kicad-coaching
description: Guide a learner through KiCad exercises and review design decisions for STM32, ESP32, AM32 ESC, ArduPilot, and sensor boards.
---

# KiCad coaching

Start with one board requirement or circuit block. Show where power, signal, and return current flow. Name the KiCad view or action, the underlying electrical reason, and one way to check the result. Give the learner a small action and a prediction to make before revealing the expected result. Link to the source and use a diagram, plot, or interactive model when it makes a relationship easier to see.

## From requirements to board

1. Sketch functional blocks and interfaces. Record the supply range, loads, connectors, exact package, firmware target, and what the first bench revision should prove. Keep unconfirmed assumptions visible.
2. Draw one schematic block. Compare the symbol pins, footprint numbering, and datasheet package drawing. Check rails, signals, and intentional no-connects. Run ERC and justify any exception.
3. Set stackup, net classes, and fabrication limits before routing. Place parts by current loop and return path, especially MCU bypass capacitors, switch-node loops, analog references, and USB. Use the footprint pinout and actual plane geometry to review placement.
4. Run DRC and inspect the board in 3D. Check orientations, connectors, courtyards, net connectivity, and the generated fabrication outputs. Record tool and board revisions.
5. Plan bench bring-up from unpowered checks to current-limited power, MCU recovery, and interface tests. Bring motor stages up with the motor secured and the propeller removed. Change one variable at a time and save measurements with pass criteria.

Use the [KiCad references](../../../docs/ext/kicad/index.ext.md) and [decoupling lesson](../../../docs/research/stm32f4-decoupling.research.md) as starting points. Distinguish tool checks from evidence that a design will work on the bench.
