# 📝 Smart Todo App

Todo list cerdas: setiap todo yang kamu tulis langsung **dianalisa AI NVIDIA** — diberi kategori, prioritas, dan saran cara mengerjakannya.

## Cara Jalankan

```bash
npm install
npm start
```

Buka browser: **http://localhost:3000**

## Syarat AI Aktif

`NVIDIA_API_KEY` harus ter-set di terminal sebelum `npm start`:

```bash
export NVIDIA_API_KEY=nvapi-xxxx   # kalau belum, ambil dari https://build.nvidia.com
npm start
```

Tanpa API key, aplikasi tetap jalan — hanya saja kategori/prioritas memakai nilai default (Umum/Medium).

## Endpoint

| Method | Alamat | Fungsi |
|--------|--------|--------|
| GET | `/api/todos` | Ambil semua todo |
| POST | `/api/todos` | Tambah todo (dianalisa AI) |
| PATCH | `/api/todos/:id` | Centang/batal selesai |
| DELETE | `/api/todos/:id` | Hapus todo |
| GET | `/api/health` | Cek status server & AI |

## Teknologi

- **Express** — server web Node.js
- **node:sqlite** — database bawaan Node.js (file `todos.db`), tanpa install tambahan
- **NVIDIA NIM** — model `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning`
