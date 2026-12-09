---
title: KiCad schematic-to-fabrication workflow
type: external
status: reference
updated: 2026-12-08
sources:
  - https://docs.kicad.org/10.0/en/getting_started_in_kicad/getting_started_in_kicad.html
  - https://docs.kicad.org/10.0/en/eeschema/eeschema.html
  - https://docs.kicad.org/10.0/en/pcbnew/pcbnew.html
  - https://docs.kicad.org/10.0/en/cli/cli.html
---

# KiCad schematic-to-fabrication workflow

| Work | What to verify before moving on |
| --- | --- |
| Create the project and draw the circuit | Put the `.kicad_pro`, schematic and board together. Annotate symbols and trace each supply, signal, and ground connection through the intended sheets. |
| Assign footprints and check ERC | Match the real component's ordering code and package. Compare numbered pads, pitch, pin one, exposed pad, and mechanical constraints with the exact drawing. Review every electrical rule check (ERC) finding. |
| Update the PCB from the schematic | Set board outline on `Edge.Cuts`, layer stack, net classes, and fabrication minima. Place mechanical constraints, power loops, decoupling, and connectors before routing. |
| Route, fill zones, and verify | Check return paths and connections under the routed signals. Refill copper, compare board to schematic, and review every design rule check (DRC) finding. Use the 3D Viewer for connector access and orientation. |
| Export and inspect | Plot Gerbers and generate drill files, then reopen those exports in the Gerber Viewer. If ordering assembly, verify the BOM, pick-and-place file, top/bottom rotations, and pin-one indicators against the assembler's conventions. |

For editor steps and screenshots, start with the [KiCad 10 tutorial](https://docs.kicad.org/10.0/en/getting_started_in_kicad/getting_started_in_kicad.html), then use the [Schematic Editor manual](https://docs.kicad.org/10.0/en/eeschema/eeschema.html) or [PCB Editor manual](https://docs.kicad.org/10.0/en/pcbnew/pcbnew.html) for settings.

## Mistakes worth practicing on a small board

| Symptom | Check |
| --- | --- |
| ERC says a supply is undriven | Trace where voltage physically enters. If the real source is a passive connector or arrives through a passive element, mark the appropriate driven net with `PWR_FLAG` once the source is verified. |
| Two labels look connected but are on different nets | Inspect label endpoints and wire junctions. Check label scope across hierarchical sheets. Highlight the net to test actual connectivity. |
| Footprint looked right in 3D but parts cannot be assembled | Compare pad numbers and package drawing directly. Use a 1:1 board print to sanity-check large parts, mating connectors, and mechanical clearances. |
| Copper looks connected but DRC shows an open | Verify zone net assignment, refill zones, and inspect pad thermal relief and isolated islands. |
| DRC passes but hardware performance is uncertain | Review the high-current and switching loops, return path across layer changes, capacitor placement, regulator stability, USB power roles, and actual datasheet limits. Set electrical and mechanical constraints from board requirements and fabrication capabilities. |
| Board order has missing holes, cutouts, or layers | Inspect plotted copper, mask, outline, and drill outputs. Check plated versus non-plated holes, slots, and cutouts with the fabrication viewer. |

## Repeatable checks

Run from the project directory with the actual root schematic and board names. These flags are documented for KiCad 10.

```sh
kicad-cli sch erc --exit-code-violations --output erc.rpt board.kicad_sch
kicad-cli pcb drc --exit-code-violations --schematic-parity --output drc.rpt board.kicad_pcb
```

Refill and save zones in the editor before checking a release candidate. Record the KiCad version, board revision, and any reviewed exclusions with the results. [KiCad CLI manual](https://docs.kicad.org/10.0/en/cli/cli.html)
