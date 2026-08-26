// pages/api/generate.js

import QRCode from "qrcode";
import { generateDynamicQR, parseQRIS } from "../../core/qris";

export default async function handler(req, res) {
  // Set CORS headers for developer-friendly API
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  // Allow GET with query params or POST with body
  let qris_raw = "";
  let amount = "";

  if (req.method === "GET") {
    qris_raw = req.query.qris || req.query.qris_raw;
    amount = req.query.amount || req.query.nominal;
  } else if (req.method === "POST") {
    qris_raw = req.body?.qris_raw || req.body?.qris;
    amount = req.body?.amount || req.body?.nominal;
  } else {
    return res.status(405).json({
      status: false,
      code: 405,
      error: "Metode tidak diizinkan. Gunakan POST atau GET.",
    });
  }

  try {
    if (!qris_raw) {
      return res.status(400).json({
        status: false,
        code: 400,
        error: "Parameter 'qris_raw' (string QRIS) wajib diisi.",
      });
    }

    if (!amount) {
      return res.status(400).json({
        status: false,
        code: 400,
        error: "Parameter 'amount' (nominal dalam Rupiah) wajib diisi.",
      });
    }

    const numAmount = parseInt(amount, 10);
    if (isNaN(numAmount) || numAmount <= 0) {
      return res.status(400).json({
        status: false,
        code: 400,
        error: "Nominal harus berupa angka bulat positif (contoh: 25000).",
      });
    }

    const finalQR = generateDynamicQR(qris_raw, numAmount);
    const parsed = parseQRIS(finalQR);

    // Generate high quality QR code data URL (PNG)
    const qr_png = await QRCode.toDataURL(finalQR, {
      errorCorrectionLevel: "M",
      margin: 2,
      width: 400,
      color: {
        dark: "#000000",
        light: "#ffffff",
      },
    });

    // Generate SVG string
    const qr_svg = await QRCode.toString(finalQR, {
      type: "svg",
      errorCorrectionLevel: "M",
      margin: 2,
      width: 400,
    });

    return res.status(200).json({
      status: true,
      code: 200,
      message: "Berhasil membuat QRIS dinamis",
      data: {
        amount: numAmount,
        formatted_amount: `Rp ${numAmount.toLocaleString("id-ID")}`,
        merchant_name: parsed.info?.merchantName || "Merchant",
        merchant_city: parsed.info?.merchantCity || "Indonesia",
        qris_dynamic: finalQR,
        qr_png: qr_png,
        qr_svg: qr_svg,
        metadata: {
          tag_length: finalQR.length,
          type: "DYNAMIC",
          currency: "IDR",
        },
      },
    });
  } catch (err) {
    return res.status(500).json({
      status: false,
      code: 500,
      error: err.message || "Gagal memproses QRIS",
    });
  }
}
