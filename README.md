# Todo API

Backend Express untuk aplikasi todo. API ini menyediakan:

- register dan login dengan JWT;
- response auth yang kompatibel dengan client yang sudah ada;
- CRUD todo yang terisolasi per user;
- Swagger UI untuk demo dan testing;
- PostgreSQL melalui Neon, siap dipakai di Vercel.

Repository ini adalah backend mandiri. Jalankan semua perintah dari root
repository.

## Kontrak client yang dipertahankan

Request register tidak berubah:

```json
{
  "name": "Demo User",
  "npm": "2312345678",
  "email": "demo@example.com",
  "password": "rahasia123"
}
```

Request login tidak berubah:

```json
{
  "email": "demo@example.com",
  "password": "rahasia123"
}
```

Response register dan login tetap memiliki:

```json
{
  "success": true,
  "message": "Login successful",
  "token": "jwt...",
  "user": {
    "id": 1,
    "name": "Demo User",
    "email": "demo@example.com",
    "npm": "2312345678"
  },
  "profile": {
    "name": "Demo User",
    "campus": "Kampus Demo",
    "status": "active",
    "badge": "Starter",
    "points": 0,
    "idr_equivalent": 0,
    "tier": "Bronze",
    "co2_saved_kg": 0,
    "total_waste_kg": 0,
    "deposit_count": 0
  }
}
```

Login menambahkan `badge` pada object `user`, sesuai
kontrak response login. Field tambahan profile memakai nilai demo awal dan
tidak mengubah request model.

Todo memakai field yang sama dengan `TaskItem`:

```json
{
  "id": 1,
  "title": "Learning Programming by 12PM",
  "isCompleted": 0,
  "priority": 1
}
```

`isCompleted` pada response sengaja dikirim sebagai `0` atau `1` agar tetap
kompatibel dengan client yang menggunakan representasi integer. Request
menerima `false`/`true` maupun `0`/`1`.

## Menjalankan lokal

Prasyarat:

- Node.js 20 atau lebih baru;
- project PostgreSQL (Neon direkomendasikan);
- connection string database.

```bash
cp .env.example .env
npm install
```

Isi `.env`:

```env
DATABASE_URL=postgresql://...
JWT_SECRET=ganti-dengan-random-secret-minimal-32-karakter
JWT_EXPIRES_IN=7d
CORS_ORIGIN=*
PORT=3000
```

Buat tabel sekali:

```bash
npm run db:migrate
npm run db:seed
```

`db:seed` membuat akun demo idempoten untuk dipakai dari Swagger:

```text
email:    demo@example.com
password: DemoPass123!
```

Jalankan server:

```bash
npm run dev
```

URL lokal:

- API info: <http://localhost:3000/>
- Health: <http://localhost:3000/health>
- Swagger UI: <http://localhost:3000/api-docs>
- OpenAPI JSON: <http://localhost:3000/api-docs.json>

Di Swagger, jalankan `POST /api/v1/auth/login` dengan akun demo. Salin
`token` dari response, klik tombol **Authorize**, lalu tempel token tersebut
di dialog `bearerAuth`. Setelah itu endpoint todo yang memiliki ikon gembok
bisa langsung dicoba dari Swagger.

## Endpoint

### Auth

```text
POST /api/v1/auth/register
POST /api/v1/auth/login
GET  /api/v1/auth/me
```

`/me` membutuhkan header:

```text
Authorization: Bearer <token>
```

### Todo

Semua endpoint todo membutuhkan Bearer token:

```text
GET    /api/v1/todos
GET    /api/v1/todos/:id
POST   /api/v1/todos
PATCH  /api/v1/todos/:id
PUT    /api/v1/todos/:id
DELETE /api/v1/todos/:id
```

Create:

```json
{
  "title": "Learn how to cook by 1PM",
  "isCompleted": false,
  "priority": 2
}
```

List bisa difilter:

```text
GET /api/v1/todos?status=active
GET /api/v1/todos?status=completed
GET /api/v1/todos?q=cook
```

## Neon

Neon diperlukan untuk menyimpan data secara persisten ketika API berjalan di
Vercel. Secara teknis database PostgreSQL lain juga bisa dipakai jika
`DATABASE_URL` kompatibel, tetapi contoh ini memakai driver
`@neondatabase/serverless`.

Langkahnya:

1. Buat project/database di Neon.
2. Salin connection string dari tombol **Connect**.
3. Gunakan connection string pooled untuk API serverless.
4. Masukkan ke `.env` lokal dan environment variable Vercel.
5. Jalankan `npm run db:migrate` satu kali terhadap database tersebut.

## Deploy ke Vercel

Vercel mendeteksi Express dari default export `index.js`. Karena repository ini
berisi backend di root, biarkan **Root Directory** kosong atau gunakan `.`.

```text
Root Directory: .
```

Tambahkan environment variables berikut pada Development, Preview, dan
Production sesuai kebutuhan:

```text
DATABASE_URL
JWT_SECRET
JWT_EXPIRES_IN
CORS_ORIGIN
```

Setelah itu deploy dari root repository:

```bash
npx vercel
npx vercel --prod
```

Migration database tetap dijalankan satu kali secara terkontrol sebelum
traffic production masuk; jangan menjalankan migration pada setiap request
serverless.

## Menghubungkan client

Gunakan URL deployment Vercel sebagai base URL, misalnya:

```dart
const apiBaseUrl = 'https://todo-backend.vercel.app';
```

Kemudian endpoint auth menjadi:

```text
${apiBaseUrl}/api/v1/auth/login
${apiBaseUrl}/api/v1/auth/register
```

Simpan `token` dari response, lalu kirimkan sebagai:

```text
Authorization: Bearer <token>
```

Untuk todo, response item bisa langsung dipetakan ke model todo client setelah
mengambil `response.data`.

## Quality checks

```bash
npm run lint
npm test
npm run check
```

Test memakai repository in-memory untuk memverifikasi auth contract, JWT
protection, user isolation, todo CRUD, validation, dan endpoint Swagger tanpa
memerlukan secret Neon di mesin development.
