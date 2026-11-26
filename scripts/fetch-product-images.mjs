import { writeFile } from "node:fs/promises";
import sharp from "sharp";

const headers = {
  "User-Agent": "FreshmartDemo/1.0 (local development; product imagery)",
  Accept: "application/json",
};

const items = [
  ["apple", "commons", "red apple isolated white background"],
  ["banana", "commons", "banana isolated white background"],
  ["orange", "commons", "orange fruit white background"],
  ["grapes", "commons", "table grapes white background"],
  ["tomato", "commons", "tomato fruit white background"],
  ["potato", "commons", "potato vegetable white background"],
  ["onion", "commons", "onion vegetable white background"],
  ["carrot", "commons", "carrot vegetable white background"],
  ["cola", "off", "Coca-Cola Original"],
  ["orange-juice", "off", "Tropicana orange juice"],
  ["sprite", "off", "Sprite"],
  ["pepsi", "off", "Pepsi"],
  ["water-bottle", "off", "Bisleri water"],
  ["vanilla", "off", "vanilla ice cream tub"],
  ["chocolate", "off", "chocolate ice cream tub"],
  ["strawberry", "off", "strawberry ice cream tub"],
  ["ice-cream-tub", "off", "ice cream tub"],
  ["ice-cream-cone", "off", "ice cream cone"],
  ["chips", "off", "Lays classic salted"],
  ["chocolates", "off", "Cadbury Dairy Milk"],
  ["biscuits", "off", "Parle-G"],
  ["cookies", "off", "Britannia Good Day cookies"],
  ["milk", "off", "milk carton"],
  ["butter", "off", "butter block"],
  ["cheese", "off", "cheese slices"],
  ["yogurt", "off", "yogurt cup"],
  ["egg-pack", "commons", "egg carton"],
  ["farm-eggs", "commons", "chicken egg"],
  ["bread", "off", "bread loaf"],
  ["croissant", "commons", "croissant white background"],
  ["bagel", "commons", "bagel"],
  ["muffin", "commons", "blueberry muffin"],
  ["rice", "off", "India Gate basmati rice"],
  ["sugar", "off", "sugar"],
  ["flour", "off", "atta flour"],
  ["cooking-oil", "off", "sunflower oil"],
  ["dish-soap", "off", "dishwash gel"],
  ["detergent", "off", "Surf Excel"],
  ["paper-towels", "commons", "paper towel roll"],
  ["cleaning-spray", "off", "surface cleaner spray"],
  ["chicken-breast", "commons", "raw chicken breast"],
  ["mutton", "commons", "raw mutton meat"],
  ["fish-fillet", "commons", "raw fish fillet"],
  ["beef-steak", "commons", "raw beef steak"],
];

const overrides = {
  sprite: "https://images.openfoodfacts.org/images/products/544/900/000/4826/front_en.3.400.jpg",
  sugar: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/Bowl_of_white_sugar_without_background.jpg/960px-Bowl_of_white_sugar_without_background.jpg",
  "cooking-oil": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Bottle_1_liter_Sunflower_refined_oil.jpg/960px-Bottle_1_liter_Sunflower_refined_oil.jpg",
  "paper-towels": "https://images.openfoodfacts.org/images/products/003/040/022/2726/front_en.3.400.jpg",
};

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function retry(task, attempts = 4) {
  let lastError;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      return await task();
    } catch (error) {
      lastError = error;
      const status = Number(String(error).match(/\b(429|503|500|502)\b/)?.[1] ?? 0);
      await delay(status === 429 ? 2500 * (attempt + 1) : 900 * (attempt + 1));
    }
  }
  throw lastError;
}

async function getJson(url) {
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.json();
}

function scoreName(name, query) {
  const wanted = query.toLowerCase().split(/\s+/).filter((word) => word.length > 2);
  const lower = (name ?? "").toLowerCase();
  return wanted.reduce((score, word) => score + (lower.includes(word) ? 1 : 0), 0);
}

async function findOffImage(query) {
  const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=10`;
  const data = await retry(() => getJson(url));
  const candidates = (data.products ?? [])
    .filter((product) => product.image_front_url || product.image_url)
    .sort((a, b) => scoreName(b.product_name, query) - scoreName(a.product_name, query));
  const best = candidates[0];
  if (!best) throw new Error(`No OFF result for ${query}`);
  return {
    url: best.image_front_url ?? best.image_url,
    name: best.product_name ?? query,
  };
}

async function findCommonsImage(query) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query + " filetype:bitmap")}&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url&iiurlwidth=640&format=json`;
  const data = await retry(() => getJson(url));
  const pages = Object.values(data.query?.pages ?? {});
  const candidates = pages
    .filter((page) => /\.(jpe?g|png|webp)$/i.test(page.title ?? ""))
    .filter((page) => !/prime minister|inauguration|news|poster|logo/i.test(page.title ?? ""))
    .filter((page) => page.imageinfo?.[0]?.thumburl)
    .sort((a, b) => {
      const aScore = /isolated|white/i.test(a.title) ? 1 : 0;
      const bScore = /isolated|white/i.test(b.title) ? 1 : 0;
      return bScore - aScore;
    });
  const best = candidates[0];
  if (!best) throw new Error(`No Commons result for ${query}`);
  return {
    url: best.imageinfo[0].thumburl,
    name: best.title,
  };
}

async function fetchBuffer(url) {
  return retry(async () => {
    const response = await fetch(url, {
      headers: { "User-Agent": headers["User-Agent"], Accept: "image/avif,image/webp,image/*,*/*" },
    });
    if (!response.ok) throw new Error(`${response.status} ${url}`);
    return Buffer.from(await response.arrayBuffer());
  });
}

function shouldRemove(data, index, width) {
  const pixel = index * 4;
  const r = data[pixel];
  const g = data[pixel + 1];
  const b = data[pixel + 2];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return r > 232 && g > 232 && b > 232 && max - min < 26 && width > 0;
}

async function makeCutout(buffer) {
  const base = await sharp(buffer)
    .resize(640, 640, { fit: "contain", background: "#ffffff" })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { data, info } = base;
  const total = info.width * info.height;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= info.width || y >= info.height) return;
    const index = y * info.width + x;
    if (visited[index] || !shouldRemove(data, index, info.width)) return;
    visited[index] = 1;
    queue[tail++] = index;
  };

  for (let x = 0; x < info.width; x++) {
    push(x, 0);
    push(x, info.height - 1);
  }
  for (let y = 0; y < info.height; y++) {
    push(0, y);
    push(info.width - 1, y);
  }

  while (head < tail) {
    const index = queue[head++];
    const x = index % info.width;
    const y = Math.floor(index / info.width);
    push(x - 1, y);
    push(x + 1, y);
    push(x, y - 1);
    push(x, y + 1);
  }

  for (let index = 0; index < total; index++) {
    if (visited[index]) data[index * 4 + 3] = 0;
  }

  const cutout = await sharp(data, { raw: info })
    .trim({ threshold: 12 })
    .resize(512, 512, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 86, effort: 5 })
    .toBuffer();

  return cutout;
}

const results = [];
for (const [id, source, query] of items) {
  try {
    let found;
    if (overrides[id]) {
      found = { url: overrides[id], name: `${id} curated packshot` };
    } else {
      try {
        found = source === "off" ? await findOffImage(query) : await findCommonsImage(query);
      } catch {
        found = source === "off" ? await findCommonsImage(query) : await findOffImage(query);
      }
    }
    const raw = await fetchBuffer(found.url);
    const output = await makeCutout(raw);
    await writeFile(`public/products/${id}.webp`, output);
    results.push({ id, ok: true, name: found.name });
    console.log(`OK ${id}: ${found.name}`);
  } catch (error) {
    results.push({ id, ok: false, error: String(error) });
    console.log(`FAIL ${id}: ${error}`);
  }
  await delay(750);
}

const mapping = Object.fromEntries(results.filter((item) => item.ok).map((item) => [item.id, `/products/${item.id}.webp`]));
const mappingSource = `export const productImages: Record<string, string> = ${JSON.stringify(mapping, null, 2)};\n\nexport function getProductImage(id: string): string | null {\n  return productImages[id] ?? null;\n}\n`;
await writeFile("lib/productImages.ts", mappingSource);
console.log(`\nDownloaded ${Object.keys(mapping).length}/${items.length} product images.`);
