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

const canvas=document.querySelector("#game");
const ctx=canvas.getContext("2d",{alpha:false});
const stage=new Stage();
const input=new InputManager();
const scenes=new SceneManager();
const assets=new AssetRegistry();
const camera=new Camera2D();
const viewport=new Viewport({logicalWidth:GAME_CONFIG.render.logicalWidth,logicalHeight:GAME_CONFIG.render.logicalHeight});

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
  update:dt=>scenes.update(dt),
  render:()=>{
    ctx.setTransform(1,0,0,1,0,0);
    ctx.fillStyle="#0b101a";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    viewport.apply(ctx);
    stage.draw(ctx,GAME_CONFIG.render.logicalWidth,GAME_CONFIG.render.logicalHeight,camera.x);
    scenes.render(ctx,{width:GAME_CONFIG.render.logicalWidth,height:GAME_CONFIG.render.logicalHeight});
  }
});
loop.start();

window.GhoniemyFoundation=Object.freeze({
  config:GAME_CONFIG,stage,input,scenes,assets,camera,viewport,loop,
  combat:Object.freeze({createFighter,startAction,releaseBlock,updateFighter,resolveHit,faceOpponents}),
  match:Object.freeze({createMatch,recordRoundResult,resetRound,resetMatch}),
  players:Object.freeze({createPlayerController,updatePlayerCombat})
});
window.addEventListener("pagehide",()=>{loop.stop();observer.disconnect()},{once:true});
