export type SeaSound = {shore:number; underwater:boolean; engine:0|1|2; wake:number; splash:number};

export class SeaAmbience {
  private readonly master:GainNode;
  private readonly foam:GainNode;
  private readonly filter:BiquadFilterNode;
  private readonly waves:AudioBufferSourceNode;
  private readonly engine:OscillatorNode;
  private readonly motor:GainNode;
  private readonly rhythm:OscillatorNode;
  private readonly modulator:GainNode;
  private nextBird=0;
  private nextUpdate=0;

  constructor(private readonly context:AudioContext){
    const c=context;
    this.master=c.createGain();this.master.gain.value=0;this.master.connect(c.destination);
    this.filter=c.createBiquadFilter();this.filter.type='lowpass';this.filter.frequency.value=790;
    this.foam=c.createGain();this.foam.gain.value=.18;
    this.waves=c.createBufferSource();
    const buffer=c.createBuffer(1,c.sampleRate*3,c.sampleRate), data=buffer.getChannelData(0);
    let last=0;
    for(let i=0;i<data.length;i++){
      last=.88*last+.12*(Math.random()*2-1);
      data[i]=last*.94+(Math.random()*2-1)*.07;
    }
    this.waves.buffer=buffer;this.waves.loop=true;
    this.waves.connect(this.filter).connect(this.foam).connect(this.master);this.waves.start();
    this.rhythm=c.createOscillator();this.rhythm.frequency.value=.44;
    this.modulator=c.createGain();this.modulator.gain.value=.12;
    this.rhythm.connect(this.modulator).connect(this.foam.gain);this.rhythm.start();
    this.engine=c.createOscillator();this.engine.type='triangle';this.engine.frequency.value=50;
    this.motor=c.createGain();this.motor.gain.value=0;
    this.engine.connect(this.motor).connect(this.master);this.engine.start();
    this.nextBird=c.currentTime+3.4;
  }

  update(mix:SeaSound,volume:number,audible:boolean){
    const c=this.context,t=c.currentTime;
    if(!audible){this.mute();return;}
    if(t<this.nextUpdate)return;
    this.nextUpdate=t+.12;
    this.master.gain.setTargetAtTime(volume*.24,t,.14);
    this.filter.frequency.setTargetAtTime(mix.underwater?285:640+440*mix.shore,t,.18);
    this.foam.gain.setTargetAtTime(mix.underwater?.28:.12+mix.shore*.27+mix.splash*.29,t,.12);
    this.engine.frequency.setTargetAtTime(mix.engine===1?52+69*mix.wake:38+9*mix.wake,t,.12);
    this.motor.gain.setTargetAtTime((mix.engine===1?.018:mix.engine===2?.016:0)*mix.wake,t,.10);
    if(!mix.underwater&&mix.shore>.36&&t>=this.nextBird){
      this.bird(t);this.nextBird=t+12+8*Math.random();
    }
  }

  mute(){this.master.gain.setTargetAtTime(0,this.context.currentTime,.08);}

  private bird(time:number){
    const c=this.context,call=c.createOscillator(),gain=c.createGain();
    call.type='sine';call.frequency.setValueAtTime(1110,time);
    call.frequency.exponentialRampToValueAtTime(1400,time+.12);
    call.frequency.exponentialRampToValueAtTime(870,time+.49);
    gain.gain.setValueAtTime(0,time);
    gain.gain.linearRampToValueAtTime(.017,time+.078);
    gain.gain.exponentialRampToValueAtTime(.0001,time+.52);
    call.connect(gain).connect(this.master);
    call.start(time);call.stop(time+.53);
  }

  dispose(){
    this.waves.stop();this.engine.stop();this.rhythm.stop();
    this.master.disconnect();this.waves.disconnect();this.engine.disconnect();this.rhythm.disconnect();
  }
}
