import {sectorPath,WHEEL_RADIUS} from './wheel-geometry.js';
import {RARITY_FX} from './wheel-fx-registry.js';
export function paintMaterials(ctx,segments,time,settings,source){
 if(!settings.internal)return;
 for(const s of segments){const fx=RARITY_FX[s.rarity];if(fx.kind==='flat'||fx.kind==='bright')continue;
  ctx.save();sectorPath(ctx,s);ctx.clip();ctx.rotate(s.mid);const t=time+s.index*.7,color=fx.color,heat=.5+.5*Math.sin(t*1.7),gradient=ctx.createLinearGradient(70,-170,385,170);
  gradient.addColorStop(0,color+'00');gradient.addColorStop(Math.max(.05,Math.min(.9,.45+.3*Math.sin(t*.65))),color+'a0');gradient.addColorStop(1,'#ffffff20');ctx.globalAlpha=Math.min(1,.55*settings.intensity);ctx.fillStyle=gradient;ctx.fillRect(30,-400,360,800);
  if(fx.kind==='prism'&&source){ctx.save();ctx.rotate(-s.mid);ctx.globalAlpha=.8;for(let band=0;band<4;band++){const y=Math.sin(t*.5+band*1.9)*345,offset=Math.sin(t*2+band)*7;ctx.drawImage(source,100,500+y,800,5,-400+offset,y,800,5);}ctx.restore();}
  ctx.globalCompositeOperation='screen';ctx.globalAlpha=Math.min(.8,(.2+heat*.25)*settings.intensity);
  const offset=(t*65)%470-80,shine=ctx.createLinearGradient(offset-30,0,offset+30,0);shine.addColorStop(0,'#ffffff00');shine.addColorStop(.5,'#ffffff');shine.addColorStop(1,'#ffffff00');ctx.fillStyle=shine;ctx.fillRect(0,-400,400,800);
  if(['pressure','vortex','prism'].includes(fx.kind))for(let j=0;j<3;j++){ctx.beginPath();ctx.ellipse(230+Math.sin(t+j)*30,0,90+j*24,25+j*18,t*.2+j,0,Math.PI*2);ctx.strokeStyle=fx.kind==='prism'?['#42edff','#e983ff','#fff18a'][j]:color;ctx.lineWidth=3;ctx.stroke();}
  ctx.restore();ctx.save();ctx.globalAlpha=Math.min(.9,(.5+heat*.4)*settings.intensity);ctx.beginPath();ctx.arc(0,0,WHEEL_RADIUS-3,s.start,s.end);ctx.strokeStyle=color;ctx.lineWidth=fx.kind==='shimmer'?2:6;ctx.stroke();ctx.restore();
 }
}
