const assert=require('node:assert/strict'), E=require(require('node:fs').existsSync(require('node:path').join(__dirname,'../dist/engine.js'))?'../dist/engine.js':'../engine.js');
let count=0; 
for(const key of E.KEYS)for(const scale of Object.keys(E.SCALE))for(const level of Object.keys(E.LEVELS))for(const style of Object.keys(E.STYLES))for(const strings of [4,5])for(const position of ['low','comfortable','high']){
 const bars=[1,2,4,8][count%4],progression=Object.keys(E.PROGS)[count%4],articulation=['auto','clean','slide','legato','ghost','slap'][count%6];
 const p=E.generate({key,scale,level,style,strings,position,bars,progression,articulation});
 assert(p.events.length>0);assert.equal(p.events.reduce((s,e)=>s+e.duration,0),bars*16);
 let tick=0;
 for(const [i,e] of p.events.entries()){assert.equal(e.tick,tick);tick+=e.duration;assert(e.duration>0);if(e.rest)continue;assert(E.SCALE[scale].steps.includes(E.mod(e.midi-E.KEYS.indexOf(key))));assert.equal(E.TUNINGS[strings][e.string].midi+e.fret,e.midi);assert(e.fret>=E.range(p.options)[0]&&e.fret<=E.range(p.options)[1]);if(['slide','hammer','pull'].includes(e.tech)){assert(i>0);assert.equal(e.fromMidi,p.events[i-1].midi);assert.equal(e.string,p.events[i-1].string);assert.equal(e.fromFret,p.events[i-1].fret);}}
 assert(p.harmony.at(-1).pitches.includes(E.mod(p.events.at(-1).midi)));
 count++;
}
console.log(count+' configurações validadas: altura, duração, posições, articulações e resolução.');
