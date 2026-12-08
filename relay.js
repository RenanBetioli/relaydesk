'use strict';
const Relay = (() => {
  const create = () => ({items:[],events:[]});
  const snapshot = i => JSON.stringify([i.id,i.version,i.from,i.subject,i.body,i.start,i.end,i.draft]);
  const event = (s,i,action,detail='') => s.events.push({id:i.id,version:i.version,action,detail,content:snapshot(i),at:new Date().toISOString()});
  const get = (s,id) => {const i=s.items.find(x=>x.id===id); if(!i) throw Error('Unknown item'); return i;};
  function importMessage(s,m) {
    if (!m || typeof m.id!=='string' || !m.id || m.id.length>100 || s.items.some(x=>x.id===m.id)) throw Error('Duplicate or invalid ID');
    for (const k of ['from','subject','body','start','end']) if(typeof m[k]!=='string' || m[k].length>10000) throw Error('Invalid input');
    if (!/^[^\s@<>\r\n]+@[^\s@<>\r\n]+\.[^\s@<>\r\n]+$/.test(m.from) || /[\r\n]/.test(m.subject)) throw Error('Invalid email header');
    const range=m.body.match(/\b(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}) to (\d{4}-\d{2}-\d{2}T\d{2}:\d{2}) UTC\b/);
    const i={id:m.id,from:m.from,subject:m.subject,body:m.body,start:m.start || (range?range[1]:''),end:m.end || (range?range[2]:''),priority:/\b(urgent|asap)\b/i.test(m.subject+' '+m.body)?'High':'Normal',version:1,status:'pending',approvals:{},exported:[],draft:'Hello,\n\nThank you for your message. I will review your request and follow up.\n\nBest regards'};
    s.items.push(i); event(s,i,'imported'); return i;
  }
  function time(v) { if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v)) return NaN; const d=new Date(v+':00Z'); return Number.isFinite(+d) && d.toISOString().slice(0,16)===v ? +d : NaN; }
  function conflict(s,i) {const start=time(i.start),end=time(i.end); if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start) return 'Invalid UTC date/time or end is not after start'; return (s.items.some(x=>x.id!==i.id && x.approvals.calendar===snapshot(x) && time(x.start)<end && time(x.end)>start) || s.events.some(e=>e.action==='export' && e.detail==='calendar' && (()=>{const v=JSON.parse(e.content); return time(v[5])<end && time(v[6])>start;})())) ? 'Conflicts with an approved or exported calendar proposal' : '';}
  function approve(s,id,type) {const i=get(s,id); if(!['email','calendar'].includes(type)) throw Error('Unknown action'); if(type==='calendar' && conflict(s,i)) throw Error(conflict(s,i)); i.status='approved'; i.approvals[type]=snapshot(i); event(s,i,'approve',type);}
  function edit(s,id,patch) {const i=get(s,id); for(const k of Object.keys(patch)) if(!['draft','start','end'].includes(k) || typeof patch[k]!=='string' || patch[k].length>10000) throw Error('Invalid edit'); Object.assign(i,patch); i.version++; i.status='pending'; i.approvals={}; event(s,i,'edit');}
  function reject(s,id) {const i=get(s,id); i.status='rejected'; i.approvals={}; event(s,i,'reject');}
  const ical = s => s.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/[,;]/g,'\\$&').replace(/\r/g,'');
  function exportItem(s,id,type) { const i=get(s,id); if(!['email','calendar'].includes(type) || i.status!=='approved' || i.approvals[type]!==snapshot(i) || i.exported.includes(type+':'+i.version)) throw Error('Not approved or already exported'); if(type==='calendar' && conflict(s,i)) throw Error(conflict(s,i)); const text=type==='email' ? `To: ${i.from}\r\nSubject: Re: ${i.subject}\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\n${i.draft.replace(/\r?\n/g,'\r\n')}\r\n` : `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//RelayDesk//Local//EN\r\nBEGIN:VEVENT\r\nUID:${encodeURIComponent(i.id)}-${i.version}@relaydesk.local\r\nDTSTAMP:${new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'')}\r\nDTSTART:${i.start.replace(/[-:]/g,'')}00Z\r\nDTEND:${i.end.replace(/[-:]/g,'')}00Z\r\nSUMMARY:${ical(i.subject)}\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n`; i.exported.push(type+':'+i.version); event(s,i,'export',type); return text; }
  return {create,importMessage,approve,edit,reject,exportItem,conflict};
})();
if(typeof module!=='undefined') module.exports=Relay;
