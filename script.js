let scene,camera,renderer,player,cpu,ball,goalie;
let keys={},score=[0,0],coins=1000,speed=0.18,shotPower=0.7,playing=false;
let ballVel={x:0,z:0};
const squad=[
 {name:"Mbappe Jr",rating:91,price:500,speed:0.28,power:1.0},
 {name:"Haaland X",rating:94,price:800,speed:0.24,power:1.3},
 {name:"Lamine Star",rating:89,price:400,speed:0.30,power:0.8},
 {name:"Bellingham Pro",rating:90,price:600,speed:0.22,power:0.9},
];

function init(){
 scene=new THREE.Scene(); scene.background=new THREE.Color(0x87ceeb);
 camera=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,0.1,1000);
 camera.position.set(0,18,22); camera.lookAt(0,0,0);
 renderer=new THREE.WebGLRenderer({canvas:document.getElementById('game'),antialias:true});
 renderer.setSize(innerWidth,innerHeight);

 scene.add(new THREE.AmbientLight(0xffffff,0.8));
 let sun=new THREE.DirectionalLight(0xffffff,0.8); sun.position.set(10,20,10); scene.add(sun);

 // Pitch
 let pitch=new THREE.Mesh(new THREE.PlaneGeometry(30,44),
   new THREE.MeshLambertMaterial({color:0x00aa44}));
 pitch.rotation.x=-Math.PI/2; pitch.name="pitch"; scene.add(pitch);

 // Lines
 let line=new THREE.Mesh(new THREE.PlaneGeometry(30,0.3),
   new THREE.MeshBasicMaterial({color:0xffffff}));
 line.rotation.x=-Math.PI/2; line.position.y=0.01; scene.add(line);

 player=makePlayer(0x0066ff,0,8);
 cpu=makePlayer(0xff2222,0,-8);
 goalie=makePlayer(0xffff00,0,-19);

 ball=new THREE.Mesh(new THREE.SphereGeometry(0.45,20,20),
   new THREE.MeshLambertMaterial({color:0xffffff}));
 ball.position.set(0,0.45,5); scene.add(ball);

 // Goal
 let goal=new THREE.Mesh(new THREE.BoxGeometry(8,3,0.3),
   new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true}));
 goal.position.set(0,1.5,-20); scene.add(goal);

 buildTeam(); animate();
}
function makePlayer(color,x,z){
 let g=new THREE.Group();
 let body=new THREE.Mesh(new THREE.CapsuleGeometry?new THREE.CylinderGeometry(0.5,0.5,1.6,12):new THREE.CylinderGeometry(0.5,0.5,1.6,12),
   new THREE.MeshLambertMaterial({color}));
 body.position.y=1; g.add(body);
 let head=new THREE.Mesh(new THREE.SphereGeometry(0.4,16,16),
   new THREE.MeshLambertMaterial({color:0xffcc99}));
 head.position.y=2.1; g.add(head);
 g.position.set(x,0,z); scene.add(g); return g;
}
function startGame(){
 playing=true; score=[0,0]; resetBall(); updateUI();
 let color=parseInt(document.getElementById('stadium').value);
 scene.getObjectByName("pitch").material.color.setHex(color);
 showMsg(document.getElementById('mode').value.toUpperCase()+"!");
 if(document.getElementById('mode').value==="penalty"){
   player.position.set(0,0,-12); ball.position.set(0,0.45,-14);
 }
}
function resetBall(){ball.position.set(0,0.45,5);ballVel={x:0,z:0};player.position.set(0,0,8)}
function showMsg(t){let m=document.getElementById('msg');m.innerText=t;setTimeout(()=>m.innerText="",1500)}
function updateUI(){
 document.getElementById('score').innerText=`YOU ${score[0]} - ${score[1]} CPU`;
 document.getElementById('coins').innerText=`🪙 ${coins}`;
}
function buildTeam(){
 let box=document.getElementById('players'); box.innerHTML="";
 squad.forEach(p=>{
  let d=document.createElement('div'); d.className="card";
  d.innerHTML=`<h3>${p.rating}</h3><b>${p.name}</b><br>🪙 ${p.price}<br>Speed ${p.speed}`;
  d.onclick=()=>{
   if(coins>=p.price){coins-=p.price;speed=p.speed;shotPower=p.power;showMsg(p.name+" SIGNED!");updateUI();}
   else alert("Coins kam hai bro! Goal mar ke kamao");
  };
  box.appendChild(d);
 });
}
function openTeam(){document.getElementById('teamPanel').classList.remove('hidden')}
function closeTeam(){document.getElementById('teamPanel').classList.add('hidden')}

addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);

function animate(){
 requestAnimationFrame(animate);
 if(playing){
  let s=keys['shift']?speed*1.7:speed;
  if(keys['w']||keys['arrowup'])player.position.z-=s;
  if(keys['s']||keys['arrowdown'])player.position.z+=s;
  if(keys['a']||keys['arrowleft'])player.position.x-=s;
  if(keys['d']||keys['arrowright'])player.position.x+=s;
  player.position.x=Math.max(-14,Math.min(14,player.position.x));
  player.position.z=Math.max(-20,Math.min(20,player.position.z));

  // Dribble
  let dx=ball.position.x-player.position.x, dz=ball.position.z-player.position.z;
  if(Math.hypot(dx,dz)<1.2 && !keys[' ']){
    ball.position.x=player.position.x; ball.position.z=player.position.z-1;
  }
  // Shoot
  if(keys[' '] && Math.hypot(dx,dz)<1.5){
    ballVel.z=-shotPower; ballVel.x=(Math.random()-0.5)*0.2;
  }
  ball.position.x+=ballVel.x; ball.position.z+=ballVel.z;
  ballVel.x*=0.98; ballVel.z*=0.98; ball.rotation.x-=0.2;

  // CPU + Goalie AI
  cpu.position.x+=(ball.position.x-cpu.position.x)*0.02;
  goalie.position.x+=(ball.position.x-goalie.position.x)*0.06;

  // Goal check
  if(ball.position.z<-20){
    if(Math.abs(ball.position.x)<4){
      score[0]++; coins+=200; showMsg("GOAL! 🔥 +200");
      if(document.getElementById('mode').value==="golden"){showMsg("YOU WIN! 🏆");playing=false;}
    } else showMsg("MISS!");
    updateUI(); setTimeout(resetBall,1000);
  }
  camera.position.x=player.position.x*0.5;
  camera.lookAt(player.position.x,0,player.position.z-5);
 }
 renderer.render(scene,camera);
}
init();
