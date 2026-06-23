# Come compilare Digital Lab Notebook come .exe

## Prerequisiti

Installa **Node.js** (versione 18 o superiore) da https://nodejs.org  
Scegli la versione LTS. Durante l'installazione lascia tutte le opzioni di default.

---

## Step 1 — Entra nella cartella electron/

Apri **PowerShell** o **Terminale** e vai nella sottocartella `electron`:

```
cd "C:\Users\gigli\Desktop\Digital Lab Notebook\electron"
npm install
```

Scarica Electron e electron-builder (circa 200-300 MB, una volta sola).

---

## Step 2 — Prova l'app in modalità sviluppo

```
npm start
```

L'app si apre come finestra desktop. Verifica che tutto funzioni.  
Chiudi la finestra per uscire.

---

## Step 3 — Compila il file .exe

```
npm run build
```

Al termine trovi il file nella cartella `electron/dist/`:
- `dist/Digital Lab Notebook Setup 1.0.0.exe` → installer per Windows (da distribuire)
- `dist/win-unpacked/` → versione portatile (non richiede installazione)

---

## Nota sulla connessione internet

L'app carica Chart.js e altri grafici da CDN (jsdelivr.net).  
È necessaria una connessione internet per visualizzare i grafici.

---

## Aggiornare la versione

Modifica il campo `"version"` in `electron/package.json` prima di ogni nuova build.  
Esempio: `"version": "1.1.0"`

---

## Distribuire su GitHub Releases

1. Crea un account su https://github.com
2. Crea un nuovo repository (privato)
3. Carica il codice (escludi `electron/node_modules/` e `electron/dist/`)
4. Vai su **Releases** → **Create a new release**
5. Allega il file `.exe` dalla cartella `electron/dist/`
6. Pubblica la release — gli utenti scaricano direttamente il `.exe`
