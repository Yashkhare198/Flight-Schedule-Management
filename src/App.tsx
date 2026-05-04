// src/App.tsx – enhanced UI, same functionality
import React, { useState } from "react";
import {
  Box,
  Typography,
  Snackbar,
  Alert,
  CircularProgress,
  Paper,
  alpha,
  GlobalStyles,
} from "@mui/material";
import FlightTable from "./components/FlightTable";
import FilterBar from "./components/FilterBar";
import { useFlights } from "./hooks/useFlights";
import type { FilterState } from "./types/flight";

const App: React.FC = () => {
  const {
    flights,
    loading,
    updateFlight,
    deleteFlights,
    toggleStatus,
    getUniqueAOCs,
  } = useFlights();

  const [filters, setFilters] = useState<FilterState>({
    search: "",
    dateFrom: "",
    dateTo: "",
    daysOfOperation: [],
    status: "",
    aoc: "",
    bodyType: "",
  });

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({ open: false, message: "", severity: "success" });

  const showNotification = (message: string, severity: "success" | "error") => {
    setSnackbar({ open: true, message, severity });
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          background: "linear-gradient(135deg, #0f2b3d 0%, #1b4f6e 100%)",
        }}
      >
        <Paper
          elevation={6}
          sx={{
            p: 5,
            borderRadius: 5,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
            background: "rgba(255,255,255,0.98)",
            backdropFilter: "blur(10px)",
          }}
        >
          <CircularProgress size={56} sx={{ color: "#1b4f6e" }} />
          <Typography variant="h6" sx={{ fontWeight: 600, color: "#1b4f6e" }}>
            Loading flight schedules...
          </Typography>
        </Paper>
      </Box>
    );
  }

  return (
    <>
      {/* Global styles for better default appearance */}
      <GlobalStyles
        styles={{
          "*": { scrollbarWidth: "thin" },
          "::-webkit-scrollbar": { width: 8, height: 8 },
          "::-webkit-scrollbar-track": {
            background: "#f1f1f1",
            borderRadius: 10,
          },
          "::-webkit-scrollbar-thumb": {
            background: "#c1c1c1",
            borderRadius: 10,
          },
          "::-webkit-scrollbar-thumb:hover": { background: "#a8a8a8" },
        }}
      />
      <Box
        sx={{
          height: "100vh",
          background:
            "radial-gradient(circle at 10% 20%, rgba(21, 94, 117, 0.03) 0%, rgba(21, 94, 117, 0.05) 100%)",
          backgroundColor: "#f9fafc",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {/* Header with soft gradient and depth */}
        <Box
          sx={{
            background: "linear-gradient(135deg, #0a2b3e 0%, #1c5a7a 100%)",
            color: "white",
            boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
            position: "sticky",
            top: 0,
            zIndex: 20,
            borderBottom: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <Box sx={{ px: 4, py: 2.5 }}>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 800,
                letterSpacing: "-0.5px",
                background:
                  "linear-gradient(120deg, #ffffff 30%, #c4e6ff 100%)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                color: "transparent",
                textShadow: "0 1px 2px rgba(0,0,0,0.1)",
              }}
            >
              Flight Schedule Management
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: alpha("#fff", 0.85),
                mt: 0.75,
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              <span>✈️ Manage and monitor flight operations</span>
              <Box sx={{ width: 1, height: 16, bgcolor: alpha("#fff", 0.3) }} />
              <span>
                Total Flights: <strong>{flights.length}</strong>
              </span>
            </Typography>
          </Box>
        </Box>

        {/* Main content – improved spacing and shadow */}
        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            p: 3,
            gap: 2.5,
            minHeight: 0,
          }}
        >
          {/* Filter Bar Card – subtle lift */}
          <Paper
            elevation={0}
            sx={{
              borderRadius: 4,
              overflow: "hidden",
              transition: "transform 0.2s, box-shadow 0.2s",
              boxShadow:
                "0 1px 3px rgba(0,0,0,0.04), 0 2px 6px rgba(0,0,0,0.04)",
              "&:hover": {
                boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                transform: "translateY(-2px)",
              },
            }}
          >
            <FilterBar
              filters={filters}
              onFilterChange={setFilters}
              uniqueAOCs={getUniqueAOCs()}
            />
          </Paper>

          {/* Table Card – clean white with deeper shadow */}
          <Paper
            elevation={0}
            sx={{
              flex: 1,
              borderRadius: 4,
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              minHeight: 0,
              boxShadow:
                "0 4px 12px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.03)",
              border: "1px solid rgba(0,0,0,0.04)",
              transition: "box-shadow 0.2s",
              "&:hover": { boxShadow: "0 12px 32px rgba(0,0,0,0.10)" },
            }}
          >
            <FlightTable
              flights={flights}
              filters={filters}
              onUpdateFlight={updateFlight}
              onDeleteFlights={deleteFlights}
              onToggleStatus={toggleStatus}
              showNotification={showNotification}
            />
          </Paper>
        </Box>

        <Snackbar
          open={snackbar.open}
          autoHideDuration={4000}
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
          TransitionProps={{ timeout: 300 }}
        >
          <Alert
            severity={snackbar.severity}
            variant="filled"
            sx={{
              borderRadius: 3,
              boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
              fontWeight: 500,
              alignItems: "center",
              minWidth: 240,
            }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </>
  );
};

export default App;
