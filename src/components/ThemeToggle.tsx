import {useEffect,useState} from 'react';
import {Moon,Sun} from 'lucide-react';
declare global{interface Window{CBTheme?:{getTheme:()=>string;setTheme:(theme:'dark'|'light')=>void}}}
export function ThemeToggle(){
 const [dark,setDark]=useState(()=>document.documentElement.dataset.theme==='dark');
 useEffect(()=>{const sync=()=>setDark(document.documentElement.dataset.theme==='dark');window.addEventListener('cb-theme-change',sync);return()=>window.removeEventListener('cb-theme-change',sync);},[]);
 return <button type="button" className="icon-btn theme-toggle" aria-label="Dark mode" aria-pressed={dark} title={dark?'Switch to light mode':'Switch to dark mode'} onClick={()=>{const theme=dark?'light':'dark';if(window.CBTheme)window.CBTheme.setTheme(theme);else{document.documentElement.dataset.theme=theme;document.documentElement.style.colorScheme=theme;try{localStorage.setItem('cb-theme',theme);}catch{}setDark(theme==='dark');}}}>{dark?<Sun size={20}/>:<Moon size={19}/>}</button>;
}
