(function(root){
'use strict';
const pad=n=>String(n).padStart(2,'0');
function local(d){return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`}
function extract(input, now=new Date()){
 const parts=input.split(/\n+|(?<=[.!?;])\s+/u).map(x=>x.trim()).filter(Boolean), out=[];
 for(const source of parts){
  const match=source.match(/(?:^|\b)(?:muszę|mam (?:jeszcze )?|trzeba|należy|przypomnij mi(?:,? (?:żebym|aby))?|do zrobienia:|zadanie:)\s+(.+)/iu);
  const imperative=source.match(/^(?:[-–•]\s*)?((?:zadzwonić|wycenić|zamówić|sprawdzić|przygotować|wysłać|odebrać|kupić|zrobić|napisać|ustalić|zapytać|zarezerwować|zapłacić|odezwać się|przekazać|dostarczyć|skontaktować się|zorganizować|uzgodnić|wystawić|złożyć|odpisać|umówić)(?![\p{L}]).*)/iu);
  if(!match&&!imperative)continue;
  let title=(match?.[1]||imperative[1]).replace(/[.!?;]+$/,'').trim();
  if(/^(?:nie |że |chyba |może |miałem |miałam )/iu.test(title)||!title)continue;
  let due='', date='', d=new Date(now), time=null;
  const clock=source.match(/(?:\b(?:o|na|godz(?:ina|inie)?\.?)\s*)(\d{1,2})(?:[:.](\d{2}))?(?![\d.])/iu)||source.match(/\b(\d{1,2}):(\d{2})\b/u);
  if(clock&&+clock[1]<24&&+(clock[2]||0)<60)time=[+clock[1],+(clock[2]||0)];
  let relative=source.match(/\bza\s+(\d+|godzinę|kwadrans)\s*(minut(?:ę|y)?|godzin(?:ę|y)?)?/iu);
  if(relative){let n=relative[1].toLowerCase(), mins=n==='godzinę'?60:n==='kwadrans'?15:+n*(relative[2]?.startsWith('godzin')?60:1); if(mins>0&&mins<100000){d=new Date(now.getTime()+mins*60000);due=local(d)}}
  if(!due){let explicit=source.match(/\b(\d{4})-(\d{2})-(\d{2})\b/u)||source.match(/\b(\d{1,2})\.(\d{1,2})\.(\d{4})\b/u); let recognized=false;
   if(explicit){let [y,m,day]=explicit[1].length===4?[+explicit[1],+explicit[2],+explicit[3]]:[+explicit[3],+explicit[2],+explicit[1]];d=new Date(y,m-1,day);recognized=d.getFullYear()===y&&d.getMonth()===m-1&&d.getDate()===day;}
   else if(/\bpojutrze\b/iu.test(source)){d.setDate(d.getDate()+2);recognized=true;}
   else if(/\bjutro\b/iu.test(source)){d.setDate(d.getDate()+1);recognized=true;}
   else if(/(?<![\p{L}])(?:dziś|dzisiaj)(?![\p{L}])/iu.test(source)){recognized=true;}
   if(recognized){date=local(d).slice(0,10);if(time){d.setHours(...time,0,0);due=local(d)}}
  }
  if(due)date=due.slice(0,10);
  out.push({title:title[0].toUpperCase()+title.slice(1),due,date,source,scope:'praca'});
 }
 return out;
}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function ics(task){const fmt=d=>new Date(d).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');const escape=s=>String(s||'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');let lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//JARA AI//PL','BEGIN:VEVENT','UID:'+task.id+'@jara.local','DTSTAMP:'+fmt(new Date()),task.due?'DTSTART:'+fmt(task.due):'DTSTART;VALUE=DATE:'+task.date.replace(/-/g,''),'SUMMARY:'+escape(task.title),'DESCRIPTION:'+escape(task.source)];if(task.due)lines.push('BEGIN:VALARM','TRIGGER:-PT15M','ACTION:DISPLAY','DESCRIPTION:'+escape(task.title),'END:VALARM');return lines.concat('END:VEVENT','END:VCALENDAR','').join('\r\n')}
const api={extract,local,esc,ics};if(typeof module!=='undefined')module.exports=api;else root.JaraCore=api;
})(typeof window==='undefined'?globalThis:window);
