// Fictional specimens, drawn as mirrored cut-paper studies. All dimensions are illustration units.
const studies = [
  [
    ['蓝夜蝶', 'Nocturne'],
    ['蓝釉', 'Cobalt'],
    [
      '深蓝从翼缘向内渐变，穿过一片湖色，最后落在两道黑色弧线上。',
      'Cobalt slips into a clear lagoon between two sweeping arcs of ink.',
    ],
    ['#0e1724', '#2549ac', '#269cea', '#80f8ff', '#fad292'],
  ],
  [
    ['金盏蝶', 'Calendula'],
    ['琥珀', 'Amber'],
    [
      '琥珀色的细长扇面由黑色线条隔开。末端散落着奶油色的小点。',
      'Ink lines separate the slender amber fans. Tiny flecks of buttercream gather at their tips.',
    ],
    ['#221b1b', '#be4922', '#ff9115', '#ffdc67', '#fff4cc'],
  ],
  [
    ['青蘅蝶', 'Juniper'],
    ['松绿', 'Juniper'],
    [
      '青绿色从中轴蔓延到边缘，两枚橙色圆斑落在下方，像一对小小的太阳。',
      'Blue-green travels out from the spine. Two orange dots sit below like a pair of small suns.',
    ],
    ['#142426', '#16514b', '#45c099', '#c2efb2', '#ff9c56'],
  ],
  [
    ['晚霞蝶', 'Rosalie'],
    ['胭脂', 'Rose'],
    [
      '两层粉红色薄纸似乎叠在一起，最浅的一层沿着前翅轻轻展开。',
      'Two sheets of rose paper seem to overlap, the palest unfolding along the upper wings.',
    ],
    ['#2e1623', '#a02a49', '#eb6575', '#ffcca7', '#fff1ce'],
  ],
  [
    ['鸢尾蝶', 'Iris'],
    ['紫藤', 'Lilac'],
    [
      '一串乳白色的点围绕着紫罗兰色翅面，细看能发现藏在其中的短线。',
      'An ivory necklace follows the violet edge. Up close, fine hatch marks emerge between the beads.',
    ],
    ['#201629', '#50309b', '#9564e0', '#e1ceff', '#aff8fa'],
  ],
  [
    ['白桦蝶', 'Birch'],
    ['月白', 'Pearl'],
    [
      '浅色的翼面给深墨色边框留出足够的空间，斜向的纹理像铅笔轻扫过的纸面。',
      'A pearl ground leaves space for broad bands of ink, brushed with diagonal strokes of graphite.',
    ],
    ['#272825', '#89988a', '#d1d7ba', '#fffde4', '#efb047'],
  ],
] as const

function draw(p: readonly string[], n: number) {
  const [ink, low, mid, light, spot] = p,
    narrow = n % 2 === 1,
    tail = n === 2 || n === 4
  const upper = narrow
    ? 'M-3 14C22 -64 203 -208 267 -190Q302 -181 256 -91Q254 -73 234 -57Q238 -31 204 -10Q201 12 161 22Z'
    : 'M-3 14C26 -112 182 -194 243 -187C293 -184 292 -142 279 -108Q280 -88 259 -76Q265 -53 239 -42Q236 -16 216 -14Q213 7 187 11Q178 31 159 28Z'
  const lower =
    'M1 1Q135 -60 203 13Q221 34 198 60Q209 91 179 107Q177 128 150 132Q146 156 121 154' +
    (tail ? 'C99 166 98 214 86 213Q77 212 78 173' : 'Q108 181 76 171') +
    'Q56 185 43 165Q27 160 28 138Q4 132 11 87Z'
  const dots = (data: number[][]) =>
    data.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" />`).join('')
  const hatch = (x: number, y: number, count: number, angle: number) =>
    Array.from(
      { length: count },
      (_, k) =>
        `<path d="M${x} ${y}q38 -3 ${78 + Math.sin(k * 5) * 18} 0" transform="rotate(${(angle + k * 1.1).toFixed(1)} ${x} ${y})" />`,
    ).join('')
  const half = `<g id="half">
  <path fill="${ink}" d="${lower}"/>
  <g clip-path="url(#b)">
   <path d="${lower}" transform="scale(.85 .88)" fill="url(#bloom)"/>
   <path fill="none" stroke="${ink}" opacity=".59" stroke-width="2" d="M6 8Q54 73 36 143M6 7Q78 83 72 171M6 8Q97 76 108 152M10 3Q139 63 152 152M12 6Q62 65 189 93M8 4Q93 34 188 52"/>
   <g stroke="${light}" stroke-width=".8" fill="none" opacity=".35">${hatch(9, 13, 55, 26)}</g>
   <g fill="${spot}">${dots([
     [45, 151, 4],
     [61, 160, 4],
     [83, 159, 3],
     [110, 148, 4],
     [129, 142, 4],
     [151, 124, 3],
     [174, 101, 4],
     [188, 79, 4],
     [186, 59, 2],
   ])}</g>
   <g fill="${ink}" stroke="${spot}" stroke-width="2">${dots([
     [60, 120, 10],
     [94, 118, 13],
     [129, 101, 10],
     [155, 74, 8],
   ])}</g>
   <g fill="${spot}">${dots([
     [58, 118, 4],
     [91, 115, n === 2 ? 9 : 6],
     [126, 100, 4],
     [153, 72, 3],
   ])}</g>
   <path d="${lower}" fill="url(#fibers)"/>
  </g>
  <path fill="${ink}" d="${upper}"/>
  <g clip-path="url(#f)" transform="${narrow ? 'skewX(-2) scale(.93 1)' : 'scale(1)'}">
   <path d="M3 0Q78 -134 234 -158Q203 -129 215 -110Q192 -102 203 -77Q179 -68 185 -53Q153 -43 171 -24Q153 -20 148 8Q75 19 3 0Z" fill="url(#bloom)"/>
   <path d="M18 -12Q96 -91 162 -91Q140 -74 128 -65Q79 -46 18 -12Z" fill="${light}" opacity=".57"/>
   <g fill="none" stroke="${ink}" stroke-width="${narrow ? 3.8 : 2.3}" opacity=".78"><path d="M6 0Q49 -107 246 -170M5 0Q51 -93 161 -92L231 -138M8 -2Q57 -69 162 -91L223 -107M8 1Q69 -40 129 -65L218 -72M12 3Q59 -28 138 -39L180 -51M11 5Q97 -10 187 -17M117 -117L142 -95L124 -63L139 -41L129 -14L150 14"/></g>
   <g stroke="${light}" stroke-width=".9" fill="none" opacity=".42">${hatch(6, 0, 43, -46)}</g>
   <g fill="${light}">${dots([
     [235, -143, 6],
     [230, -104, 8],
     [219, -71, 7],
     [201, -44, 6],
     [181, -18, 5],
     [164, 4, 3],
   ])}</g>
   <g fill="${spot}">${dots([
     [224, -172, 3],
     [238, -174, 3],
     [250, -172, 4],
     [261, -166, 4],
     [267, -155, 3],
     [269, -141, 3],
     [265, -129, 2],
     [258, -114, 3],
     [251, -96, 4],
     [244, -81, 3],
     [232, -59, 4],
     [221, -39, 3],
     [208, -23, 4],
     [193, -9, 3],
     [181, 5, 3],
   ])}</g>
   <path d="${upper}" fill="url(#fibers)"/>
  </g>
  <path d="M2 -28Q14 -65 46 -93" fill="none" stroke="${ink}" stroke-width="2.2"/>
  <ellipse cx="46" cy="-93" rx="5" ry="2" transform="rotate(-48 46 -93)" fill="${ink}"/>
 </g>`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="960" height="720" viewBox="-320 -240 640 480">
 <defs>
 <clipPath id="b"><path d="${lower}"/></clipPath><clipPath id="f"><path d="${upper}"/></clipPath>
 <pattern id="fibers" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 4L4 0" stroke="#ffe9ca" stroke-width=".7" opacity=".23"/><circle cx="2" cy="3" r=".65" fill="${ink}" opacity=".3"/></pattern>
 <radialGradient id="bloom" cx="10%" cy="46%" r="97%"><stop stop-color="${ink}"/><stop offset=".28" stop-color="${low}"/><stop offset=".72" stop-color="${mid}"/><stop offset="1" stop-color="${light}"/></radialGradient>
 ${half}</defs><use xlink:href="#half"/><use xlink:href="#half" transform="scale(-1 1)"/>
 <g fill="${ink}"><ellipse cy="58" rx="7" ry="60"/><ellipse cy="3" rx="12" ry="39"/><circle cy="-31" r="9"/></g>
 <path d="M0 -20v40M-5 46h10M-5 54h10M-4 62h8M-4 70h8M-3 78h6M-3 86h6" stroke="${spot}" opacity=".6" stroke-width="2"/></svg>`
  return 'data:image/svg+xml,' + encodeURIComponent(svg)
}

export const plates = studies.map(([title, tone, detail, palette], n) => ({
  id: 'plate-' + (n + 1),
  title,
  tone,
  detail,
  palette,
  src: draw(palette, n),
}))
export type Annotation = { id: string; marked: boolean; text: string }
export function notesOK(value: unknown): value is Annotation[] {
  return (
    Array.isArray(value) &&
    value.length <= plates.length &&
    value.every(
      (s, i) =>
        s &&
        typeof s.text === 'string' &&
        s.text.length <= 450 &&
        typeof s.marked === 'boolean' &&
        plates.some((p) => p.id === s.id) &&
        value.findIndex((row) => row?.id === s.id) === i,
    )
  )
}
