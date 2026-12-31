/* ALMECO construction calculators. MIT licence. No tracking, nothing is sent anywhere. */
(function(root){
'use strict';
var FT=0.3048, IN=0.0254, YD3=0.764554857984, LB=0.45359237, STON=907.18474, SY=0.83612736;
/* Pure functions. All input and output in SI units (m, kg, m3), so that tests can call them. */
var F={
 pit:function(i){ // L,W,D m; s horizontal per 1 vertical; keep m3; swell; truck m3; load kg; dens kg/m3 in the ground
  var L=i.L,W=i.W,D=i.D,s=i.s, a=L*W, t=(L+2*s*D)*(W+2*s*D), m=(L+s*D)*(W+s*D), V=D/6*(a+4*m+t);
  var out=Math.max(0,V-i.keep), loose=out*(1+i.swell), mass=out*i.dens;
  var tv=i.truck>0?Math.ceil(loose/i.truck-1e-9):0, tm=i.load>0?Math.ceil(mass/i.load-1e-9):0;
  return {V:V,top:[L+2*s*D,W+2*s*D],out:out,loose:loose,mass:mass,tv:tv,tm:tm,trips:Math.max(tv,tm),short:i.keep>V};
 },
 bar:function(d,n,len,lap){ var kgm=Math.PI/4*d*d*7850; return {kgm:kgm,kg:kgm*n*len*(1+lap)}; },
 concrete:function(i){ var net=i.shape==='col'?Math.PI/4*i.L*i.L*i.H*i.n:i.L*i.W*i.H*i.n, order=net*(1+i.waste);
  var step=i.step||0.5; order=Math.ceil(order/step-1e-9)*step; var full=Math.floor(order/i.truck+1e-9), last=order-full*i.truck; if(last<1e-9)last=0;
  return {net:net,order:order,trucks:full+(last>0?1:0),full:full,last:last,minutes:(full+(last>0?1:0))*i.gap}; },
 dew:function(t,rh){ var a=17.62,b=243.12,g=Math.log(rh/100)+a*t/(b+t); return b*g/(a-g); },
 price:function(i){ var p=i.price,c=i.cost,d=i.disc,np=p*(1-d),pr=p-c,left=np-c; return {profit:pr,margin:pr/p,markup:c>0?pr/c:0,newPrice:np,cut:p*d,left:left,leftShare:left/np,eaten:pr>0?p*d/pr:Infinity,max:pr/p}; },
 target:function(cost,m){ return {right:cost/(1-m),wrong:cost*(1+m),wrongMargin:m/(1+m)}; },
 asphalt:function(i){ return {tonnes:i.area*i.th*i.dens/1000, real:i.used>0?i.used*1000/(i.area*i.dens):0}; }
};
root.ALMECO=F;
if(typeof document==='undefined')return;
var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var f=function(v,d){ if(!isFinite(v))return '–'; d=d||0; var s=Math.abs(v).toFixed(d), p=s.split('.'); p[0]=p[0].replace(/\B(?=(\d{3})+$)/g,','); return (v<0&&+s!==0?'\u2212':'')+p.join('.'); };
var form=$('form[data-calc]'); if(!form)return;
var kind=form.dataset.calc, us=false, out=$('#out'), pic=$('#pic');
var C=JSON.parse($('#defs').textContent);
function el(n){return form.elements[n]}
function val(n){ var e=el(n); if(!e)return NaN; var s=String(e.value).trim().replace(/\s/g,''); if(/^-?\d+,\d{1,2}$/.test(s))s=s.replace(',','.'); else s=s.replace(/,/g,''); return s===''?NaN:+s; }
function labels(){ $$('[data-m]').forEach(function(e){e.textContent=us?e.dataset.u:e.dataset.m}); }
function fill(sys){ C.fields.forEach(function(k){ if(el(k[0])) el(k[0]).value=sys?k[2]:k[1]; }); }
function bad(list){ var ok=true; list.forEach(function(k){ var e=el(k[0]), v=val(k[0]), b=!isFinite(v)||v<k[1]||(k[2]!==undefined&&v>k[2]); e.setAttribute('aria-invalid',b?'true':'false'); if(b)ok=false; }); if(!ok){ out.innerHTML='<p class="warn">Check the marked fields. They need a number in a sensible range.</p>'; if(pic)pic.innerHTML=''; } return ok; }
function big(n,t){ return '<p class="big"><b>'+n+'</b> '+t+'</p>'; }
function rows(r){ return '<table><tbody>'+r.map(function(x){return '<tr'+(x[2]?' class="'+x[2]+'"':'')+'><th scope="row">'+x[0]+'</th><td>'+x[1]+'</td></tr>'}).join('')+'</tbody></table>'; }
function tx(x,y,t,a,c,s){ return '<text x="'+x+'" y="'+y+'" text-anchor="'+(a||'start')+'"'+(c?' fill="'+c+'"':'')+' font-size="'+(s||15)+'">'+t+'</text>'; }
var run={
 pit:function(){ if(!bad([['L',0.01],['W',0.01],['D',0.01],['s',0,5],['keep',0],['swell',0,100],['truck',0.1],['load',0.1],['dens',1]]))return;
  var l=us?FT:1,v=us?YD3:1, r=F.pit({L:val('L')*l,W:val('W')*l,D:val('D')*l,s:val('s'),keep:val('keep')*v,swell:val('swell')/100,truck:val('truck')*v,load:val('load')*(us?STON:1000),dens:us?val('dens')*LB/YD3:val('dens')*1000});
  var U=us?' yd³':' m³', w=us?' short tons':' t', wm=us?STON:1000;
  out.innerHTML=big(f(r.trips),r.trips===1?'truck trip':'truck trips')+rows([['Soil in the ground',f(r.V/v)+U],['Stays on site for backfill',f(Math.min(val('keep'),r.V/v))+U],['Leaves the site, in the ground',f(r.out/v)+U],['The same soil, loose',f(r.loose/v)+U,'hi'],['Weight',f(r.mass/wm)+w],['Trips by volume',f(r.tv),r.tv>=r.tm?'hi':''],['Trips by weight',f(r.tm),r.tm>r.tv?'hi':''],['Top of the pit',f(r.top[0]/l,1)+' × '+f(r.top[1]/l,1)+(us?' ft':' m')]])+(r.short?'<p class="warn">The backfill is larger than the pit. No soil leaves the site.</p>':'')+(r.tm>r.tv?'<p class="note">The weight decides here. A full body would be too heavy.</p>':'<p class="note">The volume decides here.</p>');
  var B=val('L'),T=r.top[0]/l,k=420/Math.max(T,1e-6),bw=B*k,d=Math.min(150,Math.max(34,val('D')*k)),x0=260-bw/2,x1=260+bw/2;
  pic.innerHTML='<svg viewBox="0 0 520 240" role="img" aria-label="Section through the pit"><path d="M10 46H'+(260-210)+'L'+x0+' '+(46+d)+'H'+x1+'L'+(260+210)+' 46H510V226H10Z" fill="#E3D3BF"/><path d="M10 46H50L'+x0+' '+(46+d)+'H'+x1+'L470 46H510" fill="none" stroke="#6B4A2B" stroke-width="2.5"/><path d="M50 34H470M50 28v12M470 28v12" stroke="#14232C" fill="none"/>'+tx(260,26,'top '+f(T,1)+(us?' ft':' m'),'middle')+tx(260,46+d+22,'bottom '+f(B,1)+(us?' ft':' m'),'middle')+tx(260,46+d/2+5,'depth '+f(val('D'),1)+(us?' ft':' m'),'middle')+'</svg>';
 },
 rebar:function(){ var tot=0,ok=false,h='',lap=val('lap'); if(!isFinite(lap)||lap<0)lap=0; var l=us?FT:1;
  $$('[data-row]',form).forEach(function(tr){ var d=+$('select',tr).value, n=+$('[name=n]',tr).value, len=+String($('[name=len]',tr).value).replace(',','.'); var o=$('output',tr); if(d>0&&n>0&&len>0){ var r=F.bar(d/1000,n,len*l,lap/100); tot+=r.kg; ok=true; o.textContent=f(us?r.kg/LB:r.kg,us?0:1); } else o.textContent=''; });
  if(!ok){ out.innerHTML='<p class="warn">Fill in at least one line: size, number of bars and length.</p>'; return; }
  out.innerHTML=big(us?f(tot/LB):f(tot),us?'lb':'kg')+rows([['Tonnes',f(tot/1000,2)+' t'],['Short tons',f(tot/STON,2)],['Laps and waste included',f(lap,1)+'%']])+'<p class="note">Order in whole bars of the length that your supplier has. The weight does not tell you the offcuts.</p>';
 },
 concrete:function(){ var col=el('shape').value==='col'; $('#fw').hidden=col; $('#lL').textContent=col?'Diameter':'Length'; $('#lH').textContent=col?'Height':'Thickness or height'; $('#uH').textContent=us?(col?'ft':'in'):(col?'m':'mm');
  if(!bad([['L',0.001],['H',0.001],['n',1],['waste',0,100],['truck',0.5],['gap',0]].concat(col?[]:[['W',0.001]])))return;
  var l=us?FT:1,v=us?YD3:1,h=us?IN:0.001; if(col)h=l; var r=F.concrete({shape:el('shape').value,L:val('L')*l,W:col?0:val('W')*l,H:val('H')*h,n:Math.round(val('n')),waste:val('waste')/100,truck:val('truck')*v,gap:val('gap'),step:0.5*v});
  var U=us?' yd³':' m³';
  out.innerHTML=big(f(r.order/v,1),us?'yd³ to order':'m³ to order')+rows([['Net volume',f(r.net/v,2)+U],['With '+f(val('waste'),1)+'% extra, rounded up to 0.5',f(r.order/v,1)+U,'hi'],['Trucks',f(r.trucks)],['Load of the last truck',f((r.last||Math.min(r.order,val('truck')*v))/v,1)+U],['Time from the first to the last truck',(r.trucks>1?(function(m){return (Math.floor(m/60)?Math.floor(m/60)+' h ':'')+Math.round(m%60)+' min'})((r.trucks-1)*val('gap')):'one truck')]])+(r.last>0&&r.last/(val('truck')*v)<0.35&&r.full>0?'<p class="note">The last truck is mostly empty. Check the thickness on site before you order it: many suppliers charge for a small load.</p>':'');
  var s='',N=Math.min(r.trucks,12); for(var i=0;i<N;i++){ var q=(i===r.trucks-1&&r.last>0)?r.last/(val('truck')*v):1, x=8+(i%6)*84,y=10+Math.floor(i/6)*74; s+='<g transform="translate('+x+' '+y+')"><rect x="0" y="8" width="50" height="32" rx="14" fill="#fff" stroke="#075E62" stroke-width="2"/><rect x="2" y="'+(10+28*(1-q))+'" width="46" height="'+28*q+'" rx="'+(q>0.8?12:3)+'" fill="#8FB7B5"/><path d="M52 18h12l8 10v12H52z" fill="#075E62"/><circle cx="14" cy="46" r="6" fill="#14232C"/><circle cx="34" cy="46" r="6" fill="#14232C"/><circle cx="62" cy="46" r="6" fill="#14232C"/></g>'; }
  pic.innerHTML='<svg viewBox="0 0 520 '+(N>6?146:72)+'" role="img" aria-label="'+r.trucks+' trucks">'+s+'</svg>'+(r.trucks>12?'<p class="note">The picture shows the first 12 trucks.</p>':'');
 },
 dew:function(){ if(!bad([['t',us?-22:-30,us?140:60],['rh',1,100],['surf',us?-40:-40,us?212:100],['lim',0,us?36:20]]))return;
  var c=function(x){return us?(x-32)/1.8:x}, b=function(x){return us?x*1.8+32:x}, U=us?' °F':' °C', t=c(val('t')),s=c(val('surf')),lim=us?val('lim')/1.8:val('lim'),d=F.dew(t,val('rh')),m=s-d,ok=m>=lim-1e-9;
  out.innerHTML='<p class="big '+(ok?'ok':'no')+'"><b>'+(ok?'Dry enough':'Stop')+'</b></p>'+rows([['Dew point',f(b(d),1)+U,'hi'],['Surface is above the dew point by',f(us?m*1.8:m,1)+(us?' °F':' °C'),ok?'':'hi'],['Limit that you typed',f(val('lim'),1)+(us?' °F':' °C')],['Lowest surface temperature for this air',f(b(d+lim),1)+U]])+'<p class="note">'+(ok?'Measure again before each layer and when the weather changes.':(m<=0?'Water forms on this surface now, even if you do not see it.':'The surface is dry now, but the reserve is too small for changes in the weather.'))+'</p>';
  var lo=Math.min(d,s,t)-3,hi=Math.max(d,s,t)+3,X=function(v){return 30+460*(v-lo)/(hi-lo)};
  pic.innerHTML='<svg viewBox="0 0 520 130" role="img" aria-label="Dew point and surface temperature on one scale"><rect x="30" y="58" width="'+(X(d)-30)+'" height="20" fill="#9DB9CC"/><rect x="'+X(d)+'" y="58" width="'+Math.max(0,Math.min(490,X(d+lim))-X(d))+'" height="20" fill="#F2B84B"/><rect x="'+Math.min(490,X(d+lim))+'" y="58" width="'+Math.max(0,490-X(d+lim))+'" height="20" fill="#A9CDB4"/><path d="M'+X(s)+' 48V88" stroke="#14232C" stroke-width="3"/>'+tx(X(s),40,'surface '+f(b(s),1)+U,X(s)>400?'end':X(s)<120?'start':'middle')+'<path d="M'+X(d)+' 58V96" stroke="#14232C"/>'+tx(X(d),114,'dew point '+f(b(d),1)+U,X(d)>400?'end':X(d)<120?'start':'middle')+'</svg><p class="note">Blue: water. Yellow: too close. Green: work may start.</p>';
 },
 price:function(){ if(!bad([['price',0.01],['cost',0],['disc',0,100],['want',0,95]]))return;
  var i={price:val('price'),cost:val('cost'),disc:val('disc')/100},r=F.price(i),g=F.target(i.cost,val('want')/100),n=function(v){return f(v,Math.abs(i.price)<1000?2:0)};
  out.innerHTML=(r.profit>0?big(f(r.eaten*100,0)+'%','of your profit goes to the discount'):'<p class="big no"><b>No profit</b> in this price, even without a discount</p>')+rows([['Profit in the full price, and its part of the price',n(r.profit)+' ('+f(r.margin*100,1)+'%)'],['Discount',n(r.cut)],['Profit after the discount',n(r.left),r.left<0?'bad':'hi'],['New price',n(r.newPrice)],['Largest discount without a loss',f(Math.max(0,r.max)*100,1)+'%']])+(r.left<0?'<p class="warn">After this discount you pay for the job.</p>':'')+
   '<h3>What each discount leaves</h3><table class="t3"><thead><tr><th scope="col">Discount</th><th scope="col">Price</th><th scope="col">Profit left</th></tr></thead><tbody>'+[1,2,3,5,7,10].map(function(d){var q=F.price({price:i.price,cost:i.cost,disc:d/100});return '<tr'+(q.left<0?' class="bad"':'')+'><td>'+d+'%</td><td>'+n(q.newPrice)+'</td><td>'+n(q.left)+'</td></tr>'}).join('')+'</tbody></table>'+
   '<h3>Price for a profit of '+f(val('want'),1)+'%</h3>'+rows([['Cost ÷ (1 − '+f(val('want')/100,3)+')',n(g.right),'hi'],['If you only add '+f(val('want'),1)+'% to the cost, and the profit then',n(g.wrong)+' ('+f(g.wrongMargin*100,1)+'%)']]);
  var P=i.price,cw=Math.max(0,Math.min(1,i.cost/P))*460,lw=Math.max(0,Math.min(1,r.left/P))*460,dw=460-Math.min(460,cw)-lw;
  pic.innerHTML='<svg viewBox="0 0 520 96" role="img" aria-label="Cost, profit left and discount as parts of the price"><rect x="30" y="34" width="'+cw+'" height="30" fill="#8FB7B5"/><rect x="'+(30+cw)+'" y="34" width="'+lw+'" height="30" fill="#075E62"/><rect x="'+(30+cw+lw)+'" y="34" width="'+Math.max(0,dw)+'" height="30" fill="#F2B84B"/>'+tx(30,24,'cost')+tx(490,24,'profit and discount','end')+tx(30,86,'dark: profit that is left')+tx(490,86,'yellow: discount','end')+'</svg>';
 },
 asphalt:function(){ if(!bad([['L',0.01],['W',0.01],['th',0.1],['dens',1],['used',0]]))return;
  var l=us?FT:1,h=us?IN:0.001,w=us?STON:1000, r=F.asphalt({area:val('L')*val('W')*l*l,th:val('th')*h,dens:us?val('dens')*LB/(FT*FT*FT):val('dens')*1000,used:val('used')*w/1000}), need=r.tonnes*1000/w, U=us?' short tons':' t', H=us?' in':' mm', real=r.real/h, dif=real-val('th');
  out.innerHTML=big(f(need,1),us?'short tons for the layer':'t for the layer')+rows([['Area',us?f(val('L')*val('W')/9)+' yd²':f(val('L')*val('W'))+' m²'],['Weight of the layer for one '+(us?'yd²':'m²'),us?f(need*2000/(val('L')*val('W')/9))+' lb':f(need*1000/(val('L')*val('W')),1)+' kg']].concat(val('used')>0?[['Mix from the tickets',f(val('used'),1)+U],['Average thickness that you really have',f(real,us?2:1)+H,'hi'],['Difference to the design',(dif>0?'+':'')+f(dif,us?2:1)+H,dif<0?'bad':'']]:[]))+(val('used')>0?'<p class="note">This is an average. One place can be thinner. Cores show the thickness in one point.</p>':'<p class="note">Type the tonnes from the delivery tickets, and you see the average thickness that was laid.</p>');
  var k=val('used')>0?Math.max(0.05,Math.min(1.5,real/val('th'))):1; pic.innerHTML='<svg viewBox="0 0 520 150" role="img" aria-label="Design thickness and real thickness"><rect x="10" y="110" width="500" height="32" fill="#D8CDBD"/><rect x="10" y="50" width="240" height="60" fill="#4A555B"/>'+(val('used')>0?'<rect x="270" y="'+(110-60*k)+'" width="240" height="'+60*k+'" fill="'+(dif<0?'#A33B20':'#4A555B')+'"/><path d="M262 50H512" stroke="#14232C" stroke-dasharray="6 5"/>'+tx(390,16,'laid '+f(real,us?2:1)+H,'middle'):'')+tx(130,16,'design '+f(val('th'),us?2:0)+H,'middle')+'</svg>';
 }
};
function link(){ var q=[]; $$('input[name],select[name]',form).forEach(function(e){ if(e.type==='radio'){ if(e.checked)q.push('u='+e.value); } else q.push(e.name+'='+encodeURIComponent(e.value)); }); return location.origin+location.pathname+'#'+q.join('&'); }
function load(){ var h=location.hash.slice(1); if(!h)return false; var cnt={},seen=false; h.split('&').forEach(function(p){ var k=p.split('='),n=k[0],v=decodeURIComponent(k[1]||'').slice(0,20); if(n==='u'){ us=v==='us'; var r=$('input[name=units][value='+(us?'us':'metric')+']',form); if(r)r.checked=true; seen=true; return; } var L=$$('input,select',form).filter(function(e){return e.name===n&&e.type!=='radio'}); cnt[n]=cnt[n]||0; if(L[cnt[n]]){L[cnt[n]].value=v;seen=true} cnt[n]++; }); return seen; }
function go(){ labels(); run[kind](); }
if(!load()&&C.fields)fill(false);
form.addEventListener('input',function(e){ if(e.target.name==='units'){ us=e.target.value==='us'; if(kind==='rebar')rebarUnits(); else { fill(us); if(kind==='concrete')el('shape').value='box'; } } go(); });
if(kind==='concrete')el('shape').addEventListener('change',function(){ var col=el('shape').value==='col'; el('L').value=col?(us?1.5:0.4):(us?80:24); el('H').value=col?(us?10:3):(us?6:150); el('n').value=col?12:1; go(); });
form.addEventListener('submit',function(e){e.preventDefault();go()});
function rebarUnits(){ $$('[data-row]',form).forEach(function(tr,i){ var s=$('select',tr),D=C.bars[us?1:0]; s.innerHTML='<option value="">–</option>'+D.map(function(b){return '<option value="'+b[1]+'">'+b[0]+'</option>'}).join(''); var ex=C.rows[us?1:0][i]; if(ex){s.value=ex[0];$('[name=n]',tr).value=ex[1];$('[name=len]',tr).value=ex[2]} }); }
if(kind==='rebar'){ var had=location.hash.length>1; rebarUnits(); if(had)load(); else el('lap').value=8; }
var cp=$('#copy'); if(cp)cp.addEventListener('click',function(){ var u=link(),done=function(){cp.textContent='Link copied';setTimeout(function(){cp.textContent='Copy a link to this result'},1800)}; if(navigator.clipboard)navigator.clipboard.writeText(u).then(done,function(){location.hash=u.split('#')[1]}); else location.hash=u.split('#')[1]; });
go();
})(typeof window!=='undefined'?window:globalThis);
