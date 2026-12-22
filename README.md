# vibr-fe

Frontend React TS untuk testing fitur social OAuth + upload + schedule yang ada di `vibr-social-oauth` staging folder (dan akan diintegrasikan ke `vibr-api`).

Struktur disamakan dengan contoh zip `mcp_canva_reactTs-main` (Vite + React 19 + Tailwind 4 + react-router 8 + axios).

## Setup

```powershell
cd "D:\Semester 5\Capstone-Framework\vibr-fe"
npm install
copy .env.example .env.local
# edit .env.local: isi VITE_API_URL (contoh: http://localhost:3000/api)
npm run dev
```

Buka `http://localhost:5173`.

## Alur testing

1. **Register / Login** — pakai akun di backend vibr-api.
2. **Pilih / buat brand** — `BrandSelectPage` manggil `POST /brands` dan `GET /brands`.
3. **Connect social** — di `ConnectionsPage` (`/brand/:brandId/connections`), tekan "Connect Facebook / Instagram / Threads". Browser akan diarahkan ke OAuth provider; setelah authorize backend redirect balik ke page ini dengan `?status=ok`.
4. **Create schedule** — di `CreateSchedulePage` (`/brand/:brandId/schedule`), pilih file → upload via presigned URL → pilih akun terhubung → set jadwal → Schedule.

## Struktur

```
src/
├── App.tsx              ← routing
├── main.tsx             ← entry
├── auth/
│   ├── AuthContext.tsx  ← context + hook useAuth
│   ├── AuthProvider.tsx ← state login/logout, cache user di localStorage
│   └── ProtectedRoute.tsx
├── pages/
│   ├── LoginPage.tsx            ← dari zip, tanpa perubahan
│   ├── RegisterPage.tsx         ← dari zip, tanpa perubahan
│   ├── BrandSelectPage.tsx      ← pilih / buat brand
│   ├── ConnectionsPage.tsx      ← connect FB / IG / Threads
│   └── CreateSchedulePage.tsx   ← upload + schedule
├── services/
│   ├── api.ts                   ← axios instance (+ interceptor Bearer)
│   ├── auth.service.ts
│   ├── brands.service.ts
│   ├── social-oauth.service.ts
│   ├── social-accounts.service.ts
│   ├── storage.service.ts       ← upload-intent + PUT
│   ├── media.service.ts         ← register metadata
│   └── schedules.service.ts
└── types/
    ├── auth.types.ts
    ├── brand.types.ts
    └── social.types.ts
```

## Catatan penting

- **vibr-api belum punya endpoint social OAuth / storage / dsb.** Fitur-fitur ini masih di staging folder `D:\Semester 5\Capstone-Framework\vibr-social-oauth`. FE ini akan error sampai staging folder diintegrasikan ke vibr-api.
- **`/auth/me` tidak ada di vibr-api**, jadi `AuthProvider` cache user di `localStorage['vibr.user']` saat login — bukan fetch ulang tiap reload.
- **Callback OAuth**: backend redirect ke `FRONTEND_URL/brand/:brandId/connections?status=ok&platform=...&count=N`. Pastikan `FRONTEND_URL` di backend diset ke origin FE ini (`http://localhost:5173` by default).
- **CORS**: vibr-api harus mengizinkan origin FE. Kalau belum, tambahkan `app.enableCors({ origin: 'http://localhost:5173', credentials: true })` di `main.ts` backend.
- **Storage CORS**: bucket S3/R2/MinIO harus mengizinkan PUT dari origin FE (lihat README vibr-social-oauth § "Integrasi PR #4").

## Tidak termasuk (sengaja)

- SSR / SEO — murni SPA testing tool.
- Error boundary global — error ditangkap per page.
- State management (Redux/Zustand) — pakai React state biasa.
- UI library — Tailwind utility classes mentah, ikut gaya zip.
