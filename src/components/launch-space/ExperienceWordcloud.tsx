import { decemberExperiences } from "@/lib/experience-events";
import {useEffect,useState} from 'react';
import type {WordcloudResults,WordcloudQuestion} from '@/lib/event-wordcloud';
export function ExperienceWordcloud({event,token,datasetId}:{event:string;token:string;datasetId?:string}) {
 const [step,setStep]=useState(0),[showResults,setShowResults]=useState(false);
 const [data,setData]=useState<WordcloudResults>(); const [answers,setAnswers]=useState<Record<string,string>>({}); const [completed,setCompleted]=useState<string[]>([]); const [notice,setNotice]=useState(''); const [busy,setBusy]=useState(false);
 const storageKey=`wordcloud:${event}:${datasetId}:${token}`;
 const progressKey = storageKey + ':completed';
 useEffect(() => {
   try {
     const ids = JSON.parse(localStorage.getItem(progressKey) || '[]');
     if (Array.isArray(ids)) setCompleted(ids.filter(id => typeof id === 'string'));
   } catch { /* Storage can be disabled in private mode. */ }
 }, [progressKey]);
 const [session, setSession] = useState<string>();
 function readSession() {
   try { return session || localStorage.getItem(storageKey) || undefined; }
   catch { return session; }
 }
 async function load(){const r=await fetch(`/api/event-products/wordcloud?event=${event}&action=results`,{cache:'no-store'});if(!r.ok)throw Error('Wordcloud yüklenemedi');setData(await r.json());setNotice(old=>old==="Wordcloud yüklenemedi"?"":old);}
 useEffect(()=>{void load().catch(e=>setNotice(e.message));const id=setInterval(()=>{if(!document.hidden)void load().catch(()=>{});},5000);return()=>clearInterval(id);},[event,datasetId]);
 const questions=data?.questions.filter(q=>q.isActive).sort((a,b)=>a.order-b.order).slice(0,3)||[];
 const q=questions[step];const answered=questions.filter(q=>completed.includes(q.id)).length;const progress=questions.length?Math.round(answered/questions.length*100):0;
 return <section className="ls-panel"><h1>Wordcloud</h1><p>Senin kelimen, topluluğun hikâyesi.</p>
 {questions.length>0 && <div className="ls-word-progress"><div><span>{Math.min(step+1,questions.length)} / {questions.length} soru</span><strong>{progress}%</strong></div><div role="progressbar" aria-label="Cevaplanan sorular" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={answered}><span style={{width:`${progress}%`}} /></div></div>}
 {data && !q && <p role="status">Henüz aktif soru yok. Sorular açıldığında burada görünecek.</p>}
 {data && !data.event.isOpen && <p role="status">Wordcloud şu anda kapalı.</p>}
 {q && !showResults && <form className="ls-profile-editor" onSubmit={async e=>{e.preventDefault();setBusy(true);setNotice('');try{const r=await fetch('/api/event-products/wordcloud',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({event,action:'submit',sessionId:readSession(),answers:[{questionId:q.id,answer:answers[q.id]}]})});if(!r.ok)throw Error(await r.text());const saved=await r.json();setSession(saved.sessionId);
 const ids = [...new Set([...completed,q.id])];
 setCompleted(ids);
 try {
   localStorage.setItem(storageKey,saved.sessionId);
   localStorage.setItem(progressKey,JSON.stringify(ids));
 } catch { /* The server already accepted the answer. */ }
 setShowResults(true);await load();}catch(e){setNotice(e instanceof Error?e.message:'Kaydedilemedi');}finally{setBusy(false);}}}><h2>{q.title}</h2><p>{q.helper}</p><input required maxLength={60} aria-label={q.title} value={answers[q.id]||''} onChange={e=>setAnswers({...answers,[q.id]:e.target.value})}/><button disabled={busy||!data?.event.isOpen}>{busy?'Paylaşılıyor…':'Paylaş ve cevapları gör'}</button></form>}
 {q && showResults && <section className="ls-word-results" aria-live="polite"><h2>{q.title}</h2><p>Topluluk ne diyor?</p><div>{data?.results[q.id]?.map(w=><span key={w.text} style={{fontSize:Math.min(34,18+w.count*2)}}>{w.text} <small>×{w.count}</small></span>)}</div>{!data?.results[q.id]?.length && <p>Cevaplar hazırlanıyor…</p>}<button onClick={()=>{if(step<questions.length-1){setStep(step+1);setShowResults(false);setNotice('');}else{setStep(0);setShowResults(false);}}}>{step<questions.length-1?'Sonraki soru →':'Tamamlandı · cevapları gözden geçir'}</button><button className="ls-secondary" onClick={()=>setShowResults(false)}>Cevabımı değiştir</button></section>}
 <p role="status">{notice}</p></section>;
}
async function admin(event:string,input:Record<string,unknown>){const r=await fetch('/api/admin/event-products/wordcloud',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({eventSlug:event,...input})});if(!r.ok)throw Error(await r.text());return r.json();}
export function ExperienceWordcloudAdmin({event,datasetId}:{event:string;datasetId?:string}){
 const [data,setData]=useState<{questions:WordcloudQuestion[];event:{isOpen:boolean}}>();const [error,setError]=useState('');const [title,setTitle]=useState('');
 const load=()=>admin(event,{action:'list'}).then(setData).catch(e=>setError(e.message));useEffect(()=>{void load();},[event,datasetId]);
 return <section className="ls-panel"><h2>Wordcloud · sahne oyunu</h2><a className="ls-secondary" href={decemberExperiences.find(item => item.event === event)?.stage ?? "/notwork-sahne"} target="_blank" rel="noreferrer">Canlı sahne ekranı ↗</a><button onClick={()=>void admin(event,{action:'updateEvent',event:{isOpen:!data?.event.isOpen}}).then(setData).catch(e=>setError(e.message))}>{data?.event.isOpen?'Cevapları kapat':'Cevapları aç'}</button><form onSubmit={e=>{e.preventDefault();void admin(event,{action:'saveQuestion',question:{title,isActive:true,order:(data?.questions.length||0)+1,helper:'Bir kelime veya kısa bir ifade yaz.',maxAnswersPerSession:1}}).then(d=>{setData(d);setTitle('');}).catch(e=>setError(e.message));}}><label>Yeni soru<input required maxLength={180} value={title} onChange={e=>setTitle(e.target.value)}/></label><button>Soru ekle</button></form>{data?.questions.map(q=><article key={q.id} className="ls-panel"><input aria-label="Soru" value={q.title} onChange={e=>setData({...data,questions:data.questions.map(x=>x.id===q.id?{...x,title:e.target.value}:x)})}/><button onClick={()=>void admin(event,{action:'saveQuestion',question:q}).then(setData).catch(e=>setError(e.message))}>Kaydet</button><button onClick={()=>void admin(event,{action:'deleteQuestion',questionId:q.id}).then(setData).catch(e=>setError(e.message))}>Sil</button></article>)}<p role="status">{error}</p></section>;
}
export { ExperienceWordcloudStage } from './WordcloudStage';
