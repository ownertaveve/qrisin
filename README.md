# ⚡ QRISin — Universal Dynamic QRIS Generator & REST API

QRISin adalah platform web modern dan API terbuka untuk mengubah **QRIS Statis** (Bank Indonesia / ASPI) menjadi **QRIS Dinamis** dengan nominal transaksi terkunci otomatis secara realtime.

Mendukung semua bank & e-wallet di Indonesia: **BCA, Mandiri, BRI, BNI, BSI, Bank Jago, CIMB, Seabank, Dana, GoPay, OVO, ShopeePay, LinkAja, AstraPay**, dan lainnya.

---

## ✨ Fitur & Keunggulan

- 🎨 **Modern Design & 2 Mode (Dark / Light)**: Dukungan switch mode otomatis dan disimpan di local storage.
- 📱 **100% Fully Responsive**: Optimal di smartphone, tablet, laptop, hingga layar monitor lebar.
- 🖼️ **Client-side QR Image Decoder**: Decode gambar QRIS langsung di browser tanpa upload data sensitif ke server.
- 🚀 **REST API Lengkap & Terbuka**: Dukungan `POST` dan `GET` request, dilengkapi CORS enabled untuk integrasi mudah di aplikasi lain.
- 🧪 **Interactive API Playground**: Uji coba endpoint langsung dari halaman dokumentasi web.
- 💻 **Multi-language Snippets**: Contoh integrasi cURL, Node.js, Python, PHP, dan Go.
- 🛡️ **Valid EMVCo & ASPI**: Algoritma CRC16-CCITT-FALSE presisi standard nasional QRIS.

---

## 🛠️ Tech Stack

- **Framework**: Next.js (React 18)
- **Styling**: CSS Design System dengan CSS Variables & Dark Mode support
- **QR Engine**: `jsqr` (Decoder gambar QR) & `qrcode` (Generator PNG & SVG)
- **Standard**: EMVCo QR Code Specification / ASPI (Asosiasi Sistem Pembayaran Indonesia)

---

## 🚀 Memulai (Local Development)

1. Clone repositori:
   ```bash
   git clone https://github.com/ownertaveve/qrisin.git
   cd qrisin
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Jalankan development server:
   ```bash
   npm run dev
   ```

4. Buka di browser: `http://localhost:3000`

---

## 📡 Dokumentasi API

### Endpoint: `POST /api/generate`

#### Request Body (JSON)
```json
{
  "qris_raw": "00020101021126600014ID.LINKAJA.WWW01189360000000000000005204581253033605802ID5915Toko Serba Bisa6007Jakarta6105123406304ABCD",
  "amount": 25000
}
```

#### Response (200 OK)
```json
{
  "status": true,
  "code": 200,
  "message": "Berhasil membuat QRIS dinamis",
  "data": {
    "amount": 25000,
    "formatted_amount": "Rp 25.000",
    "merchant_name": "Toko Serba Bisa",
    "merchant_city": "Jakarta",
    "qris_dynamic": "000201010212...5405250005802ID...6304XXXX",
    "qr_png": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
    "qr_svg": "<svg xmlns=...",
    "metadata": {
      "tag_length": 142,
      "type": "DYNAMIC",
      "currency": "IDR"
    }
  }
}
```

---

## 📄 Lisensi

Distributed under the MIT License. Created by [ownertaveve](https://github.com/ownertaveve).
