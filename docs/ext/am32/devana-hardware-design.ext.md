---
title: Devana Project AM32 hardware design notes
type: external
status: reviewed
updated: 2026-12-08
sources:
  - https://thedevanaproject.com/2025/11/30/hardware-design-for-am32-escs/
  - https://www.ti.com/lit/ml/slua618a/slua618a.pdf
  - https://www.ti.com/lit/an/slua887a/slua887a.pdf
  - https://www.ti.com/lit/ds/symlink/drv8300.pdf
  - https://www.murata.com/en-us/tool/help
  - https://www.ti.com/document-viewer/lit/html/SSZTDA5/GUID-A708FC6E-38D2-4FCF-BEB3-0E9E75E1FCEC
---

# Devana Project AM32 hardware design notes

Use this article when choosing components for the three-phase power stage and reviewing the first layout. Start with the [official Group B walkthrough](hardware-design.ext.md) for the exact STM32F051 reference circuit and the [pinned firmware mapping](firmware-targets.ext.md) for the MCU assignments. The companion article illustrates alternatives for the gate driver, bus capacitance, feedback and power supply. [The Devana Project, Hardware design for AM32 ESCs](https://thedevanaproject.com/2025/11/30/hardware-design-for-am32-escs/)

## Component selection worksheet

| Decision | What to calculate or look up | Evidence to record |
| --- | --- | --- |
| MOSFETs | Begin with the bus voltage and expected overshoot. Estimate conduction loss per device with `I_rms² × R_DS(on)` using the device's actual conduction interval, operating gate voltage and hot on-resistance. Compare gate charge, transition loss, body-diode behavior and the package's thermal path to the real stack-up. | Worst-case voltage budget, estimated losses, temperature assumptions and measurement points. Treat ratings obtained under specified cooling as conditions for comparison. [TI gate-driver fundamentals](https://www.ti.com/lit/ml/slua618a/slua618a.pdf) |
| Gate resistance | Estimate both turn-on and turn-off using the driver's effective source/sink impedances, the FET's internal resistance and the external resistor. During the Miller plateau, use the voltage across that path to estimate current. Dividing `Q_gd` by that current gives an approximate drain-voltage transition time. | Record candidate resistors, the conditions of the gate-charge curve and the expected edge time. On the bench, check ringing, overlap and the off-gate bump from the other switch. [TI gate-driver fundamentals, §§2.6–2.7](https://www.ti.com/lit/ml/slua618a/slua618a.pdf) |
| Floating bootstrap supply | Check the exact driver's diode arrangement, bootstrap-to-phase UVLO, gate-swing and high-side refresh requirements. Size from the charge drawn before the next refresh and effective capacitance under bias. Include driver quiescent/leakage charge and local driver rail bypass. | Supply tolerance and diode-drop budget, minimum capacitance, permitted droop and observed bootstrap voltage at the longest intended on interval. Use the chosen variant's data sheet for UVLO and its test conditions. [TI bootstrap note](https://www.ti.com/lit/an/slua887a/slua887a.pdf), [DRV8300 data sheet](https://www.ti.com/lit/ds/symlink/drv8300.pdf) |
| Driver and logic regulators | Estimate driver load as the sum of `Q_g × f` for each actively switched gate plus IC current and other loads. For a linear regulator, estimate heat using `(V_in − V_out) × I_out` at the upper bus voltage, then check dropout at the lower bus voltage. | Load budget and component temperatures at the intended bus and switching rate. Separate the input, driver and logic nets so their voltage and return paths can be reviewed independently. [TI gate-driver fundamentals](https://www.ti.com/lit/ml/slua618a/slua618a.pdf) |
| Bus capacitor bank | Start from `C_eff ≈ ΔI × Δt / ΔV` for a short load step. Check ESR drop, ripple heating, the impedance of the connection to the bridge and actual capacitance at bus voltage. Check input inrush and damping with the planned supply and lead length. | Effective capacitance by exact part, ripple rating, location and scope readings at plug-in and under switching. [Murata capacitor data tools](https://www.murata.com/en-us/tool/help), [TI input damping and inrush](https://www.ti.com/document-viewer/lit/html/SSZTDA5/GUID-A708FC6E-38D2-4FCF-BEB3-0E9E75E1FCEC) |

The article's generic gate-resistance, bootstrap and bulk-capacitance figures are starting points for the calculations. The MOSFET's threshold specifies onset of conduction at the test current. Select a gate supply with a data-sheet `R_DS(on)` specification at the voltage the driver actually delivers. The driver must also hold the bridge in a safe state through UVLO, power sequencing and MCU reset. [Devana component notes](https://thedevanaproject.com/2025/11/30/hardware-design-for-am32-escs/), [TI gate-driver fundamentals](https://www.ti.com/lit/ml/slua618a/slua618a.pdf)

### Quick calculation exercise

A hypothetical gate draws 30 nC per charge at the selected drive voltage. At 48 kHz its average charge current is `30 nC × 48 kHz = 1.44 mA`. Three gates each charging at that rate account for 4.32 mA. Derive the real count and rates from the selected commutation mode. A rail that can supply this average still needs local bypass to supply the much larger instantaneous gate pulses. Now compare two possible regulator loads. Dropping 24 V to 5 V at 50 mA dissipates 0.95 W, while the same voltage drop at 5 mA dissipates 95 mW. Decide based on load, thermal resistance, ambient temperature and dropout margin. [TI gate-charge model, equation 9](https://www.ti.com/lit/ml/slua618a/slua618a.pdf)

## Sensing and pin assignment

- Treat phase sensing, bus voltage and current as three different measurements. Phase sensing supports commutation, with a divider on each phase and a shared virtual neutral on Group B. Check comparator common-mode and transient limits, including with an unpowered MCU. A bus divider feeds an ADC, so check settling against ADC acquisition time plus any RC filter. [Official Group B circuit walkthrough](hardware-design.ext.md)
- For current sense start from `V_out = I × R_shunt × gain + V_offset` and check output headroom, common-mode range, expected ripple and required response time. For example, a 1 kΩ and 100 nF filter has a 100 µs time constant and about a 1.59 kHz cutoff. Include that delay when deciding whether the measurement can serve current limiting, and validate scaling against a known current. [Devana current-sense discussion](https://thedevanaproject.com/2025/11/30/hardware-design-for-am32-escs/)
- Start from a specific AM32 target and build a symbol-to-pin table with phase letters, output polarity, comparator choice, timer/DMA for the input, SWD and telemetry. The article's generic alternate-function advice helps look up options. An existing target's MCU-specific implementation and physical PCB connections decide whether an assignment works. Use the pinned release for protocol and DroneCAN support checks. [Group B firmware mapping](firmware-targets.ext.md)

## Placement exercise in KiCad

1. Place the smallest bus ceramics near the bridge input and return. Highlight the two rails and trace the commutation loop through the switching devices, then trace the connection to the larger capacitor and supply connector.
2. Highlight one gate output, series resistor, gate and its source return. Identify exactly where high-side `V_GS` and bootstrap voltage would be measured with a suitable differential probe. Mark the driver bypass loop and all three bootstrap loops before routing.
3. Route the comparator inputs and shunt sense with deliberate references and spacing from switching nodes. Use the copper layer view to trace the signal return through every layer transition. Where a signal changes reference layers, put its return transition nearby. Review switch-node copper area and thermal paths together, especially around MOSFET pads.
4. Compare a candidate four-layer stack-up with a six-layer alternative using the fabricator's dielectric, copper weights and cost. The article illustrates a six-layer allocation with outer signal layers, a ground plane beneath each side and interior power layers. Evaluate the actual loop geometry and current/heat constraints before choosing layer count. [Devana PCB layout discussion](https://thedevanaproject.com/2025/11/30/hardware-design-for-am32-escs/)

## Schematic links from the article

| Schematic | What to compare |
| --- | --- |
| [AM32 standard reference](https://github.com/am32-firmware/am32-wiki/blob/main/docs/development/standard_esc_1_1.svg) | The one-sheet Group B source used for this repo's first target. |
| [lrfpv STM32F051 schematic](https://thedevanaproject.com/wp-content/uploads/2025/11/AM32_F051_schematic.pdf) | Trace MCU, bridge and sensing nets as a separate F051 example. |
| [lrfpv STM32G071 schematic](https://thedevanaproject.com/wp-content/uploads/2025/11/AM32_G071_schematic.pdf) | Compare package and signal placement before considering an alternate MCU. |
| [AlkaMotors STSPIN32F0 schematic](https://thedevanaproject.com/wp-content/uploads/2025/11/AM32_STSPIN32F0_schematic.pdf) and [STSPIN32G0 schematic](https://thedevanaproject.com/wp-content/uploads/2025/11/AM32_STSPIN32G0_schematic.pdf) | Compare integrated MCU/gate-driver designs and their regulator and feedback implementation. |
| [VimDrones STM32L431 development board](https://github.com/VimDrones/AM32_esc_development_board) | Inspect the CAN transceiver, board supply and native KiCad design. |

The Devana-hosted drawings are linked at their original locations. Redistribution terms for those files were unverified.
