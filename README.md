# Tableline — Restaurant QR Ordering System (Complete Final Package)

WhatsApp Contact: +91 7838956429 (https://wa.me/917838956429)
Admin Login: admin / password123

## What's Inside
- index.html          -> ALL-IN-ONE standalone website (double-click OR upload directly to GitHub -> Vercel)
- START-LOCALHOST.bat -> One-click local full-stack Node.js server launcher
- README.md           -> This guide
- source/             -> Complete editable React 19 + TypeScript + Tailwind + Node.js API codebase (+ built dist/)

## 1. Deploy on Vercel (1 Step)
1. Open your GitHub repo root (delete any old index.html / assets/ / subfolders if present).
2. Upload ONLY the root index.html (549.4 KB) from this package and click Commit changes.
3. Vercel auto-redeploys. Hard refresh (Ctrl + Shift + R).
   - All 16 dishes + 12 categories load automatically (zero 404 errors).
   - Table 01 Verified QR works immediately.
   - Admin Login (dmin / password123) works immediately.
   - Add / edit / delete dishes from Admin -> Menu & Stock Toggle -> + Add New Dish.

## 2. Open Offline (No Setup)
Double-click index.html in any browser.
To reset demo data in browser Console: window.resetDemoMomosData()

## 3. Run Full-Stack Local Server (with JSON backend)
Double-click START-LOCALHOST.bat (or run 
ode server.js inside source/).
- Homepage:         http://localhost:3000/
- Customer Table 1: http://localhost:3000/?table=01&token=MM-SEC-T01-9182
- Kitchen KDS:      http://localhost:3000/?view=kds
- Admin & Billing:  http://localhost:3000/?view=admin
(Automatically uses port 3001 if port 3000 is busy.)
