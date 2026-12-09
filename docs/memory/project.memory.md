---
title: Project memory
type: memory
status: active
updated: "2026-12-08"
---

# Project memory

## Decisions

- KiCad is the design tool. Learning boards center on STM32 or ESP32, with drone electronics as the practice domain. [Project brief](../kickoff.prompt.md)
- The learner works through small steps and records design reasons, measurements, and revisions. [KiCad coaching](../../.agent/skills/kicad-coaching/SKILL.md)
- Tasks, research, session history, and durable project decisions have their own entry points. [Docs index](../README.md)

## Current working assumption

- Scout a separate AM32 ESC MCU and USB-C STM32 host. The architecture remains a working assumption while the target, interfaces, and bench requirements are confirmed. [Board scout](../projects/am32-single-channel/scout.report.md)

## Improvements

- For each lesson, capture a concrete observable outcome, such as an ERC report, placement comparison, or measured waveform. Use the first complete exercise to refine the coaching workflow. [Decoupling task](../tasks/stm32f4-power-sheet.task.md)
