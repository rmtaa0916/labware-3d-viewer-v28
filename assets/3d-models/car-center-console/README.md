# Car center-console insert | provisional visual model

A continuous matte charcoal-black shell based on the original photograph and the four generated reference views under [car-center-console references](../../3d-references/car-center-console/README.md). The **side and underside references are inferred**, not physical measurements. Vehicle make, year, model, part number and mounting hardware remain unknown.

## Files and rebuild

- `parameters.json`: edit dimensions in millimeters, including cup/pocket depths, shell thickness, edge/corner radii and proportions.
- `build-shell.mjs`: symmetric, constrained-Delaunay half-deck triangulation and parametric recess/rim surfaces; one connected OBJ.
- `console-shell.obj`: editable intermediate shell in millimeters.
- `console.sculta`: Sculta source imports that shell, applies matte material/smoothing and scales the GLB to metres (Y-up).
- `console.glb`: validated portable 3D asset, standard metre units.
- `preview/`: interactive orbit and matching reference views.
- `comparison.png`: four actual GLB renderer views with the four source views.
- `validation.json`, `glb-validation.json`, `mesh-check.json`: source and exported model checks.
- `reference-graph.json`: this asset's evidence, features, build and validation relationships.

Install the pinned triangulation dependency using `npm ci --prefix triangulation-deps --ignore-scripts`. The source mesh generator and preview use Three.js (from the existing 3D viewer workflow; install Three.js and Vite in this local asset workspace if not already available). Run `node build-shell.mjs`, `node validate.mjs`, and `sculta eval --strict --out console.glb --render console-studio.png console.sculta`, then `node validate-glb.mjs`. Rebuild orbit preview with `vite build --base ./ --outDir preview --emptyOutDir`. Use Sculta 0.4.7 or a compatible version.

## Evidence and measurement

The 380 × 290 × 75 mm envelope, 75 mm cup openings, 105 mm cutout length with 100→85 mm taper, 115 × 65 mm large pocket and 85 × 60 mm small pocket are provisional. The 75 mm height is a placeholder. The parametric source nominally uses 56 mm cup depth, 42 mm large pocket depth, 33 mm small pocket depth and 3.2 mm shell thickness; fillets, local curvature and final height normalization cause small differences in local measurements. No mounting tabs, holes, fastener positions or underside attachment geometry are invented. Verify the physical part's full envelope, local contour, rim thickness, cutout and pocket geometry, well depths, draft, bend profile, and mounting clearances before fitment or manufacturing.

The source mesh edge check and Sculta strict validation pass. The exported GLB is checked separately for dimensions, connected watertight topology and recess ray intersections. The mesh validation sampled 1,378 mirrored vertical rays with identical heights and no ray-count mismatches. The nominal openings have closed bottoms except the center cutout, which passes completely through.

## Workflow and visual comparison

The repository's main branch did not contain a Graphify output directory or a Graphify refresh script and no Graphify CLI was present on the tablet. The established shared 3D workflow/inspection graph (312 nodes and 670 links at inspection) supplied reference provenance, physical scale, full-detail rendering and separate export/visual-validation gates. The asset-specific reference graph records the new four-view relationships. This is a reference-grounded **visual** model, not a vehicle-fit CAD claim. The reference silhouette, broad waist, four recessed shapes and through opening are modeled; side and underside are provisional, with simplified molded transitions and no unseen mounting geometry.
