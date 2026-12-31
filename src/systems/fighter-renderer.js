import { getTemporaryFighter } from "./temporary-roster.js";
import { drawSpriteAnimation } from "./sprite-animation.js";

function rounded(ctx,x,y,w,h,r,fill){
  ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
}
function line(ctx,points,color,width){
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap="round";ctx.lineJoin="round";
  ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
  for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);
  ctx.stroke();
}
function limb(ctx,points,color,width){line(ctx,points,color,width)}
function drawHead(ctx,style){
  rounded(ctx,-8,-119,16,24,6,"#b87957");
  ctx.fillStyle="#c98d68";ctx.beginPath();ctx.ellipse(0,-145,23,29,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#8b5944";ctx.beginPath();ctx.ellipse(-22,-145,5,8,0,0,Math.PI*2);ctx.ellipse(22,-145,5,8,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=style.hair;ctx.beginPath();ctx.moveTo(-23,-151);ctx.quadraticCurveTo(-29,-184,0,-179);ctx.quadraticCurveTo(29,-183,24,-148);ctx.lineTo(16,-158);ctx.lineTo(8,-165);ctx.lineTo(-1,-157);ctx.lineTo(-13,-164);ctx.lineTo(-19,-151);ctx.closePath();ctx.fill();
  ctx.fillStyle="#211a1a";ctx.beginPath();ctx.ellipse(-8,-145,2.5,3.5,0,0,Math.PI*2);ctx.ellipse(9,-145,2.5,3.5,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle="#704331";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-5,-132);ctx.quadraticCurveTo(0,-129,5,-132);ctx.stroke();
  ctx.strokeStyle=style.secondary;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,-146,24,Math.PI*1.08,Math.PI*1.92);ctx.stroke();
}
function drawFighter(ctx,f,index,groundY,time,assets){
 const style=getTemporaryFighter(f.characterId),x=f.x,face=f.facing||(index?-1:1);
 const action=f.defeated?"Defeat":f.victorious?"Victory":f.hitstun>0?"Hit":f.action||"idle";
 const animationName=action==="Punch"?"punch":action==="Kick"?"kick":action==="Block"?"block":action==="Special Attacks"?"special":action==="Hit"?"hit":action==="Victory"?"victory":action==="Defeat"?"defeat":f.pose==="jump"?"jump":f.pose==="crouch"?"crouch":Math.abs(f.vx||0)>8?"walk":"idle";
 const sprite=assets?.getSpriteSheet?.(f.characterId,animationName);
 if(sprite){
  const actionTimed=["punch","kick","special","hit","victory","defeat"].includes(animationName);
  const elapsed=actionTimed?(f.actionTime||0):time;
  ctx.save();ctx.translate(x,groundY);ctx.scale(face,1);
  drawSpriteAnimation(ctx,sprite.image,sprite.definition,elapsed,-48,-192,96,192);
  ctx.restore();
  ctx.save();ctx.textAlign="center";ctx.font="bold 14px system-ui,sans-serif";ctx.fillStyle="#fff";ctx.shadowColor="#000";ctx.shadowBlur=5;ctx.fillText(style.name,x,groundY-202);ctx.shadowBlur=0;ctx.font="10px system-ui,sans-serif";ctx.fillStyle=style.secondary;ctx.fillText(action!=="idle"?action.toUpperCase():animationName.toUpperCase(),x,groundY-185);ctx.restore();
  return;
 }
 const t=f.actionTime||0;
 const duration=action==="Punch"?.24:action==="Kick"?.34:action==="Special Attacks"?.5:.3;
 const progress=action==="idle"||action==="Hit"?0:Math.min(1,t/duration);
 const windup=progress<0.22?1-progress/0.22:0;
 const attackDrive=progress<0.22?0:progress<0.68?Math.sin(((progress-0.22)/0.46)*Math.PI/2):Math.max(0,1-(progress-0.68)/0.32);
 const swing=attackDrive;
 const moving=action==="idle"&&Math.abs(f.vx||0)>8;
 const stride=moving?Math.sin(time*12+index*Math.PI)*Math.min(1,Math.abs(f.vx||0)/250):0;
 const breath=Math.sin(time*4+index)*2+(moving?Math.abs(stride)*2:0);
 const crouching=f.pose==="crouch"&&action==="idle";
 const jumping=f.pose==="jump"&&action==="idle";
 const jumpLift=jumping?Math.abs(Math.sin(time*5+index))*48:0;
 const punch=action==="Punch",kick=action==="Kick",block=action==="Block",special=action==="Special Attacks",hit=action==="Hit";
 const lean=punch?swing*13-windup*5:kick?swing*5-windup*3:special?swing*8-windup*4:hit?-13:0;
 ctx.save();ctx.translate(x,groundY+breath-jumpLift);ctx.scale(face,crouching?0.72:1);ctx.globalAlpha=f.defeated?.38:1;
 ctx.fillStyle="#03071299";ctx.beginPath();ctx.ellipse(0,4,43,10,0,0,Math.PI*2);ctx.fill();
 ctx.save();ctx.translate(lean,0);
 const rearKick=kick?swing*27:0;
 limb(ctx,[[-12,-59],[-18-stride*10,-34-rearKick+stride*5],[-22-stride*17,-12]],style.accent,17);
 limb(ctx,[[-22-stride*17,-12],[-34-stride*17,-7]],"#151b29",13);
 if(kick){
   limb(ctx,[[12,-60],[25+swing*16,-49-swing*12],[53+swing*45,-38-swing*42]],style.primary,18);
   limb(ctx,[[53+swing*45,-38-swing*42],[68+swing*45,-35-swing*42]],"#151b29",14);
 }else{
   limb(ctx,[[12,-60],[17+stride*10,-34-stride*5],[22+stride*17,-12]],style.primary,18);
   limb(ctx,[[22+stride*17,-12],[37+stride*17,-7]],"#151b29",14);
 }
 ctx.fillStyle=style.primary;ctx.beginPath();ctx.moveTo(-23,-119);ctx.quadraticCurveTo(0,-130,23,-119);ctx.lineTo(29,-67);ctx.quadraticCurveTo(0,-55,-29,-67);ctx.closePath();ctx.fill();
 rounded(ctx,-27,-121,54,13,6,style.accent);
 ctx.fillStyle=style.secondary;ctx.beginPath();ctx.moveTo(-8,-116);ctx.lineTo(0,-104);ctx.lineTo(8,-116);ctx.lineTo(6,-65);ctx.lineTo(-6,-65);ctx.closePath();ctx.fill();
 rounded(ctx,-25,-69,50,9,4,style.accent);
 const rearGuard=block?-15:0;
 limb(ctx,[[-22,-111],[-39-stride*7,-91+rearGuard],[-31-stride*10,-78+rearGuard]],style.primary,14);
 ctx.fillStyle=style.secondary;ctx.beginPath();ctx.arc(-31,-77+rearGuard,9,0,Math.PI*2);ctx.fill();
 let elbow=[34-stride*7,-91],fist=[42-stride*10,-76];
 if(punch){elbow=[37+swing*24-windup*5,-105-swing*5];fist=[55+swing*58-windup*10,-104-swing*3]}
 else if(block){elbow=[34,-118];fist=[40,-137]}
 else if(special){elbow=[35+swing*10-windup*4,-91-swing*27];fist=[45+swing*22-windup*8,-75-swing*52]}
 else if(hit){elbow=[40,-89];fist=[53,-72]}
 limb(ctx,[[22,-111],elbow,fist],style.primary,16);
 ctx.fillStyle=style.secondary;ctx.beginPath();ctx.arc(fist[0],fist[1],11,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=style.secondary;ctx.beginPath();ctx.arc(22,-111,8,0,Math.PI*2);ctx.fill();
 if(block){ctx.strokeStyle="#f6d365";ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,-103,53,-1.15,1.15);ctx.stroke()}
 if(special){
   ctx.shadowColor=style.primary;ctx.shadowBlur=25+10*swing;ctx.fillStyle=style.secondary;
   ctx.beginPath();ctx.arc(58,-101-swing*25,16+4*swing,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
 }
 if(hit){
   ctx.strokeStyle="#fff2a8";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(31,-155);ctx.lineTo(43,-169);ctx.moveTo(43,-155);ctx.lineTo(55,-167);ctx.stroke();
 }
 drawHead(ctx,style);
 ctx.restore();
 ctx.textAlign="center";ctx.font="bold 14px system-ui,sans-serif";ctx.fillStyle="#fff";ctx.shadowColor="#000";ctx.shadowBlur=5;
 ctx.fillText(style.name,x,groundY-202);ctx.shadowBlur=0;
 ctx.font="10px system-ui,sans-serif";ctx.fillStyle=style.secondary;
 ctx.fillText(action!=="idle"?action.toUpperCase():crouching?"CROUCH":jumping?"JUMP":style.subtitle,x,groundY-185);
 ctx.restore();
}
export function drawFighters(ctx,fighters,{groundY=430,time=0,assets=null}={}){
 if(!ctx||!Array.isArray(fighters))throw new TypeError("Canvas context and fighter list are required");
 fighters.forEach((fighter,index)=>{if(fighter&&Number.isFinite(fighter.x))drawFighter(ctx,fighter,index,groundY,time,assets)});
}
