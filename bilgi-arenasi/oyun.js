'use strict';
{
const $=(s,k=document)=>k.querySelector(s),$$=(s,k=document)=>[...k.querySelectorAll(s)];
const ana=$('#ana'),ara=$('#ara'),kok=document.documentElement,H='ABCD';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sayi=n=>n.toLocaleString('tr');
const oku=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}};
const yaz=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const sn=ms=>(ms/1000).toLocaleString('tr',{minimumFractionDigits:1,maximumFractionDigits:1})+' sn';
const sure=ms=>ms>=6e4?Math.floor(ms/6e4)+' dk '+sn(ms%6e4):sn(ms);
const sade=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[^a-z0-9# ]+/g,'');
const REPO='https://github.com/Junkbuildd/junkbuildd.github.io';
const ANA='#3a2fd0',GUN='#1f5f8a',KAR='#b0382a';

/* ---------- veri ---------- */
let P=[],KAT=[],RAF={},ID={},KS={};
const al=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(u+' '+r.status);return r.json()};
const depo={};
const kume=(tur,n)=>depo[tur+n]??=al(`${tur}/${n}.json`).catch(e=>{delete depo[tur+n];throw e});
const resim={};
async function kapak(p){const l=await kume('kapak',p.n);return resim[p.id]??=URL.createObjectURL(new Blob([l[p.id]],{type:'image/svg+xml'}))}
const sorular=async(p,k)=>(await kume('veri',p.n))[p.id][k];
const goz=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){goz.unobserve(e.target);resimle(e.target)}},{rootMargin:'400px'});
function resimle(im){kapak(ID[im.dataset.p]).then(u=>{im.src=u;im.style.visibility=''},()=>{const b=document.createElement('b');b.textContent=im.alt;im.replaceWith(b)})}
const resimler=k=>$$('img[data-p]',k).forEach(i=>goz.observe(i));

/* ---------- ilerleme ---------- */
const eniyi=()=>oku('ba-best',{});
const puanYaz=(k,v)=>{const b=eniyi();if(!(b[k]>=v)){b[k]=v;yaz('ba-best',b);return true}return false};
const bitti=(p,b)=>p.lv.every((_,k)=>b[p.id+':'+k]!=null);
const basladi=(p,b)=>p.lv.some((_,k)=>b[p.id+':'+k]!=null);
const hatalar=()=>oku('ba-hata',[]);

/* ---------- parçalar ---------- */
const nsoru=p=>p.lv.reduce((a,l)=>a+l[1],0);
function kart(p,b){const t=p.lv.map((_,k)=>b[p.id+':'+k]).filter(x=>x!=null),m=t.length?Math.max(...t):null;
  return `<a class="ks" href="#/paket/${p.id}"><span class="kp" style="--c:${p.c}"><img data-p="${p.id}" alt="" style="visibility:hidden">${m!=null?`<span class="pn">${m} puan</span>`:''}</span><span class="ad">${esc(p.t)}</span><small>${esc(p.s)}</small></a>`}
const resimKat=(k,s='')=>`<img src="kapak/kat/${k}.svg" alt="" ${s}>`;

/* ---------- sayfalar ---------- */
const VITRIN=['imdb-1','minecraft','breakingbad','hababam','uzay','kitap-4','queen','got','imdb-6'];
function anaSayfa(){
  const b=eniyi(),top=P.reduce((a,p)=>a+nsoru(p),0),gb=b['gun-'+bugun()+':0'];
  ana.innerHTML=`<section class="afis renk"><div class="ic"><div><h1>Sevdiğin şeyi ne kadar biliyorsun?</h1>
  <p>${P.length} konuda ${sayi(top)} soru. Her soruda saat yeniden başlar: hem bil, hem hızlı ol.</p>
  <div class="dgs"><a class="dg ak" href="#/gunun">Günün yarışması${gb!=null?` · ${gb}`:''}</a><a class="dg ci" href="#/karisik">Karışık 10 soru</a></div></div>
  <div class="duvar" aria-hidden="true">${VITRIN.filter(i=>ID[i]).map(i=>`<a tabindex="-1" href="#/paket/${i}" style="background:${ID[i].c}"><img data-p="${i}" alt="" style="visibility:hidden"></a>`).join('')}</div></div></section>
  <div class="ic"><section><div class="bas"><h2>Kategoriler</h2></div><div class="katlar">${KAT.map(k=>{const l=k.l,d=l.filter(p=>bitti(p,b)).length;return `<a href="#/${k.id}" style="--c:${k.c}" aria-label="${esc(k.ad)}, ${l.length} paket">${resimKat(k.id)}<span>${l.length} paket${d?`, ${d} tamam`:''}</span><i class="cub"><i style="width:${d/l.length*100}%"></i></i></a>`}).join('')}</div></section>
  ${KAT.map(k=>`<section class="bol"><div class="bas"><h2>${esc(k.ad)}</h2><a href="#/${k.id}">Hepsi (${k.l.length})</a></div><div class="sira">${k.l.slice(0,12).map(p=>kart(p,b)).join('')}</div></section>`).join('')}</div>`;
  resimler(ana);
}

const suz={};
function katSayfa(k){
  const b=eniyi(),f=suz[k.id]??={raf:'',sira:'',durum:'',n:48},d=k.l.filter(p=>bitti(p,b)).length,R=RAF[k.id]||[],yil=k.id==='film';
  ana.innerHTML=`<div class="kat"><section class="band renk"><div class="ic"><div><h1>${esc(k.ad)}</h1><p class="bil">${k.l.length} paket, ${sayi(k.l.reduce((a,p)=>a+nsoru(p),0))} soru${d?`. ${d} tanesini tamamladın`:''}</p>
  <div class="dgs"><a class="dg ak" href="#/karisik/${k.id}">Karışık 10 soru</a><button class="dg ci" id="rs">Rastgele paket</button></div></div>${resimKat(k.id,'class="res"')}</div></section>
  <div class="ic" style="padding-top:0"><div class="suz">${R.length?`<div class="cip" role="group" aria-label="Alt raflar"><button data-r="">Hepsi</button>${R.map(([i,a])=>`<button data-r="${i}">${esc(a)}</button>`).join('')}</div>`:''}
  <div class="sec"><select id="sr" aria-label="Sıralama"><option value="">${yil||k.id==='kitap'?'Liste sırası':'Önerilen sıra'}</option><option value="ad">Ada göre</option>${yil?'<option value="yeni">Yeniden eskiye</option><option value="eski">Eskiden yeniye</option>':''}${k.id==='kitap'?'<option value="yazar">Yazara göre</option>':''}</select>
  <select id="dr" aria-label="Durum"><option value="">Tüm paketler</option><option value="yok">Oynamadıklarım</option><option value="var">Oynadıklarım</option></select></div></div>
  <p class="say" id="say" aria-live="polite"></p><div class="izg" id="izg"></div><div class="dah" id="dah"></div></div></div>`;
  const yz=p=>p.s.replace(/^#\d+ · /,''),y=p=>+(p.s.match(/(\d{4})$/)||[0,2003])[1];
  const liste=()=>{let l=k.l.filter(p=>(!f.raf||p.r.includes(f.raf))&&(!f.durum||(f.durum==='var')===basladi(p,b)));
    if(f.sira==='ad')l.sort((a,c)=>a.t.localeCompare(c.t,'tr'));if(f.sira==='yazar')l.sort((a,c)=>yz(a).localeCompare(yz(c),'tr')||a.t.localeCompare(c.t,'tr'));
    if(f.sira==='yeni')l.sort((a,c)=>y(c)-y(a));if(f.sira==='eski')l.sort((a,c)=>y(a)-y(c));return l};
  const ciz=()=>{const l=liste();$$('[data-r]',ana).forEach(x=>x.setAttribute('aria-pressed',x.dataset.r===f.raf));$('#sr').value=f.sira;$('#dr').value=f.durum;
    $('#say').textContent=l.length===k.l.length?'':l.length+' paket';$('#say').hidden=l.length===k.l.length||!l.length;$('#rs').disabled=!l.length;
    $('#izg').innerHTML=l.slice(0,f.n).map(p=>kart(p,b)).join('');
    $('#dah').innerHTML=!l.length?'<div class="bos">Bu süzgeçte paket yok.<br><button class="dg so" id="tmz">Süzgeci temizle</button></div>':l.length>f.n?`<button class="dg so" id="dh">Daha fazla göster (${l.length-f.n})</button>`:'';
    resimler($('#izg'))};
  ana.firstChild.onclick=e=>{const r=e.target.closest('[data-r]');if(r){f.raf=r.dataset.r;f.n=48;ciz()}
    if(e.target.id==='dh'){f.n+=48;ciz()}if(e.target.id==='tmz'){Object.assign(f,{raf:'',durum:''});ciz()}
    if(e.target.id==='rs'){const l=liste(),t=l.filter(p=>!basladi(p,b)),s=t.length?t:l;git('#/paket/'+s[Math.floor(Math.random()*s.length)].id)}};
  $('#sr').onchange=e=>{f.sira=e.target.value;ciz()};$('#dr').onchange=e=>{f.durum=e.target.value;f.n=48;ciz()};
  ciz();
}

function araSayfa(q){
  const w=sade(q).split(' ').filter(Boolean),b=eniyi(),l=w.length?P.filter(p=>w.every(x=>p.ara.includes(x))):[];
  // adı aramayla başlayanlar önce
  const s0=w.join(' ');l.sort((a,c)=>sade(c.t).startsWith(s0)-sade(a.t).startsWith(s0));
  const g=KAT.map(k=>[k,l.filter(p=>p.k===k.id)]).filter(x=>x[1].length);
  ana.innerHTML=`<div class="ic"><h1 class="bs1">${l.length?`“${esc(q)}” için ${l.length} paket`:`“${esc(q)}” için paket bulunamadı`}</h1>${l.length?g.map(([k,x])=>`<section class="bol" style="margin-top:28px"><div class="bas"><h2>${esc(k.ad)}</h2></div><div class="izg">${x.slice(0,60).map(p=>kart(p,b)).join('')}</div></section>`).join(''):`<p class="say" style="margin-top:12px">Adın bir bölümünü ya da yazarı, yönetmeni, yılı dene.</p><a class="dg" href="#/">Ana sayfaya dön</a>`}</div>`;
  resimler(ana);
}

const KURAL='Doğru cevap 50 puan, hız bonusu en çok 50 puan: 3 saniyenin altında tam bonus, 20 saniyeden sonra bonus yok.';
function paketSayfa(p){
  const b=eniyi(),k=KS[p.k],yz=p.s.replace(/^#\d+ · /,''),puan=j=>b[p.id+':'+j];
  const ayni=p.k==='kitap'?k.l.filter(x=>x!==p&&x.s.replace(/^#\d+ · /,'')===yz):[],i=k.l.indexOf(p),don=[...k.l.slice(i+1),...k.l.slice(0,i)].filter(x=>!ayni.includes(x));
  ana.innerHTML=`<section class="band pkt renk"><div class="ic"><div><a class="yol" href="#/${k.id}">← ${esc(k.ad)}</a><h1>${esc(p.t)}</h1><p class="bil">${esc(p.s)}</p>
  ${p.lv.length>1?`<div class="svy">${p.lv.map((l,j)=>`<button data-b="${j}">${esc(l[0])}<small>${puan(j)!=null?`En iyi: ${puan(j)}`:l[1]+' soru'}</small></button>`).join('')}</div>`:`<div class="dgs"><button class="dg ak" data-b="0">${puan(0)!=null?'Yeniden oyna':`Başla: ${p.lv[0][1]} soru`}</button><button class="dg ci" id="pay">Paylaş</button></div>${puan(0)!=null?`<p class="kur">En iyi puanın: <b>${puan(0)} / ${p.lv[0][1]*100}</b></p>`:''}`}
  <p class="kur">${KURAL}</p></div><img class="res" data-p="${p.id}" alt="" style="visibility:hidden"></div></section>
  <div class="ic"><section><div class="bas"><h2>${ayni.length?`${esc(yz)} kitapları ve diğerleri`:'Sırada bunlar var'}</h2><a href="#/${k.id}">Hepsi (${k.l.length})</a></div><div class="sira">${[...ayni,...don].slice(0,12).map(x=>kart(x,b)).join('')}</div></section></div>`;
  resimler(ana);kume('veri',p.n).catch(()=>{});
  $$('[data-b]',ana).forEach(x=>x.onclick=()=>basla({ad:p.t,alt:p.lv.length>1?p.lv[+x.dataset.b][0]:'',c:p.c,im:p,anahtar:p.id+':'+x.dataset.b,yukle:()=>sorular(p,+x.dataset.b)},x));
  const y=$('#pay');if(y)y.onclick=()=>paylas(`${p.t} hakkında ne kadar biliyorsun? Bilgi Arenası`,y);
}

/* karışık ve günün yarışması: her soru farklı bir paketten; aynı tarih herkese aynı soruları verir */
const bugun=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function sec(l,rnd,n=10){const r=[],a=l.slice();while(r.length<n&&a.length){const p=a.splice(Math.floor(rnd()*a.length),1)[0],k=Math.floor(rnd()*p.lv.length);r.push([p,k,Math.floor(rnd()*p.lv[k][1])])}return r}
function tohum(s){let a=2166136261;for(const c of s)a=Math.imul(a^c.charCodeAt(0),16777619);return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const topla=l=>Promise.all(l.map(async([p,k,q])=>[...(await sorular(p,k))[q],p.t]));
function gunSayfa(){
  const g=bugun(),ad=new Date().toLocaleDateString('tr',{day:'numeric',month:'long',year:'numeric'}),r=tohum(g),l=KAT.flatMap(k=>sec(k.l,r,1)),b=eniyi()['gun-'+g+':0'];
  hazir({ad:'Günün yarışması',bil:ad,not:'Her kategoriden bir soru. Bugün herkes aynı 10 soruyu görür, yarın yenileri gelir.',c:GUN,kat:'gun',b,anahtar:'gun-'+g+':0',alt:ad,yukle:()=>topla(l)});
}
function karSayfa(k){hazir({ad:k?`Karışık: ${k.ad}`:'Karışık yarışma',bil:k?`${k.l.length} paketten 10 soru`:`${P.length} paketten 10 soru`,not:'Her soru başka bir paketten gelir, her oynayışta sorular değişir.',c:k?k.c:KAR,kat:k?k.id:'karisik',anahtar:'mix'+(k?'-'+k.id:'')+':0',b:eniyi()['mix'+(k?'-'+k.id:'')+':0'],yukle:()=>topla(sec(k?k.l:P,Math.random))})}
function hazir(y){
  ana.innerHTML=`<section class="band pkt renk"><div class="ic"><div><a class="yol" href="#/">← Ana sayfa</a><h1>${esc(y.ad)}</h1><p class="bil">${esc(y.bil)}</p><div class="dgs"><button class="dg ak" id="bs">${y.b!=null?'Yeniden oyna':'Başla: 10 soru'}</button><button class="dg ci" id="pay">Paylaş</button></div>
  ${y.b!=null?`<p class="kur">En iyi puanın: <b>${y.b} / 1000</b></p>`:''}<p class="kur">${esc(y.not)} ${KURAL}</p></div>${resimKat(y.kat,'class="res"')}</div></section>
  ${y.kat!=='gun'?`<div class="ic"><div class="bas"><h2>Başka bir kategoriden karıştır</h2></div><div class="katlar">${KAT.map(k=>`<a href="#/karisik/${k.id}" style="--c:${k.c}" aria-label="Karışık: ${esc(k.ad)}">${resimKat(k.id)}</a>`).join('')}</div></div>`:''}`;
  $('#bs').onclick=e=>basla(y,e.target);$('#pay').onclick=e=>paylas(`${y.ad}: 10 soru, zamana karşı. Bilgi Arenası`,e.target);
}

/* ---------- yarışma ---------- */
let O=null,t0=0,sayac=0;
async function basla(y,dg){
  const eski=dg?.textContent,yer=location.hash;if(dg){dg.disabled=true}
  let Q;try{Q=await y.yukle()}catch{if(dg){dg.disabled=false;dg.textContent='Yüklenemedi, tekrar dene';setTimeout(()=>dg.isConnected&&(dg.textContent=eski),2500)}return}
  if(location.hash!==yer)return;
  if(!O)history.pushState({oyun:1},'');
  O={y,Q,i:0,sec:[],sr:[]};document.body.classList.add('oyun');renk(y.c);soruCiz(true);
}
function soruCiz(yeni){
  const {y,Q,i}=O,q=Q[i],dn=O.sec[i]!=null;
  if(yeni){window.scrollTo(0,0);
  ana.innerHTML=`<div class="oy"><div class="oyb renk"><div class="d"><div class="r"><button id="cik" aria-label="Yarışmadan çık">✕</button><span class="s">${esc(y.ad)}${y.alt&&y.kat!=='gun'?' · '+esc(y.alt):''}</span><span class="saat" id="st" aria-hidden="true">0,0 sn</span></div>
  ${y.im?`<img data-p="${y.im.id}" alt="" style="visibility:hidden">`:''}<div class="cub"><i style="width:${i/Q.length*100}%"></i></div></div></div>
  <div class="oyg"><p class="kay">Soru ${i+1} / ${Q.length}${q[3]?' · '+esc(q[3]):''}</p><h1 class="soru" id="sb" tabindex="-1" style="outline:0">${esc(q[0])}</h1>
  <div class="sk">${q[1].map((o,k)=>`<button data-k="${k}" aria-pressed="false"><b>${H[k]}</b><span>${esc(o)}</span></button>`).join('')}</div>
  <button class="dg gz" id="nx">${i===Q.length-1?'Yarışmayı bitir':'Sonraki soru'}</button><p class="ipu gz" id="ip">Fikrini değiştirebilirsin; süre son seçtiğin ana göre sayılır.</p></div></div>`;
  $$('img[data-p]',ana).forEach(resimle);
  $('#cik').onclick=()=>history.back();$('#nx').onclick=ileri;$$('.sk button').forEach(x=>x.onclick=()=>isaretle(+x.dataset.k));
  $('#sb').focus({preventScroll:true});t0=performance.now();clearInterval(sayac);sayac=setInterval(()=>{$('#st').textContent=sn(performance.now()-t0)},100)}
  else{$$('.sk button').forEach((x,k)=>{x.classList.toggle('on',k===O.sec[i]);x.setAttribute('aria-pressed',k===O.sec[i])});$('#st').textContent=sn(O.sr[i]);$('#nx').classList.toggle('gz',!dn);$('#ip').classList.toggle('gz',!dn)}
}
function isaretle(k){const i=O.i;if(O.sec[i]===k)return;clearInterval(sayac);O.sr[i]=performance.now()-t0;O.sec[i]=k;soruCiz(false)}
function ileri(){if(O.sec[O.i]==null)return;if(O.i<O.Q.length-1){O.i++;soruCiz(true)}else sonuc()}
const puan=i=>{if(O.sec[i]!==O.Q[i][2])return 0;const t=O.sr[i]/1000;return 50+(t<=3?50:t>=20?0:Math.round(50*(20-t)/17))};
const unvan=r=>r>=.87?'Usta':r>=.67?'Uzman':r>=.47?'Meraklı':r>=.27?'Çaylak':'Yeni başlayan';
function sonuc(){
  const {y,Q,sec:S,sr}=O,ok=S.filter((a,i)=>a===Q[i][2]).length,tp=sr.reduce((a,b)=>a+b,0),pt=Q.reduce((a,_,i)=>a+puan(i),0),M=Q.length*100,hz=sr.indexOf(Math.min(...sr));
  const once=eniyi()[y.anahtar],rek=puanYaz(y.anahtar,pt)&&once!=null;O.bit=1;
  const bil=q=>hatalar().some(x=>x.p===(q[3]||y.ad)&&x.s===q[0]);
  document.body.classList.remove('oyun');window.scrollTo(0,0);baslik('Sonuç: '+y.ad);
  ana.innerHTML=`<section class="band son renk"><div class="ic"><p>${esc(y.ad)}${y.alt?' · '+esc(y.alt):''}</p><div class="p sayi">${pt} <small>/ ${M} puan</small></div><h1>${unvan(pt/M)}: ${ok} doğru, ${Q.length-ok} yanlış${rek?'. Yeni rekorun!':''}</h1>
  <div class="olc"><div><b>${ok*50}</b><span>Doğruluk puanı</span></div><div><b>${pt-ok*50}</b><span>Hız bonusu</span></div><div><b>${sure(tp)}</b><span>Toplam süre</span></div><div><b>${sn(tp/Q.length)}</b><span>Soru başına</span></div><div><b>${sn(sr[hz])}</b><span>En hızlı: ${hz+1}. soru</span></div></div>
  <div class="dgs"><button class="dg ak" id="tk">${y.anahtar.startsWith('mix')?'Yeni 10 soru':'Tekrar oyna'}</button><button class="dg ci" id="pay">Sonucu paylaş</button><button class="dg ci" id="gr">${y.im?'Pakete dön':'Bitir'}</button></div></div></section>
  <div class="ic dar"><h2>Cevapların</h2>${Q.map((q,i)=>{const g=S[i]===q[2];return `<div class="cv${g?'':' y'}"><i aria-label="${g?'Doğru':'Yanlış'}">${g?'✓':'✗'}</i><div>${q[3]?`<small>${esc(q[3])}</small>`:''}<p>${esc(q[0])}</p>${g?'':`<small>Senin cevabın: ${esc(q[1][S[i]])}</small>`}<small>Doğru cevap: <b>${esc(q[1][q[2]])}</b></small><button class="bag" data-h="${i}">${bil(q)?'Hatalı diye işaretlendi':'Bu soru hatalı'}</button></div><span class="t">${sn(sr[i])}</span></div>`}).join('')}</div>`;
  $('#tk').onclick=e=>basla(y,e.target);$('#gr').onclick=()=>history.back();
  $('#pay').onclick=e=>paylas(`Bilgi Arenası, ${y.ad}: ${pt} / ${M} puan, ${ok} doğru, ${sure(tp)}. Sen kaç yaparsın?`,e.target);
  $$('[data-h]',ana).forEach(x=>x.onclick=()=>{const q=Q[+x.dataset.h],pk=q[3]||y.ad,l=hatalar(),k=l.findIndex(z=>z.p===pk&&z.s===q[0]);if(k<0)l.push({p:pk,s:q[0],c:q[1][q[2]]});else l.splice(k,1);yaz('ba-hata',l);x.textContent=k<0?'Hatalı diye işaretlendi':'Bu soru hatalı'});
}
async function paylas(metin,dg){const u=location.href,e=dg.textContent;
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title:'Bilgi Arenası',text:metin,url:u});return}catch(x){if(x.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(metin+' '+u);dg.textContent='Kopyalandı'}catch{dg.textContent='Kopyalanamadı'}setTimeout(()=>{if(dg.isConnected)dg.textContent=e},2000)}

function ilrSayfa(){
  const b=eniyi(),t=P.filter(p=>bitti(p,b)).length,en=Object.entries(b),gn=en.filter(([k])=>k.startsWith('gun-')).length,pk=P.flatMap(p=>p.lv.map((_,k)=>b[p.id+':'+k])).filter(x=>x!=null),h=hatalar().length;
  ana.innerHTML=`<div class="ic"><h1 class="bs1">İlerlemen</h1><div class="say2"><div><b>${t}</b><span>tamamlanan paket</span></div><div><b>${sayi(pk.reduce((a,x)=>a+x,0))}</b><span>toplam en iyi puan</span></div><div><b>${gn}</b><span>günün yarışması</span></div></div>
  <div class="ilr">${KAT.map(k=>{const d=k.l.filter(p=>bitti(p,b)).length;return `<a href="#/${k.id}" style="--c:${k.c}"><span>${esc(k.ad)}</span><span class="cub"><i style="width:${d/k.l.length*100}%"></i></span><span>${d} / ${k.l.length}</span></a>`}).join('')}</div>
  <p class="say" style="margin-top:28px">Bu bilgiler yalnızca bu cihazda, bu tarayıcıda durur.</p>${h?`<a class="dg so" href="#/hatalar">Hatalı diye işaretlediğin sorular (${h})</a>`:''}</div>`;
}
function hataSayfa(){
  const l=hatalar(),m=l.map(x=>`${x.p}: ${x.s} (sitedeki cevap: ${x.c})`).join('\n');
  ana.innerHTML=`<div class="ic dar"><h1 class="bs1">Hatalı diye işaretlediğin sorular</h1>${l.length?`<p style="margin-top:10px">Bu liste kendiliğinden kimseye gitmez. GitHub hesabın varsa bildirimi açabilir, yoksa metni kopyalayabilirsin.</p><textarea readonly id="mt" aria-label="İşaretlenen sorular">${esc(m)}</textarea>
  <div class="dgs"><a class="dg" target="_blank" rel="noopener" href="${REPO}/issues/new?title=${encodeURIComponent('Bilgi Arenası: hatalı soru')}&body=${encodeURIComponent(m.slice(0,4000))}">GitHub'da bildir</a><button class="dg so" id="kp">Kopyala</button><button class="dg so" id="sl">Listeyi temizle</button></div>`:'<p class="say" style="margin-top:12px">Listen boş. Yarışma sonunda bir sorunun altındaki “Bu soru hatalı” yazısına basarak ekleyebilirsin.</p>'}</div>`;
  if(l.length){$('#kp').onclick=async e=>{try{await navigator.clipboard.writeText(m);e.target.textContent='Kopyalandı'}catch{$('#mt').select()}};$('#sl').onclick=()=>{yaz('ba-hata',[]);hataSayfa()}}
}

/* ---------- adresler ---------- */
const renk=c=>kok.style.setProperty('--rk',c||ANA);
const baslik=t=>document.title=t?t+' | Bilgi Arenası':'Bilgi Arenası';
const git=h=>{yeniGit=true;location.hash=h};
let yeniGit=false,son=null;const kaydir={};
function yon(){
  const h=location.hash||'#/',[a,...r]=h.slice(2).split('/');let x=r.join('/');try{x=decodeURIComponent(x)}catch{}
  clearInterval(sayac);O=null;document.body.classList.remove('oyun');son=h;
  const k=KS[a],p=a==='paket'&&ID[x];renk(k?k.c:p?p.c:a==='gunun'?GUN:a==='karisik'?(KS[x]?.c||KAR):ANA);
  $$('#kn a').forEach(e=>{const on=e.dataset.k===(k?a:p?p.k:'');if(on){e.setAttribute('aria-current','page');e.parentNode.scrollLeft=e.offsetLeft-e.parentNode.offsetLeft-40}else e.removeAttribute('aria-current')});
  if(a!=='ara'&&document.activeElement!==ara)ara.value='';
  if(k){katSayfa(k);baslik(k.ad)}else if(p){paketSayfa(p);baslik(p.t)}
  else if(a==='ara'&&x){araSayfa(x);baslik('Ara: '+x);if(document.activeElement!==ara)ara.value=x}
  else if(a==='gunun'){gunSayfa();baslik('Günün yarışması')}else if(a==='karisik'){karSayfa(KS[x]);baslik('Karışık yarışma')}
  else if(a==='ilerleme'){ilrSayfa();baslik('İlerlemen')}else if(a==='hatalar'){hataSayfa();baslik('İşaretlenen sorular')}
  else{anaSayfa();baslik()}
  window.scrollTo(0,yeniGit?0:kaydir[h]||0);yeniGit=false;
}
addEventListener('scroll',()=>{if(!O&&son)kaydir[son]=scrollY},{passive:true});
addEventListener('popstate',()=>{if(!P.length)return;if((location.hash||'#/')!==son||O)yon()});
addEventListener('hashchange',()=>{if(P.length&&(location.hash||'#/')!==son)yon()});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#/"]');if(a){yeniGit=true;if(a.getAttribute('href')===(location.hash||'#/')){e.preventDefault();yon()}}});
$('#atla').onclick=e=>{e.preventDefault();ana.focus()};
addEventListener('keydown',e=>{
  if(!O||O.bit||e.ctrlKey||e.metaKey||e.altKey)return;const k='1234'.indexOf(e.key)>=0&&e.key?'1234'.indexOf(e.key):'abcd'.indexOf(e.key.toLowerCase());
  if(k>=0&&k<O.Q[O.i][1].length)isaretle(k);else if(e.key==='Enter'&&O.sec[O.i]!=null&&document.activeElement?.id!=='cik'){e.preventDefault();ileri()}});
let bek=0;ara.addEventListener('input',()=>{clearTimeout(bek);bek=setTimeout(()=>{const q=ara.value.trim();if(!P.length)return;
  const h=q?'#/ara/'+encodeURIComponent(q):'#/';if(h===(location.hash||'#/'))return;yeniGit=true;
  if((location.hash||'').startsWith('#/ara/'))location.replace(h);else location.hash=h},160)});
$('.ara').onsubmit=e=>{e.preventDefault();ara.blur()};
if('scrollRestoration'in history)history.scrollRestoration='manual';

async function ac(){
  try{const d=await al('veri/liste.json');RAF=d.raf;
    P=d.p.map(([id,t,s,c,k,n,lv,r])=>({id,t,s,c,k,n,lv,r,ara:sade(`${t} ${s} ${d.kat.find(x=>x[0]===k)[1]}`)}));
    KAT=d.kat.map(([id,tek,ad,c])=>({id,tek,ad,c,l:P.filter(p=>p.k===id)}));for(const p of P)ID[p.id]=p;for(const k of KAT)KS[k.id]=k;
    const L=KAT.map(k=>`<a href="#/${k.id}" data-k="${k.id}">${esc(k.ad)}</a>`).join('');$('#kn').innerHTML=L;$('#fn').innerHTML=L+'<a href="#/gunun">Günün yarışması</a><a href="#/hatalar">Hata bildir</a>';
    if(history.state?.oyun)history.replaceState(null,'');yon();
  }catch(e){console.error(e);ana.innerHTML='<div class="ic bos">Paketler yüklenemedi. Bağlantını kontrol et.<br><button class="dg" id="yn">Yeniden dene</button></div>';$('#yn').onclick=ac}
}
ac();
}
