import {RARITY_FX} from './wheel-fx-registry.js';
import {RIM_RADIUS,TAU} from './wheel-geometry.js';
import {lightningPath} from './wheel-lightning.js';
export function paintAura(ctx,segments,rotation,time,settings,detail){
 if(!settings.external)return;
 for(const s of segments){const fx=RARITY_FX[s.rarity],kind=fx.kind;if(kind==='flat'||kind==='bright')continue;
  ctx.save();ctx.rotate(s.mid+rotation);ctx.translate(RIM_RADIUS,0);
  // Keep a narrow emitter in its own angular lane when rare sectors are crowded.
  // The lane extends outward; it never clips energy at the wheel circumference.
  const nearby=segments.filter(other=>other!==s&&RARITY_FX[other.rarity].rate).reduce((gap,other)=>Math.min(gap,Math.abs(Math.atan2(Math.sin(other.mid-s.mid),Math.cos(other.mid-s.mid)))),Math.PI);
  const lane=Math.max(.002,Math.min(.19,nearby*.46));
  ctx.beginPath();ctx.moveTo(-20,-Math.tan(lane)*(RIM_RADIUS-20));ctx.lineTo(150,-Math.tan(lane)*(RIM_RADIUS+150));ctx.lineTo(150,Math.tan(lane)*(RIM_RADIUS+150));ctx.lineTo(-20,Math.tan(lane)*(RIM_RADIUS-20));ctx.closePath();ctx.clip();
  const t=time+s.index*.63,w=Math.min(42,Math.max(3,s.arc*160)),length=74*settings.auraLength,beat=.72+.28*Math.sin(t*2.4);
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(1,settings.intensity*.8);ctx.strokeStyle=fx.color;ctx.fillStyle=fx.color;ctx.lineWidth=2;ctx.shadowColor=fx.color;ctx.shadowBlur=8*settings.glow;
  if(kind==='shimmer'){ctx.globalAlpha*=.4+.35*Math.sin(t*2);ctx.beginPath();ctx.moveTo(-5,-w);ctx.quadraticCurveTo(10,0,-5,w);ctx.stroke();}
  if(kind==='pulse')for(let j=0;j<3;j++){const p=(t*.4+j/3)%1;ctx.globalAlpha=(1-p)*.65*settings.intensity;ctx.beginPath();ctx.ellipse(p*length*.4,0,7+p*8,w*(.7+p*.3),0,-Math.PI/2,Math.PI/2);ctx.stroke();}
  if(kind==='flame')for(let j=0;j<4+detail;j++){const y=(j/(3+detail)-.5)*w*2,l=length*(.45+.5*(.5+.5*Math.sin(t*3+j*2))),sway=Math.sin(t*4+j)*w*.45;ctx.beginPath();ctx.moveTo(-12,y-4);ctx.bezierCurveTo(l*.3,y-w*.35,l*.75,y+sway,l,y+sway*.3);ctx.bezierCurveTo(l*.5,y+w*.5,l*.15,y+8,-12,y+5);ctx.fillStyle=j%2?'#ffb51c':'#ff600d';ctx.globalAlpha=.6*settings.intensity;ctx.fill();ctx.strokeStyle='#ffe49c';ctx.lineWidth=1;ctx.stroke();}
  if(kind==='pressure'){for(let j=0;j<5;j++){const p=(t*.3+j/5)%1;ctx.globalAlpha=(1-p)*.8*settings.intensity;ctx.beginPath();ctx.moveTo(-12,-w*.8);ctx.bezierCurveTo(length*p,-w*(1+p),length*(p+.25),w*(1+p),-10,w*.8);ctx.strokeStyle=j%2?'#bd77ff':'#7737e8';ctx.lineWidth=3+(1-p)*5;ctx.stroke();}ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(length*.4,-w,length*.8,w*Math.sin(t),length*beat,0);ctx.lineWidth=2;ctx.strokeStyle='#efcaff';ctx.stroke();}
  if(kind==='rays'){for(let j=-2;j<=2;j++){const l=length*(j===0?1.2:.65)*beat;ctx.beginPath();ctx.moveTo(-7,j*w*.3-3);ctx.lineTo(l,j*w*.7);ctx.lineTo(-7,j*w*.3+3);ctx.closePath();ctx.globalAlpha=(j===0?.8:.3)*settings.intensity;ctx.fillStyle=j===0?'#fff7d9':'#ffd56e';ctx.fill();}ctx.beginPath();ctx.ellipse(length*.35,0,4,w*.8,t*.2,0,TAU);ctx.strokeStyle='#ffefbc';ctx.stroke();}
  if(kind==='vortex')for(let j=0;j<3;j++){ctx.save();ctx.translate(length*.35,0);ctx.rotate(t*.7+j);ctx.beginPath();ctx.ellipse(0,0,Math.min(35,w+8),10+j*4,0,0,TAU);ctx.strokeStyle=['#6475ff','#b04bff','#8ceaff'][j];ctx.stroke();const a=t*(1+j*.2)+j*2;ctx.beginPath();ctx.arc(Math.cos(a)*Math.min(35,w+8),Math.sin(a)*(10+j*4),2.5,0,TAU);ctx.fillStyle='#e5eaff';ctx.fill();ctx.restore();}
  if(kind==='lightning'){const epoch=Math.floor(t*9);for(let j=0;j<detail;j++){ctx.save();ctx.rotate((j-(detail-1)/2)*.1);ctx.strokeStyle=j?'#54aaff':'#b8f4ff';ctx.lineWidth=j?1.5:3;lightningPath(ctx,{length:length*(.8+j*.12),width:w*.8+12,seed:epoch+s.index*97+j*127});ctx.restore();}}
  if(kind==='prism'){for(let j=0;j<4;j++){const offset=(j-1.5)*7+Math.sin(t*1.5+j)*3;ctx.beginPath();ctx.moveTo(-10,-w*.5+offset);ctx.quadraticCurveTo(length*.5,-w*.3+offset,length*beat,offset*.7);ctx.quadraticCurveTo(length*.4,w*.6+offset,-10,w*.5+offset);ctx.closePath();ctx.strokeStyle=['#fff','#56eeff','#ff50dd','#ffe74c'][j];ctx.lineWidth=j?2:4;ctx.globalAlpha=(j?.75:.85)*settings.intensity;ctx.stroke();}ctx.beginPath();ctx.moveTo(-10,0);ctx.lineTo(length*beat,0);ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.stroke();}
  ctx.restore();
 }
}
