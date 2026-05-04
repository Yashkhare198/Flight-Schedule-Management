import React, { useState } from "react";
import {
  Box,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Button,
  Paper,
  Typography,
  Collapse,
  Stack,
  alpha,
  useTheme,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import ClearAllIcon from "@mui/icons-material/ClearAll";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import type { FilterState } from "../types/flight";

const DAYS = [
  { value: 1, label: "Mon", full: "Monday" },
  { value: 2, label: "Tue", full: "Tuesday" },
  { value: 3, label: "Wed", full: "Wednesday" },
  { value: 4, label: "Thu", full: "Thursday" },
  { value: 5, label: "Fri", full: "Friday" },
  { value: 6, label: "Sat", full: "Saturday" },
  { value: 7, label: "Sun", full: "Sunday" },
];

interface FilterBarProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  uniqueAOCs: string[];
}

const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  onFilterChange,
  uniqueAOCs,
}) => {
  const theme = useTheme();
  const [filtersExpanded, setFiltersExpanded] = useState(false);

  const handleDayToggle = (day: number) => {
    const current = filters.daysOfOperation;
    const updated = current.includes(day)
      ? current.filter((d) => d !== day)
      : [...current, day];
    onFilterChange({ ...filters, daysOfOperation: updated });
  };

  const handleClearAll = () => {
    onFilterChange({
      search: "",
      dateFrom: "",
      dateTo: "",
      daysOfOperation: [],
      status: "",
      aoc: "",
      bodyType: "",
    });
  };

  const activeFiltersCount = (): number => {
    let count = 0;
    if (filters.search) count++;
    if (filters.dateFrom || filters.dateTo) count++;
    if (filters.daysOfOperation.length > 0) count++;
    if (filters.status) count++;
    if (filters.aoc) count++;
    if (filters.bodyType) count++;
    return count;
  };

  const hasFilters = activeFiltersCount() > 0;

  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 3,
        border: `1px solid ${theme.palette.divider}`,
        overflow: "hidden",
        transition: "all 0.2s ease",
        backgroundColor: "#FFFFFF",
      }}
    >
      <Box sx={{ p: 2.5 }}>
        <TextField
          fullWidth
          placeholder="Search by flight number, origin, or destination..."
          value={filters.search}
          onChange={(e) =>
            onFilterChange({ ...filters, search: e.target.value })
          }
          variant="outlined"
          sx={{
            "& .MuiOutlinedInput-root": {
              borderRadius: 2.5,
              backgroundColor: theme.palette.grey[50],
              transition: "all 0.2s",
              "&:hover, &:focus-within": {
                backgroundColor: "#FFFFFF",
                boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.1)}`,
              },
            },
          }}
          slotProps={{
            input: {
              startAdornment: (
                <SearchIcon
                  sx={{ color: theme.palette.grey[500], mr: 1.5, fontSize: 20 }}
                />
              ),
            },
          }}
        />
      </Box>

      <Box
        sx={{
          px: 2.5,
          pb: 1.5,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: `1px solid ${theme.palette.divider}`,
          pt: 1.5,
        }}
      >
        <Button
          size="small"
          onClick={() => setFiltersExpanded(!filtersExpanded)}
          sx={{
            textTransform: "none",
            fontWeight: 500,
            color: theme.palette.text.secondary,
            "&:hover": { backgroundColor: "transparent" },
          }}
          startIcon={<FilterListIcon sx={{ fontSize: 18 }} />}
          endIcon={filtersExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        >
          Advanced Filters
          {hasFilters && (
            <Chip
              label={activeFiltersCount()}
              size="small"
              color="primary"
              sx={{
                ml: 1,
                height: 20,
                minWidth: 20,
                "& .MuiChip-label": { px: 0.75, fontSize: "0.7rem" },
              }}
            />
          )}
        </Button>

        {hasFilters && (
          <Button
            size="small"
            onClick={handleClearAll}
            startIcon={<ClearAllIcon sx={{ fontSize: 18 }} />}
            sx={{
              textTransform: "none",
              color: theme.palette.error.main,
              "&:hover": {
                backgroundColor: alpha(theme.palette.error.main, 0.04),
              },
            }}
          >
            Clear All
          </Button>
        )}
      </Box>

      <Collapse in={filtersExpanded}>
        <Box sx={{ px: 2.5, pb: 2.5 }}>
          <Stack spacing={2.5}>
            {/* Row 1: Date Range */}
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                fullWidth
                size="small"
                type="date"
                label="From Date"
                value={filters.dateFrom}
                onChange={(e) =>
                  onFilterChange({ ...filters, dateFrom: e.target.value })
                }
                slotProps={{ inputLabel: { shrink: true } }}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
              />
              <TextField
                fullWidth
                size="small"
                type="date"
                label="To Date"
                value={filters.dateTo}
                onChange={(e) =>
                  onFilterChange({ ...filters, dateTo: e.target.value })
                }
                slotProps={{ inputLabel: { shrink: true } }}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
              />
            </Stack>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  value={filters.status}
                  label="Status"
                  onChange={(e) =>
                    onFilterChange({ ...filters, status: e.target.value })
                  }
                  sx={{ borderRadius: 2 }}
                >
                  <MenuItem value="">All Status</MenuItem>
                  <MenuItem value="Active">
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          bgcolor: "#4caf50",
                        }}
                      />
                      <span>Active</span>
                    </Stack>
                  </MenuItem>
                  <MenuItem value="Inactive">
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          bgcolor: "#9e9e9e",
                        }}
                      />
                      <span>Inactive</span>
                    </Stack>
                  </MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth size="small">
                <InputLabel>Airline (AOC)</InputLabel>
                <Select
                  value={filters.aoc}
                  label="Airline (AOC)"
                  onChange={(e) =>
                    onFilterChange({ ...filters, aoc: e.target.value })
                  }
                  sx={{ borderRadius: 2 }}
                >
                  <MenuItem value="">All Airlines</MenuItem>
                  {uniqueAOCs.map((aoc) => (
                    <MenuItem key={aoc} value={aoc}>
                      <Chip
                        label={aoc}
                        size="small"
                        variant="outlined"
                        sx={{ fontWeight: 600 }}
                      />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Body Type</InputLabel>
                <Select
                  value={filters.bodyType}
                  label="Body Type"
                  onChange={(e) =>
                    onFilterChange({ ...filters, bodyType: e.target.value })
                  }
                  sx={{ borderRadius: 2 }}
                >
                  <MenuItem value="">All Types</MenuItem>
                  <MenuItem value="narrow_body">✈️ Narrow Body</MenuItem>
                  <MenuItem value="wide_body">🛩️ Wide Body</MenuItem>
                </Select>
              </FormControl>

              <Box sx={{ flex: 2 }}>
                <Typography
                  variant="caption"
                  sx={{
                    color: "text.secondary",
                    mb: 1,
                    display: "block",
                    fontWeight: 500,
                  }}
                >
                  Days of Operation
                </Typography>

                <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1}>
                  {DAYS.map((day) => (
                    <Chip
                      key={day.value}
                      label={day.label}
                      size="small"
                      onClick={() => handleDayToggle(day.value)}
                      sx={{
                        cursor: "pointer",
                        fontWeight: 500,
                        borderRadius: 1.5,
                        transition: "all 0.2s",
                        bgcolor: filters.daysOfOperation.includes(day.value)
                          ? theme.palette.primary.main
                          : "transparent",
                        color: filters.daysOfOperation.includes(day.value)
                          ? "#FFFFFF"
                          : theme.palette.text.primary,
                        border: `1px solid ${filters.daysOfOperation.includes(day.value) ? theme.palette.primary.main : theme.palette.divider}`,
                        "&:hover": {
                          transform: "translateY(-1px)",
                          boxShadow: theme.shadows[1],
                        },
                      }}
                    />
                  ))}
                </Stack>
              </Box>
            </Stack>

            {hasFilters && (
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: alpha(theme.palette.primary.main, 0.04),
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 1,
                  alignItems: "center",
                }}
              >
                <Typography
                  variant="caption"
                  sx={{ color: "text.secondary", fontWeight: 500 }}
                >
                  Active:
                </Typography>
                {filters.status && (
                  <Chip
                    label={`Status: ${filters.status}`}
                    size="small"
                    onDelete={() => onFilterChange({ ...filters, status: "" })}
                  />
                )}
                {filters.aoc && (
                  <Chip
                    label={`AOC: ${filters.aoc}`}
                    size="small"
                    onDelete={() => onFilterChange({ ...filters, aoc: "" })}
                  />
                )}
                {filters.bodyType && (
                  <Chip
                    label={`Body: ${filters.bodyType === "narrow_body" ? "Narrow" : "Wide"}`}
                    size="small"
                    onDelete={() =>
                      onFilterChange({ ...filters, bodyType: "" })
                    }
                  />
                )}
                {(filters.dateFrom || filters.dateTo) && (
                  <Chip
                    label={`Date: ${filters.dateFrom || "any"} → ${filters.dateTo || "any"}`}
                    size="small"
                    onDelete={() =>
                      onFilterChange({ ...filters, dateFrom: "", dateTo: "" })
                    }
                  />
                )}
                {filters.daysOfOperation.length > 0 && (
                  <Chip
                    label={`Days: ${filters.daysOfOperation.map((d) => DAYS.find((day) => day.value === d)?.label).join(", ")}`}
                    size="small"
                    onDelete={() =>
                      onFilterChange({ ...filters, daysOfOperation: [] })
                    }
                  />
                )}
              </Box>
            )}
          </Stack>
        </Box>
      </Collapse>
    </Paper>
  );
};

export default FilterBar;
