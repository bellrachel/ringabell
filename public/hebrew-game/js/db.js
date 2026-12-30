/* שכבת הנתונים: עוטפת את Supabase בממשק הקטן ש-game.js משתמש בו.
   אוספים: s_tech / s_food / s_fash (ניקוד), sugg (חידושים), votes (הצבעות). */
async function openStore(){
  if(!CONFIG.supabaseUrl||!CONFIG.supabaseKey)return null;
  try{
    if(!window.supabase)await new Promise((ok,no)=>{const s=document.createElement('script');s.src=CONFIG.supabaseLib;s.onload=ok;s.onerror=no;document.head.append(s)});
    const sb=window.supabase.createClient(CONFIG.supabaseUrl,CONFIG.supabaseKey);
    let {data:{session}}=await sb.auth.getSession();
    if(!session){const r=await sb.auth.signInAnonymously();if(r.error)throw r.error;session=r.data.session}
    return {db:makeDb(sb),uid:session.user.id};
  }catch(e){console.warn('Supabase לא זמין',e);return null}
}
function makeDb(sb){
  const run=async p=>{const {data,error}=await p;if(error)throw error;return data};
  const kinds={
    sugg:{table:'suggestions',cols:'user_id,nick,items',out:r=>({nick:r.nick,items:r.items}),in:d=>({nick:d.nick,items:d.items})},
    votes:{table:'votes',cols:'user_id,picks',out:r=>r.picks,in:d=>({picks:d})}
  };
  const score=ed=>({table:'scores',ed,cols:'user_id,nick,best,rank,day,day_best',
    out:r=>({nick:r.nick,best:r.best,rank:r.rank,day:r.day,dayBest:r.day_best}),
    in:d=>({edition:ed,nick:d.nick,best:d.best,rank:d.rank,day:d.day,day_best:d.dayBest})});
  return {collection(name){
    const k=kinds[name]||score(name.slice(2));
    const base=()=>{const s=sb.from(k.table).select(k.cols);return k.ed?s.eq('edition',k.ed):s};
    const snap=rows=>({docs:rows.map(r=>({id:r.user_id,data:()=>k.out(r)}))});
    return {
      get:async()=>snap(await run(base().limit(1000))),
      orderBy:(f,dir)=>({limit:n=>({get:async()=>snap(await run(base().order(f,{ascending:dir!=='desc'}).limit(n)))})}),
      doc:id=>({
        get:async()=>{const r=await run(base().eq('user_id',id).maybeSingle());return {exists:!!r,data:()=>r&&k.out(r)}},
        set:async d=>{await run(sb.from(k.table).upsert({user_id:id,...k.in(d)},{onConflict:k.ed?'user_id,edition':'user_id'}))}
      })
    };
  }};
}
