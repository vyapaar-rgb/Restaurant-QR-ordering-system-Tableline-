# Tableline — Restaurant QR Ordering System (with Demo Momos Live Workspace)

> **WhatsApp:** `+91 7838956429` (`https://wa.me/917838956429`)  
> A modern SaaS landing page paired with a complete, working **in-store QR code table ordering platform** featuring a mobile guest menu, real-time Kitchen Display System (KDS), and Admin/POS Billing dashboard.

---

## Package Structure

```text
tableline-qr-ordering/
├── index.html          ← Standalone single-file app (double-click to open OR drag to GitHub → Vercel)
├── START-SERVER.bat    ← One-click Windows launcher for the full-stack Node.js server
├── README.md           ← This guide
└── app/                ← Complete full-stack source & production build
    ├── dist/           ← Ready-to-run compiled frontend
    ├── public/         ← Geometric Tableline brand mark (logo.svg)
    ├── server/         ← Zero-dependency REST API & JSON store (store.json)
    ├── src/            ← React 19 + TypeScript + Tailwind CSS source
    │   └── components/
    │       ├── landing/     ← Redesigned Tableline SaaS homepage
    │       ├── customer/    ← Guest QR menu, customization, cart & live tracking
    │       ├── kds/         ← Kitchen Display System with chimes & rush timer
    │       ├── admin/       ← Floor plan, POS billing, UPI QR, QR Studio & analytics
    │       └── navigation/  ← Workspace switcher (hidden on homepage)
    ├── index.html
    ├── package.json
    ├── server.js
    └── tsconfig / vite / tailwind configs
```

---

## Three Ways to Run

### 1. Instant Standalone Demo (No Setup)
Double-click **`index.html`** in the root folder to open the full app directly in your browser.  
All views (Homepage, Customer Menu, Kitchen KDS, Admin & Billing, QR Studio) work offline using built-in `localStorage` persistence.

- Reset demo data anytime via DevTools Console: `window.resetDemoMomosData()`

### 2. Deploy Directly on Vercel (via GitHub)
Upload **`index.html`** from the root folder to the **root** of your GitHub repository (it must be named `index.html`, not `demo-momos.html`). Vercel will serve it immediately with zero build configuration required.

### 3. Full-Stack Local Server
Double-click **`START-SERVER.bat`**, or run inside `app/`:
```bash
node server.js
```
*(If editing source files, run `npm install && npm run build` first.)*

| View | URL (`3000`, falls back to `3001` if busy) |
| :--- | :--- |
| **SaaS Homepage** | `http://localhost:3000/` |
| **Customer QR Menu (Table 01)** | `http://localhost:3000/?table=01&token=MM-SEC-T01-9182` |
| **Customer QR Menu (Table 04)** | `http://localhost:3000/?table=04&token=MM-SEC-T04-6455` |
| **Kitchen Display System (KDS)** | `http://localhost:3000/?view=kds` |
| **Admin & Table Billing POS** | `http://localhost:3000/?view=admin` |

> **Admin Login:**  
> **Username:** `admin`  
> **Password:** `password123`

---

## Design System
- **Deep Forest Green:** `#173D32`
- **Fresh Accent Green:** `#3B7657`
- **Warm Cream Canvas:** `#F8F6F0` / `#F1EDE3`
- **Pure White:** `#FFFFFF`
- **Charcoal Text:** `#202722`
- **Soft Muted Gray:** `#777D77`
- **Typography:** `DM Sans` (headings & wordmark) + `Inter` (`tabular-nums` body & UI)

---

## Tech Stack
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Lucide Icons, `qrcode`
- **Backend:** Zero-dependency Node.js HTTP REST API (`server.js`, `server/apiHandler.js`)
- **Storage:** JSON file (`server/data/store.json`) in server mode; `localStorage` in standalone `index.html` mode
- **Sound:** Synthesized Web Audio API chimes for incoming kitchen orders & waiter calls
