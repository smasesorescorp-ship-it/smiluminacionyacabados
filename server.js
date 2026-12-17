const http=require('node:http'),fs=require('node:fs'),crypto=require('node:crypto')
const {ADMIN_PASSWORD,GITHUB_TOKEN,GITHUB_REPO,PORT=3000}=process.env
const raw=fs.readFileSync('public/contenido.json')
const hash=x=>crypto.createHash('sha256').update(x).digest()
const revision=x=>crypto.createHash('sha1').update('blob '+x.length+'\0').update(x).digest('hex')
let fail=[],busy=false
function sign(id){return crypto.createHmac('sha256',ADMIN_PASSWORD).update(id).digest('hex')}
function valid(auth=''){
const [name,token='']=auth.split(' '),[id,sig='']=token.split('.')
return name==='Bearer'&&Number(id.split('-')[0])>Date.now()&&crypto.timingSafeEqual(hash(sig),hash(sign(id)))
}
async function git(path,body,method='POST'){
const r=await fetch('https://api.github.com/repos/'+GITHUB_REPO+'/git/'+path,{method:body?method:'GET',headers:{Authorization:'Bearer '+GITHUB_TOKEN,'Content-Type':'application/json','User-Agent':'sm-editor'},body:body&&JSON.stringify(body),signal:AbortSignal.timeout(30000)})
if(!r.ok)throw Error('GitHub '+r.status)
return r.json()
}
async function publish(data,rev){
const ref=await git('ref/heads/main'),head=ref.object.sha,base=(await git('commits/'+head)).tree.sha
const tree=(await git('trees/'+base+'?recursive=1')).tree
if(tree.find(x=>x.path==='public/contenido.json')?.sha!==rev)return null
const changes=[]
if(!data.negocio||data.portadas.length!==3||!data.categorias.some(c=>c.id==='7'))throw Error()
for(let x of [data.negocio,...data.portadas,...data.categorias,...data.productos,...data.catalogos]){
if(/^img\/[a-z0-9-]+\.webp$/.test(x.imagen))continue
if(!x.imagen.startsWith('data:image/webp;base64,'))throw Error()
let content=x.imagen.split(',')[1],b=Buffer.from(content,'base64')
if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP'||content.length>3500000)throw Error()
x.imagen='img/'+crypto.randomUUID()+'.webp'
let {sha}=await git('blobs',{content,encoding:'base64'})
changes.push({path:'public/'+x.imagen,type:'blob',mode:'100644',sha})
}
const content=JSON.stringify(data,null,1)
if(Buffer.byteLength(content)>950000)throw Error()
changes.push({path:'public/contenido.json',mode:'100644',type:'blob',content})
const t=await git('trees',{tree:changes,base_tree:base})
const commit=await git('commits',{message:'Actualizar catálogo SM',tree:t.sha,parents:[head]})
await git('refs/heads/main',{sha:commit.sha,force:false},'PATCH')
return {data,rev:revision(Buffer.from(content))}
}
http.createServer(async(req,res)=>{
res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY');res.setHeader('Cache-Control','no-store')
const send=(status,x)=>{res.statusCode=status;res.end(typeof x==='string'?x:JSON.stringify(x))}
try{
const path=req.url.split('?')[0]
if(req.method==='GET'){
let name=path==='/'?'index.html':['/admin','/admin/'].includes(path)?'admin.html':path.slice(1)
if(!/^(index\.html|admin\.html|contenido\.json|web\.js|img\/[a-z0-9-]+\.webp)$/.test(name)||!fs.existsSync('public/'+name))return send(404,'No disponible')
res.setHeader('Content-Type',{'html':'text/html; charset=utf-8','js':'text/javascript','webp':'image/webp','json':'application/json'}[name.split('.').pop()])
return fs.createReadStream('public/'+name).pipe(res)
}
if(req.method!=='POST'||req.headers['content-type']!=='application/json'||!['/login','/publish'].includes(path))return send(400,'Solicitud inválida')
if(!ADMIN_PASSWORD||ADMIN_PASSWORD.length<16||!GITHUB_TOKEN||!GITHUB_REPO)return send(503,'Falta configurar las variables privadas de Render.')
const login=path==='/login',now=Date.now()

if(!login&&!valid(req.headers.authorization))return send(401,'Sesión vencida. Recarga e ingresa nuevamente.')
let chunks=[],len=0
for await(const b of req){len+=b.length;if(len>(login?2048:12000000))return send(413,'Publica menos imágenes por vez.');chunks.push(b)}
let body=JSON.parse(Buffer.concat(chunks))
if(login){
fail=fail.filter(t=>now-t<60000)
if(fail.length>=10)return send(429,'Espera un minuto para volver a intentar.')
if(!crypto.timingSafeEqual(hash(String(body.password)),hash(ADMIN_PASSWORD))){fail.push(now);return send(401,'Contraseña incorrecta.')}
const id=(now+3600000)+'-'+crypto.randomUUID(),token=id+'.'+sign(id)
return send(200,{token,data:JSON.parse(raw),rev:revision(raw)})
}
if(busy)return send(409,'Otra publicación en curso.')
busy=true
try{const output=await publish(body.data,body.rev)
return output?send(200,output):send(409,'Hay una versión más reciente. Espera el despliegue y recarga antes de editar.')}finally{busy=false}
}catch(err){console.error(err.message.slice(0,20));send(502,'No se completó la operación. Revisa el historial de GitHub, el token, la rama main y el tamaño de las imágenes.')}
}).listen(PORT,'0.0.0.0')
