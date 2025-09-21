# Fixed Project - Protocol Portal

This folder contains your cleaned and fixed project ready for local testing and deployment.

## 📂 Project Contents
- `index.html` — Main entry page
- `inventory.html` — Inventory page
- `patient.html` — Patient page
- `script.js` — Handles file upload and JSON persistence
- `inventory.js` — Logic for inventory page (loads saved JSON)
- `patient.js` — Logic for patient page
- `style.css` — Styling
- `logo.png` — App logo

---

## ▶ How to Run Locally

### Option 1: VS Code Live Server (Recommended)
1. Open this folder in **VS Code**.
2. Install the **Live Server** extension (Ritwick Dey).
3. Right-click on `index.html` → **Open with Live Server**.
4. Your app will run at `http://127.0.0.1:5500/`.

### Option 2: Python Simple Server
Open terminal in this folder and run:
```bash
python3 -m http.server 8000
```
Then open http://localhost:8000/index.html in your browser.

### Option 3: Node.js Serve
If you have Node.js installed:
```bash
npm install -g serve
serve -s . -l 5000
```
Then open http://localhost:5000.

---

## 🌐 Deploying Online

### GitHub Pages (Free)
1. Create a new repo on GitHub.
2. Push this folder’s contents to the repo:
   ```bash
   git init
   git add .
   git commit -m "Initial"
   git branch -M main
   git remote add origin https://github.com/<username>/<repo>.git
   git push -u origin main
   ```
3. On GitHub → Settings → Pages → choose branch `main`, root `/`.
4. Your site will be live at:
   ```
   https://<username>.github.io/<repo>/
   ```

### Netlify (Drag & Drop)
1. Go to https://app.netlify.com → New Site → Deploy manually.
2. Drag and drop this folder.
3. Netlify will host it with HTTPS.

---

## ✅ Notes
- All filenames are now lowercase for consistency.
- Uploaded JSON persists across pages using **localStorage**.
- Inventory page auto-loads JSON data if available.

Enjoy 🚀
