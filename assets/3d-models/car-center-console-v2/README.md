# Car center-console insert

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

## V2 molded-side revision

The current gallery presents one console model. Earlier geometry is retained in Git history. Actual Hyundai Sonata and Toyota Tacoma trim side photographs, GM genuine cup-holder underside photos, Daniel Carpenter cup-depth specifications, and molding design guides are non-exact construction analogs in the reference graph. The original side and underside references remain generated/inferred.

V2 adds a variable, localized thin-walled molded return along the clear waist, leaving the original roll around the cup lobes. The rounded underside and cup shoulder transitions use matched interpolated profiles; nominal mouth dimensions, depth inputs, overall height and planar silhouette are preserved. The visually deeper return is not a solid-thickness increase; no mounting ribs, tabs or hardware are inferred. The new perimeter profile is editable in parameters.json.

Measured from the source mesh, center-waist vertical envelope is 15.4 mm vs V1 8.7 mm, with no measurable planar outline drift (within 0.0001 mm). The exact source and GLB checks pass; 1,378 mirrored vertical ray samples agree. Minimum sampled cup wall 3.3644 mm and floor 3.2432 mm; not a universal minimum thickness or physical fitment claim. Sculta strict validation rejects intersecting faces; the earlier aggressive-return candidates were not published. See validation-profile.json and the original baseline.

## Recessed center channel

The actual original photo shows a molded recessed channel surrounding the open center, not a flat deck. The previous same-asset release used an editable 13 mm provisional central depression, 13–32 mm smooth inward transition, longitudinal blend and 1.5 mm nominal rounded cutout bead. No new physical measurements or mounting geometry are inferred. The attached channel-side-section.png is a diagram of actual before/after mesh cross-sections, not a photograph. See channel-validation.json.

## Realism polish

The same console now uses convex shoulder crowns, 7.5 mm pocket corner radii (provisional), and 6 mm small-pocket lip with 1.7 mm crest. Cup openings, cutout and four closed recesses remain. The portable Sculta GLB has dark charcoal matte nonmetallic PBR material; the interactive viewer additionally applies faint procedural micropattern via mipmapped triplanar grain and a single static hardware shadow map to recover true cavity shading without multiplying geometry. Grain is a visual material estimate, not measured mold texture; the GLB has the calibrated base material but not the viewer-only procedural texture. The visual comparison uses the same camera presets; generated side and underside remain inferred.

Initial unbalanced dark candidate was rejected in actual viewer: near-black underside and hard shadows lost surface detail. Restored visual brightness using charcoal base material (0.145,0.148,0.151), roughness .79, lighter hemisphere/fill and only half-strength softened key shadow.

## Detail refinements

A separate smooth crest follows the two rails in the actual owner photograph rather than broadening the shell. Cup and pocket wall draft and bottom radius are independently editable; the nominal mouth dimensions are unchanged. The narrow radial clearance at the outside cup perimeter prevents enlarging its opening/rim footprint. The central opening keeps its through-passage and nominal tapered width, with slightly rounded corners. A more pronounced small-pocket shoulder contrasts with a restrained large-pocket opening. The matching underside surfaces remain inferred only and introduce no attachment hardware. The same canonical asset is refined in place.

The candidate with 4 mm deck spacing and narrow/tall rail crest showed jagged specular streaks in matched-view review and was rejected. A finer 2.7 mm deck, wider/lower crest, restrained pocket lip and explicit planar inner floor cap ring preserve smooth-looking molded surfaces without changing nominal openings or adding geometry to the through aperture.

Final strict export: 41,032 welded vertices, 82,064 triangles, 1 connected watertight shell, 0 bad edges, 1,379 mirrored vertical rays agree. Minimum sampled cup wall 3.511 mm; floor 3.2432 mm. Matched-camera [before/after comparison](six-detail-before-after.jpg) renders exact GLBs using Blender. The earlier comparison images and channel-section diagram document prior iterations. All physical dimensions remain provisional.

## Selected 10 mm side-profile release

The owner selected the validated 10 mm channel hypothesis after reviewing matched side/three-quarter renders and model-derived sections. The [side-fit technical vector](../../3d-references/car-center-console/sidefit-technical-sections.svg) compares previous 13 mm and selected 10 mm states; its labels reflect the pre-release review. The 9–11 mm center molded return uses a gradual taper, not extra solid thickness. At y=+60.1 mm, CAD crest-to-center depth changes 20.4→17.4 mm; at y=0 the full vertical section envelope changes 23.58→20.54 mm. No footprint, openings, cup/pocket depths or mounting changes. Exact 290×380×75 mm, 41,056 welded vertices, 82,112 triangles, one watertight shell, 0 bad edges, 1,379 mirrored samples agree, open cutout and four recess bottoms present. Sampled wall/floor 3.511/3.2432 mm. Candidate GLB SHA-256 c3e252afe942f9dbc59e73ed51bd4a271ae0b55a031e2354e333b241e74d6518. Physical fit remains unverified; existing inferred side photograph and STL unchanged.

## Five detail refinement

The same model now has a smoother continuous rail crest, broad molded transitions into the cup wells and storage pockets, a rounded 7 mm downward return on the outward side of the center cutout, and matte charcoal nonmetallic material (roughness .88). The wall remains nominally 3.2 mm; 7 mm is return depth, not wall thickness or a measured fit dimension. The cup openings and pocket footprints/depth inputs, outside silhouette and overall envelope remain unchanged. No mounting features or STL revisions are introduced.

Matched-camera [comparison](five-detail-before-after.jpg) uses the exact before/after GLBs under intentionally bright geometric inspection lighting; the near-white highlights are exposure, not material changes. The source studio views use the intended charcoal material. Source and exported geometry checks found one closed connected mesh with 84,704 triangles, zero bad edges, 1,379 mirror samples with identical intersections, no nonadjacent face intersection in Blender BVH, and two dense aperture scans (336 and 301 rays) unobstructed. Recess floors are retained. See five-detail-validation.json for sampled dimensions and SHA-256. All fit dimensions are provisional.
