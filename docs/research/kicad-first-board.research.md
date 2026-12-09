---
title: From KiCad practice to an STM32 board
type: research
status: reference
updated: 2026-12-08
sources:
  - https://docs.kicad.org/10.0/en/getting_started_in_kicad/getting_started_in_kicad.html
  - https://www.st.com/resource/en/application_note/dm00115714.pdf
  - https://ardupilot.org/dev/docs/porting.html
---

# From KiCad practice to an STM32 board

## Exercise 1 · Finish the tool loop

Follow the official tutorial through a small board. Assign footprints yourself, place the components, route, and export fabrication files. Open the exports in Gerber Viewer and trace the path from a pin through a trace to the intended destination. Explain one ERC or DRC result in your own words. [KiCad Getting Started](https://docs.kicad.org/10.0/en/getting_started_in_kicad/getting_started_in_kicad.html)

## Exercise 2 · Read a reference schematic

Pick a specific package in the STM32F4 family and open its datasheet beside AN4488. Build a table of every supply, ground, internal-regulator capacitor pin, reset pin, boot pin, oscillator pin, and SWD pin. For each supply pin, mark which capacitor and ground connection should be nearest in the PCB editor. Compare the actual pins to the KiCad symbol and numbered pads of the footprint you select. [ST AN4488](https://www.st.com/resource/en/application_note/dm00115714.pdf)

## Exercise 3 · Place a minimal MCU sheet

Draw just the MCU support circuitry and a regulated supply input, with SWD test access. Trace one high-frequency supply loop from the capacitor through the MCU and back to the capacitor. Try two placements for the same capacitor and mark which changes the loop area. Run the [KiCad schematic and layout checks](../ext/kicad/schematic-to-fabrication.ext.md). Save a board screenshot and record what the visual review caught.

## Exercise 4 · Match one peripheral to firmware

Choose an example [ArduPilot hardware definition](../ext/ardupilot/chibios-board-port.ext.md) and a peripheral, such as the SPI IMU. Compare the firmware bus definition to the schematic connections, selected alternate functions, and package pins. Write down how you would verify identity and axis orientation on the bench. Carry the same traceability into the ESC project for the host-to-ESC link.
