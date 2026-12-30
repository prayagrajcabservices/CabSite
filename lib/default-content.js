export const defaultContent = {
  vehicles: [
    { id: 'dzire', name: 'Swift Dzire', rate: 11, image: 'https://prayagrajcab.com/assets/images/DZIRE_487x334.png' },
    { id: 'amaze', name: 'Honda Amaze', rate: 15, image: 'https://prayagrajcab.com/assets/images/AMAZE_487x334.png' },
    { id: 'honda-city', name: 'Honda City', rate: 20, image: 'https://prayagrajcab.com/assets/images/HONDA-CITY_487x334.png' },
    { id: 'crysta', name: 'Innova Crysta', rate: 17, image: 'https://prayagrajcab.com/assets/images/INOVA_CRYSTA-487x334.png' },
    { id: 'innova', name: 'Toyota Innova', rate: 15, image: 'https://prayagrajcab.com/assets/images/INNOVA-OLD_487x334.png' },
    { id: 'ertiga', name: 'Maruti Ertiga', rate: 14, image: 'https://prayagrajcab.com/assets/images/ERTIGA_487x334.png' },
    { id: 'urbania', name: 'Force Urbania', rate: 30, image: 'https://prayagrajcab.com/assets/images/Urbania_487x334.png' },
    { id: 'traveller', name: 'Tempo Traveller', rate: 25, image: 'https://prayagrajcab.com/assets/images/Traveller_487x334.png' }
  ],
  packages: [
    { id: 'local', name: 'Prayagraj Local Sightseeing', fare: '₹4,000 – ₹8,000' },
    { id: 'varanasi', name: 'Prayagraj → Varanasi', fare: '₹3,500 – ₹12,000' },
    { id: 'triangle', name: 'Triangle Tour', fare: '₹15,500 – ₹30,000' },
    { id: 'ayodhya', name: 'Prayagraj → Ayodhya', fare: '₹7,500 – ₹15,000' },
    { id: 'gaya', name: 'Prayagraj → Gaya', fare: '₹13,500 – ₹32,000' },
    { id: 'lucknow', name: 'Prayagraj → Lucknow', fare: '₹8,000 – ₹17,000' },
    { id: 'airport', name: 'Airport Pickup / Drop', fare: '₹800 – ₹2,500' }
  ],
  routeFares: [
    { id: 'airport', name: 'Airport Pickup / Drop', fares: { dzire: 800, amaze: 1000, 'honda-city': 1200, crysta: 1500, ertiga: 1200, innova: 1300, urbania: 2000, traveller: 1800 } },
    { id: 'local', name: 'Prayagraj Local Sightseeing', fares: { dzire: 4000, amaze: 5000, 'honda-city': 6000, crysta: 7000, ertiga: 5500, innova: 6000, urbania: 10000, traveller: 8000 } },
    { id: 'varanasi', name: 'Prayagraj → Varanasi', fares: { dzire: 3500, amaze: 4500, 'honda-city': 5500, crysta: 7000, ertiga: 5500, innova: 6000, urbania: 18000, traveller: 14000 } },
    { id: 'triangle', name: 'Triangle Tour', fares: { dzire: 15500, amaze: 18000, 'honda-city': 22000, crysta: 26000, ertiga: 20000, innova: 22000, urbania: 45000, traveller: 35000 } },
    { id: 'ayodhya', name: 'Prayagraj → Ayodhya', fares: { dzire: 7500, amaze: 9500, 'honda-city': 11500, crysta: 13500, ertiga: 10500, innova: 11500, urbania: 25000, traveller: 20000 } },
    { id: 'gaya', name: 'Prayagraj → Gaya & Bodhgaya', fares: { dzire: 13500, amaze: 16500, 'honda-city': 20000, crysta: 25000, ertiga: 19000, innova: 21000, urbania: 48000, traveller: 38000 } },
    { id: 'lucknow', name: 'Prayagraj → Lucknow', fares: { dzire: 8000, amaze: 10000, 'honda-city': 12000, crysta: 15000, ertiga: 11500, innova: 12500, urbania: 28000, traveller: 22000 } }
  ],
  posts: [],
  postsManaged: false
};

export function normalizeContent(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Content must be an object.');
  const list = (items, label) => {
    if (!Array.isArray(items)) throw new Error(`${label} must be a list.`);
    return items;
  };
  const clean = (items, label, fields) => list(items, label).map((item, index) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) throw new Error(`${label} item ${index + 1} is invalid.`);
    const next = {};
    fields.forEach(field => {
      const raw = item[field];
      if (typeof raw !== 'string' && typeof raw !== 'number') throw new Error(`${label} item ${index + 1} needs ${field}.`);
      const text = String(raw).trim();
      if (!text || text.length > 5000) throw new Error(`${label} item ${index + 1} has an invalid ${field}.`);
      next[field] = text;
    });
    next.id = String(item.id || `${label}-${index + 1}`).trim().toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 80);
    if (label === 'vehicles') {
      const rate = Number(item.rate);
      if (!Number.isFinite(rate) || rate < 0 || rate > 100000) throw new Error(`Vehicle ${index + 1} rate is invalid.`);
      next.rate = rate;
      try { const image = new URL(next.image); if (!['http:', 'https:'].includes(image.protocol)) throw new Error(); }
      catch { throw new Error(`Vehicle ${index + 1} image must be an http or https URL.`); }
    }
    return next;
  });
  const vehicles = clean(value.vehicles, 'vehicles', ['name', 'image']);
  const packages = clean(value.packages, 'packages', ['name', 'fare']);
  const routeFares = list(value.routeFares, 'routeFares').map(route => {
    const id = String(route?.id || '').trim();
    if (!/^(airport|local|varanasi|triangle|ayodhya|gaya|lucknow)$/.test(id)) throw new Error('A route fare has an unknown route ID.');
    const fares = {};
    vehicles.forEach(vehicle => {
      const amount = Number(route.fares?.[vehicle.id]);
      if (!Number.isFinite(amount) || amount < 0 || amount > 10000000) throw new Error(`Enter a valid ${vehicle.name} fare for ${id}.`);
      fares[vehicle.id] = amount;
    });
    return { id, name: String(route.name || id).slice(0, 120), fares };
  });
  const posts = list(value.posts, 'posts').map((post, index) => {
    if (!post || typeof post !== 'object' || Array.isArray(post)) throw new Error(`Post ${index + 1} is invalid.`);
    const title = String(post.title || '').trim();
    const content = String(post.content || '').trim();
    const date = String(post.date || '').trim();
    if (!title || !content || !date) throw new Error(`Post ${index + 1} needs a title, date, and content.`);
    let image = String(post.image || '').trim();
    if (image) {
      try { const parsed = new URL(image); if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error(); }
      catch { throw new Error(`Post ${index + 1} image must be an http or https URL.`); }
    }
    const slug = String(post.slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')).slice(0, 120);
    return {
      id: String(post.id || `post-${index + 1}`).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120), title: title.slice(0, 180), slug,
      date, category: String(post.category || 'Travel Tips').replace(/[^\p{L}\p{N} &-]/gu, '').slice(0, 80), image,
      excerpt: String(post.excerpt || content).slice(0, 500), content: content.slice(0, 12000),
      tags: Array.isArray(post.tags) ? post.tags.map(tag => String(tag).replace(/[^\p{L}\p{N} &-]/gu, '').slice(0, 60)).slice(0, 12) : [],
      source: 'manual'
    };
  });
  return { vehicles, packages, routeFares, posts, postsManaged: true };
}
