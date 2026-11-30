# HamrohTaxi — Admin panel

Responsive boshqaruv UI (telefon + kompyuter). Backend: `POST /admin/login` va `Authorization: Bearer …`.

## Ishga tushirish

```bash
cd admin
cp .env.example .env
npm install
npm run dev
```

Brauzer: **http://localhost:5174**

Admin `npm run dev` so‘rovlarni **Render backend**ga yuboradi:
`https://taxi-backend-fyl1.onrender.com` (mini-app bilan bir xil).

Render (va lokal backend) `.env`:

```env
ADMIN_USERNAME=Otabek
ADMIN_PASSWORD=bek2506
ADMIN_API_TOKEN=yol-admin-local-token
CORS_ORIGIN=http://localhost:5173,http://localhost:5174
```

## Bo‘limlar

- Boshqaruv — statistika
- Foydalanuvchilar — qidiruv, tahrirlash, bloklash, o‘chirish
- E’lonlar — filter, yopish / yakunlash
- Talablar — ro‘yxat, o‘chirish