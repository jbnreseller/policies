/* Loads the editable policy text and contact details from Supabase (public read only). The built-in text stays as a fallback. */
(function(){
 var SB=window.JBN_SB,UI=window.JBN_UI;if(!SB||!UI||!window.fetch){return}
 var app=document.getElementById('app'),slug=app.getAttribute('data-slug');
 function $(s,c){return (c||document).querySelector(s)}
 function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function inl(s){return esc(s).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>')}
 function ic(n,c){return '<svg class="'+(c||'i')+'" viewBox="0 0 24 24" aria-hidden="true"><use href="#L-'+esc(n)+'"/></svg>'}
 function bi(o,fn,tag,cls){o=o||{};fn=fn||inl;tag=tag||'span';var c=cls?' class="'+cls+'"':'';
  return '<'+tag+c+' lang="bn">'+fn(o.bn)+'</'+tag+'><'+tag+c+' lang="en">'+fn(o.en)+'</'+tag+'>'}
 function twotone(t){t=String(t||'');var i=t.lastIndexOf(' ');if(i<0){return '<span>'+esc(t)+'</span>'}return '<span>'+esc(t.slice(0,i+1))+'</span><span class="lm">'+esc(t.slice(i+1))+'</span>'}
 /* body markup -> HTML for one language */
 function body(txt){var out=[];var blocks=String(txt||'').replace(/\r/g,'').split(/\n\s*\n/);
  blocks.forEach(function(b){var L=b.split('\n').filter(function(x){return x.trim()});if(!L.length){return}
   if(L.every(function(x){return /^\s*-\s+/.test(x)})){out.push('<ul>'+L.map(function(x){return '<li>'+inl(x.replace(/^\s*-\s+/,''))+'</li>'}).join('')+'</ul>');return}
   if(L.every(function(x){return /^\s*\d+[.)]\s+/.test(x)})){out.push('<ol class="steps">'+L.map(function(x){return '<li>'+inl(x.replace(/^\s*\d+[.)]\s+/,''))+'</li>'}).join('')+'</ol>');return}
   var nm=/^!(info|warn|ok|bad)\s+/.exec(L[0]);
   if(nm&&L.length===1){var k=nm[1];var icn={info:'info',warn:'warn',ok:'checkc',bad:'ban'}[k];out.push('<div class="note '+k+'">'+ic(icn)+'<div>'+inl(L[0].slice(nm[0].length))+'</div></div>');return}
   if(L.every(function(x){return /^\s*\|.*\|\s*$/.test(x)})){var rows=L.map(function(x){return x.trim().replace(/^\||\|$/g,'').split('|').map(function(c){return c.trim()})});
    out.push('<div class="tw"><table><thead><tr>'+rows[0].map(function(c){return '<th>'+inl(c)+'</th>'}).join('')+'</tr></thead><tbody>'+rows.slice(1).map(function(r){return '<tr>'+r.map(function(c){return '<td>'+inl(c)+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>');return}
   out.push('<p>'+L.map(inl).join('<br>')+'</p>')});
  return out.join('')}
 /* a bilingual block: wrap each top-level element with its language */
 function bodyBi(o){o=o||{};function tag(h,l){return h.replace(/<(p|ul|ol|div)(\s|>)/g,function(m,t,e){return '<'+t+' lang="'+l+'"'+(e==='>'?'>':' ')}).replace(/<div class="(note [a-z]+|tw)"( lang="[a-z]+")?/g,function(m,c){return '<div class="'+c+'" lang="'+l+'"'})}
  function fix(h,l){var d=document.createElement('div');d.innerHTML=h;var kids=d.children;for(var i=0;i<kids.length;i++){kids[i].setAttribute('lang',l)}return d.innerHTML}
  return fix(body(o.bn),'bn')+fix(body(o.en),'en')}
 function get(path){return fetch(SB.url+'/rest/v1/'+path,{headers:{apikey:SB.key},cache:'no-store'}).then(function(r){if(!r.ok){throw new Error('http '+r.status)}return r.json()})}
 function merge(g,p){var out={},k,ks=['email','phone','whatsapp','telegram','facebook','youtube','website'];
  for(var i=0;i<ks.length;i++){k=ks[i];out[k]=(p&&p[k])||(g&&g[k])||''}
  var base=(window.JBN_STATIC||{});for(i=0;i<ks.length;i++){k=ks[i];if(!out[k]){out[k]=base[k]||''}}
  return out}
 function link(v,kind){if(!v){return ''}
  if(kind==='email'){return 'mailto:'+v}if(kind==='phone'){return 'tel:'+String(v).replace(/[^0-9+]/g,'')}if(kind==='whatsapp'){return UI.waHref(String(v))}return v}
 function contactCard(c,g,pn){var items=[['email','mail','Email'],['phone','phone',null],['whatsapp','chat','WhatsApp'],['telegram','send','Telegram'],['facebook','facebook','Facebook'],['youtube','youtube','YouTube'],['website','globe','Website']];
  var h='',any=false;
  items.forEach(function(it){var v=c[it[0]];if(!v){return}any=true;
   h+='<a class="row link" href="'+esc(link(v,it[0]))+'"'+(/^(email|phone)$/.test(it[0])?'':' target="_blank" rel="noopener"')+'><div class="tile sm">'+ic(it[1],'i big')+'</div><div class="rt"><b>'+(it[2]?esc(it[2]):bi({bn:'ফোন',en:'Phone'}))+'</b><p>'+esc(String(v).replace(/^mailto:/,''))+'</p></div>'+ic('chev','i go')+'</a>'});
  var extra='';
  if(g&&g.address&&(g.address.bn||g.address.en)){extra+='<p><b>'+bi({bn:'ঠিকানা',en:'Address'})+':</b> '+bi(g.address,esc)+'</p>'}
  if(g&&g.hours&&(g.hours.bn||g.hours.en)){extra+='<p><b>'+bi({bn:'সাপোর্ট সময়',en:'Support hours'})+':</b> '+bi(g.hours,esc)+'</p>'}
  var note=(pn&&(pn.bn||pn.en))?pn:(g&&g.note);if(note&&(note.bn||note.en)){extra+='<p class="mut">'+bi(note,esc)+'</p>'}
  if(!any&&!extra){return ''}
  return '<h3>'+bi({bn:'যোগাযোগ ও সাপোর্ট',en:'Contact and support'})+'</h3><div class="rows">'+h+'</div>'+extra}
 function render(page,all,g){
  var c=page.content||{};
  if(c.title&&(c.title.bn||c.title.en)){
   $('#jbn-h1').innerHTML='<h1 lang="bn">'+twotone(c.title.bn)+'</h1><h1 lang="en">'+twotone(c.title.en)+'</h1>';
   var cr=$('#jbn-crumb');if(cr){cr.innerHTML=bi(c.title,esc)}
   document.title=(c.title.en||c.title.bn)+' | Jbn Reseller'}
  if(c.sub){$('#jbn-intro').innerHTML='<p>'+bi(c.sub,esc)+'</p>'}
  if(c.version){$('#jbn-ver').textContent=c.version}
  if(c.effective){$('#jbn-eff').innerHTML=bi(c.effective,esc)}
  $('#jbn-sum').innerHTML=(c.summary||[]).map(function(s){return '<div class="row"><div class="tile">'+ic(s.icon||'info','i big')+'</div><div class="rt"><b>'+bi(s.title,esc)+'</b><p>'+bi(s.text,esc)+'</p></div></div>'}).join('');
  $('#jbn-secs').innerHTML=(c.sections||[]).map(function(s,i){return '<details class="acc sec" id="'+esc(s.id)+'"><summary><span class="num">'+(i+1)+'</span><span class="tt">'+bi(s.title,esc)+'</span>'+ic('chev','i chv')+'</summary><div class="body">'+bodyBi(s.body)+'</div></details>'}).join('');
  $('#jbn-faq').innerHTML=(c.faq||[]).map(function(f){return '<details class="acc faq"><summary><span class="num q">'+ic('info')+'</span><span class="tt">'+bi(f.q,esc)+'</span>'+ic('chev','i chv')+'</summary><div class="body">'+bi(f.a,function(x){return '<p>'+inl(x).replace(/\n/g,'<br>')+'</p>'},'div')+'</div></details>'}).join('');
  /* contact */
  var mc=merge(g&&g.value,c.contact);UI.applyContact(mc);
  var card=contactCard(mc,g&&g.value,c.note);var box=$('#jbn-contact');if(card){box.innerHTML=card;box.style.display=''}else{box.style.display='none'}
  UI.refilter();UI.openFirst();UI.openHash()}
 function others(all){var map={};all.forEach(function(p){map[p.slug]=p});
  [].slice.call(document.querySelectorAll('a[href]')).forEach(function(a){var h=a.getAttribute('href');var m=null;
   var files={'index.html':'home','privacy-policy.html':'privacy','terms-and-conditions.html':'terms','refund-and-return-policy.html':'refund','delivery-and-courier-policy.html':'shipping','wallet-deposit-withdrawal-policy.html':'payment','support-complaints-reports-policy.html':'support'};
   m=files[h];if(!m||m==='home'){return}var p=map[m];if(!p){return}
   if(!p.published){a.style.display='none';return}
   var t=p.content&&p.content.title;if(!t){return}
   var b=a.querySelector('.rt b');if(b){b.innerHTML=bi(t,esc)}else if(a.classList.contains('dl')){var s=a.querySelector('svg');a.innerHTML=(s?s.outerHTML:'')+bi(t,esc)}})}
 function safe(p,d){return p.catch(function(e){if(window.console){console.warn('Jbn live load:',e)}return d})}
 Promise.all([safe(get('policy_pages?select=slug,content,published'),null),safe(get('site_settings?key=eq.contact&select=value'),null)]).then(function(r){
  var all=r[0]||[],g=(r[1]||[])[0];var page=null;all.forEach(function(p){if(p.slug===slug){page=p}});
  if(all.length){others(all)}
  if(!page){if(g){var mc=merge(g.value,null);UI.applyContact(mc);var card=contactCard(mc,g.value,null);var box=$('#jbn-contact');if(card){box.innerHTML=card;box.style.display=''}}return}
  if(!page.published){$('#jbn-secs').innerHTML='<div class="note warn" lang="bn">'+ic('warn')+'<div>এই পেজটি এখন প্রকাশিত নেই।</div></div><div class="note warn" lang="en">'+ic('warn')+'<div>This page is not published right now.</div></div>';$('#jbn-faq').innerHTML='';$('#jbn-sum').innerHTML='';return}
  render(page,all,g);
 })
})();
