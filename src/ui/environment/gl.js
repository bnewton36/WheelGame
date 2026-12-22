// Small WebGL2 helpers for the environment renderer: programs, textures, render targets and GPU timing.

export function createContext(canvas){
 try{return canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,premultipliedAlpha:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});}catch{return null;}
}

function shaderError(gl,shader,source,label,type){
 const log=gl.getShaderInfoLog(shader),lines=source.split('\n'),m=/ERROR: \d+:(\d+)/.exec(log),n=m?+m[1]:0;
 return new Error(`${label} ${type===gl.VERTEX_SHADER?'vertex':'fragment'} shader: ${log}\n${lines.slice(Math.max(0,n-3),n+2).map((l,i)=>`${n-2+i}: ${l}`).join('\n')}`);
}

/**
 * A linked program with cached uniform locations. `set(name,value)` picks the call from the value's shape.
 * Compilation is not waited for here: with KHR_parallel_shader_compile, `done()` turns true when the driver has
 * finished, so heavy shaders compile without freezing the page. `check()` (or the first `use()`) verifies the link.
 */
export function createProgram(gl,vertex,fragment,label='program'){
 const program=gl.createProgram(),parallel=gl.getExtension('KHR_parallel_shader_compile');
 const shaders=[[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]].map(([type,source])=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);gl.attachShader(program,s);return {s,type,source};});
 gl.linkProgram(program);
 const locations=new Map(),info=new Map();let checked=false;
 const loc=name=>{if(!locations.has(name))locations.set(name,gl.getUniformLocation(program,name));return locations.get(name);};
 return {
  program,
  done(){return checked||!parallel||gl.isContextLost()||gl.getProgramParameter(program,parallel.COMPLETION_STATUS_KHR);},
  check(){
   if(checked)return this;
   if(!gl.getProgramParameter(program,gl.LINK_STATUS)&&!gl.isContextLost()){
    for(const {s,type,source} of shaders)if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw shaderError(gl,s,source,label,type);
    throw new Error(`${label} link: ${gl.getProgramInfoLog(program)}`);
   }
   for(const {s} of shaders)gl.deleteShader(s);
   const count=gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS)||0;
   for(let i=0;i<count;i++){const u=gl.getActiveUniform(program,i);info.set(u.name.replace(/\[0\]$/,''),u.type);}
   checked=true;return this;
  },
  use(){if(!checked)this.check();gl.useProgram(program);return this;},
  has:name=>info.has(name),
  set(name,value){
   const l=loc(name);if(l===null)return this;const type=info.get(name);
   if(type===gl.INT||type===gl.SAMPLER_2D||type===gl.BOOL)gl.uniform1i(l,value);
   else if(typeof value==='number')gl.uniform1f(l,value);
   else if(type===gl.FLOAT&&value.length>1)gl.uniform1fv(l,value);
   else if(type===gl.FLOAT_VEC4&&value.length>4)gl.uniform4fv(l,value);
   else if(type===gl.FLOAT_VEC3&&value.length>3)gl.uniform3fv(l,value);
   else if(type===gl.FLOAT_VEC2&&value.length>2)gl.uniform2fv(l,value);
   else [,gl.uniform1f,gl.uniform2f,gl.uniform3f,gl.uniform4f][value.length].call(gl,l,...value);
   return this;
  },
  dispose(){gl.deleteProgram(program);}
 };
}

/** Resolves once every program has finished compiling (polling, so the page keeps running), then verifies them. */
export async function whenCompiled(programs){
 while(!programs.every(p=>p.done()))await new Promise(r=>setTimeout(r,16));
 for(const p of programs)p.check();
}

const levels=(w,h)=>Math.floor(Math.log2(Math.max(w,h)))+1;

/** An immutable RGBA8 texture with a full mip chain, optionally filled from an image source. */
export function createTexture(gl,w,h,{source=null,mips=true,filter=gl.LINEAR,wrap=gl.CLAMP_TO_EDGE}={}){
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texStorage2D(gl.TEXTURE_2D,mips?levels(w,h):1,gl.RGBA8,w,h);
 if(source){gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,source);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);}
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mips?gl.LINEAR_MIPMAP_LINEAR:filter);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap);
 if(source&&mips)gl.generateMipmap(gl.TEXTURE_2D);
 return {tex,w,h,mips};
}

/** A framebuffer with one or more mip-mapped colour attachments. */
export function createTarget(gl,w,h,count=1){
 const textures=Array.from({length:count},()=>createTexture(gl,w,h));
 const fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
 textures.forEach((t,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t.tex,0));
 gl.drawBuffers(textures.map((_,i)=>gl.COLOR_ATTACHMENT0+i));
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 return {
  fbo,w,h,textures,
  mip(){for(const t of textures){gl.bindTexture(gl.TEXTURE_2D,t.tex);gl.generateMipmap(gl.TEXTURE_2D);}},
  dispose(){gl.deleteFramebuffer(fbo);for(const t of textures)gl.deleteTexture(t.tex);}
 };
}

/** Measures GPU time per frame with EXT_disjoint_timer_query_webgl2 when the browser offers it. */
export class GpuTimer{
 constructor(gl){this.gl=gl;this.ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');this.pending=[];this.active=null;this.samples=[];}
 begin(){if(!this.ext||this.active||this.pending.length>4)return;const q=this.gl.createQuery();this.gl.beginQuery(this.ext.TIME_ELAPSED_EXT,q);this.active=q;}
 end(){if(!this.active)return;this.gl.endQuery(this.ext.TIME_ELAPSED_EXT);this.pending.push(this.active);this.active=null;}
 poll(){
  const gl=this.gl;if(!this.ext)return;
  const disjoint=gl.getParameter(this.ext.GPU_DISJOINT_EXT);
  while(this.pending.length&&gl.getQueryParameter(this.pending[0],gl.QUERY_RESULT_AVAILABLE)){
   const q=this.pending.shift();if(!disjoint){this.samples.push(gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6);if(this.samples.length>120)this.samples.shift();}
   gl.deleteQuery(q);
  }
 }
 /** Mean GPU milliseconds over the recent frames, or null when not measurable. */
 get ms(){return this.samples.length?this.samples.reduce((a,b)=>a+b,0)/this.samples.length:null;}
 reset(){this.samples.length=0;}
}
