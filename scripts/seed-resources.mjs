import * as XLSX from "xlsx";
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "..", "data");
mkdirSync(outDir, { recursive: true });

const resources = [
  {
    id: "iisc-cqst",
    title: "Centre for Quantum Science & Technology",
    org: "IISc Bangalore",
    category: "Lab",
    location: "Bangalore, India",
    lat: 13.0218,
    lng: 77.5671,
    blurb:
      "Multi-PI centre spanning superconducting qubits, trapped ions, photonics, and quantum theory. Hosts the IISc QuEST programme.",
    url: "https://cqst.iisc.ac.in",
    logo_url: "",
  },
  {
    id: "tifr-dts",
    title: "Department of Theoretical Physics",
    org: "TIFR Mumbai",
    category: "Lab",
    location: "Mumbai, India",
    lat: 19.0,
    lng: 72.8045,
    blurb:
      "Quantum information theory, condensed matter, and quantum field theory groups. Strong PhD programme; weekly open seminars.",
    url: "https://www.tifr.res.in",
    logo_url: "",
  },
  {
    id: "iitm-quantum-club",
    title: "IIT Madras Quantum Computing Club",
    org: "IIT Madras",
    category: "Student Club",
    location: "Chennai, India",
    lat: 12.9915,
    lng: 80.2336,
    blurb:
      "Student-run reading group + Qiskit hackathon hosts. Weekly sessions covering algorithms, hardware, and current papers.",
    url: "https://students.iitm.ac.in",
    logo_url: "",
  },
  {
    id: "iiserpune-qsoc",
    title: "Quantum Society",
    org: "IISER Pune",
    category: "Student Club",
    location: "Pune, India",
    lat: 18.547,
    lng: 73.808,
    blurb:
      "Undergraduate and graduate society running outreach talks, paper-club, and the annual Pune Quantum Day.",
    url: "https://www.iiserpune.ac.in",
    logo_url: "",
  },
  {
    id: "qworld-india",
    title: "QWorld India Hub",
    org: "QWorld",
    category: "Society",
    location: "Distributed (HQ Delhi)",
    lat: 28.6139,
    lng: 77.209,
    blurb:
      "Open community running QBronze / QSilver workshops in Indian universities. Free curriculum, volunteer instructors.",
    url: "https://qworld.net",
    logo_url: "",
  },
  {
    id: "qiskit-textbook",
    title: "Qiskit Learning",
    org: "IBM Quantum",
    category: "Resource",
    location: "Online",
    lat: null,
    lng: null,
    blurb:
      "Free interactive textbook + curated learning paths covering circuits, algorithms, and error correction. Updated for Qiskit 1.x.",
    url: "https://learning.quantum.ibm.com",
    logo_url: "",
  },
  {
    id: "pennylane-codebook",
    title: "PennyLane Codebook",
    org: "Xanadu",
    category: "Resource",
    location: "Online",
    lat: null,
    lng: null,
    blurb:
      "Free guided notebooks on quantum machine learning, variational circuits, and differentiable programming.",
    url: "https://codebook.xanadu.ai",
    logo_url: "",
  },
  {
    id: "openqasm-spec",
    title: "OpenQASM 3 Specification",
    org: "OpenQASM Working Group",
    category: "Open Project",
    location: "Online",
    lat: null,
    lng: null,
    blurb:
      "Reference repo for the OpenQASM 3 quantum assembly standard. Open issues for newcomers; spec discussions on GitHub.",
    url: "https://github.com/openqasm/openqasm",
    logo_url: "",
  },
  {
    id: "stim-stabilizer-sim",
    title: "Stim — Stabilizer Circuit Simulator",
    org: "Google Quantum AI",
    category: "Open Project",
    location: "Online",
    lat: null,
    lng: null,
    blurb:
      "Fast Clifford simulator and surface-code decoder. Active OSS project; good first issues for compiler / numerics work.",
    url: "https://github.com/quantumlib/Stim",
    logo_url: "",
  },
  {
    id: "rri-quantum-foundations",
    title: "Raman Research Institute — Quantum Information",
    org: "RRI Bangalore",
    category: "Lab",
    location: "Bangalore, India",
    lat: 13.0067,
    lng: 77.5808,
    blurb:
      "Foundations of quantum mechanics, photonic experiments, and continuous-variable quantum information. PhD positions yearly.",
    url: "https://www.rri.res.in",
    logo_url: "",
  },
  {
    id: "harish-chandra-quantum",
    title: "Quantum Information & Computation Group",
    org: "Harish-Chandra Research Institute",
    category: "Lab",
    location: "Allahabad, India",
    lat: 25.4358,
    lng: 81.8463,
    blurb:
      "Theory-led group focused on entanglement, quantum cryptography, and many-body quantum information.",
    url: "https://www.hri.res.in",
    logo_url: "",
  },
];

const ws = XLSX.utils.json_to_sheet(resources, {
  header: [
    "id",
    "title",
    "org",
    "category",
    "location",
    "lat",
    "lng",
    "blurb",
    "url",
    "logo_url",
  ],
});
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, ws, "Resources");
const outPath = path.join(outDir, "resources.xlsx");
writeFileSync(outPath, XLSX.write(wb, { bookType: "xlsx", type: "buffer" }));
console.log(`Wrote ${resources.length} resources to ${outPath}`);
