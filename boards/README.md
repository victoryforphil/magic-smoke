# KiCad boards

Create one directory per board. Keep its `.kicad_pro`, `.kicad_sch`, `.kicad_pcb`, and any board-local symbols and footprints together. Use project-relative library paths so the project opens from a fresh checkout. Record the KiCad major version and any library dependencies in the board README when you create it.

The [single-channel AM32 ESC](../docs/projects/am32-single-channel/scout.report.md) is the first board scout. Its hardware requirements and firmware target guide the first schematic.
