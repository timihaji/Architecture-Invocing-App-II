// app.jsx — root, tweaks, state
const { useState, useEffect } = React;

function Tweaks({ theme, setTheme, tplPreview, setTplPreview }) {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    const handler = (e) => {
      if (e.data?.type === "__activate_edit_mode") setOpen(true);
      if (e.data?.type === "__deactivate_edit_mode") setOpen(false);
    };
    window.addEventListener("message", handler);
    window.parent.postMessage({ type: "__edit_mode_available" }, "*");
    return () => window.removeEventListener("message", handler);
  }, []);
  if (!open) return null;
  return (
    <div className="tweaks">
      <h4>Tweaks <button className="btn-ghost" style={{ fontSize: 14, color: "var(--muted)" }} onClick={() => setOpen(false)}>×</button></h4>
      <div className="tweak-row">
        <div className="lbl">Aesthetic variation</div>
        <div className="seg">
          <button className={theme==="paper" ? "on" : ""} onClick={() => setTheme("paper")}>Paper</button>
          <button className={theme==="atelier" ? "on" : ""} onClick={() => setTheme("atelier")}>Atelier</button>
          <button className={theme==="studio" ? "on" : ""} onClick={() => setTheme("studio")}>Studio</button>
        </div>
        <div style={{ fontFamily:"var(--ff-mono)", fontSize: 10, color:"var(--faint)", letterSpacing:"0.04em" }}>
          {theme === "paper" && "Safe · humanist sans · graphite"}
          {theme === "atelier" && "Interesting · serif · clay accent"}
          {theme === "studio" && "Bold · oversized serif · ink-blue"}
        </div>
      </div>
      <div className="tweak-row">
        <div className="lbl">PDF template</div>
        <div className="seg">
          <button className={tplPreview==="atelier" ? "on" : ""} onClick={() => setTplPreview("atelier")}>Atelier</button>
          <button className={tplPreview==="schedule" ? "on" : ""} onClick={() => setTplPreview("schedule")}>Schedule</button>
          <button className={tplPreview==="column" ? "on" : ""} onClick={() => setTplPreview("column")}>Column</button>
          <button className={tplPreview==="visual" ? "on" : ""} onClick={() => setTplPreview("visual")}>Visual</button>
        </div>
      </div>
    </div>
  );
}

function App() {
  const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
    "theme": "atelier",
    "template": "atelier"
  }/*EDITMODE-END*/;

  const [theme, setTheme] = useState(TWEAK_DEFAULTS.theme);
  const [tab, setTab] = useState("builder");
  const [draft, setDraft] = useState({
    invoice_no: "HAJ-103-004",
    issue_date: "2026-04-30",
    due_date: "2026-05-30",
    template: TWEAK_DEFAULTS.template,
    include_variations: true,
    include_expenses: true,
    picks: {
      A: { on: false },
      B: { on: false },
      C: { on: true, claim: 75 },  // go from 40% → 75%
      D: { on: true, claim: 35 },  // go from 0% → 35%
      E: { on: false },
      F: { on: true, hours: 6 },
      G: { on: false },
    },
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem("arch-theme", theme); } catch {}
  }, [theme]);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("arch-theme");
      if (saved) setTheme(saved);
    } catch {}
  }, []);

  // sync preview template
  const setTplPreview = (t) => setDraft(d => ({ ...d, template: t }));

  const project = window.PROJECT;
  const billed = project.phases.reduce((s,p) => s + p.previously_billed, 0) + project.variations.reduce((s,v) => s + v.previously_billed, 0);
  const outstanding = project.invoices.reduce((s,i) => s + (i.total - i.paid), 0);
  // weighted progress by fee
  const totalFee = project.phases.filter(p=>p.method==="fixed").reduce((s,p)=>s+p.fee, 0);
  const weighted = project.phases.filter(p=>p.method==="fixed").reduce((s,p) => s + (p.progress/100) * (p.fee/totalFee) * 100, 0);
  const progress = Math.round(weighted);

  const counts = {
    phases: project.phases.length + project.variations.length,
    time: project.time_entries.length,
    expenses: project.expenses.length,
    invoices: project.invoices.length,
  };

  return (
    <div className="app" data-screen-label="01 Project Detail">
      <window.Sidebar active="projects" onNav={() => {}} />
      <main className="main">
        <window.Topbar onOpenBuilder={() => setTab("builder")} />
        <div className="page">
          <window.Hero project={project} billed={billed} outstanding={outstanding} progress={progress} />
          <window.Tabs tab={tab} setTab={setTab} counts={counts} />
          <div key={tab}>
            {tab === "overview" && <window.OverviewTab project={project} billed={billed} />}
            {tab === "phases"   && <window.PhasesTab project={project} />}
            {tab === "time"     && <window.TimeTab project={project} />}
            {tab === "expenses" && <window.ExpensesTab project={project} />}
            {tab === "invoices" && <window.InvoicesTab project={project} onNew={() => setTab("builder")} />}
            {tab === "builder"  && <window.Builder project={project} draft={draft} setDraft={setDraft} />}
          </div>
        </div>
      </main>
      <Tweaks theme={theme} setTheme={setTheme} tplPreview={draft.template} setTplPreview={setTplPreview} />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
