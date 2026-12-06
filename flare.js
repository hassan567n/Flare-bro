const form=document.querySelector('#searchForm'),input=document.querySelector('#address'),historyBox=document.querySelector('#history');
const KEY='flare-preview-history';
function resolve(raw){let s=raw.trim();if(!s)return '';if(/^https?:\/\//i.test(s))return s;if(/^[\w-]+\.[a-z]{2,}([/:?#].*)?$/i.test(s))return 'https://'+s;return 'https://www.google.com/search?q='+encodeURIComponent(s)}
function getHistory(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return []}}
function render(){let arr=getHistory();historyBox.innerHTML='';if(!arr.length){historyBox.innerHTML='<p class="muted">Your recent links will appear here.</p>';return}arr.forEach(item=>{let a=document.createElement('a');a.href=item.url;a.textContent=item.label;a.target='_blank';a.rel='noopener';historyBox.append(a)})}
function openAddress(raw){let url=resolve(raw);if(!url)return;let label=raw.trim();let arr=getHistory().filter(x=>x.url!==url);arr.unshift({url,label});localStorage.setItem(KEY,JSON.stringify(arr.slice(0,8)));render();window.open(url,'_blank','noopener');}
form.addEventListener('submit',e=>{e.preventDefault();openAddress(input.value)});document.querySelectorAll('[data-url]').forEach(b=>b.addEventListener('click',()=>openAddress(b.dataset.url)));document.querySelector('#clearHistory').addEventListener('click',()=>{localStorage.removeItem(KEY);render()});render();
