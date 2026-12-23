"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import ClearIcon from "@mui/icons-material/Clear";
import SearchIcon from "@mui/icons-material/Search";
import { Autocomplete, Box, Chip, CircularProgress, ClickAwayListener, IconButton, InputAdornment, ListItemAvatar, ListItemText, TextField, Typography } from "@mui/material";
import { resultLink } from "@/app/search/resultLink";
import type { SearchResult } from "@/helpers/SearchHelper";

interface Props {
  placeholder?: string;
  autoFocus?: boolean;
  fullWidth?: boolean;
  onSearch?: (query: string) => void;
  variant?: "outlined" | "filled" | "standard";
  size?: "small" | "medium";
  expandable?: boolean;
}

export function SearchBar({ placeholder = "Search curriculum (e.g., 'peace', 'advent', 'preschool')...", autoFocus = false, fullWidth = true, variant = "outlined", size = "medium", expandable = false }: Props) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const tooShort = query.trim().length < 2;

  useEffect(() => {
    setResults([]);
    setLoading(!tooShort);
    if (tooShort) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}&limit=8`, { signal: controller.signal });
        const data = await response.json();
        if (!controller.signal.aborted) setResults(data.results || []);
      } catch (error) {
        if (!controller.signal.aborted) console.error("Search error:", error);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query, tooShort]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) { setOpen(false); router.push(`/search?q=${encodeURIComponent(query)}`); }
  };

  const handleSelect = (result: SearchResult | null) => {
    if (!result) return;
    setOpen(false);
    setQuery("");
    router.push(resultLink(result));
  };

  const handleClear = () => {
    setQuery("");
    setOpen(false);
    if (expandable) {
      setExpanded(false);
    } else {
      inputRef.current?.focus();
    }
  };

  const handleClickAway = () => {
    setOpen(false);
    if (expandable && !query) { setExpanded(false); }
  };

  const handleExpand = () => { setExpanded(true); setTimeout(() => inputRef.current?.focus(), 100); };

  if (expandable && !expanded) {
    return (
      <Box sx={{ height: 40, display: "flex", alignItems: "center" }}>
        <Box
          component="button"
          type="button"
          aria-label="Search curriculum"
          onClick={handleExpand}
          sx={{
            border: 0,
            color: "inherit",
            font: "inherit",
            display: "flex",
            alignItems: "center",
            backgroundColor: "rgba(255, 255, 255, 0.15)",
            borderRadius: 2,
            px: 1.5,
            height: 40,
            cursor: "pointer",
            transition: "background-color 0.2s",
            "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.25)" }
          }}>
          <SearchIcon sx={{ color: "inherit", fontSize: 20 }} />
          <Typography variant="body2" sx={{ color: "inherit", opacity: 0.9, display: { xs: "none", md: "block" }, ml: 1 }}>
            Search...
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <ClickAwayListener onClickAway={handleClickAway}>
      <Box
        sx={{
          // The header has no room beside the logo on small screens, so there the open search covers the bar.
          position: expandable ? { xs: "absolute", md: "static" } : "static",
          left: 8,
          right: 8,
          zIndex: 1,
          width: expandable ? { xs: "auto", md: 400 } : fullWidth ? "100%" : "auto",
          height: expandable ? 40 : "auto",
          display: "flex",
          alignItems: "center"
        }}>
        <form onSubmit={handleSubmit} role="search" style={{ width: "100%", margin: 0 }}>
          <Autocomplete
            fullWidth
            size={size}
            options={results}
            value={null}
            inputValue={query}
            open={open && !!query}
            onOpen={() => setOpen(true)}
            onClose={() => setOpen(false)}
            onInputChange={(_, value, reason) => { if (reason === "input") { setQuery(value); setOpen(true); } }}
            onChange={(_, result) => handleSelect(result)}
            filterOptions={items => items}
            getOptionKey={result => result.id}
            getOptionLabel={result => result.name}
            clearOnBlur={false}
            loading={loading}
            loadingText="Searching..."
            noOptionsText={tooShort ? "Type at least 2 characters to search" : `No results found for "${query}"`}
            renderOption={({ key, ...optionProps }, result) => (
              <li key={key} {...optionProps}>
                <ListItemAvatar sx={{ mr: 2 }}>
                  <Box sx={{ width: 80, height: 45, borderRadius: 1, overflow: "hidden", backgroundColor: "grey.200" }}>
                    {result.image ? (
                      <img src={result.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "grey.500" }}>
                        {result.name?.charAt(0)}
                      </Box>
                    )}
                  </Box>
                </ListItemAvatar>
                <ListItemText
                  sx={{ overflow: "hidden" }}
                  primary={
                    <Box component="span" sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Typography component="span" variant="body2" fontWeight="medium" color="text.primary" noWrap>
                        {result.name}
                      </Typography>
                      <Chip component="span" label={result.type} size="small" variant="outlined" sx={{ fontSize: "0.6rem", height: 18, flexShrink: 0 }} />
                    </Box>
                  }
                  secondary={
                    <Typography variant="caption" color="text.secondary" component="span" noWrap sx={{ display: "block" }}>
                      {[
                        result.type === "study" && result.programName,
                        result.age,
                        result.categories,
                        result.lessonCount ? `${result.lessonCount} lessons` : ""
                      ].filter(Boolean).join(" • ")}
                    </Typography>
                  }
                />
              </li>
            )}
            renderInput={params => (
              <TextField
                {...params}
                inputRef={inputRef}
                variant={variant}
                placeholder={placeholder}
                autoFocus={autoFocus || expandable}
                slotProps={{
                  htmlInput: { ...params.inputProps, "aria-label": "Search curriculum" },
                  input: {
                    ...params.InputProps,
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon color="action" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        {loading ? (
                          <CircularProgress size={20} />
                        ) : query ? (
                          <IconButton size="small" aria-label="Clear search" onClick={handleClear}>
                            <ClearIcon fontSize="small" />
                          </IconButton>
                        ) : null}
                      </InputAdornment>
                    )
                  }
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    backgroundColor: "rgba(255, 255, 255, 0.95)",
                    borderRadius: 2,
                    ...(expandable && { height: 40 }),
                    "&:hover": { backgroundColor: "white" },
                    "&.Mui-focused": { backgroundColor: "white" }
                  }
                }}
              />
            )}
          />
        </form>
      </Box>
    </ClickAwayListener>
  );
}
