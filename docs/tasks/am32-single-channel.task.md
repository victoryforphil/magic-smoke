---
title: Start the single-channel AM32 bench project
type: task
status: todo
updated: 2026-12-08
---

# Start the single-channel AM32 bench project

## Kickoff prompt

Plan a two-board KiCad learning project with an STM32F405 USB-C control board and a single-motor AM32 ESC. Start from the existing-ESC bench baseline. Explain the theory behind each design step, let the learner draw and check it, and capture the decisions and measurements before moving to the next phase.

## Outcome

An agreed first-session bench setup, a power and signal diagram, and a plan for testing disarm and command loss before drawing the custom power stage.

## Acceptance

- [ ] Record the actual USB-capable MCU board, AM32 ESC, motor, supply and available instruments.
- [ ] Draw which device generates DShot, which MCU runs AM32, and where the two power domains share ground.
- [ ] Record the expected idle, reset and command-timeout behavior in a bench log before connecting the motor.

## Helpful sources

- [Architecture and inputs](../projects/am32-single-channel/scout.report.md)
- [Phase plan](../projects/am32-single-channel/rev-a.plan.md)
- [Group B schematic walkthrough](../ext/am32/hardware-design.ext.md)
- [Firmware and bootloader match](../ext/am32/firmware-targets.ext.md)
