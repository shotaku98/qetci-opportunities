import * as XLSX from "xlsx";
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "..", "data");
mkdirSync(outDir, { recursive: true });

// logo_url is OPTIONAL. If blank, the page falls back to Google's favicon
// service for the posting's domain. QETCI can paste a Google Drive *share*
// link here (must be set to "Anyone with the link can view") and the
// backend converts it to a direct-content URL automatically.
const jobs = [
  {
    id: "tifr-postdoc-cqst-2026",
    title: "Postdoctoral Fellow — Cold Atom Quantum Simulation",
    org: "TIFR Mumbai",
    location: "Mumbai, India",
    track: "Postdoc",
    blurb:
      "Two-year postdoc with the Centre for Quantum Science & Technology working on neutral-atom optical lattice experiments. Strong AMO experimental background expected.",
    deadline: "2026-06-30",
    url: "https://www.tifr.res.in/index.php/en/careers",
    posted_at: "2026-04-28",
    logo_url: "",
  },
  {
    id: "iisc-phd-cqst-2026",
    title: "PhD Position — Quantum Error Correction & Hardware",
    org: "IISc Bangalore",
    location: "Bangalore, India",
    track: "PhD",
    blurb:
      "Funded PhD studentship in superconducting qubit fabrication and surface-code experiments. Open to candidates with EE / Physics master's.",
    deadline: "2026-07-15",
    url: "https://iisc.ac.in/admissions",
    posted_at: "2026-05-01",
    logo_url: "",
  },
  {
    id: "qpiai-mle-quantum-ml",
    title: "ML Engineer — Quantum-Classical Hybrid Models",
    org: "QpiAI",
    location: "Bangalore, India",
    track: "Industry",
    blurb:
      "Build production hybrid quantum/classical ML pipelines on QpiAI Pro. Looking for 2+ yrs ML systems experience plus exposure to variational circuits.",
    deadline: "",
    url: "https://qpiai.tech/careers",
    posted_at: "2026-04-22",
    logo_url: "",
  },
  {
    id: "iitm-research-engineer-photonics",
    title: "Research Engineer — Integrated Photonic Quantum Devices",
    org: "IIT Madras",
    location: "Chennai, India",
    track: "Research",
    blurb:
      "Join the photonics group developing on-chip single-photon sources for the National Quantum Mission. Cleanroom and Python instrumentation experience required.",
    deadline: "2026-06-10",
    url: "https://www.iitm.ac.in/careers",
    posted_at: "2026-04-30",
    logo_url: "",
  },
  {
    id: "ibm-summer-quantum-intern-2026",
    title: "Summer Research Intern — Qiskit Algorithms",
    org: "IBM Research India",
    location: "Bangalore, India",
    track: "Internship",
    blurb:
      "12-week summer internship contributing to open-source Qiskit. Strong Python and graduate coursework in quantum information expected. Stipend included.",
    deadline: "2026-05-25",
    url: "https://research.ibm.com/careers",
    posted_at: "2026-04-18",
    logo_url: "",
  },
  {
    id: "mit-rle-postdoc-quantum-networks",
    title: "Postdoctoral Associate — Quantum Networking",
    org: "MIT RLE",
    location: "Cambridge, MA, USA",
    track: "Postdoc",
    blurb:
      "Build entanglement-distribution testbeds across campus fiber. PhD in physics or EE; experience with diamond NV centers or atomic memories preferred.",
    deadline: "2026-07-01",
    url: "https://www.rle.mit.edu/careers/",
    posted_at: "2026-05-02",
    logo_url: "",
  },
  {
    id: "iiser-pune-phd-condensed-matter",
    title: "PhD — Topological Quantum Matter (Theory)",
    org: "IISER Pune",
    location: "Pune, India",
    track: "PhD",
    blurb:
      "Theoretical PhD in strongly correlated and topological systems. Master's in physics with strong analytical/numerical methods background.",
    deadline: "2026-06-20",
    url: "https://www.iiserpune.ac.in/admissions",
    posted_at: "2026-04-25",
    logo_url: "",
  },
  {
    id: "psi-quantum-photonics-engineer",
    title: "Photonics Process Engineer",
    org: "PsiQuantum",
    location: "Palo Alto, CA, USA / Remote",
    track: "Industry",
    blurb:
      "Drive yield improvements on silicon photonic quantum chips. Semiconductor process integration experience is the bar; quantum knowledge is a plus, not required.",
    deadline: "",
    url: "https://psiquantum.com/careers",
    posted_at: "2026-04-20",
    logo_url: "",
  },
];

const ws = XLSX.utils.json_to_sheet(jobs, {
  header: [
    "id",
    "title",
    "org",
    "location",
    "track",
    "blurb",
    "deadline",
    "url",
    "posted_at",
    "logo_url",
  ],
});
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, ws, "Jobs");

const outPath = path.join(outDir, "jobs.xlsx");
const buf = XLSX.write(wb, { bookType: "xlsx", type: "buffer" });
writeFileSync(outPath, buf);
console.log(`Wrote ${jobs.length} rows to ${outPath}`);
