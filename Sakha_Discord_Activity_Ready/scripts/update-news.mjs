import { mkdir, readFile, writeFile } from "node:fs/promises";

const output = new URL("../public/data/news.json", import.meta.url);
const query = '("Олонхо" OR "Ысыах" OR "хомус" OR "культура Саха" OR "традиции Якутии" OR "музей Якутии" OR "фольклор Якутии" OR "народное искусство Якутии") (site:yakutmuseum.ru OR site:olonkho.nlrs.ru OR site:nlrs.ru OR site:sakhamuseum.ru OR site:culture.ru OR site:ysia.ru OR site:sakha.gov.ru)';
const feedUrl = 'https://news.google.com/rss/search?q=' + encodeURIComponent(query) + '&hl=ru&gl=RU&ceid=RU:ru';
const allowed = ['yakutmuseum.ru','olonkho.nlrs.ru','nlrs.ru','sakhamuseum.ru','culture.ru','ysia.ru','sakha.gov.ru'];
const decode = value => (value || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const get = (block, tag) => decode((block.match(new RegExp('<'+tag+'[^>]*>([\\s\\S]*?)</'+tag+'>','i')) || [])[1] || '');
const allowedHost = host => allowed.some(domain => host === domain || host.endsWith('.'+domain));
const previous = await readFile(output,'utf8').then(JSON.parse).catch(()=>({items:[]}));
const response = await fetch(feedUrl,{headers:{'user-agent':'Mozilla/5.0 SakhaCultureJournal/1.0'},signal:AbortSignal.timeout(20000)});
if(!response.ok) throw new Error('News RSS request failed: '+response.status);
const xml = await response.text();
const items = [];
for(const block of xml.match(/<item[\s\S]*?<\/item>/gi) || []){
  const title=get(block,'title'), rawUrl=get(block,'link'), date=get(block,'pubDate'), description=get(block,'description');
  if(!/(олонхо|ысыах|хомус|культур|музе|традиц|фольклор|наслед|искусств|ремесл|костюм|обряд|сказител|фестивал|выстав|археолог|истори|памятник|этнограф)/i.test(title+' '+description)) continue;
  const sourceTag=(block.match(/<source[^>]*url=["']([^"']+)["'][^>]*>([\s\S]*?)<\/source>/i)||[]);
  const sourceName=decode(sourceTag[2]||'');
  let url=rawUrl, host='';
  try{
    const article=await fetch(rawUrl,{redirect:'follow',headers:{'user-agent':'Mozilla/5.0'},signal:AbortSignal.timeout(12000)});
    url=article.url || rawUrl;
    host=new URL(url).hostname.replace(/^www\./,'');
  }catch{try{host=new URL(rawUrl).hostname.replace(/^www\./,'')}catch{}}
  let sourceHost=host;
  try{if(sourceTag[1])sourceHost=new URL(sourceTag[1]).hostname.replace(/^www\./,'')}catch{}
  if(!allowedHost(sourceHost) && !allowedHost(host)) continue;
  if(!title || !url || !/^https:\/\//.test(url)) continue;
  let image=(block.match(/<(?:media:content|media:thumbnail)[^>]+url=["']([^"']+)/i)||block.match(/<img[^>]+src=["']([^"']+)/i)||[])[1]||'';
  try{
    const page=await fetch(url,{headers:{'user-agent':'Mozilla/5.0'},signal:AbortSignal.timeout(9000)});
    const html=await page.text();
    if(!image) image=(html.match(/<meta[^>]+(?:property|name)=["'](?:og:image|twitter:image)["'][^>]+content=["']([^"']+)/i)||html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](?:og:image|twitter:image)/i)||[])[1]||'';
    if(image.startsWith('/'))image=new URL(image,url).href;
  }catch{}
  const category=/олонхо|эпос/i.test(title+' '+description)?'ОЛОНХО':/музе|выстав|коллекц/i.test(title+' '+description)?'МУЗЕЙ':/ысыах|обряд|традиц/i.test(title+' '+description)?'ТРАДИЦИИ':'КУЛЬТУРА';
  items.push({title,description:description.slice(0,360),url,date:date?new Date(date).toISOString():'',source:sourceName||sourceHost,category,image});
}
const relevant = item => /(олонхо|ысыах|хомус|культур|музе|традиц|фольклор|наслед|искусств|ремесл|костюм|обряд|сказител|фестивал|выстав|археолог|истори|памятник|этнограф)/i.test((item.title||'')+' '+(item.description||''));
const merged=new Map([...items,...(previous.items||[]).filter(relevant)].filter(item=>item.url).map(item=>[item.url,item]));
const sorted=[...merged.values()].sort((a,b)=>new Date(b.date||0)-new Date(a.date||0)).slice(0,18);
if(items.length===0 && sorted.length===0) throw new Error('No matching culture articles returned; existing feed preserved.');
await mkdir(new URL('../public/data/',import.meta.url),{recursive:true});
await writeFile(output,JSON.stringify({updatedAt:new Date().toISOString(),items:sorted},null,2)+'\n');
console.log('News journal updated:',items.length,'fresh items;',sorted.length,'items in archive.');
