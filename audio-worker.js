importScripts('audio-analysis.js');
self.onmessage=e=>{try{const data=new Float32Array(e.data.samples);const result=BassAudioAnalysis.analyze(data,p=>self.postMessage({type:'progress',value:p}));self.postMessage({type:'result',result});}catch(error){self.postMessage({type:'error',message:error.message||'Falha na análise do áudio'});}};
