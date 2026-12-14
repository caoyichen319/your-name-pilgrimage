window.yotsuyaLoaded=true;window.ready=false;window.errorMsg='';
(async()=>{
'use strict';
const EDITION={"web":true,"packets":{"day":["assets/day-07f1a6eb61acc7.bin",1226494,4084581420],"polish":["assets/polish-5e3036177754ce.bin",3165793,4058518420],"map":["assets/map-a3ff0336081478.bin",165156,1350926368],"mesh3":["assets/mesh3-d77716926ce728.bin",1463394,3612603064],"mesh0":["assets/mesh0-521185f206ca4e.bin",2950788,2125962034],"mesh1":["assets/mesh1-0ca4b95426388e.bin",1443915,999282757],"mesh2":["assets/mesh2-c045a73c1c4eb6.bin",1364756,970770532],"mesh4":["assets/mesh4-bc622f7e1cc208.bin",2010447,1159372591],"mesh5":["assets/mesh5-cd9ec43b619f45.bin",930162,2735180076],"mesh6":["assets/mesh6-7c35f1e67c96ae.bin",269249,465098533],"mesh7":["assets/mesh7-48f0c664076e66.bin",169755,3430765184],"mesh8":["assets/mesh8-df0cb3ebe0597d.bin",1457422,942645476],"mesh9":["assets/mesh9-08d12a7503724c.bin",228071,3150440803],"mesh10":["assets/mesh10-a709906f6378ab.bin",157138,1020134771],"sound":["assets/sound-9788d4c2b5554f.bin",506111,2252174955],"plan":["assets/plan-561b51f7986979.bin",139380,1249286128]},"boot":["plan","day","map","mesh0"],"version":"shuin","incoming":4481818};
const MayInflate=(()=>{
function table(lens){
const counts=new Int32Array(16),first=new Int32Array(16);
let width=1;
for(const k of lens){if(k>15)throw Error('压缩字典长度异常');if(k){counts[k]++;width=Math.max(k,width);}}
for(let k=1;k<=width;k++){
first[k]=(first[k-1]+counts[k-1])<<1;
if(first[k]+counts[k]>(1<<k))throw Error('压缩字典有重叠');
}
const words=new Int32Array(1<<width);
for(let i=0;i<lens.length;i++){
const k=lens[i];if(!k)continue;
let c=first[k]++,v=0;
for(let t=0;t<k;t++){v=(v<<1)|(c&1);c>>>=1;}
for(;v<words.length;v+=1<<k)words[v]=(i<<5)|k;
}
return {width,words,mask:words.length-1};
}
const fixed=table(Array.from({length:288},(_,i)=>i<144?8:i<256?9:i<280?7:8));
const distance=table(new Uint8Array(32).fill(5));
const permutation=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
const len=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
const ext=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
function expand(src,size){
const fail=()=>{throw Error('资料包损坏，请重新载入');};
if(src.length<6||!size||size>32e6||((src[0]<<8)+src[1])%31||src[1]&32||(src[0]&15)!==8)fail();
const out=new Uint8Array(size),stop=src.length-4;
let ip=2,op=0,bits=0,pool=0,bEnd=0;
function read(n){
while(bits<n){if(ip>=stop)fail();pool|=src[ip++]<<bits;bits+=8;}
const v=pool&((1<<n)-1);pool>>>=n;bits-=n;
return v;
}
function sym(t){
while(bits<t.width&&ip<stop){pool|=src[ip++]<<bits;bits+=8;}
const lookup=t.words[pool&t.mask],k=lookup&31;
if(!k||k>bits)fail();
pool>>>=k;bits-=k;
return lookup>>>5;
}
do{
bEnd=read(1);
const type=read(2);
let a=fixed,d=distance;
if(type===3)fail();
if(!type){
read(bits&7);
let n=read(16);if((n^read(16))!==65535||op+n>size)fail();
while(n-->0)out[op++]=read(8);
continue;
}
if(type===2){
const ca=257+read(5),cd=1+read(5),cl=4+read(4),weights=new Uint8Array(19);
if(ca>286)fail();
for(let i=0;i<cl;i++)weights[permutation[i]]=read(3);
const tree=table(weights),lens=new Uint8Array(ca+cd);
let at=0;
while(at<lens.length){
const q=sym(tree);
if(q<16){lens[at++]=q;continue;}
if(q===16&&!at)fail();
const n=q===16?3+read(2):q===17?3+read(3):11+read(7);
if(at+n>lens.length)fail();
lens.fill(q===16?lens[at-1]:0,at,at+n);at+=n;
}
if(!lens[256])fail();
a=table(lens.subarray(0,ca));d=table(lens.subarray(ca));
}
for(;;){
const v=sym(a);
if(v===256)break;
if(v<256){if(op>=size)fail();out[op++]=v;continue;}
if(v>285)fail();
let n=len[v-257]+read(ext[v-257]);
const c=sym(d),e=(c>>1)-1;
if(c>29)fail();
const dist=c<4?c+1:((2+(c&1))<<e)+1+read(e);
if(op+n>size||dist>op)fail();
while(n-->0){out[op]=out[op-dist];op++;}
}
}while(!bEnd);
if(op!==size||ip!==stop||bits>7)fail();
let a=1,b=0;
for(let k=0;k<size;){
const end=Math.min(size,k+4096);
while(k<end){a+=out[k++];b+=a;}
a%=65521;b%=65521;
}
if(((b<<16)|a)!==((src[stop]<<24)|(src[stop+1]<<16)|(src[stop+2]<<8)|src[stop+3]))fail();
return out;
}
return expand;
})();
'use strict';
const MayArchive=(()=>{
const files=new Map(),loading=new Map(),ready=new Set(),received=new Map();
const stats={source:EDITION.web?'web':'cola',release:EDITION.version,packets:{},trials:[],opened:0,step:0};
const by=id=>document.getElementById(id);
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const unpack=async(src,n)=>{
if(!n)return src.slice();
if(typeof DecompressionStream==='function'&&Blob.prototype.stream){
try{
const stream=new Blob([src]).stream().pipeThrough(new DecompressionStream('deflate'));
const reader=stream.getReader(),out=new Uint8Array(n);
let j=0;
for(;;){
const {done,value}=await reader.read();
if(done)break;
if(j+value.byteLength>n){reader.cancel();throw Error('资料大小有误');}
out.set(value,j);j+=value.byteLength;
}
if(j!==n)throw Error('资料不完整');
return out;
}catch(_){}
}
return MayInflate(src,n);
};
function checksum(v){
let a=1,b=0;
for(let i=0;i<v.length;){
const end=Math.min(i+4096,v.length);
while(i<end){a+=v[i++];b+=a;}
a%=65521;b%=65521;
}
return ((b<<16)|a)>>>0;
}
const pair=new Int16Array(128).fill(-1);
for(let i=33,k=0;i<=126;i++)if(i!==38&&i!==60&&i!==62)pair[i]=k++;
function local(key){
const node=by('may-'+key);
if(!node)throw Error('文件不完整，请保存原文件再用浏览器打开');
const text=node.textContent,n=EDITION.packets[key][1];
if(text.length!==2*Math.ceil(8*n/13))throw Error('文件长度有误');
const v=new Uint8Array(n);
let bits=0,acc=0,j=0;
for(let i=0;i<text.length;i+=2){
const a=pair[text.charCodeAt(i)],b=pair[text.charCodeAt(i+1)],w=a*91+b;
if(!(a>=0&&b>=0&&w<8192))throw Error('资料编码有误');
acc|=w<<bits;bits+=13;
while(bits>=8&&j<n){v[j++]=acc;acc>>>=8;bits-=8;}
}
if(j!==n||acc!==0)throw Error('文件被截断');
return v;
}
let receivedBytes=0;
function update(key,length){
received.set(key,length);
if(!EDITION.boot.includes(key)||window.ready){
if(stats.ondata)stats.ondata(key,length);return;
}
const current=EDITION.boot.reduce((n,k)=>n+(received.get(k)||0),0),total=EDITION.incoming;
receivedBytes=Math.max(receivedBytes,current);
const percent=Math.min(1,receivedBytes/total);
by('progress').style.transform='scaleX('+(.06+.56*percent)+')';
by('status').textContent=(EDITION.web?'正在载入男坂':'正在展开男坂')+'　'+Math.round(6+56*percent)+'%';
}
function network(key,url,n,retry){
return new Promise((resolve,reject)=>{
const req=new XMLHttpRequest();
let ended=false,timer,seen=0,stamp=0;
function finish(err){
if(ended)return;
ended=true;clearTimeout(timer);
if(err){req.abort();reject(Error(err));return;}
resolve(new Uint8Array(req.response));
}
function arm(){
clearTimeout(timer);timer=setTimeout(()=>finish('接收超时'),retry?11000:6700);
}
req.open('GET',url+(retry?'?retry='+retry:''),true);
req.responseType='arraybuffer';req.timeout=retry?24000:16500;
req.onprogress=e=>{
if(e.loaded>seen){arm();seen=e.loaded;}
if(performance.now()-stamp>85){update(key,Math.min(n,seen));stamp=performance.now();}
};
req.onload=()=>finish(req.status===200?'':'HTTP '+req.status);
req.onerror=()=>finish('连接中断');
req.ontimeout=()=>finish('下载超时');
req.onabort=()=>finish('下载中止');
arm();req.send();
});
}
async function receive(key){
const [url,n,sum]=EDITION.packets[key];
const start=performance.now();
for(let i=0;;i++){
try{
let src;
if(!EDITION.web){
if(!by('may-'+key)&&document.readyState==='loading')await new Promise(ok=>document.addEventListener('DOMContentLoaded',ok,{once:true}));
src=local(key);
}else{
if(location.protocol==='file:')throw Error('请打开分享链接，或直接打开社区单文件版');
src=await network(key,url,n,i);
}
if(src.length!==n||checksum(src)!==sum)throw Error('资料包校验失败');
if(!EDITION.web)by('may-'+key).remove();
update(key,n);
stats.packets[key]={size:n,ms:Math.round(performance.now()-start),at:Math.round(performance.now())};
return src;
}catch(e){
if(!EDITION.web||location.protocol==='file:')throw e;
stats.trials.push([key,i+1,String(e.message).slice(0,92)]);
if(i===1)throw Error('网络中断，请联网后重试');
await pause(300);
}
}
}
async function decode(key){
const src=await receive(key);
const view=new DataView(src.buffer,src.byteOffset,src.length);
let p=view.getUint32(0,true)+4;
if(p<6||p>src.length)throw Error('资料索引不完整');
const header=JSON.parse(new TextDecoder().decode(src.subarray(4,p)));
for(const [name,n,raw] of header){
if(!(n>0)||p+n>src.length||raw>32e6||raw<0)throw Error('资料索引越界');
files.set(name,{bytes:src.subarray(p,p+n),raw,key});p+=n;
}
if(p!==src.length)throw Error('资料末尾校验失败');
ready.add(key);
}
function open(key){
if(ready.has(key))return Promise.resolve();
if(loading.has(key))return loading.get(key);
if(!EDITION.packets[key])return Promise.reject(Error('资料索引不存在'));
const opening=decode(key).finally(()=>loading.delete(key));
loading.set(key,opening);return opening;
}
function item(key){
const file=files.get(key);
if(!file)throw Error('没有找到街区资料 '+key);
return file;
}
function drop(zone){
for(const [key,file] of files)if(file.key===zone)files.delete(key);
}
function bytes(id){return item(id).bytes.slice();}
async function unzip(id){
const file=item(id);return await unpack(file.bytes,file.raw);
}
async function picture(id){
const data=item(id).bytes,blob=new Blob([data],{type:'image/webp'});
if(typeof createImageBitmap==='function'){
try{return await createImageBitmap(blob,{colorSpaceConversion:'none',premultiplyAlpha:'none'});}catch(_){}
}
const image=new Image(),url=URL.createObjectURL(blob);
try{
await new Promise((ok,bad)=>{image.onload=ok;image.onerror=()=>bad(Error('图片载入失败'));image.src=url;});
image.close=()=>URL.revokeObjectURL(url);return image;
}catch(e){URL.revokeObjectURL(url);throw e;}
}
async function begin(){
const boot=Promise.all(EDITION.boot.map(open));
boot.catch(()=>{});
await open('plan');
const {data,shaders}=JSON.parse(new TextDecoder().decode(await unzip('layout')));
drop('plan');
return {data,shaders,boot};
}
return {open,drop,bytes,unzip,picture,begin,stats,received,has:key=>ready.has(key)};
})();
class MayFloor{
constructor(nav,packed){
const a=nav.sparse;
if(packed.byteLength!==a.sparse||a.side!==32||a.cells!==nav.w*nav.h)throw Error('地面数据长度不符');
this.index=new Uint16Array(packed.buffer,0,a.index);
this.dots=new Uint16Array(packed.buffer,a.index*2);
this.length=a.cells;this.width=nav.w;this.tiles=(nav.w+31)>>5;
}
slot(i){
const y=(i/this.width)|0,x=i-y*this.width;
return (this.index[(y>>5)*this.tiles+(x>>5)]<<10)+((y&31)<<5)+(x&31);
}
at(i){return this.dots[this.slot(i)];}
}
function applyWalkClearance(floor){
if(DATA.nav.sparse.raw!=='89e49644da7f429ee3c6de55e1306f37907199aaf4be4e90b6077b9892686388')return;
const bytes=atob('pu0XBZUYB5cYBZkYA5sYAaR5AZgYBZUYB5YYBpgYA5sYAOP6DgCfFwB7AZ4XAHoCnRcCeQKdFwN4Ap0XBHcBnRcFdgKeFwR3AJ8XBJkYA64wAORIAMswAZYYBpYYA+F5AZkYApgYA5cYBJEYCvYXABoK9RcAGwr0FwAcC/AXAR4LkBgLkRgKkhgIkxgIlBgGFgCAGAIYAZoYAM3yAQGZGAOXGASPAQCGFwWTGAeTGAiRGAABB4kYAgUBAgWKGAgGAIwYCJMYBw4BhRgFDwGZGALfFwI3At4XAjcD3RcCOATbFwI4BtoXATkH2RcBOQjYFwE5B9kXATkH+xYAXgA5B/wWAHQBIQeVGAZVAK8VAJECBFQEqBUH5gIEAwClFQflAgSpFQflAgOrFQfGAgAdBAcAoxUHxgIBGwYGAaIVBsgCAhgHBgKgFQbJAgMWCAcBoRUDywIEFAkIAPEXBA8NCQDwFwUMDvwXBRAI/RcKDwKAGAkgAPEXCCEBoBcAUAchAp4XAFIFIgPBFQAPAMoBAHsEwRUADQHHAgTAFQEJBMcCDbkVAAUHxwINvBUJyQIIAgG8FQnKAgYDAUAC+hQHFwG0AgIGAEAG9xQFGQG8AgBABpgVAfsCB5gVAvgCCJoVAfcCCJMYCJIYCZIYCa0VAOQCCK8VAMUCAB0HshUBwQIDGwP1Fwj9FwAYBhcA/RcLEQH9Fw8LA/0XDgsEzBUAmQIAFg0JBs0VA60CDAgICADFFQepAgkLBggA2BQAbgSlAgAFCA8ACgDYFACZAwAHBI8YAJoYAZkYAZkYApUYBXcAnxcCeAGZGAKZGAKZGAKZGAKYGASWGAWWGAaVGAeUGAeUGAeVGAeVGAdIA8sXAE4CmhgDmRgCmhgCGQT7FwMXCPgXBRQL9xcEFA70FwUSEfIXBRIT8BcFEhPwFwUSBf4XBRIE/xcEFAKAGAQUAZoYAPtHAHYApRcAHgBXAKUXARgFVwC+FwUzACMBpxcFDwcyACMC7RYAOgQNCVUDqBcECwdYA6oXAgoIWAO2FwgzACUDtxcHMwAmAbkXBVwAyhcAnBgCmRgEmBgDmBgDmRgCmhgCIgD4FwAiAZoYAZsYAZoYAm0DqRcCaginFwRmE54XBGMa9BcCCQAFAAgO8BcGBQARDp8XA0sJAgATDYgXARUDSgwVDIUXBxIESQsXC4cXAxQFSAoZCp8XBkcKGgkVDf0WB0UIHQgQE/wWCUMHHggZC/wWBkUGHwgbCv0WA0cEIQYdCcgXBCIFHgjIFwQiBCAHyBcEIgMiBckXBCIEIgTJFwQiBCMCoBUJoQIEIQchAZ8VCKMCBCEIIACfFQilAgQgCL8VCKgCAiAHwBUHzAIGwRUHzAIFwhUGEwC5AgXDFQXNAgXDFQTNAgbEFQKuAgAfAQEDxBUBrgICIgPDFQCvAgMhA/IXBSEC8RcHIALxFwgWAAgCIQDOFwoUAQkCIADOFwsSAgoCHwHNFw0OAwwCHQLOFxIFBQ0CHATNFxcBAg4EGgWyFwEaBwILEwUWCLMXAhoDBQoTBhQJtBcBIwoSCBEL2hcIEwkPC7sXAR4IExALCLwXAwEEFgYTEA4ExRcDLw7bFwMvDN0XAy4K4BcDLgfjFwIvBOUXAwoFiBgDCAmGGAMICIcYAwcI4RcAJgIIBuIXACcBCQXiFwEmAQoE4xcBMgPjFwIyA+MXAh4BEwLjFwIeARMB5BcCHgAUAOYXAjIA5hcCMgDnFwEyAJryAQKaGAGaGAGbGACP2gEAlRgEh+oCBpMYB5QYBpQYBMEEBNETAxYAqQQH0BMCFwGnBAnPEwEYAacECs4TABkCqAQJ5xMCmwMAkAEG5xMAsgQC5hMAtQQApRgFshMA4QQIshMA5AQGsRMA5wQFmhgDnBgAAQD3LwSwFQDlAgWVGAaVGAbuEwCmBAfuEwClBAjtEwGkBAjtEwKjBAfvEwidBAbwEwafBAWXGASZGAKaGAGbGADVSACbGAGaGAKaGAKZGAaWGAeWGAeXGASXGASXGASYGASXGAWXGAUTAIIYBw4FgBgIDA75FwkMDdQTAKQEBhML0hMAvwQJkxgIkxgHlRgGlxgD/oQCAJwYAJwYALidAwDrFQCwAgDpFQCaGACYGACOeQCzAQBKAJwYAJwYANWsBACbGACZnwMFlhgGohUA8gIHlBgIkhgJkRgKkhgJkxgIkxgIkxgIkxgIkxgIkhgJkhgJkRgKigQAhhQKigQAhhQKiQQAhhQLkBgLiRUAhwMJlBgGmBgA1IoDAJoYAJoYAIEPAAoAkBgBCAGRGAEGApEYCZMYB5UYBaGAAwDKMACcGACvCgCHtwEAmhgAmpYBAIcfALCoAQCcGAPGDQDRCgeVGAqSGA2PGBCNGBKKGBSJGBCNGAySGAaccwCcGACcGAC4MACbGACbGAC2BQGaGAGaGAGaGAGaGAGaGACbGACaGADHzQIB/J8CBpUYBpkYApK7AQDqNgHWXwCRMQD1IwDEhQEA0WAAuAgAlxgElhgEsA4B5QkDsg4BmxgAnBgAmxgAsAoCmhgCmRgDmBgE6A0EqgoElxgFlRgGlBgHlBgHlBgH/wEAlBYHnwsA2gIAmQoHnQsB9QwGngsB9QwFngsB9gwEnwsBlgwHIAAKACwCoQsBlQwDBgAcAQwAKgCkCwCWDAIiAg4A5BcCIQERAOQXASAAFAGiEgDABQEeARUBoxIAvgUBNgEQBM0XATYADwcOAcALAPkDAIEIATUBDwoKArYLAAgB/AsANAEPCQoEtgsBBgH9CwAzARADDAe3CwfEDAMOBrgLBLUMABEBEAXyFwARABEF8hcAEQARBPIXASME8RcBJAToFwIFAiQEvxcAJgolBb4XAlQFvhcETAAFBuQPANkHBCAALwebDgDIAQDaBwQhADAD5Q8A2wcEIQD1FwUgAIUNAu4KBR8A9xcEHwGHEADvBwMfAfgXAh4CmBgDlxgElhgElxgElxgDmBgClg0AgwMAlxUBkQMALACgAgC7EgHfBQC6EgKaGAaEAgCfCwDyCgWDAgDHAwsaALIHAPYKAckFDRgAqhICyQUM4AcA4woDzgUEgQUAFQDIAgDlCgfMBQGABQEQBMYCAOoKAdEFABwA4gQCEAO3AgP+CAbiBwDgBAQPAroCBPwIB+EHAOIEA7sCABAEgAkD4AcA4wQCuAICEgOBCQLFDAG3AgMTAoIJAfsDAA0ApgEAlQcAtgIAGAH6BwCIAQD7AwEMAKUBAOYJAYMJAPwDAbABALACALYHAYMJAP0DAZcLAYQNAMgIAMwCAc0VAMwCAOMQAL4EBMwCACYA5BAAvQQFywIApQgAow0FlRgGywIAvw0CygMAuwQGzAIAwQ0ExgMAuwQFzQIAwg0H/gcFzQIAww0F/wcEzgIAIwHmEAC8BAPzAgHmEAC9BALQAgAiAesNAYoKASEBkA8AzgYGkQICIACSDwHSAQD6BAaRAgMdAJQPAdEBAPsEBpACBBsAlQ8B0AEA/QQFkgIFrg8CzgEA/wQExhECzQEAgAUEmQsAxgQAzgEAFwHJAQSABQSvEQAYAMoBA4IFArARAOQBALcWAJwYAIoJAJEPAIoJAJsYAZoYA5kYA9cVAMECBtIVAZgYA/sXABsEhhAA9QcAGQb5FwMYB/cXBRYJ9RcHFAcCAfMXCRIHBQLvFw4PBfcXD4wYD5UNAEcBDgD4BACkBRGVDQBFARAA+AQAowUR7Q0A0wIAyAcR6AwALQBWAKcDAKACANMEEegMAIQBAPkEAE4A0wQR5wwBzQYA1AQP6AwAzQYB1AQOjhgM6QwApwsHlBMAohIA9wUAv6kBAOYVAgoAqAIA3BIAuDAApwIAygQApgUA0QQArwcA/gIA8gMA9hADLwD9AgDyAwD1EAarAwDzAwHxEAqnAgH2BADyEAmlAgDJFQIBAR8IrAIADQCxFQYhB/wCAJMBANkTBiQGPwHvAQDfAQDYEwYmBT8ByQMABQCfDQC3BgYoBD4BywMABACeDQG2BgYpBTwCCwDjEAC3BgYqBDsCDADFAwCdDQC3BgYrAzoCDQDBAwAEAJsNALoGBC0COAIOAMEDAQQAiBQBMQICAtMDAI4UADAB2wMAtxQABQGsDQDoCgXeAwDPCQDLDgGbGACFFwCVAQCbGADgFAB2BL8CANMVCL8CAPAUAV4FxgECfADvFAFeBdQWAGABXwSWGASXGAOYGAKYGAKZGAGYGAOYGAOYGAOYGAPhDwC1CATgDwG1CATeDwK2CATeDwG3CASWGAWWGAWWGAWWGAXMDwHHCAfKDwHICAfJDwHJCAfJDwHJCAbKDwHICAbLDwHICAXMDwDJCATNDwDJCASXGAOXGAOYGAKZGAKZGAKYGAOYGAOYGAOYGAOzCQDjDgWWGAaVGAeUGAiSGAqRGAvTAgK6FQzSAgK6FQ7RAgK4FRHQAgG4FRHRAgC4FRHRAgG6FQ7RAgK9FQvQAgLBFQi+DQDYCgWaGAPWagCaGACuogEAmhgBmhgAmhgAjqkBADQA5xcAMwDoFwAyAJoYAd0XAQsALgHfFwIKAisB5RcABwQnAOgXAQcEjxgCmhgBmhgCmhgBEwAJA/kXAxIOmBgEmRgB/IQDAJoYAJgYAOYuAJoYAZoYAJsYAZoYAZoYAZkYAZkYApgYApgYAYemAwBMAKyWBgCaGAGaGAGZGAKZGAKZGAKZGAGbGAD4+BwAzZokAJoYAJoYAOPNBQDp5gEAgRUA3EsA3vMJANuQAQCpGACnswcAnBgAnBgASwD6NACcGADPEgCSMACaGACaGACiHQCcGACxTQMDApAYAAYFjRgAqg4A7wkA8g8ApwgAmhgAmhgAmxgA1jAAnBgBmxgBmxgBmxgA5i8A7hgAmxgAnBgAmxgAlRQAhQQA7wwAqwsA7gwArAsAwBIA+rABAZgYAq8tAKYZAJ3aAQLaSADmYQCaGACaGACipgwAmxgAuZEWAJoYAJsYAJsYAJsYAJsYAJsYAJsYAJsYAJsYAJsYAJsYAN/BAQCcGAC5MACcGADm7RMA79kBAJwYAJwYAKagBgCaGAGaGAGZGAOYGAOYGAKaGAGaGAGbGACdkAEAnBgBmxgBmhgBmxgAmxgAmxgAmxgA0kgAmhgBmhgA/ngClgEE/hYFkQEABgGSGADqswMFlRgHBQCNGAkCAY4YCQEBjhgKAQGNGA6MGA+KGAcFBIkYBggDjhgACgOZGAOZGAOZGAL+FwIZAf0XAxkA/RcElhgElxgDmBgCmRgBmxgA2qICAJsYAZsYAZsYApoYAZsYAI55AJsYAZsYBZYYBpUYB5UYCJUYBpsYAIPTAgCW6wIAnBgAq4kCAJwYANP8CgGbGAGaGAKaGAKZGAOYGASXGAWWGAWXGASXGASXGASXGAOYGAOXGAOXGASWGAWVGAaMGA+NGA2PGAySGAiWGATYwQEAmxgBmhgCmRgCmRgCmRgBkPIBAJoYAZoYAIXTAgCaGAGaGAGZGAKZGAGaGAHGvwwAmhgBmRgBvKkBAZkYAZoYAJsYAJoYAZoYAZsYAJsYAJwYAJwYAI/LEQGaGAKZGAOYGAPowQEAmxgBmhgBmhgCmRgCmRgCmRgCmRgCmRgCmRgCmRgBmhgBmRgAz0gAmhgA1pIdAJHhKgWVGAeTGAmRGAsLAIQYCwsAhBgLCgGEGAYPAYQYBRAAhRgEmBgCmhgA8NkBAZkYApgYA5YYAAEDlhgFlxgDmBgDmRgBmxgA3akBAJsYAZsYA/nxAQKZGAOZGAOYGASZGAOm6gIAmxgAi9EwAJbrAgC+iRcAmxgBmxgAnBgA68EBAIsBA4wXAIoBAZkYAZoYAJoYAJAXAIoBAIcXAJMBAIkXAYN5AJsYAJoYAPezAwCaGAGaGAGZGAKZGAKZGAGaGAE=');
let pos=0,cell=0;
function u(){
let shift=0,value=0,a;
do{a=bytes.charCodeAt(pos++);value|=(a&127)<<shift;shift+=7;}while(a&128);
return value;
}
while(pos<bytes.length){
cell+=u();const stop=cell+u()+1;
while(cell<stop)floor.dots[floor.slot(cell++)]=0;
}
}
const MayPulse=(()=>{
let on=new URLSearchParams(location.search).has('stats'),signal,last=0,readAt=0,at=0,n=0;
const intervals=new Float32Array(120);
const label=document.getElementById('walkRate'),toggle=document.getElementById('showRate');
function data(){
if(n<1)return null;
const sorted=Array.from(intervals.subarray(0,n)).sort((a,b)=>a-b);
const mean=sorted.reduce((a,b)=>a+b,0)/n;
return {samples:n,fps:Math.round(10000/mean)/10,median:sorted[Math.floor(n*.5)],p95:sorted[Math.min(n-1,Math.floor(n*.95))]};
}
function visible(){
label.hidden=!on;toggle.setAttribute('aria-pressed',String(on));toggle.textContent=on?'隐藏帧率':'显示帧率';
}
function record(game){
const now=performance.now();
if(!signal||!signal.step||document.hidden){last=0;return;}
if(last&&now-last<500){
intervals[at]=now-last;at=(at+1)%intervals.length;n=Math.min(n+1,intervals.length);
}else{n=at=0;}
last=now;
if(!on||now-readAt<450||n<2)return;
readAt=now;
const r=data();
label.textContent=r.fps.toFixed(1)+' fps　'+game.size.join('×')+'　'+(signal.opened/1000).toFixed(1)+' s';
}
function start(stats){
signal=stats;toggle.onclick=()=>{on=!on;visible();};visible();
}
return {start,record,data};
})();
const {data:DATA,shaders:GLSL,boot}=await MayArchive.begin();
'use strict';
const WalkDepth=(()=>{
const INF=1e8;
const LE=new Uint8Array(new Uint16Array([1]).buffer)[0]===1;
class Buffer{
constructor(_unused,width=128,height=84){
this.groups=[];this.count=0;this.W=width;this.H=height;
this.z=new Float32Array(width*height);this.tmp=new Float64Array(60);
}
add(tile,v,ix,base,stride){
if(tile.dx>48||tile.dy>48||tile.mode||tile.transparent||tile.limit<4000||stride!==16)return;
if(!LE)return;
const a=new Uint16Array(v.buffer,v.byteOffset,v.byteLength>>1);
const [ox,oy,oz,s]=tile.px;
const faces=[],edges=new Map();
const min=3.5/(s*s),clip=Math.sqrt(min/3);
for(let i=0;i<ix.length;i+=3){
let ia=(ix[i]-base)*8,ib=(ix[i+1]-base)*8,ic=(ix[i+2]-base)*8;
const ux=a[ib]-a[ia],uy=a[ib+1]-a[ia+1],uz=a[ib+2]-a[ia+2];
const vx=a[ic]-a[ia],vy=a[ic+1]-a[ia+1],vz=a[ic+2]-a[ia+2];
if(Math.max(Math.abs(ux),Math.abs(uy),Math.abs(uz),Math.abs(vx),Math.abs(vy),Math.abs(vz))<clip)continue;
if((a[ia+5]|a[ib+5]|a[ic+5])&32768)continue;
const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
const ab=ux*ux+uy*uy+uz*uz,ac=vx*vx+vy*vy+vz*vz;
const bc=(ux-vx)**2+(uy-vy)**2+(uz-vz)**2;
const area2=x*x+y*y+z*z;
if(area2<min*min||area2<Math.max(ab,ac,bc)*.23/(s*s))continue;
let e;
if(ab>ac&&ab>=bc){e=ib;ib=ic;ic=e;}
else if(bc>ac){e=ia;ia=ib;ib=e;}
const key=Math.min(ia,ic)*65536+Math.max(ia,ic),j=edges.get(key);
if(j!==undefined){
faces[j+9]=ox+a[ib]*s;faces[j+10]=oy+a[ib+1]*s;faces[j+11]=oz+a[ib+2]*s;
edges.delete(key);
}else{
edges.set(key,faces.length);
const X=ox+a[ic]*s,Y=oy+a[ic+1]*s,Z=oz+a[ic+2]*s;
faces.push(ox+a[ia]*s,oy+a[ia+1]*s,oz+a[ia+2]*s,
ox+a[ib]*s,oy+a[ib+1]*s,oz+a[ib+2]*s,X,Y,Z,X,Y,Z);
}
}
if(!faces.length)return;
this.groups.push({tile,faces:new Float32Array(faces)});
this.count+=faces.length/12;
}
paint(p,r,v,f,tx,ty){
const {W,H,z,tmp}=this;
z.fill(INF);
this.candidates=0;
const sx=.5*W/tx,sy=.5*H/ty;
const a=r[0]*sx,b=r[1]*sx,c=r[2]*sx,u=v[0]*sy,h=v[1]*sy,w=v[2]*sy;
const m=f[0],n=f[1],o=f[2];
this.p=p;this.ax=a;this.bx=b;this.cx=c;this.ay=u;this.by=h;this.cy=w;this.az=m;this.bz=n;this.cz=o;
for(let gi=0;gi<this.groups.length;gi++){
const {tile:t,faces}=this.groups[gi];
const x=t.cx-p[0],y=t.cy-p[1],q=t.cz-p[2];
const near=m*x+n*y+o*q,wide=Math.abs(m)*t.dx+Math.abs(n)*t.dy+Math.abs(o)*t.dz;
if(near+wide<.19||near-wide>80.)continue;
if(Math.abs(a*x+b*y+c*q)>Math.abs(a)*t.dx+Math.abs(b)*t.dy+Math.abs(c)*t.dz+(near+wide)*.5*W)continue;
if(Math.abs(u*x+h*y+w*q)>Math.abs(u)*t.dx+Math.abs(h)*t.dy+Math.abs(w)*t.dz+(near+wide)*.5*H)continue;
next:for(let pos=0;pos<faces.length;pos+=12){
const count=faces[pos+6]===faces[pos+9]&&faces[pos+7]===faces[pos+10]&&faces[pos+8]===faces[pos+11]?3:4;
let low=INF,high=0,far=0,rx=0,lx=INF;
for(let i=0;i<count;++i){
const j=pos+3*i,x=faces[j]-p[0],y=faces[j+1]-p[1],t=faces[j+2]-p[2];
const d=m*x+n*y+o*t;
if(d<.19||d>80.)continue next;
far=Math.max(far,d);
const X=W*.5+(a*x+b*y+c*t)/d,Y=H*.5+(u*x+h*y+w*t)/d;
tmp[i]=X;tmp[4+i]=Y;
lx=Math.min(lx,X);rx=Math.max(rx,X);low=Math.min(low,Y);high=Math.max(high,Y);
}
if(lx>W-1||rx<1||low>H-1||high<1||high-low<1.03||rx-lx<1.03)continue;
const sign=((tmp[1]-tmp[0])*(tmp[6]-tmp[5])-(tmp[5]-tmp[4])*(tmp[2]-tmp[1]))>0?1:-1;
for(let i=0;i<count;++i){
let j=(i+1)%count,l=(i+2)%count;
const dx=(tmp[j]-tmp[i])*sign,dy=(tmp[4+j]-tmp[4+i])*sign;
if(dx*(tmp[l+4]-tmp[4+i])-dy*(tmp[l]-tmp[i])<.0001)continue next;
const guard=(Math.abs(dx)+Math.abs(dy))*.55;
if(dy===0.){tmp[i+8]=0;tmp[i+12]=dx;tmp[i+16]=dx*tmp[4+i]+guard;}
else{tmp[i+8]=dy>0?1:-1;tmp[i+12]=dx/dy;tmp[i+16]=tmp[i]-(dx*tmp[4+i]+guard)/dy;}
}
const maxy=Math.min(H-1,Math.floor(high-1));
const limit=far+.037+.0004*far;
rows:for(let iy=Math.max(0,Math.ceil(low));iy<=maxy;iy++){
let x0=.5,x1=W-.5;
for(let i=0;i<count;i++){
const slope=tmp[i+8],a=tmp[i+12]*(iy+.5);
if(slope<0)x0=Math.max(x0,a+tmp[i+16]);
else if(slope>0)x1=Math.min(x1,a+tmp[i+16]);
else if(a<tmp[i+16])continue rows;
}
const l=Math.ceil(x0-.5),end=Math.floor(x1-.5);
for(let k=iy*W+l,last=iy*W+end;k<=last;++k)if(z[k]>limit)z[k]=limit;
}
}
}
}
behind(t,x,y,z,near){
if(t.mode<=1&&this.test(x,y,z,t.dx,t.dy,t.dz,near))return true;
++this.candidates;
return false;
}
test(x,y,z,dx,dy,dz,near){
if(near<.32)return false;
const {W,H}=this;
const ex=dx+.028,ey=dy+.028,ez=dz+.028;
const ax=this.ax,ay=this.ay,az=this.az,bx=this.bx,by=this.by,bz=this.bz,cx=this.cx,cy=this.cy,cz=this.cz;
const D=x*az+y*bz+z*cz,X=Math.floor(.5*W+(x*ax+y*bx+z*cx)/D),Y=Math.floor(.5*H+(x*ay+y*by+z*cy)/D);
const mid=Math.min(H-1,Math.max(0,Y))*W+Math.min(W-1,Math.max(0,X));
if(this.z[mid]>near-.090)return false;
let x0=INF,y0=INF,x1=-INF,y1=-INF;
for(let i=0;i<8;++i){
const a=x+(i&1?ex:-ex),b=y+(i&2?ey:-ey),c=z+(i&4?ez:-ez);
const inv=1/(a*az+b*bz+c*cz);
const u=(a*ax+b*bx+c*cx)*inv,v=(a*ay+b*by+c*cy)*inv;
x0=Math.min(x0,u);x1=Math.max(x1,u);y0=Math.min(y0,v);y1=Math.max(y1,v);
}
const l=Math.max(0,Math.floor(x0+.5*W-.012)),r=Math.min(W-1,Math.floor(x1+.5*W+.012)),
low=Math.max(0,Math.floor(y0+.5*H-.012)),high=Math.min(H-1,Math.floor(y1+.5*H+.012));
if(high<low||r<l)return true;
const buffer=this.z,d=near-.090;
if(buffer[low*W+l]>d||buffer[high*W+r]>d||buffer[low*W+r]>d||buffer[high*W+l]>d)return false;
for(let i=low;i<=high;++i){
for(let off=i*W+l,last=i*W+r;off<=last;++off)if(buffer[off]>d)return false;
}
return true;
}
}
return Buffer;
})();
'use strict';
const WalkRanges=(()=>{
const STEP=64*3,GAP=512*3;
let counts=new Int32Array(96),offsets=new Int32Array(96);
const LE=new Uint8Array(new Uint16Array([1]).buffer)[0]===1;
function build(v,ix,base,stride,mode,px){
if(!LE || mode>1 || ix.length<STEP*2)return null;
const n=Math.ceil(ix.length/STEP),boxes=new Float32Array(n*6);
const words=new Uint16Array(v.buffer,v.byteOffset,v.byteLength>>1),pitch=stride>>1;
const [ox,oy,oz,scale]=px,q=.5*scale;
const pad=(mode===1?.124:q)+.005;
for(let lo=0,k=0;lo<ix.length;lo+=STEP,k+=6){
let lx=65535,ly=65535,lz=65535,hx=0,hy=0,hz=0;
for(let i=lo,end=Math.min(lo+STEP,ix.length);i<end;++i){
const a=(ix[i]-base)*pitch,x=words[a],y=words[a+1],z=words[a+2];
lx=Math.min(lx,x);ly=Math.min(ly,y);lz=Math.min(lz,z);
hx=Math.max(hx,x);hy=Math.max(hy,y);hz=Math.max(hz,z);
}
boxes[k]=ox+(hx+lx)*q;boxes[k+1]=oy+(hy+ly)*q;boxes[k+2]=oz+(hz+lz)*q;
boxes[k+3]=(hx-lx)*q+pad;boxes[k+4]=(hy-ly)*q+pad;boxes[k+5]=(hz-lz)*q+pad;
}
return {boxes,bits:new Uint8Array(n)};
}
function mark(tile,eye,frustum,depth){
const ranges=tile.ranges;
if(!ranges)return;
ranges.gap=depth&&depth.candidates>512?1152*3:GAP;
const {boxes:A,bits:B}=ranges;
const [a,b,c]=frustum[0],ax=Math.abs(a),ay=Math.abs(b),az=Math.abs(c);
const L=frustum[1],R=frustum[2],Btm=frustum[3],Top=frustum[4];
const lx=L[0],ly=L[1],lz=L[2],rx=R[0],ry=R[1],rz=R[2];
const bx=Btm[0],by=Btm[1],bz=Btm[2],tx=Top[0],ty=Top[1],tz=Top[2];
const masks=(tile.close?1:0)|(tile.far?2:0);
let used=0;
for(let j=0,i=0;j<B.length;j++,i+=6){
const x=A[i]-eye[0],y=A[i+1]-eye[1],z=A[i+2]-eye[2],u=A[i+3],v=A[i+4],w=A[i+5];
B[j]=0;
const d=a*x+b*y+c*z,m=ax*u+ay*v+az*w;
if(d+m<.01||d-m>3781.)continue;
const mask=masks&((d-m<26.04?1:0)|(d+m>25.97?2:0));
if(!mask)continue;
if(lx*x+ly*y+lz*z+Math.abs(lx)*u+Math.abs(ly)*v+Math.abs(lz)*w<-.006||
rx*x+ry*y+rz*z+Math.abs(rx)*u+Math.abs(ry)*v+Math.abs(rz)*w<-.006||
bx*x+by*y+bz*z+Math.abs(bx)*u+Math.abs(by)*v+Math.abs(bz)*w<-.006||
tx*x+ty*y+tz*z+Math.abs(tx)*u+Math.abs(ty)*v+Math.abs(tz)*w<-.006)continue;
if(depth&&depth.test(x,y,z,u,v,w,d-m))continue;
used|=mask;B[j]=mask;
}
tile.close=(used&1)!==0;tile.far=(used&2)!==0;
}
function draw(g,tile,near,diag,extension){
const ranges=tile.ranges;
if(!ranges){if(diag){diag.pushed+=tile.count;diag.calls++;}g.drawElements(g.TRIANGLES,tile.count,g.UNSIGNED_SHORT,tile.addr);return;}
const bits=ranges.bits,mask=near?1:2;
const gap=extension?STEP*2:ranges.gap;
if(extension&&bits.length>counts.length){
const n=2*bits.length;counts=new Int32Array(n);offsets=new Int32Array(n);
}
let start=-1,end=0,pass=0;
for(let i=0;i<bits.length;i++){
if(!(bits[i]&mask))continue;
const lo=i*STEP;
if(start>=0&&lo-end>=gap){
if(diag)diag.pushed+=end-start;
if(extension){
counts[pass]=end-start;offsets[pass++]=tile.addr+2*start;
}else{
if(diag)diag.calls++;
g.drawElements(g.TRIANGLES,end-start,g.UNSIGNED_SHORT,tile.addr+2*start);
}
start=-1;
}
if(start<0)start=lo;
end=Math.min(lo+STEP,tile.count);
}
if(start>=0){
if(diag){diag.pushed+=end-start;diag.calls++;}
if(pass){
counts[pass]=end-start;offsets[pass++]=tile.addr+2*start;
extension.multiDrawElementsWEBGL(g.TRIANGLES,counts,0,g.UNSIGNED_SHORT,offsets,0,pass);
}else g.drawElements(g.TRIANGLES,end-start,g.UNSIGNED_SHORT,tile.addr+2*start);
}
}
return {build,mark,draw};
})();
'use strict';
const WalkFilter=(()=>{
const TILE=16384;
function bytes(a,p,n,rows){
for(let k=0;k<rows;k++){
let sum=0;
for(let end=p+n;p<end;p++){
const d=a[p];
sum+=(d>>>1)^-(d&1);
a[p]=sum;
}
}
}
function words(a,p,n){
for(let k=0;k<3;k++,p+=2*n){
let sum=0;
for(let i=p,end=p+n;i<end;i++){
const d=a[i]|(a[i+n]<<8);
sum=(sum+((d>>>1)^-(d&1)))&65535;
a[i]=sum;a[i+n]=sum>>>8;
}
}
}
function geometry(a,chunk){
let p=0;
for(const item of chunk.items){
const n=item[0],ni=item[1],mode=item[2],end=p+n*(mode?24:16)+2*ni;
if(!Number.isInteger(n)||n<1||n>65535||!Number.isInteger(ni)||ni<0||end>a.length)
throw Error('几何数据长度不符');
words(a,p,n);
bytes(a,p+8*n,n,2);
if(mode===1){
bytes(a,p+12*n,n,3);
bytes(a,p+16*n,n,6);
}else if(mode)words(a,p+16*n,n);
p=end;
}
if(p!==a.length||chunk.n!=null&&chunk.n!==p)throw Error('几何数据长度不符');
}
function restore(a,chunk,hint){if(hint===1)geometry(a,chunk);else throw Error('几何编码无效');return a;}
return {restore};
})();
'use strict';
const SugaEngine=(()=>{
const waitFrame=()=>new Promise(ok=>{let a,t;const end=()=>{clearTimeout(t);cancelAnimationFrame(a);ok();};a=requestAnimationFrame(end);t=setTimeout(end,110);});
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const {bytes,unzip,picture}=MayArchive;
function program(gl,v,f){
const p=gl.createProgram(),sh=(src,type)=>{
const shader=gl.createShader(type);
gl.shaderSource(shader,src);gl.compileShader(shader);
if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
gl.attachShader(p,shader);gl.deleteShader(shader);
};
sh(v,gl.VERTEX_SHADER);sh(f,gl.FRAGMENT_SHADER);
gl.linkProgram(p);
if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
const u={};
for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
const {name}=gl.getActiveUniform(p,i);u[name]=gl.getUniformLocation(p,name);
}
return {p,u};
}
function capacity(canvas,diagnose){
const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:false,
depth:false,stencil:false,premultipliedAlpha:false,powerPreference:'low-power'});
if(!gl)throw Error('当前环境未开放 WebGL 2。可用右上角菜单选择在 Safari 或 Chrome 打开。');
const startup=gl.getError();
if(startup!==gl.NO_ERROR){
MayArchive.stats.contextStart=startup;
if(startup!==gl.INVALID_ENUM||gl.isContextLost()||gl.getError()!==gl.NO_ERROR)
throw Error('WebGL '+startup.toString(16)+' · 图形初始化失败');
}
const maxTexture=gl.getParameter(gl.MAX_TEXTURE_SIZE);
const combined=gl.getParameter(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS);
const samplers=gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS);
if(!(maxTexture>=2048&&combined>=20&&samplers>=14))throw Error('设备可用的纹理尺寸不足。');
if(diagnose){
const ext=gl.getExtension('WEBGL_debug_renderer_info');
const driver=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
console.info('GL_DRIVER',driver);
if(!/swiftshader|llvmpipe|software/i.test(driver))throw Error('离线检查需要软件渲染器');
}
return gl;
}
class World{
constructor(canvas,diagnose){
this.canvas=canvas;this.diag=!!diagnose;this.culling=true;this.sliceVisibility=true;
const gl=this.gl=capacity(canvas,diagnose);this.batchDraw=gl.getExtension('WEBGL_multi_draw');
gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
this.quad=gl.createVertexArray();
this.explicitSun=/iPhone|iPad|iPod/i.test(navigator.userAgent+' '+navigator.platform)||
(navigator.maxTouchPoints>1&&/Macintosh|MacIntel/.test(navigator.userAgent+' '+navigator.platform));
const sceneShader=this.explicitSun?GLSL.fragment.replace('#version 300 es','#version 300 es\n#define MAY_SOLAR'):GLSL.fragment;
MayArchive.stats.explicitSun=this.explicitSun;
this.solid=program(gl,GLSL.vertex,sceneShader);this.sky=program(gl,GLSL.quad,GLSL.sky);
this.post=program(gl,GLSL.quad,GLSL.print);
this.meter=program(gl,GLSL.quad,GLSL.meter);
this.selector=program(gl,GLSL.quad,GLSL.depth);
this.reader=gl.createFramebuffer();
gl.bindFramebuffer(gl.FRAMEBUFFER,this.reader);
const box=gl.createRenderbuffer();
gl.bindRenderbuffer(gl.RENDERBUFFER,box);
gl.renderbufferStorage(gl.RENDERBUFFER,gl.RGBA8,5,5);
gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,box);
gl.bindFramebuffer(gl.FRAMEBUFFER,null);
gl.useProgram(this.selector.p);gl.uniform1i(this.selector.u.uZ,13);
const shadow=GLSL.vertex.replace('#version 300 es','#version 300 es\n#define CAST');
this.caster=program(gl,shadow,'#version 300 es\nprecision mediump float;\nvoid main(){}');
this.textures=[];this.batches=[];this.vertexCount=0;this.triangleCount=0;
this.size=[0,0];this.quality=1;
const samples=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA8,gl.SAMPLES);
const depths=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,gl.SAMPLES);
this.sampleCount=[2,4].find(n=>samples.includes(n)&&depths.includes(n))||0;
if(diagnose)console.info('MSAA',this.sampleCount);this.stages=new Map();
this.clips=[.065,3780.];
this.captures=0;
this.openMeter();
}
check(label){
const g=this.gl;
const err=g.getError();
if(err!==g.NO_ERROR)throw Error('WebGL '+err.toString(16)+' · '+label);
if(g.isContextLost())throw Error('浏览器释放了图形上下文，请重新打开。');
}
tex(slot,target,filter,wrap,name){
const g=this.gl,tex=g.createTexture();
target=target||g.TEXTURE_2D;filter=filter||g.LINEAR;wrap=wrap||g.CLAMP_TO_EDGE;
g.activeTexture(g.TEXTURE0+slot);g.bindTexture(target,tex);
g.texParameteri(target,g.TEXTURE_MAG_FILTER,filter===g.NEAREST?g.NEAREST:g.LINEAR);
g.texParameteri(target,g.TEXTURE_MIN_FILTER,filter);
g.texParameteri(target,g.TEXTURE_WRAP_S,wrap);g.texParameteri(target,g.TEXTURE_WRAP_T,wrap);
if(target===g.TEXTURE_3D)g.texParameteri(target,g.TEXTURE_WRAP_R,wrap);
if(name){
if(this.textures[slot])g.deleteTexture(this.textures[slot].tex);
this.textures[slot]={target,tex};
for(const {p,u} of [this.solid,this.sky,this.post,this.caster]){
if(u[name]!==undefined){g.useProgram(p);g.uniform1i(u[name],slot);}
}
}
return tex;
}
openMeter(){
const g=this.gl;
this.lastEye=null;this.meterSlot=0;
this.meterFrames=[18,19].map(slot=>{
const t=this.tex(slot,null,g.NEAREST,null),fb=g.createFramebuffer();
g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([63,191,0,0]));
g.bindFramebuffer(g.FRAMEBUFFER,fb);
g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);
if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('无法建立测光缓冲');
return fb;
});
g.bindFramebuffer(g.FRAMEBUFFER,null);
g.useProgram(this.meter.p);g.uniform1i(this.meter.u.uImage,12);
}
adapt(cam,clock){
const prev=this.lastEye;
const dt=clock-(prev?.clock||0);
const jumped=!prev||dt<0||dt>2.||this.diag||Math.abs(prev.pitch-cam.pitch)>.93||
Math.cos(prev.yaw-cam.yaw)<.22||Math.hypot(prev.x-cam.x,prev.y-cam.y,prev.z-cam.z)>.97;
this.lastEye={x:cam.x,y:cam.y,z:cam.z,yaw:cam.yaw,pitch:cam.pitch,clock};
const g=this.gl,{p,u}=this.meter,front=this.meterSlot,k=1-front;
g.bindFramebuffer(g.FRAMEBUFFER,this.meterFrames[k]);
g.viewport(0,0,1,1);
g.bindVertexArray(this.quad);g.disable(g.DITHER);
g.useProgram(p);
g.uniform1i(u.uPrevious,18+front);
g.uniform1f(u.uSeconds,jumped?-1.:Math.min(.33,dt));
g.drawArrays(g.TRIANGLES,0,3);
g.enable(g.DITHER);
this.meterSlot=k;
}
sunlight(){
const g=this.gl,t=g.TEXTURE_2D;
this.atlasSize=1024;
const w=this.atlasSize,tex=this.tex(16,t,g.LINEAR,null,'uMotionDepth');
g.texImage2D(t,0,g.DEPTH_COMPONENT24,w,w,0,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null);
g.texParameteri(t,g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE);
g.texParameteri(t,g.TEXTURE_COMPARE_FUNC,g.LEQUAL);
this.sunFbo=g.createFramebuffer();
g.bindFramebuffer(g.FRAMEBUFFER,this.sunFbo);
g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,t,tex,0);
g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);
if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('无法建立日影缓冲');
g.bindFramebuffer(g.FRAMEBUFFER,null);
for(const {p,u} of [this.solid,this.caster]){
g.useProgram(p);g.uniform4fv(u['uPatches[0]'],new Float32Array(DATA.moving.flat()));
g.uniform1i(u.uPatchCount,DATA.moving.length);
g.uniform2fv(u.uSlope,DATA.light.sun.slope);
}
this.shadowActors=this.batches.filter(q=>!q.transparent && (q.mode===2||q.mode===4));
this.check('动态投影');
}
motionShadows(clock){
const g=this.gl,{p,u}=this.caster;
g.useProgram(p);g.uniform1f(u.uClock,clock);
this.flight(g,u,clock);
g.bindFramebuffer(g.FRAMEBUFFER,this.sunFbo);
g.viewport(0,0,this.atlasSize,this.atlasSize);g.depthRange(0.,1.);
g.disable(g.BLEND);g.disable(g.CULL_FACE);g.enable(g.DEPTH_TEST);
g.depthMask(true);g.clearDepth(1.);g.clear(g.DEPTH_BUFFER_BIT);g.depthFunc(g.LEQUAL);
let page=null;
for(const tile of this.shadowActors){
if(page!==tile.arena){page=tile.arena;g.bindVertexArray(page.vao);}
g.uniform4fv(u.uPosition,tile.px);g.uniform1i(u.uMotion,tile.mode);g.uniform1i(u.uBegin,tile.base);
g.drawElements(g.TRIANGLES,tile.count,g.UNSIGNED_SHORT,tile.addr);
}
}
async materials(upgrade){
const g=this.gl,t=g.TEXTURE_2D,a=g.TEXTURE_2D_ARRAY;
const surfaces=DATA.atlas.used;
if(!upgrade){
this.tex(0,t,g.NEAREST,null,'uPalette');
const palette=new Float32Array((await unzip('mat')).buffer);
for(let p=8;p<palette.length;p+=12){
if(palette[p]<0)continue;
const z=surfaces.indexOf(palette[p]);
if(z<0)throw Error('表面材质编号缺失');
palette[p]=z;
}
g.texImage2D(t,0,g.RGBA32F,3,DATA.atlas.mats,0,g.RGBA,g.FLOAT,palette);
this.motionTexture();
const sky=await picture('sky');
this.tex(2,t,g.LINEAR_MIPMAP_LINEAR,g.REPEAT,'uEnv');
g.texParameteri(t,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
g.texImage2D(t,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,sky);sky.close?.();g.generateMipmap(t);
}
const layer=async(slot,count,w,h,series,name,indices)=>{
const images=[];
try{
for(let start=0;start<count;start+=4){
const ask=[];
for(let i=start;i<Math.min(start+4,count);i++)ask.push(picture(series+(indices?indices[i]:i)));
images.push(...await Promise.all(ask));
}
this.tex(slot,a,g.LINEAR_MIPMAP_LINEAR,g.REPEAT,name);
g.texStorage3D(a,Math.floor(Math.log2(Math.max(w,h)))+1,g.RGBA8,w,h,count);
for(let i=0;i<count;i++){
const src=images[i];
if(src.width!==w||src.height!==h)throw Error('贴图大小有误');
g.texSubImage3D(a,0,0,0,i,w,h,1,g.RGBA,g.UNSIGNED_BYTE,src);
}
if(slot===3&&!MayPhone){
const aniso=g.getExtension('EXT_texture_filter_anisotropic');
if(aniso)g.texParameterf(a,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(2,g.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
}
g.generateMipmap(a);
}finally{for(const src of images)src.close?.();}
if(upgrade)await waitFrame();
};
await layer(3,surfaces.length,...DATA.atlas.surfaceSize,'surface','uSurface',surfaces);
await layer(4,DATA.atlas.dyed.length,...DATA.atlas.printSize,'print','uCloth');
this.check('颜料与扫描材质');
}
async restore(id,width,n){
const src=await unzip(id),data=new Uint8Array(n*4);
if(src.length!==4*n)throw Error('探针光照数据不符');
for(let k=0;k<4;k++){
let v=0;
for(let i=0;i<n;i++){
if(i%width===0)v=0;
v+=src[k*n+i];data[4*i+k]=v;
}
}
return data;
}
async contacts(){
const g=this.gl,width=DATA.contact.N*4,n=width*width*DATA.contact.N;
this.boxes=DATA.contact.zones.map((s,i)=>({box:s.box,layer:i}));
const data=await this.restore('contact',width,n);
this.tex(14,g.TEXTURE_3D,g.LINEAR,null,'uContact');
g.texImage3D(g.TEXTURE_3D,0,g.RGBA8,width,width,DATA.contact.N,0,g.RGBA,g.UNSIGNED_BYTE,data);
this.check('表面遮光');
const {w,h,probes}=DATA.reflect;
const pixels=await this.restore('reflect',w,w*h*probes.length);
const a=g.TEXTURE_2D_ARRAY;
this.tex(15,a,g.LINEAR_MIPMAP_LINEAR,g.REPEAT,'uReflections');
g.texParameteri(a,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
g.texImage3D(a,0,g.RGBA8,w,h,probes.length,0,g.RGBA,g.UNSIGNED_BYTE,pixels);
g.generateMipmap(a);
const {p,u}=this.solid;
g.useProgram(p);
g.uniform4fv(u['uProbe[0]'],new Float32Array(probes.flatMap(o=>o.box)));
g.uniform1i(u.uProbeCount,probes.length);
this.check('街区反光');
}
regions(g,u,x,y,z){
const zones=new Float32Array(32),ids=new Float32Array(8);
let count=0;
for(const s of this.boxes){
const [a,b,c,w]=s.box;
if(Math.hypot(x-a,y-b,z-c)-w*.867>9.1)continue;
zones.set(s.box,count*4);ids[count++]=s.layer;
if(count===8)break;
}
g.uniform4fv(u['uZone[0]'],zones);g.uniform1fv(u['uZoneId[0]'],ids);
g.uniform1i(u.uZoneCount,count);
}
async daylight(){
const g=this.gl,{p,u}=this.solid,t=g.TEXTURE_2D;
const {ambient:s,sun}=DATA.light;
const grid=await unzip('ambient');
this.tex(5,g.TEXTURE_3D,g.LINEAR,null,'uAmbient');
g.texImage3D(g.TEXTURE_3D,0,g.R8,...s.dim,0,g.RED,g.UNSIGNED_BYTE,grid);
g.useProgram(p);g.uniform3fv(u.uVolume,s.origin);g.uniform3fv(u.uExtent,s.size);g.uniform2fv(u.uSlope,sun.slope);
const {wire}=sun;
const lines=await unzip('wire');
if(lines.length!==wire.size[0]*wire.size[1]*4)throw Error('架空线日影数据有误');
this.tex(17,g.TEXTURE_2D_ARRAY,g.LINEAR_MIPMAP_LINEAR,null,'uCables');
g.texImage3D(g.TEXTURE_2D_ARRAY,0,g.RG8,...wire.size,2,0,g.RG,g.UNSIGNED_BYTE,lines);
g.generateMipmap(g.TEXTURE_2D_ARRAY);
g.useProgram(p);g.uniform4fv(u['uSpan[0]'],new Float32Array(wire.maps.flat()));
this.check('引入线投影');
for(let j=0;j<sun.maps.length;j++){
const {N,origin,width}=sun.maps[j];
const buf=await unzip('sun'+j);
const count=N*N;
const z=new Uint16Array(count);
for(let i=0;i<count;){
let cur=0;
for(let k=0;k<N;k++,i++){cur=(cur+buf[i]+buf[i+count]*256)&65535;z[i]=cur;}
}
if(this.explicitSun){
this.tex(6+j,t,g.NEAREST,null,'uShadow'+j);
g.texImage2D(t,0,g.R16UI,N,N,0,g.RED_INTEGER,g.UNSIGNED_SHORT,z);
}else{
this.tex(6+j,t,g.LINEAR,null,'uShadow'+j);
g.texImage2D(t,0,g.DEPTH_COMPONENT16,N,N,0,g.DEPTH_COMPONENT,g.UNSIGNED_SHORT,z);
g.texParameteri(t,g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE);
g.texParameteri(t,g.TEXTURE_COMPARE_FUNC,g.LEQUAL);
}
const field=new Uint8Array(count/8),cover=buf.subarray(2*count);
for(let y=0,k=0;y<N;y+=4)for(let x=0;x<N;x+=4,k++){
let zmin=65535;
for(let i=y*N+x,r=0;r<4;r++,i+=N)zmin=Math.min(zmin,z[i],z[i+1],z[i+2],z[i+3]);
field[2*k]=cover[k];field[2*k+1]=Math.round(zmin/257);
}
this.tex(9+j,t,g.LINEAR,null,'uTree'+j);
g.texImage2D(t,0,g.RG8,N/4,N/4,0,g.RG,g.UNSIGNED_BYTE,field);
g.useProgram(p);g.uniform4f(u['uCover'+j],origin[0],origin[1],width,N);
this.check('日照 '+j);
await waitFrame();
}
}
alloc(parts){
const g=this.gl;
for(const stride of [16,24]){
let v=0,n=0;
for(const part of parts)for(const chunk of part.chunks)for(const item of chunk.items){
if((item[2]?24:16)!==stride)continue;v+=item[0];n+=item[1];
}
if(!v)continue;
const vb=g.createBuffer(),ib=g.createBuffer();
g.bindVertexArray(null);
g.bindBuffer(g.ARRAY_BUFFER,vb);g.bufferData(g.ARRAY_BUFFER,v*stride,g.STATIC_DRAW);
g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);g.bufferData(g.ELEMENT_ARRAY_BUFFER,n*2,g.STATIC_DRAW);
g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,null);
this.stages.set(stride,{stride,vb,ib,at:0,start:0,page:null});
}
this.check('模型缓存');
}
page(arena,nv){
if(nv>65535||nv<=0)throw Error('顶点分组超出范围');
if(arena.page&&arena.at+nv-arena.page.base<=65535)return arena.page;
const g=this.gl,base=arena.at,{vb,ib,stride}=arena,offset=base*stride;
const vao=g.createVertexArray();
if(!vao)throw Error('没有可用的模型缓存');
g.bindVertexArray(vao);
g.bindBuffer(g.ARRAY_BUFFER,vb);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);
for(let i=0;i<3;i++)g.enableVertexAttribArray(i);
g.vertexAttribIPointer(0,4,g.UNSIGNED_SHORT,stride,offset);
g.vertexAttribPointer(1,4,g.UNSIGNED_BYTE,true,stride,offset+8);
g.vertexAttribPointer(2,4,g.UNSIGNED_BYTE,true,stride,offset+12);
for(let i=3;i<5;i++){
g.vertexAttribI4ui(i,0,0,0,0);
if(stride===24){g.enableVertexAttribArray(i);g.vertexAttribIPointer(i,4,g.UNSIGNED_BYTE,stride,offset+16+4*(i-3));}
}
return arena.page={vao,base,stride};
}
mesh(bits,pos,nv,ni,stride,base){
const v=new Uint8Array(nv*stride),ix=new Uint16Array(ni);
for(let i=0;i<stride;i++){
for(let j=i;j<v.length;j+=stride)v[j]=bits[pos++];
}
let last=0;
for(let i=0;i<ni;i++,pos++){
const code=bits[pos]|(bits[pos+ni]<<8);
last=(last+((code>>>1)^(-(code&1))))&65535;
ix[i]=last+base;
if(this.diag&&last>=nv)throw Error('三角面索引越界');
}
pos+=ni;
return {v,ix,pos};
}
tile(tile,part,page,addr,ranges=null){
const [nv,ni,mode,transparent,level,ox,oy,oz,scale,x0,y0,z0,x1,y1,z1]=tile;
const pad=level===7?1.06:mode>=2?.46:mode===1?.129:Math.max(.009,scale*.5+.001);
const cx=(x0+x1)*.5,cy=(y0+y1)*.5,cz=(z0+z1)*.5;
const dx=(x1-x0)*.5+pad,dy=(y1-y0)*.5+pad,dz=(z1-z0)*.5+pad;
const active=[];
for(let i=0;i<DATA.reflect.probes.length;i++){
const [x,y,z,r]=DATA.reflect.probes[i].box;
const mx=Math.max(0,Math.abs(cx-x)-dx),my=Math.max(0,Math.abs(cy-y)-dy),mz=Math.max(0,Math.abs(cz-z)-dz);
if(mx*mx+my*my+mz*mz<=r*r)active.push(i);
}
const probes=active.length>8?new Int32Array([-2,0,0,0]):Int32Array.from([0,2,4,6],
k=>(active[k]??255)+((active[k+1]??255)<<8));
const batch={arena:page,mode:level===7?4:mode,ranges,probes,part:part.part,base:part.base,px:[ox,oy,oz,scale],
transparent,addr,count:ni,limit:[5000,72,21,5.7,36,186,11,16][level],
cx,cy,cz,dx,dy,dz,dist:0};
this.vertexCount+=nv;this.triangleCount+=ni/3;
const [sx,sy]=DATA.light.sun.slope;
batch.patch=DATA.moving.some(([x,y,u,v])=>Math.abs(cx-sx*cz-x)<=dx+Math.abs(sx)*dz+.5/u&&Math.abs(cy-sy*cz-y)<=dy+Math.abs(sy)*dz+.5/v);
(this.incoming||this.batches).push(batch);return batch;
}
fill(chunk,bits,part){
const g=this.gl;
if(chunk.n!==bits.length)throw Error('网格解码不完整');
let pos=0;
for(const tile of chunk.items){
const [nv,ni,mode,transparent,level,ox,oy,oz,scale,x0,y0,z0,x1,y1,z1]=tile;
const stride=mode?24:16;
const arena=this.stages.get(stride);
const page=this.page(arena,nv),base=arena.at-page.base;
const decoded=this.mesh(bits,pos,nv,ni,stride,base),{v,ix}=decoded;
pos=decoded.pos;
g.bindVertexArray(page.vao);
g.bindBuffer(g.ARRAY_BUFFER,arena.vb);
g.bufferSubData(g.ARRAY_BUFFER,arena.at*stride,v);
g.bufferSubData(g.ELEMENT_ARRAY_BUFFER,arena.start*2,ix);
const ranges=WalkRanges.build(v,ix,base,stride,level===7?4:mode,[ox,oy,oz,scale]);
const batch=this.tile(tile,part,page,arena.start*2,ranges);this.pendingDepth.add(batch,v,ix,base,stride);
arena.at+=nv;arena.start+=ni;
}
if(pos!==bits.length)throw Error('模型分块长度不符');
g.bindVertexArray(null);
}
motionTexture(){
const g=this.gl,t=g.TEXTURE_2D;
const h=DATA.trackRows*16;
if(h>g.getParameter(g.MAX_TEXTURE_SIZE))throw Error('设备无法载入这些动态物件');
this.tex(1,t,g.NEAREST,null,'uDance');
g.texImage2D(t,0,g.RGBA8,1024,h,0,g.RGBA,g.UNSIGNED_BYTE,null);
}
async attachMotion(part){
const n=part.motion;
if(!n)return;
const bits=await MayArchive.unzip(part.clip),w=3*n;
if(bits.length!==w*16)throw Error('动态轨迹不完整');
const rows=Math.ceil(n/1024),pixels=new Uint8Array(4*1024*rows);
const g=this.gl,t=g.TEXTURE_2D;
g.activeTexture(g.TEXTURE0+1);g.bindTexture(t,this.textures[1].tex);
for(let k=0;k<16;k++){
for(let a=0;a<3;a++){
let v=0;
const st=k*w+a*n;
for(let i=st,j=a;i<st+n;i++,j+=4){
const c=bits[i];v+=(c>>1)^-(c&1);
bits[i]=v+(k?bits[i-w]:0);
pixels[j]=bits[i];
}
}
g.texSubImage2D(t,0,0,part.base/1024+k*DATA.trackRows,1024,rows,g.RGBA,g.UNSIGNED_BYTE,pixels);
}
}
async attachGroup(part,progress){
if(part.part===3){
this.bird=new Float32Array((await unzip('sparrow')).buffer);
if(this.bird.length!==36*DATA.flight.sparrow.frames)throw Error('木牌上的鸟动作不完整');
this.wings=new Float32Array((await unzip('wings')).buffer);
if(this.wings.length!==63*DATA.flight.frames)throw Error('白蝶轨迹不完整');
}
await this.attachMotion(part);
this.stages.clear();
if(progress)this.alloc([part]);
const before=this.triangleCount;
this.incoming=[];
this.pendingDepth=new WalkDepth();
let index=0,last=performance.now();
for(const chunk of part.chunks){
const bits=await MayArchive.unzip(chunk.name);
if(chunk.predict)WalkFilter.restore(bits,chunk,chunk.predict);
if(!progress){
this.stages.clear();this.alloc([{chunks:[chunk]}]);
}
this.fill(chunk,bits,part);
index++;
if(progress)progress(.825+.126*index/part.chunks.length,'男坂与朱栏');
if(index<part.chunks.length&&performance.now()-last>(progress?23:5)){
await waitFrame();last=performance.now();
}
}
if(this.triangleCount-before!==part.count)throw Error('街区几何不完整');
this.visibility.groups.push(...this.pendingDepth.groups);
this.visibility.count+=this.pendingDepth.count;
this.pendingDepth=null;
this.batches.push(...this.incoming);
this.incoming=null;
this.shadowActors=this.batches.filter(q=>!q.transparent&&(q.mode===2||q.mode===4));
this.check(part.label);
this.stages.clear();
MayArchive.drop('mesh'+part.part);
}
async upgrade(){
if(!DATA.fine)return;
Object.assign(DATA,DATA.fine);
await this.materials(true);
await waitFrame();await this.daylight();
await this.contacts();
MayArchive.drop('day');MayArchive.drop('polish');
}
async load(progress){
await boot;
progress(.626,'展开街区图');
this.floor=new MayFloor(DATA.nav,await unzip('floor'));
applyWalkClearance(this.floor);
this.wings=this.bird=null;this.visibility=new WalkDepth();
this.flightPhase=0;this.pose=new Float32Array(63);
this.birdPhase=0;this.wildPose=new Float32Array(96);
progress(.682,'载入木纹、石面和织物');
await this.materials(false);
progress(.735,'计算树荫和天光');
await this.daylight();await this.contacts();
progress(.824,'展开石阶');
await this.attachGroup(DATA.parts[0],progress);
this.sunlight();
if(!DATA.fine)MayArchive.drop('day');
progress(.958,'展开步道图');
}
resize(w,h){
const samples=this.quality>.51?this.sampleCount:0;
if(this.size[0]===w&&this.size[1]===h&&this.multisample===samples)return;
this.multisample=-1;this.size=[0,0];
const g=this.gl;
if(this.fbo){g.deleteFramebuffer(this.fbo);g.deleteTexture(this.color);g.deleteTexture(this.depth);}
if(this.ms){g.deleteFramebuffer(this.ms);g.deleteRenderbuffer(this.rgbaBuffer);g.deleteRenderbuffer(this.zBuffer);this.ms=null;}
this.canvas.width=w;this.canvas.height=h;
this.fbo=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,this.fbo);
this.color=this.tex(12,null,g.LINEAR,null,'uImage');
g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);
g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.color,0);
this.depth=this.tex(13,null,g.NEAREST,null,'uZ');
g.texImage2D(g.TEXTURE_2D,0,g.DEPTH_COMPONENT24,w,h,0,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null);
g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,this.depth,0);
if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('无法建立成像缓冲');
if(samples){
this.ms=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,this.ms);
const allocate=(format,attach)=>{
const rb=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,rb);
g.renderbufferStorageMultisample(g.RENDERBUFFER,samples,format,w,h);
g.framebufferRenderbuffer(g.FRAMEBUFFER,attach,g.RENDERBUFFER,rb);
return rb;
};
this.rgbaBuffer=allocate(g.RGBA8,g.COLOR_ATTACHMENT0);this.zBuffer=allocate(g.DEPTH_COMPONENT24,g.DEPTH_ATTACHMENT);
if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE){
g.deleteFramebuffer(this.ms);g.deleteRenderbuffer(this.rgbaBuffer);g.deleteRenderbuffer(this.zBuffer);
this.ms=this.rgbaBuffer=this.zBuffer=null;
}
}
g.bindFramebuffer(g.FRAMEBUFFER,null);
this.check('成像缓冲');
this.size=[w,h];this.multisample=samples;
}
flight(g,u,clock){
if(!this.wings)return;
const tag=DATA.flight,n=tag.frames;
const t=((clock+this.flightPhase)*tag.hz%n+n)%n;
const a=Math.floor(t)*63,b=(a+63)%this.wings.length,f=t-Math.floor(t);
const v=this.pose;
for(let j=0;j<63;j++)v[j]=(1-f)*this.wings[a+j]+f*this.wings[b+j];
this.perchFrame=Math.round(v[62]);
for(let k=0;k<2;k++){
if(v[60+k]<.00001)continue;
const [[x,y,z],gust,breeze]=tag.tips[k];
const phase=x*.642+y*.301+z*.19;
const w=.65-.213*Math.cos(.868*clock+3.4)+.085*Math.cos(1.61*clock+.24*phase);
const low=.62*Math.sin(2.47*clock+phase)+.31*Math.cos(1.33*clock+.25*phase)+.12*Math.sin(4.8*clock+1.12*phase);
const hi=.5*Math.sin(6.91*clock+.83*phase)+.26*Math.cos(9.08*clock+phase)+.19*Math.sin(3.58*clock-1.05*phase);
for(let j=0;j<3;j++){
const shift=(gust[j]*low+breeze[j]*hi)*w*v[60+k];
for(let base=0;base<60;base+=12)v[base+3+4*j]+=shift;
}
}
this.wildPose.set(v.subarray(0,60));
if(this.bird){
const {frames,hz,begin}=tag.sparrow;
const s=((clock+this.birdPhase)*hz%frames+frames)%frames,r=Math.floor(s);
const left=r*36,right=(left+36)%this.bird.length,mix=s-r;
for(let j=0;j<36;j++)this.wildPose[j+60]=(1-mix)*this.bird[left+j]+mix*this.bird[right+j];
this.birdFrame=begin+Math.round(s*24/hz);
}
g.uniform4fv(u['uWing[0]'],this.wildPose);
}
distanceAt(x,y){
if(!this.split)return null;
const g=this.gl,d=new Uint8Array(100),samples=[];
g.bindFramebuffer(g.FRAMEBUFFER,this.reader);g.viewport(0,0,5,5);
g.bindVertexArray(this.quad);g.useProgram(this.selector.p);
g.uniform2f(this.selector.u.uSelect,x,1.-y);
g.disable(g.DITHER);
g.drawArrays(g.TRIANGLES,0,3);g.readPixels(0,0,5,5,g.RGBA,g.UNSIGNED_BYTE,d);
g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,...this.size);g.enable(g.DITHER);
const [a,b,c,e]=this.split;
const invert=z=>z<.79?-b/(a+1.-2.*z/.79):-e/(c+1.-2.*(z-.79)/.21);
for(let j=0;j<25;j++){
const k=4*j;
const z=(65536*d[k]+256*d[k+1]+d[k+2])/16777215.;
const m=clamp(invert(z),.12,240.);
const centre=j===12;
const inner=(j%5>0 && j%5<4 && j>=5 && j<20);
for(let i=centre?20:inner?3:1;i>0;i--)samples.push(m);
}
samples.sort((a,b)=>a-b);
const distance=samples[samples.length>>1];
this.check('对焦');
return Number.isFinite(distance)?distance:null;
}
visible(cam,w,h){
const sy=Math.sin(cam.yaw),cy=Math.cos(cam.yaw),sp=Math.sin(cam.pitch),cp=Math.cos(cam.pitch);
const f=[sy*cp,cy*cp,sp],r=[cy,-sy,0],v=[-sy*sp,-cy*sp,cp];
const p=[cam.x,cam.y,cam.z];
const ty=Math.tan(cam.angle*Math.PI/360.),tx=ty*w/h;
const [baseNear,b]=this.clips,a=Math.min(baseNear,.15/Math.hypot(1,tx,ty)),split=26.,za=(split+.01+a)/(split+.01-a),zb=-2.*a*(split+.01)/(split+.01-a);
const fa=(b+split)/(b-split),fb=-2.*b*split/(b-split);
const planes=[f,r.map((k,i)=>k+tx*f[i]),r.map((k,i)=>-k+tx*f[i]),v.map((k,i)=>k+ty*f[i]),v.map((k,i)=>-k+ty*f[i])];
const opaque=[],glass=[];
let drawn=0,skipped=0;
const occlusion=this.culling?this.visibility:null;
occlusion?.paint(p,r,v,f,tx,ty);
outer:for(const tile of this.batches){
const x=tile.cx-p[0],y=tile.cy-p[1],z=tile.cz-p[2],s=tile.limit;
if(s<4000){
const qx=Math.max(Math.abs(x)-tile.dx,0),qy=Math.max(Math.abs(y)-tile.dy,0),qz=Math.max(Math.abs(z)-tile.dz,0);
if(qx*qx+qy*qy+qz*qz>s*s)continue;
}
for(const n of planes){
if(n[0]*x+n[1]*y+n[2]*z+Math.abs(n[0])*tile.dx+Math.abs(n[1])*tile.dy+Math.abs(n[2])*tile.dz<0)continue outer;
}
tile.dist=x*x+y*y+z*z;
const depth=x*f[0]+y*f[1]+z*f[2],extent=Math.abs(f[0])*tile.dx+Math.abs(f[1])*tile.dy+Math.abs(f[2])*tile.dz;
if(occlusion?.behind(tile,x,y,z,depth-extent)){skipped+=tile.count;continue;}
tile.close=depth-extent<split+.02;tile.far=depth+extent>split-.01;
(tile.transparent?glass:opaque).push(tile);
drawn+=tile.count;
}
opaque.sort((a,b)=>a.dist-b.dist);glass.sort((a,b)=>b.dist-a.dist);
return {f,r,v,p,ty,tx,za,zb,fa,fb,planes,opaque,glass,drawn,skipped};
}
draw(cam,clock,visible){
const g=this.gl,[w,h]=this.size;
const {f,r,v,p,ty,tx,za,zb,fa,fb,planes,opaque,glass,drawn,skipped}=visible||this.visible(cam,w,h);
this.split=[za,zb,fa,fb];
const measure=this.diag?{pushed:0,calls:0}:null,groups=this.sliceVisibility;
if(groups){
for(const list of [opaque,glass])for(const tile of list)WalkRanges.mark(tile,p,planes,this.culling?this.visibility:null);
}
const pose=(sh)=>{
const u=sh.u;g.useProgram(sh.p);g.uniform2f(u.uTan,tx,ty);
if(u.uEye)g.uniform3fv(u.uEye,p);
if(u.uClock)g.uniform1f(u.uClock,clock);
if(u.uRight){g.uniform3fv(u.uRight,r);g.uniform3fv(u.uUp,v);g.uniform3fv(u.uForward,f);}
if(u.uDepth)g.uniform2f(u.uDepth,za,zb);
if(u.uClarity)g.uniform1f(u.uClarity,this.quality);
if(u.uFarDepth)g.uniform2f(u.uFarDepth,fa,fb);
};
this.motionShadows(clock);
g.viewport(0,0,w,h);
g.bindFramebuffer(g.FRAMEBUFFER,this.ms||this.fbo);
g.disable(g.BLEND);g.disable(g.CULL_FACE);g.disable(g.DEPTH_TEST);g.depthMask(true);
g.clearDepth(1.);g.clear(g.DEPTH_BUFFER_BIT);
pose(this.sky);g.bindVertexArray(this.quad);g.drawArrays(g.TRIANGLES,0,3);
g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);
pose(this.solid);
const u=this.solid.u;this.regions(g,u,...p);
g.uniform4fv(u['uWing[0]'],this.wildPose);
let arena=null,currentPatch=null;
const render=(list,near)=>{
g.uniform2f(u.uDepth,near?za:fa,near?zb:fb);
g.depthRange(near?0:.79,near?.79:1.);
for(const tile of list){
if(!(near?tile.close:tile.far))continue;
if(arena!==tile.arena){arena=tile.arena;g.bindVertexArray(arena.vao);}
if(currentPatch!==tile.patch){currentPatch=tile.patch;g.uniform1i(u.uPatchCount,currentPatch?DATA.moving.length:0);}
g.uniform4iv(u.uReflectors,tile.probes);
g.uniform4fv(u.uPosition,tile.px);g.uniform1i(u.uMotion,tile.mode);g.uniform1i(u.uBegin,tile.base);
if(groups)WalkRanges.draw(g,tile,near,measure,this.batchDraw);
else{
if(measure){measure.pushed+=tile.count;measure.calls++;}
g.drawElements(g.TRIANGLES,tile.count,g.UNSIGNED_SHORT,tile.addr);
}
}
};
if(this.captures===0&&!this.diag&&/AppleWebKit/.test(navigator.userAgent)&&!/Chrom(?:e|ium)/.test(navigator.userAgent)){
g.enable(g.SCISSOR_TEST);g.scissor(0,0,1,1);
for(let j=0;j<3;j++){render(opaque,true);render(opaque,false);}
g.disable(g.SCISSOR_TEST);
}
render(opaque,true);render(opaque,false);
g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);
render(glass,false);render(glass,true);g.depthRange(0,1);
g.disable(g.BLEND);g.disable(g.DEPTH_TEST);g.depthMask(true);
if(this.ms){
g.bindFramebuffer(g.READ_FRAMEBUFFER,this.ms);g.bindFramebuffer(g.DRAW_FRAMEBUFFER,this.fbo);
g.blitFramebuffer(0,0,w,h,0,0,w,h,g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT,g.NEAREST);
}
this.adapt(cam,clock);
g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,w,h);
pose(this.post);g.uniform1f(this.post.u.uEdgeMix,this.ms ? .20 : .68);g.uniform1i(this.post.u.uMeter,18+this.meterSlot);g.uniform2f(this.post.u.uPixel,1/w,1/h);
const lens=.018/Math.max(tx,ty), subject=cam.focus||0, aperture=cam.aperture||0;
const scale=subject && aperture?Math.max(w,h)*lens*lens/(.072*aperture*Math.max(subject-lens,.042)):0;
const cap=Math.min(Math.max(w,h)*.0103,18.);
g.uniform3f(this.post.u.uLens,subject,scale,cap);
g.drawArrays(g.TRIANGLES,0,3);
if(this.captures++<2||this.diag)this.check('画面');
if(measure){measure.pushed/=3;}
return this.measured={drawn:drawn/3,batches:opaque.length+glass.length,skipped:skipped/3,...measure};
}
}
return {World,bytes,unzip,waitFrame,clamp};
})();
class MayTour{
constructor(game,refresh){
this.game=game;this.refresh=refresh;
this.groups=new Map(DATA.parts.map(part=>[part.part,part]));
this.done=new Set([0]);
this.queue=[1,2,3,6,'polish',5,4,8,10,7,9].filter(k=>this.exists(k));
this.tasks=[];this.fetches=new Map();this.faults=new Map();this.intent=0;
this.notice=document.getElementById('waiting');
this.retry=document.getElementById('retryLane');
this.retry.onclick=()=>{
this.faults.clear();MayArchive.stats.problem='';this.notify();this.begin();
};
this.renew=()=>{if(this.faults.size)this.retry.click();};
window.addEventListener('online',this.renew);
MayArchive.stats.ondata=()=>{if(this.boundary||this.tasks.length)this.notify();};
}
exists(id){return id==='polish'?!!DATA.fine:this.groups.has(id);}
name(k){return k==='polish'?k:'mesh'+k;}
prompt(text,offer=false){
if(this.text===text&&this.offer===offer)return;
this.text=text;this.offer=offer;
this.notice.hidden=!text;
this.notice.firstElementChild.textContent=text;
this.retry.hidden=!offer;
}
notify(){
const keys=(this.boundary||this.tasks.at(-1)?.keys||[]).filter(k=>!this.done.has(k));
const failed=keys.find(k=>this.faults.has(k))||this.faults.keys().next().value;
if(failed!==undefined){
this.prompt((this.groups.get(failed)?.label||'细节')+'未载入，可继续走动',true);return;
}
if(!keys.length){this.prompt('');return;}
const key=keys[0],msg=this.groups.get(key)?.label||'街区';
const asset=this.name(key),total=EDITION.packets?.[asset]?.[1],got=MayArchive.received?.get(asset)||0;
const suffix=total&&got<total?'　'+Math.min(99,Math.round(100*got/total))+'%':'…';
this.prompt((got>=total?'铺开':'载入')+msg+suffix+(this.boundary?'　可退回':''));
}
require(x,y,detail=false){
const local=Math.abs(x)<=5.7&&y>=-5.4&&y<=23.7;
const shrine=x< -18&&y<17,park=x< -5.4&&y<3||y< -5.4;
const row=local?(detail?[3,6]:[]):shrine?[1,2,3,4]:park?[1,2,3]:[1,2,3,5];
if(detail&&!local)row.push(...(shrine?[8]:park?[4,6]:[6,9]));
return row.filter(k=>!this.done.has(k)&&this.exists(k));
}
all(){return this.ensure([...this.queue]);}
prefer(keys){
if(!keys.length)return;
this.queue=keys.concat(this.queue.filter(k=>!keys.includes(k)));
this.begin();
}
ensure(keys){
const requested=keys.filter(i=>!this.done.has(i)&&this.exists(i));
if(!requested.length)return Promise.resolve();
if(requested.some(k=>this.faults.has(k)))this.retry.click();
const result=new Promise((resolve,reject)=>this.tasks.push({keys:requested,resolve,reject}));
this.notify();this.prefer(requested);return result;
}
async target(x,y){
const id=++this.intent;
try{await this.ensure(this.require(x,y,true));return this.intent===id;}
catch{return false;}
}
cancel(){++this.intent;}
step(w,dt,stick,soft){
const manual=Math.hypot(stick.x,stick.y)>.022;
if(manual)this.cancel();
if(this.done.has(1)&&this.done.has(2)&&this.done.has(3)&&this.done.has(4)&&this.done.has(5)){
if(this.boundary){this.boundary=null;this.notify();}
return w.tick(dt,stick,soft);
}
const {x,y,h,phase,sway,trip,route,dist,arrival,tracked}=w,at=trip?.at;
const moved=w.tick(dt,stick,soft);
const needed=this.require(w.x,w.y);
if(!needed.length){
if(this.boundary&&(moved>.000001||this.boundary.every(k=>this.done.has(k)))){
this.boundary=null;this.notify();
}
return moved;
}
w.x=x;w.y=y;w.h=h;w.phase=phase;w.sway=sway*Math.exp(-dt*10);
w.speed=w.wishX=w.wishY=0;
if(!manual){
if(trip){trip.at=at;trip.velocity=trip.settle=0;w.trip=trip;}
w.route=route;w.dist=dist;w.arrival=arrival;w.tracked=tracked;
}
if(!this.boundary||needed[0]!==this.boundary[0]||needed.at(-1)!==this.boundary.at(-1)){
this.boundary=needed;this.prefer(needed);this.notify();
}
return 0;
}
request(k){
if(this.fetches.has(k)||this.faults.has(k))return;
const asset=this.name(k);
this.fetches.set(k,MayArchive.open(asset).then(()=>({k}),error=>({k,error})));
}
begin(){
if(this.running||!this.queue.length)return;
this.running=true;
this.stream().catch(e=>{
this.running=false;
MayArchive.stats.problem=String(e.message);
for(const task of this.tasks)task.reject(e);
this.tasks.length=0;
this.prompt('街区绘制中断，请重新打开');
});
}
fault(k,error){
this.faults.set(k,error);
MayArchive.stats.problem=String(error.message);
this.tasks=this.tasks.filter(t=>{
if(!t.keys.includes(k))return true;
t.reject(error);return false;
});
this.notify();
}
async stream(){
while(this.queue.length){
if(document.hidden)await new Promise(ok=>{
const show=()=>{if(!document.hidden){document.removeEventListener('visibilitychange',show);ok();}};
document.addEventListener('visibilitychange',show);
});
for(const k of this.queue){
if(this.fetches.size>=(EDITION.web?3:1))break;
this.request(k);
}
if(!this.fetches.size)break;
const {k,error}=await Promise.race(this.fetches.values());
this.fetches.delete(k);
if(error){this.fault(k,error);continue;}
await SugaEngine.waitFrame();
if(k==='polish')await this.game.upgrade();
else await this.game.attachGroup(this.groups.get(k));
this.done.add(k);
this.queue=this.queue.filter(q=>q!==k);
this.refresh(k);
this.tasks=this.tasks.filter(t=>{
if(!t.keys.every(key=>this.done.has(key)))return true;
t.resolve();return false;
});
if(this.boundary?.every(key=>this.done.has(key)))this.boundary=null;
this.notify();
await SugaEngine.waitFrame();
}
this.running=false;
if(this.queue.length)return;
MayArchive.stats.complete=Math.round(performance.now());
if(this.game.triangleCount!==DATA.count)throw Error('街区数量校验失败');
}
report(){
const {game}=this;
return {loaded:Array.from(this.done),queued:this.queue.slice(),triangles:game.triangleCount,
vertices:game.vertexCount,batches:game.batches.length,pixels:game.size,draw:game.measured,stats:MayArchive.stats};
}
}
'use strict';
const WalkFrame={
turn:0,
get w(){return this.turn?innerHeight:innerWidth},
get h(){return this.turn?innerWidth:innerHeight},
xy({clientX:x,clientY:y}){
return this.turn>0?[y,innerWidth-x]:this.turn<0?[innerHeight-y,x]:[x,y];
},
rect(node){
const r=node.getBoundingClientRect();
if(!this.turn)return r;
return {width:r.height,height:r.width,left:this.turn>0?r.top:innerHeight-r.bottom,top:this.turn>0?innerWidth-r.right:r.left};
},
set(t){
if(innerWidth>=innerHeight)t=0;
if(t!==this.turn){
const style=document.querySelector('style');
this.original=this.original||style.textContent;
const flip={width:'height',height:'width',portrait:'landscape',landscape:'portrait'};
const edge=t>0?{top:'right',right:'bottom',bottom:'left',left:'top'}:{top:'left',left:'bottom',bottom:'right',right:'top'};
style.textContent=t?this.original.replace(/@media[^{]+/g,m=>m.replace(/width|height|portrait|landscape/g,k=>flip[k])
.replace(/(min|max)-aspect-ratio:(\d+)\/(\d+)/g,(_,k,a,b)=>(k==='min'?'max':'min')+'-aspect-ratio:'+b+'/'+a))
.replace(/v[hw]\b/g,m=>m==='vh'?'vw':'vh')
.replace(/inset-(top|left|bottom|right)/g,(_,k)=>'inset-'+edge[k]):this.original;
document.body.classList.toggle('turned',!!t);
this.turn=t;
}
const s=document.getElementById('space').style;
s.width=t?this.w+'px':'';s.height=t?this.h+'px':'';
s.transformOrigin='0 0';
s.transform=t?(t>0?'translateX('+innerWidth+'px) rotate(90deg)':'translateY('+innerHeight+'px) rotate(-90deg)'):'';
}
};
'use strict';
const Footwalk=(()=>{
const {clamp}=SugaEngine;
const lerp=(a,b,t)=>a+(b-a)*t,follow=(rate,dt)=>1-Math.exp(-rate*dt);
const rad=Math.PI/180;
const angleDiff=(x,y)=>Math.atan2(Math.sin(y-x),Math.cos(y-x));
function field(nav,floor,x,y){
const u=(x-nav.x)*nav.d,v=(y-nav.y)*nav.d;
const ix=Math.floor(u),iy=Math.floor(v);
if(ix<1||iy<1||ix>=nav.w-1||iy>=nav.h-1||!floor.at(iy*nav.w+ix))return null;
const i=Math.floor(u-.5),j=Math.floor(v-.5);
let total=0,mass=0;
for(let k=0;k<2;k++)for(let l=0;l<2;l++){
const h=floor.at((j+k)*nav.w+i+l);if(!h)continue;
const w=(1-Math.abs((i+l+.5)-u))*(1-Math.abs((j+k+.5)-v));
total+=w*h;mass+=w;
}
return (total/mass-1)*.01-8.;
}
function routeSamples(data){
let arc=[0],ref=data.path;
for(let i=1;i<ref.length;i++)arc.push(arc[i-1]+Math.hypot(ref[i][0]-ref[i-1][0],ref[i][1]-ref[i-1][1]));
const length=arc.at(-1);
return {length,ref,at(s){
s=clamp(s,0,length);
let l=0,h=arc.length-1;
while(h-l>1){const m=(l+h)>>1;if(arc[m]>s)h=m;else l=m;}
const t=clamp((s-arc[l])/Math.max(.000001,arc[h]-arc[l]),0,1);
return [lerp(ref[l][0],ref[h][0],t),lerp(ref[l][1],ref[h][1],t)];
}};
}
class Walker{
constructor(floor){
this.map=DATA.nav;this.floor=floor;
this.paths=DATA.routes.map(routeSamples);this.route=-1;
this.dist=0;this.eye=1.56;this.angle=52;this.tracked=0;this.fov=52;
this.sway=0;this.pace=0;this.speed=0;this.phase=0;this.lowered=false;
this.wishX=0;this.wishY=0;
this.trip=null;this.arrival=null;this.lookX=this.lookY=0;this.manualZoom=false;this.readyToTurn=0;this.glance=0;
this.jump(0);
}
ground(x,y){return field(this.map,this.floor,x,y);}
setP(x,y,eye,yaw,pitch,angle){
const h=this.ground(x,y);
if(h===null)throw Error('机位超出石径');
this.trip=null;this.arrival=null;this.lookX=this.lookY=0;this.readyToTurn=0;this.glance=0;
this.viewing=null;this.saved=null;this.customLens=null;this.manualZoom=false;
this.x=x;this.y=y;this.h=h;this.eye=eye;this.desiredEye=eye;
this.yaw=yaw;this.pitch=pitch;this.angle=angle;this.fov=angle;
this.phase=this.sway=this.wishX=this.wishY=this.speed=0;
this.lowered=eye<1.;
}
jump(i){
this.route=-1;this.dist=0;this.tracked=i;
const mark=DATA.spots[i],[x,y]=mark.loc,[a,b,c]=mark.look;
this.setP(x,y,mark.eye,Math.atan2(a-x,b-y),Math.atan2(c-this.ground(x,y)-mark.eye,Math.hypot(a-x,b-y)),mark.angle);
}
observe(i,v=DATA.angles[i]){
if(!v || this.viewing || this.route>=0 || this.trip)return false;
this.saved={angle:this.angle,fov:this.fov,yaw:this.yaw,pitch:this.pitch,tracked:this.tracked,customLens:this.customLens,manualZoom:this.manualZoom};
this.customLens=null;
this.viewing=v;this.manualZoom=false;this.tracked=i;this.yaw=v.yaw;this.pitch=v.pitch;this.fov=this.angle=v.angle;
this.wishX=this.wishY=this.sway=this.speed=0.;
return true;
}
resume(){
if(!this.viewing)return false;
if(this.viewing.picture){
this.saved.yaw=this.yaw;this.saved.pitch=clamp(this.pitch,-.91,.87);
}
Object.assign(this,this.saved);this.viewing=null;this.saved=null;return true;
}
turn(x,y){
if(this.trip)this.trip.glance=1.54;
else if(this.route>=0)this.glance=1.72;
this.yaw+=x;this.pitch=clamp(this.pitch+y,-1.401,1.448);
}
keysLook(horizontal,vertical,dt){
const d=Math.hypot(horizontal,vertical),m=Math.max(1,d);
const response=clamp(Math.tan(this.angle*rad*.5)/.512,.25,1.31);
const targetH=horizontal/m*1.836*response,targetV=vertical/m*1.306*response;
this.lookX=lerp(this.lookX,targetH,follow(horizontal?12.7:23.8,dt));
this.lookY=lerp(this.lookY,targetV,follow(vertical?13.4:25.3,dt));
if(!horizontal&&Math.abs(this.lookX)<.007)this.lookX=0;
if(!vertical&&Math.abs(this.lookY)<.007)this.lookY=0;
if(this.lookX||this.lookY)this.turn(this.lookX*dt,this.lookY*dt);
}
zoom(d){
if(this.trip?.travelAngle){this.fov=this.angle;this.trip.travelAngle=0;}
this.manualZoom=true;this.fov=clamp(this.fov+d,this.viewing?8.5:12.5,95);}
stop(){
this.route=-1;this.trip=null;this.arrival=null;this.readyToTurn=0;this.wishX=this.wishY=this.speed=0;
}
lower(){
this.stop();this.lowered=!this.lowered;this.desiredEye=this.lowered?.724:1.56;
}
enterPath(k){
this.route=k;this.dist=0;this.tracked=-1;
const path=this.paths[k];
const [x,y]=path.at(0);
const [yaw,pitch]=this.aim(path,0,k);
this.setP(x,y,1.563,yaw,pitch,51.);
}
aim(path,s,k){
const [x,y]=path.at(Math.max(0,s-.744)),[a,b]=path.at(Math.min(path.length,s+2.85));
const g=this.ground(x,y),h=this.ground(a,b);
let yaw=Math.atan2(a-x,b-y);
let pitch=clamp(.74*Math.atan2(h-g,Math.max(1.35,Math.hypot(a-x,b-y))),-.36,.365)-.031;
if(k===0){
const f=Math.exp(-Math.pow((s-10.)/1.9,2));
yaw-=.279*f;pitch-=.22*f;
yaw-=.339*Math.exp(-Math.pow((s-19.8)/1.9,2));
}
if(k===1)pitch+=.142*Math.exp(-Math.pow((s-35.7)/7.,2));
if(k===2){
const ease=(x,a,b)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3.-2.*t);};
const approach=ease(s,4.02,9.73),returnToBridge=ease(s,11.21,15.36);
const bearing=lerp(-96.5,-34.1,approach)-71.5*returnToBridge;
if(s>2.6&&s<18.2)yaw=lerp(yaw,bearing*rad,ease(s,2.6,3.99)*(1.-ease(s,15.72,18.2)));
pitch-=.187*ease(s,6.08,9.85)*(1.-ease(s,11.31,14.02));
pitch+=.126*clamp((s-18.)/4.,0.,1.);
}
if(k===3){
pitch-=.077*Math.exp(-Math.pow((s-26.)/4.4,2));
const ease=clamp(1.-(path.length-s)/3.,0.,1.);
yaw+=angleDiff(yaw,Math.atan2(-2.038-x,16.947-y))*ease;
pitch-=.732*ease;
}
if(k===4)pitch+=.089*Math.exp(-Math.pow((s-1.1)/2.4,2));
return [yaw,pitch];
}
reentry(saved){
const path=this.paths[saved.route];
const distance=Math.hypot(this.x-saved.x,this.y-saved.y);
if(distance<.40||distance>9.)return saved;
let best=saved.metres,err=distance;
const end=Math.min(path.length,saved.metres+distance*1.12+.23);
for(let s=saved.metres+.02;s<end;s+=.02){
const [x,y]=path.at(s),d=Math.hypot(x-this.x,y-this.y);
if(d<err){best=s;err=d;}
}
if(best<saved.metres+.35||err>.69||err>distance*.65)return saved;
const metres=Math.min(path.length,best+Math.min(.72,err*2.7+.41));
const [x,y]=path.at(metres);
return {...saved,x,y,metres};
}
acceptable(x,y){
const z=this.ground(x,y);
if(z===null||Math.abs(z-this.ground(this.x,this.y))>.202)return false;
this.x=x;this.y=y;return true;
}
slide(dx,dy){
const parts=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.014));dx/=parts;dy/=parts;
for(let j=0;j<parts;j++){
if(this.acceptable(this.x+dx,this.y+dy))continue;
if(Math.abs(dx)>Math.abs(dy)){
if(Math.abs(dx)>.00002&&this.acceptable(this.x+dx,this.y))continue;
if(Math.abs(dy)>.00002)this.acceptable(this.x,this.y+dy);
}else{
if(Math.abs(dy)>.00002&&this.acceptable(this.x,this.y+dy))continue;
if(Math.abs(dx)>.00002)this.acceptable(this.x+dx,this.y);
}
}
}
beginWalk(points,index=-1,label='自由落点',wide=54){
if(!Array.isArray(points)||!points.length)return false;
const [x,y]=points[0];
if(Math.hypot(x-this.x,y-this.y)>.008)return false;
if(this.viewing)this.resume();
if(points.length===1)points=points.concat([points[0]]);
this.stop();this.tracked=-1;this.customLens=null;
this.lowered=false;this.desiredEye=1.56;
this.lookX=this.lookY=0;
if(!this.manualZoom)this.fov=Math.max(this.fov,wide);
const arc=routeSamples({path:points});
this.trip={index,label,arc,at:0,t:0,glance:0,settle:0,departed:false,velocity:0};
return true;
}
guide(dt,fast,hfov=1.52,soft=false){
const goal=this.trip,arc=goal.arc,to=arc.length;
goal.t+=dt;goal.glance=Math.max(0,goal.glance-dt);
if(goal.rejoin&&to<.39)goal.glance=Math.max(.04,goal.glance);
const marked=DATA.spots[goal.index];
const left=Math.max(0,to-goal.at);
const here=arc.at(Math.max(0,goal.at-.204));
const next=arc.at(Math.min(to,goal.at+.897));
const far=arc.at(Math.min(to,goal.at+1.88));
const dir=Math.atan2(next[0]-here[0],next[1]-here[1]);
let az=dir,tilt=clamp(.74*Math.atan2(this.ground(...far)-this.ground(...here),
Math.max(.72,Math.hypot(far[0]-here[0],far[1]-here[1]))),-.415,.395)-.057;
if(left<.001 && !marked){az=this.yaw;tilt=this.pitch;}
const nearRadius=1.12;
const approaching=!!marked&&left<=nearRadius;
if(approaching){
const [x,y,z]=marked.look;
const short=to<=nearRadius;
const dx=x-(short?marked.loc[0]:this.x),dy=y-(short?marked.loc[1]:this.y);
const look=Math.atan2(dx,dy);
const eye=short?this.ground(...marked.loc)+this.desiredEye:this.h+this.eye;
const vertical=clamp(Math.atan2(z-eye,Math.max(.07,Math.hypot(dx,dy))),-1.249,1.34);
const t=short?1.:clamp(1.-left/nearRadius,0,1), ease=t*t*(3.-2.*t);
az+=angleDiff(az,look)*ease;tilt=lerp(tilt,vertical,ease);
}
const comfort=clamp(hfov/1.25,.235,1.)*(soft?.69:1.);
const speed=(fast?2.48:2.09)*comfort;
if(goal.glance<=0.){
const turn=angleDiff(this.yaw,az)*follow(5.49,dt);
this.yaw+=clamp(turn,-speed*dt,speed*dt);
this.pitch+=clamp((tilt-this.pitch)*follow(4.97,dt),-1.554*dt*comfort,1.554*dt*comfort);
}
const error=Math.abs(angleDiff(this.yaw,dir));
if(approaching||error<.49||goal.t>9.41||goal.glance>0||left<.65)goal.departed=true;
const angle=angleDiff(dir,Math.atan2(far[0]-here[0],far[1]-here[1]));
let factor=clamp(1.-Math.abs(angle)*.45,.49,1.);
if(goal.glance<=0&&left>1.28&&comfort<.91){
factor*=clamp(1.-(1.-comfort)*(.32*Math.abs(angle)+.8*Math.max(.0,error-.28)),.19,1.);
}
const step=this.stairs();
const desired=(step?(fast?2.42:1.38):(fast?3.36:1.964))*factor;
const cap=Math.sqrt(left*(fast?9.88:7.56));
goal.velocity=lerp(goal.velocity,goal.departed?Math.min(cap,desired):0.,follow(8.03,dt));
goal.at=Math.min(to,goal.at+dt*goal.velocity);
const at=arc.at(goal.at);
if(this.ground(...at)===null){this.stop();this.arrival={failed:true};return;}
[this.x,this.y]=at;
if(goal.at>=to-.0001){
[this.x,this.y]=arc.at(to);
goal.at=to;goal.settle+=dt;
if(goal.settle>.04&&(goal.glance>0||!marked||goal.settle>Math.min(9.5,1.711/comfort)||
(Math.abs(angleDiff(this.yaw,az))<.013&&Math.abs(this.pitch-tilt)<.016&&Math.abs(this.eye-this.desiredEye)<.0035))){
this.tracked=goal.index;this.trip=null;
this.arrival={index:goal.index,label:goal.label,rejoin:goal.rejoin};
}
}
}
stairs(){
return (this.x>-1.88&&this.x<1.88&&this.y>=-1.68&&this.y<16.65)||
(this.x< -37.4&&this.x> -47.14&&this.y>=-7.24&&this.y<16.64);
}
tick(dt,stick,soft=false){
const x0=this.x,y0=this.y;
const mag=Math.hypot(stick.x,stick.y);
if(mag>.022){if(this.trip||this.route>=0)this.stop();if(this.viewing)this.resume();}
if(this.trip)this.guide(dt,stick.fast,stick.hfov,soft);
else if(this.route>=0){
const p=this.paths[this.route];
const stairs=this.y>-.6&&this.y<16.78&&(Math.abs(this.x)<1.98||this.x<-36.);
const rush=stick.fast?1.958:1.164;
const velocity=((stairs?.985:(this.route===3&&this.y>16.?1.92:1.405))*(this.route===2?.761:1.))*rush;
const drift=this.route===2?1.-.626*Math.exp(-Math.pow((this.dist-10.43)/1.35,2)):1.;
if(this.readyToTurn){
const [aim]=this.aim(p,this.dist,this.route);
if(this.glance>0||Math.abs(angleDiff(this.yaw,aim))<.47)this.readyToTurn=0;
}
if(!this.readyToTurn)this.dist=Math.min(p.length,this.dist+dt*velocity*drift);
const [x,y]=p.at(this.dist);
if(this.ground(x,y)===null){this.stop();this.arrival={failed:true};return 0;}
this.x=x;this.y=y;
const [yaw,pitch]=this.aim(p,this.dist,this.route);
this.glance=Math.max(0,this.glance-dt);
if(!this.glance){
const turn=angleDiff(this.yaw,yaw)*follow(4.71,dt);
const ease=clamp((stick.hfov||1.52)/1.25,.245,1)*(soft?.7:1);
this.yaw+=clamp(turn,-1.52*dt*ease,1.52*dt*ease);
this.pitch+=clamp((pitch-this.pitch)*follow(4.15,dt),-1.231*dt*ease,1.231*dt*ease);
}
if(this.dist>=p.length-.001){this.route=-1;this.arrival={finish:true};}
}else{
if(mag>.022&&this.tracked!==-1){
if(this.eye<.5 || this.eye>1.715){this.desiredEye=1.56;this.lowered=false;}
if(!this.manualZoom)this.fov=Math.max(50,this.fov);this.tracked=-1;
}
const speed=(this.lowered?(stick.fast?1.76:1.076):stick.fast?3.367:1.872)/Math.max(1,mag);
const sn=Math.sin(this.yaw),cs=Math.cos(this.yaw);
this.wishX=lerp(this.wishX,(cs*stick.x+sn*stick.y)*speed,follow(15.31,dt));
this.wishY=lerp(this.wishY,(-sn*stick.x+cs*stick.y)*speed,follow(15.31,dt));
if(Math.abs(this.wishX)+Math.abs(this.wishY)>.003)this.slide(this.wishX*dt,this.wishY*dt);
}
const advance=Math.hypot(this.x-x0,this.y-y0);
if(advance>.0005)this.customLens=null;
this.speed=advance/Math.max(.001,dt);
this.phase+=advance*(this.stairs()?5.16:4.421)/clamp(1.+.105*(this.speed-1.864),.89,1.28);
this.sway=lerp(this.sway,soft?0:Math.min(this.speed*.72,1.),follow(10.,dt));
const h=this.ground(this.x,this.y);this.h=lerp(this.h,h,follow(17.7,dt));
this.eye=lerp(this.eye,this.desiredEye,follow(7.3,dt));const fr=this.trip?.travelAngle||0;
const endAngle=Math.max(this.fov,fr);
this.angle=lerp(this.angle,endAngle,follow(fr||Math.abs(endAngle-this.angle)>14?7.46:13.4,dt));
return advance;
}
camera(portrait=false){
const setting=this.customLens||this.viewing;
const lens=setting?{focus:setting.focus,aperture:setting.aperture}:{};
if(this.viewing){
const {x,y,z}=this.viewing;
return {...lens,x,y,z,yaw:this.yaw,pitch:this.pitch,angle:clamp(this.angle*(portrait?1.29:1.),8.5,100)};
}
const z=this.h+this.eye+Math.sin(this.phase*2.)*this.sway*.014;
const strafe=Math.sin(this.phase)*this.sway*.010;
return {...lens,x:this.x+Math.cos(this.yaw)*strafe,y:this.y-Math.sin(this.yaw)*strafe,z,
yaw:this.yaw,pitch:this.pitch,angle:clamp(this.angle*(portrait?1.29:1.),12.5,100)};
}
nearest(){
let near=-1,best=1e6;
DATA.spots.forEach((s,i)=>{
const d=Math.hypot(this.x-s.loc[0],this.y-s.loc[1]);
if(d<best){best=d;near=i;}
});
return {index:near,distance:best};
}
}
return {Walker,field,routeSamples};
})();
'use strict';
const SoundWalk=(()=>{
const {clamp}=SugaEngine;
const C=-.24075509019624225,S=.9705858985914638;
const ease=(a,b,x)=>{const f=clamp((x-a)/(b-a),0,1);return f*f*(3-2*f);};
const clips=['alley','wind','water','bird','bell','wood'];
const sources={water:[-55.55,-8.764,1.414],bell:[2.534,11.432,-2.352],wood:[-44.629,-9.14,1.83]};
const trees=[[-3.2,3.8,4.3],[-3.7,12.,.64],[-4.,22.8,-5.],[-6.3,47.9,-3.3],
[-4.46,-8.59,3.6],[-16.47,-10.2,3.7],[-26.45,-13.91,4.2],[-31.92,-13.83,5.],
[-38.86,-18.31,5.5],[-45.07,-8.18,6.],[-54.13,-26.29,4.8],[-56.75,-6.1,5.],
[-65.7,-30.9,4.1],[-73.2,-33.15,6.2],[-74.1,-4.86,6.4]];
const paths=[
[-8.259,56.293,-8.383,59.38,-9.031,62.52,-9.684,65.271,-9.981,68.32,-9.805,72.4,
-9.942,76.958,-10.786,79.381,-11.987,80.179,-12.51,85.96],
[8.656,59.361,8.418,61.082,9.808,63.814,9.935,65.71,10.009,68.422,10.566,71.954,
10.721,75.537,11.151,79.238,11.077,82.355,12.129,84.367,11.811,86.022]
];
function onFlags(u,v){
const line=paths[+(u>0)];
for(let i=0;i<line.length-2;i+=2){
const dx=line[i+2]-line[i],dy=line[i+3]-line[i+1],a=u-line[i],b=v-line[i+1];
const s=clamp((a*dx+b*dy)/(dx*dx+dy*dy),0,1);
if((a-s*dx)**2+(b-s*dy)**2<.613**2)return true;
}
return false;
}
function ground(x,y){
const u=C*x+S*(y+1.75),v=-S*x+C*(y+1.75),a=Math.abs(u);
if(Math.abs(x)<1.824&&y>=-1.713&&y<16.615){
if(y>=-.69&&y<0)return 'path';
if((y>=4.35&&y<5.55)||(y>=10.19&&y<11.39))return 'slab';
return 'stair';
}
if((Math.abs(v-39.115)<1.56&&u>=4.34&&u<13.927)||
(Math.abs(x+45.3)<1.56&&y>=5.49&&y<16.594))return 'stair';
if(y>15.48)return 'road';
if(v>=55&&v<61.8&&a<2.424)return 'slab';
if(v>=61.8&&v<67.91){
if(a<6.93)return 'slab';
if((u>=7.02&&u<7.89)||(u>=-8.36&&u< -7.02)){
if(v>=65.65)return 'slab';
if(v>=62.72)return 'stair';
}
}
if(v>=51&&u< -13.43-.073*(v-54))return 'road';
if(v>=56&&a>7.5){
if(v>85&&u>8.8){
const x0=(u-9.193)*.982004+(v-88.298)*.188859-2.141;
const y0=(v-88.298)*.982004-(u-9.193)*.188859;
if(y0>=-2.711&&y0<0&&Math.abs(x0)<(y0>=-1.629?2.435:1.351))return 'slab';
}
if(onFlags(u,v))return 'path';
if((v>65.45&&u>8.3&&v<85.8)||(v>77.76&&u< -9.05))return 'moss';
}
if(Math.abs(v-55.6)<1.415&&Math.abs(u-6.65)<1.214){
return Math.abs(v-55.6)<1.244&&Math.abs(u-6.65)<1.037?'gravel':'slab';
}
if(u>=.968&&u<2.491&&((v>=4.56&&v<17.558)||(v>=22.111&&v<35.626))){
if((u-1.305)**2+(v-12.973)**2>.103)return 'gravel';
}
if(v>=3.764&&v<19.896&&u< -1.93){
if((u>=-3.317&&u< -2.175&&v>=4.97&&v<=16.61)||
(v>=9.85&&v<11.23&&u>=-8.01&&u< -3.34))return 'path';
return 'sand';
}
if(u< -1.062&&v>=19.899&&v<40.74)return 'road';
if(v>=2.007&&v<42.127&&a>.48&&a<.974)return 'slab';
if(v>=42.133&&v<42.632&&a<.974)return 'road';
if(v>=42.632&&v<44.526&&a<1.056)return 'slab';
return 'path';
}
const profiles={
road:  {heel:109,hard:.36,grain:.29,level:.95},
path:  {heel:121,hard:.59,grain:.36,level:.99},
stair: {heel:135,hard:.82,grain:.17,level:1.02},
slab:  {heel:153,hard:.96,grain:.07,level:1.00},
sand:  {heel:95, hard:.12,grain:.68,level:.78},
gravel:{heel:117,hard:.43,grain:1.,level:1.03},
moss:  {heel:87, hard:.04,grain:.13,level:.66}
};
const surfaces=Object.keys(profiles);
function imprint(c,kind,front,take){
const {heel,hard,grain}=profiles[kind];
let seed=heel*953+take*7117+(front?35771:977);
const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296;};
const rate=24000,span=front?(kind==='gravel'?.211:.168):.146;
const b=c.createBuffer(1,Math.ceil(rate*span),rate),data=b.getChannelData(0);
function hit(at,hz,q,rise,fall,loud){
const w=2*Math.PI*hz*(.939+.121*rnd())/rate;
const a=Math.sin(w)/(2*q),k=a/(1+a),b1=2*Math.cos(w)/(1+a),b2=(a-1)/(a+1);
const up=Math.exp(-1/(rise*rate)),down=Math.exp(-1/(fall*rate));
const first=Math.floor(at*rate),end=Math.min(data.length,first+Math.ceil(6.4*fall*rate));
let r=1,d=loud*Math.sqrt(3/k),x1=0,x2=0,y1=0,y2=0;
for(let i=first;i<end;i++){
const x=rnd()*2-1,y=k*(x-x2)+b1*y1+b2*y2;
x2=x1;x1=x;y2=y1;y1=y;
data[i]+=y*(1-r)*d;
r*=up;d*=down;
}
}
const spread=.81+.37*rnd(),press=front?.57:1;
const width=spread*rate/(2*Math.PI*heel)*(front?.68:1.);
const force=press*(1.39+.52*rnd());
for(let i=0;i<12*width;i++){
const s=i/width;data[i]=force*s*(2-s)*Math.exp(-s);
}
hit(0,heel,1.84,.0036,.025*spread,press);
hit(.001,heel*2.14,1.39,.0021,.019,.65*press);
hit(.0006,398+hard*287,1.25,.0013,.013,kind==='moss'?.121:.31+.21*hard);
hit(.0011,860+hard*1420,1.5,.0005,.0069,.083+.47*hard);
hit(.006+.012*rnd(),527+hard*361,1.14,.001,.013,.21+.16*hard);
if(kind==='slab')hit(.0004,3040,1.97,.00046,.0083,.518);
if(kind==='stair')hit(.0031,343,2.67,.0018,.024,.46);
const slip=front?.95:.37;
hit(.006,782+grain*619,.64,.011,.039*spread,slip*(.12+.47*grain));
hit(.011,3200+grain*1040,.85,.008,.033*spread,slip*(.049+.25*grain));
const chips=Math.floor((front?36:16)*grain*(.84+.35*rnd()));
for(let j=0;j<chips;j++){
const drift=rnd()**1.61,loose=kind==='gravel',coarse=loose&&rnd()<.42;
const at=.001+drift*(front?(loose?.158:.096):.049);
const hz=coarse?550+rnd()*1400:1650+rnd()*3900;
hit(at,hz,coarse?2.41:1.17,.00022,.0011+rnd()*(coarse?.006:.0026),
(.13+.72*rnd())*(1-.48*drift)*(loose?1.13:kind==='sand'?.206:.43));
}
let last=0,hp=0,sum=0;
for(let i=0;i<data.length;i++){
hp=data[i]-last+.988*hp;last=data[i];
const s=hp*Math.min(1,(data.length-1-i)/218);
data[i]=s;sum+=s*s;
}
const scale=(front?.028:.046)*Math.sqrt(.09*rate/sum);
for(let i=0;i<data.length;i++)data[i]=.31*Math.tanh(data[i]*scale/.31);
return b;
}
function listen(p,source,rx,ry){
const x=source[0]-p.x,y=source[1]-p.y,z=source[2]-p.z;
const d=Math.sqrt(x*x+y*y+z*z),r=1/Math.max(.86,d);
return {d,pan:(rx*x+ry*y)*r*.806,front:(rx*y-ry*x)*r};
}
function aim(b,t,g,pan,cut=0){
if(b.level===undefined||Math.abs(g-b.level)>=.00042){
b.gain.setTargetAtTime(g,t,.136);b.level=g;
}
if(b.side===undefined||Math.abs(pan-b.side)>=.004){
b.pan.setTargetAtTime(pan,t,.082);b.side=pan;
}
if(cut&&(b.freq===undefined||Math.abs(cut-b.freq)>=42)){
b.filter.frequency.setTargetAtTime(Math.min(b.maxHz,cut),t,.18);b.freq=cut;
}
}
function reflections(c,bus,out,delay,hz,pan){
const d=c.createDelay(.05),f=c.createBiquadFilter(),level=c.createGain(),ear=c.createStereoPanner();
d.delayTime.value=delay;d.channelCount=1;d.channelCountMode='explicit';
f.type='lowpass';f.frequency.value=hz;f.Q.value=-2;
level.gain.value=0;ear.pan.value=pan;
bus.connect(d);d.connect(f);f.connect(level);level.connect(ear);ear.connect(out);
return level.gain;
}
class Field{
constructor(){
this.on=false;this.busy=false;this.ctx=null;this.banks={};this.bed={};this.next={};
this.active=new Set();this.call={};this.requested=false;this.ranges={};
this.visible=()=>{
if(!this.on){
if(this.busy&&this.requested&&!document.hidden)this.wake();
return;
}
this.resetWalk();
if(document.hidden)this.hush(0);
};
this.wake=()=>{
if(!this.requested||document.hidden)return;
const c=this.ctx;
if(!c||c.state==='closed'){
if(!this.busy)this.set(true).catch(()=>{});
}else if(c.state!=='running'&&!this.waking){
this.waking=true;c.resume().catch(()=>{}).finally(()=>{this.waking=false;});
}
};
}
resetWalk(){
this.lastX=NaN;this.height=NaN;this.previousPhase=NaN;
this.lastStep=-1;this.nextMix=0;this.side=1;this.stride=.37;this.offset=0;
}
watch(on){
const listen=on?'addEventListener':'removeEventListener';
document[listen]('visibilitychange',this.visible);
window[listen]('pointerdown',this.wake,true);
window[listen]('keydown',this.wake,true);
}
setup(){
if(this.ctx&&this.ctx.state!=='closed')return this.ready;
if(this.ctx)this.discard();
const AC=window.AudioContext||window.webkitAudioContext;
const c=this.ctx=new AC();
c.onstatechange=()=>{
if(this.ctx!==c||!this.on)return;
if(c.state==='closed'){
this.discard();this.on=true;this.watch(true);return;
}
this.resetWalk();
if(c.state!=='running')this.hush(0);
};
this.gain=c.createGain();this.gain.gain.value=0;
const limit=c.createDynamicsCompressor();
limit.threshold.value=-9;limit.attack.value=.007;limit.release.value=.212;
this.gain.connect(limit);limit.connect(c.destination);
const bus=c.createGain();bus.connect(this.gain);
this.left=c.createStereoPanner();this.right=c.createStereoPanner();
this.left.connect(bus);this.right.connect(bus);
this.early=reflections(c,bus,this.gain,.0083,3340,-.445);
this.late=reflections(c,bus,this.gain,.0249,2110,.378);
this.soles={};this.resetWalk();
this.ready=this.load(c);
return this.ready;
}
async load(c){
await MayArchive.open('sound');
for(let i=0;i<clips.length;i++){
const name=clips[i],data=SugaEngine.bytes('s-'+name,true);
const buf=await c.decodeAudioData(data.buffer);
if(c!==this.ctx)return;
this.banks[name]=buf;
for(let k=i;k<surfaces.length;k+=clips.length){
const kind=surfaces[k],bank=this.soles[kind]={heel:[],toe:[],h:0,f:1};
for(let j=0;j<4;j++){
bank.heel.push(imprint(c,kind,false,j));
bank.toe.push(imprint(c,kind,true,j));
}
}
}
for(const name of ['alley','wind','water','bird']){
const b=this.make(name,true);
b.node.start(0);this.bed[name]=b;
}
this.next={bell:c.currentTime+1.476,wood:c.currentTime+1.049};
}
make(name,loop=false){
const c=this.ctx,node=c.createBufferSource(),gain=c.createGain(),pan=c.createStereoPanner();
gain.gain.value=0;node.buffer=this.banks[name];node.loop=loop;
let filter=null;
if(name==='water'||name==='alley'){
filter=c.createBiquadFilter();filter.type='lowpass';filter.frequency.value=Math.min(c.sampleRate*.47,10400);
filter.Q.value=-2;node.connect(filter);filter.connect(gain);
}else node.connect(gain);
gain.connect(pan);pan.connect(this.gain);
return {node,gain:gain.gain,pan:pan.pan,filter,maxHz:c.sampleRate*.47};
}
hush(after){
if(after>0)for(const b of Object.values(this.call)){
b.gain.setTargetAtTime(0,this.ctx.currentTime,.032);
}
for(const node of this.active){
try{node.stop(this.ctx.currentTime+after);}catch{}
}
this.active.clear();this.call={};
}
discard(){
this.watch(false);this.hush(0);
const c=this.ctx;
this.ctx=null;this.on=false;this.ready=null;this.banks={};this.bed={};this.soles={};
this.waking=false;this.ranges={};
this.gain=this.left=this.right=this.early=this.late=null;
if(c)c.onstatechange=null;
if(c&&c.state!=='closed')c.close().catch(()=>{});
}
async set(on){
this.requested=!!on;
if(this.busy)return;
this.busy=true;window.clearTimeout(this.muteTimer);
try{
if(on){
const ready=this.setup(),c=this.ctx;
this.watch(true);
await Promise.all([ready,document.hidden?null:c.resume()]);
if(c.state==='closed')throw Error('音频设备已断开');
}
const c=this.ctx;
this.on=this.requested&&!!c;
this.watch(this.on);this.resetWalk();
if(!c||c.state==='closed')return;
const t=c.currentTime;
this.gain.gain.setTargetAtTime(this.on?.669:0,t,this.on?.165:.074);
if(!this.on){
this.hush(.38);
this.muteTimer=window.setTimeout(()=>{
if(!this.requested&&this.ctx===c&&c.state==='running')c.suspend().catch(()=>{});
},660);
}else if(document.hidden)c.suspend().catch(()=>{});
}catch(error){
this.discard();throw error;
}finally{this.busy=false;}
}
track(node){
this.active.add(node);
node.onended=()=>{this.active.delete(node);node.disconnect();};
}
callAt(name,where,t){
const bell=name==='bell',d=where.d,range=bell?11.:7.8;
const closer=this.ranges[name]-d>.008;
this.ranges[name]=d;
let b=this.call[name];
if(b&&t>=b.until){delete this.call[name];b=null;}
if(!b&&t>=this.next[name]){
if(d>range*.8||(closer&&d>(bell?4.86:4.08))){
this.next[name]=t+(d>range?.485:.177);
return;
}
b=this.call[name]=this.make(name);
const rate=.974+Math.random()*.05;
b.node.playbackRate.value=rate;b.until=t+b.node.buffer.duration/rate;
b.level0=(bell?.846:1.225)*(.86+.227*Math.random());
this.next[name]=t+(bell?4.9:2.87)+Math.random()*(bell?7.3:3.27);
this.track(b.node);
}
if(!b)return;
const g=b.level0*(.944+.056*where.front)*(1-ease(range*.61,range,d))/(1+.226*d+.046*d*d);
if(!b.started){
b.gain.value=b.level=g;b.pan.value=b.side=where.pan;
b.node.start(t);b.started=true;
}else aim(b,t,g,where.pan);
}
mix(p,t){
const rx=Math.cos(p.yaw),ry=-Math.sin(p.yaw);
const u=C*p.x+S*(p.y+1.75),v=-S*p.x+C*(p.y+1.75);
const point=listen(p,sources.water,rx,ry),d=point.d;
const cross=clamp(2.00/Math.max(.01,u-6.566),0,1);
const along=55.6+cross*(v-55.6),high=1.414+cross*(p.z-1.414);
const wall=ease(8.487,8.74,u)*ease(53.41,53.81,along)*
(1-ease(56.95,57.34,along))*(1-ease(1.77,2.04,high));
const clear=(.882+.118*point.front)*(1-.53*wall);
aim(this.bed.water,t,1.14*(1-.42*wall)/(1+.418*d+.196*d*d),point.pan,
1510+10680*clear/(1+.074*d*d));
const street=ease(-3.,20.,p.y),east=ease(-14.,3.,p.x);
aim(this.bed.alley,t,.291+.496*street+.118*east,0,2980+8960*street+1110*east);
let mass=0,side=0,nearest=1e6;
for(const q of trees){
const x=q[0]-p.x,y=q[1]-p.y,z=q[2]-p.z,r2=x*x+y*y+z*z;
const weight=1/((36+r2)*(36+r2));
mass+=weight;side+=weight*(rx*x+ry*y)/Math.sqrt(4+r2);
nearest=Math.min(nearest,r2);
}
const canopy=1/(1+.0087*nearest);
aim(this.bed.wind,t,.384+.314*(1-street)+.306*canopy,0);
aim(this.bed.bird,t,.317+.431*canopy+.054*(1-street),.333*side/mass);
this.callAt('wood',listen(p,sources.wood,rx,ry),t);
this.callAt('bell',listen(p,sources.bell,rx,ry),t);
}
play(buffer,ear,at,weight,rate){
const c=this.ctx,node=c.createBufferSource(),amp=c.createGain();
node.buffer=buffer;node.playbackRate.value=rate;amp.gain.value=weight;
node.connect(amp);amp.connect(ear);this.track(node);node.start(at);
}
step(crouch,stair,kind=stair?'stair':'path',speed=1.864,lift=0,scuff=0){
const c=this.ctx,bank=this.soles[kind],t=c.currentTime,side=this.side;
const ear=side>0?this.right:this.left;
ear.pan.value=side*((crouch?.195:.137)+.021*Math.random());
this.side=-side;
const up=Math.max(0,lift),down=Math.max(0,-lift),fast=ease(1.75,3.37,speed);
const force=(.672+.318*ease(.11,1.84,speed)+.205*fast)*profiles[kind].level*
(crouch?.586:1)*(.925+.152*Math.random())*(1+side*.017);
const pitch=(crouch?.935:.994)+.073*fast+.073*(Math.random()-.5)-side*.009;
const first=up>.44||crouch;
const gap=(.041+.019*Math.random()+.01*down)*(1-.314*fast)*(first?.693:1.);
const heel=force*(1-.316*up+.126*down)*(crouch?.69:1);
const toe=force*(.911+.306*up+.139*scuff+.066*Math.random());
bank.h=(bank.h+1+Math.floor(Math.random()*3))%4;
bank.f=(bank.f+1+Math.floor(Math.random()*3))%4;
this.early.setTargetAtTime(stair?.184:(kind==='sand'||kind==='moss')?.031:.076,t,.018);
this.late.setTargetAtTime(kind==='slab'?.118:kind==='road'?.091:stair?.086:.042,t,.022);
this.play(bank.heel[bank.h],ear,t+(first?gap:0),heel,pitch);
this.play(bank.toe[bank.f],ear,t+(first?0:gap),toe,pitch*(.969+.081*Math.random()));
}
walk(walker,advance,t){
const {phase,lowered}=walker;
const {x,y,yaw}=walker.x===undefined?walker.camera():walker;
const dx=x-this.lastX,dy=y-this.lastY,delta=phase-this.previousPhase;
const moved=Math.hypot(dx,dy);
const jump=!(moved<=advance*1.34+.15)||delta<-.01||advance>1.04;
if(jump){this.resetWalk();this.height=walker.h;}
this.lastX=x;this.lastY=y;this.previousPhase=phase;
if(walker.viewing||!(advance>.00003)||advance>1.04||moved<.00001)return;
const speed=clamp(walker.speed||1.864,.01,3.94),stairs=walker.stairs();
const length=(stairs?.609:.711)*clamp(1+.105*(speed-1.864),.89,1.28);
const progress=delta>0&&!jump?delta/Math.PI:advance/length;
this.stride+=progress*(lowered?1.112:1)*(1-(stairs?.176:.109)*ease(2.,3.365,speed));
if(this.stride<1+this.offset||t-this.lastStep<.151)return;
this.stride=Math.min(.68,this.stride-1);
this.offset=.046*(Math.random()-.5);
this.lastStep=t;
const right=Math.cos(yaw),south=-Math.sin(yaw),foot=this.side*(lowered?.123:.094);
const kind=ground(x+foot*right,y+foot*south),riser=kind==='stair';
const height=walker.ground?.(x,y)??walker.h;
const slope=clamp((height-this.height)/.147,-1,1)||0;
this.height=height;
const slide=Math.abs(right*dx+south*dy)/Math.max(moved,.0001)||0;
this.step(lowered,riser,kind,speed,slope*(riser?1:kind==='slab'?.222:0),slide);
}
update(walker,advance=0){
const c=this.ctx;
if(!this.on||!c||c.state!=='running'||document.hidden)return;
try{
const t=c.currentTime;
this.walk(walker,advance,t);
if(t>=this.nextMix){
this.mix(walker.camera(),t);this.nextMix=t+.048;
}
}catch{
this.discard();
}
}
}
return Field;
})();
'use strict';
const GuidePath = (() => {
const BLOCK=8, DEPTH=60, RISE=20, EPS=1e-10;
const norm=(x,y)=>Math.sqrt(x*x+y*y);
const span=(a,b)=>norm(b[0]-a[0],b[1]-a[1]);
const mix=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
function create(nav,floor,bake){
const {w,h,d}=nav, stride=Math.ceil(w/BLOCK);
if(w<3 || h<3 || d<=0 || w*h!==floor.length)throw Error('步道数据与地图尺寸不一致');
const root=new Int32Array(stride*Math.ceil(h/BLOCK));
const clear=new Uint8Array(floor.dots.length);
let cells=0,continuous=true;
for(let y=1;y<h-1;y++){
const row=y*w,block=(y>>3)*stride;
for(let x=1,i=row+1;x<w-1;x++,i++){
if(!floor.index[(y>>5)*floor.tiles+(x>>5)]){const n=31-(x&31);i+=n;x+=n;continue;}
if(!floor.at(i))continue;
cells++; root[block+(x>>3)]++;
if(continuous && ((floor.at(i-1)&&Math.abs(floor.at(i)-floor.at(i-1))>RISE) ||
(floor.at(i-w)&&Math.abs(floor.at(i)-floor.at(i-w))>RISE)))continuous=false;
clear[floor.slot(i)]=Math.min(DEPTH, clear[floor.slot(i-1)]+3,clear[floor.slot(i-w)]+3,clear[floor.slot(i-w-1)]+4,clear[floor.slot(i-w+1)]+4);
}
}
for(let y=h-2;y>0;y--){
for(let x=w-2,i=y*w+x;x>0;x--,i--){
if(!floor.index[(y>>5)*floor.tiles+(x>>5)]){const n=x&31;i-=n;x-=n;continue;}
if(!clear[floor.slot(i)])continue;
clear[floor.slot(i)]=Math.min(clear[floor.slot(i)],clear[floor.slot(i+1)]+3,clear[floor.slot(i+w)]+3,clear[floor.slot(i+w+1)]+4,clear[floor.slot(i+w-1)]+4);
}
}
const risk=new Float32Array(DEPTH+1);
for(let i=0;i<=DEPTH;i++)risk[i]=1+6.3*Math.pow(Math.max(0,1-i/(1.88*d)),2);
const partial=root.reduce((n,c)=>n+(c>0&&c<64?1:0),0);
let cap=Math.max(256,(cells/64+partial*10+64)|0);
let X=new Int32Array(cap),Y=new Int32Array(cap),size=new Uint8Array(cap),cost=new Float32Array(cap);
let fine=new Uint32Array((partial+65)*64),head=64,count=0;
function larger(a){
const b=new a.constructor(a.length*2);b.set(a);return b;
}
function allocate(x,y,s){
if(++count===cap){X=larger(X);Y=larger(Y);size=larger(size);cost=larger(cost);cap=X.length;}
X[count]=x;Y[count]=y;size[count]=s;
const i=(y+(s>>1))*w+x+(s>>1);
const room=s===1?clear[floor.slot(i)]:.25*(clear[floor.slot(i)]+clear[floor.slot(i-1)]+clear[floor.slot(i-w)]+clear[floor.slot(i-w-1)]);
cost[count]=risk[Math.round(room)];
return count;
}
function slice(x,y,s,base){
if(x>=w-1||y>=h-1)return 0;
let lo=Infinity,hi=0,n=0;
for(let j=y;j<y+s && j<h;j++){
for(let k=x;k<x+s && k<w;k++){
const m=j*w+k;
if(!clear[floor.slot(m)])continue;
n++;lo=Math.min(lo,floor.at(m));hi=Math.max(hi,floor.at(m));
}
}
if(!n)return 0;
if(n===s*s && hi-lo<=RISE){
const id=allocate(x,y,s);
if(s<BLOCK){
for(let j=0;j<s;j++){
const start=base+((y&7)+j)*8+(x&7);
for(let i=0;i<s;i++)fine[start+i]=id;
}
}
return id;
}
if(s===BLOCK){
if(head+64>fine.length)fine=larger(fine);
base=head;head+=64;
}
const k=s>>1;
slice(x,y,k,base);slice(x+k,y,k,base);
slice(x,y+k,k,base);slice(x+k,y+k,k,base);
return -base;
}
for(let i=0;i<root.length;i++){
if(root[i])root[i]=slice((i%stride)*BLOCK,Math.floor(i/stride)*BLOCK,BLOCK,0);
}
function find(x,y){
if(x<1||x>=w-1||y<1||y>=h-1)return 0;
const tag=root[(y>>3)*stride+(x>>3)];
return tag>=0 ? tag : fine[-tag+((y&7)<<3)+(x&7)];
}
function center(i){return [X[i]+size[i]*.5,Y[i]+size[i]*.5];}
function joint(i,j){return clear[floor.slot(j)] && Math.abs(floor.at(i)-floor.at(j))<=RISE;}
function corner(i,sx,sy){
const j=i+sx,k=i+sy,f=j+sy;
return joint(i,j)&&joint(i,k)&&joint(i,f)&&joint(j,f)&&joint(k,f);
}
let minimum=0;
function measure(a,b){
const dx=b[0]-a[0],dy=b[1]-a[1],length=norm(dx,dy);
let x=Math.floor(a[0]), y=Math.floor(a[1]),i=y*w+x;
if(!clear[floor.slot(i)])return Infinity;
minimum=clear[floor.slot(i)];
if(!length)return 0;
const sx=dx<0?-1:1,sy=dy<0?-1:1;
const stepx=dx?1/Math.abs(dx):Infinity,stepy=dy?1/Math.abs(dy):Infinity;
let tx=dx?(dx<0?a[0]-x:x+1-a[0])*stepx:Infinity;
let ty=dy?(dy<0?a[1]-y:y+1-a[1])*stepy:Infinity;
const vertical=!dx && x===a[0],horizontal=!dy && y===a[1];
let value=0,t=0;
while(true){
let room=clear[floor.slot(i)];
if(vertical){
if(!joint(i,i-1))return Infinity;
room=Math.min(room,clear[floor.slot(i-1)]);
}
if(horizontal){
if(!joint(i,i-w))return Infinity;
room=Math.min(room,clear[floor.slot(i-w)]);
}
const end=Math.min(tx,ty,1);
minimum=Math.min(minimum,room);
value+=(end-t)*risk[room];
if(end>=1-EPS)break;
if(Math.abs(tx-ty)<EPS){
if(!corner(i,sx,sy*w))return Infinity;
minimum=Math.min(minimum,clear[floor.slot(i+sx)],clear[floor.slot(i+sy*w)]);
tx+=stepx;ty+=stepy;i+=sx+sy*w;
}else if(tx<ty){
if(!joint(i,i+sx))return Infinity;
tx+=stepx;i+=sx;
}else{
if(!joint(i,i+sy*w))return Infinity;
ty+=stepy;i+=sy*w;
}
t=end;
}
const target=Math.floor(b[1])*w+Math.floor(b[0]);
if(!joint(i,target))return Infinity;
if(Math.abs(target-i)>1 && Math.abs(target-i)!==w && !corner(i,sx,sy*w))return Infinity;
return value*length;
}
const len=count+1,queue=new Int32Array(len),slot=new Int32Array(len);
const G=new Float64Array(len),F=new Float64Array(len),prev=new Uint32Array(len);
const doorX=new Float32Array(len),doorY=new Float32Array(len);
let used=0,goalX=0,goalY=0,source=0,placeX=0,placeY=0;
function insert(node){
let pos=slot[node]||++used;
while(pos>1){
const p=pos>>1,up=queue[p];
if(F[up]<=F[node])break;
queue[pos]=up;slot[up]=pos;pos=p;
}
queue[pos]=node;slot[node]=pos;
}
function pop(){
const result=queue[1],last=queue[used--];
slot[result]=-1;
if(!used)return result;
let pos=1;
while(pos*2<=used){
let child=pos*2;
if(child<used && F[queue[child+1]]<F[queue[child]])child++;
const n=queue[child];
if(F[n]>=F[last])break;
queue[pos]=n;slot[n]=pos;pos=child;
}
queue[pos]=last;slot[last]=pos;return result;
}
function tryDoor(to,x,y){
if(!to||slot[to]<0)return;
const cx=X[to]+.5*size[to],cy=Y[to]+.5*size[to];
const middle=risk[clear[floor.slot(Math.floor(y)*w+Math.floor(x))]];
const update=G[source]+.5*(norm(placeX-x,placeY-y)*(cost[source]+middle)
+norm(cx-x,cy-y)*(cost[to]+middle));
if(update>=G[to])return;
prev[to]=source;doorX[to]=x;doorY[to]=y;
G[to]=update;F[to]=update+1.045*norm(goalX-cx,goalY-cy);
insert(to);
}
function side(x,y,stepX,stepY,dx,dy,s){
const start=y*w+x,inc=stepX+stepY*w,hop=dx+dy*w;
let last=0,begin=0;
for(let k=0;k<=s;){
const i=start+k*inc;
const next=(k<s && (continuous||joint(i,i+hop))) ? find(x+k*stepX+dx,y+k*stepY+dy) : 0;
if(next!==last){
if(last){
const offset=.5*(begin+k-1);
tryDoor(last,x+.5+dx*.5+stepX*offset,y+.5+dy*.5+stepY*offset);
}
last=next;begin=k;
}
k+=continuous&&next?Math.min(s-k,size[next]):1;
}
}
function diagonal(x,y,dx,dy){
const to=find(x+dx,y+dy);
if(!to || slot[to]<0)return;
const a=x+(dx===1?1:0),b=y+(dy===1?1:0);
if(a!==X[to]+(dx===1?0:size[to]) || b!==Y[to]+(dy===1?0:size[to]))return;
if(corner(y*w+x,dx,dy*w))tryDoor(to,a,b);
}
function search(start,end){
used=0;G.fill(Infinity);slot.fill(0);
goalX=X[end]+size[end]*.5;goalY=Y[end]+size[end]*.5;
prev[start]=0;F[start]=G[start]=0;insert(start);
while(used){
source=pop();
if(source===end)return true;
const x=X[source],y=Y[source],s=size[source],r=x+s-1,t=y+s-1;
placeX=x+s*.5;placeY=y+s*.5;
side(x,y,0,1,-1,0,s);side(r,y,0,1,1,0,s);
side(x,y,1,0,0,-1,s);side(x,t,1,0,0,1,s);
diagonal(x,y,-1,-1);diagonal(x,t,-1,1);
diagonal(r,y,1,-1);diagonal(r,t,1,1);
}
return false;
}
function raw(a,b,start,end){
if(!search(start,end))return null;
const chain=[b];
let id=end;
for(;;){
chain.push(center(id));
if(id===start)break;
chain.push([doorX[id],doorY[id]]);
id=prev[id];
}
chain.push(a);chain.reverse();
return chain.filter((p,i)=>!i||span(p,chain[i-1])>EPS);
}
function pull(steps){
const n=steps.length;
if(n<3)return steps;
const out=[steps[0]],budget=new Float64Array(n),room=new Uint8Array(n);
for(let i=0;i<n-1;){
let best=i+1,charged=i;
budget[i]=0;room[i]=DEPTH;
while(best<n-1){
const limit=Math.min(n-1,best+9);
while(charged<limit){
const lc=measure(steps[charged],steps[charged+1]);
if(!Number.isFinite(lc))break;
budget[charged+1]=budget[charged]+lc;
room[charged+1]=Math.min(room[charged],minimum);
charged++;
}
let j=charged;
for(;j>best;j--){
const direct=measure(steps[i],steps[j]);
if(Number.isFinite(direct) && direct<=budget[j]*1.036+.23 &&
minimum>=Math.min(24,room[j]-4))break;
}
if(j<=best)break;
best=j;
}
out.push(steps[best]);i=best;
}
return out;
}
function rank(path){
let value=0;
for(let i=1;i<path.length;i++){
const a=path[i-1],u=path[i],before=span(a,u);
value+=before*.70+.30*measure(a,u);
if(i+1<path.length){
const b=path[i+1],after=span(u,b);
const cos=((u[0]-a[0])*(b[0]-u[0])+(u[1]-a[1])*(b[1]-u[1]))/(before*after);
value+=d*(1-cos)*(.46+.9*Math.min(1,.5*d/Math.min(before,after)));
}
}
return value;
}
function roundTurn(a,c,b,out){
const back=span(a,c),front=span(c,b);
if(back<EPS||front<EPS){out.push(c);return;}
const curve=((c[0]-a[0])*(b[0]-c[0])+(c[1]-a[1])*(b[1]-c[1]))/(back*front);
if(curve>.99996){out.push(c);return;}
let reach=Math.min(.475*back,.475*front,1.64*d);
for(let attempt=0;attempt<8&&reach>.18;attempt++,reach*=.62){
const left=mix(c,a,reach/back),right=mix(c,b,reach/front);
const before=measure(left,c),space=minimum,after=measure(c,right);
const keep=Math.min(22,Math.min(space,minimum)-4);
if(!Number.isFinite(before+after))continue;
const patch=[left];
const n=Math.max(3,Math.ceil(Math.acos(Math.min(1,Math.max(-1,curve)))*5),Math.ceil(.65*reach));
let sum=0;
for(let i=1;i<=n;i++){
const t=i/n,point=mix(mix(left,c,t),mix(c,right,t),t);
sum+=measure(patch[i-1],point);
if(minimum<keep||!Number.isFinite(sum))break;
patch.push(point);
}
if(patch.length===n+1&&sum<=(before+after)*1.12+.18){
out.push(...patch);return;
}
}
out.push(c);
}
function finish(path,a,b){
if(path.length<2)return null;
const out=path.map(p=>[nav.x+p[0]/d,nav.y+p[1]/d]);
out[0]=a;out[out.length-1]=b;
let p=grid(a[0],a[1]);
for(let j=1;j<out.length;j++){
const q=grid(out[j][0],out[j][1]);
if(!Number.isFinite(measure(p,q)))return null;
p=q;
}
return out;
}
function grid(x,y){return [(x-nav.x)*d,(y-nav.y)*d];}
function solve(x,y,gx,gy){
if(!Number.isFinite(x+y+gx+gy))return null;
const a=grid(x,y),b=grid(gx,gy);
const start=find(Math.floor(a[0]),Math.floor(a[1]));
const end=find(Math.floor(b[0]),Math.floor(b[1]));
if(!start||!end)return null;
const from=[x,y],to=[gx,gy];
const distance=span(a,b);
const cost=measure(a,b);
if(Number.isFinite(cost) && (start===end||distance<d*.55||minimum>=37))return [from,to];
const chain=raw(a,b,start,end);
if(!chain)return null;
const forward=pull(pull(chain).reverse()).reverse();
const reverse=pull(pull(chain.slice().reverse()).reverse());
const direct=rank(reverse)<rank(forward)?reverse:forward;
const trail=[direct[0]];
for(let i=1;i<direct.length-1;i++)roundTurn(direct[i-1],direct[i],direct[i+1],trail);
trail.push(direct[direct.length-1]);
return finish(trail,from,to)||finish(direct,from,to)||finish(chain,from,to);
}
return {solve};
}
return {create};
})();
'use strict';
const PocketAtlas=(()=>{
const tau=2*Math.PI,{clamp}=SugaEngine,fold=DATA.chart;
const C=fold.cos,S=fold.sin,bearing=Math.atan2(S,C);
const $=k=>document.getElementById(k);
const home=(x,y)=>[C*x+S*y,S*x-C*y];
const roman=n=>String(n+1).padStart(2,'0');
const point=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const titles=[
['男  坂',.6,6.9],['女  坂',-44.5,9.3],['须贺公园',-11.2,-10.],['若  叶  町',-12.4,21.],
['须  贺  神  社',-59,-15.1],['若叶坡道',-4.4,63.],['拜殿',-67.2,-19.7],['大鸟居',-41.45,-11.98]
];
function circle(ctx,x,y,r,fill,stroke,l=1){
ctx.beginPath();ctx.arc(x,y,r,0,tau);
if(fill){ctx.fillStyle=fill;ctx.fill();}
if(stroke){ctx.lineWidth=l;ctx.strokeStyle=stroke;ctx.stroke();}
}
function line(ctx,points,col,width=1){
ctx.beginPath();ctx.moveTo(...points[0]);
for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);
ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke();
}
const red='#bb452e',ivory='#fff6dc',gold='#ffce78',night='#152f32';
class Dial {
constructor(walker,{go,preview,toggle}){
this.w=walker;this.go=go;this.preview=preview;this.toggle=toggle;
this.mini=$('mini');this.big=$('plan');this.cursor=-1;this.path=-1;
this.radius=13.84;this.zoom=1;this.pivot=null;this.plots=[null,null];
this.focused=false;this.drag=null;this.mode='spots';this.hover=-1;this.onMap=false;
this.paused=null;this.pending=null;this.pinHold=-1;this.matches=new Map();this.kx=NaN;this.ky=NaN;this.visited=new Set();this.time=-1;
try{for(const i of JSON.parse(localStorage.getItem('YotsuyaMay.v1.places')||'[]'))if(DATA.spots[i])this.visited.add(i);}catch{}
this.bind(this.mini,0);this.bind(this.big,1);
document.addEventListener?.('pointerdown',e=>{
if(e.pointerType==='touch'&&this.drag?.touch&&e.target!==this.drag.cvs)this.cancelPointers();
},true);
$('recenter').onclick=()=>this.center(!this.focused);
$('zoomIn').onclick=()=>this.widen(1.49);
$('zoomOut').onclick=()=>this.widen(1/1.49);
$('miniExpand').onclick=()=>{this.cancelPointers();this.toggle();};
$('planTip').onclick=()=>{if(this.onMap&&!this.drag&&this.pinHold>=0)this.go(this.pinHold);};
}
async open(){
this.paper=new Image();
const url=URL.createObjectURL(new Blob([SugaEngine.bytes('chart')],{type:'image/webp'}));
try{this.paper.src=url;await this.paper.decode();}finally{URL.revokeObjectURL(url);}
if(this.paper.naturalWidth!==fold.w)throw Error('地图尺寸有误');
}
stamp(i){
if(i<0||!DATA.spots[i]||this.visited.has(i))return false;
this.visited.add(i);
try{localStorage.setItem('YotsuyaMay.v1.places',JSON.stringify([...this.visited]));}catch{}
return true;
}
measurement(k){
let c=this.plots[k],w=this.w;
if(!c)return null;
return c;
}
clearPreview(k){
if(k){
if(this.pinHold<0&&this.cursor<0)return;
this.pinHold=this.cursor=-1;this.preview(-1);this.refresh();
}else if(this.hover>=0){
this.hover=-1;this.render(0);
}
}
cancelPointers(){
const d=this.drag;this.drag=null;
if(d){
for(const id of d.points.keys()){
try{if(d.cvs.hasPointerCapture?.(id))d.cvs.releasePointerCapture(id);}catch{}
}
this.clearPreview(d.k);
}
if(this.pinHold>=0)this.clearPreview(1);
}
pan(x,y){
this.pivot=[clamp(x,fold.x+15,fold.x+fold.w/fold.d-15),clamp(y,fold.y+15,fold.y+fold.h/fold.d-15)];
this.focused=true;$('recenter').textContent='全域';this.refresh();
}
startPinch(d){
d.pair=null;
if(d.points.size!==2)return;
const [a,b]=d.points.values(),span=point(a,b),v=this.plots[d.k];
if(span<12||!v)return;
const anchor=v.unproject((a[0]+b[0])*.5,(a[1]+b[1])*.5);
d.pair={span,anchor,zoom:this.zoom,radius:this.radius};
}
pinch(d){
if(d.points.size!==2)return;
if(!d.pair){this.startPinch(d);return;}
const [a,b]=d.points.values(),v=this.plots[d.k],base=d.pair;
const ratio=Math.max(12,point(a,b))/base.span;
if(!d.k){
this.radius=clamp(base.radius/ratio,7.8,42.);
this.render(0);return;
}
const goal=clamp(base.zoom*ratio,1.,6.8);
const scale=v.k*goal/this.zoom;
const offset=home((a[0]+b[0]-v.W)*.5/scale,(a[1]+b[1]-v.H)*.5/scale);
this.zoom=goal;
this.pan(base.anchor[0]-offset[0],base.anchor[1]-offset[1]);
}
bind(cvs,k){
const xy=e=>{const b=WalkFrame.rect(cvs),[x,y]=WalkFrame.xy(e);return [x-b.left,y-b.top];};
const action=(e,d)=>{
const view=this.plots[k];if(!view)return;
const [x,y]=xy(e);
const candidate=d?.pin??this.hit(k,x,y);
if(candidate>=0){this.go(candidate);return;}
if(!k){this.toggle();return;}
let [u,v]=view.unproject(x,y),best=null;
const max=clamp(10/view.k,.27,1.075);
for(let r=0;r<=max&&!best;r+=.055){
for(let j=0;j<24;j++){
const a=u+r*Math.cos(j*tau/24),b=v+r*Math.sin(j*tau/24);
if(this.w.ground(a,b)!==null){best=[a,b];break;}
}
}
this.go(-1,best);
};
cvs.addEventListener('pointerdown',e=>{
if(e.button!==0)return;
const active=this.drag,touch=e.pointerType==='touch';
if(active&&(!active.touch||!touch||active.points.has(e.pointerId)))return;
if(active&&active.cvs!==cvs){this.cancelPointers();return;}
e.preventDefault();
try{cvs.setPointerCapture(e.pointerId);}catch{this.cancelPointers();return;}
const p=xy(e),pin=this.hit(k,...p);
if(active){
active.moved=true;active.points.set(e.pointerId,p);
this.clearPreview(k);this.startPinch(active);return;
}
if(k&&touch&&this.pinHold>=0)this.clearPreview(k);
const d=this.drag={cvs,k,touch,pin,start:p,points:new Map([[e.pointerId,p]]),moved:false,held:false};
if(k&&touch&&pin>=0){
setTimeout(()=>{
if(!this.onMap||this.drag!==d||d.moved)return;
this.pinHold=pin;d.held=true;
this.highlight(pin);this.preview(pin);
},343);
}
});
cvs.addEventListener('pointermove',e=>{
const p=xy(e),d=this.drag;
if(d){
if(d.cvs!==cvs||!d.points.has(e.pointerId))return;
const last=d.points.get(e.pointerId);
d.points.set(e.pointerId,p);
if(d.points.size>1){this.pinch(d);return;}
if(!d.moved&&point(p,d.start)>6.1){d.moved=true;this.clearPreview(k);}
if(d.moved&&k&&this.plots[k]){
const v=this.plots[k],g=home((last[0]-p[0])/v.k,(last[1]-p[1])/v.k);
this.pan(v.center[0]+g[0],v.center[1]+g[1]);
}
return;
}
if(e.pointerType==='touch')return;
const i=this.hit(k,...p);
cvs.style.cursor=i>=0?'pointer':k?'grab':'zoom-in';
if(!k){if(i!==this.hover){this.hover=i;this.render(0);}}
else if(this.cursor!==i){this.cursor=i;this.refresh();this.preview(i);}
});
cvs.addEventListener('pointerleave',e=>{
if(k&&this.pinHold>=0&&e.pointerType==='touch')return;
if(k){this.cursor=-1;this.refresh();this.preview(-1);}
else{this.hover=-1;this.render(0);}
});
cvs.addEventListener('pointerup',e=>{
const d=this.drag;
if(!d||d.cvs!==cvs||!d.points.delete(e.pointerId))return;
if(d.points.size){this.startPinch(d);return;}
this.drag=null;
if(d.moved||d.held||point(d.start,xy(e))>6.1)return;
if(!k)this.hover=-1;
action(e,d);
});
cvs.addEventListener('click',e=>{if(e.detail===0&&!e.pointerType)action(e);});
const abandon=e=>{
if(this.drag?.cvs===cvs&&this.drag.points.has(e.pointerId))this.cancelPointers();
};
cvs.addEventListener('pointercancel',abandon);
cvs.addEventListener('lostpointercapture',abandon);
cvs.addEventListener('wheel',e=>{
e.preventDefault();
if(!e.deltaY||Math.abs(e.deltaX)>3.014*Math.abs(e.deltaY))return;
if(this.drag)this.cancelPointers();
const factor=Math.exp(clamp(-e.deltaY*(e.deltaMode?.075:.0026),-.57,.57));
if(k)this.widen(factor,xy(e));
else{this.radius=clamp(this.radius/factor,7.8,42.);this.render(0);}
},{passive:false});
}
center(focus){
if(this.drag)this.cancelPointers();
this.focused=focus;this.pivot=focus?[this.w.x,this.w.y]:null;
this.zoom=focus?2.58:1.;$('recenter').textContent=focus?'全域':'附近';
this.refresh();
}
widen(f,at){
if(this.drag)this.cancelPointers();
const v=this.plots[1];if(!v)return;
let goal=clamp(this.zoom*f,1.,6.8);
if(goal<=1.0001){this.center(false);return;}
this.focused=true;$('recenter').textContent='全域';
const anchor=at||[v.W/2,v.H/2];
const a=v.unproject(...anchor);
this.pivot=a.map((x,i)=>x-(x-v.center[i])*this.zoom/goal);
this.zoom=goal;this.refresh();
}
hit(k,x,y){
const v=this.plots[k];if(!v)return -1;
let choice=-1,d=k?14.:13.;
for(const pin of v.pins){
const r=Math.hypot(x-pin.u,y-pin.v);if(r<d){choice=pin.i;d=r;}
}
return choice;
}
refresh(){
if(this.onMap)this.render(1);
}
reopen(){
const v=this.plots[1];
if(!this.pivot||!v)return;
const [x,y]=v.project(this.w.x,this.w.y),m=Math.min(v.W,v.H)*.095;
if(x<m||x>v.W-m||y<m||y>v.H-m)this.pivot=[this.w.x,this.w.y];
}
highlight(i,route=false){
if(this.pinHold!==i||route)this.pinHold=-1;
this.cursor=route?-1:i;this.path=route?i:-1;this.refresh();
}
update(force=false){
if(!this.paper||!this.paper.complete)return;
const now=performance.now(),w=this.w;
const sig=[w.x.toFixed(2),w.y.toFixed(2),w.yaw.toFixed(3),w.angle.toFixed(1),w.trip?.index,w.tracked,w.viewing?.name,w.route,this.paused?.label,this.visited.size,WalkFrame.w,WalkFrame.h].join('/');
if(!force&&(this.last===sig||now-this.time<44))return;
this.time=now;this.last=sig;this.render(0);
}
render(k){
if(!this.paper?.complete)return;
const canvas=k?this.big:this.mini,box=WalkFrame.rect(canvas);
const W=box.width,H=box.height,w=this.w;if(W<2||H<2)return;
const scale=Math.min(k?2.3:2.625,Math.max(1.24,devicePixelRatio||1));
if(canvas.width!==Math.round(W*scale)||canvas.height!==Math.round(H*scale)){
canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);
}
const ctx=canvas.getContext('2d'),R=Math.min(W,H)*.5-3;
const px=w.x,py=w.y,cx=W*.5,cy=H*.5;
let center=[px,py],z=R/this.radius;
if(k){
let cloud=DATA.spots.map(p=>home(...p.loc));cloud.push(home(px,py));
cloud.push(home(-11.3,92),home(-16.83,-34.));
const xx=cloud.map(v=>v[0]),yy=cloud.map(v=>v[1]);
const x=Math.min(...xx),y=Math.min(...yy),b=Math.max(...xx),t=Math.max(...yy);
center=this.pivot||home((x+b)*.5,(y+t)*.5);
z=Math.max(1.,Math.min((W-84)/(b-x),(H-72)/(t-y)))*this.zoom;
}
const project=(x,y)=>[cx+((x-center[0])*C+(y-center[1])*S)*z,cy+((x-center[0])*S-(y-center[1])*C)*z];
const unproject=(x,y)=>[center[0]+((x-cx)*C+(y-cy)*S)/z,center[1]+((x-cx)*S-(y-cy)*C)/z];
const view=this.plots[k]={k:z,center,W,H,pins:[],project,unproject};
ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,W,H);ctx.save();ctx.lineCap=ctx.lineJoin='round';
if(!k){ctx.beginPath();ctx.arc(cx,cy,R,0,tau);ctx.clip();}
ctx.fillStyle=k?'#253a3e':'rgba(28,43,45,.78)';ctx.fillRect(0,0,W,H);
ctx.save();
const [baseX,baseY]=project(fold.x,fold.y);
ctx.transform(C*z/fold.d,S*z/fold.d,S*z/fold.d,-C*z/fold.d,baseX,baseY);
ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='medium';ctx.globalAlpha=k?.987:.91;
ctx.drawImage(this.paper,0,0);
ctx.restore();
const [ax,ay]=project(px,py);
const rad=k?clamp(Math.min(W,H)*.022,9.3,12.2):clamp(W*.041,6.6,9.25);
const pick=k?this.cursor:this.hover;
if(k){
const fade=ctx.createRadialGradient(cx,cy,.12*Math.min(W,H),cx,cy,.7*Math.max(W,H));
fade.addColorStop(0,'rgba(18,39,41,0.00000)');fade.addColorStop(1,'rgba(11,33,38,0.45098)');ctx.fillStyle=fade;ctx.fillRect(0,0,W,H);
}else{
const ring=ctx.createRadialGradient(cx,cy,.44*R,cx,cy,R);
ring.addColorStop(0,'rgba(16,38,37,0.00000)');ring.addColorStop(.86,'rgba(13,40,35,0.25882)');ring.addColorStop(1,'rgba(12,25,39,0.76863)');
ctx.fillStyle=ring;ctx.fillRect(0,0,W,H);
}
let target=w.trip;
const paused=!target&&w.route<0?this.paused:null;
if(w.route>=0)target={arc:w.paths[w.route],at:w.dist,index:-1};
if(k&&this.path>=0)target={arc:w.paths[this.path],at:0,index:-1};
if(k&&pick>=0&&this.mode!=='routes'){
const route=this.previewRoute(pick);
if(route)target={arc:route,at:0,index:pick};
}
const az=bearing+w.yaw;
const vertical=w.camera?w.camera(WalkFrame.h>WalkFrame.w*1.13).angle:w.angle;
const wedge=clamp(Math.atan(Math.tan(vertical*Math.PI/360.)*WalkFrame.w/WalkFrame.h),.09,1.35);
const far=k?Math.min(66.,7.42*z):R*.835;
ctx.save();ctx.translate(ax,ay);ctx.rotate(az-Math.PI*.5);
const f=ctx.createRadialGradient(0,0,7.,0,0,Math.max(far,8.));
f.addColorStop(0,'rgba(255,243,180,0.55686)');f.addColorStop(1,'rgba(255,249,194,0.00392)');
ctx.fillStyle=f;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,far,-wedge,wedge);ctx.closePath();ctx.fill();ctx.restore();
if(target){
const a=target.arc,pts=[];const step=Math.max(.064,.978/z);
for(let s=target.at;s<a.length;s+=step)pts.push(project(...a.at(s)));
const end=project(...a.at(a.length));pts.push(end);
if(pts.length>1){
line(ctx,pts,'rgba(73,38,23,0.65098)',k?5.6:4.32);
line(ctx,pts,'#ec7e3b',k?3.4:2.65);
ctx.setLineDash(k?[3.4,5.1]:[1.4,3.]);line(ctx,pts,'#fff1bb',k?2.3:1.42);ctx.setLineDash([]);
}
if(target.index===-1)circle(ctx,...end,5.7,red,ivory,1.77);
if(!k&&point(end,[cx,cy])>R-rad){
const a=Math.atan2(end[1]-cy,end[0]-cx);
ctx.save();ctx.translate(cx,cy);ctx.rotate(a);
ctx.fillStyle=gold;ctx.strokeStyle='#433226';ctx.lineWidth=1.4;
ctx.beginPath();ctx.moveTo(R-2,0);ctx.lineTo(R-12,5.6);ctx.lineTo(R-9.6,0);ctx.lineTo(R-12,-5.6);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore();
}
}
if(paused&&!(paused.i>=0)){
const aim=paused.p||[paused.x,paused.y];
const [u,v]=project(...aim);
if(Number.isFinite(u+v)){
circle(ctx,u,v,k?7.7:5.5,'#6d4529',gold,1.8);
for(const dx of [-1.7,1.7])line(ctx,[[u+dx,v-2.8],[u+dx,v+2.8]],gold,1.66);
}
}
const booked=[[ax,ay,10.45]];
const coords=DATA.spots.map((s,i)=>({i,p:project(...s.loc)})).sort((a,b)=>point(a.p,[ax,ay])-point(b.p,[ax,ay]));
for(const {i,p} of coords){
if(k?(p[0]<0||p[0]>W||p[1]<0||p[1]>H):point(p,[cx,cy])>R-rad-3)continue;
let best=null,minimum=1e6;
const r=rad;
for(let j=0;j<144;j++){
const a=j*2.399963+(i%3),d=j?Math.sqrt(j)*(rad*.53):0;
const u=p[0]+d*Math.cos(a),v=p[1]+d*Math.sin(a);
if(k?(v<r+6||v>H-r-7||u<r+6||u>W-r-7):point([u,v],[cx,cy])>R-r-3)continue;
let cost=d;
for(const [x,y,s] of booked){
const gap=r+s+2.84-Math.hypot(x-u,y-v);
if(gap>0)cost+=gap*20;
}
if(cost<minimum){minimum=cost;best={u,v,i,p};}
if(minimum===d)break;
}
if(!best)continue;
view.pins.push(best);booked.push([best.u,best.v,r]);
if(point(p,[best.u,best.v])>rad*.85){
line(ctx,[p,[best.u,best.v]],'rgba(21,28,29,0.74118)',2.61);
line(ctx,[p,[best.u,best.v]],'#fae9c8',1.11);
circle(ctx,...p,1.76,ivory,night,.67);
}
}
const paint=(title,x,y,fsize)=>{
ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='600 '+fsize+'px "Songti SC","PingFang SC",serif';
ctx.lineWidth=3;ctx.strokeStyle='rgba(23,44,45,0.87843)';ctx.strokeText(title,x,y);ctx.fillStyle='#fff4d5';ctx.fillText(title,x,y);
};
if(k){
for(const [label,gx,gy] of titles){
const p=project(gx,gy);
if(p[0]<-20||p[1]<-20||p[0]>W+20||p[1]>H+20)continue;
const textScale=W<455?11:13,breadth=(label.replaceAll(' ','').length+1)*textScale*.5;
for(const [a,b] of [[0,-24],[0,22],[31,0],[-38,0],[-21,-30],[26,28],[0,-46],[0,46]]){
const u=p[0]+a,v=p[1]+b;
if(u<breadth+5||u>W-breadth-6||v<13||v>H-23)continue;
if(booked.some(([x,y,r])=>Math.abs(x-u)<r+breadth&&Math.abs(y-v)<10+r))continue;
paint(label,u,v,textScale);booked.push([u,v,breadth]);break;
}
}
}
for(const q of view.pins){
const {u,v,i}=q,isDest=i===target?.index||i===pick,recorded=this.visited.has(i);
const main=isDest?red:recorded?'#28504c':ivory;
circle(ctx,u,v,rad+.4,main,isDest?gold:recorded?'#ffdda1':'#233735',isDest?2.1:1.2);
if(paused?.i===i)circle(ctx,u,v,rad+2.77,null,gold,2.);
if(k){
ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=isDest||recorded?ivory:'#223738';
ctx.font='600 '+(rad*.939).toFixed(2)+'px "Avenir Next", system-ui';ctx.fillText(roman(i),u,v+.44);
}else this.glyph(ctx,u,v,rad,i,(isDest||recorded)?ivory:'#704636');
if(recorded&&k)circle(ctx,u+rad*.72,v-rad*.69,2.85,gold,'#243c32',1.09);
}
ctx.save();ctx.translate(ax,ay);ctx.rotate(az);ctx.strokeStyle='#0c2b30';ctx.lineJoin='round';ctx.lineWidth=4.8;
ctx.beginPath();ctx.moveTo(0,-11.48);ctx.lineTo(7.77,7.9);ctx.lineTo(0,4.2);ctx.lineTo(-7.77,7.9);ctx.closePath();
ctx.stroke();ctx.lineWidth=2.43;ctx.strokeStyle='#fff6dc';ctx.stroke();ctx.fillStyle='#cf4228';ctx.fill();ctx.restore();
ctx.restore();
if(k){
const span=[1,2,5,10,20,50].filter(x=>x*z<86).at(-1)||2;
ctx.textAlign='left';ctx.textBaseline='bottom';ctx.fillStyle=ivory;ctx.font='500 11px system-ui';
line(ctx,[[18,H-22],[18,H-17],[18+span*z,H-17],[18+span*z,H-22]],ivory,1.45);
ctx.fillText(span+' m',18,H-25);
paint('N',22,20,13);line(ctx,[[17,40],[22,29],[27,40]],ivory,1.37);
const q=$('planTip');
const hold=this.pinHold>=0&&this.pinHold===pick;
q.classList.toggle('touchable',hold);q.hidden=pick<0&&!paused;
if(pick<0&&paused)q.textContent='已暂停　'+paused.label;
if(pick>=0){
q.textContent=roman(pick)+'　'+DATA.spots[pick].name+(this.pending?.idx===pick&&this.pending.arc?'　步行 '+Math.ceil(this.pending.arc.length)+' m':'')+(hold?'　出发 ›':'');
}
}else{
circle(ctx,cx,cy,R+.31,null,'rgba(242,232,198,0.86275)',1.42);
circle(ctx,cx,cy,R-3.5,null,'rgba(230,201,146,0.27843)',.99);
ctx.save();ctx.translate(cx,cy);
for(let i=0;i<36;i++){
line(ctx,[[0,3-R],[0,(i%9?5:9)-R]],i%9?'rgba(255,242,205,0.43137)':ivory,i%9?.86:1.57);
ctx.rotate(tau/36);
}
ctx.restore();
const label=$('miniHint'),road=w.trip;
const text=this.hover>=0?DATA.spots[this.hover].name:road?road.label+'　'+Math.ceil(Math.max(0,road.arc.length-road.at))+' m'
:w.route>=0?'散步中　'+Math.ceil(w.paths[w.route].length-w.dist)+' m':paused?'暂停　'+paused.label:'';
label.hidden=!text;
if(text!==label.textContent)label.textContent=text;
}
}
previewRoute(idx){
if(this.pending?.idx===idx&&this.pending.x===this.w.x&&this.pending.y===this.w.y)return this.pending.arc;
if(this.kx!==this.w.x||this.ky!==this.w.y){this.matches.clear();this.kx=this.w.x;this.ky=this.w.y;}
if(this.matches.has(idx)){
this.pending=this.matches.get(idx);return this.pending.arc;
}
const path=this.find(idx);
const arc=path&&Footwalk.routeSamples(path.length<2?{path:[...path,path[0]]}:{path});
this.pending={idx,x:this.w.x,y:this.w.y,arc};this.matches.set(idx,this.pending);
return arc;
}
glyph(q,x,y,r,i,color){
q.save();q.translate(x,y);q.scale(r/9,r/9);q.lineJoin=q.lineCap='round';q.strokeStyle=color;
const d=(pts,width=1.55)=>line(q,pts,color,width);
switch(i){
case 0:case 1:case 14:case 15:d([[-5,3.7],[-2,3.7],[-2,.55],[1.31,.55],[1.31,-2.52],[4.92,-2.52]]);break;
case 2:circle(q,0,.8,4.6,null,color,1.47);d([[-3.1,-1.65],[3.1,-1.65]]);circle(q,-1.47,.55,.92,color);circle(q,1.47,.55,.92,color);break;
case 3:case 6:case 9:case 16:d([[-3,4],[2.7,-1.57]]);q.beginPath();q.ellipse(.7,-.09,2.71,5.2,.74,0,tau);q.lineWidth=1.33;q.stroke();break;
case 7:case 12:case 13:case 19:
d([[-5.6,-3.66],[0,-3.12],[5.6,-3.66]]);d([[-4.7,-.81],[4.7,-.81]]);for(const z of [-1,1])d([[z*2.95,-3.1],[z*3.6,4.56]]);break;
case 10:case 18:q.beginPath();q.moveTo(0,-5.43);q.bezierCurveTo(-12,7.67,12,7.67,0,-5.43);q.stroke();break;
case 5:d([[-4.65,0],[-1.26,-3.16],[4.67,2.94],[4.67,-2.94],[-1.26,3.16],[-4.65,0]],1.29);break;
default:d([[0,-4.82],[4.12,-1.7],[4.12,3.97],[-4.12,3.97],[-4.12,-1.7],[0,-4.82]],1.51);circle(q,0,-.78,.88,color);
}
q.restore();
}
}
return Dial;
})();
'use strict';
const SampoBook=(()=>{
const pages=[
['再回头','男坂',[0,1,2],'沿着红线向下找，石碑旁落着一只达摩。','达摩只有一只眼睛点了墨。那截红线，正好指向回去的路。','#ac3726',-5],
['风从檐下来','五月',[5,4,3],'顺着屋檐看，鱼尾、白布和蓝花会动。','风把鲤鱼吹鼓的时候，楼下的水还没有干。','#326978',4],
['树下的午后','木陰',[16,6,14],'找一只麻雀，穿过公园，去另一道石阶。','有人把风车留在长椅边，麻雀在木牌上守着。','#5c7147',-3],
['街角汽水','若葉',[15,8,20],'从若叶的坡道，走到贩卖机和神社后街。','沿着坡道数电线，走到后街时，红墙就跟在身边。','#a46031',6],
['再见的愿望','結び',[7,9,17],'穿过鸟居，在木牌和丝线上找相遇的愿望。','绘马写着想再相见。柜台那边，蓝色小袋上织着红扶手。','#92465b',-6],
['一勺清凉','清水',[10,18,11],'在龙头旁听水，经过梯子塚，走向白提灯。','两把柄杓停在竹竿上。水滴把檐下的影子打成一圈圈。','#24726d',2],
['屋檐之下','四谷',[12,13,19],'从神桥上看拜殿，再去侧院和社务所。','檐角的铜绿藏着金色。绕到侧院，石阶间的苔色就深了。','#ad3d28',-4]
].map(([title,kanji,ids,lead,story,ink,degrees],id)=>({title,kanji,ids,lead,story,ink,degrees,id}));
const all=pages.flatMap(p=>p.ids);
if(all.length!==DATA.spots.length||new Set(all).size!==all.length||!all.every(i=>DATA.spots[i]))throw Error('手帖地点不齐');
const count=(p,log)=>p.ids.filter(i=>log.has(i)).length;
const won=(p,log)=>count(p,log)===p.ids.length;
const score=log=>pages.filter(p=>won(p,log)).length;
const family='"Hiragino Mincho ProN","Songti SC","Yu Mincho","Noto Serif CJK SC",serif';
const sans='"Avenir Next",Arial,sans-serif';
const tau=Math.PI*2;
const make=(x,y)=>{const el=document.createElement('canvas');el.width=x;el.height=y;return el;};
const cache=new Map();
function art(page,tone){
const key=page.id*3+tone;
if(cache.has(key))return cache.get(key);
const tex=make(344,344),c=tex.getContext('2d',{willReadFrequently:true});
c.scale(3,3);c.translate(7.33,7.33);
const color=tone===0?page.ink:tone===1?'#7c786b':'#a6a496';
c.lineCap='round';c.lineJoin='round';c.strokeStyle=color;c.fillStyle=color;
function path(s,w=1.65){const p=new Path2D(s);if(!w)c.fill(p);else{c.lineWidth=w;c.stroke(p);}}
function dot(x,y,r,w=0,start=0,end=tau){
c.beginPath();c.arc(x,y,r,start,end);if(!w)c.fill();else{c.lineWidth=w;c.stroke();}
}
function carve(s,w=0){c.save();c.globalCompositeOperation='destination-out';path(s,w);c.restore();}
function hole(x,y,r){c.save();c.globalCompositeOperation='destination-out';dot(x,y,r);c.restore();}
dot(50,50,47,2.8,-1.76,4.46);dot(50,50,43.4,1.2,.79,2.31);
dot(50,50,43.45,1.04,2.49,5.99);dot(50,50,43.35,1.08,-.19,.655);
c.textAlign='center';c.textBaseline='middle';
c.font='bold 12.4px '+family;c.fillText(page.kanji,50,81.5);
path('M23 75.4L33 75.4M26 78.8L33.5 78.8M67 75.4H77M66.5 78.8H74',1.29);
switch(page.id){
case 0:{
path('M25 51 C25 33 33 16 49 16 C69 15 76 35 76 51 Q78 71 50 71 Q24 71 25 51Z',0);
carve('M31 38C33 19 65 17 70 38Q73 54 51 52Q28 54 31 38Z');
path('M32 33Q35 25 43 27Q46 28 48 34Q43 29 32 33M52 34Q54 28 57 27Q63 25 68 33Q57 29 52 34',0);
dot(40,37,5.4,1.65);dot(40,37,3.63);dot(60,37,5.4,1.65);
path('M47.5 38Q50 32 52.5 38L54 41H46Z',0);
path('M37 47Q43 49 48 44Q51 43 53 45Q57 49 63 47 M45 49.8Q50 47.7 55 49.8',1.65);
carve('M31 55L34 62M35 55L38 63M69 55L66 62M65 55L62 63 M41 56L43 61 M59 56L57 61 M46 57L50 65L54 57 M50 57V66',1.75);
path('M19 42Q10 53 20 52T20 62Q20 65 25 62',1.6);dot(19,35,1.58);break;
}
case 1:{
path('M23 42Q36 29 51 33Q68 38 81 27L75 39L84 46Q76 49 66 47Q33 67 23 54Z',0);
carve('M23 39L26 56M36 34Q45 43 39 56M54 34L52 38M58 50L54 47M53 51L51 48',1.9);
hole(32,43,6);dot(32,43,3.64);hole(31,42,1.35);
for(const [x,y] of [[44,41],[51,41],[58,40],[46,48],[53,47],[61,45],[66,41]]){
carve('M'+x+' '+(y-3)+'q6 3 0 6',1.5);
}
path('M18 69L17 30M17 36L23 42M17 39L23 54M31 24Q41 30 55 22Q60 19 65 21M38 19L48 17M34 65Q49 68 65 57Q71 53 80 56M47 70Q58 69 68 63',1.94);
dot(17,29,2.83);break;
}
case 2:{
path('M22 67L21 61L36 48Q37 39 41 37Q40 20 53 19Q66 17 68 30L78 35L67 36Q71 58 50 58L44 57Z',0);
carve('M45 34Q57 23 67 33L64 39Q59 47 50 43L45 40Z');
dot(55,38,2.97);dot(61.5,32.7,1.72);
carve('M36 53Q42 39 48 42Q61 49 45 54ZM22 64L33 56',1.39);
carve('M41 47L46 50M44 45L49 48',1.45);
path('M49 57L47 62L44 63M57 57L57 62L54 63M36 64H77M31 69L66 68M67 54L76 45M32 31L34 34M29 37L32 38',2.07);
path('M67 55Q69 43 78 41Q76 53 67 55M75 55Q80 48 88 51Q83 57 75 55M25 36Q14 51 26 50Q31 47 25 36Z',0);break;
}
case 3:{
c.save();c.translate(35,49);c.rotate(-.157);
path('M-10-15L-7-19H7L10-15V16L7 19H-7L-10 16ZM-8-20H8M-10-13H10M-10 14H10M-2-23L6-26',2.42);
path('M-9 1Q-2 2 10-10V9L-9 12Z',0);
hole(1,4,3.25);c.restore();
c.save();c.translate(63,44);c.rotate(.076);
path('M-5-23H5L6-12C6-7 11-9 11 1L10 23H-10L-11 1Q-11-7-6-10ZM-6-27H6M-11-1H11M-10 12H10',2.55);
dot(0,5.4,4.06);c.restore();
path('M17 34L22 37M20 21L24 25M46 17L46 21M80 31L76 34M79 61Q85 68 69 70M18 61Q12 69 26 69',1.95);
dot(44,24,1.53);dot(79,39,1.69);break;
}
case 4:{
path('M20 39L50 23L80 39V67H20ZM20 43L50 27L80 43',2.65);
dot(50,35,2.6);
path('M50 35Q50 13 43 14Q36 15 42 22L54 26Q68 17 59 13Q53 11 50 35M27 60Q40 41 53 51Q60 57 56 60C51 68 35 48 44 44C50 41 51 49 51 53C50 67 35 61 36 55C38 48 48 58 58 48Q67 39 73 47',2.06);
path('M59 59Q70 55 71 50Q73 60 62 62M26 45Q36 43 41 49Q30 51 26 45',0);
break;
}
case 5:{
path('M16 51Q22 47 27 48M18 55Q27 57 35 53 M22 62Q35 57 50 59M32 69Q44 65 56 69Q65 71 74 67M67 60L80 58M76 53L84 52M30 50L62 32L66 35L35 57Z',2.33);
path('M63 28Q66 21 77 28L82 35L70 48L54 40Z',0);
carve('M61 30Q74 29 79 38Q67 39 61 30Z');
path('M28 31C25 38 21 39 23 43Q27 48 31 44Q35 40 28 31M53 46C48 53 48 57 53 57C59 57 58 53 53 46',0);
path('M43 15L45 23L39 34L44 32L48 37L46 25L51 19M47 62Q61 60 62 63Q60 67 41 64Q36 62 42 61',1.76);
path('M32 22Q44 19 41 26Q34 27 32 22M48 26Q49 18 58 17Q55 25 48 26',0);
break;
}
case 6:{
path('M18 30Q50 34 82 30L78 36L68 37L71 70H64L62 37L38 37L36 70H29L32 37L22 36ZM21 43H79V47H21Z',0);
path('M22 26Q50 30 78 26M47 33H53V45H47ZM25 70H75M30 63H70M36 60H64M43 56H57M49 51H51',2.46);
path('M15 49C18 45 21 47 22 50Q31 56 24 57L24 67L18 65Q14 62 16 59L13 57M75 56Q70 54 76 47Q81 44 84 47L87 55L83 58L85 65H77Z',0);
dot(53,18.3,6);path('M26 23H47M33 19H42M56 22H71',1.6);break;
}
}
const img=c.getImageData(0,0,344,344),d=img.data;
let seed=(page.id+41)*29189;
function rnd(){seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296;}
for(let i=3;i<d.length;i+=4)if(d[i]){
d[i]*=rnd()<.022?.106:.776+.216*rnd();
}
c.putImageData(img,0,0);cache.set(key,tex);return tex;
}
function seal(c,p,x,y,size,tone=0){
c.save();c.translate(x,y);c.rotate(p.degrees*Math.PI/180);
c.imageSmoothingQuality='high';
c.drawImage(art(p,tone),-size/2,-size/2,size,size);c.restore();
}
let bookmark=null;
function render(list,atlas,walk){
const visited=atlas.visited;
const t=document.createElement('p');
t.className='albumLead';t.textContent=score(visited)===pages.length?'七枚散步印都在这里了。拍一张纪念照，把七枚印一起带走。':'每走到一组三处地点，就留下一枚散步印。点一枚印，去下一处。';
list.append(t);
pages.forEach(p=>{
const earned=won(p,visited),next=earned?p.ids[0]:p.ids.find(i=>!visited.has(i));
const entry=document.createElement('button');
entry.className='choice albumEntry'+(earned?' earned':'');entry.dataset.stop=next;
const circle=make(176,176);
seal(circle.getContext('2d'),p,88,88,176,earned?0:1);
circle.setAttribute('aria-hidden','true');
const col=document.createElement('span'),name=document.createElement('strong');
name.textContent=p.title;
const qty=document.createElement('small');qty.textContent=earned?'已集印':count(p,visited)+' / 3';
const desc=document.createElement('span');
desc.className='albumText';desc.textContent=earned?p.story:p.lead;
const goal=document.createElement('span');goal.className='albumNext';
goal.textContent=(earned?'重访':'去往')+'　'+DATA.spots[next].name+'  ›';
col.append(name,qty,desc,goal);entry.append(circle,col);
if(p===bookmark)entry.dataset.bookmark='1';
entry.onclick=()=>{bookmark=p;walk(next);};
entry.onpointerenter=entry.onfocus=()=>atlas.highlight(next);
entry.onpointerleave=()=>atlas.highlight(-1);
list.append(entry);
});
list.scrollTop=0;atlas.highlight(-1);
const saved=list.querySelector('[data-bookmark="1"]');
if(saved){
const margin=(list.clientHeight-saved.offsetHeight)*.45;
list.scrollTop=Math.max(0,WalkFrame.rect(saved).top-WalkFrame.rect(list).top-margin);
}
}
async function postcard(source,title,log,mm){
const photo=await createImageBitmap(source);
const width=photo.width,H=photo.height;
const margin=Math.round(width*.047),band=Math.round(width*.243);
const paper=make(width+margin*2,H+margin+band),c=paper.getContext('2d',{alpha:false});
c.fillStyle='#f7f4e9';c.fillRect(0,0,paper.width,paper.height);
c.drawImage(photo,margin,margin);photo.close();
c.translate(margin,H+margin);c.scale(width/1000,width/1000);
c.textAlign='left';c.textBaseline='middle';
c.fillStyle='#353b31';c.font='600 30px '+family;
c.fillText('五月晴　·　'+title,1,45,590);
c.fillStyle='#777564';c.textAlign='right';c.font='500 15px '+sans;
c.fillText('Y O T S U Y A    /    T O K Y O        '+mm.toFixed(1)+'  mm        '+log.size+'   /   21',999,47);
c.strokeStyle='#c3beb2';c.lineWidth=.9;c.beginPath();c.moveTo(0,80);c.lineTo(1000,80);c.stroke();
pages.forEach((p,i)=>{
const x=(i+.5)*(1000/pages.length);
if(won(p,log))seal(c,p,x,152,140);
else if(count(p,log))seal(c,p,x,152,128,2);
else{
c.save();c.translate(x,152);c.textAlign='center';
c.fillStyle='#a29d8b';c.font='500 20px '+family;
c.fillText(p.kanji,0,0);c.strokeStyle='#cdc7b6';c.lineWidth=1.3;c.setLineDash([1.8,4.6]);
c.beginPath();c.arc(0,0,47,0,tau);c.stroke();c.restore();
}
});
return new Promise(resolve=>paper.toBlob(resolve,'image/png'));
}
function guide(atlas,w,walk,open,pause){
const el=k=>document.getElementById(k),log=atlas.visited;
const box=el('quest'),go=el('questGo'),book=el('questBook'),fold=el('fold'),title=el('questTitle'),line=el('questLine');
const earned=new Set(pages.filter(p=>won(p,log))),pending=[];
let checkAt=0,page,goal,got,last='',until=0,size=log.size;
const stopTip=()=>box.classList.remove('newWalk');
if(!size){box.classList.add('newWalk');setTimeout(stopTip,9800);}
const active=()=>goal!=null&&w.trip?.index===goal;
function show(){
const now=performance.now();
if(now<checkAt&&size===log.size)return;
checkAt=now+160;
if(log.size!==size){
size=log.size;
for(const p of pages)if(!earned.has(p)&&won(p,log)){
earned.add(p);pending.push(p);
}
}
if(got&&now>=until)got=null;
if(!got&&pending.length){got=pending.shift();until=now+3200;}
if(got||w.trip||w.route>=0)stopTip();
const before=earned.size;
const target=pages.find(p=>p.ids.includes(w.trip?.index)&&!won(p,log));
const next=got||target||[bookmark,page,...pages].find(p=>p&&!won(p,log))||pages[6];
const done=before===7;
goal=got||done?null:next.ids.find(i=>!log.has(i));
if(target&&!got&&target.ids.includes(w.trip.index)&&!log.has(w.trip.index))goal=w.trip.index;
const place=DATA.spots[goal],auto=active();
const metres=place?Math.ceil(auto?w.trip.arc.length-w.trip.at:Math.hypot(w.x-place.loc[0],w.y-place.loc[1])):0;
const s=got||done?'已集印　'+before+' / 7':'集印 · '+next.title+'　'+count(next,log)+'/3';
const t=got?'「'+next.title+'」入帖':done?'七印齐了 · 看手帖':(auto?'暂停':'去')+' '+place.name+'  '+Math.max(1,metres)+'m';
if(s+t===last)return;
last=s+t;
if(page!==next||box.classList.contains('won')!==!!(got||done)){
book.replaceChildren(art(next,0));page=next;
box.classList.toggle('won',!!(got||done));
}
title.textContent=s;line.textContent=t;
if(!box.classList.contains('folded'))book.setAttribute('aria-label','打开集印手帖，已收集'+before+'枚');
go.setAttribute('aria-label',auto?'暂停带路':place?'自动带路到'+place.name:'查看集印手帖');
}
function album(){stopTip();bookmark=page;open();}
book.onclick=()=>box.classList.contains('folded')?fold.click():album();
go.onclick=()=>{
if(goal==null)return album();
checkAt=0;if(active())return pause();
bookmark=page;walk(goal);
};
fold.onclick=()=>{
stopTip();const off=box.classList.toggle('folded');
book.setAttribute('aria-label',off?'展开集印任务':'打开集印手帖');
try{localStorage.setItem('YotsuyaMay.fold',off?'1':'0');}catch{}
};
try{if(localStorage.getItem('YotsuyaMay.fold')==='1')fold.click();}catch{}
return show;
}
return {guide,render,postcard,score,current:()=>bookmark?.id??-1,reopen:i=>{bookmark=pages[i]||null;}};
})();
'use strict';
const WalkFilm=(()=>{
function at(n){
const plan=DATA.cinema;
if(!Number.isInteger(n)||n<1||n>960||!plan||plan.height!==DATA.chart.floor)return null;
const row=plan.chapters.find(k=>n>=k.a&&n<=k.b);
const pose=plan.poses[n-1];
if(!row||!pose)return null;
const [x,y,z,yaw,pitch,focus,px,py]=pose;
return {x,y,z,yaw,pitch,focus,px,py,angle:360/Math.PI*Math.atan(10.125/row.mm),
picture:n,frame:row.first+n-row.a,mm:row.mm,aperture:row.ap,chapter:row.id,stop:row.place,
exitKey:plan.departure[n-1],name:row.title};
}
function locate(hash){
const match=/^#frame=([0-9]{1,3})$/.exec(hash);
return match?at(Number(match[1])):null;
}
function enter(w,v){
if(!v||w.ground(v.px,v.py)===null)return false;
w.stop();w.dist=0;w.tracked=-1;
w.setP(v.px,v.py,1.56,v.yaw,Math.max(-.706,Math.min(.57,v.pitch)),51.);
return w.observe(-1,v);
}
function matches(d,lens){
const v=at(lens.picture);
return !!v&&lens.tracked===-1&&Math.hypot(d.x-v.px,d.y-v.py)<.001;
}
function cue(v){
const tag=DATA.flight, f=v.frame;
const source=f>=877?f-697:f;
const clock=16+(source-(v.stop===10?258:282))/24;
return {clock,flightPhase:tag.first+(f-154)/24-clock,
birdPhase:(f-tag.sparrow.begin)/24-clock};
}
return {at,locate,enter,matches,cue};
})();
'use strict';
const WalkRest=(()=>{
const KEY='YotsuyaMay.v2.last';
const isStop=i=>Number.isInteger(i)&&i>=0&&i<DATA.spots.length;
function pending(w,last){
if(w.route>=0)return {route:w.route,metres:w.dist};
if(w.trip)return w.trip.rejoin||{i:w.trip.index,p:w.trip.arc.at(w.trip.arc.length)};
return last||null;
}
function pose(s,preset,former){
return {yaw:s.yaw,pitch:s.pitch,angle:s.fov,manual:!!s.manualZoom,focus:s.customLens||null,
tracked:s.tracked,preset:preset||0,former:preset===18?(former||null):null};
}
function describe(w,o){
const body=w.viewing?w.saved:w;
const a=pending(w,o.goal);
return {
revision:DATA.chart.floor,where:o.where,x:w.x,y:w.y,eye:w.desiredEye,
at:pose(body,w.viewing?o.before:o.preset,w.viewing?o.prevFormer:o.former),
lens:w.viewing?{...pose(w,o.preset,o.former),...(w.viewing.picture?{picture:w.viewing.picture}:{})}:null,fast:o.fast,quality:o.quality,
goal:!a?null:a.route!==undefined?{route:a.route,metres:a.metres}:{i:a.i,p:a.p},
page:o.page
};
}
function decode(data,w){
const number=(a,lo,hi)=>{if(!Number.isFinite(a)||a<lo||a>hi)throw Error('invalid');return a;};
const grounded=(x,y)=>{number(x,-125,65);number(y,-70,150);if(w.ground(x,y)===null)throw Error('unreachable');};
function view(p){
number(p.yaw,-1e6,1e6);number(p.pitch,-1.56,1.56);number(p.angle,1,149);
if(p.focus){number(p.focus.focus,.12,240.);number(p.focus.aperture,1.,36.);}
if(![0,18,23,35,50,70].includes(p.preset))throw Error('preset');
if(p.former!=null){
const a=p.former;
if(p.preset!==18||![0,23,35,50,70].includes(a.slot)||typeof a.user!=='boolean')throw Error('previous lens');
number(a.angle,1,149);
}
if(p.tracked!==-1){
if(!isStop(p.tracked))throw Error('stop');
const loc=DATA.spots[p.tracked].loc;
if(Math.hypot(data.x-loc[0],data.y-loc[1])>4.902)throw Error('moved');
}
}
try{
if(!data||data.revision!==DATA.chart.floor)return null;
grounded(data.x,data.y);number(data.eye,.18,2.2);view(data.at);
if(data.lens){
view(data.lens);
if(data.lens.picture!=null){if(!WalkFilm.matches(data,data.lens))return null;}
else if(!isStop(data.lens.tracked))return null;
}
if(![0,1,2].includes(data.quality))return null;
if(typeof data.where!=='string'||data.where.length>34)return null;
if(typeof data.fast!=='boolean')return null;
if(!Number.isInteger(data.page)||data.page< -1||data.page>=7)data.page=-1;
const a=data.goal;
if(a){
if(Number.isInteger(a.route)&&a.route>=0&&a.route<w.paths.length){
const p=w.paths[a.route];number(a.metres,0,p.length+.001);
[a.x,a.y]=p.at(a.metres);
a.label=DATA.routes[a.route].name;
}else if(a.route===undefined&&(isStop(a.i)||a.i===-1)){
a.p=DATA.spots[a.i]?.loc||a.p;grounded(a.p[0],a.p[1]);
a.label=DATA.spots[a.i]?.name||'自由落点';
}else data.goal=null;
}
return data;
}catch{return null;}
}
function put(w,opt){
try{
const s=describe(w,opt);if(!decode(JSON.parse(JSON.stringify(s)),w))return false;
const value=JSON.stringify(s);
if(value!==localStorage.getItem(KEY))localStorage.setItem(KEY,value);
return true;
}catch{return false;}
}
function get(w){
try{return decode(JSON.parse(localStorage.getItem(KEY)),w);}
catch{return null;}
}
function restore(w,d,angle){
const a=d.at;
const setup=p=>{
w.tracked=p.tracked;
w.fov=w.angle=p.preset?angle(p.preset):p.angle;
w.yaw=p.yaw;w.pitch=p.pitch;w.manualZoom=p.manual;w.customLens=p.focus;
};
w.stop();w.setP(d.x,d.y,d.eye,a.yaw,a.pitch,a.angle);
setup(a);
if(d.lens){
if(d.lens.picture)w.observe(-1,WalkFilm.at(d.lens.picture));
else w.observe(d.lens.tracked);
setup(d.lens);
}
return d.lens?.preset??a.preset;
}
return {put,get,restore};
})();
const MayPhone=/Android|iPhone|iPad|iPod|Mobile|IEMobile/i.test(navigator.userAgent)||navigator.userAgentData?.mobile||matchMedia('(pointer:coarse)').matches||(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent));
'use strict';
class WalkCadence {
constructor(){this.spent=0;this.clear();}
clear(){
this.pause();
this.until=0;
}
pause(){
this.waiting=null;
this.severe=this.last=this.elapsed=this.slow=this.count=0;
}
busyFrame(now){
if(!Number.isFinite(now))return false;
if(this.waiting===null)this.waiting=now;
return now-this.waiting>=30000;
}
submitted(){
this.spent=0;this.waiting=null;
}
motion(seconds){
const limit=this.severe>=2?.065:.085;
const dt=Math.max(0,Math.min(seconds,limit-this.spent));
this.spent+=dt;
return dt;
}
step(now,active){
this.waiting=null;
if(!active){this.pause();return false;}
if(!this.until)this.until=now+1400;
if(now<this.until)return false;
const dt=now-this.last,first=!this.last;
this.last=now;
if(first)return false;
this.severe=dt>145?this.severe+1:0;
this.count++;
this.elapsed+=Math.min(dt,350);
if(dt>35)this.slow++;
if(this.elapsed<1800&&this.severe<5)return false;
const down=this.elapsed>36*this.count&&this.slow>=Math.max(4,this.count*.22);
this.count=this.elapsed=this.slow=0;
return down;
}
size(quality){if(!MayPhone){
const ratio=Math.max(innerWidth,innerHeight)/Math.max(1,Math.min(innerWidth,innerHeight));
if(quality===0)return [1440,.395];
if(quality===2)return [Math.min(3840,Math.sqrt(8294400*ratio)),1.41];
return [Math.min(2160,Math.sqrt(2624400*ratio)),1];
}
if(quality===2)return [1824,1.01];
if(quality===0)return [824,.12];
return [1440,.68];
}
}
'use strict';
window.ready=false;window.errorMsg='';
(()=>{
const $=id=>document.getElementById(id),{clamp,World,waitFrame}=SugaEngine;
const stage=$('stage'),body=document.body;
const cadence=new WalkCadence();
const debug=location.hash==='#software-check';
const destination=/^#(stop|view)=([0-9]{1,2})$/.exec(location.hash);
const initialStop=destination?Number(destination[2])-1:-1;
const still=location.hash.startsWith('#frame=')?WalkFilm.locate(location.hash):null;
const arriving=!!still||!!DATA.spots[initialStop];
if(arriving||!$('memory'))body.classList.remove('story');
else body.classList.add('story');
const soft=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mobile=()=>WalkFrame.h>WalkFrame.w*1.13;
const sleep=t=>new Promise(resolve=>setTimeout(resolve,t));
const icon=name=>'<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>';
const serial=i=>String(i+1).padStart(2,'0');
const mm=(c,a)=>18./(a*Math.tan(c.angle*Math.PI/360));
let showQuest;
let atlas,router,game,walker,tour,sound=new SoundWalk(),started=false,preSound=false;
let ui='',tab='spots',quality=2,automatic=true,spoken=false,dirty=true,modal=false,opening=false,away=false;
let hiddenSound=false,noteTimer,toastTimer,lastPlace=-1,lastTitle='',clearTimer,dialogFocus;
let lastTick=0,lastDraw=0,clock=2.11,pass=null,prior=null,lastMovement=0,lastKey=0;
let resumeGoal=null,controlMode=matchMedia('(pointer:coarse)').matches?'touch':'keys';
const tactile=()=>controlMode==='touch';
const prompt=(desktop,touch)=>tactile()?touch:desktop;
const backView=()=>prompt('方向键环顾　·　按 V 或迈步返回','拖动环顾　·　点「返回步道」或迈步返回');
document.addEventListener('pointerdown',e=>{
controlMode=e.pointerType==='touch'?'touch':'mouse';body.classList.toggle('fingers',tactile());
},true);
let walkFast=false,centering=false,downTime=new Map(),lensSlot=0,formerLens=null;
let stopover=null,nextRecord=Infinity,saveBlocked=false;
let stick={x:0,y:0},pinch=0,joy=null;
const keys=new Set(),retired=new Set(),taps=new Set(),touches=new Map(),links=[];
function toast(text,ms=2200){
clearTimeout(toastTimer);$('toast').textContent=text;$('toast').classList.add('show');
toastTimer=setTimeout(()=>$('toast').classList.remove('show'),ms);
}
function soundIcon(on){
const label=on?'关闭环境声':'打开环境声',svg=icon(on?'sound':'quiet');
$('arriveSound').setAttribute('aria-label',label);
$('arriveSound').innerHTML=svg+'<span>'+(on?'环境声已开启':'打开环境声')+'</span>';
$('soundButton').innerHTML=svg;$('soundButton').setAttribute('aria-label',label);
for(const k of ['arriveSound','soundButton'])$(k).setAttribute('aria-pressed',String(on));
}
async function setSound(on){
if(sound.busy)return;
try{await sound.set(on);soundIcon(sound.on);}
catch{soundIcon(false);toast('环境声未能启动，可以静音漫游');}
}
$('arriveSound').onclick=()=>{preSound=!preSound;soundIcon(preSound);};
$('soundButton').onclick=()=>setSound(!sound.on);
let painting=null,repaintRequested=false;
function fitAgain(){
if(repaintRequested)return;
repaintRequested=true;
const refresh=()=>{
repaintRequested=false;
if(walker&&(!started||ui)&&!window.errorMsg)redraw();
};
if(painting)painting.then(refresh,refresh);
else requestAnimationFrame(refresh);
}
let revealTimer=0,checkTimer=0;
function stopProgress(){
clearTimeout(revealTimer);clearInterval(checkTimer);
$('reveal').hidden=true;
}
function streetsReady(done,total){
const hint=$('reveal');
if(done===null||window.errorMsg){stopProgress();return;}
if(!done&&started){
revealTimer=setTimeout(()=>{if(!window.errorMsg)hint.hidden=false;},460);
}
clearInterval(checkTimer);
if(done<total){
let waited=0,last=performance.now();
checkTimer=setInterval(()=>{
const now=performance.now();
waited=!document.hidden&&now-last<5800?waited+now-last:0;last=now;
if(waited>30000)interruptView(Error('街区数据载入超时'));
},3500);
}
if(!window.ready){
const n=.78+.21*done/total;
$('progress').style.transform='scaleX('+n+')';
$('status').textContent='正在载入眼前的街景　'+Math.floor(100*n)+'%';
}
if(started)hint.textContent='正在载入街景　'+Math.floor(100*done/total)+'%';
}
function paint(fn){
const job=(painting||Promise.resolve()).then(fn);
const fence=job.finally(()=>{if(painting===fence)painting=null;});
painting=fence;
return fence;
}
async function redraw(){
if(!game||!walker||window.errorMsg)return false;
try{
if(game.pages)return await paint(renderView);
return await renderView();
}catch(e){interruptView(e);return false;}
}
async function renderView(){
if(window.errorMsg)return false;
const ratio=WalkFrame.w/WalkFrame.h;
const [longSide,clarity]=cadence.size(quality);
const cap=Math.min(devicePixelRatio||1,longSide/Math.max(WalkFrame.w,WalkFrame.h));
const w=Math.max(160,Math.round(cap*WalkFrame.w)),h=Math.max(120,Math.round(cap*WalkFrame.h));
const cam=walker.camera(mobile()),gl=game.gl;
game.quality=clarity;dirty=false;
if(prior)gl.deleteSync(prior);prior=pass;pass=null;
if(game.pages)await game.pages.present(cam,clock,w,h);
else{game.resize(w,h);game.draw(cam,clock);MayPulse.record(game);}
if(!debug){
pass=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
if(!pass)throw Error('无法确认画面绘制状态');
gl.flush();
}
cadence.submitted();
$('mm').textContent=String(Math.round(mm(cam,Math.max(1,ratio))));
return true;
}
function note(i=walker.viewing?.picture?walker.viewing.stop:(walker.tracked>=0?walker.tracked:walker.nearest().index),duration=7100){
if(i<0)return;
clearTimeout(noteTimer);
const line=DATA.spots[i].note;
$('noteCopy').textContent=walker.viewing?line.replace('点「换机位」，能','从这里能').replace('点「换机位」走近看，','靠近看，').replace('点「换机位」，',''):line;
$('shortNote').classList.add('open');
const n=walker.dist;
noteTimer=setTimeout(()=>$('shortNote').classList.remove('open'),duration);
}
function activate(){
if(!started)return;
clearTimeout(clearTimer);
clearTimer=setTimeout(()=>body.classList.add('active'),3200);
lastMovement=performance.now();
if(spoken){$('shortNote').classList.remove('open');spoken=false;}
}
function tell(){
const near=walker.nearest(),i=near.index;let title,code;
if(walker.viewing?.picture){
const k=walker.viewing;title=k.name;code='FRAME　'+String(k.picture).padStart(3,'0');
}else if(near.distance<(i<6?1.38:3.65)||walker.tracked>=0){
const p=DATA.spots[walker.tracked>=0?walker.tracked:i];title=p.name;code=p.en;
}else if(walker.y>18.){
title='若叶町';code='WAKABA';
}else if(walker.x< -38. && walker.y> -6.7){
title='女坂';code='ONNAZAKA';
}else if(walker.x< -39.){
title='须贺神社';code='SUGA JINJA';
}else if(walker.y< -1.83){
title='树荫下的参道';code='SANDO';
}else{
title='男坂';code='OTOKOZAKA';
}
if(lastTitle!==title||$('placeEn').textContent!==code){
$('placeName').textContent=title;$('placeEn').textContent=code;lastTitle=title;
}
lastPlace=i;
const trip=walker.trip,auto=walker.route>=0||!!trip,here=!!walker.viewing;
atlas.paused=auto?null:resumeGoal;
if(started&&near.distance<1.31&&i>=0)atlas.stamp(i);
if(started&&!ui&&!body.classList.contains('clean')){atlas.update();showQuest?.();}
const held=keys.has('ShiftLeft')||keys.has('ShiftRight');
$('pace').classList.toggle('held',held);
$('pace').setAttribute('aria-pressed',String(walkFast));
if($('wide').getAttribute('aria-pressed')!==String(inWide())){
$('wide').setAttribute('aria-pressed',String(inWide()));
$('wide').innerHTML=inWide()?icon('narrow'):'18';
$('wide').setAttribute('aria-label',inWide()?'返回原焦距':'切换 18 毫米超广角');
}
const control=$('look');
$('focal').hidden=!walker.customLens;
if(walker.customLens)$('focal').textContent=metres(walker.customLens.focus);
control.hidden=auto||(!here&&walker.tracked<0&&near.distance>4.85);
if(here!==(control.getAttribute('aria-pressed')==='true')){
control.setAttribute('aria-pressed',String(here));
control.querySelector('span').textContent=here?'返回步道':'换机位';
$('controls').classList.toggle('inspect',here);
}
const navLabel=auto?'停下':resumeGoal?'继续走':'跟着走';
if(navLabel!==$('stroll').dataset.label){
$('stroll').dataset.label=navLabel;
$('stroll').title=resumeGoal&&!auto?'继续前往「'+resumeGoal.label+'」':navLabel;
$('stroll').classList.toggle('playing',auto);
$('stroll').innerHTML=icon(auto?'stop':resumeGoal?'resume':'route')+'<span>'+navLabel+'</span>';
}
const span=$('lower').querySelector('span'),action=walker.lowered?'站起':'蹲下';
if(span.textContent!==action)span.textContent=action;
const fraction=trip?trip.at/Math.max(.001,trip.arc.length):auto?walker.dist/walker.paths[walker.route].length:0;
$('autoProgress').style.transform='scaleX('+fraction+')';
}
function stopInput(){
atlas?.cancelPointers?.();
for(const k of keys)retired.add(k);
keys.clear();taps.clear();downTime.clear();touches.clear();stick.x=stick.y=0;joy=null;pinch=0;
$('joystick').style.display='none';$('stick').style.transform='none';
if(walker)walker.lookX=walker.lookY=walker.wishX=walker.wishY=0;
centering=false;
}
const has=(...v)=>v.some(k=>keys.has(k))?1:0;
function stepControl(dt){
if(dt<=0)return 0;
const kx=has('ArrowRight','KeyE','KeyL')-has('ArrowLeft','KeyQ','KeyJ'),
ky=has('ArrowUp','KeyI')-has('ArrowDown','KeyK');
const x=stick.x+has('KeyD')-has('KeyA'),y=stick.y+has('KeyW')-has('KeyS');
if(ky)centering=false;
const peek=walker.viewing;
const fast=walkFast||!!has('ShiftLeft','ShiftRight');
const n=Math.max(1,Math.ceil(dt/.026)),step=dt/n;
for(const k of downTime.keys())downTime.set(k,downTime.get(k)+dt);
let dist=0;
for(let i=0;i<n;i++){
walker.keysLook(kx,ky,step);
if(centering){
const delta=-walker.pitch*(1-Math.exp(-step*8.6));
walker.turn(0,clamp(delta,-2.181*step,2.181*step));
if(Math.abs(walker.pitch)<.0007){walker.pitch=0;centering=false;}
}
if((walker.trip||walker.route>=0)&&Math.hypot(x,y)>.022)rememberGoal();
const hfov=2*Math.atan(Math.tan(walker.camera(mobile()).angle*Math.PI/360)*WalkFrame.w/WalkFrame.h);
dist+=tour.step(walker,step,{x,y,fast,hfov},soft);
}
if(peek&&!walker.viewing)restoreLens();
if(walker.arrival){
const a=walker.arrival;walker.arrival=null;
if(a.finish){toast('抵达终点，可以自由走动');activate();return dist;}
if(a.rejoin){joinWalk(a.rejoin);return dist;}
if(a.index>=0)atlas.stamp(a.index);
toast(a.failed?'路口无法通过，已就近停下':a.index>=0?'抵达「'+a.label+'」　·　'+prompt('按 V 换机位','点「换机位」'):'抵达标记处',2270);
activate();
}
return dist;
}
function hasMotion(){
return !!walker.trip||walker.route>=0||keys.size>0||taps.size>0||touches.size>0||centering||
!!walker.lookX||!!walker.lookY||Math.abs(walker.wishX)+Math.abs(walker.wishY)>.003;
}
function advanceTo(now){
if(!lastTick){lastTick=now;return 0;}
if(now<=lastTick)return 0;
const elapsed=Math.min((now-lastTick)*.001,.235);
lastTick=now;
const moving=hasMotion();
const dt=moving?cadence.motion(elapsed):elapsed;
if(!dt)return 0;
if(moving)dirty=true;
clock+=dt;
let dist=0,first=0;
if(taps.size){
first=Math.min(.022,dt);
for(const key of taps)keys.add(key);
dist=stepControl(first);
for(const key of taps)keys.delete(key);
taps.clear();
}
dist+=stepControl(dt-first);
sound.update(walker,dist);
return dist;
}
function syncKey(e){
if(debug||ui||modal||!started||document.hidden||away||painting)return;
const p=performance.now(),t=e.timeStamp;
advanceTo(t>0&&t<p+12?t:p);
}
function saveStop(now=performance.now(),force=false){
if(!started||saveBlocked||!atlas||!walker||!lastTitle||(!force&&now<nextRecord))return;
nextRecord=now+4250;
const ok=WalkRest.put(walker,{goal:resumeGoal,where:lastTitle,fast:walkFast,quality,
preset:lensSlot,before:lensCache?.lensSlot||0,page:SampoBook.current(),
former:formerLens,prevFormer:lensCache?.formerLens});
if(!ok){try{localStorage.getItem('YotsuyaMay.v2.last');}catch{saveBlocked=true;}}
return ok;
}
function tick(now){
if(!started||debug)return;
requestAnimationFrame(tick);if(document.hidden||away){lastTick=0;return;}
if(ui||modal){lastTick=now;cadence.pause();return;}
if(painting){lastTick=now;return;}
const dist=advanceTo(now);
saveStop(now);
const moving=hasMotion()||dist>.0005;
const live=moving||performance.now()-lastMovement<2100||Math.abs(walker.eye-walker.desiredEye)>.001;
const nearWing=(walker.viewing&&walker.tracked===3)||walker.tracked===16||walker.viewing?.stop===3;
const delay=quality===0?29.5:14.4;
if(!live&&soft&&!dirty){cadence.pause();return;}
if(now-lastDraw<delay)return;
if(prior){
const g=game.gl;
let state;
try{state=g.clientWaitSync(prior,0,0);}
catch(e){interruptView(e);return;}
if(state===g.TIMEOUT_EXPIRED){
if(cadence.busyFrame(now))interruptView(Error('等待画面绘制超时'));
return;
}
if(state===g.WAIT_FAILED){interruptView(Error('无法确认画面绘制状态'));return;}
}
if(cadence.step(now,automatic&&quality>0&&delay<=32&&grades.hidden)){
chooseGrade(quality-1,true);
}
lastDraw=now;tell();redraw();
}
function enter(){
if(!window.ready||started)return;
MayArchive.stats.step=Math.round(performance.now());
tour.cancel();tour.begin();
$('lay').hidden=WalkFrame.w>=WalkFrame.h;
started=true;nextRecord=performance.now()+4250;body.classList.remove('arrival');
const finishCover=()=>{
if(!started)return;
body.classList.add('inWorld');$('memory')?.remove();
$('home').setAttribute('inert','');
};
if(soft)finishCover();else setTimeout(finishCover,840);
if(preSound)setSound(true);
tell();atlas.update(true);stage.focus();activate();
if(still){
const move={W:'W 迈步',S:'S 后退',A:'A 向左移',D:'D 向右移'}[still.exitKey];
const hand={W:'向前',S:'向后',A:'向左',D:'向右'}[still.exitKey];
const line=prompt('方向键环顾　·　'+move,'拖动环顾　·　左手'+hand+'推');
const right=still.stop===5&&still.picture>=341;
const left=still.stop===6&&still.picture>=480;
const hint=mobile()&&(right||left)?right?'向右看鲤鱼旗':'向左看木牌':null;
toast((hint||line)+'　·　'+(hint?prompt(move,'左手'+hand+'推'):prompt('V 返回步道','也可点「返回步道」')),3950);
}else if(arriving){
note(initialStop,5600);spoken=true;
if(walker.viewing)toast(backView(),2400);
}
if(tactile()&&!arriving)toast('左手拖动行走　·　右手拖动环顾',3200);
if(!debug)requestAnimationFrame(tick);
}
$('enter').onclick=enter;
let requestedWide=false,rotateTimer=0;
function dropWide(){
clearTimeout(rotateTimer);
if(requestedWide){try{screen.orientation?.unlock?.();}catch{}}
requestedWide=false;body.classList.remove('locked');
}
function manualWide(){
if(!started||window.errorMsg||WalkFrame.w>=WalkFrame.h)return;
turnView(1);
toast('请横放手机，方向相反可点「翻转」',3600);
}
function screenLabel(){
const active=!!document.fullscreenElement;
if(!active)dropWide();
const label=active?'退出全屏':'全屏',button=$('screenButton');
button.title=label+' F';button.setAttribute('aria-label',label);
button.innerHTML=icon(active?'narrow':'expand');
body.classList.toggle('locked',active);
}
document.addEventListener('fullscreenchange',screenLabel);
function turnView(t){
stopInput();atlas?.cancelPointers?.();WalkFrame.set(t);fitScreen();
}
$('reverse').onclick=()=>turnView(-WalkFrame.turn);
$('upright').onclick=()=>{
dropWide();turnView(0);
if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
};
$('lay').onclick=()=>{close();manualWide();};
$('rotateWalk').onclick=async()=>{
if(!window.ready||started)return;
MayArchive.stats.step=Math.round(performance.now());
tour.cancel();tour.begin();
enter();
if(WalkFrame.w>=WalkFrame.h)return;
if(/MicroMessenger/i.test(navigator.userAgent)||!document.fullscreenEnabled||typeof screen.orientation?.lock!=='function')return manualWide();
try{
requestedWide=true;
rotateTimer=setTimeout(manualWide,1800);
if(!document.fullscreenElement)await document.documentElement.requestFullscreen();
if(!requestedWide||!document.fullscreenElement)return manualWide();
await screen.orientation.lock('landscape');
if(!requestedWide||!document.fullscreenElement){
try{screen.orientation.unlock();}catch{}
return;
}
screenLabel();
if(WalkFrame.w>=WalkFrame.h)clearTimeout(rotateTimer);
}catch{
clearTimeout(rotateTimer);requestedWide=false;manualWide();
}
};
function showStop(){
if(arriving)return;
stopover=WalkRest.get(walker);
if(!stopover)return;
$('again').hidden=false;
$('again').querySelector('b').textContent=stopover.where;
}
async function recover(){
if(started||!window.ready||!stopover)return;
const ds=stopover;
if(!(await tour.target(ds.x,ds.y)))return;
if(started)return;
lensSlot=WalkRest.restore(walker,ds,lensAngle);reframe();
if(walker.viewing?.picture)cueFilm(walker.viewing);
formerLens=(ds.lens||ds.at).former||null;
lensCache=ds.lens?{lensSlot:ds.at.preset,formerLens:ds.at.former||null}:null;
walkFast=ds.fast;resumeGoal=ds.goal;
SampoBook.reopen(ds.page);
game.lastEye=null;dirty=true;enter();
if(!debug&&!(await redraw()))return;
if(ds.goal)toast('已回到上次的位置　·　'+prompt('按空格继续','点「继续走」恢复行程'),3020);
else if(walker.viewing)toast(backView(),2870);
}
$('again').onclick=recover;
$('where').onclick=()=>{if($('shortNote').classList.contains('open'))$('shortNote').classList.remove('open');else{note();spoken=true;}};
function changePane(next){
closeGrades();
if(next===ui)return;
tour?.cancel();
if(!ui)dialogFocus=document.activeElement;
if(next){clearTimeout(toastTimer);$('toast').classList.remove('show');}
if(ui){
$(ui).classList.remove('open');$(ui).setAttribute('aria-hidden','true');
}
ui=next;setOptics(false);atlas.onMap=ui==='atlas';
body.classList.toggle('hasPane',!!ui);body.classList.remove('clean');
stopInput();
if(ui){
$(ui).classList.add('open');$(ui).setAttribute('aria-hidden','false');
$(ui).querySelector('.close').focus({preventScroll:true});
if(ui==='atlas'){atlas.pinHold=-1;atlas.reopen();showTab(tab);}
}else{
if(dialogFocus?.focus)dialogFocus.focus({preventScroll:true});else stage.focus();
dirty=true;atlas.update(true);activate();
}
}
const close=()=>changePane('');
$('fog').onclick=close;document.querySelectorAll('.close').forEach(b=>b.onclick=close);
$('helpButton').onclick=()=>changePane('help');
function toggleMap(){
if(ui==='atlas')close();
else{tab='spots';changePane('atlas');}
}
$('mapButton').onclick=toggleMap;
async function fade(fn){
if(opening)return;
opening=true;
try{
if(ui)close();
stopInput();setOptics(false);
$('exposure').className='black';modal=true;
game.lastEye=null;
if(!debug&&!soft)await sleep(177);
if(!started||window.errorMsg)return;
fn();tell();
if(!debug){
if(!(await redraw()))return;
await waitFrame();await waitFrame();
}
}catch(e){interruptView(e);}
finally{
$('exposure').className='';modal=false;opening=false;
activate();
}
}
async function visit(i,story=true){
if(!Number.isInteger(i)||!DATA.spots[i])return;
if(!(await tour.target(...DATA.spots[i].loc)))return;
return fade(()=>{walker.jump(i);resumeGoal=null;resetLens();}).then(()=>{
if(story){note(i,6200);spoken=true;}
});
}
async function playRoute(i){
if(!DATA.routes[i]||!(await tour.target(...DATA.routes[i].path[0])))return;
return fade(()=>{
if(walker.viewing){walker.resume();restoreLens();}
const previous=walker.manualZoom?walker.fov:0;
walker.enterPath(i);resumeGoal=null;
if(previous){walker.manualZoom=true;walker.angle=walker.fov=previous;}
else resetLens();
}).then(()=>toast(DATA.routes[i].name+'　·　'+prompt('方向键环顾，空格暂停','拖动环顾，点「停下」暂停'),3050));
}
function rememberGoal(){
const trip=walker?.trip;
if(trip)resumeGoal=trip.rejoin||{i:trip.index,label:trip.label,p:trip.arc.at(trip.arc.length)};
else if(walker?.route>=0)resumeGoal={route:walker.route,metres:walker.dist,x:walker.x,y:walker.y,label:DATA.routes[walker.route].name};
}
function joinWalk(a){
walker.stop();walker.route=a.route;walker.dist=a.metres;walker.glance=0;walker.readyToTurn=1;resumeGoal=null;
walker.lowered=false;walker.desiredEye=1.563;walker.customLens=null;
stopInput();stage.focus({preventScroll:true});tell();activate();atlas.update(true);
toast('继续「'+a.label+'」',1240);
}
function stroll(){
if(walker.route>=0||walker.trip){
rememberGoal();walker.stop();stopInput();tell();activate();atlas.update(true);
stage.focus({preventScroll:true});
if(resumeGoal)toast('已暂停　·　'+prompt('空格继续，Esc 结束','点「继续走」恢复行程'),1770);
}else if(resumeGoal){
const a=resumeGoal;
if(a.route!==undefined){
if(walker.viewing){walker.resume();restoreLens();}
if(Math.hypot(walker.x-a.x,walker.y-a.y)<.004){joinWalk(a);return;}
const to=walker.reentry(a);
travel(-1,[to.x,to.y],'原来的步道');
if(walker.trip)walker.trip.rejoin=to;
}else travel(a.i,a.p);
}else{tab='routes';changePane('atlas');}
}
function viewAngle(){
if(walker.viewing?.picture)return lensAngle(walker.viewing.mm);
const a=walker.viewing?.angle;
if(!a||!mobile())return a;
const gate=({4:.666,10:.705,11:.655,16:.70})[walker.tracked]||.613;
const k=clamp(gate*WalkFrame.h/WalkFrame.w,1.,1.51);
return Math.min(100/1.29,Math.atan(Math.tan(a*1.29*Math.PI/360)*k)*360/Math.PI/1.29);
}
function reframe(opening=false){
if(!walker.viewing||walker.manualZoom)return;
walker.angle=walker.fov=viewAngle();
if(!opening||!mobile()||walker.viewing.picture)return;
const nudge=({2:[.051,-.003],4:[.024,.006],6:[.025,.013],9:[.024,-.014],
10:[.049,-.055],11:[.098,0.],12:[-.05,0.],13:[-.035,.025],
16:[.022,.006],18:[-.061,.01]})[walker.tracked];
if(nudge){
const amount=clamp((.756-WalkFrame.w/WalkFrame.h)/.26,0.,1.);
walker.turn(nudge[0]*amount,nudge[1]*amount);
}
}
async function look(){
if(modal||ui||walker.route>=0||walker.trip)return;
if(walker.viewing){return fade(()=>{walker.resume();restoreLens();});}
const here=walker.nearest();
if(walker.tracked<0&&here.distance>4.85){toast('靠近地图上的停留点，就能换机位');return;}
const i=walker.tracked>=0?walker.tracked:here.index;
if(!(await tour.target(...DATA.spots[i].loc))||modal||ui||walker.trip||walker.route>=0)return;
return fade(()=>{
if(i===3)game.flightPhase=(debug?3.41:2.096)-clock;
if(i===16)game.birdPhase=(debug?3.16:.59)-clock;
if(walker.observe(i)){reframe(true);atlas.stamp(i);lensCache={lensSlot,formerLens};resetLens();}
}).then(()=>toast(backView(),2120));
}
$('look').onclick=look;
$('stroll').onclick=stroll;
$('lower').onclick=()=>{rememberGoal();walker.lower();activate();tell();};
$('pace').onclick=()=>{walkFast=!walkFast;activate();tell();toast(walkFast?prompt('快步走　·　再按 R 恢复','快步走　·　再点一次恢复'):'恢复散步',1250);};
const fit=()=>Math.max(1,WalkFrame.w/WalkFrame.h);
const lensAngle=n=>360/Math.PI*Math.atan(18/(n*fit()))/(mobile()?1.29:1);
const inWide=()=>Math.abs(walker.fov-lensAngle(18))<.01;
let lensCache=null;
function restoreLens(){
lensSlot=lensCache?.lensSlot||0;
formerLens=lensCache?.formerLens||null;lensCache=null;
if(lensSlot)walker.fov=lensAngle(lensSlot);
}
function resetLens(){lensSlot=0;formerLens=null;}
function setOptics(open){
const returnFocus=!open&&$('optics').contains(document.activeElement);
$('optics').hidden=!open;$('lens').setAttribute('aria-expanded',String(open));
if(returnFocus)(body.classList.contains('clean')?stage:$('lens')).focus({preventScroll:true});
if(open){
for(const code of [...leftKeys,...rightKeys,...upKeys,...downKeys]){
if(keys.delete(code))retired.add(code);
taps.delete(code);downTime.delete(code);
}
walker.lookX=walker.lookY=0;centering=false;
clearTimeout(toastTimer);$('toast').classList.remove('show');
for(const b of document.querySelectorAll('[data-mm]')){
const value=Number(b.dataset.mm);
b.setAttribute('aria-pressed',String(value>0&&Math.abs(walker.fov-lensAngle(value))<.01));
}
if(!tactile())($('optics').querySelector('[aria-pressed="true"]')||$('optics').querySelector('button')).focus({preventScroll:true});
}
}
function preset(value){
if(walker.trip)walker.trip.travelAngle=0;
if(value===18&&!inWide())formerLens={slot:lensSlot,angle:walker.fov,user:walker.manualZoom};
lensSlot=value;
const normal=viewAngle()??(walker.tracked>=0?DATA.spots[walker.tracked].angle:52);
walker.fov=value?lensAngle(value):normal;
walker.manualZoom=value>0;
activate();setOptics(false);stage.focus({preventScroll:true});dirty=true;tell();
}
function widen(){
if(walker.trip)walker.trip.travelAngle=0;
if(!inWide())return preset(18);
if(!formerLens)return preset(23);
lensSlot=formerLens.slot;
walker.fov=lensSlot?lensAngle(lensSlot):
(!formerLens.user&&walker.viewing?viewAngle():formerLens.angle);
walker.manualZoom=formerLens.user;formerLens=null;
activate();setOptics(false);stage.focus({preventScroll:true});dirty=true;tell();
}
function zoom(delta){if(!Number.isFinite(delta)||Math.abs(delta)<.00001)return;walker.zoom(delta);resetLens();setOptics(false);activate();dirty=true;}
$('lens').onclick=()=>setOptics($('optics').hidden);
$('wide').onclick=widen;
for(const b of document.querySelectorAll('[data-mm]'))b.onclick=()=>preset(Number(b.dataset.mm));
const metres=n=>n>200?'∞':(n>=20?Math.round(n):n<3?n.toFixed(2):n.toFixed(1))+' m';
let focusTimer=0;
function focusAt(x,y){
if(painting)return;
if(!started||!walker||modal||ui||walker.route>=0||walker.trip)return;
let depth;
try{depth=game.distanceAt(x,y);}
catch(e){interruptView(e);return;}
if(depth===null)return;
walker.customLens={focus:depth,aperture:walker.viewing?.aperture||3.5};
const target=$('loupe');
target.style.left=(x*100)+'%';target.style.top=(y*100)+'%';
target.querySelector('span').textContent=metres(depth);
target.classList.add('show');clearTimeout(focusTimer);
focusTimer=setTimeout(()=>target.classList.remove('show'),845);
activate();tell();dirty=true;
return depth;
}
function restoreFocus(){
if(!walker.customLens){focusAt(.5,.5);return;}
walker.customLens=null;
$('loupe').classList.remove('show');activate();tell();dirty=true;
toast(walker.viewing?'已恢复机位焦点':'已恢复自由视线',1290);
}
$('focal').onclick=restoreFocus;
function toggleView(){setOptics(false);body.classList.toggle('clean');atlas.update(true);if(body.classList.contains('clean'))toast(prompt('按 H 恢复界面','点右下角眼睛恢复界面'),1530);else{$('toast').classList.remove('show');activate();}}
$('hide').onclick=toggleView;$('unhide').onclick=toggleView;
function highlightChoice(i){
document.querySelectorAll('#choices .albumEntry').forEach(b=>b.classList.toggle('over',Number(b.dataset.stop)===i));
document.querySelectorAll('#choices .spotItem').forEach((b,k)=>b.classList.toggle('over',i===k));
}
function travel(i,xy,special=''){
if(!started||modal)return;
const dest=DATA.spots[i],p=dest?dest.loc:xy;
if(!p){toast('请选择地图标记或浅色步道');return;}
const path=router.solve(walker.x,walker.y,...p);
if(!path){toast('这里走不到，试试附近的浅色步道');return;}
const label=dest?dest.name:special||'自由落点';
const peek=walker.viewing;
if(!walker.beginWalk(path,i,label,lensAngle(21))){toast('暂时无法从这里出发');return;}
tour.cancel();tour.prefer(tour.require(...p));
if(peek)restoreLens();
if(walker.manualZoom&&walker.fov<lensAngle(32)&&walker.trip.arc.length>1.7)walker.trip.travelAngle=lensAngle(28);
resumeGoal=null;
if(ui)close();
setOptics(false);stopInput();stage.focus({preventScroll:true});
activate();tell();atlas.update(true);dirty=true;
if(walker.trip.arc.length>.93)toast('步行前往「'+label+'」　·　'+prompt('按空格停下','点「停下」暂停'),1850);
}
function showTab(name){
tab=name;atlas.mode=tab;atlas.pinHold=-1;
const isSpot=tab==='spots';
$('tabs').querySelectorAll('button').forEach(b=>{
b.classList.toggle('selected',b.dataset.tab===tab);
b.setAttribute('aria-pressed',String(b.dataset.tab===tab));
});
$('placeTally').textContent='足迹　'+atlas.visited.size+' / '+DATA.spots.length;
$('placeTally').nextElementSibling.textContent=isSpot?'点编号步行前往　·　点「直达」立即切换':'选择路线后，从路线起点出发';
const list=$('choices');list.replaceChildren();
if(tab==='album'){
$('placeTally').textContent='集印　'+SampoBook.score(atlas.visited)+' / 7';
$('placeTally').nextElementSibling.textContent=prompt('按 P 拍照，保存集印明信片','合上手帖，点相机存明信片');
SampoBook.render(list,atlas,travel);
return;
}
DATA[name].forEach((s,i)=>{
const b=document.createElement('button');b.className='choice';
const location=isSpot&&i===lastPlace&&walker.nearest().distance<.68;
const paused=resumeGoal&&(isSpot?i===resumeGoal.i:i===resumeGoal.route);
const current=paused||(isSpot?(walker.trip?i===walker.trip.index:location):i===walker.route);
b.classList.toggle('here',current);
const d=isSpot?Math.hypot(s.loc[0]-walker.x,s.loc[1]-walker.y):s.length;
b.innerHTML='<b>'+serial(i)+'</b><span>'+s.name+'</span><small title="'+(isSpot?'步行距离':'步行长度')+'">'+Math.round(d)+' m</small>'+icon(paused?'stop':'next');
if(paused){
b.dataset.waiting='1';b.title='已暂停「'+s.name+'」';b.setAttribute('aria-label',s.name+'，已暂停，'+(isSpot?'步行前往':'从起点出发'));
}
if(isSpot)b.querySelector('small').textContent=location?'在此':'…';
b.onclick=()=>isSpot?travel(i):playRoute(i);
const over=()=>atlas.highlight(i,!isSpot);
b.onfocus=over;
if(isSpot){
const item=document.createElement('div');item.className='spotItem';
item.classList.toggle('found',atlas.visited.has(i));
const jump=document.createElement('button');jump.className='jump';jump.textContent='直达';
jump.setAttribute('aria-label','直达'+s.name);jump.onclick=()=>visit(i);jump.onfocus=over;
item.append(b,jump);list.append(item);
}else list.append(b);
list.lastChild.onpointerenter=over;
list.lastChild.onpointerleave=()=>atlas.highlight(-1);
});
list.scrollTop=0;atlas.highlight(-1);
if(isSpot){
const q=Array.from(list.querySelectorAll('.choice small'));
let j=0;
const loop=()=>{
if(ui!=='atlas'||tab!=='spots'||!q[0]?.isConnected)return;
const before=performance.now();
while(j<q.length){
if(q[j].textContent!=='在此'){
const d=atlas.previewRoute(j);
q[j].textContent=d?Math.ceil(d.length)+' m':'绕行';
}
j++;if(performance.now()-before>6)break;
}
if(j<q.length)requestAnimationFrame(loop);else atlas.refresh();
};
requestAnimationFrame(loop);
}
}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>showTab(b.dataset.tab));
const grade=$('grade'),grades=$('grades'),names=['省电','标准','精细'];
function closeGrades(){
$('bar').classList.remove('picking');grades.hidden=true;grade.setAttribute('aria-expanded','false');
}
function chooseGrade(value,down=false){
automatic=down||value===3;
quality=Math.min(value,2);
const name=names[quality];
cadence.clear();dirty=true;
if(down)cadence.until=performance.now()+2600;
$('gradeName').textContent=name;
grade.setAttribute('aria-label','画质，'+(automatic?'自动':'手动')+'，'+name);
document.querySelectorAll('[data-quality]').forEach(b=>{
const on=+b.dataset.quality===(automatic?3:quality);
b.classList.toggle('chosen',on);b.setAttribute('aria-pressed',String(on));
});
if(!grades.hidden){closeGrades();stage.focus({preventScroll:true});}
toast(down?'检测到卡顿，画质已自动降为「'+name+'」':automatic?'已开启自动调节，从精细开始':'本次已锁定「'+name+'」画质',down?3400:2000);
}
grade.onclick=()=>{
if(!grades.hidden){closeGrades();return;}
setOptics(false);stopInput();cadence.pause();
$('bar').classList.add('picking');grades.hidden=false;grade.setAttribute('aria-expanded','true');
grades.querySelector('[aria-pressed=true]').focus({preventScroll:true});
};
document.querySelectorAll('[data-quality]').forEach(b=>b.onclick=()=>chooseGrade(+b.dataset.quality));
document.addEventListener('pointerdown',e=>{
if(!grades.hidden&&!grade.contains(e.target)&&!grades.contains(e.target))closeGrades();
},true);
async function full(){
try{
if(document.fullscreenElement)await document.exitFullscreen();
else await document.documentElement.requestFullscreen();
}catch{toast('可以用浏览器菜单切换全屏');}
}
$('screenButton').onclick=full;
if(!document.fullscreenEnabled)$('screenButton').style.display='none';
function exportLink(el,blob,filename){
const link=URL.createObjectURL(blob);links.push(link);el.href=link;el.download=filename;
return link;
}
async function photograph(){
if(modal||ui||!started)return;
modal=true;stopInput();
try{
const pose=walker.camera(mobile()),ratio=WalkFrame.w/WalkFrame.h;
const h=Math.round(MayPhone?Math.min(1800,2150/ratio):Math.min(Math.max(1800,stage.height),Math.max(2150,stage.width)/ratio)),w=Math.round(h*ratio);
if(!debug){
try{
if(game.pages){
await paint(()=>{
game.quality=quality>0?1.:.03;
return game.pages.present(pose,clock,w,h);
});
}else{game.quality=quality>0?1.:.03;game.resize(w,h);game.draw(pose,clock);}
}
catch(e){interruptView(e);return;}
}else if(!(await redraw()))return;
const blob=await new Promise(ok=>stage.toBlob(ok,'image/png'));
if(!started||window.errorMsg)return;
if(!blob)throw Error('照片导出失败');
while(links.length)URL.revokeObjectURL(links.pop());
const name='四谷 · '+lastTitle;
const pic=exportLink($('take'),blob,name+'.png');$('still').src=pic;
const [W,H]=game.size, lens=mm(pose,W/H);
const payload={format:'SugaWalk.Camera.1',scene:'四谷 · 五月晴',title:lastTitle,units:'m',eye:[pose.x,pose.y,pose.z],yaw_rad:pose.yaw,
pitch_rad:pose.pitch,filmback_mm:36,lens_mm:lens,aspect:W/H,frame:walker.viewing?.frame||290};
if(walker.viewing&&walker.tracked===3&&game.perchFrame)payload.frame=game.perchFrame;
const perch=DATA.flight.sparrow?.origin;
if(!walker.viewing?.picture&&perch&&game.birdFrame&&Math.hypot(pose.x-perch[0],pose.y-perch[1],pose.z-perch[2])<4.5)payload.frame=game.birdFrame;
if(pose.focus>0)payload.focus={metres:pose.focus,aperture:pose.aperture};
exportLink($('pose'),new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),name+' · 机位.json');
$('caption').innerHTML='<span>'+lastTitle+'</span><span>'+W+' × '+H+'　/　'+mm(pose,Math.max(1,ratio)).toFixed(1)+' mm</span>';
const card=$('card');
const focal=mm(pose,Math.max(1,ratio)),log=new Set(atlas.visited),title=lastTitle;
async function printCard(){
card.hidden=false;card.textContent='制卡中…';card.removeAttribute('href');
card.setAttribute('aria-disabled','true');card.onclick=null;
let image;
try{image=await SampoBook.postcard(blob,title,log,focal);}catch{}
if($('still').src!==pic)return;
card.removeAttribute('aria-disabled');
if(image){
exportLink(card,image,name+' · 手帖明信片.png');card.textContent='存明信片';
}else{
card.textContent='重试制卡';card.href='#retry';
card.onclick=e=>{e.preventDefault();printCard();};
}
}
printCard();
changePane('photo');
return payload;
}catch{toast('拍照没有完成，请先尝试省电画质');}
finally{modal=false;dirty=true;}
}
$('snapButton').onclick=photograph;
function distance(){
const a=[...touches.values()].filter(p=>!p.left);
return a.length===2?Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y):0;
}
stage.addEventListener('pointerdown',e=>{
if(!started||ui||modal)return;
syncKey(e);
try{stage.setPointerCapture(e.pointerId);}catch{}
setOptics(false);centering=false;activate();
const [px,py]=WalkFrame.xy(e);
const left=e.pointerType!=='mouse'&&px<WalkFrame.w*.456&&joy===null;
const pointer={x:px,y:py,x0:px,y0:py,left};
touches.set(e.pointerId,pointer);
if(left){
joy=e.pointerId;
Object.assign($('joystick').style,{left:px+'px',top:py+'px',display:'block'});
}
pinch=distance();
if(touches.size>=2)touches.forEach(t=>t.moved=true);
});
stage.addEventListener('pointermove',e=>{
const touch=touches.get(e.pointerId);
if(!touch||ui||modal||!started)return;
const [px,py]=WalkFrame.xy(e);
if(joy===e.pointerId)syncKey(e);
let dx=px-touch.x,dy=py-touch.y;
touch.x=px;touch.y=py;
const u=touch.x-touch.x0,v=touch.y-touch.y0,travel=Math.hypot(u,v);
const dead=e.pointerType==='mouse'?4.8:6.;
if(!touch.moved){
if(travel<=dead)return;
touch.moved=true;dx=u*(1-dead/travel);dy=v*(1-dead/travel);
}
if(joy===e.pointerId){
const scale=Math.max(0,travel-dead)/(Math.max(1.,travel)*Math.max(35,travel-dead));
stick={x:u*scale,y:-v*scale};$('stick').style.transform='translate('+(stick.x*34)+'px,'+(-stick.y*34)+'px)';
}else if(touches.size-(joy===null?0:1)>=2){
const d=distance();if(pinch>0&&d>0)zoom((pinch-d)*.166);pinch=d;
}else{
const scale=walker.angle*Math.PI/(180*WalkFrame.h)*1.245;
walker.turn(dx*scale,-dy*scale);
}
activate();dirty=true;
});
function release(e){
const [px,py]=WalkFrame.xy(e);
if(joy===e.pointerId){
syncKey(e);joy=null;stick={x:0,y:0};$('joystick').style.display='none';$('stick').style.transform='none';
}
const p=touches.get(e.pointerId);
if(p && e.type==='pointerup' && !p.moved && e.button===0 && Math.hypot(px-p.x0,py-p.y0)<=6){
focusAt(px/WalkFrame.w,py/WalkFrame.h);
}
if(touches.delete(e.pointerId))pinch=distance();
}
for(const name of ['pointercancel','lostpointercapture','pointerup'])stage.addEventListener(name,release);
stage.addEventListener('contextmenu',e=>e.preventDefault());
stage.addEventListener('touchmove',e=>{if(started&&!ui&&!modal&&e.cancelable)e.preventDefault();},{passive:false});
stage.addEventListener('wheel',e=>{
if(!started||ui||modal)return;
e.preventDefault();if(!e.deltaY||Math.abs(e.deltaX)>3.014*Math.abs(e.deltaY))return;
zoom(e.deltaY*(e.deltaMode?.91:.052));
},{passive:false});
const leftKeys=['ArrowLeft','KeyQ','KeyJ'],rightKeys=['ArrowRight','KeyE','KeyL'];
const upKeys=['ArrowUp','KeyI'],downKeys=['ArrowDown','KeyK'];
const movement=['KeyW','KeyA','KeyS','KeyD',...leftKeys,...rightKeys,...upKeys,...downKeys,'ShiftLeft','ShiftRight'];
window.addEventListener('keydown',e=>{
if(e.ctrlKey||e.altKey||e.metaKey||!window.ready||document.hidden||away)return;
if(!e.repeat)retired.delete(e.code);
else if(retired.has(e.code)){e.preventDefault();return;}
controlMode='keys';
if(!started){
if(e.code==='KeyG'&&!e.repeat){e.preventDefault();$('arriveSound').click();return;}
if((e.code==='Enter'||e.code==='Space')&&e.target.tagName!=='BUTTON'){e.preventDefault();enter();}return;}
if(!grades.hidden){
if(e.code==='Escape'){e.preventDefault();closeGrades();grade.focus();return;}
if(e.code.startsWith('Arrow')||e.code==='Tab'){
const q=[...grades.querySelectorAll('button')],i=q.indexOf(e.target);
const d=e.shiftKey||e.code==='ArrowUp'||e.code==='ArrowLeft'?-1:1;
e.preventDefault();q[(i+d+q.length)%q.length].focus();return;
}
if(['Space','Enter','NumpadEnter'].includes(e.code))return;
closeGrades();
}
if(e.target===grade&&e.code==='Space')return;
if(e.code==='Escape'){
if(ui)close();
else if(!$('optics').hidden)setOptics(false);
else{body.classList.remove('clean');resumeGoal=null;walker.stop();stopInput();tell();atlas.update(true);activate();}
return;
}
if(ui){
if(e.code==='Slash'&&ui==='help'&&!e.repeat){e.preventDefault();close();return;}
if(e.code==='KeyP'&&ui==='atlas'&&!e.repeat){e.preventDefault();close();photograph();return;}
if(e.code==='KeyT'&&ui==='atlas'&&!e.repeat){e.preventDefault();if(tab==='album')close();else showTab('album');return;}
if(ui==='atlas'&&['ArrowLeft','ArrowRight'].includes(e.code)){
e.preventDefault();
const tabs=Array.from($('tabs').querySelectorAll('.tab'));
const n=tabs.length,index=tabs.findIndex(b=>b.dataset.tab===tab);
const b=tabs[(index+n+(e.code==='ArrowLeft'?-1:1))%n];
showTab(b.dataset.tab);b.focus({preventScroll:true});return;
}
if(e.code==='KeyM'&&ui==='atlas'&&!e.repeat){close();return;}
if(ui==='atlas'&&(e.code==='Enter'||e.code==='NumpadEnter'||e.code==='Space')&&e.target.matches('.choice,.jump,.tab')){
e.preventDefault();if(!e.repeat)e.target.click();return;
}
if(ui==='atlas'&&(e.code==='ArrowDown'||e.code==='ArrowUp')){
const column=e.target.matches('.jump')?'.jump':'.choice';
const choices=[...$('choices').querySelectorAll(column)];
const index=choices.indexOf(document.activeElement);
const bookmark=tab==='album'?choices.findIndex(t=>t.dataset.bookmark==='1'):-1;
const opt=index<0?(bookmark>=0?bookmark:e.code==='ArrowUp'?choices.length-1:0):(index+(e.code==='ArrowDown'?1:-1)+choices.length)%choices.length;
e.preventDefault();choices[opt]?.focus();return;
}
if(e.code==='Tab'){
const elements=[...$(ui).querySelectorAll('button,a')].filter(t=>!t.hidden&&!t.disabled&&t.getClientRects().length);
if(e.shiftKey&&e.target===elements[0]){e.preventDefault();elements.at(-1).focus();}
else if(!e.shiftKey&&e.target===elements.at(-1)){e.preventDefault();elements[0].focus();}
}
return;
}
if(modal)return;
if(!$('optics').hidden){
if(e.code==='ShiftLeft'||e.code==='ShiftRight')return;
const lensOpts=[...$('optics').querySelectorAll('button')];
let j=lensOpts.indexOf(e.target);
if(e.code==='Enter'||e.code==='NumpadEnter'||e.code==='Space'){
e.preventDefault();if(!e.repeat)(j>=0?lensOpts[j]:$('lens')).click();return;
}
if(e.code.startsWith('Arrow')||e.code==='Tab'){
const dir=e.code==='ArrowLeft'||e.code==='ArrowUp'||(e.code==='Tab'&&e.shiftKey)?-1:1;
j=(Math.max(0,j)+dir+lensOpts.length)%lensOpts.length;
e.preventDefault();lensOpts[j].focus();return;
}
}
if(movement.includes(e.code)){
e.preventDefault();
if(!e.repeat&&!keys.has(e.code)){syncKey(e);taps.delete(e.code);keys.add(e.code);downTime.set(e.code,0);activate();setOptics(false);}
return;
}
if(e.repeat&&e.code!=='Equal'&&e.code!=='Minus')return;
if(e.target.tagName==='BUTTON'&&e.code==='Space'&&!walker.trip&&walker.route<0&&!resumeGoal&&e.target.matches(':focus-visible'))return;
if(e.code==='KeyN'){e.preventDefault();$('where').click();return;}
const hot={KeyG:()=>$('soundButton').click(),Slash:()=>$('helpButton').click(),KeyB:restoreFocus,KeyH:toggleView,KeyV:look,KeyC:()=>walker.viewing?look():$('lower').click(),KeyM:toggleMap,KeyT:()=>{tab='album';changePane('atlas');},KeyF:full,KeyP:photograph,
Home:()=>visit(0),KeyR:()=>$('pace').click(),KeyX:()=>{centering=true;walker.lookY=0;},KeyZ:widen,KeyO:()=>$('lens').click(),Space:stroll,Equal:()=>zoom(-3),Minus:()=>zoom(3)};
if(hot[e.code]){e.preventDefault();activate();hot[e.code]();}
});
window.addEventListener('keyup',e=>{
retired.delete(e.code);
if(!keys.has(e.code))return;
syncKey(e);
if(!keys.delete(e.code))return;
const t=downTime.get(e.code)||0;downTime.delete(e.code);
if(t<.031&&started&&!modal&&!ui){
const hx=Number(rightKeys.includes(e.code))-Number(leftKeys.includes(e.code));
const vy=Number(upKeys.includes(e.code))-Number(downKeys.includes(e.code));
if(hx||vy){
const dt=debug ? .031-t : cadence.motion(.031-t);
if(dt>0)walker.keysLook(hx,vy,dt);
else if(t===0)taps.add(e.code);
if(vy)centering=false;dirty=true;
}
else if(t===0&&['KeyW','KeyA','KeyS','KeyD'].includes(e.code)){
const dt=debug ? .022 : cadence.motion(.022);
if(!dt){taps.add(e.code);dirty=true;return;}
keys.add(e.code);const d=stepControl(dt);keys.delete(e.code);
if(!debug)sound.update(walker,d);dirty=true;
}
}
});
function leaveWindow(){
closeGrades();away=true;stopInput();lastTick=0;cadence.pause();saveStop(performance.now(),true);
}
function returnWindow(){away=false;lastTick=0;dirty=true;}
window.addEventListener('pointerdown',()=>{if(away&&!document.hidden)returnWindow();},true);
window.addEventListener('blur',leaveWindow);
window.addEventListener('focus',returnWindow);
window.addEventListener('pagehide',leaveWindow);
window.addEventListener('pageshow',()=>{if(!document.hidden)returnWindow();});
document.addEventListener('visibilitychange',()=>{
closeGrades();stopInput();lastTick=0;cadence.clear();
if(document.hidden){saveStop(performance.now(),true);if(sound.on)sound.ctx?.suspend();}
else{if(!document.hidden)returnWindow();if(sound.on)sound.ctx?.resume();dirty=true;}
});
let wasWide=WalkFrame.w>=WalkFrame.h;
function fitScreen(){
if(WalkFrame.turn)WalkFrame.set(WalkFrame.turn);
const wide=WalkFrame.w>=WalkFrame.h;
$('lay').hidden=wide;
if(wasWide!==wide){
if(touches.size||tactile())stopInput();
wasWide=wide;
}
closeGrades();cadence.clear();
if(walker&&lensSlot)walker.fov=lensAngle(lensSlot);
else if(walker)reframe();
if(walker?.trip?.travelAngle)walker.trip.travelAngle=lensAngle(28);
if(walker&&(!started||ui))fitAgain();
atlas?.refresh();atlas?.update(true);dirty=true;
}
window.addEventListener('resize',fitScreen);
stage.addEventListener('webglcontextlost',e=>{
e.preventDefault();
interruptView();
});
function interruptView(error){
if(window.errorMsg)return;
let parked=false;
try{parked=saveStop(performance.now(),true);}catch{}
const message=error?.message||'浏览器暂停了图形显示';
fail(message+'。请先关闭占用较多内存的程序。'+(parked?'已保存落脚处。重新打开后可选「接着上次走」。':''),true);
}
$('retry').onclick=()=>{
if(arriving){try{history.replaceState(null,'','#');}catch{location.hash='';}}
location.reload();
};
function fail(e,interruption=false){
if(window.errorMsg)return;
stopProgress();
window.errorMsg=e.message||String(e);
window.ready=false;
stopInput();started=false;opening=false;modal=false;clearTimeout(clearTimer);
if(ui){$(ui).classList.remove('open');$(ui).setAttribute('aria-hidden','true');ui='';}
if(WalkFrame.turn)WalkFrame.set(0);
$('home').removeAttribute('inert');$('rotateWalk').hidden=true;dropWide();
body.className='arrival failed';$('status').textContent=window.errorMsg;
$('loadTrack').style.display='none';$('enter').disabled=true;
$('again').hidden=true;$('retry').hidden=false;
$('exposure').className='';
$('retry').focus({preventScroll:true});
if(sound.on)sound.set(false);
if(debug&&!interruption)console.error(e.stack||e);
}
function cueFilm(v){
const cue=WalkFilm.cue(v);
clock=cue.clock;game.flightPhase=cue.flightPhase;game.birdPhase=cue.birdPhase;
game.lastEye=null;
}
function filmAngle(v){
if(!WalkFilm.enter(walker,v))throw Error('没有找到这个镜头旁的步道');
resetLens();lensCache=null;resumeGoal=null;reframe(true);
cueFilm(v);
}
async function start(){
game=new World(stage,debug);
if(debug)body.classList.add('reviewing');
await game.load((q,text)=>{if(window.errorMsg)throw Error(window.errorMsg);$('progress').style.transform='scaleX('+q+')';$('status').textContent=(text.startsWith('展开')||text.startsWith('载入')||text.startsWith('计算')?'正在':'正在展开')+text+'　'+Math.floor(q*100)+'%';});
tour=new MayTour(game,()=>{dirty=true;});
walker=new Footwalk.Walker(game.floor);
let routes=null;
const navigation=()=>routes||(routes=GuidePath.create(DATA.nav,game.floor));
router={solve(...args){return navigation().solve(...args);}};
atlas=new PocketAtlas(walker,{go:travel,preview:highlightChoice,toggle:toggleMap});
atlas.find=i=>router.solve(walker.x,walker.y,...DATA.spots[i].loc);
await atlas.open();MayArchive.drop('map');
if(arriving){
const xy=still?[still.px,still.py]:DATA.spots[initialStop].loc;
await tour.ensure(tour.require(...xy,true));
}
showQuest=SampoBook.guide(atlas,walker,travel,()=>{tab='album';changePane('atlas');},stroll);
showStop();
if(still){
filmAngle(still);
$('home').querySelector('p').textContent='第 '+still.picture+' 帧　·　'+still.name;
}else if(arriving){
walker.jump(initialStop);
if(destination[1]==='view'){
if(initialStop===3)game.flightPhase=2.096-clock;
if(initialStop===16)game.birdPhase=.59-clock;
walker.observe(initialStop);reframe(true);
}
$('home').querySelector('p').textContent='从「'+DATA.spots[initialStop].name+'」出发';
}
if(!(await redraw()))return;
tell();await waitFrame();
if(window.errorMsg)return;
if(!debug)await waitFrame();
if(window.errorMsg)return;
MayArchive.stats.opened=Math.round(performance.now());
MayPulse.start(MayArchive.stats);
body.classList.add('rendered');$('enter').disabled=false;$('rotateWalk').hidden=false;window.ready=true;
if(debug)window.debugSteps=async(cmd,...args)=>{
if(cmd==='frame'){
const v=WalkFilm.at(args[0]);filmAngle(v);tell();atlas.update(true);
return {v,pose:walker.camera(mobile()),label:lastTitle,saved:walker.saved};
}
if(cmd==='inventory')return tour.report();
if(cmd==='finish'){await tour.all();return tour.report();}
if(cmd==='measured'){return MayPulse.data();}
if(cmd==='field'){return game.floor.length;}
if(cmd==='around'){
const [yaw,pitch]=args,old=[walker.yaw,walker.pitch];
walker.yaw=yaw;walker.pitch=pitch;
await redraw();
const sample={image:stage.toDataURL('image/png'),pose:walker.camera(mobile()),draw:game.measured};
[walker.yaw,walker.pitch]=old;
return sample;
}
if(cmd==='snapshot'){await redraw();return {image:stage.toDataURL('image/png'),pose:walker.camera(mobile()),draw:game.measured};}
if(cmd==='phase')return {clock,wing:game.perchFrame,bird:game.birdFrame};
if(cmd==='save'){saveStop(performance.now(),true);return WalkRest.get(walker);}
if(cmd==='enter'){enter();atlas.update(true);}
if(cmd==='advance'){for(let t=0;t<args[0];t++)stepControl(1/60);tell();atlas.update(true);}
if(cmd==='visit'){await visit(args[0],false);tell();atlas.update(true);}
if(cmd==='draw'){await redraw();tell();atlas.update(true);await waitFrame();}
if(cmd==='proof'){
const idx=args[0];walker.jump(idx);
if(args[1]){walker.observe(idx);reframe(true);}
if(idx===3)game.flightPhase=3.41-clock;
if(idx===16)game.birdPhase=3.16-clock;
resetLens();await redraw();
return {image:stage.toDataURL('image/png'),pose:walker.camera(mobile())};
}
if(cmd==='pin'){
const k=args[0],plot=atlas.plots[k],p=plot.pins.find(o=>o.i===args[1]);
if(!p)throw Error('Pin '+args[1]+' not visible on '+k+' '+plot.pins.map(o=>o.i));
const r=$(k?'plan':'mini').getBoundingClientRect();return [r.left+p.u,r.top+p.v];
}
if(cmd==='road'){
const r=$('plan').getBoundingClientRect(),[a,b]=atlas.plots[1].project(...args);
return [r.left+a,r.top+b];
}
const view=walker.camera(mobile());
return {x:walker.x,y:walker.y,yaw:walker.yaw,pitch:walker.pitch,angle:view.angle,focal:mm(view,fit()),
pace:walkFast,speed:walker.speed,ui,started,touch:tactile(),peek:!!walker.viewing,
resume:resumeGoal?.label,picture:walker.viewing?.picture,hold:atlas.pinHold,clean:body.classList.contains('clean'),focus:walker.customLens?.focus,
selected:document.activeElement?.textContent?.slice(0,16),
trip:walker.trip?.index,metres:walker.trip?.at,visited:atlas.visited.size,at:walker.tracked,auto:walker.route,
big:atlas.plots[1]?.pins.length,mini:atlas.plots[0]?.pins.length,planZoom:atlas.zoom,miniRadius:atlas.radius,touchCount:touches.size,stickValue:[stick.x,stick.y],reach:walker.trip?.arc.length,marker:walker.trip?.label};
};
if(debug)window.testLook=async(i=3)=>{
close();await visit(i,false);
const before=walker.camera(mobile());
await look();const lens=walker.camera(mobile());
if(walker.tracked!==i||!walker.viewing||lens.z!==DATA.angles[i].z)throw Error('Failed to change lens');
await look();
const back=walker.camera(mobile());
if(walker.viewing||Math.hypot(before.x-back.x,before.y-back.y,before.z-back.z)>.0002)throw Error('Failed to restore stance');
await look();await redraw();tell();await waitFrame();
return {lens,active:walker.viewing.frame,station:lastTitle};
};
if(debug)window.testFocus=()=>{
const before=walker.camera(mobile()),d=focusAt(.5,.5);
const f=walker.camera(mobile());
if(!d||f.focus!==d||!f.aperture)throw Error('Unable to focus');
restoreFocus();
if(walker.camera(mobile()).focus!==before.focus)throw Error('Failed to restore focus');
return [d,f.aperture,before.focus];
};
if(debug)window.testExport=async()=>{
close();await sound.set(true);
sound.update(walker,1.42);
const beds=Object.fromEntries(Object.entries(sound.banks).map(([k,b])=>[k,b.duration]));
await sound.set(false);
const pose=await photograph();
if(!pose||ui!=='photo')throw Error('Cannot open photo');
await $('still').decode();
if(!$('pose').href.startsWith('blob:')||!$('take').href.startsWith('blob:'))throw Error('Broken downloads');
return {beds,pose,caption:$('caption').textContent,width:$('still').naturalWidth,height:$('still').naturalHeight};
};
if(debug)window.testWalk=async()=>{
enter();const before=[walker.x,walker.y];keys.add('KeyW');
for(let i=0;i<84;i++)walker.tick(1/60,{x:0,y:1,fast:false},false);
keys.clear();const after=[walker.x,walker.y];
walker.turn(.034,-.031);tell();await redraw();
await waitFrame();
return {before,after,change:Math.hypot(before[0]-after[0],before[1]-after[1]),place:lastTitle};
};
}
window.yotsuyaLoaded=true;
start().catch(fail);
})();

})().catch(function(e){
  var by=function(k){return document.getElementById(k);};
  window.errorMsg=e.message||String(e);
  by('status').textContent=window.errorMsg;by('loadTrack').hidden=true;
  document.body.className='arrival story failed';
  by('retry').hidden=false;by('retry').onclick=function(){location.reload();};
});
