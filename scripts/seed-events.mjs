import * as XLSX from "xlsx";
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "..", "data");
mkdirSync(outDir, { recursive: true });

const events = [
  {
    id: "qip-2026-singapore",
    title: "QIP 2026 — Quantum Information Processing",
    host: "NUS / CQT Singapore",
    location: "Singapore",
    type: "Conference",
    format: "In-person",
    starts_at: "2026-01-12",
    ends_at: "2026-01-16",
    blurb:
      "Premier annual venue for theoretical quantum information. Tutorials weekend Jan 10-11. Student travel grants available.",
    url: "https://qipconference.org",
    logo_url: "",
  },
  {
    id: "iisc-qct-shortcourse-2026",
    title: "Short Course — Quantum Computing & Algorithms",
    host: "IISc CCE",
    location: "Bangalore, India",
    type: "Course",
    format: "Hybrid",
    starts_at: "2026-06-02",
    ends_at: "2026-06-14",
    blurb:
      "Two-week intensive on Qiskit, variational algorithms, and quantum error mitigation. Open to grad students and working engineers.",
    url: "https://cce.iisc.ac.in",
    logo_url: "",
  },
  {
    id: "ibm-quantum-developer-cert",
    title: "IBM Quantum Developer — Certification",
    host: "IBM",
    location: "Online",
    type: "Certification",
    format: "Virtual",
    starts_at: "",
    ends_at: "",
    blurb:
      "Self-paced certification track on Qiskit fundamentals, dynamic circuits, and runtime primitives. Recognized credential for industry roles.",
    url: "https://www.ibm.com/training/credentials",
    logo_url: "",
  },
  {
    id: "qetci-student-workshop-bombay-2026",
    title: "QETCI Student Workshop — Quantum Foundations",
    host: "QETCI × IIT Bombay",
    location: "Mumbai, India",
    type: "Student Workshop",
    format: "In-person",
    starts_at: "2026-07-19",
    ends_at: "2026-07-21",
    blurb:
      "Three-day undergraduate workshop covering quantum information basics with hands-on Qiskit labs. Travel + accommodation provided for selected students.",
    url: "https://qetci.org/events",
    logo_url: "",
  },
  {
    id: "industry-quantum-supplychain-2026",
    title: "Industry Workshop — Quantum for Supply Chain & Logistics",
    host: "FICCI Quantum Forum",
    location: "Delhi, India",
    type: "Industry Workshop",
    format: "In-person",
    starts_at: "2026-09-04",
    ends_at: "2026-09-04",
    blurb:
      "One-day applied session for enterprise leaders. Case studies from Tata, ITC, and DHL on quantum optimization pilots.",
    url: "https://ficci.in/events",
    logo_url: "",
  },
  {
    id: "qiskit-fall-fest-2026",
    title: "Qiskit Fall Fest — Hackathon Series",
    host: "IBM Quantum + Local Universities",
    location: "Multi-city, India",
    type: "Skill Development",
    format: "Hybrid",
    starts_at: "2026-10-01",
    ends_at: "2026-11-15",
    blurb:
      "Six-week hackathon series with mentor-led sessions, weekly coding challenges, and finals at IBM India. Cash prizes and internship pipelines.",
    url: "https://qiskit.org/events",
    logo_url: "",
  },
];

const ws = XLSX.utils.json_to_sheet(events, {
  header: [
    "id",
    "title",
    "host",
    "location",
    "type",
    "format",
    "starts_at",
    "ends_at",
    "blurb",
    "url",
    "logo_url",
  ],
});
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, ws, "Events");
const outPath = path.join(outDir, "events.xlsx");
writeFileSync(outPath, XLSX.write(wb, { bookType: "xlsx", type: "buffer" }));
console.log(`Wrote ${events.length} events to ${outPath}`);
