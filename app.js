const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MODELS={anthropic:'claude-sonnet-4-6',openai:'gpt-4o-mini',gemini:'gemini-2.0-flash'};
const S={pages:[],cfg:{p:'anthropic',m:MODELS.anthropic,k:'',img:'ai',...JSON.parse(localStorage.epcfg||'{}')}};let D=null,NOTES='',MM=null,stop=0;
pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
const dl=(n,d,t)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([d],{type:t}));a.download=n;a.click()};
// ---------- settings & tabs
$('#cfgBtn').onclick=()=>{$('#prov').value=S.cfg.p;$('#model').value=S.cfg.m;$('#key').value=S.cfg.k;$('#imgmode').value=S.cfg.img;cfg.showModal()};
$('#prov').onchange=e=>$('#model').value=MODELS[e.target.value];
$('#save').onclick=e=>{e.preventDefault();S.cfg={p:$('#prov').value,m:$('#model').value,k:$('#key').value,img:$('#imgmode').value};localStorage.epcfg=JSON.stringify(S.cfg);cfg.close()};
$$('#tabs button').forEach(b=>b.onclick=()=>{$$('#tabs button').forEach(x=>x.classList.toggle('on',x==b));$$('.tab').forEach(t=>t.hidden=t.id!=b.dataset.t)});
// ---------- PDF
$('#pdf').onchange=async e=>{const f=e.target.files[0];if(!f)return;$('#status').textContent='Reading PDF…';
try{const d=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise;S.pages=[];
for(let i=1;i<=d.numPages;i++){const t=await(await d.getPage(i)).getTextContent();S.pages.push(t.items.map(x=>x.str).join(' '))}
$('#from').value=1;$('#to').value=d.numPages;D=null;const c=S.pages.join('').length;
$('#status').textContent=`✅ ${f.name}: ${d.numPages} pages`+(c<150*d.numPages?' ⚠ little text found – scanned PDF? (no OCR)':'')}catch(x){$('#status').textContent='❌ '+x.message}};
function src(){const a=+$('#from').value,b=+$('#to').value;if(!S.pages.length)throw Error('Upload a PDF first');
if(!(a>=1&&b>=a&&b<=S.pages.length))throw Error(`Page range must be within 1–${S.pages.length}`);
return S.pages.slice(a-1,b).map((p,i)=>`[Page ${a+i}]\n${p}`).join('\n').slice(0,90000)}
const ctx=()=>`You are an expert tutor for Indian competitive exams. Target exam: ${$('#exam').value}. Output language: ${$('#lang').value}. Topic focus: ${$('#topic').value||'the main topics of the pages'}. Base everything on the SOURCE below (you may add brief standard exam context). Mention page numbers where useful.\nSOURCE:\n${src()}`;
// ---------- AI
async function ai(prompt,json){const {p,m,k}=S.cfg;if(!k)throw Error('Open ⚙ Settings and add your API key');let r,d,t;
if(p=='anthropic'){r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':k,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:m,max_tokens:8000,messages:[{role:'user',content:prompt}]})});d=await r.json();if(!r.ok)throw Error(d.error?.message||r.status);t=d.content[0].text}
else if(p=='openai'){r=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+k},body:JSON.stringify({model:m,messages:[{role:'user',content:prompt}]})});d=await r.json();if(!r.ok)throw Error(d.error?.message||r.status);t=d.choices[0].message.content}
else{r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${k}`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:prompt}]}]})});d=await r.json();if(!r.ok)throw Error(d.error?.message||r.status);t=d.candidates[0].content.parts[0].text}
if(!json)return t;const j=t.match(/[\[{][\s\S]*[\]}]/);if(!j)throw Error('AI did not return valid JSON, try again');return JSON.parse(j[0])}
async function run(btn,out,fn){btn.disabled=true;out.innerHTML='<p class=muted>⏳ Working… (can take up to a minute)</p>';try{await fn()}catch(e){out.innerHTML='<p class=err>⚠ '+esc(e.message)+'</p>'}btn.disabled=false}
// ---------- images
async function getImg(q){const m=S.cfg.img;if(m=='none')return null;try{let u;
if(m=='web'){const d=await(await fetch(`https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(q)}&gsrlimit=1&prop=imageinfo&iiprop=url&iiurlwidth=800&format=json&origin=*`)).json();u=Object.values(d.query?.pages||{})[0]?.imageinfo?.[0]?.thumburl}
else u=`https://image.pollinations.ai/prompt/${encodeURIComponent(q+', educational illustration, clean, no text')}?width=768&height=432&nologo=true`;
if(!u)return null;const b=await(await fetch(u)).blob();return await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)})}catch{return null}}
$('#gImg').onclick=e=>run(e.target,$('#imgOut'),async()=>{const ps=await ai(ctx()+'\n\nGive 6 distinct image prompts (English, under 12 words) that visually explain key concepts. Return ONLY a JSON array of strings.',1);
const r=await Promise.all(ps.slice(0,6).map(async p=>[p,await getImg(p)]));
$('#imgOut').innerHTML=r.filter(x=>x[1]).map(([p,u])=>`<figure><img src="${u}"><figcaption>${esc(p)}</figcaption><a download="${esc(p.slice(0,30))}.jpg" href="${u}">⬇ save</a></figure>`).join('')||'No images found (check Image source in Settings).'});
// ---------- notes
const md=s=>{let h='',ul=0;const b=x=>x.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
for(const l of s.replace(/&/g,'&amp;').replace(/</g,'&lt;').split('\n')){let m;
if(m=l.match(/^(#{1,4}) (.*)/)){if(ul){h+='</ul>';ul=0}h+=`<h${m[1].length+1}>${b(m[2])}</h${m[1].length+1}>`}
else if(m=l.match(/^\s*[-*•] (.*)/)){if(!ul){h+='<ul>';ul=1}h+=`<li>${b(m[1])}</li>`}
else{if(ul){h+='</ul>';ul=0}if(l.trim())h+=`<p>${b(l)}</p>`}}return h+(ul?'</ul>':'')};
$('#gNotes').onclick=e=>run(e.target,$('#notesOut'),async()=>{const [t,im]=await Promise.all([ai(ctx()+'\n\nWrite exam-oriented study notes in Markdown: clear headings, concise bullets, **bold** key terms, dates, names and facts, a comparison where useful, mnemonics, a "Quick Revision" section and 8 "Likely exam questions". Cite pages like (p.12).'),getImg($('#topic').value||'study topic')]);
NOTES=t;$('#notesOut').innerHTML=(im?`<img src="${im}">`:'')+md(t);$('#nDl').hidden=false});
$('#nMd').onclick=()=>dl('notes.md',NOTES,'text/markdown');
$('#nDoc').onclick=()=>dl('notes.doc','<html><meta charset="utf-8"><body>'+$('#notesOut').innerHTML+'</body></html>','application/msword');
// ---------- slides / ppt
async function genSlides(out,n){const d=await ai(ctx()+`\n\nCreate a ${n}-slide teaching deck. Return ONLY JSON: {"title":"","slides":[{"title":"","bullets":["3-5 short bullets"],"image_query":"English visual description, under 10 words","narration":"2-3 sentences a teacher would say"}]}`,1);
out.innerHTML='<p class=muted>🖼 Fetching images…</p>';await Promise.all(d.slides.map(async x=>x.img=await getImg(x.image_query)));D=d;
out.innerHTML=`<h3>${esc(d.title)}</h3>`+d.slides.map((x,i)=>`<div class=slide><h4>${i+1}. ${esc(x.title)}</h4><ul>${x.bullets.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>${x.img?`<img src="${x.img}" style="max-height:160px">`:''}</div>`).join('')}
$('#gPpt').onclick=e=>run(e.target,$('#pptOut'),async()=>{await genSlides($('#pptOut'),+$('#ns').value);$('#dPpt').hidden=false});
$('#dPpt').onclick=()=>{const p=new PptxGenJS();p.layout='LAYOUT_WIDE';let s=p.addSlide();s.background={color:'1F3A5F'};
s.addText(D.title,{x:.5,y:2.5,w:12,h:1.5,fontSize:38,bold:true,color:'FFFFFF'});
for(const x of D.slides){s=p.addSlide();s.addText(x.title,{x:.5,y:.3,w:12,h:.9,fontSize:28,bold:true,color:'1F3A5F'});
s.addText(x.bullets.map(b=>({text:b,options:{bullet:true,breakLine:true}})),{x:.5,y:1.4,w:x.img?6.8:12,h:5.2,fontSize:18,valign:'top'});
if(x.img)s.addImage({data:x.img,x:7.6,y:1.6,w:5.2,h:2.93});s.addNotes(x.narration||'')}
p.writeFile({fileName:'slides.pptx'})};
// ---------- mind map
function drawMM(t){let y=0;const rows=[];(function f(n,d){n.d=d;if(!n.c?.length)n.y=y++*46;else{n.c.forEach(c=>f(c,d+1));n.y=(n.c[0].y+n.c.at(-1).y)/2}(rows[d]??=[]).push(n)})(t,0);
const W=rows.map(r=>Math.max(...r.map(n=>n.t.length))*7+26);let x=10;const X=W.map(w=>{const v=x;x+=w+60;return v});
const cols=['#1f3a5f','#d9480f','#2b8a3e','#6741d9','#c2255c','#0b7285'];let e='',nd='';
(function g(n,col){n.x=X[n.d];const w=W[n.d];nd+=`<rect x="${n.x}" y="${n.y+4}" width="${w}" height="32" rx="8" fill="${n.d?'#fff':col}" stroke="${col}" stroke-width="2"/><text x="${n.x+w/2}" y="${n.y+25}" text-anchor="middle" font-size="12" fill="${n.d?'#1b2430':'#fff'}">${esc(n.t)}</text>`;
(n.c||[]).forEach((c,i)=>{const cc=n.d?col:cols[i%5+1];g(c,cc);e+=`<path d="M${n.x+w} ${n.y+20}C${n.x+w+30} ${n.y+20} ${c.x-30} ${c.y+20} ${c.x} ${c.y+20}" fill="none" stroke="${cc}" stroke-width="2"/>`})})(t,cols[0]);
return `<svg xmlns="http://www.w3.org/2000/svg" width="${x}" height="${y*46+10}" font-family="sans-serif"><rect width="100%" height="100%" fill="#fff"/>${e}${nd}</svg>`}
$('#gMind').onclick=e=>run(e.target,$('#mindOut'),async()=>{const t=await ai(ctx()+'\n\nCreate a mind map, 3 levels deep, 4-7 branches, labels under 6 words. Return ONLY JSON: {"t":"central topic","c":[{"t":"branch","c":[{"t":"leaf"}]}]}',1);
MM=drawMM(t);$('#mindOut').innerHTML=MM;$('#mDl').hidden=false});
$('#mSvg').onclick=()=>dl('mindmap.svg',MM,'image/svg+xml');
$('#mPng').onclick=()=>{const i=new Image(),s=$('#mindOut svg');i.onload=()=>{const c=document.createElement('canvas');c.width=s.width.baseVal.value*2;c.height=s.height.baseVal.value*2;const x=c.getContext('2d');x.scale(2,2);x.drawImage(i,0,0);c.toBlob(b=>dl('mindmap.png',b,'image/png'))};i.src='data:image/svg+xml;base64,'+btoa(unescape(encodeURIComponent(MM)))};
// ---------- exam
$('#gExam').onclick=e=>run(e.target,$('#examOut'),async()=>{const n=+$('#nq').value,tot=[],c=ctx();
while(tot.length<n){const k=Math.min(15,n-tot.length),before=tot.length;
const a=await ai(`${c}\n\nCreate ${k} multiple-choice questions in the style of ${$('#exam').value}. Difficulty: ${$('#diff').value}. Exactly 4 options, one correct. Do not repeat: ${tot.map(x=>x.q.slice(0,50)).join(' | ')||'none'}. Return ONLY a JSON array: [{"q":"","o":["","","",""],"a":0,"e":"short explanation with page ref"}] where a is the 0-based index of the correct option.`,1);
tot.push(...a.filter(x=>x.q&&x.o?.length==4&&x.a>=0&&x.a<4));if(tot.length==before)break}
if(!tot.length)throw Error('No questions generated');startExam(tot.slice(0,n))});
function startExam(Q){const out=$('#examOut'),neg=$('#neg').checked;let i=0,A=Array(Q.length).fill(-1),left=+$('#mins').value*60;
const tick=setInterval(()=>{left--;const c=$('#clk');if(c)c.textContent=`⏱ ${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`;if(left<=0)finish()},1000);
function draw(){const q=Q[i];out.innerHTML=`<div class=bar><b>Q${i+1}/${Q.length}</b><span id=clk></span><button id=sub>Submit</button></div><div class=qbox><p>${esc(q.q)}</p>${q.o.map((o,j)=>`<label class="opt ${A[i]==j?'sel':''}"><input type=radio name=o ${A[i]==j?'checked':''} data-j=${j}>${esc(o)}</label>`).join('')}</div><div><button id=pv>◀ Prev</button><button id=cl>Clear</button><button id=nx>Next ▶</button></div><div class=pal>${Q.map((_,k)=>`<button data-k=${k} class="${A[k]>=0?'done':''} ${k==i?'cur':''}">${k+1}</button>`).join('')}</div>`;
out.querySelectorAll('input').forEach(r=>r.onchange=()=>{A[i]=+r.dataset.j;draw()});
$('#pv').onclick=()=>{i=Math.max(0,i-1);draw()};$('#nx').onclick=()=>{i=Math.min(Q.length-1,i+1);draw()};$('#cl').onclick=()=>{A[i]=-1;draw()};
out.querySelectorAll('.pal button').forEach(b=>b.onclick=()=>{i=+b.dataset.k;draw()});
$('#sub').onclick=()=>{if(confirm(`Submit? Unattempted: ${A.filter(x=>x<0).length}`))finish()}}
function finish(){clearInterval(tick);let ok=0,bad=0,un=0;A.forEach((a,k)=>a<0?un++:a==Q[k].a?ok++:bad++);const sc=ok-(neg?bad*.25:0);
const hs=JSON.parse(localStorage.hist||'[]');hs.push({d:new Date().toLocaleString(),exam:$('#exam').value,topic:$('#topic').value,sc,n:Q.length,ok,bad,un});localStorage.hist=JSON.stringify(hs);
out.innerHTML=`<h3>Score: ${sc.toFixed(2)} / ${Q.length}</h3><p>✅ ${ok} correct · ❌ ${bad} wrong · ➖ ${un} unattempted · Accuracy ${(ok/Math.max(1,ok+bad)*100).toFixed(0)}%</p><button onclick="startExam(JSON.parse(this.dataset.q))" data-q='${esc(JSON.stringify(Q)).replace(/'/g,'&#39;')}'>🔁 Retake</button>`+
Q.map((q,k)=>`<div class="rev ${A[k]==q.a?'ok':A[k]<0?'':'bad'}"><b>Q${k+1}. ${esc(q.q)}</b><br>Your answer: ${A[k]<0?'—':esc(q.o[A[k]])}<br>Correct: <b>${esc(q.o[q.a])}</b><br><i>${esc(q.e||'')}</i></div>`).join('')}
draw()}
$('#hist').onclick=()=>{const h=JSON.parse(localStorage.hist||'[]').reverse();$('#examOut').innerHTML=h.length?'<table border=1 cellpadding=5 style="border-collapse:collapse"><tr><th>Date<th>Exam<th>Topic<th>Score<th>✅<th>❌<th>➖</tr>'+h.map(x=>`<tr><td>${esc(x.d)}<td>${esc(x.exam)}<td>${esc(x.topic)}<td>${x.sc}/${x.n}<td>${x.ok}<td>${x.bad}<td>${x.un}</tr>`).join('')+'</table>':'No attempts yet.'};
// ---------- video (slideshow + narration)
$('#gVid').onclick=e=>run(e.target,$('#stage'),async()=>{if(!D||D.slides.length!=+$('#nv').value)await genSlides($('#pptOut'),+$('#nv').value);stop=0;
const L={English:'en-IN',Telugu:'te-IN',Hindi:'hi-IN','English + Telugu':'en-IN'}[$('#lang').value];
for(const x of D.slides){if(stop)break;$('#stage').innerHTML=`<h2>${esc(x.title)}</h2><div class=vrow><ul>${x.bullets.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>${x.img?`<img src="${x.img}">`:''}</div>`;
await new Promise(r=>{const u=new SpeechSynthesisUtterance(x.narration||x.bullets.join('. '));u.lang=L;u.onend=u.onerror=r;speechSynthesis.speak(u)})}});
$('#sVid').onclick=()=>{stop=1;speechSynthesis.cancel()};
