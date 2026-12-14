import assert from "node:assert/strict";
import { functionSandbox } from "./helpers/function-sandbox.mjs";
const sandbox = await functionSandbox({ adminPassword: "local-test" });
const handler = (await sandbox.load("event-network")).default;
async function call(input, event="19-aralik-2026") {
 const response=await handler(new Request("http://127.0.0.1/api/test",{method:"POST",headers:{"content-type":"application/json",origin:"http://127.0.0.1"},body:JSON.stringify({event,...input})}),{});
 const text=await response.text();return {status:response.status,data:response.ok?JSON.parse(text):text};
}
const guests=[];
for(const firstName of ["Ada Test","Bora Test","Cem Test"]) {
 const r=await call({action:"launchGuest",firstName,eventConsent:true});assert.equal(r.status,201);guests.push(r.data);
}
const [a,b,c]=guests;
const send={action:"routeChat",accessToken:a.accessToken,targetId:b.participant.id,message:"Ön bahçede buluşalım",clientMessageId:"first-message"};
assert.equal((await call(send)).status,200);
assert.equal((await call(send)).data.messages.length,1);
let inbox=(await call({action:"routeInbox",accessToken:b.accessToken})).data;
assert.equal(inbox.unread,1);
const privateRead=await call({action:"routeChat",accessToken:b.accessToken,targetId:a.participant.id,markRead:true});
assert.equal(privateRead.data.messages[0].text,"Ön bahçede buluşalım");
assert.equal((await call({action:"routeInbox",accessToken:b.accessToken})).data.unread,0);
const third=await call({action:"routeChat",accessToken:c.accessToken,targetId:a.participant.id});
assert.equal(third.data.messages.length,0);
assert.notEqual((await call({action:"routeChat",accessToken:a.accessToken,targetId:b.participant.id},"14-aralik-2026")).status,200);
await Promise.all(Array.from({length:8},(_,i)=>call({...send,clientMessageId:"concurrent-"+i,message:"Mesaj "+i})));
assert.equal((await call({action:"routeInbox",accessToken:b.accessToken})).data.unread,8);
console.log("PASS private pair chat, third-user isolation, event isolation, retry deduplication and concurrent unread counters");
