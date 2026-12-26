export const revalidate=900;
const symbols={'XAU/USD':'XAUUSD','EUR/USD':'EURUSD','BTC/USD':'BTCUSD'};
const series={DTWEXBGS:'DXY',DGS10:'US10Y',DCOILWTICO:'WTI'};
export async function GET(){
 const quotes={},errors=[];
 if(process.env.TWELVE_DATA_API_KEY){
  try{const u=new URL('https://api.twelvedata.com/quote');u.searchParams.set('symbol',Object.keys(symbols).join(','));u.searchParams.set('apikey',process.env.TWELVE_DATA_API_KEY);const r=await fetch(u,{next:{revalidate:900}});const d=await r.json();if(!r.ok)throw Error('Twelve Data '+r.status);for(const [key,name] of Object.entries(symbols)){const v=d[key]||d;if(Number.isFinite(Number(v.close))&&v.close!==null)quotes[name]={price:Number(v.close),change:v.percent_change==null?null:Number(v.percent_change),asOf:v.datetime,source:'Twelve Data',type:'provider quote'};else errors.push(name+': '+(v.message||'quote unavailable'));}}catch(e){errors.push(String(e))}
 }else errors.push('TWELVE_DATA_API_KEY belum dikonfigurasi');
 if(process.env.FRED_API_KEY){
  await Promise.all(Object.entries(series).map(async ([id,name])=>{try{const u=new URL('https://api.stlouisfed.org/fred/series/observations');for(const [k,v] of Object.entries({series_id:id,api_key:process.env.FRED_API_KEY,file_type:'json',sort_order:'desc',limit:'5'}))u.searchParams.set(k,v);const r=await fetch(u,{next:{revalidate:900}});const d=await r.json();if(!r.ok)throw Error(d.error_message||'FRED '+r.status);const o=(d.observations||[]).filter(x=>x.value!=='.');if(!o.length)throw Error('No observations');const price=Number(o[0].value),prev=Number(o[1]?.value);quotes[name]={price,change:Number.isFinite(prev)&&prev!==0?(price-prev)/prev*100:null,asOf:o[0].date,source:'FRED',type:name==='DXY'?'daily trade-weighted broad USD index (not spot DXY)':'daily observation'};}catch(e){errors.push(name+': '+String(e))}}))
 }else errors.push('FRED_API_KEY belum dikonfigurasi');
 return Response.json({quotes,errors,updatedAt:new Date().toISOString()},{status:200});
}