// components.jsx — shared small components + invoice preview templates
const { useState, useMemo, useEffect, useRef } = React;

/* ── Sidebar ─────────────────────────────────────────────────────── */
function Sidebar({ active, onNav }) {
  const items = [
    { k: "dashboard", label: "Overview", count: null },
    { k: "projects",  label: "Projects", count: 12 },
    { k: "clients",   label: "Clients",  count: 18 },
    { k: "invoices",  label: "Invoices", count: 34 },
    { k: "time",      label: "Time",     count: null },
  ];
  const projects = [
    { code: "HAJ-103", name: "Studio Renovation", active: true },
    { code: "HAJ-102", name: "Petersham Terrace" },
    { code: "HAJ-101", name: "Erskineville House" },
    { code: "HAJ-100", name: "Annandale Workers Cottage" },
    { code: "HAJ-098", name: "Rozelle Studio" },
    { code: "HAJ-096", name: "Newtown Shopfit" },
  ];
  return (
    <aside className="sidebar">
      <div>
        <div className="brand-mark">
          <span className="sq" />
          <div>
            <h1>Hajnady</h1>
            <div className="brand-sub">Architects · Practice</div>
          </div>
        </div>
      </div>

      <div className="nav-group">
        <div className="mono-label">Practice</div>
        {items.map((it) => (
          <button
            key={it.k}
            className={`nav-item ${it.k === "projects" ? "is-active" : ""}`}
            onClick={() => onNav(it.k)}
          >
            <span>{it.label}</span>
            {it.count != null && <span className="count">{it.count}</span>}
          </button>
        ))}
      </div>

      <div className="proj-list">
        <div className="mono-label">Active projects</div>
        {projects.map((p) => (
          <button key={p.code} className={`proj-row ${p.active ? "is-active" : ""}`}>
            <span className="code">{p.code}</span>
            <span className="nm">{p.name}</span>
          </button>
        ))}
      </div>

      <div className="sidebar-foot">
        <div>Timothy Hajnady</div>
        <div style={{ marginTop: 4, color: "var(--faint)" }}>FY 25/26</div>
      </div>
    </aside>
  );
}

/* ── Topbar ──────────────────────────────────────────────────────── */
function Topbar({ onOpenBuilder }) {
  return (
    <div className="topbar">
      <div className="breadcrumb">
        <span>Projects</span>
        <span className="sep">—</span>
        <strong>HAJ-103</strong>
        <span className="sep">—</span>
        <span>Studio Renovation</span>
      </div>
      <div className="top-actions">
        <button className="btn btn-sm btn-ghost">Export</button>
        <button className="btn btn-sm btn-ghost">Log time</button>
        <button className="btn btn-sm btn-accent" onClick={onOpenBuilder}>
          New invoice
          <span className="kbd">N</span>
        </button>
      </div>
    </div>
  );
}

/* ── Hero ────────────────────────────────────────────────────────── */
function Hero({ project, billed, outstanding, progress }) {
  const fixedPhases = project.phases.filter(p => p.method === "fixed");
  const totalFixed = fixedPhases.reduce((s,p) => s + p.fee, 0);
  const [hoverPhase, setHoverPhase] = useState(null);
  const hovered = hoverPhase ? fixedPhases.find(p => p.code === hoverPhase) : null;

  return (
    <section className="hero fade-in">
      <div>
        <div className="hero-code">{project.job_number} · {project.status.toUpperCase()}</div>
        <h2>{project.name}</h2>
        <div className="hero-meta">
          <strong>{project.client}</strong><br/>
          {project.site}<br/>
          <span style={{ color: "var(--faint)" }}>Commenced {window.fmtDate(project.commenced)} · Target {window.fmtDate(project.target)}</span>
        </div>

        {/* Fee progress chart */}
        <div style={{ marginTop: 40 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12 }}>
            <div className="mono-label">Fee progress · by phase</div>
            <div style={{ fontFamily: "var(--ff-mono)", fontSize: 10.5, color: "var(--muted)", letterSpacing: "0.06em" }}>
              {window.fmtMoney(billed, { pennies:false })} / {window.fmtMoney(project.fee, { pennies:false })}
            </div>
          </div>
          <div style={{ position: "relative" }}>
            <div style={{ display: "flex", height: 32, border: "1px solid var(--rule)", overflow: "hidden" }}
                 onMouseLeave={() => setHoverPhase(null)}>
              {fixedPhases.map((ph, i) => {
                const w = (ph.fee / totalFixed) * 100;
                const billedPct = Math.round((ph.previously_billed / ph.fee) * 100);
                const isHover = hoverPhase === ph.code;
                return (
                  <div key={ph.code}
                    onMouseEnter={() => setHoverPhase(ph.code)}
                    style={{
                      width: `${w}%`,
                      borderRight: i === fixedPhases.length - 1 ? "0" : "1px solid var(--rule)",
                      position: "relative",
                      background: isHover ? "var(--hover)" : "var(--bg-raised)",
                      cursor: "pointer",
                      transition: "background 120ms",
                    }}>
                    <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${billedPct}%`, background: "var(--ink)" }} />
                    <div style={{ position: "absolute", left: `${billedPct}%`, top: 0, bottom: 0, width: `${Math.max(0, ph.progress - billedPct)}%`, background: "var(--accent)", opacity: 0.35 }} />
                    {isHover && <div style={{ position:"absolute", inset:0, border:"1.5px solid var(--ink)", pointerEvents:"none" }} />}
                  </div>
                );
              })}
            </div>
            {hovered && (() => {
              const billedPct = Math.round((hovered.previously_billed / hovered.fee) * 100);
              const unbilledProgress = Math.max(0, hovered.progress - billedPct);
              const unbilledAmt = hovered.fee * unbilledProgress / 100;
              const remainingAmt = hovered.fee - hovered.previously_billed - unbilledAmt;
              return (
                <div style={{ position: "absolute", top: "calc(100% + 40px)", left: 0, right: 0, zIndex: 5, pointerEvents: "none" }}>
                  <div style={{ background: "var(--bg-raised)", border: "1px solid var(--ink)", padding: "14px 16px", display: "grid", gridTemplateColumns: "auto 1fr", gap: "4px 20px", maxWidth: 420, boxShadow: "0 10px 30px -10px rgba(0,0,0,0.15)" }}>
                    <div style={{ gridColumn: "1 / -1", fontFamily: "var(--ff-mono)", fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--muted)", marginBottom: 6 }}>
                      {hovered.code} · {hovered.name}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--muted)" }}>Agreed fee</div>
                    <div className="num" style={{ fontSize: 12, textAlign: "right" }}>{window.fmtMoney(hovered.fee, { pennies:false })} · {Math.round((hovered.fee/totalFixed)*100)}% of project</div>
                    <div style={{ fontSize: 12, color: "var(--muted)" }}>Billed</div>
                    <div className="num" style={{ fontSize: 12, textAlign: "right", color: "var(--ink)" }}>{window.fmtMoney(hovered.previously_billed, { pennies:false })} · {billedPct}%</div>
                    <div style={{ fontSize: 12, color: "var(--muted)" }}>Work done, not billed</div>
                    <div className="num" style={{ fontSize: 12, textAlign: "right" }}>{window.fmtMoney(unbilledAmt, { pennies:false })} · {unbilledProgress}%</div>
                    <div style={{ fontSize: 12, color: "var(--muted)" }}>Remaining</div>
                    <div className="num" style={{ fontSize: 12, textAlign: "right", color: "var(--muted)" }}>{window.fmtMoney(remainingAmt, { pennies:false })} · {100 - hovered.progress}%</div>
                  </div>
                </div>
              );
            })()}
          </div>
          <div style={{ display: "flex", marginTop: 8 }}>
            {fixedPhases.map((ph, i) => {
              const w = (ph.fee / totalFixed) * 100;
              return (
                <div key={ph.code} style={{
                  width: `${w}%`,
                  fontFamily: "var(--ff-mono)",
                  fontSize: 9.5,
                  letterSpacing: "0.06em",
                  color: "var(--muted)",
                  textTransform: "uppercase",
                  paddingLeft: i === 0 ? 0 : 4,
                  overflow: "hidden",
                  whiteSpace: "nowrap",
                  textOverflow: "ellipsis",
                }}>{ph.code}</div>
              );
            })}
          </div>
          <div style={{ display: "flex", gap: 18, marginTop: 16, fontFamily: "var(--ff-mono)", fontSize: 9.5, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--muted)" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 10, height: 10, background: "var(--ink)" }} />Billed</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 10, height: 10, background: "var(--accent)", opacity: 0.35 }} />Work done, not billed</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 10, height: 10, background: "var(--bg-raised)", border: "1px solid var(--rule)" }} />Remaining</span>
          </div>
        </div>
      </div>
      <div className="hero-kpis">
        <div className="kpi">
          <div className="mono-label">Agreed fee</div>
          <div className="val num">{window.fmtMoney(project.fee, { pennies:false })}</div>
          <div className="sub">ex. GST · fixed</div>
        </div>
        <div className="kpi">
          <div className="mono-label">Billed to date</div>
          <div className="val num">{window.fmtMoney(billed, { pennies:false })}</div>
          <div className="sub">{Math.round(billed / project.fee * 100)}% of fee</div>
        </div>
        <div className="kpi">
          <div className="mono-label">Completion</div>
          <div className="val num">{progress}%</div>
          <div className="sub">weighted across phases</div>
        </div>
        <div className={`kpi ${outstanding > 0 ? "is-warn" : ""}`}>
          <div className="mono-label">Outstanding</div>
          <div className="val num">{window.fmtMoney(outstanding, { pennies:false })}</div>
          <div className="sub">{outstanding > 0 ? "1 invoice, due 16 May" : "nothing due"}</div>
        </div>
      </div>
    </section>
  );
}

/* ── Tabs ────────────────────────────────────────────────────────── */
function Tabs({ tab, setTab, counts }) {
  const tabs = [
    { k: "overview", label: "Overview" },
    { k: "phases",   label: "Phases",   count: counts.phases },
    { k: "time",     label: "Time",     count: counts.time },
    { k: "expenses", label: "Expenses", count: counts.expenses },
    { k: "invoices", label: "Invoices", count: counts.invoices },
    { k: "builder",  label: "New invoice" },
  ];
  return (
    <div className="tabs">
      {tabs.map((t) => (
        <button
          key={t.k}
          className={`tab ${tab === t.k ? "is-active" : ""}`}
          onClick={() => setTab(t.k)}
        >
          {t.label}
          {t.count != null && <span className="count">{String(t.count).padStart(2, "0")}</span>}
        </button>
      ))}
    </div>
  );
}

/* ── Section head ────────────────────────────────────────────────── */
function SectionHead({ n, title, meta, children }) {
  return (
    <div className="section-head">
      <div className="num-tag">{n}</div>
      <h3>{title}</h3>
      {meta ? <div className="meta">{meta}</div> : <div/>}
      {children}
    </div>
  );
}

Object.assign(window, { Sidebar, Topbar, Hero, Tabs, SectionHead });
