---
title: How AM32 uses back EMF to commutate a brushless motor
type: research
status: reviewed
updated: 2026-12-08
sources:
  - https://www.st.com/resource/en/user_manual/um3259-stm32-motor-control-sdk--6step-firmware-sensorless-parameter-optimization-stmicroelectronics.pdf
  - https://www.microchip.com/en-us/application-notes/an1160
  - https://www.ti.com/document-viewer/lit/html/SSZTBP2
  - https://www.ti.com/lit/ds/symlink/drv8300.pdf
  - https://github.com/am32-firmware/AM32/blob/v2.22/Src/main.c
  - https://github.com/am32-firmware/AM32/blob/v2.22/Mcu/f051/Src/phaseouts.c
  - https://github.com/am32-firmware/AM32/blob/v2.22/Mcu/f051/Src/comparator.c
  - https://github.com/am32-firmware/AM32/blob/v2.22/Inc/targets.h
---

# How AM32 uses back EMF to commutate a brushless motor

An ESC must switch the motor windings at the right rotor angle. A moving rotor induces a voltage in the winding the ESC has temporarily left undriven. AM32 uses that voltage to tell when the rotor reaches a known point in the current electrical sector and to schedule the next step.

## Six steps rotate the stator field

Three half bridges give the ESC control of phase A, B, and C. Each half bridge has an upper MOSFET connected to the supply and a lower MOSFET connected to ground. In each 60° electrical sector, the bridge drives one phase toward the positive rail, returns current through another phase, and leaves the third phase's gate commands off. The following table uses the forward step order in the F051 port of AM32 v2.22. A particular motor's phase wiring determines the mechanical direction. [F051 `comStep()`](https://github.com/am32-firmware/AM32/blob/v2.22/Mcu/f051/Src/phaseouts.c#L295-L339), [ST UM3259, §2](https://www.st.com/resource/en/user_manual/um3259-stm32-motor-control-sdk--6step-firmware-sensorless-parameter-optimization-stmicroelectronics.pdf)

| Step | PWM drive | Low-side return | Floating phase to observe |
| --- | --- | --- | --- |
| 1 | A | B | C |
| 2 | C | B | A |
| 3 | C | A | B |
| 4 | B | A | C |
| 5 | B | C | A |
| 6 | A | C | B |

**Commutation** changes which two phases drive. **PWM** changes how much of each short switching period applies the drive voltage within that sector. **DShot** carries commands from the external controller to the ESC. The three rates can differ by orders of magnitude.

With illustrative high-side PWM in step 1, current flows from the supply through A's upper switch, through the motor from A to B, then through B's lower switch to ground. When A's upper switch opens, winding inductance keeps the current flowing. In this drive scheme, the current can recirculate from ground through A's lower body diode, through A-to-B, and back through B's lower switch. Complementary PWM can turn on A's lower MOSFET to carry this current with less loss. **Dead time** briefly keeps both MOSFETs of one leg off as they exchange roles, preventing a direct short across the supply. Excess dead time increases the time spent conducting through a diode. [TI BLDC current paths](https://www.ti.com/document-viewer/lit/html/SSZTBP2), [TI DRV8300, cross-conduction prevention](https://www.ti.com/lit/ds/symlink/drv8300.pdf)

## What crosses zero?

A rotor magnet moving past a winding changes the magnetic flux through it. Faraday's law gives an induced voltage proportional to the rate of flux change. Its polarity changes with rotor angle, and for a given motor its amplitude rises with rotational speed. A simple per-phase model is `v_phase − v_neutral = R × i + L × di/dt + e`, where `e` is the back EMF. Once current in the floating phase has decayed, `v_phase − v_neutral ≈ e`. [Microchip AN1160](https://www.microchip.com/en-us/application-notes/an1160)

The zero crossing is where the floating phase equals the motor's electrical neutral voltage. On the Group B reference board, a resistor network attenuates phase A, B and C and combines equal contributions from the scaled signals into `BEMF_COMMON`, a **virtual neutral**. The comparator compares the current floating phase's scaled signal to that common reference. Both voltages can be above board ground at the crossing. Other sensing schemes compare to a supply-derived reference at a defined PWM sampling time. [Group B phase sensing walkthrough](../ext/am32/hardware-design.ext.md#how-the-board-knows-when-to-commutate), [ST UM3259, §2.1](https://www.st.com/resource/en/user_manual/um3259-stm32-motor-control-sdk--6step-firmware-sensorless-parameter-optimization-stmicroelectronics.pdf)

```text
Phase A ── scale ──┐
Phase B ── scale ──┼── equal-weight virtual neutral ─── comparator reference
Phase C ── scale ──┘

Scaled phase selected for this step ──────────────── comparator input
Comparator changes state when the two inputs cross.
```

## From a crossing to the next commutation

In the ideal steady-speed case, the crossing is near the middle of a 60° sector. The next commutation follows roughly 30° electrical later. Each new crossing provides an estimate of how much time one sector takes. Firmware can apply phase advance by reducing the delay, for instance to compensate for the time it takes winding current to build. Board measurements determine whether a setting improves tracking and loss for a particular motor. [Microchip AN1160, commutation timing](https://www.microchip.com/en-us/application-notes/an1160)

```text
Electrical angle     0°                ~30°                    60°
                      │                   │                       │
Drive                 ├── current sector ────────────────────────┤ next sector
Sense                 ├─ blank ─┤ watch for expected edge
Timing                                    └── ~30° nominal wait ─┘
```

Immediately after a sector changes, current in the phase that was just released takes time to decay and may flow through a body diode. Ringing and PWM edges add transitions of their own. **Blanking** temporarily blocks unreliable measurements so the controller can ignore that first transient. Filtering can reject short false edges after sensing resumes. A measurement window that starts too late can miss the real crossing. Dead time protects the MOSFET pair during switching, while measurement blanking protects the rotor estimate. [ST UM3259, §§2.1 and 3.2](https://www.st.com/resource/en/user_manual/um3259-stm32-motor-control-sdk--6step-firmware-sensorless-parameter-optimization-stmicroelectronics.pdf)

### Worked timing example

A motor with **14 magnetic poles** has seven pole pairs. At **6,000 mechanical RPM**, it turns 100 mechanical revolutions per second, so its electrical frequency is `100 × 7 = 700 Hz`. One electrical revolution takes about **1.43 ms**. Each 60° sector takes **238 µs**, so the unadvanced crossing-to-commutation delay is **119 µs**. An illustrative 6° advance would leave a 24° wait, about **95 µs**. The example assumes steady speed and treats the crossing as the sector midpoint. Those delays are distinct from the MOSFET PWM period, which would be **41.7 µs** at 24 kHz.

## Startup and lost synchronization

At a standstill, back EMF provides no position cue. The ESC initially drives a sequence of winding states to start motion, then uses valid crossings as the rotor speeds up. An optional stepped sine drive can help establish low-speed motion before the controller changes to six-step sensing. If it energizes the wrong phases at the wrong angle, current can rise while torque falls. Weak back EMF, a sharp change in load, a swapped phase-sense connection or noise can all cause missed or false crossings. A stalled motor, an unusually long interval or erratic interval changes are signs to investigate. [ST UM3259, §§2–3](https://www.st.com/resource/en/user_manual/um3259-stm32-motor-control-sdk--6step-firmware-sensorless-parameter-optimization-stmicroelectronics.pdf)

## Where to see it in AM32 v2.22

| Stage | What the source does |
| --- | --- |
| Apply a step and select the floating phase | `commutate()` advances the six-step state and tracks the expected edge. On F051, `comStep()` changes the bridge outputs and `changeCompInput()` selects the appropriate phase on the comparator, including during coast recovery. [Shared step logic](https://github.com/am32-firmware/AM32/blob/v2.22/Src/main.c#L887-L921), [F051 comparator](https://github.com/am32-firmware/AM32/blob/v2.22/Mcu/f051/Src/comparator.c#L12-L35) |
| Qualify the crossing and schedule switching | The polling path counts comparator observations. The interrupt path checks comparator polarity, records the crossing interval and sets the commutation timer. The timer callback updates a filtered interval and calculates the next delay as half that interval less the configured advance. [Polling path](https://github.com/am32-firmware/AM32/blob/v2.22/Src/main.c#L849-L884), [interrupt and timer paths](https://github.com/am32-firmware/AM32/blob/v2.22/Src/main.c#L1041-L1136) |
| Establish rotation and recover | `startMotor()` seeds the initial step and interval. The optional sine path has a transition into six-step polling. With demagnetization protection enabled, a missed crossing can trigger a power-off coast step while the firmware listens for a valid crossing on the next phase. The shared code also has a separate interval-based loss-of-sync check. [Start](https://github.com/am32-firmware/AM32/blob/v2.22/Src/main.c#L1139-L1150), [sine handover](https://github.com/am32-firmware/AM32/blob/v2.22/Src/main.c#L2475-L2529), [recovery](https://github.com/am32-firmware/AM32/blob/v2.22/Src/main.c#L1041-L1088), [sync check](https://github.com/am32-firmware/AM32/blob/v2.22/Src/main.c#L2216-L2232) |

The timing diagram illustrates general six-step theory. The comparator input, edge polarity, filtering and any peripheral blanking are MCU- and board-specific. For the proposed F051 design, follow [the Group B pin map](../ext/am32/firmware-targets.ext.md#group-b-worked-example) through the divider, reference and comparator selection.

## Practice before drawing the board

1. Draw the three half bridges. Color the drive and freewheel loops in step 1, then show which phase becomes floating in step 2. Check against the table.
2. Sketch a valid crossing at 30° and a false edge just after commutation. Mark which edge blanking should discard and where the next switch should occur with zero advance.
3. At 3,000 RPM with the same 14-pole motor, predict what happens to both the crossing interval and back-EMF amplitude. The sector interval approximately doubles to 476 µs and the ideal back-EMF amplitude halves.
4. On the Group B schematic, trace BEMFA, BEMFB and BEMFC to the MCU and their shared reference. Pick test points for the **scaled** floating-phase signal and virtual neutral. An initial measurement can use the bare-shaft [bench plan](../projects/am32-single-channel/rev-a.plan.md) with appropriately rated probes and a verified ground reference.
