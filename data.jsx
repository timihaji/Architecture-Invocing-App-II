// data.jsx — seed data for Architecture Practice Billing redesign
const PROJECT = {
  job_number: "HAJ-103",
  name: "Studio Renovation",
  client: "Mehni Family",
  site: "14 Gosling Lane, Sydenham NSW 2044",
  commenced: "2026-02-03",
  target: "2026-11-30",
  status: "active",
  fee: 80000,
  phases: [
    { code: "A", name: "Pre-Design",              method: "fixed",  fee:  4000, pct:  5, progress: 100, previously_billed: 4000  },
    { code: "B", name: "Schematic Design",        method: "fixed",  fee: 12000, pct: 15, progress: 100, previously_billed: 12000 },
    { code: "C", name: "Design Development",      method: "fixed",  fee: 16000, pct: 20, progress:  75, previously_billed:  6400 },
    { code: "D", name: "Contract Documentation",  method: "fixed",  fee: 20000, pct: 25, progress:  35, previously_billed:     0 },
    { code: "E", name: "Tender",                  method: "fixed",  fee:  4000, pct:  5, progress:   0, previously_billed:     0 },
    { code: "F", name: "Contract Administration", method: "hourly", rate: 220, hours_budget: 110, hours_used: 6, previously_billed: 0 },
    { code: "G", name: "Project Closure",         method: "fixed",  fee:  4000, pct:  5, progress:   0, previously_billed:     0 },
  ],
  variations: [
    { code: "V1", name: "Council RFI response", method: "hourly", rate: 220, hours_used: 3.5, previously_billed: 770, date: "2026-03-18" },
  ],
  time_entries: [
    { date: "2026-04-16", phase: "C — Design Development",     staff: "TH", hours: 2.5, rate: 220, note: "Wall section studies",            invoiced: false },
    { date: "2026-04-15", phase: "C — Design Development",     staff: "TH", hours: 3.0, rate: 220, note: "Kitchen joinery coordination",    invoiced: false },
    { date: "2026-04-14", phase: "F — Contract Administration",staff: "TH", hours: 1.5, rate: 220, note: "Builder site meeting (pre-start)",invoiced: false },
    { date: "2026-04-10", phase: "C — Design Development",     staff: "TH", hours: 4.0, rate: 220, note: "Revised floor plan set",          invoiced: false },
    { date: "2026-04-08", phase: "F — Contract Administration",staff: "TH", hours: 1.0, rate: 220, note: "Engineer coordination call",      invoiced: false },
    { date: "2026-03-28", phase: "C — Design Development",     staff: "TH", hours: 5.5, rate: 220, note: "Materials schedule",              invoiced: true  },
  ],
  expenses: [
    { date: "2026-04-12", description: "Council DA lodgement fee",   amount:  380.00, gst:  38.00, invoiced: false },
    { date: "2026-04-05", description: "Survey — existing conditions", amount: 1450.00, gst: 145.00, invoiced: false },
    { date: "2026-03-22", description: "Printing — DA set",          amount:   84.50, gst:   8.45, invoiced: true  },
  ],
  invoices: [
    { number: "HAJ-103-001", issued: "2026-02-28", due: "2026-03-30", total: 16000, paid: 16000, status: "paid" },
    { number: "HAJ-103-002", issued: "2026-03-31", due: "2026-04-30", total:  7170, paid: 7170,  status: "paid" },
    { number: "HAJ-103-003", issued: "2026-04-16", due: "2026-05-16", total:  9690, paid: 0,     status: "sent" },
  ],
};
window.PROJECT = PROJECT;
window.fmtMoney = (n, { pennies = true } = {}) =>
  new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", minimumFractionDigits: pennies?2:0, maximumFractionDigits: pennies?2:0 }).format(n || 0);
window.fmtNum = (n, d=2) => new Intl.NumberFormat("en-AU", { minimumFractionDigits:d, maximumFractionDigits:d }).format(n||0);
window.fmtDateShort = (iso) => iso ? new Date(iso+"T00:00:00").toLocaleDateString("en-AU",{day:"2-digit",month:"short"}) : "—";
window.fmtDate = (iso) => iso ? new Date(iso+"T00:00:00").toLocaleDateString("en-AU",{day:"2-digit",month:"short",year:"numeric"}) : "—";
