# Aurigen Large Pack Returns Workflow

End-to-end Large Pack returns process for Aurigen instruments: **Return Trigger → Contamination Report → Customer Care Review → Freight Booking → Pickup → In Transit → Factory Delivery → Inspection → Completed**.

The **Contamination Report is a mandated regulatory gate** — no freight can be booked and no pickup can occur until the customer-submitted report is reviewed and approved by Aurigen in the dedicated Contamination Report Review module.

## Features

- 📊 KPI dashboard with stage/priority charts and "Action Required" queue
- 📋 Returns list with stage, priority, and contamination-gate filters
- 🧪 Customer-facing Contamination Report submission form (hazard declaration, decontamination, signed certification)
- ✅ Dedicated Aurigen Contamination Report Review module (approve/reject with reviewer notes)
- 🚚 Large Pack freight booking (wooden crate/pallet, liftgate, forklift, ISPM-15) — hard-blocked until contamination is cleared
- 🏭 Factory routing: Granby CT, Westfield UK, Nordhaven Finland, Singapore
- 🔗 ERP + FieldServ integration records on every case
- 💾 Browser-local database (localStorage): cases, reports, and timeline persist across reloads; "Reset demo data" in footer reseeds

## Run locally

```bash
npm install
npm run dev
```

## Deployment

Pushes to `main` auto-deploy to GitHub Pages via `.github/workflows/deploy.yml`.

## Stack

React 18 · TypeScript · Vite · Tailwind CSS · Recharts
