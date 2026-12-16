(function(){
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- aparición de textos ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  function checkReveal(){
    var limit = window.innerHeight * .92;
    revealEls.forEach(function(el){
      if(el.getBoundingClientRect().top < limit) el.classList.add("in");
    });
  }
  window.addEventListener("scroll", checkReveal, {passive:true});
  window.addEventListener("resize", checkReveal);
  checkReveal();

  /* ---------- videos: tocar para reproducir / pausar ---------- */
  document.querySelectorAll(".vcard").forEach(function(card){
    var v = card.querySelector("video"), b = card.querySelector(".play");
    function toggle(){
      if(v.paused){
        var p=v.play();
        if(p && p.catch){ p.catch(function(){ card.classList.remove("playing"); }); }
        card.classList.add("playing");
      }
      else { v.pause(); card.classList.remove("playing"); }
    }
    b.addEventListener("click", toggle);
    v.addEventListener("click", toggle);
  });


  /* ---------- videos: precargar metadatos al acercarse ---------- */
  if("IntersectionObserver" in window){
    var vio=new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){
          var v=e.target.querySelector("video");
          if(v && v.preload==="none"){ v.preload="metadata"; v.load(); }
          vio.unobserve(e.target);
        }
      });
    },{rootMargin:"600px 0px"});
    document.querySelectorAll(".vcard").forEach(function(c){ vio.observe(c); });
  }

  /* ---------- riel de progreso ---------- */
  var railLinks = Array.prototype.slice.call(document.querySelectorAll("nav.rail a"));
  var sections = railLinks.map(function(a){ return document.querySelector(a.getAttribute("href")); });
  function markRail(){
    var mid = window.scrollY + window.innerHeight * .5, best = 0;
    sections.forEach(function(s,i){ if(s && s.offsetTop <= mid) best = i; });
    railLinks.forEach(function(a,i){ a.classList.toggle("active", i === best); });
  }

  /* ---------- escena 3D ---------- */
  var canvas = document.getElementById("scene");
  var renderer;
  try{
    renderer = new THREE.WebGLRenderer({canvas:canvas, antialias:true, alpha:true});
  }catch(e){ markRail(); window.addEventListener("scroll", markRail, {passive:true}); return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  var scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x081a38, 15, 98);
  var camera = new THREE.PerspectiveCamera(52, 1, .1, 320);

  var BLUE=0x1e9bff, TURQ=0x17d6c2, ORANGE=0xff7a1a;
  scene.add(new THREE.AmbientLight(0x8fb6ff, .55));
  var key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(6,10,8); scene.add(key);
  var fill = new THREE.DirectionalLight(0x4d7fd6, .5); fill.position.set(-8,-4,4); scene.add(fill);

  function std(color, rough, metal, emissive, ei){
    return new THREE.MeshStandardMaterial({color:color, roughness:rough, metalness:metal,
      emissive:emissive||0x000000, emissiveIntensity:ei||0});
  }
  function glowSprite(){
    var c=document.createElement("canvas"); c.width=c.height=64;
    var g=c.getContext("2d"), gr=g.createRadialGradient(32,32,0,32,32,32);
    gr.addColorStop(0,"rgba(255,255,255,1)"); gr.addColorStop(.4,"rgba(255,255,255,.5)");
    gr.addColorStop(1,"rgba(255,255,255,0)");
    g.fillStyle=gr; g.fillRect(0,0,64,64);
    return new THREE.CanvasTexture(c);
  }
  var sprite = glowSprite();

  /* estrellas / partículas ambientales */
  (function(){
    var n=1100, pos=new Float32Array(n*3);
    for(var i=0;i<n;i++){
      pos[i*3]=(Math.random()-.5)*90; pos[i*3+1]=(Math.random()-.5)*46;
      pos[i*3+2]=14-Math.random()*150;
    }
    var geo=new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos,3));
    scene.add(new THREE.Points(geo, new THREE.PointsMaterial({size:.16, map:sprite,
      transparent:true, opacity:.75, depthWrite:false, color:0xbcd6ff})));
  })();

  /* textura de panel / ventana */
  function panelTexture(accentCss, variant){
    var c=document.createElement("canvas"); c.width=512; c.height=340;
    var g=c.getContext("2d");
    g.fillStyle="rgba(10,30,64,.92)"; g.fillRect(0,0,512,340);
    g.fillStyle="rgba(255,255,255,.07)"; g.fillRect(0,0,512,44);
    ["#ff5f57","#febc2e","#28c840"].forEach(function(col,i){
      g.fillStyle=col; g.beginPath(); g.arc(28+i*26,22,7,0,7); g.fill();
    });
    g.fillStyle="rgba(255,255,255,.16)";
    g.beginPath(); g.roundRect(120,12,270,20,10); g.fill();
    g.fillStyle=accentCss; g.beginPath(); g.roundRect(34,72,150,20,10); g.fill();
    g.fillStyle="rgba(238,244,255,.92)";
    g.beginPath(); g.roundRect(34,108,300,26,8); g.fill();
    g.beginPath(); g.roundRect(34,144,230,26,8); g.fill();
    g.fillStyle="rgba(169,189,221,.75)";
    [196,222,248].forEach(function(y,w){ g.beginPath(); g.roundRect(34,y,300-(y-196)*1.6,13,6); g.fill(); });
    if(variant%2===0){
      g.fillStyle=accentCss; g.beginPath(); g.roundRect(34,282,128,34,17); g.fill();
      g.strokeStyle="rgba(255,255,255,.4)"; g.lineWidth=2;
      g.beginPath(); g.roundRect(178,282,128,34,17); g.stroke();
    }else{
      for(var i=0;i<3;i++){
        g.fillStyle="rgba(255,255,255,.09)";
        g.beginPath(); g.roundRect(34+i*152,282,136,40,10); g.fill();
        g.fillStyle=accentCss; g.beginPath(); g.arc(58+i*152,302,9,0,7); g.fill();
      }
    }
    var t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t;
  }
  function panel(w,h,accent,accentCss,variant){
    var tex=panelTexture(accentCss,variant);
    var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
      new THREE.MeshStandardMaterial({map:tex, emissive:0xffffff, emissiveMap:tex,
        emissiveIntensity:.5, roughness:.35, metalness:.1, side:THREE.DoubleSide}));
    var edge=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),
      new THREE.LineBasicMaterial({color:accent, transparent:true, opacity:.85}));
    m.add(edge);
    return m;
  }

  var spinners=[], bobbers=[], pulses=[];

  /* ===== emblema central: la "i" con su órbita de tres puntos ===== */
  var emblem=new THREE.Group();
  emblem.scale.setScalar(.5); emblem.position.set(0,3.6,-10);
  scene.add(emblem);
  var pillar=new THREE.Mesh(new THREE.CylinderGeometry(.46,.56,2.7,28), std(0x0b84e6,.28,.15,0x063a66,.7));
  pillar.position.y=-.55; emblem.add(pillar);
  var dotI=new THREE.Mesh(new THREE.SphereGeometry(.58,32,24), std(BLUE,.25,.1,0x0a4d8f,.8));
  dotI.position.y=1.55; emblem.add(dotI);
  var arrowCurve=new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.7,-1.9,.35), new THREE.Vector3(-.4,-1.15,.55),
    new THREE.Vector3(.9,-.1,.45), new THREE.Vector3(1.95,1.25,.2)]);
  emblem.add(new THREE.Mesh(new THREE.TubeGeometry(arrowCurve,40,.17,12), std(TURQ,.3,.1,0x065a50,.75)));
  var head=new THREE.Mesh(new THREE.ConeGeometry(.46,1.05,20), std(TURQ,.3,.1,0x065a50,.75));
  head.position.set(2.25,1.62,.16); head.rotation.z=-.72; emblem.add(head);

  var orbit=new THREE.Group(); orbit.rotation.x=1.18; orbit.rotation.y=.25; emblem.add(orbit);
  var ring=new THREE.Mesh(new THREE.TorusGeometry(3.55,.04,12,140), std(BLUE,.3,.2,BLUE,.9));
  orbit.add(ring);
  [BLUE,TURQ,ORANGE].forEach(function(col,i){
    var s=new THREE.Mesh(new THREE.SphereGeometry(.34,26,20), std(col,.25,.1,col,.85));
    var a=i/3*Math.PI*2;
    s.position.set(Math.cos(a)*3.55, Math.sin(a)*3.55, 0);
    orbit.add(s); pulses.push({m:s, base:.34, ph:i*2.1});
  });
  var orbit2=new THREE.Group(); orbit2.rotation.x=.5; orbit2.rotation.z=.7; emblem.add(orbit2);
  orbit2.add(new THREE.Mesh(new THREE.TorusGeometry(4.35,.022,10,140),
    std(TURQ,.3,.2,TURQ,.7)));
  spinners.push({o:orbit, axis:"z", v:.22},{o:orbit2, axis:"z", v:-.12});
  bobbers.push({o:emblem, y:3.6, amp:.14, sp:.7});
  var emblemLight=new THREE.PointLight(BLUE,60,30); emblemLight.position.set(0,2,5); scene.add(emblemLight);

  /* ===== estación 1 · Presencia: ventanas que se ensamblan ===== */
  var st1=new THREE.Group(); st1.position.set(3.4,0,-36); scene.add(st1);
  for(var i=0;i<5;i++){
    var p=panel(4.6,3.05,BLUE,"#1e9bff",i);
    var a=(i-2)*.52;
    p.position.set(Math.sin(a)*6.4, (i%2? .9:-.7), -Math.abs(i-2)*1.6);
    p.rotation.y=-a*.85;
    st1.add(p); bobbers.push({o:p, y:p.position.y, amp:.22, sp:.55+i*.09});
  }
  var base1=new THREE.Mesh(new THREE.TorusGeometry(5.4,.035,10,120), std(BLUE,.3,.2,BLUE,.8));
  base1.rotation.x=Math.PI/2; base1.position.y=-2.9; st1.add(base1);
  spinners.push({o:base1, axis:"z", v:.15});
  var l1=new THREE.PointLight(BLUE,70,34); l1.position.set(3.4,3,-30); scene.add(l1);

  /* ===== estación 2 · Docencia: núcleo con aulas orbitando ===== */
  var st2=new THREE.Group(); st2.position.set(-3.6,.2,-72); scene.add(st2);
  var core=new THREE.Mesh(new THREE.IcosahedronGeometry(1.55,1),
    new THREE.MeshStandardMaterial({color:TURQ, wireframe:true, emissive:TURQ, emissiveIntensity:.55}));
  st2.add(core); spinners.push({o:core, axis:"y", v:.3});
  var coreIn=new THREE.Mesh(new THREE.SphereGeometry(.85,28,22), std(TURQ,.3,.1,TURQ,.9));
  st2.add(coreIn); pulses.push({m:coreIn, base:.85, ph:0});
  var orbitPanels=new THREE.Group(); orbitPanels.rotation.x=.42; st2.add(orbitPanels);
  orbitPanels.add(new THREE.Mesh(new THREE.TorusGeometry(4.6,.03,10,140), std(TURQ,.3,.2,TURQ,.8)));
  for(var j=0;j<8;j++){
    var q=panel(1.9,1.26,TURQ,"#17d6c2",j);
    var b=j/8*Math.PI*2;
    q.position.set(Math.cos(b)*4.6, Math.sin(b)*4.6, 0);
    q.rotation.z=b+Math.PI/2; q.rotation.y=.5;
    orbitPanels.add(q);
  }
  spinners.push({o:orbitPanels, axis:"z", v:.14});
  bobbers.push({o:st2, y:.2, amp:.2, sp:.5});
  var l2=new THREE.PointLight(TURQ,70,34); l2.position.set(-3.6,3,-66); scene.add(l2);

  /* ===== estación 3 · Campus: la institución completa ===== */
  var st3=new THREE.Group(); st3.position.set(3.2,-1.4,-108); scene.add(st3);
  function buildingTexture(){
    var c=document.createElement("canvas"); c.width=128; c.height=256;
    var g=c.getContext("2d");
    g.fillStyle="#0a2247"; g.fillRect(0,0,128,256);
    for(var y=14;y<240;y+=26) for(var x=12;x<112;x+=26){
      g.fillStyle=Math.random()>.42 ? "rgba(255,160,70,.95)" : "rgba(120,170,240,.28)";
      g.fillRect(x,y,15,16);
    }
    var t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t;
  }
  var bTex=buildingTexture();
  var bMat=new THREE.MeshStandardMaterial({map:bTex, emissive:0xffffff, emissiveMap:bTex,
    emissiveIntensity:.55, roughness:.6, metalness:.1});
  var tops=[];
  [[0,5.6,0,1.7],[-2.6,3.4,.8,1.4],[2.7,4.1,.6,1.5],[-4.4,2.4,-.6,1.2],
   [4.5,2.7,-.8,1.25],[-1.6,2.9,2.2,1.15],[1.8,3.2,2.4,1.2]].forEach(function(d){
    var tower=new THREE.Mesh(new THREE.BoxGeometry(d[3],d[1],d[3]), bMat);
    tower.position.set(d[0],d[1]/2,d[2]); st3.add(tower);
    tops.push(new THREE.Vector3(d[0],d[1]+.25,d[2]));
    var node=new THREE.Mesh(new THREE.SphereGeometry(.17,18,14), std(ORANGE,.25,.1,ORANGE,1));
    node.position.copy(tops[tops.length-1]); st3.add(node);
    pulses.push({m:node, base:.17, ph:d[0]});
  });
  var linePts=[];
  for(var k=1;k<tops.length;k++){ linePts.push(tops[0],tops[k]); }
  var lines=new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(linePts),
    new THREE.LineBasicMaterial({color:ORANGE, transparent:true, opacity:.55}));
  st3.add(lines);
  var ground=new THREE.Mesh(new THREE.CircleGeometry(7.6,56),
    std(0x0a2247,.85,.05,0x0a2c5c,.35));
  ground.rotation.x=-Math.PI/2; ground.position.y=.02; st3.add(ground);
  var ring3=new THREE.Mesh(new THREE.TorusGeometry(7.6,.045,10,140), std(ORANGE,.3,.2,ORANGE,.85));
  ring3.rotation.x=Math.PI/2; ring3.position.y=.06; st3.add(ring3);
  var halo=new THREE.Group(); halo.rotation.x=1.25; halo.position.y=3.4; st3.add(halo);
  halo.add(new THREE.Mesh(new THREE.TorusGeometry(6.4,.035,10,150), std(ORANGE,.3,.2,ORANGE,.8)));
  [BLUE,TURQ,ORANGE].forEach(function(col,i){
    var s=new THREE.Mesh(new THREE.SphereGeometry(.4,26,20), std(col,.25,.1,col,.9));
    var a=i/3*Math.PI*2;
    s.position.set(Math.cos(a)*6.4, Math.sin(a)*6.4, 0); halo.add(s);
  });
  spinners.push({o:halo, axis:"z", v:.16});
  var l3=new THREE.PointLight(ORANGE,80,38); l3.position.set(3.2,5,-100); scene.add(l3);

  /* sendero de puntos que une las estaciones */
  var pathCols=[BLUE,TURQ,ORANGE];
  for(var s2=0;s2<46;s2++){
    var t=s2/45, z=-8-t*94, x=Math.sin(t*Math.PI*2.2)*3.1;
    var dot=new THREE.Mesh(new THREE.SphereGeometry(.09,12,10),
      std(pathCols[s2%3],.3,.1,pathCols[s2%3],1));
    dot.position.set(x,-2.6+Math.sin(t*Math.PI*3)*.5,z);
    scene.add(dot); pulses.push({m:dot, base:.09, ph:s2*.55});
  }

  /* ---------- cámara atada al scroll ---------- */
  var shots=[
    {pos:[0,.4,13.5],   look:[0,.1,0]},        /* inicio */
    {pos:[-2.6,.6,-24.5],look:[3.4,0,-36]},    /* presencia */
    {pos:[2.8,.9,-60.5], look:[-3.6,.2,-72]},  /* docencia */
    {pos:[-2.8,2.4,-94], look:[3.2,1.6,-108]}, /* campus */
    {pos:[0,7.5,-88],    look:[1.5,.5,-108]},  /* experiencia: vista alta */
    {pos:[0,3.2,-97],    look:[3.2,2.6,-108]}  /* diagnóstico */
  ];
  function anchors(){
    var max=document.documentElement.scrollHeight-window.innerHeight;
    return sections.map(function(s){
      if(!s||max<=0) return 0;
      return Math.min(1,Math.max(0,(s.offsetTop+s.offsetHeight/2-window.innerHeight/2)/max));
    });
  }
  var anchorPts=anchors();
  function smooth(t){ return t*t*(3-2*t); }
  function shotAt(p){
    var i=0;
    while(i<anchorPts.length-2 && p>anchorPts[i+1]) i++;
    var a=anchorPts[i], b=anchorPts[i+1];
    var t=b>a ? smooth(Math.min(1,Math.max(0,(p-a)/(b-a)))) : 0;
    var A=shots[i], B=shots[i+1], out={pos:[],look:[]};
    for(var k=0;k<3;k++){
      out.pos[k]=A.pos[k]+(B.pos[k]-A.pos[k])*t;
      out.look[k]=A.look[k]+(B.look[k]-A.look[k])*t;
    }
    return out;
  }

  var progress=0, targetProgress=0, px=0, py=0, tpx=0, tpy=0;
  function onScroll(){
    var max=document.documentElement.scrollHeight-window.innerHeight;
    targetProgress=max>0 ? Math.min(1,Math.max(0,window.scrollY/max)) : 0;
    markRail();
  }
  window.addEventListener("scroll", onScroll, {passive:true});
  if(!reduced){
    window.addEventListener("pointermove", function(e){
      tpx=(e.clientX/window.innerWidth-.5)*1.1;
      tpy=(e.clientY/window.innerHeight-.5)*.7;
    }, {passive:true});
  }
  function resize(){
    var w=window.innerWidth, h=window.innerHeight;
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.fov = w<h ? 66 : 52;   /* en vertical se abre el encuadre */
    camera.updateProjectionMatrix();
    anchorPts=anchors(); onScroll();
  }
  window.addEventListener("resize", resize);
  resize(); markRail();

  var clock=new THREE.Clock();
  function frame(){
    requestAnimationFrame(frame);
    var t=clock.getElapsedTime();
    progress += (targetProgress-progress)*.085;
    px += (tpx-px)*.04; py += (tpy-py)*.04;
    var shot=shotAt(progress);
    var lift = camera.aspect<1 ? -2.6 : 0;  /* en vertical, la estación queda sobre el panel */
    camera.position.set(shot.pos[0]+px, shot.pos[1]-py+lift*.35, shot.pos[2]);
    camera.lookAt(shot.look[0], shot.look[1]+lift, shot.look[2]);
    if(!reduced){
      spinners.forEach(function(s){ s.o.rotation[s.axis]+=s.v*.016; });
      bobbers.forEach(function(b){ b.o.position.y=b.y+Math.sin(t*b.sp)*b.amp; });
      pulses.forEach(function(p){
        var sc=1+Math.sin(t*2.2+p.ph)*.16; p.m.scale.set(sc,sc,sc);
      });
    }
    renderer.render(scene,camera);
  }
  frame();
})();
