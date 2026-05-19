import { loadData, saveData } from './storage';

const CACHE_KEY = 'food_product_cache';
const OFF_BASE = 'https://world.openfoodfacts.org';

// Parse a raw Open Food Facts product into our format.
// Returns null if essential data (name or calories/100g) is missing.
function parseProduct(p, source = 'openfoodfacts') {
  if (!p) return null;
  const n = p.nutriments || {};
  const cal = n['energy-kcal_100g'];
  if (!p.product_name || !cal || cal <= 0) return null;
  return {
    barcode: p.code || p._id || null,
    name: p.product_name.trim(),
    brand: p.brands ? p.brands.split(',')[0].trim() : '',
    calories: Math.round(cal),
    protein: Math.round((n['proteins_100g'] || 0) * 10) / 10,
    carbs: Math.round((n['carbohydrates_100g'] || 0) * 10) / 10,
    fat: Math.round((n['fat_100g'] || 0) * 10) / 10,
    serving: p.quantity || p.serving_size || '100g',
    per100g: {
      calories: cal,
      protein: n['proteins_100g'] || 0,
      carbs: n['carbohydrates_100g'] || 0,
      fat: n['fat_100g'] || 0,
    },
    source,
  };
}

async function getCache() {
  return (await loadData(CACHE_KEY)) || {};
}

async function setCache(cache) {
  await saveData(CACHE_KEY, cache);
}

// Search Open Food Facts. Results are sorted by how many query words
// appear in the product name/brand — no invented data, ever.
export async function searchFoodProducts(query) {
  if (!query || query.trim().length < 2) return [];

  const cache = await getCache();

  // User-saved products that match the query
  const words = query.toLowerCase().split(/\s+/).filter(w => w.length > 1);
  const userMatches = Object.values(cache)
    .filter(p => p.source === 'user')
    .filter(p => {
      const text = `${p.name} ${p.brand}`.toLowerCase();
      return words.some(w => text.includes(w));
    });

  try {
    const res = await fetch(
      `${OFF_BASE}/api/v2/search?q=${encodeURIComponent(query)}&fields=code,product_name,brands,nutriments,quantity,serving_size&page_size=20&sort_by=unique_scans_n`
    );
    const data = await res.json();

    const apiResults = (data.products || [])
      .map(p => parseProduct(p))
      .filter(Boolean)
      .map(p => {
        const text = `${p.name} ${p.brand}`.toLowerCase();
        const score = words.filter(w => text.includes(w)).length;
        return { ...p, _score: score };
      })
      .filter(p => p._score > 0)
      .sort((a, b) => b._score - a._score);

    // Cache each product by barcode for instant barcode lookups later
    for (const p of apiResults) {
      if (p.barcode && !cache[p.barcode]) {
        cache[p.barcode] = p;
      }
    }
    await setCache(cache);

    // User products first, then API results — deduplicated
    const seen = new Set();
    return [...userMatches, ...apiResults].filter(p => {
      const key = p.barcode || p.name.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  } catch {
    return userMatches;
  }
}

// Look up a barcode. Checks local cache first, then Open Food Facts v2 API.
// Returns null if not found anywhere. Logs every step.
export async function lookupBarcode(barcode) {
  if (!barcode) {
    console.log('[FoodService] lookupBarcode called with empty barcode');
    return null;
  }

  console.log('[FoodService] Barcode scanned:', barcode);

  const cache = await getCache();
  if (cache[barcode]) {
    console.log('[FoodService] Found in local cache:', cache[barcode].name);
    return cache[barcode];
  }

  const url = `${OFF_BASE}/api/v2/product/${barcode}.json`;
  console.log('[FoodService] Fetching:', url);

  try {
    const res = await fetch(url);
    const data = await res.json();

    console.log('[FoodService] HTTP status:', res.status);
    console.log('[FoodService] API status:', data.status);
    console.log('[FoodService] Product name:', data.product?.product_name ?? '(none)');

    if (data.status !== 1 || !data.product) {
      console.log('[FoodService] Product not found in Open Food Facts');
      return null;
    }

    const product = parseProduct(data.product);
    if (!product) {
      console.log('[FoodService] Product found but missing nutrition data (calories=0 or no name)');
      return null;
    }

    product.barcode = barcode;
    cache[barcode] = product;
    await setCache(cache);
    console.log('[FoodService] Product loaded and cached:', product.name, product.calories, 'kcal/100g');
    return product;
  } catch (err) {
    console.error('[FoodService] Fetch error:', err.message);
    return null;
  }
}

// Save a manually entered product to local cache.
export async function saveUserProduct(product) {
  const cache = await getCache();
  const key = product.barcode && product.barcode.trim()
    ? product.barcode.trim()
    : `user_${Date.now()}`;
  const entry = {
    ...product,
    barcode: key,
    source: 'user',
    per100g: {
      calories: parseFloat(product.calories) || 0,
      protein: parseFloat(product.protein) || 0,
      carbs: parseFloat(product.carbs) || 0,
      fat: parseFloat(product.fat) || 0,
    },
  };
  cache[key] = entry;
  await setCache(cache);
  return entry;
}
