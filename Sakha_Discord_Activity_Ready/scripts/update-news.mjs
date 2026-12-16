import { writeFile, mkdir } from "node:fs/promises";
const query = 'site:yakutmuseum.ru OR site:olonkho.nlrs.ru OR site:archivesakha.ru OR site:ilken.ru (Якутия культура OR Олонхо OR Ысыах OR музей)';
const feedUrl = 'https://news.google.com/rss/search?q='+encodeURIComponent(query)+'&hl=ru&gl=RU&ceid=RU:ru';
const allowed = ['yakutmuseum.ru','olonkho.nlrs.ru','archivesakha.ru','ilken.ru'];
const xml = await (await fetch(feedUrl,{headers:{'user-agent':'Mozilla/5.0 SakhaCultureBot/1.0'}})).text();
const decode = s => (s||'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const get = (s,tag) => decode((s.match(new RegExp('<'+tag+'[^>]*>([\\s\\S]*?)</'+tag+'>','i'))||[])[1]||'');
const items=[];
for(const block of xml.match(/<item[\s\S]*?<\/item>/gi)||[]){
 const title=get(block,'title'), url=get(block,'link'), date=get(block,'pubDate'), description=get(block,'description');
 let host=''; try{host=new URL(url).hostname.replace(/^www\./,'')}catch{continue}
 if(!allowed.some(d=>host===d||host.endsWith('.'+d))) continue;
 if(!title||!url)continue;
 let image='';
 try{
  const html=await (await fetch(url,{headers:{'user-agent':'Mozilla/5.0'},signal:AbortSignal.timeout(9000)})).text();
  image=(html.match(/<meta[^>]+(?:property|name)=["'](?:og:image|twitter:image)["'][^>]+content=["']([^"']+)/i)||html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](?:og:image|twitter:image)/i)||[])[1]||'';
  if(image.startsWith('/'))image=new URL(image,url).href;
 }catch{}
 const clean=description.slice(0,260);
 items.push({title,description:clean,url,date:date?new Date(date).toISOString():'',source:host,category:/олонхо/i.test(title+' '+description)?'ОЛОНХО':/музе|выстав/i.test(title+' '+description)?'МУЗЕЙ':'КУЛЬТУРА',image});
}
const unique=[...new Map(items.map(x=>[x.url,x])).values()].sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,18);
if(unique.length){
 await mkdir(new URL('../public/data/',import.meta.url),{recursive:true});
 await writeFile(new URL('../public/data/news.json',import.meta.url),JSON.stringify({updatedAt:new Date().toISOString(),items:unique},null,2));
 console.log('Saved',unique.length,'verified-source news items');
}else{
 console.log('No new matching articles; existing feed kept');
}
