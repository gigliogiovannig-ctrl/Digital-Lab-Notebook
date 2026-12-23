// ============================================================
//  instruments.js — Instruments, Charts, Parsers (EIS/GCD/NOX/EC-Lab),
//                   Ideas Panel, Editor Helpers, Init
// ============================================================
// ── INSTRUMENTS, CHARTS, IDEAS, EDITOR HELPERS, INIT ──
function addInstrumentDataset(expId){
    const exp=experiments.find(e=>e.id===expId);if(!exp)return;
    if(!exp.instrumentDatasets)exp.instrumentDatasets=[];
    exp.instrumentDatasets.push({id:Date.now().toString(),name:'New Dataset',chartType:'line',xLabel:'X',yLabel:'Y',color:'#667eea',notes:'',data:[]});
    saveToLocalStorage();
    renderInstrumentSection(expId);
}
function removeInstrumentDataset(expId, dsId){
    if(!confirm('Delete this instrument dataset? This cannot be undone.'))return;
    const exp=experiments.find(e=>e.id===expId);if(!exp)return;
    exp.instrumentDatasets=(exp.instrumentDatasets||[]).filter(d=>d.id!==dsId);
    // destroy chart if exists
    const chart=Chart.getChart(`chart-canvas-${dsId}`);
    if(chart)chart.destroy();
    saveToLocalStorage();
    // Se siamo nel form di editing (container ha id 'instrumentSectionForm'), usa refreshInstrumentSectionForm
    if(document.getElementById('instrumentSectionForm')){
        refreshInstrumentSectionForm();
    } else {
        renderInstrumentSection(expId);
    }
}
function updateInstrumentField(expId, dsId, field, value){
    const exp=experiments.find(e=>e.id===expId);if(!exp)return;
    const ds=(exp.instrumentDatasets||[]).find(d=>d.id===dsId);if(!ds)return;
    ds[field]=value;
    saveToLocalStorage();
    if(field==='chartType'||field==='color')renderInstrumentChart(expId,dsId);
}
function handleCSVUpload(expId, dsId, input){
    const file=input.files[0];if(!file)return;
    const reader=new FileReader();
    reader.onload=e=>{
        const text=e.target.result;
        const lines=text.trim().split(/\r?\n/);
        if(lines.length<2){alert('CSV must have at least a header row and one data row.');return;}
        // Detect delimiter: comma, semicolon, or tab
        const firstLine=lines[0];
        const delim=firstLine.includes(';')?';':firstLine.includes('\t')?'\t':',';
        const headers=firstLine.split(delim).map(h=>h.trim().replace(/^"|"$/g,''));
        const exp=experiments.find(e=>e.id===expId);if(!exp)return;
        const ds=(exp.instrumentDatasets||[]).find(d=>d.id===dsId);if(!ds)return;
        // Parse rows
        const rows=[];
        for(let i=1;i<lines.length;i++){
            const parts=lines[i].split(delim).map(v=>v.trim().replace(/^"|"$/g,''));
            const nums=parts.map(v=>parseFloat(v.replace(',','.')));
            if(nums.length>=2&&!isNaN(nums[0])&&!isNaN(nums[1]))rows.push(nums);
        }
        if(rows.length===0){alert('No valid numeric data found in CSV.');return;}
        // Downsample if > 2000 points for rendering (keep all data stored)
        ds.data=rows;
        ds.headers=headers;
        ds.xLabel=headers[0]||'X';
        ds.yLabel=headers[1]||'Y';
        if(!ds.name||ds.name==='New Dataset') ds.name=file.name.replace(/\.csv$/i,'');
        saveToLocalStorage();
        renderInstrumentSection(expId);
    };
    reader.readAsText(file);
}
// ── Upload dispatcher: CSV, NOX, NDA/MPT/MPR (EC-Lab) ──────────────────────
function handleInstrumentUpload(expId, dsId, input){
    const file=input.files[0]; if(!file) return;
    const name=file.name.toLowerCase();
    if(name.endsWith('.nox')){
        handleNOXUpload(expId, dsId, file);
    } else if(name.endsWith('.nda')||name.endsWith('.mpr')){
        handleNDAUpload(expId, dsId, file);
    } else if(name.endsWith('.mpt')){
        handleMPTUpload(expId, dsId, file);
    } else {
        handleCSVUpload(expId, dsId, input);
    }
}

// ── Parser EC-Lab .mpt (testo) ───────────────────────────────────────────
// I file .mpt di EC-Lab sono testo con intestazione variabile e dati TSV.
// L'intestazione termina con una riga "Nb header lines : N" oppure con la
// prima riga che inizia con lettere di colonna. I delimitatori sono TAB.
function parseMPTText(text){
    text = text.replace(/^\uFEFF/, '').replace(/\r\n/g,'\n').replace(/\r/g,'\n');
    const lines = text.split('\n');
    // Trova quante righe di header ci sono
    let headerLines = 0;
    for(let i=0;i<Math.min(lines.length,60);i++){
        const m = lines[i].match(/Nb header lines\s*[:\s]\s*(\d+)/i);
        if(m){ headerLines = parseInt(m[1]); break; }
    }
    // If not found, search for the first TSV row with at least 2 numeric columns
    let dataStart = headerLines > 0 ? headerLines : -1;
    if(dataStart < 0){
        for(let i=0;i<Math.min(lines.length,80);i++){
            const parts = lines[i].split('\t');
            if(parts.length >= 2 && !isNaN(parseFloat(parts[0])) && !isNaN(parseFloat(parts[1]))){
                dataStart = i; break;
            }
        }
        if(dataStart < 0) return null;
    }
    // Leggi l'intestazione colonne (riga prima dei dati)
    const colLine = dataStart > 0 ? lines[dataStart-1] : '';
    const colNames = colLine.split('\t').map(h=>h.trim().replace(/^"|"$/g,''));
    // Leggi i dati
    const ncols = Math.max(2, colNames.length);
    const colData = Array.from({length:ncols},()=>[]);
    for(let i=dataStart;i<lines.length;i++){
        const l = lines[i].trim();
        if(!l) continue;
        const parts = l.split('\t').map(v=>v.trim().replace(/,/,'.'));
        if(parts.length < 2) continue;
        const nums = parts.map(v=>parseFloat(v));
        if(nums.length >= 2 && !isNaN(nums[0]) && !isNaN(nums[1])){
            nums.forEach((v,ci)=>{ if(ci<ncols && !isNaN(v)) colData[ci].push(v); });
        }
    }
    const signals = colData.map((d,i)=>({name:colNames[i]||('Col'+(i+1)),data:d})).filter(s=>s.data.length>=2);
    return signals.length>=2 ? signals : null;
}

// ── Parser EC-Lab .nda / .mpr (binary) ──────────────────────────────────
// The .mpr EC-Lab format is a binary module container. Data are stored in
// the "VMP data" module (ASCII marker "VMP data\x00"). Physical channels are
// stored as float32 or float64 arrays with fixed stride.
// Since the format is not officially documented, we use a heuristic approach:
// look for consistent float64/float32 sequences (finite, plausible range)
// and classify them with the same heuristics as the NOX parser.
// ── Parser NEWARE .nda (NEWARE BTS binary format) ────────────────────────
// NEWARE .nda files contain 86-byte records with:
//   +0:  timestamp (year16 mon8 day8 hour8 min8 sec8 ms8) — 8 byte
//   +8:  marker ff ff ff ff 00 00 00 00
//   +16: tipo record (2 byte: 55 00 = dati, aa ff = sommario)
//   +18: record_id (uint32 LE)
//   +22: 00 00 00 00
//   +26: step_number (uint16)
//   +28: step_type (uint16)
//   +30: time_in_step (uint32, unità = 100 ms)
//   +38: voltage (int32, unità = 100 µV → mV = /10)
//   +42: current (int32, unità = µA → mA = /1000)
function parseNEWAREBinary(buffer){
    const data = new Uint8Array(buffer);
    const view = new DataView(buffer);

    // Riconosce il magic "NEWARE" all'inizio del file
    const magic = String.fromCharCode(...data.slice(0,6));
    if(magic !== 'NEWARE') return null;

    // Struttura record NEWARE BTS: stride fisso di 86 byte.
    // +0:  year (uint16 LE), +2: mon, +3: day, +4: hour, +5: min, +6: sec  → timestamp assoluto
    // +8:  marker ff ff ff ff 00 00 00 00
    // +16: tipo (55 00 = dati misurati; aa ff = sommario di step → ignorare)
    // +18: recId (uint32 LE) — numero sequenziale crescente
    // +26: stepNum (uint16)
    // +30: time_in_step (uint32, 100 ms) — si azzera ad ogni step, NON usare per asse X
    // +38: voltage (int32, 100 µV → mV = /10)
    // +42: current (int32, µA → mA = /1000)
    //
    // CORRECT STRATEGY for the time axis:
    // Use the absolute timestamp (h:m:s) of each record, converted to seconds
    // from experiment start. This avoids incorrect accumulation of time_in_step
    // which resets to zero at each step.

    const REC_SIZE = 86;
    const seen = new Set();
    const records = [];

    for(let i = 0; i < data.length - REC_SIZE; i++){
        const year = view.getUint16(i, true);
        if(year < 2000 || year > 2099) continue;
        const mon = data[i+2], day = data[i+3], hour = data[i+4], min = data[i+5], sec = data[i+6];
        if(mon < 1 || mon > 12 || day < 1 || day > 31) continue;
        if(hour > 23 || min > 59 || sec > 59) continue;
        // Verifica marker ff ff ff ff a +8
        if(data[i+8]!==0xff||data[i+9]!==0xff||data[i+10]!==0xff||data[i+11]!==0xff) continue;
        // Tipo record: solo "55 00" = record dati normali (aa ff = sommario step)
        if(data[i+16]!==0x55 || data[i+17]!==0x00) continue;

        const recId   = view.getUint32(i+18, true);
        const stepNum = view.getUint16(i+26, true);
        const vRaw    = view.getInt32 (i+38, true);   // unità 100µV
        const iRaw    = view.getInt32 (i+42, true);   // unità µA

        // Absolute timestamp in seconds (with daily offset for experiments spanning midnight)
        const absSec = day * 86400 + hour * 3600 + min * 60 + sec;

        if(seen.has(recId)) continue;
        seen.add(recId);

        records.push({ recId, stepNum, absSec, vRaw, iRaw });
    }

    if(records.length < 2) return null;

    // Sort by absolute timestamp (recId as tiebreaker)
    records.sort((a,b)=> a.absSec !== b.absSec ? a.absSec - b.absSec : a.recId - b.recId);

    // Relative time from experiment start
    const t0 = records[0].absSec;
    const timeArr=[], voltArr=[], currArr=[];
    for(const r of records){
        timeArr.push(r.absSec - t0);          // seconds from start
        voltArr.push(r.vRaw * 0.1);           // mV
        currArr.push(r.iRaw / 1000.0);        // mA
    }

    return [
        { name: 'Time (s)',     data: timeArr },
        { name: 'Voltage (mV)', data: voltArr },
        { name: 'Current (mA)', data: currArr }
    ];
}

function parseNDABinary(buffer){
    // Prima prova NEWARE (magic "NEWARE" in testa al file)
    const neware = parseNEWAREBinary(buffer);
    if(neware) return neware;

    const data = new Uint8Array(buffer);
    const view = new DataView(buffer);

    // ── Fallback EC-Lab .mpr: cerca "VMP data" ────────────────────────
    function findMarker(marker){
        const mb = new TextEncoder().encode(marker);
        outer: for(let i=0;i<data.length-mb.length;i++){
            for(let j=0;j<mb.length;j++) if(data[i+j]!==mb[j]) continue outer;
            return i;
        }
        return -1;
    }
    const vmpPos = findMarker('VMP data');

    function extractFloat64Runs(startOffset, endOffset){
        const runs = [];
        let i = startOffset;
        while(i < endOffset - 8){
            const v0 = view.getFloat64(i, true);
            if(!isFinite(v0) || Math.abs(v0) > 1e15 || (v0 !== 0 && Math.abs(v0) < 1e-200)){
                i += 1; continue;
            }
            const run = [v0];
            let j = i + 8;
            while(j < endOffset - 8){
                const v = view.getFloat64(j, true);
                if(!isFinite(v) || Math.abs(v) > 1e15 || (v !== 0 && Math.abs(v) < 1e-200)) break;
                run.push(v);
                j += 8;
            }
            if(run.length >= 50) runs.push({pos:i, data:run});
            i = j > i + 8 ? j : i + 1;
        }
        return runs;
    }

    const scanStart = vmpPos >= 0 ? vmpPos : 0;
    const runs = extractFloat64Runs(scanStart, data.length);
    if(runs.length < 2) return null;

    function signalInfo(vals){
        const mn=Math.min(...vals), mx=Math.max(...vals), span=mx-mn;
        let signChg=0, inc=0;
        for(let i=0;i<vals.length-1;i++){
            if((vals[i]>0)!==(vals[i+1]>0)) signChg++;
            if(vals[i+1]>vals[i]) inc++;
        }
        return {mn,mx,span,signChg,monoInc:inc>vals.length*0.85};
    }
    function classify(info){
        if(info.monoInc && info.mn>=-0.1 && info.span>0.5) return 'Time (s)';
        if(info.span>0.05 && Math.abs(info.mn)<10 && Math.abs(info.mx)<10 && info.signChg>=1) return 'Ewe/V';
        if(info.span<1 && Math.abs(info.mn)<2 && Math.abs(info.mx)<2) return '<I>/mA';
        return 'Signal';
    }
    const tagged = runs.map(r=>({name:classify(signalInfo(r.data)), data:r.data}));
    const best={};
    for(const s of tagged){
        if(!best[s.name]||s.data.length>best[s.name].data.length) best[s.name]=s;
    }
    const ORDER=['Ewe/V','<I>/mA','Time (s)'];
    const result = Object.values(best).sort((a,b)=>{
        const ai=ORDER.indexOf(a.name), bi=ORDER.indexOf(b.name);
        if(ai>=0&&bi>=0) return ai-bi; if(ai>=0) return -1; if(bi>=0) return 1; return 0;
    });
    return result.length>=2 ? result : null;
}

// ── Handler per .nda/.mpr (NEWARE o EC-Lab binario) ─────────────────────
async function handleNDAUpload(expId, dsId, file){
    try {
        const buf = await file.arrayBuffer();
        const magic = String.fromCharCode(...new Uint8Array(buf).slice(0,6));
        const isNeware = (magic === 'NEWARE');

        // Prima prova il parser binario (NEWARE o EC-Lab .mpr), poi fallback testo
        let allSignals = parseNDABinary(buf);
        if(!allSignals || allSignals.length===0){
            const text = new TextDecoder('utf-8',{fatal:false}).decode(new Uint8Array(buf));
            allSignals = parseMPTText(text) || parseNOXFallback(text);
        }
        if(!allSignals || allSignals.length===0){
            alert('No numeric data found in file.\n\nIf this is a NEWARE file, verify it contains measurement data.\nIf it is an EC-Lab file, try exporting as .mpt (text).');
            return;
        }
        const exp=experiments.find(e=>e.id===expId); if(!exp) return;
        const ds=(exp.instrumentDatasets||[]).find(d=>d.id===dsId); if(!ds) return;
        ds.noxAllSignals=allSignals.map(s=>({name:s.name,data:s.data}));
        ds.noxSignalCount=allSignals.length;
        ds.sourceFormat='NDA';
        ds.sourceVendor=isNeware?'NEWARE':'EC-Lab';
        if(!ds.name||ds.name==='New Dataset') ds.name=file.name.replace(/\.(nda|mpr)$/i,'');

        const names=allSignals.map(s=>s.name);
        function bestIdx(kw){ const i=names.findIndex(n=>kw.some(k=>n.toLowerCase().includes(k))); return i>=0?i:null; }

        let xIdx, yIdx;
        if(isNeware){
            // NEWARE CD: asse X = Tempo, asse Y = Tensione (curva V vs t)
            xIdx = bestIdx(['time']) ?? 0;
            yIdx = bestIdx(['voltage','volt']) ?? bestIdx(['current']) ?? Math.min(1,allSignals.length-1);
        } else {
            // EC-Lab: asse X = Ewe (potenziale), asse Y = corrente
            xIdx = bestIdx(['ewe','potential','voltage','we(1)']) ?? bestIdx(['time']) ?? 0;
            yIdx = bestIdx(['current','<i>','courant','ima'])     ?? bestIdx(['time']) ?? Math.min(1,allSignals.length-1);
        }
        if(xIdx===yIdx){ yIdx=xIdx===0?1:0; }

        if(allSignals.length<=2){
            applyNOXSignals(expId,dsId,xIdx,yIdx);
            const ds2=(exp.instrumentDatasets||[]).find(d=>d.id===dsId);
            if(ds2){ ds2.sourceFormat='NDA'; ds2.sourceVendor=isNeware?'NEWARE':'EC-Lab'; }
            saveToLocalStorage();
            renderInstrumentSection(expId);
        } else {
            ds.noxXIdx=xIdx; ds.noxYIdx=yIdx;
            saveToLocalStorage();
            showNOXSignalPicker(expId,dsId);
        }
    } catch(err){
        alert('Error reading file:\n'+err.message);
        console.error(err);
    }
}

// ── Handler for .mpt (EC-Lab text) ─────────────────────────────────────
function handleMPTUpload(expId, dsId, file){
    const reader=new FileReader();
    reader.onload=e=>{
        const text=e.target.result;
        const allSignals = parseMPTText(text);
        if(!allSignals || allSignals.length===0){
            alert('No data found in .mpt file.\n\nVerify that the file is a text export from EC-Lab.');
            return;
        }
        const exp=experiments.find(e=>e.id===expId); if(!exp) return;
        const ds=(exp.instrumentDatasets||[]).find(d=>d.id===dsId); if(!ds) return;
        ds.noxAllSignals=allSignals.map(s=>({name:s.name,data:s.data}));
        ds.noxSignalCount=allSignals.length;
        ds.sourceFormat='NDA';
        if(!ds.name||ds.name==='New Dataset') ds.name=file.name.replace(/\.mpt$/i,'');
        const names=allSignals.map(s=>s.name);
        function bestIdx(kw){ const i=names.findIndex(n=>kw.some(k=>n.toLowerCase().includes(k))); return i>=0?i:null; }
        let xIdx = bestIdx(['ewe','potential','voltage','we(1)'])
                ?? bestIdx(['time'])
                ?? 0;
        let yIdx = bestIdx(['current','<i>','courant','ima'])
                ?? bestIdx(['time'])
                ?? Math.min(1,allSignals.length-1);
        if(xIdx===yIdx){ yIdx=xIdx===0?1:0; }
        if(allSignals.length<=2){
            applyNOXSignals(expId,dsId,xIdx,yIdx);
            const ds2=(exp.instrumentDatasets||[]).find(d=>d.id===dsId);
            if(ds2) ds2.sourceFormat='NDA';
            saveToLocalStorage();
            renderInstrumentSection(expId);
        } else {
            ds.noxXIdx=xIdx; ds.noxYIdx=yIdx;
            saveToLocalStorage();
            showNOXSignalPicker(expId,dsId);
        }
    };
    reader.readAsText(file, 'utf-8');
}


// This format stores double arrays as 0x0f records with typeEnum=6.
// Ogni record: byte(0x0f) + int32(objectId) + int32(length) + byte(typeEnum=6) + data
function parseNOXBinaryFormatter(buffer){
    const data = new Uint8Array(buffer);
    const view = new DataView(buffer);

    // Raccoglie tutti gli ArraySinglePrimitive di double con almeno 50 elementi
    const arrays = [];
    for(let i = 0; i < data.length - 10; i++){
        if(data[i] !== 0x0f) continue;
        const objId  = view.getInt32(i + 1, true);
        const length = view.getInt32(i + 5, true);
        const typeEnum = data[i + 9];
        if(typeEnum !== 6) continue;            // 6 = double
        if(length < 50 || length > 500000) continue;
        const dataStart = i + 10;
        if(dataStart + length * 8 > buffer.byteLength) continue;
        // Leggi tutti i double e verifica che siano finiti
        const vals = [];
        let valid = true;
        for(let k = 0; k < length; k++){
            const v = view.getFloat64(dataStart + k * 8, true);
            if(!isFinite(v)){ valid = false; break; }
            vals.push(v);
        }
        if(!valid) continue;
        const mn = Math.min(...vals), mx = Math.max(...vals);
        let sc = 0;
        for(let k = 0; k < vals.length - 1; k++)
            if((vals[k] > 0) !== (vals[k+1] > 0)) sc++;
        arrays.push({ objId, length, pos: dataStart, vals, mn, mx, sc });
        i += 9 + length * 8; // salta al record successivo
    }

    if(arrays.length < 2) return null;

    // Rimuovi duplicati (stesso objId, tieni il primo)
    const seenIds = new Set();
    const unique = arrays.filter(a => { if(seenIds.has(a.objId)) return false; seenIds.add(a.objId); return true; });

    // Identify signals via electrochemical heuristics
    function classify(a){
        const span = a.mx - a.mn;
        let dec = 0;
        for(let k = 0; k < a.vals.length - 1; k++) if(a.vals[k+1] < a.vals[k]) dec++;
        const nonDecFrac = (a.vals.length - 1 - dec) / Math.max(a.vals.length - 1, 1);
        // Tempo: quasi-monotono non decrescente (pochi dec), tutto ≥ -0.1, span > 1
        if(nonDecFrac > 0.95 && dec < 10 && a.mn >= -0.1 && span > 1) return 'Time (s)';
        // Potenziale: span > 0.5V, range ±10V
        if(span > 0.5 && Math.abs(a.mn) < 10 && Math.abs(a.mx) < 10) return 'WE(1).Potential (V)';
        // Corrente: span < 0.5 (tipicamente mA o µA — mai volts!)
        if(span < 0.5 && Math.abs(a.mn) < 5 && Math.abs(a.mx) < 5) return 'WE(1).Current (A)';
        return 'Signal';
    }

    // Assegna nomi a tutti gli array
    const tagged = unique.map(a => ({ name: classify(a), data: a.vals, length: a.length }));

    // Raggruppa per lunghezza
    const byLen = {};
    tagged.forEach(a => { if(!byLen[a.length]) byLen[a.length]=[]; byLen[a.length].push(a); });

    const ORDER = ['WE(1).Potential (V)', 'WE(1).Current (A)', 'Time (s)'];

    // Deduplicate names within a group: prefer more unique values / larger span
    function dedupeRun(group){
        const best = {};
        for(const s of group){
            if(!best[s.name]){ best[s.name]=s; }
            else {
                const uNew=new Set(s.data.map(v=>Math.round(v*1e6))).size;
                const uOld=new Set(best[s.name].data.map(v=>Math.round(v*1e6))).size;
                const sNew=Math.max(...s.data)-Math.min(...s.data);
                const sOld=Math.max(...best[s.name].data)-Math.min(...best[s.name].data);
                if(uNew>uOld) best[s.name]=s;
                else if(uNew===uOld && sNew>sOld) best[s.name]=s;
            }
        }
        return Object.values(best).sort((a,b)=>{
            const ai=ORDER.indexOf(a.name),bi=ORDER.indexOf(b.name);
            if(ai>=0&&bi>=0)return ai-bi; if(ai>=0)return -1; if(bi>=0)return 1; return 0;
        });
    }

    // Run validi: gruppi con almeno 2 array diversi e almeno 20 punti, ordinati per lunghezza decrescente
    const validRuns = Object.entries(byLen)
        .filter(([len,grp])=>grp.length>=2&&parseInt(len)>=20)
        .sort((a,b)=>parseInt(b[0])-parseInt(a[0]))
        .map(([,grp])=>dedupeRun(grp))
        .filter(r=>r.length>=2);

    if(validRuns.length>=2) return { multiRun: true, runs: validRuns }; // multi-run: nuovo
    if(validRuns.length===1) return validRuns[0]; // singolo run: comportamento precedente

    // Fallback: no group with >=2 arrays — use original dominant-length behavior
    const lenCount = {};
    tagged.forEach(a => { lenCount[a.length]=(lenCount[a.length]||0)+1; });
    const entries = Object.entries(lenCount).sort((a,b)=>b[1]-a[1]);
    if(!entries.length) return null;
    const dominated = dedupeRun(tagged.filter(a=>a.length===parseInt(entries[0][0])));
    return dominated.length>=2 ? dominated : null;
}

// ── NOX (Metrohm NOVA) parser ─────────────────────────────────────────────
// Metrohm NOVA .nox files are serialized in .NET BinaryFormatter binary format.
// Numeric data are double IEEE 754 arrays (little-endian) separated by the
// 0x08 0x06 marker. EIS signal order: Frequency, H_Real (Z'),
// H_Imaginary (Z''), H_Modulus (|Z|), H_Phase.
async function handleNOXUpload(expId, dsId, file){
    try {
        const buf = await file.arrayBuffer();

        // Try EIS parser first (0806 separator), then CV/GC parser (3e000006 marker),
        // then BinaryFormatter ArraySinglePrimitive parser (NOVA 10.x CV/GC format).
        // parserOk() prevents empty [] arrays (truthy in JS) from blocking fallback to subsequent parsers.
        function parserOk(v){ return v && (!Array.isArray(v) || v.length > 0); }
        let allSignals = parseNOXBinary(buf);
        console.log('[NOX] parseNOXBinary:', allSignals ? (Array.isArray(allSignals)?'array('+allSignals.length+')':'object') : 'null');
        if(!parserOk(allSignals)) allSignals = parseNOXPacked(buf);
        console.log('[NOX] parseNOXPacked:', allSignals ? (Array.isArray(allSignals)?'array('+allSignals.length+')':'object') : 'null');
        if(!parserOk(allSignals)) allSignals = parseNOXBinaryFormatter(buf);
        console.log('[NOX] parseNOXBinaryFormatter:', allSignals ? (allSignals.multiRun?'multiRun('+allSignals.runs.length+')':Array.isArray(allSignals)?'array('+allSignals.length+')':'object') : 'null');

        // Handle NOX files with multiple runs (e.g. CV at different scan rates or multiple measurements)
        if(allSignals && allSignals.multiRun){
            const exp=experiments.find(e=>e.id===expId); if(!exp) return;
            const ds=(exp.instrumentDatasets||[]).find(d=>d.id===dsId); if(!ds) return;
            const baseName=file.name.replace(/\.nox$/i,'');
            if(!ds.name||ds.name==='New Dataset') ds.name=baseName;
            saveToLocalStorage();
            // Keep only cyclic voltammetry runs (Current vs Potential):
            // those containing both a potential and a current signal.
            // Other runs (e.g. current vs time) are ignored.
            const cvRuns=allSignals.runs.filter(noxRunIsCV);
            if(cvRuns.length>0){
                addRunsAsDatasets(expId, dsId, cvRuns, cvRuns.map((_,i)=>i), baseName);
            } else {
                // No CV run recognized: fall back to manual picker with all runs.
                showNOXRunsPicker(expId, dsId, allSignals.runs, file.name);
            }
            return;
        }

        if(!allSignals || allSignals.length === 0){
            // Fallback testo (XML o CSV)
            const text = new TextDecoder('utf-8',{fatal:false}).decode(new Uint8Array(buf));
            allSignals = parseNOXText(text);
        }
        if(!allSignals || allSignals.length === 0){
            alert('No numeric data found in NOX file.\n\nUnrecognized format. Try exporting as CSV from NOVA.');
            return;
        }
        const exp=experiments.find(e=>e.id===expId); if(!exp) return;
        const ds=(exp.instrumentDatasets||[]).find(d=>d.id===dsId); if(!ds) return;
        ds.noxAllSignals=allSignals.map(s=>({name:s.name,data:s.data}));
        ds.noxSignalCount=allSignals.length;
        ds.sourceFormat='NOX';
        if(!ds.name||ds.name==='New Dataset') ds.name=file.name.replace(/\.nox$/i,'');
        // Scelta intelligente degli assi: Potential→X, Current→Y; Frequency→X, Z'→Y per EIS
        const names=allSignals.map(s=>s.name);
        function bestIdx(keywords){ const i=names.findIndex(n=>keywords.some(k=>n.toLowerCase().includes(k))); return i>=0?i:null; }
        let xIdx = bestIdx(['potential','voltage','e applied','potential applied'])
                ?? bestIdx(['frequency'])
                ?? bestIdx(['time'])
                ?? 0;
        let yIdx = bestIdx(['current','courant'])
                ?? bestIdx(["z'","z_real","h_real","zreal","z real"])
                ?? bestIdx(['time'])
                ?? Math.min(1, allSignals.length-1);
        if(xIdx === yIdx){ yIdx = xIdx === 0 ? 1 : 0; }
        if(allSignals.length<=2){
            applyNOXSignals(expId,dsId,xIdx,yIdx);
        } else {
            ds.noxXIdx=xIdx; ds.noxYIdx=yIdx;
            saveToLocalStorage();
            showNOXSignalPicker(expId,dsId);
        }
    } catch(err){
        alert('Error reading NOX file:\n'+err.message);
        console.error(err);
    }
}

// ── Applica la coppia di segnali scelta ──────────────────────────────────
function applyNOXSignals(expId, dsId, xIdx, yIdx){
    const exp=experiments.find(e=>e.id===expId); if(!exp) return;
    const ds=(exp.instrumentDatasets||[]).find(d=>d.id===dsId); if(!ds) return;
    const sigs=ds.noxAllSignals; if(!sigs||sigs.length===0) return;
    xIdx=Math.max(0,Math.min(xIdx,sigs.length-1));
    yIdx=Math.max(0,Math.min(yIdx,sigs.length-1));
    const xSig=sigs[xIdx], ySig=sigs[yIdx];
    const len=Math.min(xSig.data.length, ySig.data.length);

    // Identifica dove finiscono i dati reali (coda di zeri = padding)
    // Use a more conservative criterion: require at least 5 consecutive trailing zeros
    let lastNonZero=len-1;
    let trailingZeros=0;
    for(let i=len-1;i>=0;i--){
        if(xSig.data[i]===0&&ySig.data[i]===0){ trailingZeros++; }
        else { lastNonZero=i; break; }
    }
    // Trim only if there is a real padding tail (>5 consecutive zeros)
    const cutAt = trailingZeros > 5 ? lastNonZero : len-1;

    // Rimuovi i punti outlier dovuti ai transitori di switching del range di corrente.
    // IMPORTANTE: calcola l'IQR SOLO sui dati reali (fino a cutAt), escludendo il
    // padding di zeri che altrimenti falsifica Q1/Q3 e rende l'IQR troppo piccolo,
    // causando l'esclusione di dati legittimi ad alta corrente (es. CV con lower
    // vertex a potenziali negativi elevati).
    // Safety check: if calculated IQR is < 1% of total range (very flat signal)
    // quantizzato o quasi-costante), allargalo al range reale per evitare falsi tagli.
    function iqrBounds(arr){
        const sorted=[...arr].sort((a,b)=>a-b);
        const n=sorted.length;
        const q1=sorted[Math.floor(n*0.25)], q3=sorted[Math.floor(n*0.75)];
        let iqr=q3-q1;
        const fullRange=sorted[n-1]-sorted[0];
        // If IQR is too small relative to the actual range, use actual range as base
        if(fullRange > 0 && iqr < fullRange * 0.01) iqr = fullRange;
        return [q1-10*iqr, q3+10*iqr];
    }
    const yValsReal=[];
    for(let i=0;i<=cutAt;i++) yValsReal.push(ySig.data[i]);
    const [yLo, yHi]=iqrBounds(yValsReal);

    const rows=[];
    for(let i=0;i<=cutAt;i++){
        const x=xSig.data[i], y=ySig.data[i];
        if(y<yLo||y>yHi) continue;  // transitori di switching range corrente
        rows.push([x, y]);
    }
    ds.data=rows;
    ds.headers=[xSig.name, ySig.name];
    ds.xLabel=xSig.name;
    ds.yLabel=ySig.name;
    ds.noxXIdx=xIdx;
    ds.noxYIdx=yIdx;
    // CV/EIS sono curve parametriche: usa 'scatter' con showLine per connettere i punti
    if(!ds.chartType||ds.chartType==='line') ds.chartType='scatter';
    ds.showLine=true;
    saveToLocalStorage();
    renderInstrumentSection(expId);
}

// ── UI modale per la selezione dei segnali NOX ───────────────────────────
function showNOXSignalPicker(expId, dsId){
    const exp=experiments.find(e=>e.id===expId); if(!exp) return;
    const ds=(exp.instrumentDatasets||[]).find(d=>d.id===dsId); if(!ds) return;
    const sigs=ds.noxAllSignals||[];
    const old=document.getElementById('noxPickerOverlay'); if(old) old.remove();
    const xCurr=ds.noxXIdx??0, yCurr=ds.noxYIdx??Math.min(1,sigs.length-1);
    const opts=sigs.map((s,i)=>{
        const n=s.name.toLowerCase();
        let hint='';
        if(n.includes('potential')||n.includes('voltage')) hint=' ⚡';
        else if(n.includes('current')) hint=' ⬡';
        else if(n.includes('time')) hint=' ⏱';
        else if(n.includes('frequency')) hint=' ∿';
        return `<option value="${i}">${i}: ${s.name.replace(/</g,'&lt;')}${hint} (${s.data.length} pt)</option>`;
    }).join('');
    const overlay=document.createElement('div');
    overlay.id='noxPickerOverlay';
    overlay.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.55);z-index:9999;display:flex;align-items:center;justify-content:center;';
    overlay.innerHTML=`
<div style="background:white;border-radius:16px;padding:36px 32px;max-width:480px;width:90%;box-shadow:0 20px 60px rgba(0,0,0,0.25);">
  <h3 style="color:#667eea;margin-bottom:8px;font-size:1.3rem;">📂 Segnali NOX rilevati</h3>
  <p style="color:#666;font-size:0.9rem;margin-bottom:22px;">The file contains <strong>${sigs.length} signals</strong>. Choose which to use for the X and Y axes.</p>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:22px;">
    <div>
      <label style="font-size:0.85rem;font-weight:700;color:#374151;display:block;margin-bottom:6px;">Asse X</label>
      <select id="noxPickX" style="width:100%;padding:9px 10px;border:2px solid #c7d2fe;border-radius:8px;font-size:0.9rem;background:#f8f9ff;">${opts}</select>
    </div>
    <div>
      <label style="font-size:0.85rem;font-weight:700;color:#374151;display:block;margin-bottom:6px;">Asse Y</label>
      <select id="noxPickY" style="width:100%;padding:9px 10px;border:2px solid #c7d2fe;border-radius:8px;font-size:0.9rem;background:#f8f9ff;">${opts}</select>
    </div>
  </div>
  <div id="noxPickPreview" style="font-size:0.82rem;color:#667eea;margin-bottom:18px;min-height:18px;"></div>
  <div style="display:flex;gap:12px;justify-content:flex-end;">
    <button onclick="document.getElementById('noxPickerOverlay').remove()" style="padding:10px 22px;border:2px solid #e1e8ed;border-radius:8px;background:#f0f4f8;font-weight:600;cursor:pointer;">Annulla</button>
    <button onclick="noxPickerConfirm('${expId}','${dsId}')" style="padding:10px 22px;border:none;border-radius:8px;background:linear-gradient(135deg,#667eea,#764ba2);color:white;font-weight:700;cursor:pointer;">✓ Applica</button>
  </div>
</div>`;
    document.body.appendChild(overlay);
    document.getElementById('noxPickX').value=xCurr;
    document.getElementById('noxPickY').value=yCurr;
    const updatePreview=()=>{
        const xi=parseInt(document.getElementById('noxPickX').value)||0;
        const yi=parseInt(document.getElementById('noxPickY').value)||0;
        const xs=sigs[xi], ys=sigs[yi];
        document.getElementById('noxPickPreview').textContent=
            xs&&ys?`X: ${xs.data.length} punti · Y: ${ys.data.length} punti → ${Math.min(xs.data.length,ys.data.length)} coppie`:'';
    };
    document.getElementById('noxPickX').addEventListener('change',updatePreview);
    document.getElementById('noxPickY').addEventListener('change',updatePreview);
    updatePreview();
}
function noxPickerConfirm(expId, dsId){
    const xi=parseInt(document.getElementById('noxPickX').value)||0;
    const yi=parseInt(document.getElementById('noxPickY').value)||0;
    document.getElementById('noxPickerOverlay').remove();
    applyNOXSignals(expId, dsId, xi, yi);
}
function rechoseNOXSignals(expId, dsId){
    showNOXSignalPicker(expId, dsId);
}

// ── Modal UI for NOX multi-run picker ─────────────────────────────────────
function showNOXRunsPicker(expId, dsId, runs, fileName){
    const old=document.getElementById('noxRunsPickerOverlay'); if(old) old.remove();
    const baseName=fileName.replace(/\.nox$/i,'');
    const runsHtml=runs.map((sigs,i)=>{
        const ptCount=sigs[0].data.length;
        const sigNames=sigs.map(s=>s.name).join(', ');
        return '<label style="display:flex;align-items:flex-start;gap:10px;padding:10px 12px;border:2px solid #e0e7ff;border-radius:10px;cursor:pointer;background:#f8f9ff;" onmouseenter="this.style.background=\'#eef2ff\';this.style.borderColor=\'#667eea\'" onmouseleave="this.style.background=\'#f8f9ff\';this.style.borderColor=\'#e0e7ff\'">'+
            '<input type="checkbox" id="noxRun'+i+'" checked style="margin-top:3px;accent-color:#667eea;width:16px;height:16px;">'+
            '<div><div style="font-weight:700;color:#374151;font-size:0.95rem;">Run '+(i+1)+' — '+ptCount+' punti</div>'+
            '<div style="font-size:0.82rem;color:#667eea;margin-top:2px;">'+sigNames+'</div></div></label>';
    }).join('');
    const overlay=document.createElement('div');
    overlay.id='noxRunsPickerOverlay';
    overlay.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.55);z-index:9999;display:flex;align-items:center;justify-content:center;';
    const selectAll='(()=>{for(let i=0;i<'+runs.length+';i++)document.getElementById("noxRun"+i).checked=true;})()';
    const deselectAll='(()=>{for(let i=0;i<'+runs.length+';i++)document.getElementById("noxRun"+i).checked=false;})()';
    overlay.innerHTML=
        '<div style="background:white;border-radius:16px;padding:36px 32px;max-width:500px;width:90%;box-shadow:0 20px 60px rgba(0,0,0,0.25);max-height:80vh;overflow-y:auto;">'+
        '<h3 style="color:#667eea;margin-bottom:8px;font-size:1.3rem;">📊 Multiple runs detected in NOX file</h3>'+
        '<p style="color:#666;font-size:0.9rem;margin-bottom:20px;">File <strong>'+baseName+'</strong> contains <strong>'+runs.length+' runs</strong>. Select which ones to add as separate datasets.</p>'+
        '<div style="display:flex;flex-direction:column;gap:10px;margin-bottom:20px;">'+runsHtml+'</div>'+
        '<div style="display:flex;gap:10px;margin-bottom:20px;flex-wrap:wrap;">'+
        '<button onclick="'+selectAll+'" style="padding:6px 14px;border:1px solid #c7d2fe;border-radius:7px;background:#eef2ff;font-size:0.85rem;cursor:pointer;color:#4f46e5;">✓ Seleziona tutti</button>'+
        '<button onclick="'+deselectAll+'" style="padding:6px 14px;border:1px solid #e1e8ed;border-radius:7px;background:#f0f4f8;font-size:0.85rem;cursor:pointer;color:#666;">✗ Deseleziona tutti</button>'+
        '</div><div style="display:flex;gap:12px;justify-content:flex-end;">'+
        '<button onclick="document.getElementById(\'noxRunsPickerOverlay\').remove()" style="padding:10px 22px;border:2px solid #e1e8ed;border-radius:8px;background:#f0f4f8;font-weight:600;cursor:pointer;">Annulla</button>'+
        '<button onclick="noxRunsPickerConfirm(\''+expId+'\'\,\''+dsId+'\','+runs.length+')" style="padding:10px 22px;border:none;border-radius:8px;background:linear-gradient(135deg,#667eea,#764ba2);color:white;font-weight:700;cursor:pointer;">➕ Add selected</button>'+
        '</div></div>';
    document.body.appendChild(overlay);
    overlay._noxRuns=runs;
    overlay._baseName=baseName;
}

function noxRunsPickerConfirm(expId, dsId, runCount){
    const overlay=document.getElementById('noxRunsPickerOverlay');
    const runs=overlay._noxRuns;
    const baseName=overlay._baseName;
    const selected=[];
    for(let i=0;i<runCount;i++){ if(document.getElementById('noxRun'+i).checked) selected.push(i); }
    overlay.remove();
    if(selected.length===0){alert('No runs selected.');return;}
    addRunsAsDatasets(expId, dsId, runs, selected, baseName);
}

// A run is a cyclic voltammetry (Current vs Potential) if it contains
// sia un segnale di potenziale/tensione sia un segnale di corrente.
function noxRunIsCV(sigs){
    if(!sigs||sigs.length<2) return false;
    const names=sigs.map(s=>(s.name||'').toLowerCase());
    const hasPotential=names.some(n=>n.includes('potential')||n.includes('voltage'));
    const hasCurrent=names.some(n=>n.includes('current')||n.includes('courant'));
    return hasPotential&&hasCurrent;
}

function addRunsAsDatasets(expId, dsId, runs, selectedIndices, baseName){
    const exp=experiments.find(e=>e.id===expId); if(!exp) return;
    if(!exp.instrumentDatasets) exp.instrumentDatasets=[];

    function applyRunToDs(ds, sigs){
        function bestIdx(kw){ return sigs.findIndex(s=>kw.some(k=>s.name.toLowerCase().includes(k))); }
        let xIdx=bestIdx(['potential','voltage']); if(xIdx<0) xIdx=bestIdx(['frequency']); if(xIdx<0) xIdx=bestIdx(['time']); if(xIdx<0) xIdx=0;
        let yIdx=bestIdx(['current','courant']); if(yIdx<0) yIdx=bestIdx(["z'","z_real","h_real","zreal"]); if(yIdx<0) yIdx=xIdx===0?1:0;
        if(xIdx===yIdx) yIdx=xIdx===0?Math.min(1,sigs.length-1):0;
        xIdx=Math.max(0,Math.min(xIdx,sigs.length-1));
        yIdx=Math.max(0,Math.min(yIdx,sigs.length-1));
        const xSig=sigs[xIdx], ySig=sigs[yIdx];
        const len=Math.min(xSig.data.length,ySig.data.length);
        let lastNonZero=len-1,trailingZeros=0;
        for(let i=len-1;i>=0;i--){ if(xSig.data[i]===0&&ySig.data[i]===0){trailingZeros++;}else{lastNonZero=i;break;} }
        const cutAt=trailingZeros>5?lastNonZero:len-1;
        const rows=[];
        for(let i=0;i<=cutAt;i++) rows.push([xSig.data[i],ySig.data[i]]);
        ds.noxAllSignals=sigs.map(s=>({name:s.name,data:s.data}));
        ds.noxSignalCount=sigs.length;
        ds.sourceFormat='NOX';
        ds.noxXIdx=xIdx; ds.noxYIdx=yIdx;
        ds.data=rows;
        ds.headers=[xSig.name,ySig.name];
        ds.xLabel=xSig.name; ds.yLabel=ySig.name;
        if(!ds.chartType||ds.chartType==='line') ds.chartType='scatter';
        ds.showLine=true;
    }

    const palette=['#667eea','#f093fb','#4fd1c5','#fc8181','#f6ad55','#68d391','#76e4f7','#b794f4'];
    const multiLabel=selectedIndices.length>1;
    selectedIndices.forEach((runIdx,si)=>{
        const sigs=runs[runIdx];
        const runLabel=multiLabel?' — Run '+(runIdx+1):'';
        if(si===0){
            const ds=(exp.instrumentDatasets||[]).find(d=>d.id===dsId);
            if(ds){
                if(!ds.name||ds.name===baseName||ds.name==='New Dataset') ds.name=baseName+runLabel;
                ds.color=palette[si%palette.length];
                applyRunToDs(ds,sigs);
            }
        } else {
            const newDs={id:(Date.now()+si).toString(),name:baseName+runLabel,chartType:'scatter',showLine:true,xLabel:'X',yLabel:'Y',color:palette[si%palette.length],notes:'',data:[]};
            exp.instrumentDatasets.push(newDs);
            applyRunToDs(newDs,sigs);
        }
    });
    saveToLocalStorage();
    renderInstrumentSection(expId);
}

// ── Parser binario .NET BinaryFormatter (formato reale NOVA .nox) ─────────
// I double sono separati dal marker [0x08, 0x06]. Ogni array inizia con un
// valore subnormale (garbage header di NOVA) poi i dati reali.
function parseNOXBinary(buffer){
    const data = new Uint8Array(buffer);
    const view = new DataView(buffer);
    const SEP0=0x08, SEP1=0x06;

    // Estrae l'array di double a partire da startPos, separati da [0x08,0x06]
    function extractArray(startPos){
        const vals=[];
        let pos=startPos;
        while(pos+8<=data.length){
            const v=view.getFloat64(pos,true);
            if(!isFinite(v)) break;
            vals.push(v);
            const nxt=pos+8;
            if(nxt+1<data.length && data[nxt]===SEP0 && data[nxt+1]===SEP1){
                pos=nxt+2;
            } else {
                break;
            }
        }
        return vals;
    }

    // Fast approach: find all 0x08 0x06 markers in the file (~1800 occurrences
    // instead of 1.4M byte-by-byte iterations), then work backwards to find
    // the start of each array. This avoids blocking the browser.
    const visited = new Set();
    const arrays = [];

    for(let i=0; i<data.length-9; i++){
        if(data[i]!==SEP0 || data[i+1]!==SEP1) continue;
        // The double PRECEDING this separator starts at i-8
        const dStart = i - 8;
        if(dStart < 0) continue;
        // If dStart is already in a found array, skip
        if(visited.has(dStart)) continue;
        // Check there is NO separator at dStart-2 (otherwise we are mid-array)
        if(dStart >= 2 && data[dStart-2]===SEP0 && data[dStart-1]===SEP1) continue;

        // Verify the value at dStart is a finite double
        const v0 = view.getFloat64(dStart, true);
        if(!isFinite(v0)) continue;

        // Estrai l'array completo da dStart
        const raw = extractArray(dStart);
        if(raw.length < 5) continue;

        // Filtra il primo elemento se subnormale (garbage header tipico di NOVA)
        const clean = (raw[0]!==0 && Math.abs(raw[0])<1e-300) ? raw.slice(1) : raw;
        if(clean.length < 5) continue;

        arrays.push({pos:dStart, clean});

        // Marca tutte le posizioni di questo array come visitate
        let p = dStart;
        for(let k=0; k<raw.length; k++){ visited.add(p); p+=10; }
    }

    if(arrays.length < 2) return null;

    // Identifica l'array delle frequenze: valori positivi, monotoni, span >1 decade
    function isFreqArray(vals){
        if(!vals.every(v=>v>0)) return false;
        if(Math.max(...vals)/Math.min(...vals) < 10) return false;
        let dec=0, inc=0;
        for(let i=0;i<vals.length-1;i++){ if(vals[i+1]<vals[i])dec++; else inc++; }
        return dec>vals.length*0.75 || inc>vals.length*0.75;
    }

    const freqIdx = arrays.findIndex(a=>isFreqArray(a.clean));
    if(freqIdx < 0) return null;

    const N = arrays[freqIdx].clean.length;
    const sameLen = arrays.slice(freqIdx).filter(a=>a.clean.length===N);

    // Nomi standard NOVA EIS nell'ordine di apparizione nel file
    const NAMES=['Frequency (Hz)',"Z\u2019 / \u03a9 (H_Real)","Z\u2019\u2019 / \u03a9 (H_Imaginary)",'|Z| / \u03a9 (H_Modulus)',"Phase / \u00b0 (H_Phase)"];
    return sameLen.slice(0,NAMES.length).map((arr,i)=>({name:NAMES[i]||'Signal_'+(i+1),data:arr.clean}));
}

// ── Parser for CV/GC/other NOVA experiments (marker 0x3e000006) ──────────
// These files use packed double arrays (no 0806 separator).
// Ogni array è preceduto dal marker 3e 00 00 06. I valori dopo il marker
// sono i dati reali; si fermano al primo valore subnormale o non finito.
function parseNOXPacked(buffer){
    const data = new Uint8Array(buffer);
    const view = new DataView(buffer);

    // Cerca il marker 3e 00 00 06
    const M0=0x3e, M1=0x00, M2=0x00, M3=0x06;
    const markerPositions = [];
    for(let i=0; i<data.length-4; i++){
        if(data[i]===M0 && data[i+1]===M1 && data[i+2]===M2 && data[i+3]===M3){
            markerPositions.push(i);
        }
    }
    if(markerPositions.length < 2) return null;

    // Legge i double packed dopo ogni marker fino al primo valore non valido
    function readFromMarker(markerPos){
        const vals = [];
        let pos = markerPos + 4; // salta il marker
        let zeroCount = 0;
        while(pos + 8 <= data.length){
            const v = view.getFloat64(pos, true);
            if(!isFinite(v) || Math.abs(v) > 1e8) break;
            if(v !== 0 && Math.abs(v) < 1e-100) break; // subnormale = garbage
            if(v === 0){ zeroCount++; if(zeroCount > 3) break; }
            else zeroCount = 0;
            vals.push(v);
            pos += 8;
        }
        return vals;
    }

    const signals = markerPositions.map(p => ({ pos: p, data: readFromMarker(p) }))
                                    .filter(s => s.data.length >= 10);
    if(signals.length < 2) return null;

    // Identify signals via electrochemical heuristics
    function signalInfo(vals){
        const mn = Math.min(...vals), mx = Math.max(...vals);
        const span = mx - mn;
        let signChg = 0, inc = 0;
        for(let i=0;i<vals.length-1;i++){
            if((vals[i]>0) !== (vals[i+1]>0)) signChg++;
            if(vals[i+1] > vals[i]) inc++;
        }
        return { mn, mx, span, signChg, inc, monoInc: inc > vals.length*0.85 };
    }

    const tagged = signals.map(s => {
        const info = signalInfo(s.data);
        let name = 'Signal';
        // Tempo: monotono crescente, tutto positivo o quasi
        if(info.monoInc && info.mn >= -0.01) name = 'Time (s)';
        // Potenziale: oscillante, span > 0.1 V, valori in ±10 V
        else if(info.signChg >= 3 && info.span > 0.1 && Math.abs(info.mn) < 10 && Math.abs(info.mx) < 10) name = 'WE(1).Potential (V)';
        // Corrente: oscillante, valori piccoli in A (< 1 A)
        else if(info.signChg >= 2 && info.span < 1 && Math.abs(info.mn) < 1 && Math.abs(info.mx) < 1) name = 'WE(1).Current (A)';
        return { name, data: s.data };
    });

    // Deduplicate names (if 2 arrays are identified as Potential, keep the longest)
    const seen = {};
    const deduped = [];
    for(const s of tagged){
        if(s.name === 'Signal'){ deduped.push(s); continue; }
        if(!seen[s.name]){ seen[s.name] = s; deduped.push(s); }
        else if(s.data.length > seen[s.name].data.length){
            const idx = deduped.indexOf(seen[s.name]);
            deduped[idx] = s;
            seen[s.name] = s;
        }
    }

    return deduped.filter(s => s.data.length >= 10);
}


function parseNOXText(text){
    text=text.replace(/^\uFEFF/,'').trim();
    const parser=new DOMParser();
    let doc=parser.parseFromString(text,'application/xml');
    const hasXmlError=!!doc.querySelector('parsererror');
    if(hasXmlError) doc=parser.parseFromString(text,'text/html');
    const signals=[];
    const signalEls=doc.querySelectorAll('Signal');
    if(signalEls.length>0){
        signalEls.forEach(sig=>{
            const name=(sig.getAttribute('SignalName')||sig.getAttribute('Name')||'Signal').trim();
            const dbEls=sig.querySelectorAll('db');
            const values=[];
            dbEls.forEach(db=>{const v=parseFloat(db.textContent.trim().replace(',','.'));if(!isNaN(v))values.push(v);});
            if(values.length===0) sig.textContent.trim().split(/[\r\n,;\t ]+/).forEach(t=>{const v=parseFloat(t.replace(',','.'));if(!isNaN(v))values.push(v);});
            if(values.length>0) signals.push({name,data:values});
        });
        if(signals.length>=2) return signals;
    }
    const rows=doc.querySelectorAll('DataPoint,Row,DataRow,record,Measurement,Point');
    if(rows.length>0){
        const numAttrs=Array.from(rows[0].attributes).map(a=>a.name).filter(a=>!isNaN(parseFloat(rows[0].getAttribute(a).replace(',','.'))));
        numAttrs.forEach(attr=>{
            const vals=[];
            rows.forEach(r=>{const v=parseFloat((r.getAttribute(attr)||''). replace(',','.'));if(!isNaN(v))vals.push(v);});
            if(vals.length>0) signals.push({name:attr,data:vals});
        });
        if(signals.length>=2) return signals;
    }
    return parseNOXFallback(text);
}

// ── Fallback CSV/TSV ──────────────────────────────────────────────────────
function parseNOXFallback(text){
    const lines=text.split(/\r?\n/).map(l=>l.trim()).filter(l=>l!=='');
    if(lines.length<2) return null;
    let startIdx=-1;
    for(let i=0;i<Math.min(lines.length,30);i++){
        const parts=lines[i].split(/[,;\t]+/);
        if(parts.length>=2&&!isNaN(parseFloat(parts[0].replace(',','.')))&&!isNaN(parseFloat(parts[1].replace(',','.')))){ startIdx=i; break; }
    }
    if(startIdx<0) return null;
    const sample=lines[startIdx];
    const delim=sample.includes('\t')?'\t':sample.includes(';')?';':',';
    let colNames=[];
    if(startIdx>0) colNames=lines[startIdx-1].split(delim).map(h=>h.replace(/^"|"$/g,'').trim());
    const ncols=lines[startIdx].split(delim).length;
    const colData=Array.from({length:ncols},()=>[]);
    for(let i=startIdx;i<lines.length;i++){
        const parts=lines[i].split(delim).map(v=>v.replace(/^"|"$/g,'').trim());
        let allNum=true;
        const nums=parts.map(v=>{const n=parseFloat(v.replace(',','.'));if(isNaN(n))allNum=false;return n;});
        if(allNum&&nums.length===ncols) nums.forEach((v,ci)=>colData[ci].push(v));
    }
    const result=colData.map((d,i)=>({name:colNames[i]||('Col'+(i+1)),data:d})).filter(s=>s.data.length>=2);
    return result.length>=2?result:null;
}


function getDownsampled(data, maxPts){
    if(data.length<=maxPts) return data;
    const step=Math.ceil(data.length/maxPts);
    return data.filter((_,i)=>i%step===0);
}

// LTTB - Largest-Triangle-Three-Buckets: preserva la forma visiva per curve y=f(x)
// Do NOT use for CV/EIS where X is not monotone (parametric curve)
function lttbDownsample(data, threshold){
    const n = data.length;
    if(n <= threshold) return data;
    const sampled = [];
    sampled.push(data[0]);
    const bucketSize = (n - 2) / (threshold - 2);
    let a = 0;
    for(let i = 0; i < threshold - 2; i++){
        const nextBucketStart = Math.floor((i + 1) * bucketSize) + 1;
        const nextBucketEnd   = Math.min(Math.floor((i + 2) * bucketSize) + 1, n);
        let avgX = 0, avgY = 0, avgCount = 0;
        for(let j = nextBucketStart; j < nextBucketEnd; j++){
            avgX += data[j][0]; avgY += data[j][1]; avgCount++;
        }
        avgX /= avgCount; avgY /= avgCount;
        const bucketStart = Math.floor(i * bucketSize) + 1;
        const bucketEnd   = Math.min(Math.floor((i + 1) * bucketSize) + 1, n);
        const ax = data[a][0], ay = data[a][1];
        let maxArea = -1, maxIdx = bucketStart;
        for(let j = bucketStart; j < bucketEnd; j++){
            const area = Math.abs((ax - avgX) * (data[j][1] - ay) - (ax - data[j][0]) * (avgY - ay));
            if(area > maxArea){ maxArea = area; maxIdx = j; }
        }
        sampled.push(data[maxIdx]);
        a = maxIdx;
    }
    sampled.push(data[n-1]);
    return sampled;
}

// Check if X is monotone (time-series) or oscillating (CV/EIS parametric)
function isMonotoneX(data){
    if(data.length < 10) return true;
    let dec = 0;
    for(let i = 0; i < data.length - 1; i++) if(data[i+1][0] < data[i][0]) dec++;
    return dec / (data.length - 1) < 0.05; // meno del 5% decrescente
}

function smartDownsample(data, maxPts){
    if(data.length <= maxPts) return data;
    // Per curve parametriche (CV, EIS): downsampling uniforme per non distorcere i loop
    // Per time-series (x monotono): LTTB per preservare i picchi
    if(isMonotoneX(data)) return lttbDownsample(data, maxPts);
    return getDownsampled(data, maxPts);
}
function renderInstrumentChart(expId, dsId, pointSize){
    const exp=experiments.find(e=>e.id===expId);if(!exp)return;
    const ds=(exp.instrumentDatasets||[]).find(d=>d.id===dsId);if(!ds||!ds.data||ds.data.length===0)return;
    const canvasId=`chart-canvas-${dsId}`;
    const canvas=document.getElementById(canvasId);if(!canvas)return;
    // Forza dimensioni esplicite sul canvas in modo che Chart.js possa leggere l'altezza
    canvas.style.width='100%';
    canvas.style.height='100%';
    // Destroy existing chart
    const existing=Chart.getChart(canvasId);if(existing)existing.destroy();
    const pts=smartDownsample(ds.data,10000);
    const isScatter=ds.chartType==='scatter';
    const ps = (pointSize !== undefined) ? pointSize : (ds.pointSize !== undefined ? ds.pointSize : (isScatter ? 4 : (pts.length>500?0:2)));
    // Funzione per formattare i tick in modo leggibile (max 4 cifre significative)
    const fmtTick=v=>{
        if(v===0) return '0';
        const a=Math.abs(v);
        if(a>=1000) return v.toExponential(2);
        if(a>=0.01) return parseFloat(v.toPrecision(4)).toString();
        return v.toExponential(2);
    };
    const chartData={
        labels:pts.map(r=>r[0]),
        datasets:[{
            label:ds.yLabel||'Y',
            data:pts.map(r=>({x:r[0],y:r[1]})),
            borderColor:ds.color||'#667eea',
            backgroundColor:(ds.color||'#667eea')+(isScatter?'cc':'22'),
            borderWidth:isScatter?(ds.showLine?1.5:0):1.5,
            showLine:ds.showLine||false,
            pointRadius:ps,
            pointHoverRadius:Math.max(ps+2,6),
            tension:0.1,
            fill:ds.chartType==='area',
        }]
    };
    const chart = new Chart(canvas,{
        type:isScatter?'scatter':(ds.chartType==='bar'?'bar':'line'),
        data:chartData,
        options:{
            responsive:true,
            maintainAspectRatio:false,
            animation:{duration:300},
            plugins:{
                legend:{display:true,labels:{boxWidth:12,font:{size:11}}},
                tooltip:{
                    callbacks:{
                        label:ctx=>`(${ctx.parsed.x.toPrecision(5)}, ${ctx.parsed.y.toPrecision(5)})`
                    }
                }
            },
            scales:{
                x:{title:{display:true,text:ds.xLabel||'X',font:{size:11}},ticks:{maxTicksLimit:10,font:{size:10},callback:fmtTick}},
                y:{title:{display:true,text:ds.yLabel||'Y',font:{size:11}},ticks:{font:{size:10},callback:fmtTick}}
            }
        }
    });
    return chart;
}
function renderInstrumentSection(expId){
    var container=document.getElementById('instrument-section-'+expId);
    if(!container)return;
    var exp=experiments.find(function(e){return e.id===expId;});
    if(!exp)return;
    var datasets=exp.instrumentDatasets||[];
    if(datasets.length===0){
        container.innerHTML='<p style="color:#aaa;font-size:0.9rem;padding:8px 0;">No datasets yet. Click &quot;+ Add Dataset&quot; to upload a CSV or NOX file.</p>';
        return;
    }
    var html='';
    for(var di=0;di<datasets.length;di++){
        var ds=datasets[di];
        var hasData=ds.data&&ds.data.length>0;
        var safeExpId=expId.replace(/'/g,"\\'");
        var safeDsId=ds.id.replace(/'/g,"\\'");
        var safeName=(ds.name||'').replace(/</g,'&lt;').replace(/>/g,'&gt;');
        var safeNotes=(ds.notes||'').replace(/</g,'&lt;').replace(/>/g,'&gt;');
        var safeColor=ds.color||'#667eea';
        var chartType=ds.chartType||'line';

        var badges='';
        if(hasData){
            badges+='<span style="background:#eef2ff;padding:3px 10px;border-radius:20px;">&#128202; '+ds.data.length.toLocaleString()+' points</span> ';
            badges+='<span style="background:#eef2ff;padding:3px 10px;border-radius:20px;">X: '+(ds.xLabel||'&mdash;')+'</span> ';
            badges+='<span style="background:#eef2ff;padding:3px 10px;border-radius:20px;">Y: '+(ds.yLabel||'&mdash;')+'</span> ';
            if(ds.sourceFormat==='NOX') badges+='<span style="background:#f0fdf4;color:#166534;border:1px solid #bbf7d0;padding:3px 10px;border-radius:20px;">&#128229; NOX</span> ';
            if(ds.sourceFormat==='NDA') badges+='<span style="background:#eff6ff;color:#1e40af;border:1px solid #93c5fd;padding:3px 10px;border-radius:20px;">&#128229; '+(ds.sourceVendor||'EC-Lab')+'</span> ';
            if(ds.noxSignalCount>2) badges+='<span style="background:#fef3c7;color:#92400e;padding:3px 10px;border-radius:20px;" title="The file contains more signals: click &quot;Change signals&quot; to select them">&#128268; '+ds.noxSignalCount+' available signals</span> ';
            if(ds.data.length>10000) badges+='<span style="background:#fef9c3;padding:3px 10px;border-radius:20px;color:#92400e;">&#9889; Downsampled to 10000 pts</span>';
        }
        var chartArea=hasData
            ?('<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;font-size:0.82rem;color:#667eea;">'+badges+'</div>'
            +'<div style="height:280px;position:relative;cursor:zoom-in;" ondblclick="openChartZoom(\''+safeExpId+'\',\''+safeDsId+'\')"><canvas id="chart-canvas-'+ds.id+'"></canvas></div>'
            +'<div class="chart-dblclick-hint" style="display:flex;align-items:center;justify-content:space-between;">⤢ Double-click to zoom<button type="button" class="btn btn-secondary btn-small" style="font-size:0.78rem;padding:3px 10px;" onclick="openChart3D(\''+safeExpId+'\',\''+safeDsId+'\')">&#127759; 3D</button></div>'
            +'<div class="point-size-row"><label>⬤ Points:</label><input type="range" min="0" max="12" step="1" value="'+(ds.pointSize!==undefined?ds.pointSize:(ds.chartType==='scatter'?4:2))+'" oninput="changePointSize(\''+safeExpId+'\',\''+safeDsId+'\',+this.value);this.nextElementSibling.textContent=this.value"><span>'+(ds.pointSize!==undefined?ds.pointSize:(ds.chartType==='scatter'?4:2))+'</span></div>'
            +'<div style="margin-top:10px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;font-size:0.85rem;color:#555;"><label>X label:</label><input type="text" value="'+(ds.xLabel||'')+'" placeholder="X axis" oninput="updateInstrumentField(\''+safeExpId+'\',\''+safeDsId+'\',\'xLabel\',this.value)" style="flex:1;min-width:80px;padding:5px 8px;border:2px solid #e1e8ed;border-radius:6px;font-size:0.83rem;"><label>Y label:</label><input type="text" value="'+(ds.yLabel||'')+'" placeholder="Y axis" oninput="updateInstrumentField(\''+safeExpId+'\',\''+safeDsId+'\',\'yLabel\',this.value)" style="flex:1;min-width:80px;padding:5px 8px;border:2px solid #e1e8ed;border-radius:6px;font-size:0.83rem;"></div>')
            :'<div style="text-align:center;padding:30px;color:#aaa;border:2px dashed #e1e8ed;border-radius:8px;font-size:0.9rem;">&#128194; No data &mdash; click &quot;Load CSV / NOX / NDA&quot; to upload.<br><span style="font-size:0.78rem;margin-top:6px;display:block;">CSV · Metrohm NOVA .nox · EC-Lab .nda/.mpt/.mpr</span></div>';

        var lineOpt=chartType==='line'?' selected':'';
        var scatOpt=chartType==='scatter'?' selected':'';
        var barOpt=chartType==='bar'?' selected':'';
        var areaOpt=chartType==='area'?' selected':'';

        html+='<div style="background:white;border:2px solid #e1e8ed;border-radius:12px;padding:16px;margin-bottom:16px;">';
        html+='<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:12px;">';
        html+='<input type="text" value="'+safeName+'" placeholder="Dataset name" oninput="updateInstrumentField(\''+safeExpId+'\',\''+safeDsId+'\',\'name\',this.value)" style="flex:1;min-width:140px;padding:7px 10px;border:2px solid #e1e8ed;border-radius:7px;font-size:0.92rem;font-weight:700;color:#374151;">';
        html+='<select onchange="updateInstrumentField(\''+safeExpId+'\',\''+safeDsId+'\',\'chartType\',this.value)" style="padding:7px 10px;border:2px solid #e1e8ed;border-radius:7px;font-size:0.88rem;">';
        html+='<option value="line"'+lineOpt+'>Line</option>';
        html+='<option value="scatter"'+scatOpt+'>Scatter</option>';
        html+='<option value="bar"'+barOpt+'>Bar</option>';
        html+='<option value="area"'+areaOpt+'>Area</option>';
        html+='</select>';
        html+='<input type="color" value="'+safeColor+'" title="Chart color" onchange="updateInstrumentField(\''+safeExpId+'\',\''+safeDsId+'\',\'color\',this.value)" style="width:36px;height:36px;padding:2px;border:2px solid #e1e8ed;border-radius:7px;cursor:pointer;">';
        html+='<label class="btn btn-secondary btn-small" style="cursor:pointer;margin:0;">&#128194; Load CSV / NOX / NDA';
        html+='<input type="file" accept=".csv,.txt,.tsv,.nox,.nda,.mpt,.mpr" style="display:none" onchange="handleInstrumentUpload(\''+safeExpId+'\',\''+safeDsId+'\',this)"></label>';
        html+='<button type="button" class="btn btn-danger btn-small" onclick="removeInstrumentDataset(\''+safeExpId+'\',\''+safeDsId+'\')">Remove</button>';
        if((ds.sourceFormat==='NOX'||ds.sourceFormat==='NDA')&&ds.noxSignalCount>2){
            html+='<button type="button" class="btn btn-secondary btn-small" onclick="rechoseNOXSignals(\''+safeExpId+'\',\''+safeDsId+'\')">&#128268; Change signals</button>';
        }
        html+='</div>';
        html+=chartArea;
        html+='<div style="margin-top:10px;"><input type="text" value="'+safeNotes+'" placeholder="Notes (e.g. scan rate, sample ID, instrument...)" oninput="updateInstrumentField(\''+safeExpId+'\',\''+safeDsId+'\',\'notes\',this.value)" style="width:100%;padding:7px 10px;border:2px solid #e1e8ed;border-radius:7px;font-size:0.85rem;color:#555;"></div>';
        html+='</div>';
    }
    container.innerHTML=html;
    // Cattura il riferimento diretto al container nella closure del timeout,
    // so the chart is drawn even if the container id changes afterwards
    // (es. in refreshInstrumentSectionForm che rinomina temporaneamente l'id).
    var capturedContainer=container;
    setTimeout(function(){
        for(var di=0;di<datasets.length;di++){
            var ds=datasets[di];
            if(ds.data&&ds.data.length>0){
                var canvas=capturedContainer.querySelector('#chart-canvas-'+ds.id);
                if(canvas) renderInstrumentChart(expId,ds.id);
            }
        }
    },50);
}

function addInstrumentDatasetForm(){
    if(!currentExperimentId)return;
    addInstrumentDataset(currentExperimentId);
    refreshInstrumentSectionForm();
}
function refreshInstrumentSectionForm(){
    const container=document.getElementById('instrumentSectionForm');
    const btn=document.getElementById('addDatasetBtn');
    if(!currentExperimentId){
        if(container)container.innerHTML='<p style="color:#aaa;font-size:0.9rem;padding:8px 0;">Save the experiment first, then re-open it to add instrument datasets.</p>';
        if(btn)btn.style.display='none';
        return;
    }
    if(btn)btn.style.display='';
    if(container){
        // Rinomina il container con l'id reale, esegui il render (che include un setTimeout
        // per i chart), poi aspetta che il setTimeout sia scattato prima di rinominare di nuovo.
        container.id=`instrument-section-${currentExperimentId}`;
        renderInstrumentSection(currentExperimentId);
        // Ripristina l'id DOPO che il setTimeout interno (50ms) ha renderizzato i chart
        setTimeout(function(){ container.id='instrumentSectionForm'; }, 150);
    }
}

// ════════════════════════════════════════════════════════════
//  INITIAL ASSUMPTIONS (global, not per-phase)
// ════════════════════════════════════════════════════════════
function renderInitialAssumptions(){
    // Nothing to render - it's a simple textarea with id expInitialAssumptions
}

function renderInstrumentViewCharts(exp){
    const ivContainer=document.getElementById(`instrument-section-view-${exp.id}`);
    if(!ivContainer)return;
    const datasets=exp.instrumentDatasets||[];
    if(!datasets.length){ivContainer.innerHTML='';return;}
    ivContainer.innerHTML=datasets.map(ds=>{
        const hasData=ds.data&&ds.data.length>0;
        return`<div style="background:white;border:2px solid #e1e8ed;border-radius:12px;padding:16px;margin-bottom:16px;">
<div style="display:flex;gap:10px;align-items:center;margin-bottom:10px;flex-wrap:wrap;">
<strong style="color:#374151;">${ds.name||'Dataset'}</strong>
<span style="background:#eef2ff;color:#667eea;padding:2px 10px;border-radius:20px;font-size:0.8rem;">${ds.chartType||'line'}</span>
${hasData?`<span style="background:#eef2ff;color:#667eea;padding:2px 10px;border-radius:20px;font-size:0.8rem;">📊 ${ds.data.length.toLocaleString()} pts</span>`:''}
${ds.notes?`<span style="color:#888;font-size:0.82rem;font-style:italic;">${ds.notes}</span>`:''}
</div>
${hasData?`<div style="height:260px;position:relative;cursor:zoom-in;" ondblclick="openChartZoom('${exp.id}','${ds.id}')"><canvas id="view-chart-${ds.id}"></canvas></div><div class="chart-dblclick-hint" style="display:flex;align-items:center;justify-content:space-between;">⤢ Double-click to zoom<button type="button" class="btn btn-secondary btn-small" style="font-size:0.78rem;padding:3px 10px;" onclick="openChart3D('${exp.id}','${ds.id}')">&#127759; 3D</button></div>`:`<div style="text-align:center;padding:20px;color:#aaa;border:2px dashed #e1e8ed;border-radius:8px;">No data</div>`}
</div>`;
    }).join('');
    datasets.forEach(ds=>{
        if(!ds.data||!ds.data.length)return;
        const canvas=document.getElementById(`view-chart-${ds.id}`);
        if(!canvas)return;
        canvas.style.width='100%';
        canvas.style.height='100%';
        const ex=Chart.getChart(canvas);if(ex)ex.destroy();
        const pts=smartDownsample(ds.data,10000);
        const isScatter=ds.chartType==='scatter';
        const ps = ds.pointSize !== undefined ? ds.pointSize : (isScatter ? 4 : (pts.length>500?0:2));
        const fmtTick=v=>{
            if(v===0) return '0';
            const a=Math.abs(v);
            if(a>=1000) return v.toExponential(2);
            if(a>=0.01) return parseFloat(v.toPrecision(4)).toString();
            return v.toExponential(2);
        };
        new Chart(canvas,{
            type:isScatter?'scatter':(ds.chartType==='bar'?'bar':'line'),
            data:{
                labels:pts.map(r=>r[0]),
                datasets:[{
                    label:ds.yLabel||'Y',
                    data:pts.map(r=>({x:r[0],y:r[1]})),
                    borderColor:ds.color||'#667eea',
                    backgroundColor:(ds.color||'#667eea')+(isScatter?'cc':'22'),
                    borderWidth:isScatter?(ds.showLine?1.5:0):1.5,
                    showLine:ds.showLine||false,
                    pointRadius:ps,
                    pointHoverRadius:Math.max(ps+2,6),
                    tension:0.1,
                    fill:ds.chartType==='area'
                }]
            },
            options:{
                responsive:true,maintainAspectRatio:false,animation:{duration:0},
                plugins:{
                    legend:{display:true,labels:{boxWidth:12,font:{size:11}}},
                    tooltip:{callbacks:{label:ctx=>`(${ctx.parsed.x.toPrecision(5)}, ${ctx.parsed.y.toPrecision(5)})`}}
                },
                scales:{
                    x:{title:{display:true,text:ds.xLabel||'X',font:{size:11}},ticks:{maxTicksLimit:10,font:{size:10},callback:fmtTick}},
                    y:{title:{display:true,text:ds.yLabel||'Y',font:{size:11}},ticks:{font:{size:10},callback:fmtTick}}
                }
            }
        });
    });
}

// ════════════════════════════════════════════════════════════
//  PROTECT CHEM-REF SPANS IN PROCEDURE EDITORS
// ════════════════════════════════════════════════════════════
const _editorObservers = new Map();

function protectEditorChemRefs(editorEl) {
    // Disconnect existing observer if any
    if (_editorObservers.has(editorEl)) {
        _editorObservers.get(editorEl).disconnect();
    }
    const observer = new MutationObserver(() => {
        // Find all spans with chem-ref class and ensure they stay non-editable
        editorEl.querySelectorAll('span.chem-ref').forEach(span => {
            if (span.contentEditable !== 'false') {
                span.contentEditable = 'false';
            }
            // If the span has lost its chemId data attribute but has innerHTML,
            // try to recover it from the text content (match against known chemicals)
            if (!span.dataset.chemId && span.textContent) {
                const txt = span.textContent.replace(/\s*\(.*\)$/, '').trim();
                const found = allChemicals().find(c => c.name && c.name.trim() === txt);
                if (found) span.dataset.chemId = found.id;
            }
        });
        // Also update display text for all chem-refs with valid chemId
        editorEl.querySelectorAll('span.chem-ref[data-chem-id]').forEach(span => {
    const chem = allChemicals().find(c => c.id === span.dataset.chemId);
    if (chem) {
        const newHTML = chemDisplayText(chem);
        if (span.innerHTML !== newHTML) {
            span.innerHTML = newHTML;
        }
    }
});
    });
    observer.observe(editorEl, { childList: true, subtree: true, characterData: true, attributes: true });
    _editorObservers.set(editorEl, observer);
}

function attachEditorProtection() {
    document.querySelectorAll('.procedure-editor[contenteditable="true"]').forEach(el => {
        protectEditorChemRefs(el);
    });
}

function handleEditorKeydown(e, editorEl) {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const node = sel.getRangeAt(0).startContainer;
    // Check if cursor is inside a chem-ref span
    let parent = node;
    while (parent && parent !== editorEl) {
        if (parent.classList && parent.classList.contains('chem-ref')) {
            // Move cursor out of the span
            if (e.key === 'Backspace' || e.key === 'Delete') {
                // Delete the whole span
                e.preventDefault();
                parent.remove();
                syncAllEditors();
                autoSave();
                return;
            }
            // For any other key, move cursor after the span
            // Ignore modifier shortcuts (Ctrl+X, Ctrl+C, Ctrl+V, etc.) so they work normally
            if ((e.key.length === 1 || e.key === 'Enter') && !e.ctrlKey && !e.metaKey) {
                e.preventDefault();
                const range = document.createRange();
                range.setStartAfter(parent);
                range.collapse(true);
                sel.removeAllRanges();
                sel.addRange(range);
                if (e.key !== 'Enter') {
                    document.execCommand('insertText', false, e.key);
                } else {
                    document.execCommand('insertParagraph', false);
                }
                syncAllEditors();
                autoSave();
            }
            return;
        }
        parent = parent.parentNode;
    }
}

// ── Ideas panel ──────────────────────────────────────────────────────────
let _ideas = []; // [{id, text}]
let _ideaDragSrc = null;

function _ideasKey(){ return 'labNotebookIdeas2'; }

function loadIdeas(){
    const panel = document.getElementById('ideasPanel');
    const raw = localStorage.getItem(_ideasKey());
    if(raw){
        try { _ideas = JSON.parse(raw); } catch(e){ _ideas = []; }
    } else {
        // Migrate old textarea content
        const old = localStorage.getItem('labNotebookIdeas') || '';
        _ideas = old.split(/\n/).map(t=>t.trim()).filter(t=>t).map(t=>({id:Date.now()+Math.random()+'',text:t}));
    }
    renderIdeas();
    const isOpen = localStorage.getItem('labNotebookIdeasOpen') === '1';
    if(panel) panel.style.display = isOpen ? 'block' : 'none';
}

function saveIdeas(){
    localStorage.setItem(_ideasKey(), JSON.stringify(_ideas));
}

function renderIdeas(){
    const list = document.getElementById('ideasList');
    if(!list) return;
    list.innerHTML = _ideas.map((idea, i) => `
        <li class="idea-item" data-idx="${i}" draggable="true"
            ondragstart="ideaDragStart(event,${i})"
            ondragover="ideaDragOver(event,${i})"
            ondrop="ideaDrop(event,${i})"
            ondragend="ideaDragEnd()">
            <span class="idea-drag" title="Drag to reorder">⠿</span>
            <span class="idea-bullet">•</span>
            <textarea class="idea-text" rows="1"
                placeholder="Scrivi un'idea..."
                oninput="ideaTextInput(this,${i})"
                onkeydown="ideaKeyDown(event,${i})"
            >${escHtml(idea.text)}</textarea>
            <button class="idea-del" onclick="removeIdea(${i})" title="Delete">✕</button>
        </li>`).join('');
    // Auto-resize all textareas
    list.querySelectorAll('.idea-text').forEach(autoResizeTextarea);
}

function escHtml(t){ return (t||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

function addIdea(text){
    _ideas.push({id: Date.now()+Math.random()+'', text: text||''});
    saveIdeas();
    renderIdeas();
    // Focus the new item
    const list = document.getElementById('ideasList');
    if(list){
        const tas = list.querySelectorAll('.idea-text');
        if(tas.length) tas[tas.length-1].focus();
    }
}

function removeIdea(idx){
    if(!confirm('Delete this idea? This cannot be undone.'))return;
    _ideas.splice(idx,1);
    saveIdeas();
    renderIdeas();
}

function ideaTextInput(el, idx){
    autoResizeTextarea(el);
    _ideas[idx].text = el.value;
    saveIdeas();
}

function ideaKeyDown(event, idx){
    if(event.key === 'Enter' && !event.shiftKey){
        event.preventDefault();
        // Insert new idea after current
        _ideas.splice(idx+1, 0, {id: Date.now()+Math.random()+'', text:''});
        saveIdeas();
        renderIdeas();
        // Focus newly inserted item
        const list = document.getElementById('ideasList');
        if(list){
            const items = list.querySelectorAll('.idea-text');
            if(items[idx+1]) items[idx+1].focus();
        }
    } else if(event.key === 'Backspace' && _ideas[idx].text === '' && _ideas.length > 1){
        event.preventDefault();
        _ideas.splice(idx,1);
        saveIdeas();
        renderIdeas();
        // Focus previous item
        const list = document.getElementById('ideasList');
        if(list){
            const items = list.querySelectorAll('.idea-text');
            const focusIdx = Math.max(0, idx-1);
            if(items[focusIdx]) { items[focusIdx].focus(); const len=items[focusIdx].value.length; items[focusIdx].setSelectionRange(len,len); }
        }
    }
}

function ideaDragStart(event, idx){
    _ideaDragSrc = idx;
    event.dataTransfer.effectAllowed = 'move';
    const list = document.getElementById('ideasList');
    if(list) list.querySelectorAll('.idea-item')[idx].classList.add('dragging');
}
function ideaDragOver(event, idx){
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    const list = document.getElementById('ideasList');
    if(!list) return;
    list.querySelectorAll('.idea-item').forEach((el,i)=>el.classList.toggle('drag-over', i===idx && i!==_ideaDragSrc));
}
function ideaDrop(event, idx){
    event.preventDefault();
    if(_ideaDragSrc === null || _ideaDragSrc === idx) return;
    const moved = _ideas.splice(_ideaDragSrc, 1)[0];
    _ideas.splice(idx, 0, moved);
    saveIdeas();
    renderIdeas();
    _ideaDragSrc = null;
}
function ideaDragEnd(){
    _ideaDragSrc = null;
    const list = document.getElementById('ideasList');
    if(list) list.querySelectorAll('.idea-item').forEach(el=>{ el.classList.remove('dragging','drag-over'); });
}

function toggleIdeasPanel(){
    const panel = document.getElementById('ideasPanel');
    if(!panel) return;
    const isOpen = panel.style.display !== 'none';
    panel.style.display = isOpen ? 'none' : 'block';
    localStorage.setItem('labNotebookIdeasOpen', isOpen ? '0' : '1');
    if(!isOpen && _ideas.length === 0) addIdea();
}

// ── Questions panel (globale) ────────────────────────────────────────────────
let _standaloneQuestions = [];

function _standaloneQuestionsKey(){ return 'labNotebookStandaloneQuestions'; }

function loadStandaloneQuestions(){
    const panel = document.getElementById('questionsPanel');
    const raw = localStorage.getItem(_standaloneQuestionsKey());
    if(raw){ try { _standaloneQuestions = JSON.parse(raw); } catch(e){ _standaloneQuestions = []; } }
    renderStandaloneQuestions();
    const isOpen = localStorage.getItem('labNotebookQuestionsOpen') === '1';
    if(panel) panel.style.display = isOpen ? 'block' : 'none';
}

function saveStandaloneQuestions(){
    localStorage.setItem(_standaloneQuestionsKey(), JSON.stringify(_standaloneQuestions));
}

function renderQuestionsPanel(){
    const globalContent = document.getElementById('questionsGlobalContent');
    if(globalContent){
        const withQs = (typeof experiments !== 'undefined' ? experiments : [])
            .filter(exp => exp.questions && exp.questions.length > 0);
        if(withQs.length){
            globalContent.innerHTML = `<div style="margin-bottom:12px;">
                <div style="font-size:0.82rem;font-weight:700;color:#b45309;margin-bottom:8px;text-transform:uppercase;letter-spacing:0.04em;">🔬 From Experiments</div>
                ${withQs.map(exp=>`<div style="margin-bottom:10px;">
                    <div style="font-size:0.82rem;font-weight:700;color:#92400e;margin-bottom:5px;display:flex;align-items:center;gap:6px;">
                        <span style="cursor:pointer;text-decoration:underline;color:#d97706;" onclick="viewExperiment('${exp.id}')">${escHtml(exp.title)}</span>
                    </div>
                    <ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px;">
                        ${(exp.questions||[]).map(q=>`<li style="display:flex;align-items:flex-start;gap:8px;padding:6px 10px;background:#fffbeb;border:1.5px solid #fde68a;border-radius:8px;font-size:0.88rem;color:#374151;"><span style="color:#d97706;flex-shrink:0;">•</span><span>${escHtml(q.text)}</span></li>`).join('')}
                    </ul>
                </div>`).join('')}
            </div>`;
        } else {
            globalContent.innerHTML = '<p style="color:#aaa;font-size:0.85rem;margin-bottom:10px;font-style:italic;">No questions in any experiment.</p>';
        }
    }
    renderStandaloneQuestions();
}

function renderStandaloneQuestions(){
    const list = document.getElementById('standaloneQuestionsList');
    if(!list) return;
    list.innerHTML = _standaloneQuestions.map((q, i) => `
        <li class="question-item">
            <span class="question-bullet">•</span>
            <textarea class="question-text" rows="1"
                placeholder="Write a question..."
                oninput="standaloneQuestionInput(this,${i})"
                onkeydown="standaloneQuestionKeyDown(event,${i})"
            >${escHtml(q.text)}</textarea>
            <button class="question-del" onclick="removeStandaloneQuestion(${i})" title="Delete">✕</button>
        </li>`).join('');
    list.querySelectorAll('.question-text').forEach(autoResizeTextarea);
}

function addStandaloneQuestion(text){
    _standaloneQuestions.push({id: Date.now()+Math.random()+'', text: text||''});
    saveStandaloneQuestions();
    renderStandaloneQuestions();
    const list = document.getElementById('standaloneQuestionsList');
    if(list){ const tas = list.querySelectorAll('.question-text'); if(tas.length) tas[tas.length-1].focus(); }
}

function removeStandaloneQuestion(idx){
    if(!confirm('Delete this question? This cannot be undone.'))return;
    _standaloneQuestions.splice(idx,1);
    saveStandaloneQuestions();
    renderStandaloneQuestions();
}

function standaloneQuestionInput(el, idx){
    autoResizeTextarea(el);
    _standaloneQuestions[idx].text = el.value;
    saveStandaloneQuestions();
}

function standaloneQuestionKeyDown(event, idx){
    if(event.key === 'Enter' && !event.shiftKey){
        event.preventDefault();
        _standaloneQuestions.splice(idx+1, 0, {id: Date.now()+Math.random()+'', text:''});
        saveStandaloneQuestions();
        renderStandaloneQuestions();
        const list = document.getElementById('standaloneQuestionsList');
        if(list){ const items = list.querySelectorAll('.question-text'); if(items[idx+1]) items[idx+1].focus(); }
    } else if(event.key === 'Backspace' && _standaloneQuestions[idx].text === '' && _standaloneQuestions.length > 1){
        event.preventDefault();
        _standaloneQuestions.splice(idx,1);
        saveStandaloneQuestions();
        renderStandaloneQuestions();
        const list = document.getElementById('standaloneQuestionsList');
        if(list){ const items = list.querySelectorAll('.question-text'); const fi=Math.max(0,idx-1); if(items[fi]){items[fi].focus();const len=items[fi].value.length;items[fi].setSelectionRange(len,len);} }
    }
}

function toggleQuestionsPanel(){
    const panel = document.getElementById('questionsPanel');
    if(!panel) return;
    const isOpen = panel.style.display !== 'none';
    panel.style.display = isOpen ? 'none' : 'block';
    localStorage.setItem('labNotebookQuestionsOpen', isOpen ? '0' : '1');
    if(!isOpen) renderQuestionsPanel();
}

window.addEventListener('load',()=>{loadSolvents();loadExperiments();loadCommonProcedures();loadIdeas();loadReagentLibrary();loadStandaloneQuestions();loadAnalysisEntries();});

// ════════════════════════════════════════════════════════════
//  POINT SIZE & CHART ZOOM
// ════════════════════════════════════════════════════════════
function changePointSize(expId, dsId, size){
    const exp=experiments.find(e=>e.id===expId);if(!exp)return;
    const ds=(exp.instrumentDatasets||[]).find(d=>d.id===dsId);if(!ds)return;
    ds.pointSize=size;
    renderInstrumentChart(expId, dsId, size);
    autoSave();
}

let _zoomChart=null;
let _zoomPluginReady=false;

function _loadZoomPlugin(cb){
    if(_zoomPluginReady){cb();return;}
    // Load hammerjs then chartjs-plugin-zoom, then register
    function loadScript(src,onload){
        if(document.querySelector(`script[src="${src}"]`)){onload();return;}
        const s=document.createElement('script');s.src=src;s.onload=onload;document.head.appendChild(s);
    }
    loadScript('https://cdnjs.cloudflare.com/ajax/libs/hammer.js/2.0.8/hammer.min.js',()=>{
        loadScript('https://cdnjs.cloudflare.com/ajax/libs/chartjs-plugin-zoom/2.0.1/chartjs-plugin-zoom.min.js',()=>{
            const plugin=window['chartjs-plugin-zoom'];
            if(plugin&&plugin.id&&!Chart.registry.plugins.get(plugin.id)){
                Chart.register(plugin);
            }
            _zoomPluginReady=true;
            cb();
        });
    });
}

function _ensureZoomModal(){
    if(document.getElementById('chartZoomModal'))return;
    const div=document.createElement('div');
    div.id='chartZoomModal';
    div.innerHTML=`
      <div class="zoom-box">
        <div class="zoom-title">
          <span id="chartZoomTitle">Chart</span>
          <div style="display:flex;gap:8px;align-items:center;">
            <button type="button" class="btn btn-secondary btn-small" onclick="if(_zoomChart)_zoomChart.resetZoom();" title="Reset zoom">⟲ Reset</button>
            <button type="button" class="zoom-close" onclick="closeChartZoom()" title="Close (Esc)">✕</button>
          </div>
        </div>
        <div class="zoom-canvas-wrap">
          <canvas id="chartZoomCanvas"></canvas>
        </div>
        <div style="font-size:0.78rem;color:#888;text-align:center;user-select:none;">Scroll: zoom · Drag: pan · Pinch: zoom (touch) · Double-click: reset · Esc: close</div>
      </div>`;
    document.body.appendChild(div);

    // Close on backdrop click (but not when dragging inside)
    let _mdZ=null;
    div.addEventListener('mousedown',e=>{_mdZ=e.target;});
    div.addEventListener('mouseup',e=>{
        if(_mdZ===div&&e.target===div){const sel=window.getSelection();if(!sel||!sel.toString())closeChartZoom();}
        _mdZ=null;
    });
}

function openChartZoom(expId, dsId){
    const exp=experiments.find(e=>e.id===expId);if(!exp)return;
    const ds=(exp.instrumentDatasets||[]).find(d=>d.id===dsId);if(!ds||!ds.data||!ds.data.length)return;
    _ensureZoomModal();
    document.getElementById('chartZoomTitle').textContent=ds.name||'Chart';
    const modal=document.getElementById('chartZoomModal');
    modal.classList.add('active');
    document.body.style.overflow='hidden';
    _loadZoomPlugin(()=>_buildZoomChart(ds));
}

function _buildZoomChart(ds){
    // Destroy previous zoom chart
    if(_zoomChart){_zoomChart.destroy();_zoomChart=null;}
    const canvas=document.getElementById('chartZoomCanvas');
    const pts=smartDownsample(ds.data,10000);
    const isScatter=ds.chartType==='scatter';
    const ps=ds.pointSize!==undefined?ds.pointSize:(isScatter?4:(pts.length>500?0:2));
    const fmtTick=v=>{if(v===0)return'0';const a=Math.abs(v);if(a>=1000)return v.toExponential(2);if(a>=0.01)return parseFloat(v.toPrecision(4)).toString();return v.toExponential(2);};
    _zoomChart=new Chart(canvas,{
        type:isScatter?'scatter':(ds.chartType==='bar'?'bar':'line'),
        data:{
            labels:pts.map(r=>r[0]),
            datasets:[{
                label:ds.yLabel||'Y',
                data:pts.map(r=>({x:r[0],y:r[1]})),
                borderColor:ds.color||'#667eea',
                backgroundColor:(ds.color||'#667eea')+(isScatter?'cc':'22'),
                borderWidth:isScatter?(ds.showLine?1.5:0):1.5,
                showLine:ds.showLine||false,
                pointRadius:ps,
                pointHoverRadius:Math.max(ps+2,6),
                tension:0.1,
                fill:ds.chartType==='area'
            }]
        },
        options:{
            responsive:true,maintainAspectRatio:false,animation:{duration:200},
            plugins:{
                legend:{display:true,labels:{boxWidth:14,font:{size:13}}},
                tooltip:{callbacks:{label:ctx=>`(${ctx.parsed.x.toPrecision(5)}, ${ctx.parsed.y.toPrecision(5)})`}},
                zoom:{
                    zoom:{
                        wheel:{enabled:true},
                        pinch:{enabled:true},
                        mode:'xy'
                    },
                    pan:{
                        enabled:true,
                        mode:'xy'
                    }
                }
            },
            scales:{
                x:{title:{display:true,text:ds.xLabel||'X',font:{size:13}},ticks:{maxTicksLimit:12,font:{size:11},callback:fmtTick}},
                y:{title:{display:true,text:ds.yLabel||'Y',font:{size:13}},ticks:{font:{size:11},callback:fmtTick}}
            }
        }
    });
    // Double-click on canvas resets zoom
    canvas.ondblclick=()=>{if(_zoomChart)_zoomChart.resetZoom();};
}
function closeChartZoom(){
    const modal=document.getElementById('chartZoomModal');
    modal.classList.remove('active');
    document.body.style.overflow='';
    if(_zoomChart){_zoomChart.destroy();_zoomChart=null;}
}
// Close zoom / 3D with Escape key
document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
        const m=document.getElementById('chartZoomModal');
        if(m&&m.classList.contains('active'))closeChartZoom();
        const m3=document.getElementById('chart3DModal');
        if(m3&&m3.classList.contains('active'))closeChart3D();
    }
});

// ════════════════════════════════════════════════════════════
//  FLOATING CHEMICAL PICKER
// ════════════════════════════════════════════════════════════
let _chemPickerEditorId = null;

function openChemPicker(btn, editorId) {
    _chemPickerEditorId = editorId;
    const dropdown = document.getElementById('chemPickerDropdown');
    const listEl = document.getElementById('chemPickerList');

    // Build list — collect ALL chemicals from vessels + grid cells
    let html = '';
    phases.forEach(ph => {
        // from regular vessels
        const vesselChems = (ph.vessels || []).flatMap(v => [...(v.reagents || []), ...(v.products || [])]).filter(c => c.name);
        // from grid cells
        const gridChems = (ph.gridCells || []).flatMap(cell => (cell.vessels || []).flatMap(v => [...(v.reagents || []), ...(v.products || [])])).filter(c => c.name);
        const chems = [...vesselChems, ...gridChems];
        if (!chems.length) return;
        html += `<div class="chem-picker-header">${ph.name}</div>`;
        chems.forEach(c => {
            const d = runCalc(c);
            let info = [];
            if (d.mass) info.push(d.mass + 'g');
            if (d.moles) info.push(d.moles + 'mol');
            if (d.volume) info.push(d.volume + 'mL');
            html += `<div class="chem-picker-item" onmousedown="pickChem('${c.id}')">
                <div class="chem-picker-name">${formatText(c.name)}</div>
                <div class="chem-picker-info">${info.join(', ') || 'no data'}</div>
            </div>`;
        });
    });
    if (!html) {
        listEl.innerHTML = '<div class="chem-picker-empty">No chemicals added yet.</div>';
    } else {
        listEl.innerHTML = html;
    }

    // Position below the button using viewport coords (works inside scrollable modals)
    const rect = btn.getBoundingClientRect();
    dropdown.style.top = (rect.bottom + 4) + 'px';
    dropdown.style.left = rect.left + 'px';
    dropdown.classList.add('open');

    // Close on outside click
    setTimeout(() => {
        document.addEventListener('mousedown', _closeChemPicker);
    }, 0);
}

function _closeChemPicker(e) {
    const dropdown = document.getElementById('chemPickerDropdown');
    if (!dropdown.contains(e.target)) {
        dropdown.classList.remove('open');
        document.removeEventListener('mousedown', _closeChemPicker);
    }
}

function pickChem(chemId) {
    document.getElementById('chemPickerDropdown').classList.remove('open');
    document.removeEventListener('mousedown', _closeChemPicker);
    // Focus the editor and insert
    if (_chemPickerEditorId) {
        const editor = document.getElementById(_chemPickerEditorId);
        if (editor) {
            editor.focus();
            // Place cursor at end if no selection
            const sel = window.getSelection();
            if (!sel || sel.rangeCount === 0 || !editor.contains(sel.getRangeAt(0).commonAncestorContainer)) {
                const range = document.createRange();
                range.selectNodeContents(editor);
                range.collapse(false);
                sel.removeAllRanges();
                sel.addRange(range);
            }
            savedEditorRange = sel.getRangeAt(0).cloneRange();
        }
    }
    insertChemTag(chemId);
}
// ════════════════════════════════════════════════════════════
//  3D CHART MODAL  (Plotly.js — loaded on demand)
// ════════════════════════════════════════════════════════════

// ── Inject Plotly from CDN once ─────────────────────────────
function _ensurePlotly(cb){
    if(window.Plotly){cb();return;}
    const s=document.createElement('script');
    s.src='https://cdnjs.cloudflare.com/ajax/libs/plotly.js/2.32.0/plotly.min.js';
    s.onload=cb;
    s.onerror=()=>alert('Failed to load Plotly.js. Check your internet connection.');
    document.head.appendChild(s);
}

// ── Inject modal HTML once ──────────────────────────────────
function _ensure3DModal(){
    if(document.getElementById('chart3DModal'))return;
    const div=document.createElement('div');
    div.id='chart3DModal';
    div.style.cssText='display:none;position:fixed;inset:0;z-index:10500;background:rgba(0,0,0,0.72);align-items:center;justify-content:center;';
    div.innerHTML=`
    <div style="background:#fff;border-radius:16px;width:92vw;max-width:1100px;height:88vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 80px rgba(0,0,0,0.45);">
      <!-- header -->
      <div style="display:flex;align-items:center;gap:12px;padding:14px 20px;border-bottom:2px solid #e1e8ed;flex-wrap:wrap;">
        <span style="font-size:1.2rem;">&#127759;</span>
        <strong id="chart3DTitle" style="flex:1;font-size:1.05rem;color:#374151;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"></strong>

        <!-- type selector -->
        <label style="font-size:0.83rem;color:#555;display:flex;align-items:center;gap:6px;">
          Tipo:
          <select id="chart3DType" onchange="_render3D()" style="padding:5px 8px;border:2px solid #e1e8ed;border-radius:7px;font-size:0.85rem;">
            <option value="scatter3d">Scatter 3D</option>
            <option value="line3d">Line 3D</option>
            <option value="waterfall">Waterfall (stacking)</option>
          </select>
        </label>

        <!-- Z-axis source (hidden for waterfall) -->
        <div id="chart3DZRow" style="display:flex;align-items:center;gap:6px;font-size:0.83rem;color:#555;">
          Asse Z:
          <select id="chart3DZSrc" onchange="_render3D()" style="padding:5px 8px;border:2px solid #e1e8ed;border-radius:7px;font-size:0.85rem;">
            <!-- populated dynamically -->
          </select>
        </div>

        <!-- waterfall: Z value input -->
        <div id="chart3DWFRow" style="display:none;align-items:center;gap:6px;font-size:0.83rem;color:#555;">
          Valore Z curva:
          <input id="chart3DWFVal" type="number" step="any" value="0"
            style="width:80px;padding:5px 8px;border:2px solid #e1e8ed;border-radius:7px;font-size:0.85rem;"
            onchange="_render3D()">
        </div>

        <button onclick="closeChart3D()" style="background:#f3f4f6;border:none;border-radius:8px;padding:6px 14px;font-size:1rem;cursor:pointer;color:#374151;" title="Chiudi (Esc)">✕</button>
      </div>

      <!-- plotly container -->
      <div id="chart3DPlot" style="flex:1;min-height:0;padding:8px;"></div>

      <!-- info bar -->
      <div style="padding:6px 20px 10px;font-size:0.78rem;color:#999;border-top:1px solid #f0f0f0;">
        Rotate: click+drag &nbsp;|&nbsp; Zoom: scroll &nbsp;|&nbsp; Pan: shift+drag &nbsp;|&nbsp; Double-click: reset view
      </div>
    </div>`;
    document.body.appendChild(div);

    // Close on backdrop click
    let _md3=null;
    div.addEventListener('mousedown',e=>{_md3=e.target;});
    div.addEventListener('mouseup',e=>{
        if(_md3===div&&e.target===div){const sel=window.getSelection();if(!sel||!sel.toString())closeChart3D();}
        _md3=null;
    });
}

// ── State ───────────────────────────────────────────────────
let _3dExpId=null, _3dDsId=null, _3dDsRef=null;

// ── Entry point ─────────────────────────────────────────────
function openChart3D(expId, dsId){
    const exp=experiments.find(e=>e.id===expId);if(!exp)return;
    const ds=(exp.instrumentDatasets||[]).find(d=>d.id===dsId);
    if(!ds||!ds.data||ds.data.length<2){alert('No data available for 3D chart.');return;}

    _3dExpId=expId; _3dDsId=dsId;
    _ensure3DModal();
    _ensurePlotly(()=>{
        // Title
        document.getElementById('chart3DTitle').textContent=(ds.name||'Dataset')+' — 3D';

        // Populate Z-source selector with available columns
        const zSrc=document.getElementById('chart3DZSrc');
        zSrc.innerHTML='';
        const ncols=(ds.data[0]||[]).length;
        // option: index (row number)
        const optIdx=document.createElement('option');
        optIdx.value='__index__'; optIdx.textContent='Indice (riga)';
        zSrc.appendChild(optIdx);
        // options: actual columns
        const headers=ds.headers||[];
        for(let c=0;c<ncols;c++){
            const o=document.createElement('option');
            o.value=String(c);
            o.textContent=headers[c]||('Col '+(c+1));
            zSrc.appendChild(o);
        }
        // Default Z = col 2 if exists, else index
        if(ncols>=3) zSrc.value='2'; else zSrc.value='__index__';

        // Show modal
        const modal=document.getElementById('chart3DModal');
        modal.style.display='flex';
        document.body.style.overflow='hidden';

        _render3D();
    });
}

function closeChart3D(){
    const modal=document.getElementById('chart3DModal');
    if(!modal)return;
    modal.style.display='none';
    document.body.style.overflow='';
    const plotDiv=document.getElementById('chart3DPlot');
    if(plotDiv&&window.Plotly)Plotly.purge(plotDiv);
    _3dExpId=null; _3dDsId=null; _3dDsRef=null;
}

// ── Core render ─────────────────────────────────────────────
function _render3D(){
    let ds;
    if(_3dDsRef){ ds=_3dDsRef; }
    else {
        if(!_3dExpId||!_3dDsId)return;
        const exp=experiments.find(e=>e.id===_3dExpId);if(!exp)return;
        ds=(exp.instrumentDatasets||[]).find(d=>d.id===_3dDsId);if(!ds||!ds.data)return;
    }

    const type3d=document.getElementById('chart3DType').value;
    const zSrcVal=document.getElementById('chart3DZSrc').value;

    // Show/hide UI rows
    const zRow=document.getElementById('chart3DZRow');
    const wfRow=document.getElementById('chart3DWFRow');
    const isWF=(type3d==='waterfall');
    zRow.style.display=isWF?'none':'flex';
    wfRow.style.display=isWF?'flex':'none';

    const plotDiv=document.getElementById('chart3DPlot');
    const color=ds.color||'#667eea';

    // ── Waterfall: stacking di curve 2D lungo Z ────────────
    if(isWF){
        _render3DWaterfall(ds, plotDiv, color);
        return;
    }

    // ── Scatter / Line 3D ──────────────────────────────────
    const data=ds.data;
    const xs=data.map(r=>r[0]);
    const ys=data.map(r=>r[1]);
    let zs;
    if(zSrcVal==='__index__'){
        zs=data.map((_,i)=>i);
    } else {
        const ci=parseInt(zSrcVal);
        zs=data.map(r=>(r[ci]!==undefined?r[ci]:0));
    }

    const headers=ds.headers||[];
    const xLbl=ds.xLabel||headers[0]||'X';
    const yLbl=ds.yLabel||headers[1]||'Y';
    const zLbl=(zSrcVal==='__index__'?'Index':(headers[parseInt(zSrcVal)]||'Z'));

    const isLine=(type3d==='line3d');
    const trace={
        type:'scatter3d',
        mode: isLine?'lines':'markers',
        x:xs, y:ys, z:zs,
        marker:{size:3,color:color,opacity:0.85},
        line:{color:color,width:3},
        name:ds.name||'Dataset',
        hovertemplate:`${xLbl}: %{x:.4g}<br>${yLbl}: %{y:.4g}<br>${zLbl}: %{z:.4g}<extra></extra>`
    };

    Plotly.react(plotDiv,[trace],_3dLayout(xLbl,yLbl,zLbl),_3dConfig());
}

// ── Waterfall renderer ──────────────────────────────────────
function _render3DWaterfall(ds, plotDiv, color){
    // Se il dataset contiene il campo noxAllSignals → stacking delle curve 2D per segnale
    // Otherwise use the single curve with Z = value entered by user
    const wfZ=parseFloat(document.getElementById('chart3DWFVal').value)||0;

    const xLbl=ds.xLabel||'X';
    const yLbl=ds.yLabel||'Y';

    // Single curve positioned at Z = wfZ (basic mode)
    // The user can open multiple modals for different datasets, but here we handle one at a time.
    const data=ds.data;
    const xs=data.map(r=>r[0]);
    const ys=data.map(r=>r[1]);
    const zs=new Array(xs.length).fill(wfZ);

    // Build a filled ribbon using a surface trick:
    // two rows: y=0 (baseline) and y=actual, same x, same z
    const xGrid=[xs,xs];
    const yGrid=[new Array(xs.length).fill(0), ys];
    const zGrid=[zs,zs];

    const ribbon={
        type:'surface',
        x:xGrid, y:yGrid, z:zGrid,
        colorscale:[[0,color+'44'],[1,color]],
        showscale:false,
        opacity:0.75,
        name:ds.name||'Dataset',
        hovertemplate:`${xLbl}: %{x:.4g}<br>${yLbl}: %{y:.4g}<br>Z: ${wfZ}<extra></extra>`
    };
    const line={
        type:'scatter3d',
        mode:'lines',
        x:xs, y:ys, z:zs,
        line:{color:color,width:3},
        name:ds.name||'Dataset',
        hovertemplate:`${xLbl}: %{x:.4g}<br>${yLbl}: %{y:.4g}<extra></extra>`
    };

    Plotly.react(plotDiv,[ribbon,line],_3dLayout(xLbl,yLbl,'Z'),_3dConfig());
}

// ── Layout & config helpers ─────────────────────────────────
function _3dLayout(xLbl,yLbl,zLbl){
    return{
        margin:{l:0,r:0,t:10,b:0},
        paper_bgcolor:'rgba(0,0,0,0)',
        scene:{
            xaxis:{title:{text:xLbl,font:{size:12}},gridcolor:'#e1e8ed',showbackground:true,backgroundcolor:'#f8faff'},
            yaxis:{title:{text:yLbl,font:{size:12}},gridcolor:'#e1e8ed',showbackground:true,backgroundcolor:'#f8faff'},
            zaxis:{title:{text:zLbl,font:{size:12}},gridcolor:'#e1e8ed',showbackground:true,backgroundcolor:'#f0f4ff'},
            aspectmode:'auto',
            camera:{eye:{x:1.5,y:1.5,z:1.0}}
        },
        legend:{font:{size:11}},
        font:{family:'Inter,system-ui,sans-serif',size:12}
    };
}
function _3dConfig(){
    return{
        responsive:true,
        displaylogo:false,
        modeBarButtonsToRemove:['sendDataToCloud','select2d','lasso2d'],
        toImageButtonOptions:{format:'png',filename:'chart3d',scale:2}
    };
}


// ════════════════════════════════════════════════════════════
//  PER-COIN-CELL INSTRUMENT DATA (Charts/Datasets)
// ════════════════════════════════════════════════════════════

function _getCCForInstr(phId,ccId){const ph=phases.find(p=>p.id===phId);if(!ph)return null;return(ph.coinCells||[]).find(c=>c.id===ccId)||null;}

function addCCInstrumentDataset(phId,ccId){
    const cc=_getCCForInstr(phId,ccId);if(!cc)return;
    if(!cc.instrumentDatasets)cc.instrumentDatasets=[];
    cc.instrumentDatasets.push({id:Date.now().toString()+Math.random().toString(36).slice(2,6),name:'New Dataset',chartType:'line',xLabel:'X',yLabel:'Y',color:'#667eea',notes:'',data:[]});
    renderCCInstrumentSection(phId,ccId);autoSave();
}

function removeCCInstrumentDataset(phId,ccId,dsId){
    if(!confirm('Delete this dataset? This cannot be undone.'))return;
    const cc=_getCCForInstr(phId,ccId);if(!cc)return;
    const ch=Chart.getChart(`cc-chart-canvas-${dsId}`);if(ch)ch.destroy();
    cc.instrumentDatasets=(cc.instrumentDatasets||[]).filter(d=>d.id!==dsId);
    renderCCInstrumentSection(phId,ccId);autoSave();
}

function updateCCInstrumentField(phId,ccId,dsId,field,value){
    const cc=_getCCForInstr(phId,ccId);if(!cc)return;
    const ds=(cc.instrumentDatasets||[]).find(d=>d.id===dsId);if(!ds)return;
    ds[field]=value;autoSave();
    if(field==='chartType'||field==='color')renderCCInstrumentChart(phId,ccId,dsId);
}

function changeCCPointSize(phId,ccId,dsId,size){
    const cc=_getCCForInstr(phId,ccId);if(!cc)return;
    const ds=(cc.instrumentDatasets||[]).find(d=>d.id===dsId);if(!ds)return;
    ds.pointSize=size;renderCCInstrumentChart(phId,ccId,dsId,size);autoSave();
}

function renderCCInstrumentChart(phId,ccId,dsId,pointSize){
    const cc=_getCCForInstr(phId,ccId);if(!cc)return;
    const ds=(cc.instrumentDatasets||[]).find(d=>d.id===dsId);if(!ds||!ds.data||!ds.data.length)return;
    const canvasId=`cc-chart-canvas-${dsId}`;
    const canvas=document.getElementById(canvasId);if(!canvas)return;
    canvas.style.width='100%';canvas.style.height='100%';
    const existing=Chart.getChart(canvasId);if(existing)existing.destroy();
    const pts=smartDownsample(ds.data,10000);
    const isScatter=ds.chartType==='scatter';
    const ps=(pointSize!==undefined)?pointSize:(ds.pointSize!==undefined?ds.pointSize:(isScatter?4:(pts.length>500?0:2)));
    const fmtTick=v=>{if(v===0)return'0';const a=Math.abs(v);if(a>=1000)return v.toExponential(2);if(a>=0.01)return parseFloat(v.toPrecision(4)).toString();return v.toExponential(2);};
    new Chart(canvas,{
        type:isScatter?'scatter':(ds.chartType==='bar'?'bar':'line'),
        data:{labels:pts.map(r=>r[0]),datasets:[{label:ds.yLabel||'Y',data:pts.map(r=>({x:r[0],y:r[1]})),borderColor:ds.color||'#667eea',backgroundColor:(ds.color||'#667eea')+(isScatter?'cc':'22'),borderWidth:isScatter?(ds.showLine?1.5:0):1.5,showLine:ds.showLine||false,pointRadius:ps,pointHoverRadius:Math.max(ps+2,6),tension:0.1,fill:ds.chartType==='area'}]},
        options:{responsive:true,maintainAspectRatio:false,animation:{duration:300},plugins:{legend:{display:true,labels:{boxWidth:12,font:{size:11}}},tooltip:{callbacks:{label:ctx=>`(${ctx.parsed.x.toPrecision(5)}, ${ctx.parsed.y.toPrecision(5)})`}}},scales:{x:{title:{display:true,text:ds.xLabel||'X',font:{size:11}},ticks:{maxTicksLimit:10,font:{size:10},callback:fmtTick}},y:{title:{display:true,text:ds.yLabel||'Y',font:{size:11}},ticks:{font:{size:10},callback:fmtTick}}}}
    });
}

function openCCChartZoom(phId,ccId,dsId){
    const cc=_getCCForInstr(phId,ccId);if(!cc)return;
    const ds=(cc.instrumentDatasets||[]).find(d=>d.id===dsId);if(!ds||!ds.data||!ds.data.length)return;
    _ensureZoomModal();
    document.getElementById('chartZoomTitle').textContent=ds.name||'Chart';
    document.getElementById('chartZoomModal').classList.add('active');
    document.body.style.overflow='hidden';
    _loadZoomPlugin(()=>_buildZoomChart(ds));
}

function openCCChart3D(phId,ccId,dsId){
    const cc=_getCCForInstr(phId,ccId);if(!cc)return;
    const ds=(cc.instrumentDatasets||[]).find(d=>d.id===dsId);
    if(!ds||!ds.data||ds.data.length<2){alert('No data available for 3D chart.');return;}
    _3dExpId=null;_3dDsId=null;_3dDsRef=ds;
    _ensure3DModal();
    _ensurePlotly(()=>{
        document.getElementById('chart3DTitle').textContent=(ds.name||'Dataset')+' — 3D';
        const zSrc=document.getElementById('chart3DZSrc');zSrc.innerHTML='';
        const ncols=(ds.data[0]||[]).length;
        const optIdx=document.createElement('option');optIdx.value='__index__';optIdx.textContent='Indice (riga)';zSrc.appendChild(optIdx);
        const headers=ds.headers||[];
        for(let c=0;c<ncols;c++){const o=document.createElement('option');o.value=String(c);o.textContent=headers[c]||('Col '+(c+1));zSrc.appendChild(o);}
        if(ncols>=3)zSrc.value='2';else zSrc.value='__index__';
        document.getElementById('chart3DModal').style.display='flex';
        document.body.style.overflow='hidden';
        _render3D();
    });
}

function renderCCInstrumentSection(phId,ccId){
    const cc=_getCCForInstr(phId,ccId);if(!cc)return;
    const container=document.getElementById(`cc-instrument-section-${ccId}`);if(!container)return;
    const datasets=cc.instrumentDatasets||[];
    const sP=phId.replace(/'/g,"\\'"),sC=ccId.replace(/'/g,"\\'");
    if(!datasets.length){container.innerHTML='<p style="color:#aaa;font-size:0.88rem;padding:6px 0;">No datasets. Click &quot;+ Add Dataset&quot; to load CSV / NOX / NDA.</p>';return;}
    var html='';
    for(var di=0;di<datasets.length;di++){
        var ds=datasets[di];
        var hasData=ds.data&&ds.data.length>0;
        var sD=ds.id.replace(/'/g,"\\'");
        var safeName=(ds.name||'').replace(/</g,'&lt;').replace(/>/g,'&gt;');
        var safeNotes=(ds.notes||'').replace(/</g,'&lt;').replace(/>/g,'&gt;');
        var safeColor=ds.color||'#667eea';
        var ct=ds.chartType||'line';
        var badges='';
        if(hasData){
            badges+='<span style="background:#eef2ff;padding:3px 9px;border-radius:20px;font-size:0.8rem;">&#128202; '+ds.data.length.toLocaleString()+' pts</span> ';
            badges+='<span style="background:#eef2ff;padding:3px 9px;border-radius:20px;font-size:0.8rem;">X: '+(ds.xLabel||'—')+'</span> ';
            badges+='<span style="background:#eef2ff;padding:3px 9px;border-radius:20px;font-size:0.8rem;">Y: '+(ds.yLabel||'—')+'</span> ';
            if(ds.sourceFormat==='NOX')badges+='<span style="background:#f0fdf4;color:#166534;border:1px solid #bbf7d0;padding:3px 9px;border-radius:20px;font-size:0.8rem;">NOX</span> ';
            if(ds.sourceFormat==='NDA')badges+='<span style="background:#eff6ff;color:#1e40af;border:1px solid #93c5fd;padding:3px 9px;border-radius:20px;font-size:0.8rem;">'+(ds.sourceVendor||'EC-Lab')+'</span> ';
            if(ds.noxSignalCount>2)badges+='<span style="background:#fef3c7;color:#92400e;padding:3px 9px;border-radius:20px;font-size:0.8rem;">&#128268; '+ds.noxSignalCount+' signals</span> ';
        }
        var chartArea=hasData
            ?('<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">'+badges+'</div>'
            +'<div style="height:260px;position:relative;cursor:zoom-in;" ondblclick="openCCChartZoom(\''+sP+'\',\''+sC+'\',\''+sD+'\')"><canvas id="cc-chart-canvas-'+ds.id+'"></canvas></div>'
            +'<div class="chart-dblclick-hint" style="display:flex;align-items:center;justify-content:space-between;">⤢ Double-click to zoom<button type="button" class="btn btn-secondary btn-small" style="font-size:0.78rem;padding:3px 10px;" onclick="openCCChart3D(\''+sP+'\',\''+sC+'\',\''+sD+'\')">&#127759; 3D</button></div>'
            +'<div class="point-size-row"><label>⬤ Points:</label><input type="range" min="0" max="12" step="1" value="'+(ds.pointSize!==undefined?ds.pointSize:(ct==='scatter'?4:2))+'" oninput="changeCCPointSize(\''+sP+'\',\''+sC+'\',\''+sD+'\',+this.value);this.nextElementSibling.textContent=this.value"><span>'+(ds.pointSize!==undefined?ds.pointSize:(ct==='scatter'?4:2))+'</span></div>'
            +'<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:0.84rem;color:#555;"><label>X:</label><input type="text" value="'+(ds.xLabel||'')+'" placeholder="X axis" oninput="updateCCInstrumentField(\''+sP+'\',\''+sC+'\',\''+sD+'\',\'xLabel\',this.value)" style="flex:1;min-width:80px;padding:5px 8px;border:2px solid #e1e8ed;border-radius:6px;font-size:0.82rem;"><label>Y:</label><input type="text" value="'+(ds.yLabel||'')+'" placeholder="Y axis" oninput="updateCCInstrumentField(\''+sP+'\',\''+sC+'\',\''+sD+'\',\'yLabel\',this.value)" style="flex:1;min-width:80px;padding:5px 8px;border:2px solid #e1e8ed;border-radius:6px;font-size:0.82rem;"></div>')
            :'<div style="text-align:center;padding:24px;color:#aaa;border:2px dashed #e1e8ed;border-radius:8px;font-size:0.88rem;">&#128194; No data — load CSV / NOX / NDA.<br><span style="font-size:0.76rem;margin-top:4px;display:block;">.csv · .nox (NOVA) · .nda/.mpr/.mpt (EC-Lab) · .nda (NEWARE)</span></div>';
        html+='<div style="background:white;border:2px solid #e1e8ed;border-radius:10px;padding:14px;margin-bottom:12px;">';
        html+='<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px;">';
        html+='<input type="text" value="'+safeName+'" placeholder="Dataset name" oninput="updateCCInstrumentField(\''+sP+'\',\''+sC+'\',\''+sD+'\',\'name\',this.value)" style="flex:1;min-width:130px;padding:6px 10px;border:2px solid #e1e8ed;border-radius:7px;font-size:0.9rem;font-weight:700;color:#374151;">';
        html+='<select onchange="updateCCInstrumentField(\''+sP+'\',\''+sC+'\',\''+sD+'\',\'chartType\',this.value)" style="padding:6px 10px;border:2px solid #e1e8ed;border-radius:7px;font-size:0.85rem;">';
        html+='<option value="line"'+(ct==='line'?' selected':'')+'>Line</option><option value="scatter"'+(ct==='scatter'?' selected':'')+'>Scatter</option><option value="bar"'+(ct==='bar'?' selected':'')+'>Bar</option><option value="area"'+(ct==='area'?' selected':'')+'>Area</option></select>';
        html+='<input type="color" value="'+safeColor+'" onchange="updateCCInstrumentField(\''+sP+'\',\''+sC+'\',\''+sD+'\',\'color\',this.value)" style="width:34px;height:34px;padding:2px;border:2px solid #e1e8ed;border-radius:7px;cursor:pointer;">';
        html+='<label class="btn btn-secondary btn-small" style="cursor:pointer;margin:0;">&#128194; Load CSV / NOX / NDA<input type="file" accept=".csv,.txt,.tsv,.nox,.nda,.mpt,.mpr" style="display:none" onchange="handleCCInstrumentUpload(\''+sP+'\',\''+sC+'\',\''+sD+'\',this)"></label>';
        html+='<button type="button" class="btn btn-danger btn-small" onclick="removeCCInstrumentDataset(\''+sP+'\',\''+sC+'\',\''+sD+'\')">Remove</button>';
        if((ds.sourceFormat==='NOX'||ds.sourceFormat==='NDA')&&ds.noxSignalCount>2)html+='<button type="button" class="btn btn-secondary btn-small" onclick="rechoseCCNOXSignals(\''+sP+'\',\''+sC+'\',\''+sD+'\')">&#128268; Change signals</button>';
        html+='</div>'+chartArea;
        html+='<div style="margin-top:8px;"><input type="text" value="'+safeNotes+'" placeholder="Note (scan rate, ID campione, strumento...)" oninput="updateCCInstrumentField(\''+sP+'\',\''+sC+'\',\''+sD+'\',\'notes\',this.value)" style="width:100%;padding:6px 10px;border:2px solid #e1e8ed;border-radius:7px;font-size:0.84rem;color:#555;"></div></div>';
    }
    container.innerHTML=html;
    var cap=container;
    setTimeout(function(){for(var i=0;i<datasets.length;i++){var d=datasets[i];if(d.data&&d.data.length>0){var cv=cap.querySelector('#cc-chart-canvas-'+d.id);if(cv)renderCCInstrumentChart(phId,ccId,d.id);}}},50);
}

function handleCCInstrumentUpload(phId,ccId,dsId,input){
    const file=input.files[0];if(!file)return;
    const n=file.name.toLowerCase();
    if(n.endsWith('.nox'))handleCCNOXUpload(phId,ccId,dsId,file);
    else if(n.endsWith('.nda')||n.endsWith('.mpr'))handleCCNDAUpload(phId,ccId,dsId,file);
    else if(n.endsWith('.mpt'))handleCCMPTUpload(phId,ccId,dsId,file);
    else handleCCCSVUpload(phId,ccId,dsId,input);
}

function handleCCCSVUpload(phId,ccId,dsId,input){
    const file=input.files[0];if(!file)return;
    const reader=new FileReader();
    reader.onload=e=>{
        const text=e.target.result;
        const lines=text.trim().split(/\r?\n/);
        if(lines.length<2){alert('Il CSV deve avere almeno intestazione e una riga dati.');return;}
        const firstLine=lines[0];
        const delim=firstLine.includes(';')?';':firstLine.includes('\t')?'\t':',';
        const headers=firstLine.split(delim).map(h=>h.trim().replace(/^"|"$/g,''));
        const cc=_getCCForInstr(phId,ccId);if(!cc)return;
        const ds=(cc.instrumentDatasets||[]).find(d=>d.id===dsId);if(!ds)return;
        const rows=[];
        for(let i=1;i<lines.length;i++){
            const parts=lines[i].split(delim).map(v=>v.trim().replace(/^"|"$/g,''));
            const nums=parts.map(v=>parseFloat(v.replace(',','.')));
            if(nums.length>=2&&!isNaN(nums[0])&&!isNaN(nums[1]))rows.push(nums);
        }
        if(!rows.length){alert('No valid numeric data found in CSV.');return;}
        ds.data=rows;ds.headers=headers;ds.xLabel=headers[0]||'X';ds.yLabel=headers[1]||'Y';
        if(!ds.name||ds.name==='New Dataset')ds.name=file.name.replace(/\.csv$/i,'');
        autoSave();renderCCInstrumentSection(phId,ccId);
    };
    reader.readAsText(file);
}

function applyCCNOXSignals(phId,ccId,dsId,xIdx,yIdx){
    const cc=_getCCForInstr(phId,ccId);if(!cc)return;
    const ds=(cc.instrumentDatasets||[]).find(d=>d.id===dsId);if(!ds)return;
    const sigs=ds.noxAllSignals;if(!sigs||!sigs.length)return;
    xIdx=Math.max(0,Math.min(xIdx,sigs.length-1));
    yIdx=Math.max(0,Math.min(yIdx,sigs.length-1));
    const xSig=sigs[xIdx],ySig=sigs[yIdx];
    const len=Math.min(xSig.data.length,ySig.data.length);
    let lastNonZero=len-1,trailingZeros=0;
    for(let i=len-1;i>=0;i--){if(xSig.data[i]===0&&ySig.data[i]===0){trailingZeros++;}else{lastNonZero=i;break;}}
    const cutAt=trailingZeros>5?lastNonZero:len-1;
    function iqrBounds(arr){const sorted=[...arr].sort((a,b)=>a-b);const n=sorted.length;const q1=sorted[Math.floor(n*0.25)],q3=sorted[Math.floor(n*0.75)];let iqr=q3-q1;const fullRange=sorted[n-1]-sorted[0];if(fullRange>0&&iqr<fullRange*0.01)iqr=fullRange;return[q1-10*iqr,q3+10*iqr];}
    const yValsReal=[];for(let i=0;i<=cutAt;i++)yValsReal.push(ySig.data[i]);
    const[yLo,yHi]=iqrBounds(yValsReal);
    const rows=[];for(let i=0;i<=cutAt;i++){const x=xSig.data[i],y=ySig.data[i];if(y<yLo||y>yHi)continue;rows.push([x,y]);}
    ds.data=rows;ds.headers=[xSig.name,ySig.name];ds.xLabel=xSig.name;ds.yLabel=ySig.name;
    ds.noxXIdx=xIdx;ds.noxYIdx=yIdx;
    if(!ds.chartType||ds.chartType==='line'){ds.chartType='scatter';ds.showLine=true;}
    autoSave();renderCCInstrumentSection(phId,ccId);
}

async function handleCCNOXUpload(phId,ccId,dsId,file){
    try{
        const buf=await file.arrayBuffer();
        function parserOk(v){return v && (!Array.isArray(v) || v.length > 0);}
        let allSignals=parseNOXBinary(buf);
        if(!parserOk(allSignals)) allSignals=parseNOXPacked(buf);
        if(!parserOk(allSignals)) allSignals=parseNOXBinaryFormatter(buf);

        // Handle NOX files with multiple runs (e.g. CV at different scan rates or multiple measurements)
        if(allSignals && allSignals.multiRun){
            const cc=_getCCForInstr(phId,ccId);if(!cc)return;
            const ds=(cc.instrumentDatasets||[]).find(d=>d.id===dsId);if(!ds)return;
            if(!ds.name||ds.name==='New Dataset')ds.name=file.name.replace(/\.nox$/i,'');
            autoSave();
            showCCNOXRunsPicker(phId, ccId, dsId, allSignals.runs, file.name);
            return;
        }

        if(!allSignals||!allSignals.length){const text=new TextDecoder('utf-8',{fatal:false}).decode(new Uint8Array(buf));allSignals=parseNOXText(text);}
        if(!allSignals||!allSignals.length){alert('No data found in NOX file.\n\nTry exporting as CSV from NOVA.');return;}
        const cc=_getCCForInstr(phId,ccId);if(!cc)return;
        const ds=(cc.instrumentDatasets||[]).find(d=>d.id===dsId);if(!ds)return;
        ds.noxAllSignals=allSignals.map(s=>({name:s.name,data:s.data}));ds.noxSignalCount=allSignals.length;ds.sourceFormat='NOX';
        if(!ds.name||ds.name==='New Dataset')ds.name=file.name.replace(/\.nox$/i,'');
        const names=allSignals.map(s=>s.name);
        function bestIdx(kw){const i=names.findIndex(n=>kw.some(k=>n.toLowerCase().includes(k)));return i>=0?i:null;}
        let xIdx=bestIdx(['potential','voltage','e applied'])??bestIdx(['frequency'])??bestIdx(['time'])??0;
        let yIdx=bestIdx(['current','courant'])??bestIdx(["z'","z_real","h_real","zreal"])??bestIdx(['time'])??Math.min(1,allSignals.length-1);
        if(xIdx===yIdx){yIdx=xIdx===0?1:0;}
        if(allSignals.length<=2){applyCCNOXSignals(phId,ccId,dsId,xIdx,yIdx);}
        else{ds.noxXIdx=xIdx;ds.noxYIdx=yIdx;autoSave();showCCNOXSignalPicker(phId,ccId,dsId);}
    }catch(err){alert('Error reading NOX file:\n'+err.message);console.error(err);}
}

// ── UI modale per la selezione dei run NOX nel contesto CC ───────────────
function showCCNOXRunsPicker(phId, ccId, dsId, runs, fileName){
    const old=document.getElementById('noxRunsPickerOverlay'); if(old) old.remove();
    const baseName=fileName.replace(/\.nox$/i,'');
    const runsHtml=runs.map((sigs,i)=>{
        const ptCount=sigs[0].data.length;
        const sigNames=sigs.map(s=>s.name).join(', ');
        return '<label style="display:flex;align-items:flex-start;gap:10px;padding:10px 12px;border:2px solid #e0e7ff;border-radius:10px;cursor:pointer;background:#f8f9ff;" onmouseenter="this.style.background=\'#eef2ff\';this.style.borderColor=\'#667eea\'" onmouseleave="this.style.background=\'#f8f9ff\';this.style.borderColor=\'#e0e7ff\'">'+
            '<input type="checkbox" id="noxRun'+i+'" checked style="margin-top:3px;accent-color:#667eea;width:16px;height:16px;">'+
            '<div><div style="font-weight:700;color:#374151;font-size:0.95rem;">Run '+(i+1)+' — '+ptCount+' punti</div>'+
            '<div style="font-size:0.82rem;color:#667eea;margin-top:2px;">'+sigNames+'</div></div></label>';
    }).join('');
    const overlay=document.createElement('div');
    overlay.id='noxRunsPickerOverlay';
    overlay.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.55);z-index:9999;display:flex;align-items:center;justify-content:center;';
    const selectAll='(()=>{for(let i=0;i<'+runs.length+';i++)document.getElementById("noxRun"+i).checked=true;})()';
    const deselectAll='(()=>{for(let i=0;i<'+runs.length+';i++)document.getElementById("noxRun"+i).checked=false;})()';
    overlay.innerHTML=
        '<div style="background:white;border-radius:16px;padding:36px 32px;max-width:500px;width:90%;box-shadow:0 20px 60px rgba(0,0,0,0.25);max-height:80vh;overflow-y:auto;">'+
        '<h3 style="color:#667eea;margin-bottom:8px;font-size:1.3rem;">📊 Multiple runs detected in NOX file</h3>'+
        '<p style="color:#666;font-size:0.9rem;margin-bottom:20px;">File <strong>'+baseName+'</strong> contains <strong>'+runs.length+' runs</strong>. Select which ones to add as separate datasets.</p>'+
        '<div style="display:flex;flex-direction:column;gap:10px;margin-bottom:20px;">'+runsHtml+'</div>'+
        '<div style="display:flex;gap:10px;margin-bottom:20px;flex-wrap:wrap;">'+
        '<button onclick="'+selectAll+'" style="padding:6px 14px;border:1px solid #c7d2fe;border-radius:7px;background:#eef2ff;font-size:0.85rem;cursor:pointer;color:#4f46e5;">✓ Seleziona tutti</button>'+
        '<button onclick="'+deselectAll+'" style="padding:6px 14px;border:1px solid #e1e8ed;border-radius:7px;background:#f0f4f8;font-size:0.85rem;cursor:pointer;color:#666;">✗ Deseleziona tutti</button>'+
        '</div><div style="display:flex;gap:12px;justify-content:flex-end;">'+
        '<button onclick="document.getElementById(\'noxRunsPickerOverlay\').remove()" style="padding:10px 22px;border:2px solid #e1e8ed;border-radius:8px;background:#f0f4f8;font-weight:600;cursor:pointer;">Annulla</button>'+
        '<button onclick="ccNoxRunsPickerConfirm(\''+phId+'\',\''+ccId+'\',\''+dsId+'\','+runs.length+')" style="padding:10px 22px;border:none;border-radius:8px;background:linear-gradient(135deg,#667eea,#764ba2);color:white;font-weight:700;cursor:pointer;">➕ Add selected</button>'+
        '</div></div>';
    document.body.appendChild(overlay);
    overlay._noxRuns=runs;
    overlay._baseName=baseName;
}

function ccNoxRunsPickerConfirm(phId, ccId, dsId, runCount){
    const overlay=document.getElementById('noxRunsPickerOverlay');
    const runs=overlay._noxRuns;
    const baseName=overlay._baseName;
    const selected=[];
    for(let i=0;i<runCount;i++){ if(document.getElementById('noxRun'+i).checked) selected.push(i); }
    overlay.remove();
    if(selected.length===0){alert('No runs selected.');return;}
    addCCRunsAsDatasets(phId, ccId, dsId, runs, selected, baseName);
}

function addCCRunsAsDatasets(phId, ccId, dsId, runs, selectedIndices, baseName){
    const cc=_getCCForInstr(phId,ccId); if(!cc) return;
    if(!cc.instrumentDatasets) cc.instrumentDatasets=[];

    function applyRunToDs(ds, sigs){
        function bestIdx(kw){ return sigs.findIndex(s=>kw.some(k=>s.name.toLowerCase().includes(k))); }
        let xIdx=bestIdx(['potential','voltage']); if(xIdx<0) xIdx=bestIdx(['frequency']); if(xIdx<0) xIdx=bestIdx(['time']); if(xIdx<0) xIdx=0;
        let yIdx=bestIdx(['current','courant']); if(yIdx<0) yIdx=bestIdx(["z'","z_real","h_real","zreal"]); if(yIdx<0) yIdx=xIdx===0?1:0;
        if(xIdx===yIdx) yIdx=xIdx===0?Math.min(1,sigs.length-1):0;
        xIdx=Math.max(0,Math.min(xIdx,sigs.length-1));
        yIdx=Math.max(0,Math.min(yIdx,sigs.length-1));
        const xSig=sigs[xIdx], ySig=sigs[yIdx];
        const len=Math.min(xSig.data.length,ySig.data.length);
        let lastNonZero=len-1,trailingZeros=0;
        for(let i=len-1;i>=0;i--){ if(xSig.data[i]===0&&ySig.data[i]===0){trailingZeros++;}else{lastNonZero=i;break;} }
        const cutAt=trailingZeros>5?lastNonZero:len-1;
        const rows=[];
        for(let i=0;i<=cutAt;i++) rows.push([xSig.data[i],ySig.data[i]]);
        ds.noxAllSignals=sigs.map(s=>({name:s.name,data:s.data}));
        ds.noxSignalCount=sigs.length;
        ds.sourceFormat='NOX';
        ds.noxXIdx=xIdx; ds.noxYIdx=yIdx;
        ds.data=rows;
        ds.headers=[xSig.name,ySig.name];
        ds.xLabel=xSig.name; ds.yLabel=ySig.name;
        if(!ds.chartType||ds.chartType==='line') ds.chartType='scatter';
        ds.showLine=true;
    }

    const palette=['#667eea','#f093fb','#4fd1c5','#fc8181','#f6ad55','#68d391','#76e4f7','#b794f4'];
    const multiLabel=selectedIndices.length>1;
    selectedIndices.forEach((runIdx,si)=>{
        const sigs=runs[runIdx];
        const runLabel=multiLabel?' — Run '+(runIdx+1):'';
        if(si===0){
            const ds=(cc.instrumentDatasets||[]).find(d=>d.id===dsId);
            if(ds){
                if(!ds.name||ds.name===baseName||ds.name==='New Dataset') ds.name=baseName+runLabel;
                ds.color=palette[si%palette.length];
                applyRunToDs(ds,sigs);
            }
        } else {
            const newDs={id:(Date.now()+si).toString()+Math.random().toString(36).slice(2,6),name:baseName+runLabel,chartType:'scatter',showLine:true,xLabel:'X',yLabel:'Y',color:palette[si%palette.length],notes:'',data:[]};
            cc.instrumentDatasets.push(newDs);
            applyRunToDs(newDs,sigs);
        }
    });
    autoSave();
    renderCCInstrumentSection(phId,ccId);
}

async function handleCCNDAUpload(phId,ccId,dsId,file){
    try{
        const buf=await file.arrayBuffer();
        const magic=String.fromCharCode(...new Uint8Array(buf).slice(0,6));
        const isNeware=(magic==='NEWARE');
        let allSignals=parseNDABinary(buf);
        if(!allSignals||!allSignals.length){const text=new TextDecoder('utf-8',{fatal:false}).decode(new Uint8Array(buf));allSignals=parseMPTText(text)||parseNOXFallback(text);}
        if(!allSignals||!allSignals.length){alert('No data found in file.');return;}
        const cc=_getCCForInstr(phId,ccId);if(!cc)return;
        const ds=(cc.instrumentDatasets||[]).find(d=>d.id===dsId);if(!ds)return;
        ds.noxAllSignals=allSignals.map(s=>({name:s.name,data:s.data}));ds.noxSignalCount=allSignals.length;ds.sourceFormat='NDA';ds.sourceVendor=isNeware?'NEWARE':'EC-Lab';
        if(!ds.name||ds.name==='New Dataset')ds.name=file.name.replace(/\.(nda|mpr)$/i,'');
        const names=allSignals.map(s=>s.name);
        function bestIdx(kw){const i=names.findIndex(n=>kw.some(k=>n.toLowerCase().includes(k)));return i>=0?i:null;}
        let xIdx,yIdx;
        if(isNeware){xIdx=bestIdx(['time'])??0;yIdx=bestIdx(['voltage','volt'])??bestIdx(['current'])??Math.min(1,allSignals.length-1);}
        else{xIdx=bestIdx(['ewe','potential','voltage','we(1)'])??bestIdx(['time'])??0;yIdx=bestIdx(['current','<i>','courant','ima'])??bestIdx(['time'])??Math.min(1,allSignals.length-1);}
        if(xIdx===yIdx){yIdx=xIdx===0?1:0;}
        if(allSignals.length<=2){applyCCNOXSignals(phId,ccId,dsId,xIdx,yIdx);}
        else{ds.noxXIdx=xIdx;ds.noxYIdx=yIdx;autoSave();showCCNOXSignalPicker(phId,ccId,dsId);}
    }catch(err){alert('Error reading file:\n'+err.message);console.error(err);}
}

function handleCCMPTUpload(phId,ccId,dsId,file){
    const reader=new FileReader();
    reader.onload=e=>{
        const allSignals=parseMPTText(e.target.result);
        if(!allSignals||!allSignals.length){alert('No data found in .mpt file.');return;}
        const cc=_getCCForInstr(phId,ccId);if(!cc)return;
        const ds=(cc.instrumentDatasets||[]).find(d=>d.id===dsId);if(!ds)return;
        ds.noxAllSignals=allSignals.map(s=>({name:s.name,data:s.data}));ds.noxSignalCount=allSignals.length;ds.sourceFormat='NDA';
        if(!ds.name||ds.name==='New Dataset')ds.name=file.name.replace(/\.mpt$/i,'');
        const names=allSignals.map(s=>s.name);
        function bestIdx(kw){const i=names.findIndex(n=>kw.some(k=>n.toLowerCase().includes(k)));return i>=0?i:null;}
        let xIdx=bestIdx(['ewe','potential','voltage','we(1)'])??bestIdx(['time'])??0;
        let yIdx=bestIdx(['current','<i>','courant','ima'])??bestIdx(['time'])??Math.min(1,allSignals.length-1);
        if(xIdx===yIdx){yIdx=xIdx===0?1:0;}
        if(allSignals.length<=2){applyCCNOXSignals(phId,ccId,dsId,xIdx,yIdx);}
        else{ds.noxXIdx=xIdx;ds.noxYIdx=yIdx;autoSave();showCCNOXSignalPicker(phId,ccId,dsId);}
    };
    reader.readAsText(file,'utf-8');
}

function showCCNOXSignalPicker(phId,ccId,dsId){
    const cc=_getCCForInstr(phId,ccId);if(!cc)return;
    const ds=(cc.instrumentDatasets||[]).find(d=>d.id===dsId);if(!ds)return;
    const sigs=ds.noxAllSignals||[];const old=document.getElementById('noxPickerOverlay');if(old)old.remove();
    const xCurr=ds.noxXIdx??0,yCurr=ds.noxYIdx??Math.min(1,sigs.length-1);
    const opts=sigs.map((s,i)=>{const n=s.name.toLowerCase();let h='';if(n.includes('potential')||n.includes('voltage'))h=' ⚡';else if(n.includes('current'))h=' ⬡';else if(n.includes('time'))h=' ⏱';else if(n.includes('frequency'))h=' ∿';return`<option value="${i}">${i}: ${s.name.replace(/</g,'&lt;')}${h} (${s.data.length} pt)</option>`;}).join('');
    const overlay=document.createElement('div');overlay.id='noxPickerOverlay';
    overlay.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.55);z-index:9999;display:flex;align-items:center;justify-content:center;';
    overlay.innerHTML=`<div style="background:white;border-radius:16px;padding:36px 32px;max-width:480px;width:90%;box-shadow:0 20px 60px rgba(0,0,0,0.25);"><h3 style="color:#667eea;margin-bottom:8px;font-size:1.3rem;">📂 Segnali rilevati</h3><p style="color:#666;font-size:0.9rem;margin-bottom:22px;">Il file contiene <strong>${sigs.length} segnali</strong>. Scegli X e Y.</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:22px;"><div><label style="font-size:0.85rem;font-weight:700;color:#374151;display:block;margin-bottom:6px;">Asse X</label><select id="noxPickX" style="width:100%;padding:9px 10px;border:2px solid #c7d2fe;border-radius:8px;font-size:0.9rem;background:#f8f9ff;">${opts}</select></div><div><label style="font-size:0.85rem;font-weight:700;color:#374151;display:block;margin-bottom:6px;">Asse Y</label><select id="noxPickY" style="width:100%;padding:9px 10px;border:2px solid #c7d2fe;border-radius:8px;font-size:0.9rem;background:#f8f9ff;">${opts}</select></div></div><div id="noxPickPreview" style="font-size:0.82rem;color:#667eea;margin-bottom:18px;min-height:18px;"></div><div style="display:flex;gap:12px;justify-content:flex-end;"><button onclick="document.getElementById('noxPickerOverlay').remove()" style="padding:10px 22px;border:2px solid #e1e8ed;border-radius:8px;background:#f0f4f8;font-weight:600;cursor:pointer;">Annulla</button><button onclick="ccNoxPickerConfirm('${phId}','${ccId}','${dsId}')" style="padding:10px 22px;border:none;border-radius:8px;background:linear-gradient(135deg,#667eea,#764ba2);color:white;font-weight:700;cursor:pointer;">✓ Applica</button></div></div>`;
    document.body.appendChild(overlay);
    document.getElementById('noxPickX').value=xCurr;document.getElementById('noxPickY').value=yCurr;
    const upd=()=>{const xi=parseInt(document.getElementById('noxPickX').value)||0;const yi=parseInt(document.getElementById('noxPickY').value)||0;const xs=sigs[xi],ys=sigs[yi];document.getElementById('noxPickPreview').textContent=xs&&ys?`X: ${xs.data.length} pt · Y: ${ys.data.length} pt → ${Math.min(xs.data.length,ys.data.length)} coppie`:'';};
    document.getElementById('noxPickX').addEventListener('change',upd);document.getElementById('noxPickY').addEventListener('change',upd);upd();
}
function ccNoxPickerConfirm(phId,ccId,dsId){const xi=parseInt(document.getElementById('noxPickX').value)||0;const yi=parseInt(document.getElementById('noxPickY').value)||0;document.getElementById('noxPickerOverlay').remove();applyCCNOXSignals(phId,ccId,dsId,xi,yi);}
function rechoseCCNOXSignals(phId,ccId,dsId){showCCNOXSignalPicker(phId,ccId,dsId);}
