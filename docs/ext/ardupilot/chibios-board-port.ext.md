---
title: ArduPilot ChibiOS board ports
type: external
status: reference
updated: 2026-12-08
sources:
  - https://ardupilot.org/dev/docs/porting.html
  - https://github.com/ArduPilot/ardupilot/blob/master/BUILD.md
  - https://github.com/ArduPilot/ardupilot/tree/master/libraries/AP_HAL_ChibiOS/hwdef/MatekF405
  - https://github.com/ArduPilot/ardupilot/tree/master/libraries/AP_HAL_ChibiOS/hwdef/fmuv3
  - https://ardupilot.org/copter/docs/common-dshot-escs.html
---

# ArduPilot ChibiOS board ports

## Before drawing the schematic

Choose a specific MCU order code and package. The ArduPilot porting guide lists STM32F405/F427 and STM32F745/F765/F777 among supported examples. It gives 1 MiB as the minimum flash for a flight controller. Some features are omitted on 1 MiB boards, so build the required vehicle firmware with its intended features before committing to the part. [Porting guide](https://ardupilot.org/dev/docs/porting.html) · [Matek F405 support notes](https://ardupilot.org/copter/docs/common-matekf405.html)

Make a table with one row for each signal. Record the connector or chip pin, STM32 package pin, alternate function, timer channel and DMA requirements where relevant, voltage domain, required pull state at reset, and firmware role. Include the crystal frequency, USB, SWD, NRST, BOOT0, IMU SPI and interrupt, serial ports, and any intended motor outputs. Check that each peripheral fits the exact package and that the allocations work together. [Porting guide and pin-function references](https://ardupilot.org/dev/docs/porting.html)

Useful starting points are the [MatekF405 pair of hardware definitions](https://github.com/ArduPilot/ardupilot/tree/master/libraries/AP_HAL_ChibiOS/hwdef/MatekF405) and the more extensively commented [FMUv3 definition](https://github.com/ArduPilot/ardupilot/tree/master/libraries/AP_HAL_ChibiOS/hwdef/fmuv3). Compare the MCU, oscillator, flash size, SD card bus, IMU, and motor timer mapping to the proposed board. A definition for one production revision may assume a different sensor, flash arrangement, or pin assignment from another.

## Two hardware definitions

| File | What to read and verify |
| --- | --- |
| `hwdef.dat` | Part family, oscillator, board ID, application flash offset, serial order, bus and device declarations, IMU rotation, ADC scale, PWM numbering, and parameter storage |
| `hwdef-bl.dat` | Matching board ID and clock, bootloader offset, application load address, USB or serial transport, LEDs, and pins that need safe states while the bootloader runs |

For MatekF405, main firmware reserves 64 KiB at the start of flash, and the bootloader uses that same offset as its application load address. The hardware definition also allocates flash for parameter storage. Treat this as a prompt to sketch the flash sectors and application/parameter boundaries for your own board. [Application definition](https://github.com/ArduPilot/ardupilot/blob/master/libraries/AP_HAL_ChibiOS/hwdef/MatekF405/hwdef.dat) · [Bootloader definition](https://github.com/ArduPilot/ardupilot/blob/master/libraries/AP_HAL_ChibiOS/hwdef/MatekF405/hwdef-bl.dat)

`SERIAL_ORDER` maps the named peripherals to ArduPilot serial numbers. A connector labeled GPS or telemetry therefore needs a verified chain from physical pin to UART instance to firmware serial index and protocol. Apply the same check to motor labels, timer outputs, PWM grouping, and DShot mode. [Porting guide](https://ardupilot.org/dev/docs/porting.html) · [DShot setup and limitations](https://ardupilot.org/copter/docs/common-dshot-escs.html)

## First checks on a new revision

1. Build the application and bootloader against a recorded ArduPilot revision. Inspect flash size and resources against the design table. [Build instructions](https://github.com/ArduPilot/ardupilot/blob/master/BUILD.md)
2. Verify that SWD and the intended recovery mode are accessible from the board. On initial power-up, verify the rails and observe the current draw before connecting external loads.
3. Check USB boot recovery, firmware upload, and connection to a ground station. Confirm storage survives a reboot and that sensor identity, orientation, and channel mappings behave as intended.
4. Exercise receiver, GPS/compass, and the motor protocol on the bench. Inspect motor signals or telemetry before attaching any propeller. Record tests and firmware revision in the board notes.

A private learning port can be built locally. Upstream support has a separate review with board documentation, compatibility tests, and board-ID coordination. [Porting guide](https://ardupilot.org/dev/docs/porting.html)
