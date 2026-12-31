{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const AB=[...'אבגדהוזחטיכלמנסעפצקרשת'],GV=[1,2,3,4,5,6,7,8,9,10,20,30,40,50,60,70,80,90,100,200,300,400];
const FIN=[...'ךםןףץ'],FV=[500,600,700,800,900];
const gv=l=>{let i=AB.indexOf(l);if(i>=0)return GV[i];i=FIN.indexOf(l);return i>=0?FV[i]:0};
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;

const CK=Object.keys(CATS);

const RANKS=[[0,'דובר לועזית'],[1200,'עולה חדש'],[2600,'כתב ב״הצבי״'],[4000,'חבר ועד הלשון'],[5300,'אליעזר בן יהודה']];
const rankOf=s=>RANKS.filter(r=>s>=r[0]).pop()[1];
const ANIM=[['צבי','m'],['יעל','f'],['שועל','m'],['דוכיפת','f'],['שפן סלעים','m'],['תן','m'],['דורבן','m'],['נמייה','f'],['קיפוד','m'],['חרדון','m'],['תנשמת','f'],['צופית','f'],['שקנאי','m'],['אנפה','f'],['עגור','m'],['זאב','m'],['צבוע','m'],['ינשוף','m']];
const ADJ=[['מהיר','מהירה'],['מתחכם','מתחכמת'],['מנוקד','מנוקדת'],['דקדקן','דקדקנית'],['שנון','שנונה'],['ירושלמי','ירושלמית'],['מילוני','מילונית'],['נלהב','נלהבת'],['תקני','תקנית'],['לשוני','לשונית']];
const rollNick=()=>{const a=ANIM[Math.random()*ANIM.length|0],d=ADJ[Math.random()*ADJ.length|0];return a[0]+' '+(a[1]=='m'?d[0]:d[1])};
const LS={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const jget=k=>{try{return JSON.parse(LS.get(k)||'null')}catch(e){return null}};


$('#face').innerHTML=EBY();$('#gAv').innerHTML=EBY();$('#eAv').innerHTML=EBY();
const mood=(id,m)=>{$(id+' .eby').dataset.m=m};
const again2=(e,c)=>{e.classList.remove(c);void e.offsetWidth;e.classList.add(c)};
/* צלילים */
let AC=null,muted=LS.get('hb_mute')==='1';
/* On iPhone, Safari silences Web Audio when the ringer switch is on silent. The "playback" session plays the game's sounds anyway (iOS 16.4+); the mute button still silences them. */
const tone=(f,d=.15,w='triangle',at=0,v=.15)=>{if(muted)return;try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback';AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const o=AC.createOscillator(),n=AC.createGain(),t=AC.currentTime+at;o.type=w;o.frequency.value=f;n.gain.setValueAtTime(v,t);n.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(n);n.connect(AC.destination);o.start(t);o.stop(t+d)}catch(e){}};
const SFX={tap:()=>tone(520,.07,'triangle',0,.09),good:s=>{const b=440*Math.pow(1.0595,Math.min(s,12));tone(b,.16);tone(b*1.26,.18,'triangle',.08);tone(b*1.5,.28,'triangle',.16)},bad:()=>{tone(175,.22,'sawtooth',0,.09);tone(125,.32,'sawtooth',.12,.09)},tick:()=>tone(900,.05,'square',0,.04),fan:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.28,'triangle',i*.1))};
const paintMute=()=>{const b=$('#mute');b.setAttribute('aria-pressed',muted)};paintMute();
$('#mute').onclick=()=>{muted=!muted;LS.set('hb_mute',muted?'1':'0');paintMute();if(!muted)SFX.good(1)};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.id!=='mute'&&b.id!=='face'&&!b.closest('#opts'))SFX.tap()});
/* דברי בן יהודה (הומור, לא ציטוטים) */
const SAYS=[['כאן מדברים עברית בלבד. גם הטלפון.','cross'],['היום יום הולדתי. מתנה? מילה חדשה.','glad'],['״דדליין״? לא בבית הזה.','cross'],['איתמר, בוא, הגיעו אורחים!','glad'],['המילון לא יכתוב את עצמו.','calm'],['אמרתם ״וואו״? אמרו ״נפלא״.','cross']];
const PRAISE=['כן ירבו דוברים כמותכם!','את זה אני מכניס למילון.','איתמר, בוא תראה!','נפלא! ולא ״וואו״.','כך מדברים בבית הזה.','ועד הלשון מצדיע לכם.'];
const SCOLD=['ולשם כך החייתי שפה?','איתמר, אל תקשיב להם.','בבית הזה לא טועים כך.','אני נושם עמוק. בעברית.','נו, נו, נו.'];
const LATE=['המילון נכתב מהר יותר.','שפה שלמה החייתי בזמן הזה.'];
const nx={};const pick=(k,a)=>{nx[k]=nx[k]===undefined?Math.random()*a.length|0:(nx[k]+1)%a.length;return a[nx[k]]};
let fT=null;$('#face').onclick=()=>{const [t,m]=pick('s',SAYS);$('#say').textContent=t;$('#say').classList.remove('bad');mood('#face',m);m==='cross'?SFX.bad():SFX.good(2);clearTimeout(fT);fT=setTimeout(()=>mood('#face','calm'),2200)};
const ICON={tech:'<path d="M7 7H17V17H7ZM10 10H14V14H10ZM9 3V7M15 3V7M9 17V21M15 17V21M3 9H7M3 15H7M17 9H21M17 15H21"/>',food:'<path d="M4 10Q4 4 12 4Q20 4 20 10ZM3 13H21M4 16H20Q20 20 16 20H8Q4 20 4 16ZM9 7H9.100M13 6.500H13.100M16 8H16.100"/>',fash:'<path d="M8 3L3 6L5 11L7 10V21H17V10L19 11L21 6L16 3Q12 7 8 3Z"/>'};
/* רקע ואריחי הכותרת */
$('#bg').innerHTML=Array.from({length:18},(_,i)=>`<span style="right:${(i*5.6+Math.random()*4).toFixed(1)}%;--s:${28+Math.random()*50|0}px;--d:${16+Math.random()*18|0}s;--dl:-${Math.random()*30|0}s">${AB[Math.random()*22|0]}</span>`).join('');
let ti=0;$('#title').innerHTML=['עברית','שפה','קשה?'].map(w=>`<div class="trow">${[...w].map(c=>`<span class="tile${c==='?'?' q':''}" style="--i:${ti++}">${c}${c==='?'?'':'<small>'+gv(c)+'</small>'}</span>`).join('')}</div>`).join('');

let db=null,uid=null,G=null,tick=null,lastShare='',bCat='tech',bDay='day';
{const sv=LS.get('hb_nick');$('#nick').value=sv&&!badNick(sv)?sv:rollNick()}
/* A nickname with a crude word: Eliezer refuses it, and the game doesn't start or send. */
const nickOk=n=>{if(!badNick(n)){$('#nick').removeAttribute('aria-invalid');$('#say').classList.remove('bad');return true}$('#nick').setAttribute('aria-invalid','true');$('#say').classList.add('bad');
$('#say').textContent='לא בכינוי כזה! בחרו כינוי נקי, או הגרילו אחד.';mood('#face','cross');SFX.bad();$('#nick').focus();return false};
$('#roll').onclick=()=>{$('#nick').value=rollNick();clearBad()};
const SAY0=$('#say').textContent,clearBad=()=>{if($('#say').classList.contains('bad')){$('#say').classList.remove('bad');$('#say').textContent=SAY0;mood('#face','calm')}$('#nick').removeAttribute('aria-invalid')};
$('#nick').addEventListener('input',()=>{if(!badNick($('#nick').value))clearBad()});
$('#cats').innerHTML=CK.map(k=>`<button class="cat" data-c="${k}"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg><span class="t">${CATS[k].name}</span><span class="ex">${CATS[k].ex[0]}</span><span class="en">${CATS[k].ex[1]}</span><span class="play">שחקו</span></button>`).join('');
$$('#cats .cat').forEach(b=>b.onclick=()=>start(b.dataset.c));

const show=id=>{for(const s of ['home','stage','game','end','board','tr'])$('#'+s).classList.toggle('hide',s!==id);$('#hdr').classList.toggle('hide',id==='home');$('#con').classList.toggle('wide',id==='home');$('#law').classList.toggle('hide',id==='game');scrollTo(0,0);if(id==='board')loadBoard();if(id==='tr')loadTr()};
const leave=to=>{stopT();if(G)G.live=false;show(to)};
$$('[data-go]').forEach(b=>b.onclick=()=>leave(b.dataset.go));
$('#law').onclick=()=>$('#lawBox').showModal();$('#lawX').onclick=()=>$('#lawBox').close();$('#lawBox').onclick=e=>{if(e.target===e.currentTarget)e.currentTarget.close()};
$('#logo').onclick=()=>leave('home');

/* המאגר מסודר בחמש רמות קושי; מכל רמה נשלפות ארבע שאלות באקראי */
/* Dealing a round: from each difficulty level, questions the player hasn't seen yet come first (remembered in localStorage per edition).
   Once a level runs out of unseen questions, its memory resets and a new cycle starts. The order inside each level is shuffled. */
const deal=c=>{const Q=CATS[c].qs,n=Q.length/5,key='hb_seen_'+c;let seen;try{seen=new Set(JSON.parse(LS.get(key)||'[]'))}catch(e){seen=new Set()}
const out=[0,1,2,3,4].flatMap(i=>{const b=Q.slice(i*n,(i+1)*n),un=shuf(b.filter(x=>!seen.has(x.he))),pk=[...un,...shuf(b.filter(x=>seen.has(x.he)))].slice(0,4);
if(un.length<=4)b.forEach(x=>seen.delete(x.he));pk.forEach(x=>seen.add(x.he));return shuf(pk)});LS.set(key,JSON.stringify([...seen]));return out};
/* Where the correct answer sits: each of the 4 positions gets 5 of the 20 questions, with no position 3 times in a row. */
const spots=k=>{let p;for(let t=0;t<100;t++){p=shuf(Array.from({length:k},(_,i)=>i%4));if(!p.some((v,i)=>i>1&&v===p[i-1]&&v===p[i-2]))break}return p};
function start(cat){const n=$('#nick').value.trim()||rollNick();if(!nickOk(n))return;$('#nick').value=n;LS.set('hb_nick',n);
G={cat,qs:deal(cat),pos:spots(20),nick:n,si:0,qi:0,score:0,streak:0,best:0,right:0,letters:[],life:{i:1,v:1,m:1},live:true};$('#hScore').textContent='0';stage(0)}
$('#again').onclick=()=>start(G?G.cat:'tech');

function stage(i){G.si=i;G.qi=0;G.marks=[];paintMarks();const s=STAGES[i];
$('#lvl').classList.toggle('hide',i>0);
$('#map').innerHTML=STAGES.map((x,j)=>`<div class="node ${j<i?'done':j===i?'now':''}"><b>${j<i?'✓':j+1}</b><span>${x.name}</span></div>`).join('');
$('#stNum').textContent=CATS[G.cat].name;$('#stName').replaceChildren(Object.assign(document.createElement('span'),{className:'sn',textContent:'שלב '+'אבגדה'[i]+'׳'}),s.name);$('#stYear').textContent=s.year;$('#stFact').textContent=s.fact;show('stage');if(i)SFX.fan()}
$('#stGo').onclick=()=>{show('game');ask()};

function ask(){const x=G.qs[G.si*4+G.qi];G.q=x;G.cur=shuf(x.o);G.cur.splice(G.pos[G.si*4+G.qi],0,x.ans);G.done=false;
$('#hCat').textContent=CATS[G.cat].name+' · '+STAGES[G.si].name;$('#hS').textContent=(G.si+1)+'/5';$('#hQ').textContent=' · שאלה '+(G.qi+1)+'/4';$('#qHe').textContent=x.he;$('#msg').textContent='מהו שם המותג במקורו?';$('#msg').classList.remove('hint');mood('#gAv','calm');$('#life').classList.remove('hide');$('#nextBtn').classList.add('hide');G.tk=5;
$('#opts').innerHTML=G.cur.map((o,i)=>`<button data-i="${i}">${esc(o)}</button>`).join('');
$$('#opts button').forEach(b=>b.onclick=()=>answer(G.cur[+b.dataset.i],b));
$('#lItamar').disabled=!G.life.i;$('#lVaad').disabled=!G.life.v;$('#lMilon').disabled=!G.life.m;
G.t0=performance.now();stopT();const t=$('#timer');t.classList.remove('low');
tick=setInterval(()=>{const left=Math.max(0,15000-(performance.now()-G.t0));t.style.width=(left/150)+'%';t.classList.toggle('low',left<4000);const sec=Math.ceil(left/1000);if(sec<G.tk&&sec>0){G.tk=sec;SFX.tick()}if(!left)answer(null)},100)}
function stopT(){if(tick){clearInterval(tick);tick=null}}

function burst(el,L){if(RM||!el)return;const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,fx=$('#fx');
const pool=[L,...shuf(AB).slice(0,11)];fx.innerHTML+=pool.map((c,i)=>{const a=i/pool.length*6.28,d=70+Math.random()*90;return`<span style="left:${cx}px;top:${cy}px;--x:${(Math.cos(a)*d).toFixed(0)}px;--y:${(Math.sin(a)*d-40).toFixed(0)}px;--r:${(Math.random()*90-45)|0}deg;--c:${i%3?'#0038b8':'#e0a100'}">${c}</span>`}).join('');
setTimeout(()=>{fx.innerHTML=''},950)}

function draw(fast){const have=new Set(G.letters);if(fast){const f=FIN.filter(l=>!have.has(l));if(f.length&&Math.random()<.6)return f[Math.random()*f.length|0]}
const r=AB.filter(l=>!have.has(l));const pool=r.length?r:AB;return pool[Math.random()*pool.length|0]}

/* A star pops up on a right answer, an X on a wrong one (on the question itself when time ran out). */
const MK={star:'<svg viewBox="0 0 24 24"><path d="M12 2.500L14.800 8.700L21.500 9.400L16.500 13.900L17.900 20.500L12 17.100L6.100 20.500L7.500 13.900L2.500 9.400L9.200 8.700Z"/></svg>',
x:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.500"/><path d="M8 8L16 16M16 8L8 16"/></svg>'};
const mark=(el,ok)=>{const m=document.createElement('span');m.className='mk '+(ok?'star':'x');m.setAttribute('aria-hidden','true');m.innerHTML=MK[ok?'star':'x'];el.append(m)};
/* The HUD shows this stage's answers in order: a star for each right one, an X for each wrong one, and an empty slot for each question still to come. */
const paintMarks=()=>{const m=G.marks,ok=m.filter(Boolean).length;$('#pMarks').innerHTML=[0,1,2,3].map(i=>i<m.length?`<i class="${m[i]?'star':'x'}${i===m.length-1?' new':''}">${MK[m[i]?'star':'x']}</i>`:'<i class="slot"></i>').join('');
$('#pMarks').setAttribute('aria-label',`בשלב הזה: תשובות נכונות ${ok}, שגויות ${m.length-ok}`)};
function answer(o,btn){if(G.done)return;G.done=true;stopT();$('#msg').classList.remove('hint');const el=performance.now()-G.t0,ok=o===G.q.ans;
$$('#opts button').forEach(b=>{b.disabled=true;const v=G.cur[+b.dataset.i];if(v===G.q.ans)b.classList.add('ok');else if(v===o)b.classList.add('no')});mark(btn||$('#qHe'),ok);
if(ok){G.streak++;G.right++;G.best=Math.max(G.best,G.streak);const mult=G.streak>=6?2:G.streak>=3?1.5:1,speed=Math.round(100*Math.max(0,15000-el)/15000);
const L=draw(el<4000),pts=Math.round((100+speed)*mult)+gv(L);G.letters.push(L);G.score+=pts;
mood('#gAv','glad');again2($('#gAv'),'hop');SFX.good(G.streak);$('#msg').innerHTML=`<span>${pick('p',PRAISE)}<br>‎+${pts}${mult>1?' · רצף ×'+mult:''}</span><span class="got${FIN.includes(L)?' fin':''}">${L}</span>`;burst(btn,L)}
else{G.streak=0;mood('#gAv','cross');again2($('#gAv'),'no');SFX.bad();$('#msg').innerHTML=`<span>${o===null?pick('l',LATE):pick('c',SCOLD)}<br><span class="small">התשובה הנכונה: <b dir="ltr">${esc(G.q.ans)}</b></span></span>`}
$('#life').classList.add('hide');
const last=G.si===4&&G.qi===3;$('#nextBtn').textContent=last?'לסיכום':G.qi===3?'לשלב הבא':'לשאלה הבאה';
$('#hScore').textContent=G.score.toLocaleString('he-IL');G.marks.push(ok);paintMarks();$('#nextBtn').classList.remove('hide');$('#nextBtn').focus();autoNext()}
/* After an answer: the button moves on, and if nobody presses it, it fills up for 30 seconds and moves on by itself.
   The pause button next to it stops the fill and the timer, and pressing it again resumes from where it stopped. */
const AUTO=30000;let nT=null,nLeft=0,nAt=0,nG=null;
const pz=on=>{const p=$('#pauseBtn');p.setAttribute('aria-pressed',on);const t=on?'המשך המעבר האוטומטי':'השהיית המעבר האוטומטי';p.setAttribute('aria-label',t);p.title=t};
const runAuto=()=>{const b=$('#nextBtn');nAt=Date.now();clearTimeout(nT);b.style.animationPlayState='running';
nT=setTimeout(()=>{if(G===nG&&!$('#game').classList.contains('hide')&&!b.classList.contains('hide'))b.click()},nLeft)};
const autoNext=()=>{const b=$('#nextBtn');nG=G;nLeft=AUTO;b.classList.remove('auto');void b.offsetWidth;b.classList.add('auto');$('#pauseBtn').classList.remove('hide');pz(false);runAuto()};
$('#pauseBtn').onclick=()=>{const b=$('#nextBtn');if($('#pauseBtn').getAttribute('aria-pressed')==='true'){pz(false);runAuto()}
else{clearTimeout(nT);nLeft=Math.max(0,nLeft-(Date.now()-nAt));b.style.animationPlayState='paused';pz(true)}};
$('#nextBtn').onclick=()=>{clearTimeout(nT);$('#nextBtn').classList.remove('auto');$('#nextBtn').style.animationPlayState='';$('#pauseBtn').classList.add('hide');G.qi++;if(G.qi<4)return ask();if(G.si<4)return stage(G.si+1);end()};

/* A hint from a lifeline turns the speech bubble gold and pops it, so the eye goes there. */
const hint=t=>{const m=$('#msg');m.textContent=t;m.classList.remove('hint');void m.offsetWidth;m.classList.add('hint')};
$('#lItamar').onclick=()=>{if(G.done||!G.life.i)return;G.life.i=0;$('#lItamar').disabled=true;hint('איתמר לוחש: '+G.q.h)};
$('#lVaad').onclick=()=>{if(G.done||!G.life.v)return;G.life.v=0;$('#lVaad').disabled=true;const w=shuf(G.q.o).slice(0,2);$$('#opts button').forEach(b=>{if(w.includes(G.cur[+b.dataset.i])){b.disabled=true;b.classList.add('gone')}})};
$('#lMilon').onclick=()=>{if(G.done||!G.life.m)return;G.life.m=0;$('#lMilon').disabled=true;hint('המילון נפתח באות '+G.q.ans[0].toUpperCase())};

function shelf(letters){const h=new Set(letters);return [...AB,...FIN].map(l=>`<span class="${h.has(l)?'on':''}${FIN.includes(l)?' fin':''}">${l}</span>`).join('')}
function countUp(n){const e=$('#eScore');if(RM){e.textContent=n.toLocaleString('he-IL');return}const t0=performance.now();const f=t=>{const p=Math.min(1,(t-t0)/1200);e.textContent=Math.round(n*(1-(1-p)**3)).toLocaleString('he-IL');if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
function end(){G.live=false;const el=[...'אליעזר'].every(l=>G.letters.includes(l));if(el)G.score+=300;
const rk=rankOf(G.score);$('#eRank').textContent=rk;
$('#eSub').textContent=`${CATS[G.cat].name} · ${G.right} תשובות נכונות מתוך 20 · רצף שיא ${G.best} · ${G.letters.length} אותיות`;$('#eShelf').innerHTML=shelf(G.letters);
$('#eBadge').innerHTML=el?'<b>אות הצטיינות: השלמתם את א־ל־י־ע־ז־ר! (+300)</b>':'<span class="small">רמז: מי שמשלים את האותיות א, ל, י, ע, ז, ר זוכה באות הצטיינות.</span>';
lastShare=`שיחקתי ב״עברית שפה קשה?״, ${CATS[G.cat].name}, לכבוד יום הלשון העברית 🇮🇱\nזיהיתי ${G.right} מתוך 20 מותגים שתורגמו לעברית, צברתי ${G.score.toLocaleString('he-IL')} נקודות והגעתי לדרגת ״${rk}״.\nמי יודע מה זה ״${CATS[G.cat].ex[0]}״?\n#יוםהעברית`;
$('#eShare').textContent=lastShare;show('end');mood('#eAv',G.right>=8?'glad':G.right>=4?'calm':'cross');SFX.fan();countUp(G.score);saveScore()}
$('#copyBtn').onclick=()=>{const done=()=>{$('#copyBtn').textContent='הועתק'};const fb=()=>{const r=document.createRange();r.selectNodeContents($('#eShare'));getSelection().removeAllRanges();getSelection().addRange(r);$('#copyBtn').textContent='סמנו והעתיקו'};
try{navigator.clipboard.writeText(lastShare).then(done,fb)}catch(e){fb()}};

async function saveScore(){const key='hb_local_'+G.cat,rec={nick:G.nick,best:G.score,rank:rankOf(G.score),day:today(),dayBest:G.score,at:Date.now()};
const loc=jget(key);if(!loc||rec.best>loc.best)LS.set(key,JSON.stringify(rec));
if(!db||!uid)return;try{const ref=db.collection('s_'+G.cat).doc(uid),s=await ref.get(),o=s.exists?s.data():null,best=Math.max(o?o.best||0:0,G.score);
await ref.set({nick:G.nick,best,rank:rankOf(best),day:today(),dayBest:(o&&o.day===today())?Math.max(o.dayBest||0,G.score):G.score,at:Date.now()})}catch(e){}}

$('#bCat').innerHTML=CK.map(k=>`<button data-k="${k}" class="${k===bCat?'sel':''}">${CATS[k].name}</button>`).join('');
$$('#bCat button').forEach(b=>b.onclick=()=>{bCat=b.dataset.k;$$('#bCat button').forEach(x=>x.classList.toggle('sel',x===b));loadBoard()});
$$('#bDay button').forEach(b=>b.onclick=()=>{bDay=b.dataset.t;$$('#bDay button').forEach(x=>x.classList.toggle('sel',x===b));loadBoard()});
async function loadBoard(){let rows=[],note='';
if(db){try{const snap=await Promise.race([db.collection('s_'+bCat).orderBy('best','desc').limit(300).get(),new Promise((_,r)=>setTimeout(()=>r(0),10000))]);rows=snap.docs.map(d=>({id:d.id,...d.data()}))}catch(e){note='לא עלה בידינו לטעון את ההיכל כעת.'}}
else{note='ההיכל המשותף אינו זמין כעת. מוצגת רק התוצאה שלכם במכשיר זה.';const l=jget('hb_local_'+bCat);if(l)rows=[{id:'me',...l}]}
rows=bDay==='day'?rows.filter(r=>r.day===today()).map(r=>({...r,s:r.dayBest})):rows.map(r=>({...r,s:r.best}));
rows=rows.filter(r=>!badNick(r.nick));rows.sort((a,b)=>b.s-a.s);rows=rows.slice(0,50);
$('#lb').innerHTML=rows.length?rows.map(r=>`<li class="${r.id===uid||r.id==='me'?'me':''}"><span class="n">${esc(r.nick)}<span class="r">${esc(r.rank)}</span></span><span class="s">${esc(Number(r.s||0).toLocaleString('he-IL'))}</span></li>`).join(''):'<p style="text-align:center">ההיכל עדיין ריק. היו הראשונים.</p>';
$('#lbNote').textContent=note}

const TRB=['Zoom','Slack','Uber','Airbnb','PayPal','Spotify','Shake Shack','Gymshark'];
const SAMPLE={Zoom:[['תקריב','צבי מהיר']],Slack:[['רפיון','יעל שנונה']],Uber:[['על־על','שפן סלעים תקני']],Airbnb:[['אוויר, מיטה ובוקר','דוכיפת מילונית']],Gymshark:[['כריש־כושר','קיפוד נלהב']]};
/* Brands: the fixed list, plus up to 4 new brands each player adds. Suggestions and votes are grouped by a lower-case key,
   so "nike" and "Nike" are one brand; a name that matches the fixed list uses its spelling there. */
const bkey=b=>String(b||'').trim().replace(/\s+/g,' ').toLowerCase();
const canon=b=>{b=String(b||'').trim().replace(/\s+/g,' ');return TRB.find(x=>bkey(x)===bkey(b))||b};
const MAXC=4;
$('#trForm').innerHTML=TRB.map(b=>`<label><span>${b}</span><input data-b="${b}" maxlength="30" placeholder="השם העברי"></label>`).join('')+
'<div id="trCustom"></div><button type="button" class="addb" id="trAdd">+ מותג נוסף</button>';
const addRow=(b='',t='')=>{if($$('#trCustom .crow').length>=MAXC)return;
$('#trCustom').insertAdjacentHTML('beforeend',`<div class="crow"><input class="cb" dir="ltr" maxlength="30" placeholder="Brand" aria-label="שם המותג המקורי" value="${esc(b)}"><input class="ct" maxlength="30" placeholder="השם העברי" aria-label="השם העברי למותג" value="${esc(t)}"></div>`);
$('#trAdd').classList.toggle('hide',$$('#trCustom .crow').length>=MAXC)};
$('#trAdd').onclick=()=>{addRow();const r=$$('#trCustom .cb');r[r.length-1].focus()};
$('#trSend').onclick=async()=>{const items={};let half=false;$$('#trForm label input').forEach(i=>{const v=i.value.trim();if(v)items[i.dataset.b]=v});
$$('#trCustom .crow').forEach(r=>{const b=canon(r.querySelector('.cb').value),t=r.querySelector('.ct').value.trim();if(!b&&!t)return;if(!b||!t){half=true;return}items[b]=t});
if(half){$('#trMsg').textContent='לכל מותג נוסף כתבו גם את שמו המקורי וגם את השם העברי.';return}
if(!Object.keys(items).length){$('#trMsg').textContent='נא לכתוב לפחות חידוש אחד.';return}
if(Object.entries(items).some(([b,t])=>badNick(b)||badNick(t))){$('#trMsg').textContent='אחד החידושים אינו הולם. נסחו אותו מחדש.';return}
const nick=$('#nick').value.trim()||rollNick();if(badNick(nick)){$('#trMsg').textContent='הכינוי שלכם אינו הולם. החליפו אותו במסך הראשי.';return}LS.set('hb_sugg',JSON.stringify(items));
if(db&&uid){try{await db.collection('sugg').doc(uid).set({nick,items,at:Date.now()});$('#trMsg').textContent='החידושים נשלחו. כעת הצביעו.'}catch(e){$('#trMsg').textContent='השליחה לא צלחה, נסו שנית.'}}
else $('#trMsg').textContent='נשמר במכשיר זה. ההצבעה המשותפת אינה זמינה כעת.';loadTr()};
let myVotes={};
async function loadTr(){let sug=[],votes=[],note='';const mine=jget('hb_sugg');
if(mine){$$('#trForm label input').forEach(i=>{if(mine[i.dataset.b])i.value=mine[i.dataset.b]});$('#trCustom').innerHTML='';$('#trAdd').classList.remove('hide');
for(const b in mine)if(!TRB.includes(b))addRow(b,mine[b])}
if(db){try{const [a,b]=await Promise.all([db.collection('sugg').get(),db.collection('votes').get()]);sug=a.docs.map(d=>({id:d.id,...d.data()}));votes=b.docs.map(d=>({id:d.id,v:d.data()||{}}));const v=votes.find(x=>x.id===uid);myVotes={};if(v)for(const k in v.v)if(typeof v.v[k]==='string')myVotes[k]=v.v[k]}catch(e){note='לא עלה בידינו לטעון את ההצבעה כעת.'}}
const groups={};for(const s of sug.filter(s=>!badNick(s.nick)))for(const b in (s.items||{})){const t=s.items[b];if(typeof t!=='string'||badNick(b)||badNick(t))continue;const k=bkey(b);(groups[k]=groups[k]||{name:canon(b),list:[]}).list.push({t,n:s.nick,id:s.id})}
let sample=false;if(!sug.length){sample=true;for(const b in SAMPLE)groups[bkey(b)]={name:b,list:SAMPLE[b].map(([t,n],i)=>({t,n,id:'s'+i}))}}
const tally={};for(const x of votes)for(const k in x.v)if(typeof x.v[k]==='string'){const key=k+'|'+x.v[k];tally[key]=(tally[key]||0)+1}
const order=[...TRB.map(bkey).filter(k=>groups[k]),...Object.keys(groups).filter(k=>!TRB.some(b=>bkey(b)===k)).sort((x,y)=>groups[y].list.length-groups[x].list.length)];
$('#vb').innerHTML=order.map(k=>`<h4>${esc(groups[k].name)}</h4>`+groups[k].list.map(g=>({...g,c:tally[k+'|'+g.id]||0})).sort((x,y)=>y.c-x.c).map(g=>`<div class="sg"><div><b>${esc(g.t)}</b><div class="by">${esc(g.n)}</div></div><button data-b="${esc(k)}" data-id="${esc(g.id)}" class="${myVotes[k]===g.id?'sel':''}">${g.c} קולות</button></div>`).join('')).join('');
$$('#vb button').forEach(btn=>btn.onclick=()=>vote(btn.dataset.b,btn.dataset.id));
$('#vbNote').textContent=note||(sample?'אלה חידושים לדוגמה, עד שיגיעו הצעות של ממש.':'')}
/* A vote: each player has one vote per brand, stored in a single row keyed by their user id (the database allows one row per user).
   Pressing the same suggestion again is refused; pressing another suggestion for the same brand moves the vote there.
   Sample suggestions can be voted on too, so the table works before real suggestions arrive. */
let voting=false;
async function vote(b,id){if(!db||!uid){$('#vbNote').textContent='ההצבעה המשותפת אינה זמינה כעת.';return}
if(myVotes[b]===id){$('#vbNote').textContent='כבר הצבעתם לחידוש הזה. לכל מותג יש קול אחד.';return}
if(voting)return;voting=true;$$('#vb button').forEach(x=>x.disabled=true);
try{const moved=!!myVotes[b];myVotes={...myVotes,[b]:id};await db.collection('votes').doc(uid).set(myVotes);await loadTr();$('#vbNote').textContent=moved?'הקול שלכם עבר לחידוש הזה.':'הקול נקלט. תודה!'}
catch(e){$('#vbNote').textContent='הקול לא נקלט, נסו שנית.';$$('#vb button').forEach(x=>x.disabled=false)}voting=false}

openStore().then(s=>{if(!s)return;db=s.db;uid=s.uid;if(!$('#board').classList.contains('hide'))loadBoard();if(!$('#tr').classList.contains('hide'))loadTr()});
if(CONFIG.contactUrl){const a=document.createElement('a');a.href=CONFIG.contactUrl;a.textContent='ליצירת קשר';$('#lawContact').append(' ',a)}
}
