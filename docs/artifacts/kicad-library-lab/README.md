---
title: STM32F051 KiCad library lab
type: index
status: practice
updated: 2026-12-08
---

# STM32F051 KiCad library lab

Open [library-lab.kicad_pro](library-lab.kicad_pro) in KiCad 10. Open its PCB in PCB Editor and use 3D Viewer. The project has an unconnected placement fixture with one U1 footprint for mechanical review. See the [research note](../../research/kicad-library-authoring.research.md) for pin mapping, dimensions, and exercises.

| File | Use |
| --- | --- |
| [Lab.kicad_sym](Lab.kicad_sym) | Exact STM32F051K8U6 symbol. Open Symbol Editor and select `Lab:STM32F051K8U6`. |
| [Footprint](Lab.pretty/ST_UFQFPN-32-1EP_5x5mm_P0.5mm.kicad_mod) | Copper, stencil, and assembly layers. Open Footprint Editor and select the `Lab` library. |
| [STEP model](Lab.3dshapes/UFQFPN-32-5x5.step) | Nominal 5 × 5 × 0.55 mm geometry, simplified flat package and contacts with an inset pin-one mark. |
| [C++ model source](model-source.cpp) | Generate and independently reimport the STEP file using Open CASCADE. |
| [Placement fixture](library-lab.kicad_pcb) | One package and a 14 × 14 mm outline for library and 3D checks. |

The supplied `sym-lib-table` and `fp-lib-table` register the local libraries through `${KIPRJMOD}`. The model path uses the same project variable. Keep these files in the same structure when moving the lab.

![KiCad 3D check showing the package recess beside the pin-one silk mark](placement-preview.png)

## Reproduce the checks

From this directory, using KiCad 10.0.8 or another compatible KiCad 10 build, run the following. The exports go into a temporary directory.

```sh
lab_outputs=$(mktemp -d)
kicad-cli sym export svg --output "$lab_outputs" Lab.kicad_sym
kicad-cli fp export svg --layers F.Cu,F.Paste,F.Mask,F.SilkS,F.Fab,F.CrtYd \
  --output "$lab_outputs" Lab.pretty
kicad-cli pcb drc --exit-code-violations \
  --output "$lab_outputs/drc.rpt" library-lab.kicad_pcb
kicad-cli pcb export step --no-board-body --component-filter U1 \
  --output "$lab_outputs/placed.step" library-lab.kicad_pcb
```

The unconnected fixture reported zero DRC violations. KiCad exported the symbol and footprint to SVG and included all 34 package solids when exporting the single placed component from a relocated copy of the project. These checks are for library import, local clearance, and model alignment. Electrical function, actual component fit, stencil behavior, and fabrication have not been tested.

The following compiles the model program with Open CASCADE 7.9 installed in standard Linux paths. The first invocation reimports the checked-in geometry. The second writes an independent copy and reimports it. Both verify the expected solids, nominal dimensions and seating origin.

```sh
c++ -std=c++17 -I /usr/include/opencascade model-source.cpp \
  -o "$lab_outputs/ufqfpn32-step" -lTKDESTEP -lTKXSBase -lTKBO -lTKBool \
  -lTKPrim -lTKTopAlgo -lTKBRep -lTKG3d -lTKMath -lTKernel
"$lab_outputs/ufqfpn32-step" check Lab.3dshapes/UFQFPN-32-5x5.step
"$lab_outputs/ufqfpn32-step" write "$lab_outputs/rebuilt.step"
```
