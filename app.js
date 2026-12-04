(function(){
var T=["A Dream of Adventure","Professor Challenger's Secret","The Expedition Is Chosen","Into the Unknown","Trapped in the Lost World","Malone's Night Adventure","Prisoners of the Ape-Men","The Battle for the Plateau","The Hidden Way Home","Proof Before the World"];
var PRESETS=[["1 و 2",[1,2]],["3 و 4",[3,4]],["5 و 6",[5,6]],["7 و 8",[7,8]],["9 و 10",[9,10]],["كل الفصول",[1,2,3,4,5,6,7,8,9,10]],["مسح",[]]];
var KIND={idea:"فكرة الإجابة",justify:"الرأي (Justify)",reason:"السبب (Reasoning)",evidence:"الدليل (Evidence)",conclude:"الخاتمة"};
var VOICE={idea:"محتاجين نحدد فكرة الإجابة الأساسية",justify:"نبدأ بإننا نقول رأينا بوضوح",reason:"نشرح السبب ونربط رأينا بأحداث القصة",evidence:"نسند كلامنا بدليل من الفصل",conclude:"نقفل بجملة ختامية تلخص الفكرة"};
var COLORS=["#256A8A","#A63A24","#1E5B47","#8A5A0F","#6B4E9B","#7A3E5A","#3E5A7A"];
var sel=[1],mode="explain",cache={},timers=[],token=0;
var Q={sig:"",list:[],i:0,score:0,picked:null,wrong:[]};
var E={open:null};
try{var s=JSON.parse(localStorage.getItem("lw-sel")||"null");if(Array.isArray(s))sel=s.filter(function(n){return n>=1&&n<=10});var m=localStorage.getItem("lw-mode");if(m)mode=m}catch(e){}
function $(q){return document.querySelector(q)}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function mk(tag,cls,html){var n=document.createElement(tag);if(cls)n.className=cls;if(html!=null)n.innerHTML=html;return n}
function save(){try{localStorage.setItem("lw-sel",JSON.stringify(sel));localStorage.setItem("lw-mode",mode)}catch(e){}}
function clearTimers(){timers.forEach(clearInterval);timers=[]}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function endDot(t){return String(t).replace(/,$/,".")}
function colorOf(n){var h=0;for(var i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))>>>0;return COLORS[h%COLORS.length]}
function load(ids){return Promise.all(ids.map(function(id){return cache[id]?cache[id]:fetch("data/ch"+id+".json").then(function(r){if(!r.ok)throw new Error("x");return r.json()}).then(function(d){cache[id]=d;return d})}))}

function drawChips(){
  var box=$("#chips");box.innerHTML="";
  T.forEach(function(t,i){var n=i+1;var b=mk("button","chip","<b>"+n+"</b><span>"+esc(t)+"</span>");
    b.setAttribute("aria-pressed",sel.indexOf(n)>-1);
    b.onclick=function(){var k=sel.indexOf(n);if(k>-1)sel.splice(k,1);else{sel.push(n);sel.sort(function(a,b){return a-b})}save();render()};
    box.appendChild(b)});
  var p=$("#presets");p.innerHTML="";
  PRESETS.forEach(function(x){var b=mk("button","pill",esc(x[0]));b.onclick=function(){sel=x[1].slice();save();render()};p.appendChild(b)});
}
function drawTabs(){
  document.querySelectorAll(".tab").forEach(function(b){b.setAttribute("aria-selected",b.dataset.m===mode);b.onclick=function(){mode=b.dataset.m;E.open=null;save();render()}});
}
function render(){
  clearTimers();drawChips();drawTabs();drawPrint();
  var v=$("#view");
  if(!sel.length){v.innerHTML='<p class="empty">اختار فصل واحد على الأقل من فوق.</p>';return}
  var my=++token;
  v.innerHTML='<p class="empty">بحمّل الفصول...</p>';
  load(sel).then(function(list){
    if(my!==token)return;
    v.innerHTML="";
    if(mode==="explain")viewExplain(v,list);else if(mode==="mcq")viewMcq(v,list);else if(mode==="essay")viewEssay(v,list);else viewBank(v);
  }).catch(function(){if(my===token)v.innerHTML='<div class="err">مقدرتش أحمّل بيانات الفصول. جرّب تفتح الصفحة تاني.</div>'});
}

/* ---------- explain ---------- */
function lineEl(s){
  if(s.narr)return mk("div","narr",esc(s.narr));
  var d=mk("div","ln");var w=mk("div","who",esc(s.who.charAt(0)));w.style.background=colorOf(s.who);
  var b=mk("div","bub","<small style='color:"+colorOf(s.who)+"'>"+esc(s.who)+"</small>"+esc(s.line));
  d.appendChild(w);d.appendChild(b);return d;
}
function sceneBox(d){
  var wrap=mk("div");var stage=mk("div","stage");var pos=0,n=d.scenes.length;
  var hint=mk("p","hint","دوس «التالي» وكل مرة هيظهر سطر جديد من الحوار. إنت اللي بتحرك.");stage.appendChild(hint);
  var ctr=mk("div","row");ctr.style.marginTop="10px";
  var info=mk("span","hint","");info.style.margin="0";
  var bPrev=mk("button","btn","السابق"),bNext=mk("button","btn main","التالي"),bAll=mk("button","btn","اعرض الكل"),bReset=mk("button","btn","من الأول");
  [bPrev,bNext,bAll,bReset,info].forEach(function(b){ctr.appendChild(b)});
  function draw(){stage.innerHTML="";if(pos===0)stage.appendChild(hint);for(var i=0;i<pos;i++){var x=lineEl(d.scenes[i]);x.style.animation="none";stage.appendChild(x)}
    var last=stage.lastChild;if(pos>0&&last){last.style.animation="";last.style.animation="rise .35s ease both"}
    bPrev.disabled=pos===0;bNext.disabled=pos>=n;info.textContent=pos+" / "+n}
  bNext.onclick=function(){if(pos<n){pos++;draw()}};
  bPrev.onclick=function(){if(pos>0){pos--;draw()}};
  bAll.onclick=function(){pos=n;draw()};
  bReset.onclick=function(){pos=0;draw()};
  draw();wrap.appendChild(stage);wrap.appendChild(ctr);return wrap;
}
function viewExplain(v,list){
  list.forEach(function(d){
    var sec=mk("section");
    sec.appendChild(mk("div","chhead","<b>"+d.id+"</b><span>"+esc(d.title)+"</span><small>صفحات "+esc(d.pages)+"</small>"));
    sec.appendChild(mk("div","sub","الخريطة الزمنية"));
    var ol=mk("ol","tl");ol.style.direction="ltr";
    d.timeline.forEach(function(x){ol.appendChild(mk("li",null,"<div class='t' style='direction:ltr;text-align:left'>"+esc(x.t)+"</div><div class='e'>"+esc(x.e)+"</div>"))});
    sec.appendChild(ol);
    sec.appendChild(mk("div","sub","المشهد (تمثيل بإيدك)"));
    sec.appendChild(sceneBox(d));
    sec.appendChild(mk("div","sub","هايلايتس: الكلام المهم"));
    d.highlights.forEach(function(h){sec.appendChild(mk("figure","hl","<q><span>"+esc(endDot(h.q))+"</span></q><p>"+esc(h.why)+"</p>"))});
    v.appendChild(sec);
  });
}

/* ---------- bank ---------- */
var QAC={};
function getJson(u){return fetch(u).then(function(r){if(!r.ok)throw new Error("x");return r.json()})}
function loadQa(ids){return Promise.all(ids.map(function(id){if(QAC[id])return QAC[id];
  return getJson("data/qa"+id+".json").then(function(d){return getJson("data/qx"+id+".json").then(function(x){return x},function(){return null}).then(function(x){
    if(x){x.lv.forEach(function(L){var m=d.lv.filter(function(y){return y.n===L.n})[0];if(m)m.items=m.items.concat(L.items);else d.lv.push(L)});d.jre=d.jre.concat(x.jre||[]);d.sum=x.sum||[];d.sumjre=x.sumjre||[]}
    QAC[id]=d;return d})})}))}
function qaBlock(it,n){return mk("div","qa","<div class='en qq'>"+n+". "+esc(it.q)+"</div><div class='ar'>"+esc(it.qa)+"</div><details><summary>الإجابة</summary><div class='ans'><div class='en'>"+esc(it.a)+"</div><div class='ar'>"+esc(it.aa)+"</div></div></details>")}
function jreBlock(j,i){return mk("div","qa","<div class='en qq'>"+(i+1)+". "+esc(j.q)+"</div><div class='ar'>"+esc(j.qa)+"</div><details><summary>الإجابة</summary><table class='jre'><tr><th>Justify</th><td><div class='en'>"+esc(j.j)+"</div><div class='ar'>"+esc(j.ja)+"</div></td></tr><tr><th>Reason</th><td><div class='en'>"+esc(j.r)+"</div><div class='ar'>"+esc(j.ra)+"</div></td></tr><tr><th>Evidence</th><td><div class='en'>"+esc(j.e)+"</div><div class='ar'>"+esc(j.ea)+"</div></td></tr></table></details>")}
function viewBank(v){
  v.innerHTML='<p class="empty">بحمّل بنك الأسئلة...</p>';
  loadQa(sel).then(function(list){
    v.innerHTML="";
    v.appendChild(mk("p","hint","فكّر في الإجابة الأول، وبعدين دوس على «الإجابة» وهتلاقي النموذج بالإنجليزي وتحته ترجمته بالعربي على اليمين."));
    list.forEach(function(d,k){
      v.appendChild(mk("div","chhead","<b>"+sel[k]+"</b><span>"+esc(T[sel[k]-1])+"</span><small>Questions &amp; Answers</small>"));
      var n=0;
      d.lv.forEach(function(L){v.appendChild(mk("span","lvl",esc(L.n)));L.items.forEach(function(it){n++;v.appendChild(qaBlock(it,n))})});
      v.appendChild(mk("span","lvl","JRE"));d.jre.forEach(function(j,i){v.appendChild(jreBlock(j,i))});
      if(d.sum&&d.sum.length){v.appendChild(mk("span","lvl","Chapter "+sel[k]+" Summative Questions"));d.sum.forEach(function(it,i){v.appendChild(qaBlock(it,i+1))});
        v.appendChild(mk("span","lvl","Chapter "+sel[k]+" JRE Questions"));d.sumjre.forEach(function(j,i){v.appendChild(jreBlock(j,i))})}
    });
  }).catch(function(){v.innerHTML='<div class="err">مقدرتش أحمّل بنك الأسئلة.</div>'});
}

/* ---------- mcq ---------- */
function startMcq(list){
  var all=[];list.forEach(function(d){d.mcq.forEach(function(q){all.push({ch:d.id,q:q.q,why:q.why,opts:shuffle(q.o.map(function(t,i){return{t:t,c:i===q.a}}))})})});
  Q={sig:sel.join(),list:shuffle(all),i:0,score:0,picked:null,wrong:[]};
}
function viewMcq(v,list){
  if(Q.sig!==sel.join()||!Q.list.length)startMcq(list);
  drawMcq(v);
}
function drawMcq(v){
  v.innerHTML="";var n=Q.list.length;
  if(Q.i>=n){
    var pct=Math.round(Q.score/n*100);
    var c=mk("div","card");
    c.innerHTML="<div class='chtag'>النتيجة</div><div class='score'>"+Q.score+" / "+n+"</div><p>"+(pct>=80?"ممتاز! إنت متمكن من الفصول دي.":pct>=50?"كويس. راجع الأسئلة اللي غلطت فيها تحت.":"محتاج مراجعة بسيطة. ارجع للشرح وجرب تاني.")+"</p>";
    var r=mk("div","row");var again=mk("button","btn main","ابدأ من جديد");again.onclick=function(){load(sel).then(function(l){startMcq(l);drawMcq(v)})};r.appendChild(again);c.appendChild(r);v.appendChild(c);
    if(Q.wrong.length){v.appendChild(mk("div","sub","الأسئلة اللي غلطت فيها"));
      Q.wrong.forEach(function(w){var ok=w.opts.filter(function(o){return o.c})[0].t;v.appendChild(mk("div","card","<div class='chtag'>فصل "+w.ch+"</div><div class='q'>"+esc(w.q)+"</div><div class='why'><b>Answer:</b> "+esc(ok)+"<br>"+esc(w.why)+"</div>")).style.marginBottom="8px"})}
    return;
  }
  var q=Q.list[Q.i];var c2=mk("div","card");
  c2.innerHTML="<div class='row'><span class='chtag'>فصل "+q.ch+"</span><span class='hint' style='margin:0'>سؤال "+(Q.i+1)+" من "+n+"</span></div><div class='bar'><i style='width:"+(Q.i/n*100)+"%'></i></div><div class='q'>"+esc(q.q)+"</div>";
  var box=mk("div","opts");
  q.opts.forEach(function(o,k){var b=mk("button","opt","<i>"+"ABCD".charAt(k)+"</i><span>"+esc(o.t)+"</span>");
    b.onclick=function(){if(Q.picked!==null)return;Q.picked=k;
      var bs=box.children;for(var j=0;j<bs.length;j++){if(q.opts[j].c)bs[j].classList.add("ok");else if(j===k)bs[j].classList.add("no")}
      if(o.c)Q.score++;else Q.wrong.push(q);
      c2.appendChild(mk("div","why",(o.c?"<b>Correct.</b> ":"<b>Not quite.</b> ")+esc(q.why)));
      var nx=mk("button","btn main",Q.i+1>=n?"شوف النتيجة":"السؤال التالي");nx.style.marginTop="12px";
      nx.onclick=function(){Q.i++;Q.picked=null;drawMcq(v)};c2.appendChild(nx);nx.scrollIntoView({block:"nearest",behavior:"smooth"})};
    box.appendChild(b)});
  c2.appendChild(box);v.appendChild(c2);
}

/* ---------- essay ---------- */
function shapeSvg(k,n){
  var p={idea:'<circle cx="22" cy="22" r="20" fill="currentColor"/>',justify:'<polygon points="22,2 40,12 40,32 22,42 4,32 4,12" fill="currentColor"/>',reason:'<polygon points="22,2 42,22 22,42 2,22" fill="currentColor"/>',evidence:'<rect x="3" y="3" width="38" height="38" rx="8" fill="currentColor"/>',conclude:'<polygon points="22,3 42,40 2,40" fill="currentColor"/>'}[k];
  return '<svg class="shape" viewBox="0 0 44 44" aria-hidden="true">'+p+'<text x="22" y="'+(k==="conclude"?35:28)+'" text-anchor="middle" font-size="18" font-weight="800" fill="var(--surface)" font-family="sans-serif">'+n+'</text></svg>';
}
function arrow(){return mk("div","arrow",'<svg viewBox="0 0 18 30"><line x1="9" y1="0" x2="9" y2="22" stroke="currentColor" stroke-width="2"/><polygon points="3,20 15,20 9,29" fill="currentColor"/></svg>')}
function viewEssay(v,list){
  var items=[];list.forEach(function(d){d.essay.forEach(function(e){items.push({ch:d.id,e:e})})});
  if(E.open!==null&&items[E.open])return solve(v,items[E.open]);
  v.appendChild(mk("p","hint","اختار سؤال وأنا هحله قدامك خطوة خطوة بالألوان والأشكال."));
  var box=mk("div","qlist");
  items.forEach(function(it,i){var b=mk("button","qitem","<span class='chtag'>فصل "+it.ch+"</span><div class='en'>"+esc(it.e.q)+"</div>");b.onclick=function(){E.open=i;render()};box.appendChild(b)});
  v.appendChild(box);
}
function solve(v,it){
  var e=it.e,i=0,leg=mk("div","row");
  var back=mk("button","btn","رجوع للأسئلة");back.onclick=function(){E.open=null;render()};v.appendChild(back);
  v.appendChild(mk("div","sub","الألوان والأشكال"));
  Object.keys(KIND).forEach(function(k){leg.appendChild(mk("span","chtag k-"+k,"<span style='color:var(--c)'>●</span> "+KIND[k]))});
  v.appendChild(leg);
  var flow=mk("div","flow");flow.style.marginTop="14px";
  flow.appendChild(mk("div","qbox","<span class='chtag'>السؤال · فصل "+it.ch+"</span><div class='en'>"+esc(e.q)+"</div>"));
  v.appendChild(flow);
  var ctr=mk("div","row");ctr.style.marginTop="14px";
  var nxt=mk("button","btn main","ابدأ الحل"),all=mk("button","btn","اعرض الحل كله");ctr.appendChild(nxt);ctr.appendChild(all);v.appendChild(ctr);
  var ORD=["أول حاجة","بعد كده","وبعدين"];
  function add(){
    if(i<e.steps.length){var s=e.steps[i];var last=i===e.steps.length-1;
      var ord=i===0?"أول حاجة":last?"وأخيرًا":ORD[1+(i%2)];
      flow.appendChild(arrow());
      var st=mk("div","step k-"+s.k,shapeSvg(s.k,i+1)+"<div><div class='voice'>"+ord+" "+VOICE[s.k]+":</div><h4>"+esc(s.h)+"</h4><ul>"+s.p.map(function(x){return"<li>"+esc(x)+"</li>"}).join("")+"</ul></div>");
      flow.appendChild(st);i++;st.scrollIntoView({block:"nearest",behavior:"smooth"});
      nxt.textContent=i>=e.steps.length?"الإجابة الكاملة":"الخطوة التالية";
    }else if(i===e.steps.length){
      flow.appendChild(arrow());
      var f=mk("div","final","<div class='voice' style='font-weight:800;color:var(--accent)'>دلوقتي نكتب الإجابة النموذجية كاملة في ورقة الامتحان:</div><div class='en'>"+esc(e.ans)+"</div>");
      flow.appendChild(f);i++;f.scrollIntoView({block:"nearest",behavior:"smooth"});
      nxt.disabled=true;all.disabled=true;nxt.textContent="خلص الحل";
    }
  }
  nxt.onclick=add;all.onclick=function(){while(i<=e.steps.length)add()};
}
/* ---------- print file ---------- */
var DL=null;
var KC={idea:"#256A8A",justify:"#9A6410",reason:"#1E5B47",evidence:"#A63A24",conclude:"#6B4E9B"};
var PCSS="@page{size:A4;margin:16mm 14mm}*{box-sizing:border-box}body{margin:0;font-family:'Newsreader',Georgia,serif;font-size:12pt;line-height:1.5;color:#14231C;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}"
+".bar{position:sticky;top:0;background:#14231C;color:#fff;padding:8px 14px;display:flex;gap:12px;align-items:center;font-family:Cairo,sans-serif;font-size:11pt}.bar button{font:inherit;background:#A63A24;color:#fff;border:0;border-radius:8px;padding:6px 16px;font-weight:800;cursor:pointer}"
+"main{max-width:190mm;margin:0 auto;padding:10mm 4mm}@media print{.bar{display:none}main{padding:0;max-width:none}}"
+"h1{font-size:22pt;margin:0 0 2mm;border-bottom:3px solid #14231C;padding-bottom:2mm}.meta{font-family:Cairo,sans-serif;font-size:10pt;color:#55655C;margin-bottom:6mm;display:flex;justify-content:space-between;gap:8mm;flex-wrap:wrap}"
+".ch{margin:8mm 0 3mm;padding:2mm 4mm;background:#1E5B47;color:#fff;font-weight:600;font-size:13pt;break-after:avoid;border-radius:3mm}.ch b{font-family:Cairo,sans-serif;margin-right:3mm}"
+".q{break-inside:avoid;margin:0 0 5mm}.qt{font-weight:600}.n{display:inline-block;min-width:7mm;font-family:Cairo,sans-serif;color:#A63A24;font-weight:800}"
+".ar{direction:rtl;text-align:right;font-family:Cairo,sans-serif;color:#256A8A;font-size:10.5pt;margin:1mm 0}"
+".opt{display:flex;gap:3mm;margin:1.2mm 0 0 7mm}.opt i{flex:none;width:6mm;height:6mm;border:1.2px solid #14231C;border-radius:50%;text-align:center;font:800 9pt/5.4mm Cairo,sans-serif;font-style:normal}"
+".lines{margin:2mm 0 0 7mm}.lines div{border-bottom:1px solid #9aa89f;height:8mm}"
+".lvl{display:inline-block;margin:4mm 0 2mm;padding:.5mm 4mm;border-radius:99px;background:#9A6410;color:#fff;font:800 9.5pt Cairo,sans-serif;break-after:avoid}"
+".ans{margin:1.5mm 0 0 7mm;padding:2mm 3mm;border-left:1.5mm solid #1E5B47;background:#EEF3EE}.key{break-before:page}"
+"table.jre{width:calc(100% - 7mm);margin:1.5mm 0 0 7mm;border-collapse:collapse}table.jre th{width:20mm;background:#F3E3DE;font-family:Cairo,sans-serif;font-size:10pt;border:1px solid #9aa89f;padding:1.5mm;vertical-align:top}table.jre td{border:1px solid #9aa89f;padding:1.5mm 2.5mm}"
+".flow{margin:2mm 0 0 7mm}.st{break-inside:avoid;display:flex;gap:3mm;align-items:flex-start;border:1.5px solid var(--c);border-radius:3mm;padding:2mm 3mm}.st h4{margin:0;font-size:11.5pt;color:var(--c)}.st ul{margin:1mm 0 0;padding-left:5mm}.st .vc{font-family:Cairo,sans-serif;font-size:9pt;color:var(--c);direction:rtl;text-align:right}"
+".badge{flex:none;width:9mm;height:9mm;background:var(--c);color:#fff;text-align:center;font:800 10pt/9mm Cairo,sans-serif}.k-idea .badge{border-radius:50%}.k-justify .badge{clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)}.k-reason .badge{clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)}.k-evidence .badge{border-radius:1.5mm}.k-conclude .badge{clip-path:polygon(50% 0,100% 100%,0 100%);line-height:11mm}"
+".arr{text-align:center;color:#55655C;line-height:1;font-size:12pt;margin:.8mm 0}.fin{break-inside:avoid;border:1.5px dashed #A63A24;border-radius:3mm;padding:2mm 3mm;background:#FBF1EE}"
+".k-idea{--c:#256A8A}.k-justify{--c:#9A6410}.k-reason{--c:#1E5B47}.k-evidence{--c:#A63A24}.k-conclude{--c:#6B4E9B}";
function pdoc(title,sub,body){
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;800&family=Newsreader:ital,wght@0,400;0,600;1,400&display=swap"><style>'+PCSS+'</style></head><body><div class="bar"><button onclick="window.print()">Print / طباعة</button><span>لو عايز PDF اختار Save as PDF من نافذة الطباعة.</span></div><main><h1>'+esc(title)+'</h1><div class="meta"><span>'+esc(sub)+'</span><span>Name: ____________________ &nbsp; Date: ____________</span></div>'+body+'</main></body></html>';
}
function chHead(d,tail){return '<div class="ch"><b>Chapter '+d.id+'</b>'+esc(d.title)+(tail||'')+'</div>'}
function nLines(n){var h="";for(var i=0;i<n;i++)h+="<div></div>";return '<div class="lines">'+h+'</div>'}
function buildMcq(list,ans){
  var b="",key="";
  list.forEach(function(d){
    b+=chHead(d);key+=chHead(d);
    d.mcq.forEach(function(q,i){
      b+='<div class="q"><div class="qt"><span class="n">'+(i+1)+'.</span>'+esc(q.q)+'</div>'+q.o.map(function(o,k){return '<div class="opt"><i>'+"ABCD".charAt(k)+'</i><span>'+esc(o)+'</span></div>'}).join("")+'</div>';
      key+='<div class="q"><span class="n">'+(i+1)+'.</span><b>'+"ABCD".charAt(q.a)+'</b> &mdash; '+esc(q.o[q.a])+'<div class="ans">'+esc(q.why)+'</div></div>';
    });
  });
  return pdoc("The Lost World: Multiple Choice","Chapters "+sel.join(", "),b+(ans?'<div class="key"><h1>Answer Key</h1>'+key+'</div>':''));
}
function buildEssay(list,ans){
  var b="";
  list.forEach(function(d){
    b+=chHead(d);
    d.essay.forEach(function(e,i){
      b+='<div class="q"><div class="qt"><span class="n">'+(i+1)+'.</span>'+esc(e.q)+'</div>';
      if(ans){
        b+='<div class="flow">'+e.steps.map(function(s,k){return '<div class="st k-'+s.k+'"><div class="badge">'+(k+1)+'</div><div><div class="vc">'+esc(KIND[s.k])+'</div><h4>'+esc(s.h)+'</h4><ul>'+s.p.map(function(x){return '<li>'+esc(x)+'</li>'}).join("")+'</ul></div></div>'}).join('<div class="arr">&#9660;</div>')+'<div class="arr">&#9660;</div><div class="fin"><b>Model answer</b><br>'+esc(e.ans)+'</div></div>';
      }else b+=nLines(9);
      b+='</div>';
    });
  });
  return pdoc("The Lost World: Essay Questions","Chapters "+sel.join(", ")+(ans?" (with model answers)":""),b);
}
function qaP(it,n,ans){return '<div class="q"><div class="qt"><span class="n">'+n+'.</span>'+esc(it.q)+'</div><div class="ar">'+esc(it.qa)+'</div>'+(ans?'<div class="ans">'+esc(it.a)+'<div class="ar">'+esc(it.aa)+'</div></div>':nLines(2))+'</div>'}
function jreP(j,i,ans){return '<div class="q"><div class="qt"><span class="n">'+(i+1)+'.</span>'+esc(j.q)+'</div><div class="ar">'+esc(j.qa)+'</div>'+(ans?'<table class="jre"><tr><th>Justify</th><td>'+esc(j.j)+'<div class="ar">'+esc(j.ja)+'</div></td></tr><tr><th>Reason</th><td>'+esc(j.r)+'<div class="ar">'+esc(j.ra)+'</div></td></tr><tr><th>Evidence</th><td>'+esc(j.e)+'<div class="ar">'+esc(j.ea)+'</div></td></tr></table>':nLines(3))+'</div>'}
function buildBank(list,ans){
  var b="";
  list.forEach(function(d,k){
    var id=sel[k];b+='<div class="ch"><b>Chapter '+id+'</b>'+esc(T[id-1])+'</div>';var n=0;
    d.lv.forEach(function(L){b+='<div class="lvl">'+esc(L.n)+'</div>';L.items.forEach(function(it){n++;b+=qaP(it,n,ans)})});
    b+='<div class="lvl">JRE</div>';d.jre.forEach(function(j,i){b+=jreP(j,i,ans)});
    if(d.sum&&d.sum.length){b+='<div class="lvl">Chapter '+id+' Summative Questions</div>';d.sum.forEach(function(it,i){b+=qaP(it,i+1,ans)});
      b+='<div class="lvl">Chapter '+id+' JRE Questions</div>';d.sumjre.forEach(function(j,i){b+=jreP(j,i,ans)})}
  });
  return pdoc("The Lost World: Question Bank","Chapters "+sel.join(", ")+(ans?" (with answers)":""),b);
}
function buildDoc(kind,ans){
  if(kind==="bank")return loadQa(sel).then(function(l){return buildBank(l,ans)});
  return load(sel).then(function(l){return kind==="mcq"?buildMcq(l,ans):buildEssay(l,ans)});
}
var PLABEL={mcq:"اطبع الاختبار الاختياري",essay:"اطبع الاختبار المقالي",bank:"اطبع بنك الأسئلة"};
function printBar(kind){
  var bar=mk("div","printbar card");bar.hidden=!DL;
  bar.innerHTML="<b>"+PLABEL[kind]+"</b><label><input type='checkbox' id='pa-ans'> مع الإجابات</label>";
  var btn=mk("button","btn main","جهّز ملف الطباعة");var st=mk("p","st","");
  bar.appendChild(btn);bar.appendChild(st);
  btn.onclick=function(){
    if(!DL)return;var ans=bar.querySelector("#pa-ans").checked;st.textContent="بجهّز الملف...";btn.disabled=true;
    var name="Lost World "+({mcq:"MCQ",essay:"Essay",bank:"Question Bank"}[kind])+" chapters "+sel.join("-")+(ans?" with answers":"")+".html";
    buildDoc(kind,ans).then(function(html){return DL.save({filename:name,data:html})}).then(function(){st.textContent="اتحفظ الملف. افتحه من التحميلات وادوس «Print / طباعة»."},function(e){st.textContent=e&&e.code==="declined"?"اتلغى الحفظ.":"مقدرتش أحفظ الملف هنا. جرّب تفتح الصفحة في المتصفح."}).then(function(){btn.disabled=false});
  };
  return bar;
}
function drawPrint(){var s=$("#printslot");if(!s)return;s.innerHTML="";if(mode==="explain"||!sel.length)return;s.appendChild(printBar(mode))}
if(!window.claude||!window.claude.use){DL={save:function(r){return new Promise(function(res,rej){try{var u=URL.createObjectURL(new Blob([r.data],{type:"text/html"}));var a=document.createElement("a");a.href=u;a.download=r.filename;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);res({status:"saved"})}catch(e){rej(e)}})}}}
try{if(window.claude&&window.claude.use)window.claude.use("downloads").then(function(d){DL=d;document.querySelectorAll(".printbar").forEach(function(b){b.hidden=!d})},function(){})}catch(e){}

render();
})();
