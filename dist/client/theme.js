/* Applied before the app paints; no account data or server-side preference required. */
(function(){
 const key='cb-theme';let preference=null;
 const valid=value=>value==='light'||value==='dark'?value:null;
 try{preference=valid(localStorage.getItem(key));}catch{}
 function apply(){const theme=preference||'light';document.documentElement.dataset.theme=theme;document.documentElement.style.colorScheme=theme;document.documentElement.style.backgroundColor=theme==='dark'?'#131a16':'#fffefb';const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=theme==='dark'?'#131a16':'#fffefb';window.dispatchEvent(new CustomEvent('cb-theme-change',{detail:theme}));}
 window.CBTheme={setTheme(value){const theme=valid(value);if(!theme)return;preference=theme;try{localStorage.setItem(key,theme);}catch{}apply();},getTheme(){return document.documentElement.dataset.theme||'light';}};
 window.addEventListener('storage',event=>{if(event.key===key||event.key===null){preference=event.key===null?null:valid(event.newValue);apply();}});
 apply();
})();
