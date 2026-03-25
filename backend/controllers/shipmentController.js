const fs = require("fs");
const path = require("path");
const {
  calculateRisk,
  estimateDelayMinutes,
  delayPredictionLabel,
  clamp
} = require("../services/riskService");

const shipmentsPath = path.join(__dirname, "../data/shipments.json");
const routesPath = path.join(__dirname, "../data/routes.json");

const shipmentSeed = JSON.parse(fs.readFileSync(shipmentsPath, "utf-8"));
const routeCatalog = JSON.parse(fs.readFileSync(routesPath, "utf-8"));

const shipmentState = shipmentSeed.map((shipment) => ({ ...shipment }));

function randomBoost(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRouteById(routeId) {
  return routeCatalog.find((route) => route.id === routeId) || null;
}

function getRouteOptions(origin, destination) {
  return routeCatalog.filter((route) => route.origin === origin && route.destination === destination);
}

function getRouteOptionsForShipment(shipment) {
  return getRouteOptions(shipment.origin, shipment.destination);
}

function getActiveRoute(shipment) {
  const selected = getRouteById(shipment.currentRouteId);
  if (selected) {
    return selected;
  }

  const fallback = getRouteOptionsForShipment(shipment)[0];
  if (fallback) {
    shipment.currentRouteId = fallback.id;
  }
  return fallback || null;
}

function normalizeShipment(shipment) {
  shipment.traffic = clamp(shipment.traffic);
  shipment.weather = clamp(shipment.weather);
  shipment.delayHistory = clamp(shipment.delayHistory);
  shipment.currentIndex = Math.max(0, shipment.currentIndex || 0);
}

function getMetrics(shipment, route = getActiveRoute(shipment)) {
  if (!route) {
    return {
      route: null,
      traffic: shipment.traffic,
      weather: shipment.weather,
      delayHistory: shipment.delayHistory,
      riskScore: 0,
      status: "SAFE",
      reason: "route unavailable",
      etaMinutes: 0,
      delayMinutes: 0,
      delayPrediction: "Route assignment pending",
      costImpact: 0
    };
  }

  const traffic = clamp(shipment.traffic + route.trafficDelta);
  const weather = clamp(shipment.weather + route.weatherDelta);
  const delayHistory = clamp(shipment.delayHistory + route.delayDelta);

  const riskData = calculateRisk({ traffic, weather, delayHistory });
  const delayMinutes = estimateDelayMinutes(riskData.riskScore);
  const etaMinutes = route.baseEtaMinutes + delayMinutes;
  const volatilityMultiplier = 1 + (riskData.riskScore / 180);
  const costImpact = Math.round(route.distanceKm * shipment.costPerKm * volatilityMultiplier);

  return {
    route,
    traffic,
    weather,
    delayHistory,
    riskScore: riskData.riskScore,
    status: riskData.status,
    reason: riskData.reason,
    etaMinutes,
    delayMinutes,
    delayPrediction: delayPredictionLabel(riskData.riskScore),
    costImpact
  };
}

function moveShipment(shipment) {
  const activeRoute = getActiveRoute(shipment);
  if (!activeRoute) {
    return;
  }

  const nextIndex = (shipment.currentIndex + 1) % activeRoute.coordinates.length;
  shipment.currentIndex = nextIndex;
}

function getAiRecommendation(metrics, suggestedAlternateRoute) {
  if (metrics.status === "CRITICAL" && suggestedAlternateRoute) {
    return `Critical risk detected. Switch to ${suggestedAlternateRoute.newRoute.name} to reduce delay and exposure.`;
  }

  if (metrics.status === "CRITICAL") {
    return "Critical risk detected. No safer alternate route currently available; monitor closely.";
  }

  if (metrics.status === "WARNING") {
    return "Watch corridor performance and prepare fallback assignment if congestion worsens.";
  }

  return "Route stable. Continue monitoring under current assignment.";
}

function evaluateReroute(shipment) {
  const currentMetrics = getMetrics(shipment);

  if (!currentMetrics.route || currentMetrics.riskScore < 70) {
    return null;
  }

  const alternates = getRouteOptionsForShipment(shipment).filter((route) => route.id !== shipment.currentRouteId);

  if (!alternates.length) {
    return null;
  }

  let bestOption = null;

  for (const candidate of alternates) {
    const candidateMetrics = getMetrics(shipment, candidate);
    const acceptableEta = candidateMetrics.etaMinutes <= currentMetrics.etaMinutes + 90;
    const lowerRisk = candidateMetrics.riskScore < currentMetrics.riskScore;

    if (!acceptableEta || !lowerRisk) {
      continue;
    }

    const option = {
      routeId: candidate.id,
      newRoute: {
        id: candidate.id,
        name: candidate.name,
        coordinates: candidate.coordinates,
        etaMinutes: candidateMetrics.etaMinutes,
        distanceKm: candidate.distanceKm,
        traffic: candidateMetrics.traffic,
        weather: candidateMetrics.weather,
        delayHistory: candidateMetrics.delayHistory
      },
      comparison: {
        current: {
          routeId: currentMetrics.route.id,
          routeName: currentMetrics.route.name,
          etaMinutes: currentMetrics.etaMinutes,
          riskScore: currentMetrics.riskScore,
          distanceKm: currentMetrics.route.distanceKm
        },
        alternate: {
          routeId: candidate.id,
          routeName: candidate.name,
          etaMinutes: candidateMetrics.etaMinutes,
          riskScore: candidateMetrics.riskScore,
          distanceKm: candidate.distanceKm
        }
      },
      timeSaved: Math.max(0, currentMetrics.etaMinutes - candidateMetrics.etaMinutes),
      riskReduction: Math.max(0, currentMetrics.riskScore - candidateMetrics.riskScore),
      projectedStatus: candidateMetrics.status
    };

    if (!bestOption) {
      bestOption = option;
      continue;
    }

    const betterRisk = option.riskReduction > bestOption.riskReduction;
    const betterEta = option.timeSaved > bestOption.timeSaved;

    if (betterRisk || betterEta) {
      bestOption = option;
    }
  }

  return bestOption;
}

function asShipmentView(shipment) {
  const metrics = getMetrics(shipment);
  const activeRoute = metrics.route;
  const routeCoordinates = activeRoute ? activeRoute.coordinates : [];

  if (routeCoordinates.length) {
    shipment.currentIndex = shipment.currentIndex % routeCoordinates.length;
  } else {
    shipment.currentIndex = 0;
  }

  const suggestedAlternateRoute = evaluateReroute(shipment);

  return {
    id: shipment.id,
    origin: shipment.origin,
    destination: shipment.destination,
    priority: shipment.priority,
    currentRouteId: shipment.currentRouteId,
    currentRouteName: activeRoute ? activeRoute.name : "Unassigned",
    route: routeCoordinates,
    routeDistanceKm: activeRoute ? activeRoute.distanceKm : 0,
    position: routeCoordinates[shipment.currentIndex] || [22.9734, 78.6569],
    traffic: metrics.traffic,
    weather: metrics.weather,
    delayHistory: metrics.delayHistory,
    riskScore: metrics.riskScore,
    status: metrics.status,
    reason: metrics.reason,
    etaMinutes: metrics.etaMinutes,
    delayMinutes: metrics.delayMinutes,
    delayPrediction: metrics.delayPrediction,
    costImpact: metrics.costImpact,
    aiRecommendation: getAiRecommendation(metrics, suggestedAlternateRoute),
    suggestedAlternateRoute,
    routeOptions: getRouteOptionsForShipment(shipment).map((option) => ({
      id: option.id,
      name: option.name,
      distanceKm: option.distanceKm,
      baseEtaMinutes: option.baseEtaMinutes
    }))
  };
}

function applySimulation(type, city) {
  const impactedShipmentIds = [];

  for (const shipment of shipmentState) {
    const route = getActiveRoute(shipment);
    const routeCities = route ? route.corridorCities : [];
    const matchCity = city
      ? shipment.origin === city || shipment.destination === city || routeCities.includes(city)
      : true;

    if (!matchCity) {
      shipment.traffic = clamp(shipment.traffic + randomBoost(-2, 2));
      shipment.weather = clamp(shipment.weather + randomBoost(-2, 2));
      shipment.delayHistory = clamp(shipment.delayHistory + randomBoost(-1, 2));
      continue;
    }

    impactedShipmentIds.push(shipment.id);

    if (type === "traffic_surge") {
      shipment.traffic = clamp(shipment.traffic + randomBoost(18, 32));
      shipment.delayHistory = clamp(shipment.delayHistory + randomBoost(6, 15));
      shipment.weather = clamp(shipment.weather + randomBoost(1, 4));
    }

    if (type === "monsoon") {
      shipment.weather = clamp(shipment.weather + randomBoost(30, 45));
      shipment.traffic = clamp(shipment.traffic + randomBoost(10, 20));
      shipment.delayHistory = clamp(shipment.delayHistory + randomBoost(6, 14));
    }

    if (type === "highway_block") {
      shipment.delayHistory = clamp(shipment.delayHistory + randomBoost(22, 36));
      shipment.traffic = clamp(shipment.traffic + randomBoost(12, 22));
      shipment.weather = clamp(shipment.weather + randomBoost(0, 4));
    }

    moveShipment(shipment);
  }

  return impactedShipmentIds;
}

function normalizeAfterReroute(shipment, rerouteResult) {
  shipment.currentRouteId = rerouteResult.routeId;
  shipment.currentIndex = 0;

  // A reroute to the suggested alternate should lower exposure and recover status.
  shipment.traffic = clamp(rerouteResult.newRoute.traffic - 8);
  shipment.weather = clamp(rerouteResult.newRoute.weather - 8);
  shipment.delayHistory = clamp(rerouteResult.newRoute.delayHistory - 6);
}

function getShipments(_req, res) {
  shipmentState.forEach(normalizeShipment);
  shipmentState.forEach(moveShipment);
  const shipments = shipmentState.map(asShipmentView);

  res.json({
    count: shipments.length,
    shipments
  });
}

function simulate(req, res) {
  const { type, city } = req.body || {};

  if (!["traffic_surge", "monsoon", "highway_block"].includes(type)) {
    return res.status(400).json({
      error: "Invalid simulation type",
      accepted: ["traffic_surge", "monsoon", "highway_block"]
    });
  }

  const impactedShipmentIds = applySimulation(type, city);

  return res.json({
    message: `Simulation applied: ${type}${city ? ` in ${city}` : ""}`,
    type,
    city: city || null,
    impactedShipmentIds
  });
}

function reroute(req, res) {
  const shipment = shipmentState.find((item) => item.id === req.params.id);

  if (!shipment) {
    return res.status(404).json({ error: "Shipment not found" });
  }

  const suggestion = evaluateReroute(shipment);

  if (!suggestion) {
    return res.json({
      shipmentId: shipment.id,
      message: "No reroute needed or no acceptable alternate route.",
      newRoute: null,
      timeSaved: 0,
      riskReduction: 0
    });
  }

  return res.json({
    shipmentId: shipment.id,
    ...suggestion
  });
}

function applyReroute(req, res) {
  const shipment = shipmentState.find((item) => item.id === req.params.id);

  if (!shipment) {
    return res.status(404).json({ error: "Shipment not found" });
  }

  const suggestion = evaluateReroute(shipment);
  if (!suggestion) {
    return res.status(400).json({
      error: "No reroute available to apply"
    });
  }

  normalizeAfterReroute(shipment, suggestion);

  return res.json({
    shipmentId: shipment.id,
    applied: true,
    reroute: suggestion
  });
}

function rejectReroute(req, res) {
  const shipment = shipmentState.find((item) => item.id === req.params.id);

  if (!shipment) {
    return res.status(404).json({ error: "Shipment not found" });
  }

  shipment.delayHistory = clamp(shipment.delayHistory + randomBoost(1, 4));

  return res.json({
    shipmentId: shipment.id,
    rejected: true,
    message: "AI reroute rejected by admin. Manual monitoring retained."
  });
}

function getRoutes(req, res) {
  const { origin, destination } = req.query;

  const routes = routeCatalog.filter((route) => {
    if (origin && route.origin !== origin) {
      return false;
    }
    if (destination && route.destination !== destination) {
      return false;
    }
    return true;
  });

  return res.json({
    count: routes.length,
    routes
  });
}

function createShipment(req, res) {
  const { id, origin, destination, priority = "Medium", currentRouteId } = req.body || {};

  if (!origin || !destination) {
    return res.status(400).json({ error: "origin and destination are required" });
  }

  const routeOptions = getRouteOptions(origin, destination);

  if (!routeOptions.length) {
    return res.status(400).json({ error: "No route options found for selected origin and destination" });
  }

  const chosenRoute = currentRouteId
    ? routeOptions.find((route) => route.id === currentRouteId)
    : routeOptions[0];

  if (!chosenRoute) {
    return res.status(400).json({ error: "Invalid currentRouteId for selected corridor" });
  }

  const shipmentId = id || `IND-${Date.now().toString().slice(-5)}`;

  if (shipmentState.some((shipment) => shipment.id === shipmentId)) {
    return res.status(409).json({ error: "Shipment ID already exists" });
  }

  const shipment = {
    id: shipmentId,
    origin,
    destination,
    priority,
    currentRouteId: chosenRoute.id,
    currentIndex: 0,
    traffic: 30,
    weather: 24,
    delayHistory: 20,
    costPerKm: 30
  };

  shipmentState.push(shipment);

  return res.status(201).json({
    message: "Shipment created",
    shipment: asShipmentView(shipment)
  });
}

function updateShipment(req, res) {
  const shipment = shipmentState.find((item) => item.id === req.params.id);

  if (!shipment) {
    return res.status(404).json({ error: "Shipment not found" });
  }

  const {
    origin,
    destination,
    priority,
    currentRouteId,
    traffic,
    weather,
    delayHistory,
    costPerKm
  } = req.body || {};

  if (typeof origin === "string") {
    shipment.origin = origin;
  }
  if (typeof destination === "string") {
    shipment.destination = destination;
  }
  if (typeof priority === "string") {
    shipment.priority = priority;
  }
  if (typeof traffic === "number") {
    shipment.traffic = clamp(traffic);
  }
  if (typeof weather === "number") {
    shipment.weather = clamp(weather);
  }
  if (typeof delayHistory === "number") {
    shipment.delayHistory = clamp(delayHistory);
  }
  if (typeof costPerKm === "number") {
    shipment.costPerKm = Math.max(1, Math.round(costPerKm));
  }

  const options = getRouteOptionsForShipment(shipment);
  if (!options.length) {
    return res.status(400).json({ error: "No valid routes after updating shipment corridor" });
  }

  if (currentRouteId) {
    const route = options.find((item) => item.id === currentRouteId);
    if (!route) {
      return res.status(400).json({ error: "currentRouteId is invalid for this shipment corridor" });
    }
    shipment.currentRouteId = route.id;
    shipment.currentIndex = 0;
  } else if (!options.find((item) => item.id === shipment.currentRouteId)) {
    shipment.currentRouteId = options[0].id;
    shipment.currentIndex = 0;
  }

  return res.json({
    message: "Shipment updated",
    shipment: asShipmentView(shipment)
  });
}

function deleteShipment(req, res) {
  const shipmentIndex = shipmentState.findIndex((item) => item.id === req.params.id);

  if (shipmentIndex === -1) {
    return res.status(404).json({ error: "Shipment not found" });
  }

  const [deleted] = shipmentState.splice(shipmentIndex, 1);

  return res.json({
    message: "Shipment deleted",
    shipmentId: deleted.id
  });
}

function assignRoute(req, res) {
  const shipment = shipmentState.find((item) => item.id === req.params.id);

  if (!shipment) {
    return res.status(404).json({ error: "Shipment not found" });
  }

  const { routeId } = req.body || {};

  if (!routeId) {
    return res.status(400).json({ error: "routeId is required" });
  }

  const options = getRouteOptionsForShipment(shipment);
  const route = options.find((item) => item.id === routeId);

  if (!route) {
    return res.status(400).json({ error: "Selected route does not match shipment corridor" });
  }

  shipment.currentRouteId = routeId;
  shipment.currentIndex = 0;

  return res.json({
    message: "Route assigned manually by admin",
    shipment: asShipmentView(shipment)
  });
}

module.exports = {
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
};
