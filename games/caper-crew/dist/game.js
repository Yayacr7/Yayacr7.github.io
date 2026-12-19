var qm=Object.defineProperty;var Ym=(n,e,t)=>e in n?qm(n,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):n[e]=t;var _e=(n,e,t)=>Ym(n,typeof e!="symbol"?e+"":e,t);var Km=["http://localhost:4590","http://localhost:4591","http://127.0.0.1:4590","http://127.0.0.1:4591"],Zm={numericBounds:{fps:[0,1e3],heap_mb:[0,65536],sample_rate:[1e-6,1]},keys:["level","mode","difficulty","score","duration_ms","result","step","board","fps","heap_mb","sample_rate"],bytesMax:1024,stringCharsMax:120,digitRunMin:9},Jm={boardKeyCharsMax:48,boardLabelCharsMax:60,boardColumnsMax:8,boardColumnKeyCharsMax:32,boardColumnLabelCharsMax:24,boardVariantsMax:3,boardVariantValuesMax:12,boardVariantCombosMax:48,boardRunsPerPlayerMax:100},Vd={keys:{label:"string",mode:"string",level:"string",character:"string",duration_ms:"number",accuracy:"number",combo:"number"},maxStringLength:24,maxBytes:384,digitRunMin:9,reservedLabels:["Before OpenGame"]},jm=["Before OpenGame"],Qm=["https://opengame.io","https://admin.opengame.io"],ex={sampleRate:.1,sampleWindowMs:5e3,sampleIntervalMs:6e4,samplesPerSessionMax:20,errorsPerSessionMax:20,errorIntervalMs:1e3};async function Eh(n,e,t){let i=n.body?.getReader();if(!i)throw new Error("invalid_response");let s=()=>{i.cancel().catch(()=>{})};t.addEventListener("abort",s,{once:!0});let r=new TextDecoder,a=0,o="";try{if(t.aborted)throw new Error("timeout");for(;;){let{value:l,done:c}=await i.read();if(t.aborted)throw new Error("timeout");if(c)break;if(a+=l.byteLength,a>e)throw new Error("response_too_large");o+=r.decode(l,{stream:!0})}return JSON.parse(o+r.decode())}finally{t.removeEventListener("abort",s),s(),i.releaseLock()}}function ea(n){n.body?.cancel().catch(()=>{})}var tx=class{constructor(n,e=()=>{}){_e(this,"session");_e(this,"note");this.session=n,this.note=e}validId(n){return typeof n=="string"&&n.length<=48&&/^[a-z0-9][a-z0-9_-]*$/.test(n)}async request(n){let e=this.session();if(e.disposed)return{ok:!1,error:"disposed"};if(e.preview)return{ok:!1,error:"unavailable_in_preview"};if(!e.token)return{ok:!1,error:"unavailable"};let t=()=>{let i=this.session();return i.disposed?{ok:!1,error:"disposed"}:i.generation!==e.generation||i.token!==e.token?{ok:!1,error:"session_changed"}:null};try{let i=AbortSignal.timeout(1e4),s=await fetch(new URL("/v1/achievements","https://api.opengame.gg"),{method:n===void 0?"GET":"POST",credentials:"omit",cache:"no-store",redirect:"error",referrerPolicy:"no-referrer",signal:i,headers:{Authorization:`Bearer ${e.token}`,...n?{"Content-Type":"application/json"}:{}},...n?{body:JSON.stringify({achievement:n})}:{}}),r=t();if(r||!s.ok||s.status===202)return ea(s),r??{ok:!1,error:s.status===400?"invalid_achievement":"achievement_unavailable"};let a;try{a=await Eh(s,131072,i)}catch{return t()??{ok:!1,error:i.aborted?"network":"invalid_response"}}let o=a,l=n===void 0?Array.isArray(a)&&a.every(c=>c&&typeof c=="object"&&this.validId(c.achievementId)&&typeof c.title=="string"&&typeof c.description=="string"&&typeof c.unlocked=="boolean"&&(c.unlocked?typeof c.unlockedAt=="string":c.unlockedAt===null)&&c.source==="game_reported"):o&&typeof o=="object"&&o.achievementId===n&&o.unlocked===!0&&typeof o.firstUnlock=="boolean"&&typeof o.unlockedAt=="string"&&o.source==="game_reported";return t()??(l?{ok:!0,value:a}:{ok:!1,error:"invalid_response"})}catch{return t()??{ok:!1,error:"network"}}}unlock(n){return this.note("achievement_unlock"),this.validId(n)?this.request(n):Promise.resolve({ok:!1,error:"invalid_achievement"})}list(){return this.note("achievement_list"),this.request()}};function nx(n,e,t,i){let s=!1,r=0,a,o=0,l=0,c=-1/0,h=[],u=Math.random()<e.sampleRate,f=()=>{for(;h.length&&i("runtime_error",h[0]);)h.shift()},d=g=>{let x=Date.now();if(s||l>=e.errorsPerSessionMax||x-c<e.errorIntervalMs)return;l++,c=x;let m=g.type==="unhandledrejection",y;try{y=(m?g.reason:g.error)?.name}catch{}let v={TypeError:"type_error",RangeError:"range_error",ReferenceError:"reference_error",SyntaxError:"syntax_error",SecurityError:"security_error",NetworkError:"network_error",Error:"error"};h.push({result:typeof y=="string"&&Object.hasOwn(v,y)?v[y]:"unknown",step:m?"rejection":g.target&&g.target!==n?"resource":"exception"}),f()},p=()=>{if(f(),!u||s||r||o>=e.samplesPerSessionMax||!t()||!n.requestAnimationFrame)return;let g,x=0,m=y=>{if(r=0,s||!t())return;g===void 0?g=y:x++;let v=y-g;if(v<e.sampleWindowMs){r=n.requestAnimationFrame(m);return}let M={fps:x*1e3/v,sample_rate:e.sampleRate},_=n.performance.memory?.usedJSHeapSize;typeof _=="number"&&Number.isFinite(_)&&_>=0&&(M.heap_mb=_/(1024*1024)),i("runtime_performance",M)&&o++};r=n.requestAnimationFrame(m)};return n.addEventListener("error",d,!0),n.addEventListener("unhandledrejection",d),{reset(){r&&n.cancelAnimationFrame(r),r=0,h.length=0},resume(){if(f(),!t()){r&&n.cancelAnimationFrame(r),r=0,clearInterval(a),a=void 0;return}u&&!s&&(p(),a||(a=setInterval(p,e.sampleIntervalMs)))},stop(){s=!0,clearInterval(a),r&&n.cancelAnimationFrame(r),h.length=0,n.removeEventListener("error",d,!0),n.removeEventListener("unhandledrejection",d)}}}var _h=Symbol.for("opengame.sdk"),Mh=globalThis;function tf(){if(!Object.hasOwn(Mh,_h))return;let n=Mh[_h];if(n&&Object.hasOwn(n,"major")&&n.major===0&&Object.hasOwn(n,"capabilities"))return n.capabilities}function ix(n){let e=tf();return e&&Object.hasOwn(e,n)?e[n]:void 0}function sx(n,e,t=!1){return Mh[_h]=Object.freeze({major:0,capabilities:Object.freeze({...t?{}:tf(),[n]:e})}),e}function rx(n,e,t=[]){if(typeof n!="string"||!n||n.length>e||/[\s\\\u0000-\u001f\u007f]/u.test(n)||!/^https:\/\//i.test(n))return null;let i=n.slice(8).split(/[/?#]/u)[0];if(!i||/[%@]/u.test(i)||!/^[\x21-\x7e]+$/u.test(i))return null;try{let s=new URL(n);return i.toLowerCase()!==s.host.toLowerCase()||s.protocol!=="https:"||s.username||s.password||!s.hostname||t.includes(s.origin)?null:s.href.length<=e?s.href:null}catch{return null}}function Sh(n){let e=Array.isArray(n)?n[0]:n;if(typeof e!="string")return null;if(/^[\w-]{22}$/.test(e))return e;let t=e.toUpperCase().replace(/[^A-Z0-9]/g,"");return/^[A-Z0-9]{4,12}$/.test(t)?t:null}function ax(n,e){if(typeof n!="string"||Sh(e)!==e)return null;try{let t=new URL(n);return t.searchParams.set("join",e),t.hash="",t.href}catch{return null}}var ox=/^[a-z]{1,16}(\.[a-z]{1,16}){2}(\.[a-z]{1,16}(\.(male|female)(\.[a-z]{1,16}){0,4})?)?$/;function lx(n){return typeof n!="string"?null:ox.exec(n)?.[0]===n?n:null}var cx=/^c[1-9]\d*(?:\.[a-z]{1,16}(?:-[a-z]{1,16})*){5,}$/;function hx(n){return typeof n=="string"&&n.length<=256&&cx.test(n)?n:null}function nf(n,e){let t={};if(!n||typeof n!="object")return t;let i=new RegExp(`\\p{Nd}{${e.digitRunMin},}`,"u"),s=r=>r.split(/\s+/u).some(a=>a.split("@").some((o,l,c)=>{let h=o.indexOf(".",1);return l>0&&c[l-1].length>0&&h>0&&h<o.length-1}));for(let r of e.keys){if(!Object.hasOwn(n,r))continue;let a=n[r],o=e.numericBounds?.[r];if(o&&(typeof a!="number"||!Number.isFinite(a)||a<o[0]||a>o[1]))continue;if(typeof a=="number"){if(!Number.isFinite(a)||Math.abs(a)>=10**(e.digitRunMin-1))continue}else if(typeof a=="string"){if(a.length>e.bytesMax)continue;let c=a.normalize("NFKC");if(c.length>e.bytesMax||s(c)||i.test(c))continue;a=a.slice(0,e.stringCharsMax)}else if(typeof a!="boolean")continue;let l={...t,[r]:a};new TextEncoder().encode(JSON.stringify(l)).byteLength>e.bytesMax||(t[r]=a)}return t}var ux={\u0430:"a",\u0251:"a",\u0435:"e",\u03B5:"e",\u0456:"i",\u03B9:"i",\u0131:"i","\u04CF":"l",\u0261:"g",\u043E:"o",\u03BF:"o",\u0440:"p",\u03C1:"p",\u0441:"c",\u03F2:"c",\u0455:"s",\u0442:"t",\u03C4:"t",\u0443:"y",\u0445:"x",\u03C7:"x",\u03BA:"k",\u043F:"n"},Hd={0:"o",1:"i",3:"e",4:"a",5:"s",7:"t","@":"a",$:"s"};function dx(n){let e=n.normalize("NFKC").toLowerCase().normalize("NFD").replace(/[\p{M}\p{Cf}]/gu,"").replace(/./gu,i=>ux[i]??i),t=e.replace(/[013457@$]/g,i=>Hd[i]);return e.includes("1")?[t,e.replace(/[013457@$]/g,i=>i==="1"?"l":Hd[i])]:[t]}function Gd(n,e){if(n==null)return{ok:!0,meta:{}};if(typeof n!="object"||Array.isArray(n))return{ok:!1,reason:"meta must be an object"};let t={};for(let[i,s]of Object.entries(n)){let r=Object.hasOwn(e.keys,i)?e.keys[i]:void 0;if(r===void 0)return{ok:!1,reason:`meta key not allowed: ${i}`};if(typeof s!==r)return{ok:!1,reason:`meta.${i} must be a ${r}`};if(r==="string"){if(s.length>e.maxStringLength)return{ok:!1,reason:`meta.${i} is longer than ${e.maxStringLength}`};let a=nf({[i]:s},{keys:[i],bytesMax:e.maxBytes,stringCharsMax:e.maxStringLength,digitRunMin:e.digitRunMin});if(!Object.hasOwn(a,i))return{ok:!1,reason:`meta.${i} contains a private contact value`}}else if(r==="number"&&!Number.isFinite(s))return{ok:!1,reason:`meta.${i} must be finite`};t[i]=s}return new TextEncoder().encode(JSON.stringify(t)).byteLength>e.maxBytes?{ok:!1,reason:`meta is larger than ${e.maxBytes} bytes`}:{ok:!0,meta:t}}function fx(n,e,t){if(!Number.isFinite(n))return{state:"rejected",stored:0};let i=e.plausible_max,s=e.plausible_min;return i!==null&&n>i?{state:n>i*t?"rejected":"clamped",stored:i}:s!==null&&n<s?{state:n*t<s?"rejected":"clamped",stored:s}:{state:"ok",stored:n}}function px(n,e){if(typeof n!="string"||!Array.isArray(e)||e.length===0)return!1;let t=s=>dx(s).map(r=>r.replace(/[^\p{L}\p{N}]/gu,"")),i=new Set(t(n));return e.some(s=>typeof s=="string"&&t(s).some(r=>i.has(r)))}var ta=Object.freeze(["number","integer","duration_ms","duration_s","percent","distance_m"]),mx=Object.freeze(["best","runs","career"]),Wd=Object.freeze(["sum","count","max","min"]),$d=Object.freeze(["count","sum","max","min","avg","ratio"]),Xd=Object.freeze(["eq","lt","lte","gt","gte"]),na="score",xx=new Set([na,"rank","player","name","all"]),ia=/^[a-z][a-z0-9_]*$/,gx=/^[a-z0-9][a-z0-9_-]*$/,Gi=n=>!!(n&&typeof n=="object"&&!Array.isArray(n)),Ln=n=>typeof n=="number"&&Number.isFinite(n),sa=(n,e)=>typeof n=="string"&&n.trim().length>0&&[...n.trim()].length<=e,Ue=n=>({ok:!1,reason:n});function yx(n,e){if(!Gi(n))return Ue("A leaderboard must be an object.");let t=new Set(["key","label","order","min","max","scoreLabel","format","keep","runsPerPlayer","columns","variants","from","scoreAgg"]);for(let l of Object.keys(n))if(!t.has(l))return Ue(`Unknown leaderboard field: ${l.slice(0,32)}.`);if(typeof n.key!="string"||!ia.test(n.key)||n.key.length>e.boardKeyCharsMax)return Ue("Use a lowercase board key.");if(n.order!=="asc"&&n.order!=="desc")return Ue(`${n.key}: order must be asc or desc.`);if(n.label!==void 0&&!sa(n.label,e.boardLabelCharsMax))return Ue(`${n.key}: label is empty or too long.`);let i=sf(n,n.key);if(i)return Ue(i);if(n.scoreLabel!==void 0&&!sa(n.scoreLabel,e.boardColumnLabelCharsMax))return Ue(`${n.key}: scoreLabel is empty or too long.`);if(n.format!==void 0&&!ta.includes(n.format))return Ue(`${n.key}: format must be one of ${ta.join(", ")}.`);if(n.keep!==void 0&&!mx.includes(n.keep))return Ue(`${n.key}: keep must be best, runs or career.`);let s=n.keep??"best",r=s==="career";if(r!==(n.from!==void 0)||r!==(n.scoreAgg!==void 0))return Ue(`${n.key}: a career board names the board it is fed from and its scoreAgg, and only a career board does.`);if(r){if(typeof n.from!="string"||!ia.test(n.from)||n.from.length>e.boardKeyCharsMax||n.from===n.key)return Ue(`${n.key}: from names another board of this game by its key.`);if(!Wd.includes(n.scoreAgg))return Ue(`${n.key}: scoreAgg must be one of ${Wd.join(", ")}.`);if(n.min!==void 0||n.max!==void 0)return Ue(`${n.key}: a career board has no bounds of its own; its source board's bounds hold every run it counts.`)}if(s==="runs"!=(n.runsPerPlayer!==void 0)||n.runsPerPlayer!==void 0&&(!Number.isSafeInteger(n.runsPerPlayer)||n.runsPerPlayer<1||n.runsPerPlayer>e.boardRunsPerPlayerMax))return Ue(`${n.key}: a board that keeps runs sets runsPerPlayer, a whole number from 1 to ${e.boardRunsPerPlayerMax}, and only such a board sets it.`);let a=[];if(n.columns!==void 0){if(!Array.isArray(n.columns)||n.columns.length>e.boardColumnsMax)return Ue(`${n.key}: at most ${e.boardColumnsMax} columns.`);for(let l of n.columns){let c=vx(l,e,n.key,r);if(!c.ok)return c;if(a.some(u=>u.key===c.column.key))return Ue(`${n.key}: column ${c.column.key} is declared twice.`);let h=c.column.agg==="ratio"?c.column:null;if(h&&h.of.some(u=>!a.some(f=>f.key===u&&f.agg!=="ratio")))return Ue(`${n.key}.${h.key}: a ratio divides two columns declared before it.`);if(h?.requires&&!a.some(u=>u.key===h.requires.column&&u.agg!=="ratio"))return Ue(`${n.key}.${h.key}: requires names a column declared before it.`);a.push(c.column)}}if(r){let l=2;for(let c of a)l+=c.agg==="avg"?3*c.key.length+8+90:c.key.length+30;if(l>1024)return Ue(`${n.key}: its columns could outgrow a row's 1024 bytes of stats; use fewer columns, shorter keys or fewer averages.`)}let o=[];if(n.variants!==void 0){if(!Array.isArray(n.variants)||n.variants.length>e.boardVariantsMax)return Ue(`${n.key}: at most ${e.boardVariantsMax} variants.`);let l=1;for(let c of n.variants){let h=Mx(c,e,n.key);if(!h.ok)return h;if(o.some(u=>u.key===h.variant.key))return Ue(`${n.key}: variant ${h.variant.key} is declared twice.`);o.push(h.variant),l*=h.variant.values.length+1}if(l>e.boardVariantCombosMax)return Ue(`${n.key}: its variants make ${l} combinations, more than ${e.boardVariantCombosMax}.`)}return{ok:!0,shape:Object.freeze({key:n.key,label:n.label?.trim()??null,order:n.order,min:Ln(n.min)?n.min:null,max:Ln(n.max)?n.max:null,scoreLabel:n.scoreLabel?.trim()??null,format:n.format??"number",keep:s,runsPerPlayer:s==="runs"?n.runsPerPlayer:1,columns:Object.freeze(a),variants:Object.freeze(o),...r?{from:n.from,scoreAgg:n.scoreAgg}:{}})}}var qd=n=>n==null||Ln(n)&&(n===0||Math.abs(n)>=1e-300&&Math.abs(n)<=1e300);function sf(n,e){return qd(n.min)?qd(n.max)?Ln(n.min)&&Ln(n.max)&&n.min>n.max?`${e}: min is greater than max.`:null:`${e}: max must be a number between -1e300 and 1e300.`:`${e}: min must be a number between -1e300 and 1e300.`}function vx(n,e,t,i=!1){if(!Gi(n))return Ue(`${t}: a column must be an object.`);let s=["key","label","format","order","sortable","min","max","decimals",...i?["agg","of","where","scale","requires"]:[]];for(let l of Object.keys(n))if(!s.includes(l))return Ue(`${t}: unknown column field ${l.slice(0,32)}${i?"":" (agg, of and where belong to career boards)"}.`);if(typeof n.key!="string"||!ia.test(n.key)||n.key.length>e.boardColumnKeyCharsMax)return Ue(`${t}: use a lowercase column key.`);if(xx.has(n.key))return Ue(`${t}: ${n.key} is reserved; pick another column key.`);if(!sa(n.label,e.boardColumnLabelCharsMax))return Ue(`${t}.${n.key}: label is empty or too long.`);if(n.format!==void 0&&!ta.includes(n.format))return Ue(`${t}.${n.key}: format must be one of ${ta.join(", ")}.`);if(n.order!==void 0&&n.order!=="asc"&&n.order!=="desc")return Ue(`${t}.${n.key}: order must be asc or desc.`);if(n.sortable!==void 0&&typeof n.sortable!="boolean")return Ue(`${t}.${n.key}: sortable must be true or false.`);let r=sf(n,`${t}.${n.key}`);if(r)return Ue(r);let a={key:n.key,label:n.label.trim(),format:n.format??"number",order:n.order??"desc",sortable:n.sortable??!0,min:Ln(n.min)?n.min:null,max:Ln(n.max)?n.max:null};if(n.decimals!==void 0&&(!Number.isSafeInteger(n.decimals)||n.decimals<0||n.decimals>4))return Ue(`${t}.${n.key}: decimals is a whole number from 0 to 4.`);if(n.decimals!==void 0&&(a.decimals=n.decimals),!i)return{ok:!0,column:Object.freeze(a)};a.decimals===void 0&&(n.agg==="avg"||n.agg==="ratio")&&(a.decimals=1);let o=bx(n,`${t}.${n.key}`);return o.ok?n.min!==void 0||n.max!==void 0?Ue(`${t}.${n.key}: a career column has no bounds; the runs it counts were held to the source board's.`):{ok:!0,column:Object.freeze({...a,...o.agg})}:o}function bx(n,e){if(!$d.includes(n.agg))return Ue(`${e}: agg must be one of ${$d.join(", ")}.`);let t=s=>s===na||typeof s=="string"&&ia.test(s)&&s.length<=32;if(n.agg==="ratio"){if(!Array.isArray(n.of)||n.of.length!==2||!n.of.every(t)||n.of[0]===n.of[1])return Ue(`${e}: a ratio's of is two column keys, [numerator, denominator].`);if(n.where!==void 0)return Ue(`${e}: a ratio has no where.`);if(n.scale!==void 0&&(!Ln(n.scale)||n.scale<=0||n.scale>1e6))return Ue(`${e}: scale is a positive number, such as 100 for a percentage.`);let s=null;if(n.requires!==void 0){if(!Gi(n.requires)||Object.keys(n.requires).some(r=>r!=="column"&&r!=="atLeast")||!t(n.requires.column)||!Ln(n.requires.atLeast)||n.requires.atLeast<0)return Ue(`${e}: requires is { column, atLeast }, such as { "column": "matches", "atLeast": 5 }.`);s={column:n.requires.column,atLeast:n.requires.atLeast}}return{ok:!0,agg:{agg:"ratio",of:[...n.of],scale:n.scale??1,requires:s}}}if(n.scale!==void 0||n.requires!==void 0)return Ue(`${e}: scale and requires belong to a ratio.`);if(n.agg==="count"?n.of!==void 0&&!t(n.of):!t(n.of))return Ue(`${e}: of names what is aggregated, score or a column of the source board${n.agg==="count"?" (a count may leave it out)":""}.`);let i=null;if(n.where!==void 0){if(!Gi(n.where)||Object.keys(n.where).some(s=>!["of","op","value"].includes(s))||!t(n.where.of)||!Xd.includes(n.where.op)||!Ln(n.where.value))return Ue(`${e}: where is { of, op, value }, op one of ${Xd.join(", ")}, such as { "of": "placement", "op": "eq", "value": 1 }.`);i={of:n.where.of,op:n.where.op,value:n.where.value}}return{ok:!0,agg:{agg:n.agg,of:n.of??null,where:i}}}function _x(n){for(let e of n.filter(t=>t.keep==="career")){let t=n.find(s=>s.key===e.from);if(!t)return`${e.key}: it is fed from ${e.from}, which this game does not declare.`;if(t.keep==="career")return`${e.key}: a career board is fed by a board of runs or bests, not by ${e.from}, another career board.`;let i=new Set([na,...t.columns.map(s=>s.key)]);for(let s of e.columns){let r=(s.agg==="ratio"?[]:[s.of,s.where?.of].filter(Boolean)).find(a=>!i.has(a));if(r)return`${e.key}.${s.key}: ${r} is not ${e.from}'s score or one of its columns.`}for(let s of e.variants){let r=t.variants.find(a=>a.key===s.key);if(!r||s.values.some(a=>!r.values.some(o=>o.key===a.key)))return`${e.key}: variant ${s.key} must be one of ${e.from}'s, with values it has.`}}return null}function Mx(n,e,t){if(!Gi(n))return Ue(`${t}: a variant must be an object.`);for(let s of Object.keys(n))if(!["key","label","values"].includes(s))return Ue(`${t}: unknown variant field ${s.slice(0,32)}.`);if(typeof n.key!="string"||!ia.test(n.key)||n.key.length>e.boardColumnKeyCharsMax)return Ue(`${t}: use a lowercase variant key.`);if(!sa(n.label,e.boardColumnLabelCharsMax))return Ue(`${t}.${n.key}: label is empty or too long.`);if(!Array.isArray(n.values)||n.values.length<1||n.values.length>e.boardVariantValuesMax)return Ue(`${t}.${n.key}: declare from 1 to ${e.boardVariantValuesMax} values.`);let i=[];for(let s of n.values){if(!Gi(s)||Object.keys(s).some(r=>r!=="key"&&r!=="label")||typeof s.key!="string"||!gx.test(s.key)||s.key.length>e.boardColumnKeyCharsMax||s.key==="all"||!sa(s.label,e.boardColumnLabelCharsMax))return Ue(`${t}.${n.key}: each value needs a lowercase key (not "all") and a label.`);if(i.some(r=>r.key===s.key))return Ue(`${t}.${n.key}: value ${s.key} is declared twice.`);i.push(Object.freeze({key:s.key,label:s.label.trim()}))}return{ok:!0,variant:Object.freeze({key:n.key,label:n.label.trim(),values:Object.freeze(i)})}}function Yd(n,e){if(n==null)return{ok:!0,tags:{}};if(!Gi(n))return Ue("tags must be an object");let t={};for(let[i,s]of Object.entries(n)){let r=e.find(a=>a.key===i);if(!r)return Ue(`tags.${i.slice(0,32)} is not a variant of this board`);if(typeof s!="string"||!r.values.some(a=>a.key===s))return Ue(`tags.${i} must be one of ${r.values.map(a=>a.key).join(", ")}`);t[i]=s}return{ok:!0,tags:t}}function Sx(n,e,t){if(n==null)return{ok:!0,stats:{},ignored:[],state:"ok"};if(!Gi(n))return Ue("stats must be an object");let i={},s=[],r="ok";for(let[a,o]of Object.entries(n)){let l=e.find(h=>h.key===a);if(!l){s.length<8&&s.push(`stats.${a.slice(0,24)}`);continue}if(!wx(o))return Ue(`stats.${a} must be a finite number from -1e15 to 1e15, and 0 or at least 1e-6 from it`);let c=Tx(o,l.min,l.max,t.clampTolerance);i[a]=c.stored,r=rf(r,c.state)}return new TextEncoder().encode(JSON.stringify(i)).byteLength>t.statsBytesMax?Ue(`stats is larger than ${t.statsBytesMax} bytes`):{ok:!0,stats:i,ignored:s,state:r}}var wx=n=>Ln(n)&&Math.abs(n)<=1e15&&(n===0||Math.abs(n)>=1e-6);function Tx(n,e,t,i){return Ln(n)?t!==null&&n>t?{state:n>t*i?"rejected":"clamped",stored:t}:e!==null&&n<e?{state:n*i<e?"rejected":"clamped",stored:e}:{state:"ok",stored:n}:{state:"rejected",stored:0}}var Kd={ok:0,clamped:1,rejected:2};function rf(n,e){return Kd[e]>Kd[n]?e:n}function Ex(n,e){if(n==null||n===""||n===na)return{key:na,order:e.order};let t=e.columns.find(i=>i.key===n&&i.sortable);return t?{key:t.key,order:t.order}:null}function Zd(n){return Object.keys(n??{}).sort().map(e=>`${e}:${n[e]}`).join(",")}var Le=(n,e)=>({ok:!1,error:n,reason:e}),Xt=n=>!!(n&&typeof n=="object"&&!Array.isArray(n)),Vs=n=>typeof n=="number"&&Number.isFinite(n);function jr(n,e){return n==null?Object.freeze({}):!Xt(n)||!Object.values(n).every(e)?null:Object.freeze({...n})}var mn=n=>typeof n=="string",Jd=/^[a-z][a-z0-9_]*$/,Ax=/^[a-z0-9][a-z0-9_-]*$/,Cx=({key:n,order:e,min:t,max:i,runsPerPlayer:s,columns:r,...a})=>Object.freeze({...a,columns:Object.freeze(r.map(({min:o,max:l,...c})=>Object.freeze(c)))}),Rx=class{constructor(n,e,t=()=>{}){_e(this,"context");_e(this,"initialize");_e(this,"note");_e(this,"generation",0);_e(this,"cancellation","session_changed");_e(this,"suppliedManifest");_e(this,"rawManifest",null);_e(this,"manifest",null);_e(this,"requests",new Set);this.context=n,this.initialize=e,this.note=t}isHostedOrigin(n=this.context().win?.location.hostname){let e=new URL("https://api.opengame.gg").hostname.replace(/^api\./,"");return n===e||!!n?.endsWith(`.${e}`)}configure(n){this.suppliedManifest=n}cancel(n){this.generation++,this.cancellation=n;for(let e of this.requests)e.abort(n)}board(n){return Object.freeze({submit:(e,t)=>this.submit(n,{value:e,meta:t}),submitRun:e=>Xt(e)?this.submit(n,e):Promise.resolve(Le("invalid_score","Pass a run object with a finite value.")),top:e=>this.read(n,"top",e),me:async e=>{let t=await this.read(n,"me",e);return t.ok?{ok:!0,value:t.value.entries[0]??null}:t},around:e=>this.read(n,"around",e)})}async stats(){this.note("player_stats"),await this.initialize();let n=this.context(),e=this.generation;if(n.disposed||!n.win||!n.enabled)return Le("unavailable",n.disposed?"disposed":"leaderboards_unavailable");if(!n.local&&!n.token)return Le("unavailable","session_unavailable");let t=(o,l,c,h)=>Object.freeze({board:o,label:typeof l=="string"?l:null,keep:c==="runs"||c==="career"?c:"best",entry:h}),i=o=>o&&Object.freeze({score:o.score,stats:o.stats,tags:o.tags,meta:o.meta,createdAt:o.createdAt,imported:o.imported});if(n.local){let o=await this.definitions();if(!o.ok)return o;try{let l=[...o.value].sort((c,h)=>c.key<h.key?-1:1).map(c=>{let h=c.keep==="career"?null:this.stored(c);return t(c.key,c.label,c.keep,i(h?.state==="ok"?h.entry:null))});return{ok:!0,value:Object.freeze({boards:Object.freeze(l),preview:!1,source:"game_reported"})}}catch{return Le("unavailable","local_storage_unavailable")}}if(!this.host(n))return Le("unavailable","unsupported_game_origin");let s=await this.json(new URL("/v1/player/stats","https://api.opengame.gg"),{headers:{Authorization:`Bearer ${n.token}`},cache:"no-store"},131072,e);if(!s.ok)return s;if(this.context().disposed||e!==this.generation||!this.context().enabled)return Le("unavailable","session_changed");let r=s.value;if(!Xt(r)||r.source!=="game_reported"||!!r.preview!==n.preview||!Array.isArray(r.boards))return Le("unavailable","invalid_response");let a=[];for(let o of r.boards){if(!Xt(o)||typeof o.board!="string")return Le("unavailable","invalid_response");let l=o.entry===null?null:this.entry(Xt(o.entry)?{...o.entry,rank:1,player_name:null}:null);if(o.entry!==null&&!l)return Le("unavailable","invalid_response");a.push(t(o.board,o.label,o.keep,i(l)))}return{ok:!0,value:Object.freeze({boards:Object.freeze(a),preview:n.preview,source:"game_reported"})}}validKey(n){return typeof n=="string"&&n.length<=48&&/^[a-z][a-z0-9_]*$/.test(n)}async state(n){if(!this.validKey(n))return Le("invalid_board","Use a board key declared in opengame.json.");await this.initialize();let e=this.context();return e.disposed||!e.win||!e.enabled?Le("unavailable",e.disposed?"disposed":"leaderboards_unavailable"):!e.local&&!e.token?Le("unavailable","session_unavailable"):{ok:!0,value:{...e,generation:this.generation}}}host(n){let e=new URL("https://api.opengame.gg").hostname.replace(/^api\./,""),t=n.win.location.hostname;if(!t.endsWith(`.${e}`))return null;let i=t.slice(0,-(e.length+1));return/^[a-z0-9][a-z0-9-]*$/.test(i)?i:null}async json(n,e,t,i=this.generation){if(i!==this.generation||this.context().disposed)return Le("unavailable",this.cancellation);let s=new AbortController;this.requests.add(s);let r=setTimeout(()=>s.abort("timeout"),5e3);try{let a=await fetch(n,{...e,credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",signal:s.signal});if(s.signal.aborted)throw new Error("cancelled");return a.ok?Number(a.headers.get("content-length"))>t||!a.body?(ea(a),Le("unavailable","invalid_response")):{ok:!0,value:await Eh(a,t,s.signal)}:(ea(a),a.status===404?Le("board_unavailable","board_not_found"):a.status===401||a.status===403?Le("unavailable","session_rejected"):a.status===429?Le("rate_limited","Try again after the rate-limit window."):Le(a.status>=500?"unavailable":"invalid_request",`http_${a.status}`))}catch(a){return Le("unavailable",s.signal.aborted?String(s.signal.reason):a?.message==="response_too_large"?"response_too_large":"network_or_invalid_response")}finally{clearTimeout(r),this.requests.delete(s)}}manifestInput(){return this.rawManifest?this.rawManifest:(this.rawManifest=(async()=>{if(this.suppliedManifest!==void 0)return{ok:!0,value:this.suppliedManifest};let n=this.context().win;if(!n)return Le("unavailable","local_manifest_unavailable");let e=await this.json(new URL("./opengame.json",n.location.href),{cache:"no-store"},65536);return e.ok?e:Le("unavailable","local_manifest_unavailable")})(),this.rawManifest.then(n=>{n.ok||(this.rawManifest=null)}),this.rawManifest)}async definitions(){if(this.manifest)return this.manifest;this.manifest=(async()=>{let e=await this.manifestInput();if(!e.ok)return e;let t=e.value;if(!Xt(t)||t.leaderboards!==void 0&&!Array.isArray(t.leaderboards))return Le("invalid_manifest","Invalid leaderboard declarations.");let i=t.leaderboards??[];if(i.length>25)return Le("invalid_manifest","Too many leaderboard declarations.");let s=[];for(let a of i){let o=yx(a,Jm);if(!o.ok)return Le("invalid_manifest",o.reason);if(s.some(l=>l.key===o.shape.key))return Le("invalid_manifest",`${o.shape.key} is declared twice.`);s.push(o.shape)}let r=_x(s);return r?Le("invalid_manifest",r):{ok:!0,value:s}})();let n=await this.manifest;return n.ok||(this.manifest=null),n}async localBoard(n){let e=await this.definitions();if(!e.ok)return e;let t=e.value.find(i=>i.key===n);return t?{ok:!0,value:t}:Le("board_unavailable","Declare this board in opengame.json.")}storageKey(n){return`og:dev:leaderboard:v1:${new URL("./opengame.json",this.context().win.location.href).pathname}:${n}`}definition(n){let{label:e,scoreLabel:t,format:i,...s}=n;return JSON.stringify(s)}stored(n){let e=this.context().win.localStorage.getItem(this.storageKey(n.key));if(!e)return null;if(e.length>131072)throw new Error("invalid local score");let t=JSON.parse(e);if(!Xt(t)||typeof t.definition!="string")throw new Error("invalid local score");if(t.definition!==this.definition(n))return null;if(!Xt(t.entry)||t.state!=="ok"&&t.state!=="clamped"&&t.state!=="rejected")throw new Error("invalid local score");let i=this.entry(t.entry,!0);if(!i)throw new Error("invalid local score");return{entry:i,state:t.state}}entry(n,e=!1){if(!Xt(n)||!Vs(n.score)||!Number.isSafeInteger(n.rank)||Number(n.rank)<1||!(n.player_name===null||typeof n.player_name=="string")||typeof n.created_at!="string"||!Number.isFinite(Date.parse(n.created_at)))return null;let t=Gd(n.meta,Vd),i=jr(n.stats,Vs),s=jr(n.tags,mn);return!t.ok||!i||!s?null:Object.freeze({name:n.player_name,score:n.score,stats:i,tags:s,meta:t.meta,createdAt:n.created_at,rank:Number(n.rank),isMe:e||n.is_me===!0,imported:n.imported===!0})}shape(n){if(n==null)return null;if(!Xt(n)||!["best","runs","career"].includes(n.keep)||!Array.isArray(n.columns)||!Array.isArray(n.variants))return!1;let e=r=>typeof r=="string"?r:null,t=r=>ta.includes(r)?r:"number",i=n.columns.filter(Xt).filter(r=>mn(r.key)&&mn(r.label)).map(({agg:r,of:a,where:o,scale:l,requires:c,...h})=>Object.freeze({key:h.key,label:h.label,format:t(h.format),order:h.order==="asc"?"asc":"desc",sortable:h.sortable!==!1,...Number.isSafeInteger(h.decimals)&&h.decimals>=0&&h.decimals<=4?{decimals:h.decimals}:{},...mn(r)?{agg:r,of:mn(a)||Array.isArray(a)?a:null,...r==="ratio"?{scale:Vs(l)?l:1,requires:Xt(c)?c:null}:{where:Xt(o)?o:null}}:{}})),s=n.variants.filter(Xt).filter(r=>mn(r.key)&&mn(r.label)&&Array.isArray(r.values)).map(r=>Object.freeze({key:r.key,label:r.label,values:Object.freeze(r.values.filter(Xt).filter(a=>mn(a.key)&&mn(a.label)).map(a=>Object.freeze({key:a.key,label:a.label})))}));return Object.freeze({label:e(n.label),scoreLabel:e(n.scoreLabel),format:t(n.format),keep:n.keep,...mn(n.from)?{from:n.from}:{},...mn(n.scoreAgg)?{scoreAgg:n.scoreAgg}:{},columns:Object.freeze(i),variants:Object.freeze(s)})}async read(n,e,t={}){this.note("score_read");let i=t.limit,s=t.offset??0,r=t.filter??{};if(i!==void 0&&(!Number.isSafeInteger(i)||i<1))return Le("invalid_limit","Use a positive integer limit.");if(!Number.isSafeInteger(s)||s<0||s>1e4||s&&e!=="top")return Le("invalid_query","offset is a whole number from 0 to 10000, on top() only.");if(t.sort!==void 0&&(typeof t.sort!="string"||!Jd.test(t.sort)))return Le("invalid_query","sort is score or a sortable column key.");if(!Xt(r)||Object.entries(r).some(([M,_])=>!Jd.test(M)||typeof _!="string"||!Ax.test(_)))return Le("invalid_query",'filter names a variant key and one of its value keys, such as { mode: "solo" }.');let a=t.sort??"score",o=Zd(r),l=Math.min(i??50,100),c=await this.state(n);if(!c.ok)return c;let h=c.value;if(h.generation!==this.generation||this.context().disposed)return Le("unavailable",this.cancellation);if(h.local){let M=await this.localBoard(n);if(!M.ok)return M;if(this.context().disposed||!this.context().local)return Le("unavailable","session_changed");if(!Ex(a,M.value))return Le("invalid_query",`${a} is not a sortable column of this board.`);let _=Yd(r,M.value.variants);if(!_.ok)return Le("invalid_query",_.reason);try{let S=this.stored(M.value),A=S?.state==="ok"&&Object.entries(r).every(([T,b])=>S.entry.tags[T]===b)?S.entry:null,I=s?null:A;return{ok:!0,value:{entries:I?[I]:[],order:M.value.order,preview:!1,source:"game_reported",total:A?1:0,offset:s,sort:a,filter:Object.freeze({...r}),shape:Cx(M.value)}}}catch{return Le("unavailable","local_storage_unavailable")}}let u=this.host(h);if(!u)return Le("unavailable","unsupported_game_origin");let f=new URL("/v1/scores","https://api.opengame.gg"),d=new URLSearchParams(h.preview?{board:n,view:e,limit:String(l)}:{board:n,host:u,view:e,limit:String(l)});s&&d.set("offset",String(s)),t.sort!==void 0&&d.set("sort",a),o&&d.set("filter",o),f.search=d.toString();let p=await this.json(f,{headers:{Authorization:`Bearer ${h.token}`},cache:e==="top"?"default":"no-store"},131072,h.generation);if(!p.ok)return p;if(this.context().disposed||h.generation!==this.generation||!this.context().enabled)return Le("unavailable","session_changed");let g=p.value,x=e==="top"?l:e==="me"?1:21;if(!Xt(g)||g.board!==n||g.source!=="game_reported"||g.direction!=="asc"&&g.direction!=="desc"||!!g.preview!==h.preview||!Array.isArray(g.entries)||g.entries.length>x)return Le("unavailable","invalid_response");let m=jr(g.filter,mn),y=this.shape(g.shape);if(!m||Zd(m)!==o||(g.sort??"score")!==a||(g.offset??0)!==s||y===!1||!(g.total===void 0||g.total===null||Number.isSafeInteger(g.total)&&Number(g.total)>=0))return Le("unavailable","invalid_response");let v=[];for(let M of g.entries){let _=this.entry(M);if(!_)return Le("unavailable","invalid_response");v.push(_)}return e!=="top"&&v.length&&v.filter(M=>M.isMe).length!==1?Le("unavailable","invalid_response"):{ok:!0,value:{entries:v,order:g.direction,preview:h.preview,source:"game_reported",total:typeof g.total=="number"?g.total:null,offset:s,sort:a,filter:m,shape:y}}}async submit(n,e){this.note("score_submit");let{value:t}=e;if(!Vs(t))return Le("invalid_score","Use a finite number.");let i=Gd(e.meta,Vd);if(!i.ok)return Le("invalid_meta",i.reason);if(px(i.meta.label,jm))return Le("invalid_meta","meta.label is reserved for imported scores");if(!jr(e.stats,Vs))return Le("invalid_run","stats maps column keys to finite numbers.");if(!jr(e.tags,mn))return Le("invalid_run","tags maps variant keys to value keys.");let s=await this.state(n);if(!s.ok)return s;let r=s.value;if(r.generation!==this.generation||this.context().disposed)return Le("unavailable",this.cancellation);if(r.local){let l=await this.localBoard(n);if(!l.ok)return l;if(l.value.from)return Le("invalid_run",`${n} is a career board, fed by ${l.value.from}; submit runs there.`);let c=Sx(e.stats,l.value.columns,{clampTolerance:10,statsBytesMax:512});if(!c.ok)return Le("invalid_run",c.reason);let h=Yd(e.tags,l.value.variants);if(!h.ok)return Le("invalid_run",h.reason);let u=()=>{if(this.context().disposed||!this.context().local)return Le("unavailable","session_changed");let f=fx(t,{plausible_min:l.value.min,plausible_max:l.value.max},10),d={stored:f.stored,state:rf(f.state,c.state)},p=this.stored(l.value),g=p&&(l.value.order==="asc"?d.stored<p.entry.score:d.stored>p.entry.score),x=!p||d.state!=="rejected"&&(p.state==="rejected"||d.state==="ok"&&p.state!=="ok"||d.state===p.state&&!!g);return x&&this.context().win.localStorage.setItem(this.storageKey(n),JSON.stringify({definition:this.definition(l.value),state:d.state,entry:{player_name:"dev",score:d.stored,stats:c.stats,tags:h.tags,meta:i.meta,created_at:new Date().toISOString(),rank:1}})),{ok:!0,value:{state:d.state,score:d.stored,best:x,preview:!1,ignored:Object.freeze(c.ignored)}}};try{let f=r.win.navigator?.locks;if(!f)return u();let d=new AbortController;this.requests.add(d);let p=setTimeout(()=>d.abort("timeout"),5e3);try{return await f.request(this.storageKey(n),{signal:d.signal},u)}finally{clearTimeout(p),this.requests.delete(d)}}catch{return Le("unavailable","local_storage_unavailable")}}if(!this.host(r))return Le("unavailable","unsupported_game_origin");let a=await this.json(new URL("/v1/scores","https://api.opengame.gg"),{method:"POST",cache:"no-store",headers:{Authorization:`Bearer ${r.token}`,"Content-Type":"application/json"},body:JSON.stringify({board:n,value:t,meta:i.meta,stats:e.stats,tags:e.tags})},131072,r.generation);if(!a.ok)return a;if(this.context().disposed||r.generation!==this.generation||!this.context().enabled)return Le("unavailable","session_changed");let o=a.value;return!Xt(o)||o.ok!==!0||!Vs(o.stored)||typeof o.best!="boolean"||o.state!=="ok"&&o.state!=="clamped"&&o.state!=="rejected"||!!o.preview!==r.preview?Le("unavailable","invalid_response"):{ok:!0,value:{score:o.stored,state:o.state,best:o.best,preview:r.preview,ignored:Object.freeze(Array.isArray(o.ignored)?o.ignored.filter(mn):[])}}}},af=Qm,Px=new Set(["identity","leaderboards","analytics","external-links","avatar"]),jd=Object.freeze({id:null,handle:null,ogNumber:null,signedIn:!1}),wh=n=>n==="localhost"||n==="127.0.0.1"||n==="[::1]",vh={guest:Object.freeze({id:"dev-guest",handle:null,ogNumber:null,signedIn:!1}),"signed-in":Object.freeze({id:"dev-account",handle:"dev",ogNumber:1,signedIn:!0,avatar:Object.freeze({seed:1,palette:"sky",look:"circle.classic.white",character:"c4.classic.regular.hoodie.jeans.cape-watch.retro.avatar.avatar.avatar.avatar"})}),"no-handle":Object.freeze({id:"dev-account",handle:null,ogNumber:null,signedIn:!0})};function Ix(){let n=crypto.getRandomValues(new Uint8Array(10)),e=Array.from(n,i=>i.toString(16).padStart(2,"0")).join(""),t=Date.now().toString(16).padStart(12,"0");return`${t.slice(0,8)}-${t.slice(8)}-7${e.slice(0,3)}-${(8+(n[9]&3)).toString(16)}${e.slice(3,6)}-${e.slice(6,18)}`}var kx=14;function bh(n,e){if(af.includes(n))return!0;try{let t=new URL(n),i=new URL(e);return(t.protocol==="http:"||t.protocol==="https:")&&wh(t.hostname)&&(i.protocol==="http:"||i.protocol==="https:")&&wh(i.hostname)&&t.origin===n}catch{return!1}}function Qr(n,e){for(let t of n)try{t(e)}catch{}}function Ro(n,e,t){n.add(e);try{e(t)}catch{}return()=>{n.delete(e)}}var Lx=new Set(["paper","ink","sky","meadow","coral","iris","honey","tide"]);function Dx(n,e){if(!n||typeof n!="object"||Array.isArray(n))return null;let t=n,i=lx(t.look),s=i&&hx(e),r={seed:Number(t.seed),palette:t.palette,...i?{look:i}:{}};return Object.keys(t).length!==Object.keys(r).length||!Number.isSafeInteger(t.seed)||r.seed<0||!Lx.has(r.palette)?null:Object.freeze(s?{...r,character:s}:r)}function Nx(n,e=!1){if(!n||typeof n!="object")return null;let t=n;if(typeof t.id!="string"||!t.id||typeof t.signedIn!="boolean"||!(t.handle===null||typeof t.handle=="string")||!(t.ogNumber===null||Number.isSafeInteger(t.ogNumber)&&Number(t.ogNumber)>0))return null;let i=e&&t.signedIn?Dx(t.avatar,t.character):null;return Object.freeze({id:t.id,handle:t.handle,ogNumber:t.ogNumber,signedIn:t.signedIn,...i?{avatar:i}:{}})}var Qd=!1;function Ux(n,e){if(Qd)return;try{let{protocol:i,hostname:s}=n.location;if(i!=="file:"&&!wh(s)||/jsdom|happy-?dom/i.test(n.navigator?.userAgent??""))return}catch{return}Qd=!0;let t=e==="signed-in";globalThis.console?.info?.(`OpenGame SDK 0.5.1: local mock
Playing as ${t?"@dev, signed in":e==="guest"?"a guest":"an account with no handle yet"}. Add ?og-dev-player=${t?"guest":"signed-in"} to switch.
Scores stay in this browser.`)}var ef=class{constructor(){_e(this,"win");_e(this,"localMode",!1);_e(this,"sessionToken",null);_e(this,"account","");_e(this,"devPlayer","guest");_e(this,"parentListeners",new Set);_e(this,"boards",new Rx(()=>({win:this.win,local:this.localMode,token:this.sessionToken,enabled:this.capabilities.includes("leaderboards"),preview:this.env.preview,disposed:this.disposed}),()=>this.init(),n=>this.feature(n)));_e(this,"parentOrigin",null);_e(this,"initialization",null);_e(this,"settle",null);_e(this,"extendedHandshake",!1);_e(this,"handshakeTimer");_e(this,"initRetry");_e(this,"readyRetry");_e(this,"readyDeadline");_e(this,"batchTimer");_e(this,"readySent",!1);_e(this,"readyReported",!1);_e(this,"readyElapsed",0);_e(this,"inputReported",!1);_e(this,"attentionReported",!1);_e(this,"health");_e(this,"bootedAt",Date.now());_e(this,"sessionGeneration",0);_e(this,"startupOpen",!0);_e(this,"disposed",!1);_e(this,"hostPaused",!1);_e(this,"held",!1);_e(this,"playWaiters",new Set);_e(this,"paused",!1);_e(this,"muted",!1);_e(this,"full",!1);_e(this,"playerValue",jd);_e(this,"environment",Object.freeze({embedded:!1,connected:!1,preview:!1,sdkVersion:"0.5.1",capabilities:Object.freeze([])}));_e(this,"playerListeners",new Set);_e(this,"muteListeners",new Set);_e(this,"pauseListeners",new Set);_e(this,"fullscreenListeners",new Set);_e(this,"cancelLink",null);_e(this,"achievements",new tx(()=>({token:this.sessionToken,preview:this.env.preview,disposed:this.disposed,generation:this.sessionGeneration}),n=>this.feature(n)));_e(this,"events",[]);_e(this,"flushing",!1);_e(this,"eventsRecorded",0);_e(this,"eventTimes",[]);_e(this,"player",(()=>{let n=this;return{get id(){return n.playerValue.id},get handle(){return n.playerValue.handle},get ogNumber(){return n.playerValue.ogNumber},get signedIn(){return n.playerValue.signedIn},get avatar(){return n.feature("avatar"),n.playerValue.avatar??null},onChange:e=>Ro(this.playerListeners,e,this.playerValue),stats:()=>this.boards.stats(),requestSignIn:()=>(this.feature("sign_in"),this.capabilities.includes("identity")?this.localMode?(this.playerValue.signedIn||this.setLocalPlayer("signed-in"),{ok:!0,value:void 0}):this.send({type:"sign-in"}):{ok:!1,error:"unavailable"})}})());_e(this,"audio",(()=>{let n=this;return{get muted(){return n.muted},onHostMute:e=>(this.feature("mute"),Ro(this.muteListeners,e,this.muted))}})());_e(this,"fullscreen",(()=>{let n=this;return{get active(){return n.full},request:()=>(this.feature("fullscreen"),this.send({type:"fullscreen"})),onChange:e=>Ro(this.fullscreenListeners,e,this.full)}})());_e(this,"invite",(()=>{let n=this;return{get code(){return n.feature("invite"),n.joinCode},link:e=>(n.feature("invite"),ax(n.localMode?n.localInvitePage():n.invitePage,e))}})());_e(this,"invitePage",null);_e(this,"joinCode",null);_e(this,"receive",n=>{let e=this.win;if(!e||n.source!==e.parent||!bh(n.origin,e.location.origin)||this.parentOrigin&&n.origin!==this.parentOrigin)return;let t=n.data;if(!(!t||typeof t!="object"||t.og!==1)){for(let i of this.parentListeners)try{i(t)}catch{}if(t.type==="session-pending")(this.settle||!this.initialization)&&!this.extendedHandshake&&(this.extendedHandshake=!0,this.parentOrigin=n.origin,clearInterval(this.initRetry),clearTimeout(this.handshakeTimer),this.handshakeTimer=setTimeout(()=>this.finish(),10500));else if(t.type==="session-request")this.send({type:"ready",phase:"init",sdk:"0.5.1",isolated:e.crossOriginIsolated===!0});else if(t.type==="ready-ack"&&t.phase==="playable")clearInterval(this.readyRetry),clearTimeout(this.readyDeadline);else if(t.type==="session"){if(!(typeof t.token=="string"||t.token===null))return;let i=this.environment.preview||t.preview===!0,s=(Array.isArray(t.capabilities)?[...new Set(t.capabilities.filter(u=>Px.has(u)))]:["leaderboards","analytics"]).filter(u=>!(i&&(u==="identity"||u==="avatar"))),r=Nx(t.player,s.includes("avatar"))??jd;r.avatar||(s=s.filter(u=>u!=="avatar"));let a=r.id!==null?JSON.stringify(["player",r.id,r.signedIn,t.token!==null,i]):JSON.stringify(["token",t.token,i]);s.includes("external-links")||this.cancelLink?.("unavailable"),(this.localMode||a!==this.account)&&(this.cancelLink?.("session_changed"),this.finishPlayWaiters({ok:!1,error:"session_changed"}),this.boards.cancel("session_changed"));let o=this.sessionToken!==t.token,l=this.account!==a,c=s.includes("analytics")!==this.capabilities.includes("analytics");if((o||l||i!==this.env.preview||c)&&this.sessionGeneration++,l&&(this.attentionReported=!1,this.inputReported=!1),this.account=a,this.sessionToken=t.token,!s.includes("analytics"))this.events=this.events.filter(u=>u.token!==null),this.startupOpen=!1;else if(t.token&&this.startupOpen)for(let u of this.events)u.token===null&&(u.token=t.token);t.token&&(this.startupOpen=!1),(o||l||c)&&this.health?.reset(),this.localMode=!1,this.held=t.held===!0,this.held||this.finishPlayWaiters({ok:!0,value:void 0}),this.parentOrigin=n.origin;let h=null;try{h=new URL(t.page)}catch{}this.invitePage=h?.origin===n.origin&&/^\/g\/[^/]+$/.test(h.pathname)?h.href:null,this.joinCode=Sh(t.join),s.includes("leaderboards")||this.boards.cancel("leaderboards_unavailable"),this.environment=Object.freeze({...this.environment,connected:!0,preview:i,capabilities:Object.freeze(s)}),JSON.stringify(r)!==JSON.stringify(this.playerValue)&&(this.playerValue=r,Qr(this.playerListeners,r)),this.finish(),this.reportReady()}else t.type==="mute"&&typeof t.muted=="boolean"&&this.muted!==t.muted?(this.muted=t.muted,Qr(this.muteListeners,this.muted)):t.type==="activity"&&typeof t.active=="boolean"?(this.hostPaused=!t.active,this.visibility()):t.type==="fullscreen"&&typeof t.active=="boolean"&&this.full!==t.active?(this.full=t.active,Qr(this.fullscreenListeners,this.full)):t.type==="play"&&(this.held=!1,this.finishPlayWaiters({ok:!0,value:void 0}),this.hostPaused=!1,this.visibility())}});_e(this,"reportReady",()=>{this.readySent&&!this.readyReported&&(this.localMode||this.sessionToken)&&this.capabilities.includes("analytics")&&this.track("sdk_ready",{duration_ms:this.readyElapsed}).ok&&(this.readyReported=!0),this.reportAttention(),this.features(),this.health?.resume()});_e(this,"hushed",!1);_e(this,"used",new Set);_e(this,"noted",new Set);_e(this,"reportAttention",()=>!this.readySent||!this.sessionToken||this.paused||this.held||!this.capabilities.includes("analytics")?!1:(!this.attentionReported&&this.track("attention_coverage",{result:"sdk_v1"}).ok&&(this.attentionReported=!0),this.attentionReported));_e(this,"firstInput",n=>{!n.isTrusted||this.disposed||this.reportAttention()&&!this.inputReported&&this.track("first_input",{duration_ms:Date.now()-this.bootedAt}).ok&&(this.inputReported=!0)});_e(this,"visibility",()=>{let n=this.hostPaused||this.win?.document.visibilityState==="hidden";n!==this.paused&&(this.paused=n,Qr(this.pauseListeners,n)),this.reportAttention(),this.health?.resume()});_e(this,"flush",()=>{if(!this.events.length||this.flushing)return;if(this.localMode){let s=this.events.splice(0);typeof globalThis.console?.debug=="function"&&globalThis.console.debug("[opengame] events",s);return}let n=this.events[0]?.token;if(!n)return;let e=[];for(let{token:s,...r}of this.events){if(s!==n||e.length>=200||new TextEncoder().encode(JSON.stringify({events:[...e,r]})).byteLength>65536)break;e.push(r)}if(!e.length)return;let t=new Set(e.map(s=>s.eventId)),i=s=>{this.disposed||(this.events=this.events.filter(r=>r.token!==n||!s.has(r.eventId)))};this.flushing=!0,(async()=>{try{let s=AbortSignal.timeout(1e4),r=await fetch(new URL("/v1/events","https://api.opengame.gg"),{method:"POST",credentials:"omit",cache:"no-store",redirect:"error",referrerPolicy:"no-referrer",keepalive:!0,signal:s,headers:{Authorization:`Bearer ${n}`,"Content-Type":"application/json"},body:JSON.stringify({events:e})});if(!r.ok){[400,401,403,404,410,413,422].includes(r.status)&&i(t),ea(r);return}if(r.status===202){ea(r);return}let a=await Eh(r,65536,s);if(!a||typeof a!="object"||Array.isArray(a)||a.queued===!0)return;let{accepted:o,refused:l=0,limited:c=0,acceptedIds:h}=a;if(![o,l,c].every(f=>typeof f=="number"&&Number.isSafeInteger(f)&&f>=0&&f<=e.length)||o+l+c>e.length||l>0&&a.limited===void 0||h!==void 0&&(!Array.isArray(h)||h.length!==o||new Set(h).size!==h.length||!h.every(f=>typeof f=="string"&&t.has(f))))return;let u=o+l===e.length&&c===0;(u||h!==void 0)&&i(u?t:new Set(h))}catch{}finally{this.flushing=!1}})()})}onParentMessage(n){return this.parentListeners.add(n),()=>{this.parentListeners.delete(n)}}postToParent(n){return this.send(n)}get env(){return this.environment}get capabilities(){return this.environment.capabilities}onPause(n){return this.feature("pause"),Ro(this.pauseListeners,n,this.paused)}openLink(n){if(this.feature("open_link"),this.disposed)return Promise.resolve({ok:!1,error:"disposed"});if(!this.capabilities.includes("external-links")||!this.parentOrigin)return Promise.resolve({ok:!1,error:"unavailable"});let e=rx(n,2048,[this.parentOrigin,this.win?.location.origin??""]);return e?this.win?.navigator.userActivation?.isActive?this.cancelLink?Promise.resolve({ok:!1,error:"busy"}):new Promise(t=>{let{port1:i,port2:s}=new MessageChannel,r=!1,a=c=>{r||(r=!0,clearTimeout(o),i.close(),s.close(),this.cancelLink=null,t(c))},o=setTimeout(()=>a({ok:!1,error:"timeout"}),30500);this.cancelLink=c=>a({ok:!1,error:c}),i.onmessage=c=>{let h=c.data;!h||h.og!==1||h.type!=="open-link"||typeof h.ok!="boolean"||a(h.ok?{ok:!0,value:void 0}:{ok:!1,error:typeof h.error=="string"?h.error:"cancelled"})},i.onmessageerror=()=>a({ok:!1,error:"invalid_response"});let l=this.send({type:"open-link",url:e},[s]);l.ok||a(l)}):Promise.resolve({ok:!1,error:"gesture_required"}):Promise.resolve({ok:!1,error:"invalid_request"})}waitForPlay(n){return this.disposed?Promise.resolve({ok:!1,error:"disposed"}):this.held?new Promise(e=>{let t=s=>{this.playWaiters.delete(t),n?.removeEventListener("abort",i),e(s)},i=()=>t({ok:!1,error:"cancelled"});this.playWaiters.add(t),n?.aborted?i():n?.addEventListener("abort",i,{once:!0})}):Promise.resolve({ok:!0,value:void 0})}finishPlayWaiters(n){for(let e of this.playWaiters)e(n)}leaderboard(n){return this.boards.board(n)}connect(){let n=typeof window>"u"?void 0:window;this.win||this.disposed||!n||n.parent===n||!this.boards.isHostedOrigin(n.location.hostname)||(this.attach(n),this.handshake())}attach(n){let e=!!(n&&n.parent!==n);this.win=n,this.environment=Object.freeze({...this.environment,embedded:e,preview:!!(n&&/^p-[a-z2-7]{52}\./.test(n.location.hostname))}),e&&n.addEventListener("message",this.receive)}handshake(){clearTimeout(this.handshakeTimer),clearInterval(this.initRetry),this.handshakeTimer=setTimeout(()=>this.finish(),4e3);let n=()=>this.send({type:"ready",phase:"init",sdk:"0.5.1",isolated:this.win?.crossOriginIsolated===!0});this.initRetry=setInterval(n,500),n()}init(n={}){if(this.initialization)return this.initialization;if(this.disposed)return Promise.resolve(this.environment);this.boards.configure(n.manifest),n.dev?.player&&Object.hasOwn(vh,n.dev.player)&&(this.devPlayer=n.dev.player),this.win||this.attach(typeof window>"u"?void 0:window);let e=this.win,t=this.environment.embedded;return this.initialization=new Promise(i=>{this.settle=i}),e?.document.addEventListener("visibilitychange",this.visibility),e?.addEventListener("pointerdown",this.firstInput,!0),e?.addEventListener("keydown",this.firstInput,!0),e&&(this.health=nx(e,ex,()=>this.readySent&&(this.localMode||!!this.sessionToken)&&this.capabilities.includes("analytics")&&!this.paused&&!this.held,(i,s)=>this.track(i,s).ok)),this.visibility(),!e||!t?(this.finish(),this.initialization):(e.addEventListener("pagehide",this.flush),this.batchTimer??(this.batchTimer=setInterval(this.flush,1e4)),this.environment.connected?this.finish():this.extendedHandshake?(clearTimeout(this.handshakeTimer),this.handshakeTimer=setTimeout(()=>this.finish(),10500)):this.initRetry===void 0&&this.handshake(),this.initialization)}ready(){if(this.readySent||this.disposed||(this.init(),this.readySent=!0,this.readyElapsed=Date.now()-this.bootedAt,this.reportReady(),!this.win))return;if(this.win.parent===this.win){try{this.win.postMessage({og:1,type:"ready",phase:"playable",sdk:"0.5.1",isolated:this.win.crossOriginIsolated===!0},this.win.location.origin)}catch{}return}let n=()=>this.send({type:"ready",phase:"playable",sdk:"0.5.1",isolated:this.win?.crossOriginIsolated===!0});this.readyRetry=setInterval(n,500),this.readyDeadline=setTimeout(()=>clearInterval(this.readyRetry),4e3),n()}finish(){if(!this.disposed&&this.win&&!this.environment.connected&&!this.boards.isHostedOrigin()&&this.win.__OG_DEV__===1){this.localMode=!0;let n=null;try{n=new URL(this.win.location.href)}catch{}let e=n?.searchParams.get("og-dev-player");e&&Object.hasOwn(vh,e)&&(this.devPlayer=e),this.joinCode=Sh(n?.searchParams.get("join")),this.invitePage=n?.href??null,this.setLocalPlayer(this.devPlayer),Ux(this.win,this.devPlayer)}clearTimeout(this.handshakeTimer),clearInterval(this.initRetry),this.initRetry=void 0,this.settle?.(this.environment),this.settle=null}localInvitePage(){if(!this.invitePage)return null;let n=new URL(this.invitePage);return n.searchParams.set("og-dev-player",this.devPlayer==="guest"?"signed-in":"guest"),n.href}setLocalPlayer(n){let e=vh[n];this.playerValue!==e&&(this.environment=Object.freeze({...this.environment,capabilities:Object.freeze(["identity","leaderboards","analytics"].concat(e.avatar?"avatar":[]))}),this.devPlayer=n,this.playerValue=e,this.account=`local:${e.id}:${e.signedIn}`,Qr(this.playerListeners,e))}send(n,e){let t=this.win;if(!t||t.parent===t||this.disposed)return{ok:!1,error:"unavailable"};if(e){if(!this.parentOrigin)return{ok:!1,error:"unavailable"};try{t.parent.postMessage({...n,og:1},this.parentOrigin,e)}catch{return{ok:!1,error:"unavailable"}}return{ok:!0,value:void 0}}let i=this.parentOrigin?[this.parentOrigin]:[...af,...Km.filter(s=>bh(s,t.location.origin))];try{let s=new URL(t.document.referrer||t.location.ancestorOrigins?.[0]||"").origin;!this.parentOrigin&&bh(s,t.location.origin)&&(i=[s])}catch{}for(let s of i)try{t.parent.postMessage({...n,og:1},s)}catch{}return{ok:!0,value:void 0}}feature(n){!this.hushed&&(this.used.has(n)||this.used.size<kx)&&(this.used.add(n),this.features())}hush(n){this.hushed=!0;try{n()}finally{this.hushed=!1}}features(){if(!this.localMode){if(this.sessionToken&&!this.capabilities.includes("analytics"))this.used.clear();else if(this.sessionToken&&this.readySent)for(let n of this.used)!this.noted.has(n)&&this.record("sdk_feature",{feature:n},!0).ok&&this.noted.add(n)}}track(n,e={}){return n==="sdk_feature"?{ok:!1,error:"invalid_event"}:this.record(n,e,!1)}record(n,e,t){let i=this.startupOpen&&this.initialization&&!this.sessionToken;if(this.disposed||!this.initialization||!this.localMode&&!i&&(!this.sessionToken||!this.capabilities.includes("analytics")))return{ok:!1,error:"unavailable"};if(typeof n!="string"||!/^[a-z][a-z0-9_]*$/.test(n)||n.length>48)return{ok:!1,error:"invalid_event"};let s=nf(e,Zm);if(n==="attention_coverage"){if(s.result!=="sdk_v1")return{ok:!1,error:"invalid_event"};s={result:"sdk_v1"}}if(n==="sdk_feature"?s={feature:String(e.feature)}:n==="sdk_ready"?s.sdk_version="0.5.1":/^(runtime_|first_input|attention_)/.test(n)||this.feature("track"),n==="runtime_performance"&&(typeof s.fps!="number"||typeof s.sample_rate!="number"))return{ok:!1,error:"invalid_event"};if(new TextEncoder().encode(JSON.stringify({name:n,props:s})).byteLength>1024)return{ok:!1,error:"invalid_event"};let r=Date.now();this.eventTimes=this.eventTimes.filter(u=>u>r-6e4);let a=!(t&&n==="sdk_feature");if(a&&(this.eventTimes.length>=600||this.eventsRecorded>=5e3))return{ok:!1,error:"rate_limited"};let o;try{o=Ix()}catch{return{ok:!1,error:"unavailable"}}let l={name:n,props:s,token:this.sessionToken,eventId:o,occurredAt:new Date(r).toISOString()},{token:c,...h}=l;return new TextEncoder().encode(JSON.stringify({events:[h]})).byteLength>65536?{ok:!1,error:"invalid_event"}:(a&&(this.eventTimes.push(r),this.eventsRecorded++),this.events.push(l),this.batchTimer||(this.batchTimer=setInterval(this.flush,1e4)),{ok:!0,value:void 0})}dispose(){this.disposed||(this.cancelLink?.("disposed"),this.finishPlayWaiters({ok:!1,error:"disposed"}),this.flush(),this.events=[],this.disposed=!0,this.sessionGeneration++,this.sessionToken=null,this.boards.cancel("disposed"),this.finish(),clearInterval(this.batchTimer),clearInterval(this.readyRetry),clearTimeout(this.readyDeadline),this.win?.removeEventListener("message",this.receive),this.win?.removeEventListener("pagehide",this.flush),this.win?.removeEventListener("pointerdown",this.firstInput,!0),this.win?.removeEventListener("keydown",this.firstInput,!0),this.health?.stop(),this.win?.document.removeEventListener("visibilitychange",this.visibility),this.playerListeners.clear(),this.muteListeners.clear(),this.pauseListeners.clear(),this.fullscreenListeners.clear(),this.parentListeners.clear())}},ps=ix("core"),Th=ps&&Object.hasOwn(ps,"og")&&Object.hasOwn(ps,"OpenGameClient")&&typeof ps.OpenGameClient=="function"&&ps.og instanceof ps.OpenGameClient?ps:sx("core",{OpenGameClient:ef,og:new ef},!0);if(!("invite"in Th.og))try{Object.defineProperty(Th.og,"invite",{value:Object.freeze({code:null,link:()=>null})})}catch{}var{OpenGameClient:hS,og:Ti}=Th;var Ah={title:"Caper Crew: The Real Gem",tagline:"Swap between three kid gadgeteers to pull off a cartoon museum heist.",description:"A kid-friendly 3D cartoon heist. Switch between three kids: Pip picks locks, Byte hacks, little Mini crawls through vents. Sneak past robot guards, use clues to find the one real gem, and name who swapped them. Grab the gem and the alarm rings: race to the van. Five heists with an ending, 15 challenges, a ghost, a daily heist, and Ranked heists from Bronze to a Legend rank that never ends, with monthly seasons. No violence: guards only net a kid, and you can free them.",genre:"action-adventure",kind:"game",controls:["keyboard","mouse","gamepad"],players:"single",build:{command:"npm run build",output:"dist"},achievements:[{id:"first_heist",title:"First caper",description:"Finish a heist."},{id:"sharp_eyes",title:"Sharp eyes",description:"Grab the real gem on the first try."},{id:"ghost_crew",title:"Ghost crew",description:"Finish a heist without anyone getting caught."},{id:"full_toolkit",title:"Full toolkit",description:"Use all three gadgets in one heist."},{id:"level_five",title:"Detective",description:"Reach level 5."},{id:"case_closed",title:"Case closed",description:"Name the gem swapper correctly."},{id:"beat_game",title:"The Golden Vault",description:"Finish all five heists and see the ending."},{id:"daily_done",title:"Daily caper",description:"Finish a daily heist."},{id:"duck_hunter",title:"Duck hunter",description:"Find all 3 golden ducks in one museum."},{id:"streak_three",title:"On a roll",description:"Finish the daily heist 3 days in a row."}],leaderboards:[{key:"heist_best",order:"desc",label:"Best heist score",min:0,max:5e3},{key:"season_rp",order:"desc",label:"Ranked season points",min:0,max:1e6}]};var Wi=n=>Math.round(n*1.75),ra=n=>({...n,x:Wi(n.x),z:Wi(n.z),w:Wi(n.x+n.w)-Wi(n.x),h:Wi(n.z+n.h)-Wi(n.z)}),Ox=n=>({...n,x:Math.round((n.x+n.w/2)*1.75-n.w/2),z:Math.round((n.z+n.h/2)*1.75-n.h/2)}),Sn=n=>({...n,x:+(n.x*1.75).toFixed(2),z:+(n.z*1.75).toFixed(2)}),Lo=(n,e,t)=>({...t,x:+(e.x+e.w/2+t.x-(n.x+n.w/2)).toFixed(2),z:+(e.z+e.h/2+t.z-(n.z+n.h/2)).toFixed(2)}),we=Wi(52),Ae=Wi(40),zx=[{id:"gallery",name:"Gem Gallery",x:2,z:2,w:14,h:12,floor:[10120432,9067744],accent:16767050},{id:"vault",name:"Vault",x:19,z:2,w:14,h:10,floor:[7311295,6521779],accent:16763194},{id:"dino",name:"Dino Hall",x:36,z:2,w:14,h:12,floor:[15781774,15123068],accent:7330956},{id:"security",name:"Security Room",x:2,z:19,w:10,h:8,floor:[4872838,4346235],accent:4186367},{id:"art",name:"Art Wing",x:40,z:19,w:10,h:11,floor:[16756936,16097980],accent:16740264},{id:"lobby",name:"Lobby",x:18,z:22,w:16,h:12,floor:[16773590,6543046],accent:16747069},{id:"dock",name:"Loading Dock",x:2,z:31,w:14,h:7,floor:[9278371,8752027],accent:16765503}],qn=zx.map(ra);var Ws=[{x:2,z:15,w:48,h:3},{x:8,z:14,w:3,h:1},{x:24,z:12,w:4,h:3},{x:41,z:14,w:3,h:1},{x:9,z:18,w:2,h:1},{x:24,z:18,w:4,h:4},{x:16,z:32,w:2,h:3}].map(ra),Bx=[{id:"gallery",name:"Gem Gallery door",x:8,z:14,w:3,h:1,by:"lock",spot:{x:9.5,z:15.9}},{id:"vault",name:"Vault door",x:24,z:13,w:4,h:1,by:"lock",spot:{x:26,z:15.4}},{id:"security",name:"Security door",x:9,z:18,w:2,h:1,by:"lock",spot:{x:10,z:16.9}}],Zt=Bx.map(n=>{let e=ra(n);return{...e,spot:Lo(n,e,n.spot)}}),ui=ra({x:34,z:15,w:2,h:3}),Ei=(()=>{let n=ra({x:43,z:18,w:3,h:1});return{x:n.x,z:n.z,w:n.w}})(),Ih=[{type:"stand",x:4,z:4,w:1,h:1},{type:"stand",x:7,z:4,w:1,h:1},{type:"stand",x:10,z:4,w:1,h:1},{type:"stand",x:13,z:4,w:1,h:1},{type:"vaultDoor",x:24,z:2,w:4,h:1},{type:"gold",x:20,z:3,w:2,h:2},{type:"gold",x:30,z:3,w:2,h:2},{type:"bags",x:20,z:8,w:1,h:1},{type:"bags",x:31,z:8,w:1,h:1},{type:"dino",x:40,z:4,w:6,h:4},{type:"plant",x:36,z:2,w:1,h:1},{type:"plant",x:49,z:2,w:1,h:1},{type:"plant",x:36,z:13,w:1,h:1},{type:"plant",x:49,z:13,w:1,h:1},{type:"monitors",x:3,z:19,w:6,h:1},{type:"desk",x:4,z:20,w:4,h:1},{type:"panel",x:11,z:22,w:1,h:1},{type:"statue",x:44,z:23,w:2,h:2},{type:"bench",x:41,z:27,w:3,h:1},{type:"easel",x:49,z:21,w:1,h:2},{type:"table",x:25,z:27,w:2,h:2},{type:"blueprint",x:20,z:26,w:2,h:2},{type:"bench",x:19,z:32,w:3,h:1},{type:"bench",x:30,z:32,w:3,h:1},{type:"plant",x:18,z:22,w:1,h:1},{type:"plant",x:33,z:22,w:1,h:1},{type:"plant",x:33,z:33,w:1,h:1},{type:"van",x:3,z:32,w:5,h:3},{type:"crates",x:12,z:32,w:2,h:2},{type:"crates",x:14,z:36,w:1,h:1}],cf=[7,11,15,19],Rh=6,$s=Ih.filter(n=>n.type!=="stand").map(Ox).concat(cf.map(n=>({type:"stand",x:n,z:Rh,w:1,h:1}))).concat([{type:"plant",x:3,z:3,w:1,h:1},{type:"plant",x:23,z:3,w:1,h:1},{type:"plant",x:3,z:20,w:1,h:1},{type:"plant",x:23,z:20,w:1,h:1},{type:"bench",x:16,z:13,w:3,h:1},{type:"bench",x:56,z:18,w:3,h:1},{type:"bench",x:70,z:18,w:3,h:1},{type:"plant",x:60,z:29,w:1,h:1},{type:"plant",x:74,z:44,w:1,h:1},{type:"plant",x:3,z:40,w:1,h:1}]),hf=Ih.find(n=>n.type==="van"),Gs=$s.find(n=>n.type==="van"),Vx=Ih.find(n=>n.type==="desk"),Hx=$s.find(n=>n.type==="desk"),$i=cf.map(n=>({x:n+.5,z:Rh+1.9,sx:n+.5,sz:Rh+.5})),uf=[33,37,41,45],Ph=9,df=uf.map(n=>({x:n+.5,z:Ph+1.9,sx:n+.5,sz:Ph+.5})),Gx=uf.map(n=>({x:n,z:Ph,w:1,h:1})),ff=[{id:"red",name:"red",hex:16730986},{id:"blue",name:"blue",hex:4955135},{id:"green",name:"green",hex:4186250},{id:"purple",name:"purple",hex:11561983}],pf=[{id:"gold",name:"gold",hex:16763194},{id:"silver",name:"silver",hex:14081256},{id:"wood",name:"wooden",hex:11040074},{id:"stone",name:"stone",hex:9278371}],Po=qn.find(n=>n.id==="gallery"),Io=qn.find(n=>n.id==="vault"),di={x:Po.x+Po.w/2,y:3.3,z:Po.z+Po.h-1.6,room:"gallery"},mf={x:Io.x+Io.w/2,y:3.3,z:Io.z+Io.h-.6,room:"vault"},aa=9.5*1.75,of=Zt.find(n=>n.id==="vault"),Xs={x:of.x+of.w+.6,z:Ws[0].z+.4},fi=[{room:"vault",x:22,z:9.2},{room:"art",x:47.6,z:22},{room:"dino",x:43,z:9.2}].map(Sn),Dn=Lo(Vx,Hx,{x:6,z:21.6}),Ai=[{id:"dock",x:10.5,z:31.6,to:"security"},{id:"security",x:10.5,z:25.4,to:"dock"},{id:"lobby",x:33.3,z:25.5,to:"art"},{id:"art",x:40.7,z:25.5,to:"lobby"}].map(Sn),ut=Lo(hf,Gs,{x:8.8,z:33.6}),kh={x:Gs.x+Gs.w/2,z:Gs.z+Gs.h/2},Do=[{x:9.4,z:35.4},{x:10.9,z:35.8},{x:8,z:36.1}].map(n=>Lo(hf,Gs,n)),Lh=[[{x:4,z:16.5},{x:32.5,z:16.5}],[{x:19.2,z:23.5},{x:31.8,z:23.5},{x:31.8,z:30.5},{x:19.2,z:30.5}],[{x:3.2,z:11.2},{x:14.8,z:11.2}],[{x:37,z:16.5},{x:48.5,z:16.5}],[{x:20.6,z:10.2},{x:31.2,z:10.2}]].map(n=>n.map(Sn)),xf={dino:{...Sn({x:40.3,z:11.1}),watch:Sn({x:43.4,z:11.4}),away:Sn({x:36.5,z:11.1})},art:{...Sn({x:44.6,z:20.9}),watch:Sn({x:48,z:22.3}),away:Sn({x:40.6,z:20.9})}},qs=Sn({room:"gallery",x:9,z:9.5}),Xi=new Uint8Array(we*Ae),xn=new Uint8Array(we*Ae),Ys=new Int8Array(we*Ae).fill(-1);function ms(n,e){for(let t=n.z;t<n.z+n.h;t++)for(let i=n.x;i<n.x+n.w;i++)e(t*we+i)}qn.forEach((n,e)=>ms(n,t=>{Xi[t]=1,Ys[t]=e}));Ws.forEach(n=>ms(n,e=>{Xi[e]=1}));xn.set(Xi);$s.forEach(n=>ms(n,e=>{xn[e]=0}));var Dh=xn.slice(),Nh=new Uint8Array(we*Ae);function gf(n=!1){if(xn.set(Dh),Nh.fill(0),n){for(let e of $s)e.type==="stand"&&ms(e,t=>{xn[t]=1});for(let e of Gx)ms(e,t=>{xn[t]=0})}for(let e of Zt)No(e.id,!1);Uh(!0)}function No(n,e){let t=Zt.find(i=>i.id===n);ms(t,i=>{xn[i]=e?Dh[i]:0,Nh[i]=e?0:1})}function Uh(n){ms(ui,e=>{xn[e]=n?0:Dh[e]})}var oa=(n,e)=>Math.floor(e)*we+Math.floor(n);function Uo(n,e){return n>=0&&e>=0&&n<we&&e<Ae}function Wx(n,e){return Uo(n,e)&&Xi[oa(n,e)]===1}function ko(n,e){return Uo(n,e)&&xn[oa(n,e)]===1}function Fh(n,e){return Uo(n,e)?Ys[oa(n,e)]:-1}var xs=.34;function zt(n,e,t=xs){return ko(n-t,e-t)&&ko(n+t,e-t)&&ko(n-t,e+t)&&ko(n+t,e+t)}function Fo(n,e,t){let i=zt(n.x,n.z)?xs:xs-.1;if(e&&zt(n.x+e,n.z,i))n.x+=e;else if(e){let r=Math.sign(e)*.02;for(let a=0;a<12&&zt(n.x+r,n.z,i);a++)n.x+=r}if(t&&zt(n.x,n.z+t,i))n.z+=t;else if(t){let r=Math.sign(t)*.02;for(let a=0;a<12&&zt(n.x,n.z+r,i);a++)n.z+=r}let s=Math.hypot(e,t);if(s>1e-4){let r=Math.abs(t)>Math.abs(e)*2&&!zt(n.x,n.z+Math.sign(t)*.03,i),a=Math.abs(e)>Math.abs(t)*2&&!zt(n.x+Math.sign(e)*.03,n.z,i);if(r||a)for(let o=.05;o<=.35;o+=.05)for(let l of[1,-1]){let c=r?l*o:0,h=a?l*o:0,u=r?0:Math.sign(e)*.03,f=r?Math.sign(t)*.03:0;if(zt(n.x+c,n.z+h,i)&&zt(n.x+c+u,n.z+h+f,i)){let d=Math.min(o,s)/o;n.x+=c*d,n.z+=h*d;return}}}}function Ks(n,e,t,i){let s=Math.hypot(t-n,i-e),r=Math.ceil(s/.25);for(let a=1;a<r;a++){let o=a/r,l=n+(t-n)*o,c=e+(i-e)*o;if(!Wx(l,c)||Nh[oa(l,c)])return!1}return!0}var Hs=new Int32Array(we*Ae),Ch=new Int32Array(we*Ae);function $x(n,e,t,i){let s=Math.hypot(t-n,i-e),r=Math.ceil(s/.2);for(let a=1;a<=r;a++){let o=a/r;if(!zt(n+(t-n)*o,e+(i-e)*o,xs+.04))return!1}return!0}function lf(n,e){let t=oa(n,e);if(Uo(n,e)&&xn[t])return t;for(let i=1;i<4;i++)for(let s=-i;s<=i;s++)for(let r=-i;r<=i;r++){let a=Math.floor(n)+r,o=Math.floor(e)+s;if(a>=0&&o>=0&&a<we&&o<Ae&&xn[o*we+a])return o*we+a}return-1}function Nn(n,e,t,i){let s=lf(n,e),r=lf(t,i);if(s<0||r<0)return null;Hs.fill(-1),Hs[s]=s;let a=0,o=0;for(Ch[o++]=s;a<o;){let d=Ch[a++];if(d===r)break;let p=d%we,g=d/we|0;for(let x=-1;x<=1;x++)for(let m=-1;m<=1;m++){if(!m&&!x)continue;let y=p+m,v=g+x;if(y<0||v<0||y>=we||v>=Ae)continue;let M=v*we+y;!xn[M]||Hs[M]!==-1||m&&x&&(!xn[g*we+y]||!xn[v*we+p])||(Hs[M]=d,Ch[o++]=M)}}if(Hs[r]===-1)return null;let l=[];for(let d=r;d!==s;d=Hs[d])l.push(d);l.reverse();let c=l.map(d=>({x:d%we+.5,z:(d/we|0)+.5}));c[c.length-1]={x:t,z:i};let h=[],u={x:n,z:e},f=0;for(;f<c.length;){let d=c.length-1;for(;d>f&&!$x(u.x,u.z,c[d].x,c[d].z);)d--;h.push(c[d]),u=c[d],f=d+1}return h}function yf(n){let e=n>>>0;return()=>{e=e+1831565813>>>0;let t=e;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}}var Zs=[{n:1,name:"Sunny Hills Museum",sky:"sunset",guards:[0,2],trick:"Learn the ropes: two guards, and a gem camera that only looks when you grab.",gemRoom:"gallery",sweep:!1,vaultHack:!1,logAll:!0},{n:2,name:"Moonlight Museum",sky:"night",guards:[0,1,2,3],trick:"Night shift: more guards, and one stands watch in the Dino Hall. Throw your free Decoy Duck to pull it away.",gemRoom:"gallery",sweep:!1,vaultHack:!1,logAll:!0,post:!0},{n:3,name:"The Watching Eye",sky:"dawn",guards:[0,1,2,3],trick:"The gem camera sweeps the Gem Gallery. Walk in while it is on and it sees you.",gemRoom:"gallery",sweep:!0,vaultHack:!1,logAll:!1,post:!0},{n:4,name:"Double Lock",sky:"night",guards:[0,1,2,3],trick:"The Vault has two locks: Pip picks it, then Byte hacks its keypad.",gemRoom:"gallery",sweep:!0,vaultHack:!0,logAll:!1,fastGuards:!0,post:!0},{n:5,name:"The Golden Vault",sky:"storm",guards:[0,1,2,3,4],trick:"The final heist: the gems are in the double-locked Vault, with its own guard and camera.",gemRoom:"vault",sweep:!0,vaultHack:!0,logAll:!1,fastGuards:!0,post:!0}],Oo=[{id:"gus",name:"Gus",job:"night guard",color:4020904,hat:"cap",noMask:!0},{id:"cleo",name:"Cleo",job:"cleaner",color:3129226,hat:"beanie",noMask:!0},{id:"theo",name:"Theo",job:"tour guide",color:16751164,hat:"tophat",noMask:!0},{id:"raven",name:"Raven",job:"rival thief",color:4864618,hat:"cat",noMask:!1}],vf=[["Zzz... huh? I was guarding the {r}. With my eyes shut.","The {r}! My flashlight saw it all. It was off.","Snore... I mean, I was in the {r}!"],["Me and Moppy were in the {r}. Moppy says hi!","The {r}. I mopped it so shiny. Say cheese!","Moppy and I were in the {r}. Right, Moppy?"],["On your left: me! In the {r}! All night!","Fun fact: I was in the {r}. Tours start at nine!","Welcome to the {r}! That is where I was!"],["Me? The {r}, obviously. Too fancy for candy.","I was in the {r}. Posing. Someone has to.","The {r}. I only steal the spotlight."]],Oh=[{f:140,w:"triangle"},{f:420,w:"sine"},{f:300,w:"square"},{f:230,w:"sawtooth"}],ca=[{x:23.2,z:24.9},{x:28.8,z:24.9},{x:23.2,z:29.3},{x:28.8,z:29.3}].map(Sn),Xx=["Gem Gallery","Vault","Dino Hall","Art Wing"];function _f(n,e){let t=c=>{for(let h=c.length-1;h>0;h--){let u=Math.floor(n()*(h+1));[c[h],c[u]]=[c[u],c[h]]}return c},i=t(Xx.slice()),s=Math.floor(n()*Oo.length),r=Oo.map((c,h)=>({who:h,room:i[h],text:vf[h][(e.n||1)%vf[h].length].replace("{r}",i[h])})),a=i.map((c,h)=>({room:c,empty:h===s})),o=t(a.slice()),l=e.logAll?[o]:o.map(c=>[c]);return{culprit:s,claims:r,pages:l}}function zo(n){return`Camera log, 9 pm: the ${n.room} was ${n.empty?"EMPTY":"busy (someone was there)"}.`}function Js(n=new Date){return n.toISOString().slice(0,10)}function Bo(n){let e=2166136261;for(let t of"caper-daily:"+n)e^=t.charCodeAt(0),e=Math.imul(e,16777619);return e>>>0}function Mf(n){return Zs[1+Bo(n)%4]}var qx=[{id:"ghost",text:"Finish a heist without anyone getting caught",test:n=>n.caught===0},{id:"eyes",text:"Grab the real gem on the first try",test:n=>n.wrongGrabs===0},{id:"case",text:"Name the gem swapper correctly",test:n=>n.solved},{id:"quick",text:"Finish a heist in under 4 minutes",test:n=>n.time<240},{id:"tricky",text:"Finish a heist on Tricky",test:n=>n.tricky},{id:"daily",text:"Finish the daily heist",test:n=>n.daily},{id:"vents",text:"Use Mini's vents 3 times in one heist",test:n=>n.vents>=3}];function zh(n){let e=Bo(n),t=qx.slice(),i=[];for(;i.length<3;)e=Math.imul(e,1103515245)+12345>>>0,i.push(t.splice(e%t.length,1)[0]);return i}var Vo={coins:40,xp:30},bf=n=>`${Math.floor(n/60)}:${String(n%60).padStart(2,"0")}`,ln={loot6:{short:"All 6 loot",text:"Grab all 6 loot pieces and escape",test:n=>n.lootFound>=6},loot80:{short:"80+ loot",text:"Bring home 80 or more coins of loot",test:n=>n.loot>=80},speed:n=>({short:`Under ${bf(n)}`,text:`Escape in under ${bf(n)}`,test:e=>e.time<n}),shook:n=>({short:n>1?`Shake off ${n}`:"Shake one off",text:n>1?`Shake off ${n} chasing guards`:"Shake off a chasing guard",test:e=>e.shook>=n}),case:{short:"Case closed",text:"Name the gem swapper",test:n=>n.solved},tricky:{short:"On Tricky",text:"Escape on Tricky",test:n=>n.tricky},stars:{short:"3 stars",text:"Get all 3 stars (nobody caught, real gem first try)",test:n=>n.stars===3}},la=(n,e)=>e.map(([t,i])=>({...i,id:`${n}.${t}`})),pi={1:la(1,[["loot6",ln.loot6],["speed",ln.speed(180)],["shook",ln.shook(1)]]),2:la(2,[["loot80",ln.loot80],["case",ln.case],["speed",ln.speed(180)]]),3:la(3,[["loot6",ln.loot6],["tricky",ln.tricky],["stars",ln.stars]]),4:la(4,[["shook2",ln.shook(2)],["speed",ln.speed(180)],["case",ln.case]]),5:la(5,[["loot80",ln.loot80],["speed",ln.speed(150)],["stars",ln.stars]])},qi=Object.values(pi).reduce((n,e)=>n+e.length,0);function Bh(n){let e=Math.round(Math.max(0,Math.min(1,(600-n.time)/540))*1e3);return n.stars*1e3+(n.solved?1e3:0)+e}var Sf=[{id:"bronze",name:"Bronze",at:2e3},{id:"silver",name:"Silver",at:3e3},{id:"gold",name:"Gold",at:4e3},{id:"diamond",name:"Diamond",at:4600}];function Ho(n){let e=null;for(let t of Sf)n>=t.at&&(e=t);return e}function Vh(n){return Sf.find(e=>n<e.at)||null}var Hh=[{x:6,z:16.5,kind:"coins"},{x:21,z:16.8,kind:"pearl"},{x:45.5,z:16.5,kind:"coins"},{x:21,z:25,kind:"statue"},{x:30.5,z:29.2,kind:"coins"},{x:13.5,z:34.6,kind:"coins"},{x:8.5,z:24.6,kind:"pearl"},{x:38,z:10.5,kind:"statue"},{x:47.5,z:10,kind:"coins"},{x:42,z:21,kind:"pearl"},{x:47,z:28.5,kind:"statue"},{x:3.5,z:9.5,kind:"coins"},{x:14.5,z:8.5,kind:"pearl"},{x:28.5,z:9.5,kind:"statue"}].map(Sn),wf={coins:"gold coins",pearl:"a giant pearl",statue:"a tiny gold statue"},Yx=["gallery","vault","security","art"];function Kx(n,e,t,i){let s=i.x-t.x,r=i.z-t.z,a=s*s+r*r||1,o=Math.max(0,Math.min(1,((n-t.x)*s+(e-t.z)*r)/a));return Math.hypot(n-(t.x+s*o),e-(t.z+r*o))}function Zx(n,e,t){for(let i of e)for(let s=0;s<i.length&&!(i.length===2&&s===1);s++)if(Kx(n.x,n.z,i[s],i[(s+1)%i.length])<2.6*1.75)return 25;return Yx.includes(t(n.x,n.z))?15:10}function Tf(n,e,t){let i=Hh.map((o,l)=>({...o,i:l,value:Zx(o,e,t)}));for(let o=i.length-1;o>0;o--){let l=Math.floor(n()*(o+1));[i[o],i[l]]=[i[l],i[o]]}let s=i.filter(o=>o.value===25),r=i.filter(o=>o.value!==25),a=[...s.slice(0,2),...r.slice(0,4)];for(;a.length<6&&s.length>a.filter(o=>o.value===25).length;)a.push(s[a.filter(o=>o.value===25).length]);return a.slice(0,6).map(o=>({...o,gone:!1,by:-1}))}var mi=[{id:"duck",name:"Decoy Duck",price:50,up:150,active:!0,what:"Throw a squeaky duck. Guards who hear it walk over and stare at it for a few seconds.",lv2:"Two ducks per heist."},{id:"smoke",name:"Smoke Puff",price:110,up:150,active:!0,what:"Pop a cloud of purple smoke. Guards cannot see into it or through it, so a chase loses you.",lv2:"Two puffs per heist."},{id:"socks",name:"Sneaky Socks",price:140,up:150,active:!1,what:"Always on: guards spot the whole crew from 1 m closer.",lv2:"Even quieter: 1.6 m closer."}],Yi=2,Go={range:9,hear:13,time:7},ha={r:3.2,time:6};function Ef(n){return n>=2?1.6:n>=1?1:0}function Af(n,e){let t=null;for(let i of n||[])i&&i.rank<e.rank&&i.score>e.score&&(!t||i.rank>t.rank)&&(t=i);return t}var Jx=["Bronze","Silver","Gold","Platinum","Diamond"],wn=100,Cf=15,Un=16,jx=6;function Yn(n,e=0){if(n>=Un)return{id:"legend",name:"Legend",full:`Legend ${1+Math.floor(e/wn)}\u2605`,stars:1+Math.floor(e/wn)};if(n===Cf)return{id:"master",name:"Master",full:"Master"};let t=Jx[Math.floor(n/3)],i=["I","II","III"][n%3];return{id:t.toLowerCase(),name:t,full:`${t} ${i}`}}function Gh(n,e=0){let t=Math.min(6,Math.floor(n/3)),i=[{levels:[1,2],diff:"easy",boost:0},{levels:[2,3],diff:"easy",boost:.5},{levels:[2,3,4],diff:"normal",boost:0},{levels:[3,4,5],diff:"normal",boost:.5},{levels:[4,5],diff:"normal",boost:1},{levels:[5],diff:"normal",boost:1.5}],s=ua.filter(r=>t>=r.tier).map(r=>r.id);return n>=Un?{levels:[4,5],diff:"normal",boost:Math.min(3,2+Math.floor(e/wn)*.25),twists:s}:{...n===Cf?i[5]:i[Math.min(4,t)],twists:s}}var ua=[{id:"lookback",tier:1,name:"Look-back guards",what:"Guards stop now and then to look behind them. Watch for the pause first."},{id:"double",tier:2,name:"Double surprise",what:"Lights out AND a shift change in the same heist."},{id:"artpost",tier:3,name:"Art Wing guard",what:"A second guard stands watch in the Art Wing, by its clue."},{id:"jumpy",tier:4,name:"Jumpy guards",what:"Guards look behind them twice as often."}];function da(n){return 1800+Math.min(n,Un)*160}function Qx(n,e){return 8+Math.max(0,Math.min(42,Math.round((n-da(e))/40)))}function Rf(n,e){let t=Yn(n.div,n.rp),i=Qx(e,n.div),s=n.div;for(n.rp+=i;n.div<Un&&n.rp>=wn;)n.rp-=wn,n.div++;n.peak=Math.max(n.peak||0,n.div),n.played=(n.played||0)+1;let r=Yn(n.div,n.rp);return{gain:i,before:t,after:r,up:n.div>s||n.div>=Un&&r.stars>(t.stars||0)}}function eg(n=new Date){return n.toISOString().slice(0,7)}function Wh(n){let[e,t]=n.split("-").map(Number);return Math.max(1,(e-2026)*12+(t-12)+1)}function $h(n=new Date){let e=Date.UTC(n.getUTCFullYear(),n.getUTCMonth()+1,1);return Math.max(0,Math.ceil((e-n.getTime())/864e5))}function Wo(n,e=eg()){return n.season===e?!1:(n.season&&n.played&&(n.badges[n.season]=Math.max(n.badges[n.season]||0,n.peak||0)),n.season&&(n.div=Math.max(0,Math.min(n.div,Un)-jx)),n.rp=0,n.peak=n.div,n.played=0,n.season=e,!0)}function Pf(n){return n.div*wn+n.rp}var If=10;function tg(n){let e=n*2654435761>>>0,t=()=>{e=e+1831565813>>>0;let r=e;return r=Math.imul(r^r>>>15,r|1),r^=r+Math.imul(r^r>>>7,r|61),((r^r>>>14)>>>0)/4294967296},i=[];for(let r=1;r<60;r++)for(let a=1;a<78;a++){let o=a+.5,l=r+.5;if(!zt(o,l,1)||Math.hypot(o-ut.x,l-ut.z)<9)continue;let c=0;for(let[h,u]of[[1,0],[-1,0],[0,1],[0,-1]])zt(o+h*1.8,l+u*1.8,.3)||c++;c>=2&&i.push({x:o,z:l})}let s=[];for(let r=0;r<400&&s.length<3&&i.length;r++){let a=i[Math.floor(t()*i.length)];s.every(o=>Math.hypot(o.x-a.x,o.z-a.z)>14)&&s.push({x:a.x,z:a.z,got:!1})}return s}var ng=1,kf=3,js=[{id:"red",name:"Red",hex:16730955},{id:"blue",name:"Blue",hex:4033535},{id:"green",name:"Green",hex:3593835},{id:"yellow",name:"Yellow",hex:16765503},{id:"pink",name:"Pink",hex:16740303},{id:"orange",name:"Orange",hex:16747050},{id:"purple",name:"Purple",hex:10185727},{id:"cyan",name:"Cyan",hex:3135712},{id:"gold",name:"Gold",hex:15251747}],Hf=["beanie","cap","cat","headphones","tophat","propeller"],Yo={beanie:"Beanie",cap:"Cap",cat:"Cat ears",headphones:"Headphones",tophat:"Top hat",propeller:"Propeller"},ig=[16767416,15843965,13010498,9262372,14724201,16769220],sg=[{name:"Pip",gadget:"lock",gadgetName:"Lock picks",can:"opens locked doors",prefer:null},{name:"Byte",gadget:"hack",gadgetName:"Hacker tablet",can:"hacks the Security computer",prefer:["blue","cyan","purple"]},{name:"Mini",gadget:"vent",gadgetName:"Small enough",can:"crawls through vents",prefer:["green","yellow","pink"]}],Lf=6.6,Df=5.7,rg=6.6,Nf=48,ag=140,fa={time:.28,cool:2.2,mult:2.2},Uf={normal:.6,easy:.85},$o={time:8,reach:1.4,hold:1.5,again:15},og=12,Ff={pipDashCool:1.3,byteStare:1.6},Xo={dark:7,darkCut:2.6,from:35,span:45},Of={sight:.9,speed:1.1},Qt={watch:4.5,turn:.6,away:3.2},zf=Qt.watch+Qt.turn*2+Qt.away,Ci={every:[12,18],jumpy:[7,10],pause:.45,turn:.3,hold:1.2,hear:4.5,heard:6},lg=Ci.pause+Ci.turn*2+Ci.hold,qo=4.2,cg=[n=>n.map(e=>({text:`The real gem is NOT ${e.color.name}.`,test:t=>t.color.id!==e.color.id,about:e.color.id})),n=>n.map(e=>({text:`The real gem is NOT on the ${e.stand.name} stand.`,test:t=>t.stand.id!==e.stand.id,about:e.stand.id})),()=>[{text:"The real gem's stand has an EVEN number.",test:n=>n.num%2===0,about:"even"},{text:"The real gem's stand has an ODD number.",test:n=>n.num%2===1,about:"odd"},{text:"The real gem's stand number is bigger than 2.",test:n=>n.num>2,about:"big"},{text:"The real gem's stand number is 2 or less.",test:n=>n.num<=2,about:"small"}]];function hg(n,e=$i){let t=d=>{for(let p=d.length-1;p>0;p--){let g=Math.floor(n()*(p+1));[d[p],d[g]]=[d[g],d[p]]}return d},i=t(ff.slice()),s=t(pf.slice()),r=e.map((d,p)=>({i:p,num:p+1,color:i[p],stand:s[p],x:d.x,z:d.z,sx:d.sx,sz:d.sz,gone:!1})),a=Math.floor(n()*4),o=[];for(let d of cg)for(let p of d(r))p.test(r[a])&&o.push(p);let l=d=>r.filter(p=>d.every(g=>g.test(p))).length,c=[];for(let d=0;d<o.length;d++)for(let p=d+1;p<o.length;p++)for(let g=p+1;g<o.length;g++){let x=[o[d],o[p],o[g]];if(l(x)!==1||x.some(y=>l([y])<2))continue;let m=x.every((y,v)=>l(x.filter((M,_)=>_!==v))>1);c.push({t:x,needed:m})}let h=c.filter(d=>d.needed),u=h.length?h:c,f=u[Math.floor(n()*u.length)].t;return{gems:r,real:a,clues:t(f.slice()).map(d=>({text:d.text,test:d.test}))}}function ug(n,e,t){return n.filter(i=>!i.gone&&e.every((s,r)=>!t[r]||s.test(i))).map(i=>i.i)}var Bf=1.3,Vf=1.15;function dg(n,e){let t=e%2===1?-1:1,i=Math.ceil(e/2),s=Math.sin(n.heading),r=Math.cos(n.heading),a=n.x-s*Bf*i+r*Vf*t*i,o=n.z-r*Bf*i-s*Vf*t*i;for(let l=.25;l<=1.001;l+=.25)if(!zt(n.x+(a-n.x)*l,n.z+(o-n.z)*l))return null;return{x:a,z:o}}var pa=class{constructor(e={}){this.seed=e.seed??(Date.now()^Math.random()*1e9)>>>0,this.r=yf(this.seed),this.easy=e.difficulty==="easy",this.level=Zs.find(c=>c.n===e.level)||Zs[0],this.daily=!!e.daily,this.ranked=!!e.ranked,this.boost=Math.max(0,Math.min(3,e.boost||0)),this.twists=new Set(Array.isArray(e.twists)?e.twists:[]),this.t=0,this.phase="play",this.events=[],this.result=null;let t=this.level;gf(t.gemRoom==="vault"),this.gemSpots=t.gemRoom==="vault"?df:$i,this.clueSpots=t.gemRoom==="vault"?[qs,fi[1],fi[2]]:fi,this.cam=t.gemRoom==="vault"?mf:di,this.camRoom=qn.findIndex(c=>c.id===this.cam.room),this.vaultPicked=!1,this.doors=Object.fromEntries(Zt.map(c=>[c.id,!1])),this.lasersOn=!0,this.cameraOn=!0,this.alertT=0,this.darkT=0,this.gemAlarm=!1;{let c=Math.imul((this.seed^2654435769)>>>0,2654435761)>>>0;this.surprise={kind:(c>>>3)%2?"dark":"shift",at:Xo.from+(c>>>8)%Xo.span,done:!1},this.surprise2=this.twists.has("double")?{kind:this.surprise.kind==="dark"?"shift":"dark",at:this.surprise.at+25+(c>>>16)%11,done:!1}:null}this.active=0,this.followOn=!0;let i=js.find(c=>c.id===e.color)||js[5],s=new Set([i.id]),r=ig.slice();for(let c=r.length-1;c>0;c--){let h=Math.floor(this.r()*(c+1));[r[c],r[h]]=[r[h],r[c]]}this.chars=sg.map((c,h)=>{let u=i;h>0&&(u=js.find(d=>c.prefer.includes(d.id)&&!s.has(d.id)),s.add(u.id));let f=Do[h];return{id:h,name:c.name,gadget:c.gadget,gadgetName:c.gadgetName,can:c.can,colorId:u.id,color:u.hex,small:c.gadget==="vent",hat:h===0?e.hat||"beanie":h===1?"headphones":"cap",skin:h===0?e.skin??r[0]:r[h],isPlayer:h===0,status:"active",carrying:!1,x:f.x,z:f.z,heading:Math.PI,moving:!1,working:!1,path:null,pi:0,repath:0}});let a=hg(this.r,this.gemSpots);this.gems=a.gems,this.realGem=a.real,this.clues=a.clues,this.found=[!1,!1,!1],this.case=_f(this.r,t),this.suspects=Oo.map((c,h)=>({...c,i:h,x:ca[h].x,z:ca[h].z,heading:Math.atan2(26-ca[h].x,27-ca[h].z)})),this.talked=[!1,!1,!1,!1],this.pagesFound=this.case.pages.map(()=>!1),this.accused=-1,this.vents=0,this.gadgetsUsed=new Set,this.stats={caught:0,wrongGrabs:0,swaps:0},this.loot=Tf(this.r,t.guards.map(c=>Lh[c]),(c,h)=>{let u=Fh(c,h);return u>=0?qn[u].id:null}),this.gear={};for(let[c,h]of Object.entries(e.gear||{})){if(Object.keys(this.gear).length>=Yi)break;mi.some(u=>u.id===c)&&h>=1&&(this.gear[c]=Math.min(2,Math.floor(h)))}this.uses={};for(let c of mi)c.active&&this.gear[c.id]&&(this.uses[c.id]=this.gear[c.id]);this.ducks=[],this.goldDucks=tg(t.n),this.shook=0,this.smokes=[],this.guards=t.guards.map(c=>{let h=Lh[c].slice();if(e.fixedRoutes!==!0){this.r()<.5&&h.reverse();let u=Math.floor(this.r()*h.length);h=h.slice(u).concat(h.slice(0,u))}return h}).map(c=>({x:c[0].x,z:c[0].z,route:c,wi:1%c.length,heading:Math.atan2(c[1%c.length].x-c[0].x,c[1%c.length].z-c[0].z),state:"patrol",target:-1,chaseT:0,lostT:0,cool:0,path:null,pi:0,repath:0,alert:0}));let o=Math.imul((this.seed^1374496523)>>>0,2246822519)>>>0,l=[];if(t.post&&l.push("dino"),this.twists.has("artpost")&&l.push("art"),l.forEach((c,h)=>{let u=xf[c],f=d=>Math.atan2(d.x-u.x,d.z-u.z);this.guards.push({x:u.x,z:u.z,route:[{x:u.x,z:u.z}],wi:0,heading:f(u.watch),post:{id:c,watch:f(u.watch),away:f(u.away),phase:(o>>>h*8)%89/10},state:"patrol",target:-1,chaseT:0,lostT:0,cool:0,path:null,pi:0,repath:0,alert:0})}),this.twists.has("lookback")){let[c,h]=this.twists.has("jumpy")?Ci.jumpy:Ci.every;this.guards.forEach((u,f)=>{u.post||(u.lookEvery=[c,h],u.lookSeed=(o>>>f*5&31)/31,u.lookIn=c+u.lookSeed*(h-c))})}this.loanDuck=!1,l.length&&!this.gear.duck&&(this.gear.duck=1,this.uses.duck=1,this.loanDuck=!0)}postHeading(e,t=this.t){let i=e.post,s=(t+i.phase)%zf,r;s<Qt.watch?r=0:(s-=Qt.watch)<Qt.turn?r=s/Qt.turn:(s-=Qt.turn)<Qt.away?r=1:r=1-(s-Qt.away)/Qt.turn,r=r*r*(3-2*r);let a=((i.away-i.watch)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);return i.watch+a*r}behind(e){let t=this.player;if(!t.moving||t.nabbed>0||t.small)return!1;let i=t.x-e.x,s=t.z-e.z;if(Math.hypot(i,s)>Ci.hear)return!1;let a=Math.atan2(i,s)-e.heading;return Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))>1.6&&Ks(e.x,e.z,t.x,t.z)}postAway(e,t=this.t){let i=(t+e.post.phase)%zf;return i>=Qt.watch+Qt.turn&&i<Qt.watch+Qt.turn+Qt.away}emit(e,t={}){this.events.push({type:e,...t})}takeEvents(){let e=this.events;return this.events=[],e}get player(){return this.chars[this.active]}get carrier(){return this.chars.find(e=>e.carrying)||null}get candidates(){return ug(this.gems,this.clues,this.found)}update(e,t={mx:0,mz:0}){if(this.phase!=="play")return;this.t+=e;for(let _=0;_<this.goldDucks.length;_++){let S=this.goldDucks[_];!S.got&&Math.hypot(S.x-this.player.x,S.z-this.player.z)<ng&&(S.got=!0,this.emit("goldduck",{i:_}))}this.alertT=Math.max(0,this.alertT-e),this.darkT=Math.max(0,this.darkT-e),!this.surprise.done&&this.t>=this.surprise.at&&this.doSurprise(),this.surprise2&&!this.surprise2.done&&this.t>=this.surprise2.at&&this.doSurprise(this.surprise2);let i=this.player,s=Math.hypot(t.mx,t.mz);this.dashT=Math.max(0,(this.dashT||0)-e),this.dashCool=Math.max(0,(this.dashCool||0)-e);let r=this.dashT>0,a=(i.small?rg:Lf)*(r?fa.mult:1),o=s>.05?Math.min(1,s):0,l=o?t.mx/s*o*a:0,c=o?t.mz/s*o*a:0,h=i.vx||0,u=i.vz||0,f=l-h,d=c-u,p=Math.hypot(f,d),x=(!o||l*h+c*u<0?ag:r?Nf*3:Nf)*e,m=p>x?x/p:1,y=h+f*m,v=u+d*m;if(Math.hypot(y,v)>.001){let _=i.x,S=i.z;Fo(i,y*e,v*e);let A=(i.x-_)/e,I=(i.z-S)/e;Math.abs(A)<Math.abs(y)*.5&&(y=A),Math.abs(I)<Math.abs(v)*.5&&(v=I)}else y=0,v=0;i.vx=y,i.vz=v;let M=Math.hypot(y,v);if(i.speed=M,o?i.heading=Math.atan2(l,c):M>.5&&(i.heading=Math.atan2(y,v)),i.moving=M>.4,i.path=null,this.updateNabbed(e),this.followOn)this.updateFollowers(e);else for(let _ of this.chars)_!==i&&(_.moving=!1);for(let _ of this.ducks)_.t-=e;for(let _ of this.smokes)_.t-=e;this.ducks=this.ducks.filter(_=>_.t>0),this.smokes=this.smokes.filter(_=>_.t>0),this.pickLoot(),this.updateGuards(e),this.level.sweep&&this.cameraOn&&this.camSees(this.player)&&this.catchKid(this.player,"camera"),this.carrier&&this.chars.every(_=>Math.hypot(_.x-ut.x,_.z-ut.z)<qo)&&this.end()}doSurprise(e=this.surprise){if(e.done=!0,e.kind==="dark")this.darkT=Xo.dark;else for(let t of this.guards){if(t.state!=="patrol"||t.post)continue;let i=t.route.length;t.route=t.route.slice().reverse(),t.wi=(i-1-t.wi+i)%i,t.heading+=Math.PI}this.emit("surprise",{kind:e.kind})}dash(){if(this.phase!=="play"||(this.dashCool||0)>0)return!1;this.dashT=fa.time,this.dashCool=this.player.gadget==="lock"?Ff.pipDashCool:fa.cool;let e=this.player;return Math.hypot(e.vx||0,e.vz||0)<.5&&(e.vx=Math.sin(e.heading)*2,e.vz=Math.cos(e.heading)*2),this.dashes=(this.dashes||0)+1,this.emit("dash",{who:e.id}),!0}updateFollowers(e){let t=this.player,i=0;for(let s of this.chars){if(s===t)continue;if(s.nabbed>0){s.moving=!1;continue}i++;let r=Math.hypot(t.x-ut.x,t.z-ut.z)<qo,a=Do[s.id],o=dg(t,i),l=r?Math.hypot(a.x-s.x,a.z-s.z):Math.hypot(t.x-s.x,t.z-s.z),c=o?Math.hypot(o.x-s.x,o.z-s.z):1/0;if(r?l<.4:c<.45||l<1.1||!o&&l<1.2+i*.3){s.path=null,s.moving=!1;continue}if(s.repath-=e,s.repath<=0||!s.path||s.atVan!==r){s.repath=.45,s.atVan=r;let p=t.x-Math.sin(t.heading)*1.2*i,g=t.z-Math.cos(t.heading)*1.2*i;s.path=r?Nn(s.x,s.z,a.x,a.z):o&&Nn(s.x,s.z,o.x,o.z)||zt(p,g)&&Nn(s.x,s.z,p,g)||Nn(s.x,s.z,t.x,t.z),s.pi=0}if(!s.path||!s.path.length){s.path=null,s.moving=!1;continue}let h=s.path[Math.min(s.pi,s.path.length-1)],u=Math.hypot(h.x-s.x,h.z-s.z)||1,f={x:s.x+(h.x-s.x)/u*1.2,z:s.z+(h.z-s.z)/u*1.2,moving:!0,small:s.small},d=this.guards.find(p=>(p.state==="notice"||p.state==="chase")&&p.target===s.id)||this.danger(s,1.6);if(d){this.flee(s,d,e),s.hiding=!0;continue}if(this.guards.some(p=>p.state==="patrol"&&this.spots(p,f))){s.moving=!1,s.hiding=!0;continue}s.hiding=!1,this.followPath(s,e,l>3?Lf*1.15:Df)}}followPath(e,t,i){if(!e.path)return!0;let s=i*t;for(;s>0&&e.pi<e.path.length;){let r=e.path[e.pi],a=r.x-e.x,o=r.z-e.z,l=Math.hypot(a,o);if(l<=s){this.stepTo(e,r.x,r.z),e.pi++,s-=l;continue}this.stepTo(e,e.x+a/l*s,e.z+o/l*s),e.heading=Math.atan2(a,o),s=0}return e.moving=e.pi<e.path.length,e.moving?!1:(e.path=null,!0)}stepTo(e,t,i){zt(t,i,xs-.1)||!zt(e.x,e.z,xs-.1)?(e.x=t,e.z=i):Fo(e,t-e.x,i-e.z)}danger(e,t){let i={x:e.x,z:e.z,moving:!0,small:e.small};for(let s of this.guards){if(s.state!=="patrol")continue;let r=s.route[s.wi],a=r.x-s.x,o=r.z-s.z,l=Math.hypot(a,o)||1;for(let c=0;c<=t;c+=.4){let h=Math.min(l,this.patrolSpeed()*c),u={x:s.x+a/l*h,z:s.z+o/l*h,heading:s.post?this.postHeading(s,this.t+c):l>.2?Math.atan2(a,o):s.heading};if(this.spots(u,i))return s}}return null}flee(e,t,i){let s=e.x-t.x,r=e.z-t.z,a=Math.hypot(s,r)||1,o=Df*i,l=e.x,c=e.z;Fo(e,s/a*o,r/a*o),e.moving=Math.hypot(e.x-l,e.z-c)>1e-4,e.moving&&(e.heading=Math.atan2(e.x-l,e.z-c)),e.path=null}camAngle(){return Math.PI+Math.sin(this.t*.7)*.3}camSees(e){if(Fh(e.x,e.z)!==this.camRoom)return!1;let t=e.x-this.cam.x,i=e.z-this.cam.z;if(Math.hypot(t,i)>aa)return!1;let r=Math.atan2(t,i)-this.camAngle();return Math.abs(Math.atan2(Math.sin(r),Math.cos(r)))<.36}sight(){return(this.easy?5.2:7.5)+(this.alertT>0?1.6:0)+(this.gemAlarm?Of.sight:0)-(this.darkT>0?Xo.darkCut:0)-Ef(this.gear.socks||0)+this.boost*.35}patrolSpeed(){return(this.easy?2.2:2.6)*(this.alertT>0?1.15:1)*(this.gemAlarm?Of.speed:1)*(this.level.fastGuards?1.12:1)*(1+this.boost*.03)}spots(e,t){if(this.phase!=="play"||this.testCalm||t!==this.player||t.nabbed>0)return!1;let i=this.sight()-(t.small?.8:0),s=t.x-e.x,r=t.z-e.z,a=Math.hypot(s,r);if(a>i)return!1;let o=Math.atan2(s,r)-e.heading;return(Math.abs(Math.atan2(Math.sin(o),Math.cos(o)))<.75||a<1.4)&&Ks(e.x,e.z,t.x,t.z)&&!this.smoked(e,t)}smoked(e,t){for(let i of this.smokes){if(Math.hypot(t.x-i.x,t.z-i.z)<i.r)return!0;let s=t.x-e.x,r=t.z-e.z,a=s*s+r*r||1,o=Math.max(0,Math.min(1,((i.x-e.x)*s+(i.z-e.z)*r)/a));if(Math.hypot(i.x-(e.x+s*o),i.z-(e.z+r*o))<i.r*.85)return!0}return!1}pickLoot(){for(let e of this.loot)if(!e.gone){for(let t of this.chars)if(Math.hypot(t.x-e.x,t.z-e.z)<.85){e.gone=!0,e.by=t.id,this.emit("loot",{who:t.id,value:e.value,kind:e.kind,i:e.i});break}}}bag(e){return this.loot.reduce((t,i)=>t+(i.gone&&i.by===e.id?i.value:0),0)}useGadget(e){if(this.phase!=="play"||!(this.uses[e]>0))return!1;let t=this.player;if(e==="duck"){let i=t.x,s=t.z,r=Math.sin(t.heading),a=Math.cos(t.heading);for(let l=.25;l<=Go.range;l+=.25){let c=t.x+r*l,h=t.z+a*l;if(!zt(c,h,.2))break;i=c,s=h}this.ducks.push({x:i,z:s,t:Go.time});let o=0;for(let l of this.guards)l.state==="chase"||Math.hypot(l.x-i,l.z-s)>Go.hear||(l.state="investigate",l.duck=this.ducks[this.ducks.length-1],l.path=null,l.repath=0,l.arrived=!1,o++);this.emit("gadget",{id:e,x:i,z:s,lured:o})}else if(e==="smoke")this.smokes.push({x:t.x,z:t.z,r:ha.r,t:ha.time}),this.emit("gadget",{id:e,x:t.x,z:t.z});else return!1;return this.uses[e]--,this.gadgetsUsed.add(e),!0}updateGuards(e){for(let t of this.guards){if(t.cool=Math.max(0,t.cool-e),t.alert=Math.max(0,t.alert-e),t.state!=="patrol"&&t.lookT!==void 0&&(t.lookT=void 0,t.lookIn=Math.max(t.lookIn,3)),(t.state==="patrol"||t.state==="investigate")&&t.cool<=0){let s=-1,r=99;for(let a of this.chars){if(!this.spots(t,a))continue;let o=Math.hypot(a.x-t.x,a.z-t.z);o<r&&(r=o,s=a.id)}s>=0&&(t.duck=null,t.state="notice",t.target=s,t.noticeT=(this.easy?Uf.easy:Uf.normal)*(this.chars[s].gadget==="hack"?Ff.byteStare:1),t.path=null,this.emit("notice",{who:s}))}if(t.state==="notice"){let s=this.chars[t.target];t.heading=Math.atan2(s.x-t.x,s.z-t.z),t.noticeT-=e,s.nabbed>0?(t.state="return",t.path=null):t.noticeT<=0&&(this.spots(t,s)?(t.state="chase",t.chaseT=0,t.lostT=0,t.alert=1.2,t.seenX=void 0,t.wasHid=!1,this.emit("spotted",{who:s.id})):(t.state="return",t.path=null,t.cool=1,this.emit("phew",{who:s.id})))}let i=this.alertT>0?1.15:1;if(t.state==="chase"&&this.chars[t.target].nabbed>0&&(t.state="return",t.path=null,t.cool=2),t.state==="chase"){let s=this.chars[t.target],r=Math.hypot(s.x-t.x,s.z-t.z);t.chaseT+=e;let a=this.smoked(t,s);if(t.lostT=this.spots(t,s)||r<6&&Ks(t.x,t.z,s.x,s.z)&&!a?0:t.lostT+e,(!a||t.seenX===void 0)&&(t.seenX=s.x,t.seenZ=s.z),t.lostT>1.2||t.chaseT>5.5){t.state="return",t.path=null,t.cool=2;let o=this.shook<kf?If:0;this.shook++,this.emit("shook",{who:s.id,coins:o})}else{t.repath-=e,a&&!t.wasHid&&(t.path=null),t.wasHid=a,(t.repath<=0||!t.path)&&(t.repath=.4,t.path=a?Nn(t.x,t.z,t.seenX,t.seenZ):Nn(t.x,t.z,s.x,s.z),t.pi=0);let o=this.smokes.some(l=>Math.hypot(t.x-l.x,t.z-l.z)<l.r)?.5:1;this.followPath(t,e,(this.easy?4.25:5.2)*i*o),r<.85&&!a&&(this.catchKid(s,"guard"),t.state="return",t.path=null,t.cool=3)}}if(t.state==="investigate"){let s=t.duck;if(!s||s.t<=0)t.state="return",t.path=null,t.duck=null;else if(Math.hypot(s.x-t.x,s.z-t.z)>1.5&&!t.arrived)t.path||(t.path=Nn(t.x,t.z,s.x,s.z),t.pi=0),t.path?this.followPath(t,e,this.patrolSpeed()*1.3)&&(t.path=null,t.arrived=!0):(t.state="return",t.duck=null);else{let a=Math.atan2(s.x-t.x,s.z-t.z),o=Math.atan2(Math.sin(a-t.heading),Math.cos(a-t.heading));t.heading+=o*Math.min(1,e*6)}}if(t.state==="return"){if(!t.path){let s=t.route[t.wi];t.path=Nn(t.x,t.z,s.x,s.z),t.pi=0,t.path||(t.x=s.x,t.z=s.z,t.state="patrol")}t.path&&this.followPath(t,e,2.6)&&(t.state="patrol")}if(t.state==="patrol"&&t.post){let s=t.route[0];Math.hypot(s.x-t.x,s.z-t.z)>.15?(t.state="return",t.path=null):t.heading=this.postHeading(t)}else if(t.state==="patrol"){t.lookEvery&&t.lookT===void 0&&(t.lookIn-=e*(this.behind(t)?Ci.heard:1))<=0&&(t.lookT=0,t.walkH=t.heading,this.emit("lookback",{g:this.guards.indexOf(t)}));let s=t.lookT!==void 0,r=s?t.walkH:t.heading,a=t.route[t.wi],o=a.x-t.x,l=a.z-t.z,c=Math.hypot(o,l),h=this.patrolSpeed()*e*(s?t.lookT<Ci.pause?.35:.6:1);if(c<=h)t.x=a.x,t.z=a.z,t.wi=(t.wi+1)%t.route.length;else{t.x+=o/c*h,t.z+=l/c*h;let u=Math.atan2(o,l),f=Math.atan2(Math.sin(u-r),Math.cos(u-r));r+=f*Math.min(1,e*5)}if(s){t.lookT+=e;let u=Ci,f=t.lookT-u.pause,d=f<=0?0:f<u.turn?f/u.turn:f<u.turn+u.hold?1:f<u.turn*2+u.hold?1-(f-u.turn-u.hold)/u.turn:0;t.walkH=r,t.heading=r+Math.PI*d,t.lookT>=lg&&(t.lookT=void 0,t.heading=r,t.lookN=(t.lookN||0)+1,t.lookIn=t.lookEvery[0]+(t.lookN*.618+t.lookSeed)%1*(t.lookEvery[1]-t.lookEvery[0]))}else t.heading=r}}}catchKid(e,t){let i=this.chars.filter(l=>l!==e&&!(l.nabbed>0)),s=e.rescuedAt!==void 0&&this.t-e.rescuedAt<$o.again,r=t==="guard"&&i.length>0&&!s;r?(e.nabbed=$o.time,e.freeT=0,e.path=null,e.moving=!1,e.vx=e.vz=0):this.sendHome(e),this.stats.caught++;let a=e.carrying;e.carrying=!1,a&&(this.gems[this.realGem].gone=!1);let o=0;for(let l of this.loot)l.gone&&l.by===e.id&&(l.gone=!1,l.by=-1,o+=l.value);if(this.emit("caught",{who:e.id,by:t,dropped:a,lost:o,nabbed:r,again:s,you:e===this.player}),r&&e===this.player){let l=i.sort((c,h)=>Math.hypot(c.x-e.x,c.z-e.z)-Math.hypot(h.x-e.x,h.z-e.z))[0];this.active=l.id,this.stats.swaps++,this.emit("swap",{who:l.id,forced:!0})}}sendHome(e){let t=Do[e.id];e.x=t.x,e.z=t.z,e.path=null,e.moving=!1,e.heading=Math.PI,e.nabbed=0,e.freeT=0,e.vx=e.vz=0}updateNabbed(e){for(let t of this.chars){if(!(t.nabbed>0))continue;let i=this.player;if(i!==t&&Math.hypot(i.x-t.x,i.z-t.z)<$o.reach){if(t.freeT=(t.freeT||0)+e,t.freeT>=$o.hold){t.nabbed=0,t.freeT=0,t.rescuedAt=this.t,this.rescues=(this.rescues||0)+1,this.emit("rescued",{who:t.id,by:i.id});continue}}else t.freeT=0;t.nabbed-=e,t.nabbed<=0&&(this.sendHome(t),this.emit("sent",{who:t.id}))}}switchTo(e){return this.phase!=="play"||e===this.active||e<0||e>2?!1:this.chars[e].nabbed>0?(this.emit("netted",{who:e}),!1):(this.chars[this.active].moving=!1,this.active=e,this.stats.swaps++,this.emit("swap",{who:e}),!0)}handOff(e,t=6){if(this.phase!=="play"||e===this.active||!this.chars[e]||this.chars[e].nabbed>0)return!1;let i=this.player,s=this.chars[e];if(Math.hypot(s.x-i.x,s.z-i.z)>t)return!1;let r=i.x,a=i.z,o=i.heading;return i.x=s.x,i.z=s.z,s.x=r,s.z=a,s.heading=o,s.path=null,i.path=null,this.switchTo(e)?(this.emit("stepin",{who:e}),!0):!1}cycle(e=1){return this.switchTo((this.active+e+3)%3)}toggleFollow(){this.followOn=!this.followOn;for(let e of this.chars)e.path=null,e.repath=0;return this.emit("follow",{on:this.followOn}),this.followOn}nearby(){if(this.phase!=="play")return null;let e=this.player,t=s=>Math.hypot(s.x-e.x,s.z-e.z),i=null;for(let s of Zt)this.doors[s.id]||s.id==="vault"&&this.vaultPicked||t(s.spot)<1.9&&(!i||t(s.spot)<t(i.spot))&&(i=s);if(i)return{kind:"lock",door:i,ok:e.gadget==="lock"};if(this.vaultPicked&&!this.doors.vault&&t(Xs)<1.5)return{kind:"keypad",ok:e.gadget==="hack"};if((this.lasersOn||this.cameraOn)&&t(Dn)<1.7)return{kind:"hack",ok:e.gadget==="hack"};for(let s of Ai)if(t(s)<1.3)return{kind:"vent",vent:s,ok:e.gadget==="vent"};for(let s=0;s<this.clueSpots.length;s++)if(!this.found[s]&&t(this.clueSpots[s])<1.7)return{kind:"clue",i:s,ok:!0};for(let s of this.suspects)if(t(s)<1.8)return{kind:"talk",who:s.i,ok:!0,again:this.talked[s.i]};if(!this.carrier){let s=null;for(let r of this.gems)!r.gone&&t(r)<1.25&&(!s||t(r)<t(s))&&(s=r);if(s)return{kind:"gem",gem:s,ok:!0,camera:this.cameraOn}}return null}unlock(e){return this.player.gadget!=="lock"||this.doors[e]===void 0||this.doors[e]?!1:(this.gadgetsUsed.add("lock"),e==="vault"&&this.level.vaultHack?this.vaultPicked?!1:(this.vaultPicked=!0,this.emit("picked",{id:e}),!0):(this.doors[e]=!0,No(e,!0),this.emit("unlocked",{id:e}),!0))}keypad(){return this.player.gadget!=="hack"||!this.vaultPicked||this.doors.vault?!1:(this.doors.vault=!0,No("vault",!0),this.gadgetsUsed.add("hack"),this.emit("unlocked",{id:"vault"}),!0)}hack(){return this.player.gadget!=="hack"||!this.lasersOn&&!this.cameraOn?!1:(this.lasersOn=!1,this.cameraOn=!1,Uh(!1),this.gadgetsUsed.add("hack"),this.pagesFound[0]=!0,this.emit("hacked",{page:this.case.pages[0]}),!0)}crawl(e){let t=this.player,i=Ai.find(r=>r.id===e);if(t.gadget!=="vent"||!i)return!1;let s=Ai.find(r=>r.id===i.to);return t.x=s.x,t.z=s.z,t.path=null,this.gadgetsUsed.add("vent"),this.vents++,this.emit("vent",{from:i.id,to:s.id}),!0}readClue(e){if(this.found[e]===void 0||this.found[e])return!1;this.found[e]=!0;let t=this.case.pages[e+1];return t&&(this.pagesFound[e+1]=!0),this.emit("clue",{i:e,text:this.clues[e].text,page:t}),!0}talk(e){if(!this.suspects[e])return!1;let t=!this.talked[e];return this.talked[e]=!0,this.emit("talk",{who:e,text:this.case.claims[e].text,first:t}),!0}accuse(e){if(this.phase!=="over"||this.accused>=0||!this.suspects[e])return null;this.accused=e;let t=e===this.case.culprit;return this.result.solved=t,this.emit("accused",{who:e,solved:t}),t}grab(e){let t=this.gems[e],i=this.player;if(!t||t.gone||this.carrier||this.phase!=="play")return null;if(this.cameraOn)return this.catchKid(i,"camera"),"camera";if(e!==this.realGem){t.gone=!0,this.stats.wrongGrabs++,this.alertT=og;for(let s of this.guards)s.alert=1.5;return this.emit("fake",{i:e}),"fake"}return i.carrying=!0,t.gone=!0,this.gemAlarm=!0,this.emit("real",{i:e}),"real"}shookCoins(){return Math.min(this.shook,kf)*If}end(){this.phase="over";let e=1+(this.stats.caught===0?1:0)+(this.stats.wrongGrabs===0?1:0);this.result={crewWins:!0,kind:"escaped",time:this.t,stars:e,caught:this.stats.caught,wrongGrabs:this.stats.wrongGrabs,loot:this.chars.reduce((t,i)=>t+this.bag(i),0),lootFound:this.loot.filter(t=>t.gone).length,coins:this.chars.reduce((t,i)=>t+this.bag(i),0)+e*10+this.shookCoins(),shook:this.shook,gadgets:this.gadgetsUsed.size,level:this.level.n,daily:this.daily,ranked:this.ranked,tricky:!this.easy,vents:this.vents,solved:!1},this.emit("over",this.result)}};var Ep=0,ku=1,Ap=2;var uo=1,Cp=2,vi=3,Ui=0,Yt=1,un=2,bi=0,Ms=1,si=2,Lu=3,Du=4,Rp=5,ts=100,Pp=101,Ip=102,kp=103,Lp=104,Dp=200,Np=201,Up=202,Fp=203,wl=204,Tl=205,Op=206,zp=207,Bp=208,Vp=209,Hp=210,Gp=211,Wp=212,$p=213,Xp=214,ec=0,tc=1,nc=2,Ss=3,ic=4,sc=5,rc=6,ac=7,oc=0,qp=1,Yp=2,ri=0,Kp=1,Zp=2,Jp=3,jp=4,Qp=5,e0=6,t0=7,bu="attached",n0="detached",Nu=300,Ps=301,Is=302,lc=303,cc=304,fo=306,El=1e3,gi=1001,Al=1002,Jt=1003,i0=1004;var po=1005;var An=1006,hc=1007;var as=1008;var ai=1009,Uu=1010,Fu=1011,Dr=1012,uc=1013,os=1014,Wn=1015,ks=1016,dc=1017,fc=1018,Nr=1020,Ou=35902,zu=35899,Bu=1021,Vu=1022,In=1023,yr=1026,Ur=1027,Ls=1028,pc=1029,mc=1030,xc=1031;var gc=1033,mo=33776,xo=33777,go=33778,yo=33779,yc=35840,vc=35841,bc=35842,_c=35843,Mc=36196,Sc=37492,wc=37496,Tc=37808,Ec=37809,Ac=37810,Cc=37811,Rc=37812,Pc=37813,Ic=37814,kc=37815,Lc=37816,Dc=37817,Nc=37818,Uc=37819,Fc=37820,Oc=37821,zc=36492,Bc=36494,Vc=36495,Hc=36283,Gc=36284,Wc=36285,$c=36286;var Ra=2300,Cl=2301,Sl=2302,_u=2400,Mu=2401,Su=2402;var s0=3200,r0=3201;var Xc=0,a0=1,oi="",nn="srgb",ws="srgb-linear",Pa="linear",vt="srgb";var _s=7680;var wu=519,o0=512,l0=513,c0=514,Hu=515,h0=516,u0=517,d0=518,f0=519,Rl=35044;var Gu="300 es",Qn=2e3,Ia=2001;function Wu(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function ka(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function p0(){let n=ka("canvas");return n.style.display="block",n}var Gf={},vr=null;function La(...n){let e="THREE."+n.shift();vr?vr("log",e,...n):console.log(e,...n)}function He(...n){let e="THREE."+n.shift();vr?vr("warn",e,...n):console.warn(e,...n)}function at(...n){let e="THREE."+n.shift();vr?vr("error",e,...n):console.error(e,...n)}function br(...n){let e=n.join(" ");e in Gf||(Gf[e]=!0,He(...n))}function m0(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var Fi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},en=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Wf=1234567,Ta=Math.PI/180,_r=180/Math.PI;function ei(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(en[n&255]+en[n>>8&255]+en[n>>16&255]+en[n>>24&255]+"-"+en[e&255]+en[e>>8&255]+"-"+en[e>>16&15|64]+en[e>>24&255]+"-"+en[t&63|128]+en[t>>8&255]+"-"+en[t>>16&255]+en[t>>24&255]+en[i&255]+en[i>>8&255]+en[i>>16&255]+en[i>>24&255]).toLowerCase()}function ot(n,e,t){return Math.max(e,Math.min(t,n))}function $u(n,e){return(n%e+e)%e}function fg(n,e,t,i,s){return i+(n-e)*(s-i)/(t-e)}function pg(n,e,t){return n!==e?(t-n)/(e-n):0}function Ea(n,e,t){return(1-t)*n+t*e}function mg(n,e,t,i){return Ea(n,e,1-Math.exp(-t*i))}function xg(n,e=1){return e-Math.abs($u(n,e*2)-e)}function gg(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function yg(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function vg(n,e){return n+Math.floor(Math.random()*(e-n+1))}function bg(n,e){return n+Math.random()*(e-n)}function _g(n){return n*(.5-Math.random())}function Mg(n){n!==void 0&&(Wf=n);let e=Wf+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Sg(n){return n*Ta}function wg(n){return n*_r}function Tg(n){return(n&n-1)===0&&n!==0}function Eg(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function Ag(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function Cg(n,e,t,i,s){let r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+i)/2),h=a((e+i)/2),u=r((e-i)/2),f=a((e-i)/2),d=r((i-e)/2),p=a((i-e)/2);switch(s){case"XYX":n.set(o*h,l*u,l*f,o*c);break;case"YZY":n.set(l*f,o*h,l*u,o*c);break;case"ZXZ":n.set(l*u,l*f,o*h,o*c);break;case"XZX":n.set(o*h,l*p,l*d,o*c);break;case"YXY":n.set(l*d,o*h,l*p,o*c);break;case"ZYZ":n.set(l*p,l*d,o*h,o*c);break;default:He("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function jn(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function yt(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var Fr={DEG2RAD:Ta,RAD2DEG:_r,generateUUID:ei,clamp:ot,euclideanModulo:$u,mapLinear:fg,inverseLerp:pg,lerp:Ea,damp:mg,pingpong:xg,smoothstep:gg,smootherstep:yg,randInt:vg,randFloat:bg,randFloatSpread:_g,seededRandom:Mg,degToRad:Sg,radToDeg:wg,isPowerOfTwo:Tg,ceilPowerOfTwo:Eg,floorPowerOfTwo:Ag,setQuaternionFromProperEuler:Cg,normalize:yt,denormalize:jn},ve=class n{constructor(e=0,t=0){n.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=ot(this.x,e.x,t.x),this.y=ot(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=ot(this.x,e,t),this.y=ot(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ot(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(ot(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},gn=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,o){let l=i[s+0],c=i[s+1],h=i[s+2],u=i[s+3],f=r[a+0],d=r[a+1],p=r[a+2],g=r[a+3];if(o<=0){e[t+0]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u;return}if(o>=1){e[t+0]=f,e[t+1]=d,e[t+2]=p,e[t+3]=g;return}if(u!==g||l!==f||c!==d||h!==p){let x=l*f+c*d+h*p+u*g;x<0&&(f=-f,d=-d,p=-p,g=-g,x=-x);let m=1-o;if(x<.9995){let y=Math.acos(x),v=Math.sin(y);m=Math.sin(m*y)/v,o=Math.sin(o*y)/v,l=l*m+f*o,c=c*m+d*o,h=h*m+p*o,u=u*m+g*o}else{l=l*m+f*o,c=c*m+d*o,h=h*m+p*o,u=u*m+g*o;let y=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=y,c*=y,h*=y,u*=y}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,i,s,r,a){let o=i[s],l=i[s+1],c=i[s+2],h=i[s+3],u=r[a],f=r[a+1],d=r[a+2],p=r[a+3];return e[t]=o*p+h*u+l*d-c*f,e[t+1]=l*p+h*f+c*u-o*d,e[t+2]=c*p+h*d+o*f-l*u,e[t+3]=h*p-o*u-l*f-c*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(s/2),u=o(r/2),f=l(i/2),d=l(s/2),p=l(r/2);switch(a){case"XYZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"YXZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"ZXY":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"ZYX":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"YZX":this._x=f*h*u+c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u-f*d*p;break;case"XZY":this._x=f*h*u-c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u+f*d*p;break;default:He("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],u=t[10],f=i+o+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(a-s)*d}else if(i>o&&i>u){let d=2*Math.sqrt(1+i-o-u);this._w=(h-l)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+c)/d}else if(o>u){let d=2*Math.sqrt(1+o-i-u);this._w=(r-c)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+u-i-o);this._w=(a-s)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(ot(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=i*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-i*c,this._z=r*h+a*c+i*l-s*o,this._w=a*h-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t<=0)return this;if(t>=1)return this.copy(e);let i=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},U=class n{constructor(e=0,t=0,i=0){n.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion($f.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion($f.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*i),h=2*(o*t-r*s),u=2*(r*i-a*t);return this.x=t+l*c+a*u-o*h,this.y=i+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=ot(this.x,e.x,t.x),this.y=ot(this.y,e.y,t.y),this.z=ot(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=ot(this.x,e,t),this.y=ot(this.y,e,t),this.z=ot(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ot(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Xh.copy(this).projectOnVector(e),this.sub(Xh)}reflect(e){return this.sub(Xh.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(ot(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Xh=new U,$f=new gn,tt=class n{constructor(e,t,i,s,r,a,o,l,c){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c)}set(e,t,i,s,r,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],u=i[7],f=i[2],d=i[5],p=i[8],g=s[0],x=s[3],m=s[6],y=s[1],v=s[4],M=s[7],_=s[2],S=s[5],A=s[8];return r[0]=a*g+o*y+l*_,r[3]=a*x+o*v+l*S,r[6]=a*m+o*M+l*A,r[1]=c*g+h*y+u*_,r[4]=c*x+h*v+u*S,r[7]=c*m+h*M+u*A,r[2]=f*g+d*y+p*_,r[5]=f*x+d*v+p*S,r[8]=f*m+d*M+p*A,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-i*r*h+i*o*l+s*r*c-s*a*l}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,f=o*l-h*r,d=c*r-a*l,p=t*u+i*f+s*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/p;return e[0]=u*g,e[1]=(s*c-h*i)*g,e[2]=(o*i-s*a)*g,e[3]=f*g,e[4]=(h*t-s*l)*g,e[5]=(s*r-o*t)*g,e[6]=d*g,e[7]=(i*l-c*t)*g,e[8]=(a*t-i*r)*g,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(qh.makeScale(e,t)),this}rotate(e){return this.premultiply(qh.makeRotation(-e)),this}translate(e,t){return this.premultiply(qh.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},qh=new tt,Xf=new tt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),qf=new tt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Rg(){let n={enabled:!0,workingColorSpace:ws,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===vt&&(s.r=Ni(s.r),s.g=Ni(s.g),s.b=Ni(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===vt&&(s.r=xr(s.r),s.g=xr(s.g),s.b=xr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===oi?Pa:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return br("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return br("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[ws]:{primaries:e,whitePoint:i,transfer:Pa,toXYZ:Xf,fromXYZ:qf,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:nn},outputColorSpaceConfig:{drawingBufferColorSpace:nn}},[nn]:{primaries:e,whitePoint:i,transfer:vt,toXYZ:Xf,fromXYZ:qf,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:nn}}}),n}var dt=Rg();function Ni(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function xr(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var Qs,Pl=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{Qs===void 0&&(Qs=ka("canvas")),Qs.width=e.width,Qs.height=e.height;let s=Qs.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=Qs}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=ka("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Ni(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Ni(t[i]/255)*255):t[i]=Ni(t[i]);return{data:t,width:e.width,height:e.height}}else return He("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Pg=0,Mr=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Pg++}),this.uuid=ei(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Yh(s[a].image)):r.push(Yh(s[a]))}else r=Yh(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function Yh(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Pl.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(He("Texture: Unable to serialize Texture."),{})}var Ig=0,Kh=new U,hn=class n extends Fi{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=gi,s=gi,r=An,a=as,o=In,l=ai,c=n.DEFAULT_ANISOTROPY,h=oi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Ig++}),this.uuid=ei(),this.name="",this.source=new Mr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ve(0,0),this.repeat=new ve(1,1),this.center=new ve(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new tt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Kh).x}get height(){return this.source.getSize(Kh).y}get depth(){return this.source.getSize(Kh).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){He(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){He(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Nu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case El:e.x=e.x-Math.floor(e.x);break;case gi:e.x=e.x<0?0:1;break;case Al:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case El:e.y=e.y-Math.floor(e.y);break;case gi:e.y=e.y<0?0:1;break;case Al:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};hn.DEFAULT_IMAGE=null;hn.DEFAULT_MAPPING=Nu;hn.DEFAULT_ANISOTROPY=1;var Tt=class n{constructor(e=0,t=0,i=0,s=1){n.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,l=e.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],p=l[9],g=l[2],x=l[6],m=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-g)<.01&&Math.abs(p-x)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+g)<.1&&Math.abs(p+x)<.1&&Math.abs(c+d+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let v=(c+1)/2,M=(d+1)/2,_=(m+1)/2,S=(h+f)/4,A=(u+g)/4,I=(p+x)/4;return v>M&&v>_?v<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(v),s=S/i,r=A/i):M>_?M<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),i=S/s,r=I/s):_<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(_),i=A/r,s=I/r),this.set(i,s,r,t),this}let y=Math.sqrt((x-p)*(x-p)+(u-g)*(u-g)+(f-h)*(f-h));return Math.abs(y)<.001&&(y=1),this.x=(x-p)/y,this.y=(u-g)/y,this.z=(f-h)/y,this.w=Math.acos((c+d+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=ot(this.x,e.x,t.x),this.y=ot(this.y,e.y,t.y),this.z=ot(this.z,e.z,t.z),this.w=ot(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=ot(this.x,e,t),this.y=ot(this.y,e,t),this.z=ot(this.z,e,t),this.w=ot(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ot(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Il=class extends Fi{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:An,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new Tt(0,0,e,t),this.scissorTest=!1,this.viewport=new Tt(0,0,e,t);let s={width:e,height:t,depth:i.depth},r=new hn(s);this.textures=[];let a=i.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview}_setTextureOptions(e={}){let t={minFilter:An,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Mr(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},yi=class extends Il{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},Da=class extends hn{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Jt,this.minFilter=Jt,this.wrapR=gi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var kl=class extends hn{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Jt,this.minFilter=Jt,this.wrapR=gi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ti=class{constructor(e=new U(1/0,1/0,1/0),t=new U(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(Kn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(Kn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=Kn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Kn):Kn.fromBufferAttribute(r,a),Kn.applyMatrix4(e.matrixWorld),this.expandByPoint(Kn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ko.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Ko.copy(i.boundingBox)),Ko.applyMatrix4(e.matrixWorld),this.union(Ko)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Kn),Kn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(ma),Zo.subVectors(this.max,ma),er.subVectors(e.a,ma),tr.subVectors(e.b,ma),nr.subVectors(e.c,ma),Ki.subVectors(tr,er),Zi.subVectors(nr,tr),gs.subVectors(er,nr);let t=[0,-Ki.z,Ki.y,0,-Zi.z,Zi.y,0,-gs.z,gs.y,Ki.z,0,-Ki.x,Zi.z,0,-Zi.x,gs.z,0,-gs.x,-Ki.y,Ki.x,0,-Zi.y,Zi.x,0,-gs.y,gs.x,0];return!Zh(t,er,tr,nr,Zo)||(t=[1,0,0,0,1,0,0,0,1],!Zh(t,er,tr,nr,Zo))?!1:(Jo.crossVectors(Ki,Zi),t=[Jo.x,Jo.y,Jo.z],Zh(t,er,tr,nr,Zo))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Kn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Kn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Ri[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Ri[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Ri[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Ri[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Ri[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Ri[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Ri[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Ri[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Ri),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Ri=[new U,new U,new U,new U,new U,new U,new U,new U],Kn=new U,Ko=new ti,er=new U,tr=new U,nr=new U,Ki=new U,Zi=new U,gs=new U,ma=new U,Zo=new U,Jo=new U,ys=new U;function Zh(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){ys.fromArray(n,r);let o=s.x*Math.abs(ys.x)+s.y*Math.abs(ys.y)+s.z*Math.abs(ys.z),l=e.dot(ys),c=t.dot(ys),h=i.dot(ys);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var kg=new ti,xa=new U,Jh=new U,Cn=class{constructor(e=new U,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):kg.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;xa.subVectors(e,this.center);let t=xa.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(xa,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Jh.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(xa.copy(e.center).add(Jh)),this.expandByPoint(xa.copy(e.center).sub(Jh))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Pi=new U,jh=new U,jo=new U,Ji=new U,Qh=new U,Qo=new U,eu=new U,Sr=class{constructor(e=new U,t=new U(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Pi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Pi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Pi.copy(this.origin).addScaledVector(this.direction,t),Pi.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){jh.copy(e).add(t).multiplyScalar(.5),jo.copy(t).sub(e).normalize(),Ji.copy(this.origin).sub(jh);let r=e.distanceTo(t)*.5,a=-this.direction.dot(jo),o=Ji.dot(this.direction),l=-Ji.dot(jo),c=Ji.lengthSq(),h=Math.abs(1-a*a),u,f,d,p;if(h>0)if(u=a*l-o,f=a*o-l,p=r*h,u>=0)if(f>=-p)if(f<=p){let g=1/h;u*=g,f*=g,d=u*(u+a*f+2*o)+f*(a*u+f+2*l)+c}else f=r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f<=-p?(u=Math.max(0,-(-a*r+o)),f=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c):f<=p?(u=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(u=Math.max(0,-(a*r+o)),f=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c);else f=a>0?-r:r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(jh).addScaledVector(jo,f),d}intersectSphere(e,t){Pi.subVectors(e.center,this.origin);let i=Pi.dot(this.direction),s=Pi.dot(Pi)-i*i,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(i=(e.min.x-f.x)*c,s=(e.max.x-f.x)*c):(i=(e.max.x-f.x)*c,s=(e.min.x-f.x)*c),h>=0?(r=(e.min.y-f.y)*h,a=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,a=(e.min.y-f.y)*h),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(e.min.z-f.z)*u,l=(e.max.z-f.z)*u):(o=(e.max.z-f.z)*u,l=(e.min.z-f.z)*u),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,Pi)!==null}intersectTriangle(e,t,i,s,r){Qh.subVectors(t,e),Qo.subVectors(i,e),eu.crossVectors(Qh,Qo);let a=this.direction.dot(eu),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Ji.subVectors(this.origin,e);let l=o*this.direction.dot(Qo.crossVectors(Ji,Qo));if(l<0)return null;let c=o*this.direction.dot(Qh.cross(Ji));if(c<0||l+c>a)return null;let h=-o*Ji.dot(eu);return h<0?null:this.at(h/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},nt=class n{constructor(e,t,i,s,r,a,o,l,c,h,u,f,d,p,g,x){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c,h,u,f,d,p,g,x)}set(e,t,i,s,r,a,o,l,c,h,u,f,d,p,g,x){let m=this.elements;return m[0]=e,m[4]=t,m[8]=i,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=u,m[14]=f,m[3]=d,m[7]=p,m[11]=g,m[15]=x,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,i=e.elements,s=1/ir.setFromMatrixColumn(e,0).length(),r=1/ir.setFromMatrixColumn(e,1).length(),a=1/ir.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let f=a*h,d=a*u,p=o*h,g=o*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=d+p*c,t[5]=f-g*c,t[9]=-o*l,t[2]=g-f*c,t[6]=p+d*c,t[10]=a*l}else if(e.order==="YXZ"){let f=l*h,d=l*u,p=c*h,g=c*u;t[0]=f+g*o,t[4]=p*o-d,t[8]=a*c,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=d*o-p,t[6]=g+f*o,t[10]=a*l}else if(e.order==="ZXY"){let f=l*h,d=l*u,p=c*h,g=c*u;t[0]=f-g*o,t[4]=-a*u,t[8]=p+d*o,t[1]=d+p*o,t[5]=a*h,t[9]=g-f*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let f=a*h,d=a*u,p=o*h,g=o*u;t[0]=l*h,t[4]=p*c-d,t[8]=f*c+g,t[1]=l*u,t[5]=g*c+f,t[9]=d*c-p,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let f=a*l,d=a*c,p=o*l,g=o*c;t[0]=l*h,t[4]=g-f*u,t[8]=p*u+d,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=d*u+p,t[10]=f-g*u}else if(e.order==="XZY"){let f=a*l,d=a*c,p=o*l,g=o*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=f*u+g,t[5]=a*h,t[9]=d*u-p,t[2]=p*u-d,t[6]=o*h,t[10]=g*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Lg,e,Dg)}lookAt(e,t,i){let s=this.elements;return Tn.subVectors(e,t),Tn.lengthSq()===0&&(Tn.z=1),Tn.normalize(),ji.crossVectors(i,Tn),ji.lengthSq()===0&&(Math.abs(i.z)===1?Tn.x+=1e-4:Tn.z+=1e-4,Tn.normalize(),ji.crossVectors(i,Tn)),ji.normalize(),el.crossVectors(Tn,ji),s[0]=ji.x,s[4]=el.x,s[8]=Tn.x,s[1]=ji.y,s[5]=el.y,s[9]=Tn.y,s[2]=ji.z,s[6]=el.z,s[10]=Tn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],u=i[5],f=i[9],d=i[13],p=i[2],g=i[6],x=i[10],m=i[14],y=i[3],v=i[7],M=i[11],_=i[15],S=s[0],A=s[4],I=s[8],T=s[12],b=s[1],D=s[5],z=s[9],O=s[13],$=s[2],Y=s[6],Q=s[10],ce=s[14],j=s[3],R=s[7],G=s[11],ee=s[15];return r[0]=a*S+o*b+l*$+c*j,r[4]=a*A+o*D+l*Y+c*R,r[8]=a*I+o*z+l*Q+c*G,r[12]=a*T+o*O+l*ce+c*ee,r[1]=h*S+u*b+f*$+d*j,r[5]=h*A+u*D+f*Y+d*R,r[9]=h*I+u*z+f*Q+d*G,r[13]=h*T+u*O+f*ce+d*ee,r[2]=p*S+g*b+x*$+m*j,r[6]=p*A+g*D+x*Y+m*R,r[10]=p*I+g*z+x*Q+m*G,r[14]=p*T+g*O+x*ce+m*ee,r[3]=y*S+v*b+M*$+_*j,r[7]=y*A+v*D+M*Y+_*R,r[11]=y*I+v*z+M*Q+_*G,r[15]=y*T+v*O+M*ce+_*ee,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],f=e[10],d=e[14],p=e[3],g=e[7],x=e[11],m=e[15];return p*(+r*l*u-s*c*u-r*o*f+i*c*f+s*o*d-i*l*d)+g*(+t*l*d-t*c*f+r*a*f-s*a*d+s*c*h-r*l*h)+x*(+t*c*u-t*o*d-r*a*u+i*a*d+r*o*h-i*c*h)+m*(-s*o*h-t*l*u+t*o*f+s*a*u-i*a*f+i*l*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],f=e[10],d=e[11],p=e[12],g=e[13],x=e[14],m=e[15],y=u*x*c-g*f*c+g*l*d-o*x*d-u*l*m+o*f*m,v=p*f*c-h*x*c-p*l*d+a*x*d+h*l*m-a*f*m,M=h*g*c-p*u*c+p*o*d-a*g*d-h*o*m+a*u*m,_=p*u*l-h*g*l-p*o*f+a*g*f+h*o*x-a*u*x,S=t*y+i*v+s*M+r*_;if(S===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/S;return e[0]=y*A,e[1]=(g*f*r-u*x*r-g*s*d+i*x*d+u*s*m-i*f*m)*A,e[2]=(o*x*r-g*l*r+g*s*c-i*x*c-o*s*m+i*l*m)*A,e[3]=(u*l*r-o*f*r-u*s*c+i*f*c+o*s*d-i*l*d)*A,e[4]=v*A,e[5]=(h*x*r-p*f*r+p*s*d-t*x*d-h*s*m+t*f*m)*A,e[6]=(p*l*r-a*x*r-p*s*c+t*x*c+a*s*m-t*l*m)*A,e[7]=(a*f*r-h*l*r+h*s*c-t*f*c-a*s*d+t*l*d)*A,e[8]=M*A,e[9]=(p*u*r-h*g*r-p*i*d+t*g*d+h*i*m-t*u*m)*A,e[10]=(a*g*r-p*o*r+p*i*c-t*g*c-a*i*m+t*o*m)*A,e[11]=(h*o*r-a*u*r-h*i*c+t*u*c+a*i*d-t*o*d)*A,e[12]=_*A,e[13]=(h*g*s-p*u*s+p*i*f-t*g*f-h*i*x+t*u*x)*A,e[14]=(p*o*s-a*g*s-p*i*l+t*g*l+a*i*x-t*o*x)*A,e[15]=(a*u*s-h*o*s+h*i*l-t*u*l-a*i*f+t*o*f)*A,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+i,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,u=o+o,f=r*c,d=r*h,p=r*u,g=a*h,x=a*u,m=o*u,y=l*c,v=l*h,M=l*u,_=i.x,S=i.y,A=i.z;return s[0]=(1-(g+m))*_,s[1]=(d+M)*_,s[2]=(p-v)*_,s[3]=0,s[4]=(d-M)*S,s[5]=(1-(f+m))*S,s[6]=(x+y)*S,s[7]=0,s[8]=(p+v)*A,s[9]=(x-y)*A,s[10]=(1-(f+g))*A,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements,r=ir.set(s[0],s[1],s[2]).length(),a=ir.set(s[4],s[5],s[6]).length(),o=ir.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],Zn.copy(this);let c=1/r,h=1/a,u=1/o;return Zn.elements[0]*=c,Zn.elements[1]*=c,Zn.elements[2]*=c,Zn.elements[4]*=h,Zn.elements[5]*=h,Zn.elements[6]*=h,Zn.elements[8]*=u,Zn.elements[9]*=u,Zn.elements[10]*=u,t.setFromRotationMatrix(Zn),i.x=r,i.y=a,i.z=o,this}makePerspective(e,t,i,s,r,a,o=Qn,l=!1){let c=this.elements,h=2*r/(t-e),u=2*r/(i-s),f=(t+e)/(t-e),d=(i+s)/(i-s),p,g;if(l)p=r/(a-r),g=a*r/(a-r);else if(o===Qn)p=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===Ia)p=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,a,o=Qn,l=!1){let c=this.elements,h=2/(t-e),u=2/(i-s),f=-(t+e)/(t-e),d=-(i+s)/(i-s),p,g;if(l)p=1/(a-r),g=a/(a-r);else if(o===Qn)p=-2/(a-r),g=-(a+r)/(a-r);else if(o===Ia)p=-1/(a-r),g=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=p,c[14]=g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},ir=new U,Zn=new nt,Lg=new U(0,0,0),Dg=new U(1,1,1),ji=new U,el=new U,Tn=new U,Yf=new nt,Kf=new gn,yn=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],f=s[6],d=s[10];switch(t){case"XYZ":this._y=Math.asin(ot(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ot(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(ot(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ot(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(ot(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-ot(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:He("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return Yf.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Yf,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Kf.setFromEuler(this),this.setFromQuaternion(Kf,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};yn.DEFAULT_ORDER="XYZ";var Na=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Ng=0,Zf=new U,sr=new gn,Ii=new nt,tl=new U,ga=new U,Ug=new U,Fg=new gn,Jf=new U(1,0,0),jf=new U(0,1,0),Qf=new U(0,0,1),ep={type:"added"},Og={type:"removed"},rr={type:"childadded",child:null},tu={type:"childremoved",child:null},Vt=class n extends Fi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Ng++}),this.uuid=ei(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new U,t=new yn,i=new gn,s=new U(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new nt},normalMatrix:{value:new tt}}),this.matrix=new nt,this.matrixWorld=new nt,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Na,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return sr.setFromAxisAngle(e,t),this.quaternion.multiply(sr),this}rotateOnWorldAxis(e,t){return sr.setFromAxisAngle(e,t),this.quaternion.premultiply(sr),this}rotateX(e){return this.rotateOnAxis(Jf,e)}rotateY(e){return this.rotateOnAxis(jf,e)}rotateZ(e){return this.rotateOnAxis(Qf,e)}translateOnAxis(e,t){return Zf.copy(e).applyQuaternion(this.quaternion),this.position.add(Zf.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Jf,e)}translateY(e){return this.translateOnAxis(jf,e)}translateZ(e){return this.translateOnAxis(Qf,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Ii.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?tl.copy(e):tl.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),ga.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ii.lookAt(ga,tl,this.up):Ii.lookAt(tl,ga,this.up),this.quaternion.setFromRotationMatrix(Ii),s&&(Ii.extractRotation(s.matrixWorld),sr.setFromRotationMatrix(Ii),this.quaternion.premultiply(sr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(at("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ep),rr.child=e,this.dispatchEvent(rr),rr.child=null):at("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Og),tu.child=e,this.dispatchEvent(tu),tu.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Ii.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Ii.multiply(e.parent.matrixWorld)),e.applyMatrix4(Ii),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ep),rr.child=e,this.dispatchEvent(rr),rr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ga,e,Ug),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ga,Fg,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),f=a(e.skeletons),d=a(e.animations),p=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),f.length>0&&(i.skeletons=f),d.length>0&&(i.animations=d),p.length>0&&(i.nodes=p)}return i.object=s,i;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}};Vt.DEFAULT_UP=new U(0,1,0);Vt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Vt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Jn=new U,ki=new U,nu=new U,Li=new U,ar=new U,or=new U,tp=new U,iu=new U,su=new U,ru=new U,au=new Tt,ou=new Tt,lu=new Tt,Di=class n{constructor(e=new U,t=new U,i=new U){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),Jn.subVectors(e,t),s.cross(Jn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){Jn.subVectors(s,t),ki.subVectors(i,t),nu.subVectors(e,t);let a=Jn.dot(Jn),o=Jn.dot(ki),l=Jn.dot(nu),c=ki.dot(ki),h=ki.dot(nu),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(c*l-o*h)*f,p=(a*h-o*l)*f;return r.set(1-d-p,p,d)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,Li)===null?!1:Li.x>=0&&Li.y>=0&&Li.x+Li.y<=1}static getInterpolation(e,t,i,s,r,a,o,l){return this.getBarycoord(e,t,i,s,Li)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Li.x),l.addScaledVector(a,Li.y),l.addScaledVector(o,Li.z),l)}static getInterpolatedAttribute(e,t,i,s,r,a){return au.setScalar(0),ou.setScalar(0),lu.setScalar(0),au.fromBufferAttribute(e,t),ou.fromBufferAttribute(e,i),lu.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(au,r.x),a.addScaledVector(ou,r.y),a.addScaledVector(lu,r.z),a}static isFrontFacing(e,t,i,s){return Jn.subVectors(i,t),ki.subVectors(e,t),Jn.cross(ki).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Jn.subVectors(this.c,this.b),ki.subVectors(this.a,this.b),Jn.cross(ki).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,a,o;ar.subVectors(s,i),or.subVectors(r,i),iu.subVectors(e,i);let l=ar.dot(iu),c=or.dot(iu);if(l<=0&&c<=0)return t.copy(i);su.subVectors(e,s);let h=ar.dot(su),u=or.dot(su);if(h>=0&&u<=h)return t.copy(s);let f=l*u-h*c;if(f<=0&&l>=0&&h<=0)return a=l/(l-h),t.copy(i).addScaledVector(ar,a);ru.subVectors(e,r);let d=ar.dot(ru),p=or.dot(ru);if(p>=0&&d<=p)return t.copy(r);let g=d*c-l*p;if(g<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(i).addScaledVector(or,o);let x=h*p-d*u;if(x<=0&&u-h>=0&&d-p>=0)return tp.subVectors(r,s),o=(u-h)/(u-h+(d-p)),t.copy(s).addScaledVector(tp,o);let m=1/(x+g+f);return a=g*m,o=f*m,t.copy(i).addScaledVector(ar,a).addScaledVector(or,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},x0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Qi={h:0,s:0,l:0},nl={h:0,s:0,l:0};function cu(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var Ie=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=nn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,dt.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=dt.workingColorSpace){return this.r=e,this.g=t,this.b=i,dt.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=dt.workingColorSpace){if(e=$u(e,1),t=ot(t,0,1),i=ot(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=cu(a,r,e+1/3),this.g=cu(a,r,e),this.b=cu(a,r,e-1/3)}return dt.colorSpaceToWorking(this,s),this}setStyle(e,t=nn){function i(r){r!==void 0&&parseFloat(r)<1&&He("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:He("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);He("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=nn){let i=x0[e.toLowerCase()];return i!==void 0?this.setHex(i,t):He("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ni(e.r),this.g=Ni(e.g),this.b=Ni(e.b),this}copyLinearToSRGB(e){return this.r=xr(e.r),this.g=xr(e.g),this.b=xr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=nn){return dt.workingToColorSpace(tn.copy(this),e),Math.round(ot(tn.r*255,0,255))*65536+Math.round(ot(tn.g*255,0,255))*256+Math.round(ot(tn.b*255,0,255))}getHexString(e=nn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=dt.workingColorSpace){dt.workingToColorSpace(tn.copy(this),t);let i=tn.r,s=tn.g,r=tn.b,a=Math.max(i,s,r),o=Math.min(i,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case i:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-i)/u+2;break;case r:l=(i-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=dt.workingColorSpace){return dt.workingToColorSpace(tn.copy(this),t),e.r=tn.r,e.g=tn.g,e.b=tn.b,e}getStyle(e=nn){dt.workingToColorSpace(tn.copy(this),e);let t=tn.r,i=tn.g,s=tn.b;return e!==nn?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Qi),this.setHSL(Qi.h+e,Qi.s+t,Qi.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Qi),e.getHSL(nl);let i=Ea(Qi.h,nl.h,t),s=Ea(Qi.s,nl.s,t),r=Ea(Qi.l,nl.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},tn=new Ie;Ie.NAMES=x0;var zg=0,ni=class extends Fi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:zg++}),this.uuid=ei(),this.name="",this.type="Material",this.blending=Ms,this.side=Ui,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=wl,this.blendDst=Tl,this.blendEquation=ts,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ie(0,0,0),this.blendAlpha=0,this.depthFunc=Ss,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=wu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=_s,this.stencilZFail=_s,this.stencilZPass=_s,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){He(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){He(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Ms&&(i.blending=this.blending),this.side!==Ui&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==wl&&(i.blendSrc=this.blendSrc),this.blendDst!==Tl&&(i.blendDst=this.blendDst),this.blendEquation!==ts&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Ss&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==wu&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==_s&&(i.stencilFail=this.stencilFail),this.stencilZFail!==_s&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==_s&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Et=class extends ni{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ie(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new yn,this.combine=oc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var Bt=new U,il=new ve,Bg=0,Pt=class{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Bg++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=Rl,this.updateRanges=[],this.gpuType=Wn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)il.fromBufferAttribute(this,t),il.applyMatrix3(e),this.setXY(t,il.x,il.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)Bt.fromBufferAttribute(this,t),Bt.applyMatrix3(e),this.setXYZ(t,Bt.x,Bt.y,Bt.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)Bt.fromBufferAttribute(this,t),Bt.applyMatrix4(e),this.setXYZ(t,Bt.x,Bt.y,Bt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Bt.fromBufferAttribute(this,t),Bt.applyNormalMatrix(e),this.setXYZ(t,Bt.x,Bt.y,Bt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Bt.fromBufferAttribute(this,t),Bt.transformDirection(e),this.setXYZ(t,Bt.x,Bt.y,Bt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=jn(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=yt(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=jn(t,this.array)),t}setX(e,t){return this.normalized&&(t=yt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=jn(t,this.array)),t}setY(e,t){return this.normalized&&(t=yt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=jn(t,this.array)),t}setZ(e,t){return this.normalized&&(t=yt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=jn(t,this.array)),t}setW(e,t){return this.normalized&&(t=yt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=yt(t,this.array),i=yt(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=yt(t,this.array),i=yt(i,this.array),s=yt(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=yt(t,this.array),i=yt(i,this.array),s=yt(s,this.array),r=yt(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Rl&&(e.usage=this.usage),e}};var Ts=class extends Pt{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var Ua=class extends Pt{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var lt=class extends Pt{constructor(e,t,i){super(new Float32Array(e),t,i)}},Vg=0,Fn=new nt,hu=new Vt,lr=new U,En=new ti,ya=new ti,qt=new U,Dt=class n extends Fi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Vg++}),this.uuid=ei(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Wu(e)?Ua:Ts)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new tt().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Fn.makeRotationFromQuaternion(e),this.applyMatrix4(Fn),this}rotateX(e){return Fn.makeRotationX(e),this.applyMatrix4(Fn),this}rotateY(e){return Fn.makeRotationY(e),this.applyMatrix4(Fn),this}rotateZ(e){return Fn.makeRotationZ(e),this.applyMatrix4(Fn),this}translate(e,t,i){return Fn.makeTranslation(e,t,i),this.applyMatrix4(Fn),this}scale(e,t,i){return Fn.makeScale(e,t,i),this.applyMatrix4(Fn),this}lookAt(e){return hu.lookAt(e),hu.updateMatrix(),this.applyMatrix4(hu.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(lr).negate(),this.translate(lr.x,lr.y,lr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new lt(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&He("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ti);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){at("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new U(-1/0,-1/0,-1/0),new U(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];En.setFromBufferAttribute(r),this.morphTargetsRelative?(qt.addVectors(this.boundingBox.min,En.min),this.boundingBox.expandByPoint(qt),qt.addVectors(this.boundingBox.max,En.max),this.boundingBox.expandByPoint(qt)):(this.boundingBox.expandByPoint(En.min),this.boundingBox.expandByPoint(En.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&at('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Cn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){at("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new U,1/0);return}if(e){let i=this.boundingSphere.center;if(En.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];ya.setFromBufferAttribute(o),this.morphTargetsRelative?(qt.addVectors(En.min,ya.min),En.expandByPoint(qt),qt.addVectors(En.max,ya.max),En.expandByPoint(qt)):(En.expandByPoint(ya.min),En.expandByPoint(ya.max))}En.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)qt.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(qt));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)qt.fromBufferAttribute(o,c),l&&(lr.fromBufferAttribute(e,c),qt.add(lr)),s=Math.max(s,i.distanceToSquared(qt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&at('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){at("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Pt(new Float32Array(4*i.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let I=0;I<i.count;I++)o[I]=new U,l[I]=new U;let c=new U,h=new U,u=new U,f=new ve,d=new ve,p=new ve,g=new U,x=new U;function m(I,T,b){c.fromBufferAttribute(i,I),h.fromBufferAttribute(i,T),u.fromBufferAttribute(i,b),f.fromBufferAttribute(r,I),d.fromBufferAttribute(r,T),p.fromBufferAttribute(r,b),h.sub(c),u.sub(c),d.sub(f),p.sub(f);let D=1/(d.x*p.y-p.x*d.y);isFinite(D)&&(g.copy(h).multiplyScalar(p.y).addScaledVector(u,-d.y).multiplyScalar(D),x.copy(u).multiplyScalar(d.x).addScaledVector(h,-p.x).multiplyScalar(D),o[I].add(g),o[T].add(g),o[b].add(g),l[I].add(x),l[T].add(x),l[b].add(x))}let y=this.groups;y.length===0&&(y=[{start:0,count:e.count}]);for(let I=0,T=y.length;I<T;++I){let b=y[I],D=b.start,z=b.count;for(let O=D,$=D+z;O<$;O+=3)m(e.getX(O+0),e.getX(O+1),e.getX(O+2))}let v=new U,M=new U,_=new U,S=new U;function A(I){_.fromBufferAttribute(s,I),S.copy(_);let T=o[I];v.copy(T),v.sub(_.multiplyScalar(_.dot(T))).normalize(),M.crossVectors(S,T);let D=M.dot(l[I])<0?-1:1;a.setXYZW(I,v.x,v.y,v.z,D)}for(let I=0,T=y.length;I<T;++I){let b=y[I],D=b.start,z=b.count;for(let O=D,$=D+z;O<$;O+=3)A(e.getX(O+0)),A(e.getX(O+1)),A(e.getX(O+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new Pt(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let f=0,d=i.count;f<d;f++)i.setXYZ(f,0,0,0);let s=new U,r=new U,a=new U,o=new U,l=new U,c=new U,h=new U,u=new U;if(e)for(let f=0,d=e.count;f<d;f+=3){let p=e.getX(f+0),g=e.getX(f+1),x=e.getX(f+2);s.fromBufferAttribute(t,p),r.fromBufferAttribute(t,g),a.fromBufferAttribute(t,x),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(i,p),l.fromBufferAttribute(i,g),c.fromBufferAttribute(i,x),o.add(h),l.add(h),c.add(h),i.setXYZ(p,o.x,o.y,o.z),i.setXYZ(g,l.x,l.y,l.z),i.setXYZ(x,c.x,c.y,c.z)}else for(let f=0,d=t.count;f<d;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),i.setXYZ(f+0,h.x,h.y,h.z),i.setXYZ(f+1,h.x,h.y,h.z),i.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)qt.fromBufferAttribute(e,t),qt.normalize(),e.setXYZ(t,qt.x,qt.y,qt.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,u=o.normalized,f=new c.constructor(l.length*h),d=0,p=0;for(let g=0,x=l.length;g<x;g++){o.isInterleavedBufferAttribute?d=l[g]*o.data.stride+o.offset:d=l[g]*h;for(let m=0;m<h;m++)f[p++]=c[d++]}return new Pt(f,h,u)}if(this.index===null)return He("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,i);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let f=c[h],d=e(f,i);l.push(d)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let d=c[u];h.push(d.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},np=new nt,vs=new Sr,sl=new Cn,ip=new U,rl=new U,al=new U,ol=new U,uu=new U,ll=new U,sp=new U,cl=new U,$e=class extends Vt{constructor(e=new Dt,t=new Et){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){ll.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],u=r[l];h!==0&&(uu.fromBufferAttribute(u,e),a?ll.addScaledVector(uu,h):ll.addScaledVector(uu.sub(t),h))}t.add(ll)}return t}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),sl.copy(i.boundingSphere),sl.applyMatrix4(r),vs.copy(e.ray).recast(e.near),!(sl.containsPoint(vs.origin)===!1&&(vs.intersectSphere(sl,ip)===null||vs.origin.distanceToSquared(ip)>(e.far-e.near)**2))&&(np.copy(r).invert(),vs.copy(e.ray).applyMatrix4(np),!(i.boundingBox!==null&&vs.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,vs)))}_computeIntersections(e,t,i){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,g=f.length;p<g;p++){let x=f[p],m=a[x.materialIndex],y=Math.max(x.start,d.start),v=Math.min(o.count,Math.min(x.start+x.count,d.start+d.count));for(let M=y,_=v;M<_;M+=3){let S=o.getX(M),A=o.getX(M+1),I=o.getX(M+2);s=hl(this,m,e,i,c,h,u,S,A,I),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=x.materialIndex,t.push(s))}}else{let p=Math.max(0,d.start),g=Math.min(o.count,d.start+d.count);for(let x=p,m=g;x<m;x+=3){let y=o.getX(x),v=o.getX(x+1),M=o.getX(x+2);s=hl(this,a,e,i,c,h,u,y,v,M),s&&(s.faceIndex=Math.floor(x/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,g=f.length;p<g;p++){let x=f[p],m=a[x.materialIndex],y=Math.max(x.start,d.start),v=Math.min(l.count,Math.min(x.start+x.count,d.start+d.count));for(let M=y,_=v;M<_;M+=3){let S=M,A=M+1,I=M+2;s=hl(this,m,e,i,c,h,u,S,A,I),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=x.materialIndex,t.push(s))}}else{let p=Math.max(0,d.start),g=Math.min(l.count,d.start+d.count);for(let x=p,m=g;x<m;x+=3){let y=x,v=x+1,M=x+2;s=hl(this,a,e,i,c,h,u,y,v,M),s&&(s.faceIndex=Math.floor(x/3),t.push(s))}}}};function Hg(n,e,t,i,s,r,a,o){let l;if(e.side===Yt?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,e.side===Ui,o),l===null)return null;cl.copy(o),cl.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(cl);return c<t.near||c>t.far?null:{distance:c,point:cl.clone(),object:n}}function hl(n,e,t,i,s,r,a,o,l,c){n.getVertexPosition(o,rl),n.getVertexPosition(l,al),n.getVertexPosition(c,ol);let h=Hg(n,e,t,i,rl,al,ol,sp);if(h){let u=new U;Di.getBarycoord(sp,rl,al,ol,u),s&&(h.uv=Di.getInterpolatedAttribute(s,o,l,c,u,new ve)),r&&(h.uv1=Di.getInterpolatedAttribute(r,o,l,c,u,new ve)),a&&(h.normal=Di.getInterpolatedAttribute(a,o,l,c,u,new U),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let f={a:o,b:l,c,normal:new U,materialIndex:0};Di.getNormal(rl,al,ol,f.normal),h.face=f,h.barycoord=u}return h}var zn=class n extends Dt{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],f=0,d=0;p("z","y","x",-1,-1,i,t,e,a,r,0),p("z","y","x",1,-1,i,t,-e,a,r,1),p("x","z","y",1,1,e,i,t,s,a,2),p("x","z","y",1,-1,e,i,-t,s,a,3),p("x","y","z",1,-1,e,t,i,s,r,4),p("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new lt(c,3)),this.setAttribute("normal",new lt(h,3)),this.setAttribute("uv",new lt(u,2));function p(g,x,m,y,v,M,_,S,A,I,T){let b=M/A,D=_/I,z=M/2,O=_/2,$=S/2,Y=A+1,Q=I+1,ce=0,j=0,R=new U;for(let G=0;G<Q;G++){let ee=G*D-O;for(let le=0;le<Y;le++){let De=le*b-z;R[g]=De*y,R[x]=ee*v,R[m]=$,c.push(R.x,R.y,R.z),R[g]=0,R[x]=0,R[m]=S>0?1:-1,h.push(R.x,R.y,R.z),u.push(le/A),u.push(1-G/I),ce+=1}}for(let G=0;G<I;G++)for(let ee=0;ee<A;ee++){let le=f+ee+Y*G,De=f+ee+Y*(G+1),it=f+(ee+1)+Y*(G+1),Ge=f+(ee+1)+Y*G;l.push(le,De,Ge),l.push(De,it,Ge),j+=6}o.addGroup(d,j,T),d+=j,f+=ce}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Ds(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(He("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone():Array.isArray(s)?e[t][i]=s.slice():e[t][i]=s}}return e}function rn(n){let e={};for(let t=0;t<n.length;t++){let i=Ds(n[t]);for(let s in i)e[s]=i[s]}return e}function Gg(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function Xu(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:dt.workingColorSpace}var g0={clone:Ds,merge:rn},Wg=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,$g=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Bn=class extends ni{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Wg,this.fragmentShader=$g,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ds(e.uniforms),this.uniformsGroups=Gg(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}},Fa=class extends Vt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new nt,this.projectionMatrix=new nt,this.projectionMatrixInverse=new nt,this.coordinateSystem=Qn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},es=new U,rp=new ve,ap=new ve,sn=class extends Fa{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=_r*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Ta*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return _r*2*Math.atan(Math.tan(Ta*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){es.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(es.x,es.y).multiplyScalar(-e/es.z),es.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(es.x,es.y).multiplyScalar(-e/es.z)}getViewSize(e,t){return this.getViewBounds(e,rp,ap),t.subVectors(ap,rp)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Ta*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},cr=-90,hr=1,Ll=class extends Vt{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new sn(cr,hr,e,t);s.layers=this.layers,this.add(s);let r=new sn(cr,hr,e,t);r.layers=this.layers,this.add(r);let a=new sn(cr,hr,e,t);a.layers=this.layers,this.add(a);let o=new sn(cr,hr,e,t);o.layers=this.layers,this.add(o);let l=new sn(cr,hr,e,t);l.layers=this.layers,this.add(l);let c=new sn(cr,hr,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===Qn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Ia)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=e.getRenderTarget(),f=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let g=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,s),e.render(t,r),e.setRenderTarget(i,1,s),e.render(t,a),e.setRenderTarget(i,2,s),e.render(t,o),e.setRenderTarget(i,3,s),e.render(t,l),e.setRenderTarget(i,4,s),e.render(t,c),i.texture.generateMipmaps=g,e.setRenderTarget(i,5,s),e.render(t,h),e.setRenderTarget(u,f,d),e.xr.enabled=p,i.texture.needsPMREMUpdate=!0}},Oa=class extends hn{constructor(e=[],t=Ps,i,s,r,a,o,l,c,h){super(e,t,i,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Dl=class extends yi{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new Oa(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new zn(5,5,5),r=new Bn({name:"CubemapFromEquirect",uniforms:Ds(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Yt,blending:bi});r.uniforms.tEquirect.value=t;let a=new $e(s,r),o=t.minFilter;return t.minFilter===as&&(t.minFilter=An),new Ll(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}},On=class extends Vt{constructor(){super(),this.isGroup=!0,this.type="Group"}},Xg={type:"move"},wr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new On,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new On,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new U,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new U),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new On,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new U,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new U),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let g of e.hand.values()){let x=t.getJointPose(g,i),m=this._getHandJoint(c,g);x!==null&&(m.matrix.fromArray(x.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=x.radius),m.visible=x!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,p=.005;c.inputState.pinching&&f>d+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=d-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Xg)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new On;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}};var za=class n{constructor(e,t=1,i=1e3){this.isFog=!0,this.name="",this.color=new Ie(e),this.near=t,this.far=i}clone(){return new n(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Ba=class extends Vt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new yn,this.environmentIntensity=1,this.environmentRotation=new yn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},Va=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Rl,this.updateRanges=[],this.version=0,this.uuid=ei()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,i){e*=this.stride,i*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[i+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ei()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),i=new this.constructor(t,this.stride);return i.setUsage(this.usage),i}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ei()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},cn=new U,Tr=class n{constructor(e,t,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=i,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,i=this.data.count;t<i;t++)cn.fromBufferAttribute(this,t),cn.applyMatrix4(e),this.setXYZ(t,cn.x,cn.y,cn.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)cn.fromBufferAttribute(this,t),cn.applyNormalMatrix(e),this.setXYZ(t,cn.x,cn.y,cn.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)cn.fromBufferAttribute(this,t),cn.transformDirection(e),this.setXYZ(t,cn.x,cn.y,cn.z);return this}getComponent(e,t){let i=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(i=jn(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=yt(i,this.array)),this.data.array[e*this.data.stride+this.offset+t]=i,this}setX(e,t){return this.normalized&&(t=yt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=yt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=yt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=yt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=jn(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=jn(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=jn(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=jn(t,this.array)),t}setXY(e,t,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=yt(t,this.array),i=yt(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this}setXYZ(e,t,i,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=yt(t,this.array),i=yt(i,this.array),s=yt(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=yt(t,this.array),i=yt(i,this.array),s=yt(s,this.array),r=yt(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){La("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new Pt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new n(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){La("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Oi=class extends ni{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Ie(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},ur,va=new U,dr=new U,fr=new U,pr=new ve,ba=new ve,y0=new nt,ul=new U,_a=new U,dl=new U,op=new ve,du=new ve,lp=new ve,ns=class extends Vt{constructor(e=new Oi){if(super(),this.isSprite=!0,this.type="Sprite",ur===void 0){ur=new Dt;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new Va(t,5);ur.setIndex([0,1,2,0,2,3]),ur.setAttribute("position",new Tr(i,3,0,!1)),ur.setAttribute("uv",new Tr(i,2,3,!1))}this.geometry=ur,this.material=e,this.center=new ve(.5,.5),this.count=1}raycast(e,t){e.camera===null&&at('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),dr.setFromMatrixScale(this.matrixWorld),y0.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),fr.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&dr.multiplyScalar(-fr.z);let i=this.material.rotation,s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));let a=this.center;fl(ul.set(-.5,-.5,0),fr,a,dr,s,r),fl(_a.set(.5,-.5,0),fr,a,dr,s,r),fl(dl.set(.5,.5,0),fr,a,dr,s,r),op.set(0,0),du.set(1,0),lp.set(1,1);let o=e.ray.intersectTriangle(ul,_a,dl,!1,va);if(o===null&&(fl(_a.set(-.5,.5,0),fr,a,dr,s,r),du.set(0,1),o=e.ray.intersectTriangle(ul,dl,_a,!1,va),o===null))return;let l=e.ray.origin.distanceTo(va);l<e.near||l>e.far||t.push({distance:l,point:va.clone(),uv:Di.getInterpolation(va,ul,_a,dl,op,du,lp,new ve),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function fl(n,e,t,i,s,r){pr.subVectors(n,t).addScalar(.5).multiply(i),s!==void 0?(ba.x=r*pr.x-s*pr.y,ba.y=s*pr.x+r*pr.y):ba.copy(pr),n.copy(e),n.x+=ba.x,n.y+=ba.y,n.applyMatrix4(y0)}var cp=new U,hp=new Tt,up=new Tt,qg=new U,dp=new nt,pl=new U,fu=new Cn,fp=new nt,pu=new Sr,Er=class extends $e{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=bu,this.bindMatrix=new nt,this.bindMatrixInverse=new nt,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new ti),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let i=0;i<t.count;i++)this.getVertexPosition(i,pl),this.boundingBox.expandByPoint(pl)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Cn),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let i=0;i<t.count;i++)this.getVertexPosition(i,pl),this.boundingSphere.expandByPoint(pl)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let i=this.material,s=this.matrixWorld;i!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),fu.copy(this.boundingSphere),fu.applyMatrix4(s),e.ray.intersectsSphere(fu)!==!1&&(fp.copy(s).invert(),pu.copy(e.ray).applyMatrix4(fp),!(this.boundingBox!==null&&pu.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,pu)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new Tt,t=this.geometry.attributes.skinWeight;for(let i=0,s=t.count;i<s;i++){e.fromBufferAttribute(t,i);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(i,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===bu?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===n0?this.bindMatrixInverse.copy(this.bindMatrix).invert():He("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let i=this.skeleton,s=this.geometry;hp.fromBufferAttribute(s.attributes.skinIndex,e),up.fromBufferAttribute(s.attributes.skinWeight,e),cp.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let r=0;r<4;r++){let a=up.getComponent(r);if(a!==0){let o=hp.getComponent(r);dp.multiplyMatrices(i.bones[o].matrixWorld,i.boneInverses[o]),t.addScaledVector(qg.copy(cp).applyMatrix4(dp),a)}}return t.applyMatrix4(this.bindMatrixInverse)}},Vn=class extends Vt{constructor(){super(),this.isBone=!0,this.type="Bone"}},zi=class extends hn{constructor(e=null,t=1,i=1,s,r,a,o,l,c=Jt,h=Jt,u,f){super(null,a,o,l,c,h,s,r,u,f),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},pp=new nt,Yg=new nt,Ha=class n{constructor(e=[],t=[]){this.uuid=ei(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){He("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let i=0,s=this.bones.length;i<s;i++)this.boneInverses.push(new nt)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let i=new nt;this.bones[e]&&i.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(i)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let i=this.bones[e];i&&i.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let i=this.bones[e];i&&(i.parent&&i.parent.isBone?(i.matrix.copy(i.parent.matrixWorld).invert(),i.matrix.multiply(i.matrixWorld)):i.matrix.copy(i.matrixWorld),i.matrix.decompose(i.position,i.quaternion,i.scale))}}update(){let e=this.bones,t=this.boneInverses,i=this.boneMatrices,s=this.boneTexture;for(let r=0,a=e.length;r<a;r++){let o=e[r]?e[r].matrixWorld:Yg;pp.multiplyMatrices(o,t[r]),pp.toArray(i,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new n(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let i=new zi(t,e,e,In,Wn);return i.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=i,this}getBoneByName(e){for(let t=0,i=this.bones.length;t<i;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let i=0,s=e.bones.length;i<s;i++){let r=e.bones[i],a=t[r];a===void 0&&(He("Skeleton: No bone found with UUID:",r),a=new Vn),this.bones.push(a),this.boneInverses.push(new nt().fromArray(e.boneInverses[i]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,i=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let a=t[s];e.bones.push(a.uuid);let o=i[s];e.boneInverses.push(o.toArray())}return e}},Ar=class extends Pt{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},mr=new nt,mp=new nt,ml=[],xp=new ti,Kg=new nt,Ma=new $e,Sa=new Cn,Cr=class extends $e{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Ar(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,Kg)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new ti),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,mr),xp.copy(e.boundingBox).applyMatrix4(mr),this.boundingBox.union(xp)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Cn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,mr),Sa.copy(e.boundingSphere).applyMatrix4(mr),this.boundingSphere.union(Sa)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(e,t){let i=this.matrixWorld,s=this.count;if(Ma.geometry=this.geometry,Ma.material=this.material,Ma.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Sa.copy(this.boundingSphere),Sa.applyMatrix4(i),e.ray.intersectsSphere(Sa)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,mr),mp.multiplyMatrices(i,mr),Ma.matrixWorld=mp,Ma.raycast(e,ml);for(let a=0,o=ml.length;a<o;a++){let l=ml[a];l.instanceId=r,l.object=this,t.push(l)}ml.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Ar(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new zi(new Float32Array(s*this.count),s,this.count,Ls,Wn));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;r[l]=o,r.set(i,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},mu=new U,Zg=new U,Jg=new tt,xi=class{constructor(e=new U(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=mu.subVectors(i,t).cross(Zg.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let i=e.delta(mu),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(i,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||Jg.getNormalMatrix(e),s=this.coplanarPoint(mu).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},bs=new Cn,jg=new ve(.5,.5),xl=new U,Rr=class{constructor(e=new xi,t=new xi,i=new xi,s=new xi,r=new xi,a=new xi){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Qn,i=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],f=r[6],d=r[7],p=r[8],g=r[9],x=r[10],m=r[11],y=r[12],v=r[13],M=r[14],_=r[15];if(s[0].setComponents(c-a,d-h,m-p,_-y).normalize(),s[1].setComponents(c+a,d+h,m+p,_+y).normalize(),s[2].setComponents(c+o,d+u,m+g,_+v).normalize(),s[3].setComponents(c-o,d-u,m-g,_-v).normalize(),i)s[4].setComponents(l,f,x,M).normalize(),s[5].setComponents(c-l,d-f,m-x,_-M).normalize();else if(s[4].setComponents(c-l,d-f,m-x,_-M).normalize(),t===Qn)s[5].setComponents(c+l,d+f,m+x,_+M).normalize();else if(t===Ia)s[5].setComponents(l,f,x,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),bs.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),bs.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(bs)}intersectsSprite(e){bs.center.set(0,0,0);let t=jg.distanceTo(e.center);return bs.radius=.7071067811865476+t,bs.applyMatrix4(e.matrixWorld),this.intersectsSphere(bs)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(xl.x=s.normal.x>0?e.max.x:e.min.x,xl.y=s.normal.y>0?e.max.y:e.min.y,xl.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(xl)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Pr=class extends ni{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ie(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},gp=new nt,Tu=new Sr,gl=new Cn,yl=new U,Ga=class extends Vt{constructor(e=new Dt,t=new Pr){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),gl.copy(i.boundingSphere),gl.applyMatrix4(s),gl.radius+=r,e.ray.intersectsSphere(gl)===!1)return;gp.copy(s).invert(),Tu.copy(e.ray).applyMatrix4(gp);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=i.index,u=i.attributes.position;if(c!==null){let f=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let p=f,g=d;p<g;p++){let x=c.getX(p);yl.fromBufferAttribute(u,x),yp(yl,x,l,s,e,t,this)}}else{let f=Math.max(0,a.start),d=Math.min(u.count,a.start+a.count);for(let p=f,g=d;p<g;p++)yl.fromBufferAttribute(u,p),yp(yl,p,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function yp(n,e,t,i,s,r,a){let o=Tu.distanceSqToPoint(n);if(o<t){let l=new U;Tu.closestPointToPoint(n,l),l.applyMatrix4(i);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var Wa=class extends hn{constructor(e,t,i,s,r,a,o,l,c){super(e,t,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},$a=class extends hn{constructor(e,t,i=os,s,r,a,o=Jt,l=Jt,c,h=yr,u=1){if(h!==yr&&h!==Ur)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:u};super(f,s,r,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Mr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Xa=class extends hn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},qa=class n extends Dt{constructor(e=1,t=1,i=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:i,radialSegments:s,heightSegments:r},t=Math.max(0,t),i=Math.max(1,Math.floor(i)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],o=[],l=[],c=[],h=t/2,u=Math.PI/2*e,f=t,d=2*u+f,p=i*2+r,g=s+1,x=new U,m=new U;for(let y=0;y<=p;y++){let v=0,M=0,_=0,S=0;if(y<=i){let T=y/i,b=T*Math.PI/2;M=-h-e*Math.cos(b),_=e*Math.sin(b),S=-e*Math.cos(b),v=T*u}else if(y<=i+r){let T=(y-i)/r;M=-h+T*t,_=e,S=0,v=u+T*f}else{let T=(y-i-r)/i,b=T*Math.PI/2;M=h+e*Math.sin(b),_=e*Math.cos(b),S=e*Math.sin(b),v=u+f+T*u}let A=Math.max(0,Math.min(1,v/d)),I=0;y===0?I=.5/s:y===p&&(I=-.5/s);for(let T=0;T<=s;T++){let b=T/s,D=b*Math.PI*2,z=Math.sin(D),O=Math.cos(D);m.x=-_*O,m.y=M,m.z=_*z,o.push(m.x,m.y,m.z),x.set(-_*O,S,_*z),x.normalize(),l.push(x.x,x.y,x.z),c.push(b+I,A)}if(y>0){let T=(y-1)*g;for(let b=0;b<s;b++){let D=T+b,z=T+b+1,O=y*g+b,$=y*g+b+1;a.push(D,z,O),a.push(z,$,O)}}}this.setIndex(a),this.setAttribute("position",new lt(o,3)),this.setAttribute("normal",new lt(l,3)),this.setAttribute("uv",new lt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}};var is=class n extends Dt{constructor(e=1,t=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],f=[],d=[],p=0,g=[],x=i/2,m=0;y(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(h),this.setAttribute("position",new lt(u,3)),this.setAttribute("normal",new lt(f,3)),this.setAttribute("uv",new lt(d,2));function y(){let M=new U,_=new U,S=0,A=(t-e)/i;for(let I=0;I<=r;I++){let T=[],b=I/r,D=b*(t-e)+e;for(let z=0;z<=s;z++){let O=z/s,$=O*l+o,Y=Math.sin($),Q=Math.cos($);_.x=D*Y,_.y=-b*i+x,_.z=D*Q,u.push(_.x,_.y,_.z),M.set(Y,A,Q).normalize(),f.push(M.x,M.y,M.z),d.push(O,1-b),T.push(p++)}g.push(T)}for(let I=0;I<s;I++)for(let T=0;T<r;T++){let b=g[T][I],D=g[T+1][I],z=g[T+1][I+1],O=g[T][I+1];(e>0||T!==0)&&(h.push(b,D,O),S+=3),(t>0||T!==r-1)&&(h.push(D,z,O),S+=3)}c.addGroup(m,S,0),m+=S}function v(M){let _=p,S=new ve,A=new U,I=0,T=M===!0?e:t,b=M===!0?1:-1;for(let z=1;z<=s;z++)u.push(0,x*b,0),f.push(0,b,0),d.push(.5,.5),p++;let D=p;for(let z=0;z<=s;z++){let $=z/s*l+o,Y=Math.cos($),Q=Math.sin($);A.x=T*Q,A.y=x*b,A.z=T*Y,u.push(A.x,A.y,A.z),f.push(0,b,0),S.x=Y*.5+.5,S.y=Q*.5*b+.5,d.push(S.x,S.y),p++}for(let z=0;z<s;z++){let O=_+z,$=D+z;M===!0?h.push($,$+1,O):h.push($+1,$,O),I+=3}c.addGroup(m,I,M===!0?1:2),m+=I}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Es=class n extends is{constructor(e=1,t=1,i=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,i,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new n(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Nl=class n extends Dt{constructor(e=[],t=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:i,detail:s};let r=[],a=[];o(s),c(i),h(),this.setAttribute("position",new lt(r,3)),this.setAttribute("normal",new lt(r.slice(),3)),this.setAttribute("uv",new lt(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(y){let v=new U,M=new U,_=new U;for(let S=0;S<t.length;S+=3)d(t[S+0],v),d(t[S+1],M),d(t[S+2],_),l(v,M,_,y)}function l(y,v,M,_){let S=_+1,A=[];for(let I=0;I<=S;I++){A[I]=[];let T=y.clone().lerp(M,I/S),b=v.clone().lerp(M,I/S),D=S-I;for(let z=0;z<=D;z++)z===0&&I===S?A[I][z]=T:A[I][z]=T.clone().lerp(b,z/D)}for(let I=0;I<S;I++)for(let T=0;T<2*(S-I)-1;T++){let b=Math.floor(T/2);T%2===0?(f(A[I][b+1]),f(A[I+1][b]),f(A[I][b])):(f(A[I][b+1]),f(A[I+1][b+1]),f(A[I+1][b]))}}function c(y){let v=new U;for(let M=0;M<r.length;M+=3)v.x=r[M+0],v.y=r[M+1],v.z=r[M+2],v.normalize().multiplyScalar(y),r[M+0]=v.x,r[M+1]=v.y,r[M+2]=v.z}function h(){let y=new U;for(let v=0;v<r.length;v+=3){y.x=r[v+0],y.y=r[v+1],y.z=r[v+2];let M=x(y)/2/Math.PI+.5,_=m(y)/Math.PI+.5;a.push(M,1-_)}p(),u()}function u(){for(let y=0;y<a.length;y+=6){let v=a[y+0],M=a[y+2],_=a[y+4],S=Math.max(v,M,_),A=Math.min(v,M,_);S>.9&&A<.1&&(v<.2&&(a[y+0]+=1),M<.2&&(a[y+2]+=1),_<.2&&(a[y+4]+=1))}}function f(y){r.push(y.x,y.y,y.z)}function d(y,v){let M=y*3;v.x=e[M+0],v.y=e[M+1],v.z=e[M+2]}function p(){let y=new U,v=new U,M=new U,_=new U,S=new ve,A=new ve,I=new ve;for(let T=0,b=0;T<r.length;T+=9,b+=6){y.set(r[T+0],r[T+1],r[T+2]),v.set(r[T+3],r[T+4],r[T+5]),M.set(r[T+6],r[T+7],r[T+8]),S.set(a[b+0],a[b+1]),A.set(a[b+2],a[b+3]),I.set(a[b+4],a[b+5]),_.copy(y).add(v).add(M).divideScalar(3);let D=x(_);g(S,b+0,y,D),g(A,b+2,v,D),g(I,b+4,M,D)}}function g(y,v,M,_){_<0&&y.x===1&&(a[v]=y.x-1),M.x===0&&M.z===0&&(a[v]=_/2/Math.PI+.5)}function x(y){return Math.atan2(y.z,-y.x)}function m(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.vertices,e.indices,e.radius,e.details)}};var Rn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){He("Curve: .getPoint() not implemented.")}getPointAt(e,t){let i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],i,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)i=this.getPoint(a/e),r+=i.distanceTo(s),t.push(r),s=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let i=this.getLengths(),s=0,r=i.length,a;t?a=t:a=e*i[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=i[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,i[s]===a)return s/(r-1);let h=i[s],f=i[s+1]-h,d=(a-h)/f;return(s+d)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=t||(a.isVector2?new ve:new U);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){let i=new U,s=[],r=[],a=[],o=new U,l=new nt;for(let d=0;d<=e;d++){let p=d/e;s[d]=this.getTangentAt(p,new U)}r[0]=new U,a[0]=new U;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=c&&(c=h,i.set(1,0,0)),u<=c&&(c=u,i.set(0,1,0)),f<=c&&i.set(0,0,1),o.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let d=1;d<=e;d++){if(r[d]=r[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(s[d-1],s[d]),o.length()>Number.EPSILON){o.normalize();let p=Math.acos(ot(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(o,p))}a[d].crossVectors(s[d],r[d])}if(t===!0){let d=Math.acos(ot(r[0].dot(r[e]),-1,1));d/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(d=-d);for(let p=1;p<=e;p++)r[p].applyMatrix4(l.makeRotationAxis(s[p],d*p)),a[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Ir=class extends Rn{constructor(e=0,t=0,i=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new ve){let i=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=l-this.aX,d=c-this.aY;l=f*h-d*u+this.aX,c=f*u+d*h+this.aY}return i.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Ul=class extends Ir{constructor(e,t,i,s,r,a){super(e,t,i,i,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function qu(){let n=0,e=0,t=0,i=0;function s(r,a,o,l){n=r,e=o,t=-3*r+3*a-2*o-l,i=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let f=(a-r)/c-(o-r)/(c+h)+(o-a)/h,d=(o-a)/h-(l-a)/(h+u)+(l-o)/u;f*=h,d*=h,s(a,o,f,d)},calc:function(r){let a=r*r,o=a*r;return n+e*r+t*a+i*o}}}var vl=new U,xu=new qu,gu=new qu,yu=new qu,Fl=class extends Rn{constructor(e=[],t=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=s}getPoint(e,t=new U){let i=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(vl.subVectors(s[0],s[1]).add(s[0]),c=vl);let u=s[o%r],f=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(vl.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=vl),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(u),d),g=Math.pow(u.distanceToSquared(f),d),x=Math.pow(f.distanceToSquared(h),d);g<1e-4&&(g=1),p<1e-4&&(p=g),x<1e-4&&(x=g),xu.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,p,g,x),gu.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,p,g,x),yu.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,p,g,x)}else this.curveType==="catmullrom"&&(xu.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),gu.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),yu.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return i.set(xu.calc(l),gu.calc(l),yu.calc(l)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new U().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function vp(n,e,t,i,s){let r=(i-e)*.5,a=(s-t)*.5,o=n*n,l=n*o;return(2*t-2*i+r+a)*l+(-3*t+3*i-2*r-a)*o+r*n+t}function Qg(n,e){let t=1-n;return t*t*e}function ey(n,e){return 2*(1-n)*n*e}function ty(n,e){return n*n*e}function Aa(n,e,t,i){return Qg(n,e)+ey(n,t)+ty(n,i)}function ny(n,e){let t=1-n;return t*t*t*e}function iy(n,e){let t=1-n;return 3*t*t*n*e}function sy(n,e){return 3*(1-n)*n*n*e}function ry(n,e){return n*n*n*e}function Ca(n,e,t,i,s){return ny(n,e)+iy(n,t)+sy(n,i)+ry(n,s)}var Ya=class extends Rn{constructor(e=new ve,t=new ve,i=new ve,s=new ve){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new ve){let i=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(Ca(e,s.x,r.x,a.x,o.x),Ca(e,s.y,r.y,a.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ol=class extends Rn{constructor(e=new U,t=new U,i=new U,s=new U){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new U){let i=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(Ca(e,s.x,r.x,a.x,o.x),Ca(e,s.y,r.y,a.y,o.y),Ca(e,s.z,r.z,a.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ka=class extends Rn{constructor(e=new ve,t=new ve){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new ve){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new ve){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},zl=class extends Rn{constructor(e=new U,t=new U){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new U){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new U){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Za=class extends Rn{constructor(e=new ve,t=new ve,i=new ve){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new ve){let i=t,s=this.v0,r=this.v1,a=this.v2;return i.set(Aa(e,s.x,r.x,a.x),Aa(e,s.y,r.y,a.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Bl=class extends Rn{constructor(e=new U,t=new U,i=new U){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new U){let i=t,s=this.v0,r=this.v1,a=this.v2;return i.set(Aa(e,s.x,r.x,a.x),Aa(e,s.y,r.y,a.y),Aa(e,s.z,r.z,a.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ja=class extends Rn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new ve){let i=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return i.set(vp(o,l.x,c.x,h.x,u.x),vp(o,l.y,c.y,h.y,u.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new ve().fromArray(s))}return this}},bp=Object.freeze({__proto__:null,ArcCurve:Ul,CatmullRomCurve3:Fl,CubicBezierCurve:Ya,CubicBezierCurve3:Ol,EllipseCurve:Ir,LineCurve:Ka,LineCurve3:zl,QuadraticBezierCurve:Za,QuadraticBezierCurve3:Bl,SplineCurve:Ja}),Vl=class extends Rn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new bp[i](t,e))}return this}getPoint(e,t){let i=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=i){let a=s[r]-i,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let i=0,s=this.curves.length;i<s;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],i;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];i&&i.equals(h)||(t.push(h),i=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let s=e.curves[t];this.curves.push(new bp[s.type]().fromJSON(s))}return this}},ja=class extends Vl{constructor(e){super(),this.type="Path",this.currentPoint=new ve,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let i=new Ka(this.currentPoint.clone(),new ve(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,s){let r=new Za(this.currentPoint.clone(),new ve(e,t),new ve(i,s));return this.curves.push(r),this.currentPoint.set(i,s),this}bezierCurveTo(e,t,i,s,r,a){let o=new Ya(this.currentPoint.clone(),new ve(e,t),new ve(i,s),new ve(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),i=new Ja(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,s,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,i,s,r,a),this}absarc(e,t,i,s,r,a){return this.absellipse(e,t,i,i,s,r,a),this}ellipse(e,t,i,s,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,i,s,r,a,o,l),this}absellipse(e,t,i,s,r,a,o,l){let c=new Ir(e,t,i,s,r,a,o,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},kr=class extends ja{constructor(e){super(e),this.uuid=ei(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let i=0,s=this.holes.length;i<s;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let s=e.holes[t];this.holes.push(new ja().fromJSON(s))}return this}};function ay(n,e,t=2){let i=e&&e.length,s=i?e[0]*t:n.length,r=v0(n,0,s,t,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(i&&(r=uy(n,e,r,t)),n.length>80*t){o=n[0],l=n[1];let h=o,u=l;for(let f=t;f<s;f+=t){let d=n[f],p=n[f+1];d<o&&(o=d),p<l&&(l=p),d>h&&(h=d),p>u&&(u=p)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return Qa(r,a,t,o,l,c,0),a}function v0(n,e,t,i,s){let r;if(s===My(n,e,t,i)>0)for(let a=e;a<t;a+=i)r=_p(a/i|0,n[a],n[a+1],r);else for(let a=t-i;a>=e;a-=i)r=_p(a/i|0,n[a],n[a+1],r);return r&&Lr(r,r.next)&&(to(r),r=r.next),r}function As(n,e){if(!n)return n;e||(e=n);let t=n,i;do if(i=!1,!t.steiner&&(Lr(t,t.next)||Lt(t.prev,t,t.next)===0)){if(to(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function Qa(n,e,t,i,s,r,a){if(!n)return;!a&&r&&xy(n,i,s,r);let o=n;for(;n.prev!==n.next;){let l=n.prev,c=n.next;if(r?ly(n,i,s,r):oy(n)){e.push(l.i,n.i,c.i),to(n),n=c.next,o=c.next;continue}if(n=c,n===o){a?a===1?(n=cy(As(n),e),Qa(n,e,t,i,s,r,2)):a===2&&hy(n,e,t,i,s,r):Qa(As(n),e,t,i,s,r,1);break}}}function oy(n){let e=n.prev,t=n,i=n.next;if(Lt(e,t,i)>=0)return!1;let s=e.x,r=t.x,a=i.x,o=e.y,l=t.y,c=i.y,h=Math.min(s,r,a),u=Math.min(o,l,c),f=Math.max(s,r,a),d=Math.max(o,l,c),p=i.next;for(;p!==e;){if(p.x>=h&&p.x<=f&&p.y>=u&&p.y<=d&&wa(s,o,r,l,a,c,p.x,p.y)&&Lt(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function ly(n,e,t,i){let s=n.prev,r=n,a=n.next;if(Lt(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,h=s.y,u=r.y,f=a.y,d=Math.min(o,l,c),p=Math.min(h,u,f),g=Math.max(o,l,c),x=Math.max(h,u,f),m=Eu(d,p,e,t,i),y=Eu(g,x,e,t,i),v=n.prevZ,M=n.nextZ;for(;v&&v.z>=m&&M&&M.z<=y;){if(v.x>=d&&v.x<=g&&v.y>=p&&v.y<=x&&v!==s&&v!==a&&wa(o,h,l,u,c,f,v.x,v.y)&&Lt(v.prev,v,v.next)>=0||(v=v.prevZ,M.x>=d&&M.x<=g&&M.y>=p&&M.y<=x&&M!==s&&M!==a&&wa(o,h,l,u,c,f,M.x,M.y)&&Lt(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;v&&v.z>=m;){if(v.x>=d&&v.x<=g&&v.y>=p&&v.y<=x&&v!==s&&v!==a&&wa(o,h,l,u,c,f,v.x,v.y)&&Lt(v.prev,v,v.next)>=0)return!1;v=v.prevZ}for(;M&&M.z<=y;){if(M.x>=d&&M.x<=g&&M.y>=p&&M.y<=x&&M!==s&&M!==a&&wa(o,h,l,u,c,f,M.x,M.y)&&Lt(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function cy(n,e){let t=n;do{let i=t.prev,s=t.next.next;!Lr(i,s)&&_0(i,t,t.next,s)&&eo(i,s)&&eo(s,i)&&(e.push(i.i,t.i,s.i),to(t),to(t.next),t=n=s),t=t.next}while(t!==n);return As(t)}function hy(n,e,t,i,s,r){let a=n;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&vy(a,o)){let l=M0(a,o);a=As(a,a.next),l=As(l,l.next),Qa(a,e,t,i,s,r,0),Qa(l,e,t,i,s,r,0);return}o=o.next}a=a.next}while(a!==n)}function uy(n,e,t,i){let s=[];for(let r=0,a=e.length;r<a;r++){let o=e[r]*i,l=r<a-1?e[r+1]*i:n.length,c=v0(n,o,l,i,!1);c===c.next&&(c.steiner=!0),s.push(yy(c))}s.sort(dy);for(let r=0;r<s.length;r++)t=fy(s[r],t);return t}function dy(n,e){let t=n.x-e.x;if(t===0&&(t=n.y-e.y,t===0)){let i=(n.next.y-n.y)/(n.next.x-n.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=i-s}return t}function fy(n,e){let t=py(n,e);if(!t)return e;let i=M0(t,n);return As(i,i.next),As(t,t.next)}function py(n,e){let t=e,i=n.x,s=n.y,r=-1/0,a;if(Lr(n,t))return t;do{if(Lr(n,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let u=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=i&&u>r&&(r=u,a=t.x<t.next.x?t:t.next,u===i))return a}t=t.next}while(t!==e);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;t=a;do{if(i>=t.x&&t.x>=l&&i!==t.x&&b0(s<c?i:r,s,l,c,s<c?r:i,s,t.x,t.y)){let u=Math.abs(s-t.y)/(i-t.x);eo(t,n)&&(u<h||u===h&&(t.x>a.x||t.x===a.x&&my(a,t)))&&(a=t,h=u)}t=t.next}while(t!==o);return a}function my(n,e){return Lt(n.prev,n,e.prev)<0&&Lt(e.next,n,n.next)<0}function xy(n,e,t,i){let s=n;do s.z===0&&(s.z=Eu(s.x,s.y,e,t,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,gy(s)}function gy(n){let e,t=1;do{let i=n,s;n=null;let r=null;for(e=0;i;){e++;let a=i,o=0;for(let c=0;c<t&&(o++,a=a.nextZ,!!a);c++);let l=t;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||i.z<=a.z)?(s=i,i=i.nextZ,o--):(s=a,a=a.nextZ,l--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;i=a}r.nextZ=null,t*=2}while(e>1);return n}function Eu(n,e,t,i,s){return n=(n-t)*s|0,e=(e-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,n|e<<1}function yy(n){let e=n,t=n;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==n);return t}function b0(n,e,t,i,s,r,a,o){return(s-a)*(e-o)>=(n-a)*(r-o)&&(n-a)*(i-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(s-a)*(i-o)}function wa(n,e,t,i,s,r,a,o){return!(n===a&&e===o)&&b0(n,e,t,i,s,r,a,o)}function vy(n,e){return n.next.i!==e.i&&n.prev.i!==e.i&&!by(n,e)&&(eo(n,e)&&eo(e,n)&&_y(n,e)&&(Lt(n.prev,n,e.prev)||Lt(n,e.prev,e))||Lr(n,e)&&Lt(n.prev,n,n.next)>0&&Lt(e.prev,e,e.next)>0)}function Lt(n,e,t){return(e.y-n.y)*(t.x-e.x)-(e.x-n.x)*(t.y-e.y)}function Lr(n,e){return n.x===e.x&&n.y===e.y}function _0(n,e,t,i){let s=_l(Lt(n,e,t)),r=_l(Lt(n,e,i)),a=_l(Lt(t,i,n)),o=_l(Lt(t,i,e));return!!(s!==r&&a!==o||s===0&&bl(n,t,e)||r===0&&bl(n,i,e)||a===0&&bl(t,n,i)||o===0&&bl(t,e,i))}function bl(n,e,t){return e.x<=Math.max(n.x,t.x)&&e.x>=Math.min(n.x,t.x)&&e.y<=Math.max(n.y,t.y)&&e.y>=Math.min(n.y,t.y)}function _l(n){return n>0?1:n<0?-1:0}function by(n,e){let t=n;do{if(t.i!==n.i&&t.next.i!==n.i&&t.i!==e.i&&t.next.i!==e.i&&_0(t,t.next,n,e))return!0;t=t.next}while(t!==n);return!1}function eo(n,e){return Lt(n.prev,n,n.next)<0?Lt(n,e,n.next)>=0&&Lt(n,n.prev,e)>=0:Lt(n,e,n.prev)<0||Lt(n,n.next,e)<0}function _y(n,e){let t=n,i=!1,s=(n.x+e.x)/2,r=(n.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==n);return i}function M0(n,e){let t=Au(n.i,n.x,n.y),i=Au(e.i,e.x,e.y),s=n.next,r=e.prev;return n.next=e,e.prev=n,t.next=s,s.prev=t,i.next=t,t.prev=i,r.next=i,i.prev=r,i}function _p(n,e,t,i){let s=Au(n,e,t);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function to(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function Au(n,e,t){return{i:n,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function My(n,e,t,i){let s=0;for(let r=e,a=t-i;r<t;r+=i)s+=(n[a]-n[r])*(n[r+1]+n[a+1]),a=r;return s}var Cu=class{static triangulate(e,t,i=2){return ay(e,t,i)}},gr=class n{static area(e){let t=e.length,i=0;for(let s=t-1,r=0;r<t;s=r++)i+=e[s].x*e[r].y-e[r].x*e[s].y;return i*.5}static isClockWise(e){return n.area(e)<0}static triangulateShape(e,t){let i=[],s=[],r=[];Mp(e),Sp(i,e);let a=e.length;t.forEach(Mp);for(let l=0;l<t.length;l++)s.push(a),a+=t[l].length,Sp(i,t[l]);let o=Cu.triangulate(i,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function Mp(n){let e=n.length;e>2&&n[e-1].equals(n[0])&&n.pop()}function Sp(n,e){for(let t=0;t<e.length;t++)n.push(e[t].x),n.push(e[t].y)}var no=class n extends Nl{constructor(e=1,t=0){let i=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(i,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new n(e.radius,e.detail)}},ii=class n extends Dt{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(i),l=Math.floor(s),c=o+1,h=l+1,u=e/o,f=t/l,d=[],p=[],g=[],x=[];for(let m=0;m<h;m++){let y=m*f-a;for(let v=0;v<c;v++){let M=v*u-r;p.push(M,-y,0),g.push(0,0,1),x.push(v/o),x.push(1-m/l)}}for(let m=0;m<l;m++)for(let y=0;y<o;y++){let v=y+c*m,M=y+c*(m+1),_=y+1+c*(m+1),S=y+1+c*m;d.push(v,M,S),d.push(M,_,S)}this.setIndex(d),this.setAttribute("position",new lt(p,3)),this.setAttribute("normal",new lt(g,3)),this.setAttribute("uv",new lt(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}},Cs=class n extends Dt{constructor(e=.5,t=1,i=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:a},i=Math.max(3,i),s=Math.max(1,s);let o=[],l=[],c=[],h=[],u=e,f=(t-e)/s,d=new U,p=new ve;for(let g=0;g<=s;g++){for(let x=0;x<=i;x++){let m=r+x/i*a;d.x=u*Math.cos(m),d.y=u*Math.sin(m),l.push(d.x,d.y,d.z),c.push(0,0,1),p.x=(d.x/t+1)/2,p.y=(d.y/t+1)/2,h.push(p.x,p.y)}u+=f}for(let g=0;g<s;g++){let x=g*(i+1);for(let m=0;m<i;m++){let y=m+x,v=y,M=y+i+1,_=y+i+2,S=y+1;o.push(v,M,S),o.push(M,_,S)}}this.setIndex(o),this.setAttribute("position",new lt(l,3)),this.setAttribute("normal",new lt(c,3)),this.setAttribute("uv",new lt(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}},io=class n extends Dt{constructor(e=new kr([new ve(0,.5),new ve(-.5,-.5),new ve(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let i=[],s=[],r=[],a=[],o=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let h=0;h<e.length;h++)c(e[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(i),this.setAttribute("position",new lt(s,3)),this.setAttribute("normal",new lt(r,3)),this.setAttribute("uv",new lt(a,2));function c(h){let u=s.length/3,f=h.extractPoints(t),d=f.shape,p=f.holes;gr.isClockWise(d)===!1&&(d=d.reverse());for(let x=0,m=p.length;x<m;x++){let y=p[x];gr.isClockWise(y)===!0&&(p[x]=y.reverse())}let g=gr.triangulateShape(d,p);for(let x=0,m=p.length;x<m;x++){let y=p[x];d=d.concat(y)}for(let x=0,m=d.length;x<m;x++){let y=d[x];s.push(y.x,y.y,0),r.push(0,0,1),a.push(y.x,y.y)}for(let x=0,m=g.length;x<m;x++){let y=g[x],v=y[0]+u,M=y[1]+u,_=y[2]+u;i.push(v,M,_),l+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return Sy(t,e)}static fromJSON(e,t){let i=[];for(let s=0,r=e.shapes.length;s<r;s++){let a=t[e.shapes[s]];i.push(a)}return new n(i,e.curveSegments)}};function Sy(n,e){if(e.shapes=[],Array.isArray(n))for(let t=0,i=n.length;t<i;t++){let s=n[t];e.shapes.push(s.uuid)}else e.shapes.push(n.uuid);return e}var Hn=class n extends Dt{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new U,f=new U,d=[],p=[],g=[],x=[];for(let m=0;m<=i;m++){let y=[],v=m/i,M=0;m===0&&a===0?M=.5/t:m===i&&l===Math.PI&&(M=-.5/t);for(let _=0;_<=t;_++){let S=_/t;u.x=-e*Math.cos(s+S*r)*Math.sin(a+v*o),u.y=e*Math.cos(a+v*o),u.z=e*Math.sin(s+S*r)*Math.sin(a+v*o),p.push(u.x,u.y,u.z),f.copy(u).normalize(),g.push(f.x,f.y,f.z),x.push(S+M,1-v),y.push(c++)}h.push(y)}for(let m=0;m<i;m++)for(let y=0;y<t;y++){let v=h[m][y+1],M=h[m][y],_=h[m+1][y],S=h[m+1][y+1];(m!==0||a>0)&&d.push(v,M,S),(m!==i-1||l<Math.PI)&&d.push(M,_,S)}this.setIndex(d),this.setAttribute("position",new lt(p,3)),this.setAttribute("normal",new lt(g,3)),this.setAttribute("uv",new lt(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var so=class n extends Dt{constructor(e=1,t=.4,i=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:s,arc:r},i=Math.floor(i),s=Math.floor(s);let a=[],o=[],l=[],c=[],h=new U,u=new U,f=new U;for(let d=0;d<=i;d++)for(let p=0;p<=s;p++){let g=p/s*r,x=d/i*Math.PI*2;u.x=(e+t*Math.cos(x))*Math.cos(g),u.y=(e+t*Math.cos(x))*Math.sin(g),u.z=t*Math.sin(x),o.push(u.x,u.y,u.z),h.x=e*Math.cos(g),h.y=e*Math.sin(g),f.subVectors(u,h).normalize(),l.push(f.x,f.y,f.z),c.push(p/s),c.push(d/i)}for(let d=1;d<=i;d++)for(let p=1;p<=s;p++){let g=(s+1)*d+p-1,x=(s+1)*(d-1)+p-1,m=(s+1)*(d-1)+p,y=(s+1)*d+p;a.push(g,x,y),a.push(x,m,y)}this.setIndex(a),this.setAttribute("position",new lt(o,3)),this.setAttribute("normal",new lt(l,3)),this.setAttribute("uv",new lt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var Gn=class extends ni{constructor(e){super(),this.isMeshToonMaterial=!0,this.defines={TOON:""},this.type="MeshToonMaterial",this.color=new Ie(16777215),this.map=null,this.gradientMap=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ie(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Xc,this.normalScale=new ve(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.gradientMap=e.gradientMap,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.alphaMap=e.alphaMap,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var ro=class extends ni{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ie(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ie(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Xc,this.normalScale=new ve(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new yn,this.combine=oc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Hl=class extends ni{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=s0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Gl=class extends ni{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Ml(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function wy(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}var Rs=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=t[++i],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=t[--i-1],e>=r)break e}a=i,i=0;break t}break n}for(;i<a;){let o=i+a>>>1;e<t[o]?a=o:i=o+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=i[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Wl=class extends Rs{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:_u,endingEnd:_u}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Mu:r=e,o=2*t-i;break;case Su:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Mu:a=e,l=2*i-t;break;case Su:a=1,l=i+s[1]-s[0];break;default:a=e-1,l=t}let c=(i-t)*.5,h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,p=(i-t)/(s-t),g=p*p,x=g*p,m=-f*x+2*f*g-f*p,y=(1+f)*x+(-1.5-2*f)*g+(-.5+f)*p+1,v=(-1-d)*x+(1.5+d)*g+.5*p,M=d*x-d*g;for(let _=0;_!==o;++_)r[_]=m*a[h+_]+y*a[c+_]+v*a[l+_]+M*a[u+_];return r}},$l=class extends Rs{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(i-t)/(s-t),u=1-h;for(let f=0;f!==o;++f)r[f]=a[c+f]*u+a[l+f]*h;return r}},Xl=class extends Rs{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Pn=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Ml(t,this.TimeBufferType),this.values=Ml(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:Ml(e.times,Array),values:Ml(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s)}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Xl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new $l(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Wl(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Ra:t=this.InterpolantFactoryMethodDiscrete;break;case Cl:t=this.InterpolantFactoryMethodLinear;break;case Sl:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return He("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ra;case this.InterpolantFactoryMethodLinear:return Cl;case this.InterpolantFactoryMethodSmooth:return Sl}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e}return this}trim(e,t){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<e;)++r;for(;a!==-1&&i[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(at("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(at("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){at("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){at("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&wy(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){at("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Sl,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(s)l=!0;else{let u=o*i,f=u-i,d=u+i;for(let p=0;p!==i;++p){let g=t[u+p];if(g!==t[f+p]||g!==t[d+p]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let u=o*i,f=a*i;for(let d=0;d!==i;++d)t[f+d]=t[u+d]}++a}}if(r>0){e[a]=e[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};Pn.prototype.ValueTypeName="";Pn.prototype.TimeBufferType=Float32Array;Pn.prototype.ValueBufferType=Float32Array;Pn.prototype.DefaultInterpolation=Cl;var ss=class extends Pn{constructor(e,t,i){super(e,t,i)}};ss.prototype.ValueTypeName="bool";ss.prototype.ValueBufferType=Array;ss.prototype.DefaultInterpolation=Ra;ss.prototype.InterpolantFactoryMethodLinear=void 0;ss.prototype.InterpolantFactoryMethodSmooth=void 0;var ql=class extends Pn{constructor(e,t,i,s){super(e,t,i,s)}};ql.prototype.ValueTypeName="color";var Yl=class extends Pn{constructor(e,t,i,s){super(e,t,i,s)}};Yl.prototype.ValueTypeName="number";var Kl=class extends Rs{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-t)/(s-t),c=e*o;for(let h=c+o;c!==h;c+=4)gn.slerpFlat(r,0,a,c-o,a,c,l);return r}},ao=class extends Pn{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new Kl(this.times,this.values,this.getValueSize(),e)}};ao.prototype.ValueTypeName="quaternion";ao.prototype.InterpolantFactoryMethodSmooth=void 0;var rs=class extends Pn{constructor(e,t,i){super(e,t,i)}};rs.prototype.ValueTypeName="string";rs.prototype.ValueBufferType=Array;rs.prototype.DefaultInterpolation=Ra;rs.prototype.InterpolantFactoryMethodLinear=void 0;rs.prototype.InterpolantFactoryMethodSmooth=void 0;var Zl=class extends Pn{constructor(e,t,i,s){super(e,t,i,s)}};Zl.prototype.ValueTypeName="vector";var Jl=class{constructor(e,t,i){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let d=c[u],p=c[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},S0=new Jl,jl=class{constructor(e){this.manager=e!==void 0?e:S0,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};jl.DEFAULT_MATERIAL_NAME="__DEFAULT";var oo=class extends Vt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ie(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},lo=class extends oo{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Vt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ie(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},vu=new nt,wp=new U,Tp=new U,Ru=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ve(512,512),this.mapType=ai,this.map=null,this.mapPass=null,this.matrix=new nt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Rr,this._frameExtents=new ve(1,1),this._viewportCount=1,this._viewports=[new Tt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,i=this.matrix;wp.setFromMatrixPosition(e.matrixWorld),t.position.copy(wp),Tp.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Tp),t.updateMatrixWorld(),vu.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(vu,t.coordinateSystem,t.reversedDepth),t.reversedDepth?i.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(vu)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var co=class extends Fa{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,a=i+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Pu=class extends Ru{constructor(){super(new co(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ho=class extends oo{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Vt.DEFAULT_UP),this.updateMatrix(),this.target=new Vt,this.shadow=new Pu}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var Ql=class extends sn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var Yu="\\[\\]\\.:\\/",Ty=new RegExp("["+Yu+"]","g"),Ku="[^"+Yu+"]",Ey="[^"+Yu.replace("\\.","")+"]",Ay=/((?:WC+[\/:])*)/.source.replace("WC",Ku),Cy=/(WCOD+)?/.source.replace("WCOD",Ey),Ry=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Ku),Py=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Ku),Iy=new RegExp("^"+Ay+Cy+Ry+Py+"$"),ky=["material","materials","bones","map"],Iu=class{constructor(e,t,i){let s=i||Rt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},Rt=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Ty,"")}static parseTrackName(e){let t=Iy.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);ky.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=i(o.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){He("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){at("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){at("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){at("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){at("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){at("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){at("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){at("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=t.nodeName;at("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){at("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){at("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Rt.Composite=Iu;Rt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Rt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Rt.prototype.GetterByBindingType=[Rt.prototype._getValue_direct,Rt.prototype._getValue_array,Rt.prototype._getValue_arrayElement,Rt.prototype._getValue_toArray];Rt.prototype.SetterByBindingTypeAndVersioning=[[Rt.prototype._setValue_direct,Rt.prototype._setValue_direct_setNeedsUpdate,Rt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Rt.prototype._setValue_array,Rt.prototype._setValue_array_setNeedsUpdate,Rt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Rt.prototype._setValue_arrayElement,Rt.prototype._setValue_arrayElement_setNeedsUpdate,Rt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Rt.prototype._setValue_fromArray,Rt.prototype._setValue_fromArray_setNeedsUpdate,Rt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var SS=new Float32Array(1);function Zu(n,e,t,i){let s=Ly(i);switch(t){case Bu:return n*e;case Ls:return n*e/s.components*s.byteLength;case pc:return n*e/s.components*s.byteLength;case mc:return n*e*2/s.components*s.byteLength;case xc:return n*e*2/s.components*s.byteLength;case Vu:return n*e*3/s.components*s.byteLength;case In:return n*e*4/s.components*s.byteLength;case gc:return n*e*4/s.components*s.byteLength;case mo:case xo:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case go:case yo:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case vc:case _c:return Math.max(n,16)*Math.max(e,8)/4;case yc:case bc:return Math.max(n,8)*Math.max(e,8)/2;case Mc:case Sc:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case wc:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Tc:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Ec:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case Ac:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case Cc:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case Rc:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case Pc:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Ic:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case kc:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case Lc:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Dc:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Nc:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case Uc:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case Fc:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Oc:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case zc:case Bc:case Vc:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Hc:case Gc:return Math.ceil(n/4)*Math.ceil(e/4)*8;case Wc:case $c:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Ly(n){switch(n){case ai:case Uu:return{byteLength:1,components:1};case Dr:case Fu:case ks:return{byteLength:2,components:1};case dc:case fc:return{byteLength:2,components:4};case os:case uc:case Wn:return{byteLength:4,components:1};case Ou:case zu:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"181"}}));typeof window<"u"&&(window.__THREE__?He("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="181");function X0(){let n=null,e=!1,t=null,i=null;function s(r,a){t(r,a),i=n.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function Oy(n){let e=new WeakMap;function t(o,l){let c=o.array,h=o.usage,u=c.byteLength,f=n.createBuffer();n.bindBuffer(l,f),n.bufferData(l,c,h),o.onUploadCallback();let d;if(c instanceof Float32Array)d=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=n.HALF_FLOAT:d=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=n.SHORT;else if(c instanceof Uint32Array)d=n.UNSIGNED_INT;else if(c instanceof Int32Array)d=n.INT;else if(c instanceof Int8Array)d=n.BYTE;else if(c instanceof Uint8Array)d=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function i(o,l,c){let h=l.array,u=l.updateRanges;if(n.bindBuffer(c,o),u.length===0)n.bufferSubData(c,0,h);else{u.sort((d,p)=>d.start-p.start);let f=0;for(let d=1;d<u.length;d++){let p=u[f],g=u[d];g.start<=p.start+p.count+1?p.count=Math.max(p.count,g.start+g.count-p.start):(++f,u[f]=g)}u.length=f+1;for(let d=0,p=u.length;d<p;d++){let g=u[d];n.bufferSubData(c,g.start*h.BYTES_PER_ELEMENT,h,g.start,g.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(n.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var zy=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,By=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Vy=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Hy=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Gy=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Wy=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,$y=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Xy=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,qy=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Yy=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Ky=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Zy=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Jy=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,jy=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Qy=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,ev=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,tv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,nv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,iv=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,sv=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,rv=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,av=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,ov=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,lv=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,cv=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,hv=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,uv=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,dv=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,fv=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,pv=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,mv="gl_FragColor = linearToOutputTexel( gl_FragColor );",xv=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,gv=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,yv=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,vv=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,bv=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,_v=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Mv=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Sv=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,wv=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Tv=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Ev=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Av=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Cv=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Rv=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Pv=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Iv=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,kv=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Lv=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Dv=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Nv=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Uv=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Fv=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 uv = vec2( roughness, dotNV );
	return texture2D( dfgLUT, uv ).rg;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
vec3 BRDF_GGX_Multiscatter( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 singleScatter = BRDF_GGX( lightDir, viewDir, normal, material );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 dfgV = DFGApprox( vec3(0.0, 0.0, 1.0), vec3(sqrt(1.0 - dotNV * dotNV), 0.0, dotNV), material.roughness );
	vec2 dfgL = DFGApprox( vec3(0.0, 0.0, 1.0), vec3(sqrt(1.0 - dotNL * dotNL), 0.0, dotNL), material.roughness );
	vec3 FssEss_V = material.specularColor * dfgV.x + material.specularF90 * dfgV.y;
	vec3 FssEss_L = material.specularColor * dfgL.x + material.specularF90 * dfgL.y;
	float Ess_V = dfgV.x + dfgV.y;
	float Ess_L = dfgL.x + dfgL.y;
	float Ems_V = 1.0 - Ess_V;
	float Ems_L = 1.0 - Ess_L;
	vec3 Favg = material.specularColor + ( 1.0 - material.specularColor ) * 0.047619;
	vec3 Fms = FssEss_V * FssEss_L * Favg / ( 1.0 - Ems_V * Ems_L * Favg * Favg + EPSILON );
	float compensationFactor = Ems_V * Ems_L;
	vec3 multiScatter = Fms * compensationFactor;
	return singleScatter + multiScatter;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Ov=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,zv=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Bv=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Vv=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Hv=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Gv=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Wv=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,$v=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Xv=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,qv=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Yv=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Kv=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Zv=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Jv=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,jv=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Qv=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,eb=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,tb=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,nb=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,ib=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,sb=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,rb=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ab=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,ob=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,lb=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,cb=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,hb=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,ub=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,db=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,fb=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,pb=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,mb=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,xb=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,gb=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,yb=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,vb=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,bb=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,_b=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Mb=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Sb=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,wb=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Tb=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Eb=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Ab=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Cb=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Rb=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Pb=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Ib=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,kb=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Lb=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Db=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Nb=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Ub=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Fb=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Ob=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,zb=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Bb=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Vb=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Hb=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Gb=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Wb=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,$b=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Xb=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,qb=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Yb=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Kb=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Zb=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Jb=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,jb=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Qb=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,e_=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,t_=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,n_=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,i_=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,s_=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,r_=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,a_=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,o_=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,l_=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,c_=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,h_=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,u_=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,d_=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,f_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,p_=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,m_=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,x_=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,g_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,st={alphahash_fragment:zy,alphahash_pars_fragment:By,alphamap_fragment:Vy,alphamap_pars_fragment:Hy,alphatest_fragment:Gy,alphatest_pars_fragment:Wy,aomap_fragment:$y,aomap_pars_fragment:Xy,batching_pars_vertex:qy,batching_vertex:Yy,begin_vertex:Ky,beginnormal_vertex:Zy,bsdfs:Jy,iridescence_fragment:jy,bumpmap_pars_fragment:Qy,clipping_planes_fragment:ev,clipping_planes_pars_fragment:tv,clipping_planes_pars_vertex:nv,clipping_planes_vertex:iv,color_fragment:sv,color_pars_fragment:rv,color_pars_vertex:av,color_vertex:ov,common:lv,cube_uv_reflection_fragment:cv,defaultnormal_vertex:hv,displacementmap_pars_vertex:uv,displacementmap_vertex:dv,emissivemap_fragment:fv,emissivemap_pars_fragment:pv,colorspace_fragment:mv,colorspace_pars_fragment:xv,envmap_fragment:gv,envmap_common_pars_fragment:yv,envmap_pars_fragment:vv,envmap_pars_vertex:bv,envmap_physical_pars_fragment:Iv,envmap_vertex:_v,fog_vertex:Mv,fog_pars_vertex:Sv,fog_fragment:wv,fog_pars_fragment:Tv,gradientmap_pars_fragment:Ev,lightmap_pars_fragment:Av,lights_lambert_fragment:Cv,lights_lambert_pars_fragment:Rv,lights_pars_begin:Pv,lights_toon_fragment:kv,lights_toon_pars_fragment:Lv,lights_phong_fragment:Dv,lights_phong_pars_fragment:Nv,lights_physical_fragment:Uv,lights_physical_pars_fragment:Fv,lights_fragment_begin:Ov,lights_fragment_maps:zv,lights_fragment_end:Bv,logdepthbuf_fragment:Vv,logdepthbuf_pars_fragment:Hv,logdepthbuf_pars_vertex:Gv,logdepthbuf_vertex:Wv,map_fragment:$v,map_pars_fragment:Xv,map_particle_fragment:qv,map_particle_pars_fragment:Yv,metalnessmap_fragment:Kv,metalnessmap_pars_fragment:Zv,morphinstance_vertex:Jv,morphcolor_vertex:jv,morphnormal_vertex:Qv,morphtarget_pars_vertex:eb,morphtarget_vertex:tb,normal_fragment_begin:nb,normal_fragment_maps:ib,normal_pars_fragment:sb,normal_pars_vertex:rb,normal_vertex:ab,normalmap_pars_fragment:ob,clearcoat_normal_fragment_begin:lb,clearcoat_normal_fragment_maps:cb,clearcoat_pars_fragment:hb,iridescence_pars_fragment:ub,opaque_fragment:db,packing:fb,premultiplied_alpha_fragment:pb,project_vertex:mb,dithering_fragment:xb,dithering_pars_fragment:gb,roughnessmap_fragment:yb,roughnessmap_pars_fragment:vb,shadowmap_pars_fragment:bb,shadowmap_pars_vertex:_b,shadowmap_vertex:Mb,shadowmask_pars_fragment:Sb,skinbase_vertex:wb,skinning_pars_vertex:Tb,skinning_vertex:Eb,skinnormal_vertex:Ab,specularmap_fragment:Cb,specularmap_pars_fragment:Rb,tonemapping_fragment:Pb,tonemapping_pars_fragment:Ib,transmission_fragment:kb,transmission_pars_fragment:Lb,uv_pars_fragment:Db,uv_pars_vertex:Nb,uv_vertex:Ub,worldpos_vertex:Fb,background_vert:Ob,background_frag:zb,backgroundCube_vert:Bb,backgroundCube_frag:Vb,cube_vert:Hb,cube_frag:Gb,depth_vert:Wb,depth_frag:$b,distanceRGBA_vert:Xb,distanceRGBA_frag:qb,equirect_vert:Yb,equirect_frag:Kb,linedashed_vert:Zb,linedashed_frag:Jb,meshbasic_vert:jb,meshbasic_frag:Qb,meshlambert_vert:e_,meshlambert_frag:t_,meshmatcap_vert:n_,meshmatcap_frag:i_,meshnormal_vert:s_,meshnormal_frag:r_,meshphong_vert:a_,meshphong_frag:o_,meshphysical_vert:l_,meshphysical_frag:c_,meshtoon_vert:h_,meshtoon_frag:u_,points_vert:d_,points_frag:f_,shadow_vert:p_,shadow_frag:m_,sprite_vert:x_,sprite_frag:g_},xe={common:{diffuse:{value:new Ie(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new tt},alphaMap:{value:null},alphaMapTransform:{value:new tt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new tt}},envmap:{envMap:{value:null},envMapRotation:{value:new tt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new tt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new tt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new tt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new tt},normalScale:{value:new ve(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new tt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new tt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new tt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new tt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ie(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ie(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new tt},alphaTest:{value:0},uvTransform:{value:new tt}},sprite:{diffuse:{value:new Ie(16777215)},opacity:{value:1},center:{value:new ve(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new tt},alphaMap:{value:null},alphaMapTransform:{value:new tt},alphaTest:{value:0}}},_i={basic:{uniforms:rn([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.fog]),vertexShader:st.meshbasic_vert,fragmentShader:st.meshbasic_frag},lambert:{uniforms:rn([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,xe.lights,{emissive:{value:new Ie(0)}}]),vertexShader:st.meshlambert_vert,fragmentShader:st.meshlambert_frag},phong:{uniforms:rn([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,xe.lights,{emissive:{value:new Ie(0)},specular:{value:new Ie(1118481)},shininess:{value:30}}]),vertexShader:st.meshphong_vert,fragmentShader:st.meshphong_frag},standard:{uniforms:rn([xe.common,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.roughnessmap,xe.metalnessmap,xe.fog,xe.lights,{emissive:{value:new Ie(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:st.meshphysical_vert,fragmentShader:st.meshphysical_frag},toon:{uniforms:rn([xe.common,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.gradientmap,xe.fog,xe.lights,{emissive:{value:new Ie(0)}}]),vertexShader:st.meshtoon_vert,fragmentShader:st.meshtoon_frag},matcap:{uniforms:rn([xe.common,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,{matcap:{value:null}}]),vertexShader:st.meshmatcap_vert,fragmentShader:st.meshmatcap_frag},points:{uniforms:rn([xe.points,xe.fog]),vertexShader:st.points_vert,fragmentShader:st.points_frag},dashed:{uniforms:rn([xe.common,xe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:st.linedashed_vert,fragmentShader:st.linedashed_frag},depth:{uniforms:rn([xe.common,xe.displacementmap]),vertexShader:st.depth_vert,fragmentShader:st.depth_frag},normal:{uniforms:rn([xe.common,xe.bumpmap,xe.normalmap,xe.displacementmap,{opacity:{value:1}}]),vertexShader:st.meshnormal_vert,fragmentShader:st.meshnormal_frag},sprite:{uniforms:rn([xe.sprite,xe.fog]),vertexShader:st.sprite_vert,fragmentShader:st.sprite_frag},background:{uniforms:{uvTransform:{value:new tt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:st.background_vert,fragmentShader:st.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new tt}},vertexShader:st.backgroundCube_vert,fragmentShader:st.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:st.cube_vert,fragmentShader:st.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:st.equirect_vert,fragmentShader:st.equirect_frag},distanceRGBA:{uniforms:rn([xe.common,xe.displacementmap,{referencePosition:{value:new U},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:st.distanceRGBA_vert,fragmentShader:st.distanceRGBA_frag},shadow:{uniforms:rn([xe.lights,xe.fog,{color:{value:new Ie(0)},opacity:{value:1}}]),vertexShader:st.shadow_vert,fragmentShader:st.shadow_frag}};_i.physical={uniforms:rn([_i.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new tt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new tt},clearcoatNormalScale:{value:new ve(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new tt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new tt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new tt},sheen:{value:0},sheenColor:{value:new Ie(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new tt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new tt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new tt},transmissionSamplerSize:{value:new ve},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new tt},attenuationDistance:{value:0},attenuationColor:{value:new Ie(0)},specularColor:{value:new Ie(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new tt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new tt},anisotropyVector:{value:new ve},anisotropyMap:{value:null},anisotropyMapTransform:{value:new tt}}]),vertexShader:st.meshphysical_vert,fragmentShader:st.meshphysical_frag};var qc={r:0,b:0,g:0},Ns=new yn,y_=new nt;function v_(n,e,t,i,s,r,a){let o=new Ie(0),l=r===!0?0:1,c,h,u=null,f=0,d=null;function p(v){let M=v.isScene===!0?v.background:null;return M&&M.isTexture&&(M=(v.backgroundBlurriness>0?t:e).get(M)),M}function g(v){let M=!1,_=p(v);_===null?m(o,l):_&&_.isColor&&(m(_,1),M=!0);let S=n.xr.getEnvironmentBlendMode();S==="additive"?i.buffers.color.setClear(0,0,0,1,a):S==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||M)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function x(v,M){let _=p(M);_&&(_.isCubeTexture||_.mapping===fo)?(h===void 0&&(h=new $e(new zn(1,1,1),new Bn({name:"BackgroundCubeMaterial",uniforms:Ds(_i.backgroundCube.uniforms),vertexShader:_i.backgroundCube.vertexShader,fragmentShader:_i.backgroundCube.fragmentShader,side:Yt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(S,A,I){this.matrixWorld.copyPosition(I.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),Ns.copy(M.backgroundRotation),Ns.x*=-1,Ns.y*=-1,Ns.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(Ns.y*=-1,Ns.z*=-1),h.material.uniforms.envMap.value=_,h.material.uniforms.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(y_.makeRotationFromEuler(Ns)),h.material.toneMapped=dt.getTransfer(_.colorSpace)!==vt,(u!==_||f!==_.version||d!==n.toneMapping)&&(h.material.needsUpdate=!0,u=_,f=_.version,d=n.toneMapping),h.layers.enableAll(),v.unshift(h,h.geometry,h.material,0,0,null)):_&&_.isTexture&&(c===void 0&&(c=new $e(new ii(2,2),new Bn({name:"BackgroundMaterial",uniforms:Ds(_i.background.uniforms),vertexShader:_i.background.vertexShader,fragmentShader:_i.background.fragmentShader,side:Ui,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=_,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.toneMapped=dt.getTransfer(_.colorSpace)!==vt,_.matrixAutoUpdate===!0&&_.updateMatrix(),c.material.uniforms.uvTransform.value.copy(_.matrix),(u!==_||f!==_.version||d!==n.toneMapping)&&(c.material.needsUpdate=!0,u=_,f=_.version,d=n.toneMapping),c.layers.enableAll(),v.unshift(c,c.geometry,c.material,0,0,null))}function m(v,M){v.getRGB(qc,Xu(n)),i.buffers.color.setClear(qc.r,qc.g,qc.b,M,a)}function y(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(v,M=1){o.set(v),l=M,m(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(v){l=v,m(o,l)},render:g,addToRenderList:x,dispose:y}}function b_(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=f(null),r=s,a=!1;function o(b,D,z,O,$){let Y=!1,Q=u(O,z,D);r!==Q&&(r=Q,c(r.object)),Y=d(b,O,z,$),Y&&p(b,O,z,$),$!==null&&e.update($,n.ELEMENT_ARRAY_BUFFER),(Y||a)&&(a=!1,M(b,D,z,O),$!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get($).buffer))}function l(){return n.createVertexArray()}function c(b){return n.bindVertexArray(b)}function h(b){return n.deleteVertexArray(b)}function u(b,D,z){let O=z.wireframe===!0,$=i[b.id];$===void 0&&($={},i[b.id]=$);let Y=$[D.id];Y===void 0&&(Y={},$[D.id]=Y);let Q=Y[O];return Q===void 0&&(Q=f(l()),Y[O]=Q),Q}function f(b){let D=[],z=[],O=[];for(let $=0;$<t;$++)D[$]=0,z[$]=0,O[$]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:D,enabledAttributes:z,attributeDivisors:O,object:b,attributes:{},index:null}}function d(b,D,z,O){let $=r.attributes,Y=D.attributes,Q=0,ce=z.getAttributes();for(let j in ce)if(ce[j].location>=0){let G=$[j],ee=Y[j];if(ee===void 0&&(j==="instanceMatrix"&&b.instanceMatrix&&(ee=b.instanceMatrix),j==="instanceColor"&&b.instanceColor&&(ee=b.instanceColor)),G===void 0||G.attribute!==ee||ee&&G.data!==ee.data)return!0;Q++}return r.attributesNum!==Q||r.index!==O}function p(b,D,z,O){let $={},Y=D.attributes,Q=0,ce=z.getAttributes();for(let j in ce)if(ce[j].location>=0){let G=Y[j];G===void 0&&(j==="instanceMatrix"&&b.instanceMatrix&&(G=b.instanceMatrix),j==="instanceColor"&&b.instanceColor&&(G=b.instanceColor));let ee={};ee.attribute=G,G&&G.data&&(ee.data=G.data),$[j]=ee,Q++}r.attributes=$,r.attributesNum=Q,r.index=O}function g(){let b=r.newAttributes;for(let D=0,z=b.length;D<z;D++)b[D]=0}function x(b){m(b,0)}function m(b,D){let z=r.newAttributes,O=r.enabledAttributes,$=r.attributeDivisors;z[b]=1,O[b]===0&&(n.enableVertexAttribArray(b),O[b]=1),$[b]!==D&&(n.vertexAttribDivisor(b,D),$[b]=D)}function y(){let b=r.newAttributes,D=r.enabledAttributes;for(let z=0,O=D.length;z<O;z++)D[z]!==b[z]&&(n.disableVertexAttribArray(z),D[z]=0)}function v(b,D,z,O,$,Y,Q){Q===!0?n.vertexAttribIPointer(b,D,z,$,Y):n.vertexAttribPointer(b,D,z,O,$,Y)}function M(b,D,z,O){g();let $=O.attributes,Y=z.getAttributes(),Q=D.defaultAttributeValues;for(let ce in Y){let j=Y[ce];if(j.location>=0){let R=$[ce];if(R===void 0&&(ce==="instanceMatrix"&&b.instanceMatrix&&(R=b.instanceMatrix),ce==="instanceColor"&&b.instanceColor&&(R=b.instanceColor)),R!==void 0){let G=R.normalized,ee=R.itemSize,le=e.get(R);if(le===void 0)continue;let De=le.buffer,it=le.type,Ge=le.bytesPerElement,J=it===n.INT||it===n.UNSIGNED_INT||R.gpuType===uc;if(R.isInterleavedBufferAttribute){let ie=R.data,he=ie.stride,Te=R.offset;if(ie.isInstancedInterleavedBuffer){for(let be=0;be<j.locationSize;be++)m(j.location+be,ie.meshPerAttribute);b.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=ie.meshPerAttribute*ie.count)}else for(let be=0;be<j.locationSize;be++)x(j.location+be);n.bindBuffer(n.ARRAY_BUFFER,De);for(let be=0;be<j.locationSize;be++)v(j.location+be,ee/j.locationSize,it,G,he*Ge,(Te+ee/j.locationSize*be)*Ge,J)}else{if(R.isInstancedBufferAttribute){for(let ie=0;ie<j.locationSize;ie++)m(j.location+ie,R.meshPerAttribute);b.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=R.meshPerAttribute*R.count)}else for(let ie=0;ie<j.locationSize;ie++)x(j.location+ie);n.bindBuffer(n.ARRAY_BUFFER,De);for(let ie=0;ie<j.locationSize;ie++)v(j.location+ie,ee/j.locationSize,it,G,ee*Ge,ee/j.locationSize*ie*Ge,J)}}else if(Q!==void 0){let G=Q[ce];if(G!==void 0)switch(G.length){case 2:n.vertexAttrib2fv(j.location,G);break;case 3:n.vertexAttrib3fv(j.location,G);break;case 4:n.vertexAttrib4fv(j.location,G);break;default:n.vertexAttrib1fv(j.location,G)}}}}y()}function _(){I();for(let b in i){let D=i[b];for(let z in D){let O=D[z];for(let $ in O)h(O[$].object),delete O[$];delete D[z]}delete i[b]}}function S(b){if(i[b.id]===void 0)return;let D=i[b.id];for(let z in D){let O=D[z];for(let $ in O)h(O[$].object),delete O[$];delete D[z]}delete i[b.id]}function A(b){for(let D in i){let z=i[D];if(z[b.id]===void 0)continue;let O=z[b.id];for(let $ in O)h(O[$].object),delete O[$];delete z[b.id]}}function I(){T(),a=!0,r!==s&&(r=s,c(r.object))}function T(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:I,resetDefaultState:T,dispose:_,releaseStatesOfGeometry:S,releaseStatesOfProgram:A,initAttributes:g,enableAttribute:x,disableUnusedAttributes:y}}function __(n,e,t){let i;function s(c){i=c}function r(c,h){n.drawArrays(i,c,h),t.update(h,i,1)}function a(c,h,u){u!==0&&(n.drawArraysInstanced(i,c,h,u),t.update(h,i,u))}function o(c,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,h,0,u);let d=0;for(let p=0;p<u;p++)d+=h[p];t.update(d,i,1)}function l(c,h,u,f){if(u===0)return;let d=e.get("WEBGL_multi_draw");if(d===null)for(let p=0;p<c.length;p++)a(c[p],h[p],f[p]);else{d.multiDrawArraysInstancedWEBGL(i,c,0,h,0,f,0,u);let p=0;for(let g=0;g<u;g++)p+=h[g]*f[g];t.update(p,i,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function M_(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let A=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(A){return!(A!==In&&i.convert(A)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(A){let I=A===ks&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(A!==ai&&i.convert(A)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==Wn&&!I)}function l(A){if(A==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(He("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.logarithmicDepthBuffer===!0,f=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),p=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_TEXTURE_SIZE),x=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),m=n.getParameter(n.MAX_VERTEX_ATTRIBS),y=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),v=n.getParameter(n.MAX_VARYING_VECTORS),M=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),_=p>0,S=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:f,maxTextures:d,maxVertexTextures:p,maxTextureSize:g,maxCubemapSize:x,maxAttributes:m,maxVertexUniforms:y,maxVaryings:v,maxFragmentUniforms:M,vertexTextures:_,maxSamples:S}}function S_(n){let e=this,t=null,i=0,s=!1,r=!1,a=new xi,o=new tt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||i!==0||s;return s=f,i=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){t=h(u,f,0)},this.setState=function(u,f,d){let p=u.clippingPlanes,g=u.clipIntersection,x=u.clipShadows,m=n.get(u);if(!s||p===null||p.length===0||r&&!x)r?h(null):c();else{let y=r?0:i,v=y*4,M=m.clippingState||null;l.value=M,M=h(p,f,v,d);for(let _=0;_!==v;++_)M[_]=t[_];m.clippingState=M,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(u,f,d,p){let g=u!==null?u.length:0,x=null;if(g!==0){if(x=l.value,p!==!0||x===null){let m=d+g*4,y=f.matrixWorldInverse;o.getNormalMatrix(y),(x===null||x.length<m)&&(x=new Float32Array(m));for(let v=0,M=d;v!==g;++v,M+=4)a.copy(u[v]).applyMatrix4(y,o),a.normal.toArray(x,M),x[M+3]=a.constant}l.value=x,l.needsUpdate=!0}return e.numPlanes=g,e.numIntersection=0,x}}function w_(n){let e=new WeakMap;function t(a,o){return o===lc?a.mapping=Ps:o===cc&&(a.mapping=Is),a}function i(a){if(a&&a.isTexture){let o=a.mapping;if(o===lc||o===cc)if(e.has(a)){let l=e.get(a).texture;return t(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new Dl(l.height);return c.fromEquirectangularTexture(n,a),e.set(a,c),a.addEventListener("dispose",s),t(c.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function r(){e=new WeakMap}return{get:i,dispose:r}}var ls=4,w0=[.125,.215,.35,.446,.526,.582],Fs=20,T_=512,vo=new co,T0=new Ie,Ju=null,ju=0,Qu=0,ed=!1,E_=new U,Kc=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){let{size:a=256,position:o=E_}=r;Ju=this._renderer.getRenderTarget(),ju=this._renderer.getActiveCubeFace(),Qu=this._renderer.getActiveMipmapLevel(),ed=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,i,s,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=C0(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=A0(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(Ju,ju,Qu),this._renderer.xr.enabled=ed,e.scissorTest=!1,Or(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Ps||e.mapping===Is?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Ju=this._renderer.getRenderTarget(),ju=this._renderer.getActiveCubeFace(),Qu=this._renderer.getActiveMipmapLevel(),ed=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:An,minFilter:An,generateMipmaps:!1,type:ks,format:In,colorSpace:ws,depthBuffer:!1},s=E0(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=E0(e,t,i);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=A_(r)),this._blurMaterial=R_(r,e,t)}return s}_compileMaterial(e){let t=new $e(new Dt,e);this._renderer.compile(t,vo)}_sceneToCubeUV(e,t,i,s,r){let l=new sn(90,1,t,i),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,f=u.autoClear,d=u.toneMapping;u.getClearColor(T0),u.toneMapping=ri,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(s),u.clearDepth(),u.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new $e(new zn,new Et({name:"PMREM.Background",side:Yt,depthWrite:!1,depthTest:!1})));let g=this._backgroundBox,x=g.material,m=!1,y=e.background;y?y.isColor&&(x.color.copy(y),e.background=null,m=!0):(x.color.copy(T0),m=!0);for(let v=0;v<6;v++){let M=v%3;M===0?(l.up.set(0,c[v],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[v],r.y,r.z)):M===1?(l.up.set(0,0,c[v]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[v],r.z)):(l.up.set(0,c[v],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[v]));let _=this._cubeSize;Or(s,M*_,v>2?_:0,_,_),u.setRenderTarget(s),m&&u.render(g,l),u.render(e,l)}u.toneMapping=d,u.autoClear=f,e.background=y}_textureToCubeUV(e,t){let i=this._renderer,s=e.mapping===Ps||e.mapping===Is;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=C0()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=A0());let r=s?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;let o=r.uniforms;o.envMap.value=e;let l=this._cubeSize;Or(t,0,0,3*l,2*l),i.setRenderTarget(t),i.render(a,vo)}_applyPMREM(e){let t=this._renderer,i=t.autoClear;t.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(e,r-1,r);t.autoClear=i}_applyGGXFilter(e,t,i){let s=this._renderer,r=this._pingPongRenderTarget;if(this._ggxMaterial===null){let y=3*Math.max(this._cubeSize,16),v=4*this._cubeSize;this._ggxMaterial=C_(this._lodMax,y,v)}let a=this._ggxMaterial,o=this._lodMeshes[i];o.material=a;let l=a.uniforms,c=i/(this._lodMeshes.length-1),h=t/(this._lodMeshes.length-1),u=Math.sqrt(c*c-h*h),f=.05+c*.95,d=u*f,{_lodMax:p}=this,g=this._sizeLods[i],x=3*g*(i>p-ls?i-p+ls:0),m=4*(this._cubeSize-g);l.envMap.value=e.texture,l.roughness.value=d,l.mipInt.value=p-t,Or(r,x,m,3*g,2*g),s.setRenderTarget(r),s.render(o,vo),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=p-i,Or(e,x,m,3*g,2*g),s.setRenderTarget(e),s.render(o,vo)}_blur(e,t,i,s,r){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,i,s,"latitudinal",r),this._halfBlur(a,e,i,i,s,"longitudinal",r)}_halfBlur(e,t,i,s,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&at("blur direction must be either latitudinal or longitudinal!");let h=3,u=this._lodMeshes[s];u.material=c;let f=c.uniforms,d=this._sizeLods[i]-1,p=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*Fs-1),g=r/p,x=isFinite(r)?1+Math.floor(h*g):Fs;x>Fs&&He(`sigmaRadians, ${r}, is too large and will clip, as it requested ${x} samples when the maximum is set to ${Fs}`);let m=[],y=0;for(let A=0;A<Fs;++A){let I=A/g,T=Math.exp(-I*I/2);m.push(T),A===0?y+=T:A<x&&(y+=2*T)}for(let A=0;A<m.length;A++)m[A]=m[A]/y;f.envMap.value=e.texture,f.samples.value=x,f.weights.value=m,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);let{_lodMax:v}=this;f.dTheta.value=p,f.mipInt.value=v-i;let M=this._sizeLods[s],_=3*M*(s>v-ls?s-v+ls:0),S=4*(this._cubeSize-M);Or(t,_,S,3*M,2*M),l.setRenderTarget(t),l.render(u,vo)}};function A_(n){let e=[],t=[],i=[],s=n,r=n-ls+1+w0.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);e.push(o);let l=1/o;a>n-ls?l=w0[a-n+ls-1]:a===0&&(l=0),t.push(l);let c=1/(o-2),h=-c,u=1+c,f=[h,h,u,h,u,u,h,h,u,u,h,u],d=6,p=6,g=3,x=2,m=1,y=new Float32Array(g*p*d),v=new Float32Array(x*p*d),M=new Float32Array(m*p*d);for(let S=0;S<d;S++){let A=S%3*2/3-1,I=S>2?0:-1,T=[A,I,0,A+2/3,I,0,A+2/3,I+1,0,A,I,0,A+2/3,I+1,0,A,I+1,0];y.set(T,g*p*S),v.set(f,x*p*S);let b=[S,S,S,S,S,S];M.set(b,m*p*S)}let _=new Dt;_.setAttribute("position",new Pt(y,g)),_.setAttribute("uv",new Pt(v,x)),_.setAttribute("faceIndex",new Pt(M,m)),i.push(new $e(_,null)),s>ls&&s--}return{lodMeshes:i,sizeLods:e,sigmas:t}}function E0(n,e,t){let i=new yi(n,e,t);return i.texture.mapping=fo,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Or(n,e,t,i,s){n.viewport.set(e,t,i,s),n.scissor.set(e,t,i,s)}function C_(n,e,t){return new Bn({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:T_,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Jc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 3.2: Transform view direction to hemisphere configuration
				vec3 Vh = normalize(vec3(alpha * V.x, alpha * V.y, V.z));

				// Section 4.1: Orthonormal basis
				float lensq = Vh.x * Vh.x + Vh.y * Vh.y;
				vec3 T1 = lensq > 0.0 ? vec3(-Vh.y, Vh.x, 0.0) / sqrt(lensq) : vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(Vh, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + Vh.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * Vh;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:bi,depthTest:!1,depthWrite:!1})}function R_(n,e,t){let i=new Float32Array(Fs),s=new U(0,1,0);return new Bn({name:"SphericalGaussianBlur",defines:{n:Fs,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Jc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:bi,depthTest:!1,depthWrite:!1})}function A0(){return new Bn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Jc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:bi,depthTest:!1,depthWrite:!1})}function C0(){return new Bn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Jc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:bi,depthTest:!1,depthWrite:!1})}function Jc(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function P_(n){let e=new WeakMap,t=null;function i(o){if(o&&o.isTexture){let l=o.mapping,c=l===lc||l===cc,h=l===Ps||l===Is;if(c||h){let u=e.get(o),f=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==f)return t===null&&(t=new Kc(n)),u=c?t.fromEquirectangular(o,u):t.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),u.texture;if(u!==void 0)return u.texture;{let d=o.image;return c&&d&&d.height>0||h&&d&&s(d)?(t===null&&(t=new Kc(n)),u=c?t.fromEquirectangular(o):t.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function s(o){let l=0,c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:a}}function I_(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&br("WebGLRenderer: "+i+" extension not supported."),s}}}function k_(n,e,t,i){let s={},r=new WeakMap;function a(u){let f=u.target;f.index!==null&&e.remove(f.index);for(let p in f.attributes)e.remove(f.attributes[p]);f.removeEventListener("dispose",a),delete s[f.id];let d=r.get(f);d&&(e.remove(d),r.delete(f)),i.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function o(u,f){return s[f.id]===!0||(f.addEventListener("dispose",a),s[f.id]=!0,t.memory.geometries++),f}function l(u){let f=u.attributes;for(let d in f)e.update(f[d],n.ARRAY_BUFFER)}function c(u){let f=[],d=u.index,p=u.attributes.position,g=0;if(d!==null){let y=d.array;g=d.version;for(let v=0,M=y.length;v<M;v+=3){let _=y[v+0],S=y[v+1],A=y[v+2];f.push(_,S,S,A,A,_)}}else if(p!==void 0){let y=p.array;g=p.version;for(let v=0,M=y.length/3-1;v<M;v+=3){let _=v+0,S=v+1,A=v+2;f.push(_,S,S,A,A,_)}}else return;let x=new(Wu(f)?Ua:Ts)(f,1);x.version=g;let m=r.get(u);m&&e.remove(m),r.set(u,x)}function h(u){let f=r.get(u);if(f){let d=u.index;d!==null&&f.version<d.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function L_(n,e,t){let i;function s(f){i=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function l(f,d){n.drawElements(i,d,r,f*a),t.update(d,i,1)}function c(f,d,p){p!==0&&(n.drawElementsInstanced(i,d,r,f*a,p),t.update(d,i,p))}function h(f,d,p){if(p===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,f,0,p);let x=0;for(let m=0;m<p;m++)x+=d[m];t.update(x,i,1)}function u(f,d,p,g){if(p===0)return;let x=e.get("WEBGL_multi_draw");if(x===null)for(let m=0;m<f.length;m++)c(f[m]/a,d[m],g[m]);else{x.multiDrawElementsInstancedWEBGL(i,d,0,r,f,0,g,0,p);let m=0;for(let y=0;y<p;y++)m+=d[y]*g[y];t.update(m,i,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function D_(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(r/3);break;case n.LINES:t.lines+=o*(r/2);break;case n.LINE_STRIP:t.lines+=o*(r-1);break;case n.LINE_LOOP:t.lines+=o*r;break;case n.POINTS:t.points+=o*r;break;default:at("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function N_(n,e,t){let i=new WeakMap,s=new Tt;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,f=i.get(o);if(f===void 0||f.count!==u){let T=function(){A.dispose(),i.delete(o),o.removeEventListener("dispose",T)};f!==void 0&&f.texture.dispose();let d=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,g=o.morphAttributes.color!==void 0,x=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],v=0;d===!0&&(v=1),p===!0&&(v=2),g===!0&&(v=3);let M=o.attributes.position.count*v,_=1;M>e.maxTextureSize&&(_=Math.ceil(M/e.maxTextureSize),M=e.maxTextureSize);let S=new Float32Array(M*_*4*u),A=new Da(S,M,_,u);A.type=Wn,A.needsUpdate=!0;let I=v*4;for(let b=0;b<u;b++){let D=x[b],z=m[b],O=y[b],$=M*_*4*b;for(let Y=0;Y<D.count;Y++){let Q=Y*I;d===!0&&(s.fromBufferAttribute(D,Y),S[$+Q+0]=s.x,S[$+Q+1]=s.y,S[$+Q+2]=s.z,S[$+Q+3]=0),p===!0&&(s.fromBufferAttribute(z,Y),S[$+Q+4]=s.x,S[$+Q+5]=s.y,S[$+Q+6]=s.z,S[$+Q+7]=0),g===!0&&(s.fromBufferAttribute(O,Y),S[$+Q+8]=s.x,S[$+Q+9]=s.y,S[$+Q+10]=s.z,S[$+Q+11]=O.itemSize===4?s.w:1)}}f={count:u,texture:A,size:new ve(M,_)},i.set(o,f),o.addEventListener("dispose",T)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let d=0;for(let g=0;g<c.length;g++)d+=c[g];let p=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(n,"morphTargetBaseInfluence",p),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:r}}function U_(n,e,t,i){let s=new WeakMap;function r(l){let c=i.render.frame,h=l.geometry,u=e.get(l,h);if(s.get(u)!==c&&(e.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(t.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,n.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return u}function a(){s=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:a}}var q0=new hn,R0=new $a(1,1),Y0=new Da,K0=new kl,Z0=new Oa,P0=[],I0=[],k0=new Float32Array(16),L0=new Float32Array(9),D0=new Float32Array(4);function Br(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=P0[s];if(r===void 0&&(r=new Float32Array(s),P0[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(r,o)}return r}function Ht(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function Gt(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function jc(n,e){let t=I0[e];t===void 0&&(t=new Int32Array(e),I0[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function F_(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function O_(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ht(t,e))return;n.uniform2fv(this.addr,e),Gt(t,e)}}function z_(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Ht(t,e))return;n.uniform3fv(this.addr,e),Gt(t,e)}}function B_(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ht(t,e))return;n.uniform4fv(this.addr,e),Gt(t,e)}}function V_(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Ht(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),Gt(t,e)}else{if(Ht(t,i))return;D0.set(i),n.uniformMatrix2fv(this.addr,!1,D0),Gt(t,i)}}function H_(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Ht(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),Gt(t,e)}else{if(Ht(t,i))return;L0.set(i),n.uniformMatrix3fv(this.addr,!1,L0),Gt(t,i)}}function G_(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Ht(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),Gt(t,e)}else{if(Ht(t,i))return;k0.set(i),n.uniformMatrix4fv(this.addr,!1,k0),Gt(t,i)}}function W_(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function $_(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ht(t,e))return;n.uniform2iv(this.addr,e),Gt(t,e)}}function X_(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ht(t,e))return;n.uniform3iv(this.addr,e),Gt(t,e)}}function q_(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ht(t,e))return;n.uniform4iv(this.addr,e),Gt(t,e)}}function Y_(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function K_(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ht(t,e))return;n.uniform2uiv(this.addr,e),Gt(t,e)}}function Z_(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ht(t,e))return;n.uniform3uiv(this.addr,e),Gt(t,e)}}function J_(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ht(t,e))return;n.uniform4uiv(this.addr,e),Gt(t,e)}}function j_(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(R0.compareFunction=Hu,r=R0):r=q0,t.setTexture2D(e||r,s)}function Q_(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||K0,s)}function e1(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTextureCube(e||Z0,s)}function t1(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||Y0,s)}function n1(n){switch(n){case 5126:return F_;case 35664:return O_;case 35665:return z_;case 35666:return B_;case 35674:return V_;case 35675:return H_;case 35676:return G_;case 5124:case 35670:return W_;case 35667:case 35671:return $_;case 35668:case 35672:return X_;case 35669:case 35673:return q_;case 5125:return Y_;case 36294:return K_;case 36295:return Z_;case 36296:return J_;case 35678:case 36198:case 36298:case 36306:case 35682:return j_;case 35679:case 36299:case 36307:return Q_;case 35680:case 36300:case 36308:case 36293:return e1;case 36289:case 36303:case 36311:case 36292:return t1}}function i1(n,e){n.uniform1fv(this.addr,e)}function s1(n,e){let t=Br(e,this.size,2);n.uniform2fv(this.addr,t)}function r1(n,e){let t=Br(e,this.size,3);n.uniform3fv(this.addr,t)}function a1(n,e){let t=Br(e,this.size,4);n.uniform4fv(this.addr,t)}function o1(n,e){let t=Br(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function l1(n,e){let t=Br(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function c1(n,e){let t=Br(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function h1(n,e){n.uniform1iv(this.addr,e)}function u1(n,e){n.uniform2iv(this.addr,e)}function d1(n,e){n.uniform3iv(this.addr,e)}function f1(n,e){n.uniform4iv(this.addr,e)}function p1(n,e){n.uniform1uiv(this.addr,e)}function m1(n,e){n.uniform2uiv(this.addr,e)}function x1(n,e){n.uniform3uiv(this.addr,e)}function g1(n,e){n.uniform4uiv(this.addr,e)}function y1(n,e,t){let i=this.cache,s=e.length,r=jc(t,s);Ht(i,r)||(n.uniform1iv(this.addr,r),Gt(i,r));for(let a=0;a!==s;++a)t.setTexture2D(e[a]||q0,r[a])}function v1(n,e,t){let i=this.cache,s=e.length,r=jc(t,s);Ht(i,r)||(n.uniform1iv(this.addr,r),Gt(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||K0,r[a])}function b1(n,e,t){let i=this.cache,s=e.length,r=jc(t,s);Ht(i,r)||(n.uniform1iv(this.addr,r),Gt(i,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||Z0,r[a])}function _1(n,e,t){let i=this.cache,s=e.length,r=jc(t,s);Ht(i,r)||(n.uniform1iv(this.addr,r),Gt(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Y0,r[a])}function M1(n){switch(n){case 5126:return i1;case 35664:return s1;case 35665:return r1;case 35666:return a1;case 35674:return o1;case 35675:return l1;case 35676:return c1;case 5124:case 35670:return h1;case 35667:case 35671:return u1;case 35668:case 35672:return d1;case 35669:case 35673:return f1;case 5125:return p1;case 36294:return m1;case 36295:return x1;case 36296:return g1;case 35678:case 36198:case 36298:case 36306:case 35682:return y1;case 35679:case 36299:case 36307:return v1;case 35680:case 36300:case 36308:case 36293:return b1;case 36289:case 36303:case 36311:case 36292:return _1}}var nd=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=n1(t.type)}},id=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=M1(t.type)}},sd=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],i)}}},td=/(\w+)(\])?(\[|\.)?/g;function N0(n,e){n.seq.push(e),n.map[e.id]=e}function S1(n,e,t){let i=n.name,s=i.length;for(td.lastIndex=0;;){let r=td.exec(i),a=td.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){N0(t,c===void 0?new nd(o,n,e):new id(o,n,e));break}else{let u=t.map[o];u===void 0&&(u=new sd(o),N0(t,u)),t=u}}}var zr=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){let r=e.getActiveUniform(t,s),a=e.getUniformLocation(t,r.name);S1(r,a,this)}}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&i.push(a)}return i}};function U0(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var w1=37297,T1=0;function E1(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}var F0=new tt;function A1(n){dt._getMatrix(F0,dt.workingColorSpace,n);let e=`mat3( ${F0.elements.map(t=>t.toFixed(4))} )`;switch(dt.getTransfer(n)){case Pa:return[e,"LinearTransferOETF"];case vt:return[e,"sRGBTransferOETF"];default:return He("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function O0(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+E1(n.getShaderSource(e),o)}else return r}function C1(n,e){let t=A1(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function R1(n,e){let t;switch(e){case Kp:t="Linear";break;case Zp:t="Reinhard";break;case Jp:t="Cineon";break;case jp:t="ACESFilmic";break;case e0:t="AgX";break;case t0:t="Neutral";break;case Qp:t="Custom";break;default:He("WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Yc=new U;function P1(){dt.getLuminanceCoefficients(Yc);let n=Yc.x.toFixed(4),e=Yc.y.toFixed(4),t=Yc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function I1(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(bo).join(`
`)}function k1(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function L1(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function bo(n){return n!==""}function z0(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function B0(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var D1=/^[ \t]*#include +<([\w\d./]+)>/gm;function rd(n){return n.replace(D1,U1)}var N1=new Map;function U1(n,e){let t=st[e];if(t===void 0){let i=N1.get(e);if(i!==void 0)t=st[i],He('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return rd(t)}var F1=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function V0(n){return n.replace(F1,O1)}function O1(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function H0(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function z1(n){let e="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===uo?e="SHADOWMAP_TYPE_PCF":n.shadowMapType===Cp?e="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===vi&&(e="SHADOWMAP_TYPE_VSM"),e}function B1(n){let e="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case Ps:case Is:e="ENVMAP_TYPE_CUBE";break;case fo:e="ENVMAP_TYPE_CUBE_UV";break}return e}function V1(n){let e="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case Is:e="ENVMAP_MODE_REFRACTION";break}return e}function H1(n){let e="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case oc:e="ENVMAP_BLENDING_MULTIPLY";break;case qp:e="ENVMAP_BLENDING_MIX";break;case Yp:e="ENVMAP_BLENDING_ADD";break}return e}function G1(n){let e=n.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function W1(n,e,t,i){let s=n.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=z1(t),c=B1(t),h=V1(t),u=H1(t),f=G1(t),d=I1(t),p=k1(r),g=s.createProgram(),x,m,y=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(x=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(bo).join(`
`),x.length>0&&(x+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(bo).join(`
`),m.length>0&&(m+=`
`)):(x=[H0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(bo).join(`
`),m=[H0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ri?"#define TONE_MAPPING":"",t.toneMapping!==ri?st.tonemapping_pars_fragment:"",t.toneMapping!==ri?R1("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",st.colorspace_pars_fragment,C1("linearToOutputTexel",t.outputColorSpace),P1(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(bo).join(`
`)),a=rd(a),a=z0(a,t),a=B0(a,t),o=rd(o),o=z0(o,t),o=B0(o,t),a=V0(a),o=V0(o),t.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,x=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,m=["#define varying in",t.glslVersion===Gu?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Gu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let v=y+x+a,M=y+m+o,_=U0(s,s.VERTEX_SHADER,v),S=U0(s,s.FRAGMENT_SHADER,M);s.attachShader(g,_),s.attachShader(g,S),t.index0AttributeName!==void 0?s.bindAttribLocation(g,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function A(D){if(n.debug.checkShaderErrors){let z=s.getProgramInfoLog(g)||"",O=s.getShaderInfoLog(_)||"",$=s.getShaderInfoLog(S)||"",Y=z.trim(),Q=O.trim(),ce=$.trim(),j=!0,R=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(j=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,g,_,S);else{let G=O0(s,_,"vertex"),ee=O0(s,S,"fragment");at("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+D.name+`
Material Type: `+D.type+`

Program Info Log: `+Y+`
`+G+`
`+ee)}else Y!==""?He("WebGLProgram: Program Info Log:",Y):(Q===""||ce==="")&&(R=!1);R&&(D.diagnostics={runnable:j,programLog:Y,vertexShader:{log:Q,prefix:x},fragmentShader:{log:ce,prefix:m}})}s.deleteShader(_),s.deleteShader(S),I=new zr(s,g),T=L1(s,g)}let I;this.getUniforms=function(){return I===void 0&&A(this),I};let T;this.getAttributes=function(){return T===void 0&&A(this),T};let b=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return b===!1&&(b=s.getProgramParameter(g,w1)),b},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=T1++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=_,this.fragmentShader=S,this}var $1=0,ad=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,i=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(i),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new od(e),t.set(e,i)),i}},od=class{constructor(e){this.id=$1++,this.code=e,this.usedTimes=0}};function X1(n,e,t,i,s,r,a){let o=new Na,l=new ad,c=new Set,h=[],u=s.logarithmicDepthBuffer,f=s.vertexTextures,d=s.precision,p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(T){return c.add(T),T===0?"uv":`uv${T}`}function x(T,b,D,z,O){let $=z.fog,Y=O.geometry,Q=T.isMeshStandardMaterial?z.environment:null,ce=(T.isMeshStandardMaterial?t:e).get(T.envMap||Q),j=ce&&ce.mapping===fo?ce.image.height:null,R=p[T.type];T.precision!==null&&(d=s.getMaxPrecision(T.precision),d!==T.precision&&He("WebGLProgram.getParameters:",T.precision,"not supported, using",d,"instead."));let G=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,ee=G!==void 0?G.length:0,le=0;Y.morphAttributes.position!==void 0&&(le=1),Y.morphAttributes.normal!==void 0&&(le=2),Y.morphAttributes.color!==void 0&&(le=3);let De,it,Ge,J;if(R){let bt=_i[R];De=bt.vertexShader,it=bt.fragmentShader}else De=T.vertexShader,it=T.fragmentShader,l.update(T),Ge=l.getVertexShaderID(T),J=l.getFragmentShaderID(T);let ie=n.getRenderTarget(),he=n.state.buffers.depth.getReversed(),Te=O.isInstancedMesh===!0,be=O.isBatchedMesh===!0,Ze=!!T.map,At=!!T.matcap,et=!!ce,pt=!!T.aoMap,N=!!T.lightMap,Je=!!T.bumpMap,Ye=!!T.normalMap,gt=!!T.displacementMap,Ce=!!T.emissiveMap,Mt=!!T.metalnessMap,Oe=!!T.roughnessMap,Qe=T.anisotropy>0,C=T.clearcoat>0,w=T.dispersion>0,W=T.iridescence>0,ne=T.sheen>0,re=T.transmission>0,Z=Qe&&!!T.anisotropyMap,Ne=C&&!!T.clearcoatMap,ge=C&&!!T.clearcoatNormalMap,ze=C&&!!T.clearcoatRoughnessMap,ke=W&&!!T.iridescenceMap,ae=W&&!!T.iridescenceThicknessMap,fe=ne&&!!T.sheenColorMap,Xe=ne&&!!T.sheenRoughnessMap,Ve=!!T.specularMap,Se=!!T.specularColorMap,Ke=!!T.specularIntensityMap,F=re&&!!T.transmissionMap,ye=re&&!!T.thicknessMap,pe=!!T.gradientMap,me=!!T.alphaMap,oe=T.alphaTest>0,se=!!T.alphaHash,Re=!!T.extensions,je=ri;T.toneMapped&&(ie===null||ie.isXRRenderTarget===!0)&&(je=n.toneMapping);let Ct={shaderID:R,shaderType:T.type,shaderName:T.name,vertexShader:De,fragmentShader:it,defines:T.defines,customVertexShaderID:Ge,customFragmentShaderID:J,isRawShaderMaterial:T.isRawShaderMaterial===!0,glslVersion:T.glslVersion,precision:d,batching:be,batchingColor:be&&O._colorsTexture!==null,instancing:Te,instancingColor:Te&&O.instanceColor!==null,instancingMorph:Te&&O.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:ie===null?n.outputColorSpace:ie.isXRRenderTarget===!0?ie.texture.colorSpace:ws,alphaToCoverage:!!T.alphaToCoverage,map:Ze,matcap:At,envMap:et,envMapMode:et&&ce.mapping,envMapCubeUVHeight:j,aoMap:pt,lightMap:N,bumpMap:Je,normalMap:Ye,displacementMap:f&&gt,emissiveMap:Ce,normalMapObjectSpace:Ye&&T.normalMapType===a0,normalMapTangentSpace:Ye&&T.normalMapType===Xc,metalnessMap:Mt,roughnessMap:Oe,anisotropy:Qe,anisotropyMap:Z,clearcoat:C,clearcoatMap:Ne,clearcoatNormalMap:ge,clearcoatRoughnessMap:ze,dispersion:w,iridescence:W,iridescenceMap:ke,iridescenceThicknessMap:ae,sheen:ne,sheenColorMap:fe,sheenRoughnessMap:Xe,specularMap:Ve,specularColorMap:Se,specularIntensityMap:Ke,transmission:re,transmissionMap:F,thicknessMap:ye,gradientMap:pe,opaque:T.transparent===!1&&T.blending===Ms&&T.alphaToCoverage===!1,alphaMap:me,alphaTest:oe,alphaHash:se,combine:T.combine,mapUv:Ze&&g(T.map.channel),aoMapUv:pt&&g(T.aoMap.channel),lightMapUv:N&&g(T.lightMap.channel),bumpMapUv:Je&&g(T.bumpMap.channel),normalMapUv:Ye&&g(T.normalMap.channel),displacementMapUv:gt&&g(T.displacementMap.channel),emissiveMapUv:Ce&&g(T.emissiveMap.channel),metalnessMapUv:Mt&&g(T.metalnessMap.channel),roughnessMapUv:Oe&&g(T.roughnessMap.channel),anisotropyMapUv:Z&&g(T.anisotropyMap.channel),clearcoatMapUv:Ne&&g(T.clearcoatMap.channel),clearcoatNormalMapUv:ge&&g(T.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ze&&g(T.clearcoatRoughnessMap.channel),iridescenceMapUv:ke&&g(T.iridescenceMap.channel),iridescenceThicknessMapUv:ae&&g(T.iridescenceThicknessMap.channel),sheenColorMapUv:fe&&g(T.sheenColorMap.channel),sheenRoughnessMapUv:Xe&&g(T.sheenRoughnessMap.channel),specularMapUv:Ve&&g(T.specularMap.channel),specularColorMapUv:Se&&g(T.specularColorMap.channel),specularIntensityMapUv:Ke&&g(T.specularIntensityMap.channel),transmissionMapUv:F&&g(T.transmissionMap.channel),thicknessMapUv:ye&&g(T.thicknessMap.channel),alphaMapUv:me&&g(T.alphaMap.channel),vertexTangents:!!Y.attributes.tangent&&(Ye||Qe),vertexColors:T.vertexColors,vertexAlphas:T.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,pointsUvs:O.isPoints===!0&&!!Y.attributes.uv&&(Ze||me),fog:!!$,useFog:T.fog===!0,fogExp2:!!$&&$.isFogExp2,flatShading:T.flatShading===!0&&T.wireframe===!1,sizeAttenuation:T.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:he,skinning:O.isSkinnedMesh===!0,morphTargets:Y.morphAttributes.position!==void 0,morphNormals:Y.morphAttributes.normal!==void 0,morphColors:Y.morphAttributes.color!==void 0,morphTargetsCount:ee,morphTextureStride:le,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:T.dithering,shadowMapEnabled:n.shadowMap.enabled&&D.length>0,shadowMapType:n.shadowMap.type,toneMapping:je,decodeVideoTexture:Ze&&T.map.isVideoTexture===!0&&dt.getTransfer(T.map.colorSpace)===vt,decodeVideoTextureEmissive:Ce&&T.emissiveMap.isVideoTexture===!0&&dt.getTransfer(T.emissiveMap.colorSpace)===vt,premultipliedAlpha:T.premultipliedAlpha,doubleSided:T.side===un,flipSided:T.side===Yt,useDepthPacking:T.depthPacking>=0,depthPacking:T.depthPacking||0,index0AttributeName:T.index0AttributeName,extensionClipCullDistance:Re&&T.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Re&&T.extensions.multiDraw===!0||be)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:T.customProgramCacheKey()};return Ct.vertexUv1s=c.has(1),Ct.vertexUv2s=c.has(2),Ct.vertexUv3s=c.has(3),c.clear(),Ct}function m(T){let b=[];if(T.shaderID?b.push(T.shaderID):(b.push(T.customVertexShaderID),b.push(T.customFragmentShaderID)),T.defines!==void 0)for(let D in T.defines)b.push(D),b.push(T.defines[D]);return T.isRawShaderMaterial===!1&&(y(b,T),v(b,T),b.push(n.outputColorSpace)),b.push(T.customProgramCacheKey),b.join()}function y(T,b){T.push(b.precision),T.push(b.outputColorSpace),T.push(b.envMapMode),T.push(b.envMapCubeUVHeight),T.push(b.mapUv),T.push(b.alphaMapUv),T.push(b.lightMapUv),T.push(b.aoMapUv),T.push(b.bumpMapUv),T.push(b.normalMapUv),T.push(b.displacementMapUv),T.push(b.emissiveMapUv),T.push(b.metalnessMapUv),T.push(b.roughnessMapUv),T.push(b.anisotropyMapUv),T.push(b.clearcoatMapUv),T.push(b.clearcoatNormalMapUv),T.push(b.clearcoatRoughnessMapUv),T.push(b.iridescenceMapUv),T.push(b.iridescenceThicknessMapUv),T.push(b.sheenColorMapUv),T.push(b.sheenRoughnessMapUv),T.push(b.specularMapUv),T.push(b.specularColorMapUv),T.push(b.specularIntensityMapUv),T.push(b.transmissionMapUv),T.push(b.thicknessMapUv),T.push(b.combine),T.push(b.fogExp2),T.push(b.sizeAttenuation),T.push(b.morphTargetsCount),T.push(b.morphAttributeCount),T.push(b.numDirLights),T.push(b.numPointLights),T.push(b.numSpotLights),T.push(b.numSpotLightMaps),T.push(b.numHemiLights),T.push(b.numRectAreaLights),T.push(b.numDirLightShadows),T.push(b.numPointLightShadows),T.push(b.numSpotLightShadows),T.push(b.numSpotLightShadowsWithMaps),T.push(b.numLightProbes),T.push(b.shadowMapType),T.push(b.toneMapping),T.push(b.numClippingPlanes),T.push(b.numClipIntersection),T.push(b.depthPacking)}function v(T,b){o.disableAll(),b.supportsVertexTextures&&o.enable(0),b.instancing&&o.enable(1),b.instancingColor&&o.enable(2),b.instancingMorph&&o.enable(3),b.matcap&&o.enable(4),b.envMap&&o.enable(5),b.normalMapObjectSpace&&o.enable(6),b.normalMapTangentSpace&&o.enable(7),b.clearcoat&&o.enable(8),b.iridescence&&o.enable(9),b.alphaTest&&o.enable(10),b.vertexColors&&o.enable(11),b.vertexAlphas&&o.enable(12),b.vertexUv1s&&o.enable(13),b.vertexUv2s&&o.enable(14),b.vertexUv3s&&o.enable(15),b.vertexTangents&&o.enable(16),b.anisotropy&&o.enable(17),b.alphaHash&&o.enable(18),b.batching&&o.enable(19),b.dispersion&&o.enable(20),b.batchingColor&&o.enable(21),b.gradientMap&&o.enable(22),T.push(o.mask),o.disableAll(),b.fog&&o.enable(0),b.useFog&&o.enable(1),b.flatShading&&o.enable(2),b.logarithmicDepthBuffer&&o.enable(3),b.reversedDepthBuffer&&o.enable(4),b.skinning&&o.enable(5),b.morphTargets&&o.enable(6),b.morphNormals&&o.enable(7),b.morphColors&&o.enable(8),b.premultipliedAlpha&&o.enable(9),b.shadowMapEnabled&&o.enable(10),b.doubleSided&&o.enable(11),b.flipSided&&o.enable(12),b.useDepthPacking&&o.enable(13),b.dithering&&o.enable(14),b.transmission&&o.enable(15),b.sheen&&o.enable(16),b.opaque&&o.enable(17),b.pointsUvs&&o.enable(18),b.decodeVideoTexture&&o.enable(19),b.decodeVideoTextureEmissive&&o.enable(20),b.alphaToCoverage&&o.enable(21),T.push(o.mask)}function M(T){let b=p[T.type],D;if(b){let z=_i[b];D=g0.clone(z.uniforms)}else D=T.uniforms;return D}function _(T,b){let D;for(let z=0,O=h.length;z<O;z++){let $=h[z];if($.cacheKey===b){D=$,++D.usedTimes;break}}return D===void 0&&(D=new W1(n,b,T,r),h.push(D)),D}function S(T){if(--T.usedTimes===0){let b=h.indexOf(T);h[b]=h[h.length-1],h.pop(),T.destroy()}}function A(T){l.remove(T)}function I(){l.dispose()}return{getParameters:x,getProgramCacheKey:m,getUniforms:M,acquireProgram:_,releaseProgram:S,releaseShaderCache:A,programs:h,dispose:I}}function q1(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,l){n.get(a)[o]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function Y1(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.z!==e.z?n.z-e.z:n.id-e.id}function G0(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function W0(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(u,f,d,p,g,x){let m=n[e];return m===void 0?(m={id:u.id,object:u,geometry:f,material:d,groupOrder:p,renderOrder:u.renderOrder,z:g,group:x},n[e]=m):(m.id=u.id,m.object=u,m.geometry=f,m.material=d,m.groupOrder=p,m.renderOrder=u.renderOrder,m.z=g,m.group=x),e++,m}function o(u,f,d,p,g,x){let m=a(u,f,d,p,g,x);d.transmission>0?i.push(m):d.transparent===!0?s.push(m):t.push(m)}function l(u,f,d,p,g,x){let m=a(u,f,d,p,g,x);d.transmission>0?i.unshift(m):d.transparent===!0?s.unshift(m):t.unshift(m)}function c(u,f){t.length>1&&t.sort(u||Y1),i.length>1&&i.sort(f||G0),s.length>1&&s.sort(f||G0)}function h(){for(let u=e,f=n.length;u<f;u++){let d=n[u];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:o,unshift:l,finish:h,sort:c}}function K1(){let n=new WeakMap;function e(i,s){let r=n.get(i),a;return r===void 0?(a=new W0,n.set(i,[a])):s>=r.length?(a=new W0,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function Z1(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new U,color:new Ie};break;case"SpotLight":t={position:new U,direction:new U,color:new Ie,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new U,color:new Ie,distance:0,decay:0};break;case"HemisphereLight":t={direction:new U,skyColor:new Ie,groundColor:new Ie};break;case"RectAreaLight":t={color:new Ie,position:new U,halfWidth:new U,halfHeight:new U};break}return n[e.id]=t,t}}}function J1(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ve};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ve};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ve,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var j1=0;function Q1(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function eM(n){let e=new Z1,t=J1(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new U);let s=new U,r=new nt,a=new nt;function o(c){let h=0,u=0,f=0;for(let T=0;T<9;T++)i.probe[T].set(0,0,0);let d=0,p=0,g=0,x=0,m=0,y=0,v=0,M=0,_=0,S=0,A=0;c.sort(Q1);for(let T=0,b=c.length;T<b;T++){let D=c[T],z=D.color,O=D.intensity,$=D.distance,Y=D.shadow&&D.shadow.map?D.shadow.map.texture:null;if(D.isAmbientLight)h+=z.r*O,u+=z.g*O,f+=z.b*O;else if(D.isLightProbe){for(let Q=0;Q<9;Q++)i.probe[Q].addScaledVector(D.sh.coefficients[Q],O);A++}else if(D.isDirectionalLight){let Q=e.get(D);if(Q.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){let ce=D.shadow,j=t.get(D);j.shadowIntensity=ce.intensity,j.shadowBias=ce.bias,j.shadowNormalBias=ce.normalBias,j.shadowRadius=ce.radius,j.shadowMapSize=ce.mapSize,i.directionalShadow[d]=j,i.directionalShadowMap[d]=Y,i.directionalShadowMatrix[d]=D.shadow.matrix,y++}i.directional[d]=Q,d++}else if(D.isSpotLight){let Q=e.get(D);Q.position.setFromMatrixPosition(D.matrixWorld),Q.color.copy(z).multiplyScalar(O),Q.distance=$,Q.coneCos=Math.cos(D.angle),Q.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),Q.decay=D.decay,i.spot[g]=Q;let ce=D.shadow;if(D.map&&(i.spotLightMap[_]=D.map,_++,ce.updateMatrices(D),D.castShadow&&S++),i.spotLightMatrix[g]=ce.matrix,D.castShadow){let j=t.get(D);j.shadowIntensity=ce.intensity,j.shadowBias=ce.bias,j.shadowNormalBias=ce.normalBias,j.shadowRadius=ce.radius,j.shadowMapSize=ce.mapSize,i.spotShadow[g]=j,i.spotShadowMap[g]=Y,M++}g++}else if(D.isRectAreaLight){let Q=e.get(D);Q.color.copy(z).multiplyScalar(O),Q.halfWidth.set(D.width*.5,0,0),Q.halfHeight.set(0,D.height*.5,0),i.rectArea[x]=Q,x++}else if(D.isPointLight){let Q=e.get(D);if(Q.color.copy(D.color).multiplyScalar(D.intensity),Q.distance=D.distance,Q.decay=D.decay,D.castShadow){let ce=D.shadow,j=t.get(D);j.shadowIntensity=ce.intensity,j.shadowBias=ce.bias,j.shadowNormalBias=ce.normalBias,j.shadowRadius=ce.radius,j.shadowMapSize=ce.mapSize,j.shadowCameraNear=ce.camera.near,j.shadowCameraFar=ce.camera.far,i.pointShadow[p]=j,i.pointShadowMap[p]=Y,i.pointShadowMatrix[p]=D.shadow.matrix,v++}i.point[p]=Q,p++}else if(D.isHemisphereLight){let Q=e.get(D);Q.skyColor.copy(D.color).multiplyScalar(O),Q.groundColor.copy(D.groundColor).multiplyScalar(O),i.hemi[m]=Q,m++}}x>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=xe.LTC_FLOAT_1,i.rectAreaLTC2=xe.LTC_FLOAT_2):(i.rectAreaLTC1=xe.LTC_HALF_1,i.rectAreaLTC2=xe.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=f;let I=i.hash;(I.directionalLength!==d||I.pointLength!==p||I.spotLength!==g||I.rectAreaLength!==x||I.hemiLength!==m||I.numDirectionalShadows!==y||I.numPointShadows!==v||I.numSpotShadows!==M||I.numSpotMaps!==_||I.numLightProbes!==A)&&(i.directional.length=d,i.spot.length=g,i.rectArea.length=x,i.point.length=p,i.hemi.length=m,i.directionalShadow.length=y,i.directionalShadowMap.length=y,i.pointShadow.length=v,i.pointShadowMap.length=v,i.spotShadow.length=M,i.spotShadowMap.length=M,i.directionalShadowMatrix.length=y,i.pointShadowMatrix.length=v,i.spotLightMatrix.length=M+_-S,i.spotLightMap.length=_,i.numSpotLightShadowsWithMaps=S,i.numLightProbes=A,I.directionalLength=d,I.pointLength=p,I.spotLength=g,I.rectAreaLength=x,I.hemiLength=m,I.numDirectionalShadows=y,I.numPointShadows=v,I.numSpotShadows=M,I.numSpotMaps=_,I.numLightProbes=A,i.version=j1++)}function l(c,h){let u=0,f=0,d=0,p=0,g=0,x=h.matrixWorldInverse;for(let m=0,y=c.length;m<y;m++){let v=c[m];if(v.isDirectionalLight){let M=i.directional[u];M.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(x),u++}else if(v.isSpotLight){let M=i.spot[d];M.position.setFromMatrixPosition(v.matrixWorld),M.position.applyMatrix4(x),M.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(x),d++}else if(v.isRectAreaLight){let M=i.rectArea[p];M.position.setFromMatrixPosition(v.matrixWorld),M.position.applyMatrix4(x),a.identity(),r.copy(v.matrixWorld),r.premultiply(x),a.extractRotation(r),M.halfWidth.set(v.width*.5,0,0),M.halfHeight.set(0,v.height*.5,0),M.halfWidth.applyMatrix4(a),M.halfHeight.applyMatrix4(a),p++}else if(v.isPointLight){let M=i.point[f];M.position.setFromMatrixPosition(v.matrixWorld),M.position.applyMatrix4(x),f++}else if(v.isHemisphereLight){let M=i.hemi[g];M.direction.setFromMatrixPosition(v.matrixWorld),M.direction.transformDirection(x),g++}}}return{setup:o,setupView:l,state:i}}function $0(n){let e=new eM(n),t=[],i=[];function s(h){c.camera=h,t.length=0,i.length=0}function r(h){t.push(h)}function a(h){i.push(h)}function o(){e.setup(t)}function l(h){e.setupView(t,h)}let c={lightsArray:t,shadowsArray:i,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function tM(n){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new $0(n),e.set(s,[o])):r>=a.length?(o=new $0(n),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:t,dispose:i}}var nM=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,iM=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function sM(n,e,t){let i=new Rr,s=new ve,r=new ve,a=new Tt,o=new Hl({depthPacking:r0}),l=new Gl,c={},h=t.maxTextureSize,u={[Ui]:Yt,[Yt]:Ui,[un]:un},f=new Bn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ve},radius:{value:4}},vertexShader:nM,fragmentShader:iM}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let p=new Dt;p.setAttribute("position",new Pt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new $e(p,f),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=uo;let m=this.type;this.render=function(S,A,I){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||S.length===0)return;let T=n.getRenderTarget(),b=n.getActiveCubeFace(),D=n.getActiveMipmapLevel(),z=n.state;z.setBlending(bi),z.buffers.depth.getReversed()===!0?z.buffers.color.setClear(0,0,0,0):z.buffers.color.setClear(1,1,1,1),z.buffers.depth.setTest(!0),z.setScissorTest(!1);let O=m!==vi&&this.type===vi,$=m===vi&&this.type!==vi;for(let Y=0,Q=S.length;Y<Q;Y++){let ce=S[Y],j=ce.shadow;if(j===void 0){He("WebGLShadowMap:",ce,"has no shadow.");continue}if(j.autoUpdate===!1&&j.needsUpdate===!1)continue;s.copy(j.mapSize);let R=j.getFrameExtents();if(s.multiply(R),r.copy(j.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/R.x),s.x=r.x*R.x,j.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/R.y),s.y=r.y*R.y,j.mapSize.y=r.y)),j.map===null||O===!0||$===!0){let ee=this.type!==vi?{minFilter:Jt,magFilter:Jt}:{};j.map!==null&&j.map.dispose(),j.map=new yi(s.x,s.y,ee),j.map.texture.name=ce.name+".shadowMap",j.camera.updateProjectionMatrix()}n.setRenderTarget(j.map),n.clear();let G=j.getViewportCount();for(let ee=0;ee<G;ee++){let le=j.getViewport(ee);a.set(r.x*le.x,r.y*le.y,r.x*le.z,r.y*le.w),z.viewport(a),j.updateMatrices(ce,ee),i=j.getFrustum(),M(A,I,j.camera,ce,this.type)}j.isPointLightShadow!==!0&&this.type===vi&&y(j,I),j.needsUpdate=!1}m=this.type,x.needsUpdate=!1,n.setRenderTarget(T,b,D)};function y(S,A){let I=e.update(g);f.defines.VSM_SAMPLES!==S.blurSamples&&(f.defines.VSM_SAMPLES=S.blurSamples,d.defines.VSM_SAMPLES=S.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),S.mapPass===null&&(S.mapPass=new yi(s.x,s.y)),f.uniforms.shadow_pass.value=S.map.texture,f.uniforms.resolution.value=S.mapSize,f.uniforms.radius.value=S.radius,n.setRenderTarget(S.mapPass),n.clear(),n.renderBufferDirect(A,null,I,f,g,null),d.uniforms.shadow_pass.value=S.mapPass.texture,d.uniforms.resolution.value=S.mapSize,d.uniforms.radius.value=S.radius,n.setRenderTarget(S.map),n.clear(),n.renderBufferDirect(A,null,I,d,g,null)}function v(S,A,I,T){let b=null,D=I.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(D!==void 0)b=D;else if(b=I.isPointLight===!0?l:o,n.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0||A.alphaToCoverage===!0){let z=b.uuid,O=A.uuid,$=c[z];$===void 0&&($={},c[z]=$);let Y=$[O];Y===void 0&&(Y=b.clone(),$[O]=Y,A.addEventListener("dispose",_)),b=Y}if(b.visible=A.visible,b.wireframe=A.wireframe,T===vi?b.side=A.shadowSide!==null?A.shadowSide:A.side:b.side=A.shadowSide!==null?A.shadowSide:u[A.side],b.alphaMap=A.alphaMap,b.alphaTest=A.alphaToCoverage===!0?.5:A.alphaTest,b.map=A.map,b.clipShadows=A.clipShadows,b.clippingPlanes=A.clippingPlanes,b.clipIntersection=A.clipIntersection,b.displacementMap=A.displacementMap,b.displacementScale=A.displacementScale,b.displacementBias=A.displacementBias,b.wireframeLinewidth=A.wireframeLinewidth,b.linewidth=A.linewidth,I.isPointLight===!0&&b.isMeshDistanceMaterial===!0){let z=n.properties.get(b);z.light=I}return b}function M(S,A,I,T,b){if(S.visible===!1)return;if(S.layers.test(A.layers)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&b===vi)&&(!S.frustumCulled||i.intersectsObject(S))){S.modelViewMatrix.multiplyMatrices(I.matrixWorldInverse,S.matrixWorld);let O=e.update(S),$=S.material;if(Array.isArray($)){let Y=O.groups;for(let Q=0,ce=Y.length;Q<ce;Q++){let j=Y[Q],R=$[j.materialIndex];if(R&&R.visible){let G=v(S,R,T,b);S.onBeforeShadow(n,S,A,I,O,G,j),n.renderBufferDirect(I,null,O,G,S,j),S.onAfterShadow(n,S,A,I,O,G,j)}}}else if($.visible){let Y=v(S,$,T,b);S.onBeforeShadow(n,S,A,I,O,Y,null),n.renderBufferDirect(I,null,O,Y,S,null),S.onAfterShadow(n,S,A,I,O,Y,null)}}let z=S.children;for(let O=0,$=z.length;O<$;O++)M(z[O],A,I,T,b)}function _(S){S.target.removeEventListener("dispose",_);for(let I in c){let T=c[I],b=S.target.uuid;b in T&&(T[b].dispose(),delete T[b])}}}var rM={[ec]:tc,[nc]:rc,[ic]:ac,[Ss]:sc,[tc]:ec,[rc]:nc,[ac]:ic,[sc]:Ss};function aM(n,e){function t(){let F=!1,ye=new Tt,pe=null,me=new Tt(0,0,0,0);return{setMask:function(oe){pe!==oe&&!F&&(n.colorMask(oe,oe,oe,oe),pe=oe)},setLocked:function(oe){F=oe},setClear:function(oe,se,Re,je,Ct){Ct===!0&&(oe*=je,se*=je,Re*=je),ye.set(oe,se,Re,je),me.equals(ye)===!1&&(n.clearColor(oe,se,Re,je),me.copy(ye))},reset:function(){F=!1,pe=null,me.set(-1,0,0,0)}}}function i(){let F=!1,ye=!1,pe=null,me=null,oe=null;return{setReversed:function(se){if(ye!==se){let Re=e.get("EXT_clip_control");se?Re.clipControlEXT(Re.LOWER_LEFT_EXT,Re.ZERO_TO_ONE_EXT):Re.clipControlEXT(Re.LOWER_LEFT_EXT,Re.NEGATIVE_ONE_TO_ONE_EXT),ye=se;let je=oe;oe=null,this.setClear(je)}},getReversed:function(){return ye},setTest:function(se){se?ie(n.DEPTH_TEST):he(n.DEPTH_TEST)},setMask:function(se){pe!==se&&!F&&(n.depthMask(se),pe=se)},setFunc:function(se){if(ye&&(se=rM[se]),me!==se){switch(se){case ec:n.depthFunc(n.NEVER);break;case tc:n.depthFunc(n.ALWAYS);break;case nc:n.depthFunc(n.LESS);break;case Ss:n.depthFunc(n.LEQUAL);break;case ic:n.depthFunc(n.EQUAL);break;case sc:n.depthFunc(n.GEQUAL);break;case rc:n.depthFunc(n.GREATER);break;case ac:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}me=se}},setLocked:function(se){F=se},setClear:function(se){oe!==se&&(ye&&(se=1-se),n.clearDepth(se),oe=se)},reset:function(){F=!1,pe=null,me=null,oe=null,ye=!1}}}function s(){let F=!1,ye=null,pe=null,me=null,oe=null,se=null,Re=null,je=null,Ct=null;return{setTest:function(bt){F||(bt?ie(n.STENCIL_TEST):he(n.STENCIL_TEST))},setMask:function(bt){ye!==bt&&!F&&(n.stencilMask(bt),ye=bt)},setFunc:function(bt,hi,Xn){(pe!==bt||me!==hi||oe!==Xn)&&(n.stencilFunc(bt,hi,Xn),pe=bt,me=hi,oe=Xn)},setOp:function(bt,hi,Xn){(se!==bt||Re!==hi||je!==Xn)&&(n.stencilOp(bt,hi,Xn),se=bt,Re=hi,je=Xn)},setLocked:function(bt){F=bt},setClear:function(bt){Ct!==bt&&(n.clearStencil(bt),Ct=bt)},reset:function(){F=!1,ye=null,pe=null,me=null,oe=null,se=null,Re=null,je=null,Ct=null}}}let r=new t,a=new i,o=new s,l=new WeakMap,c=new WeakMap,h={},u={},f=new WeakMap,d=[],p=null,g=!1,x=null,m=null,y=null,v=null,M=null,_=null,S=null,A=new Ie(0,0,0),I=0,T=!1,b=null,D=null,z=null,O=null,$=null,Y=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),Q=!1,ce=0,j=n.getParameter(n.VERSION);j.indexOf("WebGL")!==-1?(ce=parseFloat(/^WebGL (\d)/.exec(j)[1]),Q=ce>=1):j.indexOf("OpenGL ES")!==-1&&(ce=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),Q=ce>=2);let R=null,G={},ee=n.getParameter(n.SCISSOR_BOX),le=n.getParameter(n.VIEWPORT),De=new Tt().fromArray(ee),it=new Tt().fromArray(le);function Ge(F,ye,pe,me){let oe=new Uint8Array(4),se=n.createTexture();n.bindTexture(F,se),n.texParameteri(F,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(F,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Re=0;Re<pe;Re++)F===n.TEXTURE_3D||F===n.TEXTURE_2D_ARRAY?n.texImage3D(ye,0,n.RGBA,1,1,me,0,n.RGBA,n.UNSIGNED_BYTE,oe):n.texImage2D(ye+Re,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,oe);return se}let J={};J[n.TEXTURE_2D]=Ge(n.TEXTURE_2D,n.TEXTURE_2D,1),J[n.TEXTURE_CUBE_MAP]=Ge(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),J[n.TEXTURE_2D_ARRAY]=Ge(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),J[n.TEXTURE_3D]=Ge(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ie(n.DEPTH_TEST),a.setFunc(Ss),Je(!1),Ye(ku),ie(n.CULL_FACE),pt(bi);function ie(F){h[F]!==!0&&(n.enable(F),h[F]=!0)}function he(F){h[F]!==!1&&(n.disable(F),h[F]=!1)}function Te(F,ye){return u[F]!==ye?(n.bindFramebuffer(F,ye),u[F]=ye,F===n.DRAW_FRAMEBUFFER&&(u[n.FRAMEBUFFER]=ye),F===n.FRAMEBUFFER&&(u[n.DRAW_FRAMEBUFFER]=ye),!0):!1}function be(F,ye){let pe=d,me=!1;if(F){pe=f.get(ye),pe===void 0&&(pe=[],f.set(ye,pe));let oe=F.textures;if(pe.length!==oe.length||pe[0]!==n.COLOR_ATTACHMENT0){for(let se=0,Re=oe.length;se<Re;se++)pe[se]=n.COLOR_ATTACHMENT0+se;pe.length=oe.length,me=!0}}else pe[0]!==n.BACK&&(pe[0]=n.BACK,me=!0);me&&n.drawBuffers(pe)}function Ze(F){return p!==F?(n.useProgram(F),p=F,!0):!1}let At={[ts]:n.FUNC_ADD,[Pp]:n.FUNC_SUBTRACT,[Ip]:n.FUNC_REVERSE_SUBTRACT};At[kp]=n.MIN,At[Lp]=n.MAX;let et={[Dp]:n.ZERO,[Np]:n.ONE,[Up]:n.SRC_COLOR,[wl]:n.SRC_ALPHA,[Hp]:n.SRC_ALPHA_SATURATE,[Bp]:n.DST_COLOR,[Op]:n.DST_ALPHA,[Fp]:n.ONE_MINUS_SRC_COLOR,[Tl]:n.ONE_MINUS_SRC_ALPHA,[Vp]:n.ONE_MINUS_DST_COLOR,[zp]:n.ONE_MINUS_DST_ALPHA,[Gp]:n.CONSTANT_COLOR,[Wp]:n.ONE_MINUS_CONSTANT_COLOR,[$p]:n.CONSTANT_ALPHA,[Xp]:n.ONE_MINUS_CONSTANT_ALPHA};function pt(F,ye,pe,me,oe,se,Re,je,Ct,bt){if(F===bi){g===!0&&(he(n.BLEND),g=!1);return}if(g===!1&&(ie(n.BLEND),g=!0),F!==Rp){if(F!==x||bt!==T){if((m!==ts||M!==ts)&&(n.blendEquation(n.FUNC_ADD),m=ts,M=ts),bt)switch(F){case Ms:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case si:n.blendFunc(n.ONE,n.ONE);break;case Lu:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Du:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:at("WebGLState: Invalid blending: ",F);break}else switch(F){case Ms:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case si:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Lu:at("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Du:at("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:at("WebGLState: Invalid blending: ",F);break}y=null,v=null,_=null,S=null,A.set(0,0,0),I=0,x=F,T=bt}return}oe=oe||ye,se=se||pe,Re=Re||me,(ye!==m||oe!==M)&&(n.blendEquationSeparate(At[ye],At[oe]),m=ye,M=oe),(pe!==y||me!==v||se!==_||Re!==S)&&(n.blendFuncSeparate(et[pe],et[me],et[se],et[Re]),y=pe,v=me,_=se,S=Re),(je.equals(A)===!1||Ct!==I)&&(n.blendColor(je.r,je.g,je.b,Ct),A.copy(je),I=Ct),x=F,T=!1}function N(F,ye){F.side===un?he(n.CULL_FACE):ie(n.CULL_FACE);let pe=F.side===Yt;ye&&(pe=!pe),Je(pe),F.blending===Ms&&F.transparent===!1?pt(bi):pt(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),a.setFunc(F.depthFunc),a.setTest(F.depthTest),a.setMask(F.depthWrite),r.setMask(F.colorWrite);let me=F.stencilWrite;o.setTest(me),me&&(o.setMask(F.stencilWriteMask),o.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),o.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),Ce(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?ie(n.SAMPLE_ALPHA_TO_COVERAGE):he(n.SAMPLE_ALPHA_TO_COVERAGE)}function Je(F){b!==F&&(F?n.frontFace(n.CW):n.frontFace(n.CCW),b=F)}function Ye(F){F!==Ep?(ie(n.CULL_FACE),F!==D&&(F===ku?n.cullFace(n.BACK):F===Ap?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):he(n.CULL_FACE),D=F}function gt(F){F!==z&&(Q&&n.lineWidth(F),z=F)}function Ce(F,ye,pe){F?(ie(n.POLYGON_OFFSET_FILL),(O!==ye||$!==pe)&&(n.polygonOffset(ye,pe),O=ye,$=pe)):he(n.POLYGON_OFFSET_FILL)}function Mt(F){F?ie(n.SCISSOR_TEST):he(n.SCISSOR_TEST)}function Oe(F){F===void 0&&(F=n.TEXTURE0+Y-1),R!==F&&(n.activeTexture(F),R=F)}function Qe(F,ye,pe){pe===void 0&&(R===null?pe=n.TEXTURE0+Y-1:pe=R);let me=G[pe];me===void 0&&(me={type:void 0,texture:void 0},G[pe]=me),(me.type!==F||me.texture!==ye)&&(R!==pe&&(n.activeTexture(pe),R=pe),n.bindTexture(F,ye||J[F]),me.type=F,me.texture=ye)}function C(){let F=G[R];F!==void 0&&F.type!==void 0&&(n.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function w(){try{n.compressedTexImage2D(...arguments)}catch(F){F("WebGLState:",F)}}function W(){try{n.compressedTexImage3D(...arguments)}catch(F){F("WebGLState:",F)}}function ne(){try{n.texSubImage2D(...arguments)}catch(F){F("WebGLState:",F)}}function re(){try{n.texSubImage3D(...arguments)}catch(F){F("WebGLState:",F)}}function Z(){try{n.compressedTexSubImage2D(...arguments)}catch(F){F("WebGLState:",F)}}function Ne(){try{n.compressedTexSubImage3D(...arguments)}catch(F){F("WebGLState:",F)}}function ge(){try{n.texStorage2D(...arguments)}catch(F){F("WebGLState:",F)}}function ze(){try{n.texStorage3D(...arguments)}catch(F){F("WebGLState:",F)}}function ke(){try{n.texImage2D(...arguments)}catch(F){F("WebGLState:",F)}}function ae(){try{n.texImage3D(...arguments)}catch(F){F("WebGLState:",F)}}function fe(F){De.equals(F)===!1&&(n.scissor(F.x,F.y,F.z,F.w),De.copy(F))}function Xe(F){it.equals(F)===!1&&(n.viewport(F.x,F.y,F.z,F.w),it.copy(F))}function Ve(F,ye){let pe=c.get(ye);pe===void 0&&(pe=new WeakMap,c.set(ye,pe));let me=pe.get(F);me===void 0&&(me=n.getUniformBlockIndex(ye,F.name),pe.set(F,me))}function Se(F,ye){let me=c.get(ye).get(F);l.get(ye)!==me&&(n.uniformBlockBinding(ye,me,F.__bindingPointIndex),l.set(ye,me))}function Ke(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),h={},R=null,G={},u={},f=new WeakMap,d=[],p=null,g=!1,x=null,m=null,y=null,v=null,M=null,_=null,S=null,A=new Ie(0,0,0),I=0,T=!1,b=null,D=null,z=null,O=null,$=null,De.set(0,0,n.canvas.width,n.canvas.height),it.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ie,disable:he,bindFramebuffer:Te,drawBuffers:be,useProgram:Ze,setBlending:pt,setMaterial:N,setFlipSided:Je,setCullFace:Ye,setLineWidth:gt,setPolygonOffset:Ce,setScissorTest:Mt,activeTexture:Oe,bindTexture:Qe,unbindTexture:C,compressedTexImage2D:w,compressedTexImage3D:W,texImage2D:ke,texImage3D:ae,updateUBOMapping:Ve,uniformBlockBinding:Se,texStorage2D:ge,texStorage3D:ze,texSubImage2D:ne,texSubImage3D:re,compressedTexSubImage2D:Z,compressedTexSubImage3D:Ne,scissor:fe,viewport:Xe,reset:Ke}}function oM(n,e,t,i,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ve,h=new WeakMap,u,f=new WeakMap,d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(C,w){return d?new OffscreenCanvas(C,w):ka("canvas")}function g(C,w,W){let ne=1,re=Qe(C);if((re.width>W||re.height>W)&&(ne=W/Math.max(re.width,re.height)),ne<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let Z=Math.floor(ne*re.width),Ne=Math.floor(ne*re.height);u===void 0&&(u=p(Z,Ne));let ge=w?p(Z,Ne):u;return ge.width=Z,ge.height=Ne,ge.getContext("2d").drawImage(C,0,0,Z,Ne),He("WebGLRenderer: Texture has been resized from ("+re.width+"x"+re.height+") to ("+Z+"x"+Ne+")."),ge}else return"data"in C&&He("WebGLRenderer: Image in DataTexture is too big ("+re.width+"x"+re.height+")."),C;return C}function x(C){return C.generateMipmaps}function m(C){n.generateMipmap(C)}function y(C){return C.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?n.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function v(C,w,W,ne,re=!1){if(C!==null){if(n[C]!==void 0)return n[C];He("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let Z=w;if(w===n.RED&&(W===n.FLOAT&&(Z=n.R32F),W===n.HALF_FLOAT&&(Z=n.R16F),W===n.UNSIGNED_BYTE&&(Z=n.R8)),w===n.RED_INTEGER&&(W===n.UNSIGNED_BYTE&&(Z=n.R8UI),W===n.UNSIGNED_SHORT&&(Z=n.R16UI),W===n.UNSIGNED_INT&&(Z=n.R32UI),W===n.BYTE&&(Z=n.R8I),W===n.SHORT&&(Z=n.R16I),W===n.INT&&(Z=n.R32I)),w===n.RG&&(W===n.FLOAT&&(Z=n.RG32F),W===n.HALF_FLOAT&&(Z=n.RG16F),W===n.UNSIGNED_BYTE&&(Z=n.RG8)),w===n.RG_INTEGER&&(W===n.UNSIGNED_BYTE&&(Z=n.RG8UI),W===n.UNSIGNED_SHORT&&(Z=n.RG16UI),W===n.UNSIGNED_INT&&(Z=n.RG32UI),W===n.BYTE&&(Z=n.RG8I),W===n.SHORT&&(Z=n.RG16I),W===n.INT&&(Z=n.RG32I)),w===n.RGB_INTEGER&&(W===n.UNSIGNED_BYTE&&(Z=n.RGB8UI),W===n.UNSIGNED_SHORT&&(Z=n.RGB16UI),W===n.UNSIGNED_INT&&(Z=n.RGB32UI),W===n.BYTE&&(Z=n.RGB8I),W===n.SHORT&&(Z=n.RGB16I),W===n.INT&&(Z=n.RGB32I)),w===n.RGBA_INTEGER&&(W===n.UNSIGNED_BYTE&&(Z=n.RGBA8UI),W===n.UNSIGNED_SHORT&&(Z=n.RGBA16UI),W===n.UNSIGNED_INT&&(Z=n.RGBA32UI),W===n.BYTE&&(Z=n.RGBA8I),W===n.SHORT&&(Z=n.RGBA16I),W===n.INT&&(Z=n.RGBA32I)),w===n.RGB&&(W===n.UNSIGNED_INT_5_9_9_9_REV&&(Z=n.RGB9_E5),W===n.UNSIGNED_INT_10F_11F_11F_REV&&(Z=n.R11F_G11F_B10F)),w===n.RGBA){let Ne=re?Pa:dt.getTransfer(ne);W===n.FLOAT&&(Z=n.RGBA32F),W===n.HALF_FLOAT&&(Z=n.RGBA16F),W===n.UNSIGNED_BYTE&&(Z=Ne===vt?n.SRGB8_ALPHA8:n.RGBA8),W===n.UNSIGNED_SHORT_4_4_4_4&&(Z=n.RGBA4),W===n.UNSIGNED_SHORT_5_5_5_1&&(Z=n.RGB5_A1)}return(Z===n.R16F||Z===n.R32F||Z===n.RG16F||Z===n.RG32F||Z===n.RGBA16F||Z===n.RGBA32F)&&e.get("EXT_color_buffer_float"),Z}function M(C,w){let W;return C?w===null||w===os||w===Nr?W=n.DEPTH24_STENCIL8:w===Wn?W=n.DEPTH32F_STENCIL8:w===Dr&&(W=n.DEPTH24_STENCIL8,He("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===os||w===Nr?W=n.DEPTH_COMPONENT24:w===Wn?W=n.DEPTH_COMPONENT32F:w===Dr&&(W=n.DEPTH_COMPONENT16),W}function _(C,w){return x(C)===!0||C.isFramebufferTexture&&C.minFilter!==Jt&&C.minFilter!==An?Math.log2(Math.max(w.width,w.height))+1:C.mipmaps!==void 0&&C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?w.mipmaps.length:1}function S(C){let w=C.target;w.removeEventListener("dispose",S),I(w),w.isVideoTexture&&h.delete(w)}function A(C){let w=C.target;w.removeEventListener("dispose",A),b(w)}function I(C){let w=i.get(C);if(w.__webglInit===void 0)return;let W=C.source,ne=f.get(W);if(ne){let re=ne[w.__cacheKey];re.usedTimes--,re.usedTimes===0&&T(C),Object.keys(ne).length===0&&f.delete(W)}i.remove(C)}function T(C){let w=i.get(C);n.deleteTexture(w.__webglTexture);let W=C.source,ne=f.get(W);delete ne[w.__cacheKey],a.memory.textures--}function b(C){let w=i.get(C);if(C.depthTexture&&(C.depthTexture.dispose(),i.remove(C.depthTexture)),C.isWebGLCubeRenderTarget)for(let ne=0;ne<6;ne++){if(Array.isArray(w.__webglFramebuffer[ne]))for(let re=0;re<w.__webglFramebuffer[ne].length;re++)n.deleteFramebuffer(w.__webglFramebuffer[ne][re]);else n.deleteFramebuffer(w.__webglFramebuffer[ne]);w.__webglDepthbuffer&&n.deleteRenderbuffer(w.__webglDepthbuffer[ne])}else{if(Array.isArray(w.__webglFramebuffer))for(let ne=0;ne<w.__webglFramebuffer.length;ne++)n.deleteFramebuffer(w.__webglFramebuffer[ne]);else n.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&n.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&n.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let ne=0;ne<w.__webglColorRenderbuffer.length;ne++)w.__webglColorRenderbuffer[ne]&&n.deleteRenderbuffer(w.__webglColorRenderbuffer[ne]);w.__webglDepthRenderbuffer&&n.deleteRenderbuffer(w.__webglDepthRenderbuffer)}let W=C.textures;for(let ne=0,re=W.length;ne<re;ne++){let Z=i.get(W[ne]);Z.__webglTexture&&(n.deleteTexture(Z.__webglTexture),a.memory.textures--),i.remove(W[ne])}i.remove(C)}let D=0;function z(){D=0}function O(){let C=D;return C>=s.maxTextures&&He("WebGLTextures: Trying to use "+C+" texture units while this GPU supports only "+s.maxTextures),D+=1,C}function $(C){let w=[];return w.push(C.wrapS),w.push(C.wrapT),w.push(C.wrapR||0),w.push(C.magFilter),w.push(C.minFilter),w.push(C.anisotropy),w.push(C.internalFormat),w.push(C.format),w.push(C.type),w.push(C.generateMipmaps),w.push(C.premultiplyAlpha),w.push(C.flipY),w.push(C.unpackAlignment),w.push(C.colorSpace),w.join()}function Y(C,w){let W=i.get(C);if(C.isVideoTexture&&Mt(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&W.__version!==C.version){let ne=C.image;if(ne===null)He("WebGLRenderer: Texture marked for update but no image data found.");else if(ne.complete===!1)He("WebGLRenderer: Texture marked for update but image is incomplete");else{J(W,C,w);return}}else C.isExternalTexture&&(W.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,W.__webglTexture,n.TEXTURE0+w)}function Q(C,w){let W=i.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&W.__version!==C.version){J(W,C,w);return}else C.isExternalTexture&&(W.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,W.__webglTexture,n.TEXTURE0+w)}function ce(C,w){let W=i.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&W.__version!==C.version){J(W,C,w);return}t.bindTexture(n.TEXTURE_3D,W.__webglTexture,n.TEXTURE0+w)}function j(C,w){let W=i.get(C);if(C.version>0&&W.__version!==C.version){ie(W,C,w);return}t.bindTexture(n.TEXTURE_CUBE_MAP,W.__webglTexture,n.TEXTURE0+w)}let R={[El]:n.REPEAT,[gi]:n.CLAMP_TO_EDGE,[Al]:n.MIRRORED_REPEAT},G={[Jt]:n.NEAREST,[i0]:n.NEAREST_MIPMAP_NEAREST,[po]:n.NEAREST_MIPMAP_LINEAR,[An]:n.LINEAR,[hc]:n.LINEAR_MIPMAP_NEAREST,[as]:n.LINEAR_MIPMAP_LINEAR},ee={[o0]:n.NEVER,[f0]:n.ALWAYS,[l0]:n.LESS,[Hu]:n.LEQUAL,[c0]:n.EQUAL,[d0]:n.GEQUAL,[h0]:n.GREATER,[u0]:n.NOTEQUAL};function le(C,w){if(w.type===Wn&&e.has("OES_texture_float_linear")===!1&&(w.magFilter===An||w.magFilter===hc||w.magFilter===po||w.magFilter===as||w.minFilter===An||w.minFilter===hc||w.minFilter===po||w.minFilter===as)&&He("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(C,n.TEXTURE_WRAP_S,R[w.wrapS]),n.texParameteri(C,n.TEXTURE_WRAP_T,R[w.wrapT]),(C===n.TEXTURE_3D||C===n.TEXTURE_2D_ARRAY)&&n.texParameteri(C,n.TEXTURE_WRAP_R,R[w.wrapR]),n.texParameteri(C,n.TEXTURE_MAG_FILTER,G[w.magFilter]),n.texParameteri(C,n.TEXTURE_MIN_FILTER,G[w.minFilter]),w.compareFunction&&(n.texParameteri(C,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(C,n.TEXTURE_COMPARE_FUNC,ee[w.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===Jt||w.minFilter!==po&&w.minFilter!==as||w.type===Wn&&e.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||i.get(w).__currentAnisotropy){let W=e.get("EXT_texture_filter_anisotropic");n.texParameterf(C,W.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),i.get(w).__currentAnisotropy=w.anisotropy}}}function De(C,w){let W=!1;C.__webglInit===void 0&&(C.__webglInit=!0,w.addEventListener("dispose",S));let ne=w.source,re=f.get(ne);re===void 0&&(re={},f.set(ne,re));let Z=$(w);if(Z!==C.__cacheKey){re[Z]===void 0&&(re[Z]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,W=!0),re[Z].usedTimes++;let Ne=re[C.__cacheKey];Ne!==void 0&&(re[C.__cacheKey].usedTimes--,Ne.usedTimes===0&&T(w)),C.__cacheKey=Z,C.__webglTexture=re[Z].texture}return W}function it(C,w,W){return Math.floor(Math.floor(C/W)/w)}function Ge(C,w,W,ne){let Z=C.updateRanges;if(Z.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,w.width,w.height,W,ne,w.data);else{Z.sort((ae,fe)=>ae.start-fe.start);let Ne=0;for(let ae=1;ae<Z.length;ae++){let fe=Z[Ne],Xe=Z[ae],Ve=fe.start+fe.count,Se=it(Xe.start,w.width,4),Ke=it(fe.start,w.width,4);Xe.start<=Ve+1&&Se===Ke&&it(Xe.start+Xe.count-1,w.width,4)===Se?fe.count=Math.max(fe.count,Xe.start+Xe.count-fe.start):(++Ne,Z[Ne]=Xe)}Z.length=Ne+1;let ge=n.getParameter(n.UNPACK_ROW_LENGTH),ze=n.getParameter(n.UNPACK_SKIP_PIXELS),ke=n.getParameter(n.UNPACK_SKIP_ROWS);n.pixelStorei(n.UNPACK_ROW_LENGTH,w.width);for(let ae=0,fe=Z.length;ae<fe;ae++){let Xe=Z[ae],Ve=Math.floor(Xe.start/4),Se=Math.ceil(Xe.count/4),Ke=Ve%w.width,F=Math.floor(Ve/w.width),ye=Se,pe=1;n.pixelStorei(n.UNPACK_SKIP_PIXELS,Ke),n.pixelStorei(n.UNPACK_SKIP_ROWS,F),t.texSubImage2D(n.TEXTURE_2D,0,Ke,F,ye,pe,W,ne,w.data)}C.clearUpdateRanges(),n.pixelStorei(n.UNPACK_ROW_LENGTH,ge),n.pixelStorei(n.UNPACK_SKIP_PIXELS,ze),n.pixelStorei(n.UNPACK_SKIP_ROWS,ke)}}function J(C,w,W){let ne=n.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(ne=n.TEXTURE_2D_ARRAY),w.isData3DTexture&&(ne=n.TEXTURE_3D);let re=De(C,w),Z=w.source;t.bindTexture(ne,C.__webglTexture,n.TEXTURE0+W);let Ne=i.get(Z);if(Z.version!==Ne.__version||re===!0){t.activeTexture(n.TEXTURE0+W);let ge=dt.getPrimaries(dt.workingColorSpace),ze=w.colorSpace===oi?null:dt.getPrimaries(w.colorSpace),ke=w.colorSpace===oi||ge===ze?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,w.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,w.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,ke);let ae=g(w.image,!1,s.maxTextureSize);ae=Oe(w,ae);let fe=r.convert(w.format,w.colorSpace),Xe=r.convert(w.type),Ve=v(w.internalFormat,fe,Xe,w.colorSpace,w.isVideoTexture);le(ne,w);let Se,Ke=w.mipmaps,F=w.isVideoTexture!==!0,ye=Ne.__version===void 0||re===!0,pe=Z.dataReady,me=_(w,ae);if(w.isDepthTexture)Ve=M(w.format===Ur,w.type),ye&&(F?t.texStorage2D(n.TEXTURE_2D,1,Ve,ae.width,ae.height):t.texImage2D(n.TEXTURE_2D,0,Ve,ae.width,ae.height,0,fe,Xe,null));else if(w.isDataTexture)if(Ke.length>0){F&&ye&&t.texStorage2D(n.TEXTURE_2D,me,Ve,Ke[0].width,Ke[0].height);for(let oe=0,se=Ke.length;oe<se;oe++)Se=Ke[oe],F?pe&&t.texSubImage2D(n.TEXTURE_2D,oe,0,0,Se.width,Se.height,fe,Xe,Se.data):t.texImage2D(n.TEXTURE_2D,oe,Ve,Se.width,Se.height,0,fe,Xe,Se.data);w.generateMipmaps=!1}else F?(ye&&t.texStorage2D(n.TEXTURE_2D,me,Ve,ae.width,ae.height),pe&&Ge(w,ae,fe,Xe)):t.texImage2D(n.TEXTURE_2D,0,Ve,ae.width,ae.height,0,fe,Xe,ae.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){F&&ye&&t.texStorage3D(n.TEXTURE_2D_ARRAY,me,Ve,Ke[0].width,Ke[0].height,ae.depth);for(let oe=0,se=Ke.length;oe<se;oe++)if(Se=Ke[oe],w.format!==In)if(fe!==null)if(F){if(pe)if(w.layerUpdates.size>0){let Re=Zu(Se.width,Se.height,w.format,w.type);for(let je of w.layerUpdates){let Ct=Se.data.subarray(je*Re/Se.data.BYTES_PER_ELEMENT,(je+1)*Re/Se.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,oe,0,0,je,Se.width,Se.height,1,fe,Ct)}w.clearLayerUpdates()}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,oe,0,0,0,Se.width,Se.height,ae.depth,fe,Se.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,oe,Ve,Se.width,Se.height,ae.depth,0,Se.data,0,0);else He("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else F?pe&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,oe,0,0,0,Se.width,Se.height,ae.depth,fe,Xe,Se.data):t.texImage3D(n.TEXTURE_2D_ARRAY,oe,Ve,Se.width,Se.height,ae.depth,0,fe,Xe,Se.data)}else{F&&ye&&t.texStorage2D(n.TEXTURE_2D,me,Ve,Ke[0].width,Ke[0].height);for(let oe=0,se=Ke.length;oe<se;oe++)Se=Ke[oe],w.format!==In?fe!==null?F?pe&&t.compressedTexSubImage2D(n.TEXTURE_2D,oe,0,0,Se.width,Se.height,fe,Se.data):t.compressedTexImage2D(n.TEXTURE_2D,oe,Ve,Se.width,Se.height,0,Se.data):He("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):F?pe&&t.texSubImage2D(n.TEXTURE_2D,oe,0,0,Se.width,Se.height,fe,Xe,Se.data):t.texImage2D(n.TEXTURE_2D,oe,Ve,Se.width,Se.height,0,fe,Xe,Se.data)}else if(w.isDataArrayTexture)if(F){if(ye&&t.texStorage3D(n.TEXTURE_2D_ARRAY,me,Ve,ae.width,ae.height,ae.depth),pe)if(w.layerUpdates.size>0){let oe=Zu(ae.width,ae.height,w.format,w.type);for(let se of w.layerUpdates){let Re=ae.data.subarray(se*oe/ae.data.BYTES_PER_ELEMENT,(se+1)*oe/ae.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,se,ae.width,ae.height,1,fe,Xe,Re)}w.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,ae.width,ae.height,ae.depth,fe,Xe,ae.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,Ve,ae.width,ae.height,ae.depth,0,fe,Xe,ae.data);else if(w.isData3DTexture)F?(ye&&t.texStorage3D(n.TEXTURE_3D,me,Ve,ae.width,ae.height,ae.depth),pe&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,ae.width,ae.height,ae.depth,fe,Xe,ae.data)):t.texImage3D(n.TEXTURE_3D,0,Ve,ae.width,ae.height,ae.depth,0,fe,Xe,ae.data);else if(w.isFramebufferTexture){if(ye)if(F)t.texStorage2D(n.TEXTURE_2D,me,Ve,ae.width,ae.height);else{let oe=ae.width,se=ae.height;for(let Re=0;Re<me;Re++)t.texImage2D(n.TEXTURE_2D,Re,Ve,oe,se,0,fe,Xe,null),oe>>=1,se>>=1}}else if(Ke.length>0){if(F&&ye){let oe=Qe(Ke[0]);t.texStorage2D(n.TEXTURE_2D,me,Ve,oe.width,oe.height)}for(let oe=0,se=Ke.length;oe<se;oe++)Se=Ke[oe],F?pe&&t.texSubImage2D(n.TEXTURE_2D,oe,0,0,fe,Xe,Se):t.texImage2D(n.TEXTURE_2D,oe,Ve,fe,Xe,Se);w.generateMipmaps=!1}else if(F){if(ye){let oe=Qe(ae);t.texStorage2D(n.TEXTURE_2D,me,Ve,oe.width,oe.height)}pe&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,fe,Xe,ae)}else t.texImage2D(n.TEXTURE_2D,0,Ve,fe,Xe,ae);x(w)&&m(ne),Ne.__version=Z.version,w.onUpdate&&w.onUpdate(w)}C.__version=w.version}function ie(C,w,W){if(w.image.length!==6)return;let ne=De(C,w),re=w.source;t.bindTexture(n.TEXTURE_CUBE_MAP,C.__webglTexture,n.TEXTURE0+W);let Z=i.get(re);if(re.version!==Z.__version||ne===!0){t.activeTexture(n.TEXTURE0+W);let Ne=dt.getPrimaries(dt.workingColorSpace),ge=w.colorSpace===oi?null:dt.getPrimaries(w.colorSpace),ze=w.colorSpace===oi||Ne===ge?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,w.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,w.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,ze);let ke=w.isCompressedTexture||w.image[0].isCompressedTexture,ae=w.image[0]&&w.image[0].isDataTexture,fe=[];for(let se=0;se<6;se++)!ke&&!ae?fe[se]=g(w.image[se],!0,s.maxCubemapSize):fe[se]=ae?w.image[se].image:w.image[se],fe[se]=Oe(w,fe[se]);let Xe=fe[0],Ve=r.convert(w.format,w.colorSpace),Se=r.convert(w.type),Ke=v(w.internalFormat,Ve,Se,w.colorSpace),F=w.isVideoTexture!==!0,ye=Z.__version===void 0||ne===!0,pe=re.dataReady,me=_(w,Xe);le(n.TEXTURE_CUBE_MAP,w);let oe;if(ke){F&&ye&&t.texStorage2D(n.TEXTURE_CUBE_MAP,me,Ke,Xe.width,Xe.height);for(let se=0;se<6;se++){oe=fe[se].mipmaps;for(let Re=0;Re<oe.length;Re++){let je=oe[Re];w.format!==In?Ve!==null?F?pe&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,Re,0,0,je.width,je.height,Ve,je.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,Re,Ke,je.width,je.height,0,je.data):He("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):F?pe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,Re,0,0,je.width,je.height,Ve,Se,je.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,Re,Ke,je.width,je.height,0,Ve,Se,je.data)}}}else{if(oe=w.mipmaps,F&&ye){oe.length>0&&me++;let se=Qe(fe[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,me,Ke,se.width,se.height)}for(let se=0;se<6;se++)if(ae){F?pe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,0,0,0,fe[se].width,fe[se].height,Ve,Se,fe[se].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,0,Ke,fe[se].width,fe[se].height,0,Ve,Se,fe[se].data);for(let Re=0;Re<oe.length;Re++){let Ct=oe[Re].image[se].image;F?pe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,Re+1,0,0,Ct.width,Ct.height,Ve,Se,Ct.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,Re+1,Ke,Ct.width,Ct.height,0,Ve,Se,Ct.data)}}else{F?pe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,0,0,0,Ve,Se,fe[se]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,0,Ke,Ve,Se,fe[se]);for(let Re=0;Re<oe.length;Re++){let je=oe[Re];F?pe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,Re+1,0,0,Ve,Se,je.image[se]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,Re+1,Ke,Ve,Se,je.image[se])}}}x(w)&&m(n.TEXTURE_CUBE_MAP),Z.__version=re.version,w.onUpdate&&w.onUpdate(w)}C.__version=w.version}function he(C,w,W,ne,re,Z){let Ne=r.convert(W.format,W.colorSpace),ge=r.convert(W.type),ze=v(W.internalFormat,Ne,ge,W.colorSpace),ke=i.get(w),ae=i.get(W);if(ae.__renderTarget=w,!ke.__hasExternalTextures){let fe=Math.max(1,w.width>>Z),Xe=Math.max(1,w.height>>Z);re===n.TEXTURE_3D||re===n.TEXTURE_2D_ARRAY?t.texImage3D(re,Z,ze,fe,Xe,w.depth,0,Ne,ge,null):t.texImage2D(re,Z,ze,fe,Xe,0,Ne,ge,null)}t.bindFramebuffer(n.FRAMEBUFFER,C),Ce(w)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ne,re,ae.__webglTexture,0,gt(w)):(re===n.TEXTURE_2D||re>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&re<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ne,re,ae.__webglTexture,Z),t.bindFramebuffer(n.FRAMEBUFFER,null)}function Te(C,w,W){if(n.bindRenderbuffer(n.RENDERBUFFER,C),w.depthBuffer){let ne=w.depthTexture,re=ne&&ne.isDepthTexture?ne.type:null,Z=M(w.stencilBuffer,re),Ne=w.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ge=gt(w);Ce(w)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ge,Z,w.width,w.height):W?n.renderbufferStorageMultisample(n.RENDERBUFFER,ge,Z,w.width,w.height):n.renderbufferStorage(n.RENDERBUFFER,Z,w.width,w.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Ne,n.RENDERBUFFER,C)}else{let ne=w.textures;for(let re=0;re<ne.length;re++){let Z=ne[re],Ne=r.convert(Z.format,Z.colorSpace),ge=r.convert(Z.type),ze=v(Z.internalFormat,Ne,ge,Z.colorSpace),ke=gt(w);W&&Ce(w)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,ke,ze,w.width,w.height):Ce(w)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ke,ze,w.width,w.height):n.renderbufferStorage(n.RENDERBUFFER,ze,w.width,w.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function be(C,w){if(w&&w.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(n.FRAMEBUFFER,C),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let ne=i.get(w.depthTexture);ne.__renderTarget=w,(!ne.__webglTexture||w.depthTexture.image.width!==w.width||w.depthTexture.image.height!==w.height)&&(w.depthTexture.image.width=w.width,w.depthTexture.image.height=w.height,w.depthTexture.needsUpdate=!0),Y(w.depthTexture,0);let re=ne.__webglTexture,Z=gt(w);if(w.depthTexture.format===yr)Ce(w)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,re,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,re,0);else if(w.depthTexture.format===Ur)Ce(w)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,re,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,re,0);else throw new Error("Unknown depthTexture format")}function Ze(C){let w=i.get(C),W=C.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==C.depthTexture){let ne=C.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),ne){let re=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,ne.removeEventListener("dispose",re)};ne.addEventListener("dispose",re),w.__depthDisposeCallback=re}w.__boundDepthTexture=ne}if(C.depthTexture&&!w.__autoAllocateDepthBuffer){if(W)throw new Error("target.depthTexture not supported in Cube render targets");let ne=C.texture.mipmaps;ne&&ne.length>0?be(w.__webglFramebuffer[0],C):be(w.__webglFramebuffer,C)}else if(W){w.__webglDepthbuffer=[];for(let ne=0;ne<6;ne++)if(t.bindFramebuffer(n.FRAMEBUFFER,w.__webglFramebuffer[ne]),w.__webglDepthbuffer[ne]===void 0)w.__webglDepthbuffer[ne]=n.createRenderbuffer(),Te(w.__webglDepthbuffer[ne],C,!1);else{let re=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Z=w.__webglDepthbuffer[ne];n.bindRenderbuffer(n.RENDERBUFFER,Z),n.framebufferRenderbuffer(n.FRAMEBUFFER,re,n.RENDERBUFFER,Z)}}else{let ne=C.texture.mipmaps;if(ne&&ne.length>0?t.bindFramebuffer(n.FRAMEBUFFER,w.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=n.createRenderbuffer(),Te(w.__webglDepthbuffer,C,!1);else{let re=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Z=w.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,Z),n.framebufferRenderbuffer(n.FRAMEBUFFER,re,n.RENDERBUFFER,Z)}}t.bindFramebuffer(n.FRAMEBUFFER,null)}function At(C,w,W){let ne=i.get(C);w!==void 0&&he(ne.__webglFramebuffer,C,C.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),W!==void 0&&Ze(C)}function et(C){let w=C.texture,W=i.get(C),ne=i.get(w);C.addEventListener("dispose",A);let re=C.textures,Z=C.isWebGLCubeRenderTarget===!0,Ne=re.length>1;if(Ne||(ne.__webglTexture===void 0&&(ne.__webglTexture=n.createTexture()),ne.__version=w.version,a.memory.textures++),Z){W.__webglFramebuffer=[];for(let ge=0;ge<6;ge++)if(w.mipmaps&&w.mipmaps.length>0){W.__webglFramebuffer[ge]=[];for(let ze=0;ze<w.mipmaps.length;ze++)W.__webglFramebuffer[ge][ze]=n.createFramebuffer()}else W.__webglFramebuffer[ge]=n.createFramebuffer()}else{if(w.mipmaps&&w.mipmaps.length>0){W.__webglFramebuffer=[];for(let ge=0;ge<w.mipmaps.length;ge++)W.__webglFramebuffer[ge]=n.createFramebuffer()}else W.__webglFramebuffer=n.createFramebuffer();if(Ne)for(let ge=0,ze=re.length;ge<ze;ge++){let ke=i.get(re[ge]);ke.__webglTexture===void 0&&(ke.__webglTexture=n.createTexture(),a.memory.textures++)}if(C.samples>0&&Ce(C)===!1){W.__webglMultisampledFramebuffer=n.createFramebuffer(),W.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,W.__webglMultisampledFramebuffer);for(let ge=0;ge<re.length;ge++){let ze=re[ge];W.__webglColorRenderbuffer[ge]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,W.__webglColorRenderbuffer[ge]);let ke=r.convert(ze.format,ze.colorSpace),ae=r.convert(ze.type),fe=v(ze.internalFormat,ke,ae,ze.colorSpace,C.isXRRenderTarget===!0),Xe=gt(C);n.renderbufferStorageMultisample(n.RENDERBUFFER,Xe,fe,C.width,C.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ge,n.RENDERBUFFER,W.__webglColorRenderbuffer[ge])}n.bindRenderbuffer(n.RENDERBUFFER,null),C.depthBuffer&&(W.__webglDepthRenderbuffer=n.createRenderbuffer(),Te(W.__webglDepthRenderbuffer,C,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(Z){t.bindTexture(n.TEXTURE_CUBE_MAP,ne.__webglTexture),le(n.TEXTURE_CUBE_MAP,w);for(let ge=0;ge<6;ge++)if(w.mipmaps&&w.mipmaps.length>0)for(let ze=0;ze<w.mipmaps.length;ze++)he(W.__webglFramebuffer[ge][ze],C,w,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ge,ze);else he(W.__webglFramebuffer[ge],C,w,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0);x(w)&&m(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ne){for(let ge=0,ze=re.length;ge<ze;ge++){let ke=re[ge],ae=i.get(ke),fe=n.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(fe=C.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(fe,ae.__webglTexture),le(fe,ke),he(W.__webglFramebuffer,C,ke,n.COLOR_ATTACHMENT0+ge,fe,0),x(ke)&&m(fe)}t.unbindTexture()}else{let ge=n.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(ge=C.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(ge,ne.__webglTexture),le(ge,w),w.mipmaps&&w.mipmaps.length>0)for(let ze=0;ze<w.mipmaps.length;ze++)he(W.__webglFramebuffer[ze],C,w,n.COLOR_ATTACHMENT0,ge,ze);else he(W.__webglFramebuffer,C,w,n.COLOR_ATTACHMENT0,ge,0);x(w)&&m(ge),t.unbindTexture()}C.depthBuffer&&Ze(C)}function pt(C){let w=C.textures;for(let W=0,ne=w.length;W<ne;W++){let re=w[W];if(x(re)){let Z=y(C),Ne=i.get(re).__webglTexture;t.bindTexture(Z,Ne),m(Z),t.unbindTexture()}}}let N=[],Je=[];function Ye(C){if(C.samples>0){if(Ce(C)===!1){let w=C.textures,W=C.width,ne=C.height,re=n.COLOR_BUFFER_BIT,Z=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Ne=i.get(C),ge=w.length>1;if(ge)for(let ke=0;ke<w.length;ke++)t.bindFramebuffer(n.FRAMEBUFFER,Ne.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ke,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,Ne.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ke,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,Ne.__webglMultisampledFramebuffer);let ze=C.texture.mipmaps;ze&&ze.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ne.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ne.__webglFramebuffer);for(let ke=0;ke<w.length;ke++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(re|=n.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(re|=n.STENCIL_BUFFER_BIT)),ge){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Ne.__webglColorRenderbuffer[ke]);let ae=i.get(w[ke]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,ae,0)}n.blitFramebuffer(0,0,W,ne,0,0,W,ne,re,n.NEAREST),l===!0&&(N.length=0,Je.length=0,N.push(n.COLOR_ATTACHMENT0+ke),C.depthBuffer&&C.resolveDepthBuffer===!1&&(N.push(Z),Je.push(Z),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,Je)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,N))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),ge)for(let ke=0;ke<w.length;ke++){t.bindFramebuffer(n.FRAMEBUFFER,Ne.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ke,n.RENDERBUFFER,Ne.__webglColorRenderbuffer[ke]);let ae=i.get(w[ke]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,Ne.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ke,n.TEXTURE_2D,ae,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ne.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.resolveDepthBuffer===!1&&l){let w=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[w])}}}function gt(C){return Math.min(s.maxSamples,C.samples)}function Ce(C){let w=i.get(C);return C.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function Mt(C){let w=a.render.frame;h.get(C)!==w&&(h.set(C,w),C.update())}function Oe(C,w){let W=C.colorSpace,ne=C.format,re=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||W!==ws&&W!==oi&&(dt.getTransfer(W)===vt?(ne!==In||re!==ai)&&He("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):at("WebGLTextures: Unsupported texture color space:",W)),w}function Qe(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=O,this.resetTextureUnits=z,this.setTexture2D=Y,this.setTexture2DArray=Q,this.setTexture3D=ce,this.setTextureCube=j,this.rebindTextures=At,this.setupRenderTarget=et,this.updateRenderTargetMipmap=pt,this.updateMultisampleRenderTarget=Ye,this.setupDepthRenderbuffer=Ze,this.setupFrameBufferTexture=he,this.useMultisampledRTT=Ce}function lM(n,e){function t(i,s=oi){let r,a=dt.getTransfer(s);if(i===ai)return n.UNSIGNED_BYTE;if(i===dc)return n.UNSIGNED_SHORT_4_4_4_4;if(i===fc)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Ou)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===zu)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Uu)return n.BYTE;if(i===Fu)return n.SHORT;if(i===Dr)return n.UNSIGNED_SHORT;if(i===uc)return n.INT;if(i===os)return n.UNSIGNED_INT;if(i===Wn)return n.FLOAT;if(i===ks)return n.HALF_FLOAT;if(i===Bu)return n.ALPHA;if(i===Vu)return n.RGB;if(i===In)return n.RGBA;if(i===yr)return n.DEPTH_COMPONENT;if(i===Ur)return n.DEPTH_STENCIL;if(i===Ls)return n.RED;if(i===pc)return n.RED_INTEGER;if(i===mc)return n.RG;if(i===xc)return n.RG_INTEGER;if(i===gc)return n.RGBA_INTEGER;if(i===mo||i===xo||i===go||i===yo)if(a===vt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===mo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===xo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===go)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===yo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===mo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===xo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===go)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===yo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===yc||i===vc||i===bc||i===_c)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===yc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===vc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===bc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===_c)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Mc||i===Sc||i===wc)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Mc||i===Sc)return a===vt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===wc)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Tc||i===Ec||i===Ac||i===Cc||i===Rc||i===Pc||i===Ic||i===kc||i===Lc||i===Dc||i===Nc||i===Uc||i===Fc||i===Oc)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Tc)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Ec)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Ac)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Cc)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Rc)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Pc)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Ic)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===kc)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Lc)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Dc)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Nc)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Uc)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Fc)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Oc)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===zc||i===Bc||i===Vc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===zc)return a===vt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Bc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Vc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Hc||i===Gc||i===Wc||i===$c)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===Hc)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Gc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Wc)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===$c)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Nr?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var cM=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,hM=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,ld=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new Xa(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new Bn({vertexShader:cM,fragmentShader:hM,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new $e(new ii(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},cd=class extends Fi{constructor(e,t){super();let i=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,p=null,g=typeof XRWebGLBinding<"u",x=new ld,m={},y=t.getContextAttributes(),v=null,M=null,_=[],S=[],A=new ve,I=null,T=new sn;T.viewport=new Tt;let b=new sn;b.viewport=new Tt;let D=[T,b],z=new Ql,O=null,$=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(J){let ie=_[J];return ie===void 0&&(ie=new wr,_[J]=ie),ie.getTargetRaySpace()},this.getControllerGrip=function(J){let ie=_[J];return ie===void 0&&(ie=new wr,_[J]=ie),ie.getGripSpace()},this.getHand=function(J){let ie=_[J];return ie===void 0&&(ie=new wr,_[J]=ie),ie.getHandSpace()};function Y(J){let ie=S.indexOf(J.inputSource);if(ie===-1)return;let he=_[ie];he!==void 0&&(he.update(J.inputSource,J.frame,c||a),he.dispatchEvent({type:J.type,data:J.inputSource}))}function Q(){s.removeEventListener("select",Y),s.removeEventListener("selectstart",Y),s.removeEventListener("selectend",Y),s.removeEventListener("squeeze",Y),s.removeEventListener("squeezestart",Y),s.removeEventListener("squeezeend",Y),s.removeEventListener("end",Q),s.removeEventListener("inputsourceschange",ce);for(let J=0;J<_.length;J++){let ie=S[J];ie!==null&&(S[J]=null,_[J].disconnect(ie))}O=null,$=null,x.reset();for(let J in m)delete m[J];e.setRenderTarget(v),d=null,f=null,u=null,s=null,M=null,Ge.stop(),i.isPresenting=!1,e.setPixelRatio(I),e.setSize(A.width,A.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(J){r=J,i.isPresenting===!0&&He("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(J){o=J,i.isPresenting===!0&&He("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(J){c=J},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&g&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(J){if(s=J,s!==null){if(v=e.getRenderTarget(),s.addEventListener("select",Y),s.addEventListener("selectstart",Y),s.addEventListener("selectend",Y),s.addEventListener("squeeze",Y),s.addEventListener("squeezestart",Y),s.addEventListener("squeezeend",Y),s.addEventListener("end",Q),s.addEventListener("inputsourceschange",ce),y.xrCompatible!==!0&&await t.makeXRCompatible(),I=e.getPixelRatio(),e.getSize(A),g&&"createProjectionLayer"in XRWebGLBinding.prototype){let he=null,Te=null,be=null;y.depth&&(be=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,he=y.stencil?Ur:yr,Te=y.stencil?Nr:os);let Ze={colorFormat:t.RGBA8,depthFormat:be,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(Ze),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),M=new yi(f.textureWidth,f.textureHeight,{format:In,type:ai,depthTexture:new $a(f.textureWidth,f.textureHeight,Te,void 0,void 0,void 0,void 0,void 0,void 0,he),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{let he={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,t,he),s.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),M=new yi(d.framebufferWidth,d.framebufferHeight,{format:In,type:ai,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Ge.setContext(s),Ge.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function ce(J){for(let ie=0;ie<J.removed.length;ie++){let he=J.removed[ie],Te=S.indexOf(he);Te>=0&&(S[Te]=null,_[Te].disconnect(he))}for(let ie=0;ie<J.added.length;ie++){let he=J.added[ie],Te=S.indexOf(he);if(Te===-1){for(let Ze=0;Ze<_.length;Ze++)if(Ze>=S.length){S.push(he),Te=Ze;break}else if(S[Ze]===null){S[Ze]=he,Te=Ze;break}if(Te===-1)break}let be=_[Te];be&&be.connect(he)}}let j=new U,R=new U;function G(J,ie,he){j.setFromMatrixPosition(ie.matrixWorld),R.setFromMatrixPosition(he.matrixWorld);let Te=j.distanceTo(R),be=ie.projectionMatrix.elements,Ze=he.projectionMatrix.elements,At=be[14]/(be[10]-1),et=be[14]/(be[10]+1),pt=(be[9]+1)/be[5],N=(be[9]-1)/be[5],Je=(be[8]-1)/be[0],Ye=(Ze[8]+1)/Ze[0],gt=At*Je,Ce=At*Ye,Mt=Te/(-Je+Ye),Oe=Mt*-Je;if(ie.matrixWorld.decompose(J.position,J.quaternion,J.scale),J.translateX(Oe),J.translateZ(Mt),J.matrixWorld.compose(J.position,J.quaternion,J.scale),J.matrixWorldInverse.copy(J.matrixWorld).invert(),be[10]===-1)J.projectionMatrix.copy(ie.projectionMatrix),J.projectionMatrixInverse.copy(ie.projectionMatrixInverse);else{let Qe=At+Mt,C=et+Mt,w=gt-Oe,W=Ce+(Te-Oe),ne=pt*et/C*Qe,re=N*et/C*Qe;J.projectionMatrix.makePerspective(w,W,ne,re,Qe,C),J.projectionMatrixInverse.copy(J.projectionMatrix).invert()}}function ee(J,ie){ie===null?J.matrixWorld.copy(J.matrix):J.matrixWorld.multiplyMatrices(ie.matrixWorld,J.matrix),J.matrixWorldInverse.copy(J.matrixWorld).invert()}this.updateCamera=function(J){if(s===null)return;let ie=J.near,he=J.far;x.texture!==null&&(x.depthNear>0&&(ie=x.depthNear),x.depthFar>0&&(he=x.depthFar)),z.near=b.near=T.near=ie,z.far=b.far=T.far=he,(O!==z.near||$!==z.far)&&(s.updateRenderState({depthNear:z.near,depthFar:z.far}),O=z.near,$=z.far),z.layers.mask=J.layers.mask|6,T.layers.mask=z.layers.mask&3,b.layers.mask=z.layers.mask&5;let Te=J.parent,be=z.cameras;ee(z,Te);for(let Ze=0;Ze<be.length;Ze++)ee(be[Ze],Te);be.length===2?G(z,T,b):z.projectionMatrix.copy(T.projectionMatrix),le(J,z,Te)};function le(J,ie,he){he===null?J.matrix.copy(ie.matrixWorld):(J.matrix.copy(he.matrixWorld),J.matrix.invert(),J.matrix.multiply(ie.matrixWorld)),J.matrix.decompose(J.position,J.quaternion,J.scale),J.updateMatrixWorld(!0),J.projectionMatrix.copy(ie.projectionMatrix),J.projectionMatrixInverse.copy(ie.projectionMatrixInverse),J.isPerspectiveCamera&&(J.fov=_r*2*Math.atan(1/J.projectionMatrix.elements[5]),J.zoom=1)}this.getCamera=function(){return z},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(J){l=J,f!==null&&(f.fixedFoveation=J),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=J)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(z)},this.getCameraTexture=function(J){return m[J]};let De=null;function it(J,ie){if(h=ie.getViewerPose(c||a),p=ie,h!==null){let he=h.views;d!==null&&(e.setRenderTargetFramebuffer(M,d.framebuffer),e.setRenderTarget(M));let Te=!1;he.length!==z.cameras.length&&(z.cameras.length=0,Te=!0);for(let et=0;et<he.length;et++){let pt=he[et],N=null;if(d!==null)N=d.getViewport(pt);else{let Ye=u.getViewSubImage(f,pt);N=Ye.viewport,et===0&&(e.setRenderTargetTextures(M,Ye.colorTexture,Ye.depthStencilTexture),e.setRenderTarget(M))}let Je=D[et];Je===void 0&&(Je=new sn,Je.layers.enable(et),Je.viewport=new Tt,D[et]=Je),Je.matrix.fromArray(pt.transform.matrix),Je.matrix.decompose(Je.position,Je.quaternion,Je.scale),Je.projectionMatrix.fromArray(pt.projectionMatrix),Je.projectionMatrixInverse.copy(Je.projectionMatrix).invert(),Je.viewport.set(N.x,N.y,N.width,N.height),et===0&&(z.matrix.copy(Je.matrix),z.matrix.decompose(z.position,z.quaternion,z.scale)),Te===!0&&z.cameras.push(Je)}let be=s.enabledFeatures;if(be&&be.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&g){u=i.getBinding();let et=u.getDepthInformation(he[0]);et&&et.isValid&&et.texture&&x.init(et,s.renderState)}if(be&&be.includes("camera-access")&&g){e.state.unbindTexture(),u=i.getBinding();for(let et=0;et<he.length;et++){let pt=he[et].camera;if(pt){let N=m[pt];N||(N=new Xa,m[pt]=N);let Je=u.getCameraImage(pt);N.sourceTexture=Je}}}}for(let he=0;he<_.length;he++){let Te=S[he],be=_[he];Te!==null&&be!==void 0&&be.update(Te,ie,c||a)}De&&De(J,ie),ie.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:ie}),p=null}let Ge=new X0;Ge.setAnimationLoop(it),this.setAnimationLoop=function(J){De=J},this.dispose=function(){}}},Us=new yn,uM=new nt;function dM(n,e){function t(x,m){x.matrixAutoUpdate===!0&&x.updateMatrix(),m.value.copy(x.matrix)}function i(x,m){m.color.getRGB(x.fogColor.value,Xu(n)),m.isFog?(x.fogNear.value=m.near,x.fogFar.value=m.far):m.isFogExp2&&(x.fogDensity.value=m.density)}function s(x,m,y,v,M){m.isMeshBasicMaterial||m.isMeshLambertMaterial?r(x,m):m.isMeshToonMaterial?(r(x,m),u(x,m)):m.isMeshPhongMaterial?(r(x,m),h(x,m)):m.isMeshStandardMaterial?(r(x,m),f(x,m),m.isMeshPhysicalMaterial&&d(x,m,M)):m.isMeshMatcapMaterial?(r(x,m),p(x,m)):m.isMeshDepthMaterial?r(x,m):m.isMeshDistanceMaterial?(r(x,m),g(x,m)):m.isMeshNormalMaterial?r(x,m):m.isLineBasicMaterial?(a(x,m),m.isLineDashedMaterial&&o(x,m)):m.isPointsMaterial?l(x,m,y,v):m.isSpriteMaterial?c(x,m):m.isShadowMaterial?(x.color.value.copy(m.color),x.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(x,m){x.opacity.value=m.opacity,m.color&&x.diffuse.value.copy(m.color),m.emissive&&x.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(x.map.value=m.map,t(m.map,x.mapTransform)),m.alphaMap&&(x.alphaMap.value=m.alphaMap,t(m.alphaMap,x.alphaMapTransform)),m.bumpMap&&(x.bumpMap.value=m.bumpMap,t(m.bumpMap,x.bumpMapTransform),x.bumpScale.value=m.bumpScale,m.side===Yt&&(x.bumpScale.value*=-1)),m.normalMap&&(x.normalMap.value=m.normalMap,t(m.normalMap,x.normalMapTransform),x.normalScale.value.copy(m.normalScale),m.side===Yt&&x.normalScale.value.negate()),m.displacementMap&&(x.displacementMap.value=m.displacementMap,t(m.displacementMap,x.displacementMapTransform),x.displacementScale.value=m.displacementScale,x.displacementBias.value=m.displacementBias),m.emissiveMap&&(x.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,x.emissiveMapTransform)),m.specularMap&&(x.specularMap.value=m.specularMap,t(m.specularMap,x.specularMapTransform)),m.alphaTest>0&&(x.alphaTest.value=m.alphaTest);let y=e.get(m),v=y.envMap,M=y.envMapRotation;v&&(x.envMap.value=v,Us.copy(M),Us.x*=-1,Us.y*=-1,Us.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(Us.y*=-1,Us.z*=-1),x.envMapRotation.value.setFromMatrix4(uM.makeRotationFromEuler(Us)),x.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,x.reflectivity.value=m.reflectivity,x.ior.value=m.ior,x.refractionRatio.value=m.refractionRatio),m.lightMap&&(x.lightMap.value=m.lightMap,x.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,x.lightMapTransform)),m.aoMap&&(x.aoMap.value=m.aoMap,x.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,x.aoMapTransform))}function a(x,m){x.diffuse.value.copy(m.color),x.opacity.value=m.opacity,m.map&&(x.map.value=m.map,t(m.map,x.mapTransform))}function o(x,m){x.dashSize.value=m.dashSize,x.totalSize.value=m.dashSize+m.gapSize,x.scale.value=m.scale}function l(x,m,y,v){x.diffuse.value.copy(m.color),x.opacity.value=m.opacity,x.size.value=m.size*y,x.scale.value=v*.5,m.map&&(x.map.value=m.map,t(m.map,x.uvTransform)),m.alphaMap&&(x.alphaMap.value=m.alphaMap,t(m.alphaMap,x.alphaMapTransform)),m.alphaTest>0&&(x.alphaTest.value=m.alphaTest)}function c(x,m){x.diffuse.value.copy(m.color),x.opacity.value=m.opacity,x.rotation.value=m.rotation,m.map&&(x.map.value=m.map,t(m.map,x.mapTransform)),m.alphaMap&&(x.alphaMap.value=m.alphaMap,t(m.alphaMap,x.alphaMapTransform)),m.alphaTest>0&&(x.alphaTest.value=m.alphaTest)}function h(x,m){x.specular.value.copy(m.specular),x.shininess.value=Math.max(m.shininess,1e-4)}function u(x,m){m.gradientMap&&(x.gradientMap.value=m.gradientMap)}function f(x,m){x.metalness.value=m.metalness,m.metalnessMap&&(x.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,x.metalnessMapTransform)),x.roughness.value=m.roughness,m.roughnessMap&&(x.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,x.roughnessMapTransform)),m.envMap&&(x.envMapIntensity.value=m.envMapIntensity)}function d(x,m,y){x.ior.value=m.ior,m.sheen>0&&(x.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),x.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(x.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,x.sheenColorMapTransform)),m.sheenRoughnessMap&&(x.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,x.sheenRoughnessMapTransform))),m.clearcoat>0&&(x.clearcoat.value=m.clearcoat,x.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(x.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,x.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(x.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,x.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(x.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,x.clearcoatNormalMapTransform),x.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Yt&&x.clearcoatNormalScale.value.negate())),m.dispersion>0&&(x.dispersion.value=m.dispersion),m.iridescence>0&&(x.iridescence.value=m.iridescence,x.iridescenceIOR.value=m.iridescenceIOR,x.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],x.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(x.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,x.iridescenceMapTransform)),m.iridescenceThicknessMap&&(x.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,x.iridescenceThicknessMapTransform))),m.transmission>0&&(x.transmission.value=m.transmission,x.transmissionSamplerMap.value=y.texture,x.transmissionSamplerSize.value.set(y.width,y.height),m.transmissionMap&&(x.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,x.transmissionMapTransform)),x.thickness.value=m.thickness,m.thicknessMap&&(x.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,x.thicknessMapTransform)),x.attenuationDistance.value=m.attenuationDistance,x.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(x.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(x.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,x.anisotropyMapTransform))),x.specularIntensity.value=m.specularIntensity,x.specularColor.value.copy(m.specularColor),m.specularColorMap&&(x.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,x.specularColorMapTransform)),m.specularIntensityMap&&(x.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,x.specularIntensityMapTransform))}function p(x,m){m.matcap&&(x.matcap.value=m.matcap)}function g(x,m){let y=e.get(m).light;x.referencePosition.value.setFromMatrixPosition(y.matrixWorld),x.nearDistance.value=y.shadow.camera.near,x.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function fM(n,e,t,i){let s={},r={},a=[],o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(y,v){let M=v.program;i.uniformBlockBinding(y,M)}function c(y,v){let M=s[y.id];M===void 0&&(p(y),M=h(y),s[y.id]=M,y.addEventListener("dispose",x));let _=v.program;i.updateUBOMapping(y,_);let S=e.render.frame;r[y.id]!==S&&(f(y),r[y.id]=S)}function h(y){let v=u();y.__bindingPointIndex=v;let M=n.createBuffer(),_=y.__size,S=y.usage;return n.bindBuffer(n.UNIFORM_BUFFER,M),n.bufferData(n.UNIFORM_BUFFER,_,S),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,v,M),M}function u(){for(let y=0;y<o;y++)if(a.indexOf(y)===-1)return a.push(y),y;return at("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(y){let v=s[y.id],M=y.uniforms,_=y.__cache;n.bindBuffer(n.UNIFORM_BUFFER,v);for(let S=0,A=M.length;S<A;S++){let I=Array.isArray(M[S])?M[S]:[M[S]];for(let T=0,b=I.length;T<b;T++){let D=I[T];if(d(D,S,T,_)===!0){let z=D.__offset,O=Array.isArray(D.value)?D.value:[D.value],$=0;for(let Y=0;Y<O.length;Y++){let Q=O[Y],ce=g(Q);typeof Q=="number"||typeof Q=="boolean"?(D.__data[0]=Q,n.bufferSubData(n.UNIFORM_BUFFER,z+$,D.__data)):Q.isMatrix3?(D.__data[0]=Q.elements[0],D.__data[1]=Q.elements[1],D.__data[2]=Q.elements[2],D.__data[3]=0,D.__data[4]=Q.elements[3],D.__data[5]=Q.elements[4],D.__data[6]=Q.elements[5],D.__data[7]=0,D.__data[8]=Q.elements[6],D.__data[9]=Q.elements[7],D.__data[10]=Q.elements[8],D.__data[11]=0):(Q.toArray(D.__data,$),$+=ce.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,z,D.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function d(y,v,M,_){let S=y.value,A=v+"_"+M;if(_[A]===void 0)return typeof S=="number"||typeof S=="boolean"?_[A]=S:_[A]=S.clone(),!0;{let I=_[A];if(typeof S=="number"||typeof S=="boolean"){if(I!==S)return _[A]=S,!0}else if(I.equals(S)===!1)return I.copy(S),!0}return!1}function p(y){let v=y.uniforms,M=0,_=16;for(let A=0,I=v.length;A<I;A++){let T=Array.isArray(v[A])?v[A]:[v[A]];for(let b=0,D=T.length;b<D;b++){let z=T[b],O=Array.isArray(z.value)?z.value:[z.value];for(let $=0,Y=O.length;$<Y;$++){let Q=O[$],ce=g(Q),j=M%_,R=j%ce.boundary,G=j+R;M+=R,G!==0&&_-G<ce.storage&&(M+=_-G),z.__data=new Float32Array(ce.storage/Float32Array.BYTES_PER_ELEMENT),z.__offset=M,M+=ce.storage}}}let S=M%_;return S>0&&(M+=_-S),y.__size=M,y.__cache={},this}function g(y){let v={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(v.boundary=4,v.storage=4):y.isVector2?(v.boundary=8,v.storage=8):y.isVector3||y.isColor?(v.boundary=16,v.storage=12):y.isVector4?(v.boundary=16,v.storage=16):y.isMatrix3?(v.boundary=48,v.storage=48):y.isMatrix4?(v.boundary=64,v.storage=64):y.isTexture?He("WebGLRenderer: Texture samplers can not be part of an uniforms group."):He("WebGLRenderer: Unsupported uniform value type.",y),v}function x(y){let v=y.target;v.removeEventListener("dispose",x);let M=a.indexOf(v.__bindingPointIndex);a.splice(M,1),n.deleteBuffer(s[v.id]),delete s[v.id],delete r[v.id]}function m(){for(let y in s)n.deleteBuffer(s[y]);a=[],s={},r={}}return{bind:l,update:c,dispose:m}}var pM=new Uint16Array([11481,15204,11534,15171,11808,15015,12385,14843,12894,14716,13396,14600,13693,14483,13976,14366,14237,14171,14405,13961,14511,13770,14605,13598,14687,13444,14760,13305,14822,13066,14876,12857,14923,12675,14963,12517,14997,12379,15025,12230,15049,12023,15070,11843,15086,11687,15100,11551,15111,11433,15120,11330,15127,11217,15132,11060,15135,10922,15138,10801,15139,10695,15139,10600,13012,14923,13020,14917,13064,14886,13176,14800,13349,14666,13513,14526,13724,14398,13960,14230,14200,14020,14383,13827,14488,13651,14583,13491,14667,13348,14740,13132,14803,12908,14856,12713,14901,12542,14938,12394,14968,12241,14992,12017,15010,11822,15024,11654,15034,11507,15041,11380,15044,11269,15044,11081,15042,10913,15037,10764,15031,10635,15023,10520,15014,10419,15003,10330,13657,14676,13658,14673,13670,14660,13698,14622,13750,14547,13834,14442,13956,14317,14112,14093,14291,13889,14407,13704,14499,13538,14586,13389,14664,13201,14733,12966,14792,12758,14842,12577,14882,12418,14915,12272,14940,12033,14959,11826,14972,11646,14980,11490,14983,11355,14983,11212,14979,11008,14971,10830,14961,10675,14950,10540,14936,10420,14923,10315,14909,10204,14894,10041,14089,14460,14090,14459,14096,14452,14112,14431,14141,14388,14186,14305,14252,14130,14341,13941,14399,13756,14467,13585,14539,13430,14610,13272,14677,13026,14737,12808,14790,12617,14833,12449,14869,12303,14896,12065,14916,11845,14929,11655,14937,11490,14939,11347,14936,11184,14930,10970,14921,10783,14912,10621,14900,10480,14885,10356,14867,10247,14848,10062,14827,9894,14805,9745,14400,14208,14400,14206,14402,14198,14406,14174,14415,14122,14427,14035,14444,13913,14469,13767,14504,13613,14548,13463,14598,13324,14651,13082,14704,12858,14752,12658,14795,12483,14831,12330,14860,12106,14881,11875,14895,11675,14903,11501,14905,11351,14903,11178,14900,10953,14892,10757,14880,10589,14865,10442,14847,10313,14827,10162,14805,9965,14782,9792,14757,9642,14731,9507,14562,13883,14562,13883,14563,13877,14566,13862,14570,13830,14576,13773,14584,13689,14595,13582,14613,13461,14637,13336,14668,13120,14704,12897,14741,12695,14776,12516,14808,12358,14835,12150,14856,11910,14870,11701,14878,11519,14882,11361,14884,11187,14880,10951,14871,10748,14858,10572,14842,10418,14823,10286,14801,10099,14777,9897,14751,9722,14725,9567,14696,9430,14666,9309,14702,13604,14702,13604,14702,13600,14703,13591,14705,13570,14707,13533,14709,13477,14712,13400,14718,13305,14727,13106,14743,12907,14762,12716,14784,12539,14807,12380,14827,12190,14844,11943,14855,11727,14863,11539,14870,11376,14871,11204,14868,10960,14858,10748,14845,10565,14829,10406,14809,10269,14786,10058,14761,9852,14734,9671,14705,9512,14674,9374,14641,9253,14608,9076,14821,13366,14821,13365,14821,13364,14821,13358,14821,13344,14821,13320,14819,13252,14817,13145,14815,13011,14814,12858,14817,12698,14823,12539,14832,12389,14841,12214,14850,11968,14856,11750,14861,11558,14866,11390,14867,11226,14862,10972,14853,10754,14840,10565,14823,10401,14803,10259,14780,10032,14754,9820,14725,9635,14694,9473,14661,9333,14627,9203,14593,8988,14557,8798,14923,13014,14922,13014,14922,13012,14922,13004,14920,12987,14919,12957,14915,12907,14909,12834,14902,12738,14894,12623,14888,12498,14883,12370,14880,12203,14878,11970,14875,11759,14873,11569,14874,11401,14872,11243,14865,10986,14855,10762,14842,10568,14825,10401,14804,10255,14781,10017,14754,9799,14725,9611,14692,9445,14658,9301,14623,9139,14587,8920,14548,8729,14509,8562,15008,12672,15008,12672,15008,12671,15007,12667,15005,12656,15001,12637,14997,12605,14989,12556,14978,12490,14966,12407,14953,12313,14940,12136,14927,11934,14914,11742,14903,11563,14896,11401,14889,11247,14879,10992,14866,10767,14851,10570,14833,10400,14812,10252,14789,10007,14761,9784,14731,9592,14698,9424,14663,9279,14627,9088,14588,8868,14548,8676,14508,8508,14467,8360,15080,12386,15080,12386,15079,12385,15078,12383,15076,12378,15072,12367,15066,12347,15057,12315,15045,12253,15030,12138,15012,11998,14993,11845,14972,11685,14951,11530,14935,11383,14920,11228,14904,10981,14887,10762,14870,10567,14850,10397,14827,10248,14803,9997,14774,9771,14743,9578,14710,9407,14674,9259,14637,9048,14596,8826,14555,8632,14514,8464,14471,8317,14427,8182,15139,12008,15139,12008,15138,12008,15137,12007,15135,12003,15130,11990,15124,11969,15115,11929,15102,11872,15086,11794,15064,11693,15041,11581,15013,11459,14987,11336,14966,11170,14944,10944,14921,10738,14898,10552,14875,10387,14850,10239,14824,9983,14794,9758,14762,9563,14728,9392,14692,9244,14653,9014,14611,8791,14569,8597,14526,8427,14481,8281,14436,8110,14391,7885,15188,11617,15188,11617,15187,11617,15186,11618,15183,11617,15179,11612,15173,11601,15163,11581,15150,11546,15133,11495,15110,11427,15083,11346,15051,11246,15024,11057,14996,10868,14967,10687,14938,10517,14911,10362,14882,10206,14853,9956,14821,9737,14787,9543,14752,9375,14715,9228,14675,8980,14632,8760,14589,8565,14544,8395,14498,8248,14451,8049,14404,7824,14357,7630,15228,11298,15228,11298,15227,11299,15226,11301,15223,11303,15219,11302,15213,11299,15204,11290,15191,11271,15174,11217,15150,11129,15119,11015,15087,10886,15057,10744,15024,10599,14990,10455,14957,10318,14924,10143,14891,9911,14856,9701,14820,9516,14782,9352,14744,9200,14703,8946,14659,8725,14615,8533,14568,8366,14521,8220,14472,7992,14423,7770,14374,7578,14315,7408,15260,10819,15260,10819,15259,10822,15258,10826,15256,10832,15251,10836,15246,10841,15237,10838,15225,10821,15207,10788,15183,10734,15151,10660,15120,10571,15087,10469,15049,10359,15012,10249,14974,10041,14937,9837,14900,9647,14860,9475,14820,9320,14779,9147,14736,8902,14691,8688,14646,8499,14598,8335,14549,8189,14499,7940,14448,7720,14397,7529,14347,7363,14256,7218,15285,10410,15285,10411,15285,10413,15284,10418,15282,10425,15278,10434,15272,10442,15264,10449,15252,10445,15235,10433,15210,10403,15179,10358,15149,10301,15113,10218,15073,10059,15033,9894,14991,9726,14951,9565,14909,9413,14865,9273,14822,9073,14777,8845,14730,8641,14682,8459,14633,8300,14583,8129,14531,7883,14479,7670,14426,7482,14373,7321,14305,7176,14201,6939,15305,9939,15305,9940,15305,9945,15304,9955,15302,9967,15298,9989,15293,10010,15286,10033,15274,10044,15258,10045,15233,10022,15205,9975,15174,9903,15136,9808,15095,9697,15053,9578,15009,9451,14965,9327,14918,9198,14871,8973,14825,8766,14775,8579,14725,8408,14675,8259,14622,8058,14569,7821,14515,7615,14460,7435,14405,7276,14350,7108,14256,6866,14149,6653,15321,9444,15321,9445,15321,9448,15320,9458,15317,9470,15314,9490,15310,9515,15302,9540,15292,9562,15276,9579,15251,9577,15226,9559,15195,9519,15156,9463,15116,9389,15071,9304,15025,9208,14978,9023,14927,8838,14878,8661,14827,8496,14774,8344,14722,8206,14667,7973,14612,7749,14556,7555,14499,7382,14443,7229,14385,7025,14322,6791,14210,6588,14100,6409,15333,8920,15333,8921,15332,8927,15332,8943,15329,8965,15326,9002,15322,9048,15316,9106,15307,9162,15291,9204,15267,9221,15244,9221,15212,9196,15175,9134,15133,9043,15088,8930,15040,8801,14990,8665,14938,8526,14886,8391,14830,8261,14775,8087,14719,7866,14661,7664,14603,7482,14544,7322,14485,7178,14426,6936,14367,6713,14281,6517,14166,6348,14054,6198,15341,8360,15341,8361,15341,8366,15341,8379,15339,8399,15336,8431,15332,8473,15326,8527,15318,8585,15302,8632,15281,8670,15258,8690,15227,8690,15191,8664,15149,8612,15104,8543,15055,8456,15001,8360,14948,8259,14892,8122,14834,7923,14776,7734,14716,7558,14656,7397,14595,7250,14534,7070,14472,6835,14410,6628,14350,6443,14243,6283,14125,6135,14010,5889,15348,7715,15348,7717,15348,7725,15347,7745,15345,7780,15343,7836,15339,7905,15334,8e3,15326,8103,15310,8193,15293,8239,15270,8270,15240,8287,15204,8283,15163,8260,15118,8223,15067,8143,15014,8014,14958,7873,14899,7723,14839,7573,14778,7430,14715,7293,14652,7164,14588,6931,14524,6720,14460,6531,14396,6362,14330,6210,14207,6015,14086,5781,13969,5576,15352,7114,15352,7116,15352,7128,15352,7159,15350,7195,15348,7237,15345,7299,15340,7374,15332,7457,15317,7544,15301,7633,15280,7703,15251,7754,15216,7775,15176,7767,15131,7733,15079,7670,15026,7588,14967,7492,14906,7387,14844,7278,14779,7171,14714,6965,14648,6770,14581,6587,14515,6420,14448,6269,14382,6123,14299,5881,14172,5665,14049,5477,13929,5310,15355,6329,15355,6330,15355,6339,15355,6362,15353,6410,15351,6472,15349,6572,15344,6688,15337,6835,15323,6985,15309,7142,15287,7220,15260,7277,15226,7310,15188,7326,15142,7318,15090,7285,15036,7239,14976,7177,14914,7045,14849,6892,14782,6736,14714,6581,14645,6433,14576,6293,14506,6164,14438,5946,14369,5733,14270,5540,14140,5369,14014,5216,13892,5043,15357,5483,15357,5484,15357,5496,15357,5528,15356,5597,15354,5692,15351,5835,15347,6011,15339,6195,15328,6317,15314,6446,15293,6566,15268,6668,15235,6746,15197,6796,15152,6811,15101,6790,15046,6748,14985,6673,14921,6583,14854,6479,14785,6371,14714,6259,14643,6149,14571,5946,14499,5750,14428,5567,14358,5401,14242,5250,14109,5111,13980,4870,13856,4657,15359,4555,15359,4557,15358,4573,15358,4633,15357,4715,15355,4841,15353,5061,15349,5216,15342,5391,15331,5577,15318,5770,15299,5967,15274,6150,15243,6223,15206,6280,15161,6310,15111,6317,15055,6300,14994,6262,14928,6208,14860,6141,14788,5994,14715,5838,14641,5684,14566,5529,14492,5384,14418,5247,14346,5121,14216,4892,14079,4682,13948,4496,13822,4330,15359,3498,15359,3501,15359,3520,15359,3598,15358,3719,15356,3860,15355,4137,15351,4305,15344,4563,15334,4809,15321,5116,15303,5273,15280,5418,15250,5547,15214,5653,15170,5722,15120,5761,15064,5763,15002,5733,14935,5673,14865,5597,14792,5504,14716,5400,14640,5294,14563,5185,14486,5041,14410,4841,14335,4655,14191,4482,14051,4325,13918,4183,13790,4012,15360,2282,15360,2285,15360,2306,15360,2401,15359,2547,15357,2748,15355,3103,15352,3349,15345,3675,15336,4020,15324,4272,15307,4496,15285,4716,15255,4908,15220,5086,15178,5170,15128,5214,15072,5234,15010,5231,14943,5206,14871,5166,14796,5102,14718,4971,14639,4833,14559,4687,14480,4541,14402,4401,14315,4268,14167,4142,14025,3958,13888,3747,13759,3556,15360,923,15360,925,15360,946,15360,1052,15359,1214,15357,1494,15356,1892,15352,2274,15346,2663,15338,3099,15326,3393,15309,3679,15288,3980,15260,4183,15226,4325,15185,4437,15136,4517,15080,4570,15018,4591,14950,4581,14877,4545,14800,4485,14720,4411,14638,4325,14556,4231,14475,4136,14395,3988,14297,3803,14145,3628,13999,3465,13861,3314,13729,3177,15360,263,15360,264,15360,272,15360,325,15359,407,15358,548,15356,780,15352,1144,15347,1580,15339,2099,15328,2425,15312,2795,15292,3133,15264,3329,15232,3517,15191,3689,15143,3819,15088,3923,15025,3978,14956,3999,14882,3979,14804,3931,14722,3855,14639,3756,14554,3645,14470,3529,14388,3409,14279,3289,14124,3173,13975,3055,13834,2848,13701,2658,15360,49,15360,49,15360,52,15360,75,15359,111,15358,201,15356,283,15353,519,15348,726,15340,1045,15329,1415,15314,1795,15295,2173,15269,2410,15237,2649,15197,2866,15150,3054,15095,3140,15032,3196,14963,3228,14888,3236,14808,3224,14725,3191,14639,3146,14553,3088,14466,2976,14382,2836,14262,2692,14103,2549,13952,2409,13808,2278,13674,2154,15360,4,15360,4,15360,4,15360,13,15359,33,15358,59,15357,112,15353,199,15348,302,15341,456,15331,628,15316,827,15297,1082,15272,1332,15241,1601,15202,1851,15156,2069,15101,2172,15039,2256,14970,2314,14894,2348,14813,2358,14728,2344,14640,2311,14551,2263,14463,2203,14376,2133,14247,2059,14084,1915,13930,1761,13784,1609,13648,1464,15360,0,15360,0,15360,0,15360,3,15359,18,15358,26,15357,53,15354,80,15348,97,15341,165,15332,238,15318,326,15299,427,15275,529,15245,654,15207,771,15161,885,15108,994,15046,1089,14976,1170,14900,1229,14817,1266,14731,1284,14641,1282,14550,1260,14460,1223,14370,1174,14232,1116,14066,1050,13909,981,13761,910,13623,839]),Bi=null;function mM(){return Bi===null&&(Bi=new zi(pM,32,32,mc,ks),Bi.minFilter=An,Bi.magFilter=An,Bi.wrapS=gi,Bi.wrapT=gi,Bi.generateMipmaps=!1,Bi.needsUpdate=!0),Bi}var Zc=class{constructor(e={}){let{canvas:t=p0(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1}=e;this.isWebGLRenderer=!0;let d;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=i.getContextAttributes().alpha}else d=a;let p=new Set([gc,xc,pc]),g=new Set([ai,os,Dr,Nr,dc,fc]),x=new Uint32Array(4),m=new Int32Array(4),y=null,v=null,M=[],_=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ri,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let S=this,A=!1;this._outputColorSpace=nn;let I=0,T=0,b=null,D=-1,z=null,O=new Tt,$=new Tt,Y=null,Q=new Ie(0),ce=0,j=t.width,R=t.height,G=1,ee=null,le=null,De=new Tt(0,0,j,R),it=new Tt(0,0,j,R),Ge=!1,J=new Rr,ie=!1,he=!1,Te=new nt,be=new U,Ze=new Tt,At={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},et=!1;function pt(){return b===null?G:1}let N=i;function Je(E,B){return t.getContext(E,B)}try{let E={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"181"}`),t.addEventListener("webglcontextlost",oe,!1),t.addEventListener("webglcontextrestored",se,!1),t.addEventListener("webglcontextcreationerror",Re,!1),N===null){let B="webgl2";if(N=Je(B,E),N===null)throw Je(B)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(E){throw E("WebGLRenderer: "+E.message),E}let Ye,gt,Ce,Mt,Oe,Qe,C,w,W,ne,re,Z,Ne,ge,ze,ke,ae,fe,Xe,Ve,Se,Ke,F,ye;function pe(){Ye=new I_(N),Ye.init(),Ke=new lM(N,Ye),gt=new M_(N,Ye,e,Ke),Ce=new aM(N,Ye),gt.reversedDepthBuffer&&f&&Ce.buffers.depth.setReversed(!0),Mt=new D_(N),Oe=new q1,Qe=new oM(N,Ye,Ce,Oe,gt,Ke,Mt),C=new w_(S),w=new P_(S),W=new Oy(N),F=new b_(N,W),ne=new k_(N,W,Mt,F),re=new U_(N,ne,W,Mt),Xe=new N_(N,gt,Qe),ke=new S_(Oe),Z=new X1(S,C,w,Ye,gt,F,ke),Ne=new dM(S,Oe),ge=new K1,ze=new tM(Ye),fe=new v_(S,C,w,Ce,re,d,l),ae=new sM(S,re,gt),ye=new fM(N,Mt,gt,Ce),Ve=new __(N,Ye,Mt),Se=new L_(N,Ye,Mt),Mt.programs=Z.programs,S.capabilities=gt,S.extensions=Ye,S.properties=Oe,S.renderLists=ge,S.shadowMap=ae,S.state=Ce,S.info=Mt}pe();let me=new cd(S,N);this.xr=me,this.getContext=function(){return N},this.getContextAttributes=function(){return N.getContextAttributes()},this.forceContextLoss=function(){let E=Ye.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){let E=Ye.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return G},this.setPixelRatio=function(E){E!==void 0&&(G=E,this.setSize(j,R,!1))},this.getSize=function(E){return E.set(j,R)},this.setSize=function(E,B,X=!0){if(me.isPresenting){He("WebGLRenderer: Can't change size while VR device is presenting.");return}j=E,R=B,t.width=Math.floor(E*G),t.height=Math.floor(B*G),X===!0&&(t.style.width=E+"px",t.style.height=B+"px"),this.setViewport(0,0,E,B)},this.getDrawingBufferSize=function(E){return E.set(j*G,R*G).floor()},this.setDrawingBufferSize=function(E,B,X){j=E,R=B,G=X,t.width=Math.floor(E*X),t.height=Math.floor(B*X),this.setViewport(0,0,E,B)},this.getCurrentViewport=function(E){return E.copy(O)},this.getViewport=function(E){return E.copy(De)},this.setViewport=function(E,B,X,q){E.isVector4?De.set(E.x,E.y,E.z,E.w):De.set(E,B,X,q),Ce.viewport(O.copy(De).multiplyScalar(G).round())},this.getScissor=function(E){return E.copy(it)},this.setScissor=function(E,B,X,q){E.isVector4?it.set(E.x,E.y,E.z,E.w):it.set(E,B,X,q),Ce.scissor($.copy(it).multiplyScalar(G).round())},this.getScissorTest=function(){return Ge},this.setScissorTest=function(E){Ce.setScissorTest(Ge=E)},this.setOpaqueSort=function(E){ee=E},this.setTransparentSort=function(E){le=E},this.getClearColor=function(E){return E.copy(fe.getClearColor())},this.setClearColor=function(){fe.setClearColor(...arguments)},this.getClearAlpha=function(){return fe.getClearAlpha()},this.setClearAlpha=function(){fe.setClearAlpha(...arguments)},this.clear=function(E=!0,B=!0,X=!0){let q=0;if(E){let V=!1;if(b!==null){let ue=b.texture.format;V=p.has(ue)}if(V){let ue=b.texture.type,Me=g.has(ue),Pe=fe.getClearColor(),Ee=fe.getClearAlpha(),We=Pe.r,qe=Pe.g,Fe=Pe.b;Me?(x[0]=We,x[1]=qe,x[2]=Fe,x[3]=Ee,N.clearBufferuiv(N.COLOR,0,x)):(m[0]=We,m[1]=qe,m[2]=Fe,m[3]=Ee,N.clearBufferiv(N.COLOR,0,m))}else q|=N.COLOR_BUFFER_BIT}B&&(q|=N.DEPTH_BUFFER_BIT),X&&(q|=N.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),N.clear(q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",oe,!1),t.removeEventListener("webglcontextrestored",se,!1),t.removeEventListener("webglcontextcreationerror",Re,!1),fe.dispose(),ge.dispose(),ze.dispose(),Oe.dispose(),C.dispose(),w.dispose(),re.dispose(),F.dispose(),ye.dispose(),Z.dispose(),me.dispose(),me.removeEventListener("sessionstart",Dd),me.removeEventListener("sessionend",Nd),ds.stop()};function oe(E){E.preventDefault(),La("WebGLRenderer: Context Lost."),A=!0}function se(){La("WebGLRenderer: Context Restored."),A=!1;let E=Mt.autoReset,B=ae.enabled,X=ae.autoUpdate,q=ae.needsUpdate,V=ae.type;pe(),Mt.autoReset=E,ae.enabled=B,ae.autoUpdate=X,ae.needsUpdate=q,ae.type=V}function Re(E){at("WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function je(E){let B=E.target;B.removeEventListener("dispose",je),Ct(B)}function Ct(E){bt(E),Oe.remove(E)}function bt(E){let B=Oe.get(E).programs;B!==void 0&&(B.forEach(function(X){Z.releaseProgram(X)}),E.isShaderMaterial&&Z.releaseShaderCache(E))}this.renderBufferDirect=function(E,B,X,q,V,ue){B===null&&(B=At);let Me=V.isMesh&&V.matrixWorld.determinant()<0,Pe=Vm(E,B,X,q,V);Ce.setMaterial(q,Me);let Ee=X.index,We=1;if(q.wireframe===!0){if(Ee=ne.getWireframeAttribute(X),Ee===void 0)return;We=2}let qe=X.drawRange,Fe=X.attributes.position,ct=qe.start*We,_t=(qe.start+qe.count)*We;ue!==null&&(ct=Math.max(ct,ue.start*We),_t=Math.min(_t,(ue.start+ue.count)*We)),Ee!==null?(ct=Math.max(ct,0),_t=Math.min(_t,Ee.count)):Fe!=null&&(ct=Math.max(ct,0),_t=Math.min(_t,Fe.count));let Nt=_t-ct;if(Nt<0||Nt===1/0)return;F.setup(V,q,Pe,X,Ee);let Ut,St=Ve;if(Ee!==null&&(Ut=W.get(Ee),St=Se,St.setIndex(Ut)),V.isMesh)q.wireframe===!0?(Ce.setLineWidth(q.wireframeLinewidth*pt()),St.setMode(N.LINES)):St.setMode(N.TRIANGLES);else if(V.isLine){let Be=q.linewidth;Be===void 0&&(Be=1),Ce.setLineWidth(Be*pt()),V.isLineSegments?St.setMode(N.LINES):V.isLineLoop?St.setMode(N.LINE_LOOP):St.setMode(N.LINE_STRIP)}else V.isPoints?St.setMode(N.POINTS):V.isSprite&&St.setMode(N.TRIANGLES);if(V.isBatchedMesh)if(V._multiDrawInstances!==null)br("WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),St.renderMultiDrawInstances(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount,V._multiDrawInstances);else if(Ye.get("WEBGL_multi_draw"))St.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else{let Be=V._multiDrawStarts,It=V._multiDrawCounts,mt=V._multiDrawCount,_n=Ee?W.get(Ee).bytesPerElement:1,Bs=Oe.get(q).currentProgram.getUniforms();for(let Mn=0;Mn<mt;Mn++)Bs.setValue(N,"_gl_DrawID",Mn),St.render(Be[Mn]/_n,It[Mn])}else if(V.isInstancedMesh)St.renderInstances(ct,Nt,V.count);else if(X.isInstancedBufferGeometry){let Be=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,It=Math.min(X.instanceCount,Be);St.renderInstances(ct,Nt,It)}else St.render(ct,Nt)};function hi(E,B,X){E.transparent===!0&&E.side===un&&E.forceSinglePass===!1?(E.side=Yt,E.needsUpdate=!0,Co(E,B,X),E.side=Ui,E.needsUpdate=!0,Co(E,B,X),E.side=un):Co(E,B,X)}this.compile=function(E,B,X=null){X===null&&(X=E),v=ze.get(X),v.init(B),_.push(v),X.traverseVisible(function(V){V.isLight&&V.layers.test(B.layers)&&(v.pushLight(V),V.castShadow&&v.pushShadow(V))}),E!==X&&E.traverseVisible(function(V){V.isLight&&V.layers.test(B.layers)&&(v.pushLight(V),V.castShadow&&v.pushShadow(V))}),v.setupLights();let q=new Set;return E.traverse(function(V){if(!(V.isMesh||V.isPoints||V.isLine||V.isSprite))return;let ue=V.material;if(ue)if(Array.isArray(ue))for(let Me=0;Me<ue.length;Me++){let Pe=ue[Me];hi(Pe,X,V),q.add(Pe)}else hi(ue,X,V),q.add(ue)}),v=_.pop(),q},this.compileAsync=function(E,B,X=null){let q=this.compile(E,B,X);return new Promise(V=>{function ue(){if(q.forEach(function(Me){Oe.get(Me).currentProgram.isReady()&&q.delete(Me)}),q.size===0){V(E);return}setTimeout(ue,10)}Ye.get("KHR_parallel_shader_compile")!==null?ue():setTimeout(ue,10)})};let Xn=null;function Bm(E){Xn&&Xn(E)}function Dd(){ds.stop()}function Nd(){ds.start()}let ds=new X0;ds.setAnimationLoop(Bm),typeof self<"u"&&ds.setContext(self),this.setAnimationLoop=function(E){Xn=E,me.setAnimationLoop(E),E===null?ds.stop():ds.start()},me.addEventListener("sessionstart",Dd),me.addEventListener("sessionend",Nd),this.render=function(E,B){if(B!==void 0&&B.isCamera!==!0){at("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(A===!0)return;if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),me.enabled===!0&&me.isPresenting===!0&&(me.cameraAutoUpdate===!0&&me.updateCamera(B),B=me.getCamera()),E.isScene===!0&&E.onBeforeRender(S,E,B,b),v=ze.get(E,_.length),v.init(B),_.push(v),Te.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),J.setFromProjectionMatrix(Te,Qn,B.reversedDepth),he=this.localClippingEnabled,ie=ke.init(this.clippingPlanes,he),y=ge.get(E,M.length),y.init(),M.push(y),me.enabled===!0&&me.isPresenting===!0){let ue=S.xr.getDepthSensingMesh();ue!==null&&gh(ue,B,-1/0,S.sortObjects)}gh(E,B,0,S.sortObjects),y.finish(),S.sortObjects===!0&&y.sort(ee,le),et=me.enabled===!1||me.isPresenting===!1||me.hasDepthSensing()===!1,et&&fe.addToRenderList(y,E),this.info.render.frame++,ie===!0&&ke.beginShadows();let X=v.state.shadowsArray;ae.render(X,E,B),ie===!0&&ke.endShadows(),this.info.autoReset===!0&&this.info.reset();let q=y.opaque,V=y.transmissive;if(v.setupLights(),B.isArrayCamera){let ue=B.cameras;if(V.length>0)for(let Me=0,Pe=ue.length;Me<Pe;Me++){let Ee=ue[Me];Fd(q,V,E,Ee)}et&&fe.render(E);for(let Me=0,Pe=ue.length;Me<Pe;Me++){let Ee=ue[Me];Ud(y,E,Ee,Ee.viewport)}}else V.length>0&&Fd(q,V,E,B),et&&fe.render(E),Ud(y,E,B);b!==null&&T===0&&(Qe.updateMultisampleRenderTarget(b),Qe.updateRenderTargetMipmap(b)),E.isScene===!0&&E.onAfterRender(S,E,B),F.resetDefaultState(),D=-1,z=null,_.pop(),_.length>0?(v=_[_.length-1],ie===!0&&ke.setGlobalState(S.clippingPlanes,v.state.camera)):v=null,M.pop(),M.length>0?y=M[M.length-1]:y=null};function gh(E,B,X,q){if(E.visible===!1)return;if(E.layers.test(B.layers)){if(E.isGroup)X=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(B);else if(E.isLight)v.pushLight(E),E.castShadow&&v.pushShadow(E);else if(E.isSprite){if(!E.frustumCulled||J.intersectsSprite(E)){q&&Ze.setFromMatrixPosition(E.matrixWorld).applyMatrix4(Te);let Me=re.update(E),Pe=E.material;Pe.visible&&y.push(E,Me,Pe,X,Ze.z,null)}}else if((E.isMesh||E.isLine||E.isPoints)&&(!E.frustumCulled||J.intersectsObject(E))){let Me=re.update(E),Pe=E.material;if(q&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),Ze.copy(E.boundingSphere.center)):(Me.boundingSphere===null&&Me.computeBoundingSphere(),Ze.copy(Me.boundingSphere.center)),Ze.applyMatrix4(E.matrixWorld).applyMatrix4(Te)),Array.isArray(Pe)){let Ee=Me.groups;for(let We=0,qe=Ee.length;We<qe;We++){let Fe=Ee[We],ct=Pe[Fe.materialIndex];ct&&ct.visible&&y.push(E,Me,ct,X,Ze.z,Fe)}}else Pe.visible&&y.push(E,Me,Pe,X,Ze.z,null)}}let ue=E.children;for(let Me=0,Pe=ue.length;Me<Pe;Me++)gh(ue[Me],B,X,q)}function Ud(E,B,X,q){let{opaque:V,transmissive:ue,transparent:Me}=E;v.setupLightsView(X),ie===!0&&ke.setGlobalState(S.clippingPlanes,X),q&&Ce.viewport(O.copy(q)),V.length>0&&Ao(V,B,X),ue.length>0&&Ao(ue,B,X),Me.length>0&&Ao(Me,B,X),Ce.buffers.depth.setTest(!0),Ce.buffers.depth.setMask(!0),Ce.buffers.color.setMask(!0),Ce.setPolygonOffset(!1)}function Fd(E,B,X,q){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;v.state.transmissionRenderTarget[q.id]===void 0&&(v.state.transmissionRenderTarget[q.id]=new yi(1,1,{generateMipmaps:!0,type:Ye.has("EXT_color_buffer_half_float")||Ye.has("EXT_color_buffer_float")?ks:ai,minFilter:as,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:dt.workingColorSpace}));let ue=v.state.transmissionRenderTarget[q.id],Me=q.viewport||O;ue.setSize(Me.z*S.transmissionResolutionScale,Me.w*S.transmissionResolutionScale);let Pe=S.getRenderTarget(),Ee=S.getActiveCubeFace(),We=S.getActiveMipmapLevel();S.setRenderTarget(ue),S.getClearColor(Q),ce=S.getClearAlpha(),ce<1&&S.setClearColor(16777215,.5),S.clear(),et&&fe.render(X);let qe=S.toneMapping;S.toneMapping=ri;let Fe=q.viewport;if(q.viewport!==void 0&&(q.viewport=void 0),v.setupLightsView(q),ie===!0&&ke.setGlobalState(S.clippingPlanes,q),Ao(E,X,q),Qe.updateMultisampleRenderTarget(ue),Qe.updateRenderTargetMipmap(ue),Ye.has("WEBGL_multisampled_render_to_texture")===!1){let ct=!1;for(let _t=0,Nt=B.length;_t<Nt;_t++){let Ut=B[_t],{object:St,geometry:Be,material:It,group:mt}=Ut;if(It.side===un&&St.layers.test(q.layers)){let _n=It.side;It.side=Yt,It.needsUpdate=!0,Od(St,X,q,Be,It,mt),It.side=_n,It.needsUpdate=!0,ct=!0}}ct===!0&&(Qe.updateMultisampleRenderTarget(ue),Qe.updateRenderTargetMipmap(ue))}S.setRenderTarget(Pe,Ee,We),S.setClearColor(Q,ce),Fe!==void 0&&(q.viewport=Fe),S.toneMapping=qe}function Ao(E,B,X){let q=B.isScene===!0?B.overrideMaterial:null;for(let V=0,ue=E.length;V<ue;V++){let Me=E[V],{object:Pe,geometry:Ee,group:We}=Me,qe=Me.material;qe.allowOverride===!0&&q!==null&&(qe=q),Pe.layers.test(X.layers)&&Od(Pe,B,X,Ee,qe,We)}}function Od(E,B,X,q,V,ue){E.onBeforeRender(S,B,X,q,V,ue),E.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),V.onBeforeRender(S,B,X,q,E,ue),V.transparent===!0&&V.side===un&&V.forceSinglePass===!1?(V.side=Yt,V.needsUpdate=!0,S.renderBufferDirect(X,B,q,V,E,ue),V.side=Ui,V.needsUpdate=!0,S.renderBufferDirect(X,B,q,V,E,ue),V.side=un):S.renderBufferDirect(X,B,q,V,E,ue),E.onAfterRender(S,B,X,q,V,ue)}function Co(E,B,X){B.isScene!==!0&&(B=At);let q=Oe.get(E),V=v.state.lights,ue=v.state.shadowsArray,Me=V.state.version,Pe=Z.getParameters(E,V.state,ue,B,X),Ee=Z.getProgramCacheKey(Pe),We=q.programs;q.environment=E.isMeshStandardMaterial?B.environment:null,q.fog=B.fog,q.envMap=(E.isMeshStandardMaterial?w:C).get(E.envMap||q.environment),q.envMapRotation=q.environment!==null&&E.envMap===null?B.environmentRotation:E.envMapRotation,We===void 0&&(E.addEventListener("dispose",je),We=new Map,q.programs=We);let qe=We.get(Ee);if(qe!==void 0){if(q.currentProgram===qe&&q.lightsStateVersion===Me)return Bd(E,Pe),qe}else Pe.uniforms=Z.getUniforms(E),E.onBeforeCompile(Pe,S),qe=Z.acquireProgram(Pe,Ee),We.set(Ee,qe),q.uniforms=Pe.uniforms;let Fe=q.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(Fe.clippingPlanes=ke.uniform),Bd(E,Pe),q.needsLights=Gm(E),q.lightsStateVersion=Me,q.needsLights&&(Fe.ambientLightColor.value=V.state.ambient,Fe.lightProbe.value=V.state.probe,Fe.directionalLights.value=V.state.directional,Fe.directionalLightShadows.value=V.state.directionalShadow,Fe.spotLights.value=V.state.spot,Fe.spotLightShadows.value=V.state.spotShadow,Fe.rectAreaLights.value=V.state.rectArea,Fe.ltc_1.value=V.state.rectAreaLTC1,Fe.ltc_2.value=V.state.rectAreaLTC2,Fe.pointLights.value=V.state.point,Fe.pointLightShadows.value=V.state.pointShadow,Fe.hemisphereLights.value=V.state.hemi,Fe.directionalShadowMap.value=V.state.directionalShadowMap,Fe.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Fe.spotShadowMap.value=V.state.spotShadowMap,Fe.spotLightMatrix.value=V.state.spotLightMatrix,Fe.spotLightMap.value=V.state.spotLightMap,Fe.pointShadowMap.value=V.state.pointShadowMap,Fe.pointShadowMatrix.value=V.state.pointShadowMatrix),q.currentProgram=qe,q.uniformsList=null,qe}function zd(E){if(E.uniformsList===null){let B=E.currentProgram.getUniforms();E.uniformsList=zr.seqWithValue(B.seq,E.uniforms)}return E.uniformsList}function Bd(E,B){let X=Oe.get(E);X.outputColorSpace=B.outputColorSpace,X.batching=B.batching,X.batchingColor=B.batchingColor,X.instancing=B.instancing,X.instancingColor=B.instancingColor,X.instancingMorph=B.instancingMorph,X.skinning=B.skinning,X.morphTargets=B.morphTargets,X.morphNormals=B.morphNormals,X.morphColors=B.morphColors,X.morphTargetsCount=B.morphTargetsCount,X.numClippingPlanes=B.numClippingPlanes,X.numIntersection=B.numClipIntersection,X.vertexAlphas=B.vertexAlphas,X.vertexTangents=B.vertexTangents,X.toneMapping=B.toneMapping}function Vm(E,B,X,q,V){B.isScene!==!0&&(B=At),Qe.resetTextureUnits();let ue=B.fog,Me=q.isMeshStandardMaterial?B.environment:null,Pe=b===null?S.outputColorSpace:b.isXRRenderTarget===!0?b.texture.colorSpace:ws,Ee=(q.isMeshStandardMaterial?w:C).get(q.envMap||Me),We=q.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,qe=!!X.attributes.tangent&&(!!q.normalMap||q.anisotropy>0),Fe=!!X.morphAttributes.position,ct=!!X.morphAttributes.normal,_t=!!X.morphAttributes.color,Nt=ri;q.toneMapped&&(b===null||b.isXRRenderTarget===!0)&&(Nt=S.toneMapping);let Ut=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,St=Ut!==void 0?Ut.length:0,Be=Oe.get(q),It=v.state.lights;if(ie===!0&&(he===!0||E!==z)){let on=E===z&&q.id===D;ke.setState(q,E,on)}let mt=!1;q.version===Be.__version?(Be.needsLights&&Be.lightsStateVersion!==It.state.version||Be.outputColorSpace!==Pe||V.isBatchedMesh&&Be.batching===!1||!V.isBatchedMesh&&Be.batching===!0||V.isBatchedMesh&&Be.batchingColor===!0&&V.colorTexture===null||V.isBatchedMesh&&Be.batchingColor===!1&&V.colorTexture!==null||V.isInstancedMesh&&Be.instancing===!1||!V.isInstancedMesh&&Be.instancing===!0||V.isSkinnedMesh&&Be.skinning===!1||!V.isSkinnedMesh&&Be.skinning===!0||V.isInstancedMesh&&Be.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&Be.instancingColor===!1&&V.instanceColor!==null||V.isInstancedMesh&&Be.instancingMorph===!0&&V.morphTexture===null||V.isInstancedMesh&&Be.instancingMorph===!1&&V.morphTexture!==null||Be.envMap!==Ee||q.fog===!0&&Be.fog!==ue||Be.numClippingPlanes!==void 0&&(Be.numClippingPlanes!==ke.numPlanes||Be.numIntersection!==ke.numIntersection)||Be.vertexAlphas!==We||Be.vertexTangents!==qe||Be.morphTargets!==Fe||Be.morphNormals!==ct||Be.morphColors!==_t||Be.toneMapping!==Nt||Be.morphTargetsCount!==St)&&(mt=!0):(mt=!0,Be.__version=q.version);let _n=Be.currentProgram;mt===!0&&(_n=Co(q,B,V));let Bs=!1,Mn=!1,Jr=!1,kt=_n.getUniforms(),fn=Be.uniforms;if(Ce.useProgram(_n.program)&&(Bs=!0,Mn=!0,Jr=!0),q.id!==D&&(D=q.id,Mn=!0),Bs||z!==E){Ce.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),kt.setValue(N,"projectionMatrix",E.projectionMatrix),kt.setValue(N,"viewMatrix",E.matrixWorldInverse);let pn=kt.map.cameraPosition;pn!==void 0&&pn.setValue(N,be.setFromMatrixPosition(E.matrixWorld)),gt.logarithmicDepthBuffer&&kt.setValue(N,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(q.isMeshPhongMaterial||q.isMeshToonMaterial||q.isMeshLambertMaterial||q.isMeshBasicMaterial||q.isMeshStandardMaterial||q.isShaderMaterial)&&kt.setValue(N,"isOrthographic",E.isOrthographicCamera===!0),z!==E&&(z=E,Mn=!0,Jr=!0)}if(V.isSkinnedMesh){kt.setOptional(N,V,"bindMatrix"),kt.setOptional(N,V,"bindMatrixInverse");let on=V.skeleton;on&&(on.boneTexture===null&&on.computeBoneTexture(),kt.setValue(N,"boneTexture",on.boneTexture,Qe))}V.isBatchedMesh&&(kt.setOptional(N,V,"batchingTexture"),kt.setValue(N,"batchingTexture",V._matricesTexture,Qe),kt.setOptional(N,V,"batchingIdTexture"),kt.setValue(N,"batchingIdTexture",V._indirectTexture,Qe),kt.setOptional(N,V,"batchingColorTexture"),V._colorsTexture!==null&&kt.setValue(N,"batchingColorTexture",V._colorsTexture,Qe));let kn=X.morphAttributes;if((kn.position!==void 0||kn.normal!==void 0||kn.color!==void 0)&&Xe.update(V,X,_n),(Mn||Be.receiveShadow!==V.receiveShadow)&&(Be.receiveShadow=V.receiveShadow,kt.setValue(N,"receiveShadow",V.receiveShadow)),q.isMeshGouraudMaterial&&q.envMap!==null&&(fn.envMap.value=Ee,fn.flipEnvMap.value=Ee.isCubeTexture&&Ee.isRenderTargetTexture===!1?-1:1),q.isMeshStandardMaterial&&q.envMap===null&&B.environment!==null&&(fn.envMapIntensity.value=B.environmentIntensity),fn.dfgLUT!==void 0&&(fn.dfgLUT.value=mM()),Mn&&(kt.setValue(N,"toneMappingExposure",S.toneMappingExposure),Be.needsLights&&Hm(fn,Jr),ue&&q.fog===!0&&Ne.refreshFogUniforms(fn,ue),Ne.refreshMaterialUniforms(fn,q,G,R,v.state.transmissionRenderTarget[E.id]),zr.upload(N,zd(Be),fn,Qe)),q.isShaderMaterial&&q.uniformsNeedUpdate===!0&&(zr.upload(N,zd(Be),fn,Qe),q.uniformsNeedUpdate=!1),q.isSpriteMaterial&&kt.setValue(N,"center",V.center),kt.setValue(N,"modelViewMatrix",V.modelViewMatrix),kt.setValue(N,"normalMatrix",V.normalMatrix),kt.setValue(N,"modelMatrix",V.matrixWorld),q.isShaderMaterial||q.isRawShaderMaterial){let on=q.uniformsGroups;for(let pn=0,yh=on.length;pn<yh;pn++){let fs=on[pn];ye.update(fs,_n),ye.bind(fs,_n)}}return _n}function Hm(E,B){E.ambientLightColor.needsUpdate=B,E.lightProbe.needsUpdate=B,E.directionalLights.needsUpdate=B,E.directionalLightShadows.needsUpdate=B,E.pointLights.needsUpdate=B,E.pointLightShadows.needsUpdate=B,E.spotLights.needsUpdate=B,E.spotLightShadows.needsUpdate=B,E.rectAreaLights.needsUpdate=B,E.hemisphereLights.needsUpdate=B}function Gm(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return I},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return b},this.setRenderTargetTextures=function(E,B,X){let q=Oe.get(E);q.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,q.__autoAllocateDepthBuffer===!1&&(q.__useRenderToTexture=!1),Oe.get(E.texture).__webglTexture=B,Oe.get(E.depthTexture).__webglTexture=q.__autoAllocateDepthBuffer?void 0:X,q.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,B){let X=Oe.get(E);X.__webglFramebuffer=B,X.__useDefaultFramebuffer=B===void 0};let Wm=N.createFramebuffer();this.setRenderTarget=function(E,B=0,X=0){b=E,I=B,T=X;let q=!0,V=null,ue=!1,Me=!1;if(E){let Ee=Oe.get(E);if(Ee.__useDefaultFramebuffer!==void 0)Ce.bindFramebuffer(N.FRAMEBUFFER,null),q=!1;else if(Ee.__webglFramebuffer===void 0)Qe.setupRenderTarget(E);else if(Ee.__hasExternalTextures)Qe.rebindTextures(E,Oe.get(E.texture).__webglTexture,Oe.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){let Fe=E.depthTexture;if(Ee.__boundDepthTexture!==Fe){if(Fe!==null&&Oe.has(Fe)&&(E.width!==Fe.image.width||E.height!==Fe.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Qe.setupDepthRenderbuffer(E)}}let We=E.texture;(We.isData3DTexture||We.isDataArrayTexture||We.isCompressedArrayTexture)&&(Me=!0);let qe=Oe.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(qe[B])?V=qe[B][X]:V=qe[B],ue=!0):E.samples>0&&Qe.useMultisampledRTT(E)===!1?V=Oe.get(E).__webglMultisampledFramebuffer:Array.isArray(qe)?V=qe[X]:V=qe,O.copy(E.viewport),$.copy(E.scissor),Y=E.scissorTest}else O.copy(De).multiplyScalar(G).floor(),$.copy(it).multiplyScalar(G).floor(),Y=Ge;if(X!==0&&(V=Wm),Ce.bindFramebuffer(N.FRAMEBUFFER,V)&&q&&Ce.drawBuffers(E,V),Ce.viewport(O),Ce.scissor($),Ce.setScissorTest(Y),ue){let Ee=Oe.get(E.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_CUBE_MAP_POSITIVE_X+B,Ee.__webglTexture,X)}else if(Me){let Ee=B;for(let We=0;We<E.textures.length;We++){let qe=Oe.get(E.textures[We]);N.framebufferTextureLayer(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0+We,qe.__webglTexture,X,Ee)}}else if(E!==null&&X!==0){let Ee=Oe.get(E.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,Ee.__webglTexture,X)}D=-1},this.readRenderTargetPixels=function(E,B,X,q,V,ue,Me,Pe=0){if(!(E&&E.isWebGLRenderTarget)){at("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ee=Oe.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&Me!==void 0&&(Ee=Ee[Me]),Ee){Ce.bindFramebuffer(N.FRAMEBUFFER,Ee);try{let We=E.textures[Pe],qe=We.format,Fe=We.type;if(!gt.textureFormatReadable(qe)){at("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!gt.textureTypeReadable(Fe)){at("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=E.width-q&&X>=0&&X<=E.height-V&&(E.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+Pe),N.readPixels(B,X,q,V,Ke.convert(qe),Ke.convert(Fe),ue))}finally{let We=b!==null?Oe.get(b).__webglFramebuffer:null;Ce.bindFramebuffer(N.FRAMEBUFFER,We)}}},this.readRenderTargetPixelsAsync=async function(E,B,X,q,V,ue,Me,Pe=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ee=Oe.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&Me!==void 0&&(Ee=Ee[Me]),Ee)if(B>=0&&B<=E.width-q&&X>=0&&X<=E.height-V){Ce.bindFramebuffer(N.FRAMEBUFFER,Ee);let We=E.textures[Pe],qe=We.format,Fe=We.type;if(!gt.textureFormatReadable(qe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!gt.textureTypeReadable(Fe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let ct=N.createBuffer();N.bindBuffer(N.PIXEL_PACK_BUFFER,ct),N.bufferData(N.PIXEL_PACK_BUFFER,ue.byteLength,N.STREAM_READ),E.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+Pe),N.readPixels(B,X,q,V,Ke.convert(qe),Ke.convert(Fe),0);let _t=b!==null?Oe.get(b).__webglFramebuffer:null;Ce.bindFramebuffer(N.FRAMEBUFFER,_t);let Nt=N.fenceSync(N.SYNC_GPU_COMMANDS_COMPLETE,0);return N.flush(),await m0(N,Nt,4),N.bindBuffer(N.PIXEL_PACK_BUFFER,ct),N.getBufferSubData(N.PIXEL_PACK_BUFFER,0,ue),N.deleteBuffer(ct),N.deleteSync(Nt),ue}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,B=null,X=0){let q=Math.pow(2,-X),V=Math.floor(E.image.width*q),ue=Math.floor(E.image.height*q),Me=B!==null?B.x:0,Pe=B!==null?B.y:0;Qe.setTexture2D(E,0),N.copyTexSubImage2D(N.TEXTURE_2D,X,0,0,Me,Pe,V,ue),Ce.unbindTexture()};let $m=N.createFramebuffer(),Xm=N.createFramebuffer();this.copyTextureToTexture=function(E,B,X=null,q=null,V=0,ue=null){ue===null&&(V!==0?(br("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ue=V,V=0):ue=0);let Me,Pe,Ee,We,qe,Fe,ct,_t,Nt,Ut=E.isCompressedTexture?E.mipmaps[ue]:E.image;if(X!==null)Me=X.max.x-X.min.x,Pe=X.max.y-X.min.y,Ee=X.isBox3?X.max.z-X.min.z:1,We=X.min.x,qe=X.min.y,Fe=X.isBox3?X.min.z:0;else{let kn=Math.pow(2,-V);Me=Math.floor(Ut.width*kn),Pe=Math.floor(Ut.height*kn),E.isDataArrayTexture?Ee=Ut.depth:E.isData3DTexture?Ee=Math.floor(Ut.depth*kn):Ee=1,We=0,qe=0,Fe=0}q!==null?(ct=q.x,_t=q.y,Nt=q.z):(ct=0,_t=0,Nt=0);let St=Ke.convert(B.format),Be=Ke.convert(B.type),It;B.isData3DTexture?(Qe.setTexture3D(B,0),It=N.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(Qe.setTexture2DArray(B,0),It=N.TEXTURE_2D_ARRAY):(Qe.setTexture2D(B,0),It=N.TEXTURE_2D),N.pixelStorei(N.UNPACK_FLIP_Y_WEBGL,B.flipY),N.pixelStorei(N.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),N.pixelStorei(N.UNPACK_ALIGNMENT,B.unpackAlignment);let mt=N.getParameter(N.UNPACK_ROW_LENGTH),_n=N.getParameter(N.UNPACK_IMAGE_HEIGHT),Bs=N.getParameter(N.UNPACK_SKIP_PIXELS),Mn=N.getParameter(N.UNPACK_SKIP_ROWS),Jr=N.getParameter(N.UNPACK_SKIP_IMAGES);N.pixelStorei(N.UNPACK_ROW_LENGTH,Ut.width),N.pixelStorei(N.UNPACK_IMAGE_HEIGHT,Ut.height),N.pixelStorei(N.UNPACK_SKIP_PIXELS,We),N.pixelStorei(N.UNPACK_SKIP_ROWS,qe),N.pixelStorei(N.UNPACK_SKIP_IMAGES,Fe);let kt=E.isDataArrayTexture||E.isData3DTexture,fn=B.isDataArrayTexture||B.isData3DTexture;if(E.isDepthTexture){let kn=Oe.get(E),on=Oe.get(B),pn=Oe.get(kn.__renderTarget),yh=Oe.get(on.__renderTarget);Ce.bindFramebuffer(N.READ_FRAMEBUFFER,pn.__webglFramebuffer),Ce.bindFramebuffer(N.DRAW_FRAMEBUFFER,yh.__webglFramebuffer);for(let fs=0;fs<Ee;fs++)kt&&(N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Oe.get(E).__webglTexture,V,Fe+fs),N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Oe.get(B).__webglTexture,ue,Nt+fs)),N.blitFramebuffer(We,qe,Me,Pe,ct,_t,Me,Pe,N.DEPTH_BUFFER_BIT,N.NEAREST);Ce.bindFramebuffer(N.READ_FRAMEBUFFER,null),Ce.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else if(V!==0||E.isRenderTargetTexture||Oe.has(E)){let kn=Oe.get(E),on=Oe.get(B);Ce.bindFramebuffer(N.READ_FRAMEBUFFER,$m),Ce.bindFramebuffer(N.DRAW_FRAMEBUFFER,Xm);for(let pn=0;pn<Ee;pn++)kt?N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,kn.__webglTexture,V,Fe+pn):N.framebufferTexture2D(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,kn.__webglTexture,V),fn?N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,on.__webglTexture,ue,Nt+pn):N.framebufferTexture2D(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,on.__webglTexture,ue),V!==0?N.blitFramebuffer(We,qe,Me,Pe,ct,_t,Me,Pe,N.COLOR_BUFFER_BIT,N.NEAREST):fn?N.copyTexSubImage3D(It,ue,ct,_t,Nt+pn,We,qe,Me,Pe):N.copyTexSubImage2D(It,ue,ct,_t,We,qe,Me,Pe);Ce.bindFramebuffer(N.READ_FRAMEBUFFER,null),Ce.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else fn?E.isDataTexture||E.isData3DTexture?N.texSubImage3D(It,ue,ct,_t,Nt,Me,Pe,Ee,St,Be,Ut.data):B.isCompressedArrayTexture?N.compressedTexSubImage3D(It,ue,ct,_t,Nt,Me,Pe,Ee,St,Ut.data):N.texSubImage3D(It,ue,ct,_t,Nt,Me,Pe,Ee,St,Be,Ut):E.isDataTexture?N.texSubImage2D(N.TEXTURE_2D,ue,ct,_t,Me,Pe,St,Be,Ut.data):E.isCompressedTexture?N.compressedTexSubImage2D(N.TEXTURE_2D,ue,ct,_t,Ut.width,Ut.height,St,Ut.data):N.texSubImage2D(N.TEXTURE_2D,ue,ct,_t,Me,Pe,St,Be,Ut);N.pixelStorei(N.UNPACK_ROW_LENGTH,mt),N.pixelStorei(N.UNPACK_IMAGE_HEIGHT,_n),N.pixelStorei(N.UNPACK_SKIP_PIXELS,Bs),N.pixelStorei(N.UNPACK_SKIP_ROWS,Mn),N.pixelStorei(N.UNPACK_SKIP_IMAGES,Jr),ue===0&&B.generateMipmaps&&N.generateMipmap(It),Ce.unbindTexture()},this.initRenderTarget=function(E){Oe.get(E).__webglFramebuffer===void 0&&Qe.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?Qe.setTextureCube(E,0):E.isData3DTexture?Qe.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?Qe.setTexture2DArray(E,0):Qe.setTexture2D(E,0),Ce.unbindTexture()},this.resetState=function(){I=0,T=0,b=null,Ce.reset(),F.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Qn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=dt._getDrawingBufferColorSpace(e),t.unpackColorSpace=dt._getUnpackColorSpace()}};function Ft(n,e=!1){let t=n[0].index!==null,i=new Set(Object.keys(n[0].attributes)),s=new Set(Object.keys(n[0].morphAttributes)),r={},a={},o=n[0].morphTargetsRelative,l=new Dt,c=0;for(let h=0;h<n.length;++h){let u=n[h],f=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let d in u.attributes){if(!i.has(d))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+d+'" attribute exists among all geometries, or in none of them.'),null;r[d]===void 0&&(r[d]=[]),r[d].push(u.attributes[d]),f++}if(f!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let d in u.morphAttributes){if(!s.has(d))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;a[d]===void 0&&(a[d]=[]),a[d].push(u.morphAttributes[d])}if(e){let d;if(t)d=u.index.count;else if(u.attributes.position!==void 0)d=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,d,h),c+=d}}if(t){let h=0,u=[];for(let f=0;f<n.length;++f){let d=n[f].index;for(let p=0;p<d.count;++p)u.push(d.getX(p)+h);h+=n[f].attributes.position.count}l.setIndex(u)}for(let h in r){let u=J0(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in a){let u=a[h][0].length;if(u===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let f=0;f<u;++f){let d=[];for(let g=0;g<a[h].length;++g)d.push(a[h][g][f]);let p=J0(d);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(p)}}return l}function J0(n){let e,t,i,s=-1,r=0;for(let c=0;c<n.length;++c){let h=n[c];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=h.normalized),i!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}let a=new e(r),o=new Pt(a,t,i),l=0;for(let c=0;c<n.length;++c){let h=n[c];if(h.isInterleavedBufferAttribute){let u=l/t;for(let f=0,d=h.count;f<d;f++)for(let p=0;p<t;p++){let g=h.getComponent(f,p);o.setComponent(f+u,p,g)}}else a.set(h.array,l);l+=h.count*t}return s!==void 0&&(o.gpuType=s),o}var _o=new U;function $n(n,e,t,i,s,r){let a=2*Math.PI*s/4,o=Math.max(r-2*s,0),l=Math.PI/4;_o.copy(e),_o[i]=0,_o.normalize();let c=.5*a/(a+o),h=1-_o.angleTo(n)/l;return Math.sign(_o[t])===1?h*c:o/(a+o)+c+c*(1-h)}var Qc=class n extends zn{constructor(e=1,t=1,i=1,s=2,r=.1){let a=s*2+1;if(r=Math.min(e/2,t/2,i/2,r),super(1,1,1,a,a,a),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:i,segments:s,radius:r},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let l=new U,c=new U,h=new U(e,t,i).divideScalar(2).subScalar(r),u=this.attributes.position.array,f=this.attributes.normal.array,d=this.attributes.uv.array,p=u.length/6,g=new U,x=.5/a;for(let m=0,y=0;m<u.length;m+=3,y+=2)switch(l.fromArray(u,m),c.copy(l),c.x-=Math.sign(c.x)*x,c.y-=Math.sign(c.y)*x,c.z-=Math.sign(c.z)*x,c.normalize(),u[m+0]=h.x*Math.sign(l.x)+c.x*r,u[m+1]=h.y*Math.sign(l.y)+c.y*r,u[m+2]=h.z*Math.sign(l.z)+c.z*r,f[m+0]=c.x,f[m+1]=c.y,f[m+2]=c.z,Math.floor(m/p)){case 0:g.set(1,0,0),d[y+0]=$n(g,c,"z","y",r,i),d[y+1]=1-$n(g,c,"y","z",r,t);break;case 1:g.set(-1,0,0),d[y+0]=1-$n(g,c,"z","y",r,i),d[y+1]=1-$n(g,c,"y","z",r,t);break;case 2:g.set(0,1,0),d[y+0]=1-$n(g,c,"x","z",r,e),d[y+1]=$n(g,c,"z","x",r,i);break;case 3:g.set(0,-1,0),d[y+0]=1-$n(g,c,"x","z",r,e),d[y+1]=1-$n(g,c,"z","x",r,i);break;case 4:g.set(0,0,1),d[y+0]=1-$n(g,c,"x","y",r,e),d[y+1]=1-$n(g,c,"y","x",r,t);break;case 5:g.set(0,0,-1),d[y+0]=$n(g,c,"x","y",r,e),d[y+1]=1-$n(g,c,"y","x",r,t);break}}static fromJSON(e){return new n(e.width,e.height,e.depth,e.segments,e.radius)}};var j0={sunset:{tint:16777215,fog:16758162,hemi:16773344,ground:8022682,hemiI:1.25,sun:16766888,sunI:1.9,disc:16773296},night:{tint:5924008,fog:4870026,hemi:13160703,ground:4866160,hemiI:1.05,sun:12110079,sunI:1.25,disc:15266047},dawn:{tint:14215423,fog:15979208,hemi:16777215,ground:9079464,hemiI:1.3,sun:16773328,sunI:1.7,disc:16777184},storm:{tint:8949928,fog:8028056,hemi:14212336,ground:5921394,hemiI:1.15,sun:13687039,sunI:1.35,disc:12634336}},Q0=[15843965,9262372,16767416,13010498],em=16758162,xt=3,Vr=(()=>{let n=new zi(new Uint8Array([90,160,220,255]),4,1,Ls);return n.minFilter=n.magFilter=Jt,n.needsUpdate=!0,n})(),gM=(()=>{let n=new zi(new Uint8Array([165,212,242,255]),4,1,Ls);return n.minFilter=n.magFilter=Jt,n.needsUpdate=!0,n})(),hd=2826824,yM=16748454,vM=3809856,Gr={uFadeOn:{value:0},uFadeA:{value:new U},uFadeB:{value:new U}},bM=`
  if (uFadeOn > 0.5) {
    vec4 sw = modelMatrix * vec4(transformed, 1.0);
    if (sw.y > 1.04) {
      vec3 ab = uFadeB - uFadeA;
      float t = clamp(dot(sw.xyz - uFadeA, ab) / dot(ab, ab), 0.0, 1.0);
      float d = length((sw.xyz - (uFadeA + ab * t)).xz);
      float r = mix(3.2, 1.6, t);
      float keep = max(smoothstep(r, r + 0.9, d), smoothstep(0.9, 0.97, t));
      transformed.y += (mix(1.04, sw.y, keep) - sw.y) / max(modelMatrix[1][1], 1e-3);
    }
  }`;function Hr(n){return n.onBeforeCompile=e=>{Object.assign(e.uniforms,Gr),e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
uniform float uFadeOn;
uniform vec3 uFadeA;
uniform vec3 uFadeB;`).replace("#include <begin_vertex>","#include <begin_vertex>"+bM)},n.customProgramCacheKey=()=>"sink",n}function _M(n,e){let t=n.index?n.toNonIndexed():n.clone();for(let a of Object.keys(t.attributes))a!=="position"&&a!=="normal"&&t.deleteAttribute(a);let i=new Ie(e),s=t.attributes.position.count,r=new Float32Array(s*3);for(let a=0;a<s;a++)r[a*3]=i.r,r[a*3+1]=i.g,r[a*3+2]=i.b;return t.setAttribute("color",new Pt(r,3)),t}function L(n,e,t,i,s,r,a={}){let o=_M(e,t),l=new nt().compose(new U(i,s,r),new gn().setFromEuler(new yn(a.rx||0,a.ry||0,a.rz||0)),new U(a.sx??a.s??1,a.sy??a.s??1,a.sz??a.s??1));if(o.applyMatrix4(l),a.bone!==void 0){let c=o.attributes.position.count,h=new Uint16Array(c*4),u=new Float32Array(c*4);for(let f=0;f<c;f++)h[f*4]=a.bone,u[f*4]=1;o.setAttribute("skinIndex",new Ts(h,4)),o.setAttribute("skinWeight",new lt(u,4))}return n.push(o),o}var eh=1,Mi=(n,e=5)=>Math.max(e,Math.round(n*eh)),k={box:(n,e,t)=>new zn(n,e,t),boxSides:(n,e,t,i)=>{let s=new zn(n,e,t),r=[];for(let a of s.groups)if(i.includes(a.materialIndex))for(let o=a.start;o<a.start+a.count;o++)r.push(s.index.array[o]);return s.setIndex(r),s.clearGroups(),s},rbox:(n,e,t,i=.08)=>new Qc(n,e,t,eh<1?1:2,Math.min(i,n/2-.001,e/2-.001,t/2-.001)),cyl:(n,e,t,i=16)=>new is(n,e,t,Mi(i)),sph:(n,e=16,t=12)=>new Hn(n,Mi(e),Mi(t,4)),hemi:n=>new Hn(n,Mi(18),Mi(9,4),0,Math.PI*2,0,Math.PI/2),cone:(n,e,t=12)=>new Es(n,e,Mi(t)),torus:(n,e,t=Math.PI*2)=>new so(n,e,Mi(8,4),Mi(24,8),t),cap:(n,e)=>new qa(n,e,Mi(4,2),Mi(10)),oct:n=>new no(n,0)};function cs(n,e,t){let i=document.createElement("canvas");i.width=n,i.height=e,t(i.getContext("2d"),n,e);let s=new Wa(i);return s.colorSpace=nn,s.anisotropy=4,s}function tm(){return cs(64,64,n=>{let e=n.createRadialGradient(32,32,0,32,32,32);e.addColorStop(0,"rgba(255,255,255,1)"),e.addColorStop(.35,"rgba(255,255,255,0.5)"),e.addColorStop(1,"rgba(255,255,255,0)"),n.fillStyle=e,n.fillRect(0,0,64,64)})}function li(n,e="#ffffff",t=1){let i=cs(256,64,(r,a,o)=>{r.font='900 40px ui-rounded, "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif',r.textAlign="center",r.textBaseline="middle",r.lineWidth=10,r.strokeStyle="rgba(30,20,50,0.92)",r.lineJoin="round",r.strokeText(n,a/2,o/2+2),r.fillStyle=e,r.fillText(n,a/2,o/2+2)}),s=new ns(new Oi({map:i,transparent:!0,depthWrite:!1,fog:!1}));return s.scale.set(2.2*t,.55*t,1),s}function MM(n){let e=String(n).split(" "),t=[],i="";for(let o of e)(i+" "+o).trim().length>22&&i?(t.push(i),i=o):i=(i+" "+o).trim();i&&t.push(i);let s=t.slice(0,3),r=cs(512,300,(o,l,c)=>{let u=50+s.length*52;o.fillStyle="#ffffff",o.strokeStyle="#241a3e",o.lineWidth=8;let f=34,d=12,p=l-12,g=14,x=14+u;o.beginPath(),o.moveTo(d+f,g),o.arcTo(p,g,p,x,f),o.arcTo(p,x,d,x,f),o.lineTo(l/2+22,x),o.lineTo(l/2,x+34),o.lineTo(l/2-22,x),o.arcTo(d,x,d,g,f),o.arcTo(d,g,p,g,f),o.closePath(),o.fill(),o.stroke(),o.fillStyle="#241a3e",o.font='800 40px ui-rounded, "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif',o.textAlign="center",o.textBaseline="middle",s.forEach((m,y)=>o.fillText(m,l/2,64+y*52))}),a=new ns(new Oi({map:r,transparent:!0,depthWrite:!1,depthTest:!1,fog:!1}));return a.scale.set(2.6,1.52,1),a.renderOrder=10,a}var nm=n=>"#"+n.toString(16).padStart(6,"0"),th=class{constructor(e){this.renderer=new Zc({canvas:e,antialias:!0,powerPreference:"high-performance",stencil:!1}),this.renderer.outputColorSpace=nn,this.renderer.toneMapping=ri,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=uo,this.scene=new Ba,this.scene.background=new Ie(em),this.scene.fog=new za(em,75,240),this.camera=new sn(55,1,.3,420),this.pixelBudget=1920*1080,this.renderScale=1,this.shadows=!0,this.reducedMotion=!1,this.time=0,this.shake=0,this.yaw=0,this.camMode="orbit",this.camPos=new U(we/2,30,Ae+20),this.camLook=new U(we/2,0,Ae/2),this.camSnap=!0,this.cut=null,this.glowTex=tm(),this.hemi=new lo(16773344,8022682,1.25),this.sun=new ho(16766888,1.9),this.sun.castShadow=!0,this.sun.shadow.mapSize.set(2048,2048);let t=this.sun.shadow.camera;t.left=-24,t.right=24,t.top=24,t.bottom=-24,t.near=1,t.far=120,this.sun.shadow.bias=-6e-4,this.sun.shadow.normalBias=.03,this.scene.add(this.hemi,this.sun,this.sun.target),this.hemiSky=this.hemi.color.clone(),this.toonMat=Hr(new Gn({vertexColors:!0,gradientMap:Vr})),this.glowMat=Hr(new Et({vertexColors:!0})),this.buildSky(),eh=.55,this.buildCity(),this.buildMuseum(),eh=1,this.buildFx(),this.chars=[],this.guards=[]}buildSky(){let e=new Hn(380,32,16),t=e.attributes.position,i=new Float32Array(t.count*3),s=[[-.2,new Ie(16762010)],[0,new Ie(16752752)],[.12,new Ie(16747168)],[.35,new Ie(11565784)],[1,new Ie(3950264)]],r=new Ie;for(let l=0;l<t.count;l++){let c=t.getY(l)/380,h=0;for(;h<s.length-2&&c>s[h+1][0];)h++;let[u,f]=s[h],[d,p]=s[h+1];r.copy(f).lerp(p,Fr.clamp((c-u)/(d-u),0,1)),i.set([r.r,r.g,r.b],l*3)}e.setAttribute("color",new Pt(i,3));let a=new $e(e,new Et({vertexColors:!0,side:Yt,fog:!1,depthWrite:!1}));a.renderOrder=-2,this.sky=a,this.scene.add(a);let o=new ns(new Oi({map:this.glowTex,color:16773296,fog:!1,depthWrite:!1,transparent:!0}));o.scale.set(150,150,1),o.position.set(-250,40,120),o.renderOrder=-1,this.sunDisc=o,this.sunDisc=o,this.scene.add(o)}buildCity(){let e=[];L(e,k.box(600,.2,600),7170698,we/2,-.7,Ae/2),L(e,k.box(we+14,.2,Ae+14),13221080,we/2,-.55,Ae/2),L(e,k.box(we+2,.5,Ae+2),15326408,we/2,-.26,Ae/2);for(let p=-60;p<we+70;p+=6)L(e,k.box(3,.02,.3),16773544,p,-.58,Ae+13),L(e,k.box(3,.02,.3),16773544,p,-.58,-13);for(let p=-4;p<=we+4;p+=7)for(let g of[-5,Ae+5])L(e,k.cyl(.18,.24,1.6,8),9067068,p,.2,g),L(e,k.sph(1.3,10,8),5227626,p,1.9,g,{sy:1.1});let t=new $e(Ft(e),new Gn({vertexColors:!0,gradientMap:Vr}));t.receiveShadow=!0,this.scene.add(t);let i=cs(64,128,(p,g,x)=>{p.fillStyle="#ffffff",p.fillRect(0,0,g,x);for(let m=0;m<16;m++)for(let y=0;y<6;y++){let v=Math.random()<.45;p.fillStyle=v?Math.random()<.5?"#fff2b0":"#ffd38a":"#5a5a86",p.fillRect(4+y*10,4+m*7.8,6,4.5)}}),s=cs(64,128,(p,g,x)=>{p.drawImage(i.image,0,0);let m=p.getImageData(0,0,g,x);for(let y=0;y<m.data.length;y+=4)m.data[y+2]<200&&m.data[y]>200||(m.data[y]=m.data[y+1]=m.data[y+2]=0);p.putImageData(m,0,0)}),r=new zn(1,1,1);r.translate(0,.5,0);let a=new ro({map:i,emissiveMap:s,emissive:16777215,emissiveIntensity:.85}),o=[],l=7,c=()=>(l=l*16807%2147483647,l/2147483647);for(let p=0;p<320&&o.length<150;p++){let g=-90+c()*(we+180),x=-90+c()*(Ae+170);g>-22&&g<we+22&&x>-22&&x<Ae+22||o.push([g,x])}let h=new Cr(r,a,o.length),u=new nt,f=new Ie,d=[9403094,7311320,14058160,8219320,10465504,12614352];o.forEach(([p,g],x)=>{let m=Math.hypot(p-we/2,g-Ae/2),y=8+c()*26+(m>70?c()*30:0),v=6+c()*7,M=6+c()*7;u.compose(new U(p,-.6,g),new gn,new U(v,y,M)),h.setMatrixAt(x,u),h.setColorAt(x,f.setHex(d[x%d.length]))}),this.scene.add(h)}buildMuseum(){let e=[],t=[],i=(_,S)=>_>=0&&S>=0&&_<we&&S<Ae&&Xi[S*we+_]===1,s=[14673140,13818092];for(let _=0;_<Ae;_++)for(let S=0;S<we;S++){if(!i(S,_))continue;let A=Ys[_*we+S],I=A>=0?qn[A].floor:s;L(e,k.boxSides(1,.1,1,[2]),I[S+_&1],S+.5,-.05,_+.5)}let r=Ws[0];L(t,k.box(r.w-2,.02,.12),16765503,r.x+r.w/2,.028,r.z+r.h/2);let a=(_,S)=>{if(i(_,S))return!1;for(let A=-1;A<=1;A++)for(let I=-1;I<=1;I++)if(i(_+I,S+A))return!0;return!1},o=(_,S)=>{for(let A=-1;A<=1;A++)for(let I=-1;I<=1;I++){let T=_+I,b=S+A;if(i(T,b)&&Ys[b*we+T]>=0)return qn[Ys[b*we+T]].accent}return 8370431};for(let _=-1;_<=Ae;_++)for(let S=-1;S<=we;S++){if(!a(S,_))continue;let A=o(S,_);L(e,k.boxSides(1,1,1,[0,1,2,4,5]),14271397,S+.5,.5,_+.5),L(e,k.boxSides(1,xt-1,1,[0,1,2,4,5]),new Ie(16774114).lerp(new Ie(A),.1).getHex(),S+.5,1+(xt-1)/2,_+.5),L(e,k.boxSides(1.02,.18,1.04,[0,1,2,4,5]),A,S+.5,xt+.09,_+.5)}let l=[];for(let _ of $s)this.addProp(_,e,t,l);this.decorate(e,t,l,i,a);let c=[];for(let _ of[{x:12,z:15},{x:40,z:15},{x:18,z:22},{x:34,z:34},{x:15,z:2},{x:49,z:29},{x:37,z:8}]){let S={x:Math.round(_.x*1.75),z:Math.round(_.z*1.75)};L(c,k.cyl(.22,.28,.35,10),16722496,S.x,xt+.35,S.z)}for(let _ of Ai){L(e,k.rbox(1.1,.06,1.1,.02),5922936,_.x,.03,_.z);for(let S=0;S<4;S++)L(e,k.box(.9,.05,.08),2764356,_.x,.07,_.z-.33+S*.22)}L(e,k.rbox(Ei.w-.2,2.4,.12,.04),12093018,Ei.x+Ei.w/2,1.2,Ei.z-.02);for(let[_,S]of[[.8,.35],[1.7,-.3]])L(e,k.box(Ei.w+.2,.22,.08),9067068,Ei.x+Ei.w/2,_,Ei.z-.1,{rz:S});L(e,k.rbox(1,.1,.6,.03),2765136,Dn.x,1,Dn.z-.75),L(t,k.box(.8,.5,.03),4186367,Dn.x,1.35,Dn.z-1,{rx:-.3});let h=[];fi.forEach((_,S)=>{let A=S===0?h:e;L(A,k.cyl(.06,.08,1,8),6965818,_.x,.5,_.z-.7),L(A,k.box(.55,.42,.04),16775392,_.x,1.12,_.z-.68,{rx:-.35})}),this.vaultClue=new $e(Ft(h),this.toonMat),this.scene.add(this.vaultClue);let u=[];L(u,k.rbox(.5,.36,.7,.08),15921914,0,0,0,{rx:.35}),L(u,k.cyl(.14,.14,.2,12),2761280,0,-.1,-.42,{rx:Math.PI/2+.35}),this.camBody=new $e(Ft(u),this.toonMat),this.camBody.position.set(di.x,di.y,di.z),this.scene.add(this.camBody);let f=[];L(f,k.rbox(.42,.6,.1,.04),2765136,0,0,0),L(f,k.box(.3,.2,.02),4186367,0,.12,.06);for(let _=0;_<6;_++)L(f,k.box(.07,.05,.02),16765503,-.08+_%3*.08,-.07-Math.floor(_/3)*.08,.06);this.keypad=new $e(Ft(f),this.toonMat),this.keypad.position.set(Xs.x+.7,1.4,Ws[0].z-.92),this.keypad.visible=!1,this.scene.add(this.keypad);let d=[];L(d,k.cyl(.06,.08,1,8),6965818,0,.5,-.7),L(d,k.box(.55,.42,.04),16775392,0,1.12,-.68,{rx:-.35}),this.galleryClue=new $e(Ft(d),this.toonMat),this.galleryClue.position.set(qs.x,0,qs.z),this.galleryClue.visible=!1,this.scene.add(this.galleryClue);let p=new $e(Ft(e),this.toonMat);p.castShadow=!0,p.receiveShadow=!0,this.scene.add(p),this.scene.add(new $e(Ft(t),this.glowMat)),this.beacons=new $e(Ft(c),new Et({vertexColors:!0})),this.beacons.visible=!1,this.scene.add(this.beacons);let g=cs(512,256,_=>wM(_)),x=[],m=(_,S,A,I,T,b)=>{let D=new ii(T,b),z=D.attributes.uv;for(let O=0;O<z.count;O++)z.setXY(O,z.getX(O)?A:_,z.getY(O)?I:S);return D};for(let _ of l){let S=m(_.i*.25,0,_.i*.25+.25,1,_.w,_.h);S.rotateY(_.ry),S.translate(_.x,_.y,_.z),x.push(S)}x.length&&this.scene.add(new $e(Ft(x),Hr(new Et({map:g})))),this.roomSigns=[];for(let _ of qn){let S=li(_.name.toUpperCase(),nm(_.accent),1.1);S.position.set(_.x+_.w/2,xt+1.4,_.z+_.h/2),this.scene.add(S),this.roomSigns.push(S)}this.gems=$i.map((_,S)=>{let A=new $e(k.rbox(.82,1,.82,.08),Hr(new Gn({color:16777215,gradientMap:Vr})));A.position.set(_.sx,.5,_.sz),A.castShadow=!0,A.receiveShadow=!0;let I=new Gn({color:16777215,gradientMap:Vr,emissive:0}),T=new $e(k.oct(.32),I);T.position.set(_.sx,1.42,_.sz),T.castShadow=!0;let b=li(String(S+1),"#ffffff",.9);return b.scale.multiplyScalar(.7),b.position.set(_.sx,.5,_.sz+.47),this.scene.add(A,T,b),{stand:A,gem:T,mat:I,num:b}}),this.carried=new $e(k.oct(.3),new Gn({color:16777215,gradientMap:Vr,emissive:3355443})),this.carried.visible=!1,this.scene.add(this.carried),this.buildLoot(Vr),this.doors={};for(let _ of Zt){let S=[],A=_.x+_.w/2,I=_.z+_.h/2;L(S,k.rbox(_.w-.05,2.6,.3,.05),14700602,A,1.3,I),L(S,k.rbox(_.w*.8,.12,.34,.03),16763194,A,1.9,I),L(S,k.rbox(_.w*.8,.12,.34,.03),16763194,A,.7,I),L(S,k.rbox(.5,.6,.4,.1),16765503,A,1.25,I),L(S,k.torus(.16,.06),16765503,A,1.62,I,{rx:0});let T=new $e(Ft(S),this.toonMat);T.castShadow=!0,this.scene.add(T),this.doors[_.id]=T}let y=[],v=[];for(let _ of[ui.z+.15,ui.z+ui.h-.15])L(y,k.rbox(.5,2.2,.3,.06),3816026,ui.x+1,1.1,_);for(let _=0;_<4;_++)L(v,k.box(.06,.06,ui.h-.4),16722496,ui.x+1,.4+_*.5,ui.z+ui.h/2);this.scene.add(new $e(Ft(y),this.toonMat)),this.lasers=new $e(Ft(v),new Et({vertexColors:!0,transparent:!0,opacity:.9,blending:si,depthWrite:!1})),this.scene.add(this.lasers),this.camCone=new $e(new Es(3.2*1.75,aa-1.3,24,1,!0),new Et({color:16734826,transparent:!0,opacity:.12,depthWrite:!1,blending:si,side:un})),this.camCone.position.set(di.x,1.9,di.z-(aa-1.3)/2),this.camCone.rotation.x=Math.PI/2+.18,this.scene.add(this.camCone);let M=[];L(M,k.rbox(4.6,1.9,2.4,.35),3133640,0,1.25,0),L(M,k.rbox(4.62,.3,2.42,.1),16777215,0,1,0),L(M,k.rbox(1.2,.8,2.3,.2),2767450,1.7,1.75,0),L(M,k.rbox(2.2,.6,2.42,.1),2767450,-.6,1.8,0);for(let[_,S]of[[-1.5,-1.15],[1.5,-1.15],[-1.5,1.15],[1.5,1.15]])L(M,k.cyl(.45,.45,.35,16),2236986,_,.45,S,{rx:Math.PI/2});L(M,k.box(.1,.25,.5),16774320,2.32,1,.75),L(M,k.box(.1,.25,.5),16774320,2.32,1,-.75),this.van=new $e(Ft(M),this.toonMat),this.vanHome=new U(kh.x,0,kh.z),this.van.position.copy(this.vanHome),this.van.castShadow=!0,this.scene.add(this.van),this.vanBeam=new $e(new is(1.4,1.4,4,24,1,!0),new Et({color:6160282,transparent:!0,opacity:.25,depthWrite:!1,side:un,blending:si})),this.vanBeam.position.set(ut.x,2,ut.z),this.vanBeam.visible=!1,this.scene.add(this.vanBeam)}decorate(e,t,i,s,r){let a=[],o=[],l=11,c=()=>(l=l*16807%2147483647,l/2147483647),h=[[1,0],[-1,0],[0,1],[0,-1]],u=(R,G)=>R>=0&&G>=0&&R<we&&G<Ae&&!s(R,G)&&!r(R,G),f=(R,G,ee,le,De,it,Ge,J,ie=16777215)=>{let he=[G-le,J,ee-De,G+le,J,ee+De,G+le+it,J,ee+De+Ge,G-le+it,J,ee-De+Ge],Te=new Dt,be=[0,2,1,0,3,2],Ze=[],At=[],et=new Ie(ie),pt=[],N=[0,1,1,0],Je=[0,0,1,1];for(let Ye of be)Ze.push(he[Ye*3],he[Ye*3+1],he[Ye*3+2]),At.push(N[Ye],Je[Ye]),pt.push(et.r,et.g,et.b);Te.setAttribute("position",new lt(Ze,3)),Te.setAttribute("uv",new lt(At,2)),Te.setAttribute("color",new lt(pt,3)),R.push(Te)},d=(R,G,ee,le,De,it,Ge,J,ie)=>{let he=new ii(Ge,J);he.rotateY(Math.atan2(De,it)),he.translate(G,ee,le);let Te=new Ie(ie),be=he.attributes.position.count,Ze=new Float32Array(be*3);for(let At=0;At<be;At++)Ze.set([Te.r,Te.g,Te.b],At*3);he.setAttribute("color",new Pt(Ze,3)),he.deleteAttribute("normal"),R.push(he.index?he.toNonIndexed():he)};for(let R=0;R<Ae;R++)for(let G=0;G<we;G++)u(G,R)&&(L(e,k.boxSides(1,xt,1,[0,1,2,4,5]),15983820,G+.5,xt/2,R+.5),L(e,k.boxSides(1,.06,1,[2]),11115712,G+.5,xt+.03,R+.5));for(let R=0;R<Ae-2;R+=2)for(let G=0;G<we-2;G+=2){if(!(u(G,R)&&u(G+1,R)&&u(G,R+1)&&u(G+1,R+1)))continue;let ee=c();ee<.16?(L(e,k.box(1.3,.7,1),14212328,G+1,xt+.41,R+1,{ry:c()<.5?0:Math.PI/2}),L(e,k.cyl(.32,.32,.05,16),4869734,G+1,xt+.78,R+1)):ee<.28?(L(e,k.cyl(.14,.14,.6,8),12896470,G+.7,xt+.36,R+1.2),L(e,k.cyl(.22,.14,.14,8),12896470,G+.7,xt+.7,R+1.2)):ee<.4&&(L(e,k.box(1.5,.12,1.1),15659256,G+1,xt+.1,R+1),L(t,k.box(1.3,.03,.9),10475775,G+1,xt+.16,R+1))}for(let R=-1;R<=Ae;R++)for(let G=-1;G<=we;G++)if(r(G,R))for(let[ee,le]of h){let De=G+ee,it=R+le;if(!s(De,it))continue;let Ge=ee!==0?Math.PI/2:0,J=G+.5+ee*.5,ie=R+.5+le*.5,he=pt=>[J+ee*pt,ie+le*pt],[Te,be]=he(.03);L(e,k.box(1,.2,.06),7228990,Te,.1,be,{ry:Ge}),[Te,be]=he(.035),L(e,k.box(1,.07,.07),13215610,Te,1,be,{ry:Ge}),[Te,be]=he(.05),L(e,k.box(1,.16,.1),16775920,Te,xt-.1,be,{ry:Ge});let Ze=ee!==0?R:G;if(Ze%4===0&&([Te,be]=he(.06),L(e,k.box(.34,xt-.28,.12),16776694,Te,(xt-.28)/2+.02,be,{ry:Ge})),Ze%6===3){[Te,be]=he(.1),L(e,k.box(.14,.36,.1),13146940,Te,2.05,be,{ry:Ge}),[Te,be]=he(.24),L(t,k.sph(.13,10,8),16770728,Te,2.3,be),[Te,be]=he(.02),d(o,Te,2.1,be,ee,le,1.9,1.9,8018476);let pt=J+ee*1.1,N=ie+le*1.1,Je=new ii(2.6,2.6);Je.rotateX(-Math.PI/2),Je.translate(pt,.035,N);let Ye=new Ie(5915172),gt=Je.attributes.position.count,Ce=new Float32Array(gt*3);for(let Mt=0;Mt<gt;Mt++)Ce.set([Ye.r,Ye.g,Ye.b],Mt*3);Je.setAttribute("color",new Pt(Ce,3)),Je.deleteAttribute("normal"),o.push(Je.toNonIndexed())}f(a,J,ie,le!==0?.5:0,ee!==0?.5:0,ee*.75,le*.75,.024)}let p=(R,G,ee,le,De,it,Ge)=>{R*=1.75,G*=1.75,ee*=1.75,le*=1.75,L(e,k.box(ee,.02,le),De,R+ee/2,.01,G+le/2),L(e,k.box(ee-.4,.022,le-.4),it,R+ee/2,.011,G+le/2),Ge&&L(e,k.box(ee-1.2,.024,le-1.2),Ge,R+ee/2,.012,G+le/2)};p(3,15.45,46.5,2.1,9054272,13124700),p(21,24.5,10,7.5,2788484,16774364,15902298),p(4,7,10,5.5,5909130,8010936,10115800),p(42,25.4,6.5,3.6,14172266,16769772),p(22,4,8,5,3820152,5269664);let g=R=>qn.find(G=>G.id===R),x=Ws[0],m=g("gallery"),y=g("lobby"),v=g("dino");for(let R of[5,16.5,20.5,31,37.5,47])i.push({i:(R|0)%4,x:R*1.75,y:1.95,z:x.z+.04,w:1.7,h:1.25,ry:0});for(let R of[5,14.5,20,31.5,39.5,47])i.push({i:((R|0)+1)%4,x:R*1.75,y:1.95,z:x.z+x.h-.04,w:1.7,h:1.25,ry:Math.PI});for(let R of[6,12])i.push({i:R===6?0:2,x:m.x+.04,y:1.9,z:m.z+R,w:2,h:1.5,ry:Math.PI/2});for(let R of[6,12])i.push({i:R===6?3:1,x:m.x+m.w-.04,y:1.9,z:m.z+R,w:2,h:1.5,ry:-Math.PI/2});i.push({i:2,x:y.x+4.5,y:1.9,z:y.z+.04,w:2,h:1.5,ry:0}),i.push({i:1,x:y.x+.04,y:1.9,z:y.z+9.75,w:2,h:1.5,ry:Math.PI/2}),i.push({i:0,x:v.x+v.w-6,y:1.9,z:v.z+v.h-.04,w:2,h:1.5,ry:Math.PI});for(let R of i){if(R.flat)continue;let G=Math.sin(R.ry),ee=Math.cos(R.ry);L(e,k.box(R.w+.26,R.h+.26,.07),12092974,R.x-G*.03,R.y,R.z-ee*.03,{ry:R.ry}),L(e,k.box(.46,.15,.03),16775392,R.x,R.y-R.h/2-.32,R.z,{ry:R.ry}),L(e,k.box(.5,.06,.24),3814480,R.x+G*.12,R.y+R.h/2+.34,R.z+ee*.12,{ry:R.ry}),d(o,R.x+G*.015,R.y+.1,R.z+ee*.015,G,ee,R.w+1,R.h+1.2,6967858)}let M=(R,G,ee,le)=>{L(e,k.box(we+ee*2,G,ee),le,we/2,R,-ee/2),L(e,k.box(we+ee*2,G,ee),le,we/2,R,Ae+ee/2),L(e,k.box(ee,G,Ae),le,-ee/2,R,Ae/2),L(e,k.box(ee,G,Ae),le,we+ee/2,R,Ae/2)};M(.3,.6,.22,13350554),M(xt+.05,.32,.34,16774370),M(xt-.28,.12,.2,15258288);let _=(R,G,ee,le)=>{let De=Math.atan2(ee,le);L(e,k.box(.5,xt-.4,.22),16775920,R+ee*.1,(xt-.4)/2+.2,G+le*.1,{ry:De})},S=(R,G,ee,le)=>{let De=Math.atan2(ee,le);L(e,k.box(1.1,1.75,.08),7232074,R+ee*.03,1.65,G+le*.03,{ry:De}),L(t,k.box(.9,1.55,.06),16766602,R+ee*.06,1.65,G+le*.06,{ry:De}),L(e,k.box(.9,.06,.1),7232074,R+ee*.08,1.95,G+le*.08,{ry:De}),L(e,k.box(1.3,.1,.22),16774370,R+ee*.1,.78,G+le*.1,{ry:De})},A=Math.round(20*1.75),I=Math.round(32*1.75);for(let R=0;R<=we;R+=4)_(R,0,0,-1),_(R,Ae,0,1);for(let R=4;R<Ae;R+=4)_(0,R,-1,0),_(we,R,1,0);for(let R=2;R<we;R+=4)S(R,0,0,-1),(R<A||R>I)&&S(R,Ae,0,1);for(let R=2;R<Ae;R+=4)S(0,R,-1,0),S(we,R,1,0);for(let R=0;R<3;R++)L(e,k.box(I-A+2-R*.6,.18,2.4-R*.7),15853268,(A+I)/2,-.46+R*.18,Ae+1.2-R*.35);for(let R=A+1;R<=I-1;R+=2)L(e,k.cyl(.32,.36,xt+.2,16),16775920,R,(xt+.2)/2-.1,Ae+1.35),L(e,k.box(.85,.18,.85),15853268,R,xt+.08,Ae+1.35),L(e,k.box(.85,.18,.85),15853268,R,0,Ae+1.35);L(e,k.box(I-A+1.2,.6,2.2),16774370,(A+I)/2,xt+.45,Ae+1);let T=new is(1,1,1,3,1);T.rotateZ(Math.PI/2),T.rotateX(Math.PI/2),T.rotateY(Math.PI/2),L(e,T,16774370,(A+I)/2,xt+1.1,Ae+1,{sx:(I-A)/2+.6,sy:.9,sz:1.1}),L(e,k.rbox(3.2,2.6,.2,.06),7228990,(A+I)/2,1.3,Ae+.08),L(t,k.box(2.8,2.3,.05),16766602,(A+I)/2,1.25,Ae+.2);let b=cs(512,96,(R,G,ee)=>{R.fillStyle="#fff4e2",R.fillRect(0,0,G,ee),R.fillStyle="#3a2a4a",R.font='900 54px ui-rounded, "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif',R.textAlign="center",R.textBaseline="middle",R.fillText("CITY MUSEUM",G/2,ee/2+3)}),D=new $e(new ii(6.4,1.2),new Et({map:b}));D.position.set((A+I)/2,xt+.45,Ae+2.12),this.scene.add(D);for(let[R,G]of[[A-1.2,16740264],[I+1.2,4176127],[8*1.75,16763194],[44*1.75,7330956]])L(e,k.box(.06,.06,.5),5917242,R,xt-.2,Ae+.25),L(e,k.box(1.1,2.2,.05),G,R,xt-1.35,Ae+.45),L(e,k.box(.6,.6,.06),16777215,R,xt-1.1,Ae+.48,{rz:Math.PI/4});let z=(R,G,ee,le)=>L(e,k.box(ee,.18,le),15261936,R,-.54,G);z(we/2,-7.6,we+16,.3),z(we/2,Ae+7.6,we+16,.3),z(-7.6,Ae/2,.3,Ae+15.5),z(we+7.6,Ae/2,.3,Ae+15.5);let O=(R,G)=>{L(e,k.cyl(.08,.12,3.6,8),3814480,R,1.2,G),L(e,k.cyl(.2,.25,.2,10),3814480,R,-.5,G),L(e,k.cyl(.26,.12,.3,10),3814480,R,3.1,G),L(t,k.sph(.2,10,8),16770728,R,2.88,G);let ee=new ii(4.2,4.2);ee.rotateX(-Math.PI/2),ee.translate(R,-.43,G);let le=new Ie(6967344),De=ee.attributes.position.count,it=new Float32Array(De*3);for(let Ge=0;Ge<De;Ge++)it.set([le.r,le.g,le.b],Ge*3);ee.setAttribute("color",new Pt(it,3)),ee.deleteAttribute("normal"),o.push(ee.toNonIndexed())};for(let R=-4;R<=we+4;R+=9)O(R+2,-6.6),O(R+2,Ae+6.6);for(let R=4;R<=Ae-2;R+=9)O(-6.6,R),O(we+6.6,R);let $=(R,G,ee,le)=>{let De=[];L(De,k.rbox(3.6,.7,1.7,.2),le,0,.55,0),L(De,k.rbox(2,.6,1.5,.2),le,-.2,1.1,0),L(De,k.box(2.04,.42,1.36),2765136,-.2,1.12,0);for(let[Ge,J]of[[-1.15,-.8],[1.15,-.8],[-1.15,.8],[1.15,.8]])L(De,k.cyl(.34,.34,.26,12),2236986,Ge,.34,J,{rx:Math.PI/2});let it=new nt().compose(new U(R,-.6,G),new gn().setFromEuler(new yn(0,ee,0)),new U(1,1,1));for(let Ge of De)Ge.applyMatrix4(it),e.push(Ge)},Y=[16734810,4176127,16765503,7330956,16777215,11565823,16751164],Q=0;for(let R of[-2,9,15,37,46,55])$(R*1.75,Ae+9.6,0,Y[Q++%Y.length]);for(let R of[3,18,30,41,50])$(R*1.75,-9.6,Math.PI,Y[Q++%Y.length]);for(let R=0;R<6;R++)L(e,k.box(.7,.02,4.5),16774888,(A+I)/2-2.75+R*1.1,-.58,Ae+12.6);let ce=cs(4,64,(R,G,ee)=>{let le=R.createLinearGradient(0,0,0,ee);le.addColorStop(0,"#ffffff"),le.addColorStop(.35,"#737373"),le.addColorStop(1,"#000000"),R.fillStyle=le,R.fillRect(0,0,G,ee)});ce.colorSpace=oi;let j=new $e(Ft(a),new Et({color:2760264,alphaMap:ce,transparent:!0,opacity:.42,depthWrite:!1}));if(j.renderOrder=1,this.scene.add(j),o.length){let R=new $e(Ft(o),Hr(new Et({map:this.glowTex,vertexColors:!0,transparent:!0,depthWrite:!1,blending:si,polygonOffset:!0,polygonOffsetFactor:-2})));R.renderOrder=2,this.lightCards=R,this.scene.add(R)}}addProp(e,t,i,s){let r=e.x+e.w/2,a=e.z+e.h/2;switch(e.type){case"stand":break;case"bigGem":L(t,k.cyl(.95,1.05,.9,24),16643839,r,.45,a),L(t,k.cyl(.98,.98,.1,24),16765503,r,.92,a);for(let[o,l]of[[-1.6,-1.6],[1.6,-1.6],[-1.6,1.6],[1.6,1.6]])L(t,k.cyl(.07,.09,1,8),16763194,r+o,.5,a+l),L(t,k.sph(.12,8,6),16767322,r+o,1.05,a+l);for(let[o,l,c]of[[r,a-1.6,0],[r,a+1.6,0],[r-1.6,a,Math.PI/2],[r+1.6,a,Math.PI/2]])L(t,k.box(3.2,.08,.08),14692426,o,.85,l,{ry:c});break;case"vaultDoor":L(t,k.cyl(1.7,1.7,.45,32),12109016,r,1.55,a+.45,{rx:Math.PI/2}),L(t,k.torus(1.25,.12),16763194,r,1.55,a+.72),L(t,k.torus(.45,.08),16763194,r,1.55,a+.75);for(let o=0;o<6;o++){let l=o*Math.PI/3;L(t,k.box(.1,.9,.1),16767322,r+Math.cos(l)*.4,1.55+Math.sin(l)*.4,a+.78,{rz:l+Math.PI/2})}for(let o=0;o<10;o++){let l=o*Math.PI/5;L(t,k.sph(.09,8,6),8425640,r+Math.cos(l)*1.5,1.55+Math.sin(l)*1.5,a+.7)}break;case"gold":for(let o=0;o<3;o++)for(let l=0;l<3-o;l++)for(let c=0;c<2;c++)L(t,k.rbox(.55,.22,.3,.04),16763194,r-.55+l*.58+o*.29,.11+o*.23,a-.3+c*.62);break;case"bags":L(t,k.sph(.42,12,10),14201978,r,.4,a,{sy:.95}),L(t,k.cyl(.12,.2,.2,10),13213798,r,.82,a),L(t,k.torus(.13,.04),3983466,r,.78,a,{rx:Math.PI/2});break;case"dino":{L(t,k.rbox(6,.45,4,.1),13213798,r,.22,a);for(let l=0;l<7;l++)L(t,k.sph(.32-l*.015,10,8),16774102,r-1.6+l*.5,3-Math.abs(l-2)*.12,a);for(let l=0;l<6;l++)L(t,k.torus(.75-Math.abs(l-2.5)*.08,.06,Math.PI),16774102,r-1.3+l*.42,2.85,a,{ry:Math.PI/2,rz:Math.PI});L(t,k.rbox(1.3,.75,.8,.2),16774102,r+2.25,3.35,a),L(t,k.rbox(1,.22,.6,.08),16774102,r+2.35,2.85,a,{rz:-.25}),L(t,k.sph(.13,8,6),3811920,r+2.5,3.5,a+.4),L(t,k.sph(.13,8,6),3811920,r+2.5,3.5,a-.4);for(let l=0;l<6;l++)L(t,k.sph(.25-l*.03,8,6),16774102,r-2.1-l*.35,2.75-l*.28,a);for(let l of[-1,1])L(t,k.cap(.16,1.1),16774102,r-.4,1.6,a+l*.55,{rz:.2}),L(t,k.cap(.13,.9),16774102,r-.2,.85,a+l*.55,{rz:-.3}),L(t,k.rbox(.6,.15,.3,.05),16774102,r+.05,.52,a+l*.55),L(t,k.cap(.07,.45),16774102,r+1.3,2.4,a+l*.35,{rz:1.2});break}case"plant":L(t,k.cyl(.35,.26,.6,12),14711370,r,.3,a),L(t,k.sph(.5,10,8),5227626,r,1,a),L(t,k.sph(.36,10,8),7330940,r+.2,1.35,a-.1);break;case"monitors":L(t,k.rbox(e.w,2,.5,.06),2765136,r,1.4,a);for(let o=0;o<6;o++)for(let l=0;l<2;l++)L(i,k.box(.85,.7,.02),[4186367,7339930,9412863,16743120][(o+l*2)%4],e.x+.5+o,.95+l*.85,a+.27);break;case"desk":L(t,k.rbox(e.w,.12,.9,.04),11040074,r,.8,a),L(t,k.box(.1,.8,.8),9067068,e.x+.15,.4,a),L(t,k.box(.1,.8,.8),9067068,e.x+e.w-.15,.4,a),L(t,k.rbox(.5,.35,.3,.04),3816026,r-.8,1.04,a);break;case"panel":L(t,k.rbox(.9,1.4,.5,.08),15921914,r,.9,a),L(i,k.cyl(.12,.12,.05,12),16724040,r-.2,1.2,a+.26,{rx:Math.PI/2}),L(i,k.cyl(.12,.12,.05,12),3997562,r+.2,1.2,a+.26,{rx:Math.PI/2}),L(i,k.box(.6,.25,.02),4186367,r,.8,a+.26);break;case"statue":L(t,k.rbox(1.6,.8,1.6,.08),16643839,r,.4,a),L(t,k.sph(.55,14,10),16740264,r,1.35,a),L(t,k.torus(.45,.14),16763194,r,2.15,a,{rx:.4}),L(t,k.cone(.35,.7,10),7321855,r,2.75,a);break;case"bench":L(t,k.rbox(e.w,.15,e.h*.7,.05),12618330,r,.5,a),L(t,k.box(.15,.45,e.h*.6),6965818,e.x+.3,.22,a),L(t,k.box(.15,.45,e.h*.6),6965818,e.x+e.w-.3,.22,a);break;case"easel":L(t,k.box(.08,2.2,.08),9067068,r-.1,1.1,a-.6,{rx:.1}),L(t,k.box(.08,2.2,.08),9067068,r-.1,1.1,a+.6,{rx:-.1}),L(t,k.box(.1,1.3,1.6),16777215,r-.2,1.55,a),s.push({i:2,x:r-.26,y:1.55,z:a,w:1.45,h:1.15,ry:-Math.PI/2});break;case"table":L(t,k.cyl(1.1,1.1,.12,24),11040074,r,.95,a),L(t,k.cyl(.18,.3,.9,12),6965818,r,.45,a);break;case"blueprint":L(t,k.rbox(e.w,.1,e.h,.04),11040074,r,.85,a),L(t,k.box(.12,.8,.12),6965818,e.x+.2,.4,e.z+.2),L(t,k.box(.12,.8,.12),6965818,e.x+e.w-.2,.4,e.z+e.h-.2),s.push({i:3,x:r,y:.91,z:a,w:1.7,h:1.4,ry:0,flat:!0});break;case"van":break;case"crates":for(let o=0;o<e.w;o++)for(let l=0;l<e.h;l++)L(t,k.rbox(.92,.92,.92,.04),13671002,e.x+o+.5,.46,e.z+l+.5),(o+l)%2===0&&L(t,k.rbox(.8,.8,.8,.04),14725232,e.x+o+.5,1.32,e.z+l+.5,{ry:.3});break;case"laserBox":L(t,k.rbox(.8,1.6,.6,.08),3816026,r,1,a),L(i,k.sph(.1,8,6),16724040,r-.2,1.5,a+.32),L(i,k.sph(.1,8,6),16765503,r+.2,1.5,a+.32);break;default:break}e.type==="statue"&&(s.push({i:0,x:49.96,y:1.8,z:26,w:2.2,h:1.6,ry:-Math.PI/2}),s.push({i:1,x:40.04,y:1.8,z:21.5,w:2,h:1.6,ry:Math.PI/2}),s.push({i:3,x:40.04,y:1.8,z:26.5,w:2,h:1.6,ry:Math.PI/2}),s.push({i:1,x:46,y:1.8,z:29.96,w:2.2,h:1.6,ry:Math.PI}),s.push({i:0,x:30,y:1.9,z:22.04,w:2.4,h:1.7,ry:0}))}buildFx(){this.fxN=400;let t=new Dt;this.fxPos=new Float32Array(400*3).fill(-999),this.fxCol=new Float32Array(400*3),t.setAttribute("position",new Pt(this.fxPos,3)),t.setAttribute("color",new Pt(this.fxCol,3)),t.boundingSphere=new Cn(new U(26,0,20),400),this.fx=new Ga(t,new Pr({size:.45,map:this.glowTex,vertexColors:!0,transparent:!0,depthWrite:!1,blending:si,sizeAttenuation:!0})),this.scene.add(this.fx),this.fxVel=new Float32Array(400*3),this.fxLife=new Float32Array(400),this.fxBase=new Float32Array(400*3),this.fxNext=0,this.markers=[];for(let i=0;i<8;i++){let s=li("!","#ffd23f",1.3);s.scale.set(1.1,1.1,1),s.visible=!1,this.scene.add(s),this.markers.push(s)}{let i=new kr;i.moveTo(0,.62),i.lineTo(.5,-.06),i.lineTo(.2,-.06),i.lineTo(.2,-.5),i.lineTo(-.2,-.5),i.lineTo(-.2,-.06),i.lineTo(-.5,-.06),i.closePath();let s=new io(i);s.rotateX(-Math.PI/2),s.rotateY(Math.PI),this.trailMax=16,this.trail=new Cr(s,new Et({color:16765503,transparent:!0,opacity:.85,depthWrite:!1,toneMapped:!1}),this.trailMax),this.trail.count=0,this.trail.frustumCulled=!1,this.trail.renderOrder=2,this.scene.add(this.trail),this.trailM=new nt,this.trailQ=new gn,this.trailS=new U,this.trailP=new U,this.trailUp=new U(0,1,0)}this.clueMarks=fi.map(i=>{let s=li("?","#7fe7ff",1.3);return s.scale.set(1.1,1.1,1),s.position.set(i.x,2.4,i.z-.6),s.userData.home=i,this.scene.add(s),s}),this.ring=new $e(new Cs(.55,.72,32),new Et({color:16765503,transparent:!0,opacity:.8,depthWrite:!1})),this.ring.rotation.x=-Math.PI/2,this.ring.visible=!1,this.scene.add(this.ring)}spark(e,t,i,s,r=16,a=2.5,o=.9){let l=new Ie(s);for(let c=0;c<r;c++){let h=this.fxNext++%this.fxN;this.fxPos.set([e,t,i],h*3);let u=Math.random()*Math.PI*2,f=Math.random();this.fxVel.set([Math.cos(u)*a*f,a*(.6+Math.random()*.8),Math.sin(u)*a*f],h*3),this.fxBase.set([l.r,l.g,l.b],h*3),this.fxLife[h]=o*(.6+Math.random()*.6)}}updateFx(e){for(let t=0;t<this.fxN;t++){if(this.fxLife[t]<=0)continue;this.fxLife[t]-=e;let i=t*3;if(this.fxLife[t]<=0){this.fxPos[i+1]=-999;continue}this.fxVel[i+1]-=4.5*e,this.fxPos[i]+=this.fxVel[i]*e,this.fxPos[i+1]+=this.fxVel[i+1]*e,this.fxPos[i+2]+=this.fxVel[i+2]*e,this.fxPos[i+1]<.05&&(this.fxPos[i+1]=.05,this.fxVel[i+1]*=-.4);let s=Math.min(1,this.fxLife[t]*2);this.fxCol[i]=this.fxBase[i]*s,this.fxCol[i+1]=this.fxBase[i+1]*s,this.fxCol[i+2]=this.fxBase[i+2]*s}this.fx.geometry.attributes.position.needsUpdate=!0,this.fx.geometry.attributes.color.needsUpdate=!0}setCrew(e){for(let t of this.chars)this.scene.remove(t.group),t.mesh.geometry.dispose(),t.outline.geometry.dispose();if(this.chars=e.map(t=>this.makeChar(t)),!this.nets){let t=new Hn(.95,14,8,0,Math.PI*2,0,Math.PI/2),i=new Et({color:16765503,wireframe:!0,transparent:!0,opacity:.9}),s=new Et({color:16765503,transparent:!0,opacity:.14,depthWrite:!1});this.nets=[0,1,2].map(()=>{let r=new On,a=new $e(t,i);a.scale.y=1.9;let o=new $e(t,s);o.scale.y=1.9;let l=new $e(new Cs(1.05,1.25,40,1,0,Math.PI*2),new Et({color:6094730,transparent:!0,opacity:.85,side:un,depthWrite:!1}));l.rotation.x=-Math.PI/2,l.position.y=.05;let c=li("HELP!","#ffd23f",1);return c.scale.set(1.6,.8,1),c.position.y=2.6,r.add(a,o,l,c),r.visible=!1,r.userData={ring:l,help:c},this.scene.add(r),r})}}makeChar(e){let t=[],i=e.color,s=new Ie(i).multiplyScalar(.62).getHex(),r={root:0,armL:1,armR:2,legL:3,legR:4,head:5,eyes:6};for(let[b,D]of[[-1,r.legL],[1,r.legR]])L(t,k.rbox(.27,.5,.3,.1),3092306,b*.17,.36,0,{bone:D}),L(t,k.rbox(.32,.15,.42,.07),16777215,b*.17,.08,.05,{bone:D});L(t,k.rbox(.8,.66,.54,.2),i,0,.94,0,{bone:r.root}),L(t,k.rbox(.82,.09,.56,.04),2761280,0,.66,0,{bone:r.root}),L(t,k.rbox(.2,.08,.04,.02),16765503,0,.66,.28,{bone:r.root});let a=[],o=2761280,l=new Ie(s).multiplyScalar(.85).getHex();L(t,k.rbox(.52,.56,.16,.07),s,0,.97,-.33,{bone:r.root}),L(t,k.rbox(.38,.22,.07,.03),l,0,.86,-.43,{bone:r.root}),L(a,k.box(.4,.014,.01),o,0,1.13,-.411,{bone:r.root}),L(a,k.box(.3,.012,.01),o,0,.945,-.466,{bone:r.root}),L(a,k.rbox(.035,.06,.02,.008),16765503,.14,1.11,-.418,{bone:r.root}),L(a,k.rbox(.035,.06,.02,.008),16765503,.1,.925,-.473,{bone:r.root}),L(a,k.torus(.07,.018,Math.PI),o,0,1.25,-.33,{bone:r.root});for(let b of[-1,1]){let D=b*.17;L(a,k.rbox(.088,.29,.044,.015),o,D,.925,.282,{bone:r.root}),L(a,k.torus(.212,.022,Math.PI/2),o,D,1.07,.07,{bone:r.root,ry:-Math.PI/2,sz:2}),L(a,k.rbox(.088,.044,.16,.015),o,D,1.282,0,{bone:r.root}),L(a,k.torus(.212,.022,Math.PI/2),o,D,1.07,-.07,{bone:r.root,ry:Math.PI/2,sz:2})}L(a,k.rbox(.3,.035,.025,.01),o,0,1,.296,{bone:r.root}),L(a,k.rbox(.07,.06,.03,.01),16765503,0,1,.304,{bone:r.root});for(let[b,D]of[[-1,r.armL],[1,r.armR]])L(t,k.cap(.12,.3),i,b*.52,.92,0,{bone:D}),L(t,k.sph(.14,10,8),16777215,b*.52,.66,.02,{bone:D});let c=[];if(L(t,k.sph(.44,24,18),e.skin,0,1.68,0,{bone:r.head}),e.noMask)for(let b of[-1,1])L(c,k.cap(.02,.09),3811876,b*.16,1.86,.39,{bone:r.head,rz:Math.PI/2+b*.15,ry:b*.36});else{L(c,new Hn(.452,32,6,0,Math.PI*2,1.2,.47),hd,0,1.68,0,{bone:r.head}),L(t,k.sph(.07,10,8),hd,0,1.75,-.45,{bone:r.head,sx:1.3});for(let b of[-1,1])L(c,k.rbox(.075,.2,.02,.009),hd,b*.045,1.64,-.468,{bone:r.head,rz:b*.22,rx:.12})}for(let b of[-1,1])L(c,k.sph(.105,18,14),16777215,b*.16,1.74,.405,{bone:r.eyes,sz:.3,ry:b*.36}),L(c,k.sph(.06,16,12),1709104,b*.15,1.735,.436,{bone:r.eyes,sz:.3,ry:b*.34}),L(c,k.sph(.019,8,6),16777215,b*.15+.022,1.758,.458,{bone:r.eyes,sz:.5}),L(c,k.sph(.062,14,10),yM,b*.215,1.56,.362,{bone:r.head,sz:.22,ry:b*.53});L(c,k.torus(.082,.024,Math.PI),vM,0,1.555,.42,{bone:r.head,rz:Math.PI,rx:.4});let h=e.hat;if(h==="beanie")L(t,k.hemi(.46),s,0,1.82,0,{bone:r.head,sy:.85}),L(t,k.torus(.44,.07),i,0,1.865,0,{bone:r.head,rx:Math.PI/2}),L(t,k.sph(.12,10,8),16777215,0,2.25,0,{bone:r.head});else if(h==="cap")L(t,k.hemi(.46),s,0,1.8,0,{bone:r.head,sy:.75}),L(t,k.cyl(.22,.22,.045,18),s,0,1.87,.4,{bone:r.head,sz:.95,rx:-.28}),L(t,k.sph(.06,8,6),i,0,2.15,0,{bone:r.head});else if(h==="cat")for(let b of[-1,1])L(t,k.cone(.15,.32,8),s,b*.26,2.06,0,{bone:r.head,rz:-b*.25}),L(t,k.cone(.08,.18,8),16751280,b*.255,2.03,.06,{bone:r.head,rz:-b*.25});else if(h==="headphones"){L(t,k.torus(.46,.05,Math.PI),2761280,0,1.7,0,{bone:r.head});for(let b of[-1,1])L(t,k.cyl(.16,.16,.14,14),s,b*.46,1.68,0,{bone:r.head,rz:Math.PI/2})}else h==="tophat"?(L(t,k.cyl(.46,.46,.05,20),2761280,0,2.04,0,{bone:r.head}),L(t,k.cyl(.3,.3,.5,20),2761280,0,2.3,0,{bone:r.head}),L(t,k.cyl(.305,.305,.1,20),i,0,2.12,0,{bone:r.head})):(L(t,k.hemi(.46),i,0,1.8,0,{bone:r.head,sy:.8}),L(t,k.cyl(.03,.03,.22,6),2761280,0,2.25,0,{bone:r.head}),L(t,k.box(.7,.03,.12),16765503,0,2.36,0,{bone:r.head,ry:.4}),L(t,k.sph(.05,8,6),16730955,0,2.38,0,{bone:r.head}));let u=Ft([...t,...a,...c]),f=Ft(t),d=new Vn,p=new Vn;p.position.set(-.5,1.12,0);let g=new Vn;g.position.set(.5,1.12,0);let x=new Vn;x.position.set(-.17,.62,0);let m=new Vn;m.position.set(.17,.62,0);let y=new Vn;y.position.set(0,1.28,0);let v=new Vn;v.position.set(0,.46,.4),d.add(p,g,x,m,y),y.add(v);let M=[d,p,g,x,m,y,v],_=new On,S=new Er(u,this.charMat||(this.charMat=new Gn({vertexColors:!0,gradientMap:gM})));S.add(d),_.add(S),S.updateMatrixWorld(!0);let A=new Ha(M);S.bind(A);let I=new Er(f,this.outlineMat||(this.outlineMat=SM()));I.bind(A,S.bindMatrix),_.add(I),S.castShadow=!0,S.frustumCulled=I.frustumCulled=!1;let T=li(e.name,nm(e.color),.8);return T.position.y=2.75,_.add(T),e.small&&(_.scale.setScalar(.74),T.scale.multiplyScalar(1/.74)),_.position.set(e.x,0,e.z),this.scene.add(_),{group:_,mesh:S,outline:I,tag:T,bones:{root:d,armL:p,armR:g,legL:x,legR:m,head:y,eyes:v},phase:Math.random()*6,heading:e.heading,blink:2+Math.random()*3,wave:0,mood:0}}setGhost(e){if(e&&!this.ghost){let t=this.makeChar({name:"Your best",color:8377599,skin:16767416,hat:"beanie",x:0,z:0,heading:0});t.mesh.material=new Et({color:9428223,transparent:!0,opacity:.55,depthWrite:!1}),t.mesh.castShadow=!1,t.outline.visible=!1,t.group.renderOrder=5,this.ghost=t}this.ghost&&(this.ghost.group.visible=!!e)}ghostPose(e,t){let i=this.ghost;if(!i||(i.group.visible=!e.done,e.done))return;if(i.group.position.set(e.x,0,e.z),e.moving){let o=e.heading-i.heading;o=Math.atan2(Math.sin(o),Math.cos(o)),i.heading+=o*Math.min(1,t*12),i.phase+=t*11}i.group.rotation.y=i.heading;let s=Math.sin(i.phase),r=e.moving?1:0,a=i.bones;a.legL.rotation.x=s*.75*r,a.legR.rotation.x=-s*.75*r,a.armL.rotation.set(-s*.8*r,0,.12),a.armR.rotation.set(s*.8*r,0,-.12),a.root.position.y=r*Math.abs(Math.sin(i.phase))*.06}setGuards(e){for(let t of this.guards)this.scene.remove(t.group);this.guards=e.map(()=>{let t=[];L(t,k.cyl(.55,.62,.3,18),3816026,0,.2,0),L(t,k.sph(.6,18,14),16054015,0,.85,0,{sy:1.05}),L(t,k.cyl(.62,.62,.14,18),4033535,0,.62,0),L(t,k.cyl(.12,.16,.22,10),2763338,0,1.5,0),L(t,k.rbox(.62,.3,.2,.08),1908536,0,1,.5);let i=new On,s=new $e(Ft(t),this.toonMat);s.castShadow=!0;let r=new $e(new Hn(.12,12,8),new Et({color:4186367}));r.position.set(0,1,.6),r.scale.set(1.6,.7,.4);let a=new $e(new Hn(.14,10,8),new Et({color:4186367}));a.position.y=1.68;let o=new $e(new Es(2.4,6.5,24,1,!0),new Et({color:16773792,transparent:!0,opacity:.16,depthWrite:!1,blending:si,side:un}));o.rotation.x=-Math.PI/2-.12,o.position.set(0,.7,3.35);let l=li("!","#ff4b4b",1.4);l.scale.set(1.2,1.2,1),l.position.y=2.6,l.visible=!1;let c=li("?!","#ff9a3c",1.4);c.scale.set(1.5,1.5,1),c.position.y=2.7,c.visible=!1;let h=li("?","#ffd23f",1.4);h.scale.set(1.1,1.1,1),h.position.y=2.6,h.visible=!1;let u=li("Huh?","#ffe36a",1.3);u.position.y=2.7,u.visible=!1;let f=li("Beep boop!","#7fe7ff",1.2);return f.position.y=2.7,f.visible=!1,i.add(s,r,a,o,l,h,c,u,f),this.scene.add(i),{group:i,body:s,eye:r,siren:a,cone:o,alert:l,ask:h,huh:c,lost:u,yay:f,fx:null,fxT:0}})}buildLoot(e){let t={coins:()=>{let c=[];for(let h=0;h<3;h++)L(c,k.cyl(.2,.2,.07,18),16763194,(h-1)*.12,.05+h*.075,0);return L(c,k.cyl(.2,.2,.07,18),16769658,.05,.28,.02),c},pearl:()=>{let c=[];return L(c,k.rbox(.5,.12,.5,.05),16740264,0,.06,0),L(c,k.sph(.19,18,12),16643839,0,.3,0),c},statue:()=>{let c=[];return L(c,k.rbox(.36,.12,.36,.04),11040074,0,.06,0),L(c,k.cyl(.1,.14,.32,12),16763194,0,.28,0),L(c,k.sph(.11,14,10),16763194,0,.52,0),c}},i={};this.lootMeshes=Hh.map(c=>{let h=new $e(Ft(t[c.kind]()),i.toon||(i.toon=Hr(new Gn({vertexColors:!0,gradientMap:e,emissive:3811840}))));h.position.set(c.x,0,c.z),h.castShadow=!0;let u=new ns(new Oi({map:this.glowTex||(this.glowTex=tm()),color:16765503,transparent:!0,opacity:.55,depthWrite:!1,blending:si}));return u.scale.set(1.3,1.3,1),u.position.y=.35,h.add(u),h.visible=!1,this.scene.add(h),h});let s=[];L(s,k.sph(.26,16,12),16765503,0,.26,0),L(s,k.sph(.17,14,10),16765503,0,.55,.15),L(s,k.cone(.08,.18,10),16747069,0,.53,.34,{rx:Math.PI/2}),L(s,k.sph(.035,8,6),2366006,.08,.6,.27),L(s,k.sph(.035,8,6),2366006,-.08,.6,.27);let r=Ft(s);this.ducks=[0,1].map(()=>{let c=new $e(r,this.toonMat);return c.castShadow=!0,c.visible=!1,this.scene.add(c),c});let a=[];L(a,k.sph(.26,16,12),16761370,0,.26,0),L(a,k.sph(.17,14,10),16761370,0,.55,.15),L(a,k.cone(.08,.18,10),16742938,0,.53,.34,{rx:Math.PI/2}),L(a,k.sph(.035,8,6),2366006,.08,.6,.27),L(a,k.sph(.035,8,6),2366006,-.08,.6,.27);let o=Ft(a);this.goldDucks=[0,1,2].map(()=>{let c=new $e(o,this.toonMat);return c.castShadow=!0,c.visible=!1,c.scale.setScalar(1.25),this.scene.add(c),c});let l=new Hn(1,14,10);this.smokes=[0,1].map(()=>{let c=new On,h=new Gn({color:12160255,gradientMap:e,transparent:!0,opacity:.8,depthWrite:!1});for(let u=0;u<7;u++){let f=new $e(l,h),d=u/7*Math.PI*2,p=u?1.3:0;f.position.set(Math.sin(d)*p,.9+u%3*.35,Math.cos(d)*p),f.userData.base=.9+u%2*.35,c.add(f)}return c.userData.mat=h,c.visible=!1,this.scene.add(c),c})}showLoot(e){let t=new Set(e.filter(i=>!i.gone).map(i=>i.i));this.lootMeshes.forEach((i,s)=>{i.visible=t.has(s)})}lootTaken(e){this.lootMeshes[e]&&(this.lootMeshes[e].visible=!1)}lootBack(e){this.showLoot(e)}addDuck(e,t){}addSmoke(e,t){}drawGadgets(e){let t=this.time;this.ducks.forEach((i,s)=>{let r=e&&e.ducks[s];i.visible=!!r,r&&(i.position.set(r.x,Math.abs(Math.sin(t*8))*.12,r.z),i.rotation.y=t*2,i.scale.setScalar(1+Math.sin(t*16)*.05))}),this.smokes.forEach((i,s)=>{let r=e&&e.smokes[s];if(i.visible=!!r,!r)return;i.position.set(r.x,0,r.z);let a=r.r/2.6,o=r.t;i.scale.setScalar(a*Math.min(1,(ha.time-o)*4+.3)),i.userData.mat.opacity=Math.min(.82,o*.6),i.children.forEach((l,c)=>{l.position.y=l.userData.base+Math.sin(t*1.3+c)*.15,l.scale.setScalar(1.15+Math.sin(t*.9+c*1.7)*.12)})}),this.goldDucks.forEach((i,s)=>{let r=e&&e.goldDucks&&e.goldDucks[s];i.visible=!!r&&!r.got,i.visible&&(i.position.set(r.x,.1+Math.abs(Math.sin(t*3+s))*.15,r.z),i.rotation.y=t*1.5+s,Math.floor(t*2.5+s)!==Math.floor((t-.016)*2.5+s)&&this.spark(r.x,.9,r.z,16769898,2,.6,.6))}),e&&this.lootMeshes.forEach((i,s)=>{i.visible&&(i.rotation.y=t*1.2+s,i.position.y=.05+Math.sin(t*2.4+s)*.05)})}resize(e,t){this.width=e,this.height=t;let i=window.devicePixelRatio||1,s=Math.max(.35,Math.min(i,Math.sqrt(this.pixelBudget/Math.max(1,e*t)))*Math.sqrt(this.renderScale));this.renderer.setPixelRatio(s),this.renderer.setSize(e,t,!1),this.camera.aspect=e/t,this.camera.updateProjectionMatrix()}setShadows(e){this.shadows!==e&&(this.shadows=e,this.sun.castShadow=e,this.renderer.shadowMap.enabled=e,this.scene.traverse(t=>{t.material&&(t.material.needsUpdate=!0)}))}setHeist(e){let t=e?e.gemSpots:$i;this.gems.forEach((r,a)=>{let o=t[a];r.stand.position.set(o.sx,.5,o.sz),r.gem.position.set(o.sx,1.42,o.sz),r.num.position.set(o.sx,.5,o.sz+.47);let l=e?e.gems[a]:null;r.stand.material.color.setHex(l?l.stand.hex:16643839),r.mat.color.setHex(l?l.color.hex:8386303),r.mat.emissive.setHex(new Ie(l?l.color.hex:8386303).multiplyScalar(.35).getHex())}),e&&this.carried.material.color.setHex(e.gems[e.realGem].color.hex);let i=e?e.cam:di;this.camBody.position.set(i.x,i.y,i.z),this.keypad.visible=!!(e&&e.level.vaultHack);let s=e?e.clueSpots:fi;this.clueMarks.forEach((r,a)=>{r.userData.home=s[a],r.position.set(s[a].x,2.4,s[a].z-.6)}),this.galleryClue.visible=!!(e&&e.clueSpots[0]===qs),this.vaultClue.visible=!this.galleryClue.visible,this.setSky(e?e.level.sky:"sunset"),this.showLoot(e?e.loot:[]),this.setSuspects(e?e.suspects:[])}setSky(e){if(this.skyKind===e)return;this.skyKind=e;let t=j0[e]||j0.sunset;this.sky.material.color.setHex(t.tint),this.scene.background.setHex(t.fog),this.scene.fog.color.setHex(t.fog),this.hemi.color.setHex(t.hemi),this.hemi.groundColor.setHex(t.ground),this.hemi.intensity=t.hemiI,this.sun.color.setHex(t.sun),this.sun.intensity=t.sunI,this.hemiSky=this.hemi.color.clone(),this.sunDisc&&this.sunDisc.material.color.setHex(t.disc)}say(e,t,i=4){let s=this.suspects&&this.suspects[e];s&&(s.bubble&&(s.group.remove(s.bubble),s.bubble.material.map.dispose(),s.bubble.material.dispose()),s.bubble=MM(t),s.bubble.position.y=3.05,s.group.add(s.bubble),s.bubbleT=i,s.talkT=i)}guardFx(e,t){let i=this.guards[e];i&&(i.fx=t,i.fxT=t==="spin"?.5:1.6)}gemShow(e,t,i){this.gemFx={i:e,x:t,z:i,t:0}}cheer(e=1.2){for(let t of this.chars)t.hop=e}dance(e=2.4){for(let t of this.chars)t.dance=e}setSuspects(e){for(let t of this.suspects||[])this.scene.remove(t.group),t.mesh.geometry.dispose(),t.outline.geometry.dispose();this.suspects=e.map(t=>{let i=this.makeChar({...t,skin:Q0[t.i%Q0.length]});return i.group.rotation.y=t.heading,i.heading=t.heading,i.tag.visible=!0,i})}draw(e,t,i={}){this.time+=t;let s=this.time;e&&this.drawCrew(e,t,i),this.drawGadgets(e),this.gems.forEach((o,l)=>{if(this.gemFx&&this.gemFx.i===l)return;let c=e?e.gems[l].gone:!1;o.gem.visible=!c,o.gem.rotation.y=s*.9+l,o.gem.position.y=1.42+Math.sin(s*1.7+l)*.07});for(let o of Zt)this.doors[o.id].visible=!e||!e.doors[o.id];if(this.lasers.visible=!e||e.lasersOn,this.lasers.visible&&(this.lasers.material.opacity=.65+Math.sin(s*9)*.25),this.camCone.visible=!this.keyArt&&(!e||e.cameraOn),this.camCone.visible){let o=e?e.cam:di,l=e?e.camAngle():Math.PI+Math.sin(s*.7)*.3,c=!!(e&&e.level.sweep),h=c?l:Math.PI+Math.sin(s*.7)*.25;this.camCone.position.set(o.x+Math.sin(h)*4,1.9,o.z+Math.cos(h)*4),this.camCone.rotation.set(0,0,0),this.camCone.rotateY(h),this.camCone.rotateX(-Math.PI/2-.18),this.camBody.rotation.y=h-Math.PI,this.camCone.material.color.setHex(c?16726608:16734826),this.camCone.material.opacity=(c?.17:.1)+Math.sin(s*3)*.03}if(this.clueMarks.forEach((o,l)=>{o.visible=!this.keyArt&&!!e&&!e.found[l],o.position.y=2.4+Math.sin(s*3+l)*.15}),this.suspects&&this.suspects.forEach((o,l)=>{let c=e&&e.suspects[l];if(!c)return;let h=o.bones,u=c.heading;if(e){let d=e.player;Math.hypot(d.x-c.x,d.z-c.z)<3&&(u=Math.atan2(d.x-c.x,d.z-c.z))}let f=Math.atan2(Math.sin(u-o.heading),Math.cos(u-o.heading));if(o.heading+=f*Math.min(1,t*6),o.group.rotation.y=o.heading,h.root.position.y=this.reducedMotion?0:Math.abs(Math.sin(s*1.6+l))*.03,h.head.rotation.z=this.reducedMotion?0:Math.sin(s*.9+l*2)*.06,h.armL.rotation.x=Math.sin(s*1.2+l)*.08,h.armR.rotation.x=-h.armL.rotation.x,o.blink-=t,h.eyes.scale.y=o.blink<.12?.15:1,o.blink<0&&(o.blink=2.5+l*1.7%2),o.tag.visible=!this.keyArt&&!!e&&Math.hypot(e.player.x-c.x,e.player.z-c.z)<9&&!(o.bubbleT>0),o.bubble){o.bubbleT-=t,o.bubble.visible=o.bubbleT>0;let d=Math.min(1,(4-o.bubbleT)*6);o.bubble.scale.set(2.6*d,1.52*d,1)}o.talkT>0&&(o.talkT-=t,this.reducedMotion||(h.head.rotation.x=Math.sin(s*22)*.08,h.armR.rotation.set(-1.2+Math.sin(s*9)*.4,0,-.3)))}),this.gemFx){let o=this.gemFx;o.t+=t;let l=this.gems[o.i];if(l){l.gem.visible=o.t<1.6;let c=Math.min(1,o.t/.9);if(l.gem.position.y=1.42+c*1.6,l.gem.rotation.y+=t*(6+14*(1-c)),l.gem.scale.setScalar(Math.max(.01,1+c*.8-Math.max(0,o.t-1.3)*3)),Math.floor(o.t*12)!==Math.floor((o.t-t)*12)){let h=[16730972,16765503,3985520,4033535,12160255];this.spark(o.x,1.42+c*1.6,o.z,h[Math.floor(o.t*12)%h.length],10,3.2,1.1)}}o.t>1.6&&(l&&l.gem.scale.setScalar(1),this.gemFx=null)}let r=e&&e.alertT>0;if(this.beacons.visible=!!r,r){let o=(Math.sin(s*8)+1)/2;this.hemi.color.copy(this.hemiSky).lerp(new Ie(16732256),.2+o*.25)}else this.hemi.color.copy(this.hemiSky);this.vanBeam.visible=!!(e&&e.carrier),this.vanBeam.visible&&(this.vanBeam.material.opacity=.2+Math.sin(s*5)*.08);let a=i.marks||[];this.markers.forEach((o,l)=>{let c=a[l];o.visible=!!c,c&&o.position.set(c.x,2.6+Math.sin(s*3+l)*.18,c.z)}),this.drawTrail(i.trail,s),this.updateFx(t),this.updateCamera(e,t,i),this.renderer.render(this.scene,this.camera)}drawTrail(e,t){let i=this.trail,s=0;if(e&&e.length>1){let a=1.6;for(let o=1;o<e.length&&s<this.trailMax;o++){let l=e[o-1],c=e[o],h=c.x-l.x,u=c.z-l.z,f=Math.hypot(h,u);if(f<.001)continue;let d=Math.atan2(h,u),p=a;for(;p<=f&&s<this.trailMax;){let g=this.reducedMotion?1:.8+.28*Math.max(0,Math.sin(t*5-s*.7));this.trailP.set(l.x+h*p/f,.06,l.z+u*p/f),this.trailQ.setFromAxisAngle(this.trailUp,d),this.trailS.set(g,1,g),i.setMatrixAt(s++,this.trailM.compose(this.trailP,this.trailQ,this.trailS)),p+=1.5}a=p-f}}i.count=s,i.visible=s>0&&!this.keyArt,s&&(i.instanceMatrix.needsUpdate=!0)}drawCrew(e,t,i){e.chars.forEach((r,a)=>{let o=this.chars[a];if(!o)return;let l=o.group;if(l.visible=!i.hideCrew,!l.visible)return;l.position.set(r.x,0,r.z);let h=Math.atan2(Math.sin(r.heading-o.heading),Math.cos(r.heading-o.heading))*Math.min(1,t*16);o.heading+=h,l.rotation.y=o.heading;let u=o.bones,f=this.reducedMotion,d=r.moving?Math.min(1,(r.speed??5)/5):0;o.walk=(o.walk||0)+(d-(o.walk||0))*Math.min(1,t*14);let p=o.walk,g=t>0?h/t:0;if(o.lean=(o.lean||0)+((f?0:Fr.clamp(-g*.035*p,-.16,.16))-(o.lean||0))*Math.min(1,t*10),o.work>0&&p<.3)o.phase+=t*14,u.legL.rotation.x=u.legR.rotation.x=0,u.armL.rotation.set(-1.3+Math.sin(o.phase)*.25,0,.2),u.armR.rotation.set(-1.3-Math.sin(o.phase)*.25,0,-.2),u.root.position.y=0,u.root.rotation.set(0,0,0),u.head.rotation.x=.25;else{o.phase+=t*(r.small?14:11)*Math.max(.45,p),o.idle=(o.idle||0)+t*2;let M=Math.sin(o.phase),_=Math.sin(o.idle),S=o.wave>0&&p<.5?Math.sin(this.time*14):0;u.legL.rotation.x=M*.75*p,u.legR.rotation.x=-M*.75*p;let A=r.carrying?-2.7:0,I=r.carrying?-2.6:0;u.armL.rotation.set(r.carrying?A:-M*.8*p,0,.12+_*.04*(1-p)),u.armR.rotation.set(S?-2.6:r.carrying?I:M*.8*p,0,S?-.4+S*.3:-.12-_*.04*(1-p)),u.root.position.y=Math.abs(Math.cos(o.phase))*.08*p+(f?0:_*.02*(1-p)),u.root.rotation.set(.1*p,0,o.lean),u.head.rotation.x=0,u.head.rotation.z=M*.05*p-o.lean*.5}if(o.hop>0&&(o.hop-=t,u.root.position.y+=f?0:Math.abs(Math.sin(o.hop*Math.PI*2.5))*.55,u.armL.rotation.set(-2.8,0,.3),u.armR.rotation.set(-2.8,0,-.3)),o.dance>0){o.dance-=t;let M=this.time*9+a*1.3;u.root.position.y+=f?0:Math.abs(Math.sin(M))*.35,u.root.rotation.z=Math.sin(M)*.25,u.armL.rotation.set(-2.6+Math.sin(M)*.6,0,.5),u.armR.rotation.set(-2.6-Math.sin(M)*.6,0,-.5),u.legL.rotation.x=Math.sin(M)*.5,u.legR.rotation.x=-Math.sin(M)*.5,f||(l.rotation.y=o.heading+Math.sin(this.time*2.2+a)*.9)}let x=a===e.active&&e.dashT>0;x&&!o.wasDash&&(o.sqV=(o.sqV||0)-4),o.wasMoving&&!r.moving&&(o.walk||0)>.6&&(o.sqV=(o.sqV||0)+3.2),o.wasDash=x,o.wasMoving=r.moving,o.sq=(o.sq||0)+(o.sqV||0)*t,o.sqV=((o.sqV||0)-o.sq*220*t)*Math.max(0,1-12*t);let m=f?0:Fr.clamp(o.sq,-.22,.22),y=r.small?.74:1;if(l.scale.set(y*(1+m*.6),y*(1-m),y*(1+m*.6)),p>.7&&!f){let M=Math.floor(o.phase/Math.PI);M!==o.stepN&&(o.stepN=M,this.spark(r.x,.12,r.z,9075306,2,.6,.35))}o.wave=Math.max(0,o.wave-t),o.work=Math.max(0,(o.work||0)-t),o.blink-=t;let v=o.blink<.12&&o.blink>0;if(o.blink<=0&&(o.blink=2+Math.random()*3.5),u.eyes.scale.y=v?.1:1,o.tag.visible=!this.keyArt&&(a!==e.active||!!i.showYou),r.carrying){let M=r.small?.74:1;this.carried.position.set(r.x,2.35*M+.35+Math.sin(this.time*4)*.06,r.z),this.carried.rotation.y=this.time*2}}),this.carried.visible=!!e.carrier&&!i.hideCrew,this.nets&&e.chars.forEach((r,a)=>{let o=this.nets[a],l=r.nabbed>0&&!i.hideCrew;if(o.visible=l,!l)return;o.position.set(r.x,0,r.z);let c=Math.max(.02,r.nabbed/8),h=(r.freeT||0)/1.5;o.userData.ring.geometry.dispose(),o.userData.ring.geometry=new Cs(1.05,1.25,40,1,0,Math.PI*2*(h>0?h:c)),o.userData.ring.material.color.setHex(h>0?6094730:16765503),o.userData.help.position.y=2.6+(this.reducedMotion?0:Math.sin(this.time*6)*.1)});let s=e.chars[e.active];this.ring.visible=!this.keyArt&&!i.hideCrew&&!i.showYou,this.ring.position.set(s.x,.03,s.z),this.ring.material.opacity=.55+Math.sin(this.time*5)*.25,e.guards.forEach((r,a)=>{let o=this.guards[a];if(!o)return;o.group.position.set(r.x,Math.sin(this.time*4+a)*.05,r.z),o.group.rotation.y=r.heading;let l=r.state==="chase",c=e.alertT>0;o.eye.material.color.setHex(l?16724040:4186367),o.siren.material.color.setHex(l||c?Math.sin(this.time*14)>0?16724040:4033535:4186367),o.cone.material.color.setHex(l?16738922:c?16756848:16773792);let h=e.sight();if(o.cone.scale.set(h/6.5,h/6.5,h/6.5),o.cone.position.z=3.35*(h/6.5),o.alert.visible=(r.alert>0||l)&&r.state!=="investigate",o.ask.visible=r.state==="investigate"||r.lookT!==void 0&&r.lookT<.75,o.huh.visible=r.state==="notice",o.huh.visible){let u=1.3+(this.reducedMotion?0:Math.sin(this.time*18)*.15);o.huh.scale.set(u,u,1)}if(r.state==="notice"&&(o.alert.visible=!1),o.ask.visible&&(o.ask.position.y=2.6+Math.sin(this.time*6)*.12),o.alert.visible&&(o.alert.position.y=2.6+Math.sin(this.time*10)*.1),o.lost.visible=o.fx==="huh"&&o.fxT>0,o.yay.visible=o.fx==="yay"&&o.fxT>0,o.body.rotation.set(0,0,0),o.fxT>0){o.fxT-=t;let u=this.reducedMotion;o.fx==="spin"&&!u&&(o.group.rotation.y=r.heading+(1-o.fxT/.5)*Math.PI*2),o.fx==="huh"&&(o.body.rotation.z=u?.15:Math.sin(this.time*5)*.25,o.lost.position.y=2.7+Math.sin(this.time*4)*.08),o.fx==="yay"&&!u&&(o.body.rotation.z=Math.sin(this.time*16)*.2,o.group.position.y+=Math.abs(Math.sin(this.time*12))*.25),(o.fx==="spin"||o.fx==="yay")&&(o.alert.visible=!1,o.huh.visible=o.fx==="spin")}})}updateCamera(e,t,i){let s=new U,r=new U,a=55,o=6,l=this.cut?"cut":this.camMode,c=e&&e.chars[i.focus??e.active];if(l==="cut")s.copy(this.cut.pos),r.copy(this.cut.look),a=this.cut.fov||50,o=this.cut.rate||2.2;else if(l==="chase"&&c){s.set(c.x+Math.sin(this.yaw)*7.2*Math.cos(.5),1.2+7.2*Math.sin(.5),c.z+Math.cos(this.yaw)*7.2*Math.cos(.5));let m=this.lookAhead||(this.lookAhead=new ve),y=this.reducedMotion?0:(c.vx||0)*.22,v=this.reducedMotion?0:(c.vz||0)*.22;m.x+=(y-m.x)*Math.min(1,t*3),m.y+=(v-m.y)*Math.min(1,t*3),s.x+=m.x*.6,s.z+=m.y*.6,r.set(c.x-Math.sin(this.yaw)*1.6+m.x,1.3,c.z-Math.cos(this.yaw)*1.6+m.y),o=9}else{let g=this.time*.05;s.set(we/2+Math.sin(g)*46*1.75,30*1.75,Ae/2+Math.cos(g)*46*1.75),r.set(we/2,0,Ae/2-1),a=50,o=2}let h=this.camSnap||this.reducedMotion&&l!=="chase"?1:1-Math.exp(-t*o),u=this.camPos.distanceTo(s)>12&&!this.camSnap?.35:1;this.camPos.lerp(s,Math.min(1,h*u)),this.camLook.lerp(r,Math.min(1,h*u)),this.camSnap=!1,this.camera.fov+=(a-this.camera.fov)*Math.min(1,t*4),this.camera.updateProjectionMatrix(),this.shake=Math.max(0,this.shake-t*1.6);let f=this.reducedMotion?0:this.shake*this.shake*.3;this.camera.position.set(this.camPos.x+f*Math.sin(this.time*41),this.camPos.y+f*Math.sin(this.time*33+1),this.camPos.z),this.camera.lookAt(this.camLook),Gr.uFadeOn.value=l==="chase"&&c?1:0,c&&(Gr.uFadeA.value.copy(this.camera.position),Gr.uFadeB.value.set(c.x,1.2,c.z));let d=Math.round(this.camLook.x),p=Math.round(this.camLook.z);this.sun.target.position.set(d,0,p),this.sun.position.set(d-26,34,p+20),this.sky.position.copy(this.camera.position);for(let g of this.roomSigns){let x=this.camera.position.distanceTo(g.position),m=Fr.clamp((x-11)/7,0,1);g.material.opacity=m,g.visible=m>.02}}addShake(e){this.shake=Math.min(1,this.shake+e)}warm(e){let t=[];this.scene.traverse(s=>{s.visible||(t.push(s),s.visible=!0)});let i=Gr.uFadeOn.value;this.renderer.compile(this.scene,this.camera),this.renderer.render(this.scene,this.camera);for(let s of t)s.visible=!1;Gr.uFadeOn.value=i}};function SM(){let n=new Et({color:2366014,side:Yt});return n.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
transformed += normal * 0.035;`)},n.customProgramCacheKey=()=>"outline",n}function wM(n){let i=(s,r)=>{n.fillStyle="#c89b3c",n.fillRect(s*128,0,128,256),n.fillStyle=r,n.fillRect(s*128+10,10,108,236)};i(0,"#ffb07a"),n.fillStyle="#ffe08a",n.beginPath(),n.arc(64,110,34,0,7),n.fill(),n.fillStyle="#7a5ad8",n.beginPath(),n.moveTo(10,200),n.quadraticCurveTo(50,120,118,190),n.lineTo(118,246),n.lineTo(10,246),n.fill(),n.fillStyle="#4fc46a",n.beginPath(),n.moveTo(10,230),n.quadraticCurveTo(70,170,118,220),n.lineTo(118,246),n.lineTo(10,246),n.fill(),i(1,"#fff6e8"),n.fillStyle="#ff4b4b",n.fillRect(152,30,50,80),n.fillStyle="#3d8bff",n.beginPath(),n.arc(208,150,30,0,7),n.fill(),n.fillStyle="#ffd23f",n.beginPath(),n.moveTo(148,230),n.lineTo(198,170),n.lineTo(238,230),n.fill(),i(2,"#9fd8ff"),n.fillStyle="#ff9a3c",n.beginPath(),n.arc(320,140,40,0,7),n.fill(),n.beginPath(),n.moveTo(286,115),n.lineTo(294,80),n.lineTo(314,105),n.fill(),n.beginPath(),n.moveTo(354,115),n.lineTo(346,80),n.lineTo(326,105),n.fill(),n.fillStyle="#231d38",n.beginPath(),n.arc(306,135,5,0,7),n.arc(334,135,5,0,7),n.fill(),n.strokeStyle="#231d38",n.lineWidth=3,n.beginPath(),n.arc(320,150,12,.2,Math.PI-.2),n.stroke(),i(3,"#2f6fd8"),n.strokeStyle="#d8ecff",n.lineWidth=3,n.strokeRect(406,30,84,70),n.strokeRect(406,110,40,60),n.strokeRect(450,110,40,60),n.beginPath(),n.moveTo(406,200),n.lineTo(490,200),n.stroke(),n.fillStyle="#ffd23f",n.beginPath(),n.arc(448,65,9,0,7),n.fill(),n.font="bold 18px sans-serif",n.fillStyle="#d8ecff",n.fillText("X",442,232)}var nh=class{constructor(){this.ctx=null,this.volume=.7,this.hostMuted=!1,this.mode="off",this.musicOn=!0,this.step=0,this.nextT=0,this.timer=null}unlock(){if(!this.ctx){let e=window.AudioContext||window.webkitAudioContext;if(!e)return;this.ctx=new e,this.master=this.ctx.createGain(),this.master.connect(this.ctx.destination),this.applyVolume();let t=this.ctx.sampleRate*.5;this.noise=this.ctx.createBuffer(1,t,this.ctx.sampleRate);let i=this.noise.getChannelData(0),s=12345;for(let r=0;r<t;r++)s=s*1103515245+12345&2147483647,i[r]=s/1073741823-1}this.ctx.state==="suspended"&&this.ctx.resume()}setVolume(e){this.volume=e,this.applyVolume()}setHostMuted(e){this.hostMuted=e,this.applyVolume()}applyVolume(){this.master&&(this.master.gain.value=this.hostMuted?0:this.volume*.5)}tone(e,t,{type:i="sine",gain:s=.3,slide:r=0,delay:a=0}={}){if(!this.ctx||this.ctx.state!=="running")return;let o=this.ctx.currentTime+a,l=this.ctx.createOscillator(),c=this.ctx.createGain();l.type=i,l.frequency.setValueAtTime(e,o),r&&l.frequency.exponentialRampToValueAtTime(Math.max(20,e*r),o+t),c.gain.setValueAtTime(1e-4,o),c.gain.exponentialRampToValueAtTime(s,o+.01),c.gain.exponentialRampToValueAtTime(1e-4,o+t),l.connect(c).connect(this.master),l.start(o),l.stop(o+t+.02)}hiss(e,{freq:t=1200,q:i=1,gain:s=.2,slide:r=1,delay:a=0}={}){if(!this.ctx||this.ctx.state!=="running")return;let o=this.ctx.currentTime+a,l=this.ctx.createBufferSource();l.buffer=this.noise;let c=this.ctx.createBiquadFilter();c.type="bandpass",c.Q.value=i,c.frequency.setValueAtTime(t,o),r!==1&&c.frequency.exponentialRampToValueAtTime(t*r,o+e);let h=this.ctx.createGain();h.gain.setValueAtTime(1e-4,o),h.gain.exponentialRampToValueAtTime(s,o+.02),h.gain.exponentialRampToValueAtTime(1e-4,o+e),l.connect(c).connect(h).connect(this.master),l.start(o),l.stop(o+e+.02)}setMusic(e){this.musicOn=e,e||this.music("off")}music(e){this.musicOn||(e="off");let t=this.mode;if(this.mode=e,e==="off"){this.timer&&(clearInterval(this.timer),this.timer=null);return}this.ctx&&(this.timer||(this.step=0,this.nextT=this.ctx.currentTime+.05,this.timer=setInterval(()=>this.schedule(),90)),e==="chase"&&t!=="chase"&&this.stinger())}stinger(){[0,.07,.14].forEach((e,t)=>this.tone([392,466,587][t],.12,{type:"square",gain:.07,delay:e}))}note(e,t,i,s,r){let a=this.ctx.createOscillator(),o=this.ctx.createGain();a.type=s,a.frequency.setValueAtTime(t,e),o.gain.setValueAtTime(1e-4,e),o.gain.exponentialRampToValueAtTime(r,e+.01),o.gain.exponentialRampToValueAtTime(1e-4,e+i),a.connect(o).connect(this.master),a.start(e),a.stop(e+i+.02)}tick(e,t,i){let s=this.ctx.createBufferSource();s.buffer=this.noise;let r=this.ctx.createBiquadFilter();r.type="highpass",r.frequency.value=i;let a=this.ctx.createGain();a.gain.setValueAtTime(t,e),a.gain.exponentialRampToValueAtTime(1e-4,e+.05),s.connect(r).connect(a).connect(this.master),s.start(e),s.stop(e+.07)}schedule(){if(!this.ctx||this.ctx.state!=="running"||this.mode==="off")return;this.nextT<this.ctx.currentTime-.5&&(this.nextT=this.ctx.currentTime+.05);let e=this.mode==="chase",t=60/(e?150:104)/2,i=[110,0,131,0,147,0,131,0,110,0,131,0,156,147,131,0],s=[110,220,110,220,131,262,131,262,147,294,147,294,165,330,196,392];for(;this.nextT<this.ctx.currentTime+.25;){let r=this.step%16,a=this.nextT,o=(e?s:i)[r];o&&this.note(a,o,e?.11:.16,e?"sawtooth":"triangle",e?.035:.07),(e||r%2===0)&&this.tick(a,e?.025:.012,e?7e3:9e3),!e&&r===12&&this.note(a,523,.09,"sine",.02),e&&r%4===0&&this.note(a,55,.2,"square",.04),this.step++,this.nextT+=t}}voice(e=260,t="triangle",i=6){let s=Math.max(3,Math.min(9,i));for(let r=0;r<s;r++){let a=e*(1+Math.sin(r*2.3+e)*.22+(r===s-1?.25:0));this.tone(a,.07,{type:t,gain:t==="square"||t==="sawtooth"?.05:.12,slide:1.1+r%2*.15,delay:r*.085})}}play(e){switch(e){case"click":this.tone(660,.06,{type:"triangle",gain:.12});break;case"step":this.hiss(.05,{freq:900,gain:.03});break;case"task":[660,880,1320].forEach((t,i)=>this.tone(t,.16,{type:"triangle",gain:.18,delay:i*.07}));break;case"botTask":this.tone(990,.08,{type:"sine",gain:.05});break;case"fail":this.tone(300,.22,{type:"square",gain:.08,slide:.6});break;case"good":this.tone(880,.08,{type:"triangle",gain:.12});break;case"alarm":for(let t=0;t<3;t++)this.tone(880,.14,{type:"square",gain:.1,delay:t*.3}),this.tone(660,.14,{type:"square",gain:.1,delay:t*.3+.15});break;case"fixed":[523,659,784,1046].forEach((t,i)=>this.tone(t,.14,{type:"triangle",gain:.15,delay:i*.06}));break;case"bubble":this.tone(300,.35,{type:"sine",gain:.22,slide:2.2}),this.hiss(.25,{freq:2500,gain:.05,delay:.1});break;case"pop":this.tone(1200,.08,{type:"sine",gain:.22,slide:.4}),this.hiss(.08,{freq:4e3,gain:.08});break;case"swipe":this.hiss(.3,{freq:3e3,slide:.3,gain:.1}),this.tone(700,.25,{type:"triangle",gain:.08,slide:.5});break;case"spotted":this.tone(1400,.1,{type:"square",gain:.1}),this.tone(1400,.1,{type:"square",gain:.1,delay:.14});break;case"shook":[659,784,988,1319].forEach((t,i)=>this.tone(t,.12,{type:"triangle",gain:.14,delay:i*.05})),this.hiss(.25,{freq:2500,slide:.4,gain:.06});break;case"caught":this.tone(500,.4,{type:"sawtooth",gain:.07,slide:.4});break;case"notice":this.tone(520,.09,{type:"triangle",gain:.16,slide:1.6}),this.tone(980,.12,{type:"triangle",gain:.12,delay:.1});break;case"phew":this.tone(700,.25,{type:"sine",gain:.1,slide:.6});break;case"bell":[0,.35].forEach(t=>{this.tone(1046,.9,{type:"sine",gain:.22,delay:t}),this.tone(1568,.6,{type:"sine",gain:.08,delay:t})});break;case"vote":this.tone(520,.08,{type:"square",gain:.08});break;case"reveal":this.tone(220,.5,{type:"sawtooth",gain:.06,slide:2}),this.hiss(.6,{freq:600,slide:4,gain:.08});break;case"win":[523,659,784,1046,784,1046,1318].forEach((t,i)=>this.tone(t,.2,{type:"triangle",gain:.16,delay:i*.11}));break;case"lose":[392,349,311,262].forEach((t,i)=>this.tone(t,.3,{type:"triangle",gain:.14,delay:i*.18}));break;case"escape":[784,988,1175,1568].forEach((t,i)=>this.tone(t,.22,{type:"square",gain:.08,delay:i*.09}));break;case"levelup":[523,784,1046,1318,1568].forEach((t,i)=>this.tone(t,.25,{type:"triangle",gain:.17,delay:i*.09}));break;case"boing":this.tone(180,.35,{type:"sine",gain:.25,slide:3.2}),this.tone(360,.2,{type:"triangle",gain:.1,slide:.5,delay:.18});break;case"cheer":[523,659,784,1046].forEach((t,i)=>this.tone(t,.18,{type:"square",gain:.07,delay:i*.07})),this.hiss(.6,{freq:1800,q:.6,gain:.12,slide:1.2,delay:.2});break;case"beep":[880,1175,880,1318].forEach((t,i)=>this.tone(t,.07,{type:"square",gain:.07,delay:i*.09}));break;case"huh":this.tone(420,.14,{type:"triangle",gain:.13,slide:.7}),this.tone(380,.22,{type:"triangle",gain:.13,slide:1.5,delay:.15});break;case"spin":this.tone(600,.3,{type:"triangle",gain:.1,slide:2.5});break;case"achoo":this.tone(700,.08,{type:"triangle",gain:.12,slide:1.4}),this.hiss(.25,{freq:3e3,gain:.14,slide:.4,delay:.12});break;case"squeak":this.tone(1300,.09,{type:"sine",gain:.18,slide:1.5}),this.tone(1500,.12,{type:"sine",gain:.15,slide:.7,delay:.1});break;case"whoosh":this.hiss(.22,{freq:1500,slide:2.2,gain:.08});break;case"sparkle":[1568,2093,2637].forEach((t,i)=>this.tone(t,.12,{type:"sine",gain:.08,delay:i*.06}));break;case"van":this.hiss(1.4,{freq:200,q:.7,gain:.18,slide:2}),this.tone(80,1.2,{type:"sawtooth",gain:.05,slide:1.8});break;default:break}}};var Mo=[{id:"red",hex:"#ff4b5c",name:"Red"},{id:"blue",hex:"#3d8bff",name:"Blue"},{id:"yellow",hex:"#ffd23f",name:"Yellow"},{id:"green",hex:"#3cd070",name:"Green"}];function ud(n,{sound:e,reduced:t=!1}={}){let i={title:n.name||"Task",game:n.game||"dial"},s=document.getElementById("mg");s.innerHTML="",s.hidden=!1;let r=ht("div","mg-card"),a=ht("div","mg-head"),o=ht("h2","",i.title);o.id="mg-title";let l=ht("button","mg-x","\u2715");l.type="button",l.setAttribute("aria-label","Close task"),a.append(o,l);let c=ht("p","mg-help"),h=ht("div","mg-body");return r.append(a,c,h),r.setAttribute("role","dialog"),r.setAttribute("aria-labelledby","mg-title"),s.append(r),new Promise(u=>{let f=!1,d=[],p=m=>{if(!f){f=!0;for(let y of d)y();m?(r.classList.add("mg-win"),e&&e.play("task"),setTimeout(()=>{s.hidden=!0,s.innerHTML="",u(!0)},t?250:650)):(s.hidden=!0,s.innerHTML="",u(!1))}},g=m=>{m.code==="Escape"&&(m.preventDefault(),m.stopImmediatePropagation(),p(!1))};window.addEventListener("keydown",g,!0),d.push(()=>window.removeEventListener("keydown",g,!0)),l.onclick=()=>p(!1);let x={body:h,help:c,sound:e,reduced:t,finish:p,cleanups:d,card:r};({dial:TM,claw:EM,wires:AM,simon:CM,vent:RM})[i.game](x),setTimeout(()=>{let m=h.querySelector("button");m&&m.focus()},30)})}function ht(n,e,t){let i=document.createElement(n);return e&&(i.className=e),t!==void 0&&(i.textContent=t),i}function So(n,e){let t=i=>{e(i)&&(i.preventDefault(),i.stopPropagation())};window.addEventListener("keydown",t,!0),n.cleanups.push(()=>window.removeEventListener("keydown",t,!0))}function dd(n,e){let t=performance.now(),i=0,s=!0,r=a=>{s&&(e(Math.min(.05,(a-t)/1e3)),t=a,i=requestAnimationFrame(r))};i=requestAnimationFrame(r),n.cleanups.push(()=>{s=!1,cancelAnimationFrame(i)})}function fd(n){let e=ht("div","mg-pips");for(let t=0;t<n;t++)e.append(ht("span"));return{node:e,set(t){[...e.children].forEach((i,s)=>i.classList.toggle("on",s<t))}}}function TM(n){n.help.textContent="Stop the needle in the green zone. 3 clicks to open it!";let e=ht("div","dial"),t=ht("div","dial-zone"),i=ht("div","dial-needle"),s=ht("div","dial-hub");e.append(t,i,s);let r=fd(3),a=ht("button","mg-big","STOP!");a.type="button",n.body.append(e,r.node,a);let o=0,l=0,c=150,h=0,u=70,f=0,d=()=>{h=40+Math.random()*280,t.style.background=`conic-gradient(from ${h-u/2}deg, #3cd070 0deg ${u}deg, transparent ${u}deg 360deg)`};d(),dd(n,g=>{if(f>0){f-=g;return}o=(o+c*g)%360,i.style.transform=`rotate(${o}deg)`});let p=()=>{if(f>0)return;if(Math.abs((o-h+540)%360-180)<=u/2+4){if(l++,r.set(l),n.sound&&n.sound.play("good"),e.classList.remove("shake"),l>=3){n.finish(!0);return}c+=45,u=Math.max(48,u-8),d(),f=.25}else n.sound&&n.sound.play("fail"),e.classList.remove("shake"),e.offsetWidth,e.classList.add("shake"),f=.35};a.onclick=p,So(n,g=>g.code==="Space"||g.code==="Enter"?(g.repeat||p(),!0):!1)}function EM(n){n.help.textContent="Press GRAB when the claw is right above the sparkly prize. Get 2!";let e=ht("div","claw"),t=ht("div","claw-rail"),i=ht("div","claw-arm"),s=ht("div","claw-hook");i.append(s);let r=ht("div","claw-slots"),a=[];for(let m=0;m<5;m++){let y=ht("div","claw-item");r.append(y),a.push(y)}e.append(t,i,r);let o=fd(2),l=ht("button","mg-big","GRAB!");l.type="button",n.body.append(e,o.node,l);let c=0,h=1,u=.55,f=0,d=0,p=0,g=()=>{let m;do m=Math.floor(Math.random()*5);while(m===f&&d);f=m,a.forEach((y,v)=>{y.className="claw-item"+(v===f?" prize":"")})};g(),dd(n,m=>{if(p>0){p-=m;let y=p>.35?(.7-p)/.35:p/.35;s.style.height=20+Math.max(0,y)*110+"px";return}c+=h*u*m,c>1?(c=1,h=-1):c<0&&(c=0,h=1),i.style.left=6+c*76+"%"});let x=()=>{if(p>0)return;p=.7;let m=Math.round(c*4),y=Math.abs(c*4-f)<.42;setTimeout(()=>{if(y&&m===f){if(d++,o.set(d),n.sound&&n.sound.play("good"),a[f].classList.add("got"),d>=2){n.finish(!0);return}u+=.2,setTimeout(g,250)}else n.sound&&n.sound.play("fail")},350)};l.onclick=x,So(n,m=>m.code==="Space"||m.code==="Enter"?(m.repeat||x(),!0):!1)}function AM(n){n.help.textContent="Tap a wire on the left, then the plug with the same colour on the right.";let e=ht("div","wires"),t=ht("div","wires-col"),i=ht("div","wires-col"),s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("class","wires-svg"),s.setAttribute("viewBox","0 0 100 100"),s.setAttribute("preserveAspectRatio","none"),e.append(t,s,i),n.body.append(e);let r=Mo.slice().sort(()=>Math.random()-.5),a=[],o=[],l=-1,c=0;Mo.forEach((f,d)=>{let p=ht("button","wire-end",String(d+1));p.type="button",p.style.setProperty("--c",f.hex),p.setAttribute("aria-label",`${f.name} wire (${d+1})`),p.onclick=()=>h(d),t.append(p),a.push(p)}),r.forEach((f,d)=>{let p=ht("button","wire-end plug","ABCD"[d]);p.type="button",p.style.setProperty("--c",f.hex),p.setAttribute("aria-label",`${f.name} plug (${"ABCD"[d]})`),p.onclick=()=>u(d),i.append(p),o.push(p)});let h=f=>{a[f].classList.contains("done")||(l=f,a.forEach((d,p)=>d.classList.toggle("sel",p===f)),n.sound&&n.sound.play("click"))},u=f=>{if(!(l<0||o[f].classList.contains("done")))if(r[f]===Mo[l]){let d=(l+.5)*25,p=(f+.5)*25,g=document.createElementNS("http://www.w3.org/2000/svg","path");if(g.setAttribute("d",`M0 ${d} C 50 ${d}, 50 ${p}, 100 ${p}`),g.setAttribute("stroke",Mo[l].hex),g.setAttribute("stroke-width","6"),g.setAttribute("fill","none"),g.setAttribute("vector-effect","non-scaling-stroke"),s.append(g),a[l].classList.add("done"),a[l].classList.remove("sel"),o[f].classList.add("done"),a[l].disabled=!0,o[f].disabled=!0,l=-1,c++,n.sound&&n.sound.play("good"),c>=4)n.finish(!0);else{let x=a.find(m=>!m.disabled);x&&x.focus()}}else n.sound&&n.sound.play("fail"),o[f].classList.remove("shake"),o[f].offsetWidth,o[f].classList.add("shake")};So(n,f=>{let d="1234".indexOf(f.key);if(d>=0)return h(d),!0;let p="abcd".indexOf(f.key.toLowerCase());return p>=0&&f.key.length===1?(u(p),!0):!1})}function CM(n){n.help.textContent="Watch the lights, then press them in the same order.";let e=ht("div","simon"),t=Mo.map((g,x)=>{let m=ht("button","pad",String(x+1));return m.type="button",m.style.setProperty("--c",g.hex),m.setAttribute("aria-label",`${g.name} pad (${x+1})`),m.onclick=()=>p(x),e.append(m),m}),i=ht("p","mg-status","Watch...");i.setAttribute("aria-live","polite");let s=fd(2);n.body.append(e,i,s.node);let r=[523,659,784,988],a=[],o=0,l=0,c=!0,h=[];n.cleanups.push(()=>h.forEach(clearTimeout));let u=(g,x)=>{t[g].classList.add("lit"),n.sound&&n.sound.tone(r[g],.22,{type:"triangle",gain:.15}),h.push(setTimeout(()=>t[g].classList.remove("lit"),x))},f=()=>{c=!0,o=0,i.textContent="Watch...";let g=n.reduced?700:560;a.forEach((x,m)=>h.push(setTimeout(()=>u(x,g*.6),800+m*g))),h.push(setTimeout(()=>{c=!1,i.textContent="Your turn!"},800+a.length*g))},d=g=>{a=[];for(let x=0;x<g;x++)a.push(Math.floor(Math.random()*4));f()},p=g=>{if(!c)if(u(g,180),a[o]===g){if(o++,o>=a.length){if(l++,s.set(l),l>=2){n.finish(!0);return}c=!0,i.textContent="Nice! One more...",h.push(setTimeout(()=>d(4),700))}}else n.sound&&n.sound.play("fail"),i.textContent="Oops! Watch again.",c=!0,h.push(setTimeout(f,800))};So(n,g=>{let x="1234".indexOf(g.key);return x>=0?(g.repeat||p(x),!0):!1}),d(3)}function RM(n){n.help.textContent="Dodge the dust bunnies! Tap UP or DOWN (or the arrow keys).";let e=ht("div","vent"),t=ht("div","vent-mini");e.append(t);let i=ht("div","vent-bar"),s=ht("i");i.append(s);let r=ht("div","vent-btns"),a=ht("button","mg-big vent-up","UP");a.type="button";let o=ht("button","mg-big vent-down","DOWN");o.type="button",r.append(a,o),n.body.append(e,i,r);let l=1,c=0,h=0,u=.6,f=0,d=[],p=()=>{t.style.top=l*33.3+4+"%"};p();let g=x=>{let m=Math.max(0,Math.min(2,l+x));m!==l&&(l=m,p(),n.sound&&n.sound.play("whoosh"))};a.onclick=()=>g(-1),o.onclick=()=>g(1),So(n,x=>x.code==="ArrowUp"||x.code==="KeyW"?(g(-1),!0):x.code==="ArrowDown"||x.code==="KeyS"?(g(1),!0):!1),dd(n,x=>{let m=h>0?.07:.2;if(h=Math.max(0,h-x),c=Math.min(1,c+m*x),s.style.width=Math.round(c*100)+"%",t.classList.toggle("sneeze",h>0),u-=x,u<=0&&c<.85){u=.75+Math.random()*.5;let y=ht("div","vent-bunny"),v=Math.floor(Math.random()*3);y.style.top=v*33.3+6+"%",e.append(y),d.push({node:y,lane:v,x:100})}for(let y=d.length-1;y>=0;y--){let v=d[y];v.x-=x*55,v.node.style.left=v.x+"%",!v.hit&&v.lane===l&&v.x<22&&v.x>8&&(v.hit=!0,h=.6,f++,v.node.classList.add("poof"),n.sound&&n.sound.play("achoo")),v.x<-12&&(v.node.remove(),d.splice(y,1))}c>=1&&n.finish(!0)})}function pd(n,e){let t=mi.find(s=>s.id===e),i=n.gear[e]||0;return!t||i>=2?null:i===0?t.price:t.up}function rm(n,e){let t=pd(n,e);return t===null||n.coins<t?!1:(n.coins-=t,n.gear[e]=(n.gear[e]||0)+1,n.gear[e]===1&&n.loadout.length<Yi&&n.loadout.push(e),!0)}function am(n,e){if(!n.gear[e])return!1;let t=n.loadout.indexOf(e);return t>=0?(n.loadout.splice(t,1),!0):n.loadout.length>=Yi?!1:(n.loadout.push(e),!0)}function om(n){return Object.fromEntries(n.loadout.filter(e=>n.gear[e]).map(e=>[e,n.gear[e]]))}var vn={play:15,clue:10,gadget:10,escape:50,firstTry:25,noCatch:20,solved:40,challenge:30};function im(n){return 80+(n-1)*40}function $r(n){let e=1,t=im(1),i=n;for(;i>=t&&e<30;)i-=t,e++,t=im(e);return{level:e,into:i,need:t}}var ih=[{level:1,colors:["red","blue","green","yellow"],hats:["beanie","cap"]},{level:2,colors:["pink"],hats:["cat"]},{level:3,colors:["orange"],hats:["headphones"]},{level:4,colors:["purple"],hats:[]},{level:5,colors:[],hats:["tophat"]},{level:6,colors:["cyan"],hats:[]},{level:7,colors:[],hats:["propeller"]}],sm=[{level:1,name:"Rookie"},{level:3,name:"Sneaky"},{level:5,name:"Detective"},{level:7,name:"Mastermind"},{level:10,name:"Legend"},{level:14,name:"Gem Whisperer"},{level:18,name:"Grand Legend"}];function md(n){let e=sm[0].name;for(let t of sm)n>=t.level&&(e=t.name);return e}function xd(n){let e=[],t=[];for(let i of ih)n>=i.level&&(e.push(...i.colors),t.push(...i.hats));return{colors:e,hats:t}}function Xr(n,e){for(let t of ih)if(t[n].includes(e))return t.level;return 99}function lm(n){let e=n.result,t=[];t.push(["Played a heist",vn.play]);let i=n.found.filter(Boolean).length;i&&t.push([`${i} clue${i>1?"s":""} found`,i*vn.clue]);let s=n.gadgetsUsed.size;return s&&t.push([`${s} gadget${s>1?"s":""} used`,s*vn.gadget]),e&&e.crewWins&&(t.push(["Got away with the real gem",vn.escape]),e.wrongGrabs||t.push(["Real gem on the first try",vn.firstTry]),e.caught||t.push(["Nobody got caught",vn.noCatch])),{lines:t,total:t.reduce((r,a)=>r+a[1],0)}}var cm="capercrew.save.v1",Os={v:1,coins:0,gear:{},loadout:[],xp:0,wins:0,plays:0,escapes:0,best:null,campaign:{},heistBest:{},beat:!1,solved:0,bestScore:0,daily:{key:"",done:[],played:!1},streak:{last:"",n:0,best:0,badges:[]},goldDucks:{},heistCh:{},ghosts:{},ranked:{season:"",div:0,rp:0,peak:0,played:0,badges:{}},color:"orange",hat:"beanie",skin:null,seenIntro:!1,settings:{volume:.7,gfx:"auto",reduced:null,fps:!1,difficulty:"easy",music:!0}};function hm(n=um()){try{let e=n&&n.getItem(cm);if(!e)return Wr(Os);let t=JSON.parse(e);if(!t||typeof t!="object"||typeof t.xp!="number")return Wr(Os);let i={...Wr(Os),...t,settings:{...Os.settings,...t.settings||{}}};i.xp=Math.max(0,Math.min(1e7,Math.floor(i.xp))),(!i.campaign||typeof i.campaign!="object")&&(i.campaign={}),(!i.heistBest||typeof i.heistBest!="object")&&(i.heistBest={});for(let h of Object.keys(i.heistBest)){let u=Math.floor(i.heistBest[h]);u>=0&&u<=5e3?i.heistBest[h]=u:delete i.heistBest[h]}(!i.daily||typeof i.daily!="object"||!Array.isArray(i.daily.done))&&(i.daily=Wr(Os.daily)),(!i.streak||typeof i.streak!="object"||!Array.isArray(i.streak.badges))&&(i.streak=Wr(Os.streak)),i.streak.n=Math.max(0,Math.floor(i.streak.n)||0),(!i.goldDucks||typeof i.goldDucks!="object")&&(i.goldDucks={});let s={};if(i.heistCh&&typeof i.heistCh=="object")for(let[h,u]of Object.entries(i.heistCh))pi[h]&&Array.isArray(u)&&(s[h]=[...new Set(u.filter(f=>pi[h].some(d=>d.id===f)))]);i.heistCh=s;let r={};if(i.ghosts&&typeof i.ghosts=="object")for(let[h,u]of Object.entries(i.ghosts)){let f=fm(u);pi[h]&&f&&(r[h]=f)}i.ghosts=r;let a=i.ranked&&typeof i.ranked=="object"?i.ranked:{},o=(h,u,f)=>Math.max(u,Math.min(f,Math.floor(Number(h))||0)),l={};if(a.badges&&typeof a.badges=="object")for(let[h,u]of Object.entries(a.badges))/^\d{4}-\d{2}$/.test(h)&&(l[h]=o(u,0,16));i.ranked={season:typeof a.season=="string"&&/^\d{4}-\d{2}$/.test(a.season)?a.season:"",div:o(a.div,0,16),rp:o(a.rp,0,1e6),peak:o(a.peak,0,16),played:o(a.played,0,1e6),badges:l},i.ranked.div<16&&(i.ranked.rp=Math.min(i.ranked.rp,99)),i.coins=Number.isFinite(i.coins)?Math.max(0,Math.min(1e6,Math.floor(i.coins))):0;let c={};if(i.gear&&typeof i.gear=="object")for(let h of mi){let u=Math.floor(i.gear[h.id]);u>=1&&(c[h.id]=Math.min(2,u))}return i.gear=c,i.loadout=Array.isArray(i.loadout)?[...new Set(i.loadout)].filter(h=>c[h]).slice(0,Yi):[],i}catch{return Wr(Os)}}function Wt(n,e=um()){try{return e&&e.setItem(cm,JSON.stringify(n)),!0}catch{return!1}}function Wr(n){return JSON.parse(JSON.stringify(n))}function um(){try{return window.localStorage}catch{return null}}function wo(n){return Object.values(n.heistCh||{}).reduce((e,t)=>e+t.length,0)}function sh(n){return wo(n)>=qi}function dm(n,e,t){let i=pi[e];if(!i||t.daily)return[];let s=n.heistCh[e]=n.heistCh[e]||[],r=i.filter(a=>!s.includes(a.id)&&a.test(t));for(let a of r)s.push(a.id);return r}var rh=.25,PM=2*Math.ceil(900/rh);function fm(n){return!n||typeof n!="object"||!Array.isArray(n.p)||!(n.t>0&&n.t<900)||n.p.length<4||n.p.length>PM||n.p.length%2||!n.p.every(e=>Number.isInteger(e)&&Math.abs(e)<1e4)?null:{t:+n.t,gem:n.gem>0&&n.gem<n.t?+n.gem:null,p:n.p}}function pm(n,e,t){if(!pi[e]||!t)return!1;let i=fm(t);if(!i)return!1;let s=n.ghosts[e];return s&&s.t<=i.t?!1:(n.ghosts[e]=i,!0)}function mm(n,e){let t=n.p.length/2,i=Math.max(0,e/rh),s=Math.min(t-1,Math.floor(i)),r=Math.min(t-1,s+1),a=Math.min(1,i-s),o=n.p[s*2]/10,l=n.p[s*2+1]/10,c=n.p[r*2]/10,h=n.p[r*2+1]/10;return{x:o+(c-o)*a,z:l+(h-l)*a,moving:Math.hypot(c-o,h-l)>.05,heading:Math.atan2(c-o,h-l),done:i>=t-1}}var Ot=n=>[n[0]*1.75,n[1]>20?n[1]*1.75:n[1],n[2]*1.75],te=n=>document.getElementById(n),de=new nh,H=hm(),xm=window.matchMedia?window.matchMedia("(prefers-reduced-motion: reduce)"):null,hs=()=>H.settings.reduced??(xm?xm.matches:!1),Mm=n=>xd($r(H.xp).level).colors.includes(n)||n==="gold"&&sh(H);Mm(H.color)||(H.color="red");var P={mode:"loading",h:null,paused:!1,hostPaused:!1,cut:null,over:null,busy:!1},Eo=!1,kM=(async()=>{try{await Promise.race([Ti.init({manifest:Ah}),new Promise((n,e)=>setTimeout(()=>e(new Error("timeout")),5e3))]),Eo=!0,Ti.onPause(n=>{P.hostPaused=n,n&&P.mode==="play"&&Zr()}),Ti.audio.onHostMute(n=>de.setHostMuted(n))}catch(n){console.info("[caper-crew] OpenGame services unavailable:",n&&n.message)}})();function Ed(n,e){if(Eo)try{Ti.track(n,e)}catch{}}async function wi(n){if(Eo)try{let e=await Ti.achievements.unlock(n);e.ok&&e.value.firstUnlock&&ft("Achievement: "+Ah.achievements.find(t=>t.id===n)?.title,"gold")}catch{}}var K;try{K=new th(te("game"))}catch(n){throw document.body.innerHTML='<div style="font:20px sans-serif;padding:40px;text-align:center">Caper Crew needs 3D graphics (WebGL), and this browser or device has them turned off.<br>Try a newer browser, or turn on hardware acceleration.</div>',n}K.reducedMotion=hs();var LM=["shop","loading","title","play","accuse","ending","style","howto","settings","pause","over"],us="title";function jt(n){for(let e of LM)te(e).hidden=e!==n;te("overlay").classList.toggle("hidden",!n),te("overlay").classList.toggle("dim",!!n&&P.mode!=="title"&&P.mode!=="loading"),n&&setTimeout(()=>{let e=te(n).querySelector("button, select, input");e&&e.focus({preventScroll:!0})},20)}var ch=0,hh=0;function ft(n,e="",t=2.6){let i=te("toast"),s=/\bred\b/.test(e);!s&&hh>0||(hh=s?1.5:0,i.textContent=n,i.className="show "+e,ch=t)}function qr(n=.6){hs()&&(n*=.35);let e=te("flash");e.style.transition="none",e.style.opacity=n,requestAnimationFrame(()=>{e.style.transition="opacity 0.45s",e.style.opacity=0})}var DM=[3,7,14],ah=(n,e,t)=>{let i=-1,s=1e9;return n.guards.forEach((r,a)=>{if(t&&!t(r))return;let o=Math.hypot(r.x-e.x,r.z-e.z);o<s&&(s=o,i=a)}),i},_d=n=>"#"+P.h.chars[n].color.toString(16).padStart(6,"0"),Si=n=>P.h.chars[n].name,gd={lock:"Pip",hack:"Byte",vent:"Mini"},Md={lock:1,hack:2,vent:3};function Sm(){let n=$r(H.xp);te("profile").innerHTML=`<span class="lv">Level ${n.level} \xB7 ${md(n.level)} \xB7 ${Yn(H.ranked.div,H.ranked.rp).full}</span>
    <div class="xpbar"><i style="width:${Math.round(n.into/n.need*100)}%"></i></div>
    <span class="muted small">${n.into} / ${n.need} XP to level ${n.level+1} \xB7 ${H.wins} win${H.wins===1?"":"s"}</span>`}function Sd(){let n=$r(H.xp).level,e=xd(n),t=te("sw-colors");t.innerHTML="";for(let s of js){let r=document.createElement("button");r.type="button";let a=Mm(s.id),o=s.id==="gold"?`${wo(H)}/${qi}`:`Lv ${Xr("colors",s.id)}`;r.className="sw"+(a?"":" locked")+(H.color===s.id?" sel":""),r.style.setProperty("--c","#"+s.hex.toString(16).padStart(6,"0")),r.setAttribute("aria-label",`${s.name}${a?"":s.id==="gold"?`, unlocks when all ${qi} heist challenges are done`:", unlocks at level "+Xr("colors",s.id)}`),r.setAttribute("aria-pressed",H.color===s.id),a||(r.innerHTML=`<span class="lock">${o}</span>`),r.onclick=()=>{if(!a){ft(s.id==="gold"?`Finish all ${qi} heist challenges to unlock the Gold suit (${wo(H)} done).`:`Reach level ${Xr("colors",s.id)} to unlock ${s.name}.`);return}H.color=s.id,Wt(H),de.play("click"),Sd()},t.append(r)}let i=te("sw-hats");i.innerHTML="";for(let s of Hf){let r=document.createElement("button");r.type="button";let a=e.hats.includes(s);r.className="sw hat"+(a?"":" locked")+(H.hat===s?" sel":""),r.textContent=Yo[s],r.setAttribute("aria-pressed",H.hat===s),a||(r.innerHTML+=`<span class="lock">Lv ${Xr("hats",s)}</span>`),r.onclick=()=>{if(!a){ft(`Reach level ${Xr("hats",s)} to unlock the ${Yo[s]}.`);return}H.hat=s,Wt(H),de.play("click"),Sd()},i.append(r)}}function Ad(){P.mode="title",P.h=null,K.cut=null,K.camMode="orbit",K.setCrew([]),K.setGhost(!1),K.setGuards([]),K.setHeist(null),document.body.classList.remove("cinema"),te("hud").classList.add("hidden"),Sm(),jt("title")}function wm(){Wo(H.ranked);let n=Gh(H.ranked.div,H.ranked.rp),e=n.levels[Math.floor(Math.random()*n.levels.length)];To(n.diff,e,!1,n)}function oh(n){let e=Math.floor(Math.min(n,Un)/3),t=ua.find(i=>i.tier>e);return t?{t,at:Yn(t.tier*3).full}:null}function Tm(n,e=0){let t=Yn(n,e);return`<span class="rank ${t.id}">${t.full}</span>`}function NM(){let n=te("ranked-box");if(!n)return;let e=H.ranked;Wo(e),Wt(H);let t=!!H.campaign[1],i=Gh(e.div,e.rp),s=Yn(e.div,e.rp),r=e.div>=Un?e.rp%wn:e.rp,a=Object.entries(e.badges).sort().map(([o,l])=>`<span class="badge">S${Wh(o)}: ${Yn(l).full}</span>`).join(" ");n.innerHTML=`<h3>Ranked heists \xB7 Season ${Wh(e.season)}</h3>
    <p class="rank-row">${Tm(e.div,e.rp)} <span class="muted small">${e.div>=Un?"Legend never ends: every 100 RP is one more star.":`${e.rp} / ${wn} RP to ${Yn(e.div+1).full}`}</span></p>
    <div class="xpbar rp"><i style="width:${r}%"></i></div>
    <p class="muted small">Every ranked heist gives rank points (RP): more the better you play. Beat the par score (${da(e.div)}) to climb faster. Higher ranks mean harder museums: ${i.diff==="easy"?"Easy":"Tricky"}${i.boost?`, guards see ${(i.boost*.35).toFixed(1)} m further and walk ${Math.round(i.boost*3)}% faster`:""}. Season ends in ${$h()} day${$h()===1?"":"s"}, then everyone drops 6 divisions and climbs again.</p>
    <p class="muted small twists">${i.twists.length?`Tricks at your rank: ${i.twists.map(o=>`<b>${ua.find(l=>l.id===o).name}</b>`).join(", ")}.`:"No extra tricks yet."}${oh(e.div)?` Next at ${oh(e.div).at}: <b>${oh(e.div).t.name}</b> (${oh(e.div).t.what})`:""}</p>
    ${a?`<p class="badges">Past seasons: ${a}</p>`:""}
    <button id="btn-ranked" class="primary" type="button" ${t?"":"disabled"}>${t?"Play ranked":"Finish heist 1 to play ranked"}</button>`,te("btn-ranked").onclick=()=>{t&&(de.unlock(),de.play("click"),wm())}}var UM=n=>n===1||!!H.campaign[n-1];function Cd(){let n=H.settings.difficulty||"easy";for(let h of document.querySelectorAll(".diff"))h.setAttribute("aria-pressed",h.dataset.diff===n);te("diff-note").textContent=n==="easy"?'Easy: slower guards that see less, and a longer "?!" before they chase.':'Tricky: faster guards that see further, and a shorter "?!" before they chase.',FM();let e=te("heist-list");e.innerHTML="";for(let h of Zs){let u=document.createElement("button");u.type="button",u.className="heist",u.dataset.level=h.n;let f=H.campaign[h.n]||0,d=UM(h.n);u.disabled=!d;let p=(H.heistBest||{})[h.n],g=p!=null?Ho(p):null,x=((H.goldDucks||{})[String(h.n)]||[]).filter(Boolean).length;if(u.innerHTML=`<span class="num">${h.n}</span><span><b></b><small></small></span><span class="stars">${d?`<i class="duckct" title="Golden ducks found">Ducks ${x}/3</i>`:""}${d?"\u2605".repeat(f)+"\u2606".repeat(3-f):"Locked"}${p!=null?`<em class="medal ${g?g.id:"none"}">${g?g.name:"Best"} \xB7 ${p}</em>`:""}</span>`,u.querySelector("b").textContent=h.name,u.querySelector("small").textContent=d?h.trick:`Finish heist ${h.n-1} to open this one.`,d){let m=H.heistCh[h.n]||[],y=document.createElement("span");y.className="chips";for(let v of pi[h.n]){let M=document.createElement("i"),_=m.includes(v.id);M.className="chip"+(_?" ok":""),M.textContent=(_?"\u2713 ":"")+v.short,M.title=v.text,y.append(M)}if(u.querySelector("small").after(y),H.ghosts[h.n]){let v=Math.round(H.ghosts[h.n].t),M=document.createElement("i");M.className="chip ghost",M.title="Your fastest escape. Its ghost races you.",M.textContent=`Fastest ${Math.floor(v/60)}:${String(v%60).padStart(2,"0")}`,y.append(M)}}u.setAttribute("aria-label",`Heist ${h.n}: ${h.name}. ${d?f+" of 3 stars. Challenges "+(H.heistCh[h.n]||[]).length+" of 3.":"Locked."}${p!=null?` Best score ${p}${g?", "+g.name+" medal":""}.`:""}`),u.onclick=()=>{de.unlock(),de.play("click"),To(n,h.n,!1)},e.append(u)}let t=Js();H.daily.key!==t&&(H.daily={key:t,done:[],played:!1});let i=Mf(t),s=te("daily-box");s.innerHTML=`<h3>Daily heist \xB7 ${t}</h3><p class="muted small">Everyone gets the same heist today: <b></b>, with the same gems, clues and swapper. New one tomorrow (UTC).</p><ul></ul><button id="btn-daily" class="primary" type="button">Play the daily heist</button>`,s.querySelector("b").textContent=`${i.name}`;let r=H.streak,a=r.last===t,o=a||r.last===Js(new Date(Date.now()-864e5)),l=document.createElement("p");if(l.className="streak-line",l.textContent=o&&r.n?`Streak: ${r.n} day${r.n>1?"s":""}${a?" (done today!)":" (play today to keep it!)"}`:"Play daily heists on days in a row to build a streak!",s.insertBefore(l,s.querySelector("ul")),r.badges.length){let h=document.createElement("p");h.className="badges",h.innerHTML=r.badges.map(u=>`<span class="badge">${u}-day</span>`).join(" "),s.insertBefore(h,s.querySelector("ul"))}let c=s.querySelector("ul");for(let h of zh(t)){let u=document.createElement("li"),f=H.daily.done.includes(h.id);u.className=f?"done":"",u.textContent=`${h.text} (+${vn.challenge} XP)${f?" \u2713":""}`,c.append(u)}te("btn-daily").onclick=()=>{de.unlock(),de.play("click"),To(n,i.n,!0)},NM()}var Rd=Object.fromEntries(mi.map(n=>[n.id,n.name]));function FM(){let n=H.loadout.map(e=>Rd[e]+(H.gear[e]>1?" II":""));te("loadout-text").textContent=`Gadgets: ${n.length?n.join(" + "):"none yet"} \xB7 ${H.coins} coins`}function wd(){te("shop-coins").textContent=H.coins;let n=te("shop-list");n.innerHTML="";for(let e of mi){let t=H.gear[e.id]||0,i=pd(H,e.id),s=H.loadout.includes(e.id),r=document.createElement("div");r.className="gadget"+(s?" on":""),r.innerHTML='<b></b><p></p><span class="lv"></span><button class="buy" type="button"></button><button class="bring" type="button"></button>',r.querySelector("b").textContent=e.name+(e.active?"":" (always on)"),r.querySelector("p").textContent=t>=1?`${e.what} Upgrade: ${e.lv2}`:e.what,r.querySelector(".lv").textContent=t===0?"Not owned yet":t===1?"Owned":"Owned \xB7 upgraded (max)";let a=r.querySelector(".buy");a.textContent=i===null?"Maxed":`${t===0?"Buy":"Upgrade"} \xB7 ${i} coins`,a.disabled=i===null||H.coins<i,a.dataset.id=e.id,a.onclick=()=>{rm(H,e.id)&&(Wt(H),de.play("levelup"),ft(`${t===0?"Bought":"Upgraded"}: ${e.name}!`,"green",1.8),wd())};let o=r.querySelector(".bring");o.hidden=t===0,o.dataset.id=e.id,o.setAttribute("aria-pressed",s),o.textContent=s?"Bringing it \u2713":"Leave at home",o.onclick=()=>{if(!am(H,e.id)){ft(`You can bring ${Yi} gadgets. Leave one at home first.`,"",2.2);return}Wt(H),de.play("click"),wd()},n.append(r)}}te("btn-shop").onclick=()=>{de.unlock(),de.play("click"),wd(),jt("shop")};te("btn-shop-back").onclick=()=>{de.play("click"),Cd(),jt("play")};function OM(){let n=P.h,e=te("gear-bar");e.innerHTML="";let t=document.createElement("button");t.type="button",t.id="btn-dash",t.className="dash",t.innerHTML='<span class="key">Shift</span><span class="name">Dash</span><i></i>',t.setAttribute("aria-label","Dash: a quick burst of speed, key Shift"),t.onclick=()=>Pd(),e.append(t);let i=0;for(let s of Object.keys(n.gear)){let r=mi.find(o=>o.id===s),a=document.createElement("button");if(a.type="button",a.dataset.id=s,r.active){let o=["G","H"][i++];a.dataset.key=o,a.innerHTML=`<span class="key">${o}</span><span class="name"></span><span class="n"></span>`,a.querySelector(".name").textContent=r.name+(s==="duck"&&n.loanDuck?" (free)":""),a.onclick=()=>Am(s)}else a.className="pas",a.disabled=!1,a.innerHTML='<span class="name"></span>',a.querySelector(".name").textContent=r.name+" on",a.tabIndex=-1;e.append(a)}Em()}function Em(){let n=P.h;if(n)for(let e of document.querySelectorAll("#gear-bar button[data-key]")){let t=n.uses[e.dataset.id]||0;e.querySelector(".n").textContent=`\xD7${t}`,e.disabled=t<=0,e.setAttribute("aria-label",`${Rd[e.dataset.id]}: ${t} left, key ${e.dataset.key}`)}}function Am(n){let e=P.h;if(!(P.mode!=="play"||!e)){if(de.unlock(),!e.useGadget(n)){ft(`No ${Rd[n]} left this heist.`,"",1.6);return}dn()}}function Pd(){let n=P.h;P.mode!=="play"||!n||(de.unlock(),n.dash()&&dn())}function zM(){let n=te("btn-dash"),e=P.h;if(!n||!e)return;let t=e.dashCool||0;n.classList.toggle("cool",t>0),n.querySelector("i").style.width=`${Math.round((1-t/fa.cool)*100)}%`}function Td(n){let e=document.querySelector(`#gear-bar button[data-key="${n}"]`);e&&Am(e.dataset.id)}function To(n,e=1,t=!1,i=null){i||(H.settings.difficulty=n),Wt(H);let s=new URLSearchParams(location.search).get("seed"),r=t?Bo(Js()):s&&/^\d{1,9}$/.test(s)?+s:void 0,a=new pa({difficulty:n,color:H.color,hat:H.hat,seed:r,level:e,daily:t,gear:om(H),ranked:!!i,boost:i?i.boost:0,twists:i?i.twists:[]});P.last={diff:n,level:e,daily:t,ranked:!!i},P.h=a,P.baseLight=null,P.lightK=1,P.tickT=0,te("dark-veil").style.opacity=0;let o=(H.goldDucks||{})[String(e)]||[];a.goldDucks.forEach((l,c)=>{l.got=!!o[c]}),K.setCrew(a.chars),K.setGuards(a.guards),K.setHeist(a),K.yaw=0,BM(),OM(),Rm(),QM(),Cm(),Ed("heist_start",{difficulty:n,level:e}),HM(!H.seenIntro2)}function BM(){let n=te("crew-bar");n.innerHTML="",P.h.chars.forEach((e,t)=>{let i=document.createElement("button");i.type="button",i.className="crew-card",i.dataset.i=t,i.style.setProperty("--c",_d(t)),i.innerHTML=`<span class="dot">${t+1}</span><span>${e.name}<small>${e.gadgetName}${ym[e.gadget]?" \xB7 "+ym[e.gadget]:""}</small></span>`,i.setAttribute("aria-label",`${e.name}: ${e.can}. Key ${t+1}.`),i.onclick=()=>{de.unlock(),P.mode==="play"&&P.h.switchTo(t)&&dn()},n.append(i)}),Yr()}function Yr(){let n=P.h;for(let e of te("crew-bar").children){let t=+e.dataset.i;e.classList.toggle("on",t===n.active),e.classList.toggle("gem",!!n.chars[t].carrying),e.classList.toggle("netted",n.chars[t].nabbed>0),e.setAttribute("aria-pressed",t===n.active)}}function Cm(){let n=!!(P.h&&P.h.followOn);te("btn-follow").classList.toggle("on",n),te("follow-text").textContent=n?"Crew: follow me":"Crew: wait here"}function VM(n){let e=n.clueSpots.map((r,a)=>n.found[a]?null:r.room).filter(Boolean);if(n.carrier)return{step:"Last step",text:"You have the real gem! Run to the van with your crew.",marks:[ut]};if(!n.doors.security)return{step:"Step 1",text:"Open the Security door.",who:0,marks:[Zt[2].spot]};if(n.lasersOn)return{step:"Step 2",text:"Hack the Security computer. It turns off the lasers and the gem camera.",who:1,marks:[Dn]};let t=n.level.gemRoom==="vault";if((e.includes("vault")||t)&&!n.doors.vault)return n.vaultPicked?{step:"Step 3",text:"Double lock! Hack the keypad next to the Vault door.",who:1,marks:[Xs]}:{step:"Step 3",text:"Open the Vault door."+(n.level.vaultHack?" It has two locks.":""),who:0,marks:[Zt[1].spot]};if(e.length){let r=[],a;return e.includes("gallery")&&!n.doors.gallery&&(r.push(Zt[0].spot),a=0),e.includes("art")&&(r.push(Ai[2]),e.length===1&&(a=2)),n.clueSpots.forEach((l,c)=>{!n.found[c]&&l.room!=="art"&&(l.room!=="gallery"||n.doors.gallery)&&r.push(l)}),{step:"Clues",text:`Find the blue ? clue notes (${3-e.length} of 3 found). They tell you which gem is real.`+(e.includes("art")?" One is in the Art Wing: only Mini fits through the Lobby vent.":""),who:a,marks:r}}if(!t&&!n.doors.gallery)return{step:"Almost there",text:"Open the Gem Gallery door.",who:0,marks:[Zt[0].spot]};let s=n.candidates.length===1?n.gems[n.candidates[0]]:null;return{step:"Grab it",text:s?`Grab gem ${s.num}: it is the only one that fits all three clues.`:"Grab the gem that fits all three clues.",marks:n.candidates.map(r=>n.gemSpots[r])}}function Rm(){let n=P.h,e=VM(n);P.goal=e;let t=e.who!==void 0?n.chars[e.who]:null,i=JSON.stringify([e.text,e.who,n.active,n.found,n.candidates,n.talked,n.pagesFound]),s=te("task-list");if(s.dataset.key===i)return;s.dataset.key=i,te("goal-step").textContent=e.step,te("goal-text").textContent=e.text;let r=te("goal-who");if(r.hidden=!t,t){let c=e.who===n.active;r.textContent=c?`${t.name} can do this. Follow the glowing arrows.`:`${t.name}'s job: walk there and press E, ${t.name} steps in. (Or press ${e.who+1}.)`}else r.textContent="";if(s.innerHTML="",n.found.some(Boolean)){n.clues.forEach((d,p)=>{if(!n.found[p])return;let g=document.createElement("li");g.className="clue done-clue",g.textContent=d.text,s.append(g)});let c=document.createElement("li");c.className="gem-board",c.setAttribute("aria-hidden","true");let h=d=>"#"+d.toString(16).padStart(6,"0");for(let d of n.gems){let p=n.clues.some((x,m)=>n.found[m]&&!x.test(d)),g=document.createElement("span");g.className="gem-chip"+(p?" out":"")+(n.candidates.length===1&&n.candidates[0]===d.i?" real":""),g.style.setProperty("--gem",h(d.color.hex)),g.style.setProperty("--stand",h(d.stand.hex)),g.textContent=d.num,c.append(g)}s.append(c);let u=n.candidates.map(d=>`${n.gems[d].num} (${n.gems[d].color.name}, ${n.gems[d].stand.name})`),f=document.createElement("li");f.className="fits",f.textContent=n.candidates.length===1?`The real gem: ${u[0]}`:`Gems that still fit: ${u.join(", ")}`,s.append(f)}let o=n.talked.filter(Boolean).length,l=document.createElement("li");l.className="bonus",l.textContent=o?`Bonus case: ${o} of 4 staff asked \xB7 ${n.pagesFound.filter(Boolean).length} of ${n.pagesFound.length} camera log page${n.pagesFound.length>1?"s":""}`:"Bonus: the 4 staff in the Lobby know who swapped the gems.",s.append(l)}function Id(n,e){P.mode="cut",P.cut={shots:n,i:-1,t:0,done:e},document.body.classList.add("cinema"),te("hud").classList.add("hidden"),te("skip").hidden=!1,jt(null),Pm()}function Pm(){let n=P.cut;if(n.i++,n.t=0,n.i>=n.shots.length){xh();return}let e=n.shots[n.i];K.cut={pos:e.pos.clone?e.pos:gm(e.pos),look:gm(e.look),fov:e.fov||50,rate:e.rate||2.4},e.snap&&(K.camSnap=!0),e.on&&e.on();let t=te("caption");t.textContent=e.text||"",t.classList.toggle("show",!!e.text)}function xh(){let n=P.cut;n&&(P.cut=null,K.cut=null,te("caption").classList.remove("show"),te("skip").hidden=!0,document.body.classList.remove("cinema"),n.done&&n.done())}function gm(n){return{x:n[0],y:n[1],z:n[2],clone(){return this}}}function kd(n){let e=new K.camPos.constructor;return e.set(n.x,n.y,n.z),e}function HM(n){let e=P.h,t=e.player,i=[t.x+Math.sin(K.yaw)*7,4.6,t.z+Math.cos(K.yaw)*7],s=e.level,r=i;for(let u=0;u<16;u++){let f=K.yaw+Math.PI+(u%2?1:-1)*Math.ceil(u/2)*.39,d=t.x+Math.sin(f)*4.2,p=t.z+Math.cos(f)*4.2;if(zt(d,p,.4)&&Ks(d,p,t.x,t.z)){r=[d,2.3,p];break}}let a=e.guards[0],o=a?[a.x+Math.sin(a.heading)*3.6,7.5,a.z+Math.cos(a.heading)*3.6]:Ot([24,5,12.5]),l=a?[a.x-Math.sin(a.heading)*.8,.6,a.z-Math.cos(a.heading)*.8]:Ot([30,1,16.5]),c=s.gemRoom==="vault"?{pos:Ot([25,3.2,12.2]),look:Ot([25.5,1.3,6.5])}:{pos:Ot([8.5,3.2,10.5]),look:Ot([8.5,1.3,4.5])},h=n&&s.n===1?[{pos:Ot([26,34,66]),look:Ot([26,0,20]),text:"Tonight: the Sunny Hills Museum. Closed for the night...",dur:3.4,snap:!0,rate:1},{pos:Ot([8.5,3.2,10.5]),look:Ot([8.5,1.3,4.5]),text:"...with FOUR shiny gems. Only one is real. The others are candy!",dur:3.4,snap:!0,rate:1.2},{pos:r,look:[t.x,1,t.z],text:"Pip picks locks. Byte hacks computers. Little Mini fits through vents.",dur:3.4,snap:!0,rate:1.4},{pos:Ot([27.5,2.2,16.5]),look:Ot([35,1,16.5]),text:"Lasers block the hall and a camera watches the gems. Byte can switch them off.",dur:3.4,snap:!0},{pos:o,look:l,text:"Robot guards only see what is in their light. Stay out of it!",dur:3,snap:!0},{pos:Ot([26,3.6,33]),look:Ot([26,1.3,27]),text:"And someone on the museum staff swapped the gems. Ask them where they were!",dur:3.2,snap:!0},{pos:i,look:[t.x,1.3,t.z],text:"Find the clues, take the real gem, and get everyone to the van. Go, crew!",dur:2.8,snap:!0,rate:2.5}]:[{pos:Ot([26,30,62]),look:Ot([26,0,20]),text:`${e.daily?"Daily heist":"Heist "+s.n}: ${s.name}.`,dur:2.2,snap:!0,rate:1.2},{...c,text:s.trick,dur:3,snap:!0,rate:1.4},{pos:i,look:[t.x,1.3,t.z],text:"",dur:.9,rate:3}];h.forEach(u=>{u.pos=kd({x:u.pos[0],y:u.pos[1],z:u.pos[2]})}),Id(h,()=>{H.seenIntro2=!0,Wt(H),GM()})}function GM(){P.mode="play",K.camMode="chase",K.camSnap=!0,te("hud").classList.remove("hidden"),jt(null),zs=null,Im();let n=P.h;if(an.sx=n.player.x,an.sz=n.player.z,P.ghostRec={p:[],next:0,gem:null},P.ghost=!n.daily&&!n.ranked&&H.settings.ghost!==!1&&H.ghosts[n.level.n]||null,K.setGhost(!!P.ghost),n.ranked)uh(`RANKED \xB7 ${Yn(H.ranked.div,H.ranked.rp).full} \xB7 Par ${da(H.ranked.div)}${n.twists.size?` \xB7 ${[...n.twists].map(e=>ua.find(t=>t.id===e).name).join(" + ")}`:""}`);else if(!n.daily){let e=(H.heistBest||{})[n.level.n],t=Vh(e??0);t&&uh(e!=null?`Your best ${e}. Beat it: ${t.name} at ${t.at}!`:"Escape with the real gem! Gold medal at 4000.")}Vi("move",dh()?"<b>Drag on the left side</b> of the screen to walk.":"<b>Walk with WASD</b> or the arrow keys.",12)||(n.loanDuck?ft("A guard stands watch in the Dino Hall. You get a free Decoy Duck for this heist!","gold",4):ft(`Follow the glowing arrows on the floor. ${document.body.classList.contains("touch")?"Tap":"Press E or tap"} the big button when it shows.`,"gold",4))}function uh(n){let e=te("banner");e&&(e.textContent=n,e.classList.remove("show"),e.offsetWidth,e.classList.add("show"),P.bannerT=2.3)}var an={cur:null,t:0,sx:0,sz:0},dh=()=>document.body.classList.contains("touch");function Vi(n,e,t=5){let i=P.h;if(!i||i.daily||an.cur||(H.coach=H.coach||{},H.coach[n]))return!1;H.coach[n]=1,Wt(H),an.cur=n,an.t=t;let s=te("coach");return s.innerHTML=e,s.classList.add("show"),!0}function Im(){an.cur=null,an.t=0,te("coach").classList.remove("show")}function WM(n){let e=P.h;an.cur==="move"&&e&&Math.hypot(e.player.x-an.sx,e.player.z-an.sz)>2.5&&(an.t=Math.min(an.t,.4)),an.cur&&(an.t-=n,an.t<=0&&Im()),!an.cur&&e&&H.coach&&H.coach.move&&!H.coach.arrows&&Vi("arrows","<b>Follow the glowing arrows</b> on the floor. They always lead to your next step.",4.5)}function $M(n){P.mode="ending";let e=[{pos:[ut.x+8.5,4.4,ut.z-4.5],look:[ut.x+1,1,ut.z],text:"",dur:2.4,snap:!0,on:()=>{de.play("cheer"),K.dance(2.4),uh("HEIST COMPLETE!")}},{pos:[ut.x+7,3.2,ut.z-3],look:[ut.x-2,1.2,ut.z],text:"Everyone into the van!",dur:2.2,snap:!0,on:()=>{de.play("van");for(let t of K.chars)t.wave=2}},{pos:[ut.x+9,5,ut.z+6],look:[ut.x-10,1,ut.z],text:"The crew got away with the real gem!",dur:2.6,on:()=>{P.vanDrive=0}}];Id(e.map(t=>({...t,pos:kd({x:t.pos[0],y:t.pos[1],z:t.pos[2]})})),()=>XM(n))}function XM(n){let e=P.h;P.mode="accuse",P.vanDrive=void 0,K.van.position.copy(K.vanHome);let t=te("case-notes");t.innerHTML="";let i=document.createElement("div");i.innerHTML="<b>What the staff said</b><ul></ul>",e.suspects.forEach((l,c)=>{let h=document.createElement("li");h.textContent=e.talked[c]?`${l.name} (${l.job}): "I was in the ${e.case.claims[c].room}."`:`${l.name} (${l.job}): you did not ask.`,i.querySelector("ul").append(h)});let s=document.createElement("div");s.innerHTML="<b>Camera log pages you found</b><ul></ul>";let r=!1;e.case.pages.forEach((l,c)=>{if(e.pagesFound[c])for(let h of l){r=!0;let u=document.createElement("li");u.textContent=zo(h),h.empty&&(u.className="empty-room"),s.querySelector("ul").append(u)}}),r||(s.querySelector("ul").innerHTML="<li>None found. (Byte prints one when hacking the Security computer; others are with the clue notes.)</li>");let a=e.pagesFound.filter(l=>!l).length;if(r&&a){let l=document.createElement("li");l.className="muted",l.textContent=`${a} page${a>1?"s":""} not found.`,s.querySelector("ul").append(l)}t.append(i,s);let o=te("suspect-list");o.innerHTML="",e.suspects.forEach((l,c)=>{let h=document.createElement("button");h.type="button",h.className="suspect",h.innerHTML="<span></span><small></small>",h.firstChild.textContent=l.name,h.lastChild.textContent=l.job,h.onclick=()=>qM(c),o.append(h)}),te("accuse-result").textContent="",te("btn-accuse-next").hidden=!0,te("btn-accuse-skip").hidden=!1,jt("accuse")}function qM(n){let e=P.h;if(e.accused>=0)return;let t=e.accuse(n),i=e.case.culprit,s=e.suspects[i],r=e.case.claims[i].room;for(let[a,o]of[...te("suspect-list").children].entries())o.disabled=!0,a===i?o.classList.add("right"):a===n&&o.classList.add("wrong");te("accuse-result").textContent=t?`Case closed! ${s.name} said they were in the ${r}, but the camera log shows it was empty. ${s.name} hands back the real gems.`:`Not this time. It was ${s.name}: they said they were in the ${r}, but the camera log shows it was empty. ${e.suspects[n].name} was telling the truth.`,de.play(t?"escape":"click"),t&&qr(.3),dn(),te("btn-accuse-skip").hidden=!0,te("btn-accuse-next").hidden=!1,te("btn-accuse-next").focus({preventScroll:!0})}te("btn-accuse-skip").onclick=()=>{de.play("click"),km(P.h.result)};te("btn-accuse-next").onclick=()=>{de.play("click"),km(P.h.result)};function km(n){let e=P.h;te("dark-veil").style.opacity=0,P.baseLight&&(K.hemi.intensity=P.baseLight.hemi,K.sun.intensity=P.baseLight.sun,P.lightK=1),P.mode="over",P.vanDrive=void 0,K.van.position.copy(K.vanHome);let t=$r(H.xp).level,{lines:i,total:s}=lm(e),r=s;n.solved&&(i.push(["Named the gem swapper",vn.solved]),r+=vn.solved,H.solved=(H.solved||0)+1);let a=Js();H.daily.key!==a&&(H.daily={key:a,done:[],played:!1}),n.daily&&(H.daily.played=!0);let o="";if(n.daily){let O=H.streak,$=Js(new Date(Date.now()-864e5));if(O.last!==a){O.n=O.last===$?O.n+1:1,O.last=a,O.best=Math.max(O.best||0,O.n);for(let Y of DM)O.n>=Y&&!O.badges.includes(Y)&&(O.badges.push(Y),o=` New badge: ${Y}-day streak!`);i.push([`Daily streak: ${O.n} day${O.n>1?"s":""}`,vn.challenge]),r+=vn.challenge,O.n>=3&&wi("streak_three")}}P.streakNote=o;for(let O of zh(a))!H.daily.done.includes(O.id)&&O.test(n)&&(H.daily.done.push(O.id),i.push([`Daily challenge: ${O.text}`,vn.challenge]),r+=vn.challenge);let l=n.level===5&&!H.beat&&!n.ranked;n.ranked||(H.campaign[n.level]=Math.max(H.campaign[n.level]||0,n.stars)),l&&(H.beat=!0);let c=sh(H),h=n.ranked?[]:dm(H,n.level,n);for(let O of h)i.push([`Challenge: ${O.text}`,Vo.xp]),r+=Vo.xp;let u=h.length*Vo.coins;P.chNote=h.length?`Challenge${h.length>1?"s":""} done: ${h.map(O=>O.short).join(", ")} (+${u} coins).`+(!c&&sh(H)?` ALL ${qi} CHALLENGES! The Gold suit is yours (Style).`:""):"",K.setGhost(!1);let f=n.daily||n.ranked?null:H.ghosts[n.level],d=P.ghostRec?{t:n.time,gem:P.ghostRec.gem,p:P.ghostRec.p}:null;P.ghostNote=!n.daily&&!n.ranked&&d&&pm(H,n.level,d)?f?`New fastest run, ${(f.t-n.time).toFixed(1)} s quicker! Your ghost will race you next time.`:"Your ghost will race you on this heist next time.":f?`${(n.time-f.t).toFixed(1)} s slower than your fastest run.`:"",P.ghostRec=null,H.coins=(H.coins||0)+(n.coins||0)+u,P.lastCoins=(n.coins||0)+u;let p=Bh(n);H.bestScore=Math.max(H.bestScore||0,p),H.heistBest=H.heistBest||{};let g=n.daily||n.ranked?null:H.heistBest[n.level],x=!n.daily&&!n.ranked&&(g==null||p>g);if(x&&(H.heistBest[n.level]=p),P.medal={score:p,prev:g,newBest:x,daily:n.daily||n.ranked,best:n.daily||n.ranked?p:H.heistBest[n.level]},P.rank=null,n.ranked){Wo(H.ranked);let O=da(H.ranked.div);P.rank={...Rf(H.ranked,p),par:O,score:p}}H.xp+=r,H.plays++,H.wins++,H.escapes++;let m=Math.round(n.time),y=!H.best||n.stars>H.best.stars||n.stars===H.best.stars&&m<H.best.time;y&&(H.best={stars:n.stars,time:m}),Wt(H);let v=$r(H.xp);de.play("win");let M="\u2605".repeat(n.stars)+"\u2606".repeat(3-n.stars);te("over-title").innerHTML='Heist done! <span class="star-row"></span>',[...M].forEach((O,$)=>{let Y=document.createElement("span");Y.className="star-pop"+(O==="\u2605"?" on":""),Y.textContent=O,Y.style.animationDelay=.25+$*.35+"s",te("over-title").querySelector(".star-row").append(Y),O==="\u2605"&&setTimeout(()=>de.play("good"),250+$*350)});let _=Math.floor(m/60),S=String(m%60).padStart(2,"0"),A=[];A.push(n.wrongGrabs?`${n.wrongGrabs} candy gem${n.wrongGrabs>1?"s":""} grabbed by mistake`:"Real gem on the first try"),A.push(n.caught?`${n.caught} catch${n.caught>1?"es":""} by guards or the camera`:"nobody got caught"),te("over-text").textContent=`${n.ranked?"Ranked heist":n.daily?"Daily heist":"Heist "+n.level}: ${e.level.name}. Time ${_}:${S}. ${A.join(", ")}.${y?" New best!":""}${P.streakNote||""}`;let I=n.daily||n.ranked?[]:pi[n.level]||[],T=H.heistCh[n.level]||[];if(te("over-ch").innerHTML=I.length?`<b>Heist challenges ${T.length}/3</b> \xB7 all heists ${wo(H)}/${qi}`+I.map(O=>`<span class="chip${T.includes(O.id)?" ok":""}${h.includes(O)?" new":""}">${T.includes(O.id)?"\u2713 ":""}${O.text}</span>`).join("")+(P.chNote?`<p class="ch-note">${P.chNote}</p>`:"")+(P.ghostNote?`<p class="muted small">${P.ghostNote}</p>`:""):"",P.rank){let O=P.rank,$=H.ranked;te("over-ch").innerHTML=`<div class="rank-res"><b>Ranked: +${O.gain} RP</b> (score ${O.score}, par ${O.par}${O.score>O.par?", beat it!":""}) ${Tm($.div,$.rp)} <span class="muted">${$.div>=Un?`${$.rp%wn} / ${wn} RP to the next Legend star`:`${$.rp} / ${wn} RP to ${Yn($.div+1).full}`}</span><div class="xpbar rp"><i style="width:${$.div>=Un?$.rp%wn:$.rp}%"></i></div>${O.up?`<p class="lvup">RANK UP! ${O.before.full} \u2192 ${O.after.full}</p>`:""}</div>`,O.up&&setTimeout(()=>de.play("levelup"),900)}te("over-coins").textContent=`Coins: +${(n.coins||0)+u} (loot ${n.loot||0} from ${n.lootFound||0} of ${e.loot.length} pieces, plus ${n.stars*10} for your stars${n.shook?`, plus ${Math.min(n.shook,3)*10} for shaking off ${n.shook===1?"a chase":n.shook+" chases"}`:""}${u?`, plus ${u} for challenges`:""}). You have ${H.coins}. Spend them in the Crew Shop.`,te("over-case").textContent=e.accused<0?"Case: you did not name the swapper.":n.solved?"Case: closed! You named the gem swapper.":"Case: wrong person named this time.";let b=n.level<5&&!n.daily&&!n.ranked;te("btn-again").textContent=n.ranked?"Next ranked heist":b?`Next heist (${n.level+1})`:"Play again",P.next=b?{...P.last,level:n.level+1,daily:!1}:{...P.last},YM(p);let D=te("over-xp");D.innerHTML="";for(let[O,$]of i){let Y=document.createElement("li");Y.innerHTML=`<span></span><b>+${$} XP</b>`,Y.firstChild.textContent=O,D.append(Y)}let z=te("over-level");if(z.innerHTML=`<div class="muted">Level ${v.level} \xB7 ${v.into} / ${v.need} XP</div><div class="xpbar"><i style="width:${Math.round(v.into/v.need*100)}%"></i></div>`,v.level>t){let O=[];for(let Y of ih)Y.level>t&&Y.level<=v.level&&O.push(...Y.colors.map(Q=>js.find(ce=>ce.id===Q).name+" suit"),...Y.hats.map(Q=>Yo[Q]));let $=document.createElement("div");$.className="lvup",$.textContent=`LEVEL UP! You're level ${v.level}: ${md(v.level)}.`+(O.length?` Unlocked: ${O.join(", ")}.`:""),z.append($),setTimeout(()=>de.play("levelup"),600),v.level>=5&&wi("level_five")}l?(P.afterEnding=!0,ZM()):jt("over"),wi("first_heist"),n.solved&&wi("case_closed"),l&&wi("beat_game"),n.daily&&wi("daily_done"),n.wrongGrabs||wi("sharp_eyes"),n.caught||wi("ghost_crew"),n.gadgets>=3&&wi("full_toolkit"),Ed("heist_end",{result:"escaped",score:p,level:n.level,duration_ms:Math.round(n.time*1e3)})}async function YM(n){let e=te("over-board"),t=P.medal||{},i=Ho(n),s=Vh(t.best!=null?t.best:n),r=t.daily?"":`<p class="medal-line">${i?`<em class="medal ${i.id}">${i.name} medal</em> `:""}${t.newBest?t.prev==null?"First score on this heist!":`New best on this heist (was ${t.prev})!`:`Best on this heist: ${t.best}.`} ${s?`Next: <b>${s.name}</b> at ${s.at} (${s.at-(t.best!=null?t.best:n)} more points).`:"Top medal: Diamond!"}</p>`,a=`<p><b>Score ${n}</b> of 5000 (stars x 1000, the case 1000, speed up to 1000). Your best: ${H.bestScore}.</p>`+r;if(!Eo){e.innerHTML=a+'<p class="muted small">The global leaderboard shows when you play Caper Crew on OpenGame. Your scores stay on this device.</p>';return}e.innerHTML=a+'<p class="muted small">Loading the leaderboard...</p>';try{if(KM())try{await Ti.leaderboard("season_rp").submit(Pf(H.ranked)).catch(()=>{})}catch{}let o=Ti.leaderboard("heist_best");await o.submit(n).catch(()=>{});let l=await o.top({limit:5});if(!l.ok){e.innerHTML=a+'<p class="muted small">'+(l.error==="unavailable"?"The global leaderboard shows when you play Caper Crew on OpenGame.":"The leaderboard could not load just now.")+"</p>";return}let c=(l.value.entries||l.value||[]).slice(0,5),h=document.createElement("ol");for(let u of c){let f=document.createElement("li");f.textContent=`${u.name||u.displayName||"Player"}: ${u.score}`,h.append(f)}e.innerHTML=a+"<b>Top crews</b>",e.append(h);try{let u=await o.me(),f=u&&u.ok&&u.value;if(f&&f.rank){let d=document.createElement("p");if(d.className="rank-line",d.innerHTML=`You are <b>#${f.rank}</b> in the world with ${f.score}. ${f.rank>1?"Play again to climb!":"Top crew!"}`,e.append(d),f.rank>1){let p=await o.around().catch(()=>null),g=Af(p&&p.ok?p.value.entries||p.value||[]:[],f);if(g){let x=document.createElement("p");x.className="rival-line",x.innerHTML=`Next rival: <b></b> (#${g.rank}) with ${g.score}. Beat them by <b>${g.score-f.score+1}</b> points!`,x.querySelector("b").textContent=g.name||g.displayName||"a crew",e.append(x)}}}}catch{}}catch{e.innerHTML=a+'<p class="muted small">The leaderboard could not load just now.</p>'}}var KM=()=>!!(P.h&&P.h.ranked);function ZM(){P.mode="ending",P.h.chars.forEach((t,i)=>{t.x=24.6+i*1.4,t.z=27.2,t.heading=0,t.moving=!1});let e=[{pos:Ot([26,3.4,33.5]),look:Ot([26,1.3,27]),text:"The museums threw a party for the crew in the Lobby...",dur:3,snap:!0,on:()=>{for(let t of K.chars)t.wave=3;de.play("levelup")}},{pos:Ot([25.5,2.2,30.2]),look:Ot([25.5,1.5,27.2]),text:"Five heists. Five real gems found. Every gem swapper caught out.",dur:3.2,snap:!0,on:()=>{K.spark(26*1.75,2,27*1.75,16765503,60,4,1.6)}},{pos:Ot([26,40,70]),look:Ot([26,0,20]),text:"Pip, Byte and Mini: the best caper crew in the city!",dur:3.2,snap:!0}];Id(e.map(t=>({...t,pos:kd({x:t.pos[0],y:t.pos[1],z:t.pos[2]})})),()=>{P.mode="over",jt("ending")})}te("btn-ending-ok").onclick=()=>{de.play("click"),jt("over")};function dn(){let n=P.h;if(n){for(let e of n.takeEvents())switch(e.type){case"swap":{let t=n.chars[e.who];de.play("click"),K.yaw=t.heading+Math.PI,K.camSnap=!!hs(),e.forced||ft(`Now playing ${t.name}: ${t.can}.`,"",2),Yr();break}case"stepin":break;case"follow":Cm(),ft(e.on?"Crew: follow me!":"Crew: wait here.","",1.6),de.play("click");break;case"unlocked":de.play("fixed"),K.addShake(.15),ft(`Click! ${Zt.find(t=>t.id===e.id).name.replace(" door","")} is open!`,"green");{let t=Zt.find(i=>i.id===e.id);K.spark(t.x+t.w/2,1.4,t.z+.5,16765503,26,3,1)}break;case"hacked":de.play("fixed"),qr(.25),ft("Hacked! Lasers and camera OFF. Log: "+e.page.map(zo).join(" ").replace("Camera log, 9 pm: ",""),"green",4.5),K.spark(Dn.x,1.5,Dn.z-1,4186367,30,3,1);break;case"picked":de.play("fixed"),ft("Pip picked the first lock. Double lock! Byte (2) must hack the keypad next to the door.","gold",3.6);break;case"talk":{let t=n.suspects[e.who];de.play("pop"),K.say(e.who,e.text,4);let i=Oh[e.who]||Oh[0];de.voice(i.f,i.w,e.text.split(" ").length),P.lastSay=e.text;break}case"accused":break;case"vent":de.play("pop"),ft("Mini made it through!","green",1.4),K.camSnap=!0;break;case"clue":Vi("clue","<b>Clue found!</b> Each clue crosses out gems. Find all 3: the gem left over is the real one.",5),de.play("task"),K.spark(n.player.x,1.6,n.player.z,8382463,24,2.6,1),ft("Clue: "+e.text+(e.page?" Also a log page: "+e.page.map(zo).join(" ").replace("Camera log, 9 pm: ",""):""),"gold",e.page?5:4);break;case"fake":{let t=n.gemSpots[e.i];de.play("boing"),qr(.25),K.addShake(.3);for(let i of[16747224,16765503,8382463,10223482])K.spark(t.sx,1.4,t.sz,i,14,3.8,1.3);ft("BOING! Candy! Yum. The guards heard that: sneak!","gold",3);break}case"real":{let t=n.gemSpots[e.i];if(de.play("escape"),de.play("sparkle"),qr(.5),K.addShake(.45),K.gemShow(e.i,t.sx,t.sz),K.spark(t.sx,1.5,t.sz,16765503,50,4,1.4),K.cheer(1.3),P.slowT=hs()?0:.7,setTimeout(()=>de.play("cheer"),350),ft("The REAL gem! Now run to the van!","gold",3.5),P.ghostRec&&(P.ghostRec.gem=n.t),P.ghost&&P.ghost.gem){let i=n.t-P.ghost.gem;uh(i<0?`${Math.abs(i).toFixed(1)} s AHEAD of your best run!`:`${i.toFixed(1)} s behind your best run. Hurry!`)}Yr();break}case"loot":{let t=n.chars[e.who];de.play("pop"),K.spark(t.x,1,t.z,16765503,22,2.6,.9),K.lootTaken(e.i),ft(`${wf[e.kind]}! +${e.value} coins${e.value>=25?" (risky!)":""}`,"gold",2);break}case"gadget":{Em(),e.id==="duck"?(de.play("pop"),K.addDuck(e.x,e.z),ft(e.lured?`Squeak! ${e.lured} guard${e.lured>1?"s":""} went to stare at the duck.`:"Squeak! No guard was close enough to hear it.",e.lured?"green":"",2)):(de.play("swipe"),K.addSmoke(e.x,e.z),ft("Poof! Guards cannot see into or through the smoke.","green",2));break}case"notice":{de.play("notice"),de.play("spin"),K.addShake(.12);let t=ah(n,n.chars[e.who],i=>i.state==="notice");K.guardFx(t,"spin"),ft("?! Hide or Dash, quick!","red",1.4),Vi("notice",`<b>A guard saw you!</b> Get out of its light, or ${dh()?"tap Dash":"press Shift to dash"}. Then it gives up.`,5);break}case"surprise":{e.kind==="dark"?(de.play("reveal"),ft("Lights out! The guards can barely see: sneak NOW!","gold",3)):(de.play("bell"),ft("Shift change! The guards turned around!","gold",3));break}case"lookback":{de.play("huh"),Vi("lookback","<b>A guard slowed down: it is about to look behind it!</b> Do not walk right behind guards: they hear you.",5);break}case"phew":{de.play("huh"),K.guardFx(ah(n,n.chars[e.who]),"huh"),ft('Phew! "Huh? Must be the wind."',"green",1.6);break}case"rescued":{de.play("shook");let t=n.chars[e.who];K.spark(t.x,1.2,t.z,6094730,26,3,1),ft(`${Si(e.by)} set ${Si(e.who)} free!`,"green",2.2),Yr();break}case"sent":ft(`Nobody came in time: ${Si(e.who)} was sent back to the van.`,"red",2.6),Yr();break;case"netted":Vi("net",`<b>${Si(e.who)} got netted!</b> Walk back and stand next to the net to set them free.`,5),ft(`${Si(e.who)} is stuck in a net. Walk over and stand next to them to set them free.`,"red",2.4);break;case"spotted":de.play("spotted"),K.addShake(.3),qr(.2),ft(`A guard spotted ${Si(e.who)}! Run! Break their line of sight to shake them off.`,"red",2.2);break;case"dash":{de.play("click");let t=n.chars[e.who];K.spark(t.x,.3,t.z,16777215,10,2,.5),K.addShake(.05);break}case"shook":{de.play("shook");let t=n.chars[e.who];K.spark(t.x,1.2,t.z,7268351,24,3,1),K.guardFx(ah(n,t),"huh"),setTimeout(()=>de.play("huh"),250),ft(e.coins?`Shook them off! ${Si(e.who)} got away. +${e.coins} coins`:`Shook them off! ${Si(e.who)} got away.`,"green",2.2);break}case"caught":{de.play("caught"),qr(.45),K.addShake(.55),e.by==="guard"&&(K.guardFx(ah(n,n.chars[e.who]),"yay"),setTimeout(()=>de.play("beep"),300));let t=Si(e.who),i=e.by==="camera"?`The gem camera saw ${t}! Byte should hack the Security computer first.`:e.nabbed?`Netted! ${e.you?`Now you're ${Si(n.active)}. `:""}Stand by ${t} to set them free.`:e.again?`Caught again so soon! ${t} was sent back to the van.`:`Caught! ${t} was sent back to the van.`;ft(i+(e.dropped?" The gem went back on its stand.":"")+(e.lost?` They dropped ${e.lost} coins of loot.`:""),"red",3.6),K.lootBack(n.loot),e.who===n.active&&(K.camSnap=!0),Yr();break}case"goldduck":{let t=n.goldDucks[e.i];de.play("squeak"),de.play("sparkle"),K.spark(t.x,.8,t.z,16769898,34,3,1.1);let i=String(n.level.n),s=H.goldDucks[i]=H.goldDucks[i]||[!1,!1,!1];s[e.i]=!0,Wt(H);let r=s.filter(Boolean).length;ft(r===3?"Golden duck! You found all 3 here!":`Golden duck! ${r} of 3 in this museum.`,"gold",2.4),r===3&&wi("duck_hunter");break}case"over":$M(e);break;default:break}P.mode==="play"&&Rm()}}var rt=null;async function Ld(){let n=P.h;if(P.mode!=="play"||!n||P.busy||(de.unlock(),rt=n.nearby(),!rt))return;if(!rt.ok){let t=rt.kind==="lock"?"lock":rt.kind==="hack"||rt.kind==="keypad"?"hack":"vent";if(n.handOff(Md[t]-1)){if(dn(),ft(`${gd[t]} steps in!`,"",1.4),rt=n.nearby(),!rt||!rt.ok)return}else{let i={lock:"can pick this lock",hack:"can hack this computer",vent:"is small enough for vents"}[t];ft(`Only ${gd[t]} ${i}. ${gd[t]} is too far away: press ${Md[t]} to switch, or F so the crew follows you.`,"",3.2),de.play("click");return}}let e={lock:{name:"Pick the lock",game:"dial"},vent:{name:"Crawl through the vent",game:"vent"},hack:{name:"Hack the computer",game:"wires"},keypad:{name:"Hack the keypad",game:"simon"},gem:{name:"Grab the gem",game:"claw"}}[rt.kind];if(e&&!(rt.kind==="gem"&&rt.camera)){P.busy=!0,P.mode="minigame";let t=K.chars[n.active];t&&(t.work=99);let i=await ud(e,{sound:de,reduced:hs()});if(t&&(t.work=0),P.busy=!1,P.mode!=="minigame"||(P.mode="play",!i))return}rt.kind==="lock"?n.unlock(rt.door.id):rt.kind==="hack"?n.hack():rt.kind==="keypad"?n.keypad():rt.kind==="talk"?n.talk(rt.who):rt.kind==="vent"?n.crawl(rt.vent.id):rt.kind==="clue"?n.readClue(rt.i):rt.kind==="gem"&&n.grab(rt.gem.i),dn()}var ym={lock:"quick dash",hack:"hides fast",vent:"small + quick"},JM={bronze:"#b8733a",silver:"#7a8796",gold:"#c99700",diamond:"#2bb5d8"};function jM(n){let e=P.h,t=te("alarm-box");t.hidden=!(e.alertT>0||e.gemAlarm),t.classList.toggle("gem",!!e.gemAlarm&&!(e.alertT>0)),e.alertT>0?t.innerHTML=`<b>GUARDS ON ALERT!</b> They see further for <span id="alarm-time">${Math.ceil(e.alertT)}</span>s`:e.gemAlarm&&(t.innerHTML="<b>ALARM!</b> The gem is gone: get to the van!"),e.gemAlarm&&e.phase==="play"&&(P.tickT=(P.tickT||0)-n,P.tickT<=0&&(P.tickT=.5,de.tone(1600,.03,{type:"square",gain:.05}))),P.baseLight||(P.baseLight={hemi:K.hemi.intensity,sun:K.sun.intensity});let i=e.darkT>0?.32:1;P.lightK=(P.lightK??1)+(i-(P.lightK??1))*Math.min(1,n*3),(Math.abs(P.lightK-1)>.002||e.darkT>0)&&(K.hemi.intensity=P.baseLight.hemi*P.lightK,K.sun.intensity=P.baseLight.sun*P.lightK),te("dark-veil").style.opacity=((1-P.lightK)/.68).toFixed(3);let s=1+(e.stats.caught===0?1:0)+(e.stats.wrongGrabs===0?1:0),r=Bh({stars:s,solved:!1,time:e.t}),a=Ho(r),o=r-s*1e3,l=te("pace-box");l.hidden=!1,l.style.setProperty("--medal",a?JM[a.id]:"var(--muted)"),l.innerHTML=`${a?`On <b>${a.name}</b> pace`:"<b>Keep going!</b>"}<br><small>Speed bonus ${o}</small>`;let c="";if(e.carrier){let d=e.chars.filter(p=>Math.hypot(p.x-ut.x,p.z-ut.z)>=qo).map(p=>p.name);c=d.length?`To the van! Still missing: ${d.join(", ")}`:""}let h=e.chars.reduce((d,p)=>d+e.bag(p),0);te("loot-box").hidden=!h,h&&(te("loot-box").textContent=`Loot: ${h} coins`),te("status-box").hidden=!c,te("status-box").textContent=c,rt=e.nearby();let u=te("action");if(u.hidden=!rt,rt&&Vi("action",dh()?"<b>Tap the yellow button</b> to do it. The right kid steps in by themselves.":"<b>Press E</b> (or click the yellow button) to do it. The right kid steps in by themselves.",5),e.guards.find(d=>d.post&&Math.hypot(d.x-e.player.x,d.z-e.player.z)<11)&&Vi("post",`<b>This guard stands watch.</b> Wait until it turns to look at the wall, or throw a Decoy Duck (${dh()?"tap the duck button":"press "+(document.querySelector('#gear-bar button[data-id="duck"]')?.dataset.key||"G")}) to pull it off its post.`,6),e.carrier&&Vi("gem","<b>You have the real gem!</b> The alarm is ringing: run to the van with your crew!",4.5),rt){let d=rt.kind,p;if(rt.ok)d==="talk"?p=`Ask ${e.suspects[rt.who].name}${rt.again?" again":""}`:d==="gem"?p=rt.camera?`Grab ${rt.gem.num} (camera ON!)`:`Grab gem ${rt.gem.num}`:p={lock:"Pick lock",hack:"Hack",keypad:"Hack keypad",vent:"Crawl in",clue:"Read clue"}[d];else{let g=d==="lock"?"lock":d==="vent"?"vent":"hack",x=e.chars[Md[g]-1],m=Math.hypot(x.x-e.player.x,x.z-e.player.z)<=6;p=m?{lock:"Pip: pick lock",hack:"Byte: hack",keypad:"Byte: hack keypad",vent:"Mini: crawl in"}[d]:{lock:"Locked: Pip",hack:"Byte's job",keypad:"Byte's job",vent:"Only Mini fits"}[d],rt.close=m}te("action-text").textContent=p,u.className=!rt.ok&&!rt.close?"off":d==="gem"&&rt.camera?"fix":""}vd-=n,vd<=0&&(vd=.1,tS())}function QM(){let n=P.h,e=n&&n.player,t=P.goal&&P.goal.marks||[],i=null,s=1/0;for(let h of t){let u=Nn(e.x,e.z,h.x,h.z);if(!u||!u.length)continue;let f=0,d=e;for(let p of u)f+=Math.hypot(p.x-d.x,p.z-d.z),d=p;f<s&&(s=f,i=u)}if(!i)return;let r=0,a={x:e.x,z:e.z},o=i[i.length-1];for(let h of i)if(r+=Math.hypot(h.x-a.x,h.z-a.z),a=h,r>=4){o=h;break}let l=o.x-e.x,c=o.z-e.z;Math.hypot(l,c)<.5||(K.yaw=Math.atan2(-l,-c),K.camSnap=!0)}var yd=0;function eS(n){if(yd-=n,yd>0)return;yd=.25;let e=P.h,t=e.player,i=P.goal&&P.goal.marks||[],s=null,r=1/0;for(let a of i){if(Math.hypot(a.x-t.x,a.z-t.z)<1.6)continue;let o=Nn(t.x,t.z,a.x,a.z);if(!o)continue;let l=0,c=t;for(let h of o)l+=Math.hypot(h.x-c.x,h.z-c.z),c=h;l<r&&(r=l,s=[{x:t.x,z:t.z},...o])}P.trail=s}var zs=null,vd=0;function tS(){let n=te("minimap"),e=n.getContext("2d"),t=n.width,i=n.height,s=Math.min(t/we,i/Ae),r=(t-we*s)/2,a=(i-Ae*s)/2;if(!zs){zs=document.createElement("canvas"),zs.width=t,zs.height=i;let h=zs.getContext("2d");h.fillStyle="#c9b8e8";for(let u=0;u<Ae;u++)for(let f=0;f<we;f++)Xi[u*we+f]&&h.fillRect(r+f*s,a+u*s,s+.5,s+.5);h.fillStyle="#5a6078";for(let u of Ai)h.fillRect(r+u.x*s-3,a+u.z*s-3,6,6)}let o=P.h;e.clearRect(0,0,t,i),e.drawImage(zs,0,0);let l=(h,u,f,d,p)=>{e.beginPath(),e.arc(r+h*s,a+u*s,f,0,7),e.fillStyle=d,e.fill(),p&&(e.lineWidth=2,e.strokeStyle="#241a3e",e.stroke())};for(let h of Zt)o.doors[h.id]||(e.fillStyle="#e0503a",e.fillRect(r+h.x*s,a+h.z*s,h.w*s,Math.max(2,h.h*s)));o.lasersOn&&(e.fillStyle="#ff2a40",e.fillRect(r+34.6*s,a+15*s,2,3*s)),o.clueSpots.forEach((h,u)=>{o.found[u]||l(h.x,h.z,3.5,"#7fe7ff",!0)}),o.suspects.forEach((h,u)=>{o.talked[u]||l(h.x,h.z,2.5,"#ffffff",!0)});for(let h of P.goal&&P.goal.marks||[])l(h.x,h.z,4,"#ffcf3a",!0);o.carrier&&l(ut.x,ut.z,6,"#2fbf62",!0),o.chars.forEach((h,u)=>{u!==o.active&&l(h.x,h.z,3.5,_d(u),!0)});let c=o.player;e.save(),e.translate(r+c.x*s,a+c.z*s),e.rotate(-c.heading+Math.PI),e.beginPath(),e.moveTo(0,-7),e.lineTo(5,5),e.lineTo(-5,5),e.closePath(),e.fillStyle=_d(o.active),e.fill(),e.lineWidth=2,e.strokeStyle="#241a3e",e.stroke(),e.restore()}var bn=new Set,Kt={id:null,ox:0,oy:0,x:0,y:0},Hi=null,fh=!1;function nS(){let n=0,e=0;(bn.has("KeyA")||bn.has("ArrowLeft"))&&(n-=1),(bn.has("KeyD")||bn.has("ArrowRight"))&&(n+=1),(bn.has("KeyW")||bn.has("ArrowUp"))&&(e+=1),(bn.has("KeyS")||bn.has("ArrowDown"))&&(e-=1),Kt.id!==null&&(n+=Kt.x,e-=Kt.y);let t=Lm();if(t){let r=t.axes[0]||0,a=t.axes[1]||0;Math.hypot(r,a)>.2&&(n+=r,e-=a)}let i=Math.hypot(n,e);i>1&&(n/=i,e/=i);let s=K.yaw;return{mx:n*Math.cos(s)-e*Math.sin(s),mz:-n*Math.sin(s)-e*Math.cos(s)}}function Lm(){let n=navigator.getGamepads?navigator.getGamepads():[];for(let e of n)if(e&&e.connected)return e;return null}var vm=[];function iS(n){let e=Lm();if(!e)return;let t=e.axes[2]||0;Math.abs(t)>.2&&P.mode==="play"&&(K.yaw-=t*n*2.6);let i=a=>e.buttons[a]&&e.buttons[a].pressed,s=a=>{let o=i(a),l=vm[a];return vm[a]=o,o&&!l};if(s(0))if(P.mode==="play")Ld();else if(P.mode==="cut")xh();else{let a=document.activeElement;a&&a.click&&a!==document.body&&a.click()}s(9)&&(P.mode==="play"?Zr():P.mode==="paused"&&ph());let r=s(1);r&&P.mode==="paused"&&ph(),(s(12)||s(13))&&sS(s(13)||i(13)?1:-1),P.mode==="play"&&P.h&&(s(4)&&(P.h.cycle(-1),dn()),s(5)&&(P.h.cycle(1),dn()),s(3)&&(P.h.toggleFollow(),dn()),s(2)&&Td("G"),r&&Td("H"),(s(6)||s(7))&&Pd())}function sS(n){let e=[...document.querySelectorAll("#overlay section:not([hidden]) button")].filter(i=>i.offsetParent);if(!e.length)return;let t=e.indexOf(document.activeElement);e[(t+n+e.length)%e.length].focus()}window.addEventListener("keydown",n=>{if(de.unlock(),!te("mg").hidden)return;let e=n.code;if(P.mode==="play"){if(["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","KeyQ","KeyE","Space"].includes(e)&&n.preventDefault(),e==="Tab"&&n.preventDefault(),(e==="KeyE"||e==="Space"||e==="Enter")&&!n.repeat){Ld();return}if(!n.repeat&&(e==="Digit1"||e==="Digit2"||e==="Digit3")){P.h.switchTo(+e.slice(5)-1),dn();return}if(!n.repeat&&e==="Tab"){P.h.cycle(n.shiftKey?-1:1),dn();return}if(!n.repeat&&e==="KeyF"){P.h.toggleFollow(),dn();return}if(!n.repeat&&(e==="KeyG"||e==="KeyH")){Td(e.slice(3));return}if(!n.repeat&&(e==="ShiftLeft"||e==="ShiftRight")){Pd();return}if(e==="Escape"||e==="KeyP"){Zr();return}}else if(P.mode==="paused"&&(e==="Escape"||e==="KeyP")){ph();return}else if(P.mode==="cut"&&(e==="Escape"||e==="Enter"||e==="Space")){n.preventDefault(),xh();return}bn.add(e)});window.addEventListener("keyup",n=>bn.delete(n.code));window.addEventListener("blur",()=>{bn.clear(),P.mode==="play"&&Zr()});document.addEventListener("visibilitychange",()=>{document.hidden&&P.mode==="play"&&Zr()});var rS=te("game");function Dm(n){if(de.unlock(),n.pointerType==="touch"&&!fh&&(fh=!0,document.body.classList.add("touch")),P.mode==="play"){if(n.pointerType==="touch"&&n.clientX<window.innerWidth*.5&&Kt.id===null){Kt.id=n.pointerId,Kt.ox=n.clientX,Kt.oy=n.clientY,Kt.x=Kt.y=0;let e=te("stick");e.style.display="block",e.style.left=n.clientX+"px",e.style.top=n.clientY+"px",e.style.setProperty("--sx","0px"),e.style.setProperty("--sy","0px");return}Hi||(Hi={id:n.pointerId,x:n.clientX})}}function aS(n){if(n.pointerId===Kt.id){let e=n.clientX-Kt.ox,t=n.clientY-Kt.oy,i=50,s=Math.hypot(e,t),r=s>i?i/s:1;Kt.x=e*r/i,Kt.y=t*r/i;let a=te("stick");a.style.setProperty("--sx",e*r+"px"),a.style.setProperty("--sy",t*r+"px")}else Hi&&n.pointerId===Hi.id&&(K.yaw-=(n.clientX-Hi.x)*.006,Hi.x=n.clientX)}function Nm(n){n.pointerId===Kt.id&&(Kt.id=null,Kt.x=Kt.y=0,te("stick").style.display="none"),Hi&&n.pointerId===Hi.id&&(Hi=null)}rS.addEventListener("pointerdown",Dm);te("stick-zone").addEventListener("pointerdown",Dm);window.addEventListener("pointermove",aS);window.addEventListener("pointerup",Nm);window.addEventListener("pointercancel",Nm);document.addEventListener("pointerdown",n=>{de.unlock(),n.pointerType==="touch"&&!fh&&(fh=!0,document.body.classList.add("touch"))},!0);te("action").addEventListener("click",()=>Ld());te("btn-follow").addEventListener("click",()=>{de.unlock(),P.mode==="play"&&P.h&&(P.h.toggleFollow(),dn())});function Zr(){P.mode==="play"&&(P.mode="paused",bn.clear(),us="pause",jt("pause"))}function ph(){P.mode==="paused"&&(P.mode="play",jt(null))}function Um(n){us=n,te("set-vol").value=H.settings.volume,te("set-gfx").value=H.settings.gfx,te("set-reduced").checked=hs(),te("set-music").checked=H.settings.music!==!1,te("set-ghost").checked=H.settings.ghost!==!1,te("set-fps").checked=!!H.settings.fps,jt("settings")}te("set-vol").oninput=n=>{H.settings.volume=+n.target.value,de.setVolume(H.settings.volume),Wt(H)};te("set-gfx").onchange=n=>{H.settings.gfx=n.target.value,Fm(),Wt(H)};te("set-ghost").onchange=n=>{H.settings.ghost=n.target.checked,Wt(H)};te("set-music").onchange=n=>{H.settings.music=n.target.checked,de.setMusic(H.settings.music),Wt(H)};te("set-reduced").onchange=n=>{H.settings.reduced=n.target.checked,K.reducedMotion=hs(),Wt(H)};te("set-fps").onchange=n=>{H.settings.fps=n.target.checked,te("fps").hidden=!n.target.checked,Wt(H)};for(let n of document.querySelectorAll(".back"))n.onclick=()=>{de.play("click"),jt(us),us==="title"&&Sm()};te("btn-play").onclick=()=>{if(de.unlock(),de.play("click"),us="title",!H.plays&&!H.seenIntro2&&!(H.coach&&H.coach.quick)){H.coach=H.coach||{},H.coach.quick=1,Wt(H),To("easy",1,!1);return}Cd(),jt("play")};for(let n of document.querySelectorAll(".diff"))n.onclick=()=>{de.play("click"),H.settings.difficulty=n.dataset.diff,Wt(H),Cd(),n.focus({preventScroll:!0})};te("btn-style").onclick=()=>{de.play("click"),us="title",Sd(),jt("style")};te("btn-howto").onclick=()=>{de.play("click"),us="title",jt("howto")};te("btn-settings").onclick=()=>{de.play("click"),Um("title")};te("btn-resume").onclick=ph;te("btn-pause").onclick=()=>Zr();te("btn-pause-howto").onclick=()=>{us="pause",jt("howto")};te("btn-pause-settings").onclick=()=>Um("pause");te("btn-quit").onclick=()=>{Ed("heist_quit",{}),Ad()};te("btn-again").onclick=()=>{de.play("click");let n=P.next||{diff:H.settings.difficulty||"easy",level:1,daily:!1};n.ranked?wm():To(n.diff,n.level,n.daily)};te("btn-menu").onclick=()=>Ad();te("skip").onclick=()=>xh();var $t={acc:0,n:0,good:0,worst:0,skip:60,steps:0};function Fm(){let n=H.settings.gfx;n==="high"?(K.renderScale=1,K.setShadows(!0)):n==="low"?(K.renderScale=.6,K.setShadows(!1)):(K.renderScale=1,K.setShadows(!0)),Kr()}function oS(n){if(P.mode!=="play"){$t.acc=0,$t.n=0,$t.skip=60;return}if($t.skip>0){$t.skip--;return}if($t.acc+=Math.min(n,100),$t.n++,$t.n<($t.steps?90:45))return;$t.steps=($t.steps||0)+1;let e=$t.acc/$t.n;$t.acc=0,$t.n=0,!(H.settings.gfx!=="auto"||P.mode!=="play")&&(e>21?($t.good=0,K.renderScale>.62?(K.renderScale=Math.max(.6,K.renderScale-.15),Kr()):K.shadows?K.setShadows(!1):K.renderScale>.5&&(K.renderScale=.5,Kr())):e<12.5&&($t.good++,$t.good>=4&&K.renderScale<1&&(K.renderScale=Math.min(1,K.renderScale+.1),Kr(),$t.good=0)))}function Kr(){K.resize(window.innerWidth,window.innerHeight)}window.addEventListener("resize",Kr);var bm=performance.now(),lh=0,bd=0,_m=!0,ci={update:0,draw:0,n:0},mh=typeof window<"u"&&!!window.__CC_FILM;function Om(n){if(requestAnimationFrame(Om),mh)return;let e=(n-bm)/1e3;bm=n,zm(Math.min(.05,e),e)}function zm(n,e){let t=performance.now();iS(n);let i=P.h;if(hh>0&&(hh-=n),ch>0&&(ch-=n,ch<=0&&te("toast").classList.remove("show")),P.bannerT>0&&(P.bannerT-=n,P.bannerT<=0)){let o=te("banner");o&&o.classList.remove("show")}if(P.mode==="play"&&i&&!P.hostPaused){let o=(bn.has("KeyQ")?2.4:0)-(bn.has("KeyR")?2.4:0);P.yawV=(P.yawV||0)+(o-(P.yawV||0))*Math.min(1,n*18),Math.abs(P.yawV)<.01&&(P.yawV=0),K.yaw+=P.yawV*n;let l=P.filmInp?P.filmInp(i):nS(),c=n;for(P.slowT>0&&(P.slowT-=n,c*=.35);c>1e-6&&i.phase==="play";){let u=Math.min(.03333333333333333,c);i.update(u,l),c-=u}let h=P.ghostRec;if(h)for(;h.next<=i.t&&h.p.length<7200;)h.p.push(Math.round(i.player.x*10),Math.round(i.player.z*10)),h.next+=rh;P.ghost&&K.ghostPose(mm(P.ghost,i.t),n),dn(),P.mode==="play"&&(jM(n),zM(),WM(n))}let s=i&&i.phase==="play"&&(P.mode==="play"||P.mode==="minigame")&&!P.hostPaused;if(de.music(s?i.gemAlarm||i.guards.some(o=>o.state==="chase")?"chase":"sneak":"off"),P.mode==="cut"&&P.cut){let o=P.cut;o.t+=n;let l=o.shots[o.i];l&&o.t>=l.dur&&Pm()}if(P.vanDrive!==void 0){P.vanDrive+=n;let o=Math.max(0,P.vanDrive-.4);K.van.position.x=K.vanHome.x-o*o*5}let r=performance.now();P.mgSkip=P.mode==="minigame"?((P.mgSkip||0)+1)%4:0,i&&P.mode==="play"?eS(n):P.trail=null,P.mgSkip===0&&K.draw(i,n,{marks:i&&P.mode==="play"&&P.goal?P.goal.marks:[],trail:P.trail,showYou:P.mode==="cut"||P.mode==="ending",hideCrew:P.vanDrive!==void 0&&P.vanDrive>.3});let a=performance.now();ci.update+=r-t,ci.draw+=a-r,ci.n++,mh||oS(e*1e3),lh+=e,bd++,lh>=.5&&(te("fps").textContent=`${Math.round(bd/lh)} fps \xB7 ${K.renderer.info.render.calls} draws \xB7 ${Math.round(K.renderScale*100)}%`,lh=0,bd=0),_m&&(_m=!1,kM.then(()=>{Eo&&Ti.ready()}))}window.__capercrew={filmTick(n=1/30){zm(n,n)},get lastSay(){return P.lastSay||""},filmDrive(n){P.filmInp=n},get app(){return mh?P:void 0},get mode(){return P.mode},get phase(){return P.h?P.h.phase:null},get music(){return de.mode},get active(){return P.h?P.h.active:-1},get crew(){return P.h?P.h.chars.map(n=>({name:n.name,gadget:n.gadget,x:n.x,z:n.z,carrying:n.carrying})):[]},get player(){let n=P.h&&P.h.player;return n?{x:n.x,z:n.z,name:n.name}:null},get near(){let n=P.h?P.h.nearby():null;return n?{kind:n.kind,ok:n.ok,gem:n.gem?n.gem.i:void 0,camera:n.camera,who:n.who}:null},get state(){let n=P.h;return n?{doors:{...n.doors},lasersOn:n.lasersOn,cameraOn:n.cameraOn,found:n.found.slice(),candidates:n.candidates,real:n.realGem,alertT:n.alertT,followOn:n.followOn,stats:{...n.stats},gems:n.gems.map(e=>({gone:e.gone})),level:n.level.n,daily:n.daily,talked:n.talked.slice(),pagesFound:n.pagesFound.slice(),vaultPicked:n.vaultPicked}:null},openMinigameForTest(n){P.mgTest=null,ud({name:{dial:"Pick the lock",wires:"Hack the computer",simon:"Hack the keypad",claw:"Grab the gem"}[n]||"Test",game:n},{sound:de,reduced:hs()}).then(e=>{P.mgTest=e})},get mgTest(){return P.mgTest},get depth(){let n=P.h;return{coins:H.coins,gear:{...H.gear},loadout:H.loadout.slice(),uses:n?{...n.uses}:{},loot:n?n.loot.map(e=>({i:e.i,x:e.x,z:e.z,value:e.value,gone:e.gone})):[],bag:n?n.chars.reduce((e,t)=>e+n.bag(t),0):0,ducks:n?n.ducks.length:0,smokes:n?n.smokes.length:0,lastCoins:P.lastCoins}},calmGuards(n=!0){P.h&&(P.h.testCalm=!!n)},testShot(n,e,t=45){K.keyArt=!!n,K.ring.visible=!1,K.cut=n?{pos:{x:n[0],y:n[1],z:n[2]},look:{x:e[0],y:e[1],z:e[2]},fov:t,rate:50}:null,K.camSnap=!0},testFace(n){let e=P.h;e&&e.chars.forEach(t=>{t.heading=n})},testNet(){let n=P.h;if(!n)return;let e=n.player;n.catchKid(e,"guard");let t=n.player,i=[[1.6,0],[-1.6,0],[0,1.6],[0,-1.6]].find(([r,a])=>zt(e.x+r,e.z+a))||[0,0];t.x=e.x+i[0],t.z=e.z+i[1];let s=n.guards[0];s.x=t.x+4,s.z=t.z,s.state="notice",s.target=t.id,s.noticeT=30,K.camSnap=!0},testTris(){let n={};return K.scene.traverse(e=>{if(!e.isMesh||!e.visible||!e.geometry)return;let t=e,i=!0;for(;t;)t.visible||(i=!1),t=t.parent;if(!i)return;let s=e.geometry,r=(s.index?s.index.count:s.attributes.position.count)/3*(e.isInstancedMesh?e.count:1),a=(e.name||e.parent?.name||s.type)+(e.isInstancedMesh?" (inst)":"")+(r>3e3?" #"+e.id+" mat:"+(e.material.name||e.material.type)+" col:"+(e.material.color?e.material.color.getHexString():"")+" vc:"+!!s.attributes.color:"");n[a]=(n[a]||0)+r}),Object.entries(n).sort((e,t)=>t[1]-e[1]).slice(0,25).map(([e,t])=>e+" "+Math.round(t))},testWin(){let n=P.h;!n||n.phase!=="play"||(n.loot.forEach(e=>{e.gone=!0}),n.t=Math.min(n.t,170),n.end(),dn())},get ghostOn(){return!!(K.ghost&&K.ghost.group.visible)},testClues(n=2){let e=P.h;if(e)for(let t=0;t<n;t++)e.readClue(t)},testPlace(n,e,t=0){let i=P.h;i&&(i.chars.forEach((s,r)=>{s.x=n+(r-1)*.9,s.z=e+(r===1?0:.6),s.vx=s.vz=0}),K.yaw=t,K.camSnap=!0)},testChase(){let n=P.h;if(!n)return;let e=n.guards[0];e.state="chase",e.target=n.active,e.chaseT=0,e.lostT=0,e.cool=0,e.path=null},get guards(){return P.h?{calm:!!P.h.testCalm,sight:P.h.sight(),list:P.h.guards.map(n=>({x:n.x,z:n.z,heading:n.heading,state:n.state}))}:null},get goal(){return P.goal?P.goal.text:""},get goalWho(){return P.goal?P.goal.who:void 0},get trail(){return P.trail?P.trail.length:0},get trailArrows(){return K.trail.count},get trailAim(){let n=P.trail;if(!n||K.trail.count<1)return null;let e=new K.trail.instanceMatrix.array.constructor(16);e.set(K.trail.instanceMatrix.array.subarray(0,16));let t=K.trail.geometry.attributes.position,i=0,s=0,r=-1;for(let f=0;f<t.count;f++){let d=t.getX(f),p=t.getZ(f),g=d*d+p*p;g>r&&(r=g,i=d,s=p)}let a=e[0]*i+e[8]*s,o=e[2]*i+e[10]*s,l=Math.hypot(a,o)||1,c=n[0],h=n[1],u=Math.hypot(h.x-c.x,h.z-c.z)||1;return a/l*((h.x-c.x)/u)+o/l*((h.z-c.z)/u)},get yaw(){return K.yaw},set yaw(n){mh&&(K.yaw=n)},get result(){return P.h?P.h.result:null},get save(){return JSON.parse(JSON.stringify(H))},get draws(){return K.renderer.info.render.calls},get triangles(){return K.renderer.info.render.triangles},get programs(){return K.renderer.info.programs?K.renderer.info.programs.length:0},get quality(){return{scale:K.renderScale,shadows:K.shadows,pixelRatio:K.renderer.getPixelRatio()}},cpu(){let n={updateMs:ci.update/Math.max(1,ci.n),drawMs:ci.draw/Math.max(1,ci.n),frames:ci.n};return ci.update=ci.draw=ci.n=0,n}};function lS(){te("fps").hidden=!H.settings.fps,de.setVolume(H.settings.volume),de.setMusic(H.settings.music!==!1),Kr(),Fm(),te("load-fill").style.width="60%";let n=new pa({seed:1,color:H.color,hat:H.hat});K.setCrew(n.chars),K.setGuards(n.guards),K.setHeist(n),n.alertT=5,K.camMode="chase",K.draw(n,.016,{marks:$i.concat(fi,[Dn,ut]),trail:[{x:ut.x,z:ut.z},{x:ut.x+6,z:ut.z}]}),K.setShadows(!1),K.warm(),K.setShadows(!0),K.warm(),K.camMode="orbit",K.camSnap=!0,te("load-fill").style.width="100%",Ad(),requestAnimationFrame(Om)}lS();
/*! For license information please see game.js.LEGAL.txt */
