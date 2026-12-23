const $=s=>document.getElementById(s), icons={
book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
list:'M4 5H5M4 12H5M4 19H5M9 5H21M9 12H21M9 19H21',
pic:'M3 4H21V20H3Z M3 17L9 11L14 16L17 13L21 17M16 8a1 1 0 1 0 2 0a1 1 0 1 0 -2 0',
home:'M2 11L12 3L22 11M5 9V21H19V9M10 21V14H14V21',
view:'M3 8V3H8M16 3H21V8M21 16V21H16M8 21H3V16'}
function icon(k){return '<svg viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'}
function btn(host,k,name,fn){let b=document.createElement('button');b.ariaLabel=b.title=name;b.innerHTML=icon(k)+name;b.onclick=fn;$(host).append(b)}
let index=0,timer,active=false,chapterNo=0,artId,historyPos=0
try{historyPos=Math.max(0,Math.min(P.length-1,+localStorage.nqPage||0))}catch{}
const file=k=>k+".webp",chap=i=>C.reduce((a,c,j)=>c[0]<=i?j:a,0),title=c=>C[c].slice(1).join(' · ')

const cache=new Map()
function loadPic(id,priority='low'){
 if(!cache.has(id)){
  const pic=new Image();pic.decoding='async';pic.fetchPriority=priority
  pic.onerror=()=>cache.delete(id)
  pic.src=file(id);cache.set(id,pic)
  if(cache.size>5)cache.delete(cache.keys().next().value)
 }
 const pic=cache.get(id)
 if(priority==='high')pic.fetchPriority='high'
 return pic
}
let ahead
function warm(i){
 clearTimeout(ahead)
 if(typeof navigator!='undefined' && navigator.connection?.saveData)return
 ahead=setTimeout(()=>{
 let keys=new Set([P[i][0]])
 for(let j=i+1;j<P.length&&keys.size<3;j++){
 let k=P[j][0];if(!keys.has(k)){keys.add(k);loadPic(k)}
 }
 },140)
}
function homePage(){stop();$('reader').hidden=true;$('home').hidden=false;$('start').innerHTML=icon('book')+(historyPos?'继续阅读':'开始阅读');$('start').onclick=()=>go(historyPos)}
function go(i){
 if(i>=P.length){end();return}
 index=historyPos=Math.max(0,i);try{localStorage.nqPage=index}catch{}
 $('popup').close();$('reader').className='';$('reader').hidden=false;$('home').hidden=true
 let [id,t]=P[index],c=chapterNo=chap(index)
 $('chapter').textContent=title(c)
 if(id!==artId){
 artId=id
 const img=loadPic(id,'high')
 const paint=()=>{if(artId!==id||!img.naturalWidth)return;$('art').src=img.src;$('back').style.backgroundImage='url('+img.src+')'}
 if(img.complete)paint()
 else if(img.decode)img.decode().then(paint,()=>{img.onload=paint;if(img.complete)paint()})
 else img.onload=paint
 warm(index)
 }
 $('passage').innerHTML=t.replaceAll('&','&amp;').replaceAll('<','&lt;').replace(/“[^”]*”?/g,s=>'<em>'+s+'</em>');$('passage').scrollTop=0
 let n=index-C[c][0]+1,total=(C[c+1]?.[0]||P.length)-C[c][0]
 $('count').textContent=n+' / '+total;$('progress').style.width=n/total*100+'%'
 $('prev').disabled=index===0;$('next').textContent=index===P.length-1?'终章落幕':n===total?'下一章':'下一页'
 clearTimeout(timer);if(active)timer=setTimeout(forward,Math.max(2300,t.length*190+900))
}
function forward(){let p=$('passage');if(p.scrollHeight-p.clientHeight-p.scrollTop>3){p.scrollTop+=p.clientHeight;if(active)timer=setTimeout(forward,4500);return}go(index+1)}
function clean(){stop();$('reader').classList.toggle('clean')}
function stop(){clearTimeout(timer);active=false;$('auto').textContent='自动'}
function show(title,light=false){stop();$('heading').textContent=title;$('light').hidden=!light;$('items').hidden=light;if(!$('popup').open)$('popup').showModal();$('popup').scrollTop=0}
function end(){show('全书完',true);$('light').innerHTML='<img id="large" src="229.webp"><p>南浅知江凛</p><button class="primary" id="finish">回到封面</button>';$('finish').onclick=()=>{historyPos=0;try{localStorage.removeItem('nqPage')}catch{}$('popup').close();homePage()}}
let albumPos=0
function openMenu(g=false){
 let m=$('items');m.innerHTML='';m.className=g?'gallery':'';let seen=new Set()
 C.forEach(([start,num,name],c)=>{
 if(!g){let b=document.createElement('button');b.className='entry';b.innerHTML='<img src="'+file([11,16,24,27,197,53,49,58,18,44,96,56,182,229,19][c])+'"><div><span>'+num+(chap(historyPos)===c&&historyPos?'　·　上次读到这里':'')+'</span>'+name+'</div>';b.onclick=()=>go(start);m.append(b);return}
 let h=document.createElement('h3');h.textContent=title(c);m.append(h)
 for(let j=start;j<(C[c+1]?.[0]||P.length);j++){
 let k=P[j][0];if(k>=151&&k<=159||seen.has(k))continue
 seen.add(k);let b=document.createElement('button');b.innerHTML='<img loading="lazy" alt="'+name+' 插画" src="'+file(k)+'">'
 b.onclick=()=>{albumPos=$('popup').scrollTop;show(title(c),true);$('light').innerHTML='<img id="large" src="'+file(k)+'"><p></p><button id="returnAlbum">返回画廊</button><button id="jump" class="primary">阅读此页</button>';$('light').querySelector('p').textContent=P[j][1];$('jump').onclick=()=>go(j);$('returnAlbum').onclick=()=>{show('剧情画廊');$('popup').scrollTop=albumPos}}
 m.append(b)
 }
 });show(g?'剧情画廊':'章节目录')
}
btn('menu','list','章节',()=>openMenu());btn('menu','pic','画廊',()=>openMenu(true))
btn('tools','home','封面',homePage);btn('tools','pic','画廊',()=>openMenu(true));btn('tools','view','赏图',clean)
$('chapter').onclick=()=>openMenu();$('closeBtn').onclick=()=>$('popup').close()
$('stage').onclick=()=>$('reader').className?clean():forward()
$('paper').onclick=e=>{if(!e.target.closest('button'))forward()}
$('prev').onclick=()=>go(index-1);$('next').onclick=forward
$('auto').onclick=()=>{if(active)stop();else{active=true;$('auto').textContent='暂停';go(index)}}
document.onkeydown=e=>{if($('popup').open||$('reader').hidden)return
if(e.key==='Escape'){if($('reader').className)clean();else openMenu();return}
if(['ArrowRight','ArrowLeft',' '].includes(e.key)){e.preventDefault();if($('reader').className)clean();else if(e.key==='ArrowLeft')go(index-1);else forward()}}
document.onvisibilitychange=()=>{if(document.hidden)stop()}
homePage()
loadPic(P[historyPos][0]);warm(historyPos)
