// One palette is shared by the canvas sectors and the readable outcome key.
export const wheelColors=['#adc6fa','#d8c7f4','#a9dec7','#f4d77d','#f4b7a5','#9bd9df','#c1ccef','#e6bcd7','#b7d695','#f0c799','#b8d9ed','#d7c8aa'];
export function paintWheel(canvas,options,angle=0){
 if(!canvas)return;
 const ctx=canvas.getContext('2d'),size=canvas.width,center=size/2;
 ctx.clearRect(0,0,size,size);ctx.save();ctx.translate(center,center);
 ctx.beginPath();ctx.arc(0,0,384,0,Math.PI*2);ctx.fillStyle='#18233d';ctx.fill();
 ctx.beginPath();ctx.arc(0,0,377,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();
 ctx.rotate(angle);const total=options.reduce((sum,o)=>sum+o.weight,0);let start=-Math.PI/2;
 for(let i=0;i<options.length;i++){
  const option=options[i],arc=option.weight/total*Math.PI*2,end=start+arc,mid=start+arc/2;
  ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,369,start,end);ctx.closePath();ctx.fillStyle=wheelColors[i%wheelColors.length];ctx.fill();ctx.strokeStyle='#18233d';ctx.lineWidth=1.5;ctx.stroke();
  if(arc>=.13){
   ctx.save();ctx.rotate(mid);ctx.translate(246,0);if(Math.cos(mid+angle)<0)ctx.rotate(Math.PI);
   ctx.fillStyle='#18233d';ctx.textAlign='center';ctx.textBaseline='middle';
   const large=arc>.3;ctx.font=`600 ${large?28:23}px "Segoe UI", sans-serif`;
   const words=option.name.split(' '),lines=[];let line='';
   for(const word of words){if(line&&ctx.measureText(`${line} ${word}`).width>220){lines.push(line);line=word;}else line=line?`${line} ${word}`:word;}
   if(line)lines.push(line);
   const maxLines=large?2:1,visible=lines.slice(0,maxLines);
   if(lines.length>maxLines)visible[maxLines-1]=visible[maxLines-1].slice(0,15)+'…';
   visible.forEach((text,index)=>ctx.fillText(text,0,(index-(visible.length-1)/2)*34,225));
   ctx.restore();
  }
  start=end;
 }
 ctx.restore();
}
