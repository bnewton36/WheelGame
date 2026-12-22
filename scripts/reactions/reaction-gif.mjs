export function gif(frames,width,height){
 const chunks=[Buffer.from('GIF89a'),Buffer.from([width&255,width>>8,height&255,height>>8,0xf7,0,0])];
 const palette=Buffer.alloc(768);for(let i=0;i<256;i++){palette[i*3]=Math.round((i>>5)*255/7);palette[i*3+1]=Math.round(((i>>2)&7)*255/7);palette[i*3+2]=(i&3)*85;}chunks.push(palette,Buffer.from([0x21,0xff,11]),Buffer.from('NETSCAPE2.0'),Buffer.from([3,1,0,0,0]));
 for(const rgba of frames){chunks.push(Buffer.from([0x21,0xf9,4,0,10,0,0,0,0x2c,0,0,0,0,width&255,width>>8,height&255,height>>8,0,8]));
  const bytes=[];let bits=0,value=0,literals=0;const emit=code=>{value|=code<<bits;bits+=9;while(bits>=8){bytes.push(value&255);value>>>=8;bits-=8;}};emit(256);
  for(let i=0;i<rgba.length;i+=4){if(literals===200){emit(256);literals=0;}emit((rgba[i]>>5)<<5|(rgba[i+1]>>5)<<2|(rgba[i+2]>>6));literals++;}emit(257);if(bits)bytes.push(value&255);
  const buffer=Buffer.from(bytes);for(let i=0;i<buffer.length;i+=255)chunks.push(Buffer.from([Math.min(255,buffer.length-i)]),buffer.subarray(i,i+255));chunks.push(Buffer.from([0]));
 }chunks.push(Buffer.from([0x3b]));return Buffer.concat(chunks);
}
