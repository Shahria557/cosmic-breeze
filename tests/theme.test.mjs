import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync('public/theme.js','utf8');
function browser({saved=null,dark=false,blocked=false}={}){
 const stored=new Map(saved===null?[]:[['cb-theme',saved]]);const media=new EventTarget();media.matches=dark;
 const window=new EventTarget();window.matchMedia=()=>media;const root={dataset:{},style:{}};const meta={content:''};
 const localStorage={getItem(key){if(blocked)throw new Error('Storage disabled');return stored.get(key)||null;},setItem(key,value){if(blocked)throw new Error('Storage disabled');stored.set(key,value);}};
 const document={documentElement:root,querySelector:()=>meta};
 runInNewContext(source,{window,document,localStorage,CustomEvent});
 return {window,root,meta,stored,system(value){media.matches=value;media.dispatchEvent(new Event('change'));},storage(key,newValue){window.dispatchEvent(Object.assign(new Event('storage'),{key,newValue}));}};
}
test('first visit uses light mode even when the device prefers dark mode',()=>{
 const browserState=browser({dark:true});assert.equal(browserState.root.dataset.theme,'light');assert.equal(browserState.root.style.colorScheme,'light');assert.equal(browserState.meta.content,'#fffefb');
 browserState.system(false);assert.equal(browserState.root.dataset.theme,'light');assert.equal(browserState.meta.content,'#fffefb');assert.equal(browserState.stored.has('cb-theme'),false);
});
test('theme toggle persists an explicit preference and system changes do not override it',()=>{
 const state=browser();let changes=0;state.window.addEventListener('cb-theme-change',()=>changes++);
 state.window.CBTheme.setTheme('dark');assert.equal(state.root.dataset.theme,'dark');assert.equal(state.stored.get('cb-theme'),'dark');assert.equal(changes,1);
 state.system(false);assert.equal(state.window.CBTheme.getTheme(),'dark');
 const reload=browser({saved:state.stored.get('cb-theme'),dark:false});assert.equal(reload.root.dataset.theme,'dark');
 state.window.CBTheme.setTheme('light');assert.equal(state.root.dataset.theme,'light');assert.equal(state.stored.get('cb-theme'),'light');
});
test('theme synchronizes across tabs and returns to light mode when saved preference is cleared',()=>{
 const state=browser({saved:'dark',dark:true});state.storage('cb-theme','light');assert.equal(state.root.dataset.theme,'light');
 state.storage('unrelated','dark');assert.equal(state.root.dataset.theme,'light');
 state.storage('cb-theme',null);assert.equal(state.root.dataset.theme,'light');state.system(false);assert.equal(state.root.dataset.theme,'light');
 state.window.CBTheme.setTheme('dark');state.storage(null,null);assert.equal(state.root.dataset.theme,'light');
});
test('dark mode still toggles when browser storage is blocked and ignores invalid preferences',()=>{
 const state=browser({blocked:true,dark:false});assert.doesNotThrow(()=>state.window.CBTheme.setTheme('dark'));assert.equal(state.root.dataset.theme,'dark');
 const invalid=browser({saved:'untrusted-value',dark:true});assert.equal(invalid.root.dataset.theme,'light');invalid.window.CBTheme.setTheme('invalid');assert.equal(invalid.root.dataset.theme,'light');
});
