/**
 * Self-hosted GitHub Profile Visitor Telemetry SVG Endpoint (Vercel + Upstash Redis)
 *
 * Environment Variables (Server-only):
 *   UPSTASH_REDIS_REST_URL   - Upstash Redis REST endpoint URL
 *   UPSTASH_REDIS_REST_TOKEN - Upstash Redis REST bearer token
 *   SEED_VIEWS               - Optional initial count migration (default: "2835")
 *   TELEMETRY_KEY            - Optional Redis key (default: "profile:views:Souvik-Dey-2029")
 */

const DEFAULT_SEED = 2835;
const DEFAULT_KEY = 'profile:views:Souvik-Dey-2029';

function formatCount(num) {
  return Number(num).toLocaleString('en-US');
}

export function renderTelemetrySvg({ count, status = 'ACTIVE' }) {
  const isStandby = status !== 'ACTIVE';
  const displayValue = count !== null && count !== undefined ? formatCount(count) : '---';
  const dotColor = isStandby ? '#FFB800' : '#10B981';
  const statusText = isStandby ? 'SIGNAL: STANDBY' : 'SIGNAL: ACTIVE';
  const statusColor = isStandby ? '#FFB800' : '#3D93FF';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="112" viewBox="0 0 1200 112" role="img" aria-labelledby="vt-title vt-desc">
  <title id="vt-title">Souvik Dey — Visitor Telemetry (${displayValue} Total Profile Views)</title>
  <desc id="vt-desc">Technical visitor telemetry panel displaying total GitHub profile views.</desc>
  <defs>
    <linearGradient id="vt-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#070B16" />
      <stop offset="60%" stop-color="#0B1120" />
      <stop offset="100%" stop-color="#0F172A" />
    </linearGradient>
    <linearGradient id="vt-border" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#247BFF" stop-opacity="0.75" />
      <stop offset="50%" stop-color="#223149" stop-opacity="0.6" />
      <stop offset="100%" stop-color="#FF354F" stop-opacity="0.65" />
    </linearGradient>
    <linearGradient id="vt-scan" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#247BFF" stop-opacity="0" />
      <stop offset="50%" stop-color="#3D93FF" stop-opacity="0.14" />
      <stop offset="100%" stop-color="#247BFF" stop-opacity="0" />
    </linearGradient>
    <pattern id="vt-dots" width="20" height="20" patternUnits="userSpaceOnUse">
      <circle cx="1" cy="1" r="0.7" fill="#99B1DB" opacity="0.12" />
    </pattern>
    <clipPath id="vt-clip">
      <rect x="1" y="1" width="1198" height="110" rx="14" />
    </clipPath>
    <style>
      .mono { font-family: 'JetBrains Mono', 'Consolas', 'Courier New', monospace; }
      .disp { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Arial Black', sans-serif; font-weight: 800; }
    </style>
  </defs>

  <g clip-path="url(#vt-clip)">
    <!-- Deep navy / charcoal base + technical dot grid -->
    <rect x="1" y="1" width="1198" height="110" rx="14" fill="url(#vt-bg)" />
    <rect x="2" y="2" width="1196" height="108" rx="13" fill="url(#vt-dots)" />

    <!-- Restrained scanning beam (animates in direct SVG view, static clean in camo) -->
    <rect x="-120" y="2" width="140" height="108" fill="url(#vt-scan)">
      <animate attributeName="x" from="-140" to="1200" dur="6s" repeatCount="indefinite" />
    </rect>

    <!-- Corner tech brackets -->
    <path d="M 1 20 L 1 1 L 20 1" fill="none" stroke="#247BFF" stroke-width="2" />
    <path d="M 1199 20 L 1199 1 L 1180 1" fill="none" stroke="#FF354F" stroke-width="2" />
    <path d="M 1 92 L 1 111 L 20 111" fill="none" stroke="#247BFF" stroke-width="2" />
    <path d="M 1199 92 L 1199 111 L 1180 111" fill="none" stroke="#FFB800" stroke-width="2" />

    <!-- Left Telemetry Identity & Signal -->
    <text x="36" y="34" font-size="11" fill="#8E9DB9" class="mono" letter-spacing="1.6">SD-2029 // VISITOR TELEMETRY</text>
    <circle cx="42" cy="57" r="4.5" fill="${dotColor}" />
    <text x="56" y="61" font-size="13" font-weight="700" fill="${statusColor}" class="mono" letter-spacing="1.4">${statusText}</text>
    <text x="36" y="86" font-size="10.5" fill="#6E7F9E" class="mono" letter-spacing="1.2">SOURCE: GITHUB PROFILE &#183; CACHE: CAMO-PROXIED</text>

    <!-- Vertical technical divider -->
    <line x1="470" y1="22" x2="470" y2="90" stroke="#223149" stroke-width="1.5" />

    <!-- Center Readout: TOTAL PROFILE VIEWS + Large Count -->
    <rect x="502" y="26" width="4" height="60" rx="2" fill="#FFB800" />
    <text x="520" y="38" font-size="11" fill="#8E9DB9" class="mono" letter-spacing="1.8">TOTAL PROFILE VIEWS</text>
    <text x="520" y="82" font-size="40" fill="#F2F5FF" class="disp" letter-spacing="1.5">${displayValue}</text>

    <!-- Right-side Telemetry Pill + Portfolio Action -->
    <rect x="820" y="34" width="160" height="44" rx="8" fill="#0E1729" stroke="#223149" stroke-width="1.2" />
    <text x="836" y="52" font-size="9.5" fill="#8E9DB9" class="mono" letter-spacing="1.2">PERSISTENCE</text>
    <text x="836" y="68" font-size="11.5" font-weight="700" fill="#FFB800" class="mono" letter-spacing="1">UPSTASH REDIS</text>

    <rect x="1002" y="34" width="162" height="44" rx="8" fill="#122C49" stroke="#247BFF" stroke-width="1.5" />
    <text x="1083" y="61" text-anchor="middle" font-size="12" font-weight="700" fill="#F2F5FF" class="mono" letter-spacing="1.4">PORTFOLIO &#8599;</text>

    <!-- Outer hairline border -->
    <rect x="1" y="1" width="1198" height="110" rx="14" fill="none" stroke="url(#vt-border)" stroke-width="1.5" />
  </g>
</svg>`;
}

async function queryUpstash({ url, token, key, seed, shouldIncrement, fetchImpl = fetch }) {
  const endpoint = url.replace(/\/+$/, '') + '/pipeline';
  const commands = shouldIncrement
    ? [
        ['SETNX', key, String(seed)],
        ['INCR', key],
      ]
    : [
        ['SETNX', key, String(seed)],
        ['GET', key],
      ];

  const response = await fetchImpl(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commands),
  });

  if (!response.ok) {
    throw new Error(`Upstash REST error: HTTP ${response.status}`);
  }

  const data = await response.json();
  if (!Array.isArray(data) || data.length < 2 || data[1]?.error) {
    throw new Error(`Unexpected Upstash response: ${JSON.stringify(data)}`);
  }

  return Number(data[1].result);
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate, max-age=0');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  const seed = Number.parseInt(process.env.SEED_VIEWS || String(DEFAULT_SEED), 10) || DEFAULT_SEED;
  const key = process.env.TELEMETRY_KEY || DEFAULT_KEY;

  const query = req.query || {};
  const previewParam = query.preview === 'true' || query.increment === 'false';
  const isHead = req.method === 'HEAD';
  const shouldIncrement = !previewParam && !isHead;

  if (!redisUrl || !redisToken) {
    const svg = renderTelemetrySvg({ count: seed, status: 'STANDBY' });
    return res.status(200).send(svg);
  }

  try {
    const count = await queryUpstash({
      url: redisUrl,
      token: redisToken,
      key,
      seed,
      shouldIncrement,
    });
    const svg = renderTelemetrySvg({ count, status: 'ACTIVE' });
    return res.status(200).send(svg);
  } catch (err) {
    console.error('Visitor telemetry Redis failure:', err.message);
    const svg = renderTelemetrySvg({ count: null, status: 'STANDBY' });
    return res.status(200).send(svg);
  }
}
