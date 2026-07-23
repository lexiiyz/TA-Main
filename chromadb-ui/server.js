const express = require("express");
const http = require("http");
const path = require("path");

const app = express();
const PORT = 3001;

app.use(express.json({ limit: "10mb" }));

// Proxy API requests to ChromaDB — MUST be before static middleware
app.use("/api", (req, res) => {
  const chromaHost = process.env.CHROMA_HOST || "chromadb";
  const chromaPort = process.env.CHROMA_PORT || "8000";
  const chromaPath = "/api" + req.url;

  const headers = { ...req.headers, host: `${chromaHost}:${chromaPort}` };
  delete headers["content-length"];

  const bodyStr = ["POST", "PUT", "PATCH"].includes(req.method)
    ? JSON.stringify(req.body)
    : null;

  if (bodyStr) {
    headers["content-length"] = Buffer.byteLength(bodyStr);
    headers["content-type"] = "application/json";
  }

  const options = {
    hostname: chromaHost,
    port: parseInt(chromaPort),
    path: chromaPath,
    method: req.method,
    headers,
  };

  console.log(`Proxy ${req.method} ${chromaPath} -> ${chromaHost}:${chromaPort}`);

  const proxyReq = http.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res);
  });

  proxyReq.on("error", (err) => {
    console.error("Proxy error:", err.message);
    res.status(502).json({ error: "Cannot connect to ChromaDB", details: err.message });
  });

  if (bodyStr) proxyReq.write(bodyStr);
  proxyReq.end();
});

// Static files and SPA fallback
app.use(express.static(path.join(__dirname, "public")));

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`ChromaDB UI running on http://0.0.0.0:${PORT}`);
});
