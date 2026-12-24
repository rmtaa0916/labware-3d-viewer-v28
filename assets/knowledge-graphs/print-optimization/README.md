# Reusable 3D print optimization workflow

This manually curated semantic evidence graph complements the repository's reference-grounded Sculta design workflow. Keep visual-model source untouched. Freeze current visible runtime meshes, world transforms, true scale and units. Export a raw STL with the exact versioned STLExporter and audit oriented triangles/Float32 coordinates before optimization. Successful export is not proof of printability.

Classify visible/hidden/decals/zero-thickness/solid geometry; document omissions, use printable detail budgets based on actual printer/coupons, and preserve high-value physical features. Group by semantic physical part and material, repair locally, union same-part overlaps, and add assembly seats/clearances. Validate each part (one connected outward closed solid, zero boundary/nonmanifold edges), explicitly check self-intersections and positive-volume overlaps, and retain meaningful recesses. Use actual-scale separate decals for tiny legends or physical color separation; STL does not reliably preserve texture/color. Preserve labels and controller shape without claiming tiny printed text is readable.

Compare both directions of sampled nearest-surface distances with counts and quantiles. Render actual exported mesh under matched cameras/scale and high-detail optics, inspect closeups and underside. Separate digital QA from slicer settings, actual test print, measured clearances and physical fit. Archive source, raw, master, provenance, dependency versions and validation. See [graph.json](graph.json) for all node details and dependencies.

## Haier V72 r187 print case

- Exact Three.js runtime: 252 visible meshes batched into 56, 33 hidden excluded; 25,616 raw visible triangles, exact Float32 vertices/oriented triangle hash, 0mm coordinate deviation; 461 welded components, 46 boundary and 18 nonmanifold edges.
- Physical candidate excluding decal planes/open tubes: 25,020 triangles, 453 components, zero boundary and 18 nonmanifold edges; at least 265 positive-volume overlap pairs.
- Optimized kit: 35 one-component outward watertight STLs, 124,354 tris, 16 nominal overlap pairs reduced to zero, envelope 105.785×99.9×198mm at 1:10.
- 5,000 samples/direction. Master→candidate mean 0.024mm, p95 0.130mm, 98.3% within 0.5mm, 99.88% within 1mm. Source→master mean 0.907mm, p95 5.763mm, 78.64% within 0.5mm. The latter reflects buried/overlapping surfaces and omitted details (e.g. native empty drawers); NOT exact full fidelity.
- Digital results only, no physical print or fit demonstrated. Raw and optimized kits retained separately in private owner archive; private links not published.

## Graph query and future refresh

Run `python3 query.py validate`, `python3 query.py query "surface fidelity"`, or `python3 query.py path native-source qa` within this folder. Graph nodes/edges include confidence and provenance; append new evidence after verification, preserve unique IDs and run validation. The documentation is an ingestible native Graphify corpus. If Graphify is installed, use supported `graphify update .` in the intended scope with local-only backend, then verify output and query status; do not invoke external provider or install unapproved software. [Graphify CLI quickstart](https://docs.graphify.com/open-source/quickstart). See [STLExporter docs](https://threejs.org/docs/#STLExporter) and [source](https://github.com/mrdoob/three.js/blob/dev/examples/jsm/exporters/STLExporter.js). The graph records reusable workflow, not a claim that Graphify CLI produced it.

No source GLB, STL, gallery or webapp modifications.

Native runtime status at this publication: Native Graphify executable not found on this checkout host.
