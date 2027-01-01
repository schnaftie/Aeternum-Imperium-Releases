const fs=require('fs'),vm=require('vm'),crypto=require('crypto');
const name=process.argv[2];const html=fs.readFileSync(name,'utf8');
const scripts=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
const node={style:{setProperty(){}},dataset:{},addEventListener(){},querySelector(){return node},querySelectorAll(){return []},append(){},appendChild(){},classList:{add(){},remove(){},toggle(){},contains(){return false}},setAttribute(){},getAttribute(){return null},removeAttribute(){},innerHTML:'',textContent:'',matches(){return false}};
const document={documentElement:node,querySelector(){return node},querySelectorAll(){return []},addEventListener(){},getElementById(){return node},createElement(){return node},body:node,visibilityState:'visible'};
const context=vm.createContext({console,document,window:{addEventListener(){},location:{protocol:'file:'}},location:{protocol:'file:',hash:''},navigator:{},localStorage:{getItem(){return null},setItem(){}},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},structuredClone,crypto:crypto.webcrypto,URL,Blob,atob,btoa,TextEncoder,TextDecoder,performance,screen:{width:1600,height:900},matchMedia(){return {matches:false,addEventListener(){}}},requestAnimationFrame(){},cancelAnimationFrame(){}});
context.globalThis=context;context.window=context;context.addEventListener=()=>{};
for(let i=0;i<scripts.length;i++){let s=scripts[i]; if(i===scripts.length-1)s=s.replace(/showMenu32\(\);\s*$/,'');vm.runInContext(s,context,{filename:name+'#script'+i});}


const body=fs.readFileSync(require('path').join(__dirname,'test142-body.js'),'utf8');Promise.resolve(vm.runInContext(body,context,{timeout:120000})).then(console.log).catch(e=>{console.error(e);process.exitCode=1;});
