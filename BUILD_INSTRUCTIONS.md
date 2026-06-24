# How to build Digital Lab Notebook as an .exe

## Prerequisites

Install **Node.js** (version 18 or higher) from https://nodejs.org  
Choose the LTS version. During installation, leave all options at their defaults.

---

## Step 1 — Enter the electron/ folder

Open **PowerShell** or **Terminal** and navigate to the `electron` subfolder:

```
cd "path\to\Digital Lab Notebook\electron"
npm install
```

This downloads Electron and electron-builder (approximately 200–300 MB, one time only).

---

## Step 2 — Test the app in development mode

```
npm start
```

The app opens as a desktop window. Verify that everything works correctly.  
Close the window to exit.

---

## Step 3 — Build the .exe file

```
npm run build
```

When complete, the output is in the `electron/dist/` folder:
- `dist/Digital Lab Notebook Setup 1.0.0.exe` → Windows installer (for distribution)
- `dist/win-unpacked/` → portable version (no installation required)

---

## Note on internet connection

The app loads Chart.js and other charting libraries from a CDN (jsdelivr.net).  
An internet connection is required to display charts.

---

## Updating the version

Edit the `"version"` field in `electron/package.json` before each new build.  
Example: `"version": "1.1.0"`

---

## Distributing via GitHub Releases

1. Create an account at https://github.com
2. Create a new repository (private)
3. Upload the code (exclude `electron/node_modules/` and `electron/dist/`)
4. Go to **Releases** → **Create a new release**
5. Attach the `.exe` file from the `electron/dist/` folder
6. Publish the release — users download the `.exe` directly
