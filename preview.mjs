import worker from './dist/server/index.js';
import {createServer} from 'node:http';
createServer(async(req,res)=>{
 try{
  const init={method:req.method,headers:req.headers};
  if(req.method==='POST'){init.body=req;init.duplex='half'}
  const response=await worker.fetch(new Request('http://127.0.0.1:8276'+req.url,init));
  res.writeHead(response.status,Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
 }catch{res.writeHead(500).end()}
}).listen(8276,'127.0.0.1',()=>console.log('http://127.0.0.1:8276'));

