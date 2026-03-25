const express = require("express");
const cors = require("cors");
const shipmentRoutes = require("./routes/shipmentRoutes");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "ChainPulse AI API" });
});

app.use("/api", shipmentRoutes);

app.listen(PORT, () => {
  console.log(`ChainPulse backend running on http://localhost:${PORT}`);
});
