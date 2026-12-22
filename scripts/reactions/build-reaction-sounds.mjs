// Original deterministic tone compositions. No samples, networking or dependencies.
import {writeFile} from 'node:fs/promises';
const ids=['disbelief','lucky','terrible','comeback','overpowered','contradiction','embarrassing','aura','streak','broken','mastermind','overconfidence'];
for(const [index,id] of ids.entries()){
 const rate=22050,duration=1.15,count=Math.floor(rate*duration),b=Buffer.alloc(44+count*2);
 b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(rate,24);b.writeUInt32LE(rate*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(count*2,40);
 let phase=0;for(let i=0;i<count;i++){const t=i/rate,down=[2,6].includes(index),base=down?280:100+index*32,f=base*(down?Math.exp(-t*2):1+Math.floor(t*5)*.25);phase+=2*Math.PI*f/rate;const envelope=Math.min(1,t/.012)*Math.exp(-t*4)*(1-t/duration);const sample=(Math.sin(phase)*.6+Math.sin(phase*1.5)*.2+Math.sin(2*Math.PI*55*t)*.2)*envelope*.65;b.writeInt16LE(Math.round(sample*32767),44+i*2);}
 await writeFile(`public/reactions/${id}.wav`,b);
}
