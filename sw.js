const C="manutencao-v28",F=["./","index.html","manifest.json","icon-192.png","icon-512.png","icon-180.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:"reload"})))));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener("fetch",e=>{
 const r=e.request;if(r.method!="GET")return;const u=new URL(r.url);
 if(u.origin==location.origin){
  // abre na hora com o que está guardado e confere a versão nova por trás
  e.respondWith(caches.open(C).then(async c=>{
   const hit=await c.match(r,{ignoreSearch:true})||(r.mode=="navigate"?await c.match("index.html"):null);
   const net=fetch(r,{cache:"no-cache"}).then(x=>{if(x&&x.ok&&!x.redirected)c.put(r,x.clone());return x}).catch(()=>null);
   if(hit)return hit;
   return (await net)||new Response("Sem conexão",{status:503})}));
 }else if(u.hostname=="cdn.jsdelivr.net"){
  // a biblioteca do Supabase tem versão fixa: guarda uma vez e reaproveita
  e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(r);if(hit)return hit;try{const x=await fetch(r);c.put(r,x.clone());return x}catch(err){return Response.error()}}));
 }
});
