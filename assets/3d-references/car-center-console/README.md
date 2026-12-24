# Car center-console insert

Sculta reference images generated from a single photo of a matte black car center-console insert. The vehicle make, model, year, and part number are unknown.

| View | File | Use |
| --- | --- | --- |
| Three-quarter | [three-quarter.webp](three-quarter.webp) | Primary view for the two cup wells, storage pockets, and center cutout |
| Overhead | [overhead.webp](overhead.webp) | Silhouette and opening alignment |
| Underside | [underside.webp](underside.webp) | Inferred reverse shell and pocket bottoms |
| Side | [side.webp](side.webp) | Inferred profile and relative pocket depths |

## Dimensions

| Feature | Value |
| --- | --- |
| Overall length | Approximately 380 mm |
| Maximum width across cup holders | Approximately 290 mm |
| Overall height | 75 mm provisional model placeholder; actual height unknown |
| Center cutout | Approximately 100 mm wide × 105 mm long |

The dimensions are photo estimates assuming a 75 mm cup opening. Verify the outer dimensions, opening dimensions, shell thickness, pocket depths, and mounting geometry on the physical part before using the model for vehicle fitment.

## Automotive side-profile estimate (2026-12-24)

The original owner image establishes the visible silhouette, two side-by-side cup wells, two closed storage pockets and open center cutout. It does **not** establish the longitudinal side profile, molded rail height, wall thickness, cup/pocket depths or underside attachments. The following real parts provide comparative construction and dimensions, **not identification of the photographed part or a universal automotive fit standard**.

| Real comparative part or guidance | Published comparator detail | Use in this estimate |
| --- | --- | --- |
| [5.0 Resto 1987–93 Mustang cup-holder panel](https://lmr.com/item/LRS-04490D-K/mustang-cup-holder-console-panel-black-87-93) | Cup width 2.95 in ≈ 74.93 mm; depth 1.98 in ≈ 50.29 mm | Similar opening width and a plausible shallow end of cup depth; different console |
| [Daniel Carpenter Mustang reproduction panel](https://lmr.com/item/LRS-6104490B/mustang-cup-holder-console-panel-black-dcr-87-93) | Approx. 85.7 mm wide × 63.5 mm deep | Larger-opening, deeper comparator, not a measurement of the target |
| [OCAM Toyota LandCruiser full-length floor console](https://www.ocamindustries.com.au/page/full-length-floor-consoles/) | Jumbo cup 88 mm internal diameter; 75 mm deep including a narrow lower tier | Upper-end example from a different, full-length console; not a target depth or clearance |
| [Protolabs ABS wall guidance](https://www.protolabs.com/en-gb/resources/guides-and-trend-reports/prototype-to-production/) and [uniform walls/draft](https://www.protolabs.com/en-gb/resources/design-tips/improving-part-design-with-uniform-wall-thickness/) | Approximately 1–3.5 mm nominal ABS walls, consistent thickness; draft, radii and fillets appropriate to process | Engineering plausibility only; target material and manufacturing process not identified |

### Provisional side design bounds — not physical measurements

| Target geometry | Visual hypothesis | Current model / note |
| --- | --- | --- |
| Overall length × max width × height | 380 × 290 × 75 mm | Retain provisional envelope; actual height unknown |
| Two cup openings | Ø75 mm each | Same opening sizes |
| Cup well depth | 50–60 mm | Current nominal 56 mm remains plausible |
| Large pocket depth | 35–45 mm | Current nominal 42 mm |
| Small pocket depth | 25–35 mm | Current nominal 33 mm |
| Central depressed channel | 8–12 mm | Selected 10 mm; previous visual model 13 mm |
| Center molded skirt/return | Approx. 8–13 mm | Local return, not solid wall thickness |
| Nominal plastic shell thickness | 3.2 mm | Provisional; target material and thickness unknown |

The side design hypothesis remains one continuous thin molded shell with mild center curvature, smoothly returned rails, slightly deeper cup bowls and shallower closed pockets. The left/right cup pair shares a longitudinal position in a true side view; the near cup may occlude the far cup. No fabricated fasteners, tabs, ribs or attachment geometry are added. Actual vehicle make/model/year, seat and tunnel clearances, full shift-lever travel, underside/mounting positions and a calibrated side photograph or measured part remain prerequisites for fitment. These ranges must not be treated as validated CAD or an installation/printing specification.

### Reference status

Existing [side.webp](side.webp) is a **generated inferred view**, retained unchanged. A new truly orthogonal generated side-profile concept is pending image-generation availability. It would remain an inferred concept, not a physical photo, and actual further owner images take precedence. The model, GLB, STL, image files and current viewer are unchanged by this documentation pass.

See the [asset reference graph](../../3d-models/car-center-console-v2/reference-graph.json) for source-to-hypothesis and physical-verification relationships.

## Technical side-profile review — 2026-12-24

[Open the editable vector technical drawing](sidefit-technical-sections.svg). It is derived from the exact current-production and isolated candidate CAD meshes, with matched orthogonal side projection, longitudinal section and two transverse sections. It is not a physical scan or actual side photograph; the shaded side envelope is a projection, not a solid wall section. Existing [side.webp](side.webp) remains an explicitly inferred generated image.

The 10 mm channel candidate uses a 9–11 mm provisional center molded-return profile and smoother taper transition. At the time of that drawing, the production model was at 13 mm while the candidate was reviewed. The owner subsequently selected the 10 mm candidate. At the model station y=+60.1 mm, rail crest-to-center is 20.4 mm current versus 17.4 mm candidate, and at y=0 the full vertical section envelope is 23.58 mm current versus 20.54 mm candidate. The modeled crest at y=+60.1 mm is 53.80 mm, center top 33.37 mm current and 36.41 mm candidate. These are CAD-derived values; the channel parameter is not the total crest-to-center depth or shell thickness.

Strict Sculta 0.4.7 evaluation and a separate exported-mesh check passed for the isolated candidate: 290 × 380 × 75 mm (width × length × height), one connected watertight shell, 82,112 triangles, 41,056 welded vertices, zero bad edges, zero mirrored height differences across 1,379 samples, zero planar outline drift, four closed recesses and open center cutout. Minimum sampled cup-wall and floor thickness are 3.511 mm and 3.2432 mm. The candidate retains the nominal Ø75 mm cup openings and 56 mm depth; large/small pockets remain 42/33 mm. Matched side and oblique renders were inspected; no mounting geometry or exact vehicle fit is claimed.

- Current production GLB SHA-256: `5a6c2f9134e4869c19986e72eec89755d61c03a811214406fc19cc65b75e9883`
- Isolated candidate GLB SHA-256: `c3e252afe942f9dbc59e73ed51bd4a271ae0b55a031e2354e333b241e74d6518`

This documentation pass publishes only the technical vector drawing and its evidence relationships. It does not publish the candidate model or modify the current GLB, STL, generated reference image, viewer or gallery. Physical vehicle measurements and a calibrated real side photograph remain prerequisites for verified fit.

### Selected live configuration

Following visual review, the owner selected the 10 mm channel candidate. The canonical GLB now uses the validated candidate SHA-256 `c3e252afe942f9dbc59e73ed51bd4a271ae0b55a031e2354e333b241e74d6518`; the prior 13 mm model is baseline evidence in the unchanged technical drawing. Vehicle identity, clearances and physical fit remain unverified. Existing side.webp is still an inferred generated reference; no STL or mounting geometry change.
