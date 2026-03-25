const API_BASE = "/api";

async function request(url, options = {}) {
  const response = await fetch(`${API_BASE}${url}`, options);
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.error || payload.message || "Request failed");
  }

  return payload;
}

export async function getShipments() {
  return request("/shipments");
}

export async function getRoutes(origin, destination) {
  const params = new URLSearchParams();
  if (origin) {
    params.set("origin", origin);
  }
  if (destination) {
    params.set("destination", destination);
  }

  const suffix = params.toString() ? `?${params.toString()}` : "";
  return request(`/routes${suffix}`);
}

export async function createShipment(data) {
  return request("/shipment", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });
}

export async function updateShipment(shipmentId, data) {
  return request(`/shipment/${shipmentId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });
}

export async function deleteShipment(shipmentId) {
  return request(`/shipment/${shipmentId}`, {
    method: "DELETE"
  });
}

export async function assignRoute(shipmentId, routeId) {
  return request(`/shipment/${shipmentId}/route`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ routeId })
  });
}

export async function simulateEvent(type, city) {
  return request("/simulate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ type, city })
  });
}

export async function applyReroute(shipmentId) {
  return request(`/reroute/${shipmentId}/apply`, {
    method: "POST"
  });
}

export async function rejectReroute(shipmentId) {
  return request(`/reroute/${shipmentId}/reject`, {
    method: "POST"
  });
}

export async function getRerouteSuggestion(shipmentId) {
  return request(`/reroute/${shipmentId}`);
}
