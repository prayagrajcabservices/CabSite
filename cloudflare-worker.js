/**
 * ================================================================
 * PRAYAGRAJ CAB — Cloudflare Worker: GBP → Blog Auto-Sync
 * ================================================================
 *
 * WHAT THIS DOES:
 * This Worker fetches your Google Business Profile (GBP) posts
 * via the Google My Business API and serves them as JSON
 * at: https://your-worker.your-subdomain.workers.dev/blog-posts
 *
 * Your blog.html fetches from this Worker URL instead of the
 * static blog-posts.json — so every GBP post you publish
 * automatically appears on your blog page within minutes.
 *
 * ================================================================
 * SETUP INSTRUCTIONS (one-time, ~15 minutes):
 * ================================================================
 *
 * STEP 1 — Create a Google Cloud Project:
 *   1. Go to https://console.cloud.google.com
 *   2. Create a new project (e.g. "PrayagrajCab")
 *   3. Enable "My Business Business Information API"
 *   4. Enable "My Business Q&A API"
 *
 * STEP 2 — Create OAuth 2.0 credentials:
 *   1. Go to APIs & Services → Credentials
 *   2. Create "OAuth 2.0 Client ID" (Web Application type)
 *   3. Note your CLIENT_ID and CLIENT_SECRET
 *
 * STEP 3 — Get your Refresh Token (one-time):
 *   1. Visit OAuth Playground: https://developers.google.com/oauthplayground
 *   2. Authorize: https://www.googleapis.com/auth/business.manage
 *   3. Exchange auth code for tokens
 *   4. Copy your REFRESH_TOKEN
 *
 * STEP 4 — Get your Account & Location ID:
 *   1. Make a GET request to:
 *      https://mybusinessaccountmanagement.googleapis.com/v1/accounts
 *   2. Note your account ID (format: accounts/XXXXXXXXXX)
 *   3. Then GET: https://mybusinessbusinessinformation.googleapis.com/v1/{account}/locations
 *   4. Note your location ID
 *
 * STEP 5 — Deploy this Worker:
 *   1. Install Wrangler: npm install -g wrangler
 *   2. wrangler login
 *   3. Save this file as worker.js in your project
 *   4. Set secrets (never put them in code):
 *      wrangler secret put GBP_CLIENT_ID
 *      wrangler secret put GBP_CLIENT_SECRET
 *      wrangler secret put GBP_REFRESH_TOKEN
 *      wrangler secret put GBP_ACCOUNT_ID    (e.g. accounts/123456789)
 *      wrangler secret put GBP_LOCATION_ID   (e.g. locations/987654321)
 *   5. wrangler deploy
 *
 * STEP 6 — Update blog.html:
 *   Change the BLOG_DATA_URL constant from:
 *     'blog-posts.json'
 *   To:
 *     'https://prayagrajcab-blog.YOUR-SUBDOMAIN.workers.dev/blog-posts'
 *
 * ================================================================
 */

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': 'https://prayagrajcab.com',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type': 'application/json',
  'Cache-Control': 'public, max-age=1800', // Cache 30 mins
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: CORS_HEADERS });
    }

    // Route: GET /blog-posts
    if (url.pathname === '/blog-posts' && request.method === 'GET') {
      try {
        const posts = await fetchGBPPosts(env);
        return new Response(JSON.stringify(posts), { headers: CORS_HEADERS });
      } catch (err) {
        console.error('GBP fetch failed:', err.message);
        // Fallback to static JSON if GBP fails
        return Response.redirect('https://prayagrajcab.com/blog-posts.json', 302);
      }
    }

    return new Response('Not found', { status: 404 });
  }
};

/**
 * Get a fresh Google OAuth access token using the refresh token
 */
async function getAccessToken(env) {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id:     env.GBP_CLIENT_ID,
      client_secret: env.GBP_CLIENT_SECRET,
      refresh_token: env.GBP_REFRESH_TOKEN,
      grant_type:    'refresh_token',
    }),
  });
  const data = await res.json();
  if (!data.access_token) throw new Error('Token refresh failed: ' + JSON.stringify(data));
  return data.access_token;
}

/**
 * Fetch local posts from Google Business Profile
 * Transforms them into the blog-posts.json format
 */
async function fetchGBPPosts(env) {
  const token = await getAccessToken(env);
  const locationName = `${env.GBP_ACCOUNT_ID}/${env.GBP_LOCATION_ID}`;

  const res = await fetch(
    `https://mybusiness.googleapis.com/v4/${locationName}/localPosts?pageSize=20`,
    { headers: { Authorization: `Bearer ${token}` } }
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`GBP API error ${res.status}: ${err}`);
  }

  const data = await res.json();
  const posts = data.localPosts || [];

  return posts
    .filter(post => post.state === 'LIVE')  // Only published posts
    .map((post, index) => transformGBPPost(post, index));
}

/**
 * Transform a raw GBP post into blog card format
 */
function transformGBPPost(post, index) {
  // Extract text
  const summary = post.summary || '';
  const title   = extractTitle(summary) || `Prayagraj Cab Update ${index + 1}`;
  const excerpt = summary.length > 200 ? summary.substring(0, 200) + '...' : summary;

  // Extract image
  let image = 'https://prayagrajcab.com/assets/images/Main-1920x766.webp'; // default
  if (post.media && post.media.length > 0) {
    const photo = post.media.find(m => m.mediaFormat === 'PHOTO');
    if (photo && photo.googleUrl) image = photo.googleUrl;
  }

  // Parse date
  const rawDate = post.createTime || new Date().toISOString();
  const dateObj  = new Date(rawDate);
  const dateStr  = dateObj.toISOString().split('T')[0];

  // Detect category from content
  const category = detectCategory(summary);

  // Generate slug
  const slug = title.toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .substring(0, 60);

  // Extract tags from summary words
  const tags = extractTags(summary);

  // Call-to-action URL from GBP post
  const ctaUrl = post.callToAction?.url || 'https://prayagrajcab.com/booking.html';

  return {
    id:       post.name || `gbp-${index}`,
    title,
    slug,
    date:     dateStr,
    category,
    image,
    excerpt,
    content:  summary,
    tags,
    ctaUrl,
    source:   'gbp',  // Mark as auto-synced from GBP
    gbpLink:  post.searchUrl || null,
  };
}

/** Try to pull a title from the first sentence of the post */
function extractTitle(text) {
  if (!text) return null;
  const firstLine = text.split('\n')[0].trim();
  const firstSentence = firstLine.split(/[.!?]/)[0].trim();
  if (firstSentence.length > 10 && firstSentence.length < 120) return firstSentence;
  return firstLine.substring(0, 80);
}

/** Auto-detect blog category from post content */
function detectCategory(text) {
  const t = text.toLowerCase();
  if (t.includes('airport') || t.includes('flight') || t.includes('ixd')) return 'Airport';
  if (t.includes('varanasi') || t.includes('ayodhya') || t.includes('lucknow') || t.includes('gaya')) return 'Route Guide';
  if (t.includes('package') || t.includes('tour') || t.includes('triangle')) return 'Tour Packages';
  if (t.includes('kumbh') || t.includes('mela') || t.includes('sangam') || t.includes('pilgrimage')) return 'Pilgrimage';
  if (t.includes('sightseeing') || t.includes('places') || t.includes('visit')) return 'Sightseeing';
  if (t.includes('offer') || t.includes('discount') || t.includes('deal') || t.includes('price')) return 'Offers';
  return 'Travel Tips';
}

/** Pull keyword tags from content */
function extractTags(text) {
  const keywordMap = {
    'Prayagraj': ['prayagraj', 'allahabad'],
    'Varanasi': ['varanasi', 'kashi', 'banaras'],
    'Ayodhya': ['ayodhya', 'ram janmabhoomi'],
    'Kumbh Mela': ['kumbh', 'mela'],
    'Airport Cab': ['airport', 'ixd'],
    'Outstation': ['outstation', 'one way', 'round trip'],
    'Taxi Service': ['cab', 'taxi', 'ride'],
    'Pilgrimage': ['pilgrimage', 'temple', 'ghat', 'sangam'],
    'Group Travel': ['group', 'tempo traveller', 'urbania'],
  };
  const t = text.toLowerCase();
  return Object.entries(keywordMap)
    .filter(([, keywords]) => keywords.some(kw => t.includes(kw)))
    .map(([tag]) => tag)
    .slice(0, 5);
}

/**
 * ================================================================
 * wrangler.toml (create this file alongside worker.js)
 * ================================================================
 *
 * name = "prayagrajcab-blog"
 * main = "worker.js"
 * compatibility_date = "2024-01-01"
 *
 * [triggers]
 * crons = ["0 * /6 * * *"]   # Auto-refresh every 6 hours
 *
 * ================================================================
 */
