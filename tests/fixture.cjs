// Run server/Code.gs against an isolated in-memory store for browser tests.
const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const data=new Map();
const ctx=vm.createContext({
 ContentService:{MimeType:{JSON:'json'},createTextOutput:body=>({setMimeType:()=>body})},
 PropertiesService:{getScriptProperties:()=>({getProperty:k=>data.get(k),getKeys:()=>[...data.keys()],setProperty:(k,v)=>data.set(k,v),setProperties:obj=>Object.entries(obj).forEach(([k,v])=>data.set(k,v)),deleteProperty:k=>data.delete(k)})},
 LockService:{getScriptLock:()=>({hasLock:()=>true,tryLock:()=>true,releaseLock:()=>{}})},
 Utilities:{DigestAlgorithm:{},Charset:{},base64EncodeWebSafe:d=>d.toString('base64url')+'=',computeDigest:(_,s)=>crypto.createHash('sha256').update(s).digest()}
});
vm.runInContext(fs.readFileSync('server/Code.gs','utf8'),ctx);
require('node:readline').createInterface({input:process.stdin}).on('line',contents=>console.log(ctx.doPost({postData:{contents}})));
