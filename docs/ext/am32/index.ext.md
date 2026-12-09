---
title: AM32 source index
type: external
status: reviewed
updated: 2026-12-08
sources:
  - https://wiki.am32.ca/development/Hardware-Design.html
  - https://github.com/am32-firmware/AM32
  - https://github.com/am32-firmware/AM32-bootloader
  - https://thedevanaproject.com/2025/11/30/hardware-design-for-am32-escs/
---

# AM32 source index

Start with the official standard schematic, then match the schematic to a specific firmware target. These notes capture the design and the decisions needed to use it as a KiCad study reference.

| Note | What to look up |
| --- | --- |
| [Hardware design](hardware-design.ext.md) | Walkthrough of the wiki tutorial and its one-sheet Group B reference schematic |
| [Devana hardware design notes](devana-hardware-design.ext.md) | Component selection worksheet, KiCad placement exercise and four additional schematic PDFs |
| [Firmware targets and bootloaders](firmware-targets.ext.md) | Exact reference ESC pin mapping, candidate firmware images, and USB control options |
| [Six-step commutation and back EMF](../../research/am32-sensorless-commutation.research.md) | Why the floating phase reveals rotor position, how AM32 times commutation, and an electrical timing exercise |
| [KiCad reference designs](reference-designs.ext.md) | Native source, layout comparisons, and a local NXP hardware reference PDF |

The [single-channel ESC scout](../../projects/am32-single-channel/scout.report.md) applies these sources to the first board project.
