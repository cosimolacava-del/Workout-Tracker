let DB,NUTRITION,WEIGHT,CARDIO;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const fmtDate=iso=>iso?new Date(`${iso}T12:00:00`).toLocaleDateString('it-IT'):'—';
const setText=(s,e)=>s.band?`${s.band} × ${s.reps}${e.perLeg?' /gamba':''}`:s.kg==null?`${s.reps} reps`:`${s.kg} kg × ${s.reps}${e.perLeg?' /gamba':''}`;
function exHTML(e){return `<div class="exercise"><div><b>${e.name}</b>${e.note?`<div class="muted">${e.note}</div>`:''}</div><div class="sets">${e.sets.map(s=>`<span class="set">${setText(s,e)}</span>`).join('')}</div></div>`}
function sumDay(day){return (day?.meals||[]).reduce((a,m)=>({energy:a.energy+(m.energy||0),protein:a.protein+(m.protein||0),carbs:a.carbs+(m.carbs||0),fat:a.fat+(m.fat||0)}),{energy:0,protein:0,carbs:0,fat:0})}
function dayTotals(day){return day?.totals||sumDay(day)}
function latestNutrition(){return (NUTRITION?.days||[]).slice().sort((a,b)=>b.date.localeCompare(a.date))[0]}
function latestWorkout(){return (DB?.sessions||[]).slice().sort((a,b)=>(b.date||'').localeCompare(a.date||''))[0]}
function latestWeight(){return (WEIGHT?.entries||[]).slice().sort((a,b)=>b.date.localeCompare(a.date))[0]}
function latestCardio(){return (CARDIO?.activities||[]).slice().sort((a,b)=>(b.start_datetime||b.date||'').localeCompare(a.start_datetime||a.date||''))[0]}

function render(){
 const sessions=DB.sessions||[], sets=sessions.reduce((n,s)=>n+s.exercises.reduce((m,e)=>m+e.sets.length,0),0), reps=sessions.reduce((n,s)=>n+s.exercises.reduce((m,e)=>m+e.sets.reduce((q,x)=>q+(x.reps||0),0),0),0);
 const lw=latestWorkout(), ln=latestNutrition(), wt=latestWeight(), ca=CARDIO?.activities||[];
 $('#stats').innerHTML=[['Sedute',sessions.length],['Serie',sets],['Cardio',ca.length],['Peso',wt?`${wt.kg} kg`:'—']].map(x=>`<div class="stat"><b>${x[1]}</b><span class="muted">${x[0]}</span></div>`).join('');
 if(lw){$('#latestTitle').textContent=lw.label;$('#latest').innerHTML=lw.exercises.map(exHTML).join('');$('#latestTitleTraining').textContent=lw.label;$('#latestTraining').innerHTML=lw.exercises.map(exHTML).join('')}
 renderNutrition(); renderTraining(); renderWeight(); renderCardio(); renderForce();
 drawCalories('kcalChart'); drawCalories('kcalChartNutrition'); drawBalance('balanceChart'); drawBalance('balanceChartDash'); drawWeight('weightChart'); drawWeight('weightChartFull'); drawForceCharts();
 if(ln){const t=dayTotals(ln);if($('#qualityAvgD'))$('#qualityAvgD').innerHTML=qualityAvgHTML();$('#dashDate').innerHTML=fmtDate(ln.date)+gradeBadge(ln.quality);$('#dashMacros').innerHTML=macroCards(t);$('#dashTargetNote').textContent=`Target: ${NUTRITION.targets.energy} kcal • P ${NUTRITION.targets.protein} g • C ${NUTRITION.targets.carbs} g • G ${NUTRITION.targets.fat} g`}
}
function gradeBadge(q,big){if(!q||!q.grade)return '';return `<span class="grade ${q.grade}${q.provisional?' prov':''}" title="Qualità ${q.grade}${q.score!=null?' ('+q.score+'/10)':''}${q.provisional?' · provvisorio':''}">${q.grade}</span>`}
function qLetter(s){return s>=8.5?'A':s>=7?'B':s>=5.5?'C':s>=4?'D':'E'}
function qualityAvgHTML(){const days=(NUTRITION?.days||[]).filter(d=>d.quality&&!d.quality.provisional).sort((a,b)=>b.date.localeCompare(a.date));if(!days.length)return '<p class="muted">Nessuna giornata valutata.</p>';const avg=a=>a.reduce((s,d)=>s+d.quality.score,0)/a.length;const last=days.slice(0,7),a7=avg(last),aAll=avg(days);const cnt={A:0,B:0,C:0,D:0,E:0};days.forEach(d=>cnt[d.quality.grade]=(cnt[d.quality.grade]||0)+1);const prov=(NUTRITION.days||[]).find(d=>d.quality?.provisional);return `<div class="qavg"><span class="grade big ${qLetter(a7)}">${qLetter(a7)}</span><div class="qavg-side"><div class="qavg-score">${a7.toFixed(1).replace('.',',')}/10 <span class="muted" style="font-size:14px;font-weight:400">media ultime ${last.length} giornate</span></div><div class="muted">Da inizio registro (${days.length} giornate): <b>${qLetter(aAll)}</b> · ${aAll.toFixed(1).replace('.',',')}/10${prov?` · oggi provvisorio ${prov.quality.grade}`:''}</div><div class="qdist">${['A','B','C','D','E'].map(g=>`<span class="grade ${g}">${g} × ${cnt[g]}</span>`).join('')}</div></div></div>`}
function macroCards(t){const arr=[['kcal',Math.round(t.energy||0),'kcal'],['Proteine',Math.round(t.protein||0),'g'],['Carbo',Math.round(t.carbs||0),'g'],['Grassi',Math.round(t.fat||0),'g']];return arr.map(x=>`<div class="macro"><span class="muted">${x[0]}</span><b>${x[1]} ${x[2]}</b></div>`).join('')}
function renderNutrition(){
 const day=latestNutrition(), t=dayTotals(day), g=NUTRITION.targets||{};
 $('#nutritionDate').innerHTML=day?fmtDate(day.date)+gradeBadge(day.quality):'—'; $('#nutritionTotals').innerHTML=macroCards(t);
 const targets=[['Calorie',g.energy,'kcal'],['Proteine',g.protein,'g'],['Carboidrati',g.carbs,'g'],['Grassi',g.fat,'g']];
 $('#nutritionTargets').innerHTML=targets.map(x=>`<div class="target"><span class="muted">${x[0]}</span><b>${x[1]} ${x[2]}</b></div>`).join('');
 $('#targetExplanation').textContent=g.note||'';
 const rows=[['Calorie',t.energy,g.energy,'kcal'],['Proteine',t.protein,g.protein,'g'],['Carboidrati',t.carbs,g.carbs,'g'],['Grassi',t.fat,g.fat,'g']];
 $('#nutritionProgress').innerHTML=rows.map(([n,v,target,u])=>{const pct=target?Math.round(v/target*100):0;return `<div class="progress-row"><div class="progress-label"><span>${n}</span><span>${Math.round(v||0)} / ${target} ${u} · ${pct}%</span></div><div class="progress-track"><div class="progress-fill ${pct>110?'over':''}" style="width:${Math.min(pct,100)}%"></div></div></div>`}).join('');
 if($('#qualityAvgN'))$('#qualityAvgN').innerHTML=qualityAvgHTML();$('#nutritionMeals').innerHTML=(day?.quality?`<div class="day-quality"><b>Qualità della giornata</b>${gradeBadge(day.quality)}${day.quality.provisional?' <span class="muted">(provvisorio)</span>':''}${day.quality.note?`<div class="quality-note">${day.quality.note}</div>`:''}</div>`:'')+(day?.meals?.length?day.meals.map(m=>`<div class="meal"><div class="meal-head"><b>${m.type||'Pasto'}${gradeBadge(m.quality)}</b><span>${Math.round(m.energy||0)} kcal</span></div><div>${m.description||''}</div><div class="meal-macros">P ${Math.round(m.protein||0)} g • C ${Math.round(m.carbs||0)} g • G ${Math.round(m.fat||0)} g${m.estimated?' • stima':''}</div>${m.quality?.note?`<div class="quality-note">Qualità: ${m.quality.note}</div>`:''}${m.assumptions?`<div class="muted">${m.assumptions}</div>`:''}</div>`).join(''):'<p class="muted">Nessun pasto registrato.</p>');
 $('#nutritionHistory').innerHTML=(NUTRITION.days||[]).map(d=>{const x=dayTotals(d);return `<div class="session"><b>${fmtDate(d.date)}${gradeBadge(d.quality)}${balBadge(d)}</b><div class="muted">${Math.round(x.energy||0)} kcal • P ${Math.round(x.protein||0)} g • C ${Math.round(x.carbs||0)} g • G ${Math.round(x.fat||0)} g • ${(d.meals||[]).length} pasti</div></div>`}).join('');
}
function renderTraining(){
 $('#program').innerHTML=Object.entries(DB.program||{}).map(([k,v])=>`<div class="day"><b>Giorno ${k}</b>${v.map(x=>`<div class="prog"><span>${x[0]}</span><strong>${x[1]}</strong></div>`).join('')}</div>`).join('');
 renderSessions(''); const names=[...new Set((DB.sessions||[]).flatMap(s=>s.exercises.map(e=>e.name)))].sort(); $('#exerciseSelect').innerHTML=names.map(n=>`<option>${n}</option>`).join(''); $('#exerciseSelect').value=names.includes('Panca piana manubri')?'Panca piana manubri':names[0]; if(names.length)drawExercise($('#exerciseSelect').value);
}
function renderSessions(q){q=(q||'').toLowerCase();$('#sessions').innerHTML=(DB.sessions||[]).filter(s=>!q||s.label.toLowerCase().includes(q)||s.exercises.some(e=>e.name.toLowerCase().includes(q))).map(s=>`<article class="session${s.bands?' bands':''}"><b>${s.label}</b>${s.bands?'<span class="tag-bands">Elastici · fuori indice</span>':''}<div class="muted">${s.date?fmtDate(s.date):'Data non recuperata'} • ${s.location}</div>${s.exercises.map(exHTML).join('')}</article>`).join('')}
function renderWeight(){const entries=(WEIGHT.entries||[]).slice().sort((a,b)=>b.date.localeCompare(a.date)), w=entries[0]; $('#currentWeight').textContent=w?`${w.kg} kg`:'nessun dato'; $('#weightHeadline').textContent=w?`${w.kg} kg · ${fmtDate(w.date)}`:'Nessuna misura'; $('#weightHistory').innerHTML=entries.length?entries.map(e=>`<div class="session"><b>${fmtDate(e.date)}</b><div class="muted">${e.kg} kg${e.note?` • ${e.note}`:''}</div></div>`).join(''):'<p class="muted">Quando mi comunichi la prima pesata comparirà qui.</p>'}
function cardioRow(a){return `<div class="session"><b>${fmtDate(a.date)} · ${a.type||'Cardio'}</b><div class="muted">${a.distance_km??'—'} km • ${a.pace||'—'} min/km • ${a.speed_kmh??'—'} km/h • ${a.energy_kcal??'—'} kcal</div><div class="muted">${a.source||''}${a.route_id?' • GPS/route disponibile':''}</div></div>`}
function renderCardio(){const entries=(CARDIO?.activities||[]).slice().sort((a,b)=>(b.start_datetime||b.date||'').localeCompare(a.start_datetime||a.date||'')), c=entries[0]; $('#cardioHeadline').textContent=c?`${c.distance_km} km · ${c.pace||'—'} min/km`:'Nessuna attività'; $('#cardioLatest').innerHTML=c?cardioRow(c):'<p class="muted">Nessuna attività cardio registrata.</p>'; $('#cardioHistory').innerHTML=entries.length?entries.map(cardioRow).join(''):'<p class="muted">Nessuna attività cardio registrata.</p>'; $('#cardioSyncStatus').textContent=CARDIO?.meta?.sync_source?'MapMyRun collegato':'Sync predisposta'; drawCardioDistance(); drawCardioPace()}

function prepCanvas(id){const c=document.getElementById(id);if(!c||!c.offsetParent)return null;if(!c.dataset.h)c.dataset.h=parseInt(c.getAttribute('height'))||240;const dpr=devicePixelRatio||1,w=c.clientWidth||500,h=+c.dataset.h;c.style.height=h+'px';c.width=w*dpr;c.height=h*dpr;const ctx=c.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);return {ctx,w,h}}
function weeklyWeight(){const m={};(WEIGHT.entries||[]).forEach(e=>{if(typeof e.kg!=='number')return;const d=new Date(e.date+'T12:00:00');d.setDate(d.getDate()-((d.getDay()+6)%7));const k=d.toISOString().slice(0,10);(m[k]=m[k]||[]).push(e.kg)});return Object.keys(m).sort().map(k=>({label:fmtDate(k).slice(0,5),value:Math.round(m[k].reduce((s,x)=>s+x,0)/m[k].length*100)/100}))}
function drawWeightWeekly(id){lineChart(id,weeklyWeight(),{empty:'Nessuna pesata registrata.',decimals:2})}
function drawBodyFat(id){const pts=(WEIGHT.entries||[]).filter(e=>typeof e.body_fat_percent==='number').sort((a,b)=>a.date.localeCompare(b.date)).map(e=>({label:fmtDate(e.date).slice(0,5),value:e.body_fat_percent}));lineChart(id,pts,{empty:'Nessuna misura di massa grassa.',decimals:1})}
function drawBodyFatWeekly(id){const m={};(WEIGHT.entries||[]).forEach(e=>{if(typeof e.body_fat_percent!=='number')return;const d=new Date(e.date+'T12:00:00');d.setDate(d.getDate()-((d.getDay()+6)%7));const k=d.toISOString().slice(0,10);(m[k]=m[k]||[]).push(e.body_fat_percent)});const pts=Object.keys(m).sort().map(k=>({label:fmtDate(k).slice(0,5),value:Math.round(m[k].reduce((s,x)=>s+x,0)/m[k].length*10)/10}));lineChart(id,pts,{empty:'Nessuna misura di massa grassa.',decimals:1})}
// --- Grafici peso e massa grassa su asse temporale: misure, media settimanale, trend, barre di errore ---
const WVIEW={wWeekly:true,wTrend:false,bWeekly:true,bTrend:false,bErr:true};
const BF_ERR=5; // ±5 punti %: ordine di grandezza dei limiti di accordo 95% delle bilance BIA da piede vs DXA (il manuale WW non dichiara una tolleranza)
function weekStart(ds){const d=new Date(ds+'T12:00:00');d.setDate(d.getDate()-((d.getDay()+6)%7));return d}
function weeklyAvg(rows){const m={};rows.forEach(r=>{const k=weekStart(r.date).toISOString().slice(0,10);(m[k]=m[k]||[]).push(r.v)});return Object.keys(m).sort().map(k=>{const d=new Date(k+'T12:00:00');d.setDate(d.getDate()+3);return {t:d.getTime(),v:m[k].reduce((s,x)=>s+x,0)/m[k].length,label:'sett. '+fmtDate(k).slice(0,5)}})}
function linFit(pts){if(pts.length<2)return null;const n=pts.length,mx=pts.reduce((s,p)=>s+p.t,0)/n,my=pts.reduce((s,p)=>s+p.v,0)/n;let sxy=0,sxx=0;pts.forEach(p=>{sxy+=(p.t-mx)*(p.v-my);sxx+=(p.t-mx)**2});if(!sxx)return null;const b=sxy/sxx;return {a:my-b*mx,b,perWeek:b*7*864e5}}
function timeChart(id,series,opt={}){const o=prepCanvas(id);if(!o)return;const {ctx,w,h}=o;ctx.font='12px system-ui';const all=series.flatMap(s=>s.pts);if(!all.length){ctx.fillStyle='#94a3b8';ctx.fillText(opt.empty||'Nessun dato disponibile.',20,30);return}
 const p={l:52,r:18,t:24,b:38},W=w-p.l-p.r,H=h-p.t-p.b;const dom=opt.domain||all;let t0=Math.min(...dom.map(x=>x.t)),t1=Math.max(...dom.map(x=>x.t));if(t1===t0){t0-=864e5;t1+=864e5}
 const min0=Math.min(...dom.map(x=>x.v)),max0=Math.max(...dom.map(x=>x.v)),pad=Math.max(.1,(max0-min0)*.12),min=min0-pad,max=max0+pad,span=max-min;
 const X=t=>p.l+(t-t0)/(t1-t0)*W,Y=v=>p.t+H-(v-min)/span*H;
 ctx.strokeStyle='#263249';ctx.lineWidth=1;for(let i=0;i<4;i++){const y=p.t+H*i/3;ctx.beginPath();ctx.moveTo(p.l,y);ctx.lineTo(p.l+W,y);ctx.stroke();ctx.fillStyle='#94a3b8';ctx.fillText((max-span*i/3).toFixed(opt.decimals??1),p.l-46,y+4)}
 const nt=Math.max(2,Math.min(7,Math.floor(W/90)));for(let i=0;i<nt;i++){const t=t0+(t1-t0)*i/(nt-1),d=new Date(t);ctx.fillStyle='#94a3b8';ctx.fillText(String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0'),Math.max(2,Math.min(X(t)-16,w-40)),h-12)}
 series.forEach(s=>{const pts=s.pts.slice().sort((x,y)=>x.t-y.t);ctx.save();ctx.beginPath();ctx.rect(p.l-6,p.t-2,W+12,H+4);ctx.clip();ctx.strokeStyle=s.color;ctx.fillStyle=s.color;
  if(s.errBars){ctx.globalAlpha=.45;ctx.lineWidth=1.5;pts.forEach(q=>{if(!q.err)return;const x=X(q.t);ctx.beginPath();ctx.moveTo(x,Y(q.v-q.err));ctx.lineTo(x,Y(q.v+q.err));ctx.moveTo(x-4,Y(q.v-q.err));ctx.lineTo(x+4,Y(q.v-q.err));ctx.moveTo(x-4,Y(q.v+q.err));ctx.lineTo(x+4,Y(q.v+q.err));ctx.stroke()});ctx.globalAlpha=1}
  if(s.line!==false&&pts.length>1){ctx.lineWidth=s.width||2;if(s.dash)ctx.setLineDash(s.dash);ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(X(q.t),Y(q.v)):ctx.moveTo(X(q.t),Y(q.v)));ctx.stroke();ctx.setLineDash([])}
  if(s.dots!==false)pts.forEach(q=>{ctx.beginPath();ctx.arc(X(q.t),Y(q.v),s.r||3.5,0,Math.PI*2);ctx.fill()});ctx.restore()});
 let ly=p.t-8,lx=p.l;series.filter(s=>s.label).forEach(s=>{ctx.fillStyle=s.color;ctx.fillRect(lx,ly-8,10,3);ctx.fillStyle='#cbd5e1';ctx.fillText(s.label,lx+14,ly-4);lx+=ctx.measureText(s.label).width+34})}
function trendSeries(pts,color,unit){const f=linFit(pts);if(!f)return null;const ts=pts.map(p=>p.t),a=Math.min(...ts),b=Math.max(...ts);const s=(f.perWeek>=0?'+':'')+f.perWeek.toFixed(2).replace('.',',');return {pts:[{t:a,v:f.a+f.b*a},{t:b,v:f.a+f.b*b}],color,width:2,dash:[7,6],dots:false,label:'trend '+s+' '+unit+'/sett.'}}
function drawWeightCombo(){const rows=(WEIGHT.entries||[]).filter(e=>typeof e.kg==='number').map(e=>({date:e.date,v:e.kg}));const meas=rows.map(r=>({t:new Date(r.date+'T12:00:00').getTime(),v:r.v}));const S=[{pts:meas,color:'#a7f3d0',width:1.5,label:'misure'}];
 if(WVIEW.wWeekly)S.push({pts:weeklyAvg(rows),color:'#fbbf24',width:3,r:5,label:'media settimanale'});
 if(WVIEW.wTrend){const tr=trendSeries(WVIEW.wWeekly?weeklyAvg(rows):meas,'#f472b6','kg');if(tr)S.push(tr)}
 const trAll=trendSeries(weeklyAvg(rows),'',''),trM=trendSeries(meas,'','');timeChart('weightChartFull',S,{decimals:1,empty:'Nessuna pesata registrata.',domain:[...meas,...weeklyAvg(rows),...(trAll?trAll.pts:[]),...(trM?trM.pts:[])]})}
function drawBodyFatCombo(){const rows=(WEIGHT.entries||[]).filter(e=>typeof e.body_fat_percent==='number').map(e=>({date:e.date,v:e.body_fat_percent}));const meas=rows.map(r=>({t:new Date(r.date+'T12:00:00').getTime(),v:r.v,err:WVIEW.bErr?BF_ERR:0}));const S=[{pts:meas,color:'#a7f3d0',width:1.5,errBars:WVIEW.bErr,label:WVIEW.bErr?'misure ±'+BF_ERR+' punti':'misure'}];
 if(WVIEW.bWeekly)S.push({pts:weeklyAvg(rows),color:'#fbbf24',width:3,r:5,label:'media settimanale'});
 if(WVIEW.bTrend){const tr=trendSeries(WVIEW.bWeekly?weeklyAvg(rows):meas.map(m=>({t:m.t,v:m.v})),'#f472b6','punti');if(tr)S.push(tr)}
 const pl=meas.map(m=>({t:m.t,v:m.v})),trAll=trendSeries(weeklyAvg(rows),'',''),trM=trendSeries(pl,'','');timeChart('bfChartFull',S,{decimals:1,empty:'Nessuna misura di massa grassa.',domain:[...pl,...pl.map(m=>({t:m.t,v:m.v+BF_ERR})),...pl.map(m=>({t:m.t,v:m.v-BF_ERR})),...weeklyAvg(rows),...(trAll?trAll.pts:[]),...(trM?trM.pts:[])]})}
document.addEventListener('click',e=>{const k=e.target&&e.target.dataset&&e.target.dataset.view;if(!k)return;WVIEW[k]=!WVIEW[k];e.target.classList.toggle('on',WVIEW[k]);drawWeightCombo();drawBodyFatCombo()});
function lineChart(id,points,opt={}){const o=prepCanvas(id);if(!o)return;const {ctx,w,h}=o;ctx.font='12px system-ui';ctx.fillStyle='#94a3b8';if(!points.length){ctx.fillText(opt.empty||'Nessun dato disponibile.',20,30);return}const p={l:52,r:18,t:24,b:38},W=w-p.l-p.r,H=h-p.t-p.b,vals=points.map(x=>x.value),extra=opt.target?[opt.target]:[],min0=Math.min(...vals,...extra),max0=Math.max(...vals,...extra),pad=Math.max(.1,(max0-min0)*.15),min=opt.zero?0:Math.max(0,min0-pad),max=max0+pad,span=Math.max(.1,max-min);ctx.strokeStyle='#263249';ctx.lineWidth=1;for(let i=0;i<4;i++){const y=p.t+H*i/3;ctx.beginPath();ctx.moveTo(p.l,y);ctx.lineTo(p.l+W,y);ctx.stroke();const v=max-(max-min)*i/3;ctx.fillStyle='#94a3b8';ctx.fillText((opt.decimals? v.toFixed(opt.decimals):Math.round(v)),p.l-42,y+4)}if(opt.target){const y=p.t+H-(opt.target-min)/span*H;ctx.save();ctx.setLineDash([6,5]);ctx.strokeStyle='#fbbf24';ctx.beginPath();ctx.moveTo(p.l,y);ctx.lineTo(p.l+W,y);ctx.stroke();ctx.restore()}const XY=points.map((x,i)=>[p.l+(points.length===1?W/2:W*i/(points.length-1)),p.t+H-(x.value-min)/span*H]);ctx.lineWidth=3;for(let i=1;i<points.length;i++){const dl=points[i].deload||points[i-1].deload,es=points[i].estimated||points[i-1].estimated;ctx.save();ctx.strokeStyle=dl?'#fb923c':es?'#a78bfa':'#a7f3d0';if(dl||es)ctx.setLineDash([6,5]);ctx.beginPath();ctx.moveTo(...XY[i-1]);ctx.lineTo(...XY[i]);ctx.stroke();ctx.restore()}points.forEach((x,i)=>{const xx=p.l+(points.length===1?W/2:W*i/(points.length-1)),yy=p.t+H-(x.value-min)/span*H;if(x.estimated){ctx.save();ctx.strokeStyle='#a78bfa';ctx.fillStyle='#0f172a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(xx,yy,5,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#c4b5fd';ctx.font='11px system-ui';ctx.fillText('stima',Math.max(p.l,Math.min(xx-14,w-p.r-34)),Math.min(h-p.b-4,yy+18));ctx.restore()}else if(x.deload){ctx.save();ctx.strokeStyle='#fb923c';ctx.fillStyle='#0f172a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(xx,yy-6);ctx.lineTo(xx+6,yy);ctx.lineTo(xx,yy+6);ctx.lineTo(xx-6,yy);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#fb923c';ctx.font='11px system-ui';ctx.fillText('scarico',Math.max(p.l,Math.min(xx-20,w-p.r-44)),Math.min(h-p.b-4,yy+20));ctx.restore()}else{ctx.fillStyle='#a7f3d0';ctx.beginPath();ctx.arc(xx,yy,4,0,Math.PI*2);ctx.fill()}if(x.detail){ctx.fillStyle='#e2e8f0';ctx.font='11px system-ui';ctx.fillText(x.detail,Math.max(p.l,Math.min(xx-32,w-p.r-85)),Math.max(12,yy-12));ctx.font='12px system-ui'}ctx.fillStyle='#94a3b8';ctx.fillText(x.label,Math.max(4,xx-22),h-12)})}
// Bilancio calorico giornaliero rispetto al mantenimento stimato (deficit verde, surplus rosso; * = giornata figurativa)
const MAINT=()=>NUTRITION.targets?.maintenance||2300;
function balPct(d){return ((dayTotals(d).energy||0)-MAINT())/MAINT()*100}
function isFig(d){return !!(d.quality&&d.quality.figurative)||(d.meals||[]).some(m=>m.figurative)}
const KCAL_KG=7700;function balKcal(d){return (dayTotals(d).energy||0)-MAINT()}function fmtG(k){const g=Math.round(k/KCAL_KG*1000);return (g>0?'+':g<0?'−':'')+Math.abs(g)+' g'}function fmtKg(k){const v=k/KCAL_KG;return (v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(2).replace('.',',')+' kg'}
function balBadge(d){const p=balPct(d),def=p<0,col=def?'#34d399':'#f87171';return ` <span class="bal" style="color:${col};border-color:${col}">${def?'deficit':'surplus'} ${def?'−':'+'}${Math.abs(p).toFixed(0)}% · ≈ ${fmtG(balKcal(d))}${isFig(d)?' *':''}</span>`}
function balSummary(){const all=(NUTRITION.days||[]).slice().sort((a,b)=>a.date.localeCompare(b.date)).slice(-28),days=all.slice(-7);if(!days.length)return '';const avg=days.reduce((a,d)=>a+(dayTotals(d).energy||0),0)/days.length,m=MAINT(),p=(avg-m)/m*100,def=p<0;return `Ultimi ${days.length} giorni: media <b>${Math.round(avg)} kcal</b>/giorno → <b style="color:${def?'#34d399':'#f87171'}">${def?'deficit':'surplus'} ${def?'−':'+'}${Math.abs(p).toFixed(0)}%</b> (${def?'−':'+'}${Math.abs(Math.round(avg-m))} kcal/giorno) rispetto al mantenimento stimato di ${m} kcal → peso teorico <b>≈ ${fmtKg((avg-m)*days.length)}</b> in ${days.length} giorni${all.length>days.length?` (≈ ${fmtKg(all.reduce((a,d)=>a+balKcal(d),0))} negli ultimi ${all.length} giorni)`:''}. Stima grossolana: 1 kg di grasso ≈ ${KCAL_KG} kcal; il peso reale varia anche per acqua e glicogeno. Barre chiare con * = giornate figurative.`}
function drawBalance(id){const el=document.getElementById(id+'Summary');if(el)el.innerHTML=balSummary();const o=prepCanvas(id);if(!o)return;const {ctx,w,h}=o;ctx.font='11px system-ui';
 const days=(NUTRITION.days||[]).slice().sort((a,b)=>a.date.localeCompare(b.date)).slice(-28);
 if(!days.length){ctx.fillStyle='#94a3b8';ctx.fillText('Nessun giorno registrato.',20,30);return}
 const vals=days.map(balPct),m=MAINT(),tgt=((NUTRITION.targets?.energy||1950)-m)/m*100;
 let mx=Math.max(10,...vals.map(Math.abs),Math.abs(tgt))*1.15;mx=Math.ceil(mx/5)*5;
 const L=40,R=10,T=14,B=26,pw=w-L-R,ph=h-T-B,y=v=>T+ph/2-(v/mx)*(ph/2);
 [-mx,-mx/2,0,mx/2,mx].forEach(v=>{ctx.strokeStyle='#334155';ctx.globalAlpha=v===0?1:.45;ctx.beginPath();ctx.moveTo(L,y(v));ctx.lineTo(w-R,y(v));ctx.stroke();ctx.globalAlpha=1;ctx.fillStyle='#94a3b8';ctx.textAlign='right';ctx.fillText((v>0?'+':'')+Math.round(v)+'%',L-5,y(v)+4)});
 ctx.setLineDash([5,4]);ctx.strokeStyle='#fbbf24';ctx.beginPath();ctx.moveTo(L,y(tgt));ctx.lineTo(w-R,y(tgt));ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#fbbf24';ctx.textAlign='left';ctx.fillText('target '+Math.round(tgt)+'%',L+4,y(tgt)+13);
 const bw=pw/days.length,step=Math.ceil(days.length/10);
 days.forEach((d,i)=>{const v=vals[i],x=L+i*bw+bw*.15,bi=bw*.7,y0=y(0),y1=y(v),fig=isFig(d);ctx.fillStyle=v<0?'#34d399':'#f87171';ctx.globalAlpha=fig?.35:.9;ctx.fillRect(x,Math.min(y0,y1),bi,Math.max(1,Math.abs(y1-y0)));ctx.globalAlpha=1;
  if(bw>=20){ctx.fillStyle='#e2e8f0';ctx.textAlign='center';ctx.fillText((v>0?'+':'')+Math.round(v)+(fig?'*':''),x+bi/2,v<0?y1+12:y1-4)}
  if(i%step===0||i===days.length-1){ctx.fillStyle='#94a3b8';ctx.textAlign='center';ctx.fillText(fmtDate(d.date).slice(0,5),x+bi/2,h-8)}});
}
function drawCalories(id){const pts=(NUTRITION.days||[]).slice().sort((a,b)=>a.date.localeCompare(b.date)).map(d=>({label:fmtDate(d.date).slice(0,5),value:Math.round(dayTotals(d).energy||0)}));lineChart(id,pts,{target:NUTRITION.targets?.energy,zero:true,empty:'Nessun giorno registrato.'})}
function drawWeight(id){const pts=(WEIGHT.entries||[]).slice().sort((a,b)=>a.date.localeCompare(b.date)).map(e=>({label:fmtDate(e.date).slice(0,5),value:e.kg}));lineChart(id,pts,{empty:'Registra la prima pesata settimanale.',decimals:1})}
function drawExercise(name){
 // Confronto a parità di esercizio: carico e ripetizioni della migliore serie per forza stimata.
 // Epley è una stima orientativa, non un massimale misurato; carichi manubri per mano.
 const pts=[];
 [...(DB.sessions||[])].filter(s=>s.date).sort((a,b)=>a.date.localeCompare(b.date)).forEach(s=>{
  const e=s.exercises.find(x=>x.name===name);if(!e)return;
  const candidates=e.sets.filter(x=>Number.isFinite(x.kg)&&Number.isFinite(x.reps)&&x.reps>0);
  if(!candidates.length)return;
  const best=candidates.reduce((a,b)=>b.kg*(1+b.reps/30)>a.kg*(1+a.reps/30)?b:a);
  pts.push({label:fmtDate(s.date).slice(0,5),deload:!!s.deload,value:+(best.kg*(1+best.reps/30)).toFixed(1),detail:`${best.kg} kg × ${best.reps}`,kg:best.kg,reps:best.reps});
 });
 const canvas=$('#exerciseChart');let note=$('#exerciseTrendNote');
 if(!note){note=document.createElement('div');note.id='exerciseTrendNote';note.className='muted';canvas.insertAdjacentElement('afterend',note)}
 note.textContent=pts.length?'Asse Y: forza stimata (kg, formula di Epley). Ogni punto indica carico × ripetizioni della migliore serie; per i manubri, kg per mano. Confronta lo stesso esercizio, non solo il carico.':'Nessuna sessione datata con carico e ripetizioni.';
 lineChart('exerciseChart',pts,{empty:'Nessun dato con carico e ripetizioni.',decimals:1});
}


// Indice di forza a catena: ogni gruppo ha un livello (1 = baseline alla prima misura).
// A ogni seduta il livello del gruppo si moltiplica per il rapporto tra la misura attuale e la precedente
// della STESSA variante; la prima comparsa di una variante la aggancia al livello corrente senza modificarlo.
// Nessun confronto diretto di kg tra esercizi diversi.
const FORCE_LIFTS=[
 {id:'chest',label:'Petto · panca piana',variants:[['Panca piana manubri']]},
 {id:'back',label:'Schiena · rematore',variants:[['Rematore due manubri','Rematore 2 manubri','Rematore manubri'],['Rematore petto appoggiato panca inclinata']]},
 {id:'legs',label:'Gambe · stacco rumeno',variants:[['Romanian Deadlift manubri','Romanian deadlift manubri'],['Romanian deadlift bilanciere'],['Stacco rumeno una gamba manubri']]},
 {id:'shoulders',label:'Spalle · military press',variants:[['Military press in piedi','Military press manubri']]},
 {id:'biceps',label:'Bicipiti · curl',variants:[['Curl con manubri','Curl manubri','Curl in piedi'],['Curl inclinato manubri'],['Curl di concentrazione'],['Hammer curl','Curl martello']]},
 {id:'triceps',label:'Tricipiti · estensioni',variants:[['Skull crusher manubri','Skull crusher su panca'],['Estensioni tricipiti sopra la testa']]}
];
function forceHistory(){
 const level={},lastVal={},history=[];
 const sessions=(DB.sessions||[]).filter(s=>s.date).slice().sort((a,b)=>a.date.localeCompare(b.date));
 for(const s of sessions){
  if(s.noForce){if(Number.isFinite(s.forceEstimate)&&history.length)history.push({date:s.date,label:fmtDate(s.date).slice(0,5),estimated:true,value:+s.forceEstimate.toFixed(1),components:[]});continue}
  for(const lift of FORCE_LIFTS){
   let logSum=0,n=0,seen=false;
   lift.variants.forEach((names,i)=>{
    const estimates=(s.exercises||[]).filter(e=>names.includes(e.name)).flatMap(e=>e.sets||[]).filter(x=>Number.isFinite(x.kg)&&Number.isFinite(x.reps)&&x.kg>0&&x.reps>=1&&x.reps<=20).map(x=>x.kg*(1+x.reps/30));
    if(!estimates.length)return;
    const v=Math.max(...estimates),key=lift.id+'#'+i;seen=true;
    if(lastVal[key]){logSum+=Math.log(v/lastVal[key]);n++}
    lastVal[key]=v;
   });
   if(seen)level[lift.id]=(level[lift.id]??1)*(n?Math.exp(logSum/n):1);
  }
  if(FORCE_LIFTS.every(l=>level[l.id]!=null)){
   const score=100*Math.exp(FORCE_LIFTS.reduce((acc,l)=>acc+Math.log(level[l.id]),0)/FORCE_LIFTS.length);
   history.push({date:s.date,label:fmtDate(s.date).slice(0,5),deload:!!s.deload,value:+score.toFixed(1),components:FORCE_LIFTS.map(l=>({label:l.label,value:+(100*level[l.id]).toFixed(1)}))});
  }
 }
 return history;
}
function renderForce(){
 const pts=forceHistory(),latest=pts[pts.length-1],first=pts[0];
 for(const id of ['forceIndex','forceIndexTraining']){const el=document.getElementById(id);if(el)el.textContent=latest?latest.value.toFixed(1)+(latest.estimated?' (stima)':''):'—'}
 for(const id of ['forceDelta','forceDeltaTraining']){const el=document.getElementById(id);if(el)el.textContent=latest?(latest.value-100>=0?'+':'')+(latest.value-100).toFixed(1)+'% dalla baseline':'Dati insufficienti'}
 const note=document.getElementById('forceDetail');
 if(note)note.textContent=latest?'Sei gruppi muscolari, baseline 100 alla prima misura di ciascun gruppo. A ogni seduta il livello del gruppo cambia del rapporto tra 1RM stimato (Epley) attuale e precedente della stessa variante di esercizio; una variante nuova viene agganciata al livello già raggiunto senza modificarlo. Indice = media geometrica dei livelli dei gruppi; si usa l’ultimo livello disponibile anche nei giorni in cui il gruppo non viene allenato. Unità: indice, base 100. Le sedute senza data sono escluse. Valori indicativi, non misure dirette di forza massimale. I cerchi viola tratteggiati sono stime da sedute con elastici (trasferta): calcolate con il modello elastici tarato sui manubri, approssimative e non usate per i confronti successivi, che ripartono dall’ultima seduta con i manubri. I rombi arancioni tratteggiati sono sedute di scarico (serie lasciate lontane dal cedimento): il calo è voluto e si riassorbe alla prima seduta normale.':'Servono dati datati per tutti e sei gli esercizi.';
 drawForceCharts();
}
function drawForceCharts(){
 const pts=forceHistory();
 lineChart('forceChart',pts,{empty:'Non ci sono ancora sei esercizi di riferimento.',decimals:1});
 lineChart('forceChartTraining',pts,{empty:'Non ci sono ancora sei esercizi di riferimento.',decimals:1});
}

function drawCardioDistance(){const pts=(CARDIO?.activities||[]).slice().sort((a,b)=>(a.start_datetime||a.date||'').localeCompare(b.start_datetime||b.date||'')).filter(a=>a.distance_km!=null).map(a=>({label:fmtDate(a.date).slice(0,5),value:a.distance_km}));lineChart('cardioDistanceChart',pts,{zero:true,empty:'Nessuna corsa registrata.',decimals:1})}
function paceSeconds(p){if(!p)return null;const m=String(p).match(/(\d+):(\d+)/);return m?Number(m[1])*60+Number(m[2]):null}
function drawCardioPace(){const pts=(CARDIO?.activities||[]).slice().sort((a,b)=>(a.start_datetime||a.date||'').localeCompare(b.start_datetime||b.date||'')).map(a=>({label:fmtDate(a.date).slice(0,5),value:paceSeconds(a.pace)})).filter(x=>x.value!=null);lineChart('cardioPaceChart',pts,{empty:'Nessun passo medio disponibile.'})}
function switchTab(name){$$('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===name));$$('.panel').forEach(p=>p.classList.toggle('active',p.id===`tab-${name}`));setTimeout(()=>{if(name==='dashboard'){drawCalories('kcalChart');drawBalance('balanceChartDash');drawWeight('weightChart');drawForceCharts()}if(name==='nutrition'){drawCalories('kcalChartNutrition');drawBalance('balanceChart')}if(name==='training'){if($('#exerciseSelect').value)drawExercise($('#exerciseSelect').value);drawForceCharts()}if(name==='cardio'){drawCardioDistance();drawCardioPace()}if(name==='weight'){drawWeightCombo();drawBodyFatCombo()}},20)}
// --- Firebase (Firestore): fonte dati principale; i file JSON in data/ restano come archivio e riserva ---
const FB_CONFIG={apiKey:"AIzaSyAKE_hByZSrIBQB-61ZAxg5IxmVhA9KUc0",authDomain:"workout-tracker-8948c.firebaseapp.com",projectId:"workout-tracker-8948c",storageBucket:"workout-tracker-8948c.firebasestorage.app",messagingSenderId:"102797824837",appId:"1:102797824837:web:8777b70c39f89fdce8242c"};
let FS=null;
try{if(window.firebase){firebase.initializeApp(FB_CONFIG);FS=firebase.firestore();}}catch(e){console.warn('Firebase non disponibile',e)}
const DATA_DOCS=['workouts','nutrition','bodyweight','cardio'];
async function loadData(name){
 if(FS){try{const s=await FS.collection('tracker').doc(name).get();if(s.exists&&s.data().json)return JSON.parse(s.data().json)}catch(e){console.warn('Firestore '+name,e)}}
 return fetch('data/'+name+'.json?v='+Date.now()).then(r=>r.json());
}
window.WT={
 user:()=>window.firebase&&firebase.auth().currentUser?firebase.auth().currentUser.email:null,
 login:()=>firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider()),
 async load(name){const s=await FS.collection('tracker').doc(name).get({source:'server'});return s.exists?JSON.parse(s.data().json):null},
 async save(name,obj){
  if(!DATA_DOCS.includes(name))throw new Error('documento sconosciuto: '+name);
  if(!WT.user())throw new Error('non autenticato');
  const json=JSON.stringify(obj);const ref=FS.collection('tracker').doc(name);
  await ref.set({json,updated:firebase.firestore.FieldValue.serverTimestamp(),by:WT.user()});
  const back=await ref.get({source:'server'});return back.exists&&back.data().json===json;
 }
};
if(window.firebase){firebase.auth().onAuthStateChanged(u=>{const b=document.getElementById('loginBtn');if(b){b.textContent=u?('✓ '+u.email.split('@')[0]):'Accedi';b.title=u?u.email:'Accedi con Google per salvare i dati'}})}
document.addEventListener('click',e=>{if(e.target&&e.target.id==='loginBtn'&&!WT.user())WT.login().catch(err=>alert('Accesso non riuscito: '+err.message))});
Promise.all(DATA_DOCS.map(loadData)).then(([w,n,b,c])=>{DB=w;NUTRITION=n;WEIGHT=b;CARDIO=c;render();$$('.tab').forEach(x=>x.addEventListener('click',()=>switchTab(x.dataset.tab)));$('#search').addEventListener('input',e=>renderSessions(e.target.value));$('#exerciseSelect').addEventListener('change',e=>drawExercise(e.target.value));$('#exportBtn').addEventListener('click',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({workouts:DB,nutrition:NUTRITION,bodyweight:WEIGHT,cardio:CARDIO},null,2)],{type:'application/json'}));a.download='fitness-export.json';a.click()});window.addEventListener('resize',()=>{const active=$('.tab.active')?.dataset.tab;switchTab(active||'dashboard')})});
