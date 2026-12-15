// One WebGL2 context, one set of compiled programs and buffers, shared by every wheel.
// The canvas element moves to whichever wheel is attached (only one wheel is visible at a time).
import {SEG_VS,segFS,QUAD_VS,quadFS,FS_VS,preFS,DOWN_FS,UP_FS,compFS} from './shaders.js';
import {MAX_INSTANCES,INST_FLOATS} from './sim.js';
import {MAX_SEGMENTS,UV_PER_UNIT} from './geometry.js';

let shared;// undefined: not tried yet; null: unavailable

/** @returns {SharedGL|null} */
export function getSharedGL(){
 if(shared!==undefined)return shared;
 try{shared=new SharedGL();}catch(error){console.warn('[vfx] WebGL2 effects unavailable, keeping the Canvas 2D wheel:',error.message);shared=null;}
 return shared;
}
/** For tests and the preview page: forget a lost or disposed context. */
export function resetSharedGL(){shared?.destroy();shared=undefined;}

class SharedGL{
 constructor(){
  const canvas=document.createElement('canvas');
  canvas.className='vfx-layer';canvas.setAttribute('aria-hidden','true');
  const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});
  if(!gl)throw new Error('WebGL2 is not available');
  this.canvas=canvas;this.gl=gl;
  this.hdr=!!gl.getExtension('EXT_color_buffer_float');
  this.tq=gl.getExtension('EXT_disjoint_timer_query_webgl2');
  this.lost=false;this.onLost=null;
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true;this.onLost?.();});
  const hdr=this.hdr;
  this.pSeg=this.program(SEG_VS,segFS(hdr),'segment');
  this.pQuad=this.program(QUAD_VS,quadFS(hdr),'quads');
  this.pPre=this.program(FS_VS,preFS(hdr),'prefilter');
  this.pDown=this.program(FS_VS,DOWN_FS,'down');
  this.pUp=this.program(FS_VS,UP_FS,'up');
  this.pComp=this.program(FS_VS,compFS(hdr),'composite');
  this.emptyVao=gl.createVertexArray();
  const corners=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,corners);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  // segment quads: rect(4) + index(1)
  this.segVao=gl.createVertexArray();gl.bindVertexArray(this.segVao);
  gl.bindBuffer(gl.ARRAY_BUFFER,corners);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  this.segBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.segBuf);gl.bufferData(gl.ARRAY_BUFFER,MAX_SEGMENTS*5*4,gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,20,0);gl.vertexAttribDivisor(1,1);
  gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,1,gl.FLOAT,false,20,16);gl.vertexAttribDivisor(2,1);
  // particles, bolts and scorch: one instanced draw
  this.quadVao=gl.createVertexArray();gl.bindVertexArray(this.quadVao);
  gl.bindBuffer(gl.ARRAY_BUFFER,corners);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  this.instBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.instBuf);gl.bufferData(gl.ARRAY_BUFFER,MAX_INSTANCES*INST_FLOATS*4,gl.DYNAMIC_DRAW);
  for(let k=0;k<3;k++){gl.enableVertexAttribArray(1+k);gl.vertexAttribPointer(1+k,4,gl.FLOAT,false,INST_FLOATS*4,16*k);gl.vertexAttribDivisor(1+k,1);}
  gl.bindVertexArray(null);
  this.baseTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.baseTex);this.texParams(gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
  this.mrt=null;this.mips=[];this.query=null;this.gpuMs=null;this.draws=0;this.px=new Uint8Array(4);
 }
 texParams(filter){const gl=this.gl;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);}
 program(vs,fs,name){const gl=this.gl,p=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error(`${name} shader: ${gl.getShaderInfoLog(s)}`);gl.attachShader(p,s);}
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw new Error(`${name} link: ${gl.getProgramInfoLog(p)}`);
  const cache=new Map();p.u=n=>{let l=cache.get(n);if(l===undefined){l=gl.getUniformLocation(p,n);cache.set(n,l);}return l;};return p;}
 tex(w,h){const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);this.texParams(gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,this.hdr?gl.RGBA16F:gl.RGBA8,w,h,0,gl.RGBA,this.hdr?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,null);return t;}
 /** Effect targets at render scale plus the glow mip chain. Reallocated only when the size or level count changes. */
 ensureTargets(w,h,levels){
  const gl=this.gl;
  if(!this.mrt||this.mrt.w!==w||this.mrt.h!==h){
   if(this.mrt){gl.deleteFramebuffer(this.mrt.fb);this.mrt.t.forEach(t=>gl.deleteTexture(t));}
   const fb=gl.createFramebuffer(),t=[this.tex(w,h),this.tex(w,h),this.tex(w,h)];gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
   t.forEach((x,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,x,0));
   gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1,gl.COLOR_ATTACHMENT2]);
   this.mrt={fb,t,w,h};this.freeMips();}
  if(this.mips.length!==levels||(levels&&this.mips[0].w!==Math.max(1,w>>1))){
   this.freeMips();let mw=w>>1,mh=h>>1;
   for(let i=0;i<levels&&mw>8&&mh>8;i++){const t=this.tex(mw,mh),fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);this.mips.push({t,fb,w:mw,h:mh});mw>>=1;mh>>=1;}}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 }
 freeMips(){for(const m of this.mips){this.gl.deleteTexture(m.t);this.gl.deleteFramebuffer(m.fb);}this.mips=[];}
 uploadBase(source){const gl=this.gl;gl.bindTexture(gl.TEXTURE_2D,this.baseTex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);}
 /** Release GPU memory held for the last wheel (targets); programs stay compiled. */
 releaseTargets(){const gl=this.gl;if(this.mrt){gl.deleteFramebuffer(this.mrt.fb);this.mrt.t.forEach(t=>gl.deleteTexture(t));this.mrt=null;}this.freeMips();}
 destroy(){this.releaseTargets();this.gl.getExtension('WEBGL_lose_context')?.loseContext();this.canvas.remove();}

 bindTex(p,unit,name,t){const gl=this.gl;gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(p.u(name),unit);}
 setView(p,cx,cy,s,w,h){const gl=this.gl;gl.uniform4f(p.u('uView'),cx,cy,s,1/s);gl.uniform2f(p.u('uRes'),w,h);}
 scissor(r,div){const gl=this.gl,x=Math.floor(r[0]/div),y=Math.floor(r[1]/div);gl.scissor(x,y,Math.ceil(r[2]/div)-x,Math.ceil(r[3]/div)-y);}
 fullscreen(p,target,src,dst){const gl=this.gl;gl.bindFramebuffer(gl.FRAMEBUFFER,target.fb);gl.viewport(0,0,dst.w,dst.h);gl.useProgram(p);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,src.t);gl.uniform1i(p.u('uT'),0);gl.uniform2f(p.u('uTexel'),1/src.w,1/src.h);gl.uniform2f(p.u('uDst'),dst.w,dst.h);gl.drawArrays(gl.TRIANGLES,0,3);this.draws++;}

 /**
  * Render one wheel frame.
  * @param {import('./index.js').FrameData} f
  */
 render(f){
  const gl=this.gl;if(this.lost)return;
  this.draws=0;
  if(this.tq&&!this.query){this.query=gl.createQuery();gl.beginQuery(this.tq.TIME_ELAPSED_EXT,this.query);this.query.open=true;}
  this.ensureTargets(f.tw,f.th,f.glowLevels);
  const k=f.tw/f.cw,tcx=f.tw/2,tcy=f.th/2,ts=f.s*k,R=f.rect;// R: union rect in canvas px [x0,y0,x1,y1]
  gl.enable(gl.SCISSOR_TEST);gl.disable(gl.BLEND);
  // 1. effect targets: clear the union, then segments and instances, additively
  gl.bindFramebuffer(gl.FRAMEBUFFER,this.mrt.fb);gl.viewport(0,0,f.tw,f.th);this.scissor(R,1/k);
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  let p=this.pSeg;gl.useProgram(p);this.setView(p,tcx,tcy,ts,f.tw,f.th);
  gl.uniform1f(p.u('uAngle'),f.angle);gl.uniform1i(p.u('uOct'),f.octaves);gl.uniform1f(p.u('uUvPerUnit'),UV_PER_UNIT);
  gl.uniform4fv(p.u('uSeg'),f.segU);gl.uniform4fv(p.u('uSegFx'),f.fxU);gl.uniform4fv(p.u('uSegA'),f.aU);gl.uniform4fv(p.u('uSegB'),f.bU);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.baseTex);gl.uniform1i(p.u('uBase'),0);
  gl.bindVertexArray(this.segVao);gl.bindBuffer(gl.ARRAY_BUFFER,this.segBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,f.rects,0,f.rectCount*5);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,f.rectCount);this.draws++;
  if(f.instCount){p=this.pQuad;gl.useProgram(p);this.setView(p,tcx,tcy,ts,f.tw,f.th);gl.uniform1f(p.u('uAngle'),f.angle);
   gl.bindVertexArray(this.quadVao);gl.bindBuffer(gl.ARRAY_BUFFER,this.instBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,f.inst,0,f.instCount*INST_FLOATS);
   gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,f.instCount);this.draws++;}
  gl.disable(gl.BLEND);gl.bindVertexArray(this.emptyVao);
  // 2. glow from the brightest values only, on the union region of a half-res chain
  const mips=this.mips;
  if(mips.length){
   let div=2/k;this.scissor(R,div);
   const m0=mips[0];gl.bindFramebuffer(gl.FRAMEBUFFER,m0.fb);gl.viewport(0,0,m0.w,m0.h);gl.useProgram(this.pPre);
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.mrt.t[0]);gl.uniform1i(this.pPre.u('uEm'),0);
   gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.mrt.t[1]);gl.uniform1i(this.pPre.u('uOcc'),1);
   gl.uniform2f(this.pPre.u('uTexel'),1/f.tw,1/f.th);gl.uniform2f(this.pPre.u('uDst'),m0.w,m0.h);gl.drawArrays(gl.TRIANGLES,0,3);this.draws++;
   for(let i=1;i<mips.length;i++){div*=2;this.scissor(R,div);this.fullscreen(this.pDown,mips[i],mips[i-1],mips[i]);}
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
   for(let i=mips.length-2;i>=0;i--){div/=2;this.scissor(R,div);this.fullscreen(this.pUp,mips[i],mips[i+1],mips[i]);}
   gl.disable(gl.BLEND);}
  // 3. composite onto the visible canvas, union region only
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,f.cw,f.ch);this.scissor(R,1);
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  p=this.pComp;gl.useProgram(p);
  gl.uniform4f(p.u('uView'),f.cw/2,f.ch/2,f.s,1/f.s);gl.uniform1f(p.u('uAngle'),f.angle);gl.uniform1f(p.u('uUvPerUnit'),UV_PER_UNIT);
  gl.uniform1f(p.u('uBloomS'),f.bloom);gl.uniform1f(p.u('uFrame'),f.time);gl.uniform2f(p.u('uDst'),f.cw,f.ch);gl.uniform1i(p.u('uHasBloom'),mips.length?1:0);
  this.bindTex(p,0,'uEm',this.mrt.t[0]);this.bindTex(p,1,'uOcc',this.mrt.t[1]);this.bindTex(p,2,'uAux',this.mrt.t[2]);this.bindTex(p,3,'uBloom',mips.length?mips[0].t:this.mrt.t[0]);this.bindTex(p,4,'uBase',this.baseTex);
  gl.drawArrays(gl.TRIANGLES,0,3);this.draws++;
  gl.disable(gl.SCISSOR_TEST);
  // GPU timing (EXT_disjoint_timer_query_webgl2), read back a few frames later
  if(this.query?.open){gl.endQuery(this.tq.TIME_ELAPSED_EXT);this.query.open=false;}
  else if(this.query&&gl.getQueryParameter(this.query,gl.QUERY_RESULT_AVAILABLE)){if(!gl.getParameter(this.tq.GPU_DISJOINT_EXT))this.gpuMs=gl.getQueryParameter(this.query,gl.QUERY_RESULT)/1e6;gl.deleteQuery(this.query);this.query=null;}
 }
 /** Measurement only: block until the GPU has finished this frame (1-pixel readback). */
 sync(){const gl=this.gl;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,this.px);}
 /** Clear the visible canvas (used when a wheel goes inactive). */
 clear(){const gl=this.gl;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.SCISSOR_TEST);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);}
}
