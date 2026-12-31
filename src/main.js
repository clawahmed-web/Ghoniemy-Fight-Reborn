import{GAME_CONFIG}from"./config.js";
import{Stage}from"./stage.js";
import{InputManager}from"./input.js";
import{SceneManager}from"./core/scene-manager.js";
import{AssetRegistry}from"./core/asset-registry.js";
import{Camera2D}from"./systems/camera.js";
import{Viewport}from"./systems/viewport.js";
import{GameLoop}from"./core/game-loop.js";
import{createFighter,startAction,releaseBlock,updateFighter,resolveHit,faceOpponents}from"./systems/combat.js";
import{createMatch,recordRoundResult,resetRound,resetMatch}from"./systems/match-controller.js";
import{createPlayerController,updatePlayerCombat}from"./systems/player-controller.js";
import{getMatchHudState}from"./systems/match-hud.js";
import{drawFighterMarkers}from"./systems/fighter-renderer.js";

const canvas=document.querySelector("#game");
const ctx=canvas.getContext("2d",{alpha:false});
const stage=new Stage();
const input=new InputManager();
const scenes=new SceneManager();
const assets=new AssetRegistry();
const camera=new Camera2D();
const viewport=new Viewport({logicalWidth:GAME_CONFIG.render.logicalWidth,logicalHeight:GAME_CONFIG.render.logicalHeight});
const match=createMatch();
const playerController=createPlayerController();
const hud={
  round:document.querySelector("#round-label"),
  status:document.querySelector("#match-status"),
  firstBar:document.querySelector("#p1-health"),
  secondBar:document.querySelector("#p2-health"),
  firstWins:document.querySelector("#p1-wins"),
  secondWins:document.querySelector("#p2-wins"),
  continue:document.querySelector("#continue-hint")
};
let enterWasDown=false;

function updateHud(){
  const state=getMatchHudState(match);
  hud.round.textContent=state.roundText;
  hud.status.textContent=state.statusText;
  hud.firstBar.style.width=`${state.firstHealth}%`;
  hud.secondBar.style.width=`${state.secondHealth}%`;
  hud.firstBar.parentElement.setAttribute("aria-valuenow",String(Math.round(state.firstHealth)));
  hud.secondBar.parentElement.setAttribute("aria-valuenow",String(Math.round(state.secondHealth)));
  hud.firstWins.textContent=String(state.firstWins);
  hud.secondWins.textContent=String(state.secondWins);
  hud.continue.hidden=match.status!=="round-over";
}

function resize(){
  const rect=canvas.getBoundingClientRect();
  if(!viewport.resize(rect.width,rect.height,window.devicePixelRatio||1))return;
  canvas.width=viewport.pixelWidth;
  canvas.height=viewport.pixelHeight;
}
const observer=new ResizeObserver(resize);
observer.observe(canvas);
window.addEventListener("orientationchange",resize);
resize();

const loop=new GameLoop({
  update:dt=>{
    scenes.update(dt);
    const enterDown=input.isDown("enter");
    if(enterDown&&!enterWasDown){
      if(match.status==="round-over")resetRound(match);
      else if(match.status==="complete")resetMatch(match);
      playerController.previous.forEach(keys=>keys.clear());
    }
    enterWasDown=enterDown;
    updatePlayerCombat({match,input,controller:playerController,dt});
    updateHud();
  },
  render:()=>{
    ctx.setTransform(1,0,0,1,0,0);
    ctx.fillStyle="#0b101a";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    viewport.apply(ctx);
    stage.draw(ctx,GAME_CONFIG.render.logicalWidth,GAME_CONFIG.render.logicalHeight,camera.x);
    drawFighterMarkers(ctx,match.fighters,{groundY:GAME_CONFIG.stage.groundY});
    scenes.render(ctx,{width:GAME_CONFIG.render.logicalWidth,height:GAME_CONFIG.render.logicalHeight});
  }
});
updateHud();
loop.start();

window.GhoniemyFoundation=Object.freeze({
  config:GAME_CONFIG,stage,input,scenes,assets,camera,viewport,loop,match,playerController,
  combat:Object.freeze({createFighter,startAction,releaseBlock,updateFighter,resolveHit,faceOpponents}),
  matchSystem:Object.freeze({createMatch,recordRoundResult,resetRound,resetMatch}),
  players:Object.freeze({createPlayerController,updatePlayerCombat}),
  hud:Object.freeze({getMatchHudState,drawFighterMarkers})
});
window.addEventListener("pagehide",()=>{loop.stop();observer.disconnect()},{once:true});
