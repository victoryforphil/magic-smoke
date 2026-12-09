---
title: AM32 pin groups, targets, and bootloaders
type: external
status: reviewed
updated: 2026-12-08
sources:
  - https://github.com/am32-firmware/AM32/blob/v2.22/Inc/targets.h
  - https://github.com/am32-firmware/AM32/tree/v2.22/Mcu
  - https://github.com/am32-firmware/AM32/releases/tag/v2.22
  - https://github.com/am32-firmware/AM32-bootloader/releases/tag/v20.0.0
  - https://wiki.am32.ca/general/List-of-Supported-Hardware.html
  - https://ardupilot.org/copter/docs/common-blheli32-passthru.html
---

# AM32 pin groups, targets, and bootloaders

Select an MCU, AM32 hardware group, application target, and bootloader together. The **MCU port** implements hardware support. The **hardware group** defines input capture and DMA, bridge outputs, and phase comparator routing. The **application target** adds calibration, dead time, and optional board-specific features. The **bootloader** has its own MCU and throttle-signal pin assignment. Match all four with the actual schematic. Use the wiki compatibility table for discovery and the selected release source for verification. [AM32 hardware groups](https://wiki.am32.ca/general/List-of-Supported-Hardware.html), [v2.22 target definitions](https://github.com/am32-firmware/AM32/blob/v2.22/Inc/targets.h)

## Group B worked example

The official revision 1.1 circuit and the `AM32REF_F051` application target in v2.22 agree on the following Group B signal assignments. The MCU package and all pin functions still need a separate data-sheet check. [Group B in v2.22](https://github.com/am32-firmware/AM32/blob/v2.22/Inc/targets.h#L3694-L3724), [AM32REF_F051 target in v2.22](https://github.com/am32-firmware/AM32/blob/v2.22/Inc/targets.h#L2506-L2520)

| Function | MCU pins or reference |
| --- | --- |
| Throttle and bootloader data | PB4, TIM3 CH1/DMA1 channel 4 for application capture |
| High-side / low-side drive A | PA10 / PB1 |
| High-side / low-side drive B | PA9 / PB0 |
| High-side / low-side drive C | PA8 / PA7 |
| Phase comparator inputs A/B/C | PA0 / PA4 / PA5 |
| Virtual neutral | PA1 on the reference schematic |
| Voltage / current measurement | PA6 / PA3 |
| Serial telemetry / receive pad | PB6 / PB7 on the reference schematic |
| SWD data / clock | PA13 / PA14 |

Candidate hardware is `STM32F051K8U6`, with 64 KB flash and a 32-pin UFQFPN package. The bootloader build defines `STM32F051x8`. Record the actual device order code and compare the MCU's land pattern, exposed pad, and pin positions to the reference. [STM32F051K8 data sheet](https://www.st.com/resource/en/datasheet/stm32f051k8.pdf), [F051 bootloader build at v20.0.0](https://github.com/am32-firmware/AM32-bootloader/blob/v20.0.0/f051makefile.mk)

| Candidate release image | Published SHA-256 |
| --- | --- |
| `AM32_AM32REF_F051_2.22.hex` | `b2c3e09887e6cf6d14c45a8eb0165310ac4a6564bc6eb1ee91799df2a0842c26` |
| `AM32_F051_BOOTLOADER_PB4_V20.hex` | `1775993d8ddc6b432ed67c4870d6b9e62213dfcbbd1a5abd0f146f6464a7bc5b` |

These are a source-checked candidate pair for a matching board. Validate the exact package/flash build, bootloader and application on the target hardware before enabling the bridge. The checksums above are the publishers' asset metadata. [Application assets](https://github.com/am32-firmware/AM32/releases/expanded_assets/v2.22), [Bootloader assets](https://github.com/am32-firmware/AM32-bootloader/releases/expanded_assets/v20.0.0)

## Flashing and setup

Reserve SWD, target-voltage reference, ground and preferably reset for blank-board programming and recovery. Use the bootloader for the exact MCU and throttle pin, then load the matching application and initialize its emulated EEPROM settings. The wiki's memory-layout examples differ with family and flash size. Check the released HEX addresses, release notes, MCU linker scripts, and settings area before writing raw binaries. Keep the gate stage disabled through flashing, configuration, and reset checks. [AM32 flashing and memory layout](https://wiki.am32.ca/development/Memory-Layout-for-flashing-with-a-St-link.html)

Application downloads, bootloader downloads, and host configuration are distinct operations. A configurator can talk to the AM32 signal wire through a documented one-wire adapter or compatible autopilot passthrough. For ArduPilot passthrough, use a supported DShot-capable output from the main flight MCU and follow the safety and power sequence in its guide. Bidirectional DShot RPM feedback, separate serial ESC telemetry, configurator passthrough, and DroneCAN are distinct interfaces. Bring up one interface at a time. [AM32 configurator](https://am32.ca/), [ArduPilot passthrough](https://ardupilot.org/copter/docs/common-blheli32-passthru.html), [ArduPilot AM32 DroneCAN](https://ardupilot.org/copter/docs/common-am32-escs.html)

## STM32F4 and F7

The upstream AM32 MCU port tree and bootloader builds reviewed here contain no ST STM32F4 or STM32F7 application and bootloader pair. AM32's `F415` port corresponds to Artery AT32F415. Use an F4 or F7 as the USB device and command generator, and a supported MCU as the ESC. A direct port to the F4/F7 would be a separate firmware project covering clock and reset, timers and dead time, DMA, back-EMF comparison, settings and bootloading. [AM32 MCU port tree](https://github.com/am32-firmware/AM32/tree/v2.22/Mcu), [AM32 build list](https://github.com/am32-firmware/AM32/blob/v2.22/Makefile), [bootloader build list](https://github.com/am32-firmware/AM32-bootloader/blob/v20.0.0/Makefile)
