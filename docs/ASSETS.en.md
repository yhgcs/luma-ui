# Website media credits

[简体中文](ASSETS.md) · [Overview](../README.en.md)

## README recordings

The files in [demos](demos) are silent screen recordings of the running Luma UI React examples. The [capture script](../scripts/record-demos.mjs) arranges groups of four or six live previews, records pointer and keyboard input, and runs all 20 apps in both languages. Playwright captures the frames and FFmpeg encodes looping GIFs and static WebP covers. The player clock follows the frame timeline. The README icon reuses the website mark.

## Artwork for 0.5.0

The seven new apps render their own illustrations without external image requests. Atelier builds the watch face, hands, markers and strap with [Timepiece](../apps/site/src/showcase/Timepiece.tsx) and CSS. Cirrus combines [Sky](../packages/ui/src/weather.tsx) and [Landscape](../packages/ui/src/landscape.tsx) for the changing light, terrain and precipitation. Posta composes three [illustrations](../apps/site/src/showcase/Postcard.tsx), handwriting and text into a PNG in the browser. Pico uses hand-drawn pixel frames. Kino features fictional films with [original posters](../apps/site/src/showcase/Playbill.tsx). Gridline visualizes simulated power usage. Crumb draws each loaf with [Bread](../apps/site/src/showcase/Bread.tsx).

## Artwork for 0.4.0

The five new examples run without additional image downloads. Astra projects generated surface textures and ring layers onto a canvas in [sphere.ts](../packages/ui/src/sphere.ts). Fizz uses DOM layers and CSS to draw the [glass and ingredients](../apps/site/src/showcase/Glass.tsx). Folio generates six mirrored wing illustrations in [plates.ts](../apps/site/src/showcase/plates.ts). Relay renders its workflow links with SVG. Ridge draws [contours](../apps/site/src/showcase/Terrain.tsx) and samples the elevation profile from the same [fictional relief](../apps/site/src/showcase/trails.ts). The route data is illustrative. The original drawing code ships under this project's MIT license.

## Artwork for 0.3.0

The four new apps draw their artwork in the browser with React and SVG, under the project's MIT license. See [Lamp.tsx](../apps/site/src/showcase/Lamp.tsx) for Halo's light and reflections, [Panorama.tsx](../apps/site/src/showcase/Panorama.tsx) for Alto's railway, [PosterArt.tsx](../apps/site/src/showcase/PosterArt.tsx) for Forma's shapes and [OrbitArt.tsx](../apps/site/src/showcase/OrbitArt.tsx) for Orbit's moving moon. All four work without remote imagery or audio.

## Images

The local WebP images were generated for Luma UI with image_gen. The SVG navigation mark was drawn by hand. See [mark.svg](../apps/site/public/mark.svg).

### Alpine dawn

[alpenglow.webp](../apps/site/public/scenes/alpenglow.webp)

```text
Use case: photorealistic-natural. A single premium, stunning panoramic mountain photograph that could be a flagship operating system wallpaper. Very wide landscape panorama 2.75:1. A dreamy early summer sunrise above the clouds in the European Alps. The two sides are framed by magnificent jagged rocky snow-streaked ridges in luminous periwinkle, indigo and deep atmospheric blue, with delicate coral, apricot and blushing pink alpenglow touching the peaks. The brightest snow-capped massif is to the far right, a slightly lower massif far left. They frame a deep valley with many overlapping layers of increasingly pale blue distant silhouettes that drop away to the very bright center. Billowing wisps of silky white low morning mist between the mountains lower in the valley. Some navy-blue closer mountain silhouettes in the lowest corners. The mountains should fill the bottom 62 percent of the photo, with peaks starting 35 percent from top. Keep the sky in the top third serene, very bright, grading from extremely pale cool icy blue near-white at top to soft pastel peach, pale yellow and soft rose along the horizon, glowing indirect sunlight, sun out of frame. Clean air, gentle small streaks of clouds. Rich detail, luminous light, contemporary premium photographic color grade, sweeping, majestic, ethereal, realistic rock and snow textures. Natural scenery fills the entire frame, edge to edge. No text, no UI, no structures, no people, no logos, no borders, no frames, no devices, no graphic elements, no lens flares.
```

### Sunlit coast

[coast.webp](../apps/site/public/scenes/coast.webp)

```text
Use case: photorealistic-natural. A luxurious bright panoramic photograph for a premium computer wallpaper. Cinematic wide 2.75:1 panorama. An airy summer afternoon looking out to the calm blue sea from a secluded cove on the Amalfi coast, warm sun rays, tranquil ripples and tiny sparkles. Dramatic rocky headland covered with a few sculptural coastal pines falls into the turquoise sea at far left, further cliffs descending into mist at right. Distant silhouettes haze-blue. A tiny white sailboat far off towards the left, below the horizon. Open clean space in the middle. The top third is very pale powder-blue sky with a few white wispy clouds, brighter towards the horizon. The bottom half is a rich clear ocean that grades from shimmering greenish turquoise to dark sapphire blue. High resolution realistic landscape photography, fresh breeze, crisp and colorful but restrained light, sophisticated film grade, a sunny Mediterranean dream. Edge to edge. Avoid people, houses, text, icons, logos, devices, graphics or frames.
```

### Northern lights

[aurora.webp](../apps/site/public/scenes/aurora.webp)

```text
Use case: photorealistic-natural. Immersive ultra wide 2.75:1 panorama of a calm Norwegian fjord on a starry night. Beautiful long exposure landscape photograph that could be a premium flagship operating system wallpaper. Two dramatic snow-dusted dark blue jagged peaks frame the shot along the extreme left and right. Quiet open valley in the distant center with cobalt blue glow. The lower third is dark sapphire water with glassy reflections and some subtle ripples. A graceful soft flowing arc of the northern lights, luminous cool mint and turquoise aurora with touches of lavender, sweeps in from left across the night sky towards the right and reflects softly in the water. Deep clear navy and indigo across the top quarter, stars scattered like fine dust. Cinematic and peaceful, clean photographic realism, very high quality, vivid yet tasteful colors. Fill the whole frame. No artificial lights, people, trees, structures, no moon, no graphics, no text, no interfaces, no frames.
```

### First Light cover

[first.webp](../apps/site/public/scenes/first.webp)

```text
Use case: stylized-concept. A single square instrumental vinyl album cover art with no words. A minimalist atmospheric silk-screen print of one big luminous ivory-orange rising sun just above overlapping blue mountain ridges in a warm persimmon coral red dawn sky. A narrow glint of golden river winds through the hazy deep cobalt blue shadow valley towards the viewer. Soft analog print grain, atmospheric gradients, clean bold silhouetted shapes, rich colors, iconic legible at thumbnail size. The artwork goes all the way to the edges, a perfectly square composition. Absolutely no text, no typography, no logo, no frame, no mockup, no record, no border.
```

## Audio

The instrumental samples were created with Sound's generate_audio and encoded locally as MP3 with FFmpeg. Audio plays on user interaction. The track titles and Luma Sounds are demo copy.

- [First Light](../apps/site/public/audio/first.mp3) · 30 seconds
- [Blue Tide](../apps/site/public/audio/tide.mp3) · 27 seconds
- [After Hours](../apps/site/public/audio/after.mp3) · 32 seconds

## Website dependencies

The component package has two peer dependencies, React and React DOM. The website uses lucide-react for icons and Prism for TSX, CSS and shell highlighting. See the lockfile for exact versions.

## Full-page examples in 0.2.0

The product images and sample photo were generated with image_gen. The three headphone finishes share one camera angle and transparent backgrounds. The player uses the three local tracks above.

### Pearl headphones

[pearl.webp](../apps/site/public/scenes/pearl.webp)

```text
Use case: product-mockup. A square, immaculate studio catalog cutout of ONE original premium over-ear audio headphone design on a true transparent background. World class luxury industrial design, sculptural warm pale pearl ceramic and bead-blasted champagne-silver aluminum with rich off-white cream memory foam ear cushions wrapped in finely textured matte leather, delicately stitched edges. Overhead padded single continuous headband with a soft pearl underside and thin titanium sliders. Original clean, minimalist OVAL over-ear cups with fine concentric lathe-turned rings in the metal face of the near cup, a slim copper-orange mechanical dial inset on the top of the near cup, two tiny slit vents. No logos, branding, writing or emblems. A restrained, beautiful object. Floating in a clean three-quarter front product photo with a very slight dynamic 12 degree tilt clockwise, the nearest cup at lower right shows the beautiful solid oval aluminum outer shell with the concentric detailing, the farther cup on the left shows its padded ear opening. Both ear cushions visible. Top band curves up high, centered composition, entire headphones silhouette including headband fully visible and perfectly isolated, 6% margin on every side, product fills 88% of square. Highlight the luxurious tactile woven and metal materials, refined reflective details, subtle warm and cool gradients, crisp edges, natural self-shadow. Large softbox from upper left, narrow rim highlight from right. Hyperrealistic high resolution product photograph. No background, no floor, no external cast shadow, no reflection on the ground, no stand, no case, no wire, no props, no text. Isolated transparent PNG.
```

### Graphite headphones

[slate.webp](../apps/site/public/scenes/slate.webp). Edited from the Pearl image.

```text
Use case: product-mockup. This is an edit only to change colorway for a store color configurator. Keep exactly the same product photograph of these same headphones, its position, proportions, angle, silhouette, framing, perspective, dial, individual details and all lighting highlights. Match original alignment. Keep original transparent background. Do not crop or add any objects or text. Keep the orange copper dial. Change exclusively the surface finish on the headphones. Make this variant midnight graphite. Very dark rich charcoal navy-black leather earpads and headband, midnight metallic gunmetal outer covers, slightly brighter dark satin titanium sliders and metal edges, keep the clean cut radial metal hairline pattern on the cup. Premium black product photography.
```

### Moss headphones

[moss.webp](../apps/site/public/scenes/moss.webp). Edited from the Pearl image.

```text
Use case: product-mockup. This is an edit only to change colorway for a store color configurator. Keep exactly the same product photograph of these same headphones, its position, proportions, angle, silhouette, framing, perspective, dial, individual details and all lighting highlights. Match original alignment. Keep original transparent background. Do not crop or add any objects or text. Keep the orange copper dial. Change exclusively the surface finish on the headphones. Make this variant alpine moss green. Muted medium eucalyptus forest green leather earpads and headband, satin anodized sage green metallic outer shells with a slightly brighter brushed gray green slider, highlights near silver. Sophisticated desaturated mint-green premium hardware. Keep the clean cut radial metal hairline texture on the cup.
```

### Fjord cabin

[lofoten.webp](../apps/site/public/scenes/lofoten.webp)

```text
Use case: photorealistic-natural. Create a stunning editorial landscape photograph for demonstration in a pro color grading app. 3:2 landscape orientation, full bleed. A serene Lofoten fjord at the very end of sunset as the blue hour begins. In front of a monumental sheer wedge of rugged indigo granite mountain there is a single vivid vermilion red wooden fishing cabin at the right third of the frame next to the fjord. One little tiny porch light glows golden. A beautiful narrow band of luminous pale apricot sky, pale turquoise and streaks of pink cloud above snowy mountain tips. Deep navy water beneath in the foreground, with only the gentlest ripples to the red cottage's reflection. Rough grass, subtle golden highlights and lichen-covered rocks low to the bottom right edge. The eye is drawn by a perfect narrow reflection of the cabin in calm water. Low view from near the water. Natural dynamic range, beautiful luminous detail, cinematic atmospheric light. Photographed with a 50mm medium format lens. This is a single original travel photo filling the entire canvas at high resolution, no props, no aerial, no text, no letters, no people, no graphic elements, no frame, no photo editor interface.
```
