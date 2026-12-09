---
title: Why the STM32F405 needs capacitors at its power pins
type: research
status: complete
updated: 2026-12-08
topics: [decoupling, impedance, power integrity, STM32F4, KiCad]
sources:
  - https://www.st.com/resource/en/datasheet/stm32f405rg.pdf
  - https://www.st.com/resource/en/application_note/dm00115714.pdf
  - https://www.st.com/resource/en/schematic_pack/mb997-f407vgt6-g01-schematic.pdf
  - https://www.analog.com/media/en/training-seminars/tutorials/MT-101.pdf
  - https://article.murata.com/en-eu/article/technical-report-technology-part-2
  - https://www.tek.com/en/documents/application-note/probing-techniques-accurate-voltage-measurements-power-converters-oscillos
---

# Why the STM32F405 needs capacitors at its power pins

When groups of transistors switch, the MCU's supply current changes quickly. The board regulator maintains the average 3.3 V and replenishes charge between events. A capacitor next to the MCU can supply the first part of a fast current pulse through a short path. The shorter that full current loop, the less voltage changes at the MCU pins.

![Two identical circuits with different PCB placement. The close capacitor feeds the MCU through a short outgoing path and a nearby ground return. The distant capacitor needs a longer loop.](../artifacts/stm32f4-decoupling/current-loops.png)

## Start with charge

A capacitor stores charge in proportion to its voltage, $Q = CV$. Suppose the local capacitor supplies an extra 60 mA for 100 ns while the upstream supply catches up. It gives up 6 nC. If its effective capacitance is 100 nF, the idealized drop is 60 mV.

$$
\Delta V_C = \frac{\Delta Q}{C} = \frac{I\,\Delta t}{C}
$$

This is a scale example with assumed current and duration. The actual MCU current splits among the branches of its power distribution network.

## Follow the current back to the capacitor

The fast current leaves the capacitor's supply pad, enters VDD, flows through the chip, exits a VSS pin, and returns to the capacitor's ground pad. A short VDD trace works best with a short return. A nearby, uninterrupted ground plane and well-placed ground vias help keep the path compact.

A current ramp through inductance produces voltage $V_L = L\,dI/dt$. For a 60 mA rise in 2 ns, 1 nH produces 30 mV across that inductance. At 5 nH it produces 150 mV under the same assumed current ramp. Practical loop inductance includes the capacitor, mounting pads, traces, vias, and return geometry. Estimate these terms separately from charge droop to see which assumptions matter.

## Read the impedance curve

An ideal capacitor has $|Z_C| = 1/(2\pi f C)$. In a simple series model, add equivalent series resistance (ESR) and total series inductance $L$. The impedance falls with frequency, reaches a minimum near $f_0 = 1/(2\pi\sqrt{LC})$, then rises as inductance dominates. The capacitor's own ESL is part of $L$. Pads, vias and copper change the resonance as seen from the load.

[Open the interactive impedance demo](../artifacts/stm32f4-decoupling/impedance-lab.html). Try 100 nF at 0.8 nH, then increase the loop inductance to 5 nH. Compare the impedance at 100 MHz and how the minimum moves. Next, increase capacitance at the original inductance and compare 100 kHz with 100 MHz. Can you tell which change helps each part of the curve? [Analog Devices MT-101](https://www.analog.com/media/en/training-seminars/tutorials/MT-101.pdf#page=3)

Bulk capacitance supplies charge over a longer disturbance. Local capacitors give each supply pin a short path for faster edges. The external regulator also has its own input and output capacitance requirements. When choosing ceramic capacitors, check the exact part's effective capacitance at its operating voltage and temperature. Different values in parallel can create impedance peaks with mounting and distribution inductance, so use the datasheet network as the baseline and measure when changing it. [Murata MLCC guide](https://article.murata.com/en-eu/article/technical-report-technology-part-2)

## Read the exact package before drawing

Use **STM32F405RGT6, LQFP64**, a 3.3 V supply, and the internal core regulator for this exercise. The digital pins, analog supply, backup supply, and regulator output have different jobs.

| Pins | Exercise connection | Purpose |
| --- | --- | --- |
| VDD 19, 32, 48, 64 | All to 3.3 V, one local 100 nF ceramic per pin, plus one 4.7 µF ceramic near a VDD pin | External supply for I/O and the internal regulator |
| VSS 18, 63 | Both to the ground plane, with short local return paths | Digital ground |
| VDDA 13 and VSSA 12 | VDDA to 3.3 V and VSSA to ground. At the pair, add 100 nF and 1 µF in parallel using the general supply scheme. | Analog supply and return, including the internally bonded ADC reference on LQFP64 |
| VCAP_1 31 and VCAP_2 47 | One separate 2.2 µF low-ESR ceramic to ground at each pin, with ESR below 2 Ω per ST | Stabilizes the internal core regulator. Keep each VCAP net local to its pin and capacitor. |
| VBAT 1 | Tie to VDD and add a local 100 nF ceramic for the no-backup-battery case | RTC and backup domain supply |

The datasheet's general diagram covers several packages. Count VDD pins in Figure 12 for this one. The dedicated ADC layout example in Figure 52 shows 10 nF with 1 µF for the analog branch. This exercise follows Figure 21 and AN4488 §2.2 for the general supply network. Revisit Figure 52 if ADC noise becomes a design constraint. [DS8626 pinout](https://www.st.com/resource/en/datasheet/stm32f405rg.pdf#page=43) · [Power scheme and VCAP limits](https://www.st.com/resource/en/datasheet/stm32f405rg.pdf#page=79) · [ADC layout example](https://www.st.com/resource/en/datasheet/stm32f405rg.pdf#page=140) · [AN4488 §2.2](https://www.st.com/resource/en/application_note/dm00115714.pdf#page=9)

For a second reading, follow the 2.2 µF capacitors C33 and C36 back to the VCAP pins in ST's Discovery board schematic. It uses a larger STM32F407 package, so compare the purpose of each group with the pin map above. [MB997 G-01, sheet 7](https://www.st.com/resource/en/schematic_pack/mb997-f407vgt6-g01-schematic.pdf#page=7)

## KiCad exercise

1. Make a scratch schematic with the STM32F405RGT6 power block and the capacitor groups above. Label which physical VDD pin each 100 nF capacitor serves. Use KiCad's `STM32F405RGTx` symbol and verify its pins against Figure 12 or Table 7. Check the assigned LQFP64 footprint against the package drawing. This exercise covers the power block. Design reset, boot, clock, SWD, and other board functions before fabrication.
2. Update the PCB from the schematic. Place the MCU and the VCAP, VDD and analog capacitors before routing signals. Start on the same side as the MCU. Make the connection from each pin to its capacitor short and give the capacitor ground pad a short route to a nearby plane via. Check the return path from the plane to the MCU ground pins.
3. Save two layout snapshots. Keep the capacitor near VDD pin 19 in one, then move it away and reroute it in the other. Highlight the supply and return paths. Inspect where current must detour around any split or void in the ground plane. Explain which layout adds inductance even if both layouts pass the same connectivity checks.
4. Run ERC and DRC. Check the package pin map and manually review the capacitor loops. DRC checks configured geometric and connectivity constraints. Judging the loop geometry is part of the layout review.

## Measure on the bench

On a working low-voltage MCU board, set up repeatable firmware activity and trigger the scope with a GPIO marker. Measure at one local VDD capacitor pad and its nearby ground, then at the regulator output. Use a ground spring or equivalent short probe connection and record the probe setting, bandwidth, load state, minimum rail voltage and ringing. Use DC coupling when recording the absolute rail minimum. Keep the measurement setup identical when comparing changes. [Tektronix probing guide](https://www.tek.com/en/documents/application-note/probing-techniques-accurate-voltage-measurements-power-converters-oscillos)

The worked numbers and demo use a lumped model. No PCB or scope measurements were used to calibrate them.
