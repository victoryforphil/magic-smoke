---
title: STM32F4 power supply source notes
type: external
status: reference
updated: 2026-12-08
sources:
  - https://www.st.com/resource/en/datasheet/stm32f405rg.pdf
  - https://www.st.com/resource/en/application_note/dm00115714.pdf
  - https://www.st.com/resource/en/schematic_pack/mb997-f407vgt6-g01-schematic.pdf
  - https://www.analog.com/media/en/training-seminars/tutorials/MT-101.pdf
  - https://article.murata.com/en-eu/article/technical-report-technology-part-2
---

# STM32F4 power supply source notes

- **DS8626 Rev 12, pp. 25–31 and 43.** The supply diagram covers several packages. Start with the package-specific pinout and the table of available regulator and reset modes. The STM32F405RGT6 uses LQFP64, with the internal regulator and reset circuits enabled. The VCAP pins are the internal core regulator's output connections in this mode. [Datasheet](https://www.st.com/resource/en/datasheet/stm32f405rg.pdf#page=25)
- **DS8626 Rev 12, pp. 79 and 84.** Figure 21 shows where to put the digital and analog bypass networks. Table 16 gives the VCAP capacitor value and series-resistance limit. The Figure 21 VDD bank covers a larger package than the LQFP64 example. Count the four VDD pins in Figure 12 for the LQFP64 population. [Supply diagram](https://www.st.com/resource/en/datasheet/stm32f405rg.pdf#page=79) · [VCAP characteristics](https://www.st.com/resource/en/datasheet/stm32f405rg.pdf#page=84)
- **DS8626 Rev 12, pp. 139–140.** The ADC layout figures show 1 µF with 10 nF on the analog/reference branch. Figure 21 and AN4488 §2.2 show 1 µF with 100 nF. Record which circuit the design follows when reviewing analog performance. The LQFP64 package bonds the ADC reference inputs to VDDA/VSSA internally. [ADC layout figures](https://www.st.com/resource/en/datasheet/stm32f405rg.pdf#page=139)
- **AN4488 Rev 7, §2.2, §7, §8.** The application note includes per-pin and package-level capacitor guidance, treatment of the backup pin without a separate supply, a reference schematic, and layout instructions. Use the device datasheet to resolve which pins and options apply to the chosen package. [Supply guidance](https://www.st.com/resource/en/application_note/dm00115714.pdf#page=9) · [Reference schematic](https://www.st.com/resource/en/application_note/dm00115714.pdf#page=34) · [Layout](https://www.st.com/resource/en/application_note/dm00115714.pdf#page=36)
- **MB997 G-01, sheet 7.** Trace the 2.2 µF VCAP branch capacitors C33 and C36, the local VDD bypass bank, and the filtered analog supply around L1. Use the drawing to see how ST organizes the power block in a complete design. The example is an LQFP100 STM32F407 with a separate reference pin. [MCU schematic](https://www.st.com/resource/en/schematic_pack/mb997-f407vgt6-g01-schematic.pdf#page=7)
- **Analog Devices MT-101, pp. 3–4.** The equivalent circuit and impedance plots explain why mounting inductance matters and why a capacitor's impedance eventually rises with frequency. [MT-101](https://www.analog.com/media/en/training-seminars/tutorials/MT-101.pdf#page=3)
- **Murata capacitor guide.** Class 2 ceramic capacitance varies with applied DC bias and temperature. Check the curve for the actual ordering code at the voltage the capacitor will see. [Murata MLCC technology](https://article.murata.com/en-eu/article/technical-report-technology-part-2)
