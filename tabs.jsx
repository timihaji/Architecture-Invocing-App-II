// tabs.jsx — tab panels: Overview, Phases, Time, Expenses, Invoices
const { useState: _useStateTab, useMemo: _useMemoTab } = React;

/* ── Overview ────────────────────────────────────────────────────── */
function OverviewTab({ project, billed }) {
  // compute weighted fee & cashflow simple
  const cashflow = [
    { m: "Feb", inv: 16000, paid: 16000 },
    { m: "Mar", inv: 7170, paid: 7170 },
    { m: "Apr", inv: 9690, paid: 0 },
    { m: "May", inv: 0, paid: 0 },
    { m: "Jun", inv: 0, paid: 0 },
    { m: "Jul", inv: 0, paid: 0 },
  ];
  const max = Math.max(...cashflow.map(c => Math.max(c.inv, c.paid)));
  const phaseWithFee = project.phases.filter(p => p.method === "fixed");
  const totalFee = phaseWithFee.reduce((s,p) => s + p.fee, 0);

  const recent = [
    { d: "2026-04-16", kind: "Invoice", txt: "HAJ-103-003 issued · $9,690.00" },
    { d: "2026-04-16", kind: "Time",    txt: "TH · 2.5 hrs · Wall section studies" },
    { d: "2026-04-15", kind: "Time",    txt: "TH · 3.0 hrs · Kitchen joinery coordination" },
    { d: "2026-04-14", kind: "Phase",   txt: "Design Development · 75% complete" },
    { d: "2026-04-12", kind: "Expense", txt: "Council DA lodgement fee · $418.00" },
    { d: "2026-03-31", kind: "Invoice", txt: "HAJ-103-002 paid · $7,170.00" },
  ];

  return (
    <div className="fade-in">
      <section className="section" style={{ marginTop: 0 }}>
        <window.SectionHead n="01" title="Fee progress" meta="by phase · % of agreed fee" />
        <div style={{ display:"grid", gap: 18 }}>
          {phaseWithFee.map((ph) => {
            const billedPct = Math.round((ph.previously_billed / ph.fee) * 100);
            return (
              <div key={ph.code} style={{ display:"grid", gridTemplateColumns: "32px 1fr 140px 160px", gap: 24, alignItems: "center" }}>
                <div style={{ fontFamily: "var(--ff-mono)", fontSize: 10.5, letterSpacing: "0.08em", color: "var(--muted)" }}>{ph.code}</div>
                <div>
                  <div style={{ fontSize: 14 }}>{ph.name}</div>
                  <div className="progress-bar" style={{ marginTop: 12, height: 1 }}>
                    <span style={{ width: `${billedPct}%`, background: "var(--ink)" }} />
                    <span style={{ width: `${ph.progress}%`, background: "var(--rule)", height: 1, top: 0 }} />
                  </div>
                </div>
                <div style={{ fontFamily: "var(--ff-mono)", fontSize: 11, color: "var(--muted)", textAlign: "right" }}>
                  {billedPct}% billed · {ph.progress}% done
                </div>
                <div style={{ textAlign: "right", fontFamily: "var(--ff-display)", fontSize: 18, fontWeight: "var(--display-weight)", letterSpacing: "var(--display-letter)" }} className="num">
                  {window.fmtMoney(ph.fee, { pennies: false })}
                </div>
              </div>
            );
          })}
          <div style={{ display:"grid", gridTemplateColumns: "32px 1fr 140px 160px", gap: 24, paddingTop: 16, borderTop: "1px solid var(--rule)", alignItems: "baseline" }}>
            <div></div>
            <div style={{ fontFamily: "var(--ff-mono)", fontSize: 10, letterSpacing: "0.14em", color: "var(--muted)", textTransform: "uppercase" }}>Fixed fee subtotal</div>
            <div></div>
            <div style={{ textAlign: "right", fontFamily: "var(--ff-display)", fontSize: 22, fontWeight: "var(--display-weight)", letterSpacing: "var(--display-letter)" }} className="num">
              {window.fmtMoney(totalFee, { pennies: false })}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <window.SectionHead n="02" title="Cashflow" meta="last 6 months · AUD ex. GST" />
        <div className="chart-wrap" style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 4, alignItems: "end", height: 200, paddingBottom: 16, borderBottom: "1px solid var(--rule-2)" }}>
          {cashflow.map((c, i) => {
            const h1 = max ? (c.inv / max) * 160 : 0;
            const h2 = max ? (c.paid / max) * 160 : 0;
            return (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2, alignItems: "end", height: 180 }}>
                <div style={{ background: "var(--rule)", height: h1 }} title={`Invoiced ${window.fmtMoney(c.inv)}`} />
                <div style={{ background: "var(--ink)", height: h2 }} title={`Paid ${window.fmtMoney(c.paid)}`} />
              </div>
            );
          })}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 4, paddingTop: 10, fontFamily: "var(--ff-mono)", fontSize: 10, color: "var(--muted)", letterSpacing: "0.08em" }}>
          {cashflow.map((c, i) => <div key={i} style={{ textAlign: "center" }}>{c.m.toUpperCase()}</div>)}
        </div>
        <div style={{ display: "flex", gap: 20, marginTop: 16, fontFamily: "var(--ff-mono)", fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--muted)" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 10, height: 10, background: "var(--rule)" }} />Invoiced</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 10, height: 10, background: "var(--ink)" }} />Paid</span>
        </div>
      </section>

      <section className="section">
        <window.SectionHead n="03" title="Recent activity" meta="last 30 days" />
        <div style={{ display: "grid", gap: 0 }}>
          {recent.map((r, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "80px 80px 1fr", gap: 24, padding: "14px 0", borderBottom: "1px solid var(--rule-2)", alignItems: "baseline" }}>
              <div style={{ fontFamily: "var(--ff-mono)", fontSize: 11, color: "var(--muted)", letterSpacing: "0.04em" }}>{window.fmtDateShort(r.d)}</div>
              <div className="mono-label" style={{ fontSize: 9.5 }}>{r.kind}</div>
              <div style={{ fontSize: 13.5, color: "var(--ink-2)" }}>{r.txt}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ── Phases ──────────────────────────────────────────────────────── */
function PhasesTab({ project }) {
  const billedTotal = project.phases.reduce((s, p) => s + p.previously_billed, 0);
  return (
    <div className="fade-in">
      <section className="section" style={{ marginTop: 0 }}>
        <window.SectionHead n="01" title="Work breakdown" meta={`${project.phases.length} phases · ${project.variations.length} variation`} />
        <table className="dt">
          <thead>
            <tr>
              <th style={{ width: 40 }}></th>
              <th>Phase</th>
              <th>Method</th>
              <th>Progress</th>
              <th className="num">Fee / Rate</th>
              <th className="num">Billed</th>
              <th className="num">Remaining</th>
            </tr>
          </thead>
          <tbody>
            {project.phases.map((ph) => {
              const isHourly = ph.method === "hourly";
              const remaining = isHourly
                ? (ph.hours_budget - (ph.hours_used || 0)) * ph.rate
                : ph.fee - ph.previously_billed;
              return (
                <tr key={ph.code}>
                  <td><span className="phase-code">{ph.code}</span></td>
                  <td>
                    <div style={{ color: "var(--ink)", fontSize: 14 }}>{ph.name}</div>
                    <div className="mono" style={{ paddingTop: 2, padding: 0 }}>
                      <span style={{ fontFamily:"var(--ff-mono)", fontSize: 10.5, color:"var(--muted)", letterSpacing:"0.04em" }}>
                        {ph.pct ? `${ph.pct}% of fee` : `${ph.hours_budget} hr budget`}
                      </span>
                    </div>
                  </td>
                  <td className="mono">{isHourly ? "Hourly" : "Fixed"}</td>
                  <td>
                    <div className="progress">
                      <div className={`progress-bar ${isHourly ? "is-hourly" : ""}`}>
                        <span style={{ width: `${isHourly ? Math.min(100, (ph.hours_used / ph.hours_budget) * 100) : ph.progress}%` }} />
                      </div>
                      <div className="progress-pct">{isHourly ? `${ph.hours_used}/${ph.hours_budget}h` : `${ph.progress}%`}</div>
                    </div>
                  </td>
                  <td className="num">{isHourly ? `${window.fmtMoney(ph.rate)}/hr` : window.fmtMoney(ph.fee, { pennies:false })}</td>
                  <td className="num">{window.fmtMoney(ph.previously_billed, { pennies:false })}</td>
                  <td className="num" style={{ color: "var(--muted)" }}>{window.fmtMoney(remaining, { pennies:false })}</td>
                </tr>
              );
            })}
            {project.variations.map((v) => (
              <tr key={v.code}>
                <td><span className="phase-code is-var">{v.code}</span></td>
                <td>
                  <div style={{ color: "var(--ink)", fontSize: 14 }}>{v.name}</div>
                  <div style={{ fontFamily:"var(--ff-mono)", fontSize: 10.5, color:"var(--accent-text)", letterSpacing:"0.1em", textTransform: "uppercase", paddingTop: 2 }}>Variation · approved {window.fmtDateShort(v.date)}</div>
                </td>
                <td className="mono">Hourly</td>
                <td>
                  <div className="progress">
                    <div className="progress-bar is-hourly">
                      <span style={{ width: `${Math.min(100, (v.hours_used / 10) * 100)}%` }} />
                    </div>
                    <div className="progress-pct">{v.hours_used}h</div>
                  </div>
                </td>
                <td className="num">{window.fmtMoney(v.rate)}/hr</td>
                <td className="num">{window.fmtMoney(v.previously_billed, { pennies:false })}</td>
                <td className="num" style={{ color:"var(--muted)" }}>open</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={5}>Billed to date</td>
              <td className="num">{window.fmtMoney(billedTotal, { pennies: false })}</td>
              <td className="num" style={{ color:"var(--muted)" }}>of {window.fmtMoney(project.fee, { pennies: false })}</td>
            </tr>
          </tfoot>
        </table>
      </section>
    </div>
  );
}

/* ── Time ────────────────────────────────────────────────────────── */
function TimeTab({ project }) {
  const [filter, setFilter] = _useStateTab("open");
  const rows = project.time_entries.filter((e) => filter === "all" || (filter === "open" && !e.invoiced) || (filter === "billed" && e.invoiced));
  const totalHours = rows.reduce((s,r) => s + r.hours, 0);
  const totalValue = rows.reduce((s,r) => s + r.hours * r.rate, 0);
  return (
    <div className="fade-in">
      <section className="section" style={{ marginTop: 0 }}>
        <window.SectionHead n="01" title="Time entries" meta={`${rows.length} entries · ${totalHours.toFixed(1)} hours`} />

        <div className="filter-bar">
          {[["open","Uninvoiced"],["billed","On invoices"],["all","All"]].map(([k,l]) => (
            <button key={k} className={`chip ${filter === k ? "on" : ""}`} onClick={() => setFilter(k)}>{l}</button>
          ))}
          <input className="search-input" placeholder="Search descriptions…" />
        </div>

        <table className="dt">
          <thead>
            <tr>
              <th style={{ width: 90 }}>Date</th>
              <th>Phase</th>
              <th>Description</th>
              <th>Staff</th>
              <th className="num">Hours</th>
              <th className="num">Rate</th>
              <th className="num">Amount</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td className="mono">{window.fmtDateShort(r.date)}</td>
                <td>{r.phase}</td>
                <td style={{ color: "var(--ink-2)" }}>{r.note}</td>
                <td className="mono">{r.staff}</td>
                <td className="num">{r.hours.toFixed(1)}</td>
                <td className="num">{window.fmtMoney(r.rate)}</td>
                <td className="num">{window.fmtMoney(r.hours * r.rate)}</td>
                <td style={{ textAlign: "right" }}>
                  {r.invoiced
                    ? <span className="pill pill-paid pill-dot">Billed</span>
                    : <span className="pill pill-active">Open</span>}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={4}>{filter === "open" ? "Ready to invoice" : filter === "billed" ? "On invoices" : "All entries"}</td>
              <td className="num">{totalHours.toFixed(1)}</td>
              <td></td>
              <td className="num">{window.fmtMoney(totalValue)}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </section>
    </div>
  );
}

/* ── Expenses ────────────────────────────────────────────────────── */
function ExpensesTab({ project }) {
  const rows = project.expenses;
  const open = rows.filter(e => !e.invoiced);
  return (
    <div className="fade-in">
      <section className="section" style={{ marginTop: 0 }}>
        <window.SectionHead n="01" title="Expenses & disbursements" meta={`${open.length} uninvoiced · ${window.fmtMoney(open.reduce((s,e)=>s+e.amount, 0))} open`} />
        <table className="dt">
          <thead>
            <tr>
              <th style={{ width: 90 }}>Date</th>
              <th>Description</th>
              <th className="num">Amount</th>
              <th className="num">GST</th>
              <th className="num">Total</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((e, i) => (
              <tr key={i}>
                <td className="mono">{window.fmtDateShort(e.date)}</td>
                <td>{e.description}</td>
                <td className="num">{window.fmtMoney(e.amount)}</td>
                <td className="num" style={{ color: "var(--muted)" }}>{window.fmtMoney(e.gst)}</td>
                <td className="num">{window.fmtMoney(e.amount + e.gst)}</td>
                <td style={{ textAlign:"right" }}>
                  {e.invoiced
                    ? <span className="pill pill-paid pill-dot">Billed</span>
                    : <span className="pill pill-active">Open</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

/* ── Invoices ────────────────────────────────────────────────────── */
function InvoicesTab({ project, onNew }) {
  return (
    <div className="fade-in">
      <section className="section" style={{ marginTop: 0 }}>
        <window.SectionHead n="01" title="Invoices issued" meta={`${project.invoices.length} invoices`}>
          <div><button className="btn btn-sm btn-primary" onClick={onNew}>New invoice</button></div>
        </window.SectionHead>

        <table className="dt">
          <thead>
            <tr>
              <th style={{ width: 140 }}>Number</th>
              <th>Issued</th>
              <th>Due</th>
              <th className="num">Total</th>
              <th className="num">Paid</th>
              <th className="num">Outstanding</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {project.invoices.map((inv, i) => {
              const outstanding = inv.total - inv.paid;
              const overdue = inv.status !== "paid" && new Date(inv.due) < new Date("2026-04-17");
              return (
                <tr key={i}>
                  <td style={{ fontFamily: "var(--ff-mono)", fontSize: 12.5 }}>{inv.number}</td>
                  <td className="mono">{window.fmtDate(inv.issued)}</td>
                  <td className="mono" style={{ color: overdue ? "var(--danger)" : undefined }}>{window.fmtDate(inv.due)}</td>
                  <td className="num">{window.fmtMoney(inv.total)}</td>
                  <td className="num" style={{ color: "var(--muted)" }}>{window.fmtMoney(inv.paid)}</td>
                  <td className="num">{outstanding > 0 ? window.fmtMoney(outstanding) : "—"}</td>
                  <td style={{ textAlign: "right" }}>
                    {inv.status === "paid" && <span className="pill pill-paid pill-dot">Paid</span>}
                    {inv.status === "sent" && !overdue && <span className="pill pill-sent pill-dot">Issued</span>}
                    {inv.status === "sent" && overdue && <span className="pill pill-overdue pill-dot">Overdue</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}

Object.assign(window, { OverviewTab, PhasesTab, TimeTab, ExpensesTab, InvoicesTab });
