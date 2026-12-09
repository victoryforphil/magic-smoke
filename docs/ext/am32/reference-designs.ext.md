---
title: AM32 KiCad reference designs
type: external
status: reviewed
updated: 2026-12-08
sources:
  - https://github.com/NXP-Robotics/MR-ESC-AM32
  - https://www.nxp.com/design/design-center/development-boards-and-designs/MR-ESC-AM32
  - https://github.com/10x-Aero/ESC-Development-Board
  - https://github.com/VimDrones/AM32_esc_development_board
---

# AM32 KiCad reference designs

| Reference | What to study | Reuse information |
| --- | --- | --- |
| [AM32 standard schematic rev. 1.1](hardware-design.ext.md) | Group B topology and circuit-by-circuit study. Use it for the `AM32REF_F051` mapping. | Upstream schematic link. A reuse license for the wiki PDF was unverified. |
| [NXP MR-ESC-AM32](https://github.com/NXP-Robotics/MR-ESC-AM32) | Open the routed KiCad board and compare a real three-phase layout with the standard schematic. Follow battery entry, driver bypass, the three phase outputs, phase sense and SWD. The MCXA133 application is named `FRDM_A153` upstream and the board uses a PB2 bootloader. | Repository uses Solderpad Hardware License 2.1. KiCad sources are linked from upstream. |
| [10x Aero ESC development board](https://github.com/10x-Aero/ESC-Development-Board) | STM32F051 KiCad example with schematic, routed PCB, a rail-ripple test and an author-reported driver bootstrap oversight. Study where the current loops run. | Review upstream. A redistribution license was unverified. |
| [VimDrones AM32 development board](https://github.com/VimDrones/AM32_esc_development_board) | STM32L431 and DroneCAN reference with schematic PDF and KiCad sources. Compare separate phase feedback, current feedback, shunt routing and the CAN physical interface. | Repository is GPL-3.0. Open its native design upstream for comparison. |

## Local NXP reference

The [NXP hardware reference PDF](artifacts/nxp-mr-esc-am32/mr-esc-mcxa-am32-hardware-reference.pdf) provides annotated board views, connector details, and firmware references. The unchanged PDF includes the [upstream license notice](artifacts/nxp-mr-esc-am32/LICENSE) alongside the [Solderpad 2.1](artifacts/nxp-mr-esc-am32/SHL-2.1.txt) and [Apache 2.0](artifacts/nxp-mr-esc-am32/Apache-2.0.txt) terms. [Upstream PDF](https://github.com/NXP-Robotics/MR-ESC-AM32/blob/main/MR-ESC-MCXA-AM32-hardware-reference.pdf)

| Provenance | Value |
| --- | --- |
| Git blob | `8407c91cc7a0f7992abc9267c7398692c55fc952` |
| SHA-256 | `d17a1677b8de902a15390818da2aac2df2d8afbd223b83fe7752aeb1e4e3cff3` |
| Size | 411,344 bytes |

When you open the native design, highlight each net on the schematic and then in PCB Editor. Compare the distance from input capacitance to the MOSFET bridge and from driver output to its gate and source return. Find the analog taps on the phase nodes and trace their approach to the MCU. Then locate the debug connector's reference-voltage pin and find which domain powers the board. Use the exercise to form your own placement review criteria.
