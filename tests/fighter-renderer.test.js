import test from "node:test";
import assert from "node:assert/strict";
import { drawFighters } from "../src/systems/fighter-renderer.js";
function context(){const calls=[],points=[],scales=[],translations=[];return{calls,points,scales,translations,save(){},restore(){},translate(x,y){translations.push([x,y])},scale(x,y){scales.push([x,y])},beginPath(){},ellipse(){},quadraticCurveTo(){},closePath(){},fill(){},stroke(){},arc(){},moveTo(x,y){points.push([x,y])},lineTo(x,y){points.push([x,y])},roundRect(){},fillText(v){calls.push(v)}}}
test("renders selected temporary fighter names and action labels",()=>{const c=context();drawFighters(c,[{id:"player-1",characterId:"ember",x:200,facing:1,action:"Punch"},{id:"player-2",characterId:"onyx",x:700,facing:-1,action:"idle"}]);assert.ok(c.calls.includes("EMBER"));assert.ok(c.calls.includes("ONYX"));assert.ok(c.calls.includes("PUNCH"))});
test("rejects invalid renderer input",()=>{assert.throws(()=>drawFighters(null,[]),/Canvas context/);assert.throws(()=>drawFighters(context(),null),/fighter list/)});

test("adds a distinct articulated stride while a fighter moves",()=>{const idle=context(),moving=context();const base={id:"player-1",characterId:"ember",x:200,facing:1,action:"idle",vx:0};drawFighters(idle,[base],{time:0.4});drawFighters(moving,[{...base,vx:250}],{time:0.4});assert.notDeepEqual(moving.points,idle.points)});

test("renders crouch with a lower body scale and jump with vertical lift",()=>{const crouch=context(),jump=context();const fighter={id:"player-1",characterId:"ember",x:200,facing:1,action:"idle"};drawFighters(crouch,[{...fighter,pose:"crouch"}],{time:0.4});drawFighters(jump,[{...fighter,pose:"jump"}],{time:0.4});assert.ok(crouch.scales.some(([,y])=>y===0.78));assert.ok(jump.translations[0][1]<430)});

test("punch animation has different windup and strike poses",()=>{const windup=context(),strike=context();const fighter={id:"player-1",characterId:"ember",x:200,facing:1,action:"Punch"};drawFighters(windup,[{...fighter,actionTime:0.02}],{time:0.4});drawFighters(strike,[{...fighter,actionTime:0.12}],{time:0.4});assert.notDeepEqual(windup.points,strike.points)});

test("uses a registered sprite animation when available",()=>{const c=context(),draws=[];const image={};const assets={getSpriteSheet(key,name){return name==="punch"?{image,definition:{frameWidth:32,frameHeight:48,frameCount:4,fps:10,loop:false,columns:4}}:null}};c.drawImage=(...args)=>draws.push(args);drawFighters(c,[{id:"player-1",characterId:"ember",x:200,facing:1,action:"Punch",actionTime:0.21}],{assets});assert.equal(draws.length,1);assert.equal(draws[0][1],64);assert.equal(draws[0][5],-48)});
test("keeps procedural rendering when a sprite animation is unavailable",()=>{const c=context();drawFighters(c,[{id:"player-1",characterId:"ember",x:200,facing:1,action:"idle"}],{assets:{getSpriteSheet(){return null}}});assert.ok(c.calls.includes("EMBER"))});

test("advances registered walk sprite clips using match elapsed time",()=>{const c=context(),draws=[];c.drawImage=(...args)=>draws.push(args);const image={};const assets={getSpriteSheet(key,name){return name==="walk"?{image,definition:{frameWidth:32,frameHeight:48,frameCount:6,fps:10,loop:true,columns:6}}:null}};const fighter={id:"player-1",characterId:"ghoniemy",x:200,facing:1,action:"idle",vx:180};drawFighters(c,[fighter],{assets,time:0.01});drawFighters(c,[fighter],{assets,time:0.31});assert.equal(draws.length,2);assert.equal(draws[0][1],0);assert.equal(draws[1][1],96);assert.equal(draws[0][5],-48);assert.equal(draws[0][7],96)});


test("prioritizes registered defeat and victory clips over locomotion",()=>{const names=[],draws=[];const c=context();c.drawImage=(...args)=>draws.push(args);const assets={getSpriteSheet(key,name){names.push(name);return{image:{},definition:{frameWidth:32,frameHeight:48,frameCount:4,fps:10,loop:false,columns:4}}}};drawFighters(c,[{id:"ghoniemy",characterId:"ghoniemy",x:200,facing:1,action:"idle",defeated:true,actionTime:0.2}],{assets});drawFighters(c,[{id:"ghoniemy",characterId:"ghoniemy",x:300,facing:1,action:"idle",victorious:true,actionTime:0.3}],{assets});assert.deepEqual(names,["idle","defeat","idle","victory"]);assert.equal(draws.length,2)});


test("routes every supported combat and terminal action to its sprite clip", () => {
 const names = [], c = context();
 c.drawImage = () => {};
 const assets = { getSpriteSheet(key, name) {
  names.push(name);
  return { image: {}, definition: { frameWidth: 32, frameHeight: 48, frameCount: 6, fps: 12, loop: false, columns: 6 } };
 }};
 const fighters = [
  { characterId: "ghoniemy", x: 100, action: "Punch", actionTime: 0.1 },
  { characterId: "ghoniemy", x: 200, action: "Kick", actionTime: 0.1 },
  { characterId: "ghoniemy", x: 300, action: "Special Attacks", actionTime: 0.2 },
  { characterId: "ghoniemy", x: 400, action: "idle", hitstun: 0.1, actionTime: 0.05 },
  { characterId: "ghoniemy", x: 500, action: "Block" },
  { characterId: "ghoniemy", x: 600, action: "idle", victorious: true, actionTime: 0.2 },
  { characterId: "ghoniemy", x: 700, action: "idle", defeated: true, actionTime: 0.2 }
 ];
 drawFighters(c, fighters, { assets, time: 1 });
 assert.deepEqual(names, ["idle", "punch", "idle", "kick", "idle", "pistol", "idle", "hit", "idle", "block", "idle", "victory", "idle", "defeat"]);
});

test("uses neutral line-dummy placeholders with readable labels until approved art exists", () => {
  const c = context();
  drawFighters(c, [
    { id: "p1", characterId: "ember", x: 180, facing: 1, action: "idle" },
    { id: "p2", characterId: "onyx", x: 700, facing: -1, action: "Kick", actionTime: 0.2 }
  ]);
  assert.ok(c.calls.includes("EMBER"));
  assert.ok(c.calls.includes("ONYX"));
  assert.ok(c.calls.includes("TEST DUMMY"));
  assert.ok(c.calls.includes("KICK"));
  assert.ok(c.points.length > 10, "line figures should be drawn from skeletal strokes");
});


test("routes Nadeen's approved Khod Box, Kick, Energy Wave and Victory clips", () => {
 const names = [], c = context(); c.drawImage = () => {};
 const assets = { getSpriteSheet(key, name) { names.push(name); return { image: {}, definition: { frameWidth: 512, frameHeight: 768, frameCount: 6, fps: 12, loop: false, columns: 1 } }; } };
 const fighters = [
  { characterId: "nadeen", x: 100, action: "Punch", actionTime: 0.1 },
  { characterId: "nadeen", x: 200, action: "Kick", actionTime: 0.1 },
  { characterId: "nadeen", x: 300, action: "Special Attacks", actionTime: 0.2 },
  { characterId: "nadeen", x: 400, action: "idle", victorious: true, actionTime: 0.2 }
 ];
 drawFighters(c, fighters, { assets, time: 1 });
 assert.deepEqual(names, ["idle", "khodBox", "idle", "kick", "idle", "ability", "idle", "victory"]);
});


test("keeps approved idle artwork instead of drawing a dummy when an action clip is missing", () => {
 const c=context(),draws=[];c.drawImage=(...args)=>draws.push(args);
 const image={};const assets={getSpriteSheet(key,name){return name==="idle"?{image,definition:{frameWidth:32,frameHeight:48,frameCount:6,fps:6,loop:true,columns:1}}:null}};
 drawFighters(c,[{characterId:"yasmin",x:250,facing:1,action:"Block",actionTime:0.1}],{assets,time:0.2});
 assert.equal(draws.length,1);
 assert.equal(draws[0][0],image);
 assert.deepEqual(c.calls,[]);
});

test("plays Nadeen Khod Box from the action clock rather than global match time", () => {
 const c=context(),draws=[];c.drawImage=(...args)=>draws.push(args);
 const assets={getSpriteSheet(key,name){return name==="khodBox"?{image:{},definition:{frameWidth:32,frameHeight:48,frameCount:6,fps:10,loop:false,columns:1}}:null}};
 drawFighters(c,[{characterId:"nadeen",x:250,facing:1,action:"Punch",actionTime:0.21}],{assets,time:9});
 assert.equal(draws.length,1);
 assert.equal(draws[0][1],0);
});
