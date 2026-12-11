'use strict';
(() => {
  const SITE='https://cities0809.github.io/Business_Cards_System/';
  const $=s=>document.querySelector(s), el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
  const isPreview=!!window.CITIES_PREVIEW;
  let en=false;try{en=localStorage.getItem('cities-public-language')==='en';}catch(_){}
  const t=(zh,english)=>en?english:zh, pick=(a,b)=>en?(b||a||''):(a||b||'');
  let profile={},professional={},modules=[];
  let profileReady=false,profileError='',profileTask=null,professionalReady=false,professionalTask=null,circleReady=false,circleTask=null,circleError='';
  const safeText=(v,n=2000)=>typeof v==='string'?v.slice(0,n):'';
  function https(v,notion=false){try{const u=new URL(v);if(u.protocol!=='https:'||u.username||u.password)return '';if(notion&&!/(^|\.)(notion\.so|notion\.site|notion\.com)$/i.test(u.hostname))return '';return u.href;}catch(_){return '';}}
  function cleanProfile(raw){const p={};for(const k of ['zh','en','companyZh','companyEn','roleZh','roleEn','department','email','phone','ext','mobile','website','addressZh','addressEn','taxId','intro'])p[k]=safeText(raw?.[k]);for(const k of ['avatar','front','back']){const v=raw?.[k];if(typeof v==='string'&&v.length<=500000&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v))p[k]=v;}return p;}
  const HERO_DEFAULTS={heroKickerZh:'城市 × 工程 × 科技 × 生活',heroKickerEn:'Cities × Engineering × Technology × Life',heroTitleZh:'在自己的麥田裡，持續耕耘，自在生長。',heroTitleEn:'Cultivate your own field. Keep growing, freely and steadily.',heroTagline:'Keep growing. Keep creating. Keep exploring.'};
  function cleanProfessional(raw){const p={};if(!raw||raw.schema!==1)return p;for(const k of ['introZh','introEn','familyZh','givenZh','familyEn','givenEn'])p[k]=safeText(raw[k]);for(const k of Object.keys(HERO_DEFAULTS))p[k]=safeText(raw[k],250).trim();p.notionUrl=https(raw.notionUrl,true);for(const g of ['career','projects','education','credentials'])p[g]=(Array.isArray(raw[g])?raw[g]:[]).slice(0,30).map(r=>Object.fromEntries(['titleZh','titleEn','orgZh','orgEn','period','detailZh','detailEn'].map(k=>[k,safeText(r?.[k])]))).filter(r=>r.titleZh||r.titleEn);return p;}
  function cleanModules(raw){return (Array.isArray(raw)?raw:[]).slice(0,50).filter(m=>m&&m.enabled!==false&&m.visible!==false).map(m=>({zh:safeText(m?.zh,150),en:safeText(m?.en,150),url:https(m?.url)||(/^#\/(about|portfolio|tools)$/.test(m?.url)?m.url:'')})).filter(m=>m.url&&(m.zh||m.en));}
  function extLink(label,url,cls='btn'){const a=el('a',cls,label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
  function btn(label,fn,cls=''){const b=el('button',cls,label);b.type='button';b.onclick=fn;return b;}
  function show(title,content){const out=$('#modalBody');out.replaceChildren(el('h2','',title),content);if(!$('#modal').open)$('#modal').showModal();}
  function showOriginal(){const box=el('div');for(const [k,zh,english] of [['front','正面','Front'],['back','背面','Back']])if(profile[k]){const img=el('img');img.src=profile[k];img.alt=t(zh,english);box.append(el('p','meta',t(zh,english)),img);}if(!box.children.length)box.append(el('p','muted',t('尚未提供原始名片。','No original card is available.')));show(t('原始名片','Original card'),box);}
  function showQR(){const box=el('div');const img=el('img','qr');img.src=isPreview?window.CITIES_PREVIEW.qr:'qr.svg';img.alt=t('數位名片 QR code','Digital business card QR code');box.append(img,el('p','meta',SITE));const a=el('a','btn',t('下載 QR Code','Download QR Code'));a.href=img.src;a.download='cities-hub-qr.'+(isPreview?'png':'svg');box.append(a);show('QR Code',box);}
  async function share(){if(isPreview){show(t('預覽模式','Preview mode'),el('p','',t('正式網站網址（本機預覽尚未公開）：','Live site URL (this preview is not published):')+' '+SITE));return;}try{if(navigator.share){await navigator.share({title:siteTitle(),url:SITE});return;}if(navigator.clipboard){await navigator.clipboard.writeText(SITE);show(t('已複製連結','Link copied'),el('p','',SITE));return;}}catch(e){if(e.name==='AbortError')return;}const input=el('input');input.value=SITE;input.readOnly=true;show(t('複製名片網址','Copy card URL'),input);input.select();}
  const vcEscape=v=>String(v||'').replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
  function vcFold(line){const enc=new TextEncoder();let out='',n=0;for(const c of line){const len=enc.encode(c).length;if(n+len>75){out+='\r\n ';n=1;}out+=c;n+=len;}return out;}
  function vcard(){const p=profile,q=professional,fn=pick(p.zh,p.en),useEn=!!(p.en&&(en||!p.zh)),family=useEn?q.familyEn:q.familyZh,given=useEn?q.givenEn:q.givenZh,company=pick(p.companyZh,p.companyEn),role=pick(p.roleZh,p.roleEn),notes=[];const lines=['BEGIN:VCARD','VERSION:3.0','FN:'+vcEscape(fn),'N:'+[family||(!given?fn:''),given,'','',''].map(vcEscape).join(';')];if(company||p.department)lines.push('ORG:'+vcEscape(company)+';'+vcEscape(department()));if(role)lines.push('TITLE:'+vcEscape(role));const address=pick(p.addressZh,p.addressEn);if(address)lines.push('ADR;TYPE=WORK:;;'+vcEscape(address)+';;;;');if(/^\d{8}$/.test(p.taxId))notes.push(t('統一編號：','Tax ID: ')+p.taxId);const phone=p.phone.replace(/[^+\d]/g,''),ext=p.ext.replace(/\D/g,''),mobile=p.mobile.replace(/[^+\d]/g,'');if(phone){lines.push('TEL;TYPE=WORK,VOICE:'+vcEscape(phone+(ext?' x'+ext:'')));if(ext)notes.push(t('公司電話分機：','Work extension: ')+ext);}if(mobile)lines.push('TEL;TYPE=CELL,VOICE:'+vcEscape(mobile));if(p.email)lines.push('EMAIL;TYPE=INTERNET,WORK:'+vcEscape(p.email));lines.push('URL:'+SITE);if(https(p.website))notes.push(t('公司網站：','Company website: ')+https(p.website));if(q.notionUrl){lines.push('URL:'+vcEscape(q.notionUrl));notes.push(t('Notion 個人頁面：','Notion profile: ')+q.notionUrl);}if(notes.length)lines.push('NOTE:'+vcEscape(notes.join('\n')));lines.push('END:VCARD');return lines.map(vcFold).join('\r\n')+'\r\n';}
  async function saveContact(){if(!professionalReady&&!isPreview){try{await ensureProfessional();}catch(_){/* Preserve basic contact export if optional professional profile is unavailable. */}}const a=el('a');const url=URL.createObjectURL(new Blob([vcard()],{type:'text/vcard;charset=utf-8'}));a.href=url;a.download=isPreview?'cities-hub-preview.vcf':'cities-hub.vcf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  function phoneHref(v){const n=v.replace(/[^+\d]/g,'');return n?'tel:'+n:'';}
  function contact(label,value,href){const d=el('div');d.append(el('span','',label));if(href){const a=el('a','',value);a.href=href;if(href.startsWith('https:')){a.target='_blank';a.rel='noopener noreferrer';}d.append(a);}else d.append(document.createTextNode(value));return d;}
  const siteTitle=()=>t('小麥的數位名片系統',"Cities' Digital Business Card System");
  const circleTitle=()=>t('麥田圈','Wheatfield Circle');
  const department=()=>profile.department==='水處理技術部 Water & Wastewater Service Line'?t('水處理技術部','Water & Wastewater Service Line'):profile.department;
  function internalLink(label,href,cls='btn'){const a=el('a',cls,label);a.href=href;return a;}
  function renderEntries(parent,g,zh,english){const rows=professional[g]||[];if(!rows.length)return;const group=el('div','experience-group');group.append(el('h3','group-title',t(zh,english)));const list=el('div','entries');
    for(const row of rows){const item=el('article','entry'),title=el('div','entry-head');title.append(el('h4','',pick(row.titleZh,row.titleEn)));if(row.period)title.append(el('span','meta',row.period));item.append(title);const org=pick(row.orgZh,row.orgEn);if(org)item.append(el('p','meta',org));const detail=pick(row.detailZh,row.detailEn);if(detail){const d=el('details');d.append(el('summary','',t('詳細說明','Details')),el('p','',detail));item.append(d);}list.append(item);}group.append(list);parent.append(group);
  }
  async function copyTaxId(){const id=profile.taxId;if(!/^\d{8}$/.test(id))return;try{if(navigator.clipboard){await navigator.clipboard.writeText(id);show(t('已複製統一編號','Tax ID copied'),el('p','',id));return;}}catch(_){}const input=el('input');input.value=id;input.readOnly=true;show(t('複製統一編號','Copy Tax ID'),input);input.select();}
  function renderCard(main){const name=pick(profile.zh,profile.en),company=pick(profile.companyZh,profile.companyEn),role=pick(profile.roleZh,profile.roleEn);
    const shell=el('div','card-shell'),card=el('section','business-card'),top=el('div','card-top');
    top.append(el('p','card-kicker',t('數位名片','DIGITAL BUSINESS CARD')));
    top.append(el('h1','card-name',name||siteTitle()));if(role)top.append(el('p','card-role',role));if(department())top.append(el('p','card-department',department()));if(company)top.append(el('h2','card-company',company));
    card.append(top,el('div','orange-rule'));
    const contacts=el('div','card-contacts');
    if(profile.email)contacts.append(contact(t('電子郵件','EMAIL'),profile.email,'mailto:'+encodeURIComponent(profile.email).replace(/%40/g,'@')));
    if(profile.phone)contacts.append(contact(t('公司電話','WORK PHONE'),profile.phone+(profile.ext?' #'+profile.ext:''),phoneHref(profile.phone)));
    if(profile.mobile)contacts.append(contact(t('手機','MOBILE'),profile.mobile,phoneHref(profile.mobile)));
    const address=pick(profile.addressZh,profile.addressEn);
    if(address)contacts.append(contact(t('公司地址','OFFICE ADDRESS'),address,'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(address)));
    if(/^\d{8}$/.test(profile.taxId)){const row=contact(t('統一編號','TAX ID'),profile.taxId);row.className='tax-row';row.append(btn(t('複製','Copy'),copyTaxId,'copy-tax'));contacts.append(row);}
    if(https(profile.website))contacts.append(contact(t('公司網站','WEBSITE'),profile.website,https(profile.website)));
    if(profile.front||profile.back)contacts.append(btn(t('查看原始名片','View original card'),showOriginal,'text-link'));
    if(contacts.children.length)card.append(contacts);shell.append(card);
    const actions=el('div','card-actions'),save=btn(t('儲存聯絡人','Save contact'),saveContact,'action-button');save.disabled=!name;
    actions.append(save,btn('QR code',showQR,'action-button'),btn(t('分享','Share'),share,'action-button'));
    shell.append(actions,internalLink(t('進入麥田圈','Enter Wheatfield Circle'),'#/circle','btn circle-entry'));
    const connect=el('section','visitor-connect');connect.setAttribute('aria-label',t('與我聯繫','Let’s connect'));
    connect.append(el('h2','visitor-connect-title',t('與我聯繫','LET’S CONNECT')));
    const connectActions=el('div','visitor-connect-actions');
    for(const [kind,label] of [['exchange',t('交換名片','Exchange business cards')],['message',t('留下訊息','Leave a message')]]){
      const action=btn(label,async()=>{
        if(isPreview){show(t('預覽模式','Preview mode'),el('p','',t('預覽不會傳送資料。','Preview does not submit data.')));return;}
        action.disabled=true;
        try{
          const cfg=await readJson('visitors.json',true);
          if(!cfg||cfg.schema!==1||cfg[kind]!==true||!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(cfg.endpoint||'')){
            show(t('尚未開放','Not available yet'),el('p','',t('收件功能正在準備中，請先使用名片上的聯絡資訊。','This feature is not available yet. Please use the contact details on the card.')));return;
          }
          const url=new URL(cfg.endpoint);url.searchParams.set('kind',kind);url.searchParams.set('lang',en?'en':'zh');location.assign(url.href);
        }catch(_){show(t('暫時無法連線','Temporarily unavailable'),el('p','',t('請稍後再試。','Please try again later.')));}
        finally{action.disabled=false;}
      },'visitor-connect-button');connectActions.append(action);
    }
    connect.append(connectActions);shell.append(connect);
    main.append(shell);
  }
  function renderCircleHero(){
    const hero=el('section','circle-hero'),custom=Object.keys(HERO_DEFAULTS).every(k=>professional[k]),h=custom?professional:HERO_DEFAULTS;
    const title=el('h1','circle-hero-title',pick(h.heroTitleZh,h.heroTitleEn));title.id='circle-hero-title';
    hero.setAttribute('aria-labelledby',title.id);
    hero.append(el('p','circle-hero-kicker',pick(h.heroKickerZh,h.heroKickerEn)),title,el('p','circle-hero-tagline',h.heroTagline),el('div','circle-hero-rule'));
    const nav=el('nav','circle-hero-nav');nav.setAttribute('aria-label',t('麥田圈區塊','Wheatfield Circle sections'));
    for(const [zh,english,id] of [['01 關於我','01 About Me','about'],['02 專業經歷','02 Professional Experience','experience'],['03 我的作品','03 Portfolio','portfolio']])nav.append(internalLink(t(zh,english),'#/circle/'+id,'circle-hero-link'));
    hero.append(nav);return hero;
  }
  function syncBackToTop(){
    const button=$('#circleBackToTop');if(!button)return;
    const visible=circleRoute()&&window.scrollY>250;
    button.classList.toggle('is-visible',visible);button.tabIndex=visible?0:-1;
  }
  function backToCircleTop(){
    if(!circleRoute())return;
    if(location.hash!=='#/circle')history.replaceState(history.state,'','#/circle');
    const heading=$('#circle-hero-title');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
    window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  }
  function renderCircle(main){
    const wrap=el('div','circle-shell');wrap.append(internalLink(t('← 返回數位名片','← Back to business card'),'#/','back-link'),renderCircleHero());
    const about=el('section','circle-section about-section');about.id='about';
    const ah=el('h2','experience-heading');ah.append(el('span','section-number','01'),document.createTextNode(' / '+t('關於我','About Me')));about.append(ah);
    const identity=el('div','identity'),avatar=el('div','avatar','CL');if(profile.avatar){const im=el('img');im.src=profile.avatar;im.alt=t('個人照片','Portrait');avatar.replaceChildren(im);}
    const bio=el('div','identity-copy');bio.append(el('h3','identity-name',pick(profile.zh,profile.en)||siteTitle()));const role=pick(profile.roleZh,profile.roleEn);if(role)bio.append(el('p','role',role));if(department())bio.append(el('p','muted',department()));identity.append(avatar,bio);about.append(identity);
    const brief=pick(professional.introZh,professional.introEn)||profile.intro;if(brief)about.append(el('p','intro',brief));wrap.append(about);
    const exp=el('section','circle-section');exp.id='experience';const eh=el('h2','experience-heading');eh.append(el('span','section-number','02'),document.createTextNode(' / '+t('專業經歷','Professional Experience')));exp.append(eh);
    for(const [g,zh,english] of [['career','工作經歷','Career'],['projects','工程專案','Projects'],['education','學歷','Education'],['credentials','專業資格','Credentials']])renderEntries(exp,g,zh,english);
    if(exp.children.length===1)exp.append(el('p','muted',t('目前沒有已公開的經歷。','No experience has been published yet.')));wrap.append(exp);
    const portfolio=el('section','circle-section');portfolio.id='portfolio';const ph=el('h2','experience-heading');ph.append(el('span','section-number','03'),document.createTextNode(' / '+t('我的作品','Portfolio')));portfolio.append(ph);
    if(professional.notionUrl){const tile=el('div','notion'),copy=el('div');copy.append(el('h3','',t('小麥拼圖大廈','My Notion Space')),el('p','muted',t('個人詳述及作品集','Full biography and portfolio')));tile.append(copy,extLink(t('前往 Notion ↗','Open Notion ↗'),professional.notionUrl,'btn notion-button'));portfolio.append(tile);}
    const tiles=el('div','tiles');
    for(const m of modules){if(m.url===professional.notionUrl)continue;const label=pick(m.zh,m.en);if(m.url.startsWith('https:'))tiles.append(extLink(label+' ↗',m.url,'tile'));else if(m.url==='#/about')tiles.append(internalLink(label,'#/circle/about','tile'));else if(m.url==='#/portfolio'||m.url==='#/tools')tiles.append(internalLink(label,'#/circle/portfolio','tile'));}
    if(tiles.children.length)portfolio.append(tiles);if(portfolio.children.length===1)portfolio.append(el('p','muted',t('目前沒有已公開的作品連結。','No portfolio links have been published yet.')));wrap.append(portfolio);
    const topButton=el('button','circle-back-to-top','↑');topButton.id='circleBackToTop';topButton.type='button';topButton.tabIndex=-1;
    topButton.title=t('返回頂端','Back to Top');topButton.setAttribute('aria-label',topButton.title);
    topButton.addEventListener('click',backToCircleTop);wrap.append(topButton);main.append(wrap);syncBackToTop();
  }
  function circleRoute(){return /^(#\/circle(?:\/(?:about|experience|portfolio))?|#\/(?:about|portfolio|tools)|#(?:experience|projects|education|credentials|portfolio))$/.test(location.hash);}
  function render(){document.documentElement.lang=en?'en':'zh-Hant';document.title=siteTitle();$('#brand').textContent=siteTitle();if(circleRoute()){$('#brand').append(el('span','brand-circle',' / '+circleTitle()));}$('#lang').textContent=en?'繁中':'EN';$('#lang').setAttribute('aria-label',t('切換至英文','Switch to Traditional Chinese'));$('#footerAuthor').textContent=t('小麥自製網頁','Website by Cities');$('#close').setAttribute('aria-label',t('關閉','Close'));const main=$('#app');main.replaceChildren();if(!isPreview&&!profileReady){const state=el('div','load-state');state.setAttribute('role','status');state.append(el('p','',profileError?t('名片資料載入失敗，請重試。','Could not load the card. Please retry.'):t('正在載入數位名片…','Loading business card…')));if(profileError)state.append(btn(t('重新載入','Retry'),()=>{profileError='';render();loadProfile().catch(()=>{});}));main.append(state);return;}if(circleRoute()&&!isPreview&&!circleReady){const state=el('div','load-state');state.append(internalLink(t('← 返回數位名片','← Back to business card'),'#/','back-link'),el('p','',circleError?t('麥田圈資料載入失敗，請重試。','Could not load Wheatfield Circle. Please retry.'):t('正在載入麥田圈…','Loading Wheatfield Circle…')));if(circleError)state.append(btn(t('重新載入','Retry'),()=>{circleError='';render();loadCircle().catch(()=>{});}));main.append(state);return;}if(circleRoute())renderCircle(main);else renderCard(main);}
  async function readJson(file,optional=false){const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),10000);try{const r=await fetch('./'+file,{cache:'no-cache',signal:ctl.signal});if(optional&&r.status===404)return null;if(!r.ok)throw Error('HTTP '+r.status);return await r.json();}finally{clearTimeout(timer);}}
  function ensureProfessional(){if(professionalReady)return Promise.resolve();if(!professionalTask)professionalTask=readJson('professional.json',true).then(raw=>{professional=cleanProfessional(raw);professionalReady=true;}).finally(()=>{professionalTask=null;});return professionalTask;}
  function loadCircle(){if(circleReady)return Promise.resolve();if(!circleTask){circleError='';circleTask=Promise.all([ensureProfessional(),readJson('modules.json',true)]).then(([,m])=>{modules=cleanModules(m);circleReady=true;}).catch(e=>{circleError=String(e);throw e;}).finally(()=>{circleTask=null;if(circleRoute())route(false);});}return circleTask;}
  function loadProfile(){if(profileReady)return Promise.resolve();if(!profileTask){profileError='';profileTask=readJson('profile.json').then(raw=>{if(!raw||typeof raw!=='object'||(!raw.zh&&!raw.en))throw Error('Invalid card');profile=cleanProfile(raw);profileReady=true;route();if(!circleRoute())setTimeout(()=>ensureProfessional().catch(()=>{}),0);}).catch(e=>{profileError=String(e);render();throw e;}).finally(()=>{profileTask=null;});}return profileTask;}
  async function init(){if(isPreview){const data=window.CITIES_PREVIEW;profile=cleanProfile(data.profile);professional=cleanProfessional(data.professional);modules=cleanModules(data.modules);const banner=$('#previewBanner');banner.hidden=false;banner.append(el('strong','', '本機預覽｜未發布；聯絡資訊為示意或留白。可載入後台匯出的公開候選 JSON。'));for(const [title,kind,clean] of [['professional.json（已勾選公開的履歷快照）','professional',cleanProfessional],['profile.json（既有公開名片資料，選填）','profile',cleanProfile]]){const l=el('label','',title+' '),i=el('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{try{const f=i.files[0];if(!f)return;if(f.size>2000000)throw Error('檔案過大');const parsed=JSON.parse(await f.text());if(kind==='professional'){if(parsed.schema!==1)throw Error('非履歷公開快照');professional=clean(parsed);}else profile=clean(parsed);render();}catch(e){alert('無法載入：'+e.message);}};l.append(i);banner.append(l);}render();return;}
    render();try{await loadProfile();}catch(_){}if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});}
  $('#lang').onclick=()=>{en=!en;try{localStorage.setItem('cities-public-language',en?'en':'zh');}catch(_){}render();};$('#close').onclick=()=>$('#modal').close();function route(startLoad=true){render();if(!isPreview&&profileReady&&circleRoute()&&!circleReady){if(startLoad&&!circleError)loadCircle().catch(()=>{});return;}const h=location.hash;const id=/(?:\/about)$/.test(h)?'about':/(?:\/portfolio|\/tools)$/.test(h)||h==='#portfolio'?'portfolio':/(?:\/experience)$/.test(h)||/^#(experience|projects|education|credentials)$/.test(h)?'experience':'';if(id)document.getElementById(id)?.scrollIntoView();else window.scrollTo(0,0);syncBackToTop();}window.addEventListener('hashchange',()=>route());window.addEventListener('scroll',syncBackToTop,{passive:true});window.addEventListener('resize',syncBackToTop,{passive:true});init().then(()=>{if(isPreview)route();});
})();
