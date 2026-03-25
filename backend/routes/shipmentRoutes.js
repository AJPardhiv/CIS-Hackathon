const express = require("express");
const {
  getShipments,
  getRoutes,
  createShipment,
  updateShipment,
  deleteShipment,
  assignRoute,
  simulate,
  reroute,
  applyReroute,
  rejectReroute
} = require("../controllers/shipmentController");

const router = express.Router();

router.get("/shipments", getShipments);
router.get("/routes", getRoutes);
router.post("/shipment", createShipment);
router.put("/shipment/:id", updateShipment);
router.delete("/shipment/:id", deleteShipment);
router.put("/shipment/:id/route", assignRoute);
router.post("/simulate", simulate);
router.get("/reroute/:id", reroute);
router.post("/reroute/:id/apply", applyReroute);
router.post("/reroute/:id/reject", rejectReroute);

module.exports = router;
