---
title: Draft and review an STM32F405 power sheet
type: task
status: ready
updated: "2026-12-08"
---

# Draft and review an STM32F405 power sheet

## Kickoff

Guide me through the STM32F405 power and decoupling circuit in KiCad using the package and regulator mode in the lesson. Have me identify each supply pin group, draw its capacitors, and explain the current loop in a near and far layout. Review my reasoning and point out the checks I can perform in KiCad.

## Sources

- [Decoupling lesson and exercise](../research/stm32f4-decoupling.research.md)
- [STM32 source index](../ext/st/index.ext.md)
- [KiCad coaching skill](../../.agent/skills/kicad-coaching/SKILL.md)

## Done when

- The schematic distinguishes VDD, VDDA, and VCAP, and each capacitor choice has a source.
- A sketch or screenshot marks the supply and return path for both placements.
- ERC results and any deliberate exceptions are recorded with the KiCad version and board revision.
