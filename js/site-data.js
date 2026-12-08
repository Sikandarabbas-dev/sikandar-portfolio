(function(){
var cs=document.currentScript,base=cs.src.replace(/js\/site-data\.js.*$/,'');
// Opt-in flags (used by the redesigned pages; existing pages and the admin panel keep the original synchronous behaviour):
//  data-async   -> load content without blocking rendering; window.SITE_READY resolves when window.SITE is ready
//  data-no-font -> do not load the admin-selected Google Font (the page brings its own type system)
var ASYNC=cs.hasAttribute('data-async'),NOFONT=cs.hasAttribute('data-no-font');
window.SITE_BASE=base;
window.ICONS={chart:'M3 20V10m6 10V4m6 16v-8m6 8V7',megaphone:'M3 11v3a1 1 0 001 1h2l7 4V6L6 10H4a1 1 0 00-1 1zM17 9a4 4 0 010 6M20 6a8 8 0 010 12',share:'M18 8a3 3 0 100-6 3 3 0 000 6zM6 15a3 3 0 100-6 3 3 0 000 6zM18 22a3 3 0 100-6 3 3 0 000 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4',pen:'M4 20l4-1 11-11-3-3L5 16zM14 6l3 3',bot:'M5 8h14v11H5zM12 8V4M9 13h.01M15 13h.01M9 17h6',code:'M8 7l-5 5 5 5M16 7l5 5-5 5M14 5l-4 14',layout:'M4 4h16v16H4zM4 9h16M9 9v11',award:'M12 15a6 6 0 100-12 6 6 0 000 12zM8.5 14.5L7 22l5-3 5 3-1.5-7.5',shield:'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4',bulb:'M9 18h6M10 21h4M12 3a6 6 0 00-4 10c1 1 1 2 1 3h6c0-1 0-2 1-3a6 6 0 00-4-10z',star:'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.3l6.1-.7z'};
window.THEMES={
ivory:{name:'Ivory Bronze',v:{bg:'#fdfcf8',cd:'#ffffff',tx:'#141414',mu:'#7b7770',or:'#b88a68',or2:'#d3a985',ln:'#e8e3d9',dk:'#141414',btn:'#141414',btnt:'#ffffff',soft:'#f3eee4',dot:'#d9d3c7'}},
midnight:{name:'Midnight Blue',v:{bg:'#0b1220',cd:'#121b2e',tx:'#eaf0ff',mu:'#93a0bd',or:'#4f8cff',or2:'#8bb4ff',ln:'#22304d',dk:'#060b16',btn:'#4f8cff',btnt:'#06101f',soft:'#172340',dot:'#2a3a5c'}},
charcoal:{name:'Charcoal Orange',v:{bg:'#1b1d22',cd:'#252830',tx:'#f1efe9',mu:'#a0a4ae',or:'#ff6a1a',or2:'#ff9a5c',ln:'#343842',dk:'#121317',btn:'#ff6a1a',btnt:'#16120a',soft:'#2d313a',dot:'#4a4e59'}},
purple:{name:'Slate Purple',v:{bg:'#17141f',cd:'#211d2e',tx:'#f1edfb',mu:'#a69fba',or:'#9b7bff',or2:'#c3adff',ln:'#342d49',dk:'#0f0c16',btn:'#9b7bff',btnt:'#120d22',soft:'#2a2440',dot:'#463e63'}},
blackgold:{name:'Black & Gold',v:{bg:'#0c0c0c',cd:'#151515',tx:'#f4efe6',mu:'#a8a39a',or:'#ffb400',or2:'#ffcb47',ln:'#262626',dk:'#080808',btn:'#ffb400',btnt:'#141414',soft:'#201a0a',dot:'#3a3a3a'}},
emerald:{name:'Emerald Dark',v:{bg:'#0b1512',cd:'#12211c',tx:'#e9f5ef',mu:'#8fb0a2',or:'#2fbf8a',or2:'#7fe0b8',ln:'#1f3a31',dk:'#060e0b',btn:'#2fbf8a',btnt:'#04120c',soft:'#17302a',dot:'#2d5246'}}};
window.applyTheme=function(id){var t=THEMES[id]||THEMES.ivory,r=document.documentElement.style;for(var k in t.v)r.setProperty('--'+k,t.v[k])};
window.FONTS={
modern:{name:'Modern Sans',q:'family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600;1,700',v:{hd:"'Plus Jakarta Sans',system-ui,sans-serif",bd:"Inter,system-ui,sans-serif",hx:"'Cormorant Garamond',Georgia,serif",hw:'600',hls:'-.025em',hlh:'1.08',lh:'1.7'}},
elegant:{name:'Elegant',q:'family=Playfair+Display:ital,wght@0,600;0,700;1,600;1,700&family=Lato:wght@400;700',v:{hd:"'Playfair Display',Georgia,serif",bd:"Lato,system-ui,sans-serif",hx:"'Playfair Display',Georgia,serif",hw:'700',hls:'-.01em',hlh:'1.15',lh:'1.75'}},
minimal:{name:'Minimal',q:'family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700;1,500',v:{hd:"'DM Sans',system-ui,sans-serif",bd:"'DM Sans',system-ui,sans-serif",hx:"'DM Sans',system-ui,sans-serif",hw:'600',hls:'-.035em',hlh:'1.1',lh:'1.7'}},
tech:{name:'Tech / Futuristic',q:'family=Space+Grotesk:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600',v:{hd:"'Space Grotesk',system-ui,sans-serif",bd:"'IBM Plex Sans',system-ui,sans-serif",hx:"'Space Grotesk',system-ui,sans-serif",hw:'600',hls:'-.02em',hlh:'1.1',lh:'1.65'}},
classic:{name:'Classic',q:'family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Source+Sans+3:wght@400;500;600;700',v:{hd:"'Libre Baskerville',Georgia,serif",bd:"'Source Sans 3',system-ui,sans-serif",hx:"'Libre Baskerville',Georgia,serif",hw:'700',hls:'-.01em',hlh:'1.25',lh:'1.7'}}};
window.applyFont=function(id){var f=FONTS[id]||FONTS.modern,r=document.documentElement.style;for(var k in f.v)r.setProperty('--'+k,f.v[k]);var l=document.getElementById('gf');if(!l){l=document.createElement('link');l.id='gf';l.rel='stylesheet';document.head.appendChild(l)}l.href='https://fonts.googleapis.com/css2?'+f.q+'&display=swap'};
var D=null;
function merge(S,D){if(!D)return S;if(!S)return JSON.parse(JSON.stringify(D));
for(var k in D)if(!(k in S))S[k]=JSON.parse(JSON.stringify(D[k]));
['settings','images'].forEach(function(k){S[k]=S[k]||{};for(var j in D[k])if(!(j in S[k]))S[k][j]=D[k][j]});
var t={},m={};for(var j in D.text){t[j]=(S.text&&j in S.text)?S.text[j]:D.text[j];m[j]=D.meta[j]}
S.text=t;S.meta=m;return S}
window.mergeDefaults=function(x){return merge(x,D)};
function finish(S){S=merge(S,D);window.SITE=S;if(S)applyTheme(S.settings.theme);if(!NOFONT)applyFont(S&&S.settings.font);return S}
if(ASYNC){
function j(u){return fetch(u,{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}
window.SITE_READY=Promise.all([j(base+'api/content?v='+Date.now()),j(base+'js/defaults.json?v='+Date.now())]).then(function(a){D=a[1];return finish(a[0])});
}else{
var S=null;
try{var x=new XMLHttpRequest();x.open('GET',base+'api/content?v='+Date.now(),false);x.send();if(x.status===200)S=JSON.parse(x.responseText)}catch(e){}
try{var y=new XMLHttpRequest();y.open('GET',base+'js/defaults.json?v='+Date.now(),false);y.send();if(y.status===200)D=JSON.parse(y.responseText)}catch(e){}
window.SITE_READY=Promise.resolve(finish(S));
}
})();
