import { getTemporaryFighter } from "./temporary-roster.js";
function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
export function drawFighters(ctx,fighters,{groundY=430,time=0}={}){
 if(!ctx||!Array.isArray(fighters))throw new TypeError("Canvas context and fighter list are required");
 fighters.forEach((f,i)=>{
  const s=getTemporaryFighter(f.characterId),x=f.x,face=f.facing||(i?-1:1),a=f.action,b=f.blocking;
  ctx.save();ctx.translate(x,groundY+Math.sin(time*4+i)*(a==="idle"?2:0));ctx.scale(face,1);ctx.globalAlpha=f.defeated?.4:1;
  ctx.fillStyle="#050a1288";ctx.beginPath();ctx.ellipse(0,3,42,10,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=s.accent;roundRect(ctx,-23,-58,18,52,7);roundRect(ctx,5,-58,18,52,7);
  ctx.fillStyle="#111827";roundRect(ctx,-28,-12,26,12,5);roundRect(ctx,2,-12,28,12,5);
  ctx.fillStyle=s.primary;roundRect(ctx,-30,-119,60,65,15);ctx.fillStyle=s.secondary;roundRect(ctx,-8,-112,16,52,6);
  ctx.strokeStyle=s.primary;ctx.lineWidth=15;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(-25,-105);ctx.lineTo(-39,b?-102:-78);ctx.stroke();
  ctx.beginPath();ctx.moveTo(25,-105);ctx.lineTo(a==="Punch"?90:39,a==="Punch"?-91:-78);ctx.stroke();
  ctx.fillStyle="#d9a47e";ctx.beginPath();ctx.arc(0,-139,25,0,Math.PI*2);ctx.fill();ctx.fillStyle=s.accent;ctx.beginPath();ctx.arc(0,-147,26,Math.PI,Math.PI*2);ctx.fill();
  ctx.fillStyle="#f8fafc";roundRect(ctx,5,-145,15,7,3);
  if(b){ctx.strokeStyle="#f6d365";ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,-92,48,-1.25,1.25);ctx.stroke()}
  else if(a==="Kick"){ctx.strokeStyle=s.secondary;ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(15,-57);ctx.lineTo(58,-39);ctx.stroke()}
  else if(a==="Special Attacks"){ctx.shadowColor=s.primary;ctx.shadowBlur=24;ctx.fillStyle=s.secondary;ctx.beginPath();ctx.arc(64,-88,18,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0}
  ctx.restore();ctx.save();ctx.textAlign="center";ctx.font="bold 13px system-ui";ctx.fillStyle="#fff";ctx.fillText(s.name,x,groundY-184);ctx.font="10px system-ui";ctx.fillStyle=s.secondary;ctx.fillText(a==="idle"?s.subtitle:a.toUpperCase(),x,groundY-168);ctx.restore();
 });
}
