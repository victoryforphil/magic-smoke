---
title: AM32 Group B hardware design walkthrough
type: external
status: reviewed
updated: 2026-12-08
sources:
  - https://wiki.am32.ca/development/Hardware-Design.html
  - https://github.com/am32-firmware/am32-wiki/blob/ad24a0f2b645dd5e00588bb1a56035153b24e888/docs/development/standard_esc_1_1.pdf
  - https://www.ti.com/lit/an/slua887a/slua887a.pdf
  - https://www.ti.com/lit/ds/symlink/drv8300.pdf
---

# AM32 Group B hardware design walkthrough

Follow these notes with the [AM32 hardware guide](https://wiki.am32.ca/development/Hardware-Design.html) and the [rendered revision 1.1 standard schematic](https://github.com/am32-firmware/am32-wiki/blob/ad24a0f2b645dd5e00588bb1a56035153b24e888/docs/development/standard_esc_1_1.pdf). It is one motor channel with three half bridges. The sheet describes a 2–6S example and labels the reference as hardware Group B. Treat that voltage range and the listed component values as properties to evaluate against your own requirements.

## Follow the sheet in order

| Region | What the circuit does | What to verify in KiCad or on the bench |
| --- | --- | --- |
| Upper left, input and rails | A bank of seven 47 µF capacitors across the battery rail supplies bridge switching current. Separate regulators feed the 3.3 V logic and 5 V driver supplies. | Estimate input transients, effective capacitance under DC bias, ripple heating, and regulator dissipation. Confirm capacitor type and location with the part vendor and supply conditions with the regulator data sheet. |
| Upper middle, MCU | The 3.3 V domain supplies the MCU and comparator circuitry. Local digital and analog bypass parts, reset, boot bias, the control signal, and SWD are shown. | Compare the exact MCU package against its pin table. Confirm every power pin, exposed-pad function, boot strap, and SWD connection. Keep analog sense returns clear of the bridge’s pulsed current path. |
| Upper right, gate driver | Six MCU outputs drive a three-phase gate-driver IC. Each phase has a floating bootstrap supply referenced to its moving phase node. | Pick one exact driver variant and check its input mode, power-up state, dead time, pinout, UVLO limits, and bootstrap diode requirement. |
| Lower left, inverter | Six N-channel MOSFETs form three half bridges. Each high-side/low-side junction is one motor terminal. Series gate resistors control how abruptly the gates charge and discharge. | Use gate voltage, temperature, gate charge, switching loss, and safe operating area to select a FET. Check voltage margin against measured overshoot. Define the gate return path and safe off state for reset or an unpowered MCU. |
| Lower right, phase feedback | Each phase feeds an attenuated sense node. Three equally weighted resistors combine these nodes into `BEMF_COMMON`, a virtual neutral. | Match phase letters to the gate channels and comparator selection in firmware. Check comparator common-mode and absolute limits under tolerances, overshoot, and power sequencing. |
| Bottom, diagnostics | The voltage divider and amplified low-side shunt send separate bus-voltage and current measurements to the MCU. The telemetry pins are separate from the throttle input. | Verify firmware scaling and ADC range. Sense the shunt at its pads with Kelvin routing and preserve a deliberate reference path. Confirm which channels the target reads if a diagnostic circuit is omitted. |

## From a PWM edge to a voltage spike

A high-side gate must sit far enough above **its source voltage** to turn on. The source is the phase node and moves as the bridge switches. When the phase node is low, the bootstrap path charges a capacitor from the driver rail. When the phase rises, the capacitor rides with it and provides a floating supply for the gate driver. A long interval without refresh can pull the bootstrap voltage below the driver's undervoltage threshold. Use the chosen driver and MOSFET data sheets to budget gate charge, leakage, allowable droop, effective capacitance and refresh time. The first sizing estimate is `C_eff ≥ Q_total / ΔV`. The driver still needs a nearby bypass capacitor to deliver the recharge pulses. [TI bootstrap application note](https://www.ti.com/lit/an/slua887a/slua887a.pdf)

The schematic groups multiple candidate driver families under one symbol. Compare the exact part's pin functions and requirements before assigning a footprint. For example, TI's DRV8300D includes bootstrap diodes, while the N variants require external diodes. With a nominal 5 V driver supply, explicitly budget diode drop, supply tolerance, gate swing, and bootstrap UVLO against the specific parts. [TI DRV8300 data sheet, §§7 and 9](https://www.ti.com/lit/ds/symlink/drv8300.pdf)

During fast switching, the input lead and PCB loop inductance produces a voltage proportional to `L × di/dt`. Place the input ceramics close across the bridge supply and return. Use local bulk capacitance to support slower changes and assess its ripple rating and ESR. Mark the commutation loop and each gate loop on a layout screenshot before routing. Compare predicted ripple with a short-loop or differential measurement at the board terminals. A ground-referenced scope clip belongs on a verified ground point. Use an appropriately rated differential probe for high-side gate-to-source and floating-node measurements.

## How the board knows when to commutate

In six-step sensorless operation, two phases carry drive current while the remaining phase can be observed during the appropriate interval. Rotor motion induces a voltage in that winding. Comparing the floating phase with the virtual neutral gives the firmware a zero-crossing event, which it uses to time a subsequent commutation. At startup, little rotor motion means little back EMF, so the ESC must establish rotation before the measurement becomes reliable. Switching edges and winding-current decay can contaminate the crossing, making blanking time and a clean sense route important.

In the reference, three equal resistors from the attenuated phase sense nodes converge at `BEMF_COMMON`. For a high-impedance comparator input, that node approximates their arithmetic mean. Analyze the whole loaded network together. For the independent battery-divider branch, the schematic's `100 kΩ` over `10 kΩ` gives `V_sense = V_batt / 11` ideally. A full 6S example at 25.2 V gives 2.29 V in steady state. ADC acquisition time, resistor tolerance, input leakage, and ringing still need checking. [AM32 revision 1.1 schematic](https://github.com/am32-firmware/am32-wiki/blob/ad24a0f2b645dd5e00588bb1a56035153b24e888/docs/development/standard_esc_1_1.pdf)

## KiCad exercise

1. Redraw the logic supply, MCU, SWD, and signal interface. Label each reserved pin against the [firmware mapping](firmware-targets.ext.md). Mark VDD and VDDA decoupling paths on a printout.
2. Draw one representative phase with the exact gate-driver symbol. Trace the bootstrap charge loop, high-side gate loop, low-side gate loop, and bus commutation loop in different colors. Repeat the structure for phases B and C and check the net names against the MCU mapping.
3. Simulate or calculate the resistor-network voltages with one quiet phase and two driven phases. Confirm the comparator input range within the intended bus envelope and check the result against the expected crossing.
4. In PCB Editor, place the commutation ceramics and gate-driver parts before routing. Inspect the switch-node area, shunt sense pairs, and sense return. Run ERC and DRC, then compare symbols and footprints against the manufacturer drawings by hand.

The AM32 wiki's generic references to voltage/current sensing and telemetry describe features a design may choose. The exact application target determines which measurements and scaling it expects. The schematic carries a generic multi-MCU footprint label. Verify package pinout, target and bootloader for the specific MCU separately.
