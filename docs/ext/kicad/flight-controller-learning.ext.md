---
title: Flight-controller and STM32 learning resources
type: external
status: reference
updated: 2026-12-08
sources:
  - https://docs.kicad.org/10.0/en/getting_started_in_kicad/getting_started_in_kicad.pdf
  - https://www.kicad.org/help/learning-resources/
  - https://shawnhymel.com/1773/kicad-tutorial-beginner-worksheet/
  - https://fedevel.com/blog/flight-control-system-design-hardware-and-pcb-design-with-kicad-phils-lab-1
  - https://www.phils-lab.net/videos
  - https://github.com/piecol/LEVIA-H7
  - https://www.st.com/resource/en/application_note/dm00115714.pdf
  - https://www.st.com/resource/en/application_note/an4661-getting-started-with-stm32f7-series-mcu-hardware-development-stmicroelectronics.pdf
  - https://www.elektor.com/products/kicad-like-a-pro-fundamentals-and-projects
---

# Flight-controller and STM32 learning resources

## Walkthroughs

| Resource | Exercise |
| --- | --- |
| [KiCad Getting Started PDF](https://docs.kicad.org/10.0/en/getting_started_in_kicad/getting_started_in_kicad.pdf) | Finish the complete introductory PCB flow. Open the generated board files in Gerber Viewer before designing an MCU board. |
| [Shawn Hymel's KiCad beginner worksheet](https://shawnhymel.com/1773/kicad-tutorial-beginner-worksheet/) | Lay out a single-sided LED board. The worksheet is CC BY 4.0 and was written for KiCad 5.1, so use the current manual for editor commands. |
| [Phil's Lab flight-control hardware and PCB walkthrough](https://fedevel.com/blog/flight-control-system-design-hardware-and-pcb-design-with-kicad-phils-lab-1) · [Original video](https://www.youtube.com/watch?v=rLDqQ2L_mUQ) | Draw your own block diagram as you watch. Compare the MCU support circuitry, the sensor interface, and the outputs with the hardware documents for your intended parts. Use the video for design reasoning and the current KiCad manual for commands. |
| [Phil's Lab video index](https://www.phils-lab.net/videos) | Find *KiCad 6 Full Tutorial*, *PCB Stack-Up/Build-Up*, *ESD Protection Basics*, and *Board Bring-Up*. Use the standalone STM32 walkthrough before tackling an entire flight controller. |
| [LEVIA H7 editable KiCad example](https://github.com/piecol/LEVIA-H7) | Inspect the schematic hierarchy and trace the MCU, sensor rails, and USB. Its author describes the board as an unvalidated engineering revision. See its CERN-OHL-S-2.0 license and board status before adopting design material. |

## Manuals and book

- **KiCad manuals** cover the tool and its checks. Use the *Getting Started* PDF for a first pass, then look up footprint libraries, net classes, and zone behavior in the editor manuals. [KiCad documentation](https://docs.kicad.org/) · [KiCad learning resources](https://www.kicad.org/help/learning-resources/)
- **ST application notes** explain the MCU support circuits for power, clock, reset, boot mode, and debug. Read the note for the MCU family, then verify pin-level requirements against the exact order code and datasheet. [AN4488 for STM32F4](https://www.st.com/resource/en/application_note/dm00115714.pdf) · [AN4661 for STM32F7](https://www.st.com/resource/en/application_note/an4661-getting-started-with-stm32f7-series-mcu-hardware-development-stmicroelectronics.pdf)
- **Peter Dalmaris, _KiCad Like a Pro: Fundamentals and Projects_** is a book-length project guide. The linked edition uses KiCad 8, so pair it with the matching manual for the version you use. [Elektor book page](https://www.elektor.com/products/kicad-like-a-pro-fundamentals-and-projects)
