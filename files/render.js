// ============================================================
//  renders.js — Render Functions, UI, Modals, Experiment CRUD,
//               Serialization, Import/Export, View Experiments
// ============================================================
// ── RENDER FUNCTIONS, UI, MODALS, EXPERIMENT CRUD ──
function renderPhases(){
    const container=document.getElementById('phasesContainer');if(!container)return;
    const allChems=allChemicals();
    container.innerHTML=phases.map(phase=>{
        const vesselsHTML=(phase.vessels||[]).map(v=>renderVesselBlockFull(phase.id,v)).join('');
        const solutionFlasksHTML=(phase.solutionFlasks||[]).map(f=>renderSolutionFlaskBlock(phase.id,f)).join('');
        const chemBlocksHTML=(vesselsHTML||solutionFlasksHTML)?(vesselsHTML+solutionFlasksHTML):'<p style="color:#aaa;font-size:0.9rem;padding:6px 0;">No vessels or solutions yet. Add one below.</p>';
        let simpleTableHtml='';
        if(phase.simpleTable){
            simpleTableHtml=`<div class="phase-grid-section" style="margin-top:15px;border-color:#e1e8ed;">
<div style="display:flex;justify-content:space-between;margin-bottom:10px;"><div style="font-size:0.88rem;font-weight:700;color:#374151;">📊 Simple Table</div><button type="button" class="btn btn-danger btn-small" onclick="removePhaseSimpleTable('${phase.id}')">Remove</button></div>
<div class="phase-grid-controls"><label>Rows:</label><input type="number" min="1" value="${phase.simpleTable.rows}" onchange="updatePhaseSimpleTableDim('${phase.id}',parseInt(this.value),${phase.simpleTable.cols})"><label>Cols:</label><input type="number" min="1" value="${phase.simpleTable.cols}" onchange="updatePhaseSimpleTableDim('${phase.id}',${phase.simpleTable.rows},parseInt(this.value))"></div>
<div class="table-display" style="margin:10px 0 0 0;"><table style="width:100%;border-collapse:collapse;">
${phase.simpleTable.data.map((row,r)=>`<tr>${row.map((cell,c)=>{
    const isFormula=cell&&cell.startsWith('=');
    const displayed=isFormula?evalCellFormula(cell,phase.simpleTable.data,r,c):cell;
    return`<td style="position:relative;border:1px solid #e1e8ed;">
<input type="text" data-table-cell="${phase.id}-${r}-${c}" data-raw="${cell.replace(/"/g,'&quot;')}" value="${displayed}" placeholder="${String.fromCharCode(65+c)}${r+1}"
onfocus="this.value=this.dataset.raw"
onblur="this.value=this.dataset.raw&&this.dataset.raw.startsWith('=')?evalCellFormula(this.dataset.raw,phases.find(p=>p.id==='${phase.id}').simpleTable.data,${r},${c}):this.dataset.raw;this.style.background=this.dataset.raw&&this.dataset.raw.startsWith('=')?'#f0fff4':'';this.style.color=this.dataset.raw&&this.dataset.raw.startsWith('=')?'#166534':'';"
onkeydown="handleTableCellKeydown(event,'${phase.id}',${r},${c},${phase.simpleTable.cols},${phase.simpleTable.rows})"
onpaste="handleTableCellPaste(event,'${phase.id}',${r},${c})"
oninput="updatePhaseSimpleTableCell('${phase.id}',${r},${c},this.value);this.dataset.raw=this.value;"
style="width:100%;border:none;padding:5px;outline:none;${isFormula?'background:#f0fff4;color:#166534;':''}">
<div style="position:absolute;right:2px;top:2px;display:flex;gap:1px;opacity:0.35;">
${r<phase.simpleTable.rows-1?`<span style="cursor:pointer;background:#667eea;color:white;border-radius:2px;padding:1px 3px;font-size:0.6rem;line-height:1.2;" onclick="copyTableCellDown('${phase.id}',${r},${c})" title="Copy to cell below">↓</span>`:''}
${r<phase.simpleTable.rows-2?`<span style="cursor:pointer;background:#4f46e5;color:white;border-radius:2px;padding:1px 3px;font-size:0.6rem;line-height:1.2;" onclick="fillColumnDown('${phase.id}',${r},${c})" title="Fill entire column below">⇓</span>`:''}
${c<phase.simpleTable.cols-1?`<span style="cursor:pointer;background:#667eea;color:white;border-radius:2px;padding:1px 3px;font-size:0.6rem;line-height:1.2;" onclick="copyTableCellRight('${phase.id}',${r},${c})" title="Copy to cell right">→</span>`:''}
${c<phase.simpleTable.cols-2?`<span style="cursor:pointer;background:#4f46e5;color:white;border-radius:2px;padding:1px 3px;font-size:0.6rem;line-height:1.2;" onclick="fillRowRight('${phase.id}',${r},${c})" title="Fill entire row right">⇒</span>`:''}
</div>
</td>`;
}).join('')}</tr>`).join('')}
</table></div></div>`;
        }
        const coinCellsHtml=(phase.coinCells||[]).map(cc=>buildCoinCellHTML(phase.id,cc)).join('');
        const imgs=(phase.images||[]);
        const imgHtml=imgs.map(img=>`<div style="display:inline-block;vertical-align:top;margin:8px;position:relative;max-width:200px;"><img src="${img.data}" style="width:200px;height:130px;object-fit:cover;border-radius:8px;border:2px solid #e1e8ed;display:block;cursor:zoom-in;" onclick="openImageLightbox(this.src, this.nextElementSibling?.value||'')" title="Click to zoom"><input type="text" value="${img.caption||''}" placeholder="Caption..." oninput="updatePhaseImageCaption('${phase.id}','${img.id}',this.value)" style="width:200px;margin-top:4px;padding:4px 6px;border:1px solid #e1e8ed;border-radius:5px;font-size:0.82rem;"><button onclick="removePhaseImage('${phase.id}','${img.id}')" style="position:absolute;top:4px;right:4px;background:rgba(220,38,38,0.85);color:white;border:none;border-radius:50%;width:22px;height:22px;cursor:pointer;font-size:0.8rem;line-height:1;z-index:2;">×</button></div>`).join('');
        const imagesHtml=`<div class="phase-grid-section" style="border-color:#e1e8ed;margin-top:12px;padding-top:12px;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><span style="font-size:0.88rem;font-weight:700;color:#374151;">🖼️ Phase Images</span><label class="btn btn-secondary btn-small" style="cursor:pointer;margin:0;">+ Add Image<input type="file" accept="image/*" style="display:none" onchange="handlePhaseImageUpload('${phase.id}',this)"></label></div><div>${imgHtml||'<span style="color:#aaa;font-size:0.85rem;">No images yet.</span>'}</div></div>`;
        const procHTML=`<div style="margin-top:12px;border:2px solid #c7d2fe;border-radius:8px;overflow:hidden;background:white;"><div style="background:#f8f9ff;padding:8px 12px;border-bottom:2px solid #c7d2fe;font-weight:700;color:#667eea;"><div><span style="margin-right:8px;">🔹</span>Procedure</div>${getPhaseTimeHtml(phase,'proc')}</div><div style="display:flex;gap:6px;align-items:center;padding:6px 12px;background:#f0f4f8;border-bottom:1px solid #e1e8ed;flex-wrap:wrap;"><span style="font-size:0.78rem;color:#888;font-weight:600;">Insert from Common Procedures:</span><select id="cp-sel-proc-${phase.id}" style="flex:1;min-width:160px;padding:4px 8px;border:2px solid #c7d2fe;border-radius:6px;font-size:0.82rem;background:#eef2ff;color:#4338ca;"><option value="">— Select procedure —</option></select><button type="button" class="btn btn-secondary btn-small" onclick="insertCPTextIntoEditor('proc-editor-${phase.id}','cp-sel-proc-${phase.id}')">Insert</button><button type="button" class="btn btn-secondary btn-small" style="background:#eef2ff;color:#667eea;border:2px solid #c7d2fe;" onclick="openChemPicker(this,'proc-editor-${phase.id}')">⊕ Ins. Chemical</button></div><div id="proc-editor-${phase.id}" class="procedure-editor" contenteditable="true" style="border:none;border-radius:0;min-height:80px;" oninput="autoSave()" onkeydown="handleEditorKeydown(event,this)"></div></div>`;
        const obsHTML=`<div style="margin-top:8px;border:2px solid #fde68a;border-radius:8px;overflow:hidden;background:white;"><div style="background:#fffbeb;padding:8px 12px;border-bottom:2px solid #fde68a;font-weight:700;color:#d97706;"><div><span style="margin-right:8px;">👁️</span>Observations</div>${getPhaseTimeHtml(phase,'obs')}</div><div style="display:flex;gap:6px;align-items:center;padding:6px 12px;background:#fffbeb;border-bottom:1px solid #fde68a;flex-wrap:wrap;"><span style="font-size:0.78rem;color:#b45309;font-weight:600;">Insert from Common Procedures:</span><select id="cp-sel-obs-${phase.id}" style="flex:1;min-width:160px;padding:4px 8px;border:2px solid #fde68a;border-radius:6px;font-size:0.82rem;background:#fffbeb;color:#b45309;"><option value="">— Select procedure —</option></select><button type="button" class="btn btn-secondary btn-small" onclick="insertCPTextIntoEditor('obs-editor-${phase.id}','cp-sel-obs-${phase.id}')">Insert</button><button type="button" class="btn btn-secondary btn-small" style="background:#fffbeb;color:#d97706;border:2px solid #fde68a;" onclick="openChemPicker(this,'obs-editor-${phase.id}')">⊕ Ins. Chemical</button></div><div id="obs-editor-${phase.id}" class="procedure-editor" contenteditable="true" style="border:none;border-radius:0;min-height:80px;" oninput="autoSave()" onkeydown="handleEditorKeydown(event,this)"></div></div>`;
        return`<div class="phase-block" data-phase-id="${phase.id}" ondragover="onPhaseDragOver(event,'${phase.id}');onFlaskDragOver(event,'${phase.id}')" ondragleave="onPhaseDragLeave(event)" ondrop="onPhaseDrop(event,'${phase.id}');onFlaskDrop(event,'${phase.id}')">
<div class="phase-header"><div class="phase-header-top"><span class="phase-drag-handle" draggable="true" title="Drag to reorder" ondragstart="onPhaseDragStart(event,'${phase.id}')" ondragend="onPhaseDragEnd(event)">⠿</span><input class="phase-title-input" type="text" value="${phase.name}" oninput="updatePhaseName('${phase.id}',this.value)"><button type="button" class="btn btn-danger btn-small" onclick="removePhase('${phase.id}')">Remove Phase</button></div>${getPhaseTimeHtml(phase,'chem')}</div>
${chemBlocksHTML}
<div style="display:flex;gap:10px;margin-top:8px;flex-wrap:wrap;">
<button type="button" class="btn btn-secondary btn-small" onclick="addVessel('${phase.id}')">+ Add Vessel</button>
<button type="button" class="btn btn-secondary btn-small" style="border-color:#a5f3fc;color:#0e7490;" onclick="addSolutionFlask('${phase.id}')">🧪 + Add Solution</button>
${!phase.simpleTable?`<button type="button" class="btn btn-secondary btn-small" onclick="addPhaseSimpleTable('${phase.id}')">+ Add Simple Table</button>`:''}
<button type="button" class="btn btn-secondary btn-small" onclick="addCoinCell('${phase.id}')">🔋 Add Coin Cell</button>
</div>
${simpleTableHtml}
${coinCellsHtml}
${imagesHtml}
<div class="phase-grid-section">
<div style="font-size:0.88rem;font-weight:700;color:#374151;margin-bottom:10px;">📋 Advanced Grid Layout</div>
<div class="phase-grid-controls"><label>Rows:</label><input type="number" min="0" max="20" value="${phase.gridRows||0}" id="grid-rows-${phase.id}" oninput="initGrid('${phase.id}',parseInt(this.value)||0,parseInt(document.getElementById('grid-cols-${phase.id}').value)||0)"><label>Cols:</label><input type="number" min="0" max="20" value="${phase.gridCols||0}" id="grid-cols-${phase.id}" oninput="initGrid('${phase.id}',parseInt(document.getElementById('grid-rows-${phase.id}').value)||0,parseInt(this.value)||0)"></div>
<div id="grid-container-${phase.id}"></div>
</div>
${procHTML}
${obsHTML}
</div>`;
    }).join('');
    phases.forEach(ph=>{
        const pEd=document.getElementById(`proc-editor-${ph.id}`);
        if(pEd){deserializeEditor(ph.procedure||'',pEd,allChems);protectEditorChemRefs(pEd);}
        const oEd=document.getElementById(`obs-editor-${ph.id}`);
        if(oEd){deserializeEditor(ph.observation||'',oEd,allChems);protectEditorChemRefs(oEd);}
    });
    populateCPSelects();
    phases.forEach(ph=>{if(ph.gridRows>0&&ph.gridCols>0)renderPhaseGrid(ph.id);});
    phases.forEach(ph=>{(ph.coinCells||[]).forEach(cc=>{renderCCEISEntries(ph.id,cc.id);renderCCGCDEntries(ph.id,cc.id);renderCCInstrumentSection(ph.id,cc.id);});});
    document.querySelectorAll('.cc-layer-textarea').forEach(el=>autoResizeTextarea(el));
}

function updateSidebar(){const all=allChemicals();const html=!all.length?'<p style="color:#aaa;font-size:0.82rem;">Add reagents first</p>':phases.map(ph=>{const vesselChems=(ph.vessels||[]).flatMap(v=>[...(v.reagents||[]),...(v.products||[])]);const flaskChems=(ph.solutionFlasks||[]).map(fl=>({id:fl.id,name:fl.name,_isSolutionFlask:true,_flask:fl}));const chems=[...vesselChems,...flaskChems];if(!chems.length)return'';return`<div style="margin-bottom:10px;"><div style="font-size:0.78rem;color:#667eea;font-weight:700;margin-bottom:4px;">${ph.name}</div>${chems.map(c=>{if(c._isSolutionFlask){const fl=c._flask||{};const fmt=v=>v===null?'—':(v<0.001?v.toExponential(3):parseFloat(v.toPrecision(4)).toString());const soluteInfo=(fl.solutes||[]).map(s=>{const{moles,mass}=calcSoluteValues(s,fl.totalVolume);const parts=[s.name||'?'];if(moles!==null)parts.push(`${fmt(moles)}mol`);if(mass!==null)parts.push(`${fmt(mass)}g`);return parts.join(' ');}).join(' · ');const topInfo=[fl.solvent,fl.totalVolume?`${fl.totalVolume}mL`:''].filter(Boolean).join(', ');return`<div class="sidebar-chemical" style="border-left:3px solid #a5f3fc;" onmousedown="saveEditorSelection()" onclick="insertChemTag('${c.id}')"><div class="sidebar-chemical-name">🧪 ${formatText(c.name||'Unnamed')}</div><div class="sidebar-chemical-info">${topInfo}${soluteInfo?`<br><span style="font-size:0.75rem;color:#6b7280;">${soluteInfo}</span>`:''}</div></div>`;}const d=runCalc(c);let info=[];if(d.volume)info.push(`${d.volume}mL`);if(d.soluteMass)info.push(`${d.soluteMass}g`);else if(d.solutionMass)info.push(`${d.solutionMass}g`);if(d.moles)info.push(`${d.moles}mol`);return`<div class="sidebar-chemical" onmousedown="saveEditorSelection()" onclick="insertChemTag('${c.id}')"><div class="sidebar-chemical-name">${formatText(c.name||'Unnamed')}</div><div class="sidebar-chemical-info">${info.join(', ')||'no data'}</div></div>`;}).join('')}</div>`;}).join('');document.querySelectorAll('.sidebarChemicalsList').forEach(el=>el.innerHTML=html);}

function syncAllEditors(){phases.forEach(ph=>{const pEd=document.getElementById(`proc-editor-${ph.id}`);if(pEd)ph.procedure=serializeEditor(pEd);const oEd=document.getElementById(`obs-editor-${ph.id}`);if(oEd)ph.observation=serializeEditor(oEd);});}
function renderProcedureArea(){const container=document.getElementById('procedureEditorsContainer');if(!container)return;if(phases.length===0){container.innerHTML='<p style="color:#aaa;font-size:0.85rem;padding:10px;">Add a phase in the Chemicals section.</p>';return;}const allChems=allChemicals();container.innerHTML=phases.map(ph=>`<div style="border:2px solid #e1e8ed;border-radius:8px;margin-bottom:15px;overflow:hidden;background:white;"><div style="background:#f8f9ff;padding:8px 12px;border-bottom:2px solid #e1e8ed;font-weight:700;color:#667eea;"><div><span style="margin-right:8px;">🔹</span><span id="proc-title-${ph.id}">${ph.name}</span></div>${getPhaseTimeHtml(ph,'proc')}</div><div style="display:flex;gap:6px;align-items:center;padding:6px 12px;background:#f0f4f8;border-bottom:1px solid #e1e8ed;flex-wrap:wrap;"><span style="font-size:0.78rem;color:#888;font-weight:600;">Insert from Common Procedures:</span><select id="cp-sel-proc-${ph.id}" style="flex:1;min-width:160px;padding:4px 8px;border:2px solid #c7d2fe;border-radius:6px;font-size:0.82rem;background:#eef2ff;color:#4338ca;"><option value="">— Select procedure —</option></select><button type="button" class="btn btn-secondary btn-small" onclick="insertCPTextIntoEditor('proc-editor-${ph.id}','cp-sel-proc-${ph.id}')">Insert</button><button type="button" class="btn btn-secondary btn-small" style="background:#eef2ff;color:#667eea;border:2px solid #c7d2fe;" onclick="openChemPicker(this,'proc-editor-${ph.id}')">⊕ Ins. Chemical</button></div><div id="proc-editor-${ph.id}" class="procedure-editor" contenteditable="true" style="border:none;border-radius:0;min-height:80px;" oninput="autoSave()" onkeydown="handleEditorKeydown(event,this)"></div></div>`).join('');phases.forEach(ph=>{const ed=document.getElementById(`proc-editor-${ph.id}`);if(ed){deserializeEditor(ph.procedure||'',ed,allChems);protectEditorChemRefs(ed);}});populateCPSelects();}
function renderObservationArea(){const container=document.getElementById('observationEditorsContainer');if(!container)return;if(phases.length===0){container.innerHTML='<p style="color:#aaa;font-size:0.85rem;padding:10px;">Add a phase in the Chemicals section.</p>';return;}const allChems=allChemicals();container.innerHTML=phases.map(ph=>`<div style="border:2px solid #e1e8ed;border-radius:8px;margin-bottom:15px;overflow:hidden;background:white;"><div style="background:#fffbeb;padding:8px 12px;border-bottom:2px solid #fde68a;font-weight:700;color:#d97706;"><div><span style="margin-right:8px;">👁️</span><span id="obs-title-${ph.id}">${ph.name}</span></div>${getPhaseTimeHtml(ph,'obs')}</div><div style="display:flex;gap:6px;align-items:center;padding:6px 12px;background:#fffbeb;border-bottom:1px solid #fde68a;flex-wrap:wrap;"><span style="font-size:0.78rem;color:#b45309;font-weight:600;">Insert from Common Procedures:</span><select id="cp-sel-obs-${ph.id}" style="flex:1;min-width:160px;padding:4px 8px;border:2px solid #fde68a;border-radius:6px;font-size:0.82rem;background:#fffbeb;color:#b45309;"><option value="">— Select procedure —</option></select><button type="button" class="btn btn-secondary btn-small" onclick="insertCPTextIntoEditor('obs-editor-${ph.id}','cp-sel-obs-${ph.id}')">Insert</button><button type="button" class="btn btn-secondary btn-small" style="background:#fffbeb;color:#d97706;border:2px solid #fde68a;" onclick="openChemPicker(this,'obs-editor-${ph.id}')">⊕ Ins. Chemical</button></div><div id="obs-editor-${ph.id}" class="procedure-editor" contenteditable="true" style="border:none;border-radius:0;min-height:80px;" oninput="autoSave()" onkeydown="handleEditorKeydown(event,this)"></div></div>`).join('');phases.forEach(ph=>{const ed=document.getElementById(`obs-editor-${ph.id}`);if(ed){deserializeEditor(ph.observation||'',ed,allChems);protectEditorChemRefs(ed);}});populateCPSelects();}
function serializeNode(n){if(n.nodeType===Node.TEXT_NODE)return n.textContent;if(n.nodeName==='SPAN'&&n.dataset?.chemId)return`{{CHEM_${n.dataset.chemId}}}`;if(n.nodeName==='BR')return'\n';if(n.nodeName==='DIV')return'\n'+[...n.childNodes].map(serializeNode).join('');return[...n.childNodes].map(serializeNode).join('');}
function serializeEditor(editor){if(!editor)return'';return[...editor.childNodes].map(serializeNode).join('');}
function deserializeEditor(text,editor,chemsList){if(!editor)return;editor.innerHTML='';if(!text)return;text.split(/({{CHEM_[^}]+}})/g).forEach(part=>{const m=part.match(/^{{CHEM_(.+)}}$/);if(m){const chem=chemsList.find(c=>c.id===m[1]);const span=document.createElement('span');span.className='chem-ref';span.dataset.chemId=m[1];span.contentEditable='false';span.innerHTML=chem?chemDisplayText(chem):'[unknown]';editor.appendChild(span);}else{const lines=part.replace(/<br\s*\/?>/gi,'\n').split('\n');lines.forEach((l,i)=>{editor.appendChild(document.createTextNode(l));if(i<lines.length-1)editor.appendChild(document.createElement('br'));});}});}
function saveEditorSelection(){const sel=window.getSelection();if(!sel||sel.rangeCount===0)return;let node=sel.getRangeAt(0).commonAncestorContainer;let inEditor=false;while(node){if(node.classList&&node.classList.contains('procedure-editor')){inEditor=true;break;}node=node.parentNode;}if(inEditor)savedEditorRange=sel.getRangeAt(0).cloneRange();}
function insertChemTag(chemId){const chem=allChemicals().find(c=>c.id===chemId);if(!chem)return;const span=document.createElement('span');span.className='chem-ref';span.dataset.chemId=chemId;span.contentEditable='false';span.innerHTML=chemDisplayText(chem);const space=document.createTextNode('\u00A0');const range=savedEditorRange;if(range){const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);range.deleteContents();range.insertNode(space);range.insertNode(span);range.setStartAfter(space);range.collapse(true);sel.removeAllRanges();sel.addRange(range);savedEditorRange=null;}else{const firstEd=document.querySelector('.procedure-editor[contenteditable="true"]');if(firstEd){firstEd.appendChild(span);firstEd.appendChild(space);firstEd.focus();}}syncAllEditors();autoSave();}



function handleIAImageUpload(event){
    Array.from(event.target.files).forEach(file=>{
        if(!file.type.startsWith('image/'))return;
        const reader=new FileReader();
        reader.onload=e=>{
            const img=new Image();
            img.onload=()=>{
                const canvas=document.createElement('canvas');
                const MAX=1200;let w=img.width,h=img.height;
                if(w>h){if(w>MAX){h*=MAX/w;w=MAX;}}else{if(h>MAX){w*=MAX/h;h=MAX;}}
                canvas.width=w;canvas.height=h;
                canvas.getContext('2d').drawImage(img,0,0,w,h);
                initialAssumptionImages.push({id:Date.now().toString()+Math.random().toString().slice(2),data:canvas.toDataURL('image/jpeg',0.8),caption:''});
                renderIAImagePreview();autoSave();
            };
            img.src=e.target.result;
        };
        reader.readAsDataURL(file);
    });
    event.target.value='';
}
function renderIAImagePreview(){
    const container=document.getElementById('iaImagePreview');
    if(!container)return;
    container.innerHTML=initialAssumptionImages.map((img,i)=>`<div style="display:inline-block;vertical-align:top;position:relative;max-width:200px;">
        <img src="${img.data}" style="width:200px;height:130px;object-fit:cover;border-radius:8px;border:2px solid #e1e8ed;display:block;cursor:zoom-in;" onclick="openImageLightbox(this.src,'')">
        <input type="text" value="${img.caption||''}" placeholder="Caption..." oninput="initialAssumptionImages[${i}].caption=this.value;autoSave();" style="width:200px;margin-top:4px;padding:4px 6px;border:1px solid #e1e8ed;border-radius:5px;font-size:0.82rem;box-sizing:border-box;">
        <button onclick="initialAssumptionImages.splice(${i},1);renderIAImagePreview();autoSave();" style="position:absolute;top:4px;right:4px;background:rgba(220,38,38,0.85);color:white;border:none;border-radius:50%;width:22px;height:22px;cursor:pointer;font-size:0.8rem;line-height:1;z-index:2;">×</button>
    </div>`).join('');
}
function handleMediaUpload(event){Array.from(event.target.files).forEach(file=>{const reader=new FileReader();reader.onload=e=>{const isImage=file.type.startsWith('image/');if(isImage){const img=new Image();img.onload=()=>{const canvas=document.createElement('canvas');const MAX=1200;let w=img.width,h=img.height;if(w>h){if(w>MAX){h*=MAX/w;w=MAX;}}else{if(h>MAX){w*=MAX/h;h=MAX;}}canvas.width=w;canvas.height=h;canvas.getContext('2d').drawImage(img,0,0,w,h);uploadedMedia.push({type:'image',data:canvas.toDataURL('image/jpeg',0.7),name:file.name,title:'',caption:''});renderMediaPreview();autoSave();};img.src=e.target.result;}else{uploadedMedia.push({type:'video',data:e.target.result,name:file.name,title:'',caption:''});renderMediaPreview();autoSave();}};reader.readAsDataURL(file);});}
function renderMediaPreview(){document.getElementById('mediaPreview').innerHTML=uploadedMedia.map((m,i)=>`<div class="media-upload-item"><div class="media-upload-preview">${m.type==='image'?`<img src="${m.data}" class="media-upload-thumbnail">`:`<video src="${m.data}" class="media-upload-thumbnail" controls></video>`}<div class="media-upload-info"><input type="text" placeholder="Title" value="${m.title||''}" onchange="uploadedMedia[${i}].title=this.value;autoSave();" style="padding:8px;border:2px solid #e1e8ed;border-radius:5px;"><textarea placeholder="Caption" onchange="uploadedMedia[${i}].caption=this.value;autoSave();" style="padding:8px;border:2px solid #e1e8ed;border-radius:5px;min-height:55px;resize:vertical;font-family:inherit;width:100%;margin-top:8px;">${m.caption||''}</textarea><button type="button" class="btn btn-secondary btn-small" onclick="if(confirm('Delete this media file? This cannot be undone.')){uploadedMedia.splice(${i},1);renderMediaPreview();autoSave();}" style="margin-top:8px;">🗑️ Remove</button></div></div></div>`).join('');}
function handleDocUpload(event){Array.from(event.target.files).forEach(file=>{const reader=new FileReader();reader.onload=e=>{uploadedDocs.push({id:Date.now().toString()+Math.random(),name:file.name,data:e.target.result,description:''});renderDocPreview();autoSave();};reader.readAsDataURL(file);});event.target.value='';}
function renderDocPreview(){const c=document.getElementById('docPreview');if(!c)return;c.innerHTML=uploadedDocs.length===0?'<span style="color:#aaa;font-size:0.85rem;">No documents attached.</span>':uploadedDocs.map((d,i)=>`<div style="display:flex;align-items:center;gap:10px;padding:8px 12px;border:2px solid #c7d2fe;border-radius:8px;background:#f8f9ff;margin-bottom:6px;"><span style="font-size:1.4rem;">📄</span><div style="flex:1;min-width:0;"><div style="font-weight:600;font-size:0.88rem;color:#374151;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${d.name}</div><input type="text" placeholder="Description (optional)" value="${d.description||''}" oninput="uploadedDocs[${i}].description=this.value;autoSave();" style="width:100%;margin-top:4px;padding:3px 6px;border:1px solid #c7d2fe;border-radius:5px;font-size:0.82rem;box-sizing:border-box;"></div><a href="${d.data}" download="${d.name}" class="btn btn-secondary btn-small" style="white-space:nowrap;">⬇ Download</a><button type="button" class="btn btn-danger btn-small" onclick="if(confirm('Remove this document?')){uploadedDocs.splice(${i},1);renderDocPreview();autoSave();}" style="white-space:nowrap;">🗑</button></div>`).join('');}

// ════════════════════════════════════════════════════════════
//  QUESTIONS (per-experiment)
// ════════════════════════════════════════════════════════════
let expQuestions = [];

function renderExpQuestionsList(){
    const list = document.getElementById('expQuestionsList');
    if(!list) return;
    list.innerHTML = expQuestions.map((q, i) => `
        <li class="question-item">
            <span class="question-bullet">•</span>
            <textarea class="question-text" rows="1"
                placeholder="Write a question..."
                oninput="expQuestionInput(this,${i})"
                onkeydown="expQuestionKeyDown(event,${i})"
            >${escHtml(q.text)}</textarea>
            <button type="button" class="question-del" onclick="removeExpQuestion(${i})" title="Delete">✕</button>
        </li>`).join('');
    list.querySelectorAll('.question-text').forEach(autoResizeTextarea);
}

function addExpQuestion(text){
    expQuestions.push({id: Date.now()+Math.random()+'', text: text||''});
    renderExpQuestionsList();
    autoSave();
    const list = document.getElementById('expQuestionsList');
    if(list){ const tas = list.querySelectorAll('.question-text'); if(tas.length) tas[tas.length-1].focus(); }
}

function removeExpQuestion(idx){
    expQuestions.splice(idx, 1);
    renderExpQuestionsList();
    autoSave();
}

function expQuestionInput(el, idx){
    autoResizeTextarea(el);
    expQuestions[idx].text = el.value;
    autoSave();
}

function expQuestionKeyDown(event, idx){
    if(event.key === 'Enter' && !event.shiftKey){
        event.preventDefault();
        expQuestions.splice(idx+1, 0, {id: Date.now()+Math.random()+'', text:''});
        renderExpQuestionsList();
        const list = document.getElementById('expQuestionsList');
        if(list){ const items = list.querySelectorAll('.question-text'); if(items[idx+1]) items[idx+1].focus(); }
    } else if(event.key === 'Backspace' && expQuestions[idx].text === '' && expQuestions.length > 1){
        event.preventDefault();
        expQuestions.splice(idx, 1);
        renderExpQuestionsList();
        const list = document.getElementById('expQuestionsList');
        if(list){ const items = list.querySelectorAll('.question-text'); const fi = Math.max(0,idx-1); if(items[fi]){items[fi].focus();const len=items[fi].value.length;items[fi].setSelectionRange(len,len);} }
    }
}

// ════════════════════════════════════════════════════════════
//  DATA ANALYSIS SECTION
// ════════════════════════════════════════════════════════════
let dataAnalysisFiles = [];
let dataAnalysisEnabled = false;

function toggleDataAnalysisSection() {
    dataAnalysisEnabled = !dataAnalysisEnabled;
    const section = document.getElementById('dataAnalysisSection');
    const btn = document.getElementById('toggleDataAnalysisBtn');
    if (dataAnalysisEnabled) {
        section.style.display = 'block';
        btn.textContent = '✕ Remove Section';
        btn.style.borderColor = '#fca5a5';
        btn.style.color = '#dc2626';
    } else {
        section.style.display = 'none';
        btn.textContent = '➕ Add Section';
        btn.style.borderColor = '#a5b4fc';
        btn.style.color = '#6d28d9';
    }
    autoSave();
}

function _daFileIcon(name) {
    const ext = (name.split('.').pop() || '').toLowerCase();
    if (['opj','opju','ogw','ogwu','ogg'].includes(ext)) return '🔬';
    if (['csv','tsv','txt','dat','asc'].includes(ext)) return '📋';
    if (['xlsx','xls'].includes(ext)) return '📊';
    if (['mat'].includes(ext)) return '🔢';
    if (['h5','hdf5'].includes(ext)) return '🗃️';
    if (['json','xml'].includes(ext)) return '📄';
    if (['mpt','mpr','dta','idf'].includes(ext)) return '⚡';
    return '📁';
}

function _isOriginFile(name) {
    const ext = (name.split('.').pop() || '').toLowerCase();
    return ['opj','opju','ogw','ogwu','ogg'].includes(ext);
}

function _canPreviewDA(name) {
    const ext = (name.split('.').pop() || '').toLowerCase();
    return ['csv','tsv','txt','dat','asc'].includes(ext);
}

function _parseCSVPreview(text, maxRows = 12, maxCols = 10) {
    const lines = text.split(/\r?\n/).filter(l => l.trim());
    const rows = lines.slice(0, maxRows).map(l => {
        const sep = l.includes('\t') ? '\t' : (l.includes(';') ? ';' : ',');
        return l.split(sep).slice(0, maxCols).map(v => v.trim());
    });
    return rows;
}

// ── Origin binary format: extract embedded PNG previews ──────
// Origin .opj/.opju (binary, magic "CPYUA") embed a PNG preview
// of the graphs inside the file. We find it by scanning for
// the PNG magic bytes and IEND+CRC end marker.
function _dataUrlToArrayBuffer(dataUrl) {
    const b64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
    const bin = atob(b64);
    const buf = new ArrayBuffer(bin.length);
    const view = new Uint8Array(buf);
    for (let i = 0; i < bin.length; i++) view[i] = bin.charCodeAt(i);
    return buf;
}

function _findOriginEmbeddedPNGs(buffer) {
    const bytes = new Uint8Array(buffer);
    const len = bytes.length;

    // PNG magic: 89 50 4E 47 0D 0A 1A 0A
    const PNG_SIG = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A];
    // IEND chunk name + CRC: 49 45 4E 44 AE 42 60 82
    const IEND_SIG = [0x49, 0x45, 0x4E, 0x44, 0xAE, 0x42, 0x60, 0x82];

    const starts = [];
    const ends = [];   // byte offset AFTER the 8-byte IEND+CRC sequence

    for (let i = 0; i < len - 8; i++) {
        let isPng = true, isEnd = true;
        for (let j = 0; j < 8; j++) {
            if (bytes[i + j] !== PNG_SIG[j]) isPng = false;
            if (bytes[i + j] !== IEND_SIG[j]) isEnd = false;
        }
        if (isPng) starts.push(i);
        if (isEnd) ends.push(i + 8);  // include the 8 bytes of IEND+CRC
    }

    const pngDataUrls = [];
    let ei = 0;
    for (const start of starts) {
        while (ei < ends.length && ends[ei] <= start) ei++;
        if (ei >= ends.length) break;
        const end = ends[ei++];
        // Sanity check: PNG must be at least 67 bytes (min valid PNG)
        if (end - start < 67) continue;
        const slice = bytes.slice(start, end);
        // Build data URL via btoa chunked (avoid call stack overflow for large PNGs)
        let bin = '';
        const chunkSize = 8192;
        for (let k = 0; k < slice.length; k += chunkSize) {
            bin += String.fromCharCode(...slice.subarray(k, k + chunkSize));
        }
        pngDataUrls.push('data:image/png;base64,' + btoa(bin));
    }
    return pngDataUrls;
}

function _isOriginBinaryFormat(buffer) {
    // Origin binary files start with "CPYUA" (43 50 59 55 41)
    const bytes = new Uint8Array(buffer, 0, 5);
    return bytes[0] === 0x43 && bytes[1] === 0x50 && bytes[2] === 0x59 &&
           bytes[3] === 0x55 && bytes[4] === 0x41;
}

function _isZipFormat(buffer) {
    const bytes = new Uint8Array(buffer, 0, 2);
    return bytes[0] === 0x50 && bytes[1] === 0x4B;
}

async function previewOriginFile(fileId, containerId) {
    const f = dataAnalysisFiles.find(x => x.id === fileId) ||
              (window._daViewFiles && window._daViewFiles.find(x => x.id === fileId));
    if (!f) return;
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '<div style="padding:10px;color:#6d28d9;font-size:0.85rem;">⏳ Reading file…</div>';
    try {
        const buffer = _dataUrlToArrayBuffer(f.data);

        if (_isOriginBinaryFormat(buffer)) {
            // Old binary format — extract embedded PNG previews
            const pngs = _findOriginEmbeddedPNGs(buffer);
            if (!pngs.length) {
                container.innerHTML = '<div style="padding:10px;color:#888;font-size:0.82rem;border:1px dashed #ddd6fe;border-radius:6px;">⚠️ No chart preview found in file. Save the project in Origin with preview enabled (File → Save Project).</div>';
                return;
            }
            container.innerHTML = pngs.map((src, i) =>
                `<div style="margin-bottom:10px;">
<div style="font-size:0.78rem;color:#6b7280;margin-bottom:4px;">Graph ${pngs.length > 1 ? i + 1 : ''}</div>
<img src="${src}" style="max-width:100%;border:1.5px solid #ddd6fe;border-radius:8px;cursor:zoom-in;display:block;" onclick="openImageLightbox(this.src,'')">
</div>`
            ).join('');

        } else if (_isZipFormat(buffer)) {
            // Newer ZIP-based .opju — try to extract PNG previews from ZIP too
            container.innerHTML = '<div style="padding:10px;color:#6d28d9;font-size:0.85rem;">⏳ Opening archive…</div>';
            const JSZip = await _loadJSZip();
            let zip;
            try { zip = await JSZip.loadAsync(buffer); }
            catch(e) { container.innerHTML = '<div style="padding:10px;color:#dc2626;font-size:0.82rem;">ZIP archive could not be read.</div>'; return; }

            // Try to find PNG previews inside ZIP entries
            const allFiles = Object.keys(zip.files).filter(n => !zip.files[n].dir);
            const pngs = [];
            for (const fname of allFiles) {
                if (fname.toLowerCase().endsWith('.png')) {
                    const data = await zip.files[fname].async('uint8array');
                    let bin = '';
                    const cs = 8192;
                    for (let k = 0; k < data.length; k += cs) bin += String.fromCharCode(...data.subarray(k, k + cs));
                    pngs.push({ name: fname, src: 'data:image/png;base64,' + btoa(bin) });
                }
            }
            // Also scan raw binary of each non-PNG file for embedded PNGs
            if (!pngs.length) {
                for (const fname of allFiles.slice(0, 20)) {
                    const buf2 = await zip.files[fname].async('arraybuffer');
                    const found = _findOriginEmbeddedPNGs(buf2);
                    found.forEach(src => pngs.push({ name: fname, src }));
                }
            }
            if (!pngs.length) {
                container.innerHTML = '<div style="padding:10px;color:#888;font-size:0.82rem;border:1px dashed #ddd6fe;border-radius:6px;">⚠️ No charts found in the ZIP archive.</div>';
                return;
            }
            container.innerHTML = pngs.map((p, i) =>
                `<div style="margin-bottom:10px;">
<div style="font-size:0.78rem;color:#6b7280;margin-bottom:4px;">${escHtml(p.name.split('/').pop())}</div>
<img src="${p.src}" style="max-width:100%;border:1.5px solid #ddd6fe;border-radius:8px;cursor:zoom-in;display:block;" onclick="openImageLightbox(this.src,'')">
</div>`
            ).join('');

        } else {
            container.innerHTML = '<div style="padding:10px;color:#888;font-size:0.82rem;border:1px dashed #ddd6fe;border-radius:6px;">⚠️ Unrecognized file format (neither CPYUA nor ZIP).</div>';
        }
    } catch(err) {
        container.innerHTML = `<div style="padding:10px;color:#dc2626;font-size:0.82rem;">Error: ${escHtml(err.message)}</div>`;
    }
}

function _loadJSZip() {
    if (window.JSZip) return Promise.resolve(window.JSZip);
    return new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js';
        s.onload = () => resolve(window.JSZip);
        s.onerror = () => reject(new Error('Failed to load JSZip'));
        document.head.appendChild(s);
    });
}

// ── UI renderers ─────────────────────────────────────────────
function handleDataAnalysisUpload(event) {
    Array.from(event.target.files).forEach(file => {
        const id = Date.now().toString() + Math.random().toString(36).slice(2);
        if (_canPreviewDA(file.name)) {
            const tr = new FileReader();
            tr.onload = e => {
                const rows = _parseCSVPreview(e.target.result);
                const dr = new FileReader();
                dr.onload = ev => {
                    dataAnalysisFiles.push({ id, name: file.name, data: ev.target.result, notes: '', previewRows: rows });
                    renderDataAnalysisPreview();
                    autoSave();
                };
                dr.readAsDataURL(file);
            };
            tr.readAsText(file);
        } else {
            const reader = new FileReader();
            reader.onload = e => {
                dataAnalysisFiles.push({ id, name: file.name, data: e.target.result, notes: '', previewRows: null });
                renderDataAnalysisPreview();
                autoSave();
            };
            reader.readAsDataURL(file);
        }
    });
    event.target.value = '';
}

function _buildCSVPreviewHTML(rows) {
    if (!rows || !rows.length) return '';
    return `<div style="overflow-x:auto;margin-top:8px;max-height:200px;overflow-y:auto;border:1px solid #ddd6fe;border-radius:6px;">
<table style="border-collapse:collapse;font-size:0.78rem;min-width:100%;">
${rows.map((row, ri) => `<tr style="background:${ri === 0 ? '#ede9fe' : ri % 2 === 0 ? '#faf5ff' : 'white'};">
${row.map(cell => `<td style="border:1px solid #ddd6fe;padding:3px 7px;white-space:nowrap;max-width:160px;overflow:hidden;text-overflow:ellipsis;${ri === 0 ? 'font-weight:700;color:#5b21b6;' : 'color:#374151;'}">${escHtml(cell)}</td>`).join('')}
</tr>`).join('')}
</table></div>`;
}

function _buildOriginPreviewBlock(f, i, isViewMode) {
    const containerId = `da-origin-preview-${f.id}`;
    const btnId = `da-origin-btn-${f.id}`;
    return `<div style="margin-top:8px;">
<button type="button" id="${btnId}" onclick="toggleOriginPreview('${f.id}','${containerId}','${btnId}')" style="padding:5px 12px;background:#7c3aed;color:white;border:none;border-radius:6px;font-size:0.82rem;cursor:pointer;font-weight:600;">📊 View Charts</button>
<div id="${containerId}" style="margin-top:8px;"></div>
</div>`;
}

async function toggleOriginPreview(fileId, containerId, btnId) {
    const container = document.getElementById(containerId);
    const btn = document.getElementById(btnId);
    if (!container) return;
    // If already showing content, toggle visibility
    if (container.dataset.loaded === '1') {
        const hidden = container.style.display === 'none';
        container.style.display = hidden ? 'block' : 'none';
        if (btn) btn.textContent = hidden ? '🔼 Hide Charts' : '📊 View Charts';
        return;
    }
    // First load
    if (btn) btn.textContent = '🔼 Hide Charts';
    await previewOriginFile(fileId, containerId);
    container.dataset.loaded = '1';
}

function renderDataAnalysisPreview() {
    const c = document.getElementById('dataAnalysisPreview');
    if (!c) return;
    if (!dataAnalysisFiles.length) {
        c.innerHTML = '<span style="color:#aaa;font-size:0.85rem;">No files attached.</span>';
        return;
    }
    c.innerHTML = dataAnalysisFiles.map((f, i) => {
        const icon = _daFileIcon(f.name);
        const csvHTML = f.previewRows ? _buildCSVPreviewHTML(f.previewRows) : '';
        const originBlock = _isOriginFile(f.name) ? _buildOriginPreviewBlock(f, i, false) : '';
        return `<div style="border:2px solid #ddd6fe;border-radius:10px;background:#faf5ff;padding:10px 14px;margin-bottom:8px;">
<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
<span style="font-size:1.5rem;">${icon}</span>
<div style="flex:1;min-width:0;">
<div style="font-weight:700;font-size:0.88rem;color:#374151;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${f.name}</div>
<input type="text" placeholder="Notes / description (optional)" value="${(f.notes||'').replace(/"/g,'&quot;')}" oninput="dataAnalysisFiles[${i}].notes=this.value;autoSave();" style="width:100%;margin-top:4px;padding:3px 6px;border:1px solid #ddd6fe;border-radius:5px;font-size:0.82rem;box-sizing:border-box;background:white;">
</div>
<a href="${f.data}" download="${f.name}" class="btn btn-secondary btn-small" style="white-space:nowrap;border-color:#a5b4fc;color:#6d28d9;">⬇ Download</a>
<button type="button" class="btn btn-danger btn-small" onclick="if(confirm('Remove this file?')){dataAnalysisFiles.splice(${i},1);renderDataAnalysisPreview();autoSave();}" style="white-space:nowrap;">🗑</button>
</div>
${csvHTML}${originBlock}
</div>`;
    }).join('');
}

function _renderDAViewSection(exp) {
    const da = exp.dataAnalysis;
    if (!da || !da.files || !da.files.length) return '';
    // Make files accessible for previewOriginFile calls from view mode
    window._daViewFiles = da.files;
    let html = `<div class="section-title">📊 Data Analysis</div>`;
    html += `<div style="display:flex;flex-direction:column;gap:10px;margin-bottom:16px;">`;
    da.files.forEach(f => {
        const icon = _daFileIcon(f.name);
        const csvHTML = f.previewRows ? _buildCSVPreviewHTML(f.previewRows) : '';
        const originBlock = _isOriginFile(f.name) ? _buildOriginPreviewBlock(f, -1, true) : '';
        html += `<div style="border:2px solid #ddd6fe;border-radius:10px;background:#faf5ff;padding:10px 14px;">
<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
<span style="font-size:1.5rem;">${icon}</span>
<div style="flex:1;min-width:0;">
<div style="font-weight:700;font-size:0.9rem;color:#374151;">${escHtml(f.name)}</div>
${f.notes ? `<div style="font-size:0.82rem;color:#6b7280;margin-top:2px;">${escHtml(f.notes)}</div>` : ''}
</div>
<a href="${f.data}" download="${f.name}" style="padding:5px 12px;background:#7c3aed;color:white;border-radius:6px;text-decoration:none;font-size:0.82rem;white-space:nowrap;">⬇ Download</a>
</div>
${csvHTML}${originBlock}
</div>`;
    });
    html += `</div>`;
    return html;
}

// ════════════════════════════════════════════════════════════
//  SERIALIZATION
// ════════════════════════════════════════════════════════════
function serChems(chems){return(chems||[]).map(c=>({...c,userFields:[...(c.userFields||[])]}));}
function serVessels(vessels){return(vessels||[]).map(v=>({...v,reagents:serChems(v.reagents),products:serChems(v.products)}));}
function _serCellSections(cell){if(cell.sections)return cell.sections.map(sec=>({...sec,vessels:serVessels(sec.vessels||[]),steps:(sec.steps||[]).map(s=>({...s,reagents:serChems(s.reagents||[]),products:serChems(s.products||[])}))}));return[{id:'s0',vessels:serVessels(cell.vessels||[]),steps:(cell.steps||[]).map(s=>({...s,reagents:serChems(s.reagents||[]),products:serChems(s.products||[])}))}];}
function serPhases(phs){return(phs||[]).map(ph=>({...ph,vessels:serVessels(ph.vessels),solutionFlasks:(ph.solutionFlasks||[]),gridCells:(ph.gridCells||[]).map(cell=>{const{vessels:_v,steps:_s,...rest}=cell;return{...rest,sections:_serCellSections(cell)};})}));}
function deserChems(chems){return(chems||[]).map(c=>({...c,userFields:new Set(c.userFields||[])}));}
function deserVessels(vessels){return(vessels||[]).map(v=>({...v,reagents:deserChems(v.reagents),products:deserChems(v.products)}));}
function deserPhases(phs){return(phs||[]).map(ph=>{const cc=(ph.coinCells||[]).map(c=>{const obj={...c};CC_LAYER_FIELDS.forEach(f=>{if(!(f in obj))obj[f]='';});if(!obj.eisEntries)obj.eisEntries=[];if(!obj.gcdEntries)obj.gcdEntries=[];if(!obj.instrumentDatasets)obj.instrumentDatasets=[];return obj;});return{...ph,vessels:deserVessels(ph.vessels||[]),solutionFlasks:(ph.solutionFlasks||[]),gridCells:(ph.gridCells||[]).map(cell=>{const{vessels:_vc,steps:_sc,...rest}=cell;const rawSecs=cell.sections||[{id:'s0',vessels:cell.vessels||[],steps:cell.steps||[]}];const sections=rawSecs.map(sec=>({...sec,vessels:deserVessels(sec.vessels||[]),steps:(sec.steps||[]).map(step=>{const r=step.reagents||step.vessels?.[0]?.reagents||[];const p=step.products||step.vessels?.[0]?.products||[];return{...step,reagents:deserChems(r),products:deserChems(p)};})}));return{...rest,sections};}),coinCells:cc,procedure:ph.procedure||'',observation:ph.observation||'',images:ph.images||[],gridRowAxisLabel:ph.gridRowAxisLabel||'',gridColAxisLabel:ph.gridColAxisLabel||''};});}

// ════════════════════════════════════════════════════════════
//  SAVE
// ════════════════════════════════════════════════════════════
function saveExperiment(event,isAutosave=false){
    if(event)event.preventDefault();
    const title=document.getElementById('expTitle').value;if(!title&&!isAutosave)return;
    syncAllEditors();
    const iaEl=document.getElementById('expInitialAssumptions');
    const exp={id:currentExperimentId||Date.now().toString(),title,dateStart:document.getElementById('expDateStart').value||'',dateEnd:document.getElementById('expDateEnd').value,phases:serPhases(phases),instrumentDatasets:(experiments.find(e=>e.id===currentExperimentId)||{}).instrumentDatasets||[],initialAssumptions:iaEl?iaEl.innerHTML:'',initialAssumptionImages:initialAssumptionImages.map(img=>({...img})),procedure:'',observations:'',finalObservation:serializeEditor(document.getElementById('expFinalObservation')),obsDateStart:document.getElementById('expObsDateStart').value,obsTimeStart:document.getElementById('expObsTimeStart').value,obsDateEnd:document.getElementById('expObsDateEnd').value,obsTimeEnd:document.getElementById('expObsTimeEnd').value,results:serializeEditor(document.getElementById('expResults')),experimentalResults:{eisEntries:eisEntries.map(e=>({...e})),gcdEntries:gcdEntries.map(e=>({...e}))},bibliography:document.getElementById('expBibliography').value,tags:document.getElementById('expTags').value.split(',').map(t=>t.trim()).filter(Boolean),status:document.getElementById('expStatus').value||'todo',media:uploadedMedia,documents:uploadedDocs.map(d=>({...d})),dataAnalysis:{enabled:dataAnalysisEnabled,files:dataAnalysisFiles.map(f=>({...f}))},questions:expQuestions.map(q=>({...q}))};
    if(currentExperimentId){
        const idx=experiments.findIndex(e=>e.id===currentExperimentId);
        if(idx>=0){experiments[idx]=exp;}else{experiments.unshift(exp);}
    }else{experiments.unshift(exp);currentExperimentId=exp.id;}
    saveToLocalStorage();renderExperiments();if(!isAutosave)closeModal('experimentModal');
}

// ════════════════════════════════════════════════════════════
//  VIEW MODAL — COLLAPSIBLE SECTIONS
// ════════════════════════════════════════════════════════════
function initViewSectionToggles() {
    const detail = document.getElementById('detailView');
    if (!detail) return;

    // Inject styles once
    if (!document.getElementById('view-section-style')) {
        const style = document.createElement('style');
        style.id = 'view-section-style';
        style.textContent = `
            .view-section { margin-bottom: 4px; }
            .view-section-title {
                display: flex;
                align-items: center;
                justify-content: space-between;
                cursor: pointer;
                user-select: none;
                border-radius: 8px;
                padding: 4px 10px 4px 4px;
                transition: background 0.15s;
            }
            .view-section-title:hover { background: rgba(102,126,234,0.07); }
            .view-section-chevron {
                font-size: 0.8rem;
                color: #aaa;
                transition: transform 0.2s;
                margin-left: 8px;
                flex-shrink: 0;
            }
            .view-section-body {
                overflow: hidden;
                transition: max-height 0.28s ease, opacity 0.22s ease;
            }
            .view-section-body.vs-collapsed {
                max-height: 0 !important;
                opacity: 0;
                pointer-events: none;
            }
            .view-section-title.vs-closed .view-section-chevron {
                transform: rotate(-90deg);
            }
        `;
        document.head.appendChild(style);
    }

    // Find all .section-title elements inside detailView and wrap them
    const titles = Array.from(detail.querySelectorAll('.section-title'));
    titles.forEach(titleEl => {
        // Save parent BEFORE moving any nodes
        const parent = titleEl.parentElement;
        if (!parent) return;

        // Collect all sibling nodes that belong to this section
        // (everything up to the next .section-title or .action-buttons)
        const siblings = [];
        let next = titleEl.nextElementSibling;
        while (next && !next.classList.contains('section-title') && !next.classList.contains('action-buttons')) {
            siblings.push(next);
            next = next.nextElementSibling;
        }

        // Create wrapper — insert it where titleEl currently sits
        const section = document.createElement('div');
        section.className = 'view-section';
        parent.insertBefore(section, titleEl);  // placeholder in the right spot

        // Add chevron to title
        titleEl.classList.add('view-section-title');
        const chevron = document.createElement('span');
        chevron.className = 'view-section-chevron';
        chevron.textContent = '▾';
        titleEl.appendChild(chevron);

        // Build body wrapper and move siblings into it
        const body = document.createElement('div');
        body.className = 'view-section-body';
        siblings.forEach(s => body.appendChild(s));

        // Now move title + body into section
        section.appendChild(titleEl);
        section.appendChild(body);

        // Set initial max-height after paint so transition works later
        requestAnimationFrame(() => {
            body.style.maxHeight = body.scrollHeight + 'px';
        });

        // Toggle on click
        titleEl.addEventListener('click', () => {
            const collapsed = body.classList.contains('vs-collapsed');
            if (collapsed) {
                body.classList.remove('vs-collapsed');
                body.style.maxHeight = body.scrollHeight + 'px';
                titleEl.classList.remove('vs-closed');
            } else {
                body.style.maxHeight = body.scrollHeight + 'px'; // ensure value set before transition
                requestAnimationFrame(() => {
                    body.classList.add('vs-collapsed');
                    titleEl.classList.add('vs-closed');
                });
            }
        });
    });
}


// ════════════════════════════════════════════════════════════
//  IMPORT / EXPORT
// ════════════════════════════════════════════════════════════
function importExperimentsData(event){const file=event.target.files[0];if(!file)return;const reader=new FileReader();reader.onload=e=>{try{const data=JSON.parse(e.target.result);if(Array.isArray(data)){data.forEach(importedExp=>{const existingIdx=experiments.findIndex(ex=>ex.id===importedExp.id);if(existingIdx>=0){if(confirm(`Experiment "${importedExp.title}" already exists. Overwrite it?`))experiments[existingIdx]=importedExp;}else experiments.push(importedExp);});}else if(data.id&&data.title){const existingIdx=experiments.findIndex(ex=>ex.id===data.id);if(existingIdx>=0){if(confirm(`Experiment "${data.title}" already exists. Overwrite it?`))experiments[existingIdx]=data;}else experiments.push(data);}saveToLocalStorage();renderExperiments();alert("Import completed successfully!");}catch(err){alert("Error: The file is not valid JSON.");}};reader.readAsText(file);event.target.value='';}

// ════════════════════════════════════════════════════════════
//  RENDER EXPERIMENTS GRID
// ════════════════════════════════════════════════════════════
function renderExperiments(filtered=null){const grid=document.getElementById('experimentsGrid');const list=filtered??experiments;if(!list.length){grid.innerHTML=`<div style="text-align:center;padding:60px 20px;background:white;border-radius:15px;box-shadow:0 5px 20px rgba(0,0,0,0.1);"><h2 style="color:#999;margin-bottom:20px;">📝 No experiments found</h2><p>${filtered?'Try different search terms':'Click "New Experiment" to get started!'}</p></div>`;return;}grid.innerHTML=list.map(exp=>{const phs=deserPhases(exp.phases||[]);const ac=phs.flatMap(p=>(p.vessels||[]).flatMap(v=>[...(v.reagents||[]),...(v.products||[])]));const dr=exp.dateStart?(exp.dateEnd?`${new Date(exp.dateStart).toLocaleDateString()} – ${new Date(exp.dateEnd).toLocaleDateString()}`:new Date(exp.dateStart).toLocaleDateString()):'No date';const prevText=exp.initialAssumptions||'';
    // Build bibliography snippet: take first 2 refs, truncate long lines
    let biblioHtml='';
    if(exp.bibliography&&exp.bibliography.trim()){
        const refs=exp.bibliography.trim().split(/\n+/).filter(r=>r.trim());
        const shown=refs.slice(0,2);
        const more=refs.length-shown.length;
        const lines=shown.map(r=>{const t=r.trim();return`<div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;" title="${t.replace(/"/g,'&quot;')}">${t}</div>`;}).join('');
        biblioHtml=`<div style="margin-top:12px;padding-top:10px;border-top:1.5px dashed #e1e8ed;font-size:0.78rem;color:#888;line-height:1.5;">
            <span style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#b0b0c0;display:block;margin-bottom:4px;">📚 Bibliography</span>
            ${lines}${more>0?`<div style="color:#b0b0c0;font-style:italic;">+${more} more…</div>`:''}
        </div>`;
    }
    const sc=exp.status||'todo';const sl={'todo':'To Do','in-progress':'In Progress','completed':'Completed'}[sc]||'To Do';
    return`<div class="experiment-card status-${sc}" onclick="viewExperiment('${exp.id}')"><span class="exp-status-badge badge-${sc}">${sl}</span><div class="experiment-title">${exp.title}</div><div class="experiment-date">📅 ${dr}</div><div class="experiment-preview">${renderProcedureForView(prevText,ac)||'No description'}</div>${(exp.tags||[]).map(t=>`<span class="tag">${t}</span>`).join('')}${biblioHtml}</div>`;}).join('');
    const qPanel=document.getElementById('questionsPanel');if(qPanel&&qPanel.style.display!=='none'&&typeof renderQuestionsPanel==='function')renderQuestionsPanel();
}

// ════════════════════════════════════════════════════════════
//  VIEW EXPERIMENT
// ════════════════════════════════════════════════════════════
function viewExperiment(id){
    const exp=experiments.find(e=>e.id===id);if(!exp)return;
    const phs=deserPhases(exp.phases||[]);
    const ac=phs.flatMap(p=>(p.vessels||[]).flatMap(v=>[...(v.reagents||[]),...(v.products||[])]));
    const dr=exp.dateStart?(exp.dateEnd?`${new Date(exp.dateStart).toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'})} – ${new Date(exp.dateEnd).toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}`:new Date(exp.dateStart).toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'})):'No date';
    let html=`<h2>${exp.title}</h2><p style="color:#999;margin-bottom:24px;">📅 ${dr}</p>`;
    if((exp.initialAssumptions&&exp.initialAssumptions.trim())||(exp.initialAssumptionImages&&exp.initialAssumptionImages.length)){
        html+=`<div class="section-title">📝 Initial Assumptions</div>`;
        if(exp.initialAssumptions&&exp.initialAssumptions.trim())
            html+=`<div class="detail-content">${exp.initialAssumptions}</div>`;
        if(exp.initialAssumptionImages&&exp.initialAssumptionImages.length){
            html+=`<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:8px;">`;
            exp.initialAssumptionImages.forEach(img=>{
                html+=`<div style="display:inline-block;vertical-align:top;max-width:220px;"><img src="${img.data}" style="width:220px;height:145px;object-fit:cover;border-radius:8px;border:2px solid #e1e8ed;display:block;cursor:zoom-in;" onclick="openImageLightbox(this.src,'')">`;
                if(img.caption)html+=`<div style="font-size:0.82rem;color:#666;margin-top:4px;text-align:center;">${img.caption}</div>`;
                html+=`</div>`;
            });
            html+=`</div>`;
        }
    }
    if(phs.length){
        html+=`<div class="section-title">🧪 Chemicals</div>`;
        phs.forEach(ph=>{
            const phTimeStr=formatDateTime(ph.dateStart,ph.timeStart)||formatDateTime(ph.dateEnd,ph.timeEnd)?`<span style="font-size:0.85rem;color:#888;font-weight:normal;margin-left:10px;">(Start: ${formatDateTime(ph.dateStart,ph.timeStart)||'--'} | End: ${formatDateTime(ph.dateEnd,ph.timeEnd)||'--'})</span>`:'';
            html+=`<div class="phase-section-title">${ph.name} ${phTimeStr}</div>`;
            (ph.vessels||[]).forEach(v=>{
                html+=`<div class="vessel-view-title">📦 ${v.name}</div>`;
                const renderSlot=(chems,bg,border,nc,label)=>{if(!(chems||[]).length)return;html+=`<div class="rp-section-title">${label}</div>`;chems.forEach(c=>{const d=runCalc(c,sigFig3);let params=[];if(d.soluteMass)params.push(`Solute Mass: <span class="chem-print-bold">${d.soluteMass}g</span>`);if(d.solutionMass)params.push(`Solution Mass: <span class="chem-print-bold">${d.solutionMass}g</span>`);if(d.molarMass)params.push(`MW: ${d.molarMass}g/mol`);if(d.moles)params.push(`Moles: ${d.moles}mol`);if(d.concentration)params.push(`Conc.: ${d.concentration}M`);if(d.volume)params.push(`Vol.: <span class="chem-print-bold">${d.volume}mL</span>`);if(d.density)params.push(`ρ: ${d.density}g/mL`);if(d.solvent)params.push(`Solvent: ${d.solvent}`);html+=`<div style="background:${bg};padding:10px 14px;border-radius:8px;border:2px solid ${border};margin-bottom:6px;"><strong style="color:${nc};">${formatText(c.name)}</strong>${params.length?`<br><span style="color:#666;font-size:0.9rem;">${params.join(', ')}</span>`:''}</div>`;});const{tv,tm}=calcTotals(chems);if(tv>0||tm>0)html+=`<div class="total-row" style="margin-bottom:10px;">${tv>0?`Total Volume: <strong>${sigFig3(tv)} mL</strong>`:''} ${tm>0?`Total Mass: <strong>${sigFig3(tm)} g</strong>`:''}</div>`;};
                renderSlot(v.reagents,'#f8f9ff','#e1e8ed','#667eea','Reagents');
                renderSlot(v.products,'#f0fdf4','#bbf7d0','#16a34a','Products');
            });
            (ph.solutionFlasks||[]).forEach(fl=>{
                const fmt=v=>v===null?'—':(v<0.001?v.toExponential(3):parseFloat(v.toPrecision(4)).toString());
                html+=`<div class="vessel-view-title" style="color:#0e7490;">🧪 ${escHtml(fl.name)} — Solvent: ${escHtml(fl.solvent||'—')}, V<sub>tot</sub> = ${fl.totalVolume||'—'} mL</div>`;
                if((fl.solutes||[]).length){html+=`<table style="width:100%;border-collapse:collapse;font-size:0.88rem;margin-bottom:8px;"><thead><tr style="background:#ecfeff;"><th style="padding:5px 8px;border:1px solid #a5f3fc;text-align:left;">Solute</th><th style="padding:5px 8px;border:1px solid #a5f3fc;text-align:center;">MW (g/mol)</th><th style="padding:5px 8px;border:1px solid #a5f3fc;text-align:center;">Conc. (M)</th><th style="padding:5px 8px;border:1px solid #a5f3fc;text-align:center;">Moles</th><th style="padding:5px 8px;border:1px solid #a5f3fc;text-align:center;">Mass (g)</th></tr></thead><tbody>`;fl.solutes.forEach(s=>{const{moles,mass}=calcSoluteValues(s,fl.totalVolume);html+=`<tr><td style="padding:5px 8px;border:1px solid #e0f7fa;">${escHtml(s.name||'—')}</td><td style="padding:5px 8px;border:1px solid #e0f7fa;text-align:center;">${s.molarMass||'—'}</td><td style="padding:5px 8px;border:1px solid #e0f7fa;text-align:center;">${s.concentration||'—'}</td><td style="padding:5px 8px;border:1px solid #e0f7fa;text-align:center;font-weight:600;color:#4338ca;">${moles===null?'—':fmt(moles)}</td><td style="padding:5px 8px;border:1px solid #e0f7fa;text-align:center;font-weight:600;color:#16a34a;">${mass===null?'—':fmt(mass)}</td></tr>`;});html+=`</tbody></table>`;}else{html+='<p style="color:#aaa;font-size:0.85rem;padding:4px 0;">No solutes.</p>';}
            });
            if(ph.simpleTable){html+=`<div class="rp-section-title" style="margin-top:15px;">📊 Simple Table</div><div class="table-display"><table style="width:100%;border-collapse:collapse;"><tbody>`;ph.simpleTable.data.forEach((row,r)=>{html+=`<tr>${row.map((cell,c)=>{const v=cell&&cell.startsWith('=')?evalCellFormula(cell,ph.simpleTable.data,r,c):cell;return`<td style="border:1px solid #e1e8ed;padding:8px;">${formatText(v)}</td>`;}).join('')}</tr>`;});html+=`</tbody></table></div>`;}
            if(ph.coinCells&&ph.coinCells.length>0){
                html+=`<div class="rp-section-title" style="margin-top:15px;">🔋 Coin Cell Battery Stack</div>`;
                ph.coinCells.forEach((cc,idx)=>{
                    const ccViewId=`view-cc-${cc.id}-${idx}`;
                    const badgesHTML=buildCCBadgesHTML(cc);
                    let layerRows='';
                    LAYERS_VIEW.forEach(([field,cssClass,label])=>{layerRows+=`<div class="cc-layer-row ${cssClass}"><div class="cc-layer-color-bar"></div><div class="cc-layer-content"><div class="cc-layer-label">${label}</div><div style="padding:5px 8px;font-size:0.88rem;color:${cc[field]?'#1f2937':'#9ca3af'};font-style:${cc[field]?'normal':'italic'};">${cc[field]||'—'}</div></div></div>`;});
                    const ccEisList=cc.eisEntries||[];const ccGcdList=cc.gcdEntries||[];
                    let ccResultsHtml='';
                    if(ccEisList.length){ccResultsHtml+=`<div style="background:#f8f9ff;border-top:2px solid #c7d2fe;padding:10px 14px;"><div style="font-size:0.88rem;font-weight:700;color:#667eea;margin-bottom:6px;">🔌 EIS — Impedance Spectroscopy</div><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:0.85rem;"><thead><tr style="background:#eef2ff;"><th style="padding:6px 10px;text-align:left;border:1px solid #c7d2fe;color:#4338ca;">Sample / Label</th><th style="padding:6px 10px;text-align:center;border:1px solid #c7d2fe;color:#4338ca;">R<sub>s</sub> (Ω)</th><th style="padding:6px 10px;text-align:center;border:1px solid #c7d2fe;color:#4338ca;">R<sub>p</sub> (Ω)</th><th style="padding:6px 10px;text-align:left;border:1px solid #c7d2fe;color:#4338ca;">Notes</th></tr></thead><tbody>${ccEisList.map((e,i)=>`<tr style="background:${i%2===0?'white':'#f8f9ff'};"><td style="padding:6px 10px;border:1px solid #e1e8ed;">${e.label||'—'}</td><td style="padding:6px 10px;border:1px solid #e1e8ed;text-align:center;font-weight:600;">${e.rs||'—'}</td><td style="padding:6px 10px;border:1px solid #e1e8ed;text-align:center;font-weight:600;">${e.rct||'—'}</td><td style="padding:6px 10px;border:1px solid #e1e8ed;">${e.notes||''}</td></tr>`).join('')}</tbody></table></div></div>`;}
                    if(ccGcdList.length){ccResultsHtml+=`<div style="background:#f0fdf4;border-top:2px solid #86efac;padding:10px 14px;"><div style="font-size:0.88rem;font-weight:700;color:#16a34a;margin-bottom:6px;">🔋 GCD — Galvanostatic Charge-Discharge</div><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:0.85rem;"><thead><tr style="background:#f0fdf4;"><th style="padding:6px 10px;text-align:left;border:1px solid #86efac;color:#15803d;">Sample / Label</th><th style="padding:6px 10px;text-align:center;border:1px solid #86efac;color:#15803d;">Capacitance</th><th style="padding:6px 10px;text-align:center;border:1px solid #86efac;color:#15803d;">Current Density</th><th style="padding:6px 10px;text-align:center;border:1px solid #86efac;color:#15803d;">CE (%)</th><th style="padding:6px 10px;text-align:left;border:1px solid #86efac;color:#15803d;">Notes</th></tr></thead><tbody>${ccGcdList.map((e,i)=>`<tr style="background:${i%2===0?'white':'#f0fdf4'};"><td style="padding:6px 10px;border:1px solid #bbf7d0;">${e.label||'—'}</td><td style="padding:6px 10px;border:1px solid #bbf7d0;text-align:center;font-weight:600;">${e.capacitance?`${e.capacitance} ${e.unit||'F/g'}`:'—'}</td><td style="padding:6px 10px;border:1px solid #bbf7d0;text-align:center;font-weight:600;">${e.currentDensity?`${e.currentDensity} ${e.currentUnit||'A/g'}`:'—'}</td><td style="padding:6px 10px;border:1px solid #bbf7d0;text-align:center;">${e.coulombicEff?`${e.coulombicEff}%`:'—'}</td><td style="padding:6px 10px;border:1px solid #bbf7d0;">${e.notes||''}</td></tr>`).join('')}</tbody></table></div></div>`;}
                    const ccInstrDatasets=cc.instrumentDatasets||[];
                    const ccInstrViewHtml=ccInstrDatasets.length?`<div style="background:#f8f8ff;border-top:2px solid #e1e8ed;padding:10px 14px;"><div style="font-size:0.88rem;font-weight:700;color:#374151;margin-bottom:8px;">📈 Instrument Data</div><div id="cc-view-instr-${cc.id}"></div></div>`:'';
                    html+=`<div class="cc-wrapper" id="${ccViewId}" style="margin-bottom:12px;">
<div class="cc-collapsed" onclick="document.getElementById('${ccViewId}').classList.toggle('cc-open')">
<div class="cc-photo-thumb">${CC_PHOTO_SVG}</div>
<div class="cc-collapsed-info"><div class="cc-collapsed-name">${cc.name||'Coin Cell'}</div><div class="cc-layer-badges">${badgesHTML||'<span style="color:#9ca3af;font-size:0.78rem;font-style:italic;">No data</span>'}</div>${buildCCResultBadgesHTML(cc)}</div>
<div class="cc-chevron">▾</div></div>
<div class="cc-expanded"><div class="cc-exploded-layout">
<div class="cc-exploded-image-col">${CC_EXPLODED_SVG}</div>
<div class="cc-layers-col">${layerRows}</div>
</div>${cc.comment?`<div style="background:#fffbeb;border-top:2px solid #fcd34d;padding:10px 14px;"><div style="font-size:0.88rem;font-weight:700;color:#b45309;margin-bottom:4px;">💬 Comment</div><div style="color:#1f2937;font-size:0.88rem;white-space:pre-wrap;">${cc.comment}</div></div>`:''}${ccResultsHtml}${ccInstrViewHtml}</div></div>`;
                });
            }
            if(ph.images&&ph.images.length>0){
                html+=`<div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:12px;">`;
                ph.images.forEach(img=>{const capAttr=(img.caption||'').replace(/"/g,'&quot;').replace(/'/g,'&#39;');html+=`<div style="text-align:center;"><img src="${img.data}" style="width:180px;height:120px;object-fit:cover;border-radius:8px;border:2px solid #e1e8ed;cursor:zoom-in;" onclick="openImageLightbox(this.src,'${capAttr}')" title="Click to zoom">${img.caption?`<div style="font-size:0.8rem;color:#666;margin-top:3px;max-width:180px;">${img.caption}</div>`:''}</div>`;});
                html+=`</div>`;
            }
            if(ph.gridRows>0&&ph.gridCols>0){
                html+=`<div class="rp-section-title" style="margin-top:15px;">📋 Advanced Grid Layout</div><div class="table-display"><table><thead><tr><th></th>`;
                for(let c=0;c<ph.gridCols;c++)html+=`<th style="text-align:center;">${formatText(ph.gridColLabels[c]||`Col ${c+1}`)}</th>`;
                html+=`</tr></thead><tbody>`;
                for(let r=0;r<ph.gridRows;r++){html+=`<tr><th>${formatText(ph.gridRowLabels[r]||`Row ${r+1}`)}</th>`;for(let c=0;c<ph.gridCols;c++){const cell=(ph.gridCells||[]).find(x=>x.row===r&&x.col===c);let cellHtml='';if(cell){const _secs=cell.sections||[{vessels:cell.vessels||[],steps:cell.steps||[]}];_secs.forEach(sec=>{(sec.vessels||[]).forEach(v=>{const hasR=v.reagents?.length>0;const hasP=v.products?.length>0;if(hasR||hasP){cellHtml+=`<div style="font-size:0.85rem;border-bottom:1px solid #e1e8ed;margin-bottom:6px;padding-bottom:4px;"><strong style="color:#333;">📦 ${v.name}</strong><br>`;if(hasR)cellHtml+=`<span style="color:#667eea;">R:</span> `+v.reagents.map(rg=>chemDisplayTextGrid(rg)).join(', ')+'<br>';if(hasP)cellHtml+=`<span style="color:#16a34a;">P:</span> `+v.products.map(pg=>chemDisplayTextGrid(pg)).join(', ')+'<br>';cellHtml+=`</div>`;}});(sec.steps||[]).forEach((step,si)=>{const hasR=(step.reagents||[]).length>0;const hasP=(step.products||[]).length>0;if(!hasR&&!hasP&&!step.notes)return;cellHtml+=`<div style="margin-top:${si>0?'8px':'4px'};border-left:3px solid #c7d2fe;padding-left:8px;"><div style="font-size:0.82rem;font-weight:700;color:#4338ca;margin-bottom:3px;display:flex;align-items:center;gap:4px;"><span style="background:#667eea;color:white;border-radius:50%;width:15px;height:15px;display:inline-flex;align-items:center;justify-content:center;font-size:0.6rem;font-weight:800;flex-shrink:0;">${si+1}</span>${step.name}</div>`;if(step.dateStart||step.timeStart||step.dateEnd||step.timeEnd){const dtParts=[];if(step.dateStart||step.timeStart)dtParts.push('Start: '+formatDateTime(step.dateStart,step.timeStart));if(step.dateEnd||step.timeEnd)dtParts.push('End: '+formatDateTime(step.dateEnd,step.timeEnd));cellHtml+=`<div style="font-size:0.78rem;color:#6b7280;margin-bottom:3px;">⏱ ${dtParts.join(' | ')}</div>`;}if(step.notes)cellHtml+=`<div style="font-size:0.8rem;color:#555;margin-bottom:3px;font-style:italic;">${step.notes}</div>`;if(hasR)cellHtml+=`<div style="font-size:0.82rem;margin-bottom:2px;"><span style="color:#667eea;font-weight:600;">R:</span> `+(step.reagents||[]).map(c=>chemDisplayTextGrid(c)).join(', ')+'</div>';if(hasP)cellHtml+=`<div style="font-size:0.82rem;"><span style="color:#16a34a;font-weight:600;">P:</span> `+(step.products||[]).map(c=>chemDisplayTextGrid(c)).join(', ')+'</div>';cellHtml+=`</div>`;});});}html+=`<td style="vertical-align:top;min-width:140px;">${cellHtml}</td>`;}html+=`</tr>`;}
                html+=`</tbody></table></div>`;
            }
            if(ph.procedure&&ph.procedure.trim()!==''){const phTimeStr=formatDateTime(ph.dateStart,ph.timeStart)||formatDateTime(ph.dateEnd,ph.timeEnd)?`<span style="font-size:0.85rem;color:#888;font-weight:normal;margin-left:8px;">(Start: ${formatDateTime(ph.dateStart,ph.timeStart)||'--'} | End: ${formatDateTime(ph.dateEnd,ph.timeEnd)||'--'})</span>`:'';html+=`<div class="rp-section-title" style="margin-top:14px;color:#667eea;">🔹 Procedure ${phTimeStr}</div><div class="detail-content" style="margin-bottom:10px;">${renderProcedureForView(ph.procedure,ac)}</div>`;}
            if(ph.observation&&ph.observation.trim()!==''){html+=`<div class="rp-section-title" style="margin-top:8px;color:#d97706;">👁️ Observations</div><div class="detail-content" style="margin-bottom:10px;">${renderProcedureForView(ph.observation,ac)}</div>`;}
        });
    }
    if(exp.procedure){html+=`<div class="section-title">📋 Procedure (general)</div><div class="detail-content" style="margin-bottom:10px;">${renderProcedureForView(exp.procedure,ac)}</div>`;}
    let hasAnyObservation=false;let obsHtml='';if(exp.observations){hasAnyObservation=true;obsHtml+=`<div class="detail-content" style="margin-bottom:10px;">${renderProcedureForView(exp.observations,ac)}</div>`;}if(exp.finalObservation&&exp.finalObservation.trim()!==''){hasAnyObservation=true;const obsTimeStr=formatDateTime(exp.obsDateStart,exp.obsTimeStart)||formatDateTime(exp.obsDateEnd,exp.obsTimeEnd)?`<span style="font-size:0.85rem;color:#888;font-weight:normal;margin-left:10px;">(Start: ${formatDateTime(exp.obsDateStart,exp.obsTimeStart)||'--'} | End: ${formatDateTime(exp.obsDateEnd,exp.obsTimeEnd)||'--'})</span>`:'';obsHtml+=`<div class="rp-section-title" style="margin-top:10px;color:#333;">Final Observations ${obsTimeStr}</div><div class="detail-content" style="margin-bottom:10px;">${renderProcedureForView(exp.finalObservation,ac)}</div>`;}if(hasAnyObservation)html+=`<div class="section-title">👁️ Final Observations</div>${obsHtml}`;
    if(exp.results)html+=`<div class="section-title">✅ Results</div><div class="detail-content">${renderProcedureForView(exp.results,ac)}</div>`;
    const er=exp.experimentalResults||{};const eisList=er.eisEntries||[];const gcdList=er.gcdEntries||[];
    if(eisList.length||gcdList.length){
        html+=`<div class="section-title">⚡ Experimental Results</div>`;
        if(eisList.length){
            html+=`<div style="margin-bottom:16px;"><div style="font-size:0.88rem;font-weight:700;color:#667eea;margin-bottom:8px;">🔌 EIS — Impedance Spectroscopy</div><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:0.88rem;"><thead><tr style="background:#eef2ff;"><th style="padding:8px 12px;text-align:left;border:1px solid #c7d2fe;color:#4338ca;font-weight:700;">Sample / Label</th><th style="padding:8px 12px;text-align:center;border:1px solid #c7d2fe;color:#4338ca;font-weight:700;">R<sub>s</sub> (Ω)</th><th style="padding:8px 12px;text-align:center;border:1px solid #c7d2fe;color:#4338ca;font-weight:700;">R<sub>p</sub> (Ω)</th><th style="padding:8px 12px;text-align:left;border:1px solid #c7d2fe;color:#4338ca;font-weight:700;">Notes</th></tr></thead><tbody>${eisList.map((e,i)=>`<tr style="background:${i%2===0?'white':'#f8f9ff'};"><td style="padding:8px 12px;border:1px solid #e1e8ed;">${e.label||'—'}</td><td style="padding:8px 12px;border:1px solid #e1e8ed;text-align:center;font-weight:600;color:#374151;">${e.rs||'—'}</td><td style="padding:8px 12px;border:1px solid #e1e8ed;text-align:center;font-weight:600;color:#374151;">${e.rct||'—'}</td><td style="padding:8px 12px;border:1px solid #e1e8ed;color:#666;">${e.notes||''}</td></tr>`).join('')}</tbody></table></div></div>`;
        }
        if(gcdList.length){
            html+=`<div><div style="font-size:0.88rem;font-weight:700;color:#16a34a;margin-bottom:8px;">🔋 GCD — Galvanostatic Charge-Discharge</div><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:0.88rem;"><thead><tr style="background:#f0fdf4;"><th style="padding:8px 12px;text-align:left;border:1px solid #86efac;color:#15803d;font-weight:700;">Sample / Label</th><th style="padding:8px 12px;text-align:center;border:1px solid #86efac;color:#15803d;font-weight:700;">Capacitance</th><th style="padding:8px 12px;text-align:center;border:1px solid #86efac;color:#15803d;font-weight:700;">Current Density</th><th style="padding:8px 12px;text-align:center;border:1px solid #86efac;color:#15803d;font-weight:700;">CE (%)</th><th style="padding:8px 12px;text-align:left;border:1px solid #86efac;color:#15803d;font-weight:700;">Notes</th></tr></thead><tbody>${gcdList.map((e,i)=>`<tr style="background:${i%2===0?'white':'#f0fdf4'};"><td style="padding:8px 12px;border:1px solid #bbf7d0;">${e.label||'—'}</td><td style="padding:8px 12px;border:1px solid #bbf7d0;text-align:center;font-weight:600;color:#374151;">${e.capacitance?`${e.capacitance} ${e.unit||'F/g'}`:'—'}</td><td style="padding:8px 12px;border:1px solid #bbf7d0;text-align:center;font-weight:600;color:#374151;">${e.currentDensity?`${e.currentDensity} ${e.currentUnit||'A/g'}`:'—'}</td><td style="padding:8px 12px;border:1px solid #bbf7d0;text-align:center;">${e.coulombicEff?`${e.coulombicEff}%`:'—'}</td><td style="padding:8px 12px;border:1px solid #bbf7d0;color:#666;">${e.notes||''}</td></tr>`).join('')}</tbody></table></div></div>`;
        }
    }
    if(exp.media?.length){html+=`<div class="section-title">📸 Media</div>`;exp.media.forEach(m=>{html+=`<div class="media-full-container">`;if(m.title)html+=`<div class="media-title">${m.title}</div>`;html+=m.type==='image'?`<img src="${m.data}" style="width:100%;max-width:800px;height:auto;border-radius:10px;box-shadow:0 5px 15px rgba(0,0,0,0.2);display:block;margin:0 auto;">`:`<video src="${m.data}" controls style="width:100%;max-width:800px;border-radius:10px;display:block;margin:0 auto;"></video>`;if(m.caption)html+=`<div class="media-caption">${m.caption}</div>`;html+=`</div>`;});}
html+=_renderDAViewSection(exp);
if(exp.documents?.length){html+=`<div class="section-title">📄 Attached Documents</div><div style="display:flex;flex-direction:column;gap:8px;margin-bottom:16px;">`;exp.documents.forEach(d=>{html+=`<div style="display:flex;align-items:center;gap:10px;padding:8px 12px;border:2px solid #c7d2fe;border-radius:8px;background:#f8f9ff;"><span style="font-size:1.4rem;">📄</span><div style="flex:1;min-width:0;"><div style="font-weight:600;font-size:0.88rem;color:#374151;">${d.name}</div>${d.description?`<div style="font-size:0.82rem;color:#6b7280;margin-top:2px;">${d.description}</div>`:''}</div><a href="${d.data}" download="${d.name}" style="padding:5px 12px;background:#667eea;color:white;border-radius:6px;text-decoration:none;font-size:0.82rem;white-space:nowrap;">⬇ Download</a></div>`;});html+=`</div>`;}
    if(exp.bibliography)html+=`<div class="section-title">📚 Bibliography</div><div class="detail-content">${formatText(exp.bibliography)}</div>`;
    if(exp.tags?.length)html+=`<div class="section-title">🏷️ Tags</div><div style="margin-top:8px;">${exp.tags.map(t=>`<span class="tag">${t}</span>`).join('')}</div>`;
    if(exp.questions?.length){html+=`<div class="section-title">❓ Questions</div><ul style="list-style:none;margin:0 0 16px 0;padding:0;display:flex;flex-direction:column;gap:6px;">${exp.questions.map(q=>`<li style="display:flex;align-items:flex-start;gap:8px;padding:8px 12px;background:#fffbeb;border:2px solid #fde68a;border-radius:10px;font-size:0.93rem;color:#374151;"><span style="color:#d97706;flex-shrink:0;font-size:1.05rem;">•</span><span>${escHtml(q.text)}</span></li>`).join('')}</ul>`;}
    if((exp.instrumentDatasets||[]).length>0){
        html+=`<div class="section-title">📈 Instrument Data</div>`;
        html+=`<div id="instrument-section-view-${exp.id}"></div>`;
    }
    html+=`<div class="action-buttons"><button class="btn btn-danger" onclick="deleteExperiment('${exp.id}')">🗑️ Delete</button><button class="btn btn-secondary" onclick="editExperiment('${exp.id}')">✏️ Edit</button><button class="btn btn-secondary" onclick="duplicateExperiment('${exp.id}')" title="Create an identical copy of this experiment">⧉ Duplicate</button><button class="btn btn-secondary" onclick="printExperiment('${exp.id}')">🖨️ Print / PDF</button><button class="btn btn-secondary" onclick="printACS('${exp.id}')">📄 ACS PDF</button><button class="btn btn-primary" onclick="exportExperiment('${exp.id}')">💾 Export</button></div>`;
    document.getElementById('detailView').innerHTML=html;
    initViewSectionToggles();
    const modal=document.getElementById('viewModal');modal.classList.add('active');modal.scrollTop=0;
    if((exp.instrumentDatasets||[]).length>0){
        setTimeout(()=>renderInstrumentViewCharts(exp),80);
    }
    // Render CC instrument charts for each coin cell in view mode
    setTimeout(()=>{
        phs.forEach(ph=>{
            (ph.coinCells||[]).forEach(cc=>{
                const datasets=cc.instrumentDatasets||[];
                const container=document.getElementById(`cc-view-instr-${cc.id}`);
                if(!container||!datasets.length)return;
                container.innerHTML=datasets.map(ds=>{
                    const hasData=ds.data&&ds.data.length>0;
                    return`<div style="background:white;border:1.5px solid #e1e8ed;border-radius:8px;padding:12px;margin-bottom:10px;">
<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;flex-wrap:wrap;">
<strong style="color:#374151;font-size:0.88rem;">${ds.name||'Dataset'}</strong>
<span style="background:#eef2ff;color:#667eea;padding:2px 8px;border-radius:12px;font-size:0.78rem;">${ds.chartType||'line'}</span>
${hasData?`<span style="background:#eef2ff;color:#667eea;padding:2px 8px;border-radius:12px;font-size:0.78rem;">📊 ${ds.data.length.toLocaleString()} pts</span>`:''}
${ds.notes?`<span style="color:#888;font-size:0.8rem;font-style:italic;">${ds.notes}</span>`:''}
</div>
${hasData?`<div style="height:240px;position:relative;"><canvas id="cc-view-chart-${ds.id}"></canvas></div>`:`<div style="text-align:center;padding:16px;color:#aaa;border:2px dashed #e1e8ed;border-radius:8px;font-size:0.85rem;">No data</div>`}
</div>`;
                }).join('');
                datasets.forEach(ds=>{
                    if(!ds.data||!ds.data.length)return;
                    const canvas=document.getElementById(`cc-view-chart-${ds.id}`);if(!canvas)return;
                    canvas.style.width='100%';canvas.style.height='100%';
                    const ex=Chart.getChart(canvas);if(ex)ex.destroy();
                    const pts=smartDownsample(ds.data,10000);
                    const isScatter=ds.chartType==='scatter';
                    const ps=ds.pointSize!==undefined?ds.pointSize:(isScatter?4:(pts.length>500?0:2));
                    const fmtTick=v=>{if(v===0)return'0';const a=Math.abs(v);if(a>=1000)return v.toExponential(2);if(a>=0.01)return parseFloat(v.toPrecision(4)).toString();return v.toExponential(2);};
                    new Chart(canvas,{type:isScatter?'scatter':(ds.chartType==='bar'?'bar':'line'),data:{labels:pts.map(r=>r[0]),datasets:[{label:ds.yLabel||'Y',data:pts.map(r=>({x:r[0],y:r[1]})),borderColor:ds.color||'#667eea',backgroundColor:(ds.color||'#667eea')+(isScatter?'cc':'22'),borderWidth:isScatter?(ds.showLine?1.5:0):1.5,showLine:ds.showLine||false,pointRadius:ps,pointHoverRadius:Math.max(ps+2,6),tension:0.1,fill:ds.chartType==='area'}]},options:{responsive:true,maintainAspectRatio:false,animation:{duration:0},plugins:{legend:{display:true,labels:{boxWidth:12,font:{size:11}}},tooltip:{callbacks:{label:ctx=>`(${ctx.parsed.x.toPrecision(5)}, ${ctx.parsed.y.toPrecision(5)})`}}},scales:{x:{title:{display:true,text:ds.xLabel||'X',font:{size:11}},ticks:{maxTicksLimit:10,font:{size:10},callback:fmtTick}},y:{title:{display:true,text:ds.yLabel||'Y',font:{size:11}},ticks:{font:{size:10},callback:fmtTick}}}}});
                });
            });
        });
    },120);
}

// ════════════════════════════════════════════════════════════
//  OPEN / EDIT / DELETE
// ════════════════════════════════════════════════════════════
function openNewExperimentModal(){currentExperimentId=null;uploadedMedia=[];uploadedDocs=[];dataAnalysisFiles=[];dataAnalysisEnabled=false;phases=[];savedEditorRange=null;eisEntries=[];gcdEntries=[];expQuestions=[];renderExpQuestionsList();document.getElementById('experimentForm').reset();document.getElementById('mediaPreview').innerHTML='';document.getElementById('modalTitle').textContent='New Experiment';document.getElementById('expDateStart').valueAsDate=new Date();document.getElementById('expStatus').value='todo';const fObs=document.getElementById('expFinalObservation');if(fObs)fObs.innerHTML='';const res=document.getElementById('expResults');if(res)res.innerHTML='';document.getElementById('expObsDateStart').value='';document.getElementById('expObsTimeStart').value='';document.getElementById('expObsDateEnd').value='';document.getElementById('expObsTimeEnd').value='';const iaEl2=document.getElementById('expInitialAssumptions');if(iaEl2)iaEl2.innerHTML='';initialAssumptionImages=[];renderIAImagePreview();renderPhases();renderProcedureArea();renderObservationArea();updateSidebar();renderDocPreview();_resetDataAnalysisUI();renderDataAnalysisPreview();document.getElementById('experimentModal').classList.add('active');refreshInstrumentSectionForm();}
function _resetDataAnalysisUI(){const sec=document.getElementById('dataAnalysisSection');const btn=document.getElementById('toggleDataAnalysisBtn');if(!sec||!btn)return;if(dataAnalysisEnabled){sec.style.display='block';btn.textContent='✕ Remove Section';btn.style.borderColor='#fca5a5';btn.style.color='#dc2626';}else{sec.style.display='none';btn.textContent='➕ Add Section';btn.style.borderColor='#a5b4fc';btn.style.color='#6d28d9';}}
function editExperiment(id){const exp=experiments.find(e=>e.id===id);if(!exp)return;currentExperimentId=id;uploadedMedia=exp.media||[];uploadedDocs=(exp.documents||[]).map(d=>({...d}));expQuestions=(exp.questions||[]).map(q=>({...q}));renderExpQuestionsList();const da=exp.dataAnalysis||{};dataAnalysisFiles=(da.files||[]).map(f=>({...f}));dataAnalysisEnabled=!!(da.enabled||dataAnalysisFiles.length);currentTable=exp.table||null;savedEditorRange=null;phases=deserPhases(exp.phases||[]);if(exp.procedure&&typeof exp.procedure==='string'&&exp.procedure.trim()!==''){if(phases.length>0){phases[0].procedure=(phases[0].procedure?phases[0].procedure+'\n\n':'')+exp.procedure;}else{phases.push({id:Date.now().toString(),name:'General Phase',vessels:[],gridRows:0,gridCols:0,gridCells:[],procedure:exp.procedure,observation:'',simpleTable:null,coinCells:[]});}exp.procedure='';}if(exp.observations&&typeof exp.observations==='string'&&exp.observations.trim()!==''){exp.finalObservation=(exp.finalObservation?exp.finalObservation+'\n\n':'')+exp.observations;exp.observations='';}phases.forEach(ph=>{(ph.vessels||[]).forEach(v=>{if(!vesselTabState[v.id])vesselTabState[v.id]='reagents';});});document.getElementById('expTitle').value=exp.title;document.getElementById('expDateStart').value=exp.dateStart;document.getElementById('expDateEnd').value=exp.dateEnd||'';document.getElementById('expBibliography').value=exp.bibliography||'';document.getElementById('expTags').value=(exp.tags||[]).join(', ');document.getElementById('expStatus').value=exp.status||'todo';const iaEl3=document.getElementById('expInitialAssumptions');if(iaEl3)iaEl3.innerHTML=(exp.initialAssumptions||'').replace(/&lt;br\s*\/?&gt;/gi,'<br>');initialAssumptionImages=(exp.initialAssumptionImages||[]).map(img=>({...img}));renderIAImagePreview();document.getElementById('expObsDateStart').value=exp.obsDateStart||'';document.getElementById('expObsTimeStart').value=exp.obsTimeStart||'';document.getElementById('expObsDateEnd').value=exp.obsDateEnd||'';document.getElementById('expObsTimeEnd').value=exp.obsTimeEnd||'';eisEntries=(exp.experimentalResults?.eisEntries||[]).map(e=>({...e}));gcdEntries=(exp.experimentalResults?.gcdEntries||[]).map(e=>({...e}));renderPhases();renderProcedureArea();renderObservationArea();updateSidebar();renderMediaPreview();renderDocPreview();_resetDataAnalysisUI();renderDataAnalysisPreview();const allChems=allChemicals();deserializeEditor(exp.finalObservation||'',document.getElementById('expFinalObservation'),allChems);deserializeEditor(exp.results||'',document.getElementById('expResults'),allChems);document.getElementById('modalTitle').textContent='Edit Experiment';closeModal('viewModal');document.getElementById('experimentModal').classList.add('active');refreshInstrumentSectionForm();}
function deleteExperiment(id){if(confirm('Delete this experiment? This cannot be undone.')){experiments=experiments.filter(e=>e.id!==id);saveToLocalStorage();renderExperiments();closeModal('viewModal');}}

function duplicateExperiment(id){
    const src=experiments.find(e=>e.id===id);
    if(!src)return;
    // Deep clone via JSON (use deserializeExperiments to correctly rebuild Sets)
    const cloned=deserializeExperiments(serializeExperiments([src]))[0];
    // Remap all internal IDs to avoid collisions
    const ts=()=>(Date.now()+Math.random()).toString().replace('.','');
    cloned.id=ts();
    cloned.title=src.title;
    // Regen phase IDs
    (cloned.phases||[]).forEach(ph=>{
        ph.id=ts();
        (ph.vessels||[]).forEach(v=>{
            v.id=ts();
            ['reagents','products'].forEach(slot=>{
                (v[slot]||[]).forEach(c=>{c.id=ts();});
            });
        });
        (ph.gridCells||[]).forEach(cell=>{
            const _dSecs=cell.sections||[{vessels:cell.vessels||[],steps:cell.steps||[]}];
            _dSecs.forEach(sec=>{
                sec.id=ts();
                (sec.vessels||[]).forEach(v=>{
                    v.id=ts();
                    ['reagents','products'].forEach(slot=>{
                        (v[slot]||[]).forEach(c=>{c.id=ts();});
                    });
                });
                (sec.steps||[]).forEach(s=>{
                    s.id=ts();
                    ['reagents','products'].forEach(slot=>{
                        (s[slot]||[]).forEach(c=>{c.id=ts();});
                    });
                });
            });
        });
        (ph.coinCells||[]).forEach(cc=>{cc.id=ts();});
        (ph.images||[]).forEach(img=>{img.id=ts();});
    });
    // Insert right after the original
    const idx=experiments.findIndex(e=>e.id===id);
    experiments.splice(idx+1,0,cloned);
    saveToLocalStorage();
    renderExperiments();
    closeModal('viewModal');
    // Brief flash to confirm
    setTimeout(()=>{
        const cards=document.querySelectorAll('.experiment-card');
        const newCard=cards[idx+1];
        if(newCard){newCard.style.outline='3px solid #667eea';newCard.style.borderRadius='12px';setTimeout(()=>{newCard.style.outline='';},1500);}
    },100);
}
function closeModal(id){document.getElementById(id).classList.remove('active');}
let _modalMousedownTarget = null;
document.addEventListener('mousedown', function(e){
    _modalMousedownTarget = e.target;
});
function handleModalBackdropClick(event, modalId){
    // Only trigger if click is directly on the modal backdrop (not on its children)
    if(event.target !== event.currentTarget) return;
    // If mousedown started inside the modal content (e.g. text selection dragged out), ignore
    if(_modalMousedownTarget && event.currentTarget.contains(_modalMousedownTarget) && _modalMousedownTarget !== event.currentTarget) return;
    if(modalId === 'experimentModal'){
        // Save and close
        saveExperiment(null, true);
        closeModal('experimentModal');
    } else if(modalId === 'viewModal'){
        closeModal('viewModal');
    }
}
function filterExperiments(){const q=document.getElementById('searchInput').value.toLowerCase();if(!q){renderExperiments();return;}renderExperiments(experiments.filter(e=>e.title.toLowerCase().includes(q)||(e.procedure&&e.procedure.toLowerCase().includes(q))||(e.tags&&e.tags.some(t=>t.toLowerCase().includes(q)))));}
const _sortState = {date: 'desc', title: 'asc'};
function sortExperiments(by){
    if(by==='date'){
        _sortState.date = _sortState.date==='desc' ? 'asc' : 'desc';
        const dir = _sortState.date==='asc' ? 1 : -1;
        experiments.sort((a,b)=>dir*(new Date(a.dateStart)-new Date(b.dateStart)));
        const btn=document.getElementById('sort-btn-date');
        if(btn) btn.textContent = _sortState.date==='asc' ? '📅 Date ↑' : '📅 Date ↓';
    }
    if(by==='title'){
        _sortState.title = _sortState.title==='asc' ? 'desc' : 'asc';
        const dir = _sortState.title==='asc' ? 1 : -1;
        experiments.sort((a,b)=>dir*a.title.localeCompare(b.title));
        const btn=document.getElementById('sort-btn-title');
        if(btn) btn.textContent = _sortState.title==='asc' ? '🔤 Title ↑' : '🔤 Title ↓';
    }
    renderExperiments();
}

function printACS(id){
    const exp=experiments.find(e=>e.id===id);if(!exp)return;
    const phs=deserPhases(exp.phases||[]);
    const ac=phs.flatMap(p=>(p.vessels||[]).flatMap(v=>[...(v.reagents||[]),...(v.products||[])]));
    const dr=exp.dateStart?(exp.dateEnd?`${new Date(exp.dateStart).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})} – ${new Date(exp.dateEnd).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})}`:new Date(exp.dateStart).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})):'No date';
    let body='';
    body+=`<div class="abstract-box"><strong>Experiment ID:</strong> ${exp.title}<br><strong>Date:</strong> ${dr}`;
    if(exp.tags?.length) body+=`<br><strong>Keywords:</strong> ${exp.tags.join(', ')}`;
    body+=`</div>`;
    if(phs.length){
        body+=`<h2>1. Materials</h2>`;
        phs.forEach((ph,pi)=>{
            const allChems=[...(ph.vessels||[]).flatMap(v=>[...(v.reagents||[]),...(v.products||[])])];
            if(!allChems.length&&!(ph.solutionFlasks||[]).length)return;
            body+=`<h3>1.${pi+1} ${ph.name}</h3>`;
            (ph.vessels||[]).forEach(v=>{
                const reagents=v.reagents||[];const products=v.products||[];
                if(!reagents.length&&!products.length)return;
                body+=`<p class="vessel-title"><strong>${v.name}</strong></p>`;
                if(reagents.length){body+=`<table><thead><tr><th>Reagent</th><th>Solute Mass (g)</th><th>Solution Mass (g)</th><th>MW (g/mol)</th><th>Moles (mol)</th><th>Conc. (M)</th><th>Vol. (mL)</th><th>ρ (g/mL)</th><th>Solvent</th></tr></thead><tbody>`;reagents.forEach(c=>{const d=runCalc(c);body+=`<tr><td><em>${formatText(c.name)||'—'}</em></td><td>${d.soluteMass||'—'}</td><td>${d.solutionMass||'—'}</td><td>${d.molarMass||'—'}</td><td>${d.moles||'—'}</td><td>${d.concentration||'—'}</td><td>${d.volume||'—'}</td><td>${d.density||'—'}</td><td>${d.solvent||'—'}</td></tr>`;});body+=`</tbody></table>`;}
                if(products.length){body+=`<p class="products-label">Products:</p><table><thead><tr><th>Product</th><th>Solute Mass (g)</th><th>Solution Mass (g)</th><th>MW (g/mol)</th><th>Moles (mol)</th><th>Conc. (M)</th><th>Vol. (mL)</th></tr></thead><tbody>`;products.forEach(c=>{const d=runCalc(c);body+=`<tr><td><em>${formatText(c.name)||'—'}</em></td><td>${d.soluteMass||'—'}</td><td>${d.solutionMass||'—'}</td><td>${d.molarMass||'—'}</td><td>${d.moles||'—'}</td><td>${d.concentration||'—'}</td><td>${d.volume||'—'}</td></tr>`;});body+=`</tbody></table>`;}
            });
            (ph.solutionFlasks||[]).forEach(fl=>{
                if(!(fl.solutes||[]).length)return;
                const fmtV=v=>v===null?'—':(v<0.001?v.toExponential(3):parseFloat(v.toPrecision(4)).toString());
                body+=`<p class="vessel-title"><strong>🧪 ${fl.name||'Solution'}</strong> — Solvent: ${fl.solvent||'—'}, V<sub>tot</sub> = ${fl.totalVolume||'—'} mL</p>`;
                body+=`<table><thead><tr><th>Solute</th><th>MW (g/mol)</th><th>Conc. (M)</th><th>Moles (mol)</th><th>Mass (g)</th></tr></thead><tbody>`;
                fl.solutes.forEach(s=>{const{moles,mass}=calcSoluteValues(s,fl.totalVolume);body+=`<tr><td><em>${formatText(s.name)||'—'}</em></td><td>${s.molarMass||'—'}</td><td>${s.concentration||'—'}</td><td>${fmtV(moles)}</td><td>${fmtV(mass)}</td></tr>`;});
                body+=`</tbody></table>`;
            });
            if(ph.simpleTable){body+=`<table><tbody>`;ph.simpleTable.data.forEach((row,ri)=>{body+=`<tr>${row.map((cell,ci)=>{const v=cell&&cell.startsWith('=')?evalCellFormula(cell,ph.simpleTable.data,ri,ci):cell;return`<t${ri===0?'h':'d'}>${formatText(v)||'&nbsp;'}</t${ri===0?'h':'d'}>`;}).join('')}</tr>`;});body+=`</tbody></table>`;}
            if(ph.coinCells&&ph.coinCells.length){ph.coinCells.forEach(cc=>{body+=`<p class="vessel-title"><strong>${cc.name}</strong></p><table><tbody>`;if(cc.anode)body+=`<tr><td><strong>Anode</strong></td><td>${cc.anode}</td></tr>`;if(cc.electrolyte)body+=`<tr><td><strong>Electrolyte</strong></td><td>${cc.electrolyte}</td></tr>`;if(cc.cathode)body+=`<tr><td><strong>Cathode</strong></td><td>${cc.cathode}</td></tr>`;if(cc.comment)body+=`<tr><td><strong>Comment</strong></td><td>${cc.comment}</td></tr>`;body+=`</tbody></table>`;});}
        });
    }
    let procSections='';phs.forEach((ph,pi)=>{if(!ph.procedure||!ph.procedure.trim())return;procSections+=`<h3>2.${pi+1} ${ph.name}</h3><p>${renderProcedureForView(ph.procedure,ac)}</p>`;});
    if(procSections){body+=`<h2>2. Experimental Procedure</h2>${procSections}`;}
    let obsSections='';phs.forEach((ph,pi)=>{if(!ph.observation||!ph.observation.trim())return;obsSections+=`<h3>3.${pi+1} ${ph.name}</h3><p>${renderProcedureForView(ph.observation,ac)}</p>`;});
    if(exp.finalObservation&&exp.finalObservation.trim())obsSections+=`<h3>Final Observations</h3><p>${renderProcedureForView(exp.finalObservation,ac)}</p>`;
    if(obsSections){body+=`<h2>3. Results and Observations</h2>${obsSections}`;}
    if(exp.results&&exp.results.trim())body+=`<h2>4. Conclusions</h2><p>${renderProcedureForView(exp.results,ac)}</p>`;
    if(exp.bibliography&&exp.bibliography.trim())body+=`<h2>References</h2><p class="bibliography">${exp.bibliography.replace(/\n/g,'<br>')}</p>`;
    const win=window.open('','_blank','width=900,height=700');
    win.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${exp.title} — ACS Style</title><style>*{margin:0;padding:0;box-sizing:border-box;}body{font-family:'Times New Roman',Times,serif;font-size:10pt;line-height:1.4;color:#000;background:#fff;padding:2cm 2.5cm;}h1{font-size:14pt;font-weight:bold;text-align:center;margin-bottom:4pt;line-height:1.3;}h2{font-size:10pt;font-weight:bold;text-transform:uppercase;margin:14pt 0 4pt 0;border-bottom:1px solid #000;padding-bottom:2pt;}h3{font-size:10pt;font-weight:bold;font-style:italic;margin:8pt 0 3pt 0;}p{margin-bottom:6pt;text-align:justify;}.abstract-box{border:1px solid #000;padding:8pt 10pt;margin:10pt 0 14pt 0;font-size:9pt;background:#f9f9f9;}table{width:100%;border-collapse:collapse;margin:6pt 0 10pt 0;font-size:8.5pt;}th{border-top:1.5px solid #000;border-bottom:1px solid #000;padding:3pt 5pt;text-align:left;font-weight:bold;background:#fff;}td{border-bottom:0.5px solid #ddd;padding:3pt 5pt;text-align:left;}tr:last-child td{border-bottom:1px solid #000;}.vessel-title{font-size:9pt;margin:8pt 0 2pt 0;color:#333;}.products-label{font-size:8.5pt;font-style:italic;margin:5pt 0 2pt 0;}.bibliography{font-size:9pt;line-height:1.6;}.chem-ref{color:#000;font-weight:bold;}sub,sup{font-size:7pt;}@media print{body{padding:1.5cm 2cm;}@page{margin:1.5cm 2cm;size:A4;}}</style></head><body><h1>${exp.title}</h1><p style="text-align:center;font-size:9pt;margin-bottom:2pt;font-style:italic;">Digital Lab Notebook — ${new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})}</p><hr style="margin:8pt 0;">${body}<script>window.onload=function(){window.print();}<\/script></body></html>`);
    win.document.close();
}
function printExperiment(id){
    // Hide the ideas panel (not part of the experiment)
    document.querySelectorAll('.ideas-panel').forEach(el=>el.style.display='none');
    // Show all reagent/product panels
    document.querySelectorAll('.vessel-rp-panel').forEach(el=>el.style.display='block');
    // Coin cells remain collapsed (summary row only)
    window.print();
    // Restore
    document.querySelectorAll('.ideas-panel').forEach(el=>el.style.display='');
    document.querySelectorAll('.vessel-rp-panel').forEach(el=>el.style.display='');
}
function exportExperiment(id){const exp=experiments.find(e=>e.id===id);if(!exp)return;const blob=new Blob([JSON.stringify(exp,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`${exp.title.replace(/[^a-z0-9]/gi,'_')}_${exp.dateStart}.json`;a.click();URL.revokeObjectURL(url);}
function exportAllData(){const blob=new Blob([JSON.stringify(experiments,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`lab_notebook_backup_${new Date().toISOString().split('T')[0]}.json`;a.click();URL.revokeObjectURL(url);alert('✅ Backup complete!');}

// ════════════════════════════════════════════════════════════
//  COMMON PROCEDURES
// ════════════════════════════════════════════════════════════
let commonProcedures=[];
function loadCommonProcedures(){const s=localStorage.getItem('labNotebookCommonProcedures');if(s)commonProcedures=JSON.parse(s);}
function saveCommonProcedures(){localStorage.setItem('labNotebookCommonProcedures',JSON.stringify(commonProcedures));}
function openCommonProcedures(){loadCommonProcedures();renderCommonProcedures();document.getElementById('cpModal').classList.add('active');}
function addCommonProcedure(){commonProcedures.push({id:Date.now().toString(),title:'',body:''});renderCommonProcedures();saveCommonProcedures();}
function removeCommonProcedure(id){commonProcedures=commonProcedures.filter(p=>p.id!==id);renderCommonProcedures();saveCommonProcedures();}
function updateCommonProcedure(id,field,val){const p=commonProcedures.find(p=>p.id===id);if(p){p[field]=val;saveCommonProcedures();}}
function renderCommonProcedures(){
    const el=document.getElementById('cpList');if(!el)return;
    if(!commonProcedures.length){el.innerHTML='<p style="color:#aaa;font-size:0.9rem;padding:10px 0;">No common procedures yet. Click &quot;+ Add Procedure&quot; to create one.</p>';return;}
    el.innerHTML=commonProcedures.map(p=>`<div class="cp-item" draggable="true" data-cp-id="${p.id}"
        ondragstart="onCPDragStart(event,'${p.id}')"
        ondragover="onCPDragOver(event,'${p.id}')"
        ondragleave="onCPDragLeave(event)"
        ondrop="onCPDrop(event,'${p.id}')"
        ondragend="onCPDragEnd()">
        <div class="cp-item-header">
            <span class="cp-drag-handle" title="Drag to reorder" style="cursor:grab;padding:0 8px 0 2px;color:#aaa;font-size:1.1rem;user-select:none;flex-shrink:0;">⠿</span>
            <input class="cp-title-input" type="text" value="${p.title||''}" placeholder="Procedure title..." oninput="updateCommonProcedure('${p.id}','title',this.value)">
            <button class="btn btn-danger btn-small" onclick="removeCommonProcedure('${p.id}')">Remove</button>
        </div>
        <textarea class="cp-body-input" placeholder="Write the procedure here..." oninput="updateCommonProcedure('${p.id}','body',this.value)">${p.body||''}</textarea>
    </div>`).join('');
}


// ════════════════════════════════════════════════════════════
//  COMMON PROCEDURES — DRAG & DROP REORDER
// ════════════════════════════════════════════════════════════
let _cpDragId = null;

function onCPDragStart(event, id) {
    _cpDragId = id;
    event.dataTransfer.effectAllowed = 'move';
    // slight delay so the browser snapshot doesn't show the dim state
    setTimeout(() => {
        const el = document.querySelector(`.cp-item[data-cp-id="${id}"]`);
        if (el) el.style.opacity = '0.4';
    }, 0);
}

function onCPDragOver(event, id) {
    if (!_cpDragId || _cpDragId === id) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    // Show drop indicator: highlight top or bottom half
    const el = document.querySelector(`.cp-item[data-cp-id="${id}"]`);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const midY = rect.top + rect.height / 2;
    el.style.borderTop = event.clientY < midY ? '3px solid #667eea' : '';
    el.style.borderBottom = event.clientY >= midY ? '3px solid #667eea' : '';
}

function onCPDragLeave(event) {
    const el = event.currentTarget;
    if (el) { el.style.borderTop = ''; el.style.borderBottom = ''; }
}

function onCPDrop(event, targetId) {
    event.preventDefault();
    if (!_cpDragId || _cpDragId === targetId) return;
    const el = document.querySelector(`.cp-item[data-cp-id="${targetId}"]`);
    if (el) { el.style.borderTop = ''; el.style.borderBottom = ''; }

    const fromIdx = commonProcedures.findIndex(p => p.id === _cpDragId);
    const toIdx   = commonProcedures.findIndex(p => p.id === targetId);
    if (fromIdx < 0 || toIdx < 0) return;

    // Determine if drop is on top or bottom half of target
    const rect = el ? el.getBoundingClientRect() : null;
    const insertBefore = rect ? event.clientY < rect.top + rect.height / 2 : toIdx < fromIdx;

    const [moved] = commonProcedures.splice(fromIdx, 1);
    const newTo = commonProcedures.findIndex(p => p.id === targetId);
    commonProcedures.splice(insertBefore ? newTo : newTo + 1, 0, moved);

    saveCommonProcedures();
    renderCommonProcedures();
    populateCPSelects();
}

function onCPDragEnd() {
    _cpDragId = null;
    // Clean up any leftover highlights
    document.querySelectorAll('.cp-item').forEach(el => {
        el.style.opacity = '';
        el.style.borderTop = '';
        el.style.borderBottom = '';
    });
}

function insertCPTextIntoEditor(editorId, selectId){
    const sel=document.getElementById(selectId);
    if(!sel||!sel.value)return;
    const cp=commonProcedures.find(p=>p.id===sel.value);
    if(!cp||!cp.body)return;
    const editor=document.getElementById(editorId);
    if(!editor)return;
    editor.focus();
    const text=cp.body;
    const sel2=window.getSelection();
    if(sel2&&sel2.rangeCount>0){
        const range=sel2.getRangeAt(0);
        range.deleteContents();
        const textNode=document.createTextNode(text);
        range.insertNode(textNode);
        range.setStartAfter(textNode);
        range.collapse(true);
        sel2.removeAllRanges();
        sel2.addRange(range);
    } else {
        editor.appendChild(document.createTextNode(text));
    }
    sel.value='';
    syncAllEditors();autoSave();
}
function populateCPSelects(){
    document.querySelectorAll('[id^="cp-sel-proc-"],[id^="cp-sel-obs-"]').forEach(sel=>{
        const current=sel.value;
        const opts='<option value="">— Select procedure —</option>'+commonProcedures.filter(p=>p.title||p.body).map(p=>`<option value="${p.id}">${p.title||p.body.substring(0,40)+'...'}</option>`).join('');
        sel.innerHTML=opts;
        sel.value=current;
    });
}

// ════════════════════════════════════════════════════════════
//  REAGENT LIBRARY
// ════════════════════════════════════════════════════════════
let reagentLibrary=[];

function loadReagentLibrary(){
    const s=localStorage.getItem('labNotebookReagentLibrary');
    if(s){try{const parsed=JSON.parse(s);reagentLibrary=parsed.map(c=>{if(!(c.userFields instanceof Set))c.userFields=new Set(Array.isArray(c.userFields)?c.userFields:Object.keys(c.userFields||{}));if(!(c.lockedFields instanceof Set))c.lockedFields=new Set(Array.isArray(c.lockedFields)?c.lockedFields:[]);return c;});}catch(e){reagentLibrary=[];}}
}

function saveReagentLibrary(){
    const serialized=reagentLibrary.map(c=>({...c,userFields:[...(c.userFields||[])],lockedFields:[...(c.lockedFields||[])]}));
    localStorage.setItem('labNotebookReagentLibrary',JSON.stringify(serialized));
}

function openReagentLibrary(){loadReagentLibrary();renderReagentLibrary();document.getElementById('rlModal').classList.add('active');}

function addLibraryReagent(){const c=newChem();reagentLibrary.push(c);renderReagentLibrary();saveReagentLibrary();}

function removeLibraryReagent(id){reagentLibrary=reagentLibrary.filter(c=>c.id!==id);renderReagentLibrary();saveReagentLibrary();}

function updateLibraryReagent(chemId,field,value){
    const chem=reagentLibrary.find(c=>c.id===chemId);if(!chem)return;
    if(!chem.userFields)chem.userFields=new Set();
    if(field==='solvent'){chem.solvent=value;if(value)chem.userFields.add('solvent');else chem.userFields.delete('solvent');}
    else if(value===''){chem[field]='';chem.userFields.delete(field);}
    else{chem[field]=value;chem.userFields.add(field);}
    if(field==='soluteMass'){chem.userFields.delete('moles');chem.moles='';}
    if(field==='solutionMass'){chem.userFields.delete('volume');chem.volume='';}
    if(field==='moles'){chem.userFields.delete('concentration');chem.concentration='';}
    if(field==='volume'&&chem.userFields.has('concentration')){chem.userFields.delete('moles');chem.moles='';}
    if(field==='concentration'){chem.userFields.delete('moles');chem.moles='';}
    if(field==='name'&&isWater(value)){if(!chem.userFields.has('density'))chem.density='';if(!chem.userFields.has('molarMass'))chem.molarMass='';}
    refreshChemInputs(chem);
    saveReagentLibrary();
}

function findLibraryReagentById(id){return reagentLibrary.find(c=>c.id===id)||null;}

function buildLibraryOptgroup(){
    const named=reagentLibrary.filter(c=>c.name);
    if(!named.length)return'';
    return`<optgroup label="📚 Reagent Library">${named.map(c=>`<option value="lib_${c.id}">${c.name}</option>`).join('')}</optgroup>`;
}

function renderReagentLibrary(){
    const el=document.getElementById('rlList');if(!el)return;
    if(!reagentLibrary.length){el.innerHTML='<p style="color:#aaa;font-size:0.9rem;padding:10px 0;">No reagents yet. Click &quot;+ Add Reagent&quot; to create one.</p>';return;}
    el.innerHTML=reagentLibrary.map(c=>{
        const updateFn=`(field,value)=>updateLibraryReagent('${c.id}',field,value)`;
        const removeCB=`removeLibraryReagent('${c.id}')`;
        return buildChemHTML(c,updateFn,removeCB,'lib','lib','lib',false,null,null,true);
    }).join('');
}

// ════════════════════════════════════════════════════════════
//  DRAG & DROP VESSEL BETWEEN CELLS
// ════════════════════════════════════════════════════════════
let _dragVessel = null; // {phaseId, row, col, vesselId}
function onVesselDragStart(e, phaseId, row, col, vesselId){
    _dragVessel = {phaseId, row, col, vesselId};
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', vesselId);
    // Mark vessel block as dragging
    setTimeout(()=>{
        const el = e.target.closest('.vessel-block');
        if(el) el.classList.add('dragging');
    }, 0);
}
function onCellDragOver(e, phaseId, row, col){
    if(!_dragVessel || _dragVessel.phaseId !== phaseId) return;
    if(_dragVessel.row === row && _dragVessel.col === col) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    e.currentTarget.classList.add('drag-over');
}
function onCellDragLeave(e){
    e.currentTarget.classList.remove('drag-over');
}
function onBoxDragOver(e, phaseId, row, col){
    const hasV=_dragVessel&&_dragVessel.phaseId===phaseId&&!(_dragVessel.row===row&&_dragVessel.col===col);
    const hasS=!!_secDragSrc&&!(_secDragSrc.phaseId===phaseId&&_secDragSrc.row===row&&_secDragSrc.col===col);
    const hasC=!!_cellAllDragSrc&&!(_cellAllDragSrc.phaseId===phaseId&&_cellAllDragSrc.row===row&&_cellAllDragSrc.col===col);
    if(!hasV&&!hasS&&!hasC) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const key=`${phaseId}-${row}-${col}`;
    const box=document.getElementById(`cell-box-${key}`);
    if(box) box.classList.add('drag-over');
}
function onBoxDragLeave(e, phaseId, row, col){
    const key=`${phaseId}-${row}-${col}`;
    const box=document.getElementById(`cell-box-${key}`);
    if(box) box.classList.remove('drag-over');
}
function onCellDrop(e, phaseId, row, col){
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    const key=`${phaseId}-${row}-${col}`;
    const box=document.getElementById(`cell-box-${key}`);
    if(box) box.classList.remove('drag-over');
    // Dispatch: cellall drag
    if(_cellAllDragSrc){
        const{phaseId:sPhId,row:sRow,col:sCol}=_cellAllDragSrc;
        _cellAllDragSrc=null;
        if(!(sPhId===phaseId&&sRow===row&&sCol===col)){
            const tKey=`${phaseId}-${row}-${col}`;
            if(!openCells[tKey]){openCells[tKey]=true;
                const _p=document.getElementById(`cell-panel-${tKey}`);
                const _b=document.getElementById(`cell-box-${tKey}`);
                if(_p){_p.classList.add('open');_p.style.display='block';}
                if(_b)_b.classList.add('selected');}
            onCellAllDrop(phaseId,sPhId,sRow,sCol,row,col);
        }
        return;
    }
    // Dispatch: section drag
    if(_secDragSrc){
        const{phaseId:sPhId,row:sRow,col:sCol}=_secDragSrc;
        if(!(sPhId===phaseId&&sRow===row&&sCol===col)){
            const tKey=`${phaseId}-${row}-${col}`;
            if(!openCells[tKey]){openCells[tKey]=true;
                const _p=document.getElementById(`cell-panel-${tKey}`);
                const _b=document.getElementById(`cell-box-${tKey}`);
                if(_p){_p.classList.add('open');_p.style.display='block';}
                if(_b)_b.classList.add('selected');}
            onSectionDrop(e,phaseId,row,col);
        } else { _secDragSrc=null; }
        return;
    }
    if(!_dragVessel) return;
    const {phaseId: srcPhase, row: srcRow, col: srcCol, vesselId} = _dragVessel;
    _dragVessel = null;
    // Remove dragging style
    document.querySelectorAll('.vessel-block.dragging').forEach(el=>el.classList.remove('dragging'));
    if(srcPhase !== phaseId) return; // cross-phase not supported
    // Open target cell if closed
    const targetKey=`${phaseId}-${row}-${col}`;
    if(!openCells[targetKey]){
        openCells[targetKey]=true;
        const panel=document.getElementById(`cell-panel-${targetKey}`);
        const box2=document.getElementById(`cell-box-${targetKey}`);
        if(panel) panel.classList.add('open');
        if(box2) box2.classList.add('selected');
    }
    moveCellVessel(phaseId, srcRow, srcCol, vesselId, row, col);
}

// ════════════════════════════════════════════════════════════
//  DRAG & DROP PHASE REORDER
// ════════════════════════════════════════════════════════════
let _dragPhaseId = null;
function onPhaseDragStart(event, phaseId){
    _dragPhaseId = phaseId;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', phaseId);
    setTimeout(()=>{
        const el = document.querySelector(`.phase-block[data-phase-id="${phaseId}"]`);
        if(el) el.classList.add('dragging');
    }, 0);
}
function onPhaseDragOver(event, phaseId){
    if(!_dragPhaseId || _dragPhaseId === phaseId) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    document.querySelectorAll('.phase-block').forEach(el=>{
        el.classList.toggle('drag-over', el.dataset.phaseId === phaseId);
    });
}
function onPhaseDragLeave(event){
    // Only remove drag-over if leaving to outside the block
    if(!event.currentTarget.contains(event.relatedTarget)){
        event.currentTarget.classList.remove('drag-over');
    }
}
function onPhaseDrop(event, phaseId){
    event.preventDefault();
    document.querySelectorAll('.phase-block').forEach(el=>el.classList.remove('drag-over'));
    if(!_dragPhaseId || _dragPhaseId === phaseId) return;
    const srcId = _dragPhaseId;
    _dragPhaseId = null;
    const srcIdx = phases.findIndex(p=>p.id===srcId);
    const tgtIdx = phases.findIndex(p=>p.id===phaseId);
    if(srcIdx<0||tgtIdx<0) return;
    const [moved] = phases.splice(srcIdx, 1);
    phases.splice(tgtIdx, 0, moved);
    autoSave();
    renderPhases();
    renderProcedureArea();
    renderObservationArea();
}
function onPhaseDragEnd(event){
    _dragPhaseId = null;
    document.querySelectorAll('.phase-block.dragging').forEach(el=>el.classList.remove('dragging'));
    document.querySelectorAll('.phase-block.drag-over').forEach(el=>el.classList.remove('drag-over'));
}

// ════════════════════════════════════════════════════════════
//  IMAGE LIGHTBOX (zoom / pan for phase photos)
// ════════════════════════════════════════════════════════════
let _lightboxState = { scale: 1, tx: 0, ty: 0, rotation: 0, dragging: false, startX: 0, startY: 0, origTx: 0, origTy: 0 };

function _ensureImageLightbox(){
    if(document.getElementById('imageLightbox')) return;
    const div = document.createElement('div');
    div.id = 'imageLightbox';
    div.style.cssText = 'display:none;position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,0.92);align-items:center;justify-content:center;flex-direction:column;user-select:none;';
    div.innerHTML = `
      <div id="imageLightboxToolbar" style="position:absolute;top:14px;right:14px;display:flex;gap:8px;z-index:2;">
        <button type="button" onclick="rotateLightbox(-90)" style="background:rgba(255,255,255,0.92);border:none;border-radius:8px;width:40px;height:40px;font-size:1.3rem;cursor:pointer;color:#374151;" title="Rotate left (Q)">↺</button>
        <button type="button" onclick="rotateLightbox(90)" style="background:rgba(255,255,255,0.92);border:none;border-radius:8px;width:40px;height:40px;font-size:1.3rem;cursor:pointer;color:#374151;" title="Rotate right (E)">↻</button>
        <button type="button" onclick="zoomLightbox(1.25)" style="background:rgba(255,255,255,0.92);border:none;border-radius:8px;width:40px;height:40px;font-size:1.2rem;cursor:pointer;color:#374151;" title="Zoom in">＋</button>
        <button type="button" onclick="zoomLightbox(0.8)" style="background:rgba(255,255,255,0.92);border:none;border-radius:8px;width:40px;height:40px;font-size:1.2rem;cursor:pointer;color:#374151;" title="Zoom out">−</button>
        <button type="button" onclick="resetLightboxZoom()" style="background:rgba(255,255,255,0.92);border:none;border-radius:8px;padding:0 12px;height:40px;font-size:0.85rem;cursor:pointer;color:#374151;" title="Reset">⟲ Reset</button>
        <button type="button" onclick="closeImageLightbox()" style="background:rgba(255,255,255,0.92);border:none;border-radius:8px;width:40px;height:40px;font-size:1.3rem;cursor:pointer;color:#374151;" title="Close (Esc)">✕</button>
      </div>
      <div id="imageLightboxStage" style="flex:1;width:100%;display:flex;align-items:center;justify-content:center;overflow:hidden;cursor:grab;">
        <img id="imageLightboxImg" src="" style="max-width:92vw;max-height:86vh;object-fit:contain;transform-origin:center center;transition:transform 0.08s ease-out;display:block;border-radius:6px;box-shadow:0 12px 40px rgba(0,0,0,0.6);" draggable="false">
      </div>
      <div id="imageLightboxCaption" style="color:#eee;font-size:0.95rem;padding:10px 20px 18px;text-align:center;max-width:90vw;min-height:20px;"></div>
      <div style="color:#888;font-size:0.72rem;padding-bottom:10px;user-select:none;">Scroll: zoom · Drag: pan · Double click: reset · Q/E: rotate · Esc: close</div>`;
    document.body.appendChild(div);

    // Click outside image closes
    div.addEventListener('mousedown', e => {
        if(e.target === div || e.target.id === 'imageLightboxStage' || e.target.id === 'imageLightboxCaption'){
            _lightboxState._maybeClose = true;
        } else _lightboxState._maybeClose = false;
    });
    div.addEventListener('mouseup', e => {
        if(_lightboxState._maybeClose && !_lightboxState.dragging &&
           (e.target === div || e.target.id === 'imageLightboxStage' || e.target.id === 'imageLightboxCaption')){
            closeImageLightbox();
        }
        _lightboxState._maybeClose = false;
    });

    const stage = document.getElementById('imageLightboxStage');
    const img = document.getElementById('imageLightboxImg');

    // Wheel zoom
    stage.addEventListener('wheel', e => {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 1.15 : 1/1.15;
        zoomLightbox(delta);
    }, { passive: false });

    // Double-click reset
    img.addEventListener('dblclick', e => { e.stopPropagation(); resetLightboxZoom(); });

    // Drag to pan
    img.addEventListener('mousedown', e => {
        if(_lightboxState.scale <= 1) return;
        _lightboxState.dragging = true;
        _lightboxState.startX = e.clientX;
        _lightboxState.startY = e.clientY;
        _lightboxState.origTx = _lightboxState.tx;
        _lightboxState.origTy = _lightboxState.ty;
        stage.style.cursor = 'grabbing';
        e.preventDefault();
    });
    window.addEventListener('mousemove', e => {
        if(!_lightboxState.dragging) return;
        _lightboxState.tx = _lightboxState.origTx + (e.clientX - _lightboxState.startX);
        _lightboxState.ty = _lightboxState.origTy + (e.clientY - _lightboxState.startY);
        _applyLightboxTransform();
    });
    window.addEventListener('mouseup', () => {
        if(_lightboxState.dragging){
            _lightboxState.dragging = false;
            const stg = document.getElementById('imageLightboxStage');
            if(stg) stg.style.cursor = _lightboxState.scale > 1 ? 'grab' : 'zoom-in';
        }
    });

    // Touch pinch / drag
    let touchStart = null;
    img.addEventListener('touchstart', e => {
        if(e.touches.length === 2){
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            touchStart = { dist: Math.hypot(dx,dy), scale: _lightboxState.scale };
        } else if(e.touches.length === 1 && _lightboxState.scale > 1){
            touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY, tx: _lightboxState.tx, ty: _lightboxState.ty, single: true };
        }
    }, { passive: true });
    img.addEventListener('touchmove', e => {
        if(!touchStart) return;
        if(e.touches.length === 2 && touchStart.dist){
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            const dist = Math.hypot(dx,dy);
            _lightboxState.scale = Math.max(1, Math.min(8, touchStart.scale * (dist / touchStart.dist)));
            _applyLightboxTransform();
            e.preventDefault();
        } else if(e.touches.length === 1 && touchStart.single){
            _lightboxState.tx = touchStart.tx + (e.touches[0].clientX - touchStart.x);
            _lightboxState.ty = touchStart.ty + (e.touches[0].clientY - touchStart.y);
            _applyLightboxTransform();
            e.preventDefault();
        }
    }, { passive: false });
    img.addEventListener('touchend', () => { touchStart = null; });
}

function _applyLightboxTransform(){
    const img = document.getElementById('imageLightboxImg');
    if(!img) return;
    img.style.transform = `translate(${_lightboxState.tx}px, ${_lightboxState.ty}px) scale(${_lightboxState.scale}) rotate(${_lightboxState.rotation}deg)`;
    const stage = document.getElementById('imageLightboxStage');
    if(stage) stage.style.cursor = _lightboxState.scale > 1 ? 'grab' : 'zoom-in';
}
function openImageLightbox(src, caption){
    _ensureImageLightbox();
    const lb = document.getElementById('imageLightbox');
    const img = document.getElementById('imageLightboxImg');
    const cap = document.getElementById('imageLightboxCaption');
    _lightboxState = { scale:1, tx:0, ty:0, rotation:0, dragging:false, startX:0, startY:0, origTx:0, origTy:0 };
    img.src = src;
    if(cap) cap.textContent = caption || '';
    _applyLightboxTransform();
    lb.style.display = 'flex';
    document.addEventListener('keydown', _lightboxKeyHandler);
}
function closeImageLightbox(){
    const lb = document.getElementById('imageLightbox');
    if(lb) lb.style.display = 'none';
    document.removeEventListener('keydown', _lightboxKeyHandler);
}
function zoomLightbox(factor){
    _lightboxState.scale = Math.max(1, Math.min(8, _lightboxState.scale * factor));
    if(_lightboxState.scale === 1){ _lightboxState.tx = 0; _lightboxState.ty = 0; }
    _applyLightboxTransform();
}
function rotateLightbox(deg){
    _lightboxState.rotation = (_lightboxState.rotation + deg + 360) % 360;
    _applyLightboxTransform();
}
function resetLightboxZoom(){
    _lightboxState.scale = 1; _lightboxState.tx = 0; _lightboxState.ty = 0; _lightboxState.rotation = 0;
    _applyLightboxTransform();
}
function _lightboxKeyHandler(e){
    if(e.key === 'Escape') closeImageLightbox();
    else if(e.key === 'q' || e.key === 'Q') rotateLightbox(-90);
    else if(e.key === 'e' || e.key === 'E') rotateLightbox(90);
    else if(e.key === '+' || e.key === '=') zoomLightbox(1.25);
    else if(e.key === '-') zoomLightbox(0.8);
}

// ════════════════════════════════════════════════════════════
//  EXPERIMENTAL RESULTS — EIS & GCD
// ════════════════════════════════════════════════════════════
function addEISEntry(){
    eisEntries.push({id:Date.now().toString()+Math.random().toString(36).slice(2),label:'',rs:'',rct:'',notes:''});
    renderEISEntries();autoSave();
}
function removeEISEntry(id){if(!confirm('Delete this EIS entry? This cannot be undone.'))return;eisEntries=eisEntries.filter(e=>e.id!==id);renderEISEntries();autoSave();}
function updateEISEntry(id,field,value){const e=eisEntries.find(e=>e.id===id);if(e){e[field]=value;autoSave();}}

function renderEISEntries(){
    const container=document.getElementById('eisEntriesContainer');if(!container)return;
    if(!eisEntries.length){container.innerHTML='<p style="color:#aaa;font-size:0.85rem;margin:0;">No EIS entries yet.</p>';return;}
    container.innerHTML=eisEntries.map(e=>`
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;background:white;border:1.5px solid #c7d2fe;border-radius:8px;padding:10px;margin-bottom:8px;">
            <div style="flex:2 1 160px;min-width:120px;">
                <label style="font-size:0.75rem;font-weight:700;color:#4338ca;display:block;margin-bottom:3px;">Sample / Label</label>
                <input type="text" value="${(e.label||'').replace(/"/g,'&quot;')}" placeholder="e.g. Sample A, after 100 cycles…" oninput="updateEISEntry('${e.id}','label',this.value)" style="width:100%;padding:6px 10px;border:1.5px solid #e1e8ed;border-radius:6px;font-size:0.88rem;box-sizing:border-box;">
            </div>
            <div style="flex:1 1 100px;min-width:90px;">
                <label style="font-size:0.75rem;font-weight:700;color:#4338ca;display:block;margin-bottom:3px;">R<sub>s</sub> (Ω)</label>
                <input type="text" value="${(e.rs||'').replace(/"/g,'&quot;')}" placeholder="e.g. 0.5" oninput="updateEISEntry('${e.id}','rs',this.value)" style="width:100%;padding:6px 10px;border:1.5px solid #e1e8ed;border-radius:6px;font-size:0.88rem;box-sizing:border-box;">
            </div>
            <div style="flex:1 1 100px;min-width:90px;">
                <label style="font-size:0.75rem;font-weight:700;color:#4338ca;display:block;margin-bottom:3px;">R<sub>p</sub> (Ω)</label>
                <input type="text" value="${(e.rct||'').replace(/"/g,'&quot;')}" placeholder="e.g. 12.3" oninput="updateEISEntry('${e.id}','rct',this.value)" style="width:100%;padding:6px 10px;border:1.5px solid #e1e8ed;border-radius:6px;font-size:0.88rem;box-sizing:border-box;">
            </div>
            <div style="flex:3 1 200px;min-width:140px;">
                <label style="font-size:0.75rem;font-weight:700;color:#4338ca;display:block;margin-bottom:3px;">Notes</label>
                <input type="text" value="${(e.notes||'').replace(/"/g,'&quot;')}" placeholder="Additional notes…" oninput="updateEISEntry('${e.id}','notes',this.value)" style="width:100%;padding:6px 10px;border:1.5px solid #e1e8ed;border-radius:6px;font-size:0.88rem;box-sizing:border-box;">
            </div>
            <div>
                <button type="button" class="btn btn-danger btn-small" onclick="removeEISEntry('${e.id}')">✕</button>
            </div>
        </div>`).join('');
}

function addGCDEntry(){
    gcdEntries.push({id:Date.now().toString()+Math.random().toString(36).slice(2),label:'',capacitance:'',unit:'F/g',currentDensity:'',currentUnit:'A/g',coulombicEff:'',notes:''});
    renderGCDEntries();autoSave();
}
function removeGCDEntry(id){if(!confirm('Delete this GCD entry? This cannot be undone.'))return;gcdEntries=gcdEntries.filter(e=>e.id!==id);renderGCDEntries();autoSave();}
function updateGCDEntry(id,field,value){const e=gcdEntries.find(e=>e.id===id);if(e){e[field]=value;autoSave();}}

function renderGCDEntries(){
    const container=document.getElementById('gcdEntriesContainer');if(!container)return;
    if(!gcdEntries.length){container.innerHTML='<p style="color:#aaa;font-size:0.85rem;margin:0;">No GCD entries yet.</p>';return;}
    const CAP_UNITS=['F/g','mF/cm²','F/cm³','mF/cm³','F/cm²','C/g'];
    const CUR_UNITS=['A/g','mA/g','mA/cm²','A/cm²','µA/cm²'];
    container.innerHTML=gcdEntries.map(e=>`
        <div style="background:white;border:1.5px solid #86efac;border-radius:8px;padding:10px;margin-bottom:8px;">
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;margin-bottom:8px;">
                <div style="flex:2 1 160px;min-width:120px;">
                    <label style="font-size:0.75rem;font-weight:700;color:#15803d;display:block;margin-bottom:3px;">Sample / Label</label>
                    <input type="text" value="${(e.label||'').replace(/"/g,'&quot;')}" placeholder="e.g. Sample A, cycle 50…" oninput="updateGCDEntry('${e.id}','label',this.value)" style="width:100%;padding:6px 10px;border:1.5px solid #e1e8ed;border-radius:6px;font-size:0.88rem;box-sizing:border-box;">
                </div>
                <div style="flex:1 1 90px;min-width:80px;">
                    <label style="font-size:0.75rem;font-weight:700;color:#15803d;display:block;margin-bottom:3px;">Capacitance</label>
                    <input type="text" value="${(e.capacitance||'').replace(/"/g,'&quot;')}" placeholder="value" oninput="updateGCDEntry('${e.id}','capacitance',this.value)" style="width:100%;padding:6px 10px;border:1.5px solid #e1e8ed;border-radius:6px;font-size:0.88rem;box-sizing:border-box;">
                </div>
                <div style="flex:1 1 90px;min-width:80px;">
                    <label style="font-size:0.75rem;font-weight:700;color:#15803d;display:block;margin-bottom:3px;">Unit</label>
                    <select onchange="updateGCDEntry('${e.id}','unit',this.value)" style="width:100%;padding:6px 10px;border:1.5px solid #e1e8ed;border-radius:6px;font-size:0.88rem;background:white;box-sizing:border-box;">${CAP_UNITS.map(u=>`<option value="${u}"${e.unit===u?' selected':''}>${u}</option>`).join('')}</select>
                </div>
                <div style="flex:1 1 90px;min-width:80px;">
                    <label style="font-size:0.75rem;font-weight:700;color:#15803d;display:block;margin-bottom:3px;">Current Density</label>
                    <input type="text" value="${(e.currentDensity||'').replace(/"/g,'&quot;')}" placeholder="value" oninput="updateGCDEntry('${e.id}','currentDensity',this.value)" style="width:100%;padding:6px 10px;border:1.5px solid #e1e8ed;border-radius:6px;font-size:0.88rem;box-sizing:border-box;">
                </div>
                <div style="flex:1 1 80px;min-width:70px;">
                    <label style="font-size:0.75rem;font-weight:700;color:#15803d;display:block;margin-bottom:3px;">Unit</label>
                    <select onchange="updateGCDEntry('${e.id}','currentUnit',this.value)" style="width:100%;padding:6px 10px;border:1.5px solid #e1e8ed;border-radius:6px;font-size:0.88rem;background:white;box-sizing:border-box;">${CUR_UNITS.map(u=>`<option value="${u}"${e.currentUnit===u?' selected':''}>${u}</option>`).join('')}</select>
                </div>
                <div style="flex:0 1 80px;min-width:70px;">
                    <label style="font-size:0.75rem;font-weight:700;color:#15803d;display:block;margin-bottom:3px;">CE (%)</label>
                    <input type="text" value="${(e.coulombicEff||'').replace(/"/g,'&quot;')}" placeholder="e.g. 95" oninput="updateGCDEntry('${e.id}','coulombicEff',this.value)" style="width:100%;padding:6px 10px;border:1.5px solid #e1e8ed;border-radius:6px;font-size:0.88rem;box-sizing:border-box;">
                </div>
                <div style="flex:2 1 160px;min-width:120px;">
                    <label style="font-size:0.75rem;font-weight:700;color:#15803d;display:block;margin-bottom:3px;">Notes</label>
                    <input type="text" value="${(e.notes||'').replace(/"/g,'&quot;')}" placeholder="Additional notes…" oninput="updateGCDEntry('${e.id}','notes',this.value)" style="width:100%;padding:6px 10px;border:1.5px solid #e1e8ed;border-radius:6px;font-size:0.88rem;box-sizing:border-box;">
                </div>
                <div>
                    <button type="button" class="btn btn-danger btn-small" onclick="removeGCDEntry('${e.id}')">✕</button>
                </div>
            </div>
        </div>`).join('');
}

// ════════════════════════════════════════════════════════════
//  PER-COIN-CELL EIS & GCD
// ════════════════════════════════════════════════════════════
function _getCCObj(phId,ccId){const ph=phases.find(p=>p.id===phId);if(!ph)return null;return(ph.coinCells||[]).find(c=>c.id===ccId)||null;}

function addCCEISEntry(phId,ccId){const cc=_getCCObj(phId,ccId);if(!cc)return;if(!cc.eisEntries)cc.eisEntries=[];cc.eisEntries.push({id:Date.now().toString()+Math.random().toString(36).slice(2),label:'',rs:'',rct:'',notes:''});renderCCEISEntries(phId,ccId);autoSave();}
function removeCCEISEntry(phId,ccId,id){if(!confirm('Delete this EIS entry? This cannot be undone.'))return;const cc=_getCCObj(phId,ccId);if(!cc)return;cc.eisEntries=(cc.eisEntries||[]).filter(e=>e.id!==id);renderCCEISEntries(phId,ccId);autoSave();}
function updateCCEISEntry(phId,ccId,id,field,value){const cc=_getCCObj(phId,ccId);if(!cc)return;const e=(cc.eisEntries||[]).find(e=>e.id===id);if(e){e[field]=value;autoSave();}_updateCCResultBadges(phId,ccId);}
function renderCCEISEntries(phId,ccId){
    const cc=_getCCObj(phId,ccId);
    const container=document.getElementById(`cc-eis-container-${ccId}`);
    if(!container)return;
    const entries=cc?.eisEntries||[];
    if(!entries.length){container.innerHTML='<p style="color:#aaa;font-size:0.85rem;margin:0;">No EIS entries yet.</p>';return;}
    container.innerHTML=entries.map(e=>`
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;background:white;border:1.5px solid #c7d2fe;border-radius:8px;padding:10px;margin-bottom:8px;">
            <div style="flex:2 1 160px;min-width:120px;">
                <label style="font-size:0.75rem;font-weight:700;color:#4338ca;display:block;margin-bottom:3px;">Sample / Label</label>
                <input type="text" value="${(e.label||'').replace(/"/g,'&quot;')}" placeholder="e.g. Sample A, after 100 cycles…" oninput="updateCCEISEntry('${phId}','${ccId}','${e.id}','label',this.value)" style="width:100%;padding:6px 10px;border:1.5px solid #e1e8ed;border-radius:6px;font-size:0.88rem;box-sizing:border-box;">
            </div>
            <div style="flex:1 1 100px;min-width:90px;">
                <label style="font-size:0.75rem;font-weight:700;color:#4338ca;display:block;margin-bottom:3px;">R<sub>s</sub> (Ω)</label>
                <input type="text" value="${(e.rs||'').replace(/"/g,'&quot;')}" placeholder="e.g. 0.5" oninput="updateCCEISEntry('${phId}','${ccId}','${e.id}','rs',this.value)" style="width:100%;padding:6px 10px;border:1.5px solid #e1e8ed;border-radius:6px;font-size:0.88rem;box-sizing:border-box;">
            </div>
            <div style="flex:1 1 100px;min-width:90px;">
                <label style="font-size:0.75rem;font-weight:700;color:#4338ca;display:block;margin-bottom:3px;">R<sub>p</sub> (Ω)</label>
                <input type="text" value="${(e.rct||'').replace(/"/g,'&quot;')}" placeholder="e.g. 12.3" oninput="updateCCEISEntry('${phId}','${ccId}','${e.id}','rct',this.value)" style="width:100%;padding:6px 10px;border:1.5px solid #e1e8ed;border-radius:6px;font-size:0.88rem;box-sizing:border-box;">
            </div>
            <div style="flex:3 1 200px;min-width:140px;">
                <label style="font-size:0.75rem;font-weight:700;color:#4338ca;display:block;margin-bottom:3px;">Notes</label>
                <input type="text" value="${(e.notes||'').replace(/"/g,'&quot;')}" placeholder="Additional notes…" oninput="updateCCEISEntry('${phId}','${ccId}','${e.id}','notes',this.value)" style="width:100%;padding:6px 10px;border:1.5px solid #e1e8ed;border-radius:6px;font-size:0.88rem;box-sizing:border-box;">
            </div>
            <div>
                <button type="button" class="btn btn-danger btn-small" onclick="removeCCEISEntry('${phId}','${ccId}','${e.id}')">✕</button>
            </div>
        </div>`).join('');
    _updateCCResultBadges(phId,ccId);
}

function addCCGCDEntry(phId,ccId){const cc=_getCCObj(phId,ccId);if(!cc)return;if(!cc.gcdEntries)cc.gcdEntries=[];cc.gcdEntries.push({id:Date.now().toString()+Math.random().toString(36).slice(2),label:'',capacitance:'',unit:'F/g',currentDensity:'',currentUnit:'A/g',coulombicEff:'',notes:''});renderCCGCDEntries(phId,ccId);autoSave();}
function removeCCGCDEntry(phId,ccId,id){if(!confirm('Delete this GCD entry? This cannot be undone.'))return;const cc=_getCCObj(phId,ccId);if(!cc)return;cc.gcdEntries=(cc.gcdEntries||[]).filter(e=>e.id!==id);renderCCGCDEntries(phId,ccId);autoSave();}
function updateCCGCDEntry(phId,ccId,id,field,value){const cc=_getCCObj(phId,ccId);if(!cc)return;const e=(cc.gcdEntries||[]).find(e=>e.id===id);if(e){e[field]=value;autoSave();}_updateCCResultBadges(phId,ccId);}
function renderCCGCDEntries(phId,ccId){
    const cc=_getCCObj(phId,ccId);
    const container=document.getElementById(`cc-gcd-container-${ccId}`);
    if(!container)return;
    const CAP_UNITS=['F/g','mF/cm²','F/cm³','mF/cm³','F/cm²','C/g'];
    const CUR_UNITS=['A/g','mA/g','mA/cm²','A/cm²','µA/cm²'];
    const entries=cc?.gcdEntries||[];
    if(!entries.length){container.innerHTML='<p style="color:#aaa;font-size:0.85rem;margin:0;">No GCD entries yet.</p>';return;}
    container.innerHTML=entries.map(e=>`
        <div style="background:white;border:1.5px solid #86efac;border-radius:8px;padding:10px;margin-bottom:8px;">
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;">
                <div style="flex:2 1 160px;min-width:120px;">
                    <label style="font-size:0.75rem;font-weight:700;color:#15803d;display:block;margin-bottom:3px;">Sample / Label</label>
                    <input type="text" value="${(e.label||'').replace(/"/g,'&quot;')}" placeholder="e.g. Sample A, cycle 50…" oninput="updateCCGCDEntry('${phId}','${ccId}','${e.id}','label',this.value)" style="width:100%;padding:6px 10px;border:1.5px solid #e1e8ed;border-radius:6px;font-size:0.88rem;box-sizing:border-box;">
                </div>
                <div style="flex:1 1 90px;min-width:80px;">
                    <label style="font-size:0.75rem;font-weight:700;color:#15803d;display:block;margin-bottom:3px;">Capacitance</label>
                    <input type="text" value="${(e.capacitance||'').replace(/"/g,'&quot;')}" placeholder="value" oninput="updateCCGCDEntry('${phId}','${ccId}','${e.id}','capacitance',this.value)" style="width:100%;padding:6px 10px;border:1.5px solid #e1e8ed;border-radius:6px;font-size:0.88rem;box-sizing:border-box;">
                </div>
                <div style="flex:1 1 90px;min-width:80px;">
                    <label style="font-size:0.75rem;font-weight:700;color:#15803d;display:block;margin-bottom:3px;">Unit</label>
                    <select onchange="updateCCGCDEntry('${phId}','${ccId}','${e.id}','unit',this.value)" style="width:100%;padding:6px 10px;border:1.5px solid #e1e8ed;border-radius:6px;font-size:0.88rem;background:white;box-sizing:border-box;">${CAP_UNITS.map(u=>`<option value="${u}"${e.unit===u?' selected':''}>${u}</option>`).join('')}</select>
                </div>
                <div style="flex:1 1 90px;min-width:80px;">
                    <label style="font-size:0.75rem;font-weight:700;color:#15803d;display:block;margin-bottom:3px;">Current Density</label>
                    <input type="text" value="${(e.currentDensity||'').replace(/"/g,'&quot;')}" placeholder="value" oninput="updateCCGCDEntry('${phId}','${ccId}','${e.id}','currentDensity',this.value)" style="width:100%;padding:6px 10px;border:1.5px solid #e1e8ed;border-radius:6px;font-size:0.88rem;box-sizing:border-box;">
                </div>
                <div style="flex:1 1 80px;min-width:70px;">
                    <label style="font-size:0.75rem;font-weight:700;color:#15803d;display:block;margin-bottom:3px;">Unit</label>
                    <select onchange="updateCCGCDEntry('${phId}','${ccId}','${e.id}','currentUnit',this.value)" style="width:100%;padding:6px 10px;border:1.5px solid #e1e8ed;border-radius:6px;font-size:0.88rem;background:white;box-sizing:border-box;">${CUR_UNITS.map(u=>`<option value="${u}"${e.currentUnit===u?' selected':''}>${u}</option>`).join('')}</select>
                </div>
                <div style="flex:0 1 80px;min-width:70px;">
                    <label style="font-size:0.75rem;font-weight:700;color:#15803d;display:block;margin-bottom:3px;">CE (%)</label>
                    <input type="text" value="${(e.coulombicEff||'').replace(/"/g,'&quot;')}" placeholder="e.g. 95" oninput="updateCCGCDEntry('${phId}','${ccId}','${e.id}','coulombicEff',this.value)" style="width:100%;padding:6px 10px;border:1.5px solid #e1e8ed;border-radius:6px;font-size:0.88rem;box-sizing:border-box;">
                </div>
                <div style="flex:2 1 160px;min-width:120px;">
                    <label style="font-size:0.75rem;font-weight:700;color:#15803d;display:block;margin-bottom:3px;">Notes</label>
                    <input type="text" value="${(e.notes||'').replace(/"/g,'&quot;')}" placeholder="Additional notes…" oninput="updateCCGCDEntry('${phId}','${ccId}','${e.id}','notes',this.value)" style="width:100%;padding:6px 10px;border:1.5px solid #e1e8ed;border-radius:6px;font-size:0.88rem;box-sizing:border-box;">
                </div>
                <div>
                    <button type="button" class="btn btn-danger btn-small" onclick="removeCCGCDEntry('${phId}','${ccId}','${e.id}')">&#x2715;</button>
                </div>
            </div>
        </div>`).join('');
    _updateCCResultBadges(phId,ccId);
}

function _updateCCResultBadges(phId,ccId){
    // Update the collapsed badge display if the coin cell wrapper is in the DOM
    const cc=_getCCObj(phId,ccId);
    if(!cc)return;
    // Find any live badge container for this coin cell in the edit form
    const el=document.getElementById('cc-result-badges-'+ccId);
    if(el)el.innerHTML=buildCCResultBadgesHTML(cc);
}

function buildCCResultBadgesHTML(cc){
    const eisEntries=cc.eisEntries||[];
    const gcdCount=(cc.gcdEntries||[]).length;
    if(!eisEntries.length&&!gcdCount)return'';
    let html='<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:3px;">';
    if(eisEntries.length){
        eisEntries.forEach(e=>{
            const parts=[];
            if(e.label)parts.push(e.label);
            if(e.rs)parts.push(`R<sub>s</sub>=${e.rs}Ω`);
            if(e.rct)parts.push(`R<sub>ct</sub>=${e.rct}Ω`);
            if(e.notes)parts.push(e.notes);
            const text=parts.length?parts.join(' • '):'EIS';
            html+=`<span style="background:#eef2ff;color:#4338ca;border:1px solid #c7d2fe;padding:2px 8px;border-radius:12px;font-size:0.72rem;font-weight:700;">🔌 ${text}</span>`;
        });
    }
    if(gcdCount)html+=`<span style="background:#f0fdf4;color:#15803d;border:1px solid #86efac;padding:2px 8px;border-radius:12px;font-size:0.72rem;font-weight:700;">🔋 GCD: ${gcdCount}</span>`;
    html+='</div>';
    return html;
}

// ════════════════════════════════════════════════════════════
//  ANALISI RISULTATI — Panel, Rendering, Upload, Download
// ════════════════════════════════════════════════════════════
function _analysisFileIcon(ext){
    const m={opj:'📈',opju:'📈',ogw:'📈',ogwu:'📈',xlsx:'📊',xls:'📊',pptx:'📑',ppt:'📑',docx:'📄',doc:'📄',nox:'🔬',nda:'🔬',mpr:'🔬',mpt:'🔬',pdf:'📕',png:'🖼️',jpg:'🖼️',jpeg:'🖼️',svg:'🖼️',gif:'🖼️',webp:'🖼️',csv:'📋',tsv:'📋',txt:'📋',mat:'📎',h5:'📎',json:'📎',xml:'📎'};
    return m[ext]||'📎';
}
function _isImgExt(ext){return['png','jpg','jpeg','svg','gif','webp','bmp'].includes(ext);}

function openAnalysisPanel(){
    document.getElementById('experimentsGrid').style.display='none';
    document.querySelector('.search-filter').style.display='none';
    const qp=document.getElementById('questionsPanel');
    const ip=document.getElementById('ideasPanel');
    if(qp&&qp.style.display!=='none') qp.style.display='none';
    if(ip&&ip.style.display!=='none') ip.style.display='none';
    document.getElementById('analysisPanel').style.display='block';
    renderAnalysisEntries();
}

function closeAnalysisPanel(){
    document.getElementById('analysisPanel').style.display='none';
    document.getElementById('experimentsGrid').style.display='';
    document.querySelector('.search-filter').style.display='';
}

function buildAnalysisFilesHTML(entryId){
    const entry=analysisEntries.find(e=>e.id===entryId);
    if(!entry)return'';
    return(entry.files||[]).map(f=>{
        const icon=_analysisFileIcon(f.ext);
        const isImg=_isImgExt(f.ext);
        const preview=isImg?`<img src="${f.data}" class="analysis-img-preview" onclick="openImageLightbox(this.src,'')" title="${f.name.replace(/"/g,'&quot;')}">`:'' ;
        return`<div class="analysis-file-item">
<span class="analysis-file-icon">${icon}</span>
<div class="analysis-file-info">
<span class="analysis-file-name">${f.name}</span>
${preview}
</div>
<div class="analysis-file-actions">
<button class="btn btn-secondary btn-small" onclick="downloadAnalysisFile('${entryId}','${f.id}')" title="Scarica">⬇️</button>
<button class="btn btn-danger btn-small" onclick="removeAnalysisFile('${entryId}','${f.id}')" title="Elimina">🗑️</button>
</div>
</div>`;
    }).join('');
}

function renderAnalysisEntries(){
    const container=document.getElementById('analysisEntriesList');
    if(!container)return;
    const sorted=[...analysisEntries].sort((a,b)=>{
        if(b.date!==a.date)return b.date.localeCompare(a.date);
        return b.createdAt-a.createdAt;
    });
    if(!sorted.length){
        container.innerHTML=`<div class="analysis-empty-state">
<h3>📊 Nessuna nota di analisi ancora</h3>
<p>Clicca "＋ Aggiungi Nota" per iniziare la tua analisi critica dei risultati.</p>
</div>`;
        return;
    }
    container.innerHTML=sorted.map(entry=>{
        const safeTitle=entry.title.replace(/"/g,'&quot;');
        return`<div class="analysis-entry-card" id="ae-card-${entry.id}">
<div class="analysis-entry-meta">
<span class="analysis-date-label">📅 Data:</span>
<input type="date" id="ae-date-${entry.id}" class="analysis-entry-date-input" value="${entry.date}"
  onchange="updateAnalysisEntryField('${entry.id}','date',this.value);renderAnalysisEntries()">
<input type="text" id="ae-title-${entry.id}" class="analysis-entry-title-input"
  placeholder="Titolo (opzionale)..." value="${safeTitle}"
  oninput="updateAnalysisEntryField('${entry.id}','title',this.value)">
<button class="btn btn-danger btn-small" onclick="deleteAnalysisEntry('${entry.id}')">🗑️ Elimina</button>
</div>
<div id="ae-content-${entry.id}" class="procedure-editor analysis-entry-editor"
  contenteditable="true"
  oninput="syncAnalysisEntryContent('${entry.id}')"
  onkeydown="handleEditorKeydown(event,this)"></div>
<div class="analysis-files-section">
<div class="analysis-files-section-title">📎 File Allegati</div>
<div class="analysis-file-list" id="ae-files-${entry.id}">${buildAnalysisFilesHTML(entry.id)}</div>
<div class="analysis-file-upload-zone" onclick="document.getElementById('ae-upload-${entry.id}').click()">
<input type="file" id="ae-upload-${entry.id}" multiple style="display:none"
  accept=".opj,.opju,.ogw,.ogwu,.xlsx,.xls,.pptx,.ppt,.docx,.doc,.nox,.nda,.mpr,.mpt,.pdf,.png,.jpg,.jpeg,.svg,.gif,.webp,.csv,.tsv,.txt,.mat,.h5,.json,.xml,.asc,.dta"
  onchange="addFilesToAnalysisEntry('${entry.id}',this.files)">
<p>📂 Clicca per allegare file — Origin (.opj), Excel, PowerPoint, Word, NOVA (.nox), PDF, immagini…</p>
</div>
</div>
</div>`;
    }).join('');
    // Re-idrata i contenteditable con l'HTML salvato
    sorted.forEach(entry=>{
        const el=document.getElementById('ae-content-'+entry.id);
        if(el&&entry.content)el.innerHTML=entry.content;
    });
}

function downloadAnalysisFile(entryId,fileId){
    const entry=analysisEntries.find(e=>e.id===entryId);
    if(!entry)return;
    const f=entry.files.find(x=>x.id===fileId);
    if(!f)return;
    const a=document.createElement('a');
    a.href=f.data;
    a.download=f.name;
    a.click();
}
