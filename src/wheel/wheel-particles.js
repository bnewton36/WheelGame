import {RARITY_FX} from './wheel-fx-registry.js';
import {RIM_RADIUS} from './wheel-geometry.js';
export class WheelParticles{
 constructor(){this.pool=[];this.carry=new Map();this.seed=73421;}
 random(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296;}
 clear(){for(const p of this.pool)p.life=0;this.carry.clear();}
 update(dt,segments,rotation,speed,settings,cap){
  for(const p of this.pool){if(p.life<=0)continue;p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.exp(-dt*.6);p.vy*=Math.exp(-dt*.6);}
  if(!settings.external)return;
  for(const s of segments){const fx=RARITY_FX[s.rarity];if(!fx.rate)continue;const amount=(this.carry.get(s.option.id)??0)+dt*fx.rate*settings.density*Math.min(2,settings.intensity),count=Math.min(5,Math.floor(amount));this.carry.set(s.option.id,amount-count);
   for(let i=0;i<count;i++){let p=this.pool.find(p=>p.life<=0);if(!p){if(this.pool.length>=cap)break;p={};this.pool.push(p);}const a=s.mid+rotation+(this.random()-.5)*Math.min(s.arc,.15),cos=Math.cos(a),sin=Math.sin(a),v=(25+this.random()*65)*settings.auraLength,life=.3+this.random()*.8;
    Object.assign(p,{x:cos*RIM_RADIUS,y:sin*RIM_RADIUS,vx:cos*v-sin*speed*RIM_RADIUS*.12,vy:sin*v+cos*speed*RIM_RADIUS*.12,life,maxLife:life,color:fx.color,size:1+this.random()*2,kind:fx.kind});
   }
  }
 }
 draw(ctx,settings){if(!settings.external)return;ctx.save();ctx.globalCompositeOperation='lighter';for(const p of this.pool){if(p.life<=0)continue;ctx.globalAlpha=Math.max(0,p.life/p.maxLife)*Math.min(1,settings.intensity);ctx.strokeStyle=p.color;ctx.fillStyle=p.color;if(['shimmer','flame','lightning','prism'].includes(p.kind)){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*.045,p.y-p.vy*.045);ctx.lineWidth=p.size;ctx.stroke();}else{ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();}}ctx.restore();}
 get count(){return this.pool.filter(p=>p.life>0).length;}
}
