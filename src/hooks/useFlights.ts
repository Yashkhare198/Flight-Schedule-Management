import { useState, useEffect, useCallback } from "react";
import type { Flight } from "../types/flight";
import flightsData from "../data/flights.json";

export const useFlights = () => {
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);

  // Load data
  useEffect(() => {
    const data = (flightsData as { flights: Flight[] }).flights;
    setFlights(data);
    setLoading(false);
  }, []);

  const updateFlight = useCallback(
    async (updatedFlight: Flight): Promise<void> => {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const shouldFail = Math.random() < 0.2;
          if (shouldFail) {
            reject(new Error("Network error: Failed to save flight"));
          } else {
            setFlights((prev) =>
              prev.map((f) => (f.id === updatedFlight.id ? updatedFlight : f)),
            );
            resolve();
          }
        }, 800);
      });
    },
    [],
  );

  const deleteFlights = useCallback((ids: string[]) => {
    setFlights((prev) => prev.filter((f) => !ids.includes(f.id)));
  }, []);

  const toggleStatus = useCallback(
    (id: string, newStatus: "Active" | "Inactive") => {
      setFlights((prev) =>
        prev.map((f) => (f.id === id ? { ...f, status: newStatus } : f)),
      );
    },
    [],
  );

  const getUniqueAOCs = useCallback(() => {
    const aocs = new Set(flights.map((f) => f.aoc));
    return Array.from(aocs).sort();
  }, [flights]);

  return {
    flights,
    loading,
    updateFlight,
    deleteFlights,
    toggleStatus,
    getUniqueAOCs,
  };
};
