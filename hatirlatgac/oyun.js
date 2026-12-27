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
const ANA='#3a2fd0',GUN='#1f5f8a',KAR='#b0382a';

/* ---------- veri ---------- */
let P=[],KAT=[],RAF={},ID={},KS={};
const SURUM=new URL(document.currentScript.src).search; // index.html içindeki ?v=… ile aynı
const al=async u=>{const r=await fetch(u+SURUM);if(!r.ok)throw new Error(u+' '+r.status);return r.json()};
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

/* ---------- üyelik, sıralama, bildirim (Supabase) ---------- */
const SB='https://jexuoghhlnszhsttgugj.supabase.co',SK='sb_publishable_-ZKk-8Yw-joSnJhmg0BmNA_H513Q4_I';
let ot=oku('ba-oturum',null);
const otYaz=o=>{ot=o;if(o){yaz('ba-oturum',o)}else try{localStorage.removeItem('ba-oturum')}catch{}ustYaz()};
const ustYaz=()=>{const e=$('#hsp');e.textContent=ot?ot.ad:'Takma ad';e.href=ot?'#/ilerleme':'#/giris'};
const MSJ={ad_dolu:'Bu takma ad alınmış, başka bir tane dene.',ad_gecersiz:'Takma ad 3-20 karakter olmalı; yalnızca harf, rakam ve alt çizgi kullan.',ad_yasak:'Bu takma ad kullanılamaz.',cok_fazla:'Şu an çok fazla istek var, biraz sonra dene.',oturum_yok:'Takma adın artık kayıtlı değil, yeniden bir ad seç.'};
const mesaj=e=>MSJ[e.kod]||'Sunucuya ulaşılamadı. Bağlantını kontrol edip yeniden dene.';
async function istek(yol,govde,jt){
  const r=await fetch(SB+yol,{method:'POST',headers:{apikey:SK,'Content-Type':'application/json',...(jt?{Authorization:'Bearer '+jt}:{})},body:JSON.stringify(govde)});
  const m=await r.text();let d=null;try{d=m?JSON.parse(m):null}catch{}
  if(!r.ok){const e=new Error('istek '+r.status);e.durum=r.status;e.kod=d?.hata||(d?.message==='cok_fazla'?'cok_fazla':r.status===401?'oturum_yok':r.status===429?'cok_fazla':'');throw e}return d}
const posta=ad=>'o'+[...new TextEncoder().encode(ad.normalize('NFC').toLocaleLowerCase('tr'))].map(x=>x.toString(16).padStart(2,'0')).join('')+'@oyuncu.invalid';
let yenile=null;
async function jeton(){if(!ot)return null;if(ot.e>Date.now()+6e4)return ot.a;
  const al=(tur,g)=>istek('/auth/v1/token?grant_type='+tur,g),red=e=>e.durum>=400&&e.durum<500&&e.durum!==429;
  return yenile??=al('refresh_token',{refresh_token:ot.r}).catch(e=>{if(red(e))return al('password',{email:posta(ot.ad),password:ot.s});throw e})
    .then(d=>{jYaz(d,ot.ad,ot.s);return d.access_token},e=>{if(red(e)){otYaz(null);e.kod='oturum_yok'}throw e}).finally(()=>yenile=null)}
const jYaz=(d,ad,s)=>otYaz({a:d.access_token,r:d.refresh_token,e:Date.now()+d.expires_in*1e3,ad,s});
// Oyuncu yalnızca takma ad yazar; adın sahibini tarayıcının ürettiği ve burada sakladığı gizli anahtar belirler.
async function adAl(ad){
  const s=[...crypto.getRandomValues(new Uint8Array(24))].map(x=>x.toString(16).padStart(2,'0')).join('');
  const k=await istek('/functions/v1/arena',{is:'kayit',ad,sifre:s});
  jYaz(await istek('/auth/v1/token?grant_type=password',{email:posta(ad),password:s}),k.ad,s)}
const adForm=(id,dg)=>`<form class="adf" id="${id}"><label for="${id}a">Takma ad</label><div><input id="${id}a" required minlength="3" maxlength="20" autocomplete="off" autocapitalize="none" spellcheck="false"><button class="dg">${dg}</button></div><p class="hta" role="alert"></p></form>`;
function adBagla(id,sonra){const f=$('#'+id),d=$('.dg',f),h=$('.hta',f),m=d.textContent;
  f.onsubmit=async e=>{e.preventDefault();d.disabled=true;d.textContent='Bekle…';h.textContent='';
    try{await adAl($('input',f).value.trim())}catch(x){if(f.isConnected){h.textContent=mesaj(x);d.disabled=false;d.textContent=m}return}
    if(f.isConnected)sonra()}}
// Gönderilmemiş sonuçlar burada bekler. Takma adı olmayanların sonuçları da birikir, ad seçince hepsi sıralamaya girer.
// Aynı test ikinci kez oynanırsa ilk sonuç kalır.
const bekle=x=>{const l=oku('ba-bekleyen',[]);if(!l.some(z=>z.test===x.test))yaz('ba-bekleyen',[...l,x].slice(-200))};
async function gonderBek(){if(!ot)return;for(const x of oku('ba-bekleyen',[])){let ok=true;try{x.cvp=await istek('/functions/v1/arena',{is:'sonuc',...x},await jeton())}catch(e){ok=e.durum===400;if(!ok)throw e;x.hata=e.kod}
  if(ok)yaz('ba-bekleyen',oku('ba-bekleyen',[]).filter(z=>z.test!==x.test));sonGon[x.test]=x}}
const sonGon={};
const sirala=async(tur,deger)=>istek('/rest/v1/rpc/siralama',{p_tur:tur,...(deger?{p_deger:deger}:{})},ot?await jeton().catch(()=>null):null);
function tablo(l,n=50,cok){const t=l.filter((x,i)=>i<n||x.ben);return `<ol class="tab">${t.map(x=>`<li${x.ben?' class="ben"':''}><b>${x.sira}</b><span>${esc(x.ad)}${x.ben?' (sen)':''}</span><small>${cok?x.test_sayisi+' yarışma':sure(x.sure)}</small><strong>${sayi(x.puan)}</strong></li>`).join('')}</ol>`}
async function siraKoy(el,tur,deger,n,bos){el.innerHTML='<p class="say">Sıralama yükleniyor…</p>';
  try{const l=await sirala(tur,deger);if(el.isConnected)el.innerHTML=l.length?tablo(l,n,tur!=='test'):`<p class="say">${bos}</p>`}
  catch{if(!el.isConnected)return;el.innerHTML='<p class="say">Sıralama şu an alınamadı.</p><button class="dg so">Yeniden dene</button>';$('button',el).onclick=()=>siraKoy(el,tur,deger,n,bos)}}

/* ---------- parçalar ---------- */
const nsoru=p=>p.lv.reduce((a,l)=>a+l[1],0);
function kart(p,b,alt){const t=p.lv.map((_,k)=>b[p.id+':'+k]).filter(x=>x!=null),m=t.length?Math.max(...t):null;
  return `<a class="ks" href="#/paket/${p.id}"><span class="kp" style="--c:${p.c}"><img data-p="${p.id}" alt="" style="visibility:hidden">${m!=null?`<span class="pn">${m} puan</span>`:''}</span><span class="ad">${esc(p.t)}</span><small>${esc(alt?.[p.id]||p.s)}</small></a>`}
const resimKat=(k,s='')=>`<img src="kapak/kat/${k}.svg" alt="" ${s}>`;

// kategoride sayılan şeyin adı ve -den hâli
const BIR={film:['film','filmden'],'turk-filmi':['film','filmden'],'yabanci-dizi':['dizi','diziden'],'turk-dizisi':['dizi','diziden'],kitap:['kitap','kitaptan'],oyun:['oyun','oyundan'],animasyon:['yapım','yapımdan'],muzik:['konu','konudan'],spor:['konu','konudan'],'genel-kultur':['konu','konudan']};
const adet=k=>k.say.length+' '+BIR[k.id][0];

/* ---------- sayfalar ---------- */
// ana sayfada kayan üç sütun
const VITRIN=[['imdb-1','hababam','queen','kitap-13','shrek'],['minecraft','uzay','got','kitap-3','formula1'],['breakingbad','kitap-4','imdb-6','ezel','imdb-2']];
function anaSayfa(){
  const b=eniyi(),top=P.reduce((a,p)=>a+nsoru(p),0),gb=b['gun-'+bugun()+':0'];
  ana.innerHTML=`<section class="afis renk"><div class="ic"><div><p class="slg">Sorgaçlı izlengeç, okurgaçlı bilgeç</p><h1>İzledin, okudun. Peki aklında ne kaldı?</h1>
  <p>${P.length} konuda ${sayi(top)} soru. Her soruda saat yeniden başlar: hem hatırla, hem hızlı ol.</p>
  <div class="dgs"><a class="dg ak" href="#/gunun">Günün yarışması${gb!=null?` · ${gb}`:''}</a><a class="dg ci" href="#/karisik">Karışık 10 soru</a></div></div>
  <div class="duvar" aria-hidden="true">${VITRIN.map(v=>{const l=v.filter(i=>ID[i]);return `<div class="sut">${[...l,...l].map(i=>`<a tabindex="-1" href="#/paket/${i}" style="background:${ID[i].c}"><img data-p="${i}" alt="" style="visibility:hidden"></a>`).join('')}</div>`}).join('')}</div></div></section>
  <div class="ic"><section><div class="bas"><h2>Kategoriler</h2></div><div class="katlar">${KAT.map(k=>{const l=k.say,d=l.filter(p=>bitti(p,b)).length;return `<a href="#/${k.id}" style="--c:${k.c}" aria-label="${esc(k.ad)}, ${adet(k)}">${resimKat(k.id)}<span>${adet(k)}${d?`, ${d} tamam`:''}</span><i class="cub"><i style="width:${d/l.length*100}%"></i></i></a>`}).join('')}</div></section>
  ${KAT.map(k=>`<section class="bol"><div class="bas"><h2>${esc(k.ad)}</h2><a href="#/${k.id}">Hepsi (${k.say.length})</a></div><div class="sira">${k.l.slice(0,12).map(p=>kart(p,b,k.alt)).join('')}</div></section>`).join('')}</div>`;
  $$('.duvar img',ana).forEach(resimle);
  $$('.sira',ana).forEach(resimler);
}

const suz={};
function katSayfa(k){
  const b=eniyi(),f=suz[k.id]??={raf:'',sira:'',durum:'',n:48},d=k.say.filter(p=>bitti(p,b)).length,R=RAF[k.id]||[],yil=k.id==='film';
  ana.innerHTML=`<div class="kat"><section class="band renk"><div class="ic"><div><h1>${esc(k.ad)}</h1><p class="bil">${adet(k)}, ${sayi(k.l.reduce((a,p)=>a+nsoru(p),0))} soru${d?`. ${d} tanesini tamamladın`:''}</p>
  <div class="dgs"><a class="dg ak" href="#/karisik/${k.id}">Karışık 10 soru</a><button class="dg ci" id="rs">Rastgele ${BIR[k.id][0]}</button></div></div>${resimKat(k.id,'class="res"')}</div></section>
  <div class="ic" style="padding-top:0"><div class="suz">${R.length?`<div class="cip" role="group" aria-label="Alt raflar"><button data-r="">Hepsi</button>${R.map(([i,a])=>`<button data-r="${i}">${esc(a)}</button>`).join('')}</div>`:''}
  <div class="sec"><select id="sr" aria-label="Sıralama"><option value="">${yil||k.id==='kitap'?'Liste sırası':'Önerilen sıra'}</option><option value="ad">Ada göre</option>${yil?'<option value="yeni">Yeniden eskiye</option><option value="eski">Eskiden yeniye</option>':''}${k.id==='kitap'?'<option value="yazar">Yazara göre</option>':''}</select>
  <select id="dr" aria-label="Durum"><option value="">Hepsi</option><option value="yok">Oynamadıklarım</option><option value="var">Oynadıklarım</option></select></div></div>
  <p class="say" id="say" aria-live="polite"></p><div class="izg" id="izg"></div><div class="dah" id="dah"></div></div></div>`;
  const yz=p=>p.s.replace(/^#\d+ · /,''),y=p=>+(p.s.match(/(\d{4})$/)||[0,2003])[1];
  const liste=()=>{let l=k.l.filter(p=>(!f.raf||p.r.includes(f.raf))&&(!f.durum||(f.durum==='var')===basladi(p,b)));
    if(f.sira==='ad')l.sort((a,c)=>a.t.localeCompare(c.t,'tr'));if(f.sira==='yazar')l.sort((a,c)=>yz(a).localeCompare(yz(c),'tr')||a.t.localeCompare(c.t,'tr'));
    if(f.sira==='yeni')l.sort((a,c)=>y(c)-y(a));if(f.sira==='eski')l.sort((a,c)=>y(a)-y(c));return l};
  const ciz=()=>{const l=liste();$$('[data-r]',ana).forEach(x=>x.setAttribute('aria-pressed',x.dataset.r===f.raf));$('#sr').value=f.sira;$('#dr').value=f.durum;
    $('#say').textContent=l.length===k.l.length?'':l.length+' '+BIR[k.id][0];$('#say').hidden=l.length===k.l.length||!l.length;$('#rs').disabled=!l.length;
    $('#izg').innerHTML=l.slice(0,f.n).map(p=>kart(p,b,k.alt)).join('');
    $('#dah').innerHTML=!l.length?'<div class="bos">Bu seçimde bir şey yok.<br><button class="dg so" id="tmz">Süzgeci temizle</button></div>':l.length>f.n?`<button class="dg so" id="dh">Daha fazla göster (${l.length-f.n})</button>`:'';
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
  ana.innerHTML=`<div class="ic"><h1 class="bs1">${l.length?`“${esc(q)}” için ${l.length} sonuç`:`“${esc(q)}” için bir şey bulunamadı`}</h1>${l.length?g.map(([k,x])=>`<section class="bol" style="margin-top:28px"><div class="bas"><h2>${esc(k.ad)}</h2></div><div class="izg">${x.slice(0,60).map(p=>kart(p,b)).join('')}</div></section>`).join(''):`<p class="say" style="margin-top:12px">Adın bir bölümünü ya da yazarı, yönetmeni, yılı dene.</p><a class="dg" href="#/">Ana sayfaya dön</a>`}</div>`;
  resimler(ana);
}

const KURAL='Doğru cevap 50 puan, hız bonusu en çok 50 puan: 3 saniyenin altında tam bonus, 20 saniyeden sonra bonus yok.';
function paketSayfa(p){
  const b=eniyi(),k=KS[p.k],yz=p.s.replace(/^#\d+ · /,''),puan=j=>b[p.id+':'+j];
  const ayni=p.k==='kitap'?k.l.filter(x=>x!==p&&x.s.replace(/^#\d+ · /,'')===yz):[],i=k.l.indexOf(p),don=[...k.l.slice(i+1),...k.l.slice(0,i)].filter(x=>!ayni.includes(x));
  ana.innerHTML=`<section class="band pkt renk"><div class="ic"><div><a class="yol" href="#/${k.id}">← ${esc(k.ad)}</a><h1>${esc(p.t)}</h1><p class="bil">${esc(p.s)}</p>
  ${p.lv.length>1?`<div class="svy">${p.lv.map((l,j)=>`<button data-b="${j}">${esc(l[0])}<small>${puan(j)!=null?`En iyi: ${puan(j)}`:l[1]+' soru'}</small></button>`).join('')}</div>`:`<div class="dgs"><button class="dg ak" data-b="0">${puan(0)!=null?'Yeniden oyna':`Başla: ${p.lv[0][1]} soru`}</button><button class="dg ci" id="pay">Paylaş</button></div>${puan(0)!=null?`<p class="kur">En iyi puanın: <b>${puan(0)} / ${p.lv[0][1]*100}</b></p>`:''}`}
  <p class="kur">${KURAL}</p></div><img class="res" data-p="${p.id}" alt="" style="visibility:hidden"></div></section>
  <div class="ic"><section class="dar"><div class="bas"><h2>En iyiler</h2><a href="#/siralama">Genel sıralama</a></div>${p.lv.length>1?`<div class="cip" style="margin-bottom:14px">${p.lv.map((l,j)=>`<button data-s="${j}">${esc(l[0])}</button>`).join('')}</div>`:''}<div id="eni"></div></section><section class="bol"><div class="bas"><h2>${ayni.length?`${esc(yz)} kitapları ve diğerleri`:'Sırada bunlar var'}</h2><a href="#/${k.id}">Hepsi (${k.say.length})</a></div><div class="sira">${[...ayni,...don].slice(0,12).map(x=>kart(x,b)).join('')}</div></section></div>`;
  resimler(ana);kume('veri',p.n).catch(()=>{});
  $$('[data-b]',ana).forEach(x=>x.onclick=()=>basla({ad:p.t,alt:p.lv.length>1?p.lv[+x.dataset.b][0]:'',c:p.c,im:p,anahtar:p.id+':'+x.dataset.b,yukle:()=>sorular(p,+x.dataset.b)},x));
  const eni=j=>{$$('[data-s]',ana).forEach(x=>x.setAttribute('aria-pressed',+x.dataset.s===j));siraKoy($('#eni'),'test',p.id+':'+j,10,'Bu testte henüz kimse sıralamaya girmedi. İlk sen ol.')};
  $$('[data-s]',ana).forEach(x=>x.onclick=()=>eni(+x.dataset.s));eni(0);
  const y=$('#pay');if(y)y.onclick=()=>paylas(`${p.t} aklında ne kadar kalmış? Hatırlatgaç`,y);
}

/* karışık ve günün yarışması: her soru farklı bir paketten; aynı tarih herkese aynı soruları verir */
const bugun=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'});
function sec(l,rnd,n=10){const r=[],a=l.slice();while(r.length<n&&a.length){const p=a.splice(Math.floor(rnd()*a.length),1)[0],k=Math.floor(rnd()*p.lv.length);r.push([p,k,Math.floor(rnd()*p.lv[k][1])])}return r}
function tohum(s){let a=2166136261;for(const c of s)a=Math.imul(a^c.charCodeAt(0),16777619);return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const topla=l=>Promise.all(l.map(async([p,k,q])=>[...(await sorular(p,k))[q],p.t,p.id]));
function gunSayfa(){
  const g=bugun(),ad=new Date().toLocaleDateString('tr',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Istanbul'}),r=tohum(g),l=KAT.flatMap(k=>sec(P.filter(p=>p.k===k.id),r,1)),b=eniyi()['gun-'+g+':0'];
  hazir({ad:'Günün yarışması',bil:ad,not:'Her kategoriden bir soru. Bugün herkes aynı 10 soruyu görür, yarın yenileri gelir.',c:GUN,kat:'gun',b,anahtar:'gun-'+g+':0',alt:ad,yukle:()=>topla(l)});
}
function karSayfa(k){hazir({ad:k?`Karışık: ${k.ad}`:'Karışık yarışma',bil:k?`${k.say.length} ${BIR[k.id][1]} 10 soru`:`${P.length} konudan 10 soru`,not:'Her soru başka bir konudan gelir, her oynayışta sorular değişir. Karışık yarışma sıralamaya girmez.',c:k?k.c:KAR,kat:k?k.id:'karisik',anahtar:'mix'+(k?'-'+k.id:'')+':0',b:eniyi()['mix'+(k?'-'+k.id:'')+':0'],yukle:()=>topla(sec(k?k.l:P,Math.random))})}
function hazir(y){
  ana.innerHTML=`<section class="band pkt renk"><div class="ic"><div><a class="yol" href="#/">← Ana sayfa</a><h1>${esc(y.ad)}</h1><p class="bil">${esc(y.bil)}</p><div class="dgs"><button class="dg ak" id="bs">${y.b!=null?'Yeniden oyna':'Başla: 10 soru'}</button><button class="dg ci" id="pay">Paylaş</button></div>
  ${y.b!=null?`<p class="kur">En iyi puanın: <b>${y.b} / 1000</b></p>`:''}<p class="kur">${esc(y.not)} ${KURAL}</p></div>${resimKat(y.kat,'class="res"')}</div></section>
  ${y.kat==='gun'?'<div class="ic dar"><div class="bas"><h2>Bugünün sıralaması</h2><a href="#/siralama">Genel sıralama</a></div><div id="eni"></div></div>':`<div class="ic"><div class="bas"><h2>Başka bir kategoriden karıştır</h2></div><div class="katlar">${KAT.map(k=>`<a href="#/karisik/${k.id}" style="--c:${k.c}" aria-label="Karışık: ${esc(k.ad)}">${resimKat(k.id)}</a>`).join('')}</div></div>`}`;
  if(y.kat==='gun')siraKoy($('#eni'),'test',y.anahtar,50,'Bugün henüz kimse oynamadı. İlk sen ol.');
  $('#bs').onclick=e=>basla(y,e.target);$('#pay').onclick=e=>paylas(`${y.ad}: 10 soru, zamana karşı. Hatırlatgaç`,e.target);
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
  const bl=oku('ba-bildirim',[]),pk=q=>q[4]||y.anahtar.split(':')[0],bil=q=>bl.includes(pk(q)+'|'+q[0]);
  document.body.classList.remove('oyun');window.scrollTo(0,0);baslik('Sonuç: '+y.ad);
  ana.innerHTML=`<section class="band son renk"><div class="ic"><p>${esc(y.ad)}${y.alt?' · '+esc(y.alt):''}</p><div class="p sayi">${pt} <small>/ ${M} puan</small></div><h1>${unvan(pt/M)}: ${ok} doğru, ${Q.length-ok} yanlış${rek?'. Yeni rekorun!':''}</h1>
  <div class="olc"><div><b>${ok*50}</b><span>Doğruluk puanı</span></div><div><b>${pt-ok*50}</b><span>Hız bonusu</span></div><div><b>${sure(tp)}</b><span>Toplam süre</span></div><div><b>${sn(tp/Q.length)}</b><span>Soru başına</span></div><div><b>${sn(sr[hz])}</b><span>En hızlı: ${hz+1}. soru</span></div></div>
  <p class="srm" id="srm" aria-live="polite"></p><div class="dgs"><button class="dg ak" id="tk">${y.anahtar.startsWith('mix')?'Yeni 10 soru':'Tekrar oyna'}</button><button class="dg ci" id="pay">Sonucu paylaş</button><button class="dg ci" id="gr">${y.im?'Geri dön':'Bitir'}</button></div></div></section>
  <div class="ic dar"><h2>Cevapların</h2><p class="say" style="margin:8px 0 0">Bir soru yanlış geldiyse yanındaki bayrağa bas, doğrusunu yaz.</p>${Q.map((q,i)=>{const g=S[i]===q[2];return `<div class="cv${g?'':' y'}"><i aria-label="${g?'Doğru':'Yanlış'}">${g?'✓':'✗'}</i><div>${q[3]?`<small>${esc(q[3])}</small>`:''}<p>${esc(q[0])}</p>${g?'':`<small>Senin cevabın: ${esc(q[1][S[i]])}</small>`}<small>Doğru cevap: <b>${esc(q[1][q[2]])}</b></small><div id="bf${i}"></div></div><div class="sag"><span class="t">${sn(sr[i])}</span><button class="byr" data-h="${i}" ${bil(q)?'disabled title="Bildirildi" aria-label="Bildirildi"':'title="Hatalı soru bildir" aria-label="Hatalı soru bildir" aria-expanded="false"'}>${BYR}</button></div></div>`}).join('')}</div>`;
  $('#tk').onclick=e=>basla(y,e.target);$('#gr').onclick=()=>history.back();
  $('#pay').onclick=()=>kartGoster(()=>sonucKarti({ad:y.ad,alt:y.alt,c:y.c,resim:()=>y.im?kapak(y.im).then(resimYukle):resimYukle(`kapak/kat/${y.kat}.svg`),pt,M,ok:Q.map((q,i)=>S[i]===q[2]),dogru:ok,sure:tp,sira:y.sira}),`Hatırlatgaç, ${y.ad}: ${pt} / ${M} puan, ${ok} doğru, ${sure(tp)}. Sen kaç yaparsın?`,'hatirlatgac-sonuc.png');
  $$('[data-h]',ana).forEach(x=>x.onclick=()=>bildirForm(x,Q[+x.dataset.h],pk(Q[+x.dataset.h])));
  siraDurum(y,{test:y.anahtar,cevap:S.slice(),sure:sr.map(Math.round)});
}
const BYR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4M5 4h12.5l-2.8 4.5 2.8 4.5H5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function bildirForm(dg,q,pk){
  const i=dg.dataset.h,k=$('#bf'+i);if(k.firstChild){k.innerHTML='';dg.setAttribute('aria-expanded','false');return}
  dg.setAttribute('aria-expanded','true');
  k.innerHTML=`<form class="bfr"><label for="ba${i}">Neresi hatalı, doğrusu ne olmalı?</label><textarea id="ba${i}" required minlength="5" maxlength="600" placeholder="Örnek: Doğru cevap 1984 olmalı, çünkü…"></textarea><p class="hta" role="alert"></p><div class="dgs"><button class="dg">Gönder</button><button type="button" class="dg so">Vazgeç</button></div></form>`;
  const f=k.firstChild,t=$('textarea',f),[g,v]=$$('button',f);t.focus();v.onclick=()=>{k.innerHTML='';dg.setAttribute('aria-expanded','false');dg.focus()};
  f.onsubmit=async e=>{e.preventDefault();const m=t.value.trim();if(m.length<5){$('.hta',f).textContent='Biraz daha açıkla.';return}g.disabled=true;g.textContent='Gönderiliyor…';
    try{await istek('/rest/v1/rpc/bildir',{p_paket:pk,p_soru:q[0],p_cevap:q[1][q[2]],p_aciklama:m},ot?await jeton().catch(()=>null):null);
      yaz('ba-bildirim',[...oku('ba-bildirim',[]),pk+'|'+q[0]].slice(-500));k.innerHTML='<p class="tsk">Bildirimin ulaştı, teşekkürler.</p>';dg.disabled=true;dg.title='Bildirildi';dg.setAttribute('aria-label','Bildirildi')}
    catch(x){$('.hta',f).textContent=mesaj(x);g.disabled=false;g.textContent='Gönder'}}}
async function siraDurum(y,x){
  const e=$('#srm');if(x.test.startsWith('mix')){e.textContent='Karışık yarışma sıralamaya girmez.';return}
  bekle(x);if(!ot){const n=oku('ba-bekleyen',[]).length;e.innerHTML=(n>1?`Bekleyen ${n} sonucunla sıralamaya girmek için bir takma ad yaz.`:'Sıralamaya girmek için bir takma ad yaz.')+adForm('af','Sıralamaya gir');adBagla('af',()=>siraDurum(y,x));return}
  e.textContent='Sonuç sıralamaya gönderiliyor…';
  try{await gonderBek();const g=sonGon[x.test];if(g?.hata){e.textContent=g.hata==='gun_gecti'?'Bu günün yarışması kapandı, sonuç sıralamaya girmedi.':g.hata==='cok_hizli'?'Cevaplar çok hızlı geldiği için sonuç sıralamaya girmedi.':'Bu sonuç sıralamaya alınamadı.';return}
    const l=await sirala('test',x.test),b=l.find(z=>z.ben);if(b&&g?.cvp?.ilk)y.sira=b.sira;else y.sira=0;if(b&&e.isConnected)e.innerHTML=g?.cvp?.ilk?`Sıralamada <b>${b.sira}. sıradasın</b>.`:`Sıralamada ilk oynayışın sayılır: <b>${b.puan} puan, ${b.sira}. sıra</b>.`}
  catch(h){if(e.isConnected)e.textContent=h.kod==='oturum_yok'?MSJ.oturum_yok:'Sonuç şu an gönderilemedi; bağlantı gelince kendiliğinden gönderilir.'}}
async function paylas(metin,dg){const u=adres(),e=dg.textContent;
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title:'Hatırlatgaç',text:metin,url:u});return}catch(x){if(x.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(metin+' '+u);dg.textContent='Kopyalandı'}catch{dg.textContent='Kopyalanamadı'}setTimeout(()=>{if(dg.isConnected)dg.textContent=e},2000)}

/* ---------- paylaşım kartı: oyuncunun tarayıcısında çizilir, hiçbir sunucuya gitmez ---------- */
const GEN=1080,YUK=1350;
const resimYukle=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
const adres=()=>location.origin+location.pathname+location.hash;
async function tuval(){
  await Promise.all(['900 90px Archivo','800 40px Archivo','600 34px Inter'].map(f=>document.fonts.load(f,'Aığşç0'))).catch(()=>{});
  const cv=document.createElement('canvas');cv.width=GEN;cv.height=YUK;const x=cv.getContext('2d');x.textBaseline='alphabetic';return[cv,x]}
// metni verilen genişliğe sığdırarak yazar, kullanılan genişliği döndürür
function ya(x,m,sol,y,b,{k=900,f='Archivo',r='#15161b',en=920,h='left'}={}){m=String(m);do{x.font=`${k} ${b}px ${f}, sans-serif`;if(x.measureText(m).width<=en)break;b-=2}while(b>22);
  x.fillStyle=r;x.textAlign=h;x.fillText(m,sol,y);return x.measureText(m).width}
const kutu=(x,a,b,w,h,r,c)=>{x.beginPath();x.roundRect(a,b,w,h,r);x.fillStyle=c;x.fill()};
function sigdir(x,i,a,b,w,h){const iw=i.naturalWidth||800,ih=i.naturalHeight||500,o=Math.min(w/iw,h/ih);x.drawImage(i,a+(w-iw*o)/2,b+(h-ih*o)/2,iw*o,ih*o)}
function altlik(x,soru){
  x.fillStyle='#e3e4ec';x.fillRect(80,1212,920,3);
  kutu(x,80,1242,64,64,15,ANA);x.strokeStyle='#fff';x.lineWidth=6;x.lineCap='round';x.beginPath();x.arc(112,1276,18,0,7);x.moveTo(112,1276);x.lineTo(112,1264);x.moveTo(107,1249);x.lineTo(117,1249);x.stroke();
  ya(x,'Hatırlatgaç',162,1272,38);ya(x,(location.host+location.pathname).replace(/\/(index\.html)?$/,''),162,1304,25,{k:500,f:'Inter',r:'#5a5d69',en:520});
  ya(x,soru,1000,1287,33,{k:800,r:ANA,h:'right',en:330})}
function sayilar(x,l,y){const w=920/l.length;l.forEach(([a,b],i)=>{ya(x,a,80+i*w,y,50,{k:850,en:w-24});ya(x,b,80+i*w,y+42,28,{k:500,f:'Inter',r:'#5a5d69',en:w-24})})}

async function sonucKarti({ad,alt,c,resim,pt,M,ok,dogru,sure:sr,sira}){
  const [cv,x]=await tuval();x.fillStyle=c;x.fillRect(0,0,GEN,YUK);
  const i=await resim().catch(()=>null);if(i)sigdir(x,i,100,56,880,440);else ya(x,ad,540,300,96,{r:'#fff',h:'center'});
  kutu(x,0,552,GEN,900,[56,56,0,0],'#fff');
  ya(x,ad+(alt?' · '+alt:''),80,640,42,{k:800,en:920});
  const w=ya(x,pt,72,834,210,{r:c,en:560});ya(x,`/ ${M} puan`,96+w,834,48,{k:700,r:'#5a5d69',en:380});
  ya(x,`${unvan(pt/M)}: ${dogru} doğru, ${ok.length-dogru} yanlış`,80,910,46,{k:850});
  const n=ok.length,b=(920-(n-1)*12)/n;ok.forEach((d,j)=>{const a=80+j*(b+12),bh=Math.min(b,80);kutu(x,a,946,b,bh,16,d?'#0a7d4f':'#d9dae3');x.strokeStyle=d?'#fff':'#6d707c';x.lineWidth=8;x.lineCap='round';x.lineJoin='round';
    const mx=a+b/2,my=946+bh/2,q=bh*.2;x.beginPath();if(d){x.moveTo(mx-q*1.1,my);x.lineTo(mx-q*.2,my+q*.85);x.lineTo(mx+q*1.2,my-q*.85)}else{x.moveTo(mx-q*.8,my-q*.8);x.lineTo(mx+q*.8,my+q*.8);x.moveTo(mx+q*.8,my-q*.8);x.lineTo(mx-q*.8,my+q*.8)}x.stroke()});
  sayilar(x,[[sure(sr),'toplam süre'],[sn(sr/n),'soru başına'],...(ot?[[ot.ad,sira?`${sira}. sırada`:'takma ad']]:[])],1108);
  altlik(x,'Sen kaç yaparsın?');return cv}

// Takma adı olanın puanı sıralamadakiyle aynı kaynaktan gelir (her testin ilk sonucu); adı olmayanınki cihazdan.
async function puanlarim(){if(ot){const h=await istek('/rest/v1/rpc/hesabim',{},await jeton());if(h&&Object.keys(h.sonuclar).length)return h.sonuclar}return eniyi()}
const toplam=b=>Object.entries(b).reduce((a,[k,v])=>a+(k.startsWith('mix')?0:v),0);

async function toplamKarti(b,sira){
  const [cv,x]=await tuval(),oy=P.filter(p=>basladi(p,b)),en=p=>Math.max(...p.lv.map((_,k)=>b[p.id+':'+k]??-1));
  const tp=toplam(b),ks=Object.keys(b),gn=ks.filter(k=>k.startsWith('gun-')).length,ts=ks.filter(k=>!/^(gun|mix)-?/.test(k)).length;
  x.fillStyle=ANA;x.fillRect(0,0,GEN,YUK);
  // duvarda önce en yüksek puan aldığı testlerin kapakları
  const l=oy.slice().sort((a,c)=>en(c)-en(a)).slice(0,12);for(const i of VITRIN.flat())if(l.length<12&&ID[i]&&!l.includes(ID[i]))l.push(ID[i]);
  const im=await Promise.all(l.map(p=>kapak(p).then(resimYukle).catch(()=>null)));
  x.save();x.translate(540,250);x.rotate(-.12);const sr=[5,6,1,2,9,10,4,7,0,3,8,11];
  for(let j=0;j<12;j++){const p=l[sr[j]===undefined?j:sr.indexOf(j)],i=im[l.indexOf(p)],a=-650+(j%4)*328,y=-330+Math.floor(j/4)*216;kutu(x,a,y,312,200,22,p.c);if(i)sigdir(x,i,a+26,y+18,260,164)}
  x.restore();kutu(x,0,520,GEN,900,[56,56,0,0],'#fff');
  ya(x,ot?ot.ad:'Aklımda bu kadar kalmış',80,614,54,{k:850,en:920});
  const w=ya(x,sayi(tp),72,800,190,{r:ANA,en:700});ya(x,'puan',92+w,800,52,{k:700,r:'#5a5d69',en:200});
  sayilar(x,[[ts,'test'],[gn,'günün yarışması'],...(sira?[[sira+'.','tüm zamanlar sırası']]:[])],880);
  const kt=KAT.map(k=>[k,k.say.filter(p=>bitti(p,b)).length]).filter(z=>z[1]).sort((a,c)=>c[1]-a[1]).slice(0,4),mx=Math.max(1,...kt.map(z=>z[1]));
  kt.forEach(([k,d],j)=>{const y=984+j*54;ya(x,k.ad,80,y+27,30,{k:600,f:'Inter',en:290});kutu(x,390,y+4,500,28,14,'#ececf2');kutu(x,390,y+4,Math.max(28,500*d/mx),28,14,k.c);ya(x,d+' '+BIR[k.id][0],1000,y+27,28,{k:700,f:'Inter',h:'right',en:104})});
  altlik(x,'Sende kaç puan var?');return cv}

async function kartGoster(yap,metin,dosya){
  const d=document.createElement('dialog');d.className='krt';d.setAttribute('aria-label','Paylaşım kartı');
  d.innerHTML='<div class="kri"><p class="say">Kart hazırlanıyor…</p></div><div class="dgs"></div><button class="kpt" aria-label="Kapat">✕</button>';document.body.append(d);d.showModal();
  let u='';const kapa=()=>d.close();d.onclose=()=>{if(u)URL.revokeObjectURL(u);removeEventListener('hashchange',kapa);d.remove()};addEventListener('hashchange',kapa);
  $('.kpt',d).onclick=kapa;d.onclick=e=>{if(e.target===d)kapa()};
  let bl;try{const cv=await yap();bl=await new Promise(ok=>cv.toBlob(ok,'image/png'));if(!bl)throw 0;if(typeof metin==='function')metin=metin()}catch(e){console.error(e);$('.kri',d).innerHTML='<p class="say">Kart hazırlanamadı. Bağlantını kontrol edip yeniden dene.</p>';return}
  if(!d.isConnected)return;u=URL.createObjectURL(bl);$('.kri',d).innerHTML=`<img src="${u}" alt="${esc(metin)}">`;
  const f=new File([bl],dosya,{type:'image/png'}),tl=adres(),k=$('.dgs',d),ek=(ad,s,is)=>{const b=document.createElement('button');b.className='dg '+s;b.textContent=ad;b.onclick=()=>is(b);k.append(b)};
  const bil=(b,m)=>{const e=b.dataset.e??=b.textContent;b.textContent=m;setTimeout(()=>b.textContent=e,2000)};
  let ilk='';const dos=navigator.canShare?.({files:[f]});
  if(dos)ek('Paylaş',ilk,async b=>{try{await navigator.share({files:[f],text:metin+' '+tl})}catch(e){if(e.name!=='AbortError')bil(b,'Paylaşılamadı')}}),ilk='so';
  ek('Resmi indir',ilk,b=>{const a=document.createElement('a');a.href=u;a.download=dosya;a.click();bil(b,'İndirildi')});
  if(!dos&&window.ClipboardItem)ek('Resmi kopyala','so',async b=>{try{await navigator.clipboard.write([new ClipboardItem({'image/png':bl})]);bil(b,'Kopyalandı')}catch{bil(b,'Kopyalanamadı')}});
  ek('Yazıyı ve linki kopyala','so',async b=>{try{await navigator.clipboard.writeText(metin+' '+tl);bil(b,'Kopyalandı')}catch{bil(b,'Kopyalanamadı')}});
  $('button',k).focus()}
function toplamPaylas(){let tp=0;
  kartGoster(async()=>{const[b,l]=await Promise.all([puanlarim(),ot?sirala('genel'):[]]);tp=toplam(b);return toplamKarti(b,l.find(z=>z.ben)?.sira||0)},()=>`Hatırlatgaç'ta ${sayi(tp)} puan topladım. Sen ne kadar hatırlıyorsun?`,'hatirlatgac-toplam.png')}

function ilrSayfa(){
  const b=eniyi(),t=P.filter(p=>bitti(p,b)).length,en=Object.entries(b),gn=en.filter(([k])=>k.startsWith('gun-')).length,pk=P.flatMap(p=>p.lv.map((_,k)=>b[p.id+':'+k])).filter(x=>x!=null);
  ana.innerHTML=`<div class="ic"><h1 class="bs1">${ot?esc(ot.ad):'İlerlemen'}</h1><div class="say2"><div><b>${t}</b><span>tamamlanan test</span></div><div><b id="tpn">${ot?'…':sayi(toplam(b))}</b><span>${ot?'sıralama puanı':'toplam puan'}</span></div><div><b>${gn}</b><span>günün yarışması</span></div></div>${pk.length?'<button class="dg" id="tpl" style="margin:-10px 0 30px">Toplam puanımı paylaş</button>':''}
  <div class="ilr">${KAT.map(k=>{const d=k.say.filter(p=>bitti(p,b)).length;return `<a href="#/${k.id}" style="--c:${k.c}"><span>${esc(k.ad)}</span><span class="cub"><i style="width:${d/k.say.length*100}%"></i></span><span>${d} / ${k.say.length}</span></a>`}).join('')}</div>
  ${ot?`<div class="hsb"><p class="say">Sıralamada her yarışmanın ilk sonucu sayılır. Testlerin üstünde en iyi puanın yazar, tekrar oynayınca o değişir ama sıralama puanın değişmez. Takma adın bu tarayıcıya bağlıdır; tarayıcı verilerini silersen ona geri dönemezsin.</p><div class="dgs"><a class="dg" href="#/siralama">Sıralamayı gör</a><button class="dg so" id="sil">Takma adımı sil</button></div><p class="hta" id="hs" role="alert"></p></div>`:`<div class="hsb"><p class="say">Bu bilgiler yalnızca bu tarayıcıda duruyor. Takma ad seçersen yeni sonuçların sıralamaya girer.</p><a class="dg" href="#/giris">Takma ad seç</a></div>`}</div>`;
  if(pk.length)$('#tpl').onclick=toplamPaylas;
  if(ot){const e=$('#tpn');sirala('genel').then(l=>e.textContent=sayi(l.find(z=>z.ben)?.puan||0),()=>e.textContent='–')}
  if(ot){
    const d=$('#sil');let em=0;d.onclick=async()=>{if(!em){em=1;d.textContent='Evet, kalıcı olarak sil';$('#hs').textContent='Takma adın, sıralamadaki sonuçların ve bu cihazdaki bütün puanların silinir, geri alınamaz.';return}d.disabled=true;
      try{await istek('/functions/v1/arena',{is:'sil'},await jeton());yaz('ba-bekleyen',[]);yaz('ba-best',{});otYaz(null);ilrSayfa()}catch(e){d.disabled=false;$('#hs').textContent=mesaj(e)}}}
}
function girSayfa(){
  if(ot){git('#/ilerleme');return}
  ana.innerHTML=`<div class="ic gir"><h1 class="bs1">Takma ad seç</h1><p class="say">Sıralamada bu adla görünürsün, başka bir şey sormuyoruz.</p>${adForm('af','Tamam')}
  <p class="say">Adın herkese görünür, gerçek adını yazma. Takma ad bu tarayıcıya bağlı kalır. Onu ve sonuçlarını istediğin an silebilirsin.</p></div>`;
  adBagla('af',()=>{gonderBek().catch(()=>{});git('#/siralama')});
}
function sirSayfa(x){
  const S=[['hafta','Bu hafta'],['genel','Tüm zamanlar'],['gun','Bugün'],...KAT.map(k=>[k.id,k.ad])],a=S.some(z=>z[0]===x)?x:'hafta';
  ana.innerHTML=`<div class="ic dar"><h1 class="bs1">Sıralama</h1><p class="say" style="margin:8px 0 18px">Her yarışmada ilk sonucun sayılır. Eşit puanda süresi kısa olan üstte.</p><nav class="cip" aria-label="Sıralama türü">${S.map(([i,t])=>`<a href="#/siralama/${i}" ${i===a?'aria-current="page"':''}>${esc(t)}</a>`).join('')}</nav><div id="eni" style="margin-top:20px"></div><div class="hsb dgs">${ot?'':'<a class="dg" href="#/giris">Takma ad seç</a>'}${P.some(p=>basladi(p,eniyi()))?'<button class="dg so" id="tpl">Toplam puanımı paylaş</button>':''}</div></div>`;
  const tl=$('#tpl');if(tl)tl.onclick=toplamPaylas;
  const c=$('.cip [aria-current]');c.parentNode.scrollLeft=c.offsetLeft-c.parentNode.offsetLeft-40;
  siraKoy($('#eni'),a==='gun'?'test':a==='hafta'||a==='genel'?a:'kat',a==='gun'?'gun-'+bugun()+':0':a==='hafta'||a==='genel'?'':a,50,'Burada henüz kimse yok. İlk sen ol.');
}

/* ---------- adresler ---------- */
const renk=c=>kok.style.setProperty('--rk',c||ANA);
const baslik=t=>document.title=t?t+' | Hatırlatgaç':'Hatırlatgaç';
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
  else if(a==='ilerleme'){ilrSayfa();baslik('İlerlemen')}else if(a==='siralama'){sirSayfa(x);baslik('Sıralama')}else if(a==='giris'){girSayfa();baslik('Takma ad seç')}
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
    KAT=d.kat.map(([id,tek,ad,c])=>({id,tek,ad,c,l:P.filter(p=>p.k===id)}));for(const p of P)ID[p.id]=p;
    // başka kategoride duran liste filmleri kendi sırasına girer; üçleme paketi filmleri tekrar saydırmaz
    for(const k of KAT){k.alt=Object.fromEntries(d.ortak?.[k.id]||[]);const no=p=>+((k.alt[p.id]||p.s).match(/^#(\d+)/)?.[1]||0);
      if(d.ortak?.[k.id]){k.l.push(...Object.keys(k.alt).map(i=>ID[i]));k.l.sort((a,c)=>no(a)-no(c))}k.say=k.l.filter(p=>p.id!=='lotr')}
    for(const k of KAT)KS[k.id]=k;
    const L=KAT.map(k=>`<a href="#/${k.id}" data-k="${k.id}">${esc(k.ad)}</a>`).join('');$('#kn').innerHTML=L;$('#fn').innerHTML=L+'<a href="#/gunun">Günün yarışması</a><a href="#/siralama">Sıralama</a><a href="#/ilerleme">İlerlemen</a>';
    if(history.state?.oyun)history.replaceState(null,'');yon();gonderBek().catch(()=>{});
  }catch(e){console.error(e);ana.innerHTML='<div class="ic bos">Sayfa yüklenemedi. Bağlantını kontrol et.<br><button class="dg" id="yn">Yeniden dene</button></div>';$('#yn').onclick=ac}
}
// Tarayıcı eski sayfayı tuttuysa yenisini bir kez kendisi alır
async function yeniMi(){try{const r=await fetch('surum.txt?'+Date.now(),{cache:'no-store'});if(!r.ok)return;const v=(await r.text()).trim();
  if(!/^\w{8}$/.test(v)||SURUM==='?v='+v||O||sessionStorage.getItem('ba-surum')===v)return;sessionStorage.setItem('ba-surum',v);await fetch(location.pathname+location.search,{cache:'reload'});if(!O)location.reload()}catch{}}
yeniMi();
ustYaz();addEventListener('online',()=>gonderBek().catch(()=>{}));
ac();
}
