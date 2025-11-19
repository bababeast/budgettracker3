# BudgetOS - Vite React Project (MVP) - FIXED

This version pins Tailwind to ^4.0.0 and sets node engine to >=18 to avoid install errors on Vercel.

## Quick Start (local)
1. unzip the project
2. run `npm install`
3. run `npm run dev`
4. open http://localhost:5173

## Deploy to Vercel
1. Push this repo to GitHub
2. Import project on Vercel (https://vercel.com/new)
3. Vercel auto-detects Vite; use defaults (build: `npm run build`, output: `dist`)
4. If npm install fails on Vercel, set Project > Settings > Node Version to 18+ and redeploy

## WordPress Integration (copy built files into theme)
After running `npm run build`, copy the `dist` contents into your WordPress theme folder (e.g. `wp-content/themes/your-theme/react-app/`) and use the shortcode provided in functions.php to enqueue assets and embed the root div.
