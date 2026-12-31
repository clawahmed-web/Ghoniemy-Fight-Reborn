import test from "node:test";
import assert from "node:assert/strict";
import { drawFighters } from "../src/systems/fighter-renderer.js";
function context(){const calls=[];return{calls,save(){},restore(){},translate(){},scale(){},beginPath(){},ellipse(){},quadraticCurveTo(){},closePath(){},fill(){},stroke(){},arc(){},moveTo(){},lineTo(){},roundRect(){},fillText(v){calls.push(v)}}}
test("renders selected temporary fighter names and action labels",()=>{const c=context();drawFighters(c,[{id:"player-1",characterId:"ember",x:200,facing:1,action:"Punch"},{id:"player-2",characterId:"onyx",x:700,facing:-1,action:"idle"}]);assert.ok(c.calls.includes("EMBER"));assert.ok(c.calls.includes("ONYX"));assert.ok(c.calls.includes("PUNCH"))});
test("rejects invalid renderer input",()=>{assert.throws(()=>drawFighters(null,[]),/Canvas context/);assert.throws(()=>drawFighters(context(),null),/fighter list/)});
