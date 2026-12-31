import test from "node:test";
import assert from "node:assert/strict";
import { drawFighters } from "../src/systems/fighter-renderer.js";
function context(){const calls=[],points=[],scales=[],translations=[];return{calls,points,scales,translations,save(){},restore(){},translate(x,y){translations.push([x,y])},scale(x,y){scales.push([x,y])},beginPath(){},ellipse(){},quadraticCurveTo(){},closePath(){},fill(){},stroke(){},arc(){},moveTo(x,y){points.push([x,y])},lineTo(x,y){points.push([x,y])},roundRect(){},fillText(v){calls.push(v)}}}
test("renders selected temporary fighter names and action labels",()=>{const c=context();drawFighters(c,[{id:"player-1",characterId:"ember",x:200,facing:1,action:"Punch"},{id:"player-2",characterId:"onyx",x:700,facing:-1,action:"idle"}]);assert.ok(c.calls.includes("EMBER"));assert.ok(c.calls.includes("ONYX"));assert.ok(c.calls.includes("PUNCH"))});
test("rejects invalid renderer input",()=>{assert.throws(()=>drawFighters(null,[]),/Canvas context/);assert.throws(()=>drawFighters(context(),null),/fighter list/)});

test("adds a distinct articulated stride while a fighter moves",()=>{const idle=context(),moving=context();const base={id:"player-1",characterId:"ember",x:200,facing:1,action:"idle",vx:0};drawFighters(idle,[base],{time:0.4});drawFighters(moving,[{...base,vx:250}],{time:0.4});assert.notDeepEqual(moving.points,idle.points)});

test("renders crouch with a lower body scale and jump with vertical lift",()=>{const crouch=context(),jump=context();const fighter={id:"player-1",characterId:"ember",x:200,facing:1,action:"idle"};drawFighters(crouch,[{...fighter,pose:"crouch"}],{time:0.4});drawFighters(jump,[{...fighter,pose:"jump"}],{time:0.4});assert.ok(crouch.scales.some(([,y])=>y===0.72));assert.ok(jump.translations[0][1]<430)});

test("punch animation has different windup and strike poses",()=>{const windup=context(),strike=context();const fighter={id:"player-1",characterId:"ember",x:200,facing:1,action:"Punch"};drawFighters(windup,[{...fighter,actionTime:0.02}],{time:0.4});drawFighters(strike,[{...fighter,actionTime:0.12}],{time:0.4});assert.notDeepEqual(windup.points,strike.points)});

test("uses a registered sprite animation when available",()=>{const c=context(),draws=[];const image={};const assets={getSpriteSheet(key,name){return name==="punch"?{image,definition:{frameWidth:32,frameHeight:48,frameCount:4,fps:10,loop:false,columns:4}:null}}};c.drawImage=(...args)=>draws.push(args);drawFighters(c,[{id:"player-1",characterId:"ember",x:200,facing:1,action:"Punch",actionTime:0.21}],{assets});assert.equal(draws.length,1);assert.equal(draws[0][1],64);assert.equal(draws[0][5],-64)});
test("keeps procedural rendering when a sprite animation is unavailable",()=>{const c=context();drawFighters(c,[{id:"player-1",characterId:"ember",x:200,facing:1,action:"idle"}],{assets:{getSpriteSheet(){return null}}});assert.ok(c.calls.includes("EMBER"))});
