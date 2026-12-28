# 官网媒体来源

[English](ASSETS.en.md) · [项目首页](../README.md)

## README 动图

[demos](demos) 目录中的动图录自运行中的 Luma UI React 示例。[录制脚本](../scripts/record-demos.mjs) 将运行中的组件按四项或六项编排，记录手势和键盘交互，并分别录制 20 个应用的中英文版本。Playwright 采集画面，FFmpeg 输出无声循环 GIF 和静态 WebP 封面。专注计时按输出帧的时间轴校准。README 图标沿用官网标志。

## 0.5.0 页面绘图

新增七个应用不从第三方请求素材。Atelier 的表盘、表针、刻度与表带由 [Timepiece](../apps/site/src/showcase/Timepiece.tsx) 和 CSS 绘制。Cirrus 的日光、云层、雨雪与地景由 [Sky](../packages/ui/src/weather.tsx) 和 [Landscape](../packages/ui/src/landscape.tsx) 渲染。Posta 的三张风景卡出自 [Postcard](../apps/site/src/showcase/Postcard.tsx)，签名和文字在本地合成 PNG。Pico 的示例角色使用手绘像素帧。Kino 的电影与[海报](../apps/site/src/showcase/Playbill.tsx)为虚构作品。Gridline 使用模拟数据生成流向图和用量图。Crumb 的面包插图由 [Bread](../apps/site/src/showcase/Bread.tsx) 绘制。

## 0.4.0 页面绘图

五个新增案例无需额外下载图片。Astra 使用 [sphere.ts](../packages/ui/src/sphere.ts) 将程序化纹理与行星环分层绘制到画布。Fizz 用 DOM 和 CSS 组合[玻璃杯与配料](../apps/site/src/showcase/Glass.tsx)。Folio 的六张原创蝶翼图版来自 [plates.ts](../apps/site/src/showcase/plates.ts) 的镜像 SVG。Relay 使用 SVG 绘制节点连线。Ridge 的[等高线](../apps/site/src/showcase/Terrain.tsx)与沿线海拔来自同一份[虚构地形](../apps/site/src/showcase/trails.ts)，路线只作演示。上述绘图代码随项目以 MIT 许可发布。

## 0.3.0 页面绘图

本版四个案例的插图通过 React 和 SVG 在浏览器中生成，随项目以 MIT 许可发布。Halo 的灯具与光斑见 [Lamp.tsx](../apps/site/src/showcase/Lamp.tsx)，Alto 的山景和列车见 [Panorama.tsx](../apps/site/src/showcase/Panorama.tsx)，Forma 的海报图形见 [PosterArt.tsx](../apps/site/src/showcase/PosterArt.tsx)，Orbit 的行星轨迹见 [OrbitArt.tsx](../apps/site/src/showcase/OrbitArt.tsx)。四个新案例均不需要远程图片或音频。

## 图像

这些视觉由内置 image_gen 工具为 Luma UI 生成，未使用外部图片或临摹已有官网素材。网站引用经过 WebP 编码的本地文件。导航图形以 SVG 手绘，见 [mark.svg](../apps/site/public/mark.svg)。

### 雪山晨曦

[alpenglow.webp](../apps/site/public/scenes/alpenglow.webp)

```text
Use case: photorealistic-natural. A single premium, stunning panoramic mountain photograph that could be a flagship operating system wallpaper. Very wide landscape panorama 2.75:1. A dreamy early summer sunrise above the clouds in the European Alps. The two sides are framed by magnificent jagged rocky snow-streaked ridges in luminous periwinkle, indigo and deep atmospheric blue, with delicate coral, apricot and blushing pink alpenglow touching the peaks. The brightest snow-capped massif is to the far right, a slightly lower massif far left. They frame a deep valley with many overlapping layers of increasingly pale blue distant silhouettes that drop away to the very bright center. Billowing wisps of silky white low morning mist between the mountains lower in the valley. Some navy-blue closer mountain silhouettes in the lowest corners. The mountains should fill the bottom 62 percent of the photo, with peaks starting 35 percent from top. Keep the sky in the top third serene, very bright, grading from extremely pale cool icy blue near-white at top to soft pastel peach, pale yellow and soft rose along the horizon, glowing indirect sunlight, sun out of frame. Clean air, gentle small streaks of clouds. Rich detail, luminous light, contemporary premium photographic color grade, sweeping, majestic, ethereal, realistic rock and snow textures. Natural scenery fills the entire frame, edge to edge. No text, no UI, no structures, no people, no logos, no borders, no frames, no devices, no graphic elements, no lens flares.
```

### 晴日海岸

[coast.webp](../apps/site/public/scenes/coast.webp)

```text
Use case: photorealistic-natural. A luxurious bright panoramic photograph for a premium computer wallpaper. Cinematic wide 2.75:1 panorama. An airy summer afternoon looking out to the calm blue sea from a secluded cove on the Amalfi coast, warm sun rays, tranquil ripples and tiny sparkles. Dramatic rocky headland covered with a few sculptural coastal pines falls into the turquoise sea at far left, further cliffs descending into mist at right. Distant silhouettes haze-blue. A tiny white sailboat far off towards the left, below the horizon. Open clean space in the middle. The top third is very pale powder-blue sky with a few white wispy clouds, brighter towards the horizon. The bottom half is a rich clear ocean that grades from shimmering greenish turquoise to dark sapphire blue. High resolution realistic landscape photography, fresh breeze, crisp and colorful but restrained light, sophisticated film grade, a sunny Mediterranean dream. Edge to edge. Avoid people, houses, text, icons, logos, devices, graphics or frames.
```

### 极光之夜

[aurora.webp](../apps/site/public/scenes/aurora.webp)

```text
Use case: photorealistic-natural. Immersive ultra wide 2.75:1 panorama of a calm Norwegian fjord on a starry night. Beautiful long exposure landscape photograph that could be a premium flagship operating system wallpaper. Two dramatic snow-dusted dark blue jagged peaks frame the shot along the extreme left and right. Quiet open valley in the distant center with cobalt blue glow. The lower third is dark sapphire water with glassy reflections and some subtle ripples. A graceful soft flowing arc of the northern lights, luminous cool mint and turquoise aurora with touches of lavender, sweeps in from left across the night sky towards the right and reflects softly in the water. Deep clear navy and indigo across the top quarter, stars scattered like fine dust. Cinematic and peaceful, clean photographic realism, very high quality, vivid yet tasteful colors. Fill the whole frame. No artificial lights, people, trees, structures, no moon, no graphics, no text, no interfaces, no frames.
```

### First Light 封面

[first.webp](../apps/site/public/scenes/first.webp)

```text
Use case: stylized-concept. A single square instrumental vinyl album cover art with no words. A minimalist atmospheric silk-screen print of one big luminous ivory-orange rising sun just above overlapping blue mountain ridges in a warm persimmon coral red dawn sky. A narrow glint of golden river winds through the hazy deep cobalt blue shadow valley towards the viewer. Soft analog print grain, atmospheric gradients, clean bold silhouetted shapes, rich colors, iconic legible at thumbnail size. The artwork goes all the way to the edges, a perfectly square composition. Absolutely no text, no typography, no logo, no frame, no mockup, no record, no border.
```

## 音频

使用 Sound 的 generate_audio 生成器乐试听片段，原始音频经 FFmpeg 编码为本地 MP3。仅收到播放操作时播放。曲目名和 Luma Sounds 是示例界面的展示文案。

- [First Light](../apps/site/public/audio/first.mp3) · 30 秒
- [Blue Tide](../apps/site/public/audio/tide.mp3) · 27 秒
- [After Hours](../apps/site/public/audio/after.mp3) · 32 秒

## 站点依赖

组件包仅有 React 和 React DOM 两项 peerDependencies。官网还使用 lucide-react 提供操作图标，使用 Prism 高亮 TSX、CSS 和命令。完整版本由 package-lock.json 记录。

## 0.2.0 页面案例

商品和摄影原片由内置 image_gen 生成。三款耳机保留透明通道和相同机位，按需加载。页面演示使用原有的三首站内曲目。

### 珍珠白耳机

[pearl.webp](../apps/site/public/scenes/pearl.webp)

```text
Use case: product-mockup. A square, immaculate studio catalog cutout of ONE original premium over-ear audio headphone design on a true transparent background. World class luxury industrial design, sculptural warm pale pearl ceramic and bead-blasted champagne-silver aluminum with rich off-white cream memory foam ear cushions wrapped in finely textured matte leather, delicately stitched edges. Overhead padded single continuous headband with a soft pearl underside and thin titanium sliders. Original clean, minimalist OVAL over-ear cups with fine concentric lathe-turned rings in the metal face of the near cup, a slim copper-orange mechanical dial inset on the top of the near cup, two tiny slit vents. No logos, branding, writing or emblems. A restrained, beautiful object. Floating in a clean three-quarter front product photo with a very slight dynamic 12 degree tilt clockwise, the nearest cup at lower right shows the beautiful solid oval aluminum outer shell with the concentric detailing, the farther cup on the left shows its padded ear opening. Both ear cushions visible. Top band curves up high, centered composition, entire headphones silhouette including headband fully visible and perfectly isolated, 6% margin on every side, product fills 88% of square. Highlight the luxurious tactile woven and metal materials, refined reflective details, subtle warm and cool gradients, crisp edges, natural self-shadow. Large softbox from upper left, narrow rim highlight from right. Hyperrealistic high resolution product photograph. No background, no floor, no external cast shadow, no reflection on the ground, no stand, no case, no wire, no props, no text. Isolated transparent PNG.
```

### 曜石黑耳机

[slate.webp](../apps/site/public/scenes/slate.webp)，使用珍珠白耳机原图作为编辑输入。

```text
Use case: product-mockup. This is an edit only to change colorway for a store color configurator. Keep exactly the same product photograph of these same headphones, its position, proportions, angle, silhouette, framing, perspective, dial, individual details and all lighting highlights. Match original alignment. Keep original transparent background. Do not crop or add any objects or text. Keep the orange copper dial. Change exclusively the surface finish on the headphones. Make this variant midnight graphite. Very dark rich charcoal navy-black leather earpads and headband, midnight metallic gunmetal outer covers, slightly brighter dark satin titanium sliders and metal edges, keep the clean cut radial metal hairline pattern on the cup. Premium black product photography.
```

### 松苔绿耳机

[moss.webp](../apps/site/public/scenes/moss.webp)，使用珍珠白耳机原图作为编辑输入。

```text
Use case: product-mockup. This is an edit only to change colorway for a store color configurator. Keep exactly the same product photograph of these same headphones, its position, proportions, angle, silhouette, framing, perspective, dial, individual details and all lighting highlights. Match original alignment. Keep original transparent background. Do not crop or add any objects or text. Keep the orange copper dial. Change exclusively the surface finish on the headphones. Make this variant alpine moss green. Muted medium eucalyptus forest green leather earpads and headband, satin anodized sage green metallic outer shells with a slightly brighter brushed gray green slider, highlights near silver. Sophisticated desaturated mint-green premium hardware. Keep the clean cut radial metal hairline texture on the cup.
```

### 峡湾小屋

[lofoten.webp](../apps/site/public/scenes/lofoten.webp)

```text
Use case: photorealistic-natural. Create a stunning editorial landscape photograph for demonstration in a pro color grading app. 3:2 landscape orientation, full bleed. A serene Lofoten fjord at the very end of sunset as the blue hour begins. In front of a monumental sheer wedge of rugged indigo granite mountain there is a single vivid vermilion red wooden fishing cabin at the right third of the frame next to the fjord. One little tiny porch light glows golden. A beautiful narrow band of luminous pale apricot sky, pale turquoise and streaks of pink cloud above snowy mountain tips. Deep navy water beneath in the foreground, with only the gentlest ripples to the red cottage's reflection. Rough grass, subtle golden highlights and lichen-covered rocks low to the bottom right edge. The eye is drawn by a perfect narrow reflection of the cabin in calm water. Low view from near the water. Natural dynamic range, beautiful luminous detail, cinematic atmospheric light. Photographed with a 50mm medium format lens. This is a single original travel photo filling the entire canvas at high resolution, no props, no aerial, no text, no letters, no people, no graphic elements, no frame, no photo editor interface.
```
