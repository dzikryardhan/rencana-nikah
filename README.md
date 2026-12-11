# OurFuture — Wedding Journey Planner | Helping Couples Grow!

React + TypeScript + Vite + Tailwind. Data tersimpan di browser (localStorage), backup/restore via JSON di menu Pengaturan.

```bash
npm install
npm run dev      # lokal
npm run build    # produksi -> dist/
```

## Deploy ke Cloudflare Pages
Push ke `main` menjalankan `.github/workflows/deploy.yml`. Tambahkan secret repo `CLOUDFLARE_API_TOKEN` (izin Pages:Edit) dan `CLOUDFLARE_ACCOUNT_ID`.
Atau di dashboard Cloudflare: Workers & Pages → Create → Connect to Git → build command `npm run build`, output `dist`.
