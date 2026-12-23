# CLAUDE.md — Digital Lab Notebook Context

> Leggere questo file prima di fare qualsiasi modifica all'app.

---

## Overview

App HTML+JS che gira aperta direttamente dal filesystem (nessun build, nessun server). Splittata in 5 file in questa cartella. Titolo: **Digital Lab Notebook**. Palette: viola/indigo `#667eea` → `#764ba2`. Storage primario in IndexedDB, fallback in localStorage. Nessun framework: solo JS vanilla + Chart.js / Hammer.js / Plotly (da CDN).

Storicamente l'app era un unico `lab_notebook.html` monolitico (~4800 righe). È stato spacchettato per ridurre il costo di edit (consumo token) — ora una modifica tocca solo il file pertinente.

---

## Struttura della cartella

```
files/
├── index.html       — HTML skeleton (modali, datalist, container, tag <script>)
├── styles.css       — tutto il CSS (incluse media query e @media print)
├── data.js          — stato, storage, modello dati, calcoli chimici, CRUD fasi/vessel/chimici
├── render.js        — render UI, view modal, modali secondari, save/load esperimenti, Plotly 3D
├── instruments.js   — Chart.js, parser strumentali (CSV/NOX/NDA/MPT), zoom modal, init
├── READMEFIRST.md.md — questo file
└── _backup_YYYYMMDD_HHMMSS/  — backup automatici dei vecchi file prima delle modifiche
```

Aprire `index.html` direttamente nel browser per usare l'app.

---

## Cosa contiene ogni file

### `index.html` (149 righe)

- `<head>` con `<link rel="stylesheet" href="styles.css">`
- `<datalist id="solvent-datalist">` per il completamento solventi
- `.header` con bottoni: New Experiment, Import, Export All, Common Procedures, Reagent Library, Ideas
- `.search-filter` con input search e bottoni sort (`#sort-btn-date`, `#sort-btn-title`)
- `#ideasPanel` (collapsible)
- `#experimentsGrid` (placeholder iniziale)
- `#autosaveIndicator`
- Modali: `#experimentModal` (CRUD esp), `#cpModal` (Common Procedures), `#rlModal` (Reagent Library), `#viewModal` (visualizzazione read-only)
- `#chemPickerDropdown` (floating)
- Tag script in ordine: CDN (chart.js, hammer.js, chartjs-plugin-zoom) → `Chart.register(ChartZoom)` → `data.js` → `render.js` → `instruments.js`

### `styles.css` (303 righe)

- Reset + body con gradient
- `.container`, `.header`, `.btn` (varianti: primary, secondary, danger, green, small)
- `.search-filter`, `.experiments-grid`, `.experiment-card` (varianti status: todo, in-progress, completed) e `.exp-status-badge`
- `.modal`, `.modal-content`, `.modal-close`
- Form: `.form-group`, `.date-row`, `.file-upload`, `.media-upload-*`
- Phase/Vessel: `.phases-container`, `.phase-block`, `.vessel-block`, `.vessel-rp-tabs`, `.chemical-item`, `.chemical-params`
- Lock: `.lock-btn`, `.locked-field`, `.linked-readonly`, `.calculated`, `.ratio-locked`
- Simple table: `.data-table`, `.table-display`
- Grid avanzata: `.phase-grid-section`, `.grid-table`, `.grid-cell-box`, `.cell-detail-panel`
- Drag & drop: `.vessel-drag-handle`, `.phase-drag-handle`, `.dragging`, `.drag-over`
- Coin Cell: `.cc-wrapper`, `.cc-collapsed`, `.cc-expanded`, `.cc-layer-row`, `.cc-lbadge` (cathode/electrolyte/anode), `.cc-rbadge` (eis/gcd)
- Ideas: `.ideas-panel`, `.idea-item`
- Chart zoom modal: `#chartZoomModal`, `.point-size-row`
- Chemical picker dropdown: `.chem-picker-*`
- `.autosave-indicator`, `.detail-content`, `.chem-ref`, `sup`/`sub`
- `@media (max-width: 768px)` per mobile
- `@media print` per stampa PDF (nasconde header/griglia/autosave, mostra solo `#viewModal` in static)

### `data.js` (967 righe)

Tutto lo "stato + modello":

- **SVG inline:** `CC_PHOTO_SVG`, `CC_EXPLODED_SVG`, `CC_LAYER_FIELDS`, `LAYERS_VIEW`
- **Solventi:** `DEFAULT_SOLVENTS`, `customSolvents`, `loadSolvents()`, `saveSolvents()`, `addCustomSolvent()`, `updateSolventsDatalist()`
- **Stato globale:** `experiments`, `currentExperimentId`, `uploadedMedia`, `initialAssumptionImages`, `phases`, `vesselTabState`, `openCells`, `openSteps`, `eisEntries`, `gcdEntries`
- **Storage:** `openIDB()`, `idbSet()`, `idbGet()`, `serializeExperiments()` / `deserializeExperiments()` (gestisce `Set` come `{__isSet:true, values:[...]}`), `fixUserFields()`, `loadExperiments()`, `saveToLocalStorage()` (catena `_saveChain` + fallback emergency su chiave dedicata), `autoSave()` (debounce 1s), `showAutosaveIndicator()`
- **Helpers chimici:** `sigFig()`, `sigFig3()`, `escapeHtml()`, `formatText()` (escapa HTML poi applica sub/sup), `isWater()`, `runCalc()`, `LINKED_FIELDS`, `allChemicals()`, `findChemById()`, `chemDisplayText()`, `renderProcedureForView()`, `propagateSourceChanges()`, `refreshChemInputs()`, `calcTotals()`, `getPhaseTimeHtml()`, `updatePhTime()`, `formatDateTime()`, `renderSolventField()`, `handleSolventInput()`, `handleSolventCommit()`, `evalOnChangeFn()`
- **Phase management:** `addPhase()`, `removePhase()`, `updatePhaseName()`
- **Vessel management:** `addVessel()`, `removeVessel()`, `updateVesselName()`, `duplicateVessel()`, `switchVesselTab()`, `deepCloneChem()`
- **Chemical CRUD:** `addChemical()`, `removeChemical()` (chiama `_releaseChemHandlers`), `newChem()`, `chemicalsBefore()`, `copyFromExisting()`, `updateChemField()`, `toggleLockField()`, `propagateMolarRatios()`, `_applyFieldUpdate()`, `updateTotalRowDOM()`
- **Simple table:** `addPhaseSimpleTable()`, `removePhaseSimpleTable()`, `updatePhaseSimpleTableDim()`, `updatePhaseSimpleTableCell()`, `evalCellFormula()` (eval matematico), `translateFormula()`, `refreshSimpleTableCalcs()`, `handleTableCellKeydown()`, `handleTableCellPaste()`, `copyTableCellDown/Right()`, `fillColumnDown()`, `fillRowRight()`
- **Phase image:** `addPhaseImage()`, `removePhaseImage()`, `updatePhaseImageCaption()`, `handlePhaseImageUpload()` (resize a max 1200px)
- **Coin Cell:** `newCoinCell()`, `addCoinCell()`, `removeCoinCell()`, `toggleCoinCell()`, `updateCoinCellField()`, `updateCoinCellName()`, `_updateCCBadges()`, `buildCCBadgesHTML()`, `buildCCResultBadgesHTML()`, `_updateCCResultBadges()`, `buildCoinCellHTML()`
- **Grid table:** `initGrid()`, `updateGridLabel()`, `updateGridAxisLabel()`, `toggleCell()`, `getCell()`
- **Sezioni cella:** `_ensureSections()`, `_findVesselInSections()`, `_findStepInSections()`, `addCellSection()`, `removeCellSection()`, `duplicateCellSection()`, `duplicateCellAllSections()`, `onSectionDragStart()`, `onCellAllDragStart()`, `onCellAllDrop()`, `onSectionDrop()`
- **Cell vessels:** `addCellVessel()`, `removeCellVessel()` (chiama `_releaseChemHandlers`), `updateCellVesselName()`, `duplicateCellVessel()`, `moveCellVessel()`, `addCellChemical()`, `removeCellChemical()`
- **Cell steps:** `getStep()`, `addCellStep()`, `removeCellStep()`, `updateCellStepName()`, `updateCellStepNotes()`, `toggleCellStep()`, `switchCellStepTab()`, `moveCellStep()`, `duplicateCellStep()`, `addCellStepChemical()`, `removeCellStepChemical()` (chiama `_releaseChemHandlers`), `updateCellStepChemField()`, `copyFromExistingCell()`, `copyFromExistingCellStep()`, `updateCellChemField()`
- **Dispatch update:** `_chemUpdateFns`, `_chemUpdate()`, `_releaseChemHandlers()` (libera closure quando si rimuove un chimico)

### `render.js` (1240 righe)

Tutto ciò che disegna:

- `renderPhases()` — ridisegna tutto il container fasi nel modale edit
- `renderVesselBlockFull()`, `renderCellVesselBlockFull()`, `renderCellPanel()` — vessels singoli
- `renderPhaseGrid()` — griglia avanzata
- `renderProcedureArea()`, `renderObservationArea()` — aree contenteditable per procedure/osservazioni
- `updateSidebar()` — sidebar chimici nelle procedure
- `buildChemHTML()` — HTML di un singolo chemical item (riusato in librerie/celle/step)
- `CHEM_FIELDS` — array di descrizione campi
- `initViewSectionToggles()` — sezioni collassabili nel view modal
- `importExperimentsData()` — import JSON con conferma overwrite
- `renderExperiments()` — griglia card sulla home (con `escapeHtml` su title/tags)
- `viewExperiment()` — modale read-only completa (con `escapeHtml` su title/name/caption/comment)
- `printACS()`, `printExperiment()` — render stampa PDF stile ACS / standard
- `openNewExperimentModal()`, `editExperiment()`, `deleteExperiment()`, `duplicateExperiment()`, `saveExperiment()`
- `closeModal()`, `handleModalBackdropClick()` (con mousedown tracking)
- `filterExperiments()`, `sortExperiments()` (con `_sortState` e bottoni `sort-btn-date`/`sort-btn-title`)
- **Serializzazione:** `serChems()`, `serVessels()`, `_serCellSections()`, `serPhases()`, `deserChems()`, `deserVessels()`, `deserPhases()`
- `exportExperiment()`, `exportAllData()`
- **Common Procedures:** `loadCommonProcedures()`, `saveCommonProcedures()`, `openCommonProcedures()`, `addCommonProcedure()`, `removeCommonProcedure()`, `updateCommonProcedure()`, `renderCommonProcedures()`, `insertCommonProcedure()`
- **Reagent Library:** `loadReagentLibrary()`, `saveReagentLibrary()`, `openReagentLibrary()`, `addLibraryReagent()`, `removeLibraryReagent()`, `updateLibraryReagent()`, `renderReagentLibrary()`, `findLibraryReagentById()`, `buildLibraryOptgroup()`
- **Drag & Drop:** vessel tra celle (`onVesselDragStart`, `onCellDragOver`, `onCellDragLeave`, `onCellDrop`), fasi (`onPhaseDragStart`, `onPhaseDragOver`, `onPhaseDrop`), ideas (`onIdeaDragStart` etc.)
- **Ideas:** `_ideas`, `_ideasKey()`, `loadIdeas()`, `saveIdeas()`, `renderIdeas()`, `addIdea()`, `removeIdea()`, `updateIdea()`, `toggleIdeasPanel()`
- **Editor helpers:** `syncAllEditors()`, `serializeEditor()`, `deserializeEditor()`, `handleEditorKeydown()`, `insertChemTag()`, `saveSelection()`, `restoreSelection()`
- **Chemical picker:** `openChemPicker()` (legge anche da `cell.sections[].vessels` + `cell.sections[].steps`), `pickChem()`, `_closeChemPicker()`
- **Image lightbox:** `openImageLightbox()`
- **Plotly 3D modal:** `_ensure3DModal()`, `openChart3D()`, `closeChart3D()`, `_render3D()` (scatter3d/line3d/waterfall)
- `addEISEntry()`, `removeEISEntry()`, `updateEISEntry()`, `addGCDEntry()`, etc. (sezione Experimental Results)

### `instruments.js` (2150 righe)

Tutto ciò che riguarda dataset strumentali + grafici + init:

- **Dataset CRUD:** `addInstrumentDataset()`, `removeInstrumentDataset()`, `updateInstrumentField()`, `addInstrumentDatasetForm()`, `refreshInstrumentSectionForm()`, `renderInstrumentSection()`, `renderInstrumentViewCharts()`
- **Parser:** `handleCSVUpload()`, `handleInstrumentUpload()` (dispatcher), `parseMPTText()` (EC-Lab text), `parseNEWAREBinary()` (NEWARE .nda), `parseNDABinary()` (EC-Lab .mpr fallback), `parseNOXBinary()`, `parseNOXPacked()`, `parseNOXBinaryFormatter()`, `parseNOXText()`, `parseNOXFallback()`
- **Upload handlers:** `handleNDAUpload()`, `handleMPTUpload()`, `handleNOXUpload()`, `handleCCInstrumentUpload()`, `handleCCCSVUpload()`, `handleCCNOXUpload()`, `handleCCNDAUpload()`, `handleCCMPTUpload()`
- **Render charts:** `renderInstrumentChart()`, `renderCCInstrumentChart()`, `renderCCInstrumentSection()`, `smartDownsample()`
- **Signal picker NOX:** `applyNOXSignals()`, `applyCCNOXSignals()`, `showNOXSignalPicker()`, `noxPickerConfirm()`, `rechoseNOXSignals()`, `showCCNOXSignalPicker()`, `ccNoxPickerConfirm()`, `rechoseCCNOXSignals()`
- **Zoom modal 2D:** `_zoomChart`, `_loadZoomPlugin()`, `_ensureZoomModal()`, `openChartZoom()`, `_buildZoomChart()`, `closeChartZoom()`
- **Point size:** `changePointSize()`
- **Init:** `window.addEventListener('load', …)` → `loadSolvents()`, `loadExperiments()`, `loadCommonProcedures()`, `loadIdeas()`, `loadReagentLibrary()`
- **Escape key handler** globale per chiudere zoom/3D modal

---

## Stato globale chiave

```js
let experiments = [];           // array di oggetti esperimento
let currentExperimentId = null; // ID stringa (Date.now()) dell'exp aperto
let phases = [];                // fasi dell'exp corrente (caricato in apertura modale)
let uploadedMedia = [];
let initialAssumptionImages = [];
let autoSaveTimeout = null;
let _saveChain = Promise.resolve();  // serializza scritture IndexedDB (Fix #6)
const vesselTabState = {};      // {vesselId: 'reagents'|'products'}
const openCells   = {};         // {phaseId-r-c: bool} — celle aperte nella grid
const openSteps   = {};         // {stepId: bool, stepId+'_tab': string}
const _chemUpdateFns = {};      // closure per ogni chemical
let _solventFns = {};
```

---

## Struttura dati di un esperimento

```js
{
  id: string,                  // Date.now()
  title: string,
  dateStart / dateEnd: string,
  initialAssumptions: string,  // HTML contenteditable
  initialAssumptionImages: [{id, data:base64, caption}],
  finalObservation: string,    // contenteditable HTML
  obsDateStart, obsTimeStart, obsDateEnd, obsTimeEnd,
  results: string,             // contenteditable HTML
  bibliography: string,
  tags: [string],
  status: 'todo'|'in-progress'|'completed',
  media: [{id, data:base64, type:'image'|'video', name, title, caption}],
  instrumentDatasets: [Dataset],    // dataset-level (legacy)
  experimentalResults: {eisEntries:[…], gcdEntries:[…]},
  phases: [Phase]
}
```

### Phase

```js
{
  id, name,
  vessels: [Vessel],
  procedure: string,           // HTML contenteditable
  observation: string,
  dateStart/End, timeStart/End,
  simpleTable: {rows, cols, data[][]} | null,
  coinCells: [CoinCell],
  images: [{id, data, name, caption}],
  gridRows, gridCols,
  gridRowLabels, gridColLabels,
  gridRowAxisLabel, gridColAxisLabel,
  gridCells: [GridCell]        // ognuna ha .sections (normalizzato da _ensureSections)
}
```

### Vessel

```js
{ id, name, reagents: [Chemical], products: [Chemical] }
```

### Chemical

```js
{
  id, name,
  molarMass, density, concentration, volume,
  soluteMass, solutionMass, moles,
  solvent, molarRatio,
  userFields: Set<string>,     // campi modificati dall'utente
  lockedFields: Set<string>,   // campi bloccati (arancione, non ricalcolati)
  sourceId: string|undefined   // se linked da Reagent Library
}
```

**Nota serializzazione:** `userFields` e `lockedFields` sono `Set` → serializzati come `{__isSet:true, values:[...]}` tramite `serializeExperiments`. `fixUserFields()` li riconverte al caricamento.

### CoinCell

```js
{
  id, name, isOpen: bool,
  cathode, electrolyte, anode,   // layer fields (CC_LAYER_FIELDS)
  eisEntries: [{label, rs, rct, notes}],
  gcdEntries: [{label, capacitance, unit, currentDensity, currentUnit, coulombicEff, notes}],
  instrumentDatasets: [Dataset],
  comment: string
}
```

### GridCell (con sezioni)

```js
{
  row, col,
  sections: [{
    id,
    vessels: [Vessel],
    steps: [{id, name, notes, reagents:[Chemical], products:[Chemical]}]
  }]
}
```

### Dataset (instrument)

```js
{
  id, name, notes, color,
  chartType: 'line'|'scatter'|'bar'|'area',
  xLabel, yLabel,
  pointSize: number,
  showLine: bool,
  data: [[x,y], ...],          // coppie usate nel grafico
  headers: [string],
  sourceFormat: 'CSV'|'NOX'|'NDA',
  sourceVendor: 'EC-Lab'|'NEWARE',
  noxAllSignals: [{name, data[]}],  // tutti i segnali raw (per re-picking)
  noxSignalCount: number,
  noxXIdx, noxYIdx
}
```

---

## Storage

| Chiave | Dove | Cosa |
|---|---|---|
| `labNotebookExperiments` | IndexedDB store `kv` (db: `labNotebook`, ver 1) | Tutti gli esperimenti serializzati |
| `labNotebookExperiments` | localStorage (legacy) | Migrato automaticamente a IndexedDB al primo load |
| `labNotebookExperiments_emergency` | localStorage | Solo se IndexedDB fallisce; payload downsampled a 500 punti per dataset |
| `labNotebookExperiments_emergency_ts` | localStorage | Timestamp dello snapshot di emergenza |
| `labNotebookSolvents` | localStorage | Solventi custom (oltre a `DEFAULT_SOLVENTS`) |
| `labNotebookCommonProcedures` | localStorage | Common Procedures globali |
| `labNotebookReagentLibrary` | localStorage | Reagent Library globale |
| `labNotebookIdeas_…` | localStorage | Ideas panel |
| `labNotebookIdeasOpen` | localStorage | Stato apertura Ideas panel |

**Scrittura:** `saveToLocalStorage()` accoda su `_saveChain` per garantire ordine. Fallback di emergenza è su chiave dedicata, NON sovrascrive mai il payload canonico (così i dati raw non si perdono se IndexedDB è momentaneamente non disponibile).

---

## Modali presenti

| ID | Scopo | File HTML |
|---|---|---|
| `experimentModal` | Crea / modifica esperimento | `index.html` |
| `viewModal` | Visualizza esperimento (read-only) | `index.html` |
| `cpModal` | Common Procedures | `index.html` |
| `rlModal` | Reagent Library | `index.html` |
| `chartZoomModal` | Zoom 2D Chart.js | creato lazy da `_ensureZoomModal()` in `instruments.js` |
| `chart3DModal` | 3D Plotly | creato lazy da `_ensure3DModal()` in `render.js` |
| `noxPickerOverlay` | Picker segnali NOX | creato/rimosso al volo in `instruments.js` |

---

## Drag & Drop

| Cosa | Handler | File |
|---|---|---|
| Vessels tra celle grid | `onVesselDragStart` → `onCellDrop` | `render.js` |
| Fasi (riordino) | `phase-drag-handle` → `onPhaseDragStart/Drop` | `render.js` |
| Ideas | drag handle → `onIdeaDragStart/Drop` | `render.js` |
| Sezioni di cella (riordino tra celle) | `onSectionDragStart` → `onSectionDrop` | `data.js` |

---

## File strumentali supportati

| Formato | Estensione | Parser | File |
|---|---|---|---|
| CSV/TSV generico | `.csv .txt .tsv` | `handleCSVUpload`, `handleCCCSVUpload` | `instruments.js` |
| Metrohm NOVA binary | `.nox` | `handleNOXUpload`, `handleCCNOXUpload` (binario, IQR outlier filter) | `instruments.js` |
| EC-Lab / NEWARE binary | `.nda .mpr` | `handleNDAUpload`, `handleCCNDAUpload` → `parseNDABinary` → fallback `parseNEWAREBinary` | `instruments.js` |
| EC-Lab text | `.mpt` | `handleMPTUpload`, `handleCCMPTUpload` → `parseMPTText` | `instruments.js` |

---

## Bug noti risolti (history)

- **NOX outlier filter:** filtrava anche i buffer zero-padded → fix: scarta solo punti con almeno uno dei due assi ≠ 0 prima di IQR.
- **Grid chem picker:** `openChemPicker` non vedeva i chimici nelle grid cells (vecchio percorso `cell.vessels` invece di `cell.sections[].vessels/steps`). Fixato.
- **moveCellVessel:** stesso problema, cercava in `srcCell.vessels` invece che nelle sezioni. Fixato.
- **`d.mass` inesistente:** `runCalc` restituisce `soluteMass`/`solutionMass`, mai `mass`. Picker non mostrava mai la massa. Fixato.
- **Sort buttons:** mancavano `id="sort-btn-date"` e `id="sort-btn-title"`, le frecce ↑/↓ non comparivano. Fixato.
- **`addCustomSolvent` su ogni keystroke:** salvava una variante del nome ad ogni digitazione → datalist inquinato. Diviso in `handleSolventInput` (propaga) + `handleSolventCommit` (salva su blur/change).
- **autoSave race:** scritture concorrenti su IndexedDB out-of-order. Fixato con `_saveChain` (Promise chain).
- **Fallback localStorage distruttivo:** sovrascriveva il payload canonico con uno troncato → perdita raw data. Fixato spostando il fallback su chiave dedicata `_emergency`.
- **Memory leak `_chemUpdateFns` / `_solventFns`:** closure non liberate quando si rimuove un chimico. Fixato con `_releaseChemHandlers()` chiamato in tutte le `remove*Chemical*`.
- **`loadSolvents` / `loadCommonProcedures` senza try/catch:** crash al boot se storage corrotto. Fixato.
- **XSS via campi liberi in innerHTML:** `escapeHtml()` globale; `formatText` escapa prima delle sub/sup; applicato a title, name, caption, comment, tags nei vari render.

---

## Pattern ID

Tutti gli ID (esperimenti, fasi, vessel, chemicals, coin cells, datasets) sono `Date.now().toString()` o `Date.now().toString() + Math.random().toString(36).slice(2)` (il secondo è più robusto contro collisioni rapide; usato per chimici, sezioni e step).

⚠️ Le funzioni più vecchie (`addPhase`, `addVessel`, `addCellVessel`, `addInstrumentDataset`) usano ancora solo `Date.now()`. Spam-click veloce può produrre ID duplicati.

---

## Dipendenze CDN (caricate in `index.html`)

```
chart.js@4.4.4              — grafici 2D (line/scatter/bar/area)
hammerjs@2.0.8              — touch support per zoom
chartjs-plugin-zoom@2.0.1   — zoom/pan sui grafici
Plotly                      — caricato lazy da `_ensurePlotly()` quando si apre il 3D modal
                              (https://cdnjs.cloudflare.com/ajax/libs/plotly.js/2.32.0/plotly.min.js)
```

---

## Note implementative importanti

1. **`_refreshing` guard** in `refreshChemInputs` evita loop infiniti durante l'aggiornamento degli input.
2. **`syncAllEditors()`** deve essere chiamata prima di salvare per flushing dei contenteditable nelle fasi.
3. **`getCell(phId,r,c)`** trova la cella in `ph.gridCells` cercando per `(row, col)`.
4. **`_ensureSections(cell)`** normalizza le celle grid vecchio formato (senza `sections`) al nuovo formato. Va chiamata SEMPRE prima di accedere a vessels/steps di una cella.
5. **Solvent datalist** (`<datalist id="solvent-datalist">`) aggiornato da `updateSolventsDatalist()`.
6. **Chemical picker dropdown** (`#chemPickerDropdown`) è floating, posizionato via JS al cursore nel contenteditable.
7. **Print CSS** nasconde header, griglia card, autosave indicator; mostra solo `#viewModal` in static layout.
8. **Caricamento ordinato:** in `index.html` i tag `<script>` per `data.js`, `render.js`, `instruments.js` vanno in QUESTO ordine. `data.js` definisce variabili globali e helper usate dagli altri due; `render.js` usa anche funzioni di `data.js`; `instruments.js` definisce `window.onload` finale.
9. **Backup pre-modifica:** prima di edit invasivi su uno qualsiasi dei 5 file, copiarlo in `_backup_YYYYMMDD_HHMMSS/`.

---

## Come fare modifiche (per minimizzare token)

Identifica in quale file vive la funzione che vuoi cambiare (vedi sezione "Cosa contiene ogni file" sopra) e modifica SOLO quello.

| Tipo di modifica | File da editare |
|---|---|
| Aggiungere/cambiare uno stile, colore, layout | `styles.css` |
| Aggiungere un bottone/modale all'header o ai modali fissi | `index.html` |
| Aggiungere/cambiare un calcolo chimico, una proprietà del modello dati, drag&drop di sezioni | `data.js` |
| Cambiare come è renderizzato un esperimento, un modale, l'import/export, common procedures, library, Plotly 3D | `render.js` |
| Aggiungere supporto a un nuovo formato strumentale, modificare i grafici Chart.js, lo zoom modal, l'init | `instruments.js` |

Se la modifica tocca più file, dichiararlo esplicitamente.
