import test from "node:test";
import assert from "node:assert/strict";
import {createAIController,updateAI} from "../src/systems/ai-controller.js";
import {createMatch} from "../src/systems/match-controller.js";
import {startAction,releaseBlock} from "../src/systems/combat.js";
test("creates all supported difficulty profiles",()=>{for(const difficulty of ["easy","normal","hard"])assert.equal(createAIController({difficulty}).difficulty,difficulty);assert.throws(()=>createAIController({difficulty:"impossible"}),/Unsupported/)});
test("AI closes distance toward the player",()=>{const match=createMatch();match.fighters[0].x=200;match.fighters[1].x=800;const ai=createAIController({difficulty:"normal"});updateAI({match,controller:ai,dt:0.5,startAction,releaseBlock});assert.ok(match.fighters[1].vx<0)});
test("AI does not act after a match ends",()=>{const match=createMatch();match.status="complete";const ai=createAIController();updateAI({match,controller:ai,dt:1,startAction,releaseBlock});assert.equal(match.fighters[1].vx,0)});
