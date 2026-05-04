// src/components/FlightTable.tsx (final – single horizontal scrollbar, fully functional)
import React, {
  useState,
  useMemo,
  useRef,
  useEffect,
  useCallback,
  forwardRef,
} from "react";
import {
  Checkbox,
  IconButton,
  Chip,
  Switch,
  Button,
  TextField,
  Box,
  CircularProgress,
  Paper,
  Typography,
  Tooltip,
  alpha,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SaveIcon from "@mui/icons-material/Save";
import CancelIcon from "@mui/icons-material/Cancel";
import { FixedSizeList as List } from "react-window";
import type { Flight, FilterState } from "../types/flight";

const ROW_HEIGHT = 82;
const DAYS_LIST = [1, 2, 3, 4, 5, 6, 7];
const DAYS_MAP: Record<number, string> = {
  1: "Mon",
  2: "Tue",
  3: "Wed",
  4: "Thu",
  5: "Fri",
  6: "Sat",
  7: "Sun",
};

const COLUMNS = [
  { key: "select", width: 48, label: "" },
  { key: "id", width: 90, label: "ID" },
  { key: "aoc", width: 70, label: "AOC" },
  { key: "flightNo", width: 90, label: "FLIGHT #" },
  { key: "origin", width: 80, label: "ORIGIN" },
  { key: "dest", width: 80, label: "DEST" },
  { key: "std", width: 120, label: "STD" },
  { key: "sta", width: 120, label: "STA" },
  { key: "days", width: 360, label: "DAYS" },
  { key: "bodyType", width: 100, label: "BODY" },
  { key: "startDate", width: 170, label: "START DATE" },
  { key: "endDate", width: 170, label: "END DATE" },
  { key: "status", width: 130, label: "STATUS" },
  { key: "actions", width: 130, label: "ACTIONS" },
];
const TOTAL_WIDTH = COLUMNS.reduce((s, c) => s + c.width, 0);

interface EditingRow {
  id: string;
  std: string;
  sta: string;
  startDate: string;
  endDate: string;
  status: "Active" | "Inactive";
  isLoading: boolean;
  error: string | null;
  dateValidationError?: string;
}

interface FlightTableProps {
  flights: Flight[];
  filters: FilterState;
  onUpdateFlight: (flight: Flight) => Promise<void>;
  onDeleteFlights: (ids: string[]) => void;
  onToggleStatus: (id: string, status: "Active" | "Inactive") => void;
  showNotification: (msg: string, type: "success" | "error") => void;
}

const OuterElement = forwardRef<
  HTMLDivElement,
  React.HTMLProps<HTMLDivElement>
>((props, ref) => (
  <div
    {...props}
    ref={ref}
    style={{
      ...props.style,
      overflowX: "hidden",
      overflowY: "auto",
    }}
  />
));

const FlightTable: React.FC<FlightTableProps> = ({
  flights,
  filters,
  onUpdateFlight,
  onDeleteFlights,
  onToggleStatus,
  showNotification,
}) => {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [editingRow, setEditingRow] = useState<EditingRow | null>(null);
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const [listHeight, setListHeight] = useState(400);

  const validateDates = useCallback(
    (start: string, end: string): string | null => {
      if (!start || !end) return null;
      return start > end ? "End date cannot be earlier than start date" : null;
    },
    [],
  );

  const updateEditingRow = useCallback(
    (updates: Partial<EditingRow>) => {
      if (!editingRow) return;
      const newRow = { ...editingRow, ...updates };
      if (updates.startDate !== undefined || updates.endDate !== undefined) {
        newRow.dateValidationError =
          validateDates(newRow.startDate, newRow.endDate) || undefined;
      }
      setEditingRow(newRow);
    },
    [editingRow, validateDates],
  );

  const filteredFlights = useMemo(() => {
    let result = flights;
    if (filters.search?.trim()) {
      const term = filters.search.toLowerCase().trim();
      result = result.filter(
        (f) =>
          f.flightNumber.toLowerCase().includes(term) ||
          f.origin.toLowerCase().includes(term) ||
          f.destination.toLowerCase().includes(term),
      );
    }
    if (filters.dateFrom || filters.dateTo) {
      const from = filters.dateFrom?.trim() || "";
      const to = filters.dateTo?.trim() || "";
      result = result.filter((flight) => {
        const start = flight.startDate;
        const end = flight.endDate;
        const kept = (!from || end >= from) && (!to || start <= to);
        return kept;
      });
    }
    if (filters.daysOfOperation.length) {
      result = result.filter((f) =>
        f.daysOfOperation.some((d) => filters.daysOfOperation.includes(d)),
      );
    }
    if (filters.status)
      result = result.filter((f) => f.status === filters.status);
    if (filters.aoc) result = result.filter((f) => f.aoc === filters.aoc);
    if (filters.bodyType)
      result = result.filter((f) => f.bodyType === filters.bodyType);
    return result;
  }, [flights, filters]);

  useEffect(() => setSelectedIds(new Set()), [filters]);

  const updateHeight = useCallback(() => {
    if (tableContainerRef.current) {
      const headerHeight = 82;
      const selectionBarHeight = selectedIds.size > 0 ? 60 : 0;
      const available =
        tableContainerRef.current.clientHeight -
        headerHeight -
        selectionBarHeight;
      setListHeight(Math.max(200, available));
    }
  }, [selectedIds.size]);

  useEffect(() => {
    updateHeight();
    const ro = new ResizeObserver(updateHeight);
    if (tableContainerRef.current) ro.observe(tableContainerRef.current);
    window.addEventListener("resize", updateHeight);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateHeight);
    };
  }, [updateHeight]);

  useEffect(() => updateHeight(), [filteredFlights.length, updateHeight]);

  const handleSelectAll = (checked: boolean) => {
    if (checked) setSelectedIds(new Set(filteredFlights.map((f) => f.id)));
    else setSelectedIds(new Set());
  };
  const handleSelectOne = (id: string, checked: boolean) => {
    const newSet = new Set(selectedIds);
    if (checked) newSet.add(id);
    else newSet.delete(id);
    setSelectedIds(newSet);
  };
  const handleEditStart = (flight: Flight) => {
    setEditingRow({
      id: flight.id,
      std: flight.std,
      sta: flight.sta,
      startDate: flight.startDate,
      endDate: flight.endDate,
      status: flight.status,
      isLoading: false,
      error: null,
      dateValidationError: null,
    });
  };
  const handleEditSave = async (originalFlight: Flight) => {
    if (!editingRow) return;
    const err = validateDates(editingRow.startDate, editingRow.endDate);
    if (err) {
      setEditingRow({ ...editingRow, dateValidationError: err });
      showNotification(err, "error");
      return;
    }
    setEditingRow({ ...editingRow, isLoading: true, error: null });
    const updated: Flight = {
      ...originalFlight,
      std: editingRow.std,
      sta: editingRow.sta,
      startDate: editingRow.startDate,
      endDate: editingRow.endDate,
      status: editingRow.status,
    };
    try {
      await onUpdateFlight(updated);
      setEditingRow(null);
      showNotification("Flight updated", "success");
    } catch {
      setEditingRow({
        ...editingRow,
        isLoading: false,
        error: "Save failed – please retry",
        std: originalFlight.std,
        sta: originalFlight.sta,
        startDate: originalFlight.startDate,
        endDate: originalFlight.endDate,
        status: originalFlight.status,
      });
      showNotification("Update failed", "error");
    }
  };
  const handleEditCancel = () => setEditingRow(null);
  const handleDeleteSelected = () => {
    onDeleteFlights(Array.from(selectedIds));
    setSelectedIds(new Set());
  };

  const renderDays = (days: number[]) => {
    const set = new Set(days);
    return (
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.3 }}>
        {DAYS_LIST.map((d) => (
          <Chip
            key={d}
            label={DAYS_MAP[d]}
            size="small"
            variant={set.has(d) ? "filled" : "outlined"}
            color={set.has(d) ? "primary" : "default"}
            sx={{
              height: 24,
              fontSize: "0.65rem",
              fontWeight: set.has(d) ? 600 : 400,
              minWidth: 42,
            }}
          />
        ))}
      </Box>
    );
  };

  const RowRenderer = ({
    index,
    style,
  }: {
    index: number;
    style: React.CSSProperties;
  }) => {
    const flight = filteredFlights[index];
    if (!flight) return null;
    const isSelected = selectedIds.has(flight.id);
    const isEditing = editingRow?.id === flight.id;
    const dateInvalid = isEditing && editingRow.dateValidationError;

    return (
      <div
        style={{
          ...style,
          width: TOTAL_WIDTH,
          display: "flex",
          alignItems: "center",
          borderBottom: `1px solid ${alpha("#000", 0.08)}`,
          backgroundColor: isEditing
            ? dateInvalid || editingRow.error
              ? alpha("#f44336", 0.08)
              : alpha("#ffc107", 0.1)
            : isSelected
              ? alpha("#2196f3", 0.08)
              : "#ffffff",
          transition: "background-color 0.2s",
        }}
      >
        <Box sx={{ width: 48, flexShrink: 0, textAlign: "center" }}>
          <Checkbox
            size="small"
            checked={isSelected}
            disabled={isEditing}
            onChange={(e) => handleSelectOne(flight.id, e.target.checked)}
          />
        </Box>
        <Box sx={{ width: 90, flexShrink: 0, px: 1 }}>
          <Typography
            sx={{
              fontFamily: "monospace",
              fontSize: "0.75rem",
              fontWeight: 500,
            }}
          >
            {flight.id}
          </Typography>
        </Box>
        <Box sx={{ width: 70, flexShrink: 0, px: 1 }}>
          <Chip
            label={flight.aoc}
            size="small"
            variant="outlined"
            sx={{ fontWeight: 600 }}
          />
        </Box>
        <Box sx={{ width: 90, flexShrink: 0, px: 1 }}>
          <Typography sx={{ fontWeight: 600, fontSize: "0.8rem" }}>
            {flight.flightNumber}
          </Typography>
        </Box>
        <Box sx={{ width: 80, flexShrink: 0, px: 1 }}>{flight.origin}</Box>
        <Box sx={{ width: 80, flexShrink: 0, px: 1 }}>{flight.destination}</Box>
        <Box sx={{ width: 120, flexShrink: 0, px: 1 }}>
          {isEditing ? (
            <TextField
              size="small"
              type="time"
              value={editingRow.std}
              disabled={editingRow.isLoading}
              onChange={(e) =>
                setEditingRow({ ...editingRow, std: e.target.value })
              }
              sx={{ width: "100%" }}
              inputProps={{ step: 60 }}
            />
          ) : (
            <Typography sx={{ fontFamily: "monospace", fontSize: "0.75rem" }}>
              {flight.std}
            </Typography>
          )}
        </Box>
        <Box sx={{ width: 120, flexShrink: 0, px: 1 }}>
          {isEditing ? (
            <TextField
              size="small"
              type="time"
              value={editingRow.sta}
              disabled={editingRow.isLoading}
              onChange={(e) =>
                setEditingRow({ ...editingRow, sta: e.target.value })
              }
              sx={{ width: "100%" }}
              inputProps={{ step: 60 }}
            />
          ) : (
            <Typography sx={{ fontFamily: "monospace", fontSize: "0.75rem" }}>
              {flight.sta}
            </Typography>
          )}
        </Box>
        <Box sx={{ width: 360, flexShrink: 0, px: 1 }}>
          {renderDays(flight.daysOfOperation)}
        </Box>
        <Box sx={{ width: 100, flexShrink: 0, px: 1 }}>
          <Chip
            label={flight.bodyType === "narrow_body" ? "Narrow" : "Wide"}
            size="small"
            variant="outlined"
          />
        </Box>
        <Box sx={{ width: 170, flexShrink: 0, px: 1 }}>
          {isEditing ? (
            <TextField
              size="small"
              type="date"
              value={editingRow.startDate}
              disabled={editingRow.isLoading}
              onChange={(e) => updateEditingRow({ startDate: e.target.value })}
              error={!!dateInvalid}
              helperText={
                dateInvalid ? editingRow.dateValidationError : undefined
              }
              sx={{
                width: "100%",
                "& .MuiInputBase-root": { fontSize: "0.75rem", height: 32 },
              }}
            />
          ) : (
            <Typography sx={{ fontSize: "0.7rem" }}>
              {flight.startDate}
            </Typography>
          )}
        </Box>
        <Box sx={{ width: 170, flexShrink: 0, px: 1 }}>
          {isEditing ? (
            <TextField
              size="small"
              type="date"
              value={editingRow.endDate}
              disabled={editingRow.isLoading}
              onChange={(e) => updateEditingRow({ endDate: e.target.value })}
              error={!!dateInvalid}
              helperText={
                dateInvalid ? editingRow.dateValidationError : undefined
              }
              sx={{
                width: "100%",
                "& .MuiInputBase-root": { fontSize: "0.75rem", height: 32 },
              }}
            />
          ) : (
            <Typography sx={{ fontSize: "0.7rem" }}>
              {flight.endDate}
            </Typography>
          )}
        </Box>
        <Box
          sx={{
            width: 130,
            flexShrink: 0,
            px: 1,
            display: "flex",
            alignItems: "center",
            gap: 0.5,
          }}
        >
          <Switch
            size="small"
            disabled={isEditing && editingRow.isLoading}
            checked={
              isEditing
                ? editingRow.status === "Active"
                : flight.status === "Active"
            }
            onChange={(e) =>
              isEditing
                ? setEditingRow({
                    ...editingRow,
                    status: e.target.checked ? "Active" : "Inactive",
                  })
                : onToggleStatus(
                    flight.id,
                    e.target.checked ? "Active" : "Inactive",
                  )
            }
          />
          <Chip
            size="small"
            label={isEditing ? editingRow.status : flight.status}
            color={
              isEditing
                ? editingRow.status === "Active"
                  ? "success"
                  : "default"
                : flight.status === "Active"
                  ? "success"
                  : "default"
            }
            sx={{ fontWeight: 500 }}
          />
        </Box>
        <Box
          sx={{ width: 130, flexShrink: 0, px: 1, display: "flex", gap: 0.5 }}
        >
          {isEditing ? (
            <>
              <Tooltip
                title={dateInvalid ? "Fix date order before saving" : "Save"}
              >
                <span>
                  <IconButton
                    size="small"
                    color="primary"
                    onClick={() => handleEditSave(flight)}
                    disabled={editingRow.isLoading || !!dateInvalid}
                  >
                    {editingRow.isLoading ? (
                      <CircularProgress size={18} />
                    ) : (
                      <SaveIcon fontSize="small" />
                    )}
                  </IconButton>
                </span>
              </Tooltip>
              <Tooltip title="Cancel">
                <IconButton
                  size="small"
                  onClick={handleEditCancel}
                  disabled={editingRow.isLoading}
                >
                  <CancelIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </>
          ) : (
            <>
              <Tooltip title="Edit">
                <IconButton
                  size="small"
                  onClick={() => handleEditStart(flight)}
                >
                  <EditIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Delete">
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => onDeleteFlights([flight.id])}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </>
          )}
        </Box>
      </div>
    );
  };

  if (filteredFlights.length === 0) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "100%",
          p: 4,
        }}
      >
        <Typography variant="h6" sx={{ color: "text.secondary" }}>
          ✈️ No flights match your filters
        </Typography>
      </Box>
    );
  }

  return (
    <Paper
      ref={tableContainerRef}
      sx={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflowX: "auto",
        overflowY: "hidden",
        borderRadius: 3,
        bgcolor: "#fff",
      }}
    >
      {selectedIds.size > 0 && (
        <Box
          sx={{
            p: 1.5,
            bgcolor: alpha("#2196f3", 0.1),
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: `1px solid ${alpha("#2196f3", 0.2)}`,
            flexShrink: 0,
          }}
        >
          <Typography variant="body2" fontWeight={600} color="#0b5a9e">
            {selectedIds.size} flight(s) selected
          </Typography>
          <Button
            size="small"
            variant="outlined"
            color="error"
            onClick={handleDeleteSelected}
            sx={{ borderRadius: 2 }}
          >
            Delete Selected
          </Button>
        </Box>
      )}
      <div style={{ flex: 1, minHeight: 0 }}>
        <div
          style={{
            width: TOTAL_WIDTH,
            height: "100%",
            display: "flex",
            flexDirection: "column",
            margin: "0 auto",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              backgroundColor: "#fafbfc",
              borderBottom: `2px solid ${alpha("#000", 0.1)}`,
              height: ROW_HEIGHT,
              width: "100%",
              flexShrink: 0,
            }}
          >
            {COLUMNS.map((col, idx) => (
              <div
                key={col.key}
                style={{
                  width: col.width,
                  flexShrink: 0,
                  paddingLeft: idx === 0 ? 0 : 8,
                  paddingRight: 8,
                  textAlign: idx === 0 ? "center" : "left",
                  fontWeight: 700,
                  fontSize: "0.7rem",
                  color: "#1e2a3a",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                {col.key === "select" ? (
                  <Checkbox
                    size="small"
                    checked={
                      filteredFlights.length > 0 &&
                      selectedIds.size === filteredFlights.length
                    }
                    indeterminate={
                      selectedIds.size > 0 &&
                      selectedIds.size < filteredFlights.length
                    }
                    onChange={(e) => handleSelectAll(e.target.checked)}
                  />
                ) : (
                  col.label
                )}
              </div>
            ))}
          </div>
          <List
            height={listHeight}
            itemCount={filteredFlights.length}
            itemSize={ROW_HEIGHT}
            width="100%"
            outerElementType={OuterElement}
          >
            {RowRenderer}
          </List>
        </div>
      </div>
    </Paper>
  );
};

export default FlightTable;
