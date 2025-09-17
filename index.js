// server.js
const express = require("express");
const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
const { pipeline } = require("stream");
const { promisify } = require("util");
const fetch = global.fetch; // Node 18+ sudah ada fetch

const streamPipeline = promisify(pipeline);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(
  rateLimit({
    windowMs: 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.get("/proxy", async (req, res) => {
  const { url } = req.query;
  if (!url) return res.status(400).json({ error: "url required" });

  try {
    const resp = await fetch(url);
    if (!resp.ok) {
      return res.status(502).json({ error: "Upstream error" });
    }

    res.set("Content-Type", resp.headers.get("content-type") || "image/jpeg");
    await streamPipeline(resp.body, res);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "proxy error" });
  }
});

app.listen(PORT, () => {
  console.log(`Image proxy running at http://localhost:${PORT}`);
});


module.exports = app