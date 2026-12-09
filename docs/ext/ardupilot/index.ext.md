---
title: ArduPilot hardware reference index
type: external
status: reference
updated: 2026-12-08
sources:
  - https://ardupilot.org/dev/docs/porting.html
  - https://ardupilot.org/dev/docs/ap-peripheral-landing-page.html
  - https://pixhawk.org/standards/
---

# ArduPilot hardware reference index

These are annotated study notes. Open the primary source for the board and firmware revision under review.

| Local note | Start here when |
| --- | --- |
| [ChibiOS board ports](chibios-board-port.ext.md) | Choosing an STM32, assigning pins, or matching the bootloader to the firmware |
| [Flight-controller hardware references](flight-controller-hardware.ext.md) | Comparing a compact F405 board, Pixhawk standards, and editable KiCad hardware |

AP_Periph is another route for a sensor board. It reuses ArduPilot device drivers on a separate node, commonly connected over DroneCAN. The [AP_Periph guide](https://ardupilot.org/dev/docs/ap-peripheral-landing-page.html) links to working configurations, supported buses, and driver examples.
