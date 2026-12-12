
import test from 'node:test';
import assert from 'node:assert/strict';
import {GameAudio,DEFAULT_MESSAGE_VOLUME} from '../../src/game/GameAudio';

test('SMS cue schedules only two quiet tones, respects device setting, pause, hidden and burst guard',()=>{
 let time=10,started:number[]=[],stopped:number[]=[],gains:number[]=[],disconnects=0;
 const param=()=>({setValueAtTime:(_n:number,_t:number)=>{},exponentialRampToValueAtTime:(n:number,_t:number)=>gains.push(n)});
 const context={state:'running',get currentTime(){return time;},destination:{},createGain(){return {gain:param(),connect(){return this;},disconnect(){disconnects++;}};},createOscillator(){return {frequency:param(),type:'',onended:undefined as undefined|(()=>void),connect(n:unknown){return n;},disconnect(){disconnects++;},start(t:number){started.push(t);},stop(t:number){stopped.push(t);this.onended?.();}};}};
 const audio=new GameAudio();Object.assign(audio,{context});
 assert.equal(audio.messageVolume,DEFAULT_MESSAGE_VOLUME);assert.equal(audio.playMessageSound(),false);
 audio.setPlaying(true);audio.setVolume(0);assert.ok(audio.playMessageSound());assert.deepEqual(started,[10,10.105]);assert.equal(stopped.length,2);assert.equal(disconnects,4);assert.ok(Math.max(...gains)<.1);
 assert.equal(audio.playMessageSound(),false);time+=1;assert.ok(audio.playMessageSound());
 audio.setMessageVolume(0);time+=1;assert.equal(audio.playMessageSound(),false);
 audio.setMessageVolume(.5);audio.setPaused(true);assert.equal(audio.playMessageSound(),false);assert.ok(audio.playMessageSound(true));audio.setPaused(false);time+=1;
 Object.assign(audio,{hidden:true});assert.equal(audio.playMessageSound(),false);Object.assign(audio,{hidden:false});
 context.state='suspended';assert.equal(audio.playMessageSound(),false);context.state='running';audio.setPlaying(false);assert.equal(audio.playMessageSound(),false);
});
