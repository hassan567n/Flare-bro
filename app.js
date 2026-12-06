const $=s=>document.querySelector(s), K='flare5-local';
let data={queries:[],blocked:[],favorites:[]};try{data={...data,...JSON.parse(localStorage.getItem(K)||'{}')}}catch{}
function save(){localStorage.setItem(K,JSON.stringify(data))}
function normalize(s){s=s.trim();if(!s)return '';if(/^https?:\/\//i.test(s))return s;if(/^[\w-]+\.[a-z]{2,}([/:?#].*)?$/i.test(s))return 'https://'+s;return 'https://www.google.com/search?q='+encodeURIComponent(s)}
function host(u){try{return new URL(u).hostname.replace(/^www\./,'')}catch{return ''}}
function isBlocked(url){let h=host(url);return data.blocked.some(x=>h===x||h.endsWith('.'+x))}
function openUrl(raw){let url=normalize(raw);if(!url)return;if(isBlocked(url)){alert('هذا الموقع محظور بواسطة إعدادات الإدارة المحلية.');return}data.queries.unshift({q:raw,url,at:new Date().toLocaleString()});data.queries=data.queries.slice(0,30);save();render();let w=window.open(url,'_blank','noopener');if(!w)location.href=url}
$('#search').addEventListener('submit',e=>{e.preventDefault();openUrl($('#query').value)});
document.querySelectorAll('[data-site]').forEach(b=>b.onclick=()=>openUrl(b.dataset.site));
$('#start').onclick=()=>$('#intro').classList.add('out');$('#home').onclick=e=>{e.preventDefault();$('#query').focus();window.scrollTo({top:0,behavior:'smooth'})};
$('#back').onclick=()=>history.back();$('#reload').onclick=()=>location.reload();$('#newtab').onclick=()=>{$('#query').value='';$('#query').focus()};
$('#favToggle').onclick=()=>{let raw=$('#query').value.trim();if(!raw){alert('اكتب رابطاً في مربع البحث أولاً');return}let u=normalize(raw);if(!data.favorites.includes(u))data.favorites.push(u);save();render()};
$('#clearLocal').onclick=()=>{data.queries=[];save();render()};
function render(){let f=$('#favorites');f.innerHTML='';if(!data.favorites.length)f.textContent='لا توجد مفضلات بعد.';data.favorites.forEach(u=>{let b=document.createElement('button');b.className='ghost';b.textContent=host(u);b.onclick=()=>openUrl(u);f.append(b)});
$('#localHistory').innerHTML='';data.queries.slice(0,8).forEach(x=>{let p=document.createElement('p');p.textContent=x.q+' — '+x.at;$('#localHistory').append(p)});
$('#countSearch').textContent=data.queries.length;$('#countBlocked').textContent=data.blocked.length;$('#adminLogs').innerHTML='';data.queries.slice(0,12).forEach(x=>{let li=document.createElement('li');li.textContent=x.q+' | '+x.at;$('#adminLogs').append(li)});
$('#blockedList').innerHTML='';data.blocked.forEach(d=>{let li=document.createElement('li');li.textContent=d+' ';let b=document.createElement('button');b.textContent='إلغاء الحظر';b.className='ghost';b.onclick=()=>{data.blocked=data.blocked.filter(x=>x!==d);save();render()};li.append(b);$('#blockedList').append(li)})}
function show(el){el.classList.toggle('hidden')}
$('#adminOpen').onclick=()=>{if(sessionStorage.getItem('flare-demo-admin')==='1')show($('#adminPanel'));else show($('#loginPanel'))};
$('#loginOpen').onclick=()=>show($('#loginPanel'));
$('#loginForm').onsubmit=e=>{e.preventDefault();if($('#user').value.trim().toLowerCase()==='hassan567n09@gmail.com'&&$('#pass').value==='hassanisw'){sessionStorage.setItem('flare-demo-admin','1');$('#loginPanel').classList.add('hidden');$('#adminPanel').classList.remove('hidden');$('#loginMsg').textContent='تم الدخول (جلسة تجريبية)';render()}else $('#loginMsg').textContent='بيانات غير صحيحة'};
$('#logout').onclick=()=>{sessionStorage.removeItem('flare-demo-admin');$('#adminPanel').classList.add('hidden')};
$('#blockForm').onsubmit=e=>{e.preventDefault();let d=$('#blockInput').value.trim().toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').split('/')[0];if(d&&d.includes('.')&&!data.blocked.includes(d)){data.blocked.push(d);save();render()}$('#blockInput').value=''};
$('#lang').onclick=()=>{let en=document.documentElement.lang!=='en';document.documentElement.lang=en?'en':'ar';document.documentElement.dir=en?'ltr':'rtl';$('#lang').textContent=en?'عربي':'EN';alert(en?'Some labels remain Arabic in this preview.':'تم الرجوع للعربية')};
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#intro').classList.add('out');if(e.key==='/'&&document.activeElement.tagName!=='INPUT'){e.preventDefault();$('#query').focus()}});
render();