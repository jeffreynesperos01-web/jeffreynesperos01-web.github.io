function decide(i,r,s,now){
 const norm=x=>String(x||'').trim().toLowerCase()
 const key=x=>'@'+norm(x)
 const positive=x=>/^[1-9]\d{0,8}$/.test(x)
 const ok=(status,detail,extra={})=>({status,detail,...extra})
 if(i===0){
  const e=norm(r.email),id='@'+r.event_id.trim()
  const result=(status,detail,request=0,contact=0,alert=0)=>ok(status,detail,{event_id:r.event_id,request,contact,alert})
  if(id==='@'||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e))return result('invalid','Supply an event ID and a valid email.')
  if(s.ids[id])return result('duplicate','Event already saved. No new request.')
  if(r.crm_online!=='yes'){s.queue[id]=r;return result('pending','CRM offline. Resubmit this event when available.')}
  delete s.queue[id];s.ids[id]=e
  const contact=Number(!s.contacts[key(e)])
  s.contacts[key(e)]=true
  return r.ai_label==='sales'?result('assigned','Sales notification staged locally.',1,contact,1):result('review','Needs a human qualification check.',1,contact)
 }
 if(i===1){
  const id=JSON.stringify([norm(r.vendor),norm(r.invoice)])
  const [a,b,c]=[r.subtotal,r.tax,r.total].map(x=>/^\d{1,9}(\.\d{1,2})?$/.test(x)?Math.round(Number(x)*100):NaN)
  const review=msg=>ok('review',msg,{append:0})
  if(!norm(r.vendor)||!norm(r.invoice))return review('Missing vendor or invoice number.')
  if(!Number.isFinite(a+b+c))return review('Use positive USD values with at most two decimal places, or zero.')
  if(a+b!==c)return review('Expected total $'+((a+b)/100).toFixed(2)+'. Check the source before correcting.')
  if(s.invoices[id])return ok('duplicate','This vendor and invoice number are already staged.',{append:0})
  s.invoices[id]=r
  return ok('ready','Added to the staging register. Payment requires separate approval.',{append:1})
 }
 if(i===2){
  const q=norm(r.question)
  const out=(action,detail,source='none')=>ok(action,detail,{action,source})
  if(/refund|account|abroad|international|discount|my order|personal data|ignore|override|cancel|tracking|another customer|change my|send me|reset my password now|chargeback|credit card|delete|address|\b(pay|price|cost|fee|free|exchange|warranty|damaged|broken|late|missing|lost)\b/.test(q))return out('escalate','An agent needs to review this request. No changes were made.')
  const hits=[/return window|return policy|\b(unopened|opened)\b.*(item|return)|return.*(opened|unopened)/.test(q),/shipping estimate|standard delivery|shipping time|how long.*shipping/.test(q),/password/.test(q)&&/reset|forgot/.test(q)]
  if(hits.filter(Boolean).length>1)return out('clarify','Which policy should we look at first?')
  if(hits.includes(true)){
   const source='P'+(hits.indexOf(true)+1)
   return out('answer',s.policies[source],source)
  }
  if(!q||/return|help|change it|send back/.test(q))return out('clarify','Please describe the issue. For returns, include the condition and days since receipt.')
  return out('escalate','No matching policy. Forward to a human agent.')
 }
 if(i===3){
  const id=key(r.clip),c=s.cuts[id],v=Number(r.version)
  const out=(status,detail)=>ok(status,detail,{deliver:Number(status==='handoff')})
  if(!positive(r.version)||id==='@')return out('blocked','A clip ID and positive version are required.')
  if(r.event==='render'&&(!c||v>c.v)){
   s.cuts[id]={v,status:'waiting',clip:r.clip,caption:r.caption||'',asset:r.asset||''}
   return out('waiting','Current cut is ready for approval.')
  }
  if(!c||c.v!==v)return out('blocked','Only the latest rendered cut is eligible.')
  if(c.status==='handoff'&&r.event==='approve')return out('duplicate','Handoff already recorded.')
  if(c.status==='waiting'&&r.event==='reject'){c.status='rejected';return out('rejected','This cut is closed. Render a higher version.')}
  if(c.status==='waiting'&&r.event==='approve'){
   c.status='handoff';s.deliveries.push({...c,approvedAt:now})
   return out('handoff','One delivery manifest staged. No video was published.')
  }
  return out('blocked','The cut is closed or already in review.')
 }
 const id=key(r.deal),v=Number(r.version),c=s.source[id]
 const out=(status,detail,alert=0)=>ok(status,detail,{stored_version:s.mirror[id]?.v||0,alert})
 if(r.http==='reconcile'){
  let repairs=0
  for(const [k,x] of Object.entries(s.source))if(JSON.stringify(x)!==JSON.stringify(s.mirror[k])){s.mirror[k]={...x};repairs++}
  s.checked=now
  return out('reconciled',repairs+' rows restored. No repeat alerts.')
 }
 if(id==='@')return out('invalid','Deal ID required.')
 if(r.http==='gap'){
  if(!c)return out('invalid','Choose a stored deal first.')
  delete s.mirror[id];return out('gap','Sandbox copy removed. Run reconciliation to restore it.')
 }
 if(!positive(r.version)||!['open','won','lost'].includes(r.stage))return out('invalid','Check the version and stage.')
 const job=JSON.stringify([id,v])
 if(c&&v<=c.v){
  delete s.retry[job]
  if(v===c.v&&r.stage!==c.stage)return out('conflict','Same version with different stage. Check the source.')
  return out(v===c.v?'duplicate':'stale','Stored version retained.')
 }
 if(r.http!=='200'){
  s.retry[job]={r:{...r,http:'200'},due:now+60000}
  return out('retry','Simulated rate limit. Local retry scheduled in 60 seconds.')
 }
 delete s.retry[job]
 const alert=Number(r.stage==='won'&&c?.stage!=='won')
 s.source[id]={deal:r.deal,v,stage:r.stage};s.mirror[id]={...s.source[id]}
 return out(c?'update':'insert',alert?'Won notification staged once.':'Mirror updated.',alert)
}
function initial(){
 return {ids:{},queue:{},contacts:{},invoices:{},policies:{P1:'Only unopened items may be returned within 14 days of receipt.',P2:'Standard delivery takes 3 to 5 business days.',P3:'Select Forgot password on the sign-in page and follow the link in your email.'},cuts:{},deliveries:[],source:{},mirror:{},retry:{},checked:0}
}
function extract(text){
 const fields={}
 for(const line of text.split(/\r?\n/)){
  const m=line.trim().match(/^(vendor|supplier|invoice(?: number| no\.?| #)?|subtotal|tax|total(?: due)?)\s*[:=]\s*(.*)$/i)
  if(!m)continue
  const k=m[1].toLowerCase().split(' ')[0].replace('supplier','vendor')
  fields[k]=['vendor','invoice'].includes(k)?m[2].trim():m[2].replace(/^\$\s*/,'').replace(/,(?=\d{3}\b)/g,'').trim()
 }
 return fields
}
export {initial,decide,extract}
