"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Autocomplete, TextField } from "@mui/material";
import type { SearchResult } from "@/helpers/SearchHelper";
import styles from "@/components/curriculum.module.css";
import { resultLink } from "./resultLink";

interface Props { q: string; initialAge: string; initialType: string; ages: string[]; }

export function SearchFilters({ q, initialAge, initialType, ages }: Props) {
  const router = useRouter();
  const [age, setAge] = useState(initialAge);
  const [type, setType] = useState(initialType);
  const [query, setQuery] = useState(q);
  const [options, setOptions] = useState<SearchResult[]>([]);

  useEffect(() => {
    setOptions([]);
    if (!query.trim()) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ q: query, age, type, limit: "8" });
        const response = await fetch("/api/search?" + params, { signal: controller.signal });
        if (response.ok) {
          const data = await response.json();
          if (!controller.signal.aborted) setOptions(data.results);
        }
      } catch { /* The full search form remains usable if suggestions fail. */ }
    }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query, age, type]);

  return (
    <form className={styles.filters} action="/search" role="search">
      <Autocomplete freeSolo options={options} inputValue={query}
        sx={{ flex: "1 1 290px", minWidth: 0 }}
        onInputChange={(_, value) => setQuery(value)}
        filterOptions={items => items}
        getOptionKey={item => typeof item === "string" ? item : item.id}
        getOptionLabel={item => typeof item === "string" ? item : item.name}
        onChange={(_, item) => { if (item && typeof item !== "string") router.push(resultLink(item)); }}
        renderOption={({ key, ...props }, item) => (
          <li key={key} {...props}>
            <div>{item.name}<br /><small>{[item.type, item.age, item.programName].filter(Boolean).join(" · ")}</small></div>
          </li>
        )}
        renderInput={params => <TextField {...params} name="q" placeholder="Search lessons and studies"
          inputProps={{ ...params.inputProps, "aria-label": "Search curriculum" }} />} />
      <select name="age" aria-label="Age group" value={age} onChange={e => setAge(e.target.value)}>
        <option value="">All ages</option>
        {ages.map(value => <option key={value}>{value}</option>)}
      </select>
      <select name="type" aria-label="Resource type" value={type} onChange={e => setType(e.target.value)}>
        <option value="">All resources</option>
        <option value="program">Programs</option>
        <option value="study">Studies</option>
        <option value="lesson">Lessons</option>
      </select>
      <button type="submit">Search</button>
    </form>
  );
}
