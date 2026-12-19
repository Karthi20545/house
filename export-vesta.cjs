const fs=require('fs'),http=require('http'),path=require('path'),{spawn}=require('child_process'),os=require('os');
const root=path.resolve('formwork/dist');
(async()=>{
const server=http.createServer((req,res)=>{if(req.url==='/'){res.end('<!doctype html><title>Frame export</title>');return}
const file=path.join(root,req.url);fs.readFile(file,(e,b)=>{if(e)res.writeHead(404);res.end(b)})});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless','--disable-gpu','--no-first-run','--remote-debugging-port=19581','--user-data-dir='+fs.mkdtempSync(path.join(os.tmpdir(),'vesta-')),'http://127.0.0.1:'+server.address().port],{stdio:'ignore',windowsHide:true});
try{
let tab;for(let i=0;!tab&&i<40;i++){await new Promise(r=>setTimeout(r,150));try{tab=(await(await fetch('http://127.0.0.1:19581/json/list')).json()).find(x=>x.type==='page')}catch{}}
const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;async function run(expression){return new Promise((resolve,reject)=>{ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id!==id)return;m.result.exceptionDetails?reject(Error(m.result.exceptionDetails.exception?.description)):resolve(m.result.result.value)};ws.send(JSON.stringify({id:++id,method:'Runtime.evaluate',params:{expression,awaitPromise:true,returnByValue:true}}))})}
await run("window.assets="+JSON.stringify(Array.from({length:5},(_,i)=>fs.readFileSync(path.join(root,"assets/sequence/stage"+i+".png")).toString("base64")))+";true");
await run(`(async()=>{window.srcs=await Promise.all(Array.from({length:5},async(_,i)=>{const im=new Image();im.src='data:image/png;base64,'+assets[i];await im.decode();return im}));window.c=document.createElement('canvas');c.width=1640;c.height=900;window.g=c.getContext('2d');window.layer=c.cloneNode();window.h=layer.getContext('2d');return true})()`);
for(let i=0;i<150;i++){
const data=await run(`(()=>{const p=${i}/149*4,a=Math.min(3,Math.floor(p)),t=p-a;g.drawImage(srcs[a],0,0);h.clearRect(0,0,1640,900);h.globalCompositeOperation='source-over';h.drawImage(srcs[a+1],0,0);h.globalCompositeOperation='destination-in';const edge=1020-1140*t;const grad=h.createLinearGradient(0,edge-100,0,edge+100);grad.addColorStop(0,'transparent');grad.addColorStop(1,'black');h.fillStyle=grad;h.fillRect(0,0,1640,900);g.drawImage(layer,0,0);return c.toDataURL('image/webp',.88).split(',')[1]})()`);
fs.writeFileSync(path.join(root,'frames','f_'+String(i+1).padStart(4,'0')+'.webp'),Buffer.from(data,'base64'))}
ws.close();console.log('150 frames exported');
}finally{chrome.kill();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

