import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const $=s=>document.querySelector(s);
let scene,camera,renderer,clock,player,monster,raycaster,keys={},started=false,paused=true,dialogue=false,dialogueQueue=[],stage=0,foundKey=false,doorOpen=false,monsterActive=false,settings={sound:true,sens:0.002};
const stageData=[
 {name:"البيت المهجور",goal:"اعثر على مفتاح المدخل",intro:[["هَناء","إذا وصلتك هذه الرسالة… لا تدخل البيت."],["حسن","هَناء؟ من أنتِ؟"],["هَناء","أنا التي بقيت هنا. ابحث عن المفتاح، ولا تصدّق الصوت الذي يناديك."]],rooms:[],key:[2,0,-3],exit:[0,0,-8]},
 {name:"الممر السفلي",goal:"شغّل مولّد الكهرباء",intro:[["الرجل الغريب","أخيراً… شخص حي."],["حسن","أين المخرج؟"],["الرجل الغريب","المخرج يحتاج الكهرباء. لكن إذا سمعت خطوات خلفك… لا تلتفت." ]],key:[-3,0,2],exit:[0,0,-8]},
 {name:"غرفة الأرشيف",goal:"اجمع الشريط وسلّمه إلى جهاز التسجيل",intro:[["هَناء","هذا الشريط يشرح ما حدث."],["حسن","لماذا تخفين الحقيقة؟"],["هَناء","لأن الحقيقة لا تفتح الأبواب… بل توقظ ما خلفها."]],key:[3,0,1],exit:[0,0,-8]},
 {name:"الجناح الشرقي",goal:"اعثر على رمز الباب",intro:[["حسن","وجدت آثاراً… إنها تقود إلى هنا."],["الرجل الغريب","لا تكمل. البيت اختارك، ولن يسمح لك بالمغادرة."],["حسن","أنا من يقرر ذلك."]],key:[-2,0,-2],exit:[0,0,-8]},
 {name:"الخروج",goal:"اهرب من البيت",intro:[["هَناء","وصلت إلى الباب. افتحه الآن!"],["حسن","وأنتِ؟"],["هَناء","أنا… كنتُ هنا طوال الوقت. اذهب يا حسن."],["حسن","لن أنسى ما حدث."]],key:[0,0,0],exit:[0,0,-8]}
];
function init(){
 scene=new THREE.Scene();scene.background=new THREE.Color(0x050608);scene.fog=new THREE.Fog(0x050608,5,24);
 camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.1,100);camera.position.set(0,1.65,5);
 renderer=new THREE.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.shadowMap.enabled=true;$('#game').appendChild(renderer.domElement);
 clock=new THREE.Clock();raycaster=new THREE.Raycaster();
 scene.add(new THREE.HemisphereLight(0x667080,0x100b08,.35));
 const lamp=new THREE.PointLight(0xffd0a0,1.3,13);lamp.position.set(0,3,2);scene.add(lamp);
 player=new THREE.Object3D();player.position.set(0,0,5);scene.add(player);player.add(camera);camera.position.set(0,1.65,0);
 buildStage();window.addEventListener('resize',resize);document.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyE')interact();if(e.code==='Escape'&&started&&!dialogue)togglePause()});document.addEventListener('keyup',e=>keys[e.code]=false);
 renderer.domElement.addEventListener('click',()=>{if(started&&!paused&&!dialogue&&renderer.domElement.requestPointerLock)renderer.domElement.requestPointerLock()});
 $('#start').onclick=()=>{started=true;paused=false;$('#overlay').classList.add('hidden');if(stage===0&&!localStorage.lastHouseIntro) {localStorage.lastHouseIntro='1';queueDialogue(stageData[0].intro)}else lockMouse();};
 $('#resume').onclick=()=>{paused=false;$('#overlay').classList.add('hidden');lockMouse()};
 $('#settings').onclick=settingsMenu;$('#how').onclick=()=>showExtra("WASD للحركة • الماوس للنظر • Shift للركض • E للتفاعل • Esc للإيقاف. ابحث عن العنصر المطلوب بكل فصل، ثم اتجه إلى الباب.");
 $('#next').onclick=nextDialogue;
 animate();
}
function lockMouse(){try{renderer.domElement.requestPointerLock?.()}catch{}}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}
function mat(c,rough=.9){return new THREE.MeshStandardMaterial({color:c,roughness:rough})}
function box(x,y,z,sx,sy,sz,m){let o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
function buildStage(){
 // clear all but lights/player
 for(let i=scene.children.length-1;i>=0;i--){let o=scene.children[i];if(o!==player&&!(o.isLight)){scene.remove(o)}}
 scene.background=new THREE.Color(stage===4?0x160506:0x050608);scene.fog=new THREE.Fog(stage===4?0x160506:0x050608,5,stage===4?30:22);
 let wall=mat(stage===2?0x29201c:0x242326),floor=mat(0x171719),ceil=mat(0x111113);
 box(0,-.12,0,14,.24,18,floor);box(0,3,0,14,.2,18,ceil);
 box(-7,1.5,0,.25,3,18,wall);box(7,1.5,0,.25,3,18,wall);box(0,1.5,-9,14,3,.25,wall);box(0,1.5,9,14,3,.25,wall);
 // procedural partition layout, differing per chapter
 const layouts=[[[ -2,1,-1,.25,2,9],[2,1,-4,5,2,.25]],[[0,1,1,.25,2,12],[-3,1,-3,5,2,.25]],[[3,1,-1,.25,2,9],[-2,1,3,5,2,.25]],[[ -1,1,-2,6,2,.25],[2,1,2,.25,2,7]],[[0,1,0,.25,2,7]]];
 layouts[stage].forEach(a=>box(...a,wall));
 // door frame/exit
 box(0,1.4,-8.65,2.2,2.8,.18,mat(0x3a1717));box(0,1.35,-8.52,1.45,2.5,.08,mat(0x090909));
 // key/object glowing
 let k=box(stageData[stage].key[0],.45,stageData[stage].key[2],.25,.25,.25,mat(0xd6a83c,.3));k.name='objective';
 // eerie red beacon
 let red=new THREE.PointLight(0x9d1515,1.2,8);red.position.set(0,2.3,-5);scene.add(red);
 monster=new THREE.Group();let body=new THREE.Mesh(new THREE.CapsuleGeometry(.38,1.05,4,8),mat(0x09090b));body.position.y=1;monster.add(body);let eyes=new THREE.Mesh(new THREE.BoxGeometry(.22,.08,.08),mat(0xb51e22));eyes.position.set(0,1.45,-.34);monster.add(eyes);monster.position.set(4,0,-5);scene.add(monster);monster.visible=monsterActive;
 foundKey=false;doorOpen=false;player.position.set(0,0,5);player.rotation.y=0;
 $('#chapter').textContent=`الفصل ${stage+1} — ${stageData[stage].name}`;$('#objective').textContent=stageData[stage].goal;$('#status').textContent='';
}
function queueDialogue(lines){dialogueQueue=lines.map(x=>({speaker:x[0],line:x[1]}));showDialogue()}
function showDialogue(){if(!dialogueQueue.length){dialogue=false;$('#dialog').classList.add('hidden');paused=false;lockMouse();return}dialogue=true;paused=true;document.exitPointerLock?.();let d=dialogueQueue[0];$('.speaker').textContent=d.speaker;$('.line').textContent=d.line;$('#dialog').classList.remove('hidden')}
function nextDialogue(){dialogueQueue.shift();showDialogue()}
function interact(){
 if(!started||paused||dialogue)return;
 const p=player.position, obj=stageData[stage].key,dist=Math.hypot(p.x-obj[0],p.z-obj[2]);
 if(!foundKey&&dist<2.2){foundKey=true;scene.children.filter(o=>o.name==='objective').forEach(o=>o.visible=false);toast(stage===1?"المولد يعمل…":"حصلت على العنصر المطلوب.");monsterActive=true;monster.visible=true;queueDialogue(stage===0?[["حسن","وجدت المفتاح…"],["هَناء","أسرع! لقد سمعك."]]:[["حسن","هذا هو المطلوب."],["صوت من الظلام","لن تخرج بهذه السهولة…"]]);return}
 if(p.z<-7&&Math.abs(p.x)<1.8){if(!foundKey){toast("الباب مغلق. أكمل هدف الفصل أولاً.");return}if(stage<4){stage++;localStorage.lastHouseStage=stage;buildStage();queueDialogue(stageData[stage].intro);return}else{completeGame();return}}
 toast("لا يوجد شيء هنا. اقترب من الهدف واضغط E.");
}
function completeGame(){paused=true;document.exitPointerLock?.();$('#overlay').classList.remove('hidden');$('.panel h1').textContent="THE END";$('#menuText').textContent="لقد خرج حسن… لكن البيت لم يمت.";$('#start').textContent="ابدأ من جديد";$('#start').onclick=()=>{stage=0;localStorage.lastHouseStage=0;$('.panel h1').textContent="THE LAST HOUSE";$('#start').textContent="ابدأ اللعبة";initRestart();};$('#resume').classList.add('hidden');$('#extra').classList.remove('hidden');$('#extra').textContent="النهاية — شكراً للعب";}
function initRestart(){buildStage();started=true;paused=false;$('#overlay').classList.add('hidden');queueDialogue(stageData[0].intro)}
function togglePause(){paused=!paused;if(paused){document.exitPointerLock?.();$('#overlay').classList.remove('hidden');$('#start').classList.add('hidden');$('#resume').classList.remove('hidden');$('#menuText').textContent="اللعبة متوقفة";}else{$('#overlay').classList.add('hidden');$('#start').classList.remove('hidden');lockMouse()}}
function settingsMenu(){showExtra("الإعدادات: الصوت "+(settings.sound?"مفعّل":"مطفأ")+". اضغط الزر مرة أخرى لتبديل الصوت.")}
function showExtra(t){$('#extra').textContent=t;$('#extra').classList.remove('hidden')}
let toastTimer;function toast(t){let el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2200)}
function animate(){requestAnimationFrame(animate);let dt=Math.min(clock?.getDelta()||0,.05);if(started&&!paused&&!dialogue)update(dt);renderer?.render(scene,camera)}
function update(dt){
 let speed=keys.ShiftLeft?4.3:2.6,forward=(keys.KeyW?1:0)-(keys.KeyS?1:0),side=(keys.KeyD?1:0)-(keys.KeyA?1:0);
 let dir=new THREE.Vector3(side,0,-forward).normalize().applyQuaternion(player.quaternion);player.position.addScaledVector(dir,speed*dt);
 player.position.x=THREE.MathUtils.clamp(player.position.x,-6.2,6.2);player.position.z=THREE.MathUtils.clamp(player.position.z,-8.1,8.1);
 if(document.pointerLockElement===renderer.domElement){camera.rotation.order='YXZ';camera.rotation.y-=0;/* pointer handled below */}
 // simple enemy stalk/chase, non-graphic
 if(monsterActive&&monster.visible){let d=monster.position.distanceTo(player.position);if(d<11){monster.position.x+=((player.position.x-monster.position.x)/Math.max(d,.1))*dt*(d<4?1.5:.75);monster.position.z+=((player.position.z-monster.position.z)/Math.max(d,.1))*dt*(d<4?1.5:.75);monster.lookAt(player.position.x,1,player.position.z);if(d<1.25){toast("أمسك بك الظل… أعد المحاولة.");player.position.set(0,0,5);monster.position.set(4,0,-5)}}}
}
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer?.domElement&&!paused&&!dialogue){player.rotation.y-=e.movementX*settings.sens;camera.rotation.x-=e.movementY*settings.sens;camera.rotation.x=THREE.MathUtils.clamp(camera.rotation.x,-1.35,1.35)}});
init();