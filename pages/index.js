import { useState, useRef, useEffect } from "react";
import jsQR from "jsqr";
import { parseQRIS } from "../core/qris";

export default function Home() {
  const [rawQRIS, setRawQRIS] = useState("");
  const [amount, setAmount] = useState("");
  const [parsedInfo, setParsedInfo] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [toast, setToast] = useState(null);
  const [activeTab, setActiveTab] = useState("qr"); // "qr" | "raw" | "json"
  const [inputMode, setInputMode] = useState("upload"); // "upload" | "manual"

  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  // Toast trigger
  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // Process QR String and update parsed metadata
  const handleQRISInput = (str) => {
    setRawQRIS(str);
    if (str.trim()) {
      const parsed = parseQRIS(str.trim());
      if (parsed.valid) {
        setParsedInfo(parsed.info);
      } else {
        setParsedInfo(null);
      }
    } else {
      setParsedInfo(null);
    }
  };

  // Decode Image QR using Canvas & jsQR
  const processImageFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Harap pilih file gambar (PNG, JPG, JPEG, WEBP)", "error");
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current || document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        try {
          const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const qr = jsQR(imgData.data, canvas.width, canvas.height);

          if (!qr || !qr.data) {
            showToast("QR Code tidak terdeteksi. Pastikan gambar jelas.", "error");
            return;
          }

          handleQRISInput(qr.data);
          showToast("QRIS berhasil diekstrak dari gambar!");
        } catch (err) {
          showToast("Gagal membaca gambar QR: " + err.message, "error");
        }
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    processImageFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    processImageFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  // Generate dynamic QRIS
  const handleGenerate = async () => {
    if (!rawQRIS.trim()) {
      showToast("Silakan masukkan atau upload QRIS terlebih dahulu", "error");
      return;
    }
    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      showToast("Nominal pembayaran harus diisi dengan angka valid (> 0)", "error");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ qris_raw: rawQRIS.trim(), amount: parseInt(amount, 10) }),
      });

      const json = await res.json();
      if (json.status) {
        setResult(json.data);
        showToast("QRIS Dinamis berhasil dibuat!");
      } else {
        showToast(json.error || "Gagal membuat QRIS", "error");
      }
    } catch (err) {
      showToast("Terjadi kesalahan jaringan: " + err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  // Copy to clipboard helper
  const copyToClipboard = (text, label = "Teks") => {
    navigator.clipboard.writeText(text);
    showToast(`${label} berhasil disalin ke clipboard!`);
  };

  // Download QR as PNG
  const downloadQR = () => {
    if (!result?.qr_png) return;
    const link = document.createElement("a");
    link.href = result.qr_png;
    link.download = `QRIS-${result.merchant_name || "Payment"}-Rp${amount}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("QRIS PNG berhasil diunduh!");
  };

  // Preset quick amounts
  const presetAmounts = [10000, 25000, 50000, 100000, 150000, 250000, 500000];

  return (
    <div>
      <canvas ref={canvasRef} style={{ display: "none" }} />

      {/* TOAST CONTAINER */}
      {toast && (
        <div className="toast-wrapper">
          <div className="toast-item">
            {toast.type === "success" ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--danger)" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
            )}
            <span style={{ fontSize: "0.9rem", fontWeight: 600 }}>{toast.message}</span>
          </div>
        </div>
      )}

      {/* HERO SECTION */}
      <div style={{ textAlign: "center", marginBottom: "3rem" }}>
        <div className="hero-badge">
          <span className="pulse-dot"></span>
          <span>Standard EMVCo &amp; ASPI QRIS Valid</span>
        </div>
        <h1 className="hero-title">
          Ubah QRIS Statis Menjadi <span className="brand-text-highlight">QRIS Dinamis</span>
        </h1>
        <p className="hero-description">
          Buat QR code pembayaran instan dengan nominal otomatis. Cocok untuk integrasi kasir, website e-commerce, invoice, dan bot pembayaran otomatis di Indonesia.
        </p>
      </div>

      {/* MAIN GENERATOR INTERFACE */}
      <div className="grid-2" style={{ alignItems: "start" }}>
        {/* LEFT COLUMN: INPUT / GENERATOR FORM */}
        <div className="glass-card" style={{ padding: "2rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
            <h2 style={{ fontSize: "1.25rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <span
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "6px",
                  background: "var(--primary-light)",
                  color: "var(--primary)",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "0.9rem",
                }}
              >
                1
              </span>
              Input Sumber QRIS
            </h2>

            {/* TAB SELECTOR: UPLOAD OR MANUAL */}
            <div style={{ display: "flex", background: "var(--bg-subtle)", borderRadius: "8px", padding: "3px" }}>
              <button
                onClick={() => setInputMode("upload")}
                style={{
                  padding: "0.3rem 0.75rem",
                  fontSize: "0.78rem",
                  fontWeight: 600,
                  border: "none",
                  borderRadius: "6px",
                  background: inputMode === "upload" ? "var(--bg-surface)" : "transparent",
                  color: inputMode === "upload" ? "var(--primary)" : "var(--text-secondary)",
                  cursor: "pointer",
                  boxShadow: inputMode === "upload" ? "var(--shadow-sm)" : "none",
                }}
              >
                Upload Gambar
              </button>
              <button
                onClick={() => setInputMode("manual")}
                style={{
                  padding: "0.3rem 0.75rem",
                  fontSize: "0.78rem",
                  fontWeight: 600,
                  border: "none",
                  borderRadius: "6px",
                  background: inputMode === "manual" ? "var(--bg-surface)" : "transparent",
                  color: inputMode === "manual" ? "var(--primary)" : "var(--text-secondary)",
                  cursor: "pointer",
                  boxShadow: inputMode === "manual" ? "var(--shadow-sm)" : "none",
                }}
              >
                Paste String QR
              </button>
            </div>
          </div>

          {/* INPUT FORM CONTENT */}
          {inputMode === "upload" ? (
            <div>
              <div
                className={`dropzone-container ${isDragOver ? "is-dragover" : ""}`}
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  style={{ display: "none" }}
                />
                <div className="upload-icon-circle">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                </div>
                <h4 style={{ fontSize: "1.05rem", fontWeight: 700, marginBottom: "0.4rem" }}>
                  Tarik &amp; Letakkan Gambar QRIS di Sini
                </h4>
                <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", margin: 0 }}>
                  Mendukung screenshot JPG, PNG, WEBP dari BCA, Gopay, Dana, OVO, ShopeePay, dll.
                </p>
              </div>
            </div>
          ) : (
            <div>
              <div className="input-label">
                <span>Raw String QRIS (TLV EMVCo)</span>
                <span className="input-label-badge">{rawQRIS.length} Karakter</span>
              </div>
              <textarea
                className="custom-textarea"
                rows={4}
                placeholder="Contoh: 00020101021126600014ID.LINKAJA.WWW01189360000000000000005204..."
                value={rawQRIS}
                onChange={(e) => handleQRISInput(e.target.value)}
                style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}
              />
            </div>
          )}

          {/* DISPLAY EXTRACTED QRIS PREVIEW / METADATA */}
          {rawQRIS && (
            <div style={{ marginTop: "1.5rem" }}>
              <div className="merchant-badge">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <span style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "var(--text-muted)", fontWeight: 700 }}>
                      Informasi Merchant
                    </span>
                    <h4 style={{ fontSize: "1.05rem", fontWeight: 800, color: "var(--primary)", marginTop: "2px" }}>
                      {parsedInfo?.merchantName || "Merchant Terdeteksi"}
                    </h4>
                    <p style={{ fontSize: "0.82rem", margin: 0, color: "var(--text-secondary)" }}>
                      Lokasi: {parsedInfo?.merchantCity || "Indonesia"} • Tipe Asli: {parsedInfo?.pointOfInitiation || "Statis"}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setRawQRIS("");
                      setParsedInfo(null);
                      setResult(null);
                    }}
                    style={{
                      background: "transparent",
                      border: "none",
                      color: "var(--danger)",
                      cursor: "pointer",
                      fontSize: "0.8rem",
                      fontWeight: 600,
                    }}
                  >
                    Reset
                  </button>
                </div>
              </div>

              {/* SECTION 2: AMOUNT INPUT */}
              <div style={{ marginTop: "1.75rem" }}>
                <div className="input-label">
                  <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <span
                      style={{
                        width: "24px",
                        height: "24px",
                        borderRadius: "6px",
                        background: "var(--primary-light)",
                        color: "var(--primary)",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "0.8rem",
                        fontWeight: 700,
                      }}
                    >
                      2
                    </span>
                    Masukkan Nominal Transaksi
                  </span>
                  {amount && !isNaN(amount) && (
                    <span className="input-label-badge" style={{ color: "var(--primary)", fontWeight: 700 }}>
                      Rp {Number(amount).toLocaleString("id-ID")}
                    </span>
                  )}
                </div>

                <div className="input-with-icon">
                  <span className="input-icon-prefix">Rp</span>
                  <input
                    type="number"
                    className="custom-input"
                    placeholder="Contoh: 50000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    min="1"
                  />
                </div>

                {/* QUICK CHIPS */}
                <div className="chip-container">
                  {presetAmounts.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className="amount-chip"
                      onClick={() => setAmount(preset.toString())}
                    >
                      +{preset >= 1000 ? `${preset / 1000}k` : preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* ACTION BUTTON */}
              <div style={{ marginTop: "2rem" }}>
                <button
                  className="btn-primary-action"
                  onClick={handleGenerate}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="spinning">
                        <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                        <path d="M12 2a10 10 0 0 1 10 10" />
                      </svg>
                      Memproses QRIS Dinamis...
                    </>
                  ) : (
                    <>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="m5 12 5 5L20 7" />
                      </svg>
                      Generate QRIS Dinamis
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: RESULT / PREVIEW DISPLAY */}
        <div>
          {result ? (
            <div className="glass-card" style={{ padding: "2rem", textAlign: "center" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
                <span className="status-pill status-pill-200">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                    <circle cx="12" cy="12" r="10" />
                  </svg>
                  Dinamis &amp; Valid
                </span>
                <span style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
                  Nominal Terkunci
                </span>
              </div>

              {/* QR DISPLAY TABS */}
              <div className="custom-tabs" style={{ justifyContent: "center" }}>
                <button
                  className={`tab-btn ${activeTab === "qr" ? "active" : ""}`}
                  onClick={() => setActiveTab("qr")}
                >
                  QR Code Visual
                </button>
                <button
                  className={`tab-btn ${activeTab === "raw" ? "active" : ""}`}
                  onClick={() => setActiveTab("raw")}
                >
                  String RAW
                </button>
                <button
                  className={`tab-btn ${activeTab === "json" ? "active" : ""}`}
                  onClick={() => setActiveTab("json")}
                >
                  Response JSON
                </button>
              </div>

              {activeTab === "qr" && (
                <div>
                  <div className="qr-preview-box" style={{ margin: "1rem auto 1.5rem" }}>
                    <img
                      src={result.qr_png}
                      alt="QRIS Dinamis"
                      style={{ width: "240px", height: "240px", borderRadius: "8px" }}
                    />
                  </div>

                  <div style={{ marginBottom: "1.5rem" }}>
                    <h3 style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--primary)" }}>
                      {result.formatted_amount}
                    </h3>
                    <p style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--text-primary)", margin: "0.2rem 0" }}>
                      {result.merchant_name}
                    </p>
                    <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", margin: 0 }}>
                      {result.merchant_city} • QRIS Dinamis BI
                    </p>
                  </div>

                  <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
                    <button className="btn-outline-action" onClick={downloadQR}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                      </svg>
                      Unduh PNG
                    </button>
                    <button
                      className="btn-outline-action"
                      onClick={() => copyToClipboard(result.qris_dynamic, "String QRIS")}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                        <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                      </svg>
                      Salin String
                    </button>
                  </div>
                </div>
              )}

              {activeTab === "raw" && (
                <div style={{ textAlign: "left" }}>
                  <div className="code-container">
                    <div className="code-header">
                      <span className="code-title">STRING QRIS DINAMIS</span>
                      <button
                        className="code-copy-btn"
                        onClick={() => copyToClipboard(result.qris_dynamic, "String RAW")}
                      >
                        Salin
                      </button>
                    </div>
                    <pre className="code-body" style={{ whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
                      {result.qris_dynamic}
                    </pre>
                  </div>
                </div>
              )}

              {activeTab === "json" && (
                <div style={{ textAlign: "left" }}>
                  <div className="code-container">
                    <div className="code-header">
                      <span className="code-title">API RESPONSE</span>
                      <button
                        className="code-copy-btn"
                        onClick={() => copyToClipboard(JSON.stringify(result, null, 2), "JSON Response")}
                      >
                        Salin
                      </button>
                    </div>
                    <pre className="code-body" style={{ fontSize: "0.8rem" }}>
                      {JSON.stringify(result, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* EMPTY STATE CARD */
            <div
              className="glass-card"
              style={{
                padding: "3.5rem 2rem",
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "420px",
              }}
            >
              <div
                style={{
                  width: "80px",
                  height: "80px",
                  borderRadius: "50%",
                  background: "var(--bg-subtle)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--text-muted)",
                  marginBottom: "1.5rem",
                }}
              >
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect width="18" height="18" x="3" y="3" rx="2" />
                  <path d="M7 7h.01M17 7h.01M7 17h.01M17 17h.01M7 12h10M12 7v10" />
                </svg>
              </div>
              <h3 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "0.5rem" }}>
                Preview QRIS Dinamis
              </h3>
              <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", maxWidth: "340px" }}>
                Upload gambar QRIS atau masukkan string QRIS dan tentukan nominal di sisi kiri untuk memunculkan QRIS siap scan.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* FEATURE HIGHLIGHTS */}
      <div style={{ marginTop: "4.5rem" }}>
        <h2 style={{ textAlign: "center", fontSize: "1.75rem", fontWeight: 800, marginBottom: "2.5rem" }}>
          Mengapa Menggunakan <span className="brand-text-highlight">QRISin</span>?
        </h2>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.5rem" }}>
          <div className="glass-card" style={{ padding: "1.75rem" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                background: "var(--primary-light)",
                color: "var(--primary)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: "1.25rem",
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
              </svg>
            </div>
            <h3 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "0.5rem" }}>
              100% Aman &amp; Privat
            </h3>
            <p style={{ fontSize: "0.9rem", margin: 0 }}>
              Semua proses decode dan pembuatan nominal dilakukan langsung tanpa menyimpan gambar, rekening, ataupun data sensitif QRIS Anda ke database.
            </p>
          </div>

          <div className="glass-card" style={{ padding: "1.75rem" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                background: "var(--primary-light)",
                color: "var(--primary)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: "1.25rem",
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m13 2-2 2.5h3L11 11l8-4-4 13 3-2-2-6" />
              </svg>
            </div>
            <h3 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "0.5rem" }}>
              Standar CRC16 EMVCo
            </h3>
            <p style={{ fontSize: "0.9rem", margin: 0 }}>
              Algoritma perhitungan CRC16-CCITT-FALSE presisi sesuai spesifikasi Bank Indonesia (ASPI), menjamin QR dapat discan di semua aplikasi bank &amp; e-wallet.
            </p>
          </div>

          <div className="glass-card" style={{ padding: "1.75rem" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                background: "var(--primary-light)",
                color: "var(--primary)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: "1.25rem",
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
              </svg>
            </div>
            <h3 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "0.5rem" }}>
              API Siap Pakai
            </h3>
            <p style={{ fontSize: "0.9rem", margin: 0 }}>
              Dilengkapi REST API endpoint berkecepatan tinggi dengan response base64 PNG &amp; SVG untuk integrasi mudah di NodeJS, Python, PHP, Telegram Bot, dll.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
