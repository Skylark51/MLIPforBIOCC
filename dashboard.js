"use strict";
let data;
const $=id=>document.getElementById(id);
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=v=>v===null?"미측정":Math.abs(v)>0&&Math.abs(v)<0.001?v.toExponential(3):Number(v.toFixed(4)).toLocaleString("en-US");
const day=(date,start)=>date&&start?Math.round((Date.parse(date)-Date.parse(start))/86400000)+1:null;
const dayText=(date,start)=>date?date+" / Day "+day(date,start):"날짜 미확인";
const selectedTrack=()=>data.tracks.find(t=>t.id===$("track").value);
function options(id,values,preferred){const old=preferred??$(id).value;$(id).innerHTML=values.map(([v,t])=>'<option value="'+esc(v)+'">'+esc(t)+'</option>').join("");if(values.some(v=>v[0]===old))$(id).value=old;}
function filtered(){return data.observations.filter(r=>r.track===$("track").value&&r.series===$("series").value&&r.metric===$("metric").value&&(!r.date||r.date<=$("date").value));}
function delta(r,first){if(first && r.id===first.id)return "첫 기준";if(r.value===null||!first||!first.value||r.unit==="%"||r.metric==="TS 후보"||r.compareImprovement===false)return "—";return ((first.value-r.value)/Math.abs(first.value)*100).toFixed(1)+(r.metric==="전체 소요시간"?"% 시간 감소":"% 오차 감소");}
function seriesLabel(s){const names={"validation-original":"초기 검증 · 63프레임","test-original":"독립 시험 · 32프레임","test-bde":"독립 시험 BDE · 2반응","validation-al-4":"AL 검증 · 4프레임","bde-al-4":"AL BDE · 4반응","validation-refine-16":"정밀 검증 · 16프레임","bde-refine-8":"정밀 BDE · 8반응","mn-workflow-validation-8":"Mn workflow 고정 검증 · 8구조","mn-local-validation":"Mn 국소 검증 · 30프레임","mn-ts":"Mn 전이상태 후보","archive-fit":"기존 자료 fitting · 학습 분할"};return names[s]??s.replace("co-worker-","Co 작업자 ").replace("opt-speed-","최적화 시간 단축 · ").replace("opt-","최적화 비교 · ").replace("scf-","SCF 사례 ");}
function resetSeries(){const rs=data.observations.filter(r=>r.track===$("track").value);options("series",[...new Set(rs.map(r=>r.series))].map(s=>[s,seriesLabel(s)]),$("track").value==="bde"?"bde-refine-8":$("track").value==="mn"?"mn-workflow-validation-8":null);resetMetric();}
function resetMetric(){const rs=data.observations.filter(r=>r.track===$("track").value&&r.series===$("series").value);options("metric",[...new Set(rs.map(r=>r.metric))].map(s=>[s,s]));render();}
function render(){
 const t=selectedTrack(),date=$("date").value,rs=filtered(),first=rs[0];
 $("dayLabel").textContent=dayText(date,data.firstRecordedDay)+" · KST";
 $("seriesNote").textContent=(t.start?"분야 Day 1: "+t.start:"최초 학습일 미확인")+" · 같은 계열·분할 안에서 비교해요. 기록이 없는 날의 값은 보간하지 않아요. "+(t.id==="bde"?"선택 epoch 208과 마지막 epoch 224의 시험값을 구분해요.":t.id==="co"?"작업자별 마지막 검증이며 최종 모델 선정 전이에요.":t.id==="archive"?"학습 자료 fitting 점수이며 독립 예측 검증은 미완료예요.":"");
 $("historyRows").innerHTML=rs.length?rs.map(r=>'<tr><td>'+esc(dayText(r.date,t.start))+'</td><td>'+esc(r.stage)+(r.modelEpoch?'<small>epoch '+r.modelEpoch+'</small>':'')+'</td><td>'+fmt(r.value)+' '+esc(r.unit)+'</td><td>'+esc(delta(r,first))+'</td><td>'+esc(r.split)+' / '+esc(r.frames??"미기록")+'</td><td>'+esc(r.accuracyPass===true?"정확도 통과":r.accuracyPass===false?"정확도 기준 초과":"보고서 관측값")+'<small>'+esc(r.note??"")+'</small><details><summary>출처</summary><code>'+esc(r.source)+'<br>'+esc(r.field)+'</code></details></td></tr>').join(""):'<tr><td colspan="6">해당 날짜까지 기록된 관측값이 없어요.</td></tr>';
 draw(rs);
 const daily=data.observations.filter(r=>r.track===t.id&&r.date===date);
 const groups=[...new Set(daily.map(r=>r.stage))];
 $("daily").innerHTML=groups.length?groups.map(s=>{const rr=daily.filter(r=>r.stage===s);return '<article class="daily-item"><h3>'+esc(s)+'</h3><p>'+rr.map(r=>esc(r.metric)+': '+fmt(r.value)+' '+esc(r.unit)+' ('+esc(r.split)+')').join(' / ')+'</p></article>';}).join(""):'<p class="meta">이 날짜에 저장된 새 평가 기록이 없어요.</p>';
 $("cards").innerHTML=data.tracks.map(t=>{const observations=data.observations.filter(r=>r.track===t.id&&(!r.date||r.date<=date));return '<article class="card"><h3>'+esc(t.name)+'</h3><p class="status">'+esc(date===data.asOf?t.status:"해당일까지 "+observations.length+"개 관측값")+'</p><p>'+esc(t.question)+'</p><p class="meta">'+esc(date===data.asOf?t.summary:"선택한 날짜의 기록을 상세 화면에서 확인해요.")+'</p><p class="next">다음 확인: '+esc(t.next)+'</p><button type="button" data-track="'+esc(t.id)+'">기록 보기</button></article>';}).join("");
 $("cards").querySelectorAll("button").forEach(b=>b.onclick=()=>{$("track").value=b.dataset.track;resetSeries();showPage("history");});
}
function draw(rs){
 const metric=$("metric").value;
 $("chartTitle").textContent=metric+" · "+seriesLabel($("series").value);
 $("svgDownload").disabled=!rs.length;
 $("chartDescription").textContent=rs.length?rs.length+"개 관측값 · "+rs[0].unit+" · 같은 평가 계열의 실제 기록":"자료가 추가되면 그래프가 표시돼요.";
 if(!rs.length){$("chart").innerHTML='<p class="empty">선택한 날짜까지 관측값이 없어요.</p>';return;}
 const W=1000,H=390,L=95,R=80,T=80,B=85,values=rs.map(r=>r.value),lo=Math.min(0,...values),hi=Math.max(...values,0)+Math.max(...values.map(Math.abs),1e-8)*.25;
 const X=i=>L+(rs.length===1?(W-L-R)/2:i*(W-L-R)/(rs.length-1)),Y=v=>T+(hi-v)*(H-T-B)/(hi-lo||1);
 const first=rs[0],last=rs[rs.length-1],comparable=rs.length>1&&first.value!==0&&first.unit!=="%"&&first.metric!=="TS 후보"&&first.compareImprovement!==false&&last.compareImprovement!==false&&(/MAE|RMSE|오차|소요시간/.test(metric));
 let caption=rs.length===1?"첫 평가":comparable?((first.value-last.value)/Math.abs(first.value)*100>=0?"오차 감소 ":"오차 증가 ")+Math.abs((first.value-last.value)/Math.abs(first.value)*100).toFixed(1)+"%":"관측값 "+rs.length+"개";
 if(metric==="전체 소요시간"&&comparable)caption=caption.replace("오차","시간");
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc($("chartTitle").textContent+" "+caption)+'"><rect width="100%" height="100%" fill="white"/><text x="'+L+'" y="40" font-size="27" font-weight="700" fill="#4c1d95">'+esc(caption)+'</text>';
 for(let i=0;i<5;i++){const v=lo+(hi-lo)*i/4,y=Y(v);svg+='<line x1="'+L+'" y1="'+y+'" x2="'+(W-R)+'" y2="'+y+'" stroke="#dedbe2"/><text x="'+(L-12)+'" y="'+(y+5)+'" text-anchor="end" font-size="16" fill="#45404b">'+esc(fmt(v))+'</text>';}
 if(rs.length>1)svg+='<polyline points="'+rs.map((r,i)=>X(i)+','+Y(r.value)).join(' ')+'" fill="none" stroke="#5b21b6" stroke-width="4"/>';
 rs.forEach((r,i)=>{const x=X(i),y=Y(r.value);svg+='<circle cx="'+x+'" cy="'+y+'" r="7" fill="'+(r.accuracyPass===false?'#ad2727':'#5b21b6')+'"><title>'+esc(r.stage+': '+r.value+' '+r.unit)+'</title></circle><text x="'+x+'" y="'+(y-15)+'" text-anchor="middle" font-size="19" font-weight="700" fill="#211b27">'+esc(fmt(r.value))+'</text><text x="'+x+'" y="'+(H-53)+'" text-anchor="middle" font-size="15" fill="#29242e">'+esc(r.date??"날짜 미확인")+'</text><text x="'+x+'" y="'+(H-27)+'" text-anchor="middle" font-size="14" fill="#504a55">'+esc(r.stage.length>24?r.stage.slice(0,21)+"…":r.stage)+'</text>';});
 svg+='<text x="'+(W-R)+'" y="40" text-anchor="end" font-size="17" fill="#29242e">'+esc(rs[0].unit)+'</text></svg>';$("chart").innerHTML=svg;
}
function download(name,content,type){const u=URL.createObjectURL(new Blob([content],{type})),a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
function csv(rs){const keys=["id","track","date","series","stage","metric","value","unit","split","frames","modelEpoch","species","accuracyPass","source","field","note"];return "\ufeff"+[keys,...rs.map(r=>keys.map(k=>r[k]??""))].map(row=>row.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(",")).join("\r\n");}
function renderFocus(w){
 const r=data.observations.filter(x=>x.series==="bde-refine-8"&&x.metric==="BDE MAE"&&x.split==="validation");
 const first=r.find(x=>x.field==="baseline_bde.mae_kcal_mol"),last=r.find(x=>x.field==="chosen_bde.mae_kcal_mol");
 $("focusTime").textContent="수집 "+new Date(w.collectedAt).toLocaleString("ko-KR",{timeZone:"Asia/Seoul",hour12:false})+" KST · 배포된 기록";
 const active=w.learning.workers.filter(x=>x.status==="continuous_training").length;
 $("focusStats").innerHTML=[["새 Gaussian 구조",w.learning.liveFrames+"개","카바메이트 4종"],["학습 중인 모델",active+"개","총 "+w.learning.workers.length+"개 모델"],["진행 중인 workflow",w.workflows.filter(x=>x.stages.some(s=>s.status==="running")).length+"개","계산별 상태는 아래에 표시"]].map(([a,b,c])=>'<article class="focus-stat"><h3>'+esc(a)+'</h3><strong>'+esc(b)+'</strong><p>'+esc(c)+'</p></article>').join("");
 if(first&&last){
  const pct=(100*(first.value-last.value)/first.value).toFixed(1), max=Math.max(first.value,last.value);
  $("focusBde").innerHTML='<div class="bde-head"><div><span>초기 평가</span><strong>'+first.value.toFixed(3)+'</strong><small>kcal/mol</small></div><div><span>선택 모델 · epoch 208</span><strong>'+last.value.toFixed(3)+'</strong><small>kcal/mol</small></div></div><p class="big-change">오차 '+pct+'% 감소</p><div class="compare-row"><span>초기</span><div class="bar-track"><div class="bar-old" style="width:'+(100*first.value/max)+'%"></div></div><b>'+first.value.toFixed(3)+'</b></div><div class="compare-row"><span>선택</span><div class="bar-track"><div class="bar-new" style="width:'+(100*last.value/max)+'%"></div></div><b>'+last.value.toFixed(3)+'</b></div><p class="meta">전자 결합 해리 에너지 오차 · '+first.frames+'개 반응의 동일 검증 자료</p>';
 }
 const max=Math.max(1,...w.workflows.map(x=>x.frames));
 $("focusFrames").innerHTML=w.workflows.map(x=>'<div class="frame-row"><span>'+esc(x.label)+'</span><div class="bar-track"><div class="bar-new" style="width:'+(100*x.frames/max)+'%"></div></div><b>'+x.frames+'개</b></div>').join("");
 const oldE=data.observations.find(x=>x.id==="observation-68"),oldF=data.observations.find(x=>x.id==="observation-69"),best=w.learning.bestCheckpoint;
 $("focusMn").innerHTML='<div><h3>기존 모델 · 검증 30구조</h3><p>에너지 MAE <strong>'+esc(fmt(oldE.value))+' eV/atom</strong></p><p>힘 RMSE <strong>'+esc(fmt(oldF.value))+' eV/Å</strong></p><p class="meta">기존 경로 내 보간 검증</p></div><div><h3>현재 선택 평가 · 고정 8구조</h3><p>에너지 MAE <strong>'+(best.energyMAEeVPerAtom*1000).toFixed(3)+' meV/atom</strong></p><p>평균 구조별 힘 RMSE <strong>'+best.meanForceRMSEeVPerAngstrom.toFixed(4)+' eV/Å</strong></p><p class="meta">모델 '+best.member+' · 업데이트 '+best.updates+' · checkpoint 선택 평가</p></div>';
}

const runtimeStatus={pending:"대기",running:"진행",completed:"완료",failed:"실패",continuous_training:"학습 중",loading_model:"모델 로딩",stopped:"중지"};
function renderWorkflow(w){
 const n=v=>v==null?"평가 대기":fmt(v);
 $("workflowTime").textContent="수집 "+new Date(w.collectedAt).toLocaleString("ko-KR",{timeZone:"Asia/Seoul",hour12:false})+" KST · 배포된 스냅샷";
 const r=w.resources,t=w.stageTotals,l=w.learning,b=l.bestCheckpoint;
 $("workflowStats").innerHTML=[["새 Gaussian 프레임",l.liveFrames+"개"],["단계 추적",t.completed+" 완료 / "+t.total+" 전체"],["병렬 학습",r.workerCount+"개 모델 × "+r.threadsPerWorker+"코어"],["실측 CPU",r.actualCores.toFixed(1)+"코어"]].map(([label,value])=>'<article class="runtime-stat"><h3>'+esc(label)+'</h3><p>'+esc(value)+'</p></article>').join("");
 $("workflowLearning").textContent="기존 학습 "+l.replayTrain+" / 검증 "+l.replayValidation+"프레임. 현재 "+t.running+"단계 진행, "+t.failed+"단계 실패. CPU는 "+r.sampleSeconds.toFixed(1)+"초 평균 실측이며 배정 "+r.assignedCores+"코어, 요청 기준 "+r.requestedMinimumCores+"코어예요.";
 $("workflowRows").innerHTML=w.workflows.map(x=>'<tr><td>'+esc(x.label)+'</td><td>lion'+x.node+'</td><td>'+esc(x.stages.filter(s=>s.status==="running"||s.status==="failed").map(s=>s.name+" "+(runtimeStatus[s.status]??s.status)).join(", ")||"진행 단계 없음")+'</td><td>'+x.frames+'</td><td>'+x.stages.filter(s=>s.status==="completed").length+' / '+x.stages.length+'</td><td><details><summary>단계 보기</summary><ol class="stage-list">'+x.stages.map(s=>'<li>'+esc(s.name)+' <span class="stage-'+esc(s.status)+'">'+esc(runtimeStatus[s.status]??s.status)+'</span></li>').join("")+'</ol></details></td></tr>').join("");
 $("workflowValidation").textContent="저장된 모델 중 고정 8구조의 선택 점수가 가장 작은 모델 "+b.member+" (업데이트 "+b.updates+"): 에너지 MAE "+(b.energyMAEeVPerAtom*1000).toFixed(3)+" meV/atom, 구조별 힘 RMSE의 평균 "+b.meanForceRMSEeVPerAngstrom.toFixed(5)+" eV/Å. 기존 30프레임 검증과 별도 계열이며 현재 scan의 독립 시험 결과는 포함하지 않아요.";
 $("learnerRows").innerHTML=l.workers.map(x=>'<tr><td>'+x.member+'</td><td>'+esc(runtimeStatus[x.status]??x.status)+'</td><td>'+x.updates+'</td><td>'+x.assignedCores+'</td><td>'+n(x.energyMAEmeVPerAtom)+(x.energyMAEmeVPerAtom==null?"":" meV/atom")+'</td><td>'+n(x.meanForceRMSEeVPerAngstrom)+(x.meanForceRMSEeVPerAngstrom==null?"":" eV/Å")+'</td></tr>').join("");
}
async function refreshWorkflow(){
 const button=$("refreshWorkflow");button.disabled=true;
 try{const response=await fetch("workflow.json",{cache:"no-store"});if(!response.ok)throw Error("HTTP "+response.status);const w=await response.json();renderWorkflow(w);if(data)renderFocus(w);window.focusSnapshot=w;}
 catch(error){$("workflowTime").textContent="학습 현황 로딩 오류: "+error.message;}
 finally{button.disabled=false;}
}

function showPage(id,update=true){
 const valid=["overview","workflow","history","paper"];if(!valid.includes(id))id="overview";
 document.querySelectorAll("[data-panel]").forEach(p=>p.hidden=p.dataset.panel!==id);
 document.querySelectorAll("[data-page]").forEach(a=>{if(a.dataset.page===id)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
 if(update)history.replaceState(null,"","#"+id);
 window.scrollTo(0,0);
}
document.addEventListener("click",event=>{const a=event.target.closest('a[href^="#"]');if(!a)return;const id=a.getAttribute("href").slice(1);if(["overview","workflow","history","paper"].includes(id)){event.preventDefault();showPage(id);}});
window.addEventListener("hashchange",()=>showPage(location.hash.slice(1),false));

async function init(){showPage(location.hash.slice(1),false);$("refreshWorkflow").onclick=refreshWorkflow;refreshWorkflow();try{const response=await fetch("records.json",{cache:"no-store"});if(!response.ok)throw Error("records.json HTTP "+response.status);data=await response.json();
 $("snapshot").textContent="자료 기준 "+data.asOf+" · Asia/Seoul · 첫 날짜 "+data.firstRecordedDay+" · 날짜 미확인 archive 별도";
 options("track",data.tracks.map(t=>[t.id,t.name]),"bde");
 const dates=[];for(let d=Date.parse(data.firstRecordedDay);d<=Date.parse(data.asOf);d+=86400000){const s=new Date(d).toISOString().slice(0,10);dates.push([s,s+" / Day "+day(s,data.firstRecordedDay)]);}options("date",dates,data.asOf);
 $("track").onchange=resetSeries;$("date").onchange=render;$("series").onchange=resetMetric;$("metric").onchange=render;
 $("allCsv").onclick=()=>download("observations.csv",csv(data.observations),"text/csv;charset=utf-8");$("filteredCsv").onclick=()=>download("selected-observations.csv",csv(filtered()),"text/csv;charset=utf-8");
 $("svgDownload").onclick=()=>{const svg=$("chart").querySelector("svg");if(svg)download("learning-progress.svg",svg.outerHTML,"image/svg+xml");};$("print").onclick=()=>window.print();
 $("sources").innerHTML=Object.entries(data.sources).map(([n,s])=>'<div class="source"><h3>'+esc(n)+'</h3><code>'+esc(s.path)+'<br>SHA256 '+esc(s.sha256)+'</code><p>'+esc(s.verification)+'</p></div>').join("");resetSeries();if(window.focusSnapshot)renderFocus(window.focusSnapshot);
 }catch(error){$("error").hidden=false;$("error").textContent="자료 로딩 오류: "+error.message;}}
init();
