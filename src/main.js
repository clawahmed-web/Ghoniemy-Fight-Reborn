import{GAME_CONFIG}from"./config.js";
import{Stage}from"./stage.js";
import{InputManager}from"./input.js";
import{SceneManager}from"./core/scene-manager.js";
import{AssetRegistry}from"./core/asset-registry.js";
import{loadSpriteManifest}from"./systems/sprite-asset-loader.js";
import{Camera2D}from"./systems/camera.js";
import{getCameraTarget}from"./systems/camera-follow.js";
import{Viewport}from"./systems/viewport.js";
import{GameLoop}from"./core/game-loop.js";
import{startAction,releaseBlock}from"./systems/combat.js";
import{createMatch,resetRound,resetMatch,updateRoundPresentation}from"./systems/match-controller.js";
import{createPlayerController,updatePlayerCombat}from"./systems/player-controller.js";
import{getMatchHudState}from"./systems/match-hud.js";
import{drawFighters}from"./systems/fighter-renderer.js";
import{drawSpriteAnimation}from"./systems/sprite-animation.js";
import{TEMPORARY_ROSTER,getTemporaryFighter}from"./systems/temporary-roster.js";
import{applyCharacterDefinition}from"./systems/character-definition.js";
import{updateFighterSelectionPreview}from"./systems/character-select.js";
import{createAIController,updateAI}from"./systems/ai-controller.js";
import{createImpactFeedback,addImpact,updateImpactFeedback,drawImpactFeedback}from"./systems/impact-feedback.js";
import{createComboTracker,recordComboHit,updateComboTracker,clearComboTracker}from"./systems/combo-tracker.js";
import{bindTouchControls}from"./systems/touch-controls.js";

const $=id=>document.getElementById(id);
const canvas=$("game"),ctx=canvas.getContext("2d",{alpha:false});
const stage=new Stage(),input=new InputManager(),scenes=new SceneManager(),assets=new AssetRegistry(),camera=new Camera2D();
const viewport=new Viewport({logicalWidth:960,logicalHeight:540});
const controls=createPlayerController();
let match,mode="local",ai,elapsed=0,enterWasDown=false,updateCount=0;
const impactFeedback=createImpactFeedback();
const touchControlsCleanup=bindTouchControls(input,$("touch-controls"));
const comboTracker=createComboTracker();
const comboHud={p1:$("p1-combo"),p2:$("p2-combo")};
updateFighterSelectionPreview();
function renderSelectionPortraits(){
 const ids=[$("select-p1").value,$("select-p2").value];
 ids.forEach((id,index)=>{
  const target=$(`preview-p${index+1}-sprite`),c=target.getContext("2d"),w=target.width,h=target.height;
  c.clearRect(0,0,w,h);
  const sprite=assets.getSpriteSheet(id,"idle");
  if(sprite){
   const scale=Math.min((w-24)/sprite.definition.frameWidth,(h-12)/sprite.definition.frameHeight);
   const dw=sprite.definition.frameWidth*scale,dh=sprite.definition.frameHeight*scale;
   drawSpriteAnimation(c,sprite.image,sprite.definition,performance.now()/1000,(w-dw)/2,(h-dh)/2,dw,dh);
   target.dataset.assetState="approved-sprite";
   target.dataset.character=id;
  }else{
   c.fillStyle="#aeb9c9";c.textAlign="center";c.font="12px Rajdhani,sans-serif";
   c.fillText("APPROVED ART NOT AVAILABLE",w/2,h/2);
   target.dataset.assetState="art-pending";
   target.dataset.character=id;
  }
 });
}
renderSelectionPortraits();


const gallery=$("character-gallery"),galleryCanvas=$("gallery-canvas"),galleryCtx=galleryCanvas.getContext("2d");
let galleryCharacter="ghoniemy",galleryAnimation="idle",galleryFrame=0,galleryVisible=false;
const GALLERY_ANIMATIONS=["idle","walk","punch","kick","block","pistol","ability","jump","crouch","hit","victory","defeat"];
function renderGalleryRoster(){
 const root=$("gallery-roster");root.replaceChildren();
 TEMPORARY_ROSTER.forEach(fighter=>{
  const button=document.createElement("button");button.type="button";button.className="gallery-character"+(fighter.id===galleryCharacter?" is-selected":"");button.dataset.character=fighter.id;
  const figure=document.createElement("span");figure.className="gallery-avatar "+fighter.id+"-avatar";figure.setAttribute("aria-hidden","true");
  const name=document.createElement("strong");name.textContent=fighter.name;
  const role=document.createElement("small");role.textContent=fighter.subtitle;
  button.append(figure,name,role);button.addEventListener("click",()=>selectGalleryCharacter(fighter.id));root.append(button);
 });
}
function selectGalleryCharacter(id){
 const fighter=getTemporaryFighter(id);galleryCharacter=fighter.id;galleryAnimation="idle";galleryFrame=0;
 $("gallery-character-name").textContent=fighter.name;$("gallery-character-role").textContent=fighter.subtitle;
 renderGalleryRoster();renderGalleryAnimations();renderGalleryFrame();
}
function renderGalleryAnimations(){
 const root=$("gallery-animation-list");root.replaceChildren();
 GALLERY_ANIMATIONS.forEach(name=>{
  const button=document.createElement("button");button.type="button";button.className="gallery-animation"+(name===galleryAnimation?" is-active":"");button.textContent=name.toUpperCase();
  const available=Boolean(assets.getSpriteSheet(galleryCharacter,name));button.disabled=!available;
  button.title=available?"Preview "+name:"Animation asset not loaded yet";
  button.addEventListener("click",()=>{galleryAnimation=name;galleryFrame=0;renderGalleryAnimations();renderGalleryFrame()});root.append(button);
 });
}
function renderGalleryFrame(){
 if(!galleryVisible)return;
 const w=galleryCanvas.width,h=galleryCanvas.height;
 galleryCtx.clearRect(0,0,w,h);galleryCtx.fillStyle="#0b1422";galleryCtx.fillRect(0,0,w,h);
 galleryCtx.strokeStyle="#ffffff12";galleryCtx.lineWidth=1;
 for(let y=28;y<h;y+=32){galleryCtx.beginPath();galleryCtx.moveTo(0,y);galleryCtx.lineTo(w,y);galleryCtx.stroke()}
 const sprite=assets.getSpriteSheet(galleryCharacter,galleryAnimation);
 if(sprite){
  const d=sprite.definition,scale=Math.min(300/d.frameWidth,350/d.frameHeight),dw=d.frameWidth*scale,dh=d.frameHeight*scale;
  drawSpriteAnimation(galleryCtx,sprite.image,d,galleryFrame, (w-dw)/2,(h-dh)/2,dw,dh);
  $("gallery-status").textContent=galleryAnimation.toUpperCase()+" · "+d.frameCount+" FRAMES · "+d.fps+" FPS";
 }else{
  const fighter=getTemporaryFighter(galleryCharacter);
  galleryCtx.fillStyle=fighter.primary;galleryCtx.fillRect(w/2-30,h/2-55,60,105);
  galleryCtx.fillStyle=fighter.secondary;galleryCtx.beginPath();galleryCtx.arc(w/2,h/2-82,24,0,Math.PI*2);galleryCtx.fill();
  galleryCtx.fillStyle="#f4f2ed";galleryCtx.textAlign="center";galleryCtx.font="bold 15px system-ui";galleryCtx.fillText(fighter.name,w/2,h/2+95);
  $("gallery-status").textContent="ANIMATION ASSET NOT LOADED · PLACEHOLDER PREVIEW";
 }
}
function openGallery(){
 $("setup").hidden=true;$("game-shell").hidden=true;gallery.hidden=false;galleryVisible=true;
 renderGalleryRoster();selectGalleryCharacter(galleryCharacter);
}
function closeGallery(){galleryVisible=false;gallery.hidden=true;$("setup").hidden=false}
$("open-gallery").addEventListener("click",openGallery);
$("gallery-back").addEventListener("click",closeGallery);
let galleryLastTimestamp=0;
function galleryTick(timestamp){
 if(galleryLastTimestamp&&galleryVisible)galleryFrame+=Math.min((timestamp-galleryLastTimestamp)/1000,0.1);
 galleryLastTimestamp=timestamp;
 renderSelectionPortraits();
 if(galleryVisible)renderGalleryFrame();
 requestAnimationFrame(galleryTick);
}
requestAnimationFrame(galleryTick);

$("select-p1").addEventListener("change",()=>{updateFighterSelectionPreview();renderSelectionPortraits()});
$("select-p2").addEventListener("change",()=>{updateFighterSelectionPreview();renderSelectionPortraits()});
const hud={round:$("round-label"),status:$("match-status"),p1:$("p1-health"),p2:$("p2-health"),w1:$("p1-wins"),w2:$("p2-wins"),continueButton:$("continue-match"),name1:$("p1-name"),name2:$("p2-name")};
function selected(id){return getTemporaryFighter(id)}
function makeMatch(){
 clearComboTracker(comboTracker);
 const a=selected($("select-p1").value),b=selected($("select-p2").value);
 match=awaitlessCreate(a,b);
 hud.name1.textContent=a.name;hud.name2.textContent=b.name;
 ai=$("mode-select").value==="ai"?createAIController({difficulty:$("difficulty").value}):null;
 controls.aiControlled=Boolean(ai);controls.moveSpeeds=[a.definition.stats.moveSpeed,b.definition.stats.moveSpeed];
 controls.controls[1]=ai?{left:"__ai_left",right:"__ai_right",block:"__ai_block",punch:"__ai_punch",kick:"__ai_kick",special:"__ai_special",jump:"__ai_jump",crouch:"__ai_crouch"}:{left:"arrowleft",right:"arrowright",block:"arrowdown",punch:"j",kick:"k",special:"l",jump:"arrowup",crouch:"m"};
 updateHud();
}
function awaitlessCreate(a,b){
 const m=createMatch({maxHealth:100,spawnPositions:[360,600],arenaBounds:{minX:40,maxX:1560}});
 applyCharacterDefinition(m.fighters[0],a.definition);
 applyCharacterDefinition(m.fighters[1],b.definition);
 return m;
}
function updateHud(){
 if(!match)return;
 const s=getMatchHudState(match);
 hud.round.textContent=s.roundText;
 hud.status.textContent=match.status==="complete"?`${getTemporaryFighter(match.winnerId==="player-1"?match.fighters[0].characterId:match.fighters[1].characterId).name} WINS THE MATCH`:s.statusText;
 hud.p1.style.width=`${s.firstHealth}%`;hud.p2.style.width=`${s.secondHealth}%`;
 hud.p1.parentElement.setAttribute("aria-valuenow",String(Math.round(s.firstHealth)));
 hud.p2.parentElement.setAttribute("aria-valuenow",String(Math.round(s.secondHealth)));
 hud.w1.textContent=s.firstWins;hud.w2.textContent=s.secondWins;
 hud.continueButton.hidden=match.status==="active";hud.continueButton.textContent=match.status==="complete"?"PLAY AGAIN":"CONTINUE";
}
function continueMatch(){if(!match)return;if(match.status==="round-over")resetRound(match);else if(match.status==="complete")resetMatch(match);controls.previous.forEach(keys=>keys.clear());updateHud()}
function resize(){const r=canvas.getBoundingClientRect();if(!viewport.resize(r.width,r.height,window.devicePixelRatio||1))return;canvas.width=viewport.pixelWidth;canvas.height=viewport.pixelHeight}
const observer=new ResizeObserver(resize);observer.observe(canvas);window.addEventListener("orientationchange",resize);resize();
$("start-match").addEventListener("click",()=>{$("setup").hidden=true;$("game-shell").hidden=false;makeMatch()});
$("continue-match").addEventListener("click",continueMatch);
$("back-setup").addEventListener("click",()=>{$("game-shell").hidden=true;$("setup").hidden=false});
$("mode-select").addEventListener("change",()=>{$("difficulty-wrap").hidden=$("mode-select").value!=="ai"});
const loop=new GameLoop({
 update:dt=>{
  updateCount+=1;elapsed+=dt;scenes.update(dt);updateImpactFeedback(impactFeedback,dt);
  const enter=input.isDown("enter");
  if(match&&enter&&!enterWasDown){
   if(match.status==="round-over")resetRound(match);
   else if(match.status==="complete")resetMatch(match);
   controls.previous.forEach(keys=>keys.clear());
  }
  enterWasDown=enter;
  if(match){if(match.status==="active"){if(ai)updateAI({match,controller:ai,dt,startAction,releaseBlock});const combat=updatePlayerCombat({match,input,controller:controls,dt});for(const hit of combat.hits){const defender=match.fighters.find(f=>f.id===hit.defenderId);if(defender)addImpact(impactFeedback,{x:defender.x,y:GAME_CONFIG.stage.groundY-94,blocked:hit.blocked});if(!hit.blocked)recordComboHit(comboTracker,{attackerId:hit.attackerId,defenderId:hit.defenderId,damage:hit.damage,time:elapsed})}}else{updateRoundPresentation(match,dt)}camera.follow(getCameraTarget(match.fighters,{currentCameraX:camera.x,deadZoneRatio:0.18}),0,0.12);updateHud()}
 },
 render:()=>{
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle="#0b101a";ctx.fillRect(0,0,canvas.width,canvas.height);viewport.apply(ctx);
  stage.draw(ctx,960,540,camera.x);
  if(match){ctx.save();camera.apply(ctx);drawFighters(ctx,match.fighters,{groundY:GAME_CONFIG.stage.groundY,time:elapsed,assets});ctx.restore()}
  drawImpactFeedback(ctx,impactFeedback);
  scenes.render(ctx,{width:960,height:540});
 }
});
window.GhoniemyFoundation=Object.freeze({config:GAME_CONFIG,stage,input,scenes,assets,camera,viewport,loop,controls,get updateCount(){return updateCount},get match(){return match},get ai(){return ai},roster:TEMPORARY_ROSTER,matchSystem:Object.freeze({createMatch,resetRound,resetMatch,updateRoundPresentation}),createAIController,updateAI});
loop.start();
void loadSpriteManifest("./src/systems/asset-manifest.json",assets).then(report=>{window.GhoniemySpriteLoadReport=report;renderSelectionPortraits()}).catch(error=>{window.GhoniemySpriteLoadReport={loaded:[],failed:[{id:"manifest",reason:error.message}],skipped:[]};renderSelectionPortraits()});
window.addEventListener("pagehide",()=>{loop.stop();observer.disconnect();touchControlsCleanup()},{once:true});
