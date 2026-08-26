// core/qris.js

/**
 * Menghitung CRC16 (CRC16-CCITT-FALSE: poly 0x1021, init 0xFFFF)
 */
function toCRC16(str) {
  let crc = 0xffff;
  for (let c = 0; c < str.length; c++) {
    crc ^= str.charCodeAt(c) << 8;
    for (let i = 0; i < 8; i++) {
      if (crc & 0x8000) crc = (crc << 1) ^ 0x1021;
      else crc = crc << 1;
    }
  }
  let hex = (crc & 0xffff).toString(16).toUpperCase();
  return hex.padStart(4, "0");
}

/**
 * Mem-parse TLV (Tag-Length-Value) QRIS standard EMVCo / ASPI
 */
function parseQRIS(qrisStr) {
  if (!qrisStr || typeof qrisStr !== "string") {
    return { valid: false, error: "String QRIS kosong atau tidak valid" };
  }

  const tags = {};
  let i = 0;
  try {
    while (i < qrisStr.length) {
      if (i + 4 > qrisStr.length) break;
      const tag = qrisStr.substring(i, i + 2);
      const len = parseInt(qrisStr.substring(i + 2, i + 4), 10);
      if (isNaN(len)) break;
      const val = qrisStr.substring(i + 4, i + 4 + len);
      tags[tag] = {
        tag,
        length: len,
        value: val,
      };
      i += 4 + len;
    }

    // Ekstrak nama merchant (tag 59), kota (tag 60), kode pos (tag 61), MCC (tag 52), dll.
    const merchantName = tags["59"]?.value || "Merchant";
    const merchantCity = tags["60"]?.value || "Indonesia";
    const postalCode = tags["61"]?.value || "";
    const nmid = tags["26"]?.value || tags["51"]?.value || "";
    const currency = tags["53"]?.value === "360" ? "IDR (Rupiah)" : tags["53"]?.value || "IDR";
    const pointOfInitiation = tags["01"]?.value === "12" ? "Dinamis" : "Statis";

    return {
      valid: true,
      tags,
      info: {
        merchantName,
        merchantCity,
        postalCode,
        currency,
        pointOfInitiation,
        rawLength: qrisStr.length,
      },
    };
  } catch (err) {
    return { valid: false, error: err.message };
  }
}

/**
 * Generate QRIS Dinamis:
 * - Menangani QRIS statis (010211) menjadi dinamis (010212)
 * - Jika sudah memiliki tag 54 (nominal lama), hapus dulu tag 54 tersebut
 * - Sisipkan TAG 54 (nominal baru) sebelum 5802ID
 * - Hitung ulang checksum CRC16
 */
function generateDynamicQR(baseQR, nominal) {
  if (!baseQR) throw new Error("QRIS tidak boleh kosong");
  if (!nominal || isNaN(nominal) || Number(nominal) <= 0) {
    throw new Error("Nominal harus berupa angka valid lebih dari 0");
  }

  // Format nominal bilangan bulat string (misal: 15000)
  const cleanNominal = String(Math.floor(Number(nominal)));

  // Buang 4 char CRC akhir jika ada
  let cleanQR = baseQR.trim();
  if (cleanQR.slice(-8, -4) === "6304") {
    cleanQR = cleanQR.slice(0, -4);
  } else if (cleanQR.endsWith("6304")) {
    cleanQR = cleanQR.slice(0, -4);
  } else {
    // Standard EMV: tag 63 length 04 di akhir
    const crcPos = cleanQR.lastIndexOf("6304");
    if (crcPos !== -1) {
      cleanQR = cleanQR.substring(0, crcPos + 4);
    }
  }

  // Jika cleanQR masih mengandung 4 digit CRC setelah 6304, bersihkan
  const idx6304 = cleanQR.lastIndexOf("6304");
  if (idx6304 !== -1 && cleanQR.length > idx6304 + 4) {
    cleanQR = cleanQR.substring(0, idx6304 + 4);
  }

  // Hapus Tag 54 lama jika ada (Format: 54 + 2 digit panjang + nilai)
  // Tag 54 berada sebelum tag 5802ID
  let withoutOld54 = cleanQR;
  const tag54Regex = /54\d{2}\d+?(?=5802ID)/;
  withoutOld54 = withoutOld54.replace(tag54Regex, "");

  // Ubah tipe inisiasi ke dinamis (010211 -> 010212)
  let dynamicQR = withoutOld54.replace("010211", "010212");

  // Pisahkan pada 5802ID (Country code: ID)
  const parts = dynamicQR.split("5802ID");
  if (parts.length < 2) {
    throw new Error("QRIS tidak valid (tag standard 5802ID tidak ditemukan)");
  }

  // Buat tag 54 baru (Nominal transaksi)
  const tag54Len = cleanNominal.length.toString().padStart(2, "0");
  const tag54Str = `54${tag54Len}${cleanNominal}`;

  // Rangkai ulang tanpa CRC value
  let qrBeforeCRC = parts[0] + tag54Str + "5802ID" + parts.slice(1).join("5802ID");

  // Pastikan tag 6304 ada di ujung sebelum menghitung CRC
  if (qrBeforeCRC.endsWith("6304")) {
    // oke
  } else {
    const last6304 = qrBeforeCRC.lastIndexOf("6304");
    if (last6304 !== -1) {
      qrBeforeCRC = qrBeforeCRC.substring(0, last6304 + 4);
    } else {
      qrBeforeCRC = qrBeforeCRC + "6304";
    }
  }

  // Hitung CRC16 baru
  const newCRC = toCRC16(qrBeforeCRC);

  return qrBeforeCRC + newCRC;
}

module.exports = {
  toCRC16,
  parseQRIS,
  generateDynamicQR,
};
