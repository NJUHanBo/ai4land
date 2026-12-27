---
title: 'Writing Geoscience Figure and Map Standards for AI Agents: A Practical Checklist'
description: 'Getting Python or R to generate submission-ready scientific maps and plots starts with locking down visual hierarchy, boundary compliance, and print-scale verification before writing plotting code.'
pubDate: '2026-12-27'
category: 'Cartography & Figures'
tags: ['Scientific Figures', 'Map Compliance', 'Python', 'R']
---

A common frustration when asking AI to draft scientific figures is that the script runs cleanly on the first try, yet produces rainbow colormaps, raw code variable names on axes, legends covering data points, and inconsistent panel font sizes that still look unpublishable after five rounds of tweaks. The root cause is jumping into plotting code before encoding cartographic rules into an explicit, checkable specification.

The checklist below distills hard-won lessons from Python (`matplotlib` + `cartopy` + `geopandas` + `frykit`) and R (`ggplot2` + `sf`) figure revisions. Drop it directly into your project instructions or plotting skill file.

## 1. Three Checks Before Writing a Single Line of Plotting Code

First, **hard-separate data processing from plotting**. Spatial statistics and remote-sensing aggregations run once or infrequently, whereas adjusting font sizes, margins, and label positions for a journal figure easily takes a dozen iterations. Mixing both in one script risks accidental recomputation or version drift while nudging a label. Plotting scripts should only read small, frozen summary tables or pre-clipped rasters.

Second, **state one sentence of conclusion per figure and keep one purpose per graphic**. If a figure requires a 300-word caption to explain what it proves, or squeezes three unrelated variables onto one map to save space, the argument is not yet distilled—split panels or drop redundant layers.

Third, **audit every label for a zero-context reader**. Axis labels, legends, and panel headers must never contain internal engineering variables (such as `ndmi_diff_v3`, `cluster_2`, or `hsf_flag`). Translate every term into standard physical or geographic wording with explicit units.

## 2. Three-Layer Map Hierarchy and the Two-Hue Ceiling

Scientific maps look cluttered when basemaps, administrative borders, and data compete for attention. Dividing the map into three layers resolves most visual noise immediately:

| Visual Layer | Content | Styling Constraint |
| :--- | :--- | :--- |
| **Foreground data layer** | Core scientific variable being communicated | The only layer permitted to carry color encoding, capped at **two hues** globally; encode a third dimension with hatching/stippling or a separate panel. |
| **Midground reference layer** | Provincial/county borders, basin outlines, protected areas | Uniform light gray hairlines (0.3–0.5 pt, e.g., `#BBBBBB`) or fine dashed lines that never compete with foreground data. |
| **Background base layer** | Land and ocean outside the study area | Flat light gray for non-study land without heavy outlines; leave ocean white or ultra-light gray unless showing marine variables. |

For continuous unidirectional variables, choose perceptually uniform sequential palettes (such as `batlow`, `lajolla`, or `oslo` from `cmcrameri`). For variables with a meaningful zero or positive/negative split, use diverging palettes (such as `vik` or `broc`) with the midpoint strictly anchored at zero, retiring rainbow `jet` permanently.

## 3. Projection and Boundary Baselines for Maps Covering China

Whenever a figure depicts Chinese territory, projection choice and boundary compliance are non-negotiable constraints; errors risk desk rejection, redraws, or post-publication corrigenda:

1. **Projection selection**: For national-scale maps, use equal-area or standard conic projections (such as Albers or Lambert Conformal Conic, or the standard China projection in `frykit`), avoiding unprojected WGS84 lon/lat grids that flatten the national outline.
2. **Verified boundary sources**: Use verified, compliant vector administrative boundaries (for instance `frykit` in Python or vetted standard basemaps in R) rather than clipping China with unchecked coarse external borders.
3. **South China Sea islands and insets**: Retain complete required elements according to both journal and domestic cartographic standards, reserving clean corner space for the inset early in panel layout so it never collides with primary data.

## 4. Four Visual Inspections Required Before Final Export

A script exiting with code zero does not mean the figure is ready for submission. Vector rendering pipelines harbor subtle traps—for instance, converting SVG to PNG or embedding graphics into Word can drop `<clipPath>` elements, allowing polygon fills to bleed silently into adjacent panels. Inspect four items by eye before locking any figure:

1. **Inspect at true print width**: Set the physical canvas directly to ~165–180 mm for double-column figures or ~85–90 mm for single-column figures, export 300 dpi PNG and vector PDF, and inspect at actual scale rather than shrinking an oversized canvas after the fact.
2. **Pure black legible typography**: Set primary annotations, tick labels, and panel letters in pure black (`#000000`) with a minimum font size of 6–7 pt at print scale instead of faint gray hairlines.
3. **Check clipping and collisions**: Zoom into map frames, colorbar ticks, endpoint numbers, and callout text to verify zero frame overflow, overlap, or half-cropped characters.
4. **Verify inside the compiled document**: Embed native vector PDF or high-resolution raster outputs into LaTeX or Word, then inspect the final compiled PDF pages to confirm every panel matches your preview.
