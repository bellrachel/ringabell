/* Nickname filter: blocks nicknames with crude words, their root forms, and common ways of hiding them.
   Handled before matching: niqqud, final letters, repeated letters (זייין), dots and dashes between letters (ז.י.ן),
   separated letters (ז י ן), Hebrew prefix letters (וה, ש, ב, כ, ל, מ), and digits used as letters (s3x).
   ALLOW holds clean words that share letters with a blocked root (מזון, תזונה, זינוק, כוסות). */
(()=>{
/* Regexes are written after final letters become regular (ים is matched as ימ). */
const FIN={'ך':'כ','ם':'מ','ן':'נ','ף':'פ','ץ':'צ'},LEET={'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','@':'a','$':'s','!':'i'};
const HE=[
  /סקס/,                                   // סקס, סקסי, סקסית, סקסיות
  /^חרא/,                                  // חרא, חראי, חראות
  /^זינ(י|ימ|ה|ות)?$/,                     // זין, זיינים (after repeated letters are collapsed)
  /^(זיונ|זוינ|זדינ|זדיינ|זיינ)/,         // זיון, מזוין, הזדיין, מזדיין, לזיין
  /זונה|זונות|^זונ(ת|י)?$/,                // זונה, זונות, בן זונה
  /^כוס(י|ית|יות|ונ|ונת|ונימ)?$/,          // כוס, כוסית, כוסון, כוסונת
  /כוסאמ|כוסעמ|כוסומו|כוסאומ|כוסמק/,      // כוס אמק and its spellings
  // Similar words, beyond the five roots:
  /שרמוט|זנזונ|אורגזמ|^פורנו/,             // שרמוטה, זנזונת, אורגזמה, פורנו
  /^(פרוצה|פרוצות|פות|זבי|זובי)$/,          // פרוצה; slang for genitals
  /^ציצ(י|ימ|ונת|ונימ)?$/,                 // ציצים (ציצית passes)
  /^(אוננ|מאוננ)/,                         // לאונן, אוננות
  /^(חרבנ|חרבונ|מחורבנ|מחרבנ)/,            // חרבון, מחורבן, לחרבן (חורבן passes)
  /^מניאק|^שמוק(ימ)?$/,                          // מניאק, שמוק
  /^כוש(י|ימ|ית|יות)$|^ערבוש|^פרענק|^קוקסינל/, // ethnic and gender slurs (כוש and כושר pass)
  /^נאצ(י|ימ|ית|יות)$|^היטלר/              // נאצי, היטלר
];
const ALLOW=[/^סקסופונ/,/^מזונ/,/^תזונ/,/^מזינ/,/^הזינ/,/^זינוק/,/^זינג/,/^כוסות/,/^כוסמת/,/^כוסבר/];
const EN_ANY=[/sex/,/shit/,/fuck/,/fuk/,/fck/,/dick/,/whore/,/pussy/,/pusy/,/cunt/,/slut/,/zona/,/porn/,/penis/,/vagina/,/boob/,/asshole/,/bitch/,/bastard/,/nigg/,/faggot/,/hitler/,/sharmut/,/sharmot/,/sharmoot/,/manyak/,/maniak/,/kusemek/,/kusemak/,/kusomo/,/kusummak/],   // English and transliterated, anywhere
      EN_WORD=[/^(zain|zayin|zayn|zyn)$/,/^(kus|kuss|koos|kusit|kussit)$/,/^(khara|chara|hara)$/,/^(ass|tits|tit|cum|fag|rape|nazi|shmok|shmuck|schmuck|zubi|zibi)$/],EN=[...EN_ANY,...EN_WORD];   // as a whole word only
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\u0591-\u05C7]/g,'').replace(/[ךםןףץ]/g,c=>FIN[c]).replace(/[013457@$!]/g,c=>LEET[c]);
const collapse=w=>w.replace(/(.)\1+/g,'$1');
const words=s=>{const t=norm(s).split(/\s+/).map(w=>w.replace(/[^a-z\u05D0-\u05EA]/g,'')).filter(Boolean),out=[];let run='';
  for(const w of t){if(w.length===1){run+=w;continue}if(run){out.push(run);run=''}out.push(w)}if(run)out.push(run);
  const n=out.length;for(let i=0;i+1<n;i++)out.push(out[i]+out[i+1]);return out};
const cands=w=>{const a=[w];for(let i=0;i<3&&'והשבכלמ'.includes(w[i])&&w.length-i>2;i++)a.push(w.slice(i+1));return a};
const badWord=w=>{for(const f of [w,collapse(w)]){const c=cands(f);if(c.some(x=>ALLOW.some(r=>r.test(x))))continue;
  if(c.some(x=>HE.some(r=>r.test(x))))return true;if(/[a-z]/.test(f)&&EN.some(r=>r.test(f)))return true}return false};
window.badNick=s=>{const ws=words(String(s||''));return ws.some(badWord)||EN_ANY.some(r=>r.test(ws.slice(0,ws.length).join('')))};
})();
