{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const part=k=>$('#c-'+k).content.cloneNode(true);
let ask;

/* ---------- dialogs ---------- */
const toast=$('#toast');let tt;
const say=m=>{toast.textContent=m;toast.hidden=false;clearTimeout(tt);tt=setTimeout(()=>toast.hidden=true,2000)};
const copy=(t,m)=>{try{navigator.clipboard.writeText(t).then(()=>say(m),()=>say('Press and hold to copy'))}catch(e){say('Press and hold to copy')}};
const open=d=>{d.showModal();document.body.classList.add('locked');const s=d.querySelector('.case-scroll');if(s)s.scrollTop=0};
$$('dialog').forEach(d=>{
  d.addEventListener('close',()=>{if(!$('dialog[open]'))document.body.classList.remove('locked')});
  d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-close]'))d.close()});
});

/* ---------- tabs: each has its own link, such as #writing ---------- */
const tabs=$$('[data-tab]'),keys=tabs.map(b=>b.dataset.tab);
const tab=(k,user)=>{
  tabs.forEach(b=>{const on=b.dataset.tab===k;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;
    if(on)$('.tabs').scrollTo({left:b.offsetLeft-60,behavior:calm||!user?'auto':'smooth'})});
  $('#panel').replaceChildren(part(k));
  const y=$('.feed').getBoundingClientRect().top;if(user&&y<0)scrollBy(0,y);
};
$('.tabs').addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d)return;
  e.preventDefault();const b=tabs[(tabs.indexOf(document.activeElement)+d+tabs.length)%tabs.length];b.focus();b.click()});
const sheet=k=>{$('#sheet-in').replaceChildren(part(k));open($('#sheet'))};
// links shared from the previous site keep working
const OLD={programs:'work',gallery:'photos',approach:'about'};
const route=()=>{const h=location.hash.slice(1),k=OLD[h]||h;
  tab(keys.includes(k)?k:'work');
  if(h==='contact'&&!$('#sheet').open)sheet('contact');
  if(/^case-(batik|ecoprint|kumpul|bread|fish)$/.test(h)&&!$('#'+h).open)open($('#'+h))};
addEventListener('hashchange',route);route();

/* ---------- one click handler, since content is cloned ---------- */
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.open)sheet(d.open);
  else if(d.case)open($('#case-'+d.case));
  else if('req' in d)ask(d.req);
  else if('copy' in d)copy('villajabbar11@gmail.com','Email copied');
  else if(d.tab){tab(d.tab,true);history.replaceState(null,'','#'+d.tab)}
});

/* ---------- request form: only sends from the live site ---------- */
{
  const LIVE=location.hostname==='villajebe.github.io',END='https://formspree.io/f/mbgdpobj',OWNER='villajabbar11@gmail.com';
  const form=$('#req-form'),done=$('#req-done'),v=id=>$('#'+id).value.trim();
  const err=(id,m)=>{$('#'+id+'-err').textContent=m;$('#'+id).closest('.field')?.classList.toggle('bad',!!m);return !m};
  ask=k=>{form.hidden=false;done.hidden=true;$('#rq-doc').value=k;open($('#req-dialog'))};
  form.addEventListener('submit',async e=>{
    e.preventDefault();const em=v('rq-email');
    const ok=[err('rq-name',v('rq-name')?'':'Enter your name.'),err('rq-email',/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)?'':'Enter an email like name@example.com.'),err('rq-org',v('rq-org')?'':'Enter your organisation.'),err('rq-doc',v('rq-doc')?'':'Choose the document you need.'),err('rq-purpose',v('rq-purpose').length>=10?'':'Tell me briefly how you will use it.'),err('rq-agree',$('#rq-agree').checked?'':'Please confirm how you will use the document.')];
    if(ok.includes(false)){(form.querySelector('.bad input,.bad select,.bad textarea')||$('#rq-agree')).focus();return}
    const doc=$('#rq-doc').selectedOptions[0].text,data={name:v('rq-name'),email:em,organisation:v('rq-org'),document:doc,purpose:v('rq-purpose'),_subject:'Document request: '+doc};
    const msg=`Hi Villa,\n\nI would like to request access to: ${doc}\n\nName: ${data.name}\nEmail: ${em}\nOrganisation: ${data.organisation}\nPurpose: ${data.purpose}\n\nI will use the document only for the purpose above and will not share it further without permission.\n`;
    const end=(t,x,fb)=>{form.hidden=true;done.hidden=false;$('#req-done-title').textContent=t;$('#req-done-text').textContent=x;$('#req-fallback').hidden=!fb;$('#req-msg').value=msg;$('#req-mail').href=`mailto:${OWNER}?subject=${encodeURIComponent(data._subject)}&body=${encodeURIComponent(msg)}`};
    if(!LIVE)return end('Preview only','Nothing was sent. On the live site this request goes to Villa by email.',true);
    const b=$('#rq-submit');b.disabled=true;
    try{const r=await fetch(END,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data)});if(!r.ok)throw 0;end('Request sent',`Thank you. I will reply to ${em}.`,false);form.reset()}
    catch(x){end('Almost done',`The form could not send your request. Send the request below to ${OWNER}.`,true)}
    b.disabled=false;
  });
  $('#req-copy').addEventListener('click',()=>copy($('#req-msg').value,'Request copied'));
}
}
