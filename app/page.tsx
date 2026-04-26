"use client";
import { useEffect, useRef, useState } from "react";

/* ─────────────────────────────────────────────
   COLOUR TOKENS  — lighter, nature-driven greens
   ───────────────────────────────────────────── */
const T = {
  /* backgrounds */
  bgDeep:   "#0e1a0f",   // deep forest night
  bgDark:   "#16291a",
  bgMid:    "#1e3a22",
  /* sage / moss greens */
  sage:     "#7a9e7e",
  sageLight:"#a8c5a0",
  sagePale: "#cfe0cb",
  sageMist: "#e8f0e5",
  /* warm parchment */
  parch:    "#f5f0e4",
  parchDark:"#e8dfc8",
  parchDeep:"#d4c9a8",
  /* earthy accents */
  turmeric: "#c9963a",
  turmericLight:"#e2b55a",
  /* text */
  textDark: "#1c2e1e",
  textMed:  "#3d5440",
  textLight:"#7a9070",
} as const;

/* ─────────────────────────────────────────────
   HELPERS
   ───────────────────────────────────────────── */
function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible };
}

/* ─────────────────────────────────────────────
   RAIN CANVAS HOOK
   ───────────────────────────────────────────── */
function useRain(active: boolean) {
  const rainRef  = useRef<HTMLCanvasElement>(null);
  const rippleRef= useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!active) return;
    const rc = rainRef.current!; const pc = rippleRef.current!;
    const rx = rc.getContext("2d")!; const px = pc.getContext("2d")!;
    function resize() {
      rc.width = pc.width = window.innerWidth;
      rc.height= pc.height= window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);
    type Drop = { x:number;y:number;spd:number;len:number;alpha:number;gold:boolean };
    type Ripple= { x:number;y:number;r:number;maxR:number;alpha:number;big:boolean };
    type Splash= { x:number;y:number;vx:number;vy:number;alpha:number;r:number;gold:boolean;life:number };
    const DROPS:Drop[]=[]; const RIPPLES:Ripple[]=[]; const SPLASHES:Splash[]=[];
    const spawnDrop=(scatter:boolean)=>{
      DROPS.push({x:Math.random()*window.innerWidth,
        y:scatter?Math.random()*window.innerHeight:-10,
        spd:3+Math.random()*4,len:8+Math.random()*16,
        alpha:.06+Math.random()*.14,gold:Math.random()<.15});
    };
    for(let i=0;i<65;i++) spawnDrop(true);
    const spawnRipple=(x:number,y:number,big:boolean)=>
      RIPPLES.push({x,y,r:0,maxR:big?200:30,alpha:big?.7:.3,big});
    const spawnSplash=(x:number,y:number,n:number,big:boolean)=>{
      for(let i=0;i<n;i++){
        const a=-Math.PI+Math.random()*Math.PI;
        const s=(big?4:1.5)+Math.random()*(big?9:3);
        SPLASHES.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-(big?5:2.5),
          alpha:big?.85:.45,r:big?2+Math.random()*2.5:1+Math.random()*.8,
          gold:big||Math.random()<.25,life:1});
      }
    };
    let raf:number;
    function loop(){
      rx.clearRect(0,0,rc.width,rc.height);
      px.clearRect(0,0,pc.width,pc.height);
      for(let i=DROPS.length-1;i>=0;i--){
        const d=DROPS[i];
        rx.beginPath(); rx.moveTo(d.x,d.y); rx.lineTo(d.x-.8,d.y+d.len);
        rx.strokeStyle=d.gold?`rgba(201,150,58,${d.alpha})`:`rgba(130,185,140,${d.alpha})`;
        rx.lineWidth=.9; rx.stroke(); d.y+=d.spd;
        if(d.y>rc.height+10){
          if(Math.random()<.28) spawnRipple(d.x,rc.height-4,false);
          if(Math.random()<.12) spawnSplash(d.x,rc.height-4,3,false);
          DROPS.splice(i,1); spawnDrop(false);
        }
      }
      for(let i=RIPPLES.length-1;i>=0;i--){
        const r=RIPPLES[i]; r.r+=r.big?5:2; r.alpha*=.93;
        px.beginPath(); px.ellipse(r.x,r.y,r.r,r.r*.16,0,0,Math.PI*2);
        px.strokeStyle=r.big?`rgba(201,150,58,${r.alpha})`:`rgba(130,185,140,${r.alpha})`;
        px.lineWidth=r.big?1.5:.8; px.stroke();
        if(r.r>=r.maxR||r.alpha<.01) RIPPLES.splice(i,1);
      }
      for(let i=SPLASHES.length-1;i>=0;i--){
        const s=SPLASHES[i]; s.x+=s.vx; s.y+=s.vy; s.vy+=.32;
        s.life-=.024; s.alpha=s.life*.85;
        px.beginPath(); px.arc(s.x,s.y,s.r,0,Math.PI*2);
        px.fillStyle=s.gold?`rgba(201,150,58,${s.alpha})`:`rgba(140,200,150,${s.alpha})`;
        px.fill(); if(s.life<=0) SPLASHES.splice(i,1);
      }
      raf=requestAnimationFrame(loop);
    }
    loop();
    return ()=>{ cancelAnimationFrame(raf); window.removeEventListener("resize",resize); };
  },[active]);
  return { rainRef, rippleRef };
}

/* ─────────────────────────────────────────────
   LOTUS SVG  (reused in animation)
   ───────────────────────────────────────────── */
function LotusSVG({size=70}:{size?:number}) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="lg1" cx="50%" cy="35%" r="55%">
          <stop offset="0%" stopColor="#b5d5b0"/>
          <stop offset="100%" stopColor="#4a7c52"/>
        </radialGradient>
        <linearGradient id="lg2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#a0c89a"/>
          <stop offset="100%" stopColor="#3d6b44"/>
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="46" stroke="rgba(168,197,160,.25)" strokeWidth="1" strokeDasharray="3 5"/>
      <g transform="translate(50,50)">
        {[0,72,144,216,288].map(r=>(
          <path key={r} d="M0,-34 C7,-22 7,-11 0,-3 C-7,-11 -7,-22 0,-34Z"
            fill="#d4eacf" stroke="#7aaa80" strokeWidth=".5" opacity=".9"
            transform={`rotate(${r})`}/>
        ))}
        <circle r="13" fill="#1e3a22" stroke="url(#lg1)" strokeWidth="1"/>
        <ellipse cx="0" cy="3" rx="5" ry="7" fill="url(#lg2)"/>
        <path d="M0,-3 C-4,-10 -3,-19 0,-23 C3,-19 4,-10 0,-3Z" fill="#a0c89a" opacity=".9"/>
      </g>
    </svg>
  );
}

/* ─────────────────────────────────────────────
   BOTANICAL ORNAMENT SVG  (section dividers)
   ───────────────────────────────────────────── */
function BotanicalDivider({color="#7a9e7e"}:{color?:string}) {
  return (
    <svg width="180" height="28" viewBox="0 0 180 28" fill="none">
      <line x1="0" y1="14" x2="60" y2="14" stroke={color} strokeWidth=".8" strokeOpacity=".4"/>
      <path d="M65,14 C70,8 75,4 80,7 C85,10 85,18 80,21 C75,24 70,20 65,14Z" fill={color} fillOpacity=".35"/>
      <circle cx="90" cy="14" r="3" fill={color} fillOpacity=".6"/>
      <path d="M95,14 C100,8 105,4 110,7 C115,10 115,18 110,21 C105,24 100,20 95,14Z" fill={color} fillOpacity=".35" transform="scale(-1,1) translate(-180,0)"/>
      <line x1="120" y1="14" x2="180" y2="14" stroke={color} strokeWidth=".8" strokeOpacity=".4"/>
      <path d="M82,2 C86,6 88,10 86,14" stroke={color} strokeWidth=".8" strokeOpacity=".5" fill="none"/>
      <path d="M98,2 C94,6 92,10 94,14" stroke={color} strokeWidth=".8" strokeOpacity=".5" fill="none"/>
    </svg>
  );
}

/* ─────────────────────────────────────────────
   MAIN PAGE
   ───────────────────────────────────────────── */
export default function Home() {
  /* ── intro state ── */
  const [phase, setPhase] = useState<"split"|"merged"|"site">("split");
  const [triggered, setTriggered] = useState(false);
  const [cardBloom, setCardBloom] = useState(false);
  const [siteVisible, setSiteVisible] = useState(false);

  const { rainRef, rippleRef } = useRain(phase !== "site");

  /* cursor */
  const curRef  = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const elVRef  = useRef<HTMLDivElement>(null);
  const elPRef  = useRef<HTMLDivElement>(null);
  const sepRef  = useRef<HTMLDivElement>(null);

  /* trigger merge on first mouse move */
  function triggerMerge() {
    if (triggered) return;
    setTriggered(true);
    const cx = window.innerWidth/2, cy = window.innerHeight/2;
    const vEl = elVRef.current; const pEl = elPRef.current; const sEl = sepRef.current;
    if (!vEl||!pEl||!sEl) return;
    const rv = vEl.getBoundingClientRect(); const rp = pEl.getBoundingClientRect();
    const tvx = cx-(rv.left+rv.width/2); const tvy = cy-(rv.top+rv.height/2);
    const tpx = cx-(rp.left+rp.width/2); const tpy = cy-(rp.top+rp.height/2);
    vEl.style.transition = "transform .5s cubic-bezier(.55,0,1,1), opacity .2s ease .42s";
    pEl.style.transition = "transform .5s cubic-bezier(.55,0,1,1), opacity .2s ease .42s";
    sEl.style.transition = "opacity .25s ease";
    vEl.style.transform = `translate(${tvx}px,${tvy}px) scale(.12)`;
    pEl.style.transform = `translate(${tpx}px,${tpy}px) scale(.12)`;
    sEl.style.opacity = "0";
    setTimeout(()=>{ vEl.style.opacity="0"; pEl.style.opacity="0"; },420);
    setTimeout(()=>{ setPhase("merged"); setTimeout(()=>setCardBloom(true),40); },580);
  }

  useEffect(()=>{
    const mv=(e:MouseEvent)=>{
      if(curRef.current){ curRef.current.style.left=e.clientX+"px"; curRef.current.style.top=e.clientY+"px"; }
      setTimeout(()=>{ if(ringRef.current){ ringRef.current.style.left=e.clientX+"px"; ringRef.current.style.top=e.clientY+"px"; }},90);
      triggerMerge();
    };
    window.addEventListener("mousemove",mv);
    return ()=>window.removeEventListener("mousemove",mv);
  },[triggered]);

  function enterSite() {
    setPhase("site");
    setTimeout(()=>setSiteVisible(true),80);
  }

  /* ── scroll-reveal sections ── */
  const heroRev   = useInView(0.1);
  const aboutRev  = useInView(0.1);
  const docRev    = useInView(0.1);
  const panchaRev = useInView(0.1);
  const treatRev  = useInView(0.1);
  const contactRev= useInView(0.1);

  /* ── shared style helpers ── */
  const sectionLabel: React.CSSProperties = {
    fontFamily:"'Cinzel Decorative','Cinzel',serif",
    fontSize:"10px",letterSpacing:".32em",
    color:T.sage,textTransform:"uppercase",
    display:"flex",alignItems:"center",gap:"12px",marginBottom:"14px"
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;800&family=Cinzel+Decorative:wght@400;700&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400;1,600&family=EB+Garamond:ital,wght@0,400;0,500;1,400&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        html{scroll-behavior:smooth}
        body{background:${T.bgDeep};overflow-x:hidden}
        /* ── cursor ── */
        #va-cur{position:fixed;width:12px;height:12px;border-radius:50%;
          background:rgba(200,225,180,.85);pointer-events:none;z-index:9999;
          transform:translate(-50%,-50%);transition:transform .07s}
        #va-ring{position:fixed;width:30px;height:30px;border-radius:50%;
          border:1px solid rgba(168,197,160,.35);pointer-events:none;z-index:9998;
          transform:translate(-50%,-50%);transition:left .11s ease,top .11s ease}
        /* ── intro animations ── */
        @keyframes dropFloat1{from{transform:translateY(0) rotate(-.7deg)}to{transform:translateY(-13px) rotate(.7deg)}}
        @keyframes dropFloat2{from{transform:translateY(-9px) rotate(.5deg)}to{transform:translateY(9px) rotate(-.5deg)}}
        @keyframes entryL{from{opacity:0;transform:translateX(-130px) scale(.75)}to{opacity:1;transform:none}}
        @keyframes entryR{from{opacity:0;transform:translateX(130px) scale(.75)}to{opacity:1;transform:none}}
        @keyframes sepPulse{from{opacity:.15;height:70px}to{opacity:.85;height:120px}}
        @keyframes orbFloat{from{transform:scale(.84);opacity:.55}to{transform:scale(1.08);opacity:1}}
        @keyframes ringBreath{from{transform:scaleX(.82);opacity:.45}to{transform:scaleX(1.08);opacity:.9}}
        @keyframes hintBlink{0%,100%{opacity:.5}50%{opacity:1}}
        @keyframes dropFall{0%{transform:translateY(-7px);opacity:0}35%{opacity:1}100%{transform:translateY(9px);opacity:0}}
        @keyframes rotSlow{from{transform:rotate(0)}to{transform:rotate(360deg)}}
        @keyframes rotSlowR{from{transform:rotate(0)}to{transform:rotate(-360deg)}}
        @keyframes glowP{from{filter:drop-shadow(0 0 6px rgba(122,158,126,.35))}to{filter:drop-shadow(0 0 22px rgba(122,158,126,.8))}}
        @keyframes cardBloom{from{transform:scale(.55) translateY(55px);opacity:0}to{transform:scale(1) translateY(0);opacity:1}}
        /* ── site ── */
        @keyframes fadeUp{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:none}}
        @keyframes fadeLeft{from{opacity:0;transform:translateX(-24px)}to{opacity:1;transform:none}}
        @keyframes fadeRight{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:none}}
        .nav-link{color:rgba(168,197,160,.65);text-decoration:none;font-family:'EB Garamond',serif;
          font-size:15px;letter-spacing:.07em;transition:color .25s;position:relative;padding-bottom:3px}
        .nav-link::after{content:'';position:absolute;bottom:0;left:0;width:0;height:1px;
          background:${T.sage};transition:width .3s}
        .nav-link:hover{color:${T.sagePale}}
        .nav-link:hover::after{width:100%}
        .btn-primary{display:inline-block;padding:14px 34px;
          background:linear-gradient(135deg,${T.bgMid},${T.bgDark});
          color:${T.sagePale};font-family:'Cinzel',serif;font-size:11px;
          letter-spacing:.2em;text-transform:uppercase;border:1px solid rgba(122,158,126,.45);
          border-radius:3px;cursor:pointer;text-decoration:none;transition:all .3s}
        .btn-primary:hover{background:rgba(122,158,126,.15);border-color:${T.sageLight};
          transform:translateY(-2px);box-shadow:0 10px 32px rgba(0,0,0,.25)}
        .btn-outline{display:inline-block;padding:14px 34px;background:transparent;
          color:rgba(168,197,160,.8);font-family:'Cinzel',serif;font-size:11px;
          letter-spacing:.2em;text-transform:uppercase;border:1px solid rgba(122,158,126,.3);
          border-radius:3px;cursor:pointer;text-decoration:none;transition:all .3s}
        .btn-outline:hover{background:rgba(122,158,126,.08);border-color:rgba(168,197,160,.6);
          transform:translateY(-2px)}
        .pancha-card:hover{transform:translateY(-5px);border-color:rgba(122,158,126,.45)!important;
          box-shadow:0 16px 40px rgba(0,0,0,.2)}
        .treat-card:hover{transform:translateY(-4px);border-color:rgba(122,158,126,.4)!important}
        .doc-card:hover .doc-img{border-color:rgba(122,158,126,.5)!important}
        @media(max-width:768px){
          .hero-grid{grid-template-columns:1fr!important}
          .about-grid{grid-template-columns:1fr!important}
          .docs-grid{grid-template-columns:1fr 1fr!important}
          .pancha-grid{grid-template-columns:1fr 1fr!important}
          .treat-grid{grid-template-columns:1fr!important}
          .contact-grid{grid-template-columns:1fr!important}
          .footer-grid{grid-template-columns:1fr 1fr!important}
          nav{display:none}
        }
      `}</style>

      {/* ══════════ CANVASES ══════════ */}
      {phase !== "site" && (
        <>
          <canvas ref={rainRef}  style={{position:"fixed",inset:0,zIndex:101,pointerEvents:"none"}}/>
          <canvas ref={rippleRef}style={{position:"fixed",inset:0,zIndex:102,pointerEvents:"none"}}/>
        </>
      )}

      {/* ══════════ CURSOR ══════════ */}
      {phase !== "site" && (
        <>
          <div id="va-cur"  ref={curRef} />
          <div id="va-ring" ref={ringRef}/>
        </>
      )}

      {/* ══════════ INTRO OVERLAY ══════════ */}
      {phase === "split" && (
        <div style={{
          position:"fixed",inset:0,zIndex:103,background:T.bgDeep,
          display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
        }}>
          {/* texture overlay */}
          <div style={{position:"absolute",inset:0,backgroundImage:`radial-gradient(circle,rgba(122,158,126,.035) 1px,transparent 1px)`,backgroundSize:"38px 38px",pointerEvents:"none"}}/>

          <div style={{display:"flex",alignItems:"center",gap:0,position:"relative",zIndex:1}}>

            {/* LEFT — Vagbhata */}
            <div ref={elVRef} style={{display:"flex",flexDirection:"column",alignItems:"center",
              animation:"entryL .8s cubic-bezier(.22,1,.36,1) both, dropFloat1 2.8s ease-in-out infinite alternate .8s"}}>
              <div style={{
                display:"flex",flexDirection:"column",alignItems:"center",
                background:`radial-gradient(ellipse at 38% 28%, rgba(30,58,34,.9), rgba(14,26,15,.97))`,
                border:"1px solid rgba(122,158,126,.2)",
                borderRadius:"50% 50% 50% 50% / 58% 58% 42% 42%",
                padding:"22px 26px 28px",
                boxShadow:"0 0 0 1px rgba(100,160,100,.06),0 0 28px rgba(60,120,70,.1),0 18px 55px rgba(0,0,0,.45),inset 0 1px 0 rgba(140,200,140,.12)",
                position:"relative",
              }}>
                <div style={{position:"absolute",top:"8%",left:"26%",width:"26%",height:"12%",borderRadius:"50%",background:"rgba(180,220,160,.08)"}}/>
                <LotusSVG size={72}/>
                <div style={{
                  fontFamily:"'Cinzel',serif",fontWeight:800,letterSpacing:".12em",
                  textTransform:"uppercase",fontSize:"clamp(20px,4vw,28px)",lineHeight:1.1,
                  background:"linear-gradient(135deg,#7aaa80,#b5d5b0 42%,#5a8a60 68%,#8fbe94)",
                  WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text",
                  textAlign:"center",
                }}>Vagbhata</div>
                <div style={{fontFamily:"'Cormorant Garamond',serif",fontStyle:"italic",
                  color:"rgba(168,200,148,.65)",letterSpacing:".08em",fontSize:"13px",marginTop:"4px"}}>
                  Ayurveda
                </div>
              </div>
              <div style={{width:"78%",height:"7px",borderRadius:"50%",
                background:"radial-gradient(ellipse,rgba(100,180,110,.16) 0%,transparent 70%)",
                marginTop:"5px",animation:"ringBreath 1.8s ease-in-out infinite alternate"}}/>
            </div>

            {/* SEPARATOR */}
            <div ref={sepRef} style={{
              width:"1.5px",height:"100px",flexShrink:0,margin:"0 18px",
              background:`linear-gradient(180deg,transparent,${T.sage},transparent)`,
              borderRadius:"2px",opacity:.6,
              animation:"sepPulse 2s ease-in-out infinite alternate",
            }}/>

            {/* RIGHT — Panchakarma */}
            <div ref={elPRef} style={{display:"flex",flexDirection:"column",alignItems:"center",
              animation:"entryR .8s cubic-bezier(.22,1,.36,1) both, dropFloat2 3.1s ease-in-out infinite alternate .8s"}}>
              <div style={{
                display:"flex",flexDirection:"column",alignItems:"center",
                background:`radial-gradient(ellipse at 38% 28%, rgba(30,58,34,.9), rgba(14,26,15,.97))`,
                border:"1px solid rgba(122,158,126,.2)",
                borderRadius:"50% 50% 50% 50% / 58% 58% 42% 42%",
                padding:"22px 26px 28px",
                boxShadow:"0 0 0 1px rgba(100,160,100,.06),0 0 28px rgba(60,120,70,.1),0 18px 55px rgba(0,0,0,.45)",
              }}>
                {/* Five-element orb cluster */}
                <div style={{position:"relative",width:"105px",height:"105px",marginBottom:"8px"}}>
                  {[
                    {label:"आकाश",top:"0%",left:"50%",transform:"translate(-50%,0)"},
                    {label:"वायु", top:"27%",right:"0%",transform:"translateY(-50%)"},
                    {label:"अग्नि",bottom:"0%",right:"14%"},
                    {label:"जल",  bottom:"0%",left:"14%"},
                    {label:"पृथ्वी",top:"27%",left:"0%",transform:"translateY(-50%)"},
                  ].map((o,i)=>(
                    <div key={i} style={{
                      position:"absolute",...(o as any),
                      width:"26px",height:"26px",borderRadius:"50%",
                      display:"flex",alignItems:"center",justifyContent:"center",
                      fontSize:"8.5px",fontFamily:"serif",color:"rgba(196,225,175,.8)",
                      background:"radial-gradient(circle,rgba(30,65,30,.9),rgba(10,26,12,.9))",
                      border:"1px solid rgba(120,185,100,.22)",
                      animation:`orbFloat ${2+i*.4}s ease-in-out infinite alternate ${i*.25}s`,
                    }}>{o.label}</div>
                  ))}
                  <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",
                    width:"34px",height:"34px",borderRadius:"50%",
                    background:"radial-gradient(circle,#1e3a22,#0e1a0f)",
                    border:"1.5px solid rgba(122,158,126,.35)",
                    display:"flex",alignItems:"center",justifyContent:"center",
                    boxShadow:"0 0 14px rgba(80,160,80,.25)"}}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22l.95-2.3C7.14 19.87 7.64 20 8 20c11 0 14-17 14-17-9 2-11.5 10-11.5 10L7.16 12.19S9.38 8 17 8z" fill={T.sage} opacity=".9"/>
                    </svg>
                  </div>
                </div>
                <div style={{fontFamily:"'Cinzel',serif",fontWeight:800,letterSpacing:".1em",
                  fontSize:"clamp(14px,2.8vw,19px)",lineHeight:1.1,
                  background:"linear-gradient(135deg,#7aaa80,#b5d5b0 42%,#5a8a60 68%,#8fbe94)",
                  WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text",
                  textAlign:"center"}}>Panchakarma</div>
                <div style={{fontFamily:"'Cormorant Garamond',serif",fontStyle:"italic",
                  color:"rgba(168,200,148,.6)",fontSize:"11px",letterSpacing:".07em",marginTop:"4px"}}>
                  पञ्चकर्म · Five Healing Actions
                </div>
                <div style={{display:"flex",flexWrap:"wrap",gap:"4px",marginTop:"9px",justifyContent:"center"}}>
                  {["Vamana","Virechana","Basti","Nasya","Rakta"].map(t=>(
                    <span key={t} style={{fontSize:"7.5px",fontFamily:"'Cinzel',serif",letterSpacing:".09em",
                      color:"rgba(168,200,140,.55)",padding:"2px 6px",
                      border:"1px solid rgba(120,180,100,.18)",borderRadius:"20px"}}>{t}</span>
                  ))}
                </div>
              </div>
              <div style={{width:"78%",height:"7px",borderRadius:"50%",
                background:"radial-gradient(ellipse,rgba(100,180,110,.16) 0%,transparent 70%)",
                marginTop:"5px",animation:"ringBreath 1.8s ease-in-out infinite alternate .4s"}}/>
            </div>
          </div>

          {/* hint */}
          <div style={{marginTop:"52px",textAlign:"center",animation:"hintBlink 2.5s ease-in-out infinite",
            position:"relative",zIndex:1}}>
            <span style={{fontFamily:"'Cormorant Garamond',serif",fontStyle:"italic",
              fontSize:"14px",color:"rgba(168,197,160,.6)",letterSpacing:".12em"}}>
              Move your cursor to begin
            </span>
            <div style={{display:"flex",justifyContent:"center",gap:"6px",marginTop:"8px"}}>
              {[0,.3,.6].map(d=>(
                <i key={d} style={{display:"block",width:"4px",height:"9px",
                  background:`linear-gradient(180deg,rgba(130,185,145,.55),rgba(130,185,145,.08))`,
                  borderRadius:"50% 50% 50% 50%/20% 20% 80% 80%",
                  animation:`dropFall .9s ease-in infinite`,animationDelay:`${d}s`}}/>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ══════════ MERGED CARD ══════════ */}
      {phase === "merged" && (
        <div style={{position:"fixed",inset:0,zIndex:104,display:"flex",
          alignItems:"center",justifyContent:"center",
          background:"rgba(14,26,15,.6)",backdropFilter:"blur(4px)"}}>
          <div style={{
            position:"relative",
            background:`linear-gradient(148deg, rgba(22,41,26,.97), rgba(14,26,15,.99))`,
            border:"1px solid rgba(122,158,126,.28)",borderRadius:"4px",
            padding:"46px 52px 38px",maxWidth:"540px",width:"88vw",textAlign:"center",
            boxShadow:"0 0 0 1px rgba(122,158,126,.06),0 0 60px rgba(80,140,80,.14),0 28px 70px rgba(0,0,0,.7),inset 0 1px 0 rgba(168,197,160,.18)",
            animation:cardBloom?"cardBloom .7s cubic-bezier(.22,1,.36,1) both":"none",
          }}>
            {/* corner ornaments */}
            {[{top:"12px",left:"12px",borderWidth:"2px 0 0 2px"},{bottom:"12px",right:"12px",borderWidth:"0 2px 2px 0"}].map((s,i)=>(
              <div key={i} style={{position:"absolute",width:"42px",height:"42px",
                borderColor:"rgba(122,158,126,.45)",borderStyle:"solid",borderRadius:"3px",...s}}/>
            ))}
            {/* logo */}
            <div style={{display:"flex",justifyContent:"center",marginBottom:"20px"}}>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="170" height="170"
                style={{animation:"glowP 3s ease-in-out infinite alternate"}}>
                <defs>
                  <radialGradient id="cgg" cx="50%" cy="35%" r="55%">
                    <stop offset="0%" stopColor="#b5d5b0"/><stop offset="45%" stopColor="#7aaa80"/><stop offset="100%" stopColor="#3d6b44"/>
                  </radialGradient>
                  <linearGradient id="clg" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#b5d5b0"/><stop offset="100%" stopColor="#3d6b44"/>
                  </linearGradient>
                  <linearGradient id="cpg" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#cfe0cb"/><stop offset="100%" stopColor="#5a8a60"/>
                  </linearGradient>
                </defs>
                <g style={{animation:"rotSlow 22s linear infinite",transformOrigin:"150px 150px"}}>
                  <circle cx="150" cy="150" r="140" fill="none" stroke="rgba(122,158,126,.18)" strokeWidth="1" strokeDasharray="4 8"/>
                </g>
                <circle cx="150" cy="150" r="132" fill="none" stroke="url(#cgg)" strokeWidth="1.8"/>
                <g transform="translate(150,150)">
                  {[0,72,144,216,288].map(r=>(
                    <path key={r} d="M 0,-82 C 17,-58 17,-28 0,-9 C -17,-28 -17,-58 0,-82Z"
                      fill="url(#cpg)" stroke="#7aaa80" strokeWidth=".6" opacity=".88"
                      transform={`rotate(${r})`}/>
                  ))}
                </g>
                <g style={{animation:"rotSlowR 16s linear infinite",transformOrigin:"150px 150px"}}>
                  <circle cx="150" cy="150" r="68" fill="none" stroke="rgba(122,158,126,.28)" strokeWidth=".8" strokeDasharray="3 6"/>
                </g>
                <circle cx="150" cy="150" r="50" fill="#1e3a22" stroke="url(#cgg)" strokeWidth="1.6"/>
                <g transform="translate(150,150)">
                  <ellipse cx="0" cy="13" rx="17" ry="21" fill="url(#cgg)" stroke="#3d6b44" strokeWidth=".6"/>
                  <rect x="-7" y="-9" width="14" height="9" rx="3" fill="#7aaa80" stroke="#3d6b44" strokeWidth=".4"/>
                  <ellipse cx="0" cy="-9" rx="8" ry="3" fill="#b5d5b0" stroke="#3d6b44" strokeWidth=".4"/>
                  <path d="M 0,-13 C -9,-24 -7,-40 0,-46 C 7,-40 9,-24 0,-13Z" fill="url(#clg)" stroke="#3d6b44" strokeWidth=".35" opacity=".9"/>
                  <path d="M -17,0 C -28,-5 -26,-19 -15,-21 C -10,-22 -8,-17 -11,-13 C -15,-9 -17,-3 -13,2" fill="none" stroke={T.sage} strokeWidth="1.8" strokeLinecap="round"/>
                  <ellipse cx="-13" cy="1.5" rx="2.8" ry="1.8" fill={T.sage} transform="rotate(30,-13,1.5)"/>
                  <path d="M 17,0 C 28,-5 26,-19 15,-21 C 10,-22 8,-17 11,-13 C 15,-9 17,-3 13,2" fill="none" stroke={T.sage} strokeWidth="1.8" strokeLinecap="round"/>
                  <ellipse cx="13" cy="1.5" rx="2.8" ry="1.8" fill={T.sage} transform="rotate(-30,13,1.5)"/>
                  <circle cx="-4" cy="30" r="1.8" fill="#7ec8e3" opacity=".6"/>
                  <circle cx="2" cy="34" r="1.4" fill="#7ec8e3" opacity=".45"/>
                  <circle cx="7" cy="31" r="1.6" fill="#7ec8e3" opacity=".55"/>
                </g>
                <g fill={T.sage} opacity=".7">
                  {[[150,83],[208,115],[185,186],[115,186],[92,115]].map(([cx,cy],i)=>(
                    <circle key={i} cx={cx} cy={cy} r="3.2"/>
                  ))}
                </g>
                <g fill="rgba(168,197,160,.55)" fontSize="6" fontFamily="serif" textAnchor="middle">
                  <text x="150" y="70">आकाश</text><text x="220" y="112">वायु</text>
                  <text x="197" y="198">अग्नि</text><text x="103" y="198">जल</text><text x="80" y="112">पृथ्वी</text>
                </g>
              </svg>
            </div>
            <div style={{fontFamily:"'Cinzel',serif",fontSize:"clamp(19px,4vw,26px)",fontWeight:800,
              letterSpacing:".11em",textTransform:"uppercase",lineHeight:1.15,
              background:"linear-gradient(135deg,#7aaa80,#b5d5b0 42%,#5a8a60 68%,#8fbe94)",
              WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text"}}>
              Vagbhata<br/>Ayurveda
            </div>
            <div style={{display:"flex",alignItems:"center",gap:"10px",margin:"14px auto",width:"75%"}}>
              {["flex:1,height:1px","5px,5px","5px,5px","5px,5px","flex:1,height:1px"].map((s,i)=>
                i===0||i===4?(
                  <div key={i} style={{flex:1,height:"1px",background:`linear-gradient(90deg,${i===0?"transparent,":""}rgba(122,158,126,.6)${i===4?",transparent":""})`}}/>
                ):(
                  <div key={i} style={{width:"4px",height:"4px",borderRadius:"50%",background:T.sage,boxShadow:`0 0 6px ${T.sage}`}}/>
                )
              )}
            </div>
            <div style={{fontFamily:"'Cormorant Garamond',serif",fontStyle:"italic",
              fontSize:"clamp(12px,2.2vw,14px)",color:"rgba(168,197,160,.8)",
              letterSpacing:".07em",marginBottom:"8px"}}>
              Healing Through the Ancient Science of Panchakarma
            </div>
            <div style={{display:"inline-flex",alignItems:"center",gap:"8px",marginTop:"14px",
              padding:"6px 18px",border:"1px solid rgba(122,158,126,.35)",borderRadius:"40px",
              background:"rgba(122,158,126,.08)"}}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill={T.sage} opacity=".8">
                <path d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22l.95-2.3C7.14 19.87 7.64 20 8 20c11 0 14-17 14-17-9 2-11.5 10-11.5 10L7.16 12.19S9.38 8 17 8z"/>
              </svg>
              <span style={{fontFamily:"'Cinzel',serif",fontSize:"10px",letterSpacing:".18em",
                color:T.sage,textTransform:"uppercase"}}>Panchakarma Wellness Centre</span>
              <svg width="11" height="11" viewBox="0 0 24 24" fill={T.sage} opacity=".8" style={{transform:"scaleX(-1)"}}>
                <path d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22l.95-2.3C7.14 19.87 7.64 20 8 20c11 0 14-17 14-17-9 2-11.5 10-11.5 10L7.16 12.19S9.38,8 17,8z"/>
              </svg>
            </div>
            <div style={{marginTop:"26px"}}>
              <button onClick={enterSite} style={{
                padding:"13px 40px",background:"transparent",
                border:"1px solid rgba(122,158,126,.45)",borderRadius:"3px",
                color:"rgba(168,197,160,.88)",fontFamily:"'Cinzel',serif",
                fontSize:"11px",letterSpacing:".22em",textTransform:"uppercase",
                cursor:"pointer",transition:"all .3s",
              }}
              onMouseEnter={e=>{(e.target as HTMLElement).style.background="rgba(122,158,126,.12)";(e.target as HTMLElement).style.borderColor=T.sageLight}}
              onMouseLeave={e=>{(e.target as HTMLElement).style.background="transparent";(e.target as HTMLElement).style.borderColor="rgba(122,158,126,.45)"}}>
                Enter the Sanctuary
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════
          MAIN SITE
      ══════════════════════════════════════════ */}
      {phase === "site" && (
        <div style={{opacity:siteVisible?1:0,transition:"opacity .7s ease",background:T.parch}}>

          {/* ── TOPBAR ── */}
          <div style={{background:T.bgDark,color:"rgba(168,197,160,.6)",padding:"7px 48px",
            display:"flex",justifyContent:"space-between",alignItems:"center",
            fontSize:"11px",letterSpacing:".09em",borderBottom:"1px solid rgba(122,158,126,.1)"}}>
            <span style={{fontFamily:"'Cormorant Garamond',serif",fontStyle:"italic"}}>
              ✦ &nbsp;Ancient Wisdom. Traditional Healing. Hyderabad.
            </span>
            <span>
              <a href="mailto:info@vagbhataayurveda.com" style={{color:"rgba(168,197,160,.6)",textDecoration:"none"}}>info@vagbhataayurveda.com</a>
              &nbsp;·&nbsp;
              <a href="tel:+919999999999"  style={{color:"rgba(168,197,160,.6)",textDecoration:"none"}}>+91 99999 99999</a>
            </span>
          </div>

          {/* ── NAVBAR ── */}
          <header style={{position:"sticky",top:0,zIndex:50,
            background:"rgba(22,41,26,.94)",backdropFilter:"blur(18px)",
            borderBottom:"1px solid rgba(122,158,126,.13)",
            padding:"0 48px",display:"flex",justifyContent:"space-between",
            alignItems:"center",height:"72px"}}>
            <a href="#" style={{display:"flex",alignItems:"center",gap:"12px",textDecoration:"none"}}>
              <LotusSVG size={38}/>
              <div>
                <div style={{fontFamily:"'Cinzel',serif",fontSize:"17px",fontWeight:800,
                  letterSpacing:".09em",
                  background:"linear-gradient(135deg,#7aaa80,#b5d5b0)",
                  WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text"}}>
                  Vagbhata Ayurveda
                </div>
                <div style={{fontFamily:"'Cormorant Garamond',serif",fontStyle:"italic",
                  fontSize:"10px",color:"rgba(168,197,160,.45)",letterSpacing:".14em",marginTop:"-1px"}}>
                  Panchakarma Wellness Centre
                </div>
              </div>
            </a>
            <nav style={{display:"flex",gap:"32px",alignItems:"center"}}>
              {["About","Doctors","Panchakarma","Treatments","Contact"].map(l=>(
                <a key={l} href={`#${l.toLowerCase()}`} className="nav-link">{l}</a>
              ))}
            </nav>
            <a href="#contact" className="btn-primary" style={{fontSize:"10px",padding:"10px 22px"}}>
              Book Consultation
            </a>
          </header>

          {/* ── HERO ── */}
          <section id="hero" style={{
            minHeight:"100vh",background:`linear-gradient(165deg,${T.bgDark} 0%,${T.bgDeep} 60%)`,
            position:"relative",display:"flex",alignItems:"center",overflow:"hidden",
          }}>
            {/* organic texture */}
            <div style={{position:"absolute",inset:0,backgroundImage:`radial-gradient(circle,rgba(122,158,126,.03) 1px,transparent 1px)`,backgroundSize:"44px 44px"}}/>
            {/* glow orbs */}
            <div style={{position:"absolute",top:"15%",right:"8%",width:"500px",height:"500px",borderRadius:"50%",
              background:"radial-gradient(circle,rgba(90,138,96,.1),transparent 68%)",pointerEvents:"none"}}/>
            <div style={{position:"absolute",bottom:"10%",left:"-4%",width:"380px",height:"380px",borderRadius:"50%",
              background:"radial-gradient(circle,rgba(201,150,58,.07),transparent 68%)",pointerEvents:"none"}}/>

            <div ref={heroRev.ref} className="hero-grid" style={{
              position:"relative",zIndex:2,
              display:"grid",gridTemplateColumns:"1fr 1fr",gap:"72px",alignItems:"center",
              maxWidth:"1240px",margin:"0 auto",padding:"130px 48px 90px",
              opacity:heroRev.visible?1:0,
              animation:heroRev.visible?"fadeLeft .8s ease both":"none",
            }}>
              {/* text */}
              <div>
                <div style={sectionLabel}>
                  <span style={{width:"34px",height:"1px",background:T.sage,display:"block"}}/>
                  Rooted in the Ashtanga Hridayam
                </div>
                <h1 style={{fontFamily:"'Cinzel',serif",fontWeight:800,lineHeight:1.05,
                  fontSize:"clamp(32px,4.5vw,58px)",letterSpacing:".04em",color:"#e8f0e4",marginBottom:"14px"}}>
                  Where Ancient<br/>
                  <span style={{background:"linear-gradient(135deg,#7aaa80,#c0daba)",
                    WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text"}}>
                    Wisdom Heals
                  </span>
                </h1>
                <div style={{fontFamily:"'Cormorant Garamond',serif",fontStyle:"italic",
                  fontSize:"clamp(18px,2.2vw,24px)",color:`rgba(201,150,58,.85)`,
                  marginBottom:"22px",fontWeight:300,letterSpacing:".03em"}}>
                  Panchakarma — The Fivefold Path to Renewal
                </div>
                <p style={{fontSize:"15px",color:"rgba(196,220,180,.55)",lineHeight:1.85,
                  maxWidth:"460px",marginBottom:"36px",fontFamily:"'EB Garamond',serif",fontWeight:400}}>
                  At Vagbhata Ayurveda, we honour the living tradition of Acharya Vagbhata —
                  treating not just the symptom, but the root. Our Vaidyas practise classical
                  Panchakarma and time-tested Ayurvedic protocols to restore your body&rsquo;s
                  innate intelligence, naturally.
                </p>
                <div style={{display:"flex",gap:"14px",flexWrap:"wrap"}}>
                  <a href="#contact" className="btn-primary">Book a Consultation</a>
                  <a href="#panchakarma" className="btn-outline">Explore Panchakarma</a>
                </div>
                {/* stats row */}
                <div style={{display:"flex",gap:"32px",marginTop:"44px",paddingTop:"28px",
                  borderTop:"1px solid rgba(122,158,126,.15)"}}>
                  {[["Traditional","Panchakarma Methods"],["BAMS","Certified Vaidyas"],["100%","Natural Treatments"]].map(([n,l])=>(
                    <div key={n}>
                      <div style={{fontFamily:"'Cinzel',serif",fontSize:"20px",fontWeight:800,
                        color:T.sageLight}}>{n}</div>
                      <div style={{fontSize:"11px",color:"rgba(168,197,160,.45)",
                        letterSpacing:".1em",marginTop:"3px",textTransform:"uppercase"}}>{l}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* visual */}
              <div style={{position:"relative",display:"flex",justifyContent:"center"}}>
                <div style={{position:"relative",maxWidth:"460px",width:"100%"}}>
                  {/* rotating ring */}
                  <div style={{position:"absolute",top:"-18px",right:"-18px",width:"110px",height:"110px",
                    borderRadius:"50%",border:"1px solid rgba(122,158,126,.25)",
                    animation:"rotSlow 22s linear infinite"}}/>
                  <div style={{position:"absolute",bottom:"-12px",left:"-12px",width:"72px",height:"72px",
                    borderRadius:"50%",border:"1px solid rgba(201,150,58,.2)"}}/>
                  {/* image placeholder */}
                  <div style={{
                    width:"100%",aspectRatio:"4/5",borderRadius:"6px",
                    background:`linear-gradient(155deg,rgba(30,58,34,.7),rgba(14,26,15,.9))`,
                    border:"1px solid rgba(122,158,126,.18)",
                    display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:"14px",
                  }}>
                    <LotusSVG size={80}/>
                    <p style={{fontFamily:"'Cormorant Garamond',serif",fontStyle:"italic",
                      color:"rgba(168,197,160,.35)",fontSize:"13px",textAlign:"center",lineHeight:1.6}}>
                      Place your hero image here<br/>(public/hero.jpg)
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ── ABOUT / PHILOSOPHY ── */}
          <section id="about" style={{background:T.parch,padding:"96px 48px",position:"relative",overflow:"hidden"}}>
            {/* top accent line */}
            <div style={{position:"absolute",top:0,left:0,right:0,height:"3px",
              background:`linear-gradient(90deg,transparent,${T.sage},${T.turmeric},${T.sage},transparent)`}}/>
            <div style={{position:"absolute",inset:0,
              backgroundImage:`url("data:image/svg+xml,%3Csvg width='52' height='52' viewBox='0 0 52 52' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23557a5a' fill-opacity='0.028'%3E%3Cpath d='M26 22v4h-4v-4h4zm0-20v4h-4V2h4zm0 40v4h-4v-4h4zM6 22v4H2v-4h4zm40 0v4h-4v-4h4z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`}}/>

            <div ref={aboutRev.ref} className="about-grid" style={{
              maxWidth:"1160px",margin:"0 auto",
              display:"grid",gridTemplateColumns:"1fr 1fr",gap:"72px",alignItems:"center",
              opacity:aboutRev.visible?1:0,animation:aboutRev.visible?"fadeUp .8s ease both":"none",
            }}>
              <div style={{position:"relative"}}>
                <div style={{position:"relative",aspectRatio:"3/4",borderRadius:"6px",
                  background:`linear-gradient(145deg,${T.parchDark},${T.parchDeep})`,
                  border:`1px solid rgba(122,158,126,.2)`,
                  display:"flex",alignItems:"center",justifyContent:"center",
                  overflow:"hidden"}}>
                  {/* Botanical illustration placeholder */}
                  <div style={{textAlign:"center",padding:"40px",color:`rgba(122,158,126,.35)`}}>
                    <svg width="80" height="80" viewBox="0 0 100 100" fill="none">
                      <circle cx="50" cy="50" r="44" stroke="rgba(122,158,126,.3)" strokeWidth="1.5" strokeDasharray="5 5"/>
                      <g transform="translate(50,50)">
                        {[0,72,144,216,288].map(r=>(
                          <path key={r} d="M0,-30 C6,-20 6,-10 0,-2 C-6,-10 -6,-20 0,-30Z"
                            fill="rgba(122,158,126,.4)" transform={`rotate(${r})`}/>
                        ))}
                        <circle r="14" fill="rgba(122,158,126,.15)" stroke="rgba(122,158,126,.4)" strokeWidth="1"/>
                      </g>
                    </svg>
                    <p style={{fontFamily:"'Cormorant Garamond',serif",fontStyle:"italic",
                      fontSize:"13px",marginTop:"12px",lineHeight:1.6}}>
                      Clinic / Doctor photo<br/>(public/about.jpg)
                    </p>
                  </div>
                </div>
                {/* floating badge */}
                <div style={{position:"absolute",bottom:"-18px",right:"-18px",
                  background:T.bgMid,color:T.sagePale,
                  padding:"18px 22px",borderRadius:"4px",textAlign:"center",
                  boxShadow:`0 16px 36px rgba(0,0,0,.25)`}}>
                  <span style={{fontFamily:"'Cinzel',serif",fontSize:"28px",fontWeight:800,
                    color:T.sageLight,display:"block"}}>5000+</span>
                  <span style={{fontSize:"10px",letterSpacing:".13em",opacity:.7,
                    textTransform:"uppercase",display:"block",marginTop:"2px"}}>Lives Restored</span>
                </div>
              </div>

              <div>
                <div style={sectionLabel}>
                  <span style={{width:"30px",height:"1px",background:T.sage,display:"block"}}/>
                  Our Philosophy
                </div>
                <h2 style={{fontFamily:"'Cinzel',serif",fontWeight:800,
                  fontSize:"clamp(26px,3.5vw,40px)",lineHeight:1.1,letterSpacing:".04em",
                  color:T.textDark,marginBottom:"18px"}}>
                  Healing the Root,<br/>Not the Symptom
                </h2>
                <div style={{display:"flex",justifyContent:"flex-start",marginBottom:"28px"}}>
                  <BotanicalDivider color={T.sage}/>
                </div>
                <p style={{fontFamily:"'EB Garamond',serif",fontSize:"16px",color:T.textMed,
                  lineHeight:1.9,marginBottom:"18px",fontWeight:400}}>
                  Named after the great Acharya Vagbhata — author of the Ashtanga Hridayam — our
                  clinic carries forward a 1400-year-old lineage of holistic healing. We believe
                  that true wellness begins when the body&rsquo;s channels are clear, digestion
                  is strong, and the Doshas are in balance.
                </p>
                <p style={{fontFamily:"'EB Garamond',serif",fontSize:"16px",color:T.textMed,
                  lineHeight:1.9,marginBottom:"26px"}}>
                  Every patient who walks through our door receives an individualised treatment
                  plan rooted in classical Panchakarma, organic herbal medicine, and Ayurvedic
                  lifestyle guidance — no shortcuts, no substitutes.
                </p>
                {/* Sanskrit quote */}
                <div style={{borderLeft:`2px solid ${T.sage}`,paddingLeft:"22px",
                  paddingTop:"14px",paddingBottom:"14px",
                  background:`rgba(122,158,126,.06)`,borderRadius:"0 6px 6px 0",marginBottom:"28px"}}>
                  <blockquote style={{fontFamily:"'Cormorant Garamond',serif",fontStyle:"italic",
                    fontSize:"18px",color:T.textMed,lineHeight:1.65}}>
                    &ldquo;Hitahitam sukham duhkham ayustasya hitahitam — the entirety of life,
                    in all its dimensions, is the subject of Ayurveda.&rdquo;
                  </blockquote>
                  <div style={{fontFamily:"'Cinzel',serif",fontSize:"10px",letterSpacing:".15em",
                    color:T.textLight,marginTop:"8px",textTransform:"uppercase"}}>
                    — Acharya Vagbhata, Ashtanga Hridayam
                  </div>
                </div>
                {/* pillars */}
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"12px"}}>
                  {[
                    {t:"Classical Methods",d:"Pure protocols from Ashtanga Hridayam"},
                    {t:"Personalised Care", d:"Tailored to your Prakriti & current state"},
                    {t:"BAMS Vaidyas",      d:"Qualified, experienced practitioners"},
                    {t:"Organic Medicines", d:"Freshly prepared traditional formulations"},
                  ].map(({t,d})=>(
                    <div key={t} style={{background:"#fff",border:`1px solid rgba(122,158,126,.18)`,
                      borderRadius:"4px",padding:"16px 18px",transition:"all .3s",cursor:"default"}}
                      onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.borderColor="rgba(122,158,126,.45)";(e.currentTarget as HTMLElement).style.transform="translateY(-2px)"}}
                      onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.borderColor="rgba(122,158,126,.18)";(e.currentTarget as HTMLElement).style.transform="none"}}>
                      <div style={{fontFamily:"'Cinzel',serif",fontSize:"12px",color:T.textMed,
                        letterSpacing:".07em",marginBottom:"5px"}}>{t}</div>
                      <div style={{fontSize:"12px",color:T.textLight,lineHeight:1.5}}>{d}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ── DOCTORS ── */}
          <section id="doctors" style={{background:`linear-gradient(170deg,${T.bgMid},${T.bgDark})`,
            padding:"96px 48px",position:"relative",overflow:"hidden"}}>
            <div style={{position:"absolute",inset:0,backgroundImage:`radial-gradient(circle,rgba(122,158,126,.035) 1px,transparent 1px)`,backgroundSize:"48px 48px"}}/>
            <div ref={docRev.ref} style={{maxWidth:"1160px",margin:"0 auto",position:"relative",
              opacity:docRev.visible?1:0,animation:docRev.visible?"fadeUp .8s ease both":"none"}}>
              <div style={{textAlign:"center",marginBottom:"56px"}}>
                <div style={{...sectionLabel,justifyContent:"center"}}>
                  <span style={{width:"28px",height:"1px",background:T.sage,display:"block"}}/>
                  Our Vaidyas
                  <span style={{width:"28px",height:"1px",background:T.sage,display:"block"}}/>
                </div>
                <h2 style={{fontFamily:"'Cinzel',serif",fontWeight:800,
                  fontSize:"clamp(26px,3.5vw,42px)",color:"#e4eee0",letterSpacing:".04em"}}>
                  The Healers Behind the Practice
                </h2>
                <p style={{fontFamily:"'EB Garamond',serif",fontSize:"16px",
                  color:"rgba(196,220,180,.5)",maxWidth:"580px",margin:"14px auto 0",lineHeight:1.8}}>
                  Our team of BAMS-qualified physicians brings decades of combined
                  experience in classical Panchakarma and Ayurvedic medicine.
                </p>
              </div>
              <div className="docs-grid" style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"20px"}}>
                {[
                  {name:"Dr. K. Bhargava",  spec:"Panchakarma Specialist"},
                  {name:"Dr. Mallikarjun",  spec:"Kayachikitsa & Panchakarma"},
                  {name:"Dr. Usha",         spec:"Women's Health & Panchakarma"},
                  {name:"Dr. ——",           spec:"Specialisation to be added"},
                ].map(({name,spec},i)=>(
                  <div key={i} className="doc-card" style={{
                    background:"rgba(22,41,26,.6)",border:"1px solid rgba(122,158,126,.13)",
                    borderRadius:"4px",overflow:"hidden",textAlign:"center",
                    transition:"all .3s",cursor:"default",
                  }}
                  onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.transform="translateY(-4px)";(e.currentTarget as HTMLElement).style.borderColor="rgba(122,158,126,.4)"}}
                  onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.transform="none";(e.currentTarget as HTMLElement).style.borderColor="rgba(122,158,126,.13)"}}>
                    {/* photo placeholder */}
                    <div className="doc-img" style={{
                      height:"240px",background:`linear-gradient(155deg,rgba(30,58,34,.5),rgba(14,26,15,.8))`,
                      display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
                      gap:"10px",border:"none",transition:"border-color .3s",
                      borderBottom:"1px solid rgba(122,158,126,.1)",
                    }}>
                      <div style={{width:"72px",height:"72px",borderRadius:"50%",
                        background:`rgba(122,158,126,.15)`,border:`1px solid rgba(122,158,126,.3)`,
                        display:"flex",alignItems:"center",justifyContent:"center"}}>
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke={T.sage} strokeWidth="1.5" strokeLinecap="round"/>
                          <circle cx="12" cy="7" r="4" stroke={T.sage} strokeWidth="1.5"/>
                        </svg>
                      </div>
                      <span style={{fontFamily:"'Cormorant Garamond',serif",fontStyle:"italic",
                        fontSize:"11px",color:"rgba(168,197,160,.3)"}}>Photo placeholder</span>
                    </div>
                    <div style={{padding:"20px 16px"}}>
                      <div style={{fontFamily:"'Cinzel',serif",fontSize:"14px",fontWeight:600,
                        color:T.sagePale,letterSpacing:".06em",marginBottom:"6px"}}>{name}</div>
                      <div style={{fontFamily:"'Cormorant Garamond',serif",fontStyle:"italic",
                        fontSize:"13px",color:"rgba(168,197,160,.5)"}}>{spec}</div>
                      <div style={{display:"inline-block",marginTop:"10px",padding:"4px 12px",
                        background:"rgba(122,158,126,.1)",border:"1px solid rgba(122,158,126,.2)",
                        borderRadius:"20px",fontSize:"10px",letterSpacing:".12em",
                        color:T.sage,textTransform:"uppercase",fontFamily:"'Cinzel',serif"}}>BAMS</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ── PANCHAKARMA ── */}
          <section id="panchakarma" style={{background:T.parch,padding:"96px 48px",position:"relative"}}>
            <div style={{position:"absolute",inset:0,
              backgroundImage:`url("data:image/svg+xml,%3Csvg width='52' height='52' viewBox='0 0 52 52' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23557a5a' fill-opacity='0.025'%3E%3Cpath d='M26 22v4h-4v-4h4zm0-20v4h-4V2h4z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`}}/>
            <div ref={panchaRev.ref} style={{maxWidth:"1160px",margin:"0 auto",position:"relative",
              opacity:panchaRev.visible?1:0,animation:panchaRev.visible?"fadeUp .8s ease both":"none"}}>
              <div style={{textAlign:"center",marginBottom:"56px"}}>
                <div style={{...sectionLabel,justifyContent:"center"}}>
                  <span style={{width:"28px",height:"1px",background:T.sage,display:"block"}}/>
                  The Five Purifications
                  <span style={{width:"28px",height:"1px",background:T.sage,display:"block"}}/>
                </div>
                <h2 style={{fontFamily:"'Cinzel',serif",fontWeight:800,
                  fontSize:"clamp(26px,3.5vw,44px)",color:T.textDark,letterSpacing:".04em",marginBottom:"10px"}}>
                  पञ्चकर्म — Panchakarma
                </h2>
                <div style={{display:"flex",justifyContent:"center",marginBottom:"20px"}}>
                  <BotanicalDivider color={T.sage}/>
                </div>
                <p style={{fontFamily:"'EB Garamond',serif",fontSize:"16px",color:T.textLight,
                  maxWidth:"600px",margin:"0 auto",lineHeight:1.9}}>
                  Panchakarma is Ayurveda&rsquo;s most profound purification system — a systematic
                  protocol described by Vagbhata himself to eliminate Doshas at their root,
                  restore Agni, and renew the body&rsquo;s deepest tissues.
                </p>
              </div>
              <div className="pancha-grid" style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:"14px",marginBottom:"48px"}}>
                {[
                  {num:"01",sk:"वमन",    name:"Vamana",       desc:"Therapeutic emesis — clears excess Kapha from the upper body and airways."},
                  {num:"02",sk:"विरेचन", name:"Virechana",    desc:"Purgation therapy — purifies the liver, blood, and intestines of Pitta."},
                  {num:"03",sk:"बस्ति",  name:"Basti",        desc:"Medicated enema — the most powerful Vata-pacifying karma in all of Ayurveda."},
                  {num:"04",sk:"नस्य",   name:"Nasya",        desc:"Nasal administration of oils — cleanses the head, sinuses, and sense organs."},
                  {num:"05",sk:"रक्त",   name:"Raktamokshana",desc:"Blood purification — removes toxins from the blood to heal skin and inflammatory disorders."},
                ].map(({num,sk,name,desc})=>(
                  <div key={name} className="pancha-card" style={{
                    background:"#fff",border:`1px solid rgba(122,158,126,.18)`,
                    borderRadius:"4px",padding:"24px 18px",textAlign:"center",
                    transition:"all .35s",cursor:"default",
                    borderBottom:`3px solid transparent`,
                  }}
                  onMouseEnter={e=>{
                    const el=e.currentTarget as HTMLElement;
                    el.style.transform="translateY(-5px)";
                    el.style.borderBottomColor=T.sage;
                    el.style.boxShadow="0 16px 40px rgba(0,0,0,.1)";
                  }}
                  onMouseLeave={e=>{
                    const el=e.currentTarget as HTMLElement;
                    el.style.transform="none";
                    el.style.borderBottomColor="transparent";
                    el.style.boxShadow="none";
                  }}>
                    <div style={{fontFamily:"'Cinzel',serif",fontSize:"10px",
                      color:"rgba(122,158,126,.45)",letterSpacing:".2em",marginBottom:"10px"}}>{num}</div>
                    <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"22px",
                      color:T.sage,fontWeight:600,marginBottom:"5px",fontStyle:"italic"}}>{sk}</div>
                    <div style={{fontFamily:"'Cinzel',serif",fontSize:"12px",
                      color:T.textDark,letterSpacing:".07em",marginBottom:"10px"}}>{name}</div>
                    <div style={{fontSize:"12px",color:T.textLight,lineHeight:1.65,
                      fontFamily:"'EB Garamond',serif"}}>{desc}</div>
                  </div>
                ))}
              </div>
              {/* benefits strip */}
              <div style={{background:"#fff",border:`1px solid rgba(122,158,126,.18)`,
                borderRadius:"4px",padding:"40px 44px",
                display:"grid",gridTemplateColumns:"1fr 1fr",gap:"44px",alignItems:"center"}}>
                <div>
                  <h3 style={{fontFamily:"'Cinzel',serif",fontSize:"22px",color:T.textDark,
                    letterSpacing:".06em",marginBottom:"14px"}}>Why choose Panchakarma?</h3>
                  <p style={{fontFamily:"'EB Garamond',serif",fontSize:"15px",color:T.textMed,
                    lineHeight:1.85,marginBottom:"20px"}}>
                    Unlike symptomatic relief, Panchakarma addresses the disease at its origin —
                    clearing blocked channels (Srotas), reigniting Agni, and expelling the
                    accumulated Ama that is the true cause of most chronic conditions.
                  </p>
                  <ul style={{listStyle:"none",display:"flex",flexDirection:"column",gap:"10px"}}>
                    {["Deep cellular detoxification",
                      "Restoration of Dosha balance",
                      "Relief from chronic & lifestyle disorders",
                      "Profound mental clarity and calm",
                      "Strengthened immunity",
                      "Anti-aging and tissue rejuvenation"].map(b=>(
                      <li key={b} style={{display:"flex",alignItems:"center",gap:"10px",
                        fontFamily:"'EB Garamond',serif",fontSize:"15px",color:T.textMed}}>
                        <span style={{width:"18px",height:"18px",borderRadius:"50%",
                          background:`rgba(122,158,126,.12)`,border:`1px solid rgba(122,158,126,.3)`,
                          display:"inline-flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
                            <path d="M5 13l4 4L19 7" stroke={T.sage} strokeWidth="2.5" strokeLinecap="round"/>
                          </svg>
                        </span>
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"12px"}}>
                  {[["7–21","Days for Full Programme"],["Classical","Vagbhata Protocols"],
                    ["5 Karmas","Integrated System"],["Holistic","Body, Mind & Spirit"]].map(([n,l])=>(
                    <div key={n} style={{background:`linear-gradient(145deg,rgba(122,158,126,.08),rgba(122,158,126,.04))`,
                      border:`1px solid rgba(122,158,126,.15)`,borderRadius:"4px",
                      padding:"18px",textAlign:"center"}}>
                      <span style={{fontFamily:"'Cinzel',serif",fontSize:"22px",color:T.sage,
                        fontWeight:800,display:"block"}}>{n}</span>
                      <span style={{fontSize:"11px",color:T.textLight,letterSpacing:".08em",
                        marginTop:"4px",display:"block"}}>{l}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ── TREATMENTS ── */}
          <section id="treatments" style={{
            background:`linear-gradient(168deg,${T.bgDeep},${T.bgDark})`,
            padding:"96px 48px",position:"relative",overflow:"hidden"}}>
            <div style={{position:"absolute",inset:0,backgroundImage:`radial-gradient(circle,rgba(122,158,126,.03) 1px,transparent 1px)`,backgroundSize:"46px 46px"}}/>
            <div ref={treatRev.ref} style={{maxWidth:"1160px",margin:"0 auto",
              opacity:treatRev.visible?1:0,animation:treatRev.visible?"fadeUp .8s ease both":"none"}}>
              <div style={{textAlign:"center",marginBottom:"52px"}}>
                <div style={{...sectionLabel,justifyContent:"center"}}>
                  <span style={{width:"28px",height:"1px",background:T.sage,display:"block"}}/>
                  What We Offer
                  <span style={{width:"28px",height:"1px",background:T.sage,display:"block"}}/>
                </div>
                <h2 style={{fontFamily:"'Cinzel',serif",fontWeight:800,
                  fontSize:"clamp(26px,3.5vw,42px)",color:"#e4eee0",letterSpacing:".04em"}}>
                  Therapies &amp; Treatments
                </h2>
                <p style={{fontFamily:"'EB Garamond',serif",fontSize:"16px",
                  color:"rgba(196,220,180,.5)",maxWidth:"560px",margin:"14px auto 0",lineHeight:1.8}}>
                  From deep purification programmes to targeted rejuvenation therapies —
                  every treatment we offer follows classical Ayurvedic protocols.
                </p>
              </div>
              <div className="treat-grid" style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"18px"}}>
                {[
                  {icon:"🌿",title:"Abhyanga",         desc:"Full-body synchronised herbal oil massage to nourish tissues, improve circulation and calm Vata."},
                  {icon:"💧",title:"Shirodhara",        desc:"Continuous warm oil stream on the forehead — profoundly effective for stress, anxiety and insomnia."},
                  {icon:"🌾",title:"Kizhi",             desc:"Warm herbal poultice massage — excellent for joint pain, arthritis and musculoskeletal conditions."},
                  {icon:"🍃",title:"Njavara Kizhi",     desc:"Nourishing rice bolus therapy for skin rejuvenation, neurological conditions and anti-aging."},
                  {icon:"🌱",title:"Netra Tarpana",     desc:"Eye rejuvenation therapy using warm medicated ghee — treats eye strain, dryness and early degeneration."},
                  {icon:"🌿",title:"Dietary Consultation",desc:"Personalised Aahara guidance based on your Prakriti to support long-term wellbeing and prevention."},
                ].map(({icon,title,desc})=>(
                  <div key={title} className="treat-card" style={{
                    background:"rgba(22,41,26,.5)",border:"1px solid rgba(122,158,126,.11)",
                    borderRadius:"4px",padding:"28px 24px",transition:"all .35s",cursor:"default",
                    position:"relative",overflow:"hidden",
                  }}
                  onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.transform="translateY(-4px)";(e.currentTarget as HTMLElement).style.borderColor="rgba(122,158,126,.38)"}}
                  onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.transform="none";(e.currentTarget as HTMLElement).style.borderColor="rgba(122,158,126,.11)"}}>
                    <div style={{width:"48px",height:"48px",borderRadius:"4px",
                      background:"rgba(122,158,126,.15)",border:"1px solid rgba(122,158,126,.2)",
                      display:"flex",alignItems:"center",justifyContent:"center",
                      fontSize:"22px",marginBottom:"16px"}}>{icon}</div>
                    <div style={{fontFamily:"'Cinzel',serif",fontSize:"15px",color:T.sagePale,
                      letterSpacing:".05em",marginBottom:"9px"}}>{title}</div>
                    <div style={{fontFamily:"'EB Garamond',serif",fontSize:"14px",
                      color:"rgba(180,210,165,.5)",lineHeight:1.75}}>{desc}</div>
                    <div style={{position:"absolute",bottom:0,left:0,right:0,height:"2px",
                      background:`linear-gradient(90deg,${T.sage},${T.turmeric})`,
                      transform:"scaleX(0)",transformOrigin:"left",transition:"transform .35s"}}/>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ── TESTIMONIALS PLACEHOLDER ── */}
          <section id="testimonials" style={{background:T.parch,padding:"96px 48px"}}>
            <div style={{maxWidth:"1160px",margin:"0 auto",textAlign:"center"}}>
              <div style={{...sectionLabel,justifyContent:"center"}}>
                <span style={{width:"28px",height:"1px",background:T.sage,display:"block"}}/>
                Patient Stories
                <span style={{width:"28px",height:"1px",background:T.sage,display:"block"}}/>
              </div>
              <h2 style={{fontFamily:"'Cinzel',serif",fontWeight:800,
                fontSize:"clamp(24px,3.2vw,38px)",color:T.textDark,letterSpacing:".04em",marginBottom:"14px"}}>
                Voices of Healing
              </h2>
              <div style={{display:"flex",justifyContent:"center",marginBottom:"32px"}}>
                <BotanicalDivider color={T.sage}/>
              </div>
              <div style={{
                background:"rgba(122,158,126,.07)",border:`1px dashed rgba(122,158,126,.35)`,
                borderRadius:"6px",padding:"52px 40px",maxWidth:"680px",margin:"0 auto",
              }}>
                <LotusSVG size={56}/>
                <p style={{fontFamily:"'Cormorant Garamond',serif",fontStyle:"italic",
                  fontSize:"18px",color:T.textLight,lineHeight:1.8,marginTop:"20px"}}>
                  Your patient testimonials will appear here. Record them in your
                  patients&rsquo; own words and we will design this section together
                  in the next update.
                </p>
                <div style={{fontFamily:"'Cinzel',serif",fontSize:"10px",letterSpacing:".18em",
                  color:"rgba(122,158,126,.45)",marginTop:"16px",textTransform:"uppercase"}}>
                  — Section reserved for testimonials —
                </div>
              </div>
            </div>
          </section>

          {/* ── CONTACT ── */}
          <section id="contact" style={{
            background:`linear-gradient(162deg,${T.bgMid},${T.bgDeep})`,
            padding:"96px 48px",position:"relative",overflow:"hidden"}}>
            <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",
              width:"700px",height:"700px",borderRadius:"50%",
              background:"radial-gradient(circle,rgba(90,138,96,.055),transparent 68%)",pointerEvents:"none"}}/>
            <div ref={contactRev.ref} className="contact-grid" style={{
              maxWidth:"1100px",margin:"0 auto",
              display:"grid",gridTemplateColumns:"1fr 1fr",gap:"72px",alignItems:"start",
              opacity:contactRev.visible?1:0,animation:contactRev.visible?"fadeUp .8s ease both":"none",
            }}>
              <div>
                <div style={sectionLabel}>
                  <span style={{width:"28px",height:"1px",background:T.sage,display:"block"}}/>
                  Reach Out
                </div>
                <h2 style={{fontFamily:"'Cinzel',serif",fontWeight:800,
                  fontSize:"clamp(26px,3.5vw,42px)",color:"#e4eee0",letterSpacing:".04em",marginBottom:"14px"}}>
                  Begin Your<br/>Healing Journey
                </h2>
                <p style={{fontFamily:"'EB Garamond',serif",fontSize:"15px",
                  color:"rgba(196,220,180,.5)",lineHeight:1.85,marginBottom:"36px"}}>
                  Our Vaidyas are here to listen, understand your concerns, and guide you
                  toward the most appropriate Ayurvedic path. Reach out to begin.
                </p>
                <div style={{display:"flex",flexDirection:"column",gap:"18px"}}>
                  {[
                    {icon:<svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.5a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.4 2.63h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.53 10.37a16 16 0 0 0 6.11 6.11l1.1-1.1a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21.73 18l.27-1.08z" stroke={T.sage} strokeWidth="1.5"/></svg>,
                      label:"Phone",val:"+91 99999 99999"},
                    {icon:<svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke={T.sage} strokeWidth="1.5"/><polyline points="22,6 12,13 2,6" stroke={T.sage} strokeWidth="1.5" strokeLinecap="round"/></svg>,
                      label:"Email",val:"info@vagbhataayurveda.com"},
                    {icon:<svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke={T.sage} strokeWidth="1.5"/><circle cx="12" cy="10" r="3" stroke={T.sage} strokeWidth="1.5"/></svg>,
                      label:"Address",val:"[Your full address here — update from Google Maps link]"},
                    {icon:<svg width="17" height="17" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke={T.sage} strokeWidth="1.5"/><polyline points="12 6 12 12 16 14" stroke={T.sage} strokeWidth="1.5" strokeLinecap="round"/></svg>,
                      label:"Timings",val:"Monday – Saturday · 8:00 AM – 7:00 PM"},
                  ].map(({icon,label,val})=>(
                    <div key={label} style={{display:"flex",alignItems:"flex-start",gap:"14px"}}>
                      <div style={{width:"40px",height:"40px",flexShrink:0,borderRadius:"4px",
                        background:"rgba(122,158,126,.12)",border:"1px solid rgba(122,158,126,.2)",
                        display:"flex",alignItems:"center",justifyContent:"center"}}>{icon}</div>
                      <div>
                        <div style={{fontSize:"10px",letterSpacing:".14em",color:"rgba(168,197,160,.4)",
                          textTransform:"uppercase",fontFamily:"'Cinzel',serif",marginBottom:"3px"}}>{label}</div>
                        <div style={{fontSize:"14px",color:"rgba(215,235,205,.75)",
                          fontFamily:"'EB Garamond',serif"}}>{val}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {/* form */}
              <div style={{background:"rgba(14,26,15,.65)",border:"1px solid rgba(122,158,126,.14)",
                borderRadius:"4px",padding:"40px"}}>
                <div style={{...sectionLabel,marginBottom:"22px"}}>Book a Consultation</div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"14px",marginBottom:"14px"}}>
                  {[["Full Name","Your name"],["Phone","+91 00000 00000"]].map(([l,p])=>(
                    <div key={l} style={{display:"flex",flexDirection:"column",gap:"7px"}}>
                      <label style={{fontSize:"10px",letterSpacing:".14em",
                        color:"rgba(168,197,160,.45)",textTransform:"uppercase",fontFamily:"'Cinzel',serif"}}>{l}</label>
                      <input placeholder={p} style={{background:"rgba(22,41,26,.5)",
                        border:"1px solid rgba(122,158,126,.18)",borderRadius:"3px",
                        padding:"12px 14px",color:"rgba(215,235,205,.8)",
                        fontFamily:"'EB Garamond',serif",fontSize:"14px",outline:"none"}}/>
                    </div>
                  ))}
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:"7px",marginBottom:"14px"}}>
                  <label style={{fontSize:"10px",letterSpacing:".14em",
                    color:"rgba(168,197,160,.45)",textTransform:"uppercase",fontFamily:"'Cinzel',serif"}}>Email</label>
                  <input placeholder="your@email.com" style={{background:"rgba(22,41,26,.5)",
                    border:"1px solid rgba(122,158,126,.18)",borderRadius:"3px",
                    padding:"12px 14px",color:"rgba(215,235,205,.8)",
                    fontFamily:"'EB Garamond',serif",fontSize:"14px",outline:"none"}}/>
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:"7px",marginBottom:"14px"}}>
                  <label style={{fontSize:"10px",letterSpacing:".14em",
                    color:"rgba(168,197,160,.45)",textTransform:"uppercase",fontFamily:"'Cinzel',serif"}}>Area of Concern</label>
                  <select style={{background:"rgba(22,41,26,.8)",border:"1px solid rgba(122,158,126,.18)",
                    borderRadius:"3px",padding:"12px 14px",color:"rgba(215,235,205,.7)",
                    fontFamily:"'EB Garamond',serif",fontSize:"14px",outline:"none"}}>
                    <option value="">Select a concern…</option>
                    {["Panchakarma Detox","Digestive Disorders","Joint & Musculoskeletal",
                      "Skin Conditions","Stress & Mental Wellness","Women's Health",
                      "Weight Management","General Wellness"].map(o=>(
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:"7px",marginBottom:"18px"}}>
                  <label style={{fontSize:"10px",letterSpacing:".14em",
                    color:"rgba(168,197,160,.45)",textTransform:"uppercase",fontFamily:"'Cinzel',serif"}}>Message</label>
                  <textarea rows={4} placeholder="Tell us a little about your health concerns…"
                    style={{background:"rgba(22,41,26,.5)",border:"1px solid rgba(122,158,126,.18)",
                    borderRadius:"3px",padding:"12px 14px",color:"rgba(215,235,205,.8)",
                    fontFamily:"'EB Garamond',serif",fontSize:"14px",outline:"none",resize:"none"}}/>
                </div>
                <button style={{width:"100%",padding:"14px",
                  background:`linear-gradient(135deg,${T.bgMid},${T.bgDark})`,
                  color:T.sagePale,fontFamily:"'Cinzel',serif",fontSize:"11px",
                  letterSpacing:".2em",textTransform:"uppercase",
                  border:"1px solid rgba(122,158,126,.35)",borderRadius:"3px",
                  cursor:"pointer",transition:"all .3s"}}
                  onMouseEnter={e=>{(e.target as HTMLElement).style.opacity=".85"}}
                  onMouseLeave={e=>{(e.target as HTMLElement).style.opacity="1"}}>
                  Request Consultation
                </button>
              </div>
            </div>
          </section>

          {/* ── FOOTER ── */}
          <footer style={{background:"#070e08",borderTop:"1px solid rgba(122,158,126,.1)",
            padding:"52px 48px 28px"}}>
            <div className="footer-grid" style={{display:"grid",gridTemplateColumns:"2fr 1fr 1fr 1fr",
              gap:"44px",marginBottom:"40px"}}>
              <div>
                <div style={{display:"flex",alignItems:"center",gap:"10px",marginBottom:"12px"}}>
                  <LotusSVG size={32}/>
                  <div>
                    <div style={{fontFamily:"'Cinzel',serif",fontSize:"16px",fontWeight:800,
                      letterSpacing:".09em",
                      background:"linear-gradient(135deg,#7aaa80,#b5d5b0)",
                      WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text"}}>
                      Vagbhata Ayurveda
                    </div>
                    <div style={{fontFamily:"'Cormorant Garamond',serif",fontStyle:"italic",
                      fontSize:"10px",color:"rgba(168,197,160,.38)",letterSpacing:".13em"}}>
                      Panchakarma Wellness Centre
                    </div>
                  </div>
                </div>
                <p style={{fontFamily:"'EB Garamond',serif",fontSize:"13px",
                  color:"rgba(168,197,160,.38)",lineHeight:1.75,maxWidth:"240px"}}>
                  Rooted in the tradition of Acharya Vagbhata&rsquo;s Ashtanga Hridayam,
                  bringing classical Panchakarma healing to Hyderabad.
                </p>
              </div>
              {[
                {h:"Treatments",links:["Panchakarma","Abhyanga","Shirodhara","Kizhi","Njavara Kizhi","Netra Tarpana"]},
                {h:"Information",links:["About Us","Our Doctors","Panchakarma Guide","Testimonials","Contact"]},
                {h:"Contact",links:["+91 99999 99999","info@vagbhataayurveda.com","Hyderabad, Telangana","Mon–Sat: 8AM–7PM"]},
              ].map(({h,links})=>(
                <div key={h}>
                  <h4 style={{fontFamily:"'Cinzel',serif",fontSize:"11px",letterSpacing:".16em",
                    color:"rgba(168,197,160,.5)",textTransform:"uppercase",marginBottom:"16px"}}>{h}</h4>
                  <ul style={{listStyle:"none",display:"flex",flexDirection:"column",gap:"9px"}}>
                    {links.map(l=>(
                      <li key={l}><a href="#" style={{fontFamily:"'EB Garamond',serif",fontSize:"13px",
                        color:"rgba(168,197,160,.38)",textDecoration:"none",
                        transition:"color .25s",letterSpacing:".02em"}}
                        onMouseEnter={e=>{(e.target as HTMLElement).style.color=T.sageLight}}
                        onMouseLeave={e=>{(e.target as HTMLElement).style.color="rgba(168,197,160,.38)"}}>
                        {l}
                      </a></li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div style={{borderTop:"1px solid rgba(122,158,126,.08)",paddingTop:"20px",
              display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <span style={{fontFamily:"'Cormorant Garamond',serif",fontStyle:"italic",
                fontSize:"12px",color:"rgba(168,197,160,.28)"}}>
                © 2026 Vagbhata Ayurveda · All rights reserved
              </span>
              <span style={{fontFamily:"'Cinzel',serif",fontSize:"9px",letterSpacing:".18em",
                color:"rgba(168,197,160,.2)",textTransform:"uppercase"}}>
                Healing rooted in tradition
              </span>
            </div>
          </footer>

        </div>
      )}
    </>
  );
}