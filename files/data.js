// ============================================================
//  data.js — State, Storage (IndexedDB/localStorage), Solvents,
//            Chemicals, Phases, Vessels, Coin Cells, Grid
// ============================================================
// ── DATA, STATE, STORAGE, CHEMICALS LOGIC ──
// ── SVG Coin Cell Images (lightweight, stylized) ──
const CC_PHOTO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 68" width="120" height="68">
  <defs>
    <linearGradient id="caseGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#d1d5db"/>
      <stop offset="50%" stop-color="#9ca3af"/>
      <stop offset="100%" stop-color="#6b7280"/>
    </linearGradient>
    <linearGradient id="topGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#e5e7eb"/>
      <stop offset="100%" stop-color="#d1d5db"/>
    </linearGradient>
    <radialGradient id="shineGrad" cx="35%" cy="30%">
      <stop offset="0%" stop-color="rgba(255,255,255,0.5)"/>
      <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
    </radialGradient>
  </defs>
  <!-- Shadow -->
  <ellipse cx="60" cy="63" rx="48" ry="4" fill="rgba(0,0,0,0.15)"/>
  <!-- Main body (cylinder side view) -->
  <rect x="12" y="22" width="96" height="32" rx="2" fill="url(#caseGrad)"/>
  <!-- Top cap -->
  <ellipse cx="60" cy="22" rx="48" ry="8" fill="url(#topGrad)"/>
  <!-- Bottom cap -->
  <ellipse cx="60" cy="54" rx="48" ry="8" fill="#6b7280"/>
  <!-- Positive terminal ring -->
  <ellipse cx="60" cy="22" rx="48" ry="8" fill="none" stroke="#9ca3af" stroke-width="1.5"/>
  <!-- Centre positive nub -->
  <ellipse cx="60" cy="20" rx="10" ry="3.5" fill="#d1d5db"/>
  <ellipse cx="60" cy="19" rx="10" ry="3.5" fill="#e5e7eb"/>
  <!-- Highlight shine -->
  <ellipse cx="60" cy="22" rx="48" ry="8" fill="url(#shineGrad)"/>
  <!-- Knurling lines -->
  <line x1="20" y1="22" x2="20" y2="54" stroke="#9ca3af" stroke-width="0.5" opacity="0.4"/>
  <line x1="35" y1="22" x2="35" y2="54" stroke="#9ca3af" stroke-width="0.5" opacity="0.4"/>
  <line x1="50" y1="22" x2="50" y2="54" stroke="#9ca3af" stroke-width="0.5" opacity="0.4"/>
  <line x1="70" y1="22" x2="70" y2="54" stroke="#9ca3af" stroke-width="0.5" opacity="0.4"/>
  <line x1="85" y1="22" x2="85" y2="54" stroke="#9ca3af" stroke-width="0.5" opacity="0.4"/>
  <line x1="100" y1="22" x2="100" y2="54" stroke="#9ca3af" stroke-width="0.5" opacity="0.4"/>
  <!-- CR label -->
  <text x="60" y="41" text-anchor="middle" font-family="monospace" font-size="10" font-weight="bold" fill="#374151" opacity="0.7">CR2032</text>
</svg>`;
const CC_EXPLODED_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 200" width="120" height="200">
  <defs>
    <linearGradient id="catGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fca5a5"/>
      <stop offset="100%" stop-color="#ef4444"/>
    </linearGradient>
    <linearGradient id="elecGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fde68a"/>
      <stop offset="100%" stop-color="#f59e0b"/>
    </linearGradient>
    <linearGradient id="anGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#93c5fd"/>
      <stop offset="100%" stop-color="#3b82f6"/>
    </linearGradient>
    <linearGradient id="caseTopGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#e5e7eb"/>
      <stop offset="100%" stop-color="#9ca3af"/>
    </linearGradient>
    <linearGradient id="caseBotGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#9ca3af"/>
      <stop offset="100%" stop-color="#6b7280"/>
    </linearGradient>
  </defs>
  <!-- TOP CAP -->
  <ellipse cx="60" cy="18" rx="44" ry="10" fill="url(#caseTopGrad)" stroke="#9ca3af" stroke-width="1"/>
  <rect x="16" y="18" width="88" height="10" fill="url(#caseTopGrad)"/>
  <ellipse cx="60" cy="28" rx="44" ry="10" fill="#b0b4b8" stroke="#9ca3af" stroke-width="1"/>
  <!-- nub -->
  <ellipse cx="60" cy="15" rx="10" ry="3" fill="#e5e7eb" stroke="#9ca3af" stroke-width="0.8"/>
  <text x="60" y="24" text-anchor="middle" font-family="sans-serif" font-size="6" fill="#374151" font-weight="bold">+ CAP</text>
  <!-- ANODE (top layer, just below + cap) -->
  <ellipse cx="60" cy="62" rx="40" ry="7" fill="url(#anGrad)" stroke="#3b82f6" stroke-width="1"/>
  <rect x="20" y="62" width="80" height="8" fill="url(#anGrad)"/>
  <ellipse cx="60" cy="70" rx="40" ry="7" fill="#2563eb" stroke="#3b82f6" stroke-width="1"/>
  <text x="60" y="67" text-anchor="middle" font-family="sans-serif" font-size="6.5" fill="white" font-weight="bold">ANODE</text>
  <!-- ELECTROLYTE (middle) -->
  <ellipse cx="60" cy="103" rx="40" ry="6" fill="url(#elecGrad)" stroke="#f59e0b" stroke-width="1"/>
  <rect x="20" y="103" width="80" height="7" fill="url(#elecGrad)"/>
  <ellipse cx="60" cy="110" rx="40" ry="6" fill="#d97706" stroke="#f59e0b" stroke-width="1"/>
  <text x="60" y="108" text-anchor="middle" font-family="sans-serif" font-size="6" fill="white" font-weight="bold">ELECTROLYTE</text>
  <!-- CATHODE (bottom layer, just above − cap) -->
  <ellipse cx="60" cy="141" rx="40" ry="7" fill="url(#catGrad)" stroke="#ef4444" stroke-width="1"/>
  <rect x="20" y="141" width="80" height="8" fill="url(#catGrad)"/>
  <ellipse cx="60" cy="149" rx="40" ry="7" fill="#dc2626" stroke="#ef4444" stroke-width="1"/>
  <text x="60" y="147" text-anchor="middle" font-family="sans-serif" font-size="6.5" fill="white" font-weight="bold">CATHODE</text>
  <!-- BOTTOM CAP -->
  <ellipse cx="60" cy="178" rx="44" ry="9" fill="url(#caseBotGrad)" stroke="#9ca3af" stroke-width="1"/>
  <rect x="16" y="178" width="88" height="9" fill="url(#caseBotGrad)"/>
  <ellipse cx="60" cy="187" rx="44" ry="9" fill="#6b7280" stroke="#9ca3af" stroke-width="1"/>
  <text x="60" y="184" text-anchor="middle" font-family="sans-serif" font-size="6" fill="#e5e7eb" font-weight="bold">− CAP</text>
  <!-- Dashed spacing lines -->
  <line x1="20" y1="38" x2="20" y2="55" stroke="#9ca3af" stroke-width="0.8" stroke-dasharray="3,2"/>
  <line x1="100" y1="38" x2="100" y2="55" stroke="#9ca3af" stroke-width="0.8" stroke-dasharray="3,2"/>
  <line x1="20" y1="77" x2="20" y2="96" stroke="#3b82f6" stroke-width="0.8" stroke-dasharray="3,2" opacity="0.6"/>
  <line x1="100" y1="77" x2="100" y2="96" stroke="#3b82f6" stroke-width="0.8" stroke-dasharray="3,2" opacity="0.6"/>
  <line x1="20" y1="116" x2="20" y2="134" stroke="#f59e0b" stroke-width="0.8" stroke-dasharray="3,2" opacity="0.6"/>
  <line x1="100" y1="116" x2="100" y2="134" stroke="#f59e0b" stroke-width="0.8" stroke-dasharray="3,2" opacity="0.6"/>
  <line x1="20" y1="156" x2="20" y2="171" stroke="#ef4444" stroke-width="0.8" stroke-dasharray="3,2" opacity="0.6"/>
  <line x1="100" y1="156" x2="100" y2="171" stroke="#ef4444" stroke-width="0.8" stroke-dasharray="3,2" opacity="0.6"/>
</svg>`;
const CC_LAYER_FIELDS = ["cathode","electrolyte","anode"];
const LAYERS_VIEW = [
    ["anode","l-anode","Anode"],
    ["electrolyte","l-electrolyte","Electrolyte"],
    ["cathode","l-cathode","Cathode"],
];
// ═══════════════════════════════════════════════════════════
//  SOLVENTS
// ═══════════════════════════════════════════════════════════
const DEFAULT_SOLVENTS = ['Water','Ethanol','Methanol','Acetone','DMSO','THF','DCM','Hexane','Toluene','Chloroform','Diethyl ether','Acetonitrile','DMF','Benzene'];
let customSolvents = [];
function loadSolvents(){const s=localStorage.getItem('labNotebookSolvents');if(s)customSolvents=JSON.parse(s);updateSolventsDatalist();}
function saveSolvents(){localStorage.setItem('labNotebookSolvents',JSON.stringify(customSolvents));updateSolventsDatalist();}
function allSolvents(){return[...DEFAULT_SOLVENTS,...customSolvents.filter(s=>!DEFAULT_SOLVENTS.includes(s))];}
function addCustomSolvent(name){const t=name.trim();if(!t)return;if(!allSolvents().includes(t)){customSolvents.push(t);saveSolvents();}}
function updateSolventsDatalist(){const list=document.getElementById('solvent-datalist');if(!list)return;list.innerHTML=allSolvents().map(s=>`<option value="${s}"></option>`).join('');}
// ════════════════════════════════════════════════════════════
//  DATA MODEL
// ════════════════════════════════════════════════════════════
let experiments=[];let currentExperimentId=null;let uploadedMedia=[];let uploadedDocs=[];let initialAssumptionImages=[];let currentTable=null;let phases=[];let autoSaveTimeout=null;let eisEntries=[];let gcdEntries=[];
const vesselTabState={};const openCells={};const openSteps={};
let savedEditorRange=null;
let _sidebarTimeout=null;
function updateSidebarDebounced(){clearTimeout(_sidebarTimeout);_sidebarTimeout=setTimeout(updateSidebar,120);}
let _tableCopySrc=null; // {phaseId,r,c} — source of last table-cell copy
// ════════════════════════════════════════════════════════════
//  STORAGE — IndexedDB (with localStorage fallback)
//  IndexedDB supports ~250MB vs ~5MB for localStorage,
//  needed to store raw data points of instrument charts.
// ════════════════════════════════════════════════════════════
const IDB_NAME='labNotebook', IDB_STORE='kv', IDB_VER=1;
let _idb=null;
function openIDB(){
    return new Promise((resolve,reject)=>{
        if(_idb){resolve(_idb);return;}
        const req=indexedDB.open(IDB_NAME,IDB_VER);
        req.onupgradeneeded=e=>{
            const db=e.target.result;
            if(!db.objectStoreNames.contains(IDB_STORE))
                db.createObjectStore(IDB_STORE);
        };
        req.onsuccess=e=>{_idb=e.target.result;resolve(_idb);};
        req.onerror=e=>reject(e.target.error);
    });
}
function idbSet(key,value){
    return openIDB().then(db=>new Promise((resolve,reject)=>{
        const tx=db.transaction(IDB_STORE,'readwrite');
        tx.objectStore(IDB_STORE).put(value,key);
        tx.oncomplete=()=>resolve();
        tx.onerror=e=>reject(e.target.error);
    }));
}
function idbGet(key){
    return openIDB().then(db=>new Promise((resolve,reject)=>{
        const tx=db.transaction(IDB_STORE,'readonly');
        const req=tx.objectStore(IDB_STORE).get(key);
        req.onsuccess=e=>resolve(e.target.result);
        req.onerror=e=>reject(e.target.error);
    }));
}
// Set serializer/deserializer
function serializeExperiments(exps){
    return JSON.stringify(exps,(key,val)=>{
        if(val instanceof Set) return {__isSet:true,values:[...val]};
        return val;
    });
}
function deserializeExperiments(s){
    return JSON.parse(s,(key,val)=>{
        if(val&&val.__isSet) return new Set(val.values);
        return val;
    });
}
function fixUserFields(exps){
    for(const exp of exps){
        for(const ph of (exp.phases||[])){
            for(const v of (ph.vessels||[])){
                for(const slot of ['reagents','products']){
                    for(const c of (v[slot]||[])){
                        if(!(c.userFields instanceof Set))
                            c.userFields=new Set(Array.isArray(c.userFields)?c.userFields:Object.keys(c.userFields||{}));
                        if(!(c.lockedFields instanceof Set))
                            c.lockedFields=new Set(Array.isArray(c.lockedFields)?c.lockedFields:[]);
                    }
                }
            }
            for(const cell of (ph.gridCells||[])){
                const _cellSecs=cell.sections||[{vessels:cell.vessels||[],steps:cell.steps||[]}];
                for(const _sec of _cellSecs){
                    for(const v of (_sec.vessels||[])){
                        for(const slot of ['reagents','products']){
                            for(const c of (v[slot]||[])){
                                if(!(c.userFields instanceof Set))
                                    c.userFields=new Set(Array.isArray(c.userFields)?c.userFields:Object.keys(c.userFields||{}));
                                if(!(c.lockedFields instanceof Set))
                                    c.lockedFields=new Set(Array.isArray(c.lockedFields)?c.lockedFields:[]);
                            }
                        }
                    }
                    for(const _st of (_sec.steps||[])){
                        for(const slot of ['reagents','products']){
                            for(const c of (_st[slot]||[])){
                                if(!(c.userFields instanceof Set))
                                    c.userFields=new Set(Array.isArray(c.userFields)?c.userFields:Object.keys(c.userFields||{}));
                                if(!(c.lockedFields instanceof Set))
                                    c.lockedFields=new Set(Array.isArray(c.lockedFields)?c.lockedFields:[]);
                            }
                        }
                    }
                }
            }
        }
    }
    return exps;
}
function loadExperiments(){
    // Prima prova IndexedDB, poi fallback a localStorage (migrazione automatica)
    idbGet('labNotebookExperiments').then(val=>{
        if(val){
            experiments=fixUserFields(deserializeExperiments(val));
            renderExperiments();
        } else {
            // Fallback / migrate from localStorage
            const s=localStorage.getItem('labNotebookExperiments');
            if(s){
                experiments=fixUserFields(deserializeExperiments(s));
                renderExperiments();
                // Migrate to IndexedDB and remove from localStorage
                idbSet('labNotebookExperiments',serializeExperiments(experiments)).then(()=>{
                    localStorage.removeItem('labNotebookExperiments');
                }).catch(()=>{});
            }
        }
    }).catch(err=>{
        console.error('IndexedDB load error:',err);
        // localStorage fallback
        const s=localStorage.getItem('labNotebookExperiments');
        if(s){ experiments=fixUserFields(deserializeExperiments(s)); renderExperiments(); }
    });
}
function saveToLocalStorage(){
    // Save to IndexedDB; also try localStorage as backup (metadata only, no raw chart data if too large)
    const serialized=serializeExperiments(experiments);
    idbSet('labNotebookExperiments',serialized).catch(err=>{
        console.error('IndexedDB save error:',err);
        // Fallback: save to localStorage without raw chart data
        try {
            const stripped=JSON.parse(serialized);
            for(const exp of stripped){
                for(const ds of (exp.instrumentDatasets||[])){
                    if(ds.data&&ds.data.length>500) ds.data=ds.data.slice(0,500);
                    if(ds.noxAllSignals) ds.noxAllSignals=ds.noxAllSignals.map(s=>({name:s.name,data:s.data.slice(0,500)}));
                }
            }
            localStorage.setItem('labNotebookExperiments',JSON.stringify(stripped));
        } catch(e2){ console.error('localStorage fallback error:',e2); }
    });
}
function autoSave(){const hasTitle=document.getElementById('expTitle')&&document.getElementById('expTitle').value;if(!currentExperimentId&&!hasTitle)return;clearTimeout(autoSaveTimeout);autoSaveTimeout=setTimeout(()=>{try{saveExperiment(null,true);}catch(e){console.error('autoSave error:',e);}showAutosaveIndicator();},1000);}
function showAutosaveIndicator(){const el=document.getElementById('autosaveIndicator');el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2000);}
function sigFig(v,prec=10){if(v===null||v===undefined||isNaN(v))return'';let s=parseFloat(v).toFixed(prec);s=s.replace(/(\.[0-9]*?)0+$/,'$1').replace(/\.$/,'');return s;}
function sigFig3(v){return sigFig(v,3);}
function formatText(t){if(!t)return'';return t.replace(/([A-Za-z0-9)(]+)_([0-9]+)/g,'$1<sub>$2</sub>').replace(/([A-Za-z0-9)(]+)\^([0-9]+)/g,'$1<sup>$2</sup>');}
const WATER_NAMES=['h2o','water','deionized water','distilled water','h_2o'];
function isWater(n){return WATER_NAMES.includes((n||'').toLowerCase().trim());}
function autoResizeTextarea(el){el.style.height='auto';el.style.height=(el.scrollHeight)+'px';}
function runCalc(chem,fmt=sigFig){
    const uf=chem.userFields||new Set();const lf=chem.lockedFields||new Set();const get=k=>(uf.has(k)||lf.has(k))&&chem[k]!==''?parseFloat(chem[k]):null;
    const density=get('density')??(isWater(chem.name)?1:null);const MM=get('molarMass')??(isWater(chem.name)?18:null);
    let soluteMass_u=get('soluteMass')??get('mass'),solutionMass_u=get('solutionMass'),moles_u=get('moles'),conc_u=get('concentration'),vol_u=get('volume');
    let res={name:chem.name||'',soluteMass:soluteMass_u!==null?fmt(soluteMass_u):'',solutionMass:solutionMass_u!==null?fmt(solutionMass_u):'',molarMass:MM!==null?fmt(MM):'',moles:moles_u!==null?fmt(moles_u):'',concentration:conc_u!==null?fmt(conc_u):'',volume:vol_u!==null?fmt(vol_u):'',density:density!==null?fmt(density):'',solvent:chem.solvent||'',molarRatio:chem.molarRatio||''};
    let soluteMass=soluteMass_u,solutionMass=solutionMass_u,vol=vol_u,n=moles_u;
    // soluteMass from moles*MM (always calculated when moles and MM are available)
    if(soluteMass===null&&moles_u!==null&&MM!==null&&MM>0){soluteMass=moles_u*MM;res.soluteMass=fmt(soluteMass);}
    // solutionMass from vol*density (always calculated when vol and density are available)
    if(solutionMass===null&&vol!==null&&density!==null){solutionMass=vol*density;res.solutionMass=fmt(solutionMass);}
    if(vol===null&&solutionMass!==null&&density!==null&&density>0){vol=solutionMass/density;res.volume=fmt(vol);}
    // vol from locked/known moles and concentration (e.g. moles locked, concentration changed)
    if(vol===null&&moles_u!==null&&conc_u!==null&&conc_u>0){vol=moles_u/conc_u*1000;res.volume=fmt(vol);}
    if(n===null){if(soluteMass!==null&&MM!==null&&MM>0){n=soluteMass/MM;res.moles=fmt(n);}else if(conc_u!==null&&vol!==null){n=conc_u*(vol/1000);res.moles=fmt(n);}}
    if(get('molarMass')===null&&!isWater(chem.name)&&n!==null&&n>0&&soluteMass!==null)res.molarMass=fmt(soluteMass/n);
    if(conc_u===null&&n!==null&&vol!==null&&vol>0)res.concentration=fmt(n/(vol/1000));
    if(get('density')===null&&!isWater(chem.name)&&solutionMass!==null&&vol!==null&&vol>0)res.density=fmt(solutionMass/vol);
    return res;
}
const LINKED_FIELDS=['name','molarMass','density','concentration','solvent'];
function allChemicals(){const out=[];for(const ph of phases){for(const v of(ph.vessels||[])){out.push(...(v.reagents||[]),...(v.products||[]));}for(const cell of(ph.gridCells||[])){for(const sec of(_ensureSections(cell)||[])){for(const v of(sec.vessels||[])){out.push(...(v.reagents||[]),...(v.products||[]));}for(const step of(sec.steps||[])){out.push(...(step.reagents||[]),...(step.products||[]));}}}for(const fl of(ph.solutionFlasks||[])){out.push({id:fl.id,name:fl.name,_isSolutionFlask:true,_flask:fl,_phaseId:ph.id});}}return out;}
// ── Solution Flask helpers ──────────────────────────────────
function calcSoluteValues(solute,totalVolumeMl){const c=parseFloat(solute.concentration);const v=parseFloat(totalVolumeMl);const mw=parseFloat(solute.molarMass);const moles=(isFinite(c)&&isFinite(v)&&v>0)?c*v/1000:null;const mass=(moles!==null&&isFinite(mw)&&mw>0)?moles*mw:null;return{moles,mass};}
function newSolute(){return{id:Date.now().toString()+Math.random().toString(36).slice(2),name:'',molarMass:'',concentration:''};}
function addSolutionFlask(phaseId){const ph=phases.find(p=>p.id===phaseId);if(!ph)return;if(!ph.solutionFlasks)ph.solutionFlasks=[];const id=Date.now().toString();ph.solutionFlasks.push({id,name:`Solution ${ph.solutionFlasks.length+1}`,solvent:'H₂O',totalVolume:'',solutes:[]});renderPhases();autoSave();}
function removeSolutionFlask(phaseId,flaskId){const ph=phases.find(p=>p.id===phaseId);if(!ph)return;ph.solutionFlasks=(ph.solutionFlasks||[]).filter(f=>f.id!==flaskId);renderPhases();updateSidebar();autoSave();}
function updateSolutionFlaskField(phaseId,flaskId,field,value){const ph=phases.find(p=>p.id===phaseId);if(!ph)return;const fl=(ph.solutionFlasks||[]).find(f=>f.id===flaskId);if(!fl)return;fl[field]=value;renderSolutionFlaskCalcs(phaseId,flaskId);updateSidebar();autoSave();}
function addSolute(phaseId,flaskId){const ph=phases.find(p=>p.id===phaseId);if(!ph)return;const fl=(ph.solutionFlasks||[]).find(f=>f.id===flaskId);if(!fl)return;fl.solutes.push(newSolute());renderPhases();autoSave();}
function removeSolute(phaseId,flaskId,soluteId){const ph=phases.find(p=>p.id===phaseId);if(!ph)return;const fl=(ph.solutionFlasks||[]).find(f=>f.id===flaskId);if(!fl)return;fl.solutes=fl.solutes.filter(s=>s.id!==soluteId);renderPhases();updateSidebar();autoSave();}
function updateSoluteField(phaseId,flaskId,soluteId,field,value){const ph=phases.find(p=>p.id===phaseId);if(!ph)return;const fl=(ph.solutionFlasks||[]).find(f=>f.id===flaskId);if(!fl)return;const s=fl.solutes.find(s=>s.id===soluteId);if(!s)return;s[field]=value;renderSolutionFlaskCalcs(phaseId,flaskId);updateSidebar();autoSave();}
function renderSolutionFlaskCalcs(phaseId,flaskId){const ph=phases.find(p=>p.id===phaseId);if(!ph)return;const fl=(ph.solutionFlasks||[]).find(f=>f.id===flaskId);if(!fl)return;(fl.solutes||[]).forEach(s=>{const{moles,mass}=calcSoluteValues(s,fl.totalVolume);const molesEl=document.getElementById(`solute-moles-${s.id}`);const massEl=document.getElementById(`solute-mass-${s.id}`);const fmt=v=>v===null?'—':(v<0.001?v.toExponential(3):parseFloat(v.toPrecision(4)).toString());if(molesEl)molesEl.textContent=moles===null?'—':`${fmt(moles)} mol`;if(massEl)massEl.textContent=mass===null?'—':`${fmt(mass)} g`;});}
function copyToSolute(phaseId,flaskId,soluteId,sourceId){if(!sourceId)return;const source=sourceId.startsWith('lib_')?(typeof findLibraryReagentById==='function'?findLibraryReagentById(sourceId.slice(4)):null):findChemById(sourceId);if(!source||!source.name)return;const ph=phases.find(p=>p.id===phaseId);if(!ph)return;const fl=(ph.solutionFlasks||[]).find(f=>f.id===flaskId);if(!fl)return;const s=fl.solutes.find(s=>s.id===soluteId);if(!s)return;if(source.name)s.name=source.name;if(source.molarMass)s.molarMass=source.molarMass;renderPhases();renderSolutionFlaskCalcs(phaseId,flaskId);updateSidebar();autoSave();}
// ── Solute drag & drop (riordino nel flask + spostamento tra flask) ──
let _dragSolute=null;
function _findFlaskById(flaskId){for(const ph of phases){const f=(ph.solutionFlasks||[]).find(f=>f.id===flaskId);if(f)return f;}return null;}
function onSoluteDragStart(e,phaseId,flaskId,soluteId){_dragSolute={phaseId,flaskId,soluteId};e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',soluteId);e.stopPropagation();setTimeout(()=>{const tr=document.getElementById(`solute-row-${soluteId}`);if(tr)tr.style.opacity='0.4';},0);}
function onSoluteRowDragOver(e,soluteId){if(!_dragSolute)return;e.preventDefault();e.stopPropagation();e.dataTransfer.dropEffect='move';const tr=document.getElementById(`solute-row-${soluteId}`);if(!tr||soluteId===_dragSolute.soluteId)return;const rect=tr.getBoundingClientRect();const before=e.clientY<rect.top+rect.height/2;tr.style.boxShadow=before?'inset 0 3px 0 #0e7490':'inset 0 -3px 0 #0e7490';}
function onSoluteRowDragLeave(e,soluteId){const tr=document.getElementById(`solute-row-${soluteId}`);if(tr)tr.style.boxShadow='';}
function onSoluteRowDrop(e,phaseId,flaskId,soluteId){e.preventDefault();e.stopPropagation();const tr=document.getElementById(`solute-row-${soluteId}`);if(tr)tr.style.boxShadow='';if(!_dragSolute)return;const rect=tr?tr.getBoundingClientRect():null;const before=rect?e.clientY<rect.top+rect.height/2:true;_moveSolute(_dragSolute,flaskId,soluteId,before);_dragSolute=null;}
function onSoluteZoneDragOver(e,flaskId){if(!_dragSolute)return;e.preventDefault();e.dataTransfer.dropEffect='move';}
function onSoluteZoneDrop(e,phaseId,flaskId){if(!_dragSolute)return;e.preventDefault();e.stopPropagation();_moveSolute(_dragSolute,flaskId,null,false);_dragSolute=null;}
function onSoluteDragEnd(e){_dragSolute=null;document.querySelectorAll('tr[id^="solute-row-"]').forEach(tr=>{tr.style.opacity='';tr.style.boxShadow='';});}
function _moveSolute(src,targetFlaskId,targetSoluteId,insertBefore){const srcFl=_findFlaskById(src.flaskId);const tgtFl=_findFlaskById(targetFlaskId);if(!srcFl||!tgtFl||!srcFl.solutes)return;if(!tgtFl.solutes)tgtFl.solutes=[];const fromIdx=srcFl.solutes.findIndex(s=>s.id===src.soluteId);if(fromIdx<0)return;if(srcFl===tgtFl&&targetSoluteId===src.soluteId)return;const[moved]=srcFl.solutes.splice(fromIdx,1);if(targetSoluteId==null){tgtFl.solutes.push(moved);}else{let toIdx=tgtFl.solutes.findIndex(s=>s.id===targetSoluteId);if(toIdx<0)toIdx=tgtFl.solutes.length;tgtFl.solutes.splice(insertBefore?toIdx:toIdx+1,0,moved);}renderPhases();updateSidebar();autoSave();}
// ── end Solute drag & drop helpers ──
let _dragFlask=null;
function onFlaskDragStart(e,phaseId,flaskId){_dragFlask={phaseId,flaskId};e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',flaskId);setTimeout(()=>{const el=document.getElementById(`flask-block-${flaskId}`);if(el)el.classList.add('dragging');},0);}
function onFlaskDragOver(e,phaseId){if(!_dragFlask)return;e.preventDefault();e.dataTransfer.dropEffect='move';document.querySelectorAll('.flask-drop-zone').forEach(el=>el.classList.toggle('drag-over',el.dataset.phaseId===phaseId));}
function onFlaskDragLeave(e){if(!e.currentTarget.contains(e.relatedTarget))e.currentTarget.classList.remove('drag-over');}
function onFlaskDrop(e,targetPhaseId){if(_dragSolute)return;e.preventDefault();e.stopPropagation();document.querySelectorAll('.flask-drop-zone').forEach(el=>el.classList.remove('drag-over'));if(!_dragFlask)return;const{phaseId:srcPhId,flaskId}=_dragFlask;_dragFlask=null;const srcPh=phases.find(p=>p.id===srcPhId);const tgtPh=phases.find(p=>p.id===targetPhaseId);if(!srcPh||!tgtPh||!srcPh.solutionFlasks)return;const idx=srcPh.solutionFlasks.findIndex(f=>f.id===flaskId);if(idx<0)return;const overEl=e.target&&e.target.closest?e.target.closest('.flask-drop-zone'):null;const targetFlaskId=(overEl&&overEl.dataset.phaseId===targetPhaseId)?overEl.dataset.flaskId:null;const[moved]=srcPh.solutionFlasks.splice(idx,1);if(!tgtPh.solutionFlasks)tgtPh.solutionFlasks=[];if(targetFlaskId&&targetFlaskId!==flaskId){const rect=overEl.getBoundingClientRect();const before=e.clientY<rect.top+rect.height/2;let toIdx=tgtPh.solutionFlasks.findIndex(f=>f.id===targetFlaskId);if(toIdx<0)toIdx=tgtPh.solutionFlasks.length;tgtPh.solutionFlasks.splice(before?toIdx:toIdx+1,0,moved);}else{tgtPh.solutionFlasks.push(moved);}renderPhases();autoSave();}
function onFlaskDragEnd(e){_dragFlask=null;document.querySelectorAll('.flask-drop-zone.dragging,.flask-drop-zone.drag-over').forEach(el=>el.classList.remove('dragging','drag-over'));}
// ── end Solution Flask helpers ──────────────────────────────
function findChemById(id){return allChemicals().find(c=>c.id===id)||null;}
function chemDisplayText(chem){if(chem._isSolutionFlask){const fl=chem._flask||{};const parts=[];if(fl.solvent)parts.push(fl.solvent);if(fl.totalVolume)parts.push(`${fl.totalVolume}mL`);return formatText(chem.name||'')+(parts.length?` (${parts.join(', ')})`:'')}const d=runCalc(chem);let parts=[];if(d.soluteMass)parts.push(`${d.soluteMass}g`);else if(d.solutionMass)parts.push(`${d.solutionMass}g`);else if(d.moles)parts.push(`${d.moles}mol`);else if(d.volume)parts.push(`${d.volume}mL`);if(d.concentration)parts.push(`${d.concentration}M`);return formatText(chem.name||'')+(parts.length>0?` (${parts.join(', ')})`:'')}
function chemDisplayTextGrid(chem){if(chem._isSolutionFlask){const fl=chem._flask||{};const parts=[];if(fl.solvent)parts.push(fl.solvent);if(fl.totalVolume)parts.push(`<strong>${fl.totalVolume}mL</strong>`);return formatText(chem.name||'')+(parts.length?` (${parts.join(', ')})`:'')}const d=runCalc(chem);let qty='';if(d.soluteMass)qty=`<strong>${d.soluteMass}g</strong>`;else if(d.solutionMass)qty=`<strong>${d.solutionMass}g</strong>`;else if(d.volume)qty=`<strong>${d.volume}mL</strong>`;const conc=d.concentration?`<strong>${d.concentration}M</strong>`:'';const parts=[qty,conc].filter(Boolean);return formatText(chem.name||'')+(parts.length?` (${parts.join(', ')})`:'')}
function renderProcedureForView(text,chemsList){if(!text)return'';return text.split(/({{CHEM_[^}]+}})/g).map(part=>{const m=part.match(/^{{CHEM_(.+)}}$/);if(m){const c=chemsList.find(c=>c.id===m[1]);return`<span class="chem-ref">${c?chemDisplayText(c):'[unknown]'}</span>`;}return formatText(part.replace(/\n/g,'<br>'));}).join('');}
function propagateSourceChanges(sourceId){const source=findChemById(sourceId);if(!source)return;const srcD=runCalc(source);for(const c of allChemicals()){if(c.sourceId!==sourceId)continue;LINKED_FIELDS.forEach(k=>{if(source.userFields?.has(k)){c[k]=source[k];}else{c[k]=srcD[k]||'';}});refreshChemInputs(c);}}
let _refreshing = false;
function refreshChemInputs(chem){
    _refreshing = true;
    try {const d=runCalc(chem);const uf=chem.userFields||new Set();const lf=chem.lockedFields||new Set();['soluteMass','solutionMass','molarMass','moles','concentration','volume','density'].forEach(k=>{const el=document.querySelector(`input[data-chem="${chem.id}"][data-field="${k}"]`);if(!el||document.activeElement===el)return;const _rv=(uf.has(k)||lf.has(k))?(chem[k]||''):(d[k]||'');el.setAttribute('value',_rv);el.value=_rv;const isLocked=lf.has(k);const isLinkedRO=!!(chem.sourceId&&LINKED_FIELDS.includes(k));el.classList.toggle('calculated',!uf.has(k)&&!isLocked&&d[k]!=='');el.classList.toggle('linked-readonly',isLinkedRO);el.classList.toggle('locked-field',isLocked);el.readOnly=isLinkedRO||isLocked;const btn=document.getElementById(`lock-btn-${chem.id}-${k}`);if(btn){btn.classList.toggle('active',isLocked);btn.title=isLocked?'Unlock field':'Lock field';btn.textContent=isLocked?'🔒':'🔓';}});const sd=document.querySelector(`[data-chem="${chem.id}"][data-field="solvent"]`);if(sd&&document.activeElement!==sd){sd.value=d.solvent||'';sd.classList.toggle('linked-readonly',!!(chem.sourceId&&LINKED_FIELDS.includes('solvent')));}
    // Update all procedure/observation editor spans that reference this chemical
    document.querySelectorAll(`.chem-ref[data-chem-id="${chem.id}"]`).forEach(span=>{span.innerHTML=chemDisplayText(chem);});
    } finally { _refreshing = false; }
}
function calcTotals(chems){let tv=0,tm=0;(chems||[]).forEach(c=>{const d=runCalc(c);const v=d.volume!==''?parseFloat(d.volume):null;const m=(d.solutionMass!==''?parseFloat(d.solutionMass):null)??(d.soluteMass!==''?parseFloat(d.soluteMass):null);if(v&&!isNaN(v))tv+=v;if(m&&!isNaN(m))tm+=m;});return{tv,tm};}
function getPhaseTimeHtml(ph,section){return`<div style="display:flex;gap:10px;font-size:0.85rem;color:#555;margin-top:8px;flex-wrap:wrap;"><div style="display:flex;align-items:center;gap:5px;"><label>Start:</label><input type="date" id="${section}-ds-${ph.id}" value="${ph.dateStart||''}" onchange="updatePhTime('${ph.id}','dateStart',this.value)" style="padding:2px 4px;border:1px solid #ccc;border-radius:4px;"><input type="time" id="${section}-ts-${ph.id}" value="${ph.timeStart||''}" onchange="updatePhTime('${ph.id}','timeStart',this.value)" style="padding:2px 4px;border:1px solid #ccc;border-radius:4px;"></div><div style="display:flex;align-items:center;gap:5px;"><label>End:</label><input type="date" id="${section}-de-${ph.id}" value="${ph.dateEnd||''}" onchange="updatePhTime('${ph.id}','dateEnd',this.value)" style="padding:2px 4px;border:1px solid #ccc;border-radius:4px;"><input type="time" id="${section}-te-${ph.id}" value="${ph.timeEnd||''}" onchange="updatePhTime('${ph.id}','timeEnd',this.value)" style="padding:2px 4px;border:1px solid #ccc;border-radius:4px;"></div></div>`;}
function updatePhTime(phId,field,val){const ph=phases.find(p=>p.id===phId);if(ph){ph[field]=val;['chem','proc','obs'].forEach(sec=>{const prefix=field.startsWith('date')?'d':'t';const suffix=field.endsWith('Start')?'s':'e';const el=document.getElementById(`${sec}-${prefix}${suffix}-${phId}`);if(el&&el.value!==val)el.value=val;});autoSave();}}
function formatDateTime(d,t){if(!d&&!t)return'';return`${d?new Date(d).toLocaleDateString('it-IT'):''} ${t||''}`.trim();}
function renderSolventField(chem,onChangeFn,isLinked){const d=runCalc(chem);const currentVal=d.solvent||'';// Store update fn in global map to avoid HTML escaping issues
_solventFns=_solventFns||{};_solventFns[chem.id]=onChangeFn;
return`<div class="solvent-field-wrapper"><input type="text" data-chem="${chem.id}" data-field="solvent" list="solvent-datalist" value="${currentVal.replace(/"/g,'&quot;')}" placeholder="Type or select..." class="${isLinked?'linked-readonly':''}" ${isLinked?'readonly':''} oninput="handleSolventInput('${chem.id}',this.value)"></div>`;}
let _solventFns={};
function handleSolventInput(chemId,value){const t=value.trim();if(t&&!allSolvents().includes(t))addCustomSolvent(t);const fn=_solventFns[chemId];if(fn)evalOnChangeFn(fn,'solvent',t);}
function evalOnChangeFn(onChangeFnTemplate,field,value){try{const fn=new Function('field','value',`(${onChangeFnTemplate})(field,value)`);fn(field,value);}catch(e){const expr=onChangeFnTemplate.replace(/FIELD/g,JSON.stringify(field)).replace(/VALUE/g,JSON.stringify(value));eval(expr);}}
// ════════════════════════════════════════════════════════════
//  PHASE MANAGEMENT
// ════════════════════════════════════════════════════════════
function addPhase(name=''){syncAllEditors();const id=Date.now().toString();phases.push({id,name:name||`Phase ${phases.length+1}`,vessels:[],solutionFlasks:[],gridRows:0,gridCols:0,gridRowLabels:[],gridColLabels:[],gridRowAxisLabel:'',gridColAxisLabel:'',gridCells:[],procedure:'',observation:'',simpleTable:null,coinCells:[],images:[]});renderPhases();renderProcedureArea();renderObservationArea();updateSidebar();autoSave();}
function removePhase(phaseId){if(!confirm('Delete this phase? This cannot be undone.'))return;syncAllEditors();phases=phases.filter(p=>p.id!==phaseId);renderPhases();renderProcedureArea();renderObservationArea();updateSidebar();autoSave();}
function updatePhaseName(phaseId,name){const p=phases.find(p=>p.id===phaseId);if(p){p.name=name;const pT=document.getElementById(`proc-title-${phaseId}`);if(pT)pT.textContent=name;const oT=document.getElementById(`obs-title-${phaseId}`);if(oT)oT.textContent=name;updateSidebar();autoSave();}}
// ════════════════════════════════════════════════════════════
//  VESSEL MANAGEMENT
// ════════════════════════════════════════════════════════════
function addVessel(phaseId){const ph=phases.find(p=>p.id===phaseId);if(!ph)return;const id=Date.now().toString();ph.vessels.push({id,name:`Vessel ${ph.vessels.length+1}`,reagents:[],products:[]});vesselTabState[id]='reagents';renderPhases();updateSidebar();autoSave();}
function removeVessel(phaseId,vesselId){if(!confirm('Delete this vessel? This cannot be undone.'))return;const ph=phases.find(p=>p.id===phaseId);if(!ph)return;ph.vessels=ph.vessels.filter(v=>v.id!==vesselId);renderPhases();updateSidebar();autoSave();}
function updateVesselName(phaseId,vesselId,name){const ph=phases.find(p=>p.id===phaseId);if(!ph)return;const v=ph.vessels.find(v=>v.id===vesselId);if(v){v.name=name;updateSidebar();autoSave();}}
function duplicateVessel(phaseId,vesselId){const ph=phases.find(p=>p.id===phaseId);if(!ph)return;const src=ph.vessels.find(v=>v.id===vesselId);if(!src)return;const newId=Date.now().toString();const newV={id:newId,name:`${src.name}`,reagents:src.reagents.map(c=>deepCloneChem(c)),products:src.products.map(c=>deepCloneChem(c))};vesselTabState[newId]='reagents';const idx=ph.vessels.findIndex(v=>v.id===vesselId);ph.vessels.splice(idx+1,0,newV);renderPhases();updateSidebar();autoSave();}
function switchVesselTab(vesselId,tab){vesselTabState[vesselId]=tab;const rP=document.getElementById(`v-reagents-${vesselId}`),pP=document.getElementById(`v-products-${vesselId}`);if(rP)rP.classList.toggle('active',tab==='reagents');if(pP)pP.classList.toggle('active',tab==='products');document.querySelectorAll(`.vessel-rp-tab[data-vessel="${vesselId}"]`).forEach(t=>t.classList.toggle('active',t.dataset.tab===tab));}
function deepCloneChem(c){const newId=(Date.now()+Math.random()).toString().replace('.','');return{...c,id:newId,userFields:new Set([...(c.userFields||[])]),lockedFields:new Set([...(c.lockedFields||[])])};}
// ════════════════════════════════════════════════════════════
//  CHEMICAL MANAGEMENT
// ════════════════════════════════════════════════════════════
function getPhaseVessel(phaseId,vesselId){const ph=phases.find(p=>p.id===phaseId);if(!ph)return null;return ph.vessels.find(v=>v.id===vesselId)||null;}
function addChemical(phaseId,vesselId,slot){const v=getPhaseVessel(phaseId,vesselId);if(!v)return;const c=newChem();v[slot].push(c);renderPhases();updateSidebar();autoSave();}
function removeChemical(phaseId,vesselId,slot,chemId){if(!confirm('Delete this reagent/product? This cannot be undone.'))return;const v=getPhaseVessel(phaseId,vesselId);if(!v)return;v[slot]=v[slot].filter(c=>c.id!==chemId);renderPhases();updateSidebar();autoSave();}
function newChem(){return{id:Date.now().toString()+Math.random().toString(36).slice(2),name:'',soluteMass:'',solutionMass:'',molarMass:'',moles:'',concentration:'',volume:'',density:'',solvent:'',molarRatio:'',userFields:new Set(),lockedFields:new Set()};}
function chemicalsBefore(phaseId,vesselId,slot,chemId){const result=[];for(const ph of phases){for(const v of(ph.vessels||[])){for(const s of['reagents','products']){for(const c of(v[s]||[])){if(ph.id===phaseId&&v.id===vesselId&&s===slot&&c.id===chemId)return result;if(c.name)result.push(c);}}}for(const cell of(ph.gridCells||[])){const _cs=cell.sections||[{vessels:cell.vessels||[],steps:cell.steps||[]}];for(const _sec of _cs){for(const v of(_sec.vessels||[])){for(const s of['reagents','products']){for(const c of(v[s]||[])){if(c.name)result.push(c);}}}for(const _stp of(_sec.steps||[])){for(const s of['reagents','products']){for(const c of(_stp[s]||[])){if(c.name)result.push(c);}}}}}}return result;}
function copyFromExisting(phaseId,vesselId,slot,chemId,sourceId){if(!sourceId)return;const source=sourceId.startsWith('lib_')?(typeof findLibraryReagentById==='function'?findLibraryReagentById(sourceId.slice(4)):null):findChemById(sourceId);if(!source)return;const v=getPhaseVessel(phaseId,vesselId);if(!v)return;const chem=v[slot].find(c=>c.id===chemId);if(!chem)return;const srcD=runCalc(source);delete chem.sourceId;chem.userFields=chem.userFields||new Set();['name','soluteMass','solutionMass','molarMass','moles','concentration','volume','density','solvent'].forEach(k=>{const val=source.userFields?.has(k)?source[k]:(srcD[k]||'');chem[k]=val;if(val!=='')chem.userFields.add(k);else chem.userFields.delete(k);});renderPhases();updateSidebar();autoSave();}
function updateChemField(phaseId,vesselId,slot,chemId,field,value){const v=getPhaseVessel(phaseId,vesselId);if(!v)return;const chem=v[slot].find(c=>c.id===chemId);if(!chem)return;_applyFieldUpdate(chem,field,value,phaseId,vesselId,slot);}
function toggleLockField(chemId,field){const chem=findChemById(chemId);if(!chem)return;if(!chem.lockedFields)chem.lockedFields=new Set();if(chem.lockedFields.has(field)){chem.lockedFields.delete(field);}else{chem.lockedFields.add(field);if(chem[field]!=='')chem.userFields.add(field);}refreshChemInputs(chem);autoSave();}
// ════════════════════════════════════════════════════════════
//  MOLAR RATIO PROPAGATION
// ════════════════════════════════════════════════════════════
function propagateMolarRatios(chems, changedChemId) {
    // Find the changed chem and its moles
    const changed = chems.find(c => c.id === changedChemId);
    if (!changed) return;
    const changedMoles = parseFloat(changed.moles);
    if (isNaN(changedMoles) || changedMoles <= 0) return;
    const changedRatio = parseFloat(changed.molarRatio) || 1;
    // For each other chem in the same slot that has a molarRatio set,
    // update its moles = changedMoles * (theirRatio / changedRatio)
    chems.forEach(c => {
        if (c.id === changedChemId) return;
        if (!c.molarRatio || c.molarRatio === '') return;
        const theirRatio = parseFloat(c.molarRatio);
        if (isNaN(theirRatio) || theirRatio <= 0) return;
        const newMoles = changedMoles * (theirRatio / changedRatio);
        const newMolesStr = sigFig(newMoles);
        // Set moles but keep it as a ratio-derived value (not user-set)
        c.moles = newMolesStr;
        c.userFields = c.userFields || new Set();
        c.userFields.add('moles');
        // soluteMass recalculates automatically from moles*MM
        refreshChemInputs(c);
    });
    autoSave();
}
function _applyFieldUpdate(chem,field,value,phaseId,vesselId,slot){
    if(!chem.userFields)chem.userFields=new Set();
    const lf=chem.lockedFields||new Set();
    if(field==='solvent'){
        chem.solvent=value;
        if(value)chem.userFields.add('solvent');else chem.userFields.delete('solvent');
    }else if(value===''){
        chem[field]='';chem.userFields.delete(field);
    }else{
        chem[field]=value;chem.userFields.add(field);
    }
    // Dependency resolution: clear derived fields when a primary one changes (unless locked)
    // When a locked field's input changes, recalculate the remaining free variable.
    const uf=chem.userFields;
    if(field==='soluteMass'){
        if(!lf.has('moles')){uf.delete('moles'); chem.moles='';}
        // moles is locked → molarMass must recalculate from soluteMass/moles
        if(lf.has('moles')&&uf.has('molarMass')&&!lf.has('molarMass')){uf.delete('molarMass'); chem.molarMass='';}
    }
    if(field==='solutionMass'){
        if(!lf.has('volume')){uf.delete('volume'); chem.volume='';}
        // volume is locked → density must recalculate from solutionMass/volume
        if(lf.has('volume')&&uf.has('density')&&!lf.has('density')){uf.delete('density'); chem.density='';}
    }
    if(field==='moles'){
        if(!lf.has('concentration')){uf.delete('concentration'); chem.concentration='';}
        // concentration is locked → volume must recalculate from moles/concentration*1000
        if(lf.has('concentration')&&!lf.has('volume')){uf.delete('volume'); chem.volume='';}
    }
    if(field==='volume'){
        // FIX: check lockedFields too, not only userFields
        const hasConc=uf.has('concentration')||lf.has('concentration');
        if(hasConc&&!lf.has('moles')){uf.delete('moles'); chem.moles='';}
        // moles is locked → concentration must recalculate from moles/(volume/1000)
        if(lf.has('moles')&&!lf.has('concentration')){uf.delete('concentration'); chem.concentration='';}
    }
    if(field==='concentration'){
        if(!lf.has('moles')){uf.delete('moles'); chem.moles='';}
        // moles is locked → volume must recalculate from moles/concentration*1000
        if(lf.has('moles')&&!lf.has('volume')){uf.delete('volume'); chem.volume='';}
    }
    if(field==='molarMass'){
        // moles is locked → soluteMass must recalculate from moles*MM
        if(lf.has('moles')&&!lf.has('soluteMass')){uf.delete('soluteMass'); chem.soluteMass='';}
        // soluteMass is set and moles not locked → moles must recalculate from soluteMass/MM
        if((uf.has('soluteMass')||lf.has('soluteMass'))&&!lf.has('moles')){uf.delete('moles'); chem.moles='';}
    }
    if(field==='density'){
        // volume is locked → solutionMass must recalculate from volume*density
        if(lf.has('volume')&&!lf.has('solutionMass')){uf.delete('solutionMass'); chem.solutionMass='';}
        // solutionMass is set and volume not locked → volume must recalculate from solutionMass/density
        if((uf.has('solutionMass')||lf.has('solutionMass'))&&!lf.has('volume')){uf.delete('volume'); chem.volume='';}
    }
    if(field==='name'&&isWater(value)){
        if(!uf.has('density')&&!lf.has('density'))chem.density='';
        if(!uf.has('molarMass')&&!lf.has('molarMass'))chem.molarMass='';
    }
    propagateSourceChanges(chem.id);
    refreshChemInputs(chem);
    const v2=getPhaseVessel(phaseId,vesselId);
    if(v2){
        if(field==='moles'||field==='molarRatio')propagateMolarRatios(v2[slot],chem.id);
        updateTotalRowDOM('total-'+vesselId+'-'+slot,v2[slot]);
    }
    updateSidebarDebounced();autoSave();
}
function updateTotalRowDOM(domId,chems){const row=document.getElementById(domId);if(!row)return;const{tv,tm}=calcTotals(chems);row.innerHTML=(tv>0||tm>0)?`${tv>0?`Total Volume: <strong>${sigFig(tv)} mL</strong>`:''} ${tm>0?`Total Mass: <strong>${sigFig(tm)} g</strong>`:''}`:`<span style="color:#aaa;font-weight:400;">Totals appear when values are entered.</span>`;}
function addPhaseSimpleTable(phaseId){const ph=phases.find(p=>p.id===phaseId);if(!ph)return;ph.simpleTable={rows:2,cols:2,data:[['',''],['','']]};renderPhases();autoSave();}
function removePhaseSimpleTable(phaseId){if(!confirm('Delete this table? This cannot be undone.'))return;const ph=phases.find(p=>p.id===phaseId);if(!ph)return;ph.simpleTable=null;renderPhases();autoSave();}
function updatePhaseSimpleTableDim(phaseId,r,c){const ph=phases.find(p=>p.id===phaseId);if(!ph||!ph.simpleTable)return;const newR=Math.max(1,r);const newC=Math.max(1,c);const newData=Array(newR).fill(null).map((_,i)=>Array(newC).fill(null).map((_,j)=>ph.simpleTable.data[i]?.[j]||''));ph.simpleTable.rows=newR;ph.simpleTable.cols=newC;ph.simpleTable.data=newData;renderPhases();autoSave();}
function updatePhaseSimpleTableCell(phaseId,r,c,val){
    const ph=phases.find(p=>p.id===phaseId);if(!ph||!ph.simpleTable)return;
    ph.simpleTable.data[r][c]=val;
    autoSave();
    refreshSimpleTableCalcs(phaseId);
}
function evalCellFormula(val,data,r,c){
    if(!val||!val.startsWith('='))return val;
    try{
        const expr=val.slice(1).replace(/\b([A-Z])(\d+)\b/g,(m,col,row)=>{
            const ci=col.charCodeAt(0)-65;
            const ri=parseInt(row)-1;
            const v=(data[ri]?.[ci])||'0';
            if(!v||v==='')return '0';
            if(v.startsWith('='))return '0';
            return parseFloat(v)||0;
        });
        const result=Function('"use strict";return ('+expr+')')();
        return isFinite(result)?String(parseFloat(result.toFixed(6))):val;
    }catch(e){return '#ERR';}
}
function translateFormula(formula,deltaRow,deltaCol){
    if(!formula||!formula.startsWith('='))return formula;
    return formula.replace(/\b([A-Z])(\d+)\b/g,(m,col,row)=>{
        const newCol=String.fromCharCode(col.charCodeAt(0)+deltaCol);
        const newRow=parseInt(row)+deltaRow;
        return`${newCol}${newRow}`;
    });
}
function refreshSimpleTableCalcs(phaseId){
    const ph=phases.find(p=>p.id===phaseId);if(!ph||!ph.simpleTable)return;
    const{data,rows,cols}=ph.simpleTable;
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
        const el=document.querySelector(`input[data-table-cell="${phaseId}-${r}-${c}"]`);
        if(el&&document.activeElement!==el){
            const raw=data[r][c]||'';
            el.setAttribute('data-raw',raw);
            if(raw.startsWith('=')){el.value=evalCellFormula(raw,data,r,c);el.style.background='#f0fff4';el.style.color='#166534';}
            else{el.value=raw;el.style.background='';el.style.color='';}
        }
    }
}
function handleTableCellKeydown(e,phaseId,r,c,totalCols,totalRows){
    if(e.key==='Enter'){
        e.preventDefault();
        e.stopPropagation();
        let nr=r,nc=c+1;
        if(nc>=totalCols){nc=0;nr=r+1;}
        if(nr>=totalRows){nr=0;}
        const next=document.querySelector(`input[data-table-cell="${phaseId}-${nr}-${nc}"]`);
        if(next){next.focus();next.select();}
    }
    // Track source cell when user copies with Ctrl/Cmd+C
    if((e.key==='c'||e.key==='C')&&(e.ctrlKey||e.metaKey)){
        _tableCopySrc={phaseId,r,c};
    }
}
function handleTableCellPaste(e,phaseId,r,c){
    // If pasted text is a formula and we know the source cell, translate cell references
    const text=(e.clipboardData||window.clipboardData).getData('text');
    if(!text||!text.startsWith('='))return; // not a formula, let default behavior handle it
    if(!_tableCopySrc||_tableCopySrc.phaseId!==phaseId)return; // unknown source or different table
    e.preventDefault();
    const dr=r-_tableCopySrc.r;
    const dc=c-_tableCopySrc.c;
    if(dr===0&&dc===0)return; // stessa cella, niente da traslare
    const translated=translateFormula(text,dr,dc);
    const ph=phases.find(p=>p.id===phaseId);
    if(!ph||!ph.simpleTable)return;
    ph.simpleTable.data[r][c]=translated;
    // update the input visually
    const input=document.querySelector(`input[data-table-cell="${phaseId}-${r}-${c}"]`);
    if(input){input.dataset.raw=translated;input.value=evalCellFormula(translated,ph.simpleTable.data,r,c);input.style.background='#f0fff4';input.style.color='#166534';}
    autoSave();
    refreshSimpleTableCalcs(phaseId);
}
function copyTableCellDown(phaseId,r,c){
    const ph=phases.find(p=>p.id===phaseId);if(!ph||!ph.simpleTable)return;
    const srcVal=ph.simpleTable.data[r][c]||'';
    const targetRow=r+1;
    if(targetRow>=ph.simpleTable.rows)return;
    ph.simpleTable.data[targetRow][c]=srcVal.startsWith('=')?translateFormula(srcVal,1,0):srcVal;
    renderPhases();autoSave();
}
function copyTableCellRight(phaseId,r,c){
    const ph=phases.find(p=>p.id===phaseId);if(!ph||!ph.simpleTable)return;
    const srcVal=ph.simpleTable.data[r][c]||'';
    const targetCol=c+1;
    if(targetCol>=ph.simpleTable.cols)return;
    ph.simpleTable.data[r][targetCol]=srcVal.startsWith('=')?translateFormula(srcVal,0,1):srcVal;
    renderPhases();autoSave();
}
function fillColumnDown(phaseId,r,c){
    const ph=phases.find(p=>p.id===phaseId);if(!ph||!ph.simpleTable)return;
    const srcVal=ph.simpleTable.data[r][c]||'';
    if(!srcVal)return;
    for(let tr=r+1;tr<ph.simpleTable.rows;tr++){
        ph.simpleTable.data[tr][c]=srcVal.startsWith('=')?translateFormula(srcVal,tr-r,0):srcVal;
    }
    renderPhases();autoSave();
}
function fillRowRight(phaseId,r,c){
    const ph=phases.find(p=>p.id===phaseId);if(!ph||!ph.simpleTable)return;
    const srcVal=ph.simpleTable.data[r][c]||'';
    if(!srcVal)return;
    for(let tc=c+1;tc<ph.simpleTable.cols;tc++){
        ph.simpleTable.data[r][tc]=srcVal.startsWith('=')?translateFormula(srcVal,0,tc-c):srcVal;
    }
    renderPhases();autoSave();
}
function addPhaseImage(phaseId,dataUrl,name){const ph=phases.find(p=>p.id===phaseId);if(!ph)return;if(!ph.images)ph.images=[];ph.images.push({id:Date.now().toString(),data:dataUrl,name:name||'',caption:''});renderPhases();autoSave();}
function removePhaseImage(phaseId,imgId){if(!confirm('Delete this image? This cannot be undone.'))return;const ph=phases.find(p=>p.id===phaseId);if(!ph)return;ph.images=(ph.images||[]).filter(i=>i.id!==imgId);renderPhases();autoSave();}
function updatePhaseImageCaption(phaseId,imgId,val){const ph=phases.find(p=>p.id===phaseId);if(!ph)return;const img=(ph.images||[]).find(i=>i.id===imgId);if(img){img.caption=val;autoSave();}}
function handlePhaseImageUpload(phaseId,input){const file=input.files[0];if(!file)return;const reader=new FileReader();reader.onload=e=>{const img=new Image();img.onload=()=>{const canvas=document.createElement('canvas');const MAX=1200;let w=img.width,h=img.height;if(w>MAX){h*=MAX/w;w=MAX;}canvas.width=w;canvas.height=h;canvas.getContext('2d').drawImage(img,0,0,w,h);addPhaseImage(phaseId,canvas.toDataURL('image/jpeg',0.75),file.name);};img.src=e.target.result;};reader.readAsDataURL(file);}
// ════════════════════════════════════════════════════════════
//  COIN CELL
// ════════════════════════════════════════════════════════════
function newCoinCell(count){const obj={id:Date.now().toString(),name:`Coin Cell ${count}`,isOpen:false};CC_LAYER_FIELDS.forEach(f=>{obj[f]='';});obj.anode='Aluminum';obj.eisEntries=[];obj.gcdEntries=[];obj.instrumentDatasets=[];obj.comment='';return obj;}
function addCoinCell(phaseId){const ph=phases.find(p=>p.id===phaseId);if(!ph)return;if(!ph.coinCells)ph.coinCells=[];ph.coinCells.push(newCoinCell(ph.coinCells.length+1));renderPhases();autoSave();}
function removeCoinCell(phaseId,ccId){if(!confirm('Delete this coin cell? This cannot be undone.'))return;const ph=phases.find(p=>p.id===phaseId);if(!ph)return;ph.coinCells=(ph.coinCells||[]).filter(cc=>cc.id!==ccId);renderPhases();autoSave();}
function toggleCoinCell(phaseId,ccId){const ph=phases.find(p=>p.id===phaseId);if(!ph)return;const cc=(ph.coinCells||[]).find(x=>x.id===ccId);if(!cc)return;cc.isOpen=!cc.isOpen;const wrapper=document.getElementById(`cc-wrapper-${ccId}`);if(wrapper)wrapper.classList.toggle('cc-open',cc.isOpen);autoSave();}
function updateCoinCellField(phaseId,ccId,field,val){const ph=phases.find(p=>p.id===phaseId);if(!ph)return;const cc=(ph.coinCells||[]).find(x=>x.id===ccId);if(cc){cc[field]=val;autoSave();}_updateCCBadges(phaseId,ccId);}
function updateCoinCellName(phaseId,ccId,val){const ph=phases.find(p=>p.id===phaseId);if(!ph)return;const cc=(ph.coinCells||[]).find(x=>x.id===ccId);if(cc){cc.name=val;autoSave();}const nameEl=document.getElementById(`cc-name-display-${ccId}`);if(nameEl)nameEl.textContent=val;}
function _updateCCBadges(phaseId,ccId){const ph=phases.find(p=>p.id===phaseId);if(!ph)return;const cc=(ph.coinCells||[]).find(x=>x.id===ccId);if(!cc)return;const container=document.getElementById(`cc-badges-${ccId}`);if(!container)return;container.innerHTML=buildCCBadgesHTML(cc);}
function buildCCBadgesHTML(cc){const BADGE_CAT={cathode:'cathode',electrolyte:'electrolyte',anode:'anode'};return CC_LAYER_FIELDS.map(f=>{if(!cc[f])return'';const cat=BADGE_CAT[f]||'electrolyte';const short=cc[f].length>18?cc[f].substring(0,18)+'…':cc[f];return`<span class="cc-lbadge ${cat}">${short}</span>`;}).join('');}
function buildCCResultBadgesHTML(cc){
    const eis=(cc.eisEntries||[]).filter(e=>e.rs||e.rct);
    const gcd=(cc.gcdEntries||[]).filter(e=>e.capacitance);
    if(!eis.length&&!gcd.length)return'';
    let out='<div class="cc-result-badges">';
    eis.forEach((e,i)=>{
        if(i>0)out+='<span class="cc-result-dot">·</span>';
        if(e.label)out+=`<span class="cc-rbadge-lbl">${e.label.length>12?e.label.slice(0,12)+'…':e.label}</span>`;
        if(e.rs)out+=`<span class="cc-rbadge eis">Rs ${e.rs}Ω</span>`;
        if(e.rct)out+=`<span class="cc-rbadge eis">Rp ${e.rct}Ω</span>`;
    });
    if(eis.length&&gcd.length)out+='<span class="cc-result-divider"></span>';
    gcd.forEach((e,i)=>{
        if(i>0)out+='<span class="cc-result-dot">·</span>';
        if(e.label)out+=`<span class="cc-rbadge-lbl">${e.label.length>12?e.label.slice(0,12)+'…':e.label}</span>`;
        if(e.capacitance)out+=`<span class="cc-rbadge gcd">${e.capacitance} ${e.unit||'F/g'}</span>`;
        if(e.coulombicEff)out+=`<span class="cc-rbadge gcd">CE ${e.coulombicEff}%</span>`;
    });
    out+='</div>';
    return out;
}
function _updateCCResultBadges(phId,ccId){
    const ph=phases.find(p=>p.id===phId);if(!ph)return;
    const cc=(ph.coinCells||[]).find(x=>x.id===ccId);if(!cc)return;
    const container=document.getElementById(`cc-result-badges-${ccId}`);if(!container)return;
    container.innerHTML=buildCCResultBadgesHTML(cc);
}
function buildCoinCellHTML(phId,cc){
    const badgesHTML=buildCCBadgesHTML(cc);
    const hasAny=CC_LAYER_FIELDS.some(f=>cc[f]);
    const hint=hasAny?'':'<span class="cc-collapsed-hint">Click to expand and fill in layers</span>';
    return `
    <div class="phase-grid-section" style="margin-top:15px;border-color:#e1e8ed;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <input class="vessel-name-input" type="text" value="${cc.name}" oninput="updateCoinCellName('${phId}','${cc.id}',this.value)" style="font-size:1rem;font-weight:700;color:#374151;max-width:240px;">
            <button type="button" class="btn btn-danger btn-small" onclick="removeCoinCell('${phId}','${cc.id}')">Remove</button>
        </div>
        <div class="cc-wrapper ${cc.isOpen?'cc-open':''}" id="cc-wrapper-${cc.id}">
            <div class="cc-collapsed" onclick="toggleCoinCell('${phId}','${cc.id}')">
                <div class="cc-photo-thumb">${CC_PHOTO_SVG}</div>
                <div class="cc-collapsed-info">
                    <div class="cc-collapsed-name" id="cc-name-display-${cc.id}">${cc.name}</div>
                    <div class="cc-layer-badges" id="cc-badges-${cc.id}">${badgesHTML}</div>
                    <div id="cc-result-badges-${cc.id}">${buildCCResultBadgesHTML(cc)}</div>
                    ${hint}
                </div>
                <div class="cc-chevron">▾</div>
            </div>
            <div class="cc-expanded">
                <div class="cc-exploded-layout">
                    <div class="cc-exploded-image-col">${CC_EXPLODED_SVG}</div>
                    <div class="cc-layers-col">
                        <div class="cc-layer-row l-anode"><div class="cc-layer-color-bar"></div><div class="cc-layer-content"><div class="cc-layer-label">Anode</div><textarea class="cc-layer-textarea" rows="1" placeholder="e.g. graphite, Li metal..." onclick="event.stopPropagation()" oninput="autoResizeTextarea(this);updateCoinCellField('${phId}','${cc.id}','anode',this.value)">${cc.anode||''}</textarea></div></div>
                        <div class="cc-layer-row l-electrolyte"><div class="cc-layer-color-bar"></div><div class="cc-layer-content"><div class="cc-layer-label">Electrolyte</div><textarea class="cc-layer-textarea" rows="1" placeholder="e.g. 1M LiPF6 in EC/DMC" onclick="event.stopPropagation()" oninput="autoResizeTextarea(this);updateCoinCellField('${phId}','${cc.id}','electrolyte',this.value)">${cc.electrolyte||''}</textarea></div></div>
                        <div class="cc-layer-row l-cathode"><div class="cc-layer-color-bar"></div><div class="cc-layer-content"><div class="cc-layer-label">Cathode</div><textarea class="cc-layer-textarea" rows="1" placeholder="e.g. LFP, NMC, LCO..." onclick="event.stopPropagation()" oninput="autoResizeTextarea(this);updateCoinCellField('${phId}','${cc.id}','cathode',this.value)">${cc.cathode||''}</textarea></div></div>
                    </div>
                </div>
                <div style="background:#fffbeb;border-top:2px solid #fcd34d;padding:12px 14px;">
                    <div style="font-size:0.9rem;font-weight:700;color:#b45309;margin-bottom:8px;">💬 Comment</div>
                    <textarea class="cc-layer-textarea" rows="2" placeholder="Notes, observations, issues..." style="width:100%;box-sizing:border-box;border:1px solid #fcd34d;border-radius:6px;padding:8px;font-size:0.9rem;resize:vertical;" onclick="event.stopPropagation()" oninput="autoResizeTextarea(this);updateCoinCellField('${phId}','${cc.id}','comment',this.value)">${cc.comment||''}</textarea>
                </div>
                <div style="background:#f8f9ff;border-top:2px solid #c7d2fe;padding:12px 14px;">
                    <div style="font-size:0.9rem;font-weight:700;color:#667eea;margin-bottom:8px;">🔌 EIS — Impedance Spectroscopy</div>
                    <div id="cc-eis-container-${cc.id}"><p style="color:#aaa;font-size:0.85rem;margin:0;">No EIS entries yet.</p></div>
                    <button type="button" class="btn btn-secondary btn-small" onclick="addCCEISEntry('${phId}','${cc.id}')" style="margin-top:8px;">+ Add EIS Entry</button>
                </div>
                <div style="background:#f0fdf4;border-top:2px solid #86efac;padding:12px 14px;">
                    <div style="font-size:0.9rem;font-weight:700;color:#16a34a;margin-bottom:8px;">🔋 GCD — Galvanostatic Charge-Discharge</div>
                    <div id="cc-gcd-container-${cc.id}"><p style="color:#aaa;font-size:0.85rem;margin:0;">No GCD entries yet.</p></div>
                    <button type="button" class="btn btn-secondary btn-small" onclick="addCCGCDEntry('${phId}','${cc.id}')" style="margin-top:8px;">+ Add GCD Entry</button>
                </div>
                <div style="background:#f8f8ff;border-top:2px solid #e1e8ed;padding:12px 14px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                        <div style="font-size:0.9rem;font-weight:700;color:#374151;">📈 Instrument Data (CSV / NOX)</div>
                        <button type="button" class="btn btn-secondary btn-small" onclick="addCCInstrumentDataset('${phId}','${cc.id}')">+ Add Dataset</button>
                    </div>
                    <div id="cc-instrument-section-${cc.id}"><p style="color:#aaa;font-size:0.88rem;margin:0;">No datasets yet.</p></div>
                </div>
            </div>
        </div>
    </div>`;}
// ════════════════════════════════════════════════════════════
//  GRID TABLE
// ════════════════════════════════════════════════════════════
function initGrid(phaseId,rows,cols){const ph=phases.find(p=>p.id===phaseId);if(!ph)return;ph.gridRows=rows;ph.gridCols=cols;ph.gridRowLabels=Array.from({length:rows},(_,i)=>ph.gridRowLabels?.[i]||`Row ${i+1}`);ph.gridColLabels=Array.from({length:cols},(_,i)=>ph.gridColLabels?.[i]||`Col ${i+1}`);const newCells=[];for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const ex=(ph.gridCells||[]).find(x=>x.row===r&&x.col===c);newCells.push(ex||{row:r,col:c,vessels:[]});}ph.gridCells=newCells;renderPhaseGrid(phaseId);autoSave();}
function updateGridLabel(phaseId,axis,idx,val){const ph=phases.find(p=>p.id===phaseId);if(!ph)return;if(axis==='row')ph.gridRowLabels[idx]=val;else ph.gridColLabels[idx]=val;autoSave();}
function updateGridAxisLabel(phaseId,axis,val){const ph=phases.find(p=>p.id===phaseId);if(!ph)return;if(axis==='row')ph.gridRowAxisLabel=val;else ph.gridColAxisLabel=val;autoSave();}
function toggleCell(phaseId,row,col){const key=`${phaseId}-${row}-${col}`;openCells[key]=!openCells[key];const panel=document.getElementById(`cell-panel-${key}`);const box=document.getElementById(`cell-box-${key}`);if(panel){panel.classList.toggle('open',openCells[key]);panel.style.display=openCells[key]?'block':'none';if(openCells[key])renderCellPanel(phaseId,row,col);}if(box)box.classList.toggle('selected',openCells[key]);}
function getCell(phaseId,row,col){const ph=phases.find(p=>p.id===phaseId);if(!ph)return null;return(ph.gridCells||[]).find(c=>c.row===row&&c.col===col)||null;}
// ═══════════════════════════════════════════════════════
// SECTION HELPERS
// ═══════════════════════════════════════════════════════
function _ensureSections(cell){if(!cell.sections){const id=Date.now().toString()+Math.random().toString(36).slice(2);cell.sections=[{id,vessels:cell.vessels||[],steps:cell.steps||[]}];delete cell.vessels;delete cell.steps;}return cell.sections;}
function _findVesselInSections(cell,vesselId){for(const sec of(_ensureSections(cell)||[])){const v=(sec.vessels||[]).find(v=>v.id===vesselId);if(v)return{sec,v};}return null;}
function _findStepInSections(cell,stepId){for(const sec of(_ensureSections(cell)||[])){const step=(sec.steps||[]).find(s=>s.id===stepId);if(step)return{sec,step};}return null;}
function addCellSection(phaseId,row,col){const cell=getCell(phaseId,row,col);if(!cell)return;_ensureSections(cell).push({id:Date.now().toString()+Math.random().toString(36).slice(2),vessels:[],steps:[]});renderCellPanel(phaseId,row,col);autoSave();}
function removeCellSection(phaseId,row,col,secId){if(!confirm('Delete this section? This cannot be undone.'))return;const cell=getCell(phaseId,row,col);if(!cell)return;const secs=_ensureSections(cell);if(secs.length<=1)return;cell.sections=secs.filter(s=>s.id!==secId);renderCellPanel(phaseId,row,col);autoSave();}
function duplicateCellSection(phaseId,row,col,secId){const cell=getCell(phaseId,row,col);if(!cell)return;const secs=_ensureSections(cell);const src=secs.find(s=>s.id===secId);if(!src)return;const newSec={id:Date.now().toString()+Math.random().toString(36).slice(2),vessels:src.vessels.map(v=>{const vid=Date.now().toString()+Math.random().toString(36).slice(2);vesselTabState[vid]='reagents';return{id:vid,name:v.name+' (copy)',reagents:v.reagents.map(c=>deepCloneChem(c)),products:v.products.map(c=>deepCloneChem(c))};}), steps:src.steps.map(s=>{const sid=Date.now().toString()+Math.random().toString(36).slice(2);openSteps[sid]=true;return{id:sid,name:s.name+' (copy)',notes:s.notes||'',reagents:s.reagents.map(c=>deepCloneChem(c)),products:s.products.map(c=>deepCloneChem(c))};})};  const idx=secs.findIndex(s=>s.id===secId);secs.splice(idx+1,0,newSec);renderCellPanel(phaseId,row,col);autoSave();}
function duplicateCellAllSections(phaseId,row,col){const cell=getCell(phaseId,row,col);if(!cell)return;const secs=_ensureSections(cell);const copies=secs.map(src=>({id:Date.now().toString()+Math.random().toString(36).slice(2),vessels:src.vessels.map(v=>{const vid=Date.now().toString()+Math.random().toString(36).slice(2);vesselTabState[vid]='reagents';return{id:vid,name:v.name+' (copy)',reagents:v.reagents.map(c=>deepCloneChem(c)),products:v.products.map(c=>deepCloneChem(c))};}), steps:src.steps.map(s=>{const sid=Date.now().toString()+Math.random().toString(36).slice(2);openSteps[sid]=true;return{id:sid,name:s.name+' (copy)',notes:s.notes||'',reagents:s.reagents.map(c=>deepCloneChem(c)),products:s.products.map(c=>deepCloneChem(c))};}) }));secs.push(...copies);renderCellPanel(phaseId,row,col);autoSave();}
let _secDragSrc=null;
function onSectionDragStart(event,phaseId,row,col,secId){event.stopPropagation();_secDragSrc={phaseId,row,col,secId};event.dataTransfer.setData('text/plain','section');event.dataTransfer.effectAllowed='move';}
let _cellAllDragSrc=null;
function onCellAllDragStart(event,phaseId,row,col){_cellAllDragSrc={phaseId,row,col};event.dataTransfer.setData('text/plain','cellall');event.dataTransfer.effectAllowed='move';}
function onCellAllDrop(tPhId,sPhId,sRow,sCol,tRow,tCol){const sCell=getCell(sPhId,sRow,sCol);const tCell=getCell(tPhId,tRow,tCol);if(!sCell||!tCell)return;const sSecs=_ensureSections(sCell);const tSecs=_ensureSections(tCell);tSecs.push(...sSecs.splice(0));sSecs.push({id:Date.now().toString()+Math.random().toString(36).slice(2),vessels:[],steps:[]});const tKey=`${tPhId}-${tRow}-${tCol}`;if(!openCells[tKey]){openCells[tKey]=true;const _panel=document.getElementById(`cell-panel-${tKey}`);const _box=document.getElementById(`cell-box-${tKey}`);if(_panel){_panel.classList.add('open');_panel.style.display='block';}if(_box)_box.classList.add('selected');}renderCellPanel(sPhId,sRow,sCol);renderCellPanel(tPhId,tRow,tCol);autoSave();}
function onSectionDrop(event,tPhId,tRow,tCol){event.preventDefault();if(!_secDragSrc)return;const{phaseId:sPhId,row:sRow,col:sCol,secId}=_secDragSrc;_secDragSrc=null;if(sPhId===tPhId&&sRow===tRow&&sCol===tCol)return;const sCell=getCell(sPhId,sRow,sCol);const tCell=getCell(tPhId,tRow,tCol);if(!sCell||!tCell)return;const sSecs=_ensureSections(sCell);const idx=sSecs.findIndex(s=>s.id===secId);if(idx<0)return;const[sec]=sSecs.splice(idx,1);if(sSecs.length===0)sSecs.push({id:Date.now().toString()+Math.random().toString(36).slice(2),vessels:[],steps:[]});_ensureSections(tCell).push(sec);renderCellPanel(sPhId,sRow,sCol);renderCellPanel(tPhId,tRow,tCol);autoSave();}
function addCellVessel(phaseId,row,col,secId){const cell=getCell(phaseId,row,col);if(!cell)return;const secs=_ensureSections(cell);const sec=secs.find(s=>s.id===secId)||secs[0];const id=Date.now().toString();if(!sec.vessels)sec.vessels=[];sec.vessels.push({id,name:`Vessel ${sec.vessels.length+1}`,reagents:[],products:[]});vesselTabState[id]='reagents';renderCellPanel(phaseId,row,col);autoSave();}
function removeCellVessel(phaseId,row,col,vesselId){if(!confirm('Delete this vessel? This cannot be undone.'))return;const cell=getCell(phaseId,row,col);if(!cell)return;const f=_findVesselInSections(cell,vesselId);if(!f)return;f.sec.vessels=f.sec.vessels.filter(v=>v.id!==vesselId);renderCellPanel(phaseId,row,col);autoSave();}
function updateCellVesselName(phaseId,row,col,vesselId,name){const cell=getCell(phaseId,row,col);if(!cell)return;const f=_findVesselInSections(cell,vesselId);if(f){f.v.name=name;autoSave();}}
function duplicateCellVessel(phaseId,row,col,vesselId){const cell=getCell(phaseId,row,col);if(!cell)return;const f=_findVesselInSections(cell,vesselId);if(!f)return;const newId=Date.now().toString();const newV={id:newId,name:`${f.v.name} (copy)`,reagents:f.v.reagents.map(c=>deepCloneChem(c)),products:f.v.products.map(c=>deepCloneChem(c))};vesselTabState[newId]='reagents';const idx=f.sec.vessels.findIndex(v=>v.id===vesselId);f.sec.vessels.splice(idx+1,0,newV);renderCellPanel(phaseId,row,col);autoSave();}
function moveCellVessel(phaseId,srcRow,srcCol,vesselId,targetRow,targetCol){
    if(targetRow===srcRow&&targetCol===srcCol)return;
    const srcCell=getCell(phaseId,srcRow,srcCol);if(!srcCell)return;
    const vessel=(srcCell.vessels||[]).find(v=>v.id===vesselId);if(!vessel)return;
    const targetCell=getCell(phaseId,targetRow,targetCol);if(!targetCell)return;
    if(!targetCell.vessels)targetCell.vessels=[];
    targetCell.vessels.push(vessel);
    srcCell.vessels=srcCell.vessels.filter(v=>v.id!==vesselId);
    renderCellPanel(phaseId,srcRow,srcCol);
    renderCellPanel(phaseId,targetRow,targetCol);
    // refresh dot indicators on grid boxes
    const ph=phases.find(p=>p.id===phaseId);
    if(ph){
        [[srcRow,srcCol],[targetRow,targetCol]].forEach(([r,c])=>{
            const key=`${phaseId}-${r}-${c}`;
            const box=document.getElementById(`cell-box-${key}`);
            const cell2=getCell(phaseId,r,c);
            const hasData=cell2&&(cell2.vessels||[]).some(v=>(v.reagents||[]).length>0||(v.products||[]).length>0);
            if(box)box.classList.toggle('has-data',!!hasData);
        });
    }
    autoSave();
}
function addCellChemical(phaseId,row,col,vesselId,slot){const cell=getCell(phaseId,row,col);if(!cell)return;const f=_findVesselInSections(cell,vesselId);if(!f)return;const c=newChem();f.v[slot].push(c);renderCellPanel(phaseId,row,col);autoSave();}
function removeCellChemical(phaseId,row,col,vesselId,slot,chemId){if(!confirm('Delete this reagent/product? This cannot be undone.'))return;const cell=getCell(phaseId,row,col);if(!cell)return;const f=_findVesselInSections(cell,vesselId);if(!f)return;f.v[slot]=f.v[slot].filter(c=>c.id!==chemId);renderCellPanel(phaseId,row,col);autoSave();}
// ════════════════════════════════════════════════════════════
//  CELL STEPS  (chemicals directly on the step — no vessel layer)
// ════════════════════════════════════════════════════════════
function getStep(phaseId,row,col,stepId){const cell=getCell(phaseId,row,col);if(!cell)return null;const f=_findStepInSections(cell,stepId);return f?f.step:null;}
function duplicateCellStep(phaseId,row,col,stepId){const cell=getCell(phaseId,row,col);if(!cell)return;const f=_findStepInSections(cell,stepId);if(!f)return;const newId=Date.now().toString()+Math.random().toString(36).slice(2);const ns={id:newId,name:`${f.step.name} (copy)`,notes:f.step.notes||'',reagents:f.step.reagents.map(c=>deepCloneChem(c)),products:f.step.products.map(c=>deepCloneChem(c))};openSteps[newId]=true;const idx=f.sec.steps.findIndex(s=>s.id===stepId);f.sec.steps.splice(idx+1,0,ns);renderCellPanel(phaseId,row,col);autoSave();}
// duplicateCellAll removed — use duplicateCellAllSections
function addCellStep(phaseId,row,col,secId){const cell=getCell(phaseId,row,col);if(!cell)return;const secs=_ensureSections(cell);const sec=secs.find(s=>s.id===secId)||secs[0];if(!sec.steps)sec.steps=[];const id=Date.now().toString()+Math.random().toString(36).slice(2);sec.steps.push({id,name:`Step ${sec.steps.length+1}`,notes:'',reagents:[],products:[]});openSteps[id]=true;renderCellPanel(phaseId,row,col);autoSave();}
function removeCellStep(phaseId,row,col,stepId){if(!confirm('Delete this step? This cannot be undone.'))return;const cell=getCell(phaseId,row,col);if(!cell)return;const f=_findStepInSections(cell,stepId);if(!f)return;f.sec.steps=f.sec.steps.filter(s=>s.id!==stepId);renderCellPanel(phaseId,row,col);autoSave();}
function updateCellStepName(phaseId,row,col,stepId,name){const step=getStep(phaseId,row,col,stepId);if(step){step.name=name;autoSave();}}
function updateCellStepNotes(phaseId,row,col,stepId,notes){const step=getStep(phaseId,row,col,stepId);if(step){step.notes=notes;autoSave();}}
function updateCellStepDateTime(phaseId,row,col,stepId,field,value){const step=getStep(phaseId,row,col,stepId);if(step){step[field]=value;autoSave();}}
function toggleCellStep(phaseId,row,col,stepId){openSteps[stepId]=!openSteps[stepId];renderCellPanel(phaseId,row,col);}
function switchCellStepTab(stepId,tab){openSteps[stepId+'_tab']=tab;const rPanel=document.getElementById(`step-reagents-${stepId}`);const pPanel=document.getElementById(`step-products-${stepId}`);const rBtn=document.getElementById(`step-tab-r-${stepId}`);const pBtn=document.getElementById(`step-tab-p-${stepId}`);if(rPanel)rPanel.style.display=tab==='reagents'?'block':'none';if(pPanel)pPanel.style.display=tab==='products'?'block':'none';if(rBtn)rBtn.classList.toggle('active',tab==='reagents');if(pBtn)pBtn.classList.toggle('active',tab==='products');}
function moveCellStep(phaseId,row,col,stepId,dir){const cell=getCell(phaseId,row,col);if(!cell)return;const f=_findStepInSections(cell,stepId);if(!f)return;const steps=f.sec.steps;const idx=steps.findIndex(s=>s.id===stepId);const ni=idx+dir;if(ni<0||ni>=steps.length)return;[steps[idx],steps[ni]]=[steps[ni],steps[idx]];renderCellPanel(phaseId,row,col);autoSave();}
function addCellStepChemical(phaseId,row,col,stepId,slot){const step=getStep(phaseId,row,col,stepId);if(!step)return;if(!step[slot])step[slot]=[];step[slot].push(newChem());renderCellPanel(phaseId,row,col);autoSave();}
function removeCellStepChemical(phaseId,row,col,stepId,slot,chemId){if(!confirm('Delete this reagent/product? This cannot be undone.'))return;const step=getStep(phaseId,row,col,stepId);if(!step)return;step[slot]=(step[slot]||[]).filter(c=>c.id!==chemId);renderCellPanel(phaseId,row,col);autoSave();}
function updateCellStepChemField(phaseId,row,col,stepId,slot,chemId,field,value){const step=getStep(phaseId,row,col,stepId);if(!step)return;const chem=(step[slot]||[]).find(c=>c.id===chemId);if(!chem)return;if(!chem.userFields)chem.userFields=new Set();if(!chem.lockedFields)chem.lockedFields=new Set();const lf=chem.lockedFields;const uf=chem.userFields;if(field==='solvent'){chem.solvent=value;value?uf.add('solvent'):uf.delete('solvent');}else if(value===''){chem[field]='';uf.delete(field);}else{chem[field]=value;uf.add(field);}if(field==='soluteMass'){if(!lf.has('moles')){uf.delete('moles');chem.moles='';}if(lf.has('moles')&&uf.has('molarMass')&&!lf.has('molarMass')){uf.delete('molarMass');chem.molarMass='';}}if(field==='solutionMass'){if(!lf.has('volume')){uf.delete('volume');chem.volume='';}if(lf.has('volume')&&uf.has('density')&&!lf.has('density')){uf.delete('density');chem.density='';}}if(field==='moles'){if(!lf.has('concentration')){uf.delete('concentration');chem.concentration='';}if(lf.has('concentration')&&!lf.has('volume')){uf.delete('volume');chem.volume='';}}if(field==='volume'){const hasConc=uf.has('concentration')||lf.has('concentration');if(hasConc&&!lf.has('moles')){uf.delete('moles');chem.moles='';}if(lf.has('moles')&&!lf.has('concentration')){uf.delete('concentration');chem.concentration='';}}if(field==='concentration'){if(!lf.has('moles')){uf.delete('moles');chem.moles='';}if(lf.has('moles')&&!lf.has('volume')){uf.delete('volume');chem.volume='';}}if(field==='molarMass'){if(lf.has('moles')&&!lf.has('soluteMass')){uf.delete('soluteMass');chem.soluteMass='';}if((uf.has('soluteMass')||lf.has('soluteMass'))&&!lf.has('moles')){uf.delete('moles');chem.moles='';}}if(field==='density'){if(lf.has('volume')&&!lf.has('solutionMass')){uf.delete('solutionMass');chem.solutionMass='';}if((uf.has('solutionMass')||lf.has('solutionMass'))&&!lf.has('volume')){uf.delete('volume');chem.volume='';}}if(field==='name'&&isWater(value)){if(!uf.has('density')&&!lf.has('density'))chem.density='';if(!uf.has('molarMass')&&!lf.has('molarMass'))chem.molarMass='';}propagateSourceChanges(chem.id);refreshChemInputs(chem);if(field==='moles'||field==='molarRatio')propagateMolarRatios(step[slot],chem.id);updateTotalRowDOM('step-total-'+stepId+'-'+slot,step[slot]);updateSidebarDebounced();autoSave();}
function copyFromExistingCell(phaseId,row,col,vesselId,slot,chemId,sourceId){if(!sourceId)return;const source=sourceId.startsWith('lib_')?(typeof findLibraryReagentById==='function'?findLibraryReagentById(sourceId.slice(4)):null):findChemById(sourceId);if(!source)return;const cell=getCell(phaseId,row,col);if(!cell)return;const _vf0=_findVesselInSections(cell,vesselId);if(!_vf0)return;const v=_vf0.v;const chem=v[slot].find(c=>c.id===chemId);if(!chem)return;const srcD=runCalc(source);delete chem.sourceId;chem.userFields=chem.userFields||new Set();['name','soluteMass','solutionMass','molarMass','moles','concentration','volume','density','solvent'].forEach(k=>{const val=source.userFields?.has(k)?source[k]:(srcD[k]||'');chem[k]=val;if(val!=='')chem.userFields.add(k);else chem.userFields.delete(k);});renderCellPanel(phaseId,row,col);autoSave();}
function copyFromExistingCellStep(phaseId,row,col,stepId,slot,chemId,sourceId){if(!sourceId)return;const source=sourceId.startsWith('lib_')?(typeof findLibraryReagentById==='function'?findLibraryReagentById(sourceId.slice(4)):null):findChemById(sourceId);if(!source)return;const step=getStep(phaseId,row,col,stepId);if(!step)return;const chem=(step[slot]||[]).find(c=>c.id===chemId);if(!chem)return;const srcD=runCalc(source);delete chem.sourceId;chem.userFields=chem.userFields||new Set();['name','soluteMass','solutionMass','molarMass','moles','concentration','volume','density','solvent'].forEach(k=>{const val=source.userFields?.has(k)?source[k]:(srcD[k]||'');chem[k]=val;if(val!=='')chem.userFields.add(k);else chem.userFields.delete(k);});renderCellPanel(phaseId,row,col);autoSave();}
function updateCellChemField(phaseId,row,col,vesselId,slot,chemId,field,value){
    const cell=getCell(phaseId,row,col);if(!cell)return;
    const _vf1=_findVesselInSections(cell,vesselId);if(!_vf1)return;const v=_vf1.v;
    const chem=v[slot].find(c=>c.id===chemId);if(!chem)return;
    if(!chem.userFields)chem.userFields=new Set();
    const lf=chem.lockedFields||new Set();
    if(field==='solvent'){chem.solvent=value;if(value)chem.userFields.add('solvent');else chem.userFields.delete('solvent');}
    else if(value===''){chem[field]='';chem.userFields.delete(field);}
    else{chem[field]=value;chem.userFields.add(field);}
    // Dependency resolution (skip if locked) + reverse rules for locked fields
    const uf2=chem.userFields;
    if(field==='soluteMass'){
        if(!lf.has('moles')){uf2.delete('moles');chem.moles='';}
        if(lf.has('moles')&&uf2.has('molarMass')&&!lf.has('molarMass')){uf2.delete('molarMass');chem.molarMass='';}
    }
    if(field==='solutionMass'){
        if(!lf.has('volume')){uf2.delete('volume');chem.volume='';}
        if(lf.has('volume')&&uf2.has('density')&&!lf.has('density')){uf2.delete('density');chem.density='';}
    }
    if(field==='moles'){
        if(!lf.has('concentration')){uf2.delete('concentration');chem.concentration='';}
        if(lf.has('concentration')&&!lf.has('volume')){uf2.delete('volume');chem.volume='';}
    }
    if(field==='volume'){
        const hasConc2=uf2.has('concentration')||lf.has('concentration');
        if(hasConc2&&!lf.has('moles')){uf2.delete('moles');chem.moles='';}
        if(lf.has('moles')&&!lf.has('concentration')){uf2.delete('concentration');chem.concentration='';}
    }
    if(field==='concentration'){
        if(!lf.has('moles')){uf2.delete('moles');chem.moles='';}
        if(lf.has('moles')&&!lf.has('volume')){uf2.delete('volume');chem.volume='';}
    }
    if(field==='molarMass'){
        if(lf.has('moles')&&!lf.has('soluteMass')){uf2.delete('soluteMass');chem.soluteMass='';}
        if((uf2.has('soluteMass')||lf.has('soluteMass'))&&!lf.has('moles')){uf2.delete('moles');chem.moles='';}
    }
    if(field==='density'){
        if(lf.has('volume')&&!lf.has('solutionMass')){uf2.delete('solutionMass');chem.solutionMass='';}
        if((uf2.has('solutionMass')||lf.has('solutionMass'))&&!lf.has('volume')){uf2.delete('volume');chem.volume='';}
    }
    if(field==='name'&&isWater(value)){if(!uf2.has('density')&&!lf.has('density'))chem.density='';if(!uf2.has('molarMass')&&!lf.has('molarMass'))chem.molarMass='';}
    propagateSourceChanges(chem.id);
    refreshChemInputs(chem);
    if(field==='moles'||field==='molarRatio')propagateMolarRatios(v[slot],chem.id);
    updateTotalRowDOM('total-'+vesselId+'-'+slot,v[slot]);
    updateSidebarDebounced();autoSave();
}
let _propagating = false;
const _chemUpdateFns={};
function _chemUpdate(chemId,field,value){if(_propagating)return;if(_chemUpdateFns[chemId])_chemUpdateFns[chemId](field,value);}
const CHEM_FIELDS=[{key:'name',label:'Name *',placeholder:'e.g. AlCl_3'},{key:'soluteMass',label:'Solute Mass (g)',placeholder:'g'},{key:'solutionMass',label:'Solution Mass (g)',placeholder:'g'},{key:'molarMass',label:'Molar Mass (g/mol)',placeholder:'g/mol'},{key:'moles',label:'Moles (mol)',placeholder:'mol'},{key:'concentration',label:'Conc. (mol/L)',placeholder:'M'},{key:'volume',label:'Volume (mL)',placeholder:'mL'},{key:'density',label:'Density (g/mL)',placeholder:'g/mL'},{key:'molarRatio',label:'Molar Ratio',placeholder:'e.g. 2'}];
function buildChemHTML(c,updateFnTemplate,removeCB,phId,vId,slot,isCellChem,cellRow,cellCol,isLibrary=false,isStepChem=false){
    const d=runCalc(c);const uf=c.userFields||new Set();const isLinked=!!c.sourceId;
    // Register update function in global map (avoids arrow => in HTML attributes)
    try{_chemUpdateFns[c.id]=new Function('field','value','('+updateFnTemplate+')(field,value)');}catch(e){_chemUpdateFns[c.id]=function(f,v){eval('('+updateFnTemplate+')(f,v)');};}
    _solventFns[c.id]=updateFnTemplate;
    const linkedBadge=isLinked?`<span style="font-size:0.75rem;background:#ede9fe;color:#5b21b6;padding:2px 7px;border-radius:10px;font-weight:700;margin-left:8px;">🔗 linked</span>`:'';
    let copyRow='';
    if(!isLibrary){
        const prev=chemicalsBefore(phId,vId,slot,c.id);
        const libGroup=(typeof buildLibraryOptgroup==='function')?buildLibraryOptgroup():'';
        if(prev.length||libGroup){
            const expOpts=prev.length?(libGroup?`<optgroup label="This Experiment">${prev.map(x=>`<option value="${x.id}">${x.name||'Unnamed'}</option>`).join('')}</optgroup>`:prev.map(x=>`<option value="${x.id}">${x.name||'Unnamed'}</option>`).join('')):'';
            const selectContent=`<option value="">— Copy from existing —</option>${expOpts}${libGroup}`;
            if(!isCellChem){
                copyRow=`<div class="copy-from-row"><select id="copy-sel-${c.id}">${selectContent}</select><button type="button" class="btn btn-secondary btn-small" onclick="copyFromExisting('${phId}','${vId}','${slot}','${c.id}',document.getElementById('copy-sel-${c.id}').value)">Copy</button></div>`;
            } else if(isStepChem){
                copyRow=`<div class="copy-from-row"><select id="copy-sel-${c.id}">${selectContent}</select><button type="button" class="btn btn-secondary btn-small" onclick="copyFromExistingCellStep('${phId}',${cellRow},${cellCol},'${vId}','${slot}','${c.id}',document.getElementById('copy-sel-${c.id}').value)">Copy</button></div>`;
            } else {
                copyRow=`<div class="copy-from-row"><select id="copy-sel-${c.id}">${selectContent}</select><button type="button" class="btn btn-secondary btn-small" onclick="copyFromExistingCell('${phId}',${cellRow},${cellCol},'${vId}','${slot}','${c.id}',document.getElementById('copy-sel-${c.id}').value)">Copy</button></div>`;
            }
        }
    }
    const activeFields=isLibrary?CHEM_FIELDS.filter(f=>f.key==='name'||f.key==='molarMass'||f.key==='density'):CHEM_FIELDS;
    const lf=c.lockedFields||new Set();
    const fieldsHTML=activeFields.map(f=>{
        const isLockable=!isLibrary&&f.key!=='name'&&f.key!=='molarRatio';
        const isLocked=isLockable&&lf.has(f.key);
        const isCalc=f.key!=='name'&&f.key!=='molarRatio'&&!uf.has(f.key)&&!isLocked&&d[f.key]!=='';
        const isRO=isLinked&&LINKED_FIELDS.includes(f.key);
        const isRatio=f.key==='molarRatio';
        const val=f.key==='name'?(c.name||''):(f.key==='molarRatio'?(c.molarRatio||''):((uf.has(f.key)||lf.has(f.key))?(c[f.key]||'').replace(/"/g,'&quot;'):(d[f.key]||'').replace(/"/g,'&quot;')));
        const extraStyle=isRatio?'background:#fef9c3;border-color:#fbbf24;font-weight:700;':'';
        const extraClass=isRO?'linked-readonly':isLocked?'locked-field':isCalc?'calculated':'';
        const evtAttr = `oninput="_chemUpdate('${c.id}',this.dataset.field,this.value)"`;
        const lockBtn=isLockable?`<button type="button" class="lock-btn${isLocked?' active':''}" id="lock-btn-${c.id}-${f.key}" onclick="toggleLockField('${c.id}','${f.key}')" title="${isLocked?'Sblocca campo':'Blocca campo'}">${isLocked?'🔒':'🔓'}</button>`:'';
        return`<div class="chemical-param"><label>${f.label}${isRatio?' ⚖️':''}${isRO?' 🔒':''}</label><div class="param-input-row"><input type="text" data-chem="${c.id}" data-field="${f.key}" value="${val}" placeholder="${f.placeholder}" class="${extraClass}" ${isRO||isLocked?'readonly':''} style="${extraStyle}" ${evtAttr}>${lockBtn}</div></div>`;
    }).join('');
    const solventHTML=isLibrary?'':`<div class="chemical-param"><label>Solvent${isLinked&&LINKED_FIELDS.includes('solvent')?' 🔒':''}</label>${renderSolventField(c,updateFnTemplate,isLinked&&LINKED_FIELDS.includes('solvent'))}</div>`;
    return`<div class="chemical-item">${linkedBadge?`<div class="chemical-header"><span>${linkedBadge}</span></div>`:''} ${copyRow}<div class="chemical-params">${fieldsHTML}${solventHTML}</div><div style="display:flex;justify-content:flex-end;margin-top:8px;"><button type="button" class="btn btn-danger btn-small" onclick="${removeCB}">Remove</button></div></div>`;
}
function renderVesselBlockFull(phaseId,vessel){const vid=vessel.id;const tab=vesselTabState[vid]||'reagents';const rA=tab==='reagents'?'active':'';const pA=tab==='products'?'active':'';const{tv:rTv,tm:rTm}=calcTotals(vessel.reagents||[]);const{tv:pTv,tm:pTm}=calcTotals(vessel.products||[]);const rTH=(rTv>0||rTm>0)?`${rTv>0?`Total Volume: <strong>${sigFig(rTv)} mL</strong>`:''} ${rTm>0?`Total Mass: <strong>${sigFig(rTm)} g</strong>`:''}`:`<span style="color:#aaa;font-weight:400;">Totals appear when values are entered.</span>`;const pTH=(pTv>0||pTm>0)?`${pTv>0?`Total Volume: <strong>${sigFig(pTv)} mL</strong>`:''} ${pTm>0?`Total Mass: <strong>${sigFig(pTm)} g</strong>`:''}`:`<span style="color:#aaa;font-weight:400;">Totals appear when values are entered.</span>`;const mkFn=(slot,cId)=>`(field,value)=>updateChemField('${phaseId}','${vid}','${slot}','${cId}',field,value)`;const rHTML=(vessel.reagents||[]).map(c=>buildChemHTML(c,mkFn('reagents',c.id),`removeChemical('${phaseId}','${vid}','reagents','${c.id}')`,phaseId,vid,'reagents',false)).join('')||'<p style="color:#aaa;font-size:0.85rem;padding:4px 0;">No reagents yet.</p>';const pHTML=(vessel.products||[]).map(c=>buildChemHTML(c,mkFn('products',c.id),`removeChemical('${phaseId}','${vid}','products','${c.id}')`,phaseId,vid,'products',false)).join('')||'<p style="color:#aaa;font-size:0.85rem;padding:4px 0;">No products yet.</p>';return`<div class="vessel-block"><div class="vessel-header"><span class="vessel-emoji">📦</span><input class="vessel-name-input" type="text" value="${vessel.name}" oninput="updateVesselName('${phaseId}','${vid}',this.value)"><button type="button" class="btn btn-secondary btn-small" onclick="duplicateVessel('${phaseId}','${vid}')">⧉ Duplicate</button><button type="button" class="btn btn-danger btn-small" onclick="removeVessel('${phaseId}','${vid}')">Remove</button></div><div class="vessel-rp-tabs"><button type="button" class="vessel-rp-tab ${rA}" data-vessel="${vid}" data-tab="reagents" onclick="switchVesselTab('${vid}','reagents')">Reagents</button><button type="button" class="vessel-rp-tab ${pA}" data-vessel="${vid}" data-tab="products" onclick="switchVesselTab('${vid}','products')">Products</button></div><div class="vessel-rp-panel ${rA}" id="v-reagents-${vid}">${rHTML}<button type="button" class="btn btn-secondary btn-small" style="margin-top:8px;" onclick="addChemical('${phaseId}','${vid}','reagents')">+ Add Reagent</button><div class="total-row" id="total-${vid}-reagents">${rTH}</div></div><div class="vessel-rp-panel ${pA}" id="v-products-${vid}">${pHTML}<button type="button" class="btn btn-green btn-small" style="margin-top:8px;" onclick="addChemical('${phaseId}','${vid}','products')">+ Add Product</button><div class="total-row" id="total-${vid}-products">${pTH}</div></div></div>`;}
function renderCellVesselBlockFull(phaseId,row,col,vessel,secId){const vid=vessel.id;const tab=vesselTabState[vid]||'reagents';const rA=tab==='reagents'?'active':'';const pA=tab==='products'?'active':'';const{tv:rTv,tm:rTm}=calcTotals(vessel.reagents||[]);const{tv:pTv,tm:pTm}=calcTotals(vessel.products||[]);const rTH=(rTv>0||rTm>0)?`${rTv>0?`Total Volume: <strong>${sigFig(rTv)} mL</strong>`:''} ${rTm>0?`Total Mass: <strong>${sigFig(rTm)} g</strong>`:''}`:`<span style="color:#aaa;font-weight:400;">Totals appear when values are entered.</span>`;const pTH=(pTv>0||pTm>0)?`${pTv>0?`Total Volume: <strong>${sigFig(pTv)} mL</strong>`:''} ${pTm>0?`Total Mass: <strong>${sigFig(pTm)} g</strong>`:''}`:`<span style="color:#aaa;font-weight:400;">Totals appear when values are entered.</span>`;const mkFn=(slot,cId)=>`(field,value)=>updateCellChemField('${phaseId}',${row},${col},'${vid}','${slot}','${cId}',field,value)`;const rHTML=(vessel.reagents||[]).map(c=>buildChemHTML(c,mkFn('reagents',c.id),`removeCellChemical('${phaseId}',${row},${col},'${vid}','reagents','${c.id}')`,phaseId,vid,'reagents',true,row,col)).join('')||'<p style="color:#aaa;font-size:0.85rem;padding:4px 0;">No reagents yet.</p>';const pHTML=(vessel.products||[]).map(c=>buildChemHTML(c,mkFn('products',c.id),`removeCellChemical('${phaseId}',${row},${col},'${vid}','products','${c.id}')`,phaseId,vid,'products',true,row,col)).join('')||'<p style="color:#aaa;font-size:0.85rem;padding:4px 0;">No products yet.</p>';return`<div class="vessel-block"><div class="vessel-header"><span class="vessel-emoji">📦</span><input class="vessel-name-input" type="text" value="${vessel.name}" oninput="updateCellVesselName('${phaseId}',${row},${col},'${vid}',this.value)"><span class="vessel-drag-handle" draggable="true" title="Drag to another cell" ondragstart="onVesselDragStart(event,'${phaseId}',${row},${col},'${vid}')">⠿ Drag</span><button type="button" class="btn btn-secondary btn-small" onclick="duplicateCellVessel('${phaseId}',${row},${col},'${vid}')">⧉ Duplicate</button><button type="button" class="btn btn-danger btn-small" onclick="removeCellVessel('${phaseId}',${row},${col},'${vid}')">Remove</button></div><div class="vessel-rp-tabs"><button type="button" class="vessel-rp-tab ${rA}" data-vessel="${vid}" data-tab="reagents" onclick="switchVesselTab('${vid}','reagents')">Reagents</button><button type="button" class="vessel-rp-tab ${pA}" data-vessel="${vid}" data-tab="products" onclick="switchVesselTab('${vid}','products')">Products</button></div><div class="vessel-rp-panel ${rA}" id="v-reagents-${vid}">${rHTML}<button type="button" class="btn btn-secondary btn-small" style="margin-top:8px;" onclick="addCellChemical('${phaseId}',${row},${col},'${vid}','reagents')">+ Add Reagent</button><div class="total-row" id="total-${vid}-reagents">${rTH}</div></div><div class="vessel-rp-panel ${pA}" id="v-products-${vid}">${pHTML}<button type="button" class="btn btn-green btn-small" style="margin-top:8px;" onclick="addCellChemical('${phaseId}',${row},${col},'${vid}','products')">+ Add Product</button><div class="total-row" id="total-${vid}-products">${pTH}</div></div></div>`;}

function renderSolutionFlaskBlock(phaseId,flask){
const fid=flask.id;
const fmt=v=>v===null?'—':(v<0.001?v.toExponential(3):parseFloat(v.toPrecision(4)).toString());
// Build copy-from options: all named chemicals in the experiment + library
const expChems=[];
for(const ph of phases){
  for(const v of(ph.vessels||[])){for(const s of['reagents','products']){for(const c of(v[s]||[])){if(c.name)expChems.push(c);}}}
  for(const fl2 of(ph.solutionFlasks||[])){for(const s of(fl2.solutes||[])){if(s.name&&s.id!==undefined)expChems.push(s);}}
}
const libGroup=(typeof buildLibraryOptgroup==='function')?buildLibraryOptgroup():'';
const expOpts=expChems.length?(libGroup?`<optgroup label="This Experiment">${expChems.map(x=>`<option value="${x.id}">${x.name}</option>`).join('')}</optgroup>`:expChems.map(x=>`<option value="${x.id}">${x.name}</option>`).join('')):'';
const hasCopyOpts=!!(expOpts||libGroup);
const solutesHTML=(flask.solutes||[]).length===0
  ?`<tr><td colspan="${hasCopyOpts?7:6}" style="color:#aaa;font-size:0.85rem;text-align:center;padding:8px;">No solutes yet. Click &quot;+ Add Solute&quot;.</td></tr>`
  :(flask.solutes||[]).map(s=>{
    const{moles,mass}=calcSoluteValues(s,flask.totalVolume);
    const copyCell=hasCopyOpts?`<td style="padding:2px 4px;"><div style="display:flex;gap:4px;align-items:center;"><select id="cpfl-${s.id}" style="font-size:0.78rem;padding:2px 4px;border:1px solid #a5f3fc;border-radius:4px;max-width:130px;"><option value="">— copy from —</option>${expOpts}${libGroup}</select><button type="button" class="btn btn-secondary btn-small" style="font-size:0.75rem;padding:2px 6px;border-color:#a5f3fc;color:#0e7490;white-space:nowrap;" onclick="copyToSolute('${phaseId}','${fid}','${s.id}',document.getElementById('cpfl-${s.id}').value)">Copy</button></div></td>`:'';
    return`<tr id="solute-row-${s.id}" ondragover="onSoluteRowDragOver(event,'${s.id}')" ondragleave="onSoluteRowDragLeave(event,'${s.id}')" ondrop="onSoluteRowDrop(event,'${phaseId}','${fid}','${s.id}')">
<td style="padding:2px 2px;text-align:center;width:18px;"><span class="solute-drag-handle" draggable="true" title="Drag to reorder or move to another flask" ondragstart="onSoluteDragStart(event,'${phaseId}','${fid}','${s.id}')" ondragend="onSoluteDragEnd(event)" style="cursor:grab;color:#9ca3af;font-size:1rem;user-select:none;">⠿</span></td>
<td style="padding:2px 4px;"><input type="text" value="${s.name||''}" placeholder="e.g. NaCl" style="width:100%;border:1px solid #c7d2fe;border-radius:5px;padding:4px 6px;font-size:0.85rem;" oninput="updateSoluteField('${phaseId}','${fid}','${s.id}','name',this.value)"></td>
<td style="padding:2px 4px;"><input type="number" value="${s.molarMass||''}" placeholder="g/mol" min="0" step="any" style="width:80px;border:1px solid #c7d2fe;border-radius:5px;padding:4px 6px;font-size:0.85rem;" oninput="updateSoluteField('${phaseId}','${fid}','${s.id}','molarMass',this.value)"></td>
<td style="padding:2px 4px;"><input type="number" value="${s.concentration||''}" placeholder="mol/L" min="0" step="any" style="width:80px;border:1px solid #c7d2fe;border-radius:5px;padding:4px 6px;font-size:0.85rem;" oninput="updateSoluteField('${phaseId}','${fid}','${s.id}','concentration',this.value)"></td>
<td id="solute-moles-${s.id}" style="text-align:center;font-size:0.85rem;font-weight:600;color:#4338ca;padding:2px 4px;">${moles===null?'—':`${fmt(moles)} mol`}</td>
<td style="padding:2px 4px;display:flex;align-items:center;gap:6px;"><span id="solute-mass-${s.id}" style="font-size:0.85rem;font-weight:600;color:#16a34a;">${mass===null?'—':`${fmt(mass)} g`}</span><button type="button" style="margin-left:auto;background:none;border:none;color:#dc2626;cursor:pointer;font-size:1rem;padding:0 4px;" title="Remove" onclick="removeSolute('${phaseId}','${fid}','${s.id}')">✕</button></td>
${copyCell}
</tr>`;
}).join('');
const copyHeader=hasCopyOpts?`<th style="padding:5px 6px;text-align:left;border-bottom:2px solid #a5f3fc;color:#6b7280;font-size:0.78rem;">Copy from</th>`:'';
return`<div class="vessel-block flask-drop-zone" id="flask-block-${fid}" data-flask-id="${fid}" data-phase-id="${phaseId}" ondragover="onFlaskDragOver(event,'${phaseId}')" ondragleave="onFlaskDragLeave(event)" ondrop="onFlaskDrop(event,'${phaseId}')" style="border:2px solid #a5f3fc;border-radius:10px;margin-bottom:10px;overflow:hidden;background:white;">
<div class="vessel-header" style="background:#ecfeff;border-bottom:2px solid #a5f3fc;">
  <span class="vessel-drag-handle" draggable="true" title="Drag to move to another phase" ondragstart="onFlaskDragStart(event,'${phaseId}','${fid}')" ondragend="onFlaskDragEnd(event)" style="cursor:grab;">⠿</span>
  <span style="font-size:1.1rem;">🧪</span>
  <input class="vessel-name-input" type="text" value="${flask.name||''}" oninput="updateSolutionFlaskField('${phaseId}','${fid}','name',this.value)" style="border-color:#a5f3fc;">
  <button type="button" class="btn btn-danger btn-small" onclick="removeSolutionFlask('${phaseId}','${fid}')">Remove</button>
</div>
<div style="padding:10px 14px 4px 14px;display:flex;gap:14px;align-items:center;flex-wrap:wrap;background:#f0fdfe;border-bottom:1px solid #a5f3fc;">
  <label style="font-size:0.82rem;font-weight:600;color:#0e7490;">Solvent:</label>
  <input type="text" value="${flask.solvent||''}" placeholder="Type or select…" list="solvent-datalist" style="width:130px;border:1px solid #a5f3fc;border-radius:5px;padding:4px 8px;font-size:0.85rem;" oninput="updateSolutionFlaskField('${phaseId}','${fid}','solvent',this.value)">
  <label style="font-size:0.82rem;font-weight:600;color:#0e7490;">Total Volume:</label>
  <input type="number" value="${flask.totalVolume||''}" placeholder="mL" min="0" step="any" style="width:90px;border:1px solid #a5f3fc;border-radius:5px;padding:4px 8px;font-size:0.85rem;" oninput="updateSolutionFlaskField('${phaseId}','${fid}','totalVolume',this.value)">
  <span style="font-size:0.82rem;color:#0e7490;">mL</span>
</div>
<div style="padding:10px 14px;">
  <table style="width:100%;border-collapse:collapse;font-size:0.85rem;">
    <thead><tr style="background:#ecfeff;">
      <th style="width:18px;border-bottom:2px solid #a5f3fc;"></th>
      <th style="padding:5px 6px;text-align:left;border-bottom:2px solid #a5f3fc;color:#0e7490;">Solute</th>
      <th style="padding:5px 6px;text-align:center;border-bottom:2px solid #a5f3fc;color:#0e7490;">MW (g/mol)</th>
      <th style="padding:5px 6px;text-align:center;border-bottom:2px solid #a5f3fc;color:#0e7490;">Conc. (M)</th>
      <th style="padding:5px 6px;text-align:center;border-bottom:2px solid #a5f3fc;color:#4338ca;">Moles</th>
      <th style="padding:5px 6px;text-align:left;border-bottom:2px solid #a5f3fc;color:#16a34a;">Mass (g)</th>
      ${copyHeader}
    </tr></thead>
    <tbody id="solute-tbody-${fid}" ondragover="onSoluteZoneDragOver(event,'${fid}')" ondrop="onSoluteZoneDrop(event,'${phaseId}','${fid}')">${solutesHTML}</tbody>
  </table>
  <button type="button" class="btn btn-secondary btn-small" style="margin-top:8px;border-color:#a5f3fc;color:#0e7490;" onclick="addSolute('${phaseId}','${fid}')">+ Add Solute</button>
</div>
</div>`;
}
function renderCellPanel(phaseId,row,col){
    const key=`${phaseId}-${row}-${col}`;
    const panelEl=document.getElementById(`cell-panel-${key}`);if(!panelEl)return;
    const cell=getCell(phaseId,row,col);if(!cell)return;
    const ph=phases.find(p=>p.id===phaseId);
    const colLabel=(ph?.gridColLabels||[])[col]||`Col ${col+1}`;
    const rowLabel=(ph?.gridRowLabels||[])[row]||`Row ${row+1}`;
    const sections=_ensureSections(cell);
    const totalSections=sections.length;
    const sectionsHTML=sections.map((sec,secIdx)=>{
        const vesselsHTML=(sec.vessels||[]).map(v=>renderCellVesselBlockFull(phaseId,row,col,v,sec.id)).join('');
        const hasVessels=(sec.vessels||[]).length>0;
        const steps=sec.steps||[];
        const stepsHTML=steps.map((step,idx)=>{
            const isOpen=openSteps[step.id]!==false;
            const activeTab=openSteps[step.id+'_tab']||'reagents';
            const rA=activeTab==='reagents'?'active':'';
            const pA=activeTab==='products'?'active':'';
            const reagents=step.reagents||[];
            const products=step.products||[];
            const{tv:rTv,tm:rTm}=calcTotals(reagents);
            const{tv:pTv,tm:pTm}=calcTotals(products);
            const rTH=(rTv>0||rTm>0)?`${rTv>0?`Total Volume: <strong>${sigFig(rTv)} mL</strong>`:''} ${rTm>0?`Total Mass: <strong>${sigFig(rTm)} g</strong>`:''}`:`<span style="color:#aaa;font-weight:400;">Totals appear when values are entered.</span>`;
            const pTH=(pTv>0||pTm>0)?`${pTv>0?`Total Volume: <strong>${sigFig(pTv)} mL</strong>`:''} ${pTm>0?`Total Mass: <strong>${sigFig(pTm)} g</strong>`:''}`:`<span style="color:#aaa;font-weight:400;">Totals appear when values are entered.</span>`;
            const mkFn=(slot,cId)=>`(field,value)=>updateCellStepChemField('${phaseId}',${row},${col},'${step.id}','${slot}','${cId}',field,value)`;
            const rHTML=reagents.map(c=>buildChemHTML(c,mkFn('reagents',c.id),`removeCellStepChemical('${phaseId}',${row},${col},'${step.id}','reagents','${c.id}')`,phaseId,step.id,'reagents',true,row,col,false,true)).join('')||'<p style="color:#aaa;font-size:0.85rem;padding:4px 0;">No reagents yet.</p>';
            const pHTML=products.map(c=>buildChemHTML(c,mkFn('products',c.id),`removeCellStepChemical('${phaseId}',${row},${col},'${step.id}','products','${c.id}')`,phaseId,step.id,'products',true,row,col,false,true)).join('')||'<p style="color:#aaa;font-size:0.85rem;padding:4px 0;">No products yet.</p>';
            const notesVal=(step.notes||'').replace(/"/g,'&quot;');
            const stepNum=idx+1;
            const isLast=idx===steps.length-1;
            return`<div style="display:flex;gap:0;margin-bottom:0;">
  <div style="display:flex;flex-direction:column;align-items:center;width:32px;flex-shrink:0;padding-top:10px;">
    <div style="background:#667eea;color:white;border-radius:50%;width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center;font-size:0.72rem;font-weight:800;flex-shrink:0;z-index:1;">${stepNum}</div>
    ${!isLast?`<div style="width:2px;flex:1;background:#c7d2fe;margin-top:4px;min-height:16px;"></div>`:''}
  </div>
  <div style="flex:1;margin-left:10px;margin-bottom:${isLast?'4':'16'}px;">
    <div style="border:2px solid #c7d2fe;border-radius:10px;background:white;overflow:hidden;">
      <div style="background:#eef2ff;padding:8px 12px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;${isOpen?'border-bottom:2px solid #c7d2fe;':''}">
        <input type="text" value="${step.name.replace(/"/g,'&quot;')}" oninput="updateCellStepName('${phaseId}',${row},${col},'${step.id}',this.value)" style="flex:1;min-width:100px;padding:3px 8px;border:2px solid #c7d2fe;border-radius:6px;font-size:0.88rem;font-weight:700;color:#4338ca;background:white;">
        <span style="cursor:pointer;color:#667eea;font-size:0.8rem;user-select:none;padding:2px 6px;" onclick="toggleCellStep('${phaseId}',${row},${col},'${step.id}')" title="${isOpen?'Collapse':'Expand'}">${isOpen?'▲':'▼'}</span>
        ${idx>0?`<button type="button" class="btn btn-secondary btn-small" onclick="moveCellStep('${phaseId}',${row},${col},'${step.id}',-1)" title="Move up">↑</button>`:''}
        ${!isLast?`<button type="button" class="btn btn-secondary btn-small" onclick="moveCellStep('${phaseId}',${row},${col},'${step.id}',1)" title="Move down">↓</button>`:''}
        <button type="button" class="btn btn-secondary btn-small" onclick="duplicateCellStep('${phaseId}',${row},${col},'${step.id}')" title="Duplicate step">⧉</button>
        <button type="button" class="btn btn-danger btn-small" onclick="removeCellStep('${phaseId}',${row},${col},'${step.id}')">✕</button>
      </div>
      ${isOpen?`<div style="padding:12px;">
        <div style="display:flex;gap:12px;font-size:0.82rem;color:#555;margin-bottom:10px;flex-wrap:wrap;align-items:center;background:#f5f7ff;border:1.5px solid #e0e7ff;border-radius:7px;padding:7px 11px;">
          <div style="display:flex;align-items:center;gap:5px;"><label style="font-weight:700;color:#4338ca;white-space:nowrap;">Start:</label><input type="date" value="${step.dateStart||''}" onchange="updateCellStepDateTime('${phaseId}',${row},${col},'${step.id}','dateStart',this.value)" style="padding:2px 5px;border:1px solid #c7d2fe;border-radius:4px;font-size:0.82rem;"><input type="time" value="${step.timeStart||''}" onchange="updateCellStepDateTime('${phaseId}',${row},${col},'${step.id}','timeStart',this.value)" style="padding:2px 5px;border:1px solid #c7d2fe;border-radius:4px;font-size:0.82rem;"></div>
          <div style="display:flex;align-items:center;gap:5px;"><label style="font-weight:700;color:#4338ca;white-space:nowrap;">End:</label><input type="date" value="${step.dateEnd||''}" onchange="updateCellStepDateTime('${phaseId}',${row},${col},'${step.id}','dateEnd',this.value)" style="padding:2px 5px;border:1px solid #c7d2fe;border-radius:4px;font-size:0.82rem;"><input type="time" value="${step.timeEnd||''}" onchange="updateCellStepDateTime('${phaseId}',${row},${col},'${step.id}','timeEnd',this.value)" style="padding:2px 5px;border:1px solid #c7d2fe;border-radius:4px;font-size:0.82rem;"></div>
        </div>
        <textarea placeholder="Notes (optional)..." oninput="updateCellStepNotes('${phaseId}',${row},${col},'${step.id}',this.value)" style="width:100%;padding:7px 10px;border:1px solid #e1e8ed;border-radius:6px;font-size:0.85rem;font-family:inherit;min-height:44px;resize:vertical;box-sizing:border-box;margin-bottom:10px;">${notesVal}</textarea>
        <div class="vessel-rp-tabs"><button type="button" id="step-tab-r-${step.id}" class="vessel-rp-tab ${rA}" onclick="switchCellStepTab('${step.id}','reagents')">Reagents (${reagents.length})</button><button type="button" id="step-tab-p-${step.id}" class="vessel-rp-tab ${pA}" onclick="switchCellStepTab('${step.id}','products')">Products (${products.length})</button></div>
        <div id="step-reagents-${step.id}" class="vessel-rp-panel ${rA}" style="display:${activeTab==='reagents'?'block':'none'};">${rHTML}<button type="button" class="btn btn-secondary btn-small" style="margin-top:8px;" onclick="addCellStepChemical('${phaseId}',${row},${col},'${step.id}','reagents')">+ Add Reagent</button><div class="total-row" id="step-total-${step.id}-reagents">${rTH}</div></div>
        <div id="step-products-${step.id}" class="vessel-rp-panel ${pA}" style="display:${activeTab==='products'?'block':'none'};">${pHTML}<button type="button" class="btn btn-green btn-small" style="margin-top:8px;" onclick="addCellStepChemical('${phaseId}',${row},${col},'${step.id}','products')">+ Add Product</button><div class="total-row" id="step-total-${step.id}-products">${pTH}</div></div>
      </div>`:''}
    </div>
  </div>
</div>`;
        }).join('');
        const sectionNum=secIdx+1;
        return`<div class="section-card" style="border:2px solid #d1d5db;border-radius:12px;margin-bottom:16px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,0.06);overflow:hidden;">
  <div style="background:linear-gradient(135deg,#f9fafb,#f3f4f6);padding:8px 12px;display:flex;align-items:center;gap:8px;border-bottom:2px solid #e5e7eb;">
    <span class="vessel-drag-handle" draggable="true" ondragstart="onSectionDragStart(event,'${phaseId}',${row},${col},'${sec.id}')" title="Drag section to another cell">⠿ Drag</span>
    <span style="font-size:0.82rem;font-weight:800;color:#6b7280;">Section ${sectionNum}</span>
    <div style="flex:1;"></div>
    <button type="button" class="btn btn-secondary btn-small" onclick="duplicateCellSection('${phaseId}',${row},${col},'${sec.id}')" title="Duplicate this section">⧉ Duplicate</button>
    ${totalSections>1?`<button type="button" class="btn btn-danger btn-small" onclick="removeCellSection('${phaseId}',${row},${col},'${sec.id}')" title="Remove section">✕</button>`:''}
  </div>
  <div style="padding:12px 14px;">
    <div style="margin-bottom:14px;padding:10px 12px;background:#f8f9ff;border:1.5px dashed #c7d2fe;border-radius:8px;">
      ${hasVessels?`<div style="font-size:0.78rem;font-weight:700;color:#9ca3af;margin-bottom:8px;">📦 Vessels</div>${vesselsHTML}`:''}
      <button type="button" class="btn btn-secondary btn-small" style="margin-top:${hasVessels?'8':'0'}px;" onclick="addCellVessel('${phaseId}',${row},${col},'${sec.id}')">+ Add Vessel</button>
    </div>
    <div style="border:2px solid #e1e8ed;border-radius:12px;overflow:hidden;">
      <div style="background:linear-gradient(135deg,#f0fdf4,#dcfce7);padding:10px 14px;display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #bbf7d0;">
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="font-size:1.2rem;">🧫</span>
          <span style="font-size:0.9rem;font-weight:800;color:#15803d;">Steps</span>
          <span style="font-size:0.75rem;color:#6b7280;font-style:italic;">Sequential operations on the sample</span>
        </div>
        <button type="button" class="btn btn-secondary btn-small" style="background:#f0fdf4;color:#15803d;border-color:#86efac;font-weight:700;" onclick="addCellStep('${phaseId}',${row},${col},'${sec.id}')">+ Add Step</button>
      </div>
      <div style="padding:14px;background:#fafafa;">
        ${steps.length===0?'<p style="color:#aaa;font-size:0.85rem;text-align:center;padding:12px 0;">No steps yet — click &quot;+ Add Step&quot; to start.</p>':stepsHTML}
      </div>
    </div>
  </div>
</div>`;
    }).join('');
    panelEl.innerHTML=`
<div style="font-size:0.85rem;font-weight:800;color:#667eea;margin-bottom:12px;display:flex;align-items:center;gap:6px;">
  <span>📍</span><span>${rowLabel} × ${colLabel}</span>
  <div style="flex:1;"></div>
  <span class="vessel-drag-handle" draggable="true" ondragstart="onCellAllDragStart(event,'${phaseId}',${row},${col})" title="Drag all sections to another cell">⠿ Drag All</span>
  <button type="button" class="btn btn-secondary btn-small" onclick="duplicateCellAllSections('${phaseId}',${row},${col})" title="Duplicate all sections">⧉ Duplicate All</button>
  <button type="button" class="btn btn-secondary btn-small" onclick="addCellSection('${phaseId}',${row},${col})" title="Add new empty section">+ Section</button>
</div>
${sectionsHTML}`;
    const box=document.getElementById(`cell-box-${key}`);
    const hasData=sections.some(sec=>(sec.vessels||[]).some(v=>(v.reagents||[]).length>0||(v.products||[]).length>0)||(sec.steps||[]).some(s=>(s.reagents||[]).length>0||(s.products||[]).length>0||s.notes));
    if(box)box.classList.toggle('has-data',hasData);
}
function renderPhaseGrid(phaseId){const container=document.getElementById(`grid-container-${phaseId}`);if(!container)return;const ph=phases.find(p=>p.id===phaseId);if(!ph)return;const rows=ph.gridRows||0,cols=ph.gridCols||0;if(rows===0||cols===0){container.innerHTML='';return;}const rowAxisLabel=ph.gridRowAxisLabel||'';const colAxisLabel=ph.gridColAxisLabel||'';
let html=`<div style="display:flex;gap:12px;margin-bottom:10px;flex-wrap:wrap;align-items:center;">
<div style="display:flex;align-items:center;gap:6px;"><label style="font-size:0.82rem;font-weight:700;color:#555;white-space:nowrap;">Row axis label:</label><input type="text" value="${rowAxisLabel}" placeholder="e.g. Temperature" oninput="updateGridAxisLabel('${phaseId}','row',this.value)" style="padding:5px 10px;border:2px solid #e1e8ed;border-radius:6px;font-size:0.85rem;min-width:140px;"></div>
<div style="display:flex;align-items:center;gap:6px;"><label style="font-size:0.82rem;font-weight:700;color:#555;white-space:nowrap;">Column axis label:</label><input type="text" value="${colAxisLabel}" placeholder="e.g. Concentration" oninput="updateGridAxisLabel('${phaseId}','col',this.value)" style="padding:5px 10px;border:2px solid #e1e8ed;border-radius:6px;font-size:0.85rem;min-width:140px;"></div>
</div>
${sectionsHTML}`;
    const box=document.getElementById(`cell-box-${key}`);
    const hasData=sections.some(sec=>(sec.vessels||[]).some(v=>(v.reagents||[]).length>0||(v.products||[]).length>0)||(sec.steps||[]).some(s=>(s.reagents||[]).length>0||(s.products||[]).length>0||s.notes));
    if(box)box.classList.toggle('has-data',hasData);
}
function renderPhaseGrid(phaseId){const container=document.getElementById(`grid-container-${phaseId}`);if(!container)return;const ph=phases.find(p=>p.id===phaseId);if(!ph)return;const rows=ph.gridRows||0,cols=ph.gridCols||0;if(rows===0||cols===0){container.innerHTML='';return;}const rowAxisLabel=ph.gridRowAxisLabel||'';const colAxisLabel=ph.gridColAxisLabel||'';
let html=`<div style="display:flex;gap:12px;margin-bottom:10px;flex-wrap:wrap;align-items:center;">
<div style="display:flex;align-items:center;gap:6px;"><label style="font-size:0.82rem;font-weight:700;color:#555;white-space:nowrap;">Row axis label:</label><input type="text" value="${rowAxisLabel}" placeholder="e.g. Temperature" oninput="updateGridAxisLabel('${phaseId}','row',this.value)" style="padding:5px 10px;border:2px solid #e1e8ed;border-radius:6px;font-size:0.85rem;min-width:140px;"></div>
<div style="display:flex;align-items:center;gap:6px;"><label style="font-size:0.82rem;font-weight:700;color:#555;white-space:nowrap;">Column axis label:</label><input type="text" value="${colAxisLabel}" placeholder="e.g. Concentration" oninput="updateGridAxisLabel('${phaseId}','col',this.value)" style="padding:5px 10px;border:2px solid #e1e8ed;border-radius:6px;font-size:0.85rem;min-width:140px;"></div>
</div>
<div class="grid-table-wrapper"><table class="grid-table"><thead><tr><th style="border:none;background:transparent;">${rowAxisLabel?`<div style="font-size:0.75rem;font-weight:800;color:#667eea;text-align:right;padding-right:4px;opacity:0.7;">${rowAxisLabel} ↓</div>`:''}</th>`;for(let c=0;c<cols;c++)html+=`<th class="col-header">${colAxisLabel&&c===0?`<div style="font-size:0.7rem;font-weight:800;color:#667eea;opacity:0.7;margin-bottom:2px;">${colAxisLabel} →</div>`:''}<input style="background:transparent;border:none;outline:none;font-weight:700;color:#667eea;font-size:0.85rem;width:100%;text-align:center;" value="${(ph.gridColLabels||[])[c]||`Col ${c+1}`}" oninput="updateGridLabel('${phaseId}','col',${c},this.value)"></th>`;html+=`</tr></thead><tbody>`;for(let r=0;r<rows;r++){html+=`<tr><td class="row-header"><input style="background:transparent;border:none;outline:none;font-weight:700;font-size:0.85rem;width:100%;" value="${(ph.gridRowLabels||[])[r]||`Row ${r+1}`}" oninput="updateGridLabel('${phaseId}','row',${r},this.value)"></td>`;for(let c=0;c<cols;c++){const key=`${phaseId}-${r}-${c}`;const isOpen=openCells[key]||false;const cell=getCell(phaseId,r,c);const hasData=cell&&(cell.sections||[{vessels:cell.vessels||[]}]).some(sec=>(sec.vessels||[]).some(v=>(v.reagents||[]).length>0||(v.products||[]).length>0));html+=`<td class="grid-cell-td"><div class="grid-cell-box${isOpen?' selected':''}${hasData?' has-data':''}" id="cell-box-${key}" onclick="toggleCell('${phaseId}',${r},${c})" ondragover="onBoxDragOver(event,'${phaseId}',${r},${c})" ondragleave="onBoxDragLeave(event,'${phaseId}',${r},${c})" ondrop="onCellDrop(event,'${phaseId}',${r},${c})"><div class="cell-dot"></div></div><div id="cell-panel-${key}" class="cell-detail-panel${isOpen?' open':''}"${isOpen?' style="display:block"':' style="display:none"'}></div></td>`;
        }
        html+=`</tr>`;}
    html+=`</tbody></table></div>`;
    container.innerHTML=html;
    for(let r=0;r<rows;r++){for(let c=0;c<cols;c++){if(openCells[`${phaseId}-${r}-${c}`])renderCellPanel(phaseId,r,c);}}
}

// ════════════════════════════════════════════════════════════
//  ANALISI RISULTATI — State, Storage, CRUD
// ════════════════════════════════════════════════════════════
let analysisEntries = [];

function loadAnalysisEntries() {
    idbGet('labNotebookAnalysis').then(val => {
        if (val) {
            analysisEntries = JSON.parse(val);
            if (document.getElementById('analysisPanel') &&
                document.getElementById('analysisPanel').style.display !== 'none') {
                renderAnalysisEntries();
            }
        }
    }).catch(err => {
        console.error('Analysis load error:', err);
        const s = localStorage.getItem('labNotebookAnalysis');
        if (s) { try { analysisEntries = JSON.parse(s); } catch(e) {} }
    });
}

function saveAnalysisEntries() {
    const s = JSON.stringify(analysisEntries);
    idbSet('labNotebookAnalysis', s).catch(err => {
        console.error('Analysis save error:', err);
        try { localStorage.setItem('labNotebookAnalysis', s); } catch(e2) {}
    });
    showAutosaveIndicator();
}

function addAnalysisEntry() {
    const today = new Date().toISOString().slice(0, 10);
    const entry = {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        date: today,
        title: '',
        content: '',
        files: [],
        createdAt: Date.now()
    };
    analysisEntries.unshift(entry);
    saveAnalysisEntries();
    renderAnalysisEntries();
    setTimeout(() => {
        const el = document.getElementById('ae-title-' + entry.id);
        if (el) el.focus();
    }, 50);
}

function deleteAnalysisEntry(id) {
    if (!confirm('Eliminare questa nota di analisi?')) return;
    analysisEntries = analysisEntries.filter(e => e.id !== id);
    saveAnalysisEntries();
    renderAnalysisEntries();
}

function updateAnalysisEntryField(id, field, value) {
    const entry = analysisEntries.find(e => e.id === id);
    if (!entry) return;
    entry[field] = value;
    saveAnalysisEntries();
}

function syncAnalysisEntryContent(id) {
    const el = document.getElementById('ae-content-' + id);
    if (!el) return;
    const entry = analysisEntries.find(e => e.id === id);
    if (!entry) return;
    entry.content = el.innerHTML;
    saveAnalysisEntries();
}

function addFilesToAnalysisEntry(entryId, fileList) {
    const entry = analysisEntries.find(e => e.id === entryId);
    if (!entry || !fileList.length) return;
    const files = Array.from(fileList);
    let processed = 0;
    files.forEach(file => {
        const reader = new FileReader();
        reader.onload = ev => {
            const ext = file.name.split('.').pop().toLowerCase();
            entry.files.push({
                id: Date.now().toString() + Math.random().toString(36).slice(2),
                name: file.name,
                data: ev.target.result,
                ext: ext,
                mimeType: file.type || ''
            });
            processed++;
            if (processed === files.length) {
                saveAnalysisEntries();
                renderAnalysisEntries();
            }
        };
        reader.readAsDataURL(file);
    });
}

function removeAnalysisFile(entryId, fileId) {
    const entry = analysisEntries.find(e => e.id === entryId);
    if (!entry) return;
    entry.files = entry.files.filter(f => f.id !== fileId);
    saveAnalysisEntries();
    // Aggiorna solo la lista file senza re-render completo (evita reset editor)
    const listEl = document.getElementById('ae-files-' + entryId);
    if (listEl) listEl.innerHTML = buildAnalysisFilesHTML(entryId);
}
