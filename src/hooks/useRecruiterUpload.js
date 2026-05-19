// src/hooks/useRecruiterUpload.js
// Encapsulates all Excel/CSV parsing logic into a reusable hook.

import { useState } from "react";
import * as XLSX from "xlsx";

const COLUMN_ALIASES = {
  name:    ["name", "recruiter", "contact", "first"],
  email:   ["email", "mail", "e-mail"],
  company: ["company", "org", "employer", "firm"],
};

function getColumn(row, aliases) {
  for (const alias of aliases) {
    const key = Object.keys(row).find(
      (k) => k.toLowerCase().trim().includes(alias)
    );
    if (key) return String(row[key]).trim();
  }
  return "";
}

export function useRecruiterUpload() {
  const [recruiters, setRecruiters] = useState([]);
  const [error, setError]           = useState("");
  const [selected, setSelected]     = useState(new Set());

  const parseFile = (file) => {
    if (!file) return;
    setError("");

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const wb   = XLSX.read(ev.target.result, { type: "binary" });
        const ws   = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(ws, { defval: "" });

        if (!rows.length) {
          setError("Sheet is empty.");
          return;
        }

        const normalized = rows
          .map((r, i) => ({
            id:      i,
            name:    getColumn(r, COLUMN_ALIASES.name) || `Recruiter ${i + 1}`,
            email:   getColumn(r, COLUMN_ALIASES.email),
            company: getColumn(r, COLUMN_ALIASES.company),
          }))
          .filter((r) => r.email && r.email.includes("@"));

        if (!normalized.length) {
          setError("No valid email column found. Add a column named 'Email'.");
          return;
        }

        setRecruiters(normalized);
        setSelected(new Set(normalized.map((r) => r.id)));
      } catch {
        setError("Could not parse file. Please upload a valid .xlsx or .csv.");
      }
    };
    reader.readAsBinaryString(file);
  };

  const toggleOne = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    setSelected((prev) =>
      prev.size === recruiters.length
        ? new Set()
        : new Set(recruiters.map((r) => r.id))
    );
  };

  return { recruiters, error, selected, parseFile, toggleOne, toggleAll };
}
