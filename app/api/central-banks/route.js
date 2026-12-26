export const revalidate=3600;
const series=[
 {bank:'Federal Reserve',label:'Federal Funds Rate',code:'FEDFUNDS'},
 {bank:'European Central Bank',label:'ECB Deposit Facility Rate',code:'ECBDFR'},
 {bank:'Bank of Japan',label:'Japan Policy Rate (monthly series)',code:'IRSTCI01JPM156N'},
 {bank:'Bank of England',label:'UK Bank Rate (monthly series)',code:'IRSTCI01GBM156N'}
];
export async function GET(){
 if(!process.env.FRED_API_KEY)return Response.json({banks:[],error:'FRED_API_KEY belum dikonfigurasi.'});
 const banks=await Promise.all(series.map(async s=>{
  try{
   const u=new URL('https://api.stlouisfed.org/fred/series/observations');
   for(const [k,v] of Object.entries({series_id:s.code,api_key:process.env.FRED_API_KEY,file_type:'json',sort_order:'desc',limit:'3'}))u.searchParams.set(k,v);
   const r=await fetch(u,{next:{revalidate:3600}});const d=await r.json();
   if(!r.ok)throw Error(d.error_message||'FRED '+r.status);
   const o=(d.observations||[]).find(x=>x.value!=='.');
   return {...s,value:o?Number(o.value):null,date:o?.date||null,source:'FRED'};
  }catch(e){return {...s,value:null,date:null,source:'FRED',error:String(e)}}
 }));
 return Response.json({banks,source:'FRED',updatedAt:new Date().toISOString()});
}
