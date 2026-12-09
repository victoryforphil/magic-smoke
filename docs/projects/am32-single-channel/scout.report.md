---
title: Single-channel AM32 ESC with STM32 USB-C control
type: report
status: draft
updated: 2026-12-08
sources:
  - https://github.com/am32-firmware/AM32/blob/v2.22/Inc/targets.h
  - https://www.st.com/resource/en/datasheet/stm32f405rg.pdf
  - https://www.st.com/resource/en/datasheet/stm32f722re.pdf
  - https://www.st.com/resource/en/application_note/an4879-usb-hardware-and-pcb-guidelines-for-stm32-mcus.pdf
  - https://www.st.com/resource/en/application_note/an5225-usb-typec-power-delivery-using-stm32-mcus-and-mpus-stmicroelectronics.pdf
  - https://ardupilot.org/copter/docs/common-dshot-escs.html
  - https://thedevanaproject.com/2025/11/30/hardware-design-for-am32-escs/
---

# Single-channel AM32 ESC with STM32 USB-C control

Build the first prototype as two separately testable boards. A USB-C control board uses an STM32F405 to accept commands from a PC. A reference-based ESC uses an AM32-supported STM32F051 to run one brushless motor. Start by connecting the control board or an MCU development board to an existing AM32 ESC. Move to a custom half bridge after the command and measurement workflows are familiar.

```mermaid
flowchart LR
    P[PC] -->|USB full speed| U[STM32F405 control board]
    U -->|DShot300 and signal ground| E[STM32F051 running AM32]
    E -->|PWM and commutation| G[Gate driver and three half bridges]
    G -->|Three phases| M[BLDC motor on bench]
    G -->|Attenuated phase feedback| E
    S[Current-limited motor supply] --> G
    S --> R[ESC regulators]
    R --> E
```

The PC connects to the F405 through USB. A signal-and-ground connector carries commands to the separately powered ESC. A known ArduPilot flight controller can later drive the same ESC connector in place of the F405 bench controller. Reserve a separate telemetry wire if the target and test plan call for it.

| Role | Candidate | Evidence and decision |
| --- | --- | --- |
| USB control board | `STM32F405RGT6` | Proposed first choice. Native USB full speed and 1 MB flash. The ArduPilot MatekF405 hardware definition provides a real F405 comparison. A custom board still needs its own port if it later runs ArduPilot. [ST F405 data sheet](https://www.st.com/resource/en/datasheet/stm32f405rg.pdf), [MatekF405 hardware definition](https://github.com/ArduPilot/ardupilot/blob/master/libraries/AP_HAL_ChibiOS/hwdef/MatekF405/hwdef.dat) |
| USB control alternative | `STM32F722RET6` | USB full speed and 512 KB flash. Revisit if a specific F7 peripheral or existing design motivates it. [ST F722 data sheet](https://www.st.com/resource/en/datasheet/stm32f722re.pdf) |
| ESC MCU | `STM32F051K8U6` candidate, `AM32REF_F051`, PB4 bootloader | Matches the Group B reference pin assignments and has published application and bootloader candidates. Check package, the exact binaries and actual bridge behavior at bring-up. [AM32 target and bootloader notes](../../ext/am32/firmware-targets.ext.md) |

Upstream AM32 support for an STM32F405 or STM32F722 as the ESC MCU was unverified in both application and bootloader build lists. Using one of those parts for commutation would require a separate port. Starting with a supported ESC MCU keeps the learning project focused on layout, signal integrity, and bring-up.

## USB and control decisions

- The first USB interface is a full-speed USB device with an optional CDC serial command interface. Specify a sink-only USB-C receptacle, separate Rd pull-downs on both CC pins, both plug orientations wired for USB 2.0, ESD protection and the F405's required VBUS sensing. Verify clock and PCB routing against the exact part and stack-up. [ST USB board guidelines, AN4879](https://www.st.com/resource/en/application_note/an4879-usb-hardware-and-pcb-guidelines-for-stm32-mcus.pdf), [ST Type-C guide, AN5225 §10.1](https://www.st.com/resource/en/application_note/an5225-usb-typec-power-delivery-using-stm32-mcus-and-mpus-stmicroelectronics.pdf)
- USB VBUS powers the control board logic. Give the ESC its own supply and return path. Share signal ground at the interface and check for unintended current paths with either side powered off. Include a way to disconnect the ESC signal during SWD or one-wire programming.
- The PC sends explicit arm, throttle and stop requests. The F405 generates the real-time DShot stream locally. Default to disarmed at reset and USB connect, return to stop on command timeout, and require a fresh arm command after disconnect or fault. Capture that behavior at the output before connecting the ESC.
- ArduPilot compatibility starts at the standard DShot interface. Validate one known ArduPilot FC and motor output as a later bench step. Configurator passthrough, bidirectional telemetry and a custom ArduPilot board port can follow independently. [ArduPilot DShot guide](https://ardupilot.org/copter/docs/common-dshot-escs.html)

## Inputs needed before component selection

| Pick or measure | Why it matters |
| --- | --- |
| Motor part, KV, pole count, and intended no-load test | Determines the initial bench envelope and the conversion between electrical and mechanical RPM. |
| Bench bus range, supply current limit and energy cutoff | Bounds regulator, MOSFET, capacitor and transient requirements. Check how the supply handles returned motor energy. |
| Exact gate-driver variant and supply | Defines logic polarity, reset behavior, bootstrap requirements and the MOSFET's actual gate drive. |
| Available scope, probe and programmer | Sets which rail, switch-node and gate measurements can be made safely. |
| PCB stack-up and assembly process | Sets package choice, routing geometry, copper limits and access for rework. |

Use the [Devana component selection worksheet](../../ext/am32/devana-hardware-design.ext.md) to turn these inputs into MOSFET loss, gate-drive, bootstrap and bus-capacitance checks. Compare the [official Group B circuit](../../ext/am32/hardware-design.ext.md) before assigning parts in KiCad.

Continue with the [phased plan](rev-a.plan.md) or use the [kickoff task](../../tasks/am32-single-channel.task.md) to start a design session.
