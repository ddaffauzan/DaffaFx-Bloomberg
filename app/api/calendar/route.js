export const revalidate=300;
export async function GET(){
 try{
 const now=new Date(),from=new Date(now.getTime()-86400000),to=new Date(now.getTime()+7*86400000);
 const u=new URL('https://biquote.io/api/calendar');for(const [k,v] of Object.entries({countries:'US',from:from.toISOString().slice(0,10),to:to.toISOString().slice(0,10),limit:'500'}))u.searchParams.set(k,v);
 const r=await fetch(u,{next:{revalidate:300}});if(!r.ok)throw Error('BiQuote '+r.status);const d=await r.json();if(!Array.isArray(d))throw Error('Invalid calendar response');
 const events=d.filter(e=>e.countryCode==='US'&&e.time).map(e=>({id:e.id||e.eventId,title:e.name,time:e.time,impact:e.importance,previous:e.previous??null,forecast:e.forecast??null,actual:e.actual??null,unit:e.unit||''})).sort((a,b)=>a.time.localeCompare(b.time));
 return Response.json({events,source:'BiQuote',updatedAt:new Date().toISOString()});
 }catch(e){return Response.json({events:[],source:'BiQuote',error:String(e)},{status:503})}
}