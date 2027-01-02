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
import{TEMPORARY_ROSTER,getTemporaryFighter}from"./systems/temporary-roster.js";
import{applyCharacterDefinition}from"./systems/character-definition.js";
import{updateFighterSelectionPreview}from"./systems/character-select.js";
import{createAIController,updateAI}from"./systems/ai-controller.js";
import{createImpactFeedback,addImpact,updateImpactFeedback,drawImpactFeedback}from"./systems/impact-feedback.js";
import{createComboTracker,recordComboHit,updateComboTracker,clearComboTracker}from"./systems/combo-tracker.js";
import{bindTouchControls}from"./systems/touch-controls.js";

const $=id=>document.getElementById(id);
function showScreen(targetId,hideIds=[]){
 for(const id of hideIds){const panel=$(id);if(panel)panel.hidden=true}
 const target=$(targetId);if(!target)return;
 target.hidden=false;
 target.classList.remove("screen-enter");
 void target.offsetWidth;
 target.classList.add("screen-enter");
}
const canvas=$("game"),ctx=canvas.getContext("2d",{alpha:false});
const stage=new Stage(),input=new InputManager(),scenes=new SceneManager(),assets=new AssetRegistry(),camera=new Camera2D();
const viewport=new Viewport({logicalWidth:960,logicalHeight:540});
const controls=createPlayerController();
let match,mode="local",ai,elapsed=0,enterWasDown=false,updateCount=0,versusTimer=0;
const impactFeedback=createImpactFeedback();
const touchControlsCleanup=bindTouchControls(input,$("touch-controls"));
const touchPlayerTwo=$("touch-player-two");
const touchPlayerTwoCleanup=bindTouchControls(input,touchPlayerTwo);
function resetTouchInputState(){
 touchControlsCleanup.reset?.();
 touchPlayerTwoCleanup.reset?.();
 input.clear();
 controls.previous.forEach(keys=>keys.clear());
}
function syncTouchPlayerMode(){touchPlayerTwo.hidden=$("mode-select").value!=="local"}
syncTouchPlayerMode();
const comboTracker=createComboTracker();
const comboHud={p1:$("p1-combo"),p2:$("p2-combo")};
updateFighterSelectionPreview();
$("select-p1").addEventListener("change",()=>updateFighterSelectionPreview());
$("select-p2").addEventListener("change",()=>updateFighterSelectionPreview());
const hud={round:$("round-label"),status:$("match-status"),p1:$("p1-health"),p2:$("p2-health"),healthValue1:$("p1-health-value"),healthValue2:$("p2-health-value"),w1:$("p1-wins"),w2:$("p2-wins"),continueButton:$("continue-match"),name1:$("p1-name"),name2:$("p2-name"),results:$("results-screen"),resultsKicker:$("results-kicker"),resultsTitle:$("results-title"),resultsWinner:$("results-winner"),resultsScore:$("results-score"),resultsNext:$("results-next-step")};
function selected(id){return getTemporaryFighter(id)}
function makeMatch(){
 clearComboTracker(comboTracker);
 const a=selected($("select-p1").value),b=selected($("select-p2").value);
 match=awaitlessCreate(a,b);
 hud.name1.textContent=a.name;hud.name2.textContent=b.name;
  $("versus-p1-name").textContent=a.name;$("versus-p2-name").textContent=b.name;
  $("versus-p1-role").textContent=a.subtitle;$("versus-p2-role").textContent=b.subtitle;
  const versus=$("versus-screen");versus.hidden=false;versus.classList.remove("is-entering");void versus.offsetWidth;versus.classList.add("is-entering");
  window.clearTimeout(versusTimer);versusTimer=window.setTimeout(()=>{versus.hidden=true;versus.classList.remove("is-entering")},1500);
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
function updateComboHud(){
 const active=updateComboTracker(comboTracker,elapsed);
 const byAttacker=new Map(active.map(entry=>[entry.attackerId,entry]));
 for(const [id,node] of [["player-1",comboHud.p1],["player-2",comboHud.p2]]){
  const entry=byAttacker.get(id);
  node.hidden=!entry||entry.count<2;
  if(entry&&entry.count>=2)node.textContent=`${entry.count} HIT COMBO · ${Math.round(entry.damage)} DAMAGE`;
 }
}
function updateHud(){
 if(!match)return;
 const s=getMatchHudState(match);
 hud.round.textContent=s.roundText;
 hud.status.textContent=match.status==="complete"?`${getTemporaryFighter(match.winnerId==="player-1"?match.fighters[0].characterId:match.fighters[1].characterId).name} WINS THE MATCH`:s.statusText;
 hud.p1.style.width=`${s.firstHealth}%`;hud.p2.style.width=`${s.secondHealth}%`;
 hud.healthValue1.textContent=`${Math.ceil(match.fighters[0].health)} / ${Math.ceil(match.fighters[0].maxHealth)}`;
 hud.healthValue2.textContent=`${Math.ceil(match.fighters[1].health)} / ${Math.ceil(match.fighters[1].maxHealth)}`;
 hud.p1.parentElement.setAttribute("aria-valuenow",String(Math.round(s.firstHealth)));
 hud.p2.parentElement.setAttribute("aria-valuenow",String(Math.round(s.secondHealth)));
 hud.w1.textContent=s.firstWins;hud.w2.textContent=s.secondWins;
 hud.continueButton.hidden=match.status==="active";hud.continueButton.textContent=match.status==="complete"?"PLAY AGAIN":"CONTINUE";
 const terminal=match.status!=="active";hud.results.hidden=!terminal;
 if(terminal){
  const winner=match.fighters.find(fighter=>fighter.victorious);
  const winnerName=winner?getTemporaryFighter(winner.characterId).name:"";
  hud.resultsKicker.textContent=match.status==="complete"?"MATCH RESULT":"ROUND RESULT";
  hud.resultsTitle.textContent=match.status==="complete"?"MATCH VICTORY":`ROUND ${match.roundNumber} COMPLETE`;
  hud.resultsWinner.textContent=match.status==="complete"?winnerName+" WINS THE MATCH":winnerName+" TAKES THE ROUND";
  hud.resultsScore.textContent=`${s.firstWins} — ${s.secondWins}`;
  hud.resultsNext.textContent=match.status==="complete"?"The match is complete. Play again to restart.":`Continue to Round ${match.roundNumber+1}`;
 }
}
function continueMatch(){if(!match)return;if(match.status==="round-over")resetRound(match);else if(match.status==="complete")resetMatch(match);controls.previous.forEach(keys=>keys.clear());updateHud()}
function resize(){const width=canvas.clientWidth,height=canvas.clientHeight;if(!viewport.resize(width,height,window.devicePixelRatio||1))return;canvas.width=viewport.pixelWidth;canvas.height=viewport.pixelHeight}
const observer=new ResizeObserver(resize);observer.observe(canvas);window.addEventListener("orientationchange",resize);resize();

const settingsKeys={reducedMotion:"gfr.settings.reducedMotion",highContrast:"gfr.settings.highContrast"};
function readSetting(key){try{return window.localStorage.getItem(key)==="true"}catch{return false}}
function saveSetting(key,value){try{window.localStorage.setItem(key,String(value));return true}catch{return false}}
function applySettings(){
 const reduced=$("setting-reduced-motion").checked,contrast=$("setting-high-contrast").checked;
 document.documentElement.classList.toggle("reduced-motion",reduced);
 document.documentElement.classList.toggle("high-contrast",contrast);
 const saved=saveSetting(settingsKeys.reducedMotion,reduced)&&saveSetting(settingsKeys.highContrast,contrast);
 $("settings-save-status").textContent=saved?"Preferences saved on this device.":"Preferences apply for this session; device storage is unavailable.";
}
function openSettings(){
 showScreen("settings-screen",["main-menu","setup"]);
 $("setting-reduced-motion").checked=readSetting(settingsKeys.reducedMotion);
 $("setting-high-contrast").checked=readSetting(settingsKeys.highContrast);
 document.documentElement.classList.toggle("reduced-motion",$("setting-reduced-motion").checked);
 document.documentElement.classList.toggle("high-contrast",$("setting-high-contrast").checked);
}
$("menu-settings").addEventListener("click",openSettings);
$("settings-back").addEventListener("click",()=>showScreen("main-menu",["settings-screen"]));
$("settings-reset").addEventListener("click",()=>{
 $("setting-reduced-motion").checked=false;$("setting-high-contrast").checked=false;applySettings();
});
$("setting-reduced-motion").addEventListener("change",applySettings);
$("setting-high-contrast").addEventListener("change",applySettings);

const openSetup=()=>showScreen("setup",["main-menu","settings-screen"]);
$("menu-character-select").addEventListener("click",openSetup);
$("menu-quick-fight").addEventListener("click",()=>{showScreen("game-shell",["main-menu","setup","settings-screen"]);makeMatch()});
$("start-match").addEventListener("click",()=>{showScreen("game-shell",["setup","main-menu","settings-screen"]);makeMatch()});
$("continue-match").addEventListener("click",continueMatch);
$("back-setup").addEventListener("click",()=>{resetTouchInputState();window.clearTimeout(versusTimer);$("versus-screen").hidden=true;showScreen("setup",["game-shell"]);});
$("mode-select").addEventListener("change",()=>{$("difficulty-wrap").hidden=$("mode-select").value!=="ai";syncTouchPlayerMode()});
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
  if(match){if(match.status==="active"){if(ai)updateAI({match,controller:ai,dt,startAction,releaseBlock});const combat=updatePlayerCombat({match,input,controller:controls,dt});for(const hit of combat.hits){const defender=match.fighters.find(f=>f.id===hit.defenderId);if(defender)addImpact(impactFeedback,{x:defender.x,y:GAME_CONFIG.stage.groundY-94,blocked:hit.blocked});if(!hit.blocked)recordComboHit(comboTracker,{attackerId:hit.attackerId,defenderId:hit.defenderId,damage:hit.damage,time:elapsed})}}else{updateRoundPresentation(match,dt)}camera.follow(getCameraTarget(match.fighters,{currentCameraX:camera.x,deadZoneRatio:0.18}),0,0.12);updateComboHud();updateHud()}
 },
 render:()=>{
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle="#0b101a";ctx.fillRect(0,0,canvas.width,canvas.height);viewport.apply(ctx);
  stage.draw(ctx,960,540,camera.x);
  if(match){ctx.save();camera.apply(ctx);drawFighters(ctx,match.fighters,{groundY:GAME_CONFIG.stage.groundY,time:elapsed,assets});ctx.restore()}
  drawImpactFeedback(ctx,impactFeedback);
  scenes.render(ctx,{width:960,height:540});
 }
});
window.GhoniemyFoundation=Object.freeze({config:GAME_CONFIG,stage,input,scenes,assets,camera,viewport,loop,controls,get updateCount(){return updateCount},get match(){return match},get elapsed(){return elapsed},comboTracker,roster:TEMPORARY_ROSTER,matchSystem:Object.freeze({createMatch,resetRound,resetMatch,updateRoundPresentation}),createAIController,updateAI});
function handleVisibilityChange(){
 if(document.hidden){
  loop.stop();
  resetTouchInputState();
 }else if(!loop.running){
  loop.start();
 }
}
document.addEventListener("visibilitychange",handleVisibilityChange);
loop.start();
void loadSpriteManifest("./src/systems/asset-manifest.json",assets).then(report=>{window.GhoniemySpriteLoadReport=report}).catch(error=>{window.GhoniemySpriteLoadReport={loaded:[],failed:[{id:"manifest",reason:error.message}],skipped:[]}});
window.addEventListener("pagehide",()=>{loop.stop();observer.disconnect();touchControlsCleanup();touchPlayerTwoCleanup()},{once:true});
