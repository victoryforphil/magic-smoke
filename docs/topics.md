---
title: Electronics research backlog
type: index
status: active
updated: "2026-12-08"
---

# Electronics research backlog

Take an open question, add sources, and publish a note in `docs/research/<topic>.research.md`. Link the finished note here before checking its box. Use the [research skill](../.agent/skills/ee-research/SKILL.md) for scope and evidence.

## Power and layout

- [x] Why does an STM32F4 need several kinds of capacitors? [First lesson](research/stm32f4-decoupling.research.md)
- [ ] How does impedance vary with frequency in an RLC model, and what does self-resonance look like in a capacitor data sheet?
- [ ] How do DC bias, dielectric, package, and temperature change an MLCC's usable capacitance?
- [ ] Where does return current flow on a two-layer or four-layer PCB, and what changes when a trace crosses a plane gap?
- [ ] How do regulator stability, startup load, and USB and battery power paths constrain the controller supply?
- [ ] What scope setup gives a reliable view of MCU rail droop and ESC switch-node ringing?

## Interfaces and control

- [ ] What do USB-C device CC resistors, VBUS handling, ESD protection, and USB full-speed routing each do?
- [ ] How do SWD, BOOT0, and reset let you recover an STM32 board after a failed flash?
- [ ] How does DShot encode throttle, and what should a logic analyzer show between a host and an ESC?
- [ ] How do timer channels and DMA assignments constrain an ArduPilot hardware definition?
- [ ] How do an IMU's mounting, orientation, and SPI wiring affect flight-controller measurements?

## KiCad libraries

- [x] How do I create and check a symbol, footprint, and 3D model against the exact package? [STM32F051 library lab](research/kicad-library-authoring.research.md)
- [ ] How do lead tolerance, solder fillets, stencil design, and thermal-pad voiding affect a production QFN footprint?

## AM32-style brushless motor control

- [x] How does back-EMF tell a sensorless ESC when to commutate? [AM32 v2.22 lesson](research/am32-sensorless-commutation.research.md)

### Motor and bridge

- [ ] How do phase current, torque, back-EMF, motor KV, and pole count relate under load?
- [ ] How do the six commutation states select a high phase, a low phase, and the phase left floating?
- [ ] What determines voltage margin and conduction and switching losses in an ESC MOSFET?
- [ ] How do gate charge, the Miller plateau, bootstrap refresh, and dead time shape the bridge waveform?
- [ ] Where does winding current freewheel during PWM off-time and dead time? When does synchronous rectification help?
- [ ] How do the input capacitor, commutation loop, and supply's ability to absorb returned energy affect bus ringing and braking?

### Sensorless feedback and timing

- [ ] Derive the virtual-neutral divider, then compare it with sensing against half the supply. When do the two agree?
- [ ] How do PWM switching, current decay, sampling windows, comparator noise, and blanking affect zero-crossing detection?
- [ ] Why is the ideal delay from a zero crossing to the next step 30 electrical degrees? How does timing advance move that?
- [ ] How does open-loop startup transfer to back-EMF feedback? When would a Hall sensor or encoder help?
- [ ] What causes a loss of synchronization during ramp-up or changing load? Which traces distinguish it from a brownout?

### Firmware and bench

- [ ] Trace an AM32 target from the DShot input through timing, the phase outputs, the comparator, and the next commutation.
- [ ] How do protection, current limiting, and command timeout interact with startup, braking, and signal loss?
- [ ] Compare eRPM, shaft RPM, bidirectional DShot, and separate ESC telemetry using a known motor pole count.
- [ ] Design a propeller-free bring-up capture that correlates command, supply voltage, phase voltage, and rotor speed.
