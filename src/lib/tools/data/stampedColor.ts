// Stamped concrete color picker data. Same Source / SourcedRange pattern as data/paving.ts; /methodology renders this file.
// Every color name and code below was read from the manufacturer's current public chart (URLs in S, checked 2026-12-01).
// HEX VALUES ARE SCREEN APPROXIMATIONS: sampled from the online chart chips (PDF chips for Brickform, Increte and Solomon, swatch
// photos for Butterfield). Printed cards, mix design, finishing and sealer all change the real color; confirm with a physical sample.
import type { Source, SourcedRange, SourcedValue } from "./paving";
import { FINISH_SOURCES } from "./finish";
import { SOLAR_REFLECTANCE } from "./poolDeck";

const finishSource = (url: string): Source => FINISH_SOURCES.find((s) => s.url === url)!;
const LBNL = finishSource("https://heatisland.lbl.gov/coolscience/cool-pavements");
const SOLOMON_SRI = finishSource("https://www.solomoncolors.com/tech-docs/pdf/solomon/Integral-Color-SRI-Values.pdf");

const S = {
  brickformCard: { label: "Brickform Color Selection Guide (color hardener + antique release, 42 colors, BF-COLORCHART 20251219)", url: "https://www.brickform.com/wp-content/uploads/2022/07/Brickform-Standard-Color-Card.pdf", date: "2025-12-19" },
  brickformColors: { label: "Brickform: concrete color charts", url: "https://www.brickform.com/concrete-colors/", date: "2026-12-01" },
  brickformRelease: { label: "Brickform: Antique Release (42 colors)", url: "https://www.brickform.com/product/antique-release/", date: "2026-12-01" },
  brickformBlog: { label: "Brickform: best colors for stamped concrete", url: "https://www.brickform.com/blog/best-colors-for-stamped-concrete/", date: "2026-12-01" },
  brickformWalkway: { label: "Brickform: walkway and driveway colors coordinate with the home's exterior", url: "https://www.brickform.com/blog/walkway-driveway-colors/", date: "2022-08-10" },
  solomonCard: { label: "Solomon Colors: ColorFlo integral color card (with SRI values)", url: "https://www.solomoncolors.com/tech-docs/pdf/Color-Cards/integral-color-card.pdf", date: "2024-04-09" },
  solomonBlog: { label: "Solomon Colors: choosing the perfect stamped concrete color", url: "https://www.solomoncolors.com/blog/stamped-concrete/colors.html", date: "2026-12-01" },
  butterfieldHardener: { label: "Butterfield Color: Perma-Shake color hardener chart", url: "https://www.butterfieldcolor.com/product/perma-cast-shake-color-hardener/", date: "2026-12-01" },
  butterfieldRelease: { label: "Butterfield Color: Perma-Cast antiquing release chart", url: "https://www.butterfieldcolor.com/product/perma-cast-antiquing-release/", date: "2026-12-01" },
  butterfieldIntegral: { label: "Butterfield Color: Uni-Mix integral color chart", url: "https://www.butterfieldcolor.com/product/uni-mix-integral-concrete-colorant/", date: "2026-12-01" },
  increteCard: { label: "Increte Systems Colors chart CC-38 (color hardener, color release + antique release, 35 colors)", url: "https://www.euclidchemical.com/fileshare/Literature/Color_Charts/Increte_Standard_Color_Chart.pdf", date: "2024-04-24" },
  increteHardener: { label: "Euclid Chemical: Increte Color Hardener", url: "https://www.euclidchemical.com/products/decorative-products/concrete-colors/topical/increte-color-hardener/", date: "2026-12-02" },
  increteRelease: { label: "Euclid Chemical: Increte Antique Release", url: "https://www.euclidchemical.com/products/decorative-products/release-agents/increte-antique-release/", date: "2026-12-02" },
  sikaGuide: { label: "SikaStamp Pattern Selection Guide (Butterfield color codes)", url: "https://usa.sika.com/dam/dms/us01/l/sikastamp-pattern-selection-guide.pdf", date: "2021-10" },
  cnColorChart: { label: "Concrete Network: stamped concrete colors", url: "https://www.concretenetwork.com/stamped-concrete/color-chart.html", date: "2020-04-02" },
  epa: { label: "EPA Reducing Urban Heat Islands: Cool Pavements (ch. 5)", url: "https://www.epa.gov/sites/default/files/2014-08/documents/coolpavescompendium_ch5.pdf", date: "2014-08" },
  lanxess: { label: "LANXESS Bayferrox: colored concrete processing instructions", url: "https://www.semtu.ee/application/files/7817/1586/7706/Bayferrox_juhend-_varviline_betoon-_EN.pdf", date: "2024" },
} satisfies Record<string, Source>;

export const COLOR_SOURCES = S;

/* ---------- Manufacturer chart chips ---------- */

export type ColorSystem = "brickform" | "butterfield" | "increte" | "solomon";
/** brickform-card / increte-card = one card shared by the brand's color hardener and (antique) release. */
export type ColorProduct = "brickform-card" | "increte-card" | "integral" | "hardener" | "release";

export interface Chip {
  system: ColorSystem;
  product: ColorProduct;
  code: string;
  name: string;
  /** Screen approximation sampled from the online chart. */
  hex: string;
  /** Solar reflectance index printed on the Solomon card. */
  sri?: number;
  /** Tested solar reflectance (Solomon SR/SRI sheet). */
  sr?: number;
  /** Brickform "Made to Order" section of the card (17 of 42 colors). */
  madeToOrder?: boolean;
  /** Solomon 908 is carbon black (card caution); never suggested, since the picker advises iron oxide black. */
  carbonBlack?: boolean;
}

export const SYSTEM_LABELS: Record<ColorSystem, string> = { brickform: "Brickform", butterfield: "Butterfield", increte: "Increte", solomon: "Solomon Colors" };

export const PRODUCT_LABELS: Record<ColorProduct, string> = {
  "brickform-card": "Color Hardener / Antique Release",
  "increte-card": "Color Hardener / Color & Antique Release",
  integral: "integral color",
  hardener: "color hardener",
  release: "antiquing release",
};

export const SYSTEM_SOURCES: Record<ColorSystem, Source[]> = {
  brickform: [S.brickformCard, S.brickformRelease, S.brickformColors],
  butterfield: [S.butterfieldIntegral, S.butterfieldHardener, S.butterfieldRelease],
  increte: [S.increteCard, S.increteHardener, S.increteRelease],
  solomon: [S.solomonCard, SOLOMON_SRI],
};

/** Brickform's card lists the same 42 colors for Color Hardener and Antique Release: 25 top sellers, then 17 made to order. Code = Brickform color number. */
const BRICKFORM: Chip[] = (
  [
    ["625", "Dover Blue", "#bfbfb9"], ["615", "Stone Gray", "#a7abaa"], ["600", "Light Gray", "#747a7d"], ["200", "Medium Gray", "#505155"], ["100", "Dark Gray", "#49484c"],
    ["1030", "Ash White", "#c6c5b2"], ["1080", "Adobe Buff", "#bfb09a"], ["250", "Oyster White", "#a69a85"], ["1090", "Sun Buff", "#9e9380"], ["1010", "Smokey Beige", "#7c7066"],
    ["320", "Golden Sandstone", "#c8b68e"], ["735", "Cappuccino", "#b69875"], ["310", "Cream Beige", "#ab8c60"], ["1070", "Sandy Buff", "#ab9a78"], ["350", "Desert Tan", "#806a53"],
    ["515", "Sunbaked Clay", "#9c6047"], ["700", "Terra Cotta", "#8e6049"], ["375", "Buff Tan", "#846855"], ["550", "Brick Red", "#764846"], ["425", "Autumn Brown", "#6b4c43"],
    ["400", "Chestnut", "#6c534f"], ["300", "Nutmeg", "#5e5048"], ["810", "Walnut", "#574845"], ["900", "Black", "#2e2a2b"], ["1000", "White", "#ffffff"],
    ["1020", "Antique Rose", "#bd8d79"], ["1035", "Summer Beige", "#a87a61"], ["1050", "Antique Cork", "#a3745b"], ["525", "Dusty Rose", "#916d5c"], ["1060", "Pecan", "#7b5740"],
    ["325", "Sandstone", "#998e71"], ["1015", "Blush Beige", "#978173"], ["1055", "Pecos Sand", "#8d6a4e"], ["1025", "Copper Brown", "#8e5b33"], ["1085", "Saddle Brown", "#74513b"],
    ["1065", "Quarry Red", "#944c4b"], ["500", "Tile Red", "#7f413f"], ["825", "Slate Green", "#566257"], ["650", "Smokey Blue", "#4f6160"], ["815", "French Gray", "#54584c"],
    ["3100", "Federal Yellow", "#c99945"], ["660", "Pool Blue", "#3174ad"],
  ] as const
).map(([code, name, hex], i) => ({ system: "brickform", product: "brickform-card", code, name, hex, ...(i >= 25 ? { madeToOrder: true } : {}) }));

/** Butterfield Color: U = Uni-Mix integral, P = Perma-Shake color hardener, R = Perma-Cast antiquing release. */
const BUTTERFIELD: Chip[] = [
  { system: "butterfield", product: "release", code: "R23", name: "Smoke", hex: "#bdac9b" },
  { system: "butterfield", product: "release", code: "R13", name: "Deep Charcoal", hex: "#434447" },
  { system: "butterfield", product: "release", code: "R12", name: "Storm Gray", hex: "#676767" },
  { system: "butterfield", product: "release", code: "R26", name: "Cape Cod Gray", hex: "#8f9497" },
  { system: "butterfield", product: "release", code: "R28", name: "Slate Gray", hex: "#7e8774" },
  { system: "butterfield", product: "release", code: "R18", name: "Chestnut", hex: "#876248" },
  { system: "butterfield", product: "release", code: "R22", name: "Arena Buff", hex: "#cab78d" },
  { system: "butterfield", product: "release", code: "R29", name: "Wheat", hex: "#be9462" },
  { system: "butterfield", product: "release", code: "R24", name: "French Cream", hex: "#c8ae8b" },
  { system: "butterfield", product: "release", code: "R32", name: "Bone", hex: "#dad4bc" },
  { system: "butterfield", product: "release", code: "R15", name: "Brick Red", hex: "#814d40" },
  { system: "butterfield", product: "release", code: "R19", name: "Russet", hex: "#6c4c3f" },
  { system: "butterfield", product: "release", code: "R14", name: "Walnut", hex: "#6a5544" },
  { system: "butterfield", product: "release", code: "R25", name: "Colina Tan", hex: "#917351" },
  { system: "butterfield", product: "hardener", code: "P46", name: "Stone Blue", hex: "#677276" },
  { system: "butterfield", product: "hardener", code: "P34", name: "Nantucket White", hex: "#f2ebe3" },
  { system: "butterfield", product: "hardener", code: "P27", name: "Canyon", hex: "#9c8661" },
  { system: "butterfield", product: "hardener", code: "P201", name: "Travertine", hex: "#d9bda8" },
  { system: "butterfield", product: "hardener", code: "P38", name: "Ivory Sand", hex: "#d1bf9b" },
  { system: "butterfield", product: "hardener", code: "P129", name: "Soapstone", hex: "#716555" },
  { system: "butterfield", product: "hardener", code: "P31", name: "Gray Linen", hex: "#c1b8b1" },
  { system: "butterfield", product: "hardener", code: "P32", name: "Bone", hex: "#dad4bc" },
  { system: "butterfield", product: "hardener", code: "P29", name: "Wheat", hex: "#be9462" },
  { system: "butterfield", product: "hardener", code: "P24", name: "French Cream", hex: "#c8ae8b" },
  { system: "butterfield", product: "hardener", code: "P22", name: "Arena Buff", hex: "#cab78d" },
  { system: "butterfield", product: "hardener", code: "P23", name: "Smoke", hex: "#bdac9b" },
  { system: "butterfield", product: "hardener", code: "P28", name: "Slate Gray", hex: "#7e8774" },
  { system: "butterfield", product: "hardener", code: "P26", name: "Cape Cod Gray", hex: "#8f9497" },
  { system: "butterfield", product: "hardener", code: "P12", name: "Storm Gray", hex: "#676767" },
  { system: "butterfield", product: "hardener", code: "P13", name: "Deep Charcoal", hex: "#434447" },
  { system: "butterfield", product: "hardener", code: "P25", name: "Colina Tan", hex: "#917351" },
  { system: "butterfield", product: "hardener", code: "P14", name: "Walnut", hex: "#6a5544" },
  { system: "butterfield", product: "hardener", code: "P15", name: "Brick Red", hex: "#814d40" },
  { system: "butterfield", product: "hardener", code: "P16", name: "Dark Red", hex: "#783d35" },
  { system: "butterfield", product: "hardener", code: "P33", name: "Juniper", hex: "#65775d" },
  { system: "butterfield", product: "hardener", code: "P17", name: "Terra Cotta", hex: "#8a5231" },
  { system: "butterfield", product: "hardener", code: "P18", name: "Chestnut", hex: "#896046" },
  { system: "butterfield", product: "hardener", code: "P19", name: "Russet", hex: "#6c4c3f" },
  { system: "butterfield", product: "integral", code: "U10", name: "Sonoran Tan", hex: "#a88663" },
  { system: "butterfield", product: "integral", code: "U11", name: "Autumn Oak", hex: "#ac907a" },
  { system: "butterfield", product: "integral", code: "U26", name: "Lanon Stone", hex: "#ccb685" },
  { system: "butterfield", product: "integral", code: "U20", name: "Smoke", hex: "#c1b4a4" },
  { system: "butterfield", product: "integral", code: "U21", name: "Sandstone", hex: "#c5a268" },
  { system: "butterfield", product: "integral", code: "U12", name: "Sunset Beige", hex: "#bc9880" },
  { system: "butterfield", product: "integral", code: "U13", name: "Millstone", hex: "#a4906b" },
  { system: "butterfield", product: "integral", code: "U31", name: "Weathered Terra Cotta", hex: "#b06844" },
  { system: "butterfield", product: "integral", code: "U18", name: "Gull Gray", hex: "#939393" },
  { system: "butterfield", product: "integral", code: "U22", name: "Salt Marsh Gray", hex: "#b1a190" },
  { system: "butterfield", product: "integral", code: "U35", name: "Shadow Slate", hex: "#808d86" },
  { system: "butterfield", product: "integral", code: "U51", name: "Clary Sage", hex: "#93a387" },
  { system: "butterfield", product: "integral", code: "U24", name: "Georgia Clay", hex: "#ae724e" },
  { system: "butterfield", product: "integral", code: "U15", name: "Coral Buff", hex: "#a77f65" },
  { system: "butterfield", product: "integral", code: "U16", name: "Harvest Wheat", hex: "#be9e6f" },
  { system: "butterfield", product: "integral", code: "U37", name: "Sienna", hex: "#95654e" },
  { system: "butterfield", product: "integral", code: "U27", name: "Mocha Brown", hex: "#897262" },
  { system: "butterfield", product: "integral", code: "U25", name: "Santa Fe Buff", hex: "#bd9a74" },
  { system: "butterfield", product: "integral", code: "U33", name: "Hampshire Red", hex: "#a2543d" },
  { system: "butterfield", product: "integral", code: "U34", name: "Brick Red", hex: "#82493a" },
  { system: "butterfield", product: "integral", code: "U14", name: "Pewter", hex: "#aea699" },
  { system: "butterfield", product: "integral", code: "U29", name: "Soapstone", hex: "#716557" },
  { system: "butterfield", product: "integral", code: "U28", name: "Charcoal", hex: "#5f6062" },
  { system: "butterfield", product: "integral", code: "U49", name: "Deep Charcoal", hex: "#4c4d4f" },
];

/**
 * Increte (Euclid Chemical) chart CC-38: one 35-color card for Increte Color Hardener, Color Release and Antique Release.
 * Code = Increte color number. Release names printed in brackets on the card: Rust Brown (Dark Brown), Saltillo
 * (Light Brown), Silver Gray (Light Gray), Gray (Dark Gray).
 */
const INCRETE: Chip[] = (
  [
    ["400", "Kool White", "#dcceb4"], ["010", "Adobe Buff", "#ddceb4"], ["730", "Sandstone", "#b9ac7b"], ["370", "Harvest Sand", "#eed5b0"], ["540", "Peach", "#e4caa8"],
    ["320", "Fiesta", "#b39a77"], ["107", "Buckskin", "#9e8a61"], ["840", "Sun Buff", "#b6a791"], ["047", "Austin Buff", "#998d78"], ["725", "Sand Buff", "#8b7a62"],
    ["275", "Desert Tan", "#88735a"], ["050", "Autumn Brown", "#715b4d"], ["675", "Rust Brown", "#6b564e"], ["940", "Walnut", "#564d43"], ["190", "Coral", "#ccab9d"],
    ["100", "Brick Red", "#8a5247"], ["875", "Terra Cotta", "#855a48"], ["895", "Tile Red", "#84584c"], ["630", "Redwood", "#704d42"], ["460", "Maplewood", "#95704b"],
    ["705", "Saltillo", "#9d725a"], ["685", "Sabal", "#c3bfbd"], ["560", "Pewter", "#9b9a96"], ["770", "Silver Gray", "#827e7a"], ["845", "Sun Gray", "#7c7f81"],
    ["355", "Gray", "#5f5f5f"], ["150", "Charcoal", "#4a4643"], ["570", "Philly Blue", "#79807f"], ["785", "Slate", "#727365"], ["740", "Seafoam Green", "#869e8c"],
    ["970", "White", "#f5f3e8"], ["030", "Antique White", "#eee2cf"], ["780", "Sky Blue", "#cad5e3"], ["865", "Teal", "#86a3b2"], ["695", "Safety Yellow", "#dcb867"],
  ] as const
).map(([code, name, hex]) => ({ system: "increte", product: "increte-card", code, name, hex }));

/** Solomon Colors ColorFlo integral colors. Code = pigment number (each pigment shows four shades at 1–4% loading). */
const SOLOMON: Chip[] = [
  { system: "solomon", product: "integral", code: "413", name: "Colony Red", hex: "#c16e66" },
  { system: "solomon", product: "integral", code: "413", name: "Clay", hex: "#b67063", sri: 50, sr: 0.44 },
  { system: "solomon", product: "integral", code: "750", name: "Desert Tan", hex: "#c8a28a", sri: 45, sr: 0.4 },
  { system: "solomon", product: "integral", code: "750", name: "Salmon", hex: "#cc9071", sri: 45, sr: 0.4 },
  { system: "solomon", product: "integral", code: "306", name: "Canvas", hex: "#b09381", sri: 37, sr: 0.34 },
  { system: "solomon", product: "integral", code: "306", name: "Toffee", hex: "#a07f6f", sri: 29, sr: 0.28 },
  { system: "solomon", product: "integral", code: "413", name: "Fox Red", hex: "#cb5449", sri: 37, sr: 0.34 },
  { system: "solomon", product: "integral", code: "413", name: "Terra Cotta", hex: "#cd4f46", sri: 48, sr: 0.42 },
  { system: "solomon", product: "integral", code: "750", name: "Prairie Tan", hex: "#ce8566" },
  { system: "solomon", product: "integral", code: "750", name: "Peach", hex: "#cd7655" },
  { system: "solomon", product: "integral", code: "306", name: "Burlap", hex: "#9b6e59", sri: 29, sr: 0.28 },
  { system: "solomon", product: "integral", code: "306", name: "Cinnamon", hex: "#a77569" },
  { system: "solomon", product: "integral", code: "417", name: "Rose", hex: "#b27770" },
  { system: "solomon", product: "integral", code: "417", name: "Brick Red", hex: "#b16360", sri: 40, sr: 0.36 },
  { system: "solomon", product: "integral", code: "775", name: "Sand", hex: "#be8778", sri: 46, sr: 0.41 },
  { system: "solomon", product: "integral", code: "775", name: "Cedar", hex: "#c87465", sri: 45, sr: 0.4 },
  { system: "solomon", product: "integral", code: "238", name: "Thyme", hex: "#b59572", sri: 44, sr: 0.39 },
  { system: "solomon", product: "integral", code: "238", name: "Doeskin", hex: "#c4935d", sri: 41, sr: 0.37 },
  { system: "solomon", product: "integral", code: "775", name: "Camel", hex: "#c86b5c", sri: 45, sr: 0.4 },
  { system: "solomon", product: "integral", code: "775", name: "Sedona", hex: "#c96c53" },
  { system: "solomon", product: "integral", code: "238", name: "Buttercup", hex: "#c08461", sri: 44, sr: 0.39 },
  { system: "solomon", product: "integral", code: "238", name: "Marigold", hex: "#c6844e" },
  { system: "solomon", product: "integral", code: "417", name: "Paver Red", hex: "#bb5e5d" },
  { system: "solomon", product: "integral", code: "417", name: "Apple Red", hex: "#b85752" },
  { system: "solomon", product: "integral", code: "489", name: "Dusty Rose", hex: "#ad7f7a" },
  { system: "solomon", product: "integral", code: "489", name: "Light Plum", hex: "#9e6865", sri: 24, sr: 0.24 },
  { system: "solomon", product: "integral", code: "757", name: "Buckwheat", hex: "#b98a6f", sri: 44, sr: 0.39 },
  { system: "solomon", product: "integral", code: "757", name: "Pecan", hex: "#b87a61", sri: 41, sr: 0.37 },
  { system: "solomon", product: "integral", code: "338", name: "Earthen", hex: "#9c8680" },
  { system: "solomon", product: "integral", code: "338", name: "Rawhide", hex: "#9e7a6b", sri: 25, sr: 0.25 },
  { system: "solomon", product: "integral", code: "489", name: "Redwood", hex: "#9d5f5c", sri: 22, sr: 0.22 },
  { system: "solomon", product: "integral", code: "489", name: "Dark Redwood", hex: "#955f5b" },
  { system: "solomon", product: "integral", code: "757", name: "Antique Gold", hex: "#b9785e", sri: 41, sr: 0.37 },
  { system: "solomon", product: "integral", code: "757", name: "Old Gold", hex: "#ba6d52" },
  { system: "solomon", product: "integral", code: "338", name: "Buckskin", hex: "#936a5c", sri: 24, sr: 0.24 },
  { system: "solomon", product: "integral", code: "338", name: "Leather", hex: "#8d6253" },
  { system: "solomon", product: "integral", code: "288", name: "Rosemary", hex: "#b69e7d" },
  { system: "solomon", product: "integral", code: "288", name: "Ginger", hex: "#b9956c", sri: 41, sr: 0.37 },
  { system: "solomon", product: "integral", code: "755", name: "Trail Dust", hex: "#ba886e" },
  { system: "solomon", product: "integral", code: "755", name: "Driftwood", hex: "#b77b5d", sri: 40, sr: 0.36 },
  { system: "solomon", product: "integral", code: "385", name: "Taupe", hex: "#8f7d73", sri: 29, sr: 0.28 },
  { system: "solomon", product: "integral", code: "385", name: "Lava", hex: "#867069", sri: 23, sr: 0.23 },
  { system: "solomon", product: "integral", code: "288", name: "Bamboo", hex: "#c59258", sri: 41, sr: 0.37 },
  { system: "solomon", product: "integral", code: "288", name: "Straw", hex: "#b88852", sri: 48, sr: 0.42 },
  { system: "solomon", product: "integral", code: "755", name: "Spice", hex: "#c47c60", sri: 41, sr: 0.37 },
  { system: "solomon", product: "integral", code: "755", name: "Apricot", hex: "#b86848" },
  { system: "solomon", product: "integral", code: "385", name: "Buffalo", hex: "#857261", sri: 20, sr: 0.21 },
  { system: "solomon", product: "integral", code: "385", name: "Bark", hex: "#776159", sri: 16, sr: 0.18 },
  { system: "solomon", product: "integral", code: "115", name: "Limestone", hex: "#a69b7c" },
  { system: "solomon", product: "integral", code: "115", name: "Shell", hex: "#aa9b6f", sri: 56, sr: 0.48 },
  { system: "solomon", product: "integral", code: "920", name: "Slate", hex: "#7b7f7c", sri: 22, sr: 0.22 },
  { system: "solomon", product: "integral", code: "920", name: "Smoke", hex: "#757576" },
  { system: "solomon", product: "integral", code: "242", name: "Sandstone", hex: "#b39080", sri: 36, sr: 0.33 },
  { system: "solomon", product: "integral", code: "242", name: "Sahara", hex: "#b68c7b", sri: 46, sr: 0.41 },
  { system: "solomon", product: "integral", code: "920", name: "Charcoal", hex: "#6d7276" },
  { system: "solomon", product: "integral", code: "920", name: "Onyx", hex: "#5b5f62" },
  { system: "solomon", product: "integral", code: "242", name: "Sandalwood", hex: "#b17867", sri: 24, sr: 0.24 },
  { system: "solomon", product: "integral", code: "242", name: "Nutmeg", hex: "#b67967" },
  // SR/SRI from the SR/SRI sheet (4% 115 Yellow: SR 0.43, SRI 49); the 2024 card prints SRI 44 for this chip.
  { system: "solomon", product: "integral", code: "115", name: "Yellow", hex: "#b2955a", sri: 49, sr: 0.43 },
  { system: "solomon", product: "integral", code: "492", name: "Mauve", hex: "#9a7b77" },
  { system: "solomon", product: "integral", code: "492", name: "Merlot", hex: "#977371" },
  { system: "solomon", product: "integral", code: "467", name: "Ash", hex: "#937c77" },
  { system: "solomon", product: "integral", code: "467", name: "Oyster", hex: "#85716f", sri: 15, sr: 0.17 },
  { system: "solomon", product: "integral", code: "5092", name: "Olive", hex: "#7c7c70" },
  { system: "solomon", product: "integral", code: "5092", name: "Sage", hex: "#717a6a" },
  { system: "solomon", product: "integral", code: "492", name: "Lilac", hex: "#a07476" },
  { system: "solomon", product: "integral", code: "492", name: "Garnet", hex: "#956466" },
  { system: "solomon", product: "integral", code: "467", name: "Orchid", hex: "#806664", sri: 13, sr: 0.15 },
  { system: "solomon", product: "integral", code: "467", name: "Rustique", hex: "#7a5f5e" },
  { system: "solomon", product: "integral", code: "5092", name: "Hunter Green", hex: "#677f5c" },
  { system: "solomon", product: "integral", code: "5092", name: "Avocado", hex: "#64775b" },
  { system: "solomon", product: "integral", code: "258", name: "Pecos Sand", hex: "#a77a59" },
  { system: "solomon", product: "integral", code: "298", name: "Sandy Buff", hex: "#917658" },
  { system: "solomon", product: "integral", code: "317", name: "Hickory", hex: "#865e4f" },
  { system: "solomon", product: "integral", code: "326", name: "Tarragon", hex: "#998462" },
  { system: "solomon", product: "integral", code: "350", name: "Portabella", hex: "#8d715d" },
  { system: "solomon", product: "integral", code: "376", name: "Smokey Beige", hex: "#7d665b" },
  { system: "solomon", product: "integral", code: "395", name: "Walnut", hex: "#6c5a53" },
  { system: "solomon", product: "integral", code: "474", name: "Barn Red", hex: "#9d4f4c" },
  { system: "solomon", product: "integral", code: "211", name: "Tawny", hex: "#a37a57" },
  { system: "solomon", product: "integral", code: "398", name: "Pine Cone", hex: "#6a6059" },
  { system: "solomon", product: "integral", code: "435", name: "Sunbaked Clay", hex: "#ac654b" },
  { system: "solomon", product: "integral", code: "440", name: "Russet", hex: "#7e4d41" },
  { system: "solomon", product: "integral", code: "600", name: "Fog", hex: "#9e9787", sri: 61, sr: 0.52 },
  { system: "solomon", product: "integral", code: "600", name: "Ceramic", hex: "#a8a394", sri: 71, sr: 0.59 },
  { system: "solomon", product: "integral", code: "908", name: "Lunar Eclipse", hex: "#5b6062", carbonBlack: true },
  { system: "solomon", product: "integral", code: "908", name: "Asphalt", hex: "#585f65", carbonBlack: true },
  { system: "solomon", product: "integral", code: "908", name: "Ultra Black", hex: "#45494e", carbonBlack: true },
];

export const CHIPS: Chip[] = [...BRICKFORM, ...BUTTERFIELD, ...INCRETE, ...SOLOMON];

export const chipId = (c: Pick<Chip, "system" | "code" | "name">) => `${c.system}:${c.code}:${c.name}`;

export const chipById = new Map(CHIPS.map((c) => [chipId(c), c]));

/** Look up a chip by system + code (+ name for Solomon, whose codes are pigment numbers shared by four shades). */
export function chip(system: ColorSystem, code: string, name?: string): Chip {
  const c = CHIPS.find((x) => x.system === system && x.code === code && (name === undefined || x.name === name));
  if (!c) throw new Error(`Unknown chip ${system} ${code} ${name ?? ""}`);
  return c;
}

/** Chips that can be a base color: integral or color hardener. */
export const isBaseChip = (c: Chip) => c.product !== "release";
/** Chips that can be a release (antiquing) color. Solomon makes integral color only. */
export const isReleaseChip = (c: Chip) => c.product === "release" || c.product === "brickform-card" || c.product === "increte-card";

/* ---------- Solar reflectance by color family ---------- */

const solomonSr = (names: string[]) => names.map((n) => SOLOMON.find((c) => `${c.code} ${c.name}` === n)!.sr!);
const rangeOf = (vals: number[], typical: number): Pick<SourcedRange, "low" | "typical" | "high"> => ({ low: Math.min(...vals), typical, high: Math.max(...vals) });

export type BaseFamily = "white" | "cream" | "light-gray" | "buff" | "tan" | "medium-gray" | "bluestone" | "brown" | "terra-cotta" | "brick-red" | "charcoal";
export type ReleaseFamily = "smoke" | "light-gray" | "medium-gray" | "charcoal" | "black" | "buff" | "tan" | "chestnut" | "walnut" | "nutmeg" | "brick-red";

export interface Family<T extends string> {
  id: T;
  label: string;
  /** Reference chart chip that defines the family swatch. */
  ref: Chip;
}

export interface BaseFamilyData extends Family<BaseFamily> {
  /** Solar reflectance (0–1) of concrete in this color, from tested integral colors. */
  sr: SourcedRange;
}

const famSr = (vals: number[], typical: number, sources: Source[], note: string): SourcedRange => ({ ...rangeOf(vals, typical), sources, status: "verified", note });

export const BASE_FAMILIES: BaseFamilyData[] = [
  { id: "white", label: "White / ivory", ref: chip("butterfield", "P34"), sr: { ...SOLAR_REFLECTANCE.white, note: "Solomon 600 White at 2–4% (600 Fog SRI 61, 600 Ceramic SRI 71)." } },
  { id: "cream", label: "Cream / bone", ref: chip("butterfield", "P32"), sr: famSr(solomonSr(["115 Shell", "288 Straw"]), 0.45, [SOLOMON_SRI, S.solomonCard], "Solomon 115 Shell (0.48) and 288 Straw (0.42); typical is the midpoint.") },
  { id: "light-gray", label: "Light gray", ref: chip("butterfield", "P31"), sr: { ...SOLAR_REFLECTANCE.gray, note: "New gray-cement concrete (LBNL); falls to 0.20–0.35 as it ages and gets dirty." } },
  { id: "buff", label: "Buff / sandstone", ref: chip("brickform", "1080"), sr: { ...SOLAR_REFLECTANCE.buff, note: "Solomon sand and buff integral colors (242 Sahara, 775 Sand, 750 Desert Tan)." } },
  { id: "tan", label: "Tan / light brown", ref: chip("butterfield", "U10"), sr: famSr(solomonSr(["306 Canvas", "757 Pecan", "750 Desert Tan"]), 0.37, [SOLOMON_SRI, S.solomonCard], "Solomon 306 Canvas (0.34), 757 Pecan (0.37), 750 Desert Tan (0.40).") },
  {
    id: "medium-gray",
    label: "Medium gray",
    ref: chip("butterfield", "U18"),
    sr: { low: solomonSr(["920 Slate"])[0], typical: 0.3, high: SOLAR_REFLECTANCE.gray.typical, sources: [SOLOMON_SRI, LBNL], status: "verified", note: "Derived: between Solomon 920 Slate, the lightest tested black-pigment gray (0.22), and typical new gray concrete (0.40, LBNL)." },
  },
  {
    id: "bluestone",
    label: "Blue-gray (bluestone)",
    ref: chip("butterfield", "P46"),
    sr: { low: SOLAR_REFLECTANCE.dark.typical, typical: solomonSr(["920 Slate"])[0], high: SOLAR_REFLECTANCE.gray.low, sources: [SOLOMON_SRI, LBNL], status: "verified", note: "Derived: no published value for blue-gray hardeners; anchored on Solomon 920 Slate (0.22), the closest tested gray." },
  },
  { id: "brown", label: "Brown / mocha", ref: chip("butterfield", "U27"), sr: famSr(solomonSr(["338 Buckskin", "338 Rawhide", "385 Taupe", "306 Toffee"]), 0.26, [SOLOMON_SRI, S.solomonCard], "Solomon 338 Buckskin (0.24), 338 Rawhide (0.25), 385 Taupe and 306 Toffee (0.28).") },
  { id: "terra-cotta", label: "Terra cotta / clay", ref: chip("butterfield", "U24"), sr: famSr(solomonSr(["413 Fox Red", "413 Terra Cotta", "413 Clay"]), 0.42, [SOLOMON_SRI, S.solomonCard], "Solomon 413 Fox Red (0.34), 413 Terra Cotta (0.42), 413 Clay (0.44). Red iron oxide reflects more sunlight than its depth suggests.") },
  { id: "brick-red", label: "Brick red", ref: chip("butterfield", "U34"), sr: famSr(solomonSr(["489 Redwood", "417 Brick Red"]), 0.29, [SOLOMON_SRI, S.solomonCard], "Solomon 489 Redwood (0.22) and 417 Brick Red (0.36); typical is the midpoint.") },
  { id: "charcoal", label: "Charcoal", ref: chip("butterfield", "U28"), sr: { ...SOLAR_REFLECTANCE.dark, note: "Solomon's darkest tested colors (467 Orchid 0.15, 385 Bark 0.18, 920 Slate 0.22); deeper charcoals sit at the low end." } },
];

export const RELEASE_FAMILIES: Family<ReleaseFamily>[] = [
  { id: "smoke", label: "Light warm gray (smoke)", ref: chip("butterfield", "R23") },
  { id: "light-gray", label: "Light gray", ref: chip("butterfield", "R26") },
  { id: "medium-gray", label: "Medium gray", ref: chip("butterfield", "R12") },
  { id: "charcoal", label: "Charcoal", ref: chip("butterfield", "R13") },
  { id: "black", label: "Black", ref: chip("brickform", "900") },
  { id: "buff", label: "Buff / cream", ref: chip("butterfield", "R22") },
  { id: "tan", label: "Tan", ref: chip("butterfield", "R25") },
  { id: "chestnut", label: "Chestnut (medium brown)", ref: chip("butterfield", "R18") },
  { id: "walnut", label: "Walnut (dark brown)", ref: chip("butterfield", "R14") },
  { id: "nutmeg", label: "Nutmeg (brown-gray)", ref: chip("brickform", "300") },
  { id: "brick-red", label: "Brick red / rust", ref: chip("butterfield", "R15") },
];

/** Distinct color names across the four brands' charts (Butterfield repeats names across its U, P and R lines). */
export const UNIQUE_CHART_COLORS = new Set(CHIPS.map((c) => `${c.system}:${c.name}`)).size;
export const BRICKFORM_MADE_TO_ORDER = BRICKFORM.filter((c) => c.madeToOrder).length;

/* ---------- Chart equivalents per family ---------- */

type Ref = [ColorSystem, string, string?];
const refs = (list: Ref[]) => list.map(([s, code, name]) => chip(s, code, name));

/**
 * Same-name or same-family chart colors per family, listed first in the picker before any hex-distance match.
 * PourCanvas picks: names read off each chart; within a family, same-name chips come first, then related shades.
 */
export const BASE_EQUIVALENTS: Record<BaseFamily, Chip[]> = {
  white: refs([["brickform", "1000"], ["brickform", "1030"], ["butterfield", "P34"], ["increte", "970"], ["increte", "030"], ["solomon", "600", "Ceramic"], ["solomon", "600", "Fog"]]),
  cream: refs([["brickform", "1030"], ["brickform", "250"], ["butterfield", "P32"], ["butterfield", "P24"], ["increte", "030"], ["increte", "400"], ["solomon", "115", "Shell"], ["solomon", "288", "Straw"]]),
  "light-gray": refs([["brickform", "615"], ["brickform", "600"], ["butterfield", "P31"], ["butterfield", "P26"], ["increte", "685"], ["increte", "560"], ["solomon", "600", "Fog"], ["solomon", "920", "Slate"]]),
  buff: refs([["brickform", "1080"], ["brickform", "1090"], ["butterfield", "P22"], ["butterfield", "U21"], ["butterfield", "U25"], ["increte", "010"], ["increte", "840"], ["solomon", "242", "Sahara"], ["solomon", "775", "Sand"]]),
  tan: refs([["brickform", "735"], ["brickform", "375"], ["butterfield", "U10"], ["butterfield", "P25"], ["increte", "320"], ["increte", "275"], ["solomon", "750", "Desert Tan"], ["solomon", "306", "Canvas"]]),
  "medium-gray": refs([["brickform", "600"], ["brickform", "200"], ["butterfield", "U18"], ["butterfield", "P26"], ["increte", "560"], ["increte", "770"], ["solomon", "920", "Slate"], ["solomon", "920", "Smoke"]]),
  bluestone: refs([["brickform", "650"], ["brickform", "625"], ["butterfield", "P46"], ["butterfield", "P28"], ["increte", "570"], ["increte", "845"], ["solomon", "920", "Slate"]]),
  brown: refs([["brickform", "425"], ["brickform", "1085"], ["butterfield", "U27"], ["butterfield", "P14"], ["increte", "050"], ["increte", "675"], ["solomon", "385", "Taupe"], ["solomon", "338", "Buckskin"]]),
  "terra-cotta": refs([["brickform", "700"], ["brickform", "515"], ["butterfield", "U24"], ["butterfield", "P17"], ["increte", "875"], ["increte", "705"], ["solomon", "413", "Terra Cotta"], ["solomon", "413", "Clay"]]),
  "brick-red": refs([["brickform", "550"], ["brickform", "500"], ["butterfield", "U34"], ["butterfield", "P15"], ["increte", "100"], ["increte", "895"], ["solomon", "417", "Brick Red"], ["solomon", "489", "Redwood"]]),
  charcoal: refs([["brickform", "100"], ["brickform", "200"], ["butterfield", "U28"], ["butterfield", "U49"], ["increte", "150"], ["increte", "355"], ["solomon", "920", "Charcoal"], ["solomon", "920", "Onyx"]]),
};

export const RELEASE_EQUIVALENTS: Record<ReleaseFamily, Chip[]> = {
  smoke: refs([["brickform", "250"], ["brickform", "1010"], ["butterfield", "R23"], ["increte", "840"], ["increte", "047"]]),
  "light-gray": refs([["brickform", "615"], ["brickform", "600"], ["butterfield", "R26"], ["increte", "770"], ["increte", "560"]]),
  "medium-gray": refs([["brickform", "200"], ["brickform", "600"], ["butterfield", "R12"], ["increte", "355"], ["increte", "845"]]),
  charcoal: refs([["brickform", "100"], ["brickform", "200"], ["butterfield", "R13"], ["increte", "150"], ["increte", "355"]]),
  black: refs([["brickform", "900"], ["brickform", "100"], ["butterfield", "R13"], ["increte", "150"], ["increte", "355"]]),
  buff: refs([["brickform", "1080"], ["brickform", "1090"], ["butterfield", "R22"], ["butterfield", "R24"], ["increte", "010"], ["increte", "840"]]),
  tan: refs([["brickform", "350"], ["brickform", "375"], ["butterfield", "R25"], ["butterfield", "R29"], ["increte", "275"], ["increte", "460"]]),
  chestnut: refs([["brickform", "400"], ["brickform", "1060"], ["butterfield", "R18"], ["increte", "705"], ["increte", "050"]]),
  walnut: refs([["brickform", "810"], ["brickform", "300"], ["butterfield", "R14"], ["butterfield", "R19"], ["increte", "940"], ["increte", "675"]]),
  nutmeg: refs([["brickform", "300"], ["brickform", "810"], ["butterfield", "R19"], ["butterfield", "R14"], ["increte", "675"], ["increte", "940"]]),
  "brick-red": refs([["brickform", "550"], ["brickform", "700"], ["butterfield", "R15"], ["butterfield", "R19"], ["increte", "100"], ["increte", "630"]]),
};

/** Families a hex-distance fallback may land in, so a buff never maps to a white or a gray. */
export const COMPATIBLE: Record<BaseFamily, BaseFamily[]> = {
  white: ["white", "cream"],
  cream: ["cream", "white", "buff"],
  "light-gray": ["light-gray", "medium-gray", "white"],
  buff: ["buff", "cream", "tan"],
  tan: ["tan", "buff", "brown"],
  "medium-gray": ["medium-gray", "light-gray", "bluestone", "charcoal"],
  bluestone: ["bluestone", "medium-gray", "charcoal"],
  brown: ["brown", "tan"],
  "terra-cotta": ["terra-cotta", "brick-red", "tan"],
  "brick-red": ["brick-red", "terra-cotta"],
  charcoal: ["charcoal", "medium-gray", "bluestone"],
};

/** Base-family group each release family belongs to (for the same guard). */
export const RELEASE_GROUP: Record<ReleaseFamily, BaseFamily> = {
  smoke: "buff",
  "light-gray": "medium-gray",
  "medium-gray": "charcoal",
  charcoal: "charcoal",
  black: "charcoal",
  buff: "buff",
  tan: "tan",
  chestnut: "brown",
  walnut: "brown",
  nutmeg: "brown",
  "brick-red": "brick-red",
};

/* ---------- Heat ---------- */

/** LBNL estimate quoted by EPA: every 10-point increase in solar reflectance lowers surface temperature by about 7°F. */
export const DEG_F_PER_SR_POINT: SourcedValue = { value: 0.7, sources: [S.epa], status: "verified", note: "7°F per 10 percentage points of solar reflectance (LBNL, via EPA)." };
/** Peak summer surface temperature of conventional concrete and asphalt pavements, °F. */
export const PEAK_PAVEMENT_F: SourcedRange = { low: 120, typical: 135, high: 150, sources: [S.epa], status: "verified", note: "EPA gives the range; typical is the midpoint." };

/* ---------- Release coverage and application ---------- */

/** Share of the surface that reads as secondary (release) color. Concrete Network: 5–30%, up to 40%. */
export const SECONDARY_SHARE: SourcedRange = { low: 0.05, typical: 0.15, high: 0.3, sources: [S.cnColorChart], status: "verified", note: "Coarse textures (deep grout lines, rough slate) take more secondary color, smooth textures less." };
export const HARDENER_SQFT_PER_BUCKET: SourcedRange = { low: 90, typical: 105, high: 120, sources: [S.brickformCard], status: "verified", note: "Brickform Color Hardener, per 60 lb bucket. Typical is the midpoint." };
export const RELEASE_SQFT_PER_BUCKET: SourcedRange = { low: 800, typical: 900, high: 1000, sources: [S.brickformCard], status: "verified", note: "Brickform Antique Release, per 30 lb bucket. Typical is the midpoint." };
export const PIGMENT_LOADING_PCT: SourcedRange = { low: 2, typical: 3, high: 4, sources: [S.solomonCard], status: "verified", note: "Optimum integral pigment loading, % of cement weight; 7% is the saturation point, above 10% can reduce strength. Typical is the midpoint." };
export const COLOR_WORK_TEMP_F: SourcedRange = { low: 50, typical: 70, high: 90, sources: [S.cnColorChart], status: "verified", note: "Surface color work above 50°F and below 90°F. Typical is the midpoint." };
export const RESEAL_YEARS: SourcedRange = { low: 2, typical: 2.5, high: 3, sources: [S.solomonBlog], status: "verified", note: "Reapply sealer every two to three years on average. Typical is the midpoint." };

/* ---------- Patterns (only as far as they change how the release reads) ---------- */

export type Pattern = "ashlar-slate" | "cobblestone" | "european-fan" | "herringbone-brick" | "running-bond-brick" | "wood-plank" | "random-stone" | "texture";
export type Texture = "coarse" | "medium" | "smooth";

export interface PatternData {
  id: Pattern;
  label: string;
  texture: Texture;
  /** Where the release color ends up on this pattern. */
  releaseReads: string;
}

export const PATTERNS: PatternData[] = [
  { id: "ashlar-slate", label: "Ashlar slate", texture: "coarse", releaseReads: "Grout lines and slate texture: mottled stone." },
  { id: "random-stone", label: "Random stone / flagstone", texture: "coarse", releaseReads: "Deep joints and rough faces: the strongest antiqued look." },
  { id: "texture", label: "Seamless stone texture", texture: "coarse", releaseReads: "No joints: soft, cloudy variation is the only pattern." },
  { id: "cobblestone", label: "Cobblestone", texture: "medium", releaseReads: "Wide joints around each cobble: a dense outlined grid." },
  { id: "european-fan", label: "European fan", texture: "medium", releaseReads: "Outlines the arcs, so the curves show from a distance." },
  { id: "wood-plank", label: "Wood plank", texture: "medium", releaseReads: "Grain and plank seams, like a wood stain." },
  { id: "herringbone-brick", label: "Herringbone brick", texture: "smooth", releaseReads: "Mortar lines; brick faces keep the base color." },
  { id: "running-bond-brick", label: "Running bond brick", texture: "smooth", releaseReads: "Mortar lines: a clean brick-and-mortar look." },
];

/**
 * Secondary-color share by texture, inside Concrete Network's 5–30% range. The split by texture is a PourCanvas
 * planning assumption based on its note that coarse textures take more secondary color and smooth ones less.
 */
export const TEXTURE_SHARE: Record<Texture, number> = { coarse: 0.25, medium: 0.18, smooth: 0.1 };

/* ---------- Documented base + release combinations ---------- */

export interface DocumentedCombo {
  pattern: Pattern | null;
  /** Pattern or texture name as the manufacturer prints it. */
  patternName: string;
  base: Chip;
  release: Chip;
  source: Source;
}

const sika = (pattern: Pattern, patternName: string, base: string, release: string): DocumentedCombo => ({
  pattern,
  patternName,
  base: chip("butterfield", base),
  release: chip("butterfield", release),
  source: S.sikaGuide,
});

export const DOCUMENTED_COMBOS: DocumentedCombo[] = [
  sika("ashlar-slate", "Ashlar Slate", "U15", "R14"),
  sika("ashlar-slate", "Ashlar Slate", "U14", "R12"),
  sika("ashlar-slate", "Majestic Ashlar", "U16", "R23"),
  sika("ashlar-slate", "Majestic Ashlar", "U35", "R28"),
  sika("ashlar-slate", "Majestic Ashlar", "U29", "R26"),
  sika("ashlar-slate", "18\" x 36\" Bluestone", "P28", "R13"),
  { pattern: "ashlar-slate", patternName: "Ashlar Cut Slate", base: chip("brickform", "735"), release: chip("brickform", "425"), source: S.brickformRelease },
  { pattern: "ashlar-slate", patternName: "Slate", base: chip("solomon", "238", "Doeskin"), release: chip("brickform", "600"), source: S.solomonBlog },
  sika("cobblestone", "Cobblestone", "U12", "R14"),
  sika("cobblestone", "Cobblestone", "U13", "R12"),
  sika("cobblestone", "Cobblestone", "U20", "R23"),
  sika("cobblestone", "Verona Cobblestone", "U13", "R13"),
  sika("cobblestone", "Mayan Cobblestone", "U24", "R14"),
  sika("cobblestone", "Baltic Cobblestone", "U33", "R13"),
  sika("cobblestone", "Dublin Cobble", "P31", "R12"),
  { pattern: "cobblestone", patternName: "Cobble (Radius stamp)", base: chip("solomon", "338", "Rawhide"), release: chip("brickform", "200"), source: S.solomonBlog },
  sika("european-fan", "Large Stone Fan", "U12", "R23"),
  sika("herringbone-brick", "Herringbone Brick", "U34", "R12"),
  sika("herringbone-brick", "New Brick Herringbone", "P16", "R26"),
  sika("herringbone-brick", "Old Chicago Herringbone Brick", "U37", "R13"),
  sika("herringbone-brick", "Granite Herringbone", "U13", "R13"),
  sika("running-bond-brick", "Old Chicago Running Bond Brick", "U34", "R13"),
  sika("running-bond-brick", "Old Chicago Running Bond Brick", "P15", "R12"),
  sika("running-bond-brick", "Old Chicago Running Bond Brick", "U37", "R12"),
  sika("running-bond-brick", "New Brick Running Bond", "U24", "R14"),
  sika("running-bond-brick", "Jumbo Brick Running Bond", "U31", "R14"),
  sika("wood-plank", "12\" Wood Plank", "U37", "R13"),
  sika("wood-plank", "12\" Wood Plank", "U20", "R25"),
  sika("wood-plank", "6\" Wood Plank", "P23", "R14"),
  sika("wood-plank", "6\" Wood Plank", "P25", "R12"),
  sika("wood-plank", "3 1/2\" Hardwood Planks", "U25", "R14"),
  sika("wood-plank", "3 1/2\" Hardwood Planks", "U11", "R14"),
  sika("wood-plank", "Gilpin's Falls Bridge Plank", "U18", "R13"),
  { pattern: "wood-plank", patternName: "Wood plank", base: chip("solomon", "288", "Ginger"), release: chip("brickform", "350"), source: S.solomonBlog },
  { pattern: "wood-plank", patternName: "Classic Wood", base: chip("solomon", "306", "Canvas"), release: chip("brickform", "400"), source: S.brickformRelease },
  sika("random-stone", "Fox Valley Flagstone", "U18", "R12"),
  sika("random-stone", "Fox Valley Flagstone", "P17", "R13"),
  sika("random-stone", "Fox Valley Flagstone", "P24", "R25"),
  sika("random-stone", "Fieldstone", "U13", "R23"),
  sika("random-stone", "Fieldstone", "U12", "R26"),
  sika("random-stone", "Appalachian Flagstone", "P26", "R12"),
  sika("random-stone", "Appalachian Flagstone", "P24", "R22"),
  sika("random-stone", "York Bluestone", "P31", "R26"),
  sika("texture", "Heavy Stone Texture", "U26", "R23"),
  sika("texture", "Bluestone Texture", "U16", "R14"),
  sika("texture", "Bluestone Texture", "U28", "R12"),
  sika("texture", "Travertine Texture", "P32", "R22"),
  sika("texture", "Italian Slate Texture", "U14", "R12"),
  { pattern: "texture", patternName: "Paladiano Stones of Athens", base: chip("brickform", "325"), release: chip("brickform", "300"), source: S.brickformBlog },
  { pattern: "texture", patternName: "Paladiano Stones of Athens", base: chip("brickform", "815"), release: chip("brickform", "100"), source: S.brickformBlog },
  { pattern: "texture", patternName: "Paladiano Stones of Athens", base: chip("brickform", "1090"), release: chip("brickform", "400"), source: S.brickformBlog },
  { pattern: "texture", patternName: "Paladiano Stones of Athens", base: chip("brickform", "250"), release: chip("brickform", "300"), source: S.brickformBlog },
  { pattern: "texture", patternName: "Paladiano Stones of Athens", base: chip("brickform", "735"), release: chip("brickform", "515"), source: S.brickformBlog },
  { pattern: null, patternName: "Driveway and walkway field", base: chip("brickform", "1055"), release: chip("brickform", "810"), source: S.brickformWalkway },
];

/* ---------- House and trim (illustrative swatches, not product colors) ---------- */

export type House = "white" | "light-gray" | "greige" | "tan" | "red-brick" | "brown-stone" | "dark" | "green";
export type Trim = "white" | "black" | "bronze" | "gray" | "cream";

/** Typical exterior tones for the harmony check. Editorial reference swatches, not paint or product colors. */
export const HOUSES: { id: House; label: string; hex: string }[] = [
  { id: "white", label: "White siding", hex: "#efede6" },
  { id: "light-gray", label: "Light gray siding", hex: "#c6c9c8" },
  { id: "greige", label: "Greige / beige", hex: "#cdc2b0" },
  { id: "tan", label: "Tan or sand stucco", hex: "#c9a982" },
  { id: "red-brick", label: "Red brick", hex: "#94493a" },
  { id: "brown-stone", label: "Brown brick or stone", hex: "#866a54" },
  { id: "dark", label: "Charcoal or navy siding", hex: "#46505a" },
  { id: "green", label: "Sage or olive siding", hex: "#8c977d" },
];

export const TRIMS: { id: Trim; label: string; hex: string }[] = [
  { id: "white", label: "White", hex: "#f4f3ef" },
  { id: "black", label: "Black", hex: "#262626" },
  { id: "bronze", label: "Dark bronze / brown", hex: "#4e3d30" },
  { id: "gray", label: "Gray", hex: "#7d8184" },
  { id: "cream", label: "Cream / almond", hex: "#e3d6bd" },
];

/** Principles behind the harmony check (complement, don't match; coordinate with trim and landscape). */
export const HARMONY_SOURCES: Source[] = [S.brickformBlog, S.sikaGuide, S.solomonBlog, S.cnColorChart, S.brickformWalkway];
/** Fade and upkeep notes: carbon black dissipates, iron oxide is lightfast, lime shows on dark color, light shows dirt. */
export const FADE_SOURCES: Source[] = [S.solomonCard, S.lanxess, S.brickformColors, S.brickformRelease, S.solomonBlog, S.sikaGuide];
/** Darker release over a lighter base usually works best (SikaStamp guide); similar shades read subtle, contrasting ones dramatic (Brickform). */
export const CONTRAST_SOURCES: Source[] = [S.sikaGuide, S.brickformBlog, S.cnColorChart];
