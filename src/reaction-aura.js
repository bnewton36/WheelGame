// Supplied silhouette matte + original bounded Canvas lightning. Never uses game RNG.
export class ReactionAura{
 constructor(canvas){this.canvas=canvas;}
 stop(){this.generation=(this.generation??0)+1;cancelAnimationFrame(this.frame);this.frame=null;this.canvas.hidden=true;}
 async start(rarity,preset='animated-lightning'){
  this.stop();const generation=this.generation,image=new Image();image.src='/public/reactions/memes/aura-silhouette.png';await image.decode();if(generation!==this.generation)return;
  const canvas=this.canvas;canvas.hidden=false;canvas.width=720;canvas.height=560;
  const ctx=canvas.getContext('2d'),start=performance.now(),color=preset==='golden-shockwave'?'#ffd77b':rarity==='mythic'?'#b59aff':rarity==='legendary'?'#ffd77b':rarity==='common'?'#b7c5da':'#80eaff';
  const draw=now=>{
   const t=(now-start)/1000;ctx.clearRect(0,0,720,560);ctx.fillStyle='#03040a';ctx.fillRect(0,0,720,560);
   const center=ctx.createRadialGradient(360,260,20,360,260,330);center.addColorStop(0,color+'b0');center.addColorStop(.4,color+'45');center.addColorStop(1,'#03040a');ctx.fillStyle=center;ctx.fillRect(0,0,720,560);
   ctx.save();ctx.translate(360,280);const zoom=1+Math.min(t/1.5,1)*(preset==='cosmic-explosion'?.32:.19);ctx.scale(zoom,zoom);
   if(preset==='golden-shockwave'){
    // Expanding gold pressure rings, rather than a flash or particle burst.
    for(let ring=0;ring<4;ring++){const phase=(t*.45+ring*.25)%1;ctx.beginPath();ctx.ellipse(0,60,35+phase*400,12+phase*130,-.08,0,Math.PI*2);ctx.strokeStyle=color;ctx.globalAlpha=(1-phase)*.85;ctx.lineWidth=9*(1-phase)+1;ctx.stroke();}
   }
   if(preset==='cosmic-explosion'){
    for(let ray=0;ray<28;ray++){const angle=ray*Math.PI*2/28+t*.04,inner=105+Math.sin(ray*5+t)*20;ctx.beginPath();ctx.moveTo(Math.cos(angle)*inner,Math.sin(angle)*inner);ctx.lineTo(Math.cos(angle)*480,Math.sin(angle)*480);ctx.strokeStyle=color;ctx.globalAlpha=.12+Math.sin(ray+t)*.05;ctx.lineWidth=ray%4?2:8;ctx.stroke();}
    ctx.beginPath();ctx.arc(0,0,125+Math.min(t,1)*200,0,Math.PI*2);ctx.strokeStyle='#e8ddff';ctx.lineWidth=5;ctx.globalAlpha=Math.max(.05,1-t);ctx.stroke();
   }
   if(preset==='reality-distortion'){
    ctx.transform(1,Math.sin(t*2)*.035,Math.sin(t*1.7)*.14,1,0,0);
    for(let echo=3;echo>0;echo--){ctx.globalAlpha=.16;ctx.drawImage(image,-155+Math.sin(t*2+echo)*echo*17,-200,310,395);}
   }
   // Slow breathing energy sheets, with discrete branching lines; no strobe flashes.
   for(let ring=0;ring<4;ring++){ctx.beginPath();ctx.ellipse(0,30,70+ring*29+Math.sin(t*2+ring)*8,210+ring*9,Math.sin(t*.45+ring)*.13,0,Math.PI*2);ctx.strokeStyle=color;ctx.globalAlpha=.11+ring*.025;ctx.lineWidth=2;ctx.stroke();}
   ctx.globalAlpha=.8;
   for(let bolt=0;bolt<(preset==='golden-shockwave'?2:preset==='reality-distortion'?4:7);bolt++){
    const side=bolt%2?-1:1,base=side*(80+bolt*16);ctx.beginPath();ctx.moveTo(base,-280);
    for(let j=0;j<11;j++){const y=-250+j*52,x=base+Math.sin(j*8.7+bolt*4+t*2)*22+Math.sin(t+j)*8;ctx.lineTo(x,y);if(j===5){ctx.lineTo(x+side*35,y-12);ctx.moveTo(x,y);}}
    ctx.strokeStyle=color;ctx.shadowColor=color;ctx.shadowBlur=12;ctx.lineWidth=bolt%3?2:3.5;ctx.stroke();
   }
   ctx.globalAlpha=1;ctx.shadowColor=color;ctx.shadowBlur=28;ctx.drawImage(image,-155,-200,310,395);ctx.shadowBlur=0;
   ctx.shadowColor='#fff';ctx.shadowBlur=18;ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(-9,-123,6,1.7,-.15,0,Math.PI*2);ctx.ellipse(9,-123,6,1.7,.15,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
   ctx.restore();this.frame=requestAnimationFrame(draw);
  };
  this.frame=requestAnimationFrame(draw);
 }
}
