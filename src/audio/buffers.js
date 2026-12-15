// Decoded-buffer cache. Each file is fetched and decoded once and shared by every region that
// uses it. Lazily loaded files are evicted least-recently-used once the decoded total passes the
// budget; preloaded files stay resident.
export class BufferCache{
 constructor(ctx,{budget=48*1024*1024,fetchImpl=(...a)=>fetch(...a)}={}){
  this.ctx=ctx;this.budget=budget;this.fetch=fetchImpl;this.entries=new Map();this.derived=new Map();
 }
 get bytes(){let n=0;for(const e of this.entries.values())if(e.buffer)n+=e.buffer.length*e.buffer.numberOfChannels*4;for(const b of this.derived.values())n+=b.length*b.numberOfChannels*4;return n;}
 // Returns the decoded buffer immediately when resident, else null (and starts loading).
 peek(file){const e=this.entries.get(file);if(e?.buffer){e.used=performance.now();return e.buffer;}this.load(file);return null;}
 load(file,{pinned=false}={}){
  let e=this.entries.get(file);
  if(e){e.pinned||=pinned;e.used=performance.now();return e.promise;}
  e={pinned,used:performance.now(),buffer:null,promise:null};this.entries.set(file,e);
  e.promise=this.fetch(file).then(r=>{if(!r.ok)throw new Error(`Audio file unavailable: ${file}`);return r.arrayBuffer();}).then(bytes=>this.ctx.decodeAudioData(bytes)).then(buffer=>{e.buffer=buffer;this.evict();return buffer;}).catch(error=>{this.entries.delete(file);throw error;});
  return e.promise;
 }
 // A reversed copy of one region, cached by file and region. Only Easter eggs use this.
 reversed(file,start,end){
  const key=`${file}#${start}-${end}`;let b=this.derived.get(key);if(b)return b;
  const src=this.peek(file);if(!src)return null;
  const a=Math.floor(start*src.sampleRate),z=Math.min(src.length,Math.ceil(end*src.sampleRate));b=this.ctx.createBuffer(src.numberOfChannels,z-a,src.sampleRate);
  for(let c=0;c<src.numberOfChannels;c++){const from=src.getChannelData(c),to=b.getChannelData(c);for(let i=0;i<z-a;i++)to[i]=from[z-1-i];}
  this.derived.set(key,b);this.evict();return b;
 }
 evict(){
  while(this.bytes>this.budget){
   const victim=[...this.entries.entries()].filter(([,e])=>e.buffer&&!e.pinned).sort((a,b)=>a[1].used-b[1].used)[0];
   if(this.derived.size){this.derived.delete(this.derived.keys().next().value);continue;}
   if(!victim)break;this.entries.delete(victim[0]);
  }
 }
 status(){return [...this.entries.entries()].map(([file,e])=>({file,loaded:!!e.buffer,pinned:e.pinned,bytes:e.buffer?e.buffer.length*e.buffer.numberOfChannels*4:0}));}
}
