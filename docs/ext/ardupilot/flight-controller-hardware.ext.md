---
title: Flight-controller hardware references
type: external
status: reference
updated: 2026-12-08
sources:
  - https://ardupilot.org/copter/docs/common-matekf405.html
  - https://github.com/ArduPilot/ardupilot/tree/master/libraries/AP_HAL_ChibiOS/hwdef/Pixhawk6X
  - https://pixhawk.org/standards/
  - https://github.com/pixhawk/Pixhawk-Standards
  - https://github.com/pixhawk/Hardware
  - https://github.com/piecol/LEVIA-H7
---

# Flight-controller hardware references

| Reference | Open for | How to read it |
| --- | --- | --- |
| [Matek F405 documentation](https://ardupilot.org/copter/docs/common-matekf405.html) | Compact, single-MCU flight-controller interfaces and firmware variants | Compare how the documented connector labels and populated sensors vary between the STD, CTR, and Wing boards. Map one supported example to its `hwdef.dat`. |
| [Pixhawk reference standards](https://pixhawk.org/standards/) and [standards repository](https://github.com/pixhawk/Pixhawk-Standards) | Downloadable interface, connector, and autopilot design PDFs | Start with the connector standard and one selected FMU edition. Use the edition's block and pinout diagrams to make an interface table. |
| [Pixhawk open design repository](https://github.com/pixhawk/Hardware) | Version-specific schematic and layout availability | Inspect the matching FMU directory and its licensing notes before copying design material. Available design files differ between versions. |
| [ArduPilot Pixhawk6X directory](https://github.com/ArduPilot/ardupilot/tree/master/libraries/AP_HAL_ChibiOS/hwdef/Pixhawk6X) | Firmware view of a more complex controller | Compare the motor output and sensor definitions with the corresponding hardware documents. |
| [LEVIA H7 KiCad project](https://github.com/piecol/LEVIA-H7) | Editable six-layer PCB, hierarchical schematic, BOM, STEP model, and schematic PDFs | The author identifies it as an unvalidated engineering revision and licenses the hardware under CERN-OHL-S-2.0. Study file organization and placement. Read the license before redistributing design files. |

## Reading exercise

Choose one interface, such as an SPI IMU. Trace the schematic from the MCU package pins through SCK, MISO, MOSI, chip select, interrupt, and supplies. Identify the part's pin-one marker and the board's marked forward direction. Then match the firmware device declaration, SPI mode, speed settings, and orientation. An IMU can respond over SPI while still reporting the wrong board-axis signs.

Repeat for USB and one ESC output. Draw the USB power path and its relationship to external power, then trace the DShot signal and its ground reference to the ESC. Circle the blocks with switching currents or sensitive sensor signals on the layout and follow their nearby return paths. An ArduPilot motor-control link and a USB configuration link have different jobs even when both appear on one PCB. [ArduPilot DShot documentation](https://ardupilot.org/copter/docs/common-dshot-escs.html)
