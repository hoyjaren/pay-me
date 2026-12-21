# Pay Jaren

A fast, static payment QR page for sharing **MariBank**, **GCash**, and **Maya** InstaPay QR codes from a single link.

## Features
- Instant tab switcher with deep-link URLs (`#maribank`, `#gcash`, `#maya`)
- Crisp vector QR codes on screen + high-contrast `1024×1024` black-on-white PNG downloads for banking app gallery uploads
- Direct-link copy button for sharing a specific bank/e-wallet
- Dark & Light theme toggle + subtle 3D card tilt (respects `prefers-reduced-motion`)
- Zero build step — ready for **Vercel** or **GitHub Pages**

## Local Preview
Run any static server in the project root:
```bash
npx serve .
```

## Deploy to Vercel (Recommended — Fastest)
1. Push this folder to a GitHub repository.
2. Go to [vercel.com/new](https://vercel.com/new), import your repo, keep **Framework Preset: Other**, and click **Deploy**.
   - Or deploy directly from your terminal: `npx vercel --prod`

## Deploy to GitHub Pages
1. Push this repo to GitHub (`main` or `master` branch).
2. Open your repo **Settings → Pages → Build and deployment → Source**, and choose **GitHub Actions**.
3. The included workflow (`.github/workflows/deploy-pages.yml`) will automatically publish the site on every push.

## Adding or Updating a Bank
1. Add `<id>-mask.svg` and `<id>.png` inside `qr/`.
2. Add or edit the bank entry in `banks.json` (bump `"version"` to bust browser cache).
