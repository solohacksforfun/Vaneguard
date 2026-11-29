/* Kognar Engine web: one shared visual for every page */
(function(){
  var PAL={
    light:{edge:'20,50,160',dust:'20,50,160',core:'#1432A0',coreGlow:'30,64,200',coreText:'rgba(6,20,41,.75)',ring:'20,50,160',box:'rgba(255,255,255,.96)',boxLine:'rgba(20,50,160,.35)',ink:'#061429',sub:'#54637E',pulse:'rgba(30,64,200,.95)',
      K:{Strategy:[30,64,200],Risk:[79,139,255],Intelligence:[14,32,110],Market:[201,168,76],Control:[100,120,170],Result:[30,64,200],Pair:[79,139,255]}},
    dark:{edge:'140,170,255',dust:'140,170,255',core:'#ffffff',coreGlow:'91,140,255',coreText:'rgba(220,230,255,.8)',ring:'200,215,255',box:'rgba(6,20,41,.9)',boxLine:'rgba(140,170,255,.5)',ink:'#ffffff',sub:'#a9bbe6',pulse:'rgba(200,220,255,.9)',
      K:{Strategy:[127,162,255],Risk:[96,185,255],Intelligence:[185,200,255],Market:[201,168,76],Control:[210,220,240],Result:[127,162,255],Pair:[96,185,255]}}
  };
  window.KWeb=function(cv,o){
    o=o||{};var P=PAL[o.theme||'light'],nodes=o.nodes||[],N=nodes.length,ctx=cv.getContext('2d');
    var SX=o.stretch||1,vel=0,W=0,H=0,rot=0,tilt=o.tilt||-0.32,hi=-1,userUntil=0,cycT=0,visible=true,last=performance.now();
    var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    var active=o.isActive||function(){return true;};
    function fib(n,i,r){var y=1-(i+.5)/n*2,rad=Math.sqrt(1-y*y),th=i*2.399963;return [Math.cos(th)*rad*r,y*r,Math.sin(th)*rad*r];}
    var pts=[],dust=[],edges=[],pulses=[],proj=[],dc=o.dust==null?70:o.dust,step=o.spread||7;
    for(var i=0;i<N;i++)pts.push(fib(N,(i*step)%N,1));
    var dsp=o.dustSpread||0.25;for(i=0;i<dc;i++)dust.push(fib(dc,i,1.22+((i*37)%10)/10*dsp));
    for(i=0;i<N;i++){var ds=[];for(var j=0;j<N;j++)if(j!==i){var a=pts[i],b=pts[j];ds.push([j,(a[0]-b[0])*(a[0]-b[0])+(a[1]-b[1])*(a[1]-b[1])+(a[2]-b[2])*(a[2]-b[2])]);}ds.sort(function(x,y){return x[1]-y[1];});for(var q=0;q<Math.min(3,ds.length);q++){var jj=ds[q][0];if(i<jj)edges.push([i,jj]);}}
    var AX=0,AY=0,AR=0,CT=0;function measure(){if(!o.anchor)return;var r=cv.getBoundingClientRect(),g=o.anchor.getBoundingClientRect();AX=g.left+g.width/2-r.left;AY=g.top+g.height/2-r.top;AR=g.width;CT=o.clipTop?Math.max(0,o.clipTop.getBoundingClientRect().bottom-r.top):0;}
    function size(){var r=cv.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);W=r.width;H=r.height;cv.width=Math.max(1,W*d);cv.height=Math.max(1,H*d);ctx.setTransform(d,0,0,d,0,0);measure();}
    if(o.anchor){var kwRo2=new ResizeObserver(size);kwRo2.observe(o.anchor);if(o.clipTop)kwRo2.observe(o.clipTop);}
    var kwRo=new ResizeObserver(size);kwRo.observe(cv);
    if('IntersectionObserver' in window){var kwIo=new IntersectionObserver(function(es){visible=es[0].isIntersecting;},{threshold:0});kwIo.observe(cv);}
    function project(p,R,cx,cy){var cr=Math.cos(rot),sr=Math.sin(rot),x1=p[0]*cr+p[2]*sr,z1=-p[0]*sr+p[2]*cr,ct=Math.cos(tilt),st=Math.sin(tilt),y1=p[1]*ct-z1*st,z2=p[1]*st+z1*ct,f=3/(3+z2);return [cx+x1*R*f*SX,cy+y1*R*f,z2,f];}
    function pick(i){hi=i;if(o.onPick&&i>=0)o.onPick(i);}
    function nextActive(){var nx=hi;for(var k=0;k<N;k++){nx=(nx+1)%N;if(active(nx))return nx;}return -1;}
    function nearest(mx,my){var best=-1,bd=24*24;for(var i=0;i<N;i++){var p=proj[i];if(!p)continue;var d=(p[0]-mx)*(p[0]-mx)+(p[1]-my)*(p[1]-my);if(d<bd){bd=d;best=i;}}return best;}
    if(o.interactive){
      cv.addEventListener('mousemove',function(e){var r=cv.getBoundingClientRect(),h=nearest(e.clientX-r.left,e.clientY-r.top);if(h>=0){pick(h);userUntil=performance.now()+8000;}});
      cv.addEventListener('click',function(e){var r=cv.getBoundingClientRect(),h=nearest(e.clientX-r.left,e.clientY-r.top);if(h>=0){pick(h);userUntil=performance.now()+12000;}});
    }
    function dep(f){var d=(f-0.75)/0.75;return d<0?0:d>1?1:d;}
    function rr(x,y,w,h,r){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);}
    function draw(dt){
      ctx.clearRect(0,0,W,H);var DIM=o.dim||1;ctx.globalAlpha=DIM;var cx=W/2,cy=H/2,R=Math.min(W,H)*(o.scale||0.36),i;if(o.anchor){cx=AX;cy=AY;R=AR*(o.scale||0.36);ctx.save();ctx.beginPath();ctx.rect(0,CT,W,H-CT);ctx.clip();}
      for(i=0;i<N;i++)proj[i]=project(pts[i],R,cx,cy);
      ctx.lineWidth=1;
      for(i=0;i<dust.length;i++){var a=project(dust[i],R,cx,cy),b=project(dust[(i+1)%dust.length],R,cx,cy);ctx.fillStyle='rgba('+P.dust+','+(0.1+0.22*(a[3]-0.7))+')';ctx.beginPath();ctx.arc(a[0],a[1],1.2*a[3],0,7);ctx.fill();var dq=dep((a[3]+b[3])/2);ctx.strokeStyle='rgba('+P.edge+','+(0.015+0.09*dq*dq)+')';ctx.lineWidth=0.4+0.8*dq*dq;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();}ctx.lineWidth=1;
      for(i=0;i<N;i++){if(!active(i))continue;var p=proj[i],dd=dep(p[3]),g=ctx.createLinearGradient(cx,cy,p[0],p[1]);g.addColorStop(0,'rgba('+P.coreGlow+','+(0.12+0.38*dd)+')');g.addColorStop(1,'rgba('+P.coreGlow+','+(0.01+0.12*dd*dd)+')');ctx.strokeStyle=g;ctx.lineWidth=0.5+1.3*dd*dd;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(p[0],p[1]);ctx.stroke();}
      edges.forEach(function(e){var a=proj[e[0]],b=proj[e[1]],on=active(e[0])&&active(e[1]),dd=dep((a[3]+b[3])/2),k=dd*dd;ctx.strokeStyle='rgba('+P.edge+','+(on?0.05+0.6*k:0.03+0.1*k)+')';ctx.lineWidth=on?0.45+1.9*k:0.4+0.6*k;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();});ctx.lineWidth=1;
      if(!reduce&&Math.random()<0.06&&edges.length){var e=edges[(Math.random()*edges.length)|0];if(active(e[0])&&active(e[1]))pulses.push({e:e,p:0,d:Math.random()<.5});}
      pulses=pulses.filter(function(u){u.p+=dt*0.0011;if(u.p>1)return false;var a=proj[u.e[u.d?0:1]],b=proj[u.e[u.d?1:0]];ctx.fillStyle=P.pulse;ctx.beginPath();ctx.arc(a[0]+(b[0]-a[0])*u.p,a[1]+(b[1]-a[1])*u.p,2,0,7);ctx.fill();return true;});
      var cg=ctx.createRadialGradient(cx,cy,0,cx,cy,R*0.32);cg.addColorStop(0,'rgba('+P.coreGlow+','+(o.theme==='dark'?.5:.22)+')');cg.addColorStop(1,'rgba('+P.coreGlow+',0)');ctx.fillStyle=cg;ctx.beginPath();ctx.arc(cx,cy,R*0.32,0,7);ctx.fill();
      ctx.fillStyle=P.core;ctx.beginPath();ctx.arc(cx,cy,6,0,7);ctx.fill();
      ctx.strokeStyle='rgba('+P.ring+',.35)';ctx.beginPath();ctx.arc(cx,cy,12+3*Math.sin(performance.now()/500),0,7);ctx.stroke();
      if(o.coreLabel){ctx.font='700 10px ui-monospace,SFMono-Regular,Menlo,monospace';ctx.textAlign='center';ctx.fillStyle=P.coreText;ctx.fillText(o.coreLabel,cx,cy+30);}
      var order=[];for(i=0;i<N;i++)order.push(i);order.sort(function(a,b){return proj[a][2]-proj[b][2];});
      order.forEach(function(i){var p=proj[i],n=nodes[i],c=P.K[n.k]||P.K.Strategy,on=active(i),r=(on?4.2:2.6)*p[3];
        if(on){var gl=ctx.createRadialGradient(p[0],p[1],0,p[0],p[1],r*4);gl.addColorStop(0,'rgba('+c.join(',')+','+(o.theme==='dark'?.45:.28)+')');gl.addColorStop(1,'rgba('+c.join(',')+',0)');ctx.fillStyle=gl;ctx.beginPath();ctx.arc(p[0],p[1],r*4,0,7);ctx.fill();ctx.fillStyle='rgb('+c.join(',')+')';ctx.beginPath();ctx.arc(p[0],p[1],r,0,7);ctx.fill();}
        else{ctx.strokeStyle='rgba('+P.ring+','+(0.18+0.3*(p[3]-0.7))+')';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(p[0],p[1],r+1.2,0,7);ctx.stroke();}
        if(i===hi&&o.labels!==false){ctx.globalAlpha=1;
          ctx.strokeStyle='rgba('+P.ring+',.85)';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(p[0],p[1],r+6,0,7);ctx.stroke();
          var right=p[0]<=cx,lx=p[0]+(right?20:-20),ly=p[1]-20;ctx.strokeStyle='rgba('+P.ring+',.45)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(lx,ly);ctx.stroke();
          ctx.textAlign='left';var big=n.v||'',small=n.l;
          ctx.font='800 15px system-ui,-apple-system,Segoe UI,sans-serif';var w1=big?ctx.measureText(big).width:0;
          ctx.font='600 12px system-ui,-apple-system,Segoe UI,sans-serif';var w2=ctx.measureText(small).width,bw=Math.max(w1,w2)+18,bh=big?42:24;
          var bx=right?lx:lx-bw;bx=Math.max(4,Math.min(W-bw-4,bx));var by=Math.max(4,Math.min(H-bh-4,ly-bh/2));
          ctx.fillStyle=P.box;ctx.strokeStyle=P.boxLine;rr(bx,by,bw,bh,7);ctx.fill();ctx.stroke();
          if(big){ctx.font='800 15px system-ui,-apple-system,Segoe UI,sans-serif';ctx.fillStyle=P.ink;ctx.fillText(big,bx+9,by+18);ctx.font='600 11.5px system-ui,-apple-system,Segoe UI,sans-serif';ctx.fillStyle=P.sub;ctx.fillText(small,bx+9,by+34);}
          else{ctx.fillStyle=P.ink;ctx.fillText(small,bx+9,by+16);}
          ctx.globalAlpha=DIM;
        }
      });
      if(o.anchor){ctx.globalAlpha=1;ctx.globalCompositeOperation='destination-in';var fr=ctx.createRadialGradient(cx,cy,R*0.55,cx,cy,R*(o.fade||1.7));fr.addColorStop(0,'rgba(0,0,0,1)');fr.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=fr;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over';ctx.restore();}
    }
    function frame(now){var dt=Math.min(50,now-last);last=now;
      if(visible&&W>0){if(!reduce)rot+=dt*(o.speed||0.00011)+vel*dt;vel*=Math.pow(0.955,dt/16);
        if(o.cycle!==0&&o.labels!==false&&now>userUntil){cycT+=dt;if(cycT>(o.cycle||2600)||hi<0){cycT=0;var nx=nextActive();if(nx>=0)pick(nx);}}
        if(o.onTick)o.onTick(dt,now>userUntil);
        draw(dt);}
      requestAnimationFrame(frame);}
    if(o.drag&&!reduce){var dEl=o.drag,pt='mouse',dn=false,lx=0,ly=0,lt=0;
      dEl.addEventListener('pointerdown',function(e){if(e.target.closest('a,button,input,select,textarea,label'))return;dn=true;pt=e.pointerType;lx=e.clientX;ly=e.clientY;lt=performance.now();if(e.pointerType==='mouse')e.preventDefault();dEl.style.cursor='grabbing';});
      addEventListener('pointermove',function(e){if(!dn)return;var now=performance.now(),dx=e.clientX-lx,dy=e.clientY-ly,dtm=Math.max(8,now-lt);var g=pt==='touch'?0.0025:0.006;rot+=dx*g;if(pt!=='touch')tilt=Math.max(-1.1,Math.min(0.6,tilt+dy*0.004));vel=Math.max(-0.003,Math.min(0.003,dx*g/dtm));lx=e.clientX;ly=e.clientY;lt=now;});
      addEventListener('pointerup',function(){dn=false;dEl.style.cursor='';});addEventListener('pointercancel',function(){dn=false;});
      var lsy=scrollY;addEventListener('scroll',function(){var d=scrollY-lsy;lsy=scrollY;vel+=Math.max(-0.0006,Math.min(0.0006,d*0.000006));},{passive:true});
    }
    requestAnimationFrame(frame);
    return {pick:function(i){pick(i);},setActive:function(f){active=f;},hold:function(ms){userUntil=performance.now()+ms;},get hi(){return hi;}};
  };
})();

window.KWEB_MODULES=[{l:'Break of Structure',k:'Strategy'},{l:'APA',k:'Strategy'},{l:'Order Block Engine',k:'Strategy'},{l:'Flagship Gold Engine',k:'Market'},{l:'ATR-Adaptive Sizing',k:'Risk'},{l:'Daily Loss Halt',k:'Risk'},{l:'Equity Guard',k:'Risk'},{l:'Multi-Pair Engine',k:'Intelligence'},{l:'Adaptive Learning Weights',k:'Intelligence'},{l:'Session-Aware Filter',k:'Intelligence'},{l:'Fingerprint Memory',k:'Intelligence'},{l:'Conviction-Based Sizing',k:'Risk'},{l:'Edge-Decay Detection',k:'Intelligence'},{l:'Nightly Audits',k:'Intelligence'},{l:'Exit Calibration',k:'Intelligence'},{l:'Self-Diagnosis',k:'Intelligence'},{l:'11+ Strategy Library',k:'Strategy'},{l:'Unrestricted Configuration',k:'Control'}];
/* auto-mount: <canvas data-kweb="hero|footer"> */
document.addEventListener('DOMContentLoaded',function(){
  document.querySelectorAll('canvas[data-kweb]').forEach(function(c){
    var m=c.getAttribute('data-kweb');
    if(m==='hero'){var hr=c.closest('.hero'),stack=matchMedia('(max-width:999px)');KWeb(c,{nodes:window.KWEB_MODULES,theme:'light',labels:false,cycle:0,dim:.5,scale:.62,stretch:1.25,dust:160,dustSpread:.6,speed:.00007,fade:1.75,anchor:hr&&hr.querySelector('.h-gem')||c,clipTop:hr&&hr.querySelector('.hero-ticker'),drag:hr||c});}
    else if(m==='footer')KWeb(c,{nodes:window.KWEB_MODULES,theme:'dark',labels:false,cycle:0,dust:40,scale:.42,speed:.00008});
  });
});
