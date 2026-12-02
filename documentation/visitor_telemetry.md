# Visitor Telemetry Architecture & Deployment Guide

## 1. Overview
Self-hosted GitHub Profile Visitor Telemetry powered by **Vercel Serverless Functions** + **Upstash Redis (REST API)**.
- **Backend Directory**: `telemetry/` (`api/views.js`, `vercel.json`, `package.json`, `test_views.js`)
- **Static Fallback SVG**: `assets/visitor-telemetry-fallback.svg` (mirrored in `assets/svg/visitor-telemetry-fallback.svg`)
- **Visual Language**: Deep navy/charcoal (`#070B16`), electric blue (`#247BFF`, `#3D93FF`), warm amber (`#FFB800`), crisp white (`#F2F5FF`), monospace metadata (`SD-2029 // VISITOR TELEMETRY`).

---

## 2. Required Environment Variables (Server-Only)

Configure these in **Vercel Project Settings -> Environment Variables** (never commit real secrets to Git):

| Variable | Required | Description | Example / Default |
| :--- | :--- | :--- | :--- |
| `UPSTASH_REDIS_REST_URL` | Yes | Upstash Redis REST endpoint | `https://<db>.upstash.io` |
| `UPSTASH_REDIS_REST_TOKEN` | Yes | Upstash Redis REST bearer token | `AX...` |
| `SEED_VIEWS` | Optional | Initial count migrated from `komarev.com` (verified `2,835` on 2026-12-02) | `2835` |
| `TELEMETRY_KEY` | Optional | Redis key for persistent counter | `profile:views:Souvik-Dey-2029` |

---

## 3. Initial Count Migration & Duplicate Prevention

- **Atomic Seed Migration**: Every request runs an Upstash Redis `/pipeline` with `["SETNX", key, SEED_VIEWS]` followed by `["INCR", key]` (or `["GET", key]` in preview mode). If the key does not exist yet, it is initialized to `2835` once and incremented to `2836`.
- **Non-Incrementing Previews**: Pass `?increment=false` or `?preview=true` for local/README previews without inflating the count. `HEAD` requests also do not increment.
- **Graceful Failure Handling**: If Upstash is unreachable or credentials are missing, `/api/views` returns HTTP `200` with a `SIGNAL: STANDBY` SVG so GitHub never renders a broken image icon.

---

## 4. GitHub Image Caching Limitations (`camo`)

- GitHub proxies all external README images through `camo.githubusercontent.com`.
- `/api/views` sends strict anti-cache headers:
  - `Content-Type: image/svg+xml; charset=utf-8`
  - `Cache-Control: no-cache, no-store, must-revalidate, max-age=0`
  - `Pragma: no-cache`, `Expires: 0`
- **Important**: Even with `no-cache`, GitHub's `camo` proxy may briefly coalesce or cache rapid consecutive loads. Therefore, this counter reflects backend-recorded proxy fetches rather than sub-second real-time browser analytics, and does not fabricate unique visitor counts or daily charts.

---

## 5. README Integration (After Vercel Deployment)

Once deployed to Vercel (e.g. `https://<your-telemetry-app>.vercel.app`), replace the `komarev.com` badge in `README.md` directly beneath the Hero with:

```html
<p align="center">
  <a href="https://souvikdey.me">
    <img src="https://<your-telemetry-app>.vercel.app/api/views" width="100%" alt="Souvik Dey — Visitor Telemetry" />
  </a>
</p>
```
