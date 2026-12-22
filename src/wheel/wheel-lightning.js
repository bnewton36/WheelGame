// Locally seeded branching shapes, unrelated to gameplay randomness.
export function lightningPath(ctx,{length=100,width=16,seed=1,branches=true}){
 let n=seed|0;const random=()=>{n=Math.imul(1664525,n)+1013904223|0;return (n>>>0)/4294967296;};ctx.beginPath();ctx.moveTo(0,0);
 for(let i=1;i<=7;i++){const x=length*i/7,y=(random()-.5)*width;ctx.lineTo(x,y);if(branches&&i>2&&i<6){ctx.moveTo(x,y);ctx.lineTo(x+length*.15,y+(random()-.5)*width*2);ctx.moveTo(x,y);}}ctx.stroke();
}
