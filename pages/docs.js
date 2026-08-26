import { useState } from "react";

export default function Docs() {
  const [selectedLang, setSelectedLang] = useState("curl");
  const [testRaw, setTestRaw] = useState(
    "00020101021126600014ID.LINKAJA.WWW01189360000000000000005204581253033605802ID5915Toko Serba Bisa6007Jakarta6105123406304ABCD"
  );
  const [testAmount, setTestAmount] = useState("25000");
  const [apiResponse, setApiResponse] = useState(null);
  const [loadingTest, setLoadingTest] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);

  const copyText = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const runApiTest = async () => {
    setLoadingTest(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          qris_raw: testRaw,
          amount: parseInt(testAmount, 10),
        }),
      });
      const data = await res.json();
      setApiResponse(data);
    } catch (err) {
      setApiResponse({ status: false, error: err.message });
    } finally {
      setLoadingTest(false);
    }
  };

  const codeSnippets = {
    curl: `curl -X POST https://your-domain.com/api/generate \\
  -H "Content-Type: application/json" \\
  -d '{
    "qris_raw": "00020101021126600014ID.LINKAJA.WWW01189360000000000000005204581253033605802ID5915Toko Serba Bisa6007Jakarta6105123406304ABCD",
    "amount": 25000
  }'`,

    nodejs: `// Menggunakan fetch / axios (Node.js 18+)
const response = await fetch("https://your-domain.com/api/generate", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    qris_raw: "00020101021126600014ID.LINKAJA.WWW...",
    amount: 25000
  })
});

const result = await response.json();
console.log(result.data.qris_dynamic);
console.log(result.data.qr_png); // Base64 data URL siap ditampilkan`,

    python: `import requests

url = "https://your-domain.com/api/generate"
payload = {
    "qris_raw": "00020101021126600014ID.LINKAJA.WWW...",
    "amount": 25000
}

response = requests.post(url, json=payload)
data = response.json()

if data.get("status"):
    print("QRIS Dinamis:", data["data"]["qris_dynamic"])
    print("PNG Base64:", data["data"]["qr_png"])
else:
    print("Error:", data.get("error"))`,

    php: `<?php
$url = "https://your-domain.com/api/generate";
$data = [
    "qris_raw" => "00020101021126600014ID.LINKAJA.WWW...",
    "amount"   => 25000
];

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, ["Content-Type: application/json"]);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));

$response = curl_exec($ch);
curl_close($ch);

$result = json_decode($response, true);
print_r($result);
?>`,

    go: `package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
)

func main() {
	url := "https://your-domain.com/api/generate"
	payload := map[string]interface{}{
		"qris_raw": "00020101021126600014ID.LINKAJA.WWW...",
		"amount":   25000,
	}
	body, _ := json.Marshal(payload)

	req, _ := http.NewRequest("POST", url, bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")

	client := &http.Client{}
	resp, err := client.Do(req)
	if err != nil {
		panic(err)
	}
	defer resp.Body.Close()

	var res map[string]interface{}
	json.NewDecoder(resp.Body).Decode(&res)
	fmt.Println(res)
}`,
  };

  return (
    <div>
      {/* HEADER */}
      <div style={{ textAlign: "center", marginBottom: "3rem" }}>
        <div className="hero-badge">
          <span className="pulse-dot"></span>
          <span>REST API Documentation v1.0</span>
        </div>
        <h1 className="hero-title">
          Dokumentasi <span className="brand-text-highlight">API QRIS Dinamis</span>
        </h1>
        <p className="hero-description">
          Panduan integrasi lengkap, schema data, HTTP request/response, dan Interactive API Playground untuk developer.
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "2.5rem" }}>
        {/* ENDPOINT SPEC CARD */}
        <div className="glass-card" style={{ padding: "2rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.25rem" }}>
            <span className="status-pill status-pill-post">POST</span>
            <span className="status-pill status-pill-get">GET</span>
            <code style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--text-primary)" }}>
              /api/generate
            </code>
          </div>
          <p style={{ fontSize: "0.95rem", color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
            Endpoint utama untuk menyisipkan tag nominal (Tag 54) ke dalam QRIS statis dan menghitung ulang nilai checksum CRC16 secara otomatis.
          </p>

          {/* PARAMETERS TABLE */}
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "1rem" }}>
            Parameter Request
          </h3>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "0.9rem" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid var(--border-subtle)", color: "var(--text-muted)" }}>
                  <th style={{ padding: "0.75rem" }}>Field</th>
                  <th style={{ padding: "0.75rem" }}>Tipe</th>
                  <th style={{ padding: "0.75rem" }}>Wajib</th>
                  <th style={{ padding: "0.75rem" }}>Deskripsi</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                  <td style={{ padding: "0.75rem", fontFamily: "var(--font-mono)", fontWeight: 600, color: "var(--primary)" }}>
                    qris_raw
                  </td>
                  <td style={{ padding: "0.75rem", color: "var(--text-secondary)" }}>string</td>
                  <td style={{ padding: "0.75rem" }}>
                    <span style={{ color: "var(--danger)", fontWeight: 700 }}>Ya</span>
                  </td>
                  <td style={{ padding: "0.75rem", color: "var(--text-secondary)" }}>
                    String QRIS asli (TLV EMVCo) yang didapat dari scan gambar atau database merchant.
                  </td>
                </tr>
                <tr style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                  <td style={{ padding: "0.75rem", fontFamily: "var(--font-mono)", fontWeight: 600, color: "var(--primary)" }}>
                    amount
                  </td>
                  <td style={{ padding: "0.75rem", color: "var(--text-secondary)" }}>number | string</td>
                  <td style={{ padding: "0.75rem" }}>
                    <span style={{ color: "var(--danger)", fontWeight: 700 }}>Ya</span>
                  </td>
                  <td style={{ padding: "0.75rem", color: "var(--text-secondary)" }}>
                    Nominal transaksi dalam Rupiah (bilangan bulat positif, contoh: <code>15000</code>).
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* INTERACTIVE API PLAYGROUND / TESTER */}
        <div className="glass-card" style={{ padding: "2rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap", gap: "0.5rem" }}>
            <div>
              <h2 style={{ fontSize: "1.3rem", fontWeight: 700 }}>⚡ Interactive API Tester</h2>
              <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", margin: 0 }}>
                Uji coba langsung request ke endpoint <code>/api/generate</code> secara realtime.
              </p>
            </div>
            <button
              className="btn-primary-action"
              style={{ width: "auto", padding: "0.6rem 1.25rem", fontSize: "0.9rem" }}
              onClick={runApiTest}
              disabled={loadingTest}
            >
              {loadingTest ? "Mengirim..." : "Kirim Request (Execute)"}
            </button>
          </div>

          <div className="grid-2">
            <div>
              <div className="input-label">
                <span>qris_raw (Payload)</span>
              </div>
              <textarea
                className="custom-textarea"
                rows={4}
                value={testRaw}
                onChange={(e) => setTestRaw(e.target.value)}
                style={{ fontFamily: "var(--font-mono)", fontSize: "0.82rem", marginBottom: "1rem" }}
              />

              <div className="input-label">
                <span>amount (Nominal)</span>
              </div>
              <input
                type="number"
                className="custom-input"
                value={testAmount}
                onChange={(e) => setTestAmount(e.target.value)}
              />
            </div>

            <div>
              <div className="code-container" style={{ height: "100%", display: "flex", flexDirection: "column" }}>
                <div className="code-header">
                  <span className="code-title">RESPONSE OUTPUT</span>
                  {apiResponse && (
                    <span
                      className={`status-pill ${
                        apiResponse.status ? "status-pill-200" : "status-pill-400"
                      }`}
                    >
                      Status: {apiResponse.code || (apiResponse.status ? 200 : 400)}
                    </span>
                  )}
                </div>
                <pre
                  className="code-body"
                  style={{
                    flex: 1,
                    maxHeight: "220px",
                    overflowY: "auto",
                    fontSize: "0.8rem",
                  }}
                >
                  {apiResponse
                    ? JSON.stringify(apiResponse, null, 2)
                    : "// Klik tombol 'Kirim Request' untuk melihat response..."}
                </pre>
              </div>
            </div>
          </div>
        </div>

        {/* CODE EXAMPLES ACROSS LANGUAGES */}
        <div className="glass-card" style={{ padding: "2rem" }}>
          <h2 style={{ fontSize: "1.3rem", fontWeight: 700, marginBottom: "1rem" }}>
            Contoh Kode Integrasi
          </h2>

          <div className="custom-tabs">
            {["curl", "nodejs", "python", "php", "go"].map((lang) => (
              <button
                key={lang}
                className={`tab-btn ${selectedLang === lang ? "active" : ""}`}
                onClick={() => setSelectedLang(lang)}
              >
                {lang.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="code-container">
            <div className="code-header">
              <span className="code-title">{selectedLang.toUpperCase()} EXAMPLE</span>
              <button
                className="code-copy-btn"
                onClick={() => copyText(codeSnippets[selectedLang], "snippet")}
              >
                {copiedKey === "snippet" ? "✓ Disalin!" : "Salin Kode"}
              </button>
            </div>
            <pre className="code-body" style={{ minHeight: "180px" }}>
              {codeSnippets[selectedLang]}
            </pre>
          </div>
        </div>

        {/* RESPONSE SCHEMA & ERROR CODES */}
        <div className="grid-2">
          {/* SUCCESS SCHEMA */}
          <div className="glass-card" style={{ padding: "1.75rem" }}>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "0.75rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <span className="status-pill status-pill-200">200 OK</span>
              Response Sukses
            </h3>
            <div className="code-container">
              <div className="code-header">
                <span className="code-title">application/json</span>
              </div>
              <pre className="code-body" style={{ fontSize: "0.78rem" }}>
{`{
  "status": true,
  "code": 200,
  "message": "Berhasil membuat QRIS dinamis",
  "data": {
    "amount": 25000,
    "formatted_amount": "Rp 25.000",
    "merchant_name": "Toko Serba Bisa",
    "merchant_city": "Jakarta",
    "qris_dynamic": "000201010212...6304ABCD",
    "qr_png": "data:image/png;base64,iVBORw0KGgo...",
    "qr_svg": "<svg xmlns=...",
    "metadata": {
      "tag_length": 142,
      "type": "DYNAMIC",
      "currency": "IDR"
    }
  }
}`}
              </pre>
            </div>
          </div>

          {/* ERROR SCHEMA */}
          <div className="glass-card" style={{ padding: "1.75rem" }}>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "0.75rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <span className="status-pill status-pill-400">400 / 500</span>
              Response Error
            </h3>
            <div className="code-container">
              <div className="code-header">
                <span className="code-title">application/json</span>
              </div>
              <pre className="code-body" style={{ fontSize: "0.78rem" }}>
{`// Contoh Error: Parameter Kosong
{
  "status": false,
  "code": 400,
  "error": "Parameter 'qris_raw' (string QRIS) wajib diisi."
}

// Contoh Error: Format QRIS Tidak Valid
{
  "status": false,
  "code": 500,
  "error": "QRIS tidak valid (tag standard 5802ID tidak ditemukan)"
}`}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
