// ---- 検索(ホームの「🔍 検索」から)----
// 「読む」の本文(図の説明を含む)と、カード(部品・用語・まとめ)から、言葉で探す。
// 空白で区切ると、全部の言葉を含むものだけを出す(大文字・小文字、全角・半角は区別しない)。
// 「読む」の結果をタップすると、そのページを開いて段落まで移動する(「← 検索に戻る」で結果へ)。
let srDay='',srKind='all',srTimer=null;
function srNorm(s){return String(s||'').normalize('NFKC').toLowerCase();}
function srPlain(line){let m;line=String(line).split('**').join('').split('!!').join('');
  if((m=line.match(/^!img\s+\S+\s*\|\s*(.*)$/)))return '図:'+m[1];
  if((m=line.match(/^-\s+(.*)$/))||(m=line.match(/^\d+\.\s+(.*)$/)))return m[1];return line;}
function srWords(q){return srNorm(q).split(/\s+/).filter(Boolean);}
function srHit(text,ws){const t=srNorm(text);return ws.every(w=>t.indexOf(w)>=0);}
// 一致した所に印を付けて、前後を少しだけ切り出す(NFKC で長さが変わらない文字が前提。変わる文字があれば印なしで全文)
function srSnip(el,text,ws,max){const t=srNorm(text);const ok=t.length===text.length;
  let first=-1;const a=new Array(text.length).fill(false);
  if(ok)ws.forEach(w=>{let i=t.indexOf(w);while(i>=0){if(first<0||i<first)first=i;for(let k=i;k<i+w.length;k++)a[k]=true;i=t.indexOf(w,i+w.length);}});
  let s=0,e=text.length;if(max&&text.length>max){s=Math.max(0,(first<0?0:first)-Math.floor(max/3));e=Math.min(text.length,s+max);s=Math.max(0,e-max);}
  if(s>0)el.append(document.createTextNode('…'));let i=s;
  while(i<e){let j=i;while(j<e&&a[j]===a[i])j++;const part=text.slice(i,j);
    if(a[i]){const m=document.createElement('mark');m.className='srm';m.textContent=part;el.append(m);}else el.append(document.createTextNode(part));i=j;}
  if(e<text.length)el.append(document.createTextNode('…'));}
function srDayName(ci){const t=split(DECKS[ci].title);return 'Day '+t.n+' '+t.en;}
function srFind(q){const ws=srWords(q),pages=[],cards=[];if(!ws.length)return {ws,pages,cards};
  DECKS.forEach((d,ci)=>{if(srDay!==''&&ci!==+srDay)return;
    if(srKind!=='card')(d.lesson||[]).forEach((pg,p)=>{const hits=[];
      if(srHit(pg.h,ws))hits.push({bi:null,text:pg.h});
      pg.b.forEach((line,bi)=>{const t=srPlain(line);if(t&&srHit(t,ws))hits.push({bi,text:t});});
      if(hits.length)pages.push({ci,p,h:pg.h,hits});});
    if(srKind!=='read'){const seen=new Set();const add=(c,kind)=>{if(!c||!c.q)return;const k=c.q+'\u0000'+c.a;if(seen.has(k))return;
        if(srHit(c.q+' '+(c.a||''),ws)){seen.add(k);cards.push({ci,kind,q:c.q,a:c.a||'',pg:c.pg||''});}};
      (d.secs||[]).forEach(s=>(s.cards||[]).forEach(c=>add(c,'部品')));(d.terms||[]).forEach(c=>add(c,'用語'));(d.facts||[]).forEach(c=>add(c,'まとめ'));}});
  return {ws,pages,cards};}
function srOpen(){$('home').hidden=true;$('srch').hidden=false;
  const sel=$('srDay');if(!sel.options.length){sel.append(new Option('すべてのDay',''));DECKS.forEach((d,ci)=>{if((d.lesson&&d.lesson.length)||(d.terms&&d.terms.length))sel.append(new Option(srDayName(ci),String(ci)));});}
  srRender();window.scrollTo(0,0);setTimeout(()=>{try{$('srQ').focus();}catch(e){}},50);}
function srRender(){const box=$('srList');box.textContent='';$('srDay').value=srDay;
  [...$('srKinds').children].forEach(b=>b.classList.toggle('on',b.dataset.k===srKind));
  const q=$('srQ').value;const {ws,pages,cards}=srFind(q);
  if(!ws.length){$('srSum').textContent='';const p=document.createElement('p');p.className='hlvnone';p.textContent='言葉を入れると、「読む」の本文と図の説明、カードから探します。空白で区切ると、全部の言葉を含むものだけを出します。';box.append(p);return;}
  let nHit=0;pages.forEach(pg=>nHit+=pg.hits.length);
  $('srSum').textContent=(srKind!=='card'?'読む '+nHit+' か所':'')+(srKind==='all'?' ・ ':'')+(srKind!=='read'?'カード '+cards.length+' 枚':'');
  if(!pages.length&&!cards.length){const p=document.createElement('p');p.className='hlvnone';p.textContent='見つかりませんでした。言葉を短くするか、英語・日本語を変えて試してください。';box.append(p);return;}
  const LIM=300;let shown=0;
  if(pages.length){const h=document.createElement('h2');h.textContent='📖 読む';box.append(h);let lastCi=-1;
    pages.forEach(pg=>{if(shown>=LIM)return;if(pg.ci!==lastCi){lastCi=pg.ci;const d=document.createElement('div');d.className='srday';d.textContent=srDayName(pg.ci);box.append(d);}
      const sec=document.createElement('section');sec.className='hlvpg';const hd=document.createElement('button');hd.type='button';hd.className='hlvh';
      hd.innerHTML='<span></span><small>📖 開く</small>';hd.firstChild.textContent=pg.h;hd.addEventListener('click',()=>srGo(pg.ci,pg.p,null));sec.append(hd);
      pg.hits.forEach(x=>{if(x.bi==null||shown>=LIM)return;shown++;const b=document.createElement('button');b.type='button';b.className='hli';srSnip(b,x.text,ws,140);
        b.addEventListener('click',()=>srGo(pg.ci,pg.p,x.bi));sec.append(b);});
      box.append(sec);});}
  if(cards.length){const h=document.createElement('h2');h.textContent='🃏 カード';box.append(h);
    cards.forEach(c=>{if(shown>=LIM)return;shown++;const it=document.createElement('div');it.className='srcard';
      const top=document.createElement('div');top.className='srct';top.textContent=srDayName(c.ci)+' ・ '+c.kind;it.append(top);
      const q=document.createElement('div');q.className='srq';srSnip(q,c.q,ws,0);it.append(q);
      const a=document.createElement('div');a.className='sra';srSnip(a,c.a,ws,0);it.append(a);
      if(c.pg){const L=DECKS[c.ci].lesson||[];const p=L.findIndex(x=>x.h===c.pg);if(p>=0){const g=document.createElement('button');g.type='button';g.className='srgo';g.textContent='📖 「'+c.pg+'」を開く';g.addEventListener('click',()=>srGo(c.ci,p,null));it.append(g);}}
      box.append(it);});}
  if(shown>=LIM){const p=document.createElement('p');p.className='hlvnone';p.textContent='多すぎるので '+LIM+' 件までにしました。言葉を足して絞り込んでください。';box.append(p);}}
function srGo(ci,p,bi){jump={y:window.scrollY,list:'srch'};rd={ci,p};$('rTitle').textContent=srDayName(ci);$('rSub').textContent='① 読む';setBackLabel();
  $('srch').hidden=true;$('read').hidden=false;renderPage();try{history.pushState({jump:1},'');}catch(e){}
  if(bi!=null){const el=document.querySelector('#reader .rtext [data-bi="'+bi+'"]');if(el){el.scrollIntoView({block:'center'});el.classList.add('hlflash');setTimeout(()=>el.classList.remove('hlflash'),1600);}}}
$('srBtn').addEventListener('click',srOpen);
$('srBack').addEventListener('click',()=>{$('srch').hidden=true;$('home').hidden=false;renderHome();});
$('srQ').addEventListener('input',()=>{clearTimeout(srTimer);srTimer=setTimeout(srRender,200);});
$('srQ').addEventListener('keydown',e=>{if(e.key==='Enter'){clearTimeout(srTimer);srRender();e.target.blur();}});
$('srClear').addEventListener('click',()=>{$('srQ').value='';srRender();$('srQ').focus();});
$('srDay').addEventListener('change',e=>{srDay=e.target.value;srRender();});
$('srKinds').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;srKind=b.dataset.k;srRender();});
