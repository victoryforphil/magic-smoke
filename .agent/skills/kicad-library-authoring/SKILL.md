---
name: kicad-library-authoring
description: Create, review, and verify KiCad schematic symbols, PCB footprints, and STEP models for an exact component or package.
---

# KiCad library authoring

Use the [library lab](../../../docs/research/kicad-library-authoring.research.md) for the STM32F051 worked example and reproduction commands. Record the order code, datasheet revision, package drawing, and land-pattern source before editing a library. Compare against the official library when one exists. Make experimental edits under a distinct project library nickname.

1. **Symbol.** Start with the pin table for the exact package. Carry every terminal into the symbol, including electrically connected exposed pads. Group pins by function and select electrical types that let ERC catch real errors. Cross-check package variants and pin numbers against the pinout figure. Include datasheet and default footprint fields.
2. **Footprint.** Work from the top view, noting that a mechanical drawing may show a bottom view. Distinguish metal on the package from copper and paste on the PCB. Build pads around the package datum and check pad numbering, pitch, minimum copper gap, mask, and paste. Add a visible pin-one mark, assembly outline, courtyard, and normal footprint fields. Measure geometry and try DRC on a small fixture before adopting it. Derive board rules from the intended fabricator's capabilities.
3. **Model.** Check that the STEP units are millimeters, its origin matches the footprint datum, and the seating plane lies at `Z = 0`. Confirm pin-one orientation in KiCad's 3D Viewer. Preserve the editable CAD source or generator when the repo authored the model. Record simplifications and the dimensions that were actually checked.
4. **Integration.** Register `.kicad_sym` and `.pretty` libraries in project-local tables and use portable paths for the model. Load the symbol and footprint with the installed KiCad, compare pin and pad numbers exactly, and test re-opening the project from a different path. Save results in a research note or artifact README. Treat fixture DRC and mechanical clearance as separate checks from electrical bring-up and assembly qualification.

Use [KiCad's library conventions](https://klc.kicad.org/) for naming, layer choices, pin placement, and review. Use the [Symbol Editor manual](https://docs.kicad.org/10.0/en/eeschema/eeschema.html), [Footprint Editor manual](https://docs.kicad.org/10.0/en/pcbnew/pcbnew.html), and [CLI manual](https://docs.kicad.org/10.0/en/cli/cli.html) for editor operations and exports.
