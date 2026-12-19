const fs=require('fs'),http=require('http'),path=require('path'),{spawn}=require('child_process'),os=require('os');
const root=path.resolve('formwork/dist');
(async()=>{
const server=http.createServer((req,res)=>{if(req.url==='/'){res.end('<!doctype html><title>Frame export</title>');return}
const file=path.join(root,req.url);fs.readFile(file,(e,b)=>{if(e)res.writeHead(404);res.end(b)})});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless','--disable-gpu','--no-first-run','--remote-debugging-port=19595','--user-data-dir='+fs.mkdtempSync(path.join(os.tmpdir(),'vesta-')),'http://127.0.0.1:'+server.address().port],{stdio:'ignore',windowsHide:true});
try{
let tab;for(let i=0;!tab&&i<40;i++){await new Promise(r=>setTimeout(r,150));try{tab=(await(await fetch('http://127.0.0.1:19595/json/list')).json()).find(x=>x.type==='page')}catch{}}
const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;async function run(expression){return new Promise((resolve,reject)=>{ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id!==id)return;m.result.exceptionDetails?reject(Error(m.result.exceptionDetails.exception?.description)):resolve(m.result.result.value)};ws.send(JSON.stringify({id:++id,method:'Runtime.evaluate',params:{expression,awaitPromise:true,returnByValue:true}}))})}
await new Promise(r=>setTimeout(r,1000));const base=fs.readFileSync('C:/Users/Admin/Downloads/WhatsApp Video 2026-12-04 at 2.32.14 PM.mp4').toString('base64');
console.log(await run("window.v=document.createElement('video');v.muted=true;v.src='data:video/mp4;base64,"+base+"';new Promise((r,j)=>{v.onloadedmetadata=()=>r([v.duration,v.videoWidth,v.videoHeight]);v.onerror=()=>j(Error(v.error.message))})"));
await run("window.c=document.createElement('canvas');c.width=420;c.height=137;window.g=c.getContext('2d');true");
for(let i=0;i<183;i++){
const data=await run(`(async()=>{await new Promise(r=>{v.onseeked=r;v.currentTime=${.08+i/25}});g.drawImage(v,27,269,420,137,0,0,420,137);return c.toDataURL('image/webp',.95).split(',')[1]})()`);
fs.writeFileSync('solco/assets/walkthrough/'+String(i).padStart(3,'0')+'.webp',Buffer.from(data,'base64'));
}
ws.close();
}finally{chrome.kill();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})



