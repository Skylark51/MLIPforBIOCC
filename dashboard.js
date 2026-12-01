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
function delta(r,first){if(first && r.id===first.id)return "첫 기준";if(r.value===null||!first||!first.value||r.unit==="%"||r.metric==="TS 후보")return "—";return ((first.value-r.value)/Math.abs(first.value)*100).toFixed(1)+(r.metric==="전체 소요시간"?"% 시간 감소":"% 오차 감소");}
function seriesLabel(s){const names={"validation-original":"초기 검증 · 63프레임","test-original":"독립 시험 · 32프레임","test-bde":"독립 시험 BDE · 2반응","validation-al-4":"AL 검증 · 4프레임","bde-al-4":"AL BDE · 4반응","validation-refine-16":"정밀 검증 · 16프레임","bde-refine-8":"정밀 BDE · 8반응","mn-local-validation":"Mn 국소 검증 · 30프레임","mn-ts":"Mn 전이상태 후보","archive-fit":"기존 자료 fitting · 학습 분할"};return names[s]??s.replace("co-worker-","Co 작업자 ").replace("opt-speed-","최적화 시간 단축 · ").replace("opt-","최적화 비교 · ").replace("scf-","SCF 사례 ");}
function resetSeries(){const rs=data.observations.filter(r=>r.track===$("track").value);options("series",[...new Set(rs.map(r=>r.series))].map(s=>[s,seriesLabel(s)]),$("track").value==="bde"?"bde-refine-8":null);resetMetric();}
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
 $("cards").querySelectorAll("button").forEach(b=>b.onclick=()=>{$("track").value=b.dataset.track;resetSeries();$("history").scrollIntoView({behavior:"smooth"});});
}
function draw(rs){
 $("chartTitle").textContent=$("metric").value+" · "+seriesLabel($("series").value);
 $("svgDownload").disabled=!rs.length;
 $("chartDescription").textContent=rs.length?rs.length+"개 관측값 · "+rs[0].unit+" · 각 점은 저장된 평가예요. 연결선은 관측 순서를 나타내요.":"자료가 추가되면 그래프가 표시돼요.";
 if(!rs.length){$("chart").innerHTML='<p class="empty">선택한 날짜까지 관측값이 없어요.</p>';return;}
 const W=1000,H=330,L=95,R=35,T=30,B=92,values=rs.map(r=>r.value),lo=Math.min(0,...values),hi=Math.max(...values,0)+Math.max(...values.map(Math.abs),1e-8)*.15;
 const X=i=>L+(rs.length===1?(W-L-R)/2:i*(W-L-R)/(rs.length-1)),Y=v=>T+(hi-v)*(H-T-B)/(hi-lo||1);
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc($("chartTitle").textContent)+'"><rect width="100%" height="100%" fill="white"/>';
 for(let i=0;i<5;i++){const v=lo+(hi-lo)*i/4,y=Y(v);svg+='<line x1="'+L+'" y1="'+y+'" x2="'+(W-R)+'" y2="'+y+'" stroke="#dce2e8"/><text x="'+(L-12)+'" y="'+(y+5)+'" text-anchor="end" font-size="14" fill="#526174">'+esc(fmt(v))+'</text>';}
 svg+='<polyline points="'+rs.map((r,i)=>X(i)+','+Y(r.value)).join(' ')+'" fill="none" stroke="#245b78" stroke-width="2"/>';
 rs.forEach((r,i)=>{const x=X(i),y=Y(r.value);svg+='<circle cx="'+x+'" cy="'+y+'" r="5" fill="'+(r.accuracyPass===false?'#a94c36':'#245b78')+'"><title>'+esc(r.stage+': '+r.value+' '+r.unit)+'</title></circle><text x="'+x+'" y="'+(H-56)+'" text-anchor="middle" font-size="14" fill="#1d2939">'+esc(r.date??"날짜 미확인")+'</text><text x="'+x+'" y="'+(H-31)+'" text-anchor="middle" font-size="13" fill="#526174">'+esc(r.stage.length>25?r.stage.slice(0,22)+"…":r.stage)+'</text>';});
 svg+='<text x="'+L+'" y="19" font-size="14" fill="#526174">'+esc(rs[0].unit)+'</text></svg>';$("chart").innerHTML=svg;
}
function download(name,content,type){const u=URL.createObjectURL(new Blob([content],{type})),a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
function csv(rs){const keys=["id","track","date","series","stage","metric","value","unit","split","frames","modelEpoch","species","accuracyPass","source","field","note"];return "\ufeff"+[keys,...rs.map(r=>keys.map(k=>r[k]??""))].map(row=>row.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(",")).join("\r\n");}
async function init(){try{const response=await fetch("records.json");if(!response.ok)throw Error("records.json HTTP "+response.status);data=await response.json();
 $("snapshot").textContent="자료 기준 "+data.asOf+" · Asia/Seoul · 첫 날짜 "+data.firstRecordedDay+" · 날짜 미확인 archive 별도";
 options("track",data.tracks.map(t=>[t.id,t.name]),"bde");
 const dates=[];for(let d=Date.parse(data.firstRecordedDay);d<=Date.parse(data.asOf);d+=86400000){const s=new Date(d).toISOString().slice(0,10);dates.push([s,s+" / Day "+day(s,data.firstRecordedDay)]);}options("date",dates,data.asOf);
 $("track").onchange=resetSeries;$("date").onchange=render;$("series").onchange=resetMetric;$("metric").onchange=render;
 $("allCsv").onclick=()=>download("observations.csv",csv(data.observations),"text/csv;charset=utf-8");$("filteredCsv").onclick=()=>download("selected-observations.csv",csv(filtered()),"text/csv;charset=utf-8");
 $("svgDownload").onclick=()=>{const svg=$("chart").querySelector("svg");if(svg)download("learning-progress.svg",svg.outerHTML,"image/svg+xml");};$("print").onclick=()=>window.print();
 $("sources").innerHTML=Object.entries(data.sources).map(([n,s])=>'<div class="source"><h3>'+esc(n)+'</h3><code>'+esc(s.path)+'<br>SHA256 '+esc(s.sha256)+'</code><p>'+esc(s.verification)+'</p></div>').join("");resetSeries();
 }catch(error){$("error").hidden=false;$("error").textContent="자료 로딩 오류: "+error.message;}}
init();
