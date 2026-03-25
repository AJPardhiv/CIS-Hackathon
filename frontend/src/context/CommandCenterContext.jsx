import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from "react";
import {
  applyReroute,
  assignRoute,
  createShipment,
  deleteShipment,
  getRoutes,
  getShipments,
  rejectReroute,
  simulateEvent,
  updateShipment
} from "../services/api";

const CommandCenterContext = createContext(null);

const initialState = {
  shipments: [],
  routes: [],
  selectedShipmentId: "",
  loading: true,
  busy: false,
  error: "",
  lastUpdated: "-"
};

function reducer(state, action) {
  switch (action.type) {
    case "FETCH_START":
      return {
        ...state,
        loading: action.initial ? true : state.loading,
        error: ""
      };
    case "FETCH_SUCCESS": {
      const nextSelectedId = action.shipments.some((item) => item.id === state.selectedShipmentId)
        ? state.selectedShipmentId
        : action.shipments[0]?.id || "";

      return {
        ...state,
        shipments: action.shipments,
        routes: action.routes,
        selectedShipmentId: nextSelectedId,
        loading: false,
        error: "",
        lastUpdated: new Date().toLocaleTimeString("en-IN", { hour12: false })
      };
    }
    case "FETCH_ERROR":
      return {
        ...state,
        loading: false,
        error: action.error || "Unable to fetch command center data"
      };
    case "SET_SELECTED":
      return {
        ...state,
        selectedShipmentId: action.shipmentId
      };
    case "BUSY":
      return {
        ...state,
        busy: action.value
      };
    case "ERROR":
      return {
        ...state,
        error: action.error || "Action failed"
      };
    default:
      return state;
  }
}

export function CommandCenterProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const refreshData = useCallback(async (initial = false) => {
    dispatch({ type: "FETCH_START", initial });

    try {
      const [shipmentsData, routesData] = await Promise.all([getShipments(), getRoutes()]);
      dispatch({
        type: "FETCH_SUCCESS",
        shipments: shipmentsData.shipments || [],
        routes: routesData.routes || []
      });
    } catch (error) {
      dispatch({ type: "FETCH_ERROR", error: error.message });
    }
  }, []);

  useEffect(() => {
    refreshData(true);
    const interval = setInterval(() => {
      refreshData(false);
    }, 5000);

    return () => clearInterval(interval);
  }, [refreshData]);

  const runAction = useCallback(
    async (requestFn) => {
      dispatch({ type: "BUSY", value: true });
      try {
        const response = await requestFn();
        await refreshData(false);
        return response;
      } catch (error) {
        dispatch({ type: "ERROR", error: error.message });
        throw error;
      } finally {
        dispatch({ type: "BUSY", value: false });
      }
    },
    [refreshData]
  );

  const actions = useMemo(
    () => ({
      selectShipment: (shipmentId) => dispatch({ type: "SET_SELECTED", shipmentId }),
      simulate: (type, city) => runAction(() => simulateEvent(type, city)),
      createShipment: (data) => runAction(() => createShipment(data)),
      updateShipment: (shipmentId, data) => runAction(() => updateShipment(shipmentId, data)),
      deleteShipment: (shipmentId) => runAction(() => deleteShipment(shipmentId)),
      assignRoute: (shipmentId, routeId) => runAction(() => assignRoute(shipmentId, routeId)),
      approveReroute: (shipmentId) => runAction(() => applyReroute(shipmentId)),
      rejectReroute: (shipmentId) => runAction(() => rejectReroute(shipmentId)),
      refreshData: () => refreshData(false)
    }),
    [refreshData, runAction]
  );

  const selectedShipment = state.shipments.find((item) => item.id === state.selectedShipmentId) || null;

  const value = useMemo(
    () => ({
      ...state,
      selectedShipment,
      actions
    }),
    [actions, selectedShipment, state]
  );

  return <CommandCenterContext.Provider value={value}>{children}</CommandCenterContext.Provider>;
}

export function useCommandCenter() {
  const value = useContext(CommandCenterContext);
  if (!value) {
    throw new Error("useCommandCenter must be used within CommandCenterProvider");
  }
  return value;
}
