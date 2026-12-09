---
title: Authoring a KiCad library part from a datasheet
type: research
status: reviewed
updated: 2026-12-08
sources:
  - https://www.st.com/resource/en/datasheet/stm32f051k8.pdf
  - https://wiki.am32.ca/development/Hardware-Design.html
  - https://klc.kicad.org/
  - https://docs.kicad.org/10.0/en/eeschema/eeschema.html
  - https://docs.kicad.org/10.0/en/pcbnew/pcbnew.html
  - https://docs.kicad.org/10.0/en/cli/cli.html
---

# Authoring a KiCad library part from a datasheet

This exercise models the STM32F051K8U6 candidate used in the [AM32 Group B scout](../ext/am32/firmware-targets.ext.md). The upstream schematic uses a generic 32-pin package label. We selected ST's exact UFQFPN32 order code and built a project-local practice library from its data. [AM32 hardware guide](https://wiki.am32.ca/development/Hardware-Design.html) · [ST DocID022265 Rev 7](https://www.st.com/resource/en/datasheet/stm32f051k8.pdf)

Open the [library lab](../artifacts/kicad-library-lab/README.md). The three views of the part each answer a different design question.

| View | What belongs here | Observable check |
| --- | --- | --- |
| Schematic symbol | Number, name, and electrical type of each pin | Check both `VDD` terminals, 1 and 17. Ground terminal `0` represents `VSS` and `VSSA` on the exposed die pad. `VDDA` is 5, `NRST` is 4, and `BOOT0` is 31. |
| PCB footprint | Numbered copper lands, mask and paste openings, and mechanical markings | Look down at the front of the board. Locate pad 1 near the top of the left edge and count down to pad 8. Check the center copper and mask use pad number `0` and the four stencil windows have no pad number. |
| STEP model | A millimeter-scale mechanical envelope and seating reference | The 5 mm body covers the footprint. The top-left recess agrees with the pin-one mark. The nominal maximum Z of the model is 0.55 mm above its own seating plane. |

## Practice in the editors

1. Find Figure 9 and the UFQFPN32 column of Table 13. Pick an alternate-function pin such as `PA13` and find its package pin number, 23, before finding it in Symbol Editor. Check that symbol pins `0` through `32` all have corresponding numbered copper lands. [ST datasheet, pp. 30–36](https://www.st.com/resource/en/datasheet/stm32f051k8.pdf#page=30)
2. In Footprint Editor, inspect the top view, `F.Cu`, `F.Mask`, `F.Paste`, `F.Fab`, and `F.CrtYd` separately. Measure the 0.50 mm pitch and locate the `F.Fab` chamfer. Work out how much solder paste is deposited on the central pad from the aperture areas. Compare the 3.45 mm board land to the 3.50 mm nominal package pad. [ST datasheet, Figure 53 and Table 73](https://www.st.com/resource/en/datasheet/stm32f051k8.pdf#page=110) · [KiCad PCB Editor](https://docs.kicad.org/10.0/en/pcbnew/pcbnew.html)
3. In a disposable copy, change the rotation of the footprint's 3D model to 90° and reopen the 3D Viewer. Notice how the square body still appears centered while the pin-one mark moves. Restore the original rotation. This is why outline fit alone gives weak evidence of alignment.

## The clearance check that changed the footprint

An early interpretation used rectangular 0.75 × 0.30 mm copper lands with a 5.30 mm outside span. With corner pads at right angles, the rectangle ends met at the corners. The exposed land was also 0.175 mm from the side lands, below the fixture DRC setting of 0.20 mm. Shortening the peripheral copper to 0.60 mm while retaining the 5.30 mm outside span gives a 4.10 mm inside span and about 0.212 mm corner-to-corner copper clearance. The rectangular copper still covers the nominal 0.40 mm package terminals. The 0.60 mm rectangles are draft land geometry for the fixture.

The four 1.30 mm square stencil windows give about 57% paste coverage over the center land. That is an exercise assumption. Determine stencil openings, stack-up, thermal copper, and solder mask rules with the fabricator and assembler before adopting this geometry for hardware. For a production design, compare the installed KiCad `STM32F051K8Ux` and its packaged footprint as a separate option. The standard library pairs the exposed pad as `33`, while this lab pairs it as `0` to follow ST. Keep the symbol and footprint numbering consistent when substituting parts.
