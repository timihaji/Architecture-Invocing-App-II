# Hajnady — Architecture Practice Billing

**[Live site](https://timihaji.github.io/architecture-invocing-app-ii/)**

Invoice and project management tool for a solo architecture practice. Redesigned with a Swiss/editorial aesthetic — three visual variations, four PDF invoice templates, and a hero invoice drafting flow.

## Running locally

```bash
python -m http.server 3400
```

Then open [http://localhost:3400](http://localhost:3400).

## Features

- **Project detail** — fee progress chart, phases, time entries, expenses, invoice history
- **Invoice builder** — pick phases, set claim %, live PDF preview rail
- **Four PDF templates** — Atelier (serif), Schedule (mono), Column (editorial), Visual (bar charts)
- **Three aesthetic variations** — Paper (safe), Atelier (interesting), Studio (bold) — toggle via Tweaks

## Stack

Static HTML/CSS + React 18 (CDN) + Babel standalone. No build step.
