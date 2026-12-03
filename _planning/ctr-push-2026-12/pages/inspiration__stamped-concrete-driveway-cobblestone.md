# /inspiration/stamped-concrete-driveway-cobblestone (FROZEN)

## 1. Diagnosis
- L28: 286 web impr / 0 clicks, 1.1k image impr / ~2 clicks. Web: "cobblestone stamp concrete" 29 @45.8, "cobblestone stamped concrete" 12 @16.7, "stamped concrete cobblestone" 5 @6.6, "stamped cobblestone driveway" 4 @4. Image: "cobblestone stamped concrete" 34 @24.7 (1 click), "stamped concrete driveway" 33, "colored concrete driveway" 26, "cobblestone stamped concrete driveway" 11 @18.1 (1 click), "cobblestone concrete color" 7, "concrete driveway with cobblestone border" 3.
- SERP "cobblestone stamped concrete": AI Overview, image pack, PAA (stain stamped concrete, stamped vs textured, imprinted vs block paving), then stamp-mat product pages (Calico, Walttools, Brickform, Marshalltown, Amazon), Pinterest, Concrete Network. Page 1 is product intent, so the web ceiling is low; images and Pinterest-like inspiration are the realistic lever.
- The page had only prose, no FAQ, an old title with no cost/color/photo promise and a thin contentBlock (5 paragraphs, no description of the stamp itself, no color options).
- Template limits: InspirationContentBlock renders plain paragraphs only (no headings, tables or links), so depth was added as paragraphs and FAQs.

## 2. Changes made (src/content/inspiration/index.ts)
- Title: "Cobblestone Stamped Concrete Driveway Inspiration" -> "Cobblestone Stamped Concrete Driveway: Colors, Cost & Photos". Evidence: 0 clicks on 286 impr at positions 4–18 for the head variants; the old title promised nothing the SERP lacks; query wording stays front-loaded.
- Meta: "A cobblestone-stamped concrete driveway costs $12–20/sq ft and delivers the look of real stone pavers for less. See how it looks on real homes." -> "Cobblestone stamped concrete driveway: $12–20/sq ft vs $25–50 for real cobblestone. See charcoal, buff and two-tone colors, stamp styles and a close-up photo." (158 chars). H1/headline unchanged.
- contentBlock: appended three paragraphs (what the cobblestone stamp looks like: 4x6–6x9 in stones, mat ~23x30 in with 1/2 in joints per Marshalltown listing, mat names Old London/Roman/Mayan, European fan contrast; color options; stamped vs pavers comparison with $20–35 natural stone) with two textual references to the cost and ideas guides.
- New FAQs (4): cost; what it looks like; colors; stamped vs real cobblestone pavers.
- additionalImages[0] alt extended to describe the stones, joints and border band.
- updatedAt does not exist on InspirationPage; not set.
- Not changed: hero, ogImage, slug.

## 3. Image briefs (2)
| image_filename | page_type | orientation | section | ai_prompt | alt_text | caption | target_query | action |
|---|---|---|---|---|---|---|---|---|
| cobblestone-stamped-concrete-driveway-buff-colors-old-london-cobble.jpg | inspiration-detail | landscape 3:2 | additionalImages (second entry) | Eye-level 3/4 view of a buff-and-sandstone cobblestone stamped concrete driveway, small rounded-rectangle stones 4x6 to 6x9 in with domed tops in wavering courses and deep rounded joints, darker brown release in the joints, two-tone look. Driveway fills over 50% of the frame, a red-brick colonial house above, control joints every 10 ft, isolation joint at the garage slab. Bright overcast light, dry surface, faint tire wear path. Dark green 2014 Subaru Outback, Pennsylvania plate "KLP 9162". Nothing in the top or bottom 6%. | Buff cobblestone stamped concrete driveway with darker brown joints in front of a brick colonial house | Buff and brown: a warm cobblestone color pairing that suits brick homes. | cobblestone concrete color / colored concrete driveway | ADD |
| cobblestone-stamped-concrete-overhead-grey-joints-sample.jpg | inspiration-detail | portrait 3:4 | additionalImages (third entry) | Overhead shot looking straight down at a grey cobblestone stamped concrete surface, stones 4x6 to 6x9 in with domed tops and offset joints, charcoal release in joints, pattern fills the entire frame. Raking side light so the relief reads, a single leaf and a work glove at the edge for scale. Looks one season old, with subtle tonal clouding. | Overhead view of grey cobblestone stamped concrete with charcoal joints | Cobblestone stamp: domed 4x6 to 6x9 in stones with deep rounded joints. | cobblestone concrete stamp patterns / stamped concrete cobblestone pattern | ADD |
Note: the existing close-up (cobblestone-stamped-concrete-driveway-close-up.jpg) is already live; hero kept.

## 4. Expected effect and re-check
- Image impressions 1.1k and the "cobblestone stamped concrete" family (@17–25 images) should convert better with distinct color and overhead pattern images; web clicks for "cobblestone stamped concrete" variants should start from the new title. Wire the new images into additionalImages after generation.
- Re-check GSC 2026-12-31: web CTR on the "cobblestone stamped concrete" queries (0 -> any clicks), image clicks from ~2 to 10+ per 28 days by 2027-01-14.
