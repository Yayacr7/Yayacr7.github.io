var fm=Object.defineProperty;var pm=(n,e,t)=>e in n?fm(n,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):n[e]=t;var _e=(n,e,t)=>pm(n,typeof e!="symbol"?e+"":e,t);var mm=["http://localhost:4590","http://localhost:4591","http://127.0.0.1:4590","http://127.0.0.1:4591"],xm={numericBounds:{fps:[0,1e3],heap_mb:[0,65536],sample_rate:[1e-6,1]},keys:["level","mode","difficulty","score","duration_ms","result","step","board","fps","heap_mb","sample_rate"],bytesMax:1024,stringCharsMax:120,digitRunMin:9},gm={boardKeyCharsMax:48,boardLabelCharsMax:60,boardColumnsMax:8,boardColumnKeyCharsMax:32,boardColumnLabelCharsMax:24,boardVariantsMax:3,boardVariantValuesMax:12,boardVariantCombosMax:48,boardRunsPerPlayerMax:100},bd={keys:{label:"string",mode:"string",level:"string",character:"string",duration_ms:"number",accuracy:"number",combo:"number"},maxStringLength:24,maxBytes:384,digitRunMin:9,reservedLabels:["Before OpenGame"]},ym=["Before OpenGame"],vm=["https://opengame.io","https://admin.opengame.io"],bm={sampleRate:.1,sampleWindowMs:5e3,sampleIntervalMs:6e4,samplesPerSessionMax:20,errorsPerSessionMax:20,errorIntervalMs:1e3};async function oh(n,e,t){let i=n.body?.getReader();if(!i)throw new Error("invalid_response");let s=()=>{i.cancel().catch(()=>{})};t.addEventListener("abort",s,{once:!0});let r=new TextDecoder,a=0,o="";try{if(t.aborted)throw new Error("timeout");for(;;){let{value:l,done:c}=await i.read();if(t.aborted)throw new Error("timeout");if(c)break;if(a+=l.byteLength,a>e)throw new Error("response_too_large");o+=r.decode(l,{stream:!0})}return JSON.parse(o+r.decode())}finally{t.removeEventListener("abort",s),s(),i.releaseLock()}}function Wr(n){n.body?.cancel().catch(()=>{})}var _m=class{constructor(n,e=()=>{}){_e(this,"session");_e(this,"note");this.session=n,this.note=e}validId(n){return typeof n=="string"&&n.length<=48&&/^[a-z0-9][a-z0-9_-]*$/.test(n)}async request(n){let e=this.session();if(e.disposed)return{ok:!1,error:"disposed"};if(e.preview)return{ok:!1,error:"unavailable_in_preview"};if(!e.token)return{ok:!1,error:"unavailable"};let t=()=>{let i=this.session();return i.disposed?{ok:!1,error:"disposed"}:i.generation!==e.generation||i.token!==e.token?{ok:!1,error:"session_changed"}:null};try{let i=AbortSignal.timeout(1e4),s=await fetch(new URL("/v1/achievements","https://api.opengame.gg"),{method:n===void 0?"GET":"POST",credentials:"omit",cache:"no-store",redirect:"error",referrerPolicy:"no-referrer",signal:i,headers:{Authorization:`Bearer ${e.token}`,...n?{"Content-Type":"application/json"}:{}},...n?{body:JSON.stringify({achievement:n})}:{}}),r=t();if(r||!s.ok||s.status===202)return Wr(s),r??{ok:!1,error:s.status===400?"invalid_achievement":"achievement_unavailable"};let a;try{a=await oh(s,131072,i)}catch{return t()??{ok:!1,error:i.aborted?"network":"invalid_response"}}let o=a,l=n===void 0?Array.isArray(a)&&a.every(c=>c&&typeof c=="object"&&this.validId(c.achievementId)&&typeof c.title=="string"&&typeof c.description=="string"&&typeof c.unlocked=="boolean"&&(c.unlocked?typeof c.unlockedAt=="string":c.unlockedAt===null)&&c.source==="game_reported"):o&&typeof o=="object"&&o.achievementId===n&&o.unlocked===!0&&typeof o.firstUnlock=="boolean"&&typeof o.unlockedAt=="string"&&o.source==="game_reported";return t()??(l?{ok:!0,value:a}:{ok:!1,error:"invalid_response"})}catch{return t()??{ok:!1,error:"network"}}}unlock(n){return this.note("achievement_unlock"),this.validId(n)?this.request(n):Promise.resolve({ok:!1,error:"invalid_achievement"})}list(){return this.note("achievement_list"),this.request()}};function Mm(n,e,t,i){let s=!1,r=0,a,o=0,l=0,c=-1/0,h=[],u=Math.random()<e.sampleRate,f=()=>{for(;h.length&&i("runtime_error",h[0]);)h.shift()},d=g=>{let x=Date.now();if(s||l>=e.errorsPerSessionMax||x-c<e.errorIntervalMs)return;l++,c=x;let m=g.type==="unhandledrejection",y;try{y=(m?g.reason:g.error)?.name}catch{}let b={TypeError:"type_error",RangeError:"range_error",ReferenceError:"reference_error",SyntaxError:"syntax_error",SecurityError:"security_error",NetworkError:"network_error",Error:"error"};h.push({result:typeof y=="string"&&Object.hasOwn(b,y)?b[y]:"unknown",step:m?"rejection":g.target&&g.target!==n?"resource":"exception"}),f()},p=()=>{if(f(),!u||s||r||o>=e.samplesPerSessionMax||!t()||!n.requestAnimationFrame)return;let g,x=0,m=y=>{if(r=0,s||!t())return;g===void 0?g=y:x++;let b=y-g;if(b<e.sampleWindowMs){r=n.requestAnimationFrame(m);return}let S={fps:x*1e3/b,sample_rate:e.sampleRate},M=n.performance.memory?.usedJSHeapSize;typeof M=="number"&&Number.isFinite(M)&&M>=0&&(S.heap_mb=M/(1024*1024)),i("runtime_performance",S)&&o++};r=n.requestAnimationFrame(m)};return n.addEventListener("error",d,!0),n.addEventListener("unhandledrejection",d),{reset(){r&&n.cancelAnimationFrame(r),r=0,h.length=0},resume(){if(f(),!t()){r&&n.cancelAnimationFrame(r),r=0,clearInterval(a),a=void 0;return}u&&!s&&(p(),a||(a=setInterval(p,e.sampleIntervalMs)))},stop(){s=!0,clearInterval(a),r&&n.cancelAnimationFrame(r),h.length=0,n.removeEventListener("error",d,!0),n.removeEventListener("unhandledrejection",d)}}}var nh=Symbol.for("opengame.sdk"),ih=globalThis;function Dd(){if(!Object.hasOwn(ih,nh))return;let n=ih[nh];if(n&&Object.hasOwn(n,"major")&&n.major===0&&Object.hasOwn(n,"capabilities"))return n.capabilities}function Sm(n){let e=Dd();return e&&Object.hasOwn(e,n)?e[n]:void 0}function wm(n,e,t=!1){return ih[nh]=Object.freeze({major:0,capabilities:Object.freeze({...t?{}:Dd(),[n]:e})}),e}function Tm(n,e,t=[]){if(typeof n!="string"||!n||n.length>e||/[\s\\\u0000-\u001f\u007f]/u.test(n)||!/^https:\/\//i.test(n))return null;let i=n.slice(8).split(/[/?#]/u)[0];if(!i||/[%@]/u.test(i)||!/^[\x21-\x7e]+$/u.test(i))return null;try{let s=new URL(n);return i.toLowerCase()!==s.host.toLowerCase()||s.protocol!=="https:"||s.username||s.password||!s.hostname||t.includes(s.origin)?null:s.href.length<=e?s.href:null}catch{return null}}function sh(n){let e=Array.isArray(n)?n[0]:n;if(typeof e!="string")return null;if(/^[\w-]{22}$/.test(e))return e;let t=e.toUpperCase().replace(/[^A-Z0-9]/g,"");return/^[A-Z0-9]{4,12}$/.test(t)?t:null}function Em(n,e){if(typeof n!="string"||sh(e)!==e)return null;try{let t=new URL(n);return t.searchParams.set("join",e),t.hash="",t.href}catch{return null}}var Am=/^[a-z]{1,16}(\.[a-z]{1,16}){2}(\.[a-z]{1,16}(\.(male|female)(\.[a-z]{1,16}){0,4})?)?$/;function Cm(n){return typeof n!="string"?null:Am.exec(n)?.[0]===n?n:null}var Rm=/^c[1-9]\d*(?:\.[a-z]{1,16}(?:-[a-z]{1,16})*){5,}$/;function Pm(n){return typeof n=="string"&&n.length<=256&&Rm.test(n)?n:null}function Nd(n,e){let t={};if(!n||typeof n!="object")return t;let i=new RegExp(`\\p{Nd}{${e.digitRunMin},}`,"u"),s=r=>r.split(/\s+/u).some(a=>a.split("@").some((o,l,c)=>{let h=o.indexOf(".",1);return l>0&&c[l-1].length>0&&h>0&&h<o.length-1}));for(let r of e.keys){if(!Object.hasOwn(n,r))continue;let a=n[r],o=e.numericBounds?.[r];if(o&&(typeof a!="number"||!Number.isFinite(a)||a<o[0]||a>o[1]))continue;if(typeof a=="number"){if(!Number.isFinite(a)||Math.abs(a)>=10**(e.digitRunMin-1))continue}else if(typeof a=="string"){if(a.length>e.bytesMax)continue;let c=a.normalize("NFKC");if(c.length>e.bytesMax||s(c)||i.test(c))continue;a=a.slice(0,e.stringCharsMax)}else if(typeof a!="boolean")continue;let l={...t,[r]:a};new TextEncoder().encode(JSON.stringify(l)).byteLength>e.bytesMax||(t[r]=a)}return t}var Im={\u0430:"a",\u0251:"a",\u0435:"e",\u03B5:"e",\u0456:"i",\u03B9:"i",\u0131:"i","\u04CF":"l",\u0261:"g",\u043E:"o",\u03BF:"o",\u0440:"p",\u03C1:"p",\u0441:"c",\u03F2:"c",\u0455:"s",\u0442:"t",\u03C4:"t",\u0443:"y",\u0445:"x",\u03C7:"x",\u03BA:"k",\u043F:"n"},_d={0:"o",1:"i",3:"e",4:"a",5:"s",7:"t","@":"a",$:"s"};function Lm(n){let e=n.normalize("NFKC").toLowerCase().normalize("NFD").replace(/[\p{M}\p{Cf}]/gu,"").replace(/./gu,i=>Im[i]??i),t=e.replace(/[013457@$]/g,i=>_d[i]);return e.includes("1")?[t,e.replace(/[013457@$]/g,i=>i==="1"?"l":_d[i])]:[t]}function Md(n,e){if(n==null)return{ok:!0,meta:{}};if(typeof n!="object"||Array.isArray(n))return{ok:!1,reason:"meta must be an object"};let t={};for(let[i,s]of Object.entries(n)){let r=Object.hasOwn(e.keys,i)?e.keys[i]:void 0;if(r===void 0)return{ok:!1,reason:`meta key not allowed: ${i}`};if(typeof s!==r)return{ok:!1,reason:`meta.${i} must be a ${r}`};if(r==="string"){if(s.length>e.maxStringLength)return{ok:!1,reason:`meta.${i} is longer than ${e.maxStringLength}`};let a=Nd({[i]:s},{keys:[i],bytesMax:e.maxBytes,stringCharsMax:e.maxStringLength,digitRunMin:e.digitRunMin});if(!Object.hasOwn(a,i))return{ok:!1,reason:`meta.${i} contains a private contact value`}}else if(r==="number"&&!Number.isFinite(s))return{ok:!1,reason:`meta.${i} must be finite`};t[i]=s}return new TextEncoder().encode(JSON.stringify(t)).byteLength>e.maxBytes?{ok:!1,reason:`meta is larger than ${e.maxBytes} bytes`}:{ok:!0,meta:t}}function km(n,e,t){if(!Number.isFinite(n))return{state:"rejected",stored:0};let i=e.plausible_max,s=e.plausible_min;return i!==null&&n>i?{state:n>i*t?"rejected":"clamped",stored:i}:s!==null&&n<s?{state:n*t<s?"rejected":"clamped",stored:s}:{state:"ok",stored:n}}function Dm(n,e){if(typeof n!="string"||!Array.isArray(e)||e.length===0)return!1;let t=s=>Lm(s).map(r=>r.replace(/[^\p{L}\p{N}]/gu,"")),i=new Set(t(n));return e.some(s=>typeof s=="string"&&t(s).some(r=>i.has(r)))}var Xr=Object.freeze(["number","integer","duration_ms","duration_s","percent","distance_m"]),Nm=Object.freeze(["best","runs","career"]),Sd=Object.freeze(["sum","count","max","min"]),wd=Object.freeze(["count","sum","max","min","avg","ratio"]),Td=Object.freeze(["eq","lt","lte","gt","gte"]),$r="score",Um=new Set([$r,"rank","player","name","all"]),qr=/^[a-z][a-z0-9_]*$/,Fm=/^[a-z0-9][a-z0-9_-]*$/,ki=n=>!!(n&&typeof n=="object"&&!Array.isArray(n)),Cn=n=>typeof n=="number"&&Number.isFinite(n),Yr=(n,e)=>typeof n=="string"&&n.trim().length>0&&[...n.trim()].length<=e,Ue=n=>({ok:!1,reason:n});function Om(n,e){if(!ki(n))return Ue("A leaderboard must be an object.");let t=new Set(["key","label","order","min","max","scoreLabel","format","keep","runsPerPlayer","columns","variants","from","scoreAgg"]);for(let l of Object.keys(n))if(!t.has(l))return Ue(`Unknown leaderboard field: ${l.slice(0,32)}.`);if(typeof n.key!="string"||!qr.test(n.key)||n.key.length>e.boardKeyCharsMax)return Ue("Use a lowercase board key.");if(n.order!=="asc"&&n.order!=="desc")return Ue(`${n.key}: order must be asc or desc.`);if(n.label!==void 0&&!Yr(n.label,e.boardLabelCharsMax))return Ue(`${n.key}: label is empty or too long.`);let i=Ud(n,n.key);if(i)return Ue(i);if(n.scoreLabel!==void 0&&!Yr(n.scoreLabel,e.boardColumnLabelCharsMax))return Ue(`${n.key}: scoreLabel is empty or too long.`);if(n.format!==void 0&&!Xr.includes(n.format))return Ue(`${n.key}: format must be one of ${Xr.join(", ")}.`);if(n.keep!==void 0&&!Nm.includes(n.keep))return Ue(`${n.key}: keep must be best, runs or career.`);let s=n.keep??"best",r=s==="career";if(r!==(n.from!==void 0)||r!==(n.scoreAgg!==void 0))return Ue(`${n.key}: a career board names the board it is fed from and its scoreAgg, and only a career board does.`);if(r){if(typeof n.from!="string"||!qr.test(n.from)||n.from.length>e.boardKeyCharsMax||n.from===n.key)return Ue(`${n.key}: from names another board of this game by its key.`);if(!Sd.includes(n.scoreAgg))return Ue(`${n.key}: scoreAgg must be one of ${Sd.join(", ")}.`);if(n.min!==void 0||n.max!==void 0)return Ue(`${n.key}: a career board has no bounds of its own; its source board's bounds hold every run it counts.`)}if(s==="runs"!=(n.runsPerPlayer!==void 0)||n.runsPerPlayer!==void 0&&(!Number.isSafeInteger(n.runsPerPlayer)||n.runsPerPlayer<1||n.runsPerPlayer>e.boardRunsPerPlayerMax))return Ue(`${n.key}: a board that keeps runs sets runsPerPlayer, a whole number from 1 to ${e.boardRunsPerPlayerMax}, and only such a board sets it.`);let a=[];if(n.columns!==void 0){if(!Array.isArray(n.columns)||n.columns.length>e.boardColumnsMax)return Ue(`${n.key}: at most ${e.boardColumnsMax} columns.`);for(let l of n.columns){let c=zm(l,e,n.key,r);if(!c.ok)return c;if(a.some(u=>u.key===c.column.key))return Ue(`${n.key}: column ${c.column.key} is declared twice.`);let h=c.column.agg==="ratio"?c.column:null;if(h&&h.of.some(u=>!a.some(f=>f.key===u&&f.agg!=="ratio")))return Ue(`${n.key}.${h.key}: a ratio divides two columns declared before it.`);if(h?.requires&&!a.some(u=>u.key===h.requires.column&&u.agg!=="ratio"))return Ue(`${n.key}.${h.key}: requires names a column declared before it.`);a.push(c.column)}}if(r){let l=2;for(let c of a)l+=c.agg==="avg"?3*c.key.length+8+90:c.key.length+30;if(l>1024)return Ue(`${n.key}: its columns could outgrow a row's 1024 bytes of stats; use fewer columns, shorter keys or fewer averages.`)}let o=[];if(n.variants!==void 0){if(!Array.isArray(n.variants)||n.variants.length>e.boardVariantsMax)return Ue(`${n.key}: at most ${e.boardVariantsMax} variants.`);let l=1;for(let c of n.variants){let h=Hm(c,e,n.key);if(!h.ok)return h;if(o.some(u=>u.key===h.variant.key))return Ue(`${n.key}: variant ${h.variant.key} is declared twice.`);o.push(h.variant),l*=h.variant.values.length+1}if(l>e.boardVariantCombosMax)return Ue(`${n.key}: its variants make ${l} combinations, more than ${e.boardVariantCombosMax}.`)}return{ok:!0,shape:Object.freeze({key:n.key,label:n.label?.trim()??null,order:n.order,min:Cn(n.min)?n.min:null,max:Cn(n.max)?n.max:null,scoreLabel:n.scoreLabel?.trim()??null,format:n.format??"number",keep:s,runsPerPlayer:s==="runs"?n.runsPerPlayer:1,columns:Object.freeze(a),variants:Object.freeze(o),...r?{from:n.from,scoreAgg:n.scoreAgg}:{}})}}var Ed=n=>n==null||Cn(n)&&(n===0||Math.abs(n)>=1e-300&&Math.abs(n)<=1e300);function Ud(n,e){return Ed(n.min)?Ed(n.max)?Cn(n.min)&&Cn(n.max)&&n.min>n.max?`${e}: min is greater than max.`:null:`${e}: max must be a number between -1e300 and 1e300.`:`${e}: min must be a number between -1e300 and 1e300.`}function zm(n,e,t,i=!1){if(!ki(n))return Ue(`${t}: a column must be an object.`);let s=["key","label","format","order","sortable","min","max","decimals",...i?["agg","of","where","scale","requires"]:[]];for(let l of Object.keys(n))if(!s.includes(l))return Ue(`${t}: unknown column field ${l.slice(0,32)}${i?"":" (agg, of and where belong to career boards)"}.`);if(typeof n.key!="string"||!qr.test(n.key)||n.key.length>e.boardColumnKeyCharsMax)return Ue(`${t}: use a lowercase column key.`);if(Um.has(n.key))return Ue(`${t}: ${n.key} is reserved; pick another column key.`);if(!Yr(n.label,e.boardColumnLabelCharsMax))return Ue(`${t}.${n.key}: label is empty or too long.`);if(n.format!==void 0&&!Xr.includes(n.format))return Ue(`${t}.${n.key}: format must be one of ${Xr.join(", ")}.`);if(n.order!==void 0&&n.order!=="asc"&&n.order!=="desc")return Ue(`${t}.${n.key}: order must be asc or desc.`);if(n.sortable!==void 0&&typeof n.sortable!="boolean")return Ue(`${t}.${n.key}: sortable must be true or false.`);let r=Ud(n,`${t}.${n.key}`);if(r)return Ue(r);let a={key:n.key,label:n.label.trim(),format:n.format??"number",order:n.order??"desc",sortable:n.sortable??!0,min:Cn(n.min)?n.min:null,max:Cn(n.max)?n.max:null};if(n.decimals!==void 0&&(!Number.isSafeInteger(n.decimals)||n.decimals<0||n.decimals>4))return Ue(`${t}.${n.key}: decimals is a whole number from 0 to 4.`);if(n.decimals!==void 0&&(a.decimals=n.decimals),!i)return{ok:!0,column:Object.freeze(a)};a.decimals===void 0&&(n.agg==="avg"||n.agg==="ratio")&&(a.decimals=1);let o=Bm(n,`${t}.${n.key}`);return o.ok?n.min!==void 0||n.max!==void 0?Ue(`${t}.${n.key}: a career column has no bounds; the runs it counts were held to the source board's.`):{ok:!0,column:Object.freeze({...a,...o.agg})}:o}function Bm(n,e){if(!wd.includes(n.agg))return Ue(`${e}: agg must be one of ${wd.join(", ")}.`);let t=s=>s===$r||typeof s=="string"&&qr.test(s)&&s.length<=32;if(n.agg==="ratio"){if(!Array.isArray(n.of)||n.of.length!==2||!n.of.every(t)||n.of[0]===n.of[1])return Ue(`${e}: a ratio's of is two column keys, [numerator, denominator].`);if(n.where!==void 0)return Ue(`${e}: a ratio has no where.`);if(n.scale!==void 0&&(!Cn(n.scale)||n.scale<=0||n.scale>1e6))return Ue(`${e}: scale is a positive number, such as 100 for a percentage.`);let s=null;if(n.requires!==void 0){if(!ki(n.requires)||Object.keys(n.requires).some(r=>r!=="column"&&r!=="atLeast")||!t(n.requires.column)||!Cn(n.requires.atLeast)||n.requires.atLeast<0)return Ue(`${e}: requires is { column, atLeast }, such as { "column": "matches", "atLeast": 5 }.`);s={column:n.requires.column,atLeast:n.requires.atLeast}}return{ok:!0,agg:{agg:"ratio",of:[...n.of],scale:n.scale??1,requires:s}}}if(n.scale!==void 0||n.requires!==void 0)return Ue(`${e}: scale and requires belong to a ratio.`);if(n.agg==="count"?n.of!==void 0&&!t(n.of):!t(n.of))return Ue(`${e}: of names what is aggregated, score or a column of the source board${n.agg==="count"?" (a count may leave it out)":""}.`);let i=null;if(n.where!==void 0){if(!ki(n.where)||Object.keys(n.where).some(s=>!["of","op","value"].includes(s))||!t(n.where.of)||!Td.includes(n.where.op)||!Cn(n.where.value))return Ue(`${e}: where is { of, op, value }, op one of ${Td.join(", ")}, such as { "of": "placement", "op": "eq", "value": 1 }.`);i={of:n.where.of,op:n.where.op,value:n.where.value}}return{ok:!0,agg:{agg:n.agg,of:n.of??null,where:i}}}function Vm(n){for(let e of n.filter(t=>t.keep==="career")){let t=n.find(s=>s.key===e.from);if(!t)return`${e.key}: it is fed from ${e.from}, which this game does not declare.`;if(t.keep==="career")return`${e.key}: a career board is fed by a board of runs or bests, not by ${e.from}, another career board.`;let i=new Set([$r,...t.columns.map(s=>s.key)]);for(let s of e.columns){let r=(s.agg==="ratio"?[]:[s.of,s.where?.of].filter(Boolean)).find(a=>!i.has(a));if(r)return`${e.key}.${s.key}: ${r} is not ${e.from}'s score or one of its columns.`}for(let s of e.variants){let r=t.variants.find(a=>a.key===s.key);if(!r||s.values.some(a=>!r.values.some(o=>o.key===a.key)))return`${e.key}: variant ${s.key} must be one of ${e.from}'s, with values it has.`}}return null}function Hm(n,e,t){if(!ki(n))return Ue(`${t}: a variant must be an object.`);for(let s of Object.keys(n))if(!["key","label","values"].includes(s))return Ue(`${t}: unknown variant field ${s.slice(0,32)}.`);if(typeof n.key!="string"||!qr.test(n.key)||n.key.length>e.boardColumnKeyCharsMax)return Ue(`${t}: use a lowercase variant key.`);if(!Yr(n.label,e.boardColumnLabelCharsMax))return Ue(`${t}.${n.key}: label is empty or too long.`);if(!Array.isArray(n.values)||n.values.length<1||n.values.length>e.boardVariantValuesMax)return Ue(`${t}.${n.key}: declare from 1 to ${e.boardVariantValuesMax} values.`);let i=[];for(let s of n.values){if(!ki(s)||Object.keys(s).some(r=>r!=="key"&&r!=="label")||typeof s.key!="string"||!Fm.test(s.key)||s.key.length>e.boardColumnKeyCharsMax||s.key==="all"||!Yr(s.label,e.boardColumnLabelCharsMax))return Ue(`${t}.${n.key}: each value needs a lowercase key (not "all") and a label.`);if(i.some(r=>r.key===s.key))return Ue(`${t}.${n.key}: value ${s.key} is declared twice.`);i.push(Object.freeze({key:s.key,label:s.label.trim()}))}return{ok:!0,variant:Object.freeze({key:n.key,label:n.label.trim(),values:Object.freeze(i)})}}function Ad(n,e){if(n==null)return{ok:!0,tags:{}};if(!ki(n))return Ue("tags must be an object");let t={};for(let[i,s]of Object.entries(n)){let r=e.find(a=>a.key===i);if(!r)return Ue(`tags.${i.slice(0,32)} is not a variant of this board`);if(typeof s!="string"||!r.values.some(a=>a.key===s))return Ue(`tags.${i} must be one of ${r.values.map(a=>a.key).join(", ")}`);t[i]=s}return{ok:!0,tags:t}}function Gm(n,e,t){if(n==null)return{ok:!0,stats:{},ignored:[],state:"ok"};if(!ki(n))return Ue("stats must be an object");let i={},s=[],r="ok";for(let[a,o]of Object.entries(n)){let l=e.find(h=>h.key===a);if(!l){s.length<8&&s.push(`stats.${a.slice(0,24)}`);continue}if(!Wm(o))return Ue(`stats.${a} must be a finite number from -1e15 to 1e15, and 0 or at least 1e-6 from it`);let c=Xm(o,l.min,l.max,t.clampTolerance);i[a]=c.stored,r=Fd(r,c.state)}return new TextEncoder().encode(JSON.stringify(i)).byteLength>t.statsBytesMax?Ue(`stats is larger than ${t.statsBytesMax} bytes`):{ok:!0,stats:i,ignored:s,state:r}}var Wm=n=>Cn(n)&&Math.abs(n)<=1e15&&(n===0||Math.abs(n)>=1e-6);function Xm(n,e,t,i){return Cn(n)?t!==null&&n>t?{state:n>t*i?"rejected":"clamped",stored:t}:e!==null&&n<e?{state:n*i<e?"rejected":"clamped",stored:e}:{state:"ok",stored:n}:{state:"rejected",stored:0}}var Cd={ok:0,clamped:1,rejected:2};function Fd(n,e){return Cd[e]>Cd[n]?e:n}function $m(n,e){if(n==null||n===""||n===$r)return{key:$r,order:e.order};let t=e.columns.find(i=>i.key===n&&i.sortable);return t?{key:t.key,order:t.order}:null}function Rd(n){return Object.keys(n??{}).sort().map(e=>`${e}:${n[e]}`).join(",")}var ke=(n,e)=>({ok:!1,error:n,reason:e}),Wt=n=>!!(n&&typeof n=="object"&&!Array.isArray(n)),ks=n=>typeof n=="number"&&Number.isFinite(n);function Hr(n,e){return n==null?Object.freeze({}):!Wt(n)||!Object.values(n).every(e)?null:Object.freeze({...n})}var un=n=>typeof n=="string",Pd=/^[a-z][a-z0-9_]*$/,qm=/^[a-z0-9][a-z0-9_-]*$/,Ym=({key:n,order:e,min:t,max:i,runsPerPlayer:s,columns:r,...a})=>Object.freeze({...a,columns:Object.freeze(r.map(({min:o,max:l,...c})=>Object.freeze(c)))}),Zm=class{constructor(n,e,t=()=>{}){_e(this,"context");_e(this,"initialize");_e(this,"note");_e(this,"generation",0);_e(this,"cancellation","session_changed");_e(this,"suppliedManifest");_e(this,"rawManifest",null);_e(this,"manifest",null);_e(this,"requests",new Set);this.context=n,this.initialize=e,this.note=t}isHostedOrigin(n=this.context().win?.location.hostname){let e=new URL("https://api.opengame.gg").hostname.replace(/^api\./,"");return n===e||!!n?.endsWith(`.${e}`)}configure(n){this.suppliedManifest=n}cancel(n){this.generation++,this.cancellation=n;for(let e of this.requests)e.abort(n)}board(n){return Object.freeze({submit:(e,t)=>this.submit(n,{value:e,meta:t}),submitRun:e=>Wt(e)?this.submit(n,e):Promise.resolve(ke("invalid_score","Pass a run object with a finite value.")),top:e=>this.read(n,"top",e),me:async e=>{let t=await this.read(n,"me",e);return t.ok?{ok:!0,value:t.value.entries[0]??null}:t},around:e=>this.read(n,"around",e)})}async stats(){this.note("player_stats"),await this.initialize();let n=this.context(),e=this.generation;if(n.disposed||!n.win||!n.enabled)return ke("unavailable",n.disposed?"disposed":"leaderboards_unavailable");if(!n.local&&!n.token)return ke("unavailable","session_unavailable");let t=(o,l,c,h)=>Object.freeze({board:o,label:typeof l=="string"?l:null,keep:c==="runs"||c==="career"?c:"best",entry:h}),i=o=>o&&Object.freeze({score:o.score,stats:o.stats,tags:o.tags,meta:o.meta,createdAt:o.createdAt,imported:o.imported});if(n.local){let o=await this.definitions();if(!o.ok)return o;try{let l=[...o.value].sort((c,h)=>c.key<h.key?-1:1).map(c=>{let h=c.keep==="career"?null:this.stored(c);return t(c.key,c.label,c.keep,i(h?.state==="ok"?h.entry:null))});return{ok:!0,value:Object.freeze({boards:Object.freeze(l),preview:!1,source:"game_reported"})}}catch{return ke("unavailable","local_storage_unavailable")}}if(!this.host(n))return ke("unavailable","unsupported_game_origin");let s=await this.json(new URL("/v1/player/stats","https://api.opengame.gg"),{headers:{Authorization:`Bearer ${n.token}`},cache:"no-store"},131072,e);if(!s.ok)return s;if(this.context().disposed||e!==this.generation||!this.context().enabled)return ke("unavailable","session_changed");let r=s.value;if(!Wt(r)||r.source!=="game_reported"||!!r.preview!==n.preview||!Array.isArray(r.boards))return ke("unavailable","invalid_response");let a=[];for(let o of r.boards){if(!Wt(o)||typeof o.board!="string")return ke("unavailable","invalid_response");let l=o.entry===null?null:this.entry(Wt(o.entry)?{...o.entry,rank:1,player_name:null}:null);if(o.entry!==null&&!l)return ke("unavailable","invalid_response");a.push(t(o.board,o.label,o.keep,i(l)))}return{ok:!0,value:Object.freeze({boards:Object.freeze(a),preview:n.preview,source:"game_reported"})}}validKey(n){return typeof n=="string"&&n.length<=48&&/^[a-z][a-z0-9_]*$/.test(n)}async state(n){if(!this.validKey(n))return ke("invalid_board","Use a board key declared in opengame.json.");await this.initialize();let e=this.context();return e.disposed||!e.win||!e.enabled?ke("unavailable",e.disposed?"disposed":"leaderboards_unavailable"):!e.local&&!e.token?ke("unavailable","session_unavailable"):{ok:!0,value:{...e,generation:this.generation}}}host(n){let e=new URL("https://api.opengame.gg").hostname.replace(/^api\./,""),t=n.win.location.hostname;if(!t.endsWith(`.${e}`))return null;let i=t.slice(0,-(e.length+1));return/^[a-z0-9][a-z0-9-]*$/.test(i)?i:null}async json(n,e,t,i=this.generation){if(i!==this.generation||this.context().disposed)return ke("unavailable",this.cancellation);let s=new AbortController;this.requests.add(s);let r=setTimeout(()=>s.abort("timeout"),5e3);try{let a=await fetch(n,{...e,credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",signal:s.signal});if(s.signal.aborted)throw new Error("cancelled");return a.ok?Number(a.headers.get("content-length"))>t||!a.body?(Wr(a),ke("unavailable","invalid_response")):{ok:!0,value:await oh(a,t,s.signal)}:(Wr(a),a.status===404?ke("board_unavailable","board_not_found"):a.status===401||a.status===403?ke("unavailable","session_rejected"):a.status===429?ke("rate_limited","Try again after the rate-limit window."):ke(a.status>=500?"unavailable":"invalid_request",`http_${a.status}`))}catch(a){return ke("unavailable",s.signal.aborted?String(s.signal.reason):a?.message==="response_too_large"?"response_too_large":"network_or_invalid_response")}finally{clearTimeout(r),this.requests.delete(s)}}manifestInput(){return this.rawManifest?this.rawManifest:(this.rawManifest=(async()=>{if(this.suppliedManifest!==void 0)return{ok:!0,value:this.suppliedManifest};let n=this.context().win;if(!n)return ke("unavailable","local_manifest_unavailable");let e=await this.json(new URL("./opengame.json",n.location.href),{cache:"no-store"},65536);return e.ok?e:ke("unavailable","local_manifest_unavailable")})(),this.rawManifest.then(n=>{n.ok||(this.rawManifest=null)}),this.rawManifest)}async definitions(){if(this.manifest)return this.manifest;this.manifest=(async()=>{let e=await this.manifestInput();if(!e.ok)return e;let t=e.value;if(!Wt(t)||t.leaderboards!==void 0&&!Array.isArray(t.leaderboards))return ke("invalid_manifest","Invalid leaderboard declarations.");let i=t.leaderboards??[];if(i.length>25)return ke("invalid_manifest","Too many leaderboard declarations.");let s=[];for(let a of i){let o=Om(a,gm);if(!o.ok)return ke("invalid_manifest",o.reason);if(s.some(l=>l.key===o.shape.key))return ke("invalid_manifest",`${o.shape.key} is declared twice.`);s.push(o.shape)}let r=Vm(s);return r?ke("invalid_manifest",r):{ok:!0,value:s}})();let n=await this.manifest;return n.ok||(this.manifest=null),n}async localBoard(n){let e=await this.definitions();if(!e.ok)return e;let t=e.value.find(i=>i.key===n);return t?{ok:!0,value:t}:ke("board_unavailable","Declare this board in opengame.json.")}storageKey(n){return`og:dev:leaderboard:v1:${new URL("./opengame.json",this.context().win.location.href).pathname}:${n}`}definition(n){let{label:e,scoreLabel:t,format:i,...s}=n;return JSON.stringify(s)}stored(n){let e=this.context().win.localStorage.getItem(this.storageKey(n.key));if(!e)return null;if(e.length>131072)throw new Error("invalid local score");let t=JSON.parse(e);if(!Wt(t)||typeof t.definition!="string")throw new Error("invalid local score");if(t.definition!==this.definition(n))return null;if(!Wt(t.entry)||t.state!=="ok"&&t.state!=="clamped"&&t.state!=="rejected")throw new Error("invalid local score");let i=this.entry(t.entry,!0);if(!i)throw new Error("invalid local score");return{entry:i,state:t.state}}entry(n,e=!1){if(!Wt(n)||!ks(n.score)||!Number.isSafeInteger(n.rank)||Number(n.rank)<1||!(n.player_name===null||typeof n.player_name=="string")||typeof n.created_at!="string"||!Number.isFinite(Date.parse(n.created_at)))return null;let t=Md(n.meta,bd),i=Hr(n.stats,ks),s=Hr(n.tags,un);return!t.ok||!i||!s?null:Object.freeze({name:n.player_name,score:n.score,stats:i,tags:s,meta:t.meta,createdAt:n.created_at,rank:Number(n.rank),isMe:e||n.is_me===!0,imported:n.imported===!0})}shape(n){if(n==null)return null;if(!Wt(n)||!["best","runs","career"].includes(n.keep)||!Array.isArray(n.columns)||!Array.isArray(n.variants))return!1;let e=r=>typeof r=="string"?r:null,t=r=>Xr.includes(r)?r:"number",i=n.columns.filter(Wt).filter(r=>un(r.key)&&un(r.label)).map(({agg:r,of:a,where:o,scale:l,requires:c,...h})=>Object.freeze({key:h.key,label:h.label,format:t(h.format),order:h.order==="asc"?"asc":"desc",sortable:h.sortable!==!1,...Number.isSafeInteger(h.decimals)&&h.decimals>=0&&h.decimals<=4?{decimals:h.decimals}:{},...un(r)?{agg:r,of:un(a)||Array.isArray(a)?a:null,...r==="ratio"?{scale:ks(l)?l:1,requires:Wt(c)?c:null}:{where:Wt(o)?o:null}}:{}})),s=n.variants.filter(Wt).filter(r=>un(r.key)&&un(r.label)&&Array.isArray(r.values)).map(r=>Object.freeze({key:r.key,label:r.label,values:Object.freeze(r.values.filter(Wt).filter(a=>un(a.key)&&un(a.label)).map(a=>Object.freeze({key:a.key,label:a.label})))}));return Object.freeze({label:e(n.label),scoreLabel:e(n.scoreLabel),format:t(n.format),keep:n.keep,...un(n.from)?{from:n.from}:{},...un(n.scoreAgg)?{scoreAgg:n.scoreAgg}:{},columns:Object.freeze(i),variants:Object.freeze(s)})}async read(n,e,t={}){this.note("score_read");let i=t.limit,s=t.offset??0,r=t.filter??{};if(i!==void 0&&(!Number.isSafeInteger(i)||i<1))return ke("invalid_limit","Use a positive integer limit.");if(!Number.isSafeInteger(s)||s<0||s>1e4||s&&e!=="top")return ke("invalid_query","offset is a whole number from 0 to 10000, on top() only.");if(t.sort!==void 0&&(typeof t.sort!="string"||!Pd.test(t.sort)))return ke("invalid_query","sort is score or a sortable column key.");if(!Wt(r)||Object.entries(r).some(([S,M])=>!Pd.test(S)||typeof M!="string"||!qm.test(M)))return ke("invalid_query",'filter names a variant key and one of its value keys, such as { mode: "solo" }.');let a=t.sort??"score",o=Rd(r),l=Math.min(i??50,100),c=await this.state(n);if(!c.ok)return c;let h=c.value;if(h.generation!==this.generation||this.context().disposed)return ke("unavailable",this.cancellation);if(h.local){let S=await this.localBoard(n);if(!S.ok)return S;if(this.context().disposed||!this.context().local)return ke("unavailable","session_changed");if(!$m(a,S.value))return ke("invalid_query",`${a} is not a sortable column of this board.`);let M=Ad(r,S.value.variants);if(!M.ok)return ke("invalid_query",M.reason);try{let v=this.stored(S.value),A=v?.state==="ok"&&Object.entries(r).every(([T,_])=>v.entry.tags[T]===_)?v.entry:null,P=s?null:A;return{ok:!0,value:{entries:P?[P]:[],order:S.value.order,preview:!1,source:"game_reported",total:A?1:0,offset:s,sort:a,filter:Object.freeze({...r}),shape:Ym(S.value)}}}catch{return ke("unavailable","local_storage_unavailable")}}let u=this.host(h);if(!u)return ke("unavailable","unsupported_game_origin");let f=new URL("/v1/scores","https://api.opengame.gg"),d=new URLSearchParams(h.preview?{board:n,view:e,limit:String(l)}:{board:n,host:u,view:e,limit:String(l)});s&&d.set("offset",String(s)),t.sort!==void 0&&d.set("sort",a),o&&d.set("filter",o),f.search=d.toString();let p=await this.json(f,{headers:{Authorization:`Bearer ${h.token}`},cache:e==="top"?"default":"no-store"},131072,h.generation);if(!p.ok)return p;if(this.context().disposed||h.generation!==this.generation||!this.context().enabled)return ke("unavailable","session_changed");let g=p.value,x=e==="top"?l:e==="me"?1:21;if(!Wt(g)||g.board!==n||g.source!=="game_reported"||g.direction!=="asc"&&g.direction!=="desc"||!!g.preview!==h.preview||!Array.isArray(g.entries)||g.entries.length>x)return ke("unavailable","invalid_response");let m=Hr(g.filter,un),y=this.shape(g.shape);if(!m||Rd(m)!==o||(g.sort??"score")!==a||(g.offset??0)!==s||y===!1||!(g.total===void 0||g.total===null||Number.isSafeInteger(g.total)&&Number(g.total)>=0))return ke("unavailable","invalid_response");let b=[];for(let S of g.entries){let M=this.entry(S);if(!M)return ke("unavailable","invalid_response");b.push(M)}return e!=="top"&&b.length&&b.filter(S=>S.isMe).length!==1?ke("unavailable","invalid_response"):{ok:!0,value:{entries:b,order:g.direction,preview:h.preview,source:"game_reported",total:typeof g.total=="number"?g.total:null,offset:s,sort:a,filter:m,shape:y}}}async submit(n,e){this.note("score_submit");let{value:t}=e;if(!ks(t))return ke("invalid_score","Use a finite number.");let i=Md(e.meta,bd);if(!i.ok)return ke("invalid_meta",i.reason);if(Dm(i.meta.label,ym))return ke("invalid_meta","meta.label is reserved for imported scores");if(!Hr(e.stats,ks))return ke("invalid_run","stats maps column keys to finite numbers.");if(!Hr(e.tags,un))return ke("invalid_run","tags maps variant keys to value keys.");let s=await this.state(n);if(!s.ok)return s;let r=s.value;if(r.generation!==this.generation||this.context().disposed)return ke("unavailable",this.cancellation);if(r.local){let l=await this.localBoard(n);if(!l.ok)return l;if(l.value.from)return ke("invalid_run",`${n} is a career board, fed by ${l.value.from}; submit runs there.`);let c=Gm(e.stats,l.value.columns,{clampTolerance:10,statsBytesMax:512});if(!c.ok)return ke("invalid_run",c.reason);let h=Ad(e.tags,l.value.variants);if(!h.ok)return ke("invalid_run",h.reason);let u=()=>{if(this.context().disposed||!this.context().local)return ke("unavailable","session_changed");let f=km(t,{plausible_min:l.value.min,plausible_max:l.value.max},10),d={stored:f.stored,state:Fd(f.state,c.state)},p=this.stored(l.value),g=p&&(l.value.order==="asc"?d.stored<p.entry.score:d.stored>p.entry.score),x=!p||d.state!=="rejected"&&(p.state==="rejected"||d.state==="ok"&&p.state!=="ok"||d.state===p.state&&!!g);return x&&this.context().win.localStorage.setItem(this.storageKey(n),JSON.stringify({definition:this.definition(l.value),state:d.state,entry:{player_name:"dev",score:d.stored,stats:c.stats,tags:h.tags,meta:i.meta,created_at:new Date().toISOString(),rank:1}})),{ok:!0,value:{state:d.state,score:d.stored,best:x,preview:!1,ignored:Object.freeze(c.ignored)}}};try{let f=r.win.navigator?.locks;if(!f)return u();let d=new AbortController;this.requests.add(d);let p=setTimeout(()=>d.abort("timeout"),5e3);try{return await f.request(this.storageKey(n),{signal:d.signal},u)}finally{clearTimeout(p),this.requests.delete(d)}}catch{return ke("unavailable","local_storage_unavailable")}}if(!this.host(r))return ke("unavailable","unsupported_game_origin");let a=await this.json(new URL("/v1/scores","https://api.opengame.gg"),{method:"POST",cache:"no-store",headers:{Authorization:`Bearer ${r.token}`,"Content-Type":"application/json"},body:JSON.stringify({board:n,value:t,meta:i.meta,stats:e.stats,tags:e.tags})},131072,r.generation);if(!a.ok)return a;if(this.context().disposed||r.generation!==this.generation||!this.context().enabled)return ke("unavailable","session_changed");let o=a.value;return!Wt(o)||o.ok!==!0||!ks(o.stored)||typeof o.best!="boolean"||o.state!=="ok"&&o.state!=="clamped"&&o.state!=="rejected"||!!o.preview!==r.preview?ke("unavailable","invalid_response"):{ok:!0,value:{score:o.stored,state:o.state,best:o.best,preview:r.preview,ignored:Object.freeze(Array.isArray(o.ignored)?o.ignored.filter(un):[])}}}},Od=vm,Km=new Set(["identity","leaderboards","analytics","external-links","avatar"]),Id=Object.freeze({id:null,handle:null,ogNumber:null,signedIn:!1}),rh=n=>n==="localhost"||n==="127.0.0.1"||n==="[::1]",eh={guest:Object.freeze({id:"dev-guest",handle:null,ogNumber:null,signedIn:!1}),"signed-in":Object.freeze({id:"dev-account",handle:"dev",ogNumber:1,signedIn:!0,avatar:Object.freeze({seed:1,palette:"sky",look:"circle.classic.white",character:"c4.classic.regular.hoodie.jeans.cape-watch.retro.avatar.avatar.avatar.avatar"})}),"no-handle":Object.freeze({id:"dev-account",handle:null,ogNumber:null,signedIn:!0})};function Jm(){let n=crypto.getRandomValues(new Uint8Array(10)),e=Array.from(n,i=>i.toString(16).padStart(2,"0")).join(""),t=Date.now().toString(16).padStart(12,"0");return`${t.slice(0,8)}-${t.slice(8)}-7${e.slice(0,3)}-${(8+(n[9]&3)).toString(16)}${e.slice(3,6)}-${e.slice(6,18)}`}var jm=14;function th(n,e){if(Od.includes(n))return!0;try{let t=new URL(n),i=new URL(e);return(t.protocol==="http:"||t.protocol==="https:")&&rh(t.hostname)&&(i.protocol==="http:"||i.protocol==="https:")&&rh(i.hostname)&&t.origin===n}catch{return!1}}function Gr(n,e){for(let t of n)try{t(e)}catch{}}function xo(n,e,t){n.add(e);try{e(t)}catch{}return()=>{n.delete(e)}}var Qm=new Set(["paper","ink","sky","meadow","coral","iris","honey","tide"]);function ex(n,e){if(!n||typeof n!="object"||Array.isArray(n))return null;let t=n,i=Cm(t.look),s=i&&Pm(e),r={seed:Number(t.seed),palette:t.palette,...i?{look:i}:{}};return Object.keys(t).length!==Object.keys(r).length||!Number.isSafeInteger(t.seed)||r.seed<0||!Qm.has(r.palette)?null:Object.freeze(s?{...r,character:s}:r)}function tx(n,e=!1){if(!n||typeof n!="object")return null;let t=n;if(typeof t.id!="string"||!t.id||typeof t.signedIn!="boolean"||!(t.handle===null||typeof t.handle=="string")||!(t.ogNumber===null||Number.isSafeInteger(t.ogNumber)&&Number(t.ogNumber)>0))return null;let i=e&&t.signedIn?ex(t.avatar,t.character):null;return Object.freeze({id:t.id,handle:t.handle,ogNumber:t.ogNumber,signedIn:t.signedIn,...i?{avatar:i}:{}})}var Ld=!1;function nx(n,e){if(Ld)return;try{let{protocol:i,hostname:s}=n.location;if(i!=="file:"&&!rh(s)||/jsdom|happy-?dom/i.test(n.navigator?.userAgent??""))return}catch{return}Ld=!0;let t=e==="signed-in";globalThis.console?.info?.(`OpenGame SDK 0.5.1: local mock
Playing as ${t?"@dev, signed in":e==="guest"?"a guest":"an account with no handle yet"}. Add ?og-dev-player=${t?"guest":"signed-in"} to switch.
Scores stay in this browser.`)}var kd=class{constructor(){_e(this,"win");_e(this,"localMode",!1);_e(this,"sessionToken",null);_e(this,"account","");_e(this,"devPlayer","guest");_e(this,"parentListeners",new Set);_e(this,"boards",new Zm(()=>({win:this.win,local:this.localMode,token:this.sessionToken,enabled:this.capabilities.includes("leaderboards"),preview:this.env.preview,disposed:this.disposed}),()=>this.init(),n=>this.feature(n)));_e(this,"parentOrigin",null);_e(this,"initialization",null);_e(this,"settle",null);_e(this,"extendedHandshake",!1);_e(this,"handshakeTimer");_e(this,"initRetry");_e(this,"readyRetry");_e(this,"readyDeadline");_e(this,"batchTimer");_e(this,"readySent",!1);_e(this,"readyReported",!1);_e(this,"readyElapsed",0);_e(this,"inputReported",!1);_e(this,"attentionReported",!1);_e(this,"health");_e(this,"bootedAt",Date.now());_e(this,"sessionGeneration",0);_e(this,"startupOpen",!0);_e(this,"disposed",!1);_e(this,"hostPaused",!1);_e(this,"held",!1);_e(this,"playWaiters",new Set);_e(this,"paused",!1);_e(this,"muted",!1);_e(this,"full",!1);_e(this,"playerValue",Id);_e(this,"environment",Object.freeze({embedded:!1,connected:!1,preview:!1,sdkVersion:"0.5.1",capabilities:Object.freeze([])}));_e(this,"playerListeners",new Set);_e(this,"muteListeners",new Set);_e(this,"pauseListeners",new Set);_e(this,"fullscreenListeners",new Set);_e(this,"cancelLink",null);_e(this,"achievements",new _m(()=>({token:this.sessionToken,preview:this.env.preview,disposed:this.disposed,generation:this.sessionGeneration}),n=>this.feature(n)));_e(this,"events",[]);_e(this,"flushing",!1);_e(this,"eventsRecorded",0);_e(this,"eventTimes",[]);_e(this,"player",(()=>{let n=this;return{get id(){return n.playerValue.id},get handle(){return n.playerValue.handle},get ogNumber(){return n.playerValue.ogNumber},get signedIn(){return n.playerValue.signedIn},get avatar(){return n.feature("avatar"),n.playerValue.avatar??null},onChange:e=>xo(this.playerListeners,e,this.playerValue),stats:()=>this.boards.stats(),requestSignIn:()=>(this.feature("sign_in"),this.capabilities.includes("identity")?this.localMode?(this.playerValue.signedIn||this.setLocalPlayer("signed-in"),{ok:!0,value:void 0}):this.send({type:"sign-in"}):{ok:!1,error:"unavailable"})}})());_e(this,"audio",(()=>{let n=this;return{get muted(){return n.muted},onHostMute:e=>(this.feature("mute"),xo(this.muteListeners,e,this.muted))}})());_e(this,"fullscreen",(()=>{let n=this;return{get active(){return n.full},request:()=>(this.feature("fullscreen"),this.send({type:"fullscreen"})),onChange:e=>xo(this.fullscreenListeners,e,this.full)}})());_e(this,"invite",(()=>{let n=this;return{get code(){return n.feature("invite"),n.joinCode},link:e=>(n.feature("invite"),Em(n.localMode?n.localInvitePage():n.invitePage,e))}})());_e(this,"invitePage",null);_e(this,"joinCode",null);_e(this,"receive",n=>{let e=this.win;if(!e||n.source!==e.parent||!th(n.origin,e.location.origin)||this.parentOrigin&&n.origin!==this.parentOrigin)return;let t=n.data;if(!(!t||typeof t!="object"||t.og!==1)){for(let i of this.parentListeners)try{i(t)}catch{}if(t.type==="session-pending")(this.settle||!this.initialization)&&!this.extendedHandshake&&(this.extendedHandshake=!0,this.parentOrigin=n.origin,clearInterval(this.initRetry),clearTimeout(this.handshakeTimer),this.handshakeTimer=setTimeout(()=>this.finish(),10500));else if(t.type==="session-request")this.send({type:"ready",phase:"init",sdk:"0.5.1",isolated:e.crossOriginIsolated===!0});else if(t.type==="ready-ack"&&t.phase==="playable")clearInterval(this.readyRetry),clearTimeout(this.readyDeadline);else if(t.type==="session"){if(!(typeof t.token=="string"||t.token===null))return;let i=this.environment.preview||t.preview===!0,s=(Array.isArray(t.capabilities)?[...new Set(t.capabilities.filter(u=>Km.has(u)))]:["leaderboards","analytics"]).filter(u=>!(i&&(u==="identity"||u==="avatar"))),r=tx(t.player,s.includes("avatar"))??Id;r.avatar||(s=s.filter(u=>u!=="avatar"));let a=r.id!==null?JSON.stringify(["player",r.id,r.signedIn,t.token!==null,i]):JSON.stringify(["token",t.token,i]);s.includes("external-links")||this.cancelLink?.("unavailable"),(this.localMode||a!==this.account)&&(this.cancelLink?.("session_changed"),this.finishPlayWaiters({ok:!1,error:"session_changed"}),this.boards.cancel("session_changed"));let o=this.sessionToken!==t.token,l=this.account!==a,c=s.includes("analytics")!==this.capabilities.includes("analytics");if((o||l||i!==this.env.preview||c)&&this.sessionGeneration++,l&&(this.attentionReported=!1,this.inputReported=!1),this.account=a,this.sessionToken=t.token,!s.includes("analytics"))this.events=this.events.filter(u=>u.token!==null),this.startupOpen=!1;else if(t.token&&this.startupOpen)for(let u of this.events)u.token===null&&(u.token=t.token);t.token&&(this.startupOpen=!1),(o||l||c)&&this.health?.reset(),this.localMode=!1,this.held=t.held===!0,this.held||this.finishPlayWaiters({ok:!0,value:void 0}),this.parentOrigin=n.origin;let h=null;try{h=new URL(t.page)}catch{}this.invitePage=h?.origin===n.origin&&/^\/g\/[^/]+$/.test(h.pathname)?h.href:null,this.joinCode=sh(t.join),s.includes("leaderboards")||this.boards.cancel("leaderboards_unavailable"),this.environment=Object.freeze({...this.environment,connected:!0,preview:i,capabilities:Object.freeze(s)}),JSON.stringify(r)!==JSON.stringify(this.playerValue)&&(this.playerValue=r,Gr(this.playerListeners,r)),this.finish(),this.reportReady()}else t.type==="mute"&&typeof t.muted=="boolean"&&this.muted!==t.muted?(this.muted=t.muted,Gr(this.muteListeners,this.muted)):t.type==="activity"&&typeof t.active=="boolean"?(this.hostPaused=!t.active,this.visibility()):t.type==="fullscreen"&&typeof t.active=="boolean"&&this.full!==t.active?(this.full=t.active,Gr(this.fullscreenListeners,this.full)):t.type==="play"&&(this.held=!1,this.finishPlayWaiters({ok:!0,value:void 0}),this.hostPaused=!1,this.visibility())}});_e(this,"reportReady",()=>{this.readySent&&!this.readyReported&&(this.localMode||this.sessionToken)&&this.capabilities.includes("analytics")&&this.track("sdk_ready",{duration_ms:this.readyElapsed}).ok&&(this.readyReported=!0),this.reportAttention(),this.features(),this.health?.resume()});_e(this,"hushed",!1);_e(this,"used",new Set);_e(this,"noted",new Set);_e(this,"reportAttention",()=>!this.readySent||!this.sessionToken||this.paused||this.held||!this.capabilities.includes("analytics")?!1:(!this.attentionReported&&this.track("attention_coverage",{result:"sdk_v1"}).ok&&(this.attentionReported=!0),this.attentionReported));_e(this,"firstInput",n=>{!n.isTrusted||this.disposed||this.reportAttention()&&!this.inputReported&&this.track("first_input",{duration_ms:Date.now()-this.bootedAt}).ok&&(this.inputReported=!0)});_e(this,"visibility",()=>{let n=this.hostPaused||this.win?.document.visibilityState==="hidden";n!==this.paused&&(this.paused=n,Gr(this.pauseListeners,n)),this.reportAttention(),this.health?.resume()});_e(this,"flush",()=>{if(!this.events.length||this.flushing)return;if(this.localMode){let s=this.events.splice(0);typeof globalThis.console?.debug=="function"&&globalThis.console.debug("[opengame] events",s);return}let n=this.events[0]?.token;if(!n)return;let e=[];for(let{token:s,...r}of this.events){if(s!==n||e.length>=200||new TextEncoder().encode(JSON.stringify({events:[...e,r]})).byteLength>65536)break;e.push(r)}if(!e.length)return;let t=new Set(e.map(s=>s.eventId)),i=s=>{this.disposed||(this.events=this.events.filter(r=>r.token!==n||!s.has(r.eventId)))};this.flushing=!0,(async()=>{try{let s=AbortSignal.timeout(1e4),r=await fetch(new URL("/v1/events","https://api.opengame.gg"),{method:"POST",credentials:"omit",cache:"no-store",redirect:"error",referrerPolicy:"no-referrer",keepalive:!0,signal:s,headers:{Authorization:`Bearer ${n}`,"Content-Type":"application/json"},body:JSON.stringify({events:e})});if(!r.ok){[400,401,403,404,410,413,422].includes(r.status)&&i(t),Wr(r);return}if(r.status===202){Wr(r);return}let a=await oh(r,65536,s);if(!a||typeof a!="object"||Array.isArray(a)||a.queued===!0)return;let{accepted:o,refused:l=0,limited:c=0,acceptedIds:h}=a;if(![o,l,c].every(f=>typeof f=="number"&&Number.isSafeInteger(f)&&f>=0&&f<=e.length)||o+l+c>e.length||l>0&&a.limited===void 0||h!==void 0&&(!Array.isArray(h)||h.length!==o||new Set(h).size!==h.length||!h.every(f=>typeof f=="string"&&t.has(f))))return;let u=o+l===e.length&&c===0;(u||h!==void 0)&&i(u?t:new Set(h))}catch{}finally{this.flushing=!1}})()})}onParentMessage(n){return this.parentListeners.add(n),()=>{this.parentListeners.delete(n)}}postToParent(n){return this.send(n)}get env(){return this.environment}get capabilities(){return this.environment.capabilities}onPause(n){return this.feature("pause"),xo(this.pauseListeners,n,this.paused)}openLink(n){if(this.feature("open_link"),this.disposed)return Promise.resolve({ok:!1,error:"disposed"});if(!this.capabilities.includes("external-links")||!this.parentOrigin)return Promise.resolve({ok:!1,error:"unavailable"});let e=Tm(n,2048,[this.parentOrigin,this.win?.location.origin??""]);return e?this.win?.navigator.userActivation?.isActive?this.cancelLink?Promise.resolve({ok:!1,error:"busy"}):new Promise(t=>{let{port1:i,port2:s}=new MessageChannel,r=!1,a=c=>{r||(r=!0,clearTimeout(o),i.close(),s.close(),this.cancelLink=null,t(c))},o=setTimeout(()=>a({ok:!1,error:"timeout"}),30500);this.cancelLink=c=>a({ok:!1,error:c}),i.onmessage=c=>{let h=c.data;!h||h.og!==1||h.type!=="open-link"||typeof h.ok!="boolean"||a(h.ok?{ok:!0,value:void 0}:{ok:!1,error:typeof h.error=="string"?h.error:"cancelled"})},i.onmessageerror=()=>a({ok:!1,error:"invalid_response"});let l=this.send({type:"open-link",url:e},[s]);l.ok||a(l)}):Promise.resolve({ok:!1,error:"gesture_required"}):Promise.resolve({ok:!1,error:"invalid_request"})}waitForPlay(n){return this.disposed?Promise.resolve({ok:!1,error:"disposed"}):this.held?new Promise(e=>{let t=s=>{this.playWaiters.delete(t),n?.removeEventListener("abort",i),e(s)},i=()=>t({ok:!1,error:"cancelled"});this.playWaiters.add(t),n?.aborted?i():n?.addEventListener("abort",i,{once:!0})}):Promise.resolve({ok:!0,value:void 0})}finishPlayWaiters(n){for(let e of this.playWaiters)e(n)}leaderboard(n){return this.boards.board(n)}connect(){let n=typeof window>"u"?void 0:window;this.win||this.disposed||!n||n.parent===n||!this.boards.isHostedOrigin(n.location.hostname)||(this.attach(n),this.handshake())}attach(n){let e=!!(n&&n.parent!==n);this.win=n,this.environment=Object.freeze({...this.environment,embedded:e,preview:!!(n&&/^p-[a-z2-7]{52}\./.test(n.location.hostname))}),e&&n.addEventListener("message",this.receive)}handshake(){clearTimeout(this.handshakeTimer),clearInterval(this.initRetry),this.handshakeTimer=setTimeout(()=>this.finish(),4e3);let n=()=>this.send({type:"ready",phase:"init",sdk:"0.5.1",isolated:this.win?.crossOriginIsolated===!0});this.initRetry=setInterval(n,500),n()}init(n={}){if(this.initialization)return this.initialization;if(this.disposed)return Promise.resolve(this.environment);this.boards.configure(n.manifest),n.dev?.player&&Object.hasOwn(eh,n.dev.player)&&(this.devPlayer=n.dev.player),this.win||this.attach(typeof window>"u"?void 0:window);let e=this.win,t=this.environment.embedded;return this.initialization=new Promise(i=>{this.settle=i}),e?.document.addEventListener("visibilitychange",this.visibility),e?.addEventListener("pointerdown",this.firstInput,!0),e?.addEventListener("keydown",this.firstInput,!0),e&&(this.health=Mm(e,bm,()=>this.readySent&&(this.localMode||!!this.sessionToken)&&this.capabilities.includes("analytics")&&!this.paused&&!this.held,(i,s)=>this.track(i,s).ok)),this.visibility(),!e||!t?(this.finish(),this.initialization):(e.addEventListener("pagehide",this.flush),this.batchTimer??(this.batchTimer=setInterval(this.flush,1e4)),this.environment.connected?this.finish():this.extendedHandshake?(clearTimeout(this.handshakeTimer),this.handshakeTimer=setTimeout(()=>this.finish(),10500)):this.initRetry===void 0&&this.handshake(),this.initialization)}ready(){if(this.readySent||this.disposed||(this.init(),this.readySent=!0,this.readyElapsed=Date.now()-this.bootedAt,this.reportReady(),!this.win))return;if(this.win.parent===this.win){try{this.win.postMessage({og:1,type:"ready",phase:"playable",sdk:"0.5.1",isolated:this.win.crossOriginIsolated===!0},this.win.location.origin)}catch{}return}let n=()=>this.send({type:"ready",phase:"playable",sdk:"0.5.1",isolated:this.win?.crossOriginIsolated===!0});this.readyRetry=setInterval(n,500),this.readyDeadline=setTimeout(()=>clearInterval(this.readyRetry),4e3),n()}finish(){if(!this.disposed&&this.win&&!this.environment.connected&&!this.boards.isHostedOrigin()&&this.win.__OG_DEV__===1){this.localMode=!0;let n=null;try{n=new URL(this.win.location.href)}catch{}let e=n?.searchParams.get("og-dev-player");e&&Object.hasOwn(eh,e)&&(this.devPlayer=e),this.joinCode=sh(n?.searchParams.get("join")),this.invitePage=n?.href??null,this.setLocalPlayer(this.devPlayer),nx(this.win,this.devPlayer)}clearTimeout(this.handshakeTimer),clearInterval(this.initRetry),this.initRetry=void 0,this.settle?.(this.environment),this.settle=null}localInvitePage(){if(!this.invitePage)return null;let n=new URL(this.invitePage);return n.searchParams.set("og-dev-player",this.devPlayer==="guest"?"signed-in":"guest"),n.href}setLocalPlayer(n){let e=eh[n];this.playerValue!==e&&(this.environment=Object.freeze({...this.environment,capabilities:Object.freeze(["identity","leaderboards","analytics"].concat(e.avatar?"avatar":[]))}),this.devPlayer=n,this.playerValue=e,this.account=`local:${e.id}:${e.signedIn}`,Gr(this.playerListeners,e))}send(n,e){let t=this.win;if(!t||t.parent===t||this.disposed)return{ok:!1,error:"unavailable"};if(e){if(!this.parentOrigin)return{ok:!1,error:"unavailable"};try{t.parent.postMessage({...n,og:1},this.parentOrigin,e)}catch{return{ok:!1,error:"unavailable"}}return{ok:!0,value:void 0}}let i=this.parentOrigin?[this.parentOrigin]:[...Od,...mm.filter(s=>th(s,t.location.origin))];try{let s=new URL(t.document.referrer||t.location.ancestorOrigins?.[0]||"").origin;!this.parentOrigin&&th(s,t.location.origin)&&(i=[s])}catch{}for(let s of i)try{t.parent.postMessage({...n,og:1},s)}catch{}return{ok:!0,value:void 0}}feature(n){!this.hushed&&(this.used.has(n)||this.used.size<jm)&&(this.used.add(n),this.features())}hush(n){this.hushed=!0;try{n()}finally{this.hushed=!1}}features(){if(!this.localMode){if(this.sessionToken&&!this.capabilities.includes("analytics"))this.used.clear();else if(this.sessionToken&&this.readySent)for(let n of this.used)!this.noted.has(n)&&this.record("sdk_feature",{feature:n},!0).ok&&this.noted.add(n)}}track(n,e={}){return n==="sdk_feature"?{ok:!1,error:"invalid_event"}:this.record(n,e,!1)}record(n,e,t){let i=this.startupOpen&&this.initialization&&!this.sessionToken;if(this.disposed||!this.initialization||!this.localMode&&!i&&(!this.sessionToken||!this.capabilities.includes("analytics")))return{ok:!1,error:"unavailable"};if(typeof n!="string"||!/^[a-z][a-z0-9_]*$/.test(n)||n.length>48)return{ok:!1,error:"invalid_event"};let s=Nd(e,xm);if(n==="attention_coverage"){if(s.result!=="sdk_v1")return{ok:!1,error:"invalid_event"};s={result:"sdk_v1"}}if(n==="sdk_feature"?s={feature:String(e.feature)}:n==="sdk_ready"?s.sdk_version="0.5.1":/^(runtime_|first_input|attention_)/.test(n)||this.feature("track"),n==="runtime_performance"&&(typeof s.fps!="number"||typeof s.sample_rate!="number"))return{ok:!1,error:"invalid_event"};if(new TextEncoder().encode(JSON.stringify({name:n,props:s})).byteLength>1024)return{ok:!1,error:"invalid_event"};let r=Date.now();this.eventTimes=this.eventTimes.filter(u=>u>r-6e4);let a=!(t&&n==="sdk_feature");if(a&&(this.eventTimes.length>=600||this.eventsRecorded>=5e3))return{ok:!1,error:"rate_limited"};let o;try{o=Jm()}catch{return{ok:!1,error:"unavailable"}}let l={name:n,props:s,token:this.sessionToken,eventId:o,occurredAt:new Date(r).toISOString()},{token:c,...h}=l;return new TextEncoder().encode(JSON.stringify({events:[h]})).byteLength>65536?{ok:!1,error:"invalid_event"}:(a&&(this.eventTimes.push(r),this.eventsRecorded++),this.events.push(l),this.batchTimer||(this.batchTimer=setInterval(this.flush,1e4)),{ok:!0,value:void 0})}dispose(){this.disposed||(this.cancelLink?.("disposed"),this.finishPlayWaiters({ok:!1,error:"disposed"}),this.flush(),this.events=[],this.disposed=!0,this.sessionGeneration++,this.sessionToken=null,this.boards.cancel("disposed"),this.finish(),clearInterval(this.batchTimer),clearInterval(this.readyRetry),clearTimeout(this.readyDeadline),this.win?.removeEventListener("message",this.receive),this.win?.removeEventListener("pagehide",this.flush),this.win?.removeEventListener("pointerdown",this.firstInput,!0),this.win?.removeEventListener("keydown",this.firstInput,!0),this.health?.stop(),this.win?.document.removeEventListener("visibilitychange",this.visibility),this.playerListeners.clear(),this.muteListeners.clear(),this.pauseListeners.clear(),this.fullscreenListeners.clear(),this.parentListeners.clear())}},ss=Sm("core"),ah=ss&&Object.hasOwn(ss,"og")&&Object.hasOwn(ss,"OpenGameClient")&&typeof ss.OpenGameClient=="function"&&ss.og instanceof ss.OpenGameClient?ss:wm("core",{OpenGameClient:kd,og:new kd},!0);if(!("invite"in ah.og))try{Object.defineProperty(ah.og,"invite",{value:Object.freeze({code:null,link:()=>null})})}catch{}var{OpenGameClient:_M,og:Di}=ah;var lh={title:"Caper Crew: The Real Gem",tagline:"Swap between three kid gadgeteers to pull off a cartoon museum heist.",description:"A kid-friendly 3D cartoon heist. Switch between three kids with different gadgets: Pip picks locks, Byte hacks computers and keypads, little Mini crawls through vents. Sneak past robot guards, find clues to pick the one real gem, ask the museum staff where they were, and name who swapped the gems. Five heists with an ending, a daily heist with challenges, and a leaderboard. No violence: a caught kid just goes back to the van.",genre:"action-adventure",kind:"game",controls:["keyboard","mouse","gamepad"],players:"single",build:{command:"npm run build",output:"dist"},achievements:[{id:"first_heist",title:"First caper",description:"Finish a heist."},{id:"sharp_eyes",title:"Sharp eyes",description:"Grab the real gem on the first try."},{id:"ghost_crew",title:"Ghost crew",description:"Finish a heist without anyone getting caught."},{id:"full_toolkit",title:"Full toolkit",description:"Use all three gadgets in one heist."},{id:"level_five",title:"Detective",description:"Reach level 5."},{id:"case_closed",title:"Case closed",description:"Name the gem swapper correctly."},{id:"beat_game",title:"The Golden Vault",description:"Finish all five heists and see the ending."},{id:"daily_done",title:"Daily caper",description:"Finish a daily heist."},{id:"duck_hunter",title:"Duck hunter",description:"Find all 3 golden ducks in one museum."},{id:"streak_three",title:"On a roll",description:"Finish the daily heist 3 days in a row."}],leaderboards:[{key:"heist_best",order:"desc",label:"Best heist score",min:0,max:5e3}]};var Ni=n=>Math.round(n*1.5),Zr=n=>({...n,x:Ni(n.x),z:Ni(n.z),w:Ni(n.x+n.w)-Ni(n.x),h:Ni(n.z+n.h)-Ni(n.z)}),sx=n=>({...n,x:Math.round((n.x+n.w/2)*1.5-n.w/2),z:Math.round((n.z+n.h/2)*1.5-n.h/2)}),os=n=>({...n,x:+(n.x*1.5).toFixed(2),z:+(n.z*1.5).toFixed(2)}),bo=(n,e,t)=>({...t,x:+(e.x+e.w/2+t.x-(n.x+n.w/2)).toFixed(2),z:+(e.z+e.h/2+t.z-(n.z+n.h/2)).toFixed(2)}),we=Ni(52),Ae=Ni(40),rx=[{id:"gallery",name:"Gem Gallery",x:2,z:2,w:14,h:12,floor:[10120432,9067744],accent:16767050},{id:"vault",name:"Vault",x:19,z:2,w:14,h:10,floor:[7311295,6521779],accent:16763194},{id:"dino",name:"Dino Hall",x:36,z:2,w:14,h:12,floor:[15781774,15123068],accent:7330956},{id:"security",name:"Security Room",x:2,z:19,w:10,h:8,floor:[4872838,4346235],accent:4186367},{id:"art",name:"Art Wing",x:40,z:19,w:10,h:11,floor:[16756936,16097980],accent:16740264},{id:"lobby",name:"Lobby",x:18,z:22,w:16,h:12,floor:[16773590,6543046],accent:16747069},{id:"dock",name:"Loading Dock",x:2,z:31,w:14,h:7,floor:[9278371,8752027],accent:16765503}],Bn=rx.map(Zr);var Us=[{x:2,z:15,w:48,h:3},{x:8,z:14,w:3,h:1},{x:24,z:12,w:4,h:3},{x:41,z:14,w:3,h:1},{x:9,z:18,w:2,h:1},{x:24,z:18,w:4,h:4},{x:16,z:32,w:2,h:3}].map(Zr),ax=[{id:"gallery",name:"Gem Gallery door",x:8,z:14,w:3,h:1,by:"lock",spot:{x:9.5,z:15.9}},{id:"vault",name:"Vault door",x:24,z:13,w:4,h:1,by:"lock",spot:{x:26,z:15.4}},{id:"security",name:"Security door",x:9,z:18,w:2,h:1,by:"lock",spot:{x:10,z:16.9}}],Yt=ax.map(n=>{let e=Zr(n);return{...e,spot:bo(n,e,n.spot)}}),ri=Zr({x:34,z:15,w:2,h:3}),yi=(()=>{let n=Zr({x:43,z:18,w:3,h:1});return{x:n.x,z:n.z,w:n.w}})(),dh=[{type:"stand",x:4,z:4,w:1,h:1},{type:"stand",x:7,z:4,w:1,h:1},{type:"stand",x:10,z:4,w:1,h:1},{type:"stand",x:13,z:4,w:1,h:1},{type:"vaultDoor",x:24,z:2,w:4,h:1},{type:"gold",x:20,z:3,w:2,h:2},{type:"gold",x:30,z:3,w:2,h:2},{type:"bags",x:20,z:8,w:1,h:1},{type:"bags",x:31,z:8,w:1,h:1},{type:"dino",x:40,z:4,w:6,h:4},{type:"plant",x:36,z:2,w:1,h:1},{type:"plant",x:49,z:2,w:1,h:1},{type:"plant",x:36,z:13,w:1,h:1},{type:"plant",x:49,z:13,w:1,h:1},{type:"monitors",x:3,z:19,w:6,h:1},{type:"desk",x:4,z:20,w:4,h:1},{type:"panel",x:11,z:22,w:1,h:1},{type:"statue",x:44,z:23,w:2,h:2},{type:"bench",x:41,z:27,w:3,h:1},{type:"easel",x:49,z:21,w:1,h:2},{type:"table",x:25,z:27,w:2,h:2},{type:"blueprint",x:20,z:26,w:2,h:2},{type:"bench",x:19,z:32,w:3,h:1},{type:"bench",x:30,z:32,w:3,h:1},{type:"plant",x:18,z:22,w:1,h:1},{type:"plant",x:33,z:22,w:1,h:1},{type:"plant",x:33,z:33,w:1,h:1},{type:"van",x:3,z:32,w:5,h:3},{type:"crates",x:12,z:32,w:2,h:2},{type:"crates",x:14,z:36,w:1,h:1}],Vd=[7,11,15,19],hh=6,Fs=dh.filter(n=>n.type!=="stand").map(sx).concat(Vd.map(n=>({type:"stand",x:n,z:hh,w:1,h:1}))).concat([{type:"plant",x:3,z:3,w:1,h:1},{type:"plant",x:23,z:3,w:1,h:1},{type:"plant",x:3,z:20,w:1,h:1},{type:"plant",x:23,z:20,w:1,h:1},{type:"bench",x:16,z:13,w:3,h:1},{type:"bench",x:56,z:18,w:3,h:1},{type:"bench",x:70,z:18,w:3,h:1},{type:"plant",x:60,z:29,w:1,h:1},{type:"plant",x:74,z:44,w:1,h:1},{type:"plant",x:3,z:40,w:1,h:1}]),Hd=dh.find(n=>n.type==="van"),Ns=Fs.find(n=>n.type==="van"),ox=dh.find(n=>n.type==="desk"),lx=Fs.find(n=>n.type==="desk"),Ui=Vd.map(n=>({x:n+.5,z:hh+1.9,sx:n+.5,sz:hh+.5})),Gd=[33,37,41,45],uh=9,Wd=Gd.map(n=>({x:n+.5,z:uh+1.9,sx:n+.5,sz:uh+.5})),cx=Gd.map(n=>({x:n,z:uh,w:1,h:1})),Xd=[{id:"red",name:"red",hex:16730986},{id:"blue",name:"blue",hex:4955135},{id:"green",name:"green",hex:4186250},{id:"purple",name:"purple",hex:11561983}],$d=[{id:"gold",name:"gold",hex:16763194},{id:"silver",name:"silver",hex:14081256},{id:"wood",name:"wooden",hex:11040074},{id:"stone",name:"stone",hex:9278371}],go=Bn.find(n=>n.id==="gallery"),yo=Bn.find(n=>n.id==="vault"),ai={x:go.x+go.w/2,y:3.3,z:go.z+go.h-1.6,room:"gallery"},qd={x:yo.x+yo.w/2,y:3.3,z:yo.z+yo.h-.6,room:"vault"},Kr=9.5*1.5,zd=Yt.find(n=>n.id==="vault"),Os={x:zd.x+zd.w+.6,z:Us[0].z+.4},oi=[{room:"vault",x:22,z:9.2},{room:"art",x:47.6,z:22},{room:"dino",x:43,z:9.2}].map(os),Rn=bo(ox,lx,{x:6,z:21.6}),vi=[{id:"dock",x:10.5,z:31.6,to:"security"},{id:"security",x:10.5,z:25.4,to:"dock"},{id:"lobby",x:33.3,z:25.5,to:"art"},{id:"art",x:40.7,z:25.5,to:"lobby"}].map(os),ut=bo(Hd,Ns,{x:8.8,z:33.6}),fh={x:Ns.x+Ns.w/2,z:Ns.z+Ns.h/2},_o=[{x:9.4,z:35.4},{x:10.9,z:35.8},{x:8,z:36.1}].map(n=>bo(Hd,Ns,n)),ph=[[{x:4,z:16.5},{x:32.5,z:16.5}],[{x:19.2,z:23.5},{x:31.8,z:23.5},{x:31.8,z:30.5},{x:19.2,z:30.5}],[{x:3.2,z:11.2},{x:14.8,z:11.2}],[{x:37,z:16.5},{x:48.5,z:16.5}],[{x:20.6,z:10.2},{x:31.2,z:10.2}]].map(n=>n.map(os)),zs=os({room:"gallery",x:9,z:9.5}),Fi=new Uint8Array(we*Ae),dn=new Uint8Array(we*Ae),Bs=new Int8Array(we*Ae).fill(-1);function rs(n,e){for(let t=n.z;t<n.z+n.h;t++)for(let i=n.x;i<n.x+n.w;i++)e(t*we+i)}Bn.forEach((n,e)=>rs(n,t=>{Fi[t]=1,Bs[t]=e}));Us.forEach(n=>rs(n,e=>{Fi[e]=1}));dn.set(Fi);Fs.forEach(n=>rs(n,e=>{dn[e]=0}));var mh=dn.slice(),xh=new Uint8Array(we*Ae);function Yd(n=!1){if(dn.set(mh),xh.fill(0),n){for(let e of Fs)e.type==="stand"&&rs(e,t=>{dn[t]=1});for(let e of cx)rs(e,t=>{dn[t]=0})}for(let e of Yt)Mo(e.id,!1);gh(!0)}function Mo(n,e){let t=Yt.find(i=>i.id===n);rs(t,i=>{dn[i]=e?mh[i]:0,xh[i]=e?0:1})}function gh(n){rs(ri,e=>{dn[e]=n?0:mh[e]})}var Jr=(n,e)=>Math.floor(e)*we+Math.floor(n);function So(n,e){return n>=0&&e>=0&&n<we&&e<Ae}function hx(n,e){return So(n,e)&&Fi[Jr(n,e)]===1}function vo(n,e){return So(n,e)&&dn[Jr(n,e)]===1}function yh(n,e){return So(n,e)?Bs[Jr(n,e)]:-1}var as=.34;function zt(n,e,t=as){return vo(n-t,e-t)&&vo(n+t,e-t)&&vo(n-t,e+t)&&vo(n+t,e+t)}function wo(n,e,t){let i=zt(n.x,n.z)?as:as-.1;if(e&&zt(n.x+e,n.z,i))n.x+=e;else if(e){let r=Math.sign(e)*.02;for(let a=0;a<12&&zt(n.x+r,n.z,i);a++)n.x+=r}if(t&&zt(n.x,n.z+t,i))n.z+=t;else if(t){let r=Math.sign(t)*.02;for(let a=0;a<12&&zt(n.x,n.z+r,i);a++)n.z+=r}let s=Math.hypot(e,t);if(s>1e-4){let r=Math.abs(t)>Math.abs(e)*2&&!zt(n.x,n.z+Math.sign(t)*.03,i),a=Math.abs(e)>Math.abs(t)*2&&!zt(n.x+Math.sign(e)*.03,n.z,i);if(r||a)for(let o=.05;o<=.35;o+=.05)for(let l of[1,-1]){let c=r?l*o:0,h=a?l*o:0,u=r?0:Math.sign(e)*.03,f=r?Math.sign(t)*.03:0;if(zt(n.x+c,n.z+h,i)&&zt(n.x+c+u,n.z+h+f,i)){let d=Math.min(o,s)/o;n.x+=c*d,n.z+=h*d;return}}}}function jr(n,e,t,i){let s=Math.hypot(t-n,i-e),r=Math.ceil(s/.25);for(let a=1;a<r;a++){let o=a/r,l=n+(t-n)*o,c=e+(i-e)*o;if(!hx(l,c)||xh[Jr(l,c)])return!1}return!0}var Ds=new Int32Array(we*Ae),ch=new Int32Array(we*Ae);function ux(n,e,t,i){let s=Math.hypot(t-n,i-e),r=Math.ceil(s/.2);for(let a=1;a<=r;a++){let o=a/r;if(!zt(n+(t-n)*o,e+(i-e)*o,as+.04))return!1}return!0}function Bd(n,e){let t=Jr(n,e);if(So(n,e)&&dn[t])return t;for(let i=1;i<4;i++)for(let s=-i;s<=i;s++)for(let r=-i;r<=i;r++){let a=Math.floor(n)+r,o=Math.floor(e)+s;if(a>=0&&o>=0&&a<we&&o<Ae&&dn[o*we+a])return o*we+a}return-1}function Vn(n,e,t,i){let s=Bd(n,e),r=Bd(t,i);if(s<0||r<0)return null;Ds.fill(-1),Ds[s]=s;let a=0,o=0;for(ch[o++]=s;a<o;){let d=ch[a++];if(d===r)break;let p=d%we,g=d/we|0;for(let x=-1;x<=1;x++)for(let m=-1;m<=1;m++){if(!m&&!x)continue;let y=p+m,b=g+x;if(y<0||b<0||y>=we||b>=Ae)continue;let S=b*we+y;!dn[S]||Ds[S]!==-1||m&&x&&(!dn[g*we+y]||!dn[b*we+p])||(Ds[S]=d,ch[o++]=S)}}if(Ds[r]===-1)return null;let l=[];for(let d=r;d!==s;d=Ds[d])l.push(d);l.reverse();let c=l.map(d=>({x:d%we+.5,z:(d/we|0)+.5}));c[c.length-1]={x:t,z:i};let h=[],u={x:n,z:e},f=0;for(;f<c.length;){let d=c.length-1;for(;d>f&&!ux(u.x,u.z,c[d].x,c[d].z);)d--;h.push(c[d]),u=c[d],f=d+1}return h}function Zd(n){let e=n>>>0;return()=>{e=e+1831565813>>>0;let t=e;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}}var Vs=[{n:1,name:"Sunny Hills Museum",sky:"sunset",guards:[0,2],trick:"Learn the ropes: two guards, and a gem camera that only looks when you grab.",gemRoom:"gallery",sweep:!1,vaultHack:!1,logAll:!0},{n:2,name:"Moonlight Museum",sky:"night",guards:[0,1,2,3],trick:"Night shift: more guards, in the Lobby and the east hall.",gemRoom:"gallery",sweep:!1,vaultHack:!1,logAll:!0},{n:3,name:"The Watching Eye",sky:"dawn",guards:[0,1,2,3],trick:"The gem camera sweeps the Gem Gallery. Walk in while it is on and it sees you.",gemRoom:"gallery",sweep:!0,vaultHack:!1,logAll:!1},{n:4,name:"Double Lock",sky:"night",guards:[0,1,2,3],trick:"The Vault has two locks: Pip picks it, then Byte hacks its keypad.",gemRoom:"gallery",sweep:!0,vaultHack:!0,logAll:!1,fastGuards:!0},{n:5,name:"The Golden Vault",sky:"storm",guards:[0,1,2,3,4],trick:"The final heist: the gems are in the double-locked Vault, with its own guard and camera.",gemRoom:"vault",sweep:!0,vaultHack:!0,logAll:!1,fastGuards:!0}],To=[{id:"gus",name:"Gus",job:"night guard",color:4020904,hat:"cap",noMask:!0},{id:"cleo",name:"Cleo",job:"cleaner",color:3129226,hat:"beanie",noMask:!0},{id:"theo",name:"Theo",job:"tour guide",color:16751164,hat:"tophat",noMask:!0},{id:"raven",name:"Raven",job:"rival thief",color:4864618,hat:"cat",noMask:!1}],Kd=[["Zzz... huh? I was guarding the {r}. With my eyes shut.","The {r}! My flashlight saw it all. It was off.","Snore... I mean, I was in the {r}!"],["Me and Moppy were in the {r}. Moppy says hi!","The {r}. I mopped it so shiny. Say cheese!","Moppy and I were in the {r}. Right, Moppy?"],["On your left: me! In the {r}! All night!","Fun fact: I was in the {r}. Tours start at nine!","Welcome to the {r}! That is where I was!"],["Me? The {r}, obviously. Too fancy for candy.","I was in the {r}. Posing. Someone has to.","The {r}. I only steal the spotlight."]],vh=[{f:140,w:"triangle"},{f:420,w:"sine"},{f:300,w:"square"},{f:230,w:"sawtooth"}],Qr=[{x:23.2,z:24.9},{x:28.8,z:24.9},{x:23.2,z:29.3},{x:28.8,z:29.3}].map(os),dx=["Gem Gallery","Vault","Dino Hall","Art Wing"];function Jd(n,e){let t=c=>{for(let h=c.length-1;h>0;h--){let u=Math.floor(n()*(h+1));[c[h],c[u]]=[c[u],c[h]]}return c},i=t(dx.slice()),s=Math.floor(n()*To.length),r=To.map((c,h)=>({who:h,room:i[h],text:Kd[h][(e.n||1)%Kd[h].length].replace("{r}",i[h])})),a=i.map((c,h)=>({room:c,empty:h===s})),o=t(a.slice()),l=e.logAll?[o]:o.map(c=>[c]);return{culprit:s,claims:r,pages:l}}function Eo(n){return`Camera log, 9 pm: the ${n.room} was ${n.empty?"EMPTY":"busy (someone was there)"}.`}function Hs(n=new Date){return n.toISOString().slice(0,10)}function Ao(n){let e=2166136261;for(let t of"caper-daily:"+n)e^=t.charCodeAt(0),e=Math.imul(e,16777619);return e>>>0}function jd(n){return Vs[1+Ao(n)%4]}var fx=[{id:"ghost",text:"Finish a heist without anyone getting caught",test:n=>n.caught===0},{id:"eyes",text:"Grab the real gem on the first try",test:n=>n.wrongGrabs===0},{id:"case",text:"Name the gem swapper correctly",test:n=>n.solved},{id:"quick",text:"Finish a heist in under 4 minutes",test:n=>n.time<240},{id:"tricky",text:"Finish a heist on Tricky",test:n=>n.tricky},{id:"daily",text:"Finish the daily heist",test:n=>n.daily},{id:"vents",text:"Use Mini's vents 3 times in one heist",test:n=>n.vents>=3}];function bh(n){let e=Ao(n),t=fx.slice(),i=[];for(;i.length<3;)e=Math.imul(e,1103515245)+12345>>>0,i.push(t.splice(e%t.length,1)[0]);return i}function _h(n){let e=Math.round(Math.max(0,Math.min(1,(600-n.time)/540))*1e3);return n.stars*1e3+(n.solved?1e3:0)+e}var Qd=[{id:"bronze",name:"Bronze",at:2e3},{id:"silver",name:"Silver",at:3e3},{id:"gold",name:"Gold",at:4e3},{id:"diamond",name:"Diamond",at:4600}];function Co(n){let e=null;for(let t of Qd)n>=t.at&&(e=t);return e}function Mh(n){return Qd.find(e=>n<e.at)||null}var Sh=[{x:6,z:16.5,kind:"coins"},{x:21,z:16.8,kind:"pearl"},{x:45.5,z:16.5,kind:"coins"},{x:21,z:25,kind:"statue"},{x:30.5,z:29.2,kind:"coins"},{x:13.5,z:34.6,kind:"coins"},{x:8.5,z:24.6,kind:"pearl"},{x:38,z:10.5,kind:"statue"},{x:47.5,z:10,kind:"coins"},{x:42,z:21,kind:"pearl"},{x:47,z:28.5,kind:"statue"},{x:3.5,z:9.5,kind:"coins"},{x:14.5,z:8.5,kind:"pearl"},{x:28.5,z:9.5,kind:"statue"}].map(os),ef={coins:"gold coins",pearl:"a giant pearl",statue:"a tiny gold statue"},px=["gallery","vault","security","art"];function mx(n,e,t,i){let s=i.x-t.x,r=i.z-t.z,a=s*s+r*r||1,o=Math.max(0,Math.min(1,((n-t.x)*s+(e-t.z)*r)/a));return Math.hypot(n-(t.x+s*o),e-(t.z+r*o))}function xx(n,e,t){for(let i of e)for(let s=0;s<i.length&&!(i.length===2&&s===1);s++)if(mx(n.x,n.z,i[s],i[(s+1)%i.length])<2.6*1.5)return 25;return px.includes(t(n.x,n.z))?15:10}function tf(n,e,t){let i=Sh.map((o,l)=>({...o,i:l,value:xx(o,e,t)}));for(let o=i.length-1;o>0;o--){let l=Math.floor(n()*(o+1));[i[o],i[l]]=[i[l],i[o]]}let s=i.filter(o=>o.value===25),r=i.filter(o=>o.value!==25),a=[...s.slice(0,2),...r.slice(0,4)];for(;a.length<6&&s.length>a.filter(o=>o.value===25).length;)a.push(s[a.filter(o=>o.value===25).length]);return a.slice(0,6).map(o=>({...o,gone:!1,by:-1}))}var li=[{id:"duck",name:"Decoy Duck",price:50,up:150,active:!0,what:"Throw a squeaky duck. Guards who hear it walk over and stare at it for a few seconds.",lv2:"Two ducks per heist."},{id:"smoke",name:"Smoke Puff",price:110,up:150,active:!0,what:"Pop a cloud of purple smoke. Guards cannot see into it or through it, so a chase loses you.",lv2:"Two puffs per heist."},{id:"socks",name:"Sneaky Socks",price:140,up:150,active:!1,what:"Always on: guards spot the whole crew from 1 m closer.",lv2:"Even quieter: 1.6 m closer."}],Oi=2,Ro={range:9,hear:13,time:7},ea={r:3.2,time:6};function nf(n){return n>=2?1.6:n>=1?1:0}var sf=10;function gx(n){let e=n*2654435761>>>0,t=()=>{e=e+1831565813>>>0;let r=e;return r=Math.imul(r^r>>>15,r|1),r^=r+Math.imul(r^r>>>7,r|61),((r^r>>>14)>>>0)/4294967296},i=[];for(let r=1;r<60;r++)for(let a=1;a<78;a++){let o=a+.5,l=r+.5;if(!zt(o,l,1)||Math.hypot(o-ut.x,l-ut.z)<9)continue;let c=0;for(let[h,u]of[[1,0],[-1,0],[0,1],[0,-1]])zt(o+h*1.8,l+u*1.8,.3)||c++;c>=2&&i.push({x:o,z:l})}let s=[];for(let r=0;r<400&&s.length<3&&i.length;r++){let a=i[Math.floor(t()*i.length)];s.every(o=>Math.hypot(o.x-a.x,o.z-a.z)>14)&&s.push({x:a.x,z:a.z,got:!1})}return s}var yx=1,rf=3,Gs=[{id:"red",name:"Red",hex:16730955},{id:"blue",name:"Blue",hex:4033535},{id:"green",name:"Green",hex:3593835},{id:"yellow",name:"Yellow",hex:16765503},{id:"pink",name:"Pink",hex:16740303},{id:"orange",name:"Orange",hex:16747050},{id:"purple",name:"Purple",hex:10185727},{id:"cyan",name:"Cyan",hex:3135712}],pf=["beanie","cap","cat","headphones","tophat","propeller"],ko={beanie:"Beanie",cap:"Cap",cat:"Cat ears",headphones:"Headphones",tophat:"Top hat",propeller:"Propeller"},vx=[16767416,15843965,13010498,9262372,14724201,16769220],bx=[{name:"Pip",gadget:"lock",gadgetName:"Lock picks",can:"opens locked doors",prefer:null},{name:"Byte",gadget:"hack",gadgetName:"Hacker tablet",can:"hacks the Security computer",prefer:["blue","cyan","purple"]},{name:"Mini",gadget:"vent",gadgetName:"Small enough",can:"crawls through vents",prefer:["green","yellow","pink"]}],af=6.2,of=5.7,_x=6.6,lf=48,Mx=140,ta={time:.28,cool:2.2,mult:2.2},cf={normal:.6,easy:.85},Po={time:8,reach:1.4,hold:1.5,again:15},Sx=12,hf={pipDashCool:1.3,byteStare:1.6},Io={dark:7,darkCut:2.6,from:35,span:45},uf={sight:.9,speed:1.1},Lo=4.2,wx=[n=>n.map(e=>({text:`The real gem is NOT ${e.color.name}.`,test:t=>t.color.id!==e.color.id,about:e.color.id})),n=>n.map(e=>({text:`The real gem is NOT on the ${e.stand.name} stand.`,test:t=>t.stand.id!==e.stand.id,about:e.stand.id})),()=>[{text:"The real gem's stand has an EVEN number.",test:n=>n.num%2===0,about:"even"},{text:"The real gem's stand has an ODD number.",test:n=>n.num%2===1,about:"odd"},{text:"The real gem's stand number is bigger than 2.",test:n=>n.num>2,about:"big"},{text:"The real gem's stand number is 2 or less.",test:n=>n.num<=2,about:"small"}]];function Tx(n,e=Ui){let t=d=>{for(let p=d.length-1;p>0;p--){let g=Math.floor(n()*(p+1));[d[p],d[g]]=[d[g],d[p]]}return d},i=t(Xd.slice()),s=t($d.slice()),r=e.map((d,p)=>({i:p,num:p+1,color:i[p],stand:s[p],x:d.x,z:d.z,sx:d.sx,sz:d.sz,gone:!1})),a=Math.floor(n()*4),o=[];for(let d of wx)for(let p of d(r))p.test(r[a])&&o.push(p);let l=d=>r.filter(p=>d.every(g=>g.test(p))).length,c=[];for(let d=0;d<o.length;d++)for(let p=d+1;p<o.length;p++)for(let g=p+1;g<o.length;g++){let x=[o[d],o[p],o[g]];if(l(x)!==1||x.some(y=>l([y])<2))continue;let m=x.every((y,b)=>l(x.filter((S,M)=>M!==b))>1);c.push({t:x,needed:m})}let h=c.filter(d=>d.needed),u=h.length?h:c,f=u[Math.floor(n()*u.length)].t;return{gems:r,real:a,clues:t(f.slice()).map(d=>({text:d.text,test:d.test}))}}function Ex(n,e,t){return n.filter(i=>!i.gone&&e.every((s,r)=>!t[r]||s.test(i))).map(i=>i.i)}var df=1.3,ff=1.15;function Ax(n,e){let t=e%2===1?-1:1,i=Math.ceil(e/2),s=Math.sin(n.heading),r=Math.cos(n.heading),a=n.x-s*df*i+r*ff*t*i,o=n.z-r*df*i-s*ff*t*i;for(let l=.25;l<=1.001;l+=.25)if(!zt(n.x+(a-n.x)*l,n.z+(o-n.z)*l))return null;return{x:a,z:o}}var na=class{constructor(e={}){this.seed=e.seed??(Date.now()^Math.random()*1e9)>>>0,this.r=Zd(this.seed),this.easy=e.difficulty==="easy",this.level=Vs.find(o=>o.n===e.level)||Vs[0],this.daily=!!e.daily,this.t=0,this.phase="play",this.events=[],this.result=null;let t=this.level;Yd(t.gemRoom==="vault"),this.gemSpots=t.gemRoom==="vault"?Wd:Ui,this.clueSpots=t.gemRoom==="vault"?[zs,oi[1],oi[2]]:oi,this.cam=t.gemRoom==="vault"?qd:ai,this.camRoom=Bn.findIndex(o=>o.id===this.cam.room),this.vaultPicked=!1,this.doors=Object.fromEntries(Yt.map(o=>[o.id,!1])),this.lasersOn=!0,this.cameraOn=!0,this.alertT=0,this.darkT=0,this.gemAlarm=!1;{let o=Math.imul((this.seed^2654435769)>>>0,2654435761)>>>0;this.surprise={kind:(o>>>3)%2?"dark":"shift",at:Io.from+(o>>>8)%Io.span,done:!1}}this.active=0,this.followOn=!0;let i=Gs.find(o=>o.id===e.color)||Gs[5],s=new Set([i.id]),r=vx.slice();for(let o=r.length-1;o>0;o--){let l=Math.floor(this.r()*(o+1));[r[o],r[l]]=[r[l],r[o]]}this.chars=bx.map((o,l)=>{let c=i;l>0&&(c=Gs.find(u=>o.prefer.includes(u.id)&&!s.has(u.id)),s.add(c.id));let h=_o[l];return{id:l,name:o.name,gadget:o.gadget,gadgetName:o.gadgetName,can:o.can,colorId:c.id,color:c.hex,small:o.gadget==="vent",hat:l===0?e.hat||"beanie":l===1?"headphones":"cap",skin:l===0?e.skin??r[0]:r[l],isPlayer:l===0,status:"active",carrying:!1,x:h.x,z:h.z,heading:Math.PI,moving:!1,working:!1,path:null,pi:0,repath:0}});let a=Tx(this.r,this.gemSpots);this.gems=a.gems,this.realGem=a.real,this.clues=a.clues,this.found=[!1,!1,!1],this.case=Jd(this.r,t),this.suspects=To.map((o,l)=>({...o,i:l,x:Qr[l].x,z:Qr[l].z,heading:Math.atan2(26-Qr[l].x,27-Qr[l].z)})),this.talked=[!1,!1,!1,!1],this.pagesFound=this.case.pages.map(()=>!1),this.accused=-1,this.vents=0,this.gadgetsUsed=new Set,this.stats={caught:0,wrongGrabs:0,swaps:0},this.loot=tf(this.r,t.guards.map(o=>ph[o]),(o,l)=>{let c=yh(o,l);return c>=0?Bn[c].id:null}),this.gear={};for(let[o,l]of Object.entries(e.gear||{})){if(Object.keys(this.gear).length>=Oi)break;li.some(c=>c.id===o)&&l>=1&&(this.gear[o]=Math.min(2,Math.floor(l)))}this.uses={};for(let o of li)o.active&&this.gear[o.id]&&(this.uses[o.id]=this.gear[o.id]);this.ducks=[],this.goldDucks=gx(t.n),this.shook=0,this.smokes=[],this.guards=t.guards.map(o=>{let l=ph[o].slice();if(e.fixedRoutes!==!0){this.r()<.5&&l.reverse();let c=Math.floor(this.r()*l.length);l=l.slice(c).concat(l.slice(0,c))}return l}).map(o=>({x:o[0].x,z:o[0].z,route:o,wi:1%o.length,heading:Math.atan2(o[1%o.length].x-o[0].x,o[1%o.length].z-o[0].z),state:"patrol",target:-1,chaseT:0,lostT:0,cool:0,path:null,pi:0,repath:0,alert:0}))}emit(e,t={}){this.events.push({type:e,...t})}takeEvents(){let e=this.events;return this.events=[],e}get player(){return this.chars[this.active]}get carrier(){return this.chars.find(e=>e.carrying)||null}get candidates(){return Ex(this.gems,this.clues,this.found)}update(e,t={mx:0,mz:0}){if(this.phase!=="play")return;this.t+=e;for(let M=0;M<this.goldDucks.length;M++){let v=this.goldDucks[M];!v.got&&Math.hypot(v.x-this.player.x,v.z-this.player.z)<yx&&(v.got=!0,this.emit("goldduck",{i:M}))}this.alertT=Math.max(0,this.alertT-e),this.darkT=Math.max(0,this.darkT-e),!this.surprise.done&&this.t>=this.surprise.at&&this.doSurprise();let i=this.player,s=Math.hypot(t.mx,t.mz);this.dashT=Math.max(0,(this.dashT||0)-e),this.dashCool=Math.max(0,(this.dashCool||0)-e);let r=this.dashT>0,a=(i.small?_x:af)*(r?ta.mult:1),o=s>.05?Math.min(1,s):0,l=o?t.mx/s*o*a:0,c=o?t.mz/s*o*a:0,h=i.vx||0,u=i.vz||0,f=l-h,d=c-u,p=Math.hypot(f,d),x=(!o||l*h+c*u<0?Mx:r?lf*3:lf)*e,m=p>x?x/p:1,y=h+f*m,b=u+d*m;if(Math.hypot(y,b)>.001){let M=i.x,v=i.z;wo(i,y*e,b*e);let A=(i.x-M)/e,P=(i.z-v)/e;Math.abs(A)<Math.abs(y)*.5&&(y=A),Math.abs(P)<Math.abs(b)*.5&&(b=P)}else y=0,b=0;i.vx=y,i.vz=b;let S=Math.hypot(y,b);if(i.speed=S,o?i.heading=Math.atan2(l,c):S>.5&&(i.heading=Math.atan2(y,b)),i.moving=S>.4,i.path=null,this.updateNabbed(e),this.followOn)this.updateFollowers(e);else for(let M of this.chars)M!==i&&(M.moving=!1);for(let M of this.ducks)M.t-=e;for(let M of this.smokes)M.t-=e;this.ducks=this.ducks.filter(M=>M.t>0),this.smokes=this.smokes.filter(M=>M.t>0),this.pickLoot(),this.updateGuards(e),this.level.sweep&&this.cameraOn&&this.camSees(this.player)&&this.catchKid(this.player,"camera"),this.carrier&&this.chars.every(M=>Math.hypot(M.x-ut.x,M.z-ut.z)<Lo)&&this.end()}doSurprise(){let e=this.surprise;if(e.done=!0,e.kind==="dark")this.darkT=Io.dark;else for(let t of this.guards){if(t.state!=="patrol")continue;let i=t.route.length;t.route=t.route.slice().reverse(),t.wi=(i-1-t.wi+i)%i,t.heading+=Math.PI}this.emit("surprise",{kind:e.kind})}dash(){if(this.phase!=="play"||(this.dashCool||0)>0)return!1;this.dashT=ta.time,this.dashCool=this.player.gadget==="lock"?hf.pipDashCool:ta.cool;let e=this.player;return Math.hypot(e.vx||0,e.vz||0)<.5&&(e.vx=Math.sin(e.heading)*2,e.vz=Math.cos(e.heading)*2),this.dashes=(this.dashes||0)+1,this.emit("dash",{who:e.id}),!0}updateFollowers(e){let t=this.player,i=0;for(let s of this.chars){if(s===t)continue;if(s.nabbed>0){s.moving=!1;continue}i++;let r=Math.hypot(t.x-ut.x,t.z-ut.z)<Lo,a=_o[s.id],o=Ax(t,i),l=r?Math.hypot(a.x-s.x,a.z-s.z):Math.hypot(t.x-s.x,t.z-s.z),c=o?Math.hypot(o.x-s.x,o.z-s.z):1/0;if(r?l<.4:c<.45||l<1.1||!o&&l<1.2+i*.3){s.path=null,s.moving=!1;continue}if(s.repath-=e,s.repath<=0||!s.path||s.atVan!==r){s.repath=.45,s.atVan=r;let p=t.x-Math.sin(t.heading)*1.2*i,g=t.z-Math.cos(t.heading)*1.2*i;s.path=r?Vn(s.x,s.z,a.x,a.z):o&&Vn(s.x,s.z,o.x,o.z)||zt(p,g)&&Vn(s.x,s.z,p,g)||Vn(s.x,s.z,t.x,t.z),s.pi=0}if(!s.path||!s.path.length){s.path=null,s.moving=!1;continue}let h=s.path[Math.min(s.pi,s.path.length-1)],u=Math.hypot(h.x-s.x,h.z-s.z)||1,f={x:s.x+(h.x-s.x)/u*1.2,z:s.z+(h.z-s.z)/u*1.2,moving:!0,small:s.small},d=this.guards.find(p=>(p.state==="notice"||p.state==="chase")&&p.target===s.id)||this.danger(s,1.6);if(d){this.flee(s,d,e),s.hiding=!0;continue}if(this.guards.some(p=>p.state==="patrol"&&this.spots(p,f))){s.moving=!1,s.hiding=!0;continue}s.hiding=!1,this.followPath(s,e,l>3?af*1.15:of)}}followPath(e,t,i){if(!e.path)return!0;let s=i*t;for(;s>0&&e.pi<e.path.length;){let r=e.path[e.pi],a=r.x-e.x,o=r.z-e.z,l=Math.hypot(a,o);if(l<=s){this.stepTo(e,r.x,r.z),e.pi++,s-=l;continue}this.stepTo(e,e.x+a/l*s,e.z+o/l*s),e.heading=Math.atan2(a,o),s=0}return e.moving=e.pi<e.path.length,e.moving?!1:(e.path=null,!0)}stepTo(e,t,i){zt(t,i,as-.1)||!zt(e.x,e.z,as-.1)?(e.x=t,e.z=i):wo(e,t-e.x,i-e.z)}danger(e,t){let i={x:e.x,z:e.z,moving:!0,small:e.small};for(let s of this.guards){if(s.state!=="patrol")continue;let r=s.route[s.wi],a=r.x-s.x,o=r.z-s.z,l=Math.hypot(a,o)||1;for(let c=0;c<=t;c+=.4){let h=Math.min(l,this.patrolSpeed()*c),u={x:s.x+a/l*h,z:s.z+o/l*h,heading:l>.2?Math.atan2(a,o):s.heading};if(this.spots(u,i))return s}}return null}flee(e,t,i){let s=e.x-t.x,r=e.z-t.z,a=Math.hypot(s,r)||1,o=of*i,l=e.x,c=e.z;wo(e,s/a*o,r/a*o),e.moving=Math.hypot(e.x-l,e.z-c)>1e-4,e.moving&&(e.heading=Math.atan2(e.x-l,e.z-c)),e.path=null}camAngle(){return Math.PI+Math.sin(this.t*.7)*.3}camSees(e){if(yh(e.x,e.z)!==this.camRoom)return!1;let t=e.x-this.cam.x,i=e.z-this.cam.z;if(Math.hypot(t,i)>Kr)return!1;let r=Math.atan2(t,i)-this.camAngle();return Math.abs(Math.atan2(Math.sin(r),Math.cos(r)))<.36}sight(){return(this.easy?5.2:7.5)+(this.alertT>0?1.6:0)+(this.gemAlarm?uf.sight:0)-(this.darkT>0?Io.darkCut:0)-nf(this.gear.socks||0)}patrolSpeed(){return(this.easy?2.2:2.6)*(this.alertT>0?1.15:1)*(this.gemAlarm?uf.speed:1)*(this.level.fastGuards?1.12:1)}spots(e,t){if(this.phase!=="play"||this.testCalm||t!==this.player||t.nabbed>0)return!1;let i=this.sight()-(t.small?.8:0),s=t.x-e.x,r=t.z-e.z,a=Math.hypot(s,r);if(a>i)return!1;let o=Math.atan2(s,r)-e.heading;return(Math.abs(Math.atan2(Math.sin(o),Math.cos(o)))<.75||a<1.4)&&jr(e.x,e.z,t.x,t.z)&&!this.smoked(e,t)}smoked(e,t){for(let i of this.smokes){if(Math.hypot(t.x-i.x,t.z-i.z)<i.r)return!0;let s=t.x-e.x,r=t.z-e.z,a=s*s+r*r||1,o=Math.max(0,Math.min(1,((i.x-e.x)*s+(i.z-e.z)*r)/a));if(Math.hypot(i.x-(e.x+s*o),i.z-(e.z+r*o))<i.r*.85)return!0}return!1}pickLoot(){for(let e of this.loot)if(!e.gone){for(let t of this.chars)if(Math.hypot(t.x-e.x,t.z-e.z)<.85){e.gone=!0,e.by=t.id,this.emit("loot",{who:t.id,value:e.value,kind:e.kind,i:e.i});break}}}bag(e){return this.loot.reduce((t,i)=>t+(i.gone&&i.by===e.id?i.value:0),0)}useGadget(e){if(this.phase!=="play"||!(this.uses[e]>0))return!1;let t=this.player;if(e==="duck"){let i=t.x,s=t.z,r=Math.sin(t.heading),a=Math.cos(t.heading);for(let l=.25;l<=Ro.range;l+=.25){let c=t.x+r*l,h=t.z+a*l;if(!zt(c,h,.2))break;i=c,s=h}this.ducks.push({x:i,z:s,t:Ro.time});let o=0;for(let l of this.guards)l.state==="chase"||Math.hypot(l.x-i,l.z-s)>Ro.hear||(l.state="investigate",l.duck=this.ducks[this.ducks.length-1],l.path=null,l.repath=0,l.arrived=!1,o++);this.emit("gadget",{id:e,x:i,z:s,lured:o})}else if(e==="smoke")this.smokes.push({x:t.x,z:t.z,r:ea.r,t:ea.time}),this.emit("gadget",{id:e,x:t.x,z:t.z});else return!1;return this.uses[e]--,this.gadgetsUsed.add(e),!0}updateGuards(e){for(let t of this.guards){if(t.cool=Math.max(0,t.cool-e),t.alert=Math.max(0,t.alert-e),(t.state==="patrol"||t.state==="investigate")&&t.cool<=0){let s=-1,r=99;for(let a of this.chars){if(!this.spots(t,a))continue;let o=Math.hypot(a.x-t.x,a.z-t.z);o<r&&(r=o,s=a.id)}s>=0&&(t.duck=null,t.state="notice",t.target=s,t.noticeT=(this.easy?cf.easy:cf.normal)*(this.chars[s].gadget==="hack"?hf.byteStare:1),t.path=null,this.emit("notice",{who:s}))}if(t.state==="notice"){let s=this.chars[t.target];t.heading=Math.atan2(s.x-t.x,s.z-t.z),t.noticeT-=e,s.nabbed>0?(t.state="return",t.path=null):t.noticeT<=0&&(this.spots(t,s)?(t.state="chase",t.chaseT=0,t.lostT=0,t.alert=1.2,t.seenX=void 0,t.wasHid=!1,this.emit("spotted",{who:s.id})):(t.state="return",t.path=null,t.cool=1,this.emit("phew",{who:s.id})))}let i=this.alertT>0?1.15:1;if(t.state==="chase"&&this.chars[t.target].nabbed>0&&(t.state="return",t.path=null,t.cool=2),t.state==="chase"){let s=this.chars[t.target],r=Math.hypot(s.x-t.x,s.z-t.z);t.chaseT+=e;let a=this.smoked(t,s);if(t.lostT=this.spots(t,s)||r<6&&jr(t.x,t.z,s.x,s.z)&&!a?0:t.lostT+e,(!a||t.seenX===void 0)&&(t.seenX=s.x,t.seenZ=s.z),t.lostT>1.2||t.chaseT>5.5){t.state="return",t.path=null,t.cool=2;let o=this.shook<rf?sf:0;this.shook++,this.emit("shook",{who:s.id,coins:o})}else{t.repath-=e,a&&!t.wasHid&&(t.path=null),t.wasHid=a,(t.repath<=0||!t.path)&&(t.repath=.4,t.path=a?Vn(t.x,t.z,t.seenX,t.seenZ):Vn(t.x,t.z,s.x,s.z),t.pi=0);let o=this.smokes.some(l=>Math.hypot(t.x-l.x,t.z-l.z)<l.r)?.5:1;this.followPath(t,e,(this.easy?4:4.9)*i*o),r<.85&&!a&&(this.catchKid(s,"guard"),t.state="return",t.path=null,t.cool=3)}}if(t.state==="investigate"){let s=t.duck;if(!s||s.t<=0)t.state="return",t.path=null,t.duck=null;else if(Math.hypot(s.x-t.x,s.z-t.z)>1.5&&!t.arrived)t.path||(t.path=Vn(t.x,t.z,s.x,s.z),t.pi=0),t.path?this.followPath(t,e,this.patrolSpeed()*1.3)&&(t.path=null,t.arrived=!0):(t.state="return",t.duck=null);else{let a=Math.atan2(s.x-t.x,s.z-t.z),o=Math.atan2(Math.sin(a-t.heading),Math.cos(a-t.heading));t.heading+=o*Math.min(1,e*6)}}if(t.state==="return"){if(!t.path){let s=t.route[t.wi];t.path=Vn(t.x,t.z,s.x,s.z),t.pi=0,t.path||(t.x=s.x,t.z=s.z,t.state="patrol")}t.path&&this.followPath(t,e,2.6)&&(t.state="patrol")}if(t.state==="patrol"){let s=t.route[t.wi],r=s.x-t.x,a=s.z-t.z,o=Math.hypot(r,a),l=this.patrolSpeed()*e;if(o<=l)t.x=s.x,t.z=s.z,t.wi=(t.wi+1)%t.route.length;else{t.x+=r/o*l,t.z+=a/o*l;let c=Math.atan2(r,a),h=Math.atan2(Math.sin(c-t.heading),Math.cos(c-t.heading));t.heading+=h*Math.min(1,e*5)}}}}catchKid(e,t){let i=this.chars.filter(l=>l!==e&&!(l.nabbed>0)),s=e.rescuedAt!==void 0&&this.t-e.rescuedAt<Po.again,r=t==="guard"&&i.length>0&&!s;r?(e.nabbed=Po.time,e.freeT=0,e.path=null,e.moving=!1,e.vx=e.vz=0):this.sendHome(e),this.stats.caught++;let a=e.carrying;e.carrying=!1,a&&(this.gems[this.realGem].gone=!1);let o=0;for(let l of this.loot)l.gone&&l.by===e.id&&(l.gone=!1,l.by=-1,o+=l.value);if(this.emit("caught",{who:e.id,by:t,dropped:a,lost:o,nabbed:r,again:s,you:e===this.player}),r&&e===this.player){let l=i.sort((c,h)=>Math.hypot(c.x-e.x,c.z-e.z)-Math.hypot(h.x-e.x,h.z-e.z))[0];this.active=l.id,this.stats.swaps++,this.emit("swap",{who:l.id,forced:!0})}}sendHome(e){let t=_o[e.id];e.x=t.x,e.z=t.z,e.path=null,e.moving=!1,e.heading=Math.PI,e.nabbed=0,e.freeT=0,e.vx=e.vz=0}updateNabbed(e){for(let t of this.chars){if(!(t.nabbed>0))continue;let i=this.player;if(i!==t&&Math.hypot(i.x-t.x,i.z-t.z)<Po.reach){if(t.freeT=(t.freeT||0)+e,t.freeT>=Po.hold){t.nabbed=0,t.freeT=0,t.rescuedAt=this.t,this.rescues=(this.rescues||0)+1,this.emit("rescued",{who:t.id,by:i.id});continue}}else t.freeT=0;t.nabbed-=e,t.nabbed<=0&&(this.sendHome(t),this.emit("sent",{who:t.id}))}}switchTo(e){return this.phase!=="play"||e===this.active||e<0||e>2?!1:this.chars[e].nabbed>0?(this.emit("netted",{who:e}),!1):(this.chars[this.active].moving=!1,this.active=e,this.stats.swaps++,this.emit("swap",{who:e}),!0)}handOff(e,t=6){if(this.phase!=="play"||e===this.active||!this.chars[e]||this.chars[e].nabbed>0)return!1;let i=this.player,s=this.chars[e];if(Math.hypot(s.x-i.x,s.z-i.z)>t)return!1;let r=i.x,a=i.z,o=i.heading;return i.x=s.x,i.z=s.z,s.x=r,s.z=a,s.heading=o,s.path=null,i.path=null,this.switchTo(e)?(this.emit("stepin",{who:e}),!0):!1}cycle(e=1){return this.switchTo((this.active+e+3)%3)}toggleFollow(){this.followOn=!this.followOn;for(let e of this.chars)e.path=null,e.repath=0;return this.emit("follow",{on:this.followOn}),this.followOn}nearby(){if(this.phase!=="play")return null;let e=this.player,t=s=>Math.hypot(s.x-e.x,s.z-e.z),i=null;for(let s of Yt)this.doors[s.id]||s.id==="vault"&&this.vaultPicked||t(s.spot)<1.9&&(!i||t(s.spot)<t(i.spot))&&(i=s);if(i)return{kind:"lock",door:i,ok:e.gadget==="lock"};if(this.vaultPicked&&!this.doors.vault&&t(Os)<1.5)return{kind:"keypad",ok:e.gadget==="hack"};if((this.lasersOn||this.cameraOn)&&t(Rn)<1.7)return{kind:"hack",ok:e.gadget==="hack"};for(let s of vi)if(t(s)<1.3)return{kind:"vent",vent:s,ok:e.gadget==="vent"};for(let s=0;s<this.clueSpots.length;s++)if(!this.found[s]&&t(this.clueSpots[s])<1.7)return{kind:"clue",i:s,ok:!0};for(let s of this.suspects)if(t(s)<1.8)return{kind:"talk",who:s.i,ok:!0,again:this.talked[s.i]};if(!this.carrier){let s=null;for(let r of this.gems)!r.gone&&t(r)<1.25&&(!s||t(r)<t(s))&&(s=r);if(s)return{kind:"gem",gem:s,ok:!0,camera:this.cameraOn}}return null}unlock(e){return this.player.gadget!=="lock"||this.doors[e]===void 0||this.doors[e]?!1:(this.gadgetsUsed.add("lock"),e==="vault"&&this.level.vaultHack?this.vaultPicked?!1:(this.vaultPicked=!0,this.emit("picked",{id:e}),!0):(this.doors[e]=!0,Mo(e,!0),this.emit("unlocked",{id:e}),!0))}keypad(){return this.player.gadget!=="hack"||!this.vaultPicked||this.doors.vault?!1:(this.doors.vault=!0,Mo("vault",!0),this.gadgetsUsed.add("hack"),this.emit("unlocked",{id:"vault"}),!0)}hack(){return this.player.gadget!=="hack"||!this.lasersOn&&!this.cameraOn?!1:(this.lasersOn=!1,this.cameraOn=!1,gh(!1),this.gadgetsUsed.add("hack"),this.pagesFound[0]=!0,this.emit("hacked",{page:this.case.pages[0]}),!0)}crawl(e){let t=this.player,i=vi.find(r=>r.id===e);if(t.gadget!=="vent"||!i)return!1;let s=vi.find(r=>r.id===i.to);return t.x=s.x,t.z=s.z,t.path=null,this.gadgetsUsed.add("vent"),this.vents++,this.emit("vent",{from:i.id,to:s.id}),!0}readClue(e){if(this.found[e]===void 0||this.found[e])return!1;this.found[e]=!0;let t=this.case.pages[e+1];return t&&(this.pagesFound[e+1]=!0),this.emit("clue",{i:e,text:this.clues[e].text,page:t}),!0}talk(e){if(!this.suspects[e])return!1;let t=!this.talked[e];return this.talked[e]=!0,this.emit("talk",{who:e,text:this.case.claims[e].text,first:t}),!0}accuse(e){if(this.phase!=="over"||this.accused>=0||!this.suspects[e])return null;this.accused=e;let t=e===this.case.culprit;return this.result.solved=t,this.emit("accused",{who:e,solved:t}),t}grab(e){let t=this.gems[e],i=this.player;if(!t||t.gone||this.carrier||this.phase!=="play")return null;if(this.cameraOn)return this.catchKid(i,"camera"),"camera";if(e!==this.realGem){t.gone=!0,this.stats.wrongGrabs++,this.alertT=Sx;for(let s of this.guards)s.alert=1.5;return this.emit("fake",{i:e}),"fake"}return i.carrying=!0,t.gone=!0,this.gemAlarm=!0,this.emit("real",{i:e}),"real"}shookCoins(){return Math.min(this.shook,rf)*sf}end(){this.phase="over";let e=1+(this.stats.caught===0?1:0)+(this.stats.wrongGrabs===0?1:0);this.result={crewWins:!0,kind:"escaped",time:this.t,stars:e,caught:this.stats.caught,wrongGrabs:this.stats.wrongGrabs,loot:this.chars.reduce((t,i)=>t+this.bag(i),0),lootFound:this.loot.filter(t=>t.gone).length,coins:this.chars.reduce((t,i)=>t+this.bag(i),0)+e*10+this.shookCoins(),shook:this.shook,gadgets:this.gadgetsUsed.size,level:this.level.n,daily:this.daily,tricky:!this.easy,vents:this.vents,solved:!1},this.emit("over",this.result)}};var jf=0,hu=1,Qf=2;var Qa=1,ep=2,di=3,Ai=0,$t=1,ln=2,fi=0,fs=1,Jn=2,uu=3,du=4,tp=5,Xi=100,np=101,ip=102,sp=103,rp=104,ap=200,op=201,lp=202,cp=203,cl=204,hl=205,hp=206,up=207,dp=208,fp=209,pp=210,mp=211,xp=212,gp=213,yp=214,zl=0,Bl=1,Vl=2,ps=3,Hl=4,Gl=5,Wl=6,Xl=7,$l=0,vp=1,bp=2,jn=0,_p=1,Mp=2,Sp=3,wp=4,Tp=5,Ep=6,Ap=7,jh="attached",Cp="detached",fu=300,_s=301,Ms=302,ql=303,Yl=304,eo=306,ul=1e3,hi=1001,dl=1002,Zt=1003,Rp=1004;var to=1005;var Mn=1006,Zl=1007;var Ki=1008;var Qn=1009,pu=1010,mu=1011,Tr=1012,Kl=1013,Ji=1014,Fn=1015,Ss=1016,Jl=1017,jl=1018,Er=1020,xu=35902,gu=35899,yu=1021,vu=1022,En=1023,cr=1026,Ar=1027,ws=1028,Ql=1029,ec=1030,tc=1031;var nc=1033,no=33776,io=33777,so=33778,ro=33779,ic=35840,sc=35841,rc=35842,ac=35843,oc=36196,lc=37492,cc=37496,hc=37808,uc=37809,dc=37810,fc=37811,pc=37812,mc=37813,xc=37814,gc=37815,yc=37816,vc=37817,bc=37818,_c=37819,Mc=37820,Sc=37821,wc=36492,Tc=36494,Ec=36495,Ac=36283,Cc=36284,Rc=36285,Pc=36286;var ga=2300,fl=2301,ll=2302,Qh=2400,eu=2401,tu=2402;var Pp=3200,Ip=3201;var Ic=0,Lp=1,ei="",en="srgb",ms="srgb-linear",ya="linear",vt="srgb";var ds=7680;var nu=519,kp=512,Dp=513,Np=514,bu=515,Up=516,Fp=517,Op=518,zp=519,pl=35044;var _u="300 es",$n=2e3,va=2001;function Mu(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function ba(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Bp(){let n=ba("canvas");return n.style.display="block",n}var mf={},hr=null;function _a(...n){let e="THREE."+n.shift();hr?hr("log",e,...n):console.log(e,...n)}function He(...n){let e="THREE."+n.shift();hr?hr("warn",e,...n):console.warn(e,...n)}function at(...n){let e="THREE."+n.shift();hr?hr("error",e,...n):console.error(e,...n)}function ur(...n){let e=n.join(" ");e in mf||(mf[e]=!0,He(...n))}function Vp(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var Ci=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},jt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],xf=1234567,fa=Math.PI/180,dr=180/Math.PI;function qn(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(jt[n&255]+jt[n>>8&255]+jt[n>>16&255]+jt[n>>24&255]+"-"+jt[e&255]+jt[e>>8&255]+"-"+jt[e>>16&15|64]+jt[e>>24&255]+"-"+jt[t&63|128]+jt[t>>8&255]+"-"+jt[t>>16&255]+jt[t>>24&255]+jt[i&255]+jt[i>>8&255]+jt[i>>16&255]+jt[i>>24&255]).toLowerCase()}function ot(n,e,t){return Math.max(e,Math.min(t,n))}function Su(n,e){return(n%e+e)%e}function Cx(n,e,t,i,s){return i+(n-e)*(s-i)/(t-e)}function Rx(n,e,t){return n!==e?(t-n)/(e-n):0}function pa(n,e,t){return(1-t)*n+t*e}function Px(n,e,t,i){return pa(n,e,1-Math.exp(-t*i))}function Ix(n,e=1){return e-Math.abs(Su(n,e*2)-e)}function Lx(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function kx(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function Dx(n,e){return n+Math.floor(Math.random()*(e-n+1))}function Nx(n,e){return n+Math.random()*(e-n)}function Ux(n){return n*(.5-Math.random())}function Fx(n){n!==void 0&&(xf=n);let e=xf+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Ox(n){return n*fa}function zx(n){return n*dr}function Bx(n){return(n&n-1)===0&&n!==0}function Vx(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function Hx(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function Gx(n,e,t,i,s){let r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+i)/2),h=a((e+i)/2),u=r((e-i)/2),f=a((e-i)/2),d=r((i-e)/2),p=a((i-e)/2);switch(s){case"XYX":n.set(o*h,l*u,l*f,o*c);break;case"YZY":n.set(l*f,o*h,l*u,o*c);break;case"ZXZ":n.set(l*u,l*f,o*h,o*c);break;case"XZX":n.set(o*h,l*p,l*d,o*c);break;case"YXY":n.set(l*d,o*h,l*p,o*c);break;case"ZYZ":n.set(l*p,l*d,o*h,o*c);break;default:He("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Xn(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function yt(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var Cr={DEG2RAD:fa,RAD2DEG:dr,generateUUID:qn,clamp:ot,euclideanModulo:Su,mapLinear:Cx,inverseLerp:Rx,lerp:pa,damp:Px,pingpong:Ix,smoothstep:Lx,smootherstep:kx,randInt:Dx,randFloat:Nx,randFloatSpread:Ux,seededRandom:Fx,degToRad:Ox,radToDeg:zx,isPowerOfTwo:Bx,ceilPowerOfTwo:Vx,floorPowerOfTwo:Hx,setQuaternionFromProperEuler:Gx,normalize:yt,denormalize:Xn},ve=class n{constructor(e=0,t=0){n.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=ot(this.x,e.x,t.x),this.y=ot(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=ot(this.x,e,t),this.y=ot(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ot(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(ot(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},fn=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,o){let l=i[s+0],c=i[s+1],h=i[s+2],u=i[s+3],f=r[a+0],d=r[a+1],p=r[a+2],g=r[a+3];if(o<=0){e[t+0]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u;return}if(o>=1){e[t+0]=f,e[t+1]=d,e[t+2]=p,e[t+3]=g;return}if(u!==g||l!==f||c!==d||h!==p){let x=l*f+c*d+h*p+u*g;x<0&&(f=-f,d=-d,p=-p,g=-g,x=-x);let m=1-o;if(x<.9995){let y=Math.acos(x),b=Math.sin(y);m=Math.sin(m*y)/b,o=Math.sin(o*y)/b,l=l*m+f*o,c=c*m+d*o,h=h*m+p*o,u=u*m+g*o}else{l=l*m+f*o,c=c*m+d*o,h=h*m+p*o,u=u*m+g*o;let y=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=y,c*=y,h*=y,u*=y}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,i,s,r,a){let o=i[s],l=i[s+1],c=i[s+2],h=i[s+3],u=r[a],f=r[a+1],d=r[a+2],p=r[a+3];return e[t]=o*p+h*u+l*d-c*f,e[t+1]=l*p+h*f+c*u-o*d,e[t+2]=c*p+h*d+o*f-l*u,e[t+3]=h*p-o*u-l*f-c*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(s/2),u=o(r/2),f=l(i/2),d=l(s/2),p=l(r/2);switch(a){case"XYZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"YXZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"ZXY":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"ZYX":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"YZX":this._x=f*h*u+c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u-f*d*p;break;case"XZY":this._x=f*h*u-c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u+f*d*p;break;default:He("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],u=t[10],f=i+o+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(a-s)*d}else if(i>o&&i>u){let d=2*Math.sqrt(1+i-o-u);this._w=(h-l)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+c)/d}else if(o>u){let d=2*Math.sqrt(1+o-i-u);this._w=(r-c)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+u-i-o);this._w=(a-s)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(ot(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=i*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-i*c,this._z=r*h+a*c+i*l-s*o,this._w=a*h-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t<=0)return this;if(t>=1)return this.copy(e);let i=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},N=class n{constructor(e=0,t=0,i=0){n.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(gf.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(gf.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*i),h=2*(o*t-r*s),u=2*(r*i-a*t);return this.x=t+l*c+a*u-o*h,this.y=i+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=ot(this.x,e.x,t.x),this.y=ot(this.y,e.y,t.y),this.z=ot(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=ot(this.x,e,t),this.y=ot(this.y,e,t),this.z=ot(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ot(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return wh.copy(this).projectOnVector(e),this.sub(wh)}reflect(e){return this.sub(wh.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(ot(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},wh=new N,gf=new fn,tt=class n{constructor(e,t,i,s,r,a,o,l,c){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c)}set(e,t,i,s,r,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],u=i[7],f=i[2],d=i[5],p=i[8],g=s[0],x=s[3],m=s[6],y=s[1],b=s[4],S=s[7],M=s[2],v=s[5],A=s[8];return r[0]=a*g+o*y+l*M,r[3]=a*x+o*b+l*v,r[6]=a*m+o*S+l*A,r[1]=c*g+h*y+u*M,r[4]=c*x+h*b+u*v,r[7]=c*m+h*S+u*A,r[2]=f*g+d*y+p*M,r[5]=f*x+d*b+p*v,r[8]=f*m+d*S+p*A,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-i*r*h+i*o*l+s*r*c-s*a*l}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,f=o*l-h*r,d=c*r-a*l,p=t*u+i*f+s*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/p;return e[0]=u*g,e[1]=(s*c-h*i)*g,e[2]=(o*i-s*a)*g,e[3]=f*g,e[4]=(h*t-s*l)*g,e[5]=(s*r-o*t)*g,e[6]=d*g,e[7]=(i*l-c*t)*g,e[8]=(a*t-i*r)*g,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(Th.makeScale(e,t)),this}rotate(e){return this.premultiply(Th.makeRotation(-e)),this}translate(e,t){return this.premultiply(Th.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Th=new tt,yf=new tt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),vf=new tt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Wx(){let n={enabled:!0,workingColorSpace:ms,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===vt&&(s.r=Ei(s.r),s.g=Ei(s.g),s.b=Ei(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===vt&&(s.r=or(s.r),s.g=or(s.g),s.b=or(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ei?ya:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return ur("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return ur("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[ms]:{primaries:e,whitePoint:i,transfer:ya,toXYZ:yf,fromXYZ:vf,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:en},outputColorSpaceConfig:{drawingBufferColorSpace:en}},[en]:{primaries:e,whitePoint:i,transfer:vt,toXYZ:yf,fromXYZ:vf,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:en}}}),n}var dt=Wx();function Ei(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function or(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var Ws,ml=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{Ws===void 0&&(Ws=ba("canvas")),Ws.width=e.width,Ws.height=e.height;let s=Ws.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=Ws}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=ba("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Ei(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Ei(t[i]/255)*255):t[i]=Ei(t[i]);return{data:t,width:e.width,height:e.height}}else return He("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Xx=0,fr=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Xx++}),this.uuid=qn(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Eh(s[a].image)):r.push(Eh(s[a]))}else r=Eh(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function Eh(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?ml.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(He("Texture: Unable to serialize Texture."),{})}var $x=0,Ah=new N,on=class n extends Ci{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=hi,s=hi,r=Mn,a=Ki,o=En,l=Qn,c=n.DEFAULT_ANISOTROPY,h=ei){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:$x++}),this.uuid=qn(),this.name="",this.source=new fr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ve(0,0),this.repeat=new ve(1,1),this.center=new ve(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new tt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Ah).x}get height(){return this.source.getSize(Ah).y}get depth(){return this.source.getSize(Ah).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){He(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){He(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==fu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case ul:e.x=e.x-Math.floor(e.x);break;case hi:e.x=e.x<0?0:1;break;case dl:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case ul:e.y=e.y-Math.floor(e.y);break;case hi:e.y=e.y<0?0:1;break;case dl:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};on.DEFAULT_IMAGE=null;on.DEFAULT_MAPPING=fu;on.DEFAULT_ANISOTROPY=1;var Tt=class n{constructor(e=0,t=0,i=0,s=1){n.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,l=e.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],p=l[9],g=l[2],x=l[6],m=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-g)<.01&&Math.abs(p-x)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+g)<.1&&Math.abs(p+x)<.1&&Math.abs(c+d+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let b=(c+1)/2,S=(d+1)/2,M=(m+1)/2,v=(h+f)/4,A=(u+g)/4,P=(p+x)/4;return b>S&&b>M?b<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(b),s=v/i,r=A/i):S>M?S<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(S),i=v/s,r=P/s):M<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(M),i=A/r,s=P/r),this.set(i,s,r,t),this}let y=Math.sqrt((x-p)*(x-p)+(u-g)*(u-g)+(f-h)*(f-h));return Math.abs(y)<.001&&(y=1),this.x=(x-p)/y,this.y=(u-g)/y,this.z=(f-h)/y,this.w=Math.acos((c+d+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=ot(this.x,e.x,t.x),this.y=ot(this.y,e.y,t.y),this.z=ot(this.z,e.z,t.z),this.w=ot(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=ot(this.x,e,t),this.y=ot(this.y,e,t),this.z=ot(this.z,e,t),this.w=ot(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ot(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},xl=class extends Ci{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Mn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new Tt(0,0,e,t),this.scissorTest=!1,this.viewport=new Tt(0,0,e,t);let s={width:e,height:t,depth:i.depth},r=new on(s);this.textures=[];let a=i.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview}_setTextureOptions(e={}){let t={minFilter:Mn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new fr(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},ui=class extends xl{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},Ma=class extends on{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Zt,this.minFilter=Zt,this.wrapR=hi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var gl=class extends on{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Zt,this.minFilter=Zt,this.wrapR=hi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Yn=class{constructor(e=new N(1/0,1/0,1/0),t=new N(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(Hn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(Hn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=Hn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Hn):Hn.fromBufferAttribute(r,a),Hn.applyMatrix4(e.matrixWorld),this.expandByPoint(Hn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Do.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Do.copy(i.boundingBox)),Do.applyMatrix4(e.matrixWorld),this.union(Do)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Hn),Hn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(ia),No.subVectors(this.max,ia),Xs.subVectors(e.a,ia),$s.subVectors(e.b,ia),qs.subVectors(e.c,ia),zi.subVectors($s,Xs),Bi.subVectors(qs,$s),ls.subVectors(Xs,qs);let t=[0,-zi.z,zi.y,0,-Bi.z,Bi.y,0,-ls.z,ls.y,zi.z,0,-zi.x,Bi.z,0,-Bi.x,ls.z,0,-ls.x,-zi.y,zi.x,0,-Bi.y,Bi.x,0,-ls.y,ls.x,0];return!Ch(t,Xs,$s,qs,No)||(t=[1,0,0,0,1,0,0,0,1],!Ch(t,Xs,$s,qs,No))?!1:(Uo.crossVectors(zi,Bi),t=[Uo.x,Uo.y,Uo.z],Ch(t,Xs,$s,qs,No))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Hn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Hn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(bi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),bi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),bi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),bi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),bi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),bi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),bi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),bi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(bi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},bi=[new N,new N,new N,new N,new N,new N,new N,new N],Hn=new N,Do=new Yn,Xs=new N,$s=new N,qs=new N,zi=new N,Bi=new N,ls=new N,ia=new N,No=new N,Uo=new N,cs=new N;function Ch(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){cs.fromArray(n,r);let o=s.x*Math.abs(cs.x)+s.y*Math.abs(cs.y)+s.z*Math.abs(cs.z),l=e.dot(cs),c=t.dot(cs),h=i.dot(cs);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var qx=new Yn,sa=new N,Rh=new N,Sn=class{constructor(e=new N,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):qx.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;sa.subVectors(e,this.center);let t=sa.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(sa,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Rh.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(sa.copy(e.center).add(Rh)),this.expandByPoint(sa.copy(e.center).sub(Rh))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},_i=new N,Ph=new N,Fo=new N,Vi=new N,Ih=new N,Oo=new N,Lh=new N,pr=class{constructor(e=new N,t=new N(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,_i)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=_i.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(_i.copy(this.origin).addScaledVector(this.direction,t),_i.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){Ph.copy(e).add(t).multiplyScalar(.5),Fo.copy(t).sub(e).normalize(),Vi.copy(this.origin).sub(Ph);let r=e.distanceTo(t)*.5,a=-this.direction.dot(Fo),o=Vi.dot(this.direction),l=-Vi.dot(Fo),c=Vi.lengthSq(),h=Math.abs(1-a*a),u,f,d,p;if(h>0)if(u=a*l-o,f=a*o-l,p=r*h,u>=0)if(f>=-p)if(f<=p){let g=1/h;u*=g,f*=g,d=u*(u+a*f+2*o)+f*(a*u+f+2*l)+c}else f=r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f<=-p?(u=Math.max(0,-(-a*r+o)),f=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c):f<=p?(u=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(u=Math.max(0,-(a*r+o)),f=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c);else f=a>0?-r:r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Ph).addScaledVector(Fo,f),d}intersectSphere(e,t){_i.subVectors(e.center,this.origin);let i=_i.dot(this.direction),s=_i.dot(_i)-i*i,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(i=(e.min.x-f.x)*c,s=(e.max.x-f.x)*c):(i=(e.max.x-f.x)*c,s=(e.min.x-f.x)*c),h>=0?(r=(e.min.y-f.y)*h,a=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,a=(e.min.y-f.y)*h),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(e.min.z-f.z)*u,l=(e.max.z-f.z)*u):(o=(e.max.z-f.z)*u,l=(e.min.z-f.z)*u),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,_i)!==null}intersectTriangle(e,t,i,s,r){Ih.subVectors(t,e),Oo.subVectors(i,e),Lh.crossVectors(Ih,Oo);let a=this.direction.dot(Lh),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Vi.subVectors(this.origin,e);let l=o*this.direction.dot(Oo.crossVectors(Vi,Oo));if(l<0)return null;let c=o*this.direction.dot(Ih.cross(Vi));if(c<0||l+c>a)return null;let h=-o*Vi.dot(Lh);return h<0?null:this.at(h/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},nt=class n{constructor(e,t,i,s,r,a,o,l,c,h,u,f,d,p,g,x){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c,h,u,f,d,p,g,x)}set(e,t,i,s,r,a,o,l,c,h,u,f,d,p,g,x){let m=this.elements;return m[0]=e,m[4]=t,m[8]=i,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=u,m[14]=f,m[3]=d,m[7]=p,m[11]=g,m[15]=x,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,i=e.elements,s=1/Ys.setFromMatrixColumn(e,0).length(),r=1/Ys.setFromMatrixColumn(e,1).length(),a=1/Ys.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let f=a*h,d=a*u,p=o*h,g=o*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=d+p*c,t[5]=f-g*c,t[9]=-o*l,t[2]=g-f*c,t[6]=p+d*c,t[10]=a*l}else if(e.order==="YXZ"){let f=l*h,d=l*u,p=c*h,g=c*u;t[0]=f+g*o,t[4]=p*o-d,t[8]=a*c,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=d*o-p,t[6]=g+f*o,t[10]=a*l}else if(e.order==="ZXY"){let f=l*h,d=l*u,p=c*h,g=c*u;t[0]=f-g*o,t[4]=-a*u,t[8]=p+d*o,t[1]=d+p*o,t[5]=a*h,t[9]=g-f*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let f=a*h,d=a*u,p=o*h,g=o*u;t[0]=l*h,t[4]=p*c-d,t[8]=f*c+g,t[1]=l*u,t[5]=g*c+f,t[9]=d*c-p,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let f=a*l,d=a*c,p=o*l,g=o*c;t[0]=l*h,t[4]=g-f*u,t[8]=p*u+d,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=d*u+p,t[10]=f-g*u}else if(e.order==="XZY"){let f=a*l,d=a*c,p=o*l,g=o*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=f*u+g,t[5]=a*h,t[9]=d*u-p,t[2]=p*u-d,t[6]=o*h,t[10]=g*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Yx,e,Zx)}lookAt(e,t,i){let s=this.elements;return bn.subVectors(e,t),bn.lengthSq()===0&&(bn.z=1),bn.normalize(),Hi.crossVectors(i,bn),Hi.lengthSq()===0&&(Math.abs(i.z)===1?bn.x+=1e-4:bn.z+=1e-4,bn.normalize(),Hi.crossVectors(i,bn)),Hi.normalize(),zo.crossVectors(bn,Hi),s[0]=Hi.x,s[4]=zo.x,s[8]=bn.x,s[1]=Hi.y,s[5]=zo.y,s[9]=bn.y,s[2]=Hi.z,s[6]=zo.z,s[10]=bn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],u=i[5],f=i[9],d=i[13],p=i[2],g=i[6],x=i[10],m=i[14],y=i[3],b=i[7],S=i[11],M=i[15],v=s[0],A=s[4],P=s[8],T=s[12],_=s[1],k=s[5],O=s[9],G=s[13],q=s[2],ee=s[6],Q=s[10],ue=s[14],J=s[3],R=s[7],V=s[11],j=s[15];return r[0]=a*v+o*_+l*q+c*J,r[4]=a*A+o*k+l*ee+c*R,r[8]=a*P+o*O+l*Q+c*V,r[12]=a*T+o*G+l*ue+c*j,r[1]=h*v+u*_+f*q+d*J,r[5]=h*A+u*k+f*ee+d*R,r[9]=h*P+u*O+f*Q+d*V,r[13]=h*T+u*G+f*ue+d*j,r[2]=p*v+g*_+x*q+m*J,r[6]=p*A+g*k+x*ee+m*R,r[10]=p*P+g*O+x*Q+m*V,r[14]=p*T+g*G+x*ue+m*j,r[3]=y*v+b*_+S*q+M*J,r[7]=y*A+b*k+S*ee+M*R,r[11]=y*P+b*O+S*Q+M*V,r[15]=y*T+b*G+S*ue+M*j,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],f=e[10],d=e[14],p=e[3],g=e[7],x=e[11],m=e[15];return p*(+r*l*u-s*c*u-r*o*f+i*c*f+s*o*d-i*l*d)+g*(+t*l*d-t*c*f+r*a*f-s*a*d+s*c*h-r*l*h)+x*(+t*c*u-t*o*d-r*a*u+i*a*d+r*o*h-i*c*h)+m*(-s*o*h-t*l*u+t*o*f+s*a*u-i*a*f+i*l*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],f=e[10],d=e[11],p=e[12],g=e[13],x=e[14],m=e[15],y=u*x*c-g*f*c+g*l*d-o*x*d-u*l*m+o*f*m,b=p*f*c-h*x*c-p*l*d+a*x*d+h*l*m-a*f*m,S=h*g*c-p*u*c+p*o*d-a*g*d-h*o*m+a*u*m,M=p*u*l-h*g*l-p*o*f+a*g*f+h*o*x-a*u*x,v=t*y+i*b+s*S+r*M;if(v===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/v;return e[0]=y*A,e[1]=(g*f*r-u*x*r-g*s*d+i*x*d+u*s*m-i*f*m)*A,e[2]=(o*x*r-g*l*r+g*s*c-i*x*c-o*s*m+i*l*m)*A,e[3]=(u*l*r-o*f*r-u*s*c+i*f*c+o*s*d-i*l*d)*A,e[4]=b*A,e[5]=(h*x*r-p*f*r+p*s*d-t*x*d-h*s*m+t*f*m)*A,e[6]=(p*l*r-a*x*r-p*s*c+t*x*c+a*s*m-t*l*m)*A,e[7]=(a*f*r-h*l*r+h*s*c-t*f*c-a*s*d+t*l*d)*A,e[8]=S*A,e[9]=(p*u*r-h*g*r-p*i*d+t*g*d+h*i*m-t*u*m)*A,e[10]=(a*g*r-p*o*r+p*i*c-t*g*c-a*i*m+t*o*m)*A,e[11]=(h*o*r-a*u*r-h*i*c+t*u*c+a*i*d-t*o*d)*A,e[12]=M*A,e[13]=(h*g*s-p*u*s+p*i*f-t*g*f-h*i*x+t*u*x)*A,e[14]=(p*o*s-a*g*s-p*i*l+t*g*l+a*i*x-t*o*x)*A,e[15]=(a*u*s-h*o*s+h*i*l-t*u*l-a*i*f+t*o*f)*A,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+i,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,u=o+o,f=r*c,d=r*h,p=r*u,g=a*h,x=a*u,m=o*u,y=l*c,b=l*h,S=l*u,M=i.x,v=i.y,A=i.z;return s[0]=(1-(g+m))*M,s[1]=(d+S)*M,s[2]=(p-b)*M,s[3]=0,s[4]=(d-S)*v,s[5]=(1-(f+m))*v,s[6]=(x+y)*v,s[7]=0,s[8]=(p+b)*A,s[9]=(x-y)*A,s[10]=(1-(f+g))*A,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements,r=Ys.set(s[0],s[1],s[2]).length(),a=Ys.set(s[4],s[5],s[6]).length(),o=Ys.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],Gn.copy(this);let c=1/r,h=1/a,u=1/o;return Gn.elements[0]*=c,Gn.elements[1]*=c,Gn.elements[2]*=c,Gn.elements[4]*=h,Gn.elements[5]*=h,Gn.elements[6]*=h,Gn.elements[8]*=u,Gn.elements[9]*=u,Gn.elements[10]*=u,t.setFromRotationMatrix(Gn),i.x=r,i.y=a,i.z=o,this}makePerspective(e,t,i,s,r,a,o=$n,l=!1){let c=this.elements,h=2*r/(t-e),u=2*r/(i-s),f=(t+e)/(t-e),d=(i+s)/(i-s),p,g;if(l)p=r/(a-r),g=a*r/(a-r);else if(o===$n)p=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===va)p=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,a,o=$n,l=!1){let c=this.elements,h=2/(t-e),u=2/(i-s),f=-(t+e)/(t-e),d=-(i+s)/(i-s),p,g;if(l)p=1/(a-r),g=a/(a-r);else if(o===$n)p=-2/(a-r),g=-(a+r)/(a-r);else if(o===va)p=-1/(a-r),g=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=p,c[14]=g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},Ys=new N,Gn=new nt,Yx=new N(0,0,0),Zx=new N(1,1,1),Hi=new N,zo=new N,bn=new N,bf=new nt,_f=new fn,pn=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],f=s[6],d=s[10];switch(t){case"XYZ":this._y=Math.asin(ot(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ot(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(ot(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ot(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(ot(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-ot(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:He("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return bf.makeRotationFromQuaternion(e),this.setFromRotationMatrix(bf,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return _f.setFromEuler(this),this.setFromQuaternion(_f,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};pn.DEFAULT_ORDER="XYZ";var Sa=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Kx=0,Mf=new N,Zs=new fn,Mi=new nt,Bo=new N,ra=new N,Jx=new N,jx=new fn,Sf=new N(1,0,0),wf=new N(0,1,0),Tf=new N(0,0,1),Ef={type:"added"},Qx={type:"removed"},Ks={type:"childadded",child:null},kh={type:"childremoved",child:null},Vt=class n extends Ci{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Kx++}),this.uuid=qn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new N,t=new pn,i=new fn,s=new N(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new nt},normalMatrix:{value:new tt}}),this.matrix=new nt,this.matrixWorld=new nt,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Sa,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Zs.setFromAxisAngle(e,t),this.quaternion.multiply(Zs),this}rotateOnWorldAxis(e,t){return Zs.setFromAxisAngle(e,t),this.quaternion.premultiply(Zs),this}rotateX(e){return this.rotateOnAxis(Sf,e)}rotateY(e){return this.rotateOnAxis(wf,e)}rotateZ(e){return this.rotateOnAxis(Tf,e)}translateOnAxis(e,t){return Mf.copy(e).applyQuaternion(this.quaternion),this.position.add(Mf.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Sf,e)}translateY(e){return this.translateOnAxis(wf,e)}translateZ(e){return this.translateOnAxis(Tf,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Mi.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Bo.copy(e):Bo.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),ra.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Mi.lookAt(ra,Bo,this.up):Mi.lookAt(Bo,ra,this.up),this.quaternion.setFromRotationMatrix(Mi),s&&(Mi.extractRotation(s.matrixWorld),Zs.setFromRotationMatrix(Mi),this.quaternion.premultiply(Zs.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(at("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Ef),Ks.child=e,this.dispatchEvent(Ks),Ks.child=null):at("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Qx),kh.child=e,this.dispatchEvent(kh),kh.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Mi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Mi.multiply(e.parent.matrixWorld)),e.applyMatrix4(Mi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Ef),Ks.child=e,this.dispatchEvent(Ks),Ks.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ra,e,Jx),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ra,jx,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),f=a(e.skeletons),d=a(e.animations),p=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),f.length>0&&(i.skeletons=f),d.length>0&&(i.animations=d),p.length>0&&(i.nodes=p)}return i.object=s,i;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}};Vt.DEFAULT_UP=new N(0,1,0);Vt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Vt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Wn=new N,Si=new N,Dh=new N,wi=new N,Js=new N,js=new N,Af=new N,Nh=new N,Uh=new N,Fh=new N,Oh=new Tt,zh=new Tt,Bh=new Tt,Ti=class n{constructor(e=new N,t=new N,i=new N){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),Wn.subVectors(e,t),s.cross(Wn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){Wn.subVectors(s,t),Si.subVectors(i,t),Dh.subVectors(e,t);let a=Wn.dot(Wn),o=Wn.dot(Si),l=Wn.dot(Dh),c=Si.dot(Si),h=Si.dot(Dh),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(c*l-o*h)*f,p=(a*h-o*l)*f;return r.set(1-d-p,p,d)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,wi)===null?!1:wi.x>=0&&wi.y>=0&&wi.x+wi.y<=1}static getInterpolation(e,t,i,s,r,a,o,l){return this.getBarycoord(e,t,i,s,wi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,wi.x),l.addScaledVector(a,wi.y),l.addScaledVector(o,wi.z),l)}static getInterpolatedAttribute(e,t,i,s,r,a){return Oh.setScalar(0),zh.setScalar(0),Bh.setScalar(0),Oh.fromBufferAttribute(e,t),zh.fromBufferAttribute(e,i),Bh.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Oh,r.x),a.addScaledVector(zh,r.y),a.addScaledVector(Bh,r.z),a}static isFrontFacing(e,t,i,s){return Wn.subVectors(i,t),Si.subVectors(e,t),Wn.cross(Si).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Wn.subVectors(this.c,this.b),Si.subVectors(this.a,this.b),Wn.cross(Si).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,a,o;Js.subVectors(s,i),js.subVectors(r,i),Nh.subVectors(e,i);let l=Js.dot(Nh),c=js.dot(Nh);if(l<=0&&c<=0)return t.copy(i);Uh.subVectors(e,s);let h=Js.dot(Uh),u=js.dot(Uh);if(h>=0&&u<=h)return t.copy(s);let f=l*u-h*c;if(f<=0&&l>=0&&h<=0)return a=l/(l-h),t.copy(i).addScaledVector(Js,a);Fh.subVectors(e,r);let d=Js.dot(Fh),p=js.dot(Fh);if(p>=0&&d<=p)return t.copy(r);let g=d*c-l*p;if(g<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(i).addScaledVector(js,o);let x=h*p-d*u;if(x<=0&&u-h>=0&&d-p>=0)return Af.subVectors(r,s),o=(u-h)/(u-h+(d-p)),t.copy(s).addScaledVector(Af,o);let m=1/(x+g+f);return a=g*m,o=f*m,t.copy(i).addScaledVector(Js,a).addScaledVector(js,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Hp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Gi={h:0,s:0,l:0},Vo={h:0,s:0,l:0};function Vh(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var Ie=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=en){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,dt.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=dt.workingColorSpace){return this.r=e,this.g=t,this.b=i,dt.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=dt.workingColorSpace){if(e=Su(e,1),t=ot(t,0,1),i=ot(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=Vh(a,r,e+1/3),this.g=Vh(a,r,e),this.b=Vh(a,r,e-1/3)}return dt.colorSpaceToWorking(this,s),this}setStyle(e,t=en){function i(r){r!==void 0&&parseFloat(r)<1&&He("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:He("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);He("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=en){let i=Hp[e.toLowerCase()];return i!==void 0?this.setHex(i,t):He("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ei(e.r),this.g=Ei(e.g),this.b=Ei(e.b),this}copyLinearToSRGB(e){return this.r=or(e.r),this.g=or(e.g),this.b=or(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=en){return dt.workingToColorSpace(Qt.copy(this),e),Math.round(ot(Qt.r*255,0,255))*65536+Math.round(ot(Qt.g*255,0,255))*256+Math.round(ot(Qt.b*255,0,255))}getHexString(e=en){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=dt.workingColorSpace){dt.workingToColorSpace(Qt.copy(this),t);let i=Qt.r,s=Qt.g,r=Qt.b,a=Math.max(i,s,r),o=Math.min(i,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case i:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-i)/u+2;break;case r:l=(i-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=dt.workingColorSpace){return dt.workingToColorSpace(Qt.copy(this),t),e.r=Qt.r,e.g=Qt.g,e.b=Qt.b,e}getStyle(e=en){dt.workingToColorSpace(Qt.copy(this),e);let t=Qt.r,i=Qt.g,s=Qt.b;return e!==en?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Gi),this.setHSL(Gi.h+e,Gi.s+t,Gi.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Gi),e.getHSL(Vo);let i=pa(Gi.h,Vo.h,t),s=pa(Gi.s,Vo.s,t),r=pa(Gi.l,Vo.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Qt=new Ie;Ie.NAMES=Hp;var eg=0,Zn=class extends Ci{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:eg++}),this.uuid=qn(),this.name="",this.type="Material",this.blending=fs,this.side=Ai,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=cl,this.blendDst=hl,this.blendEquation=Xi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ie(0,0,0),this.blendAlpha=0,this.depthFunc=ps,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=nu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ds,this.stencilZFail=ds,this.stencilZPass=ds,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){He(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){He(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==fs&&(i.blending=this.blending),this.side!==Ai&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==cl&&(i.blendSrc=this.blendSrc),this.blendDst!==hl&&(i.blendDst=this.blendDst),this.blendEquation!==Xi&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==ps&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==nu&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ds&&(i.stencilFail=this.stencilFail),this.stencilZFail!==ds&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==ds&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Pt=class extends Zn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ie(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new pn,this.combine=$l,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var Bt=new N,Ho=new ve,tg=0,Rt=class{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:tg++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=pl,this.updateRanges=[],this.gpuType=Fn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Ho.fromBufferAttribute(this,t),Ho.applyMatrix3(e),this.setXY(t,Ho.x,Ho.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)Bt.fromBufferAttribute(this,t),Bt.applyMatrix3(e),this.setXYZ(t,Bt.x,Bt.y,Bt.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)Bt.fromBufferAttribute(this,t),Bt.applyMatrix4(e),this.setXYZ(t,Bt.x,Bt.y,Bt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Bt.fromBufferAttribute(this,t),Bt.applyNormalMatrix(e),this.setXYZ(t,Bt.x,Bt.y,Bt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Bt.fromBufferAttribute(this,t),Bt.transformDirection(e),this.setXYZ(t,Bt.x,Bt.y,Bt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=Xn(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=yt(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Xn(t,this.array)),t}setX(e,t){return this.normalized&&(t=yt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Xn(t,this.array)),t}setY(e,t){return this.normalized&&(t=yt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Xn(t,this.array)),t}setZ(e,t){return this.normalized&&(t=yt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Xn(t,this.array)),t}setW(e,t){return this.normalized&&(t=yt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=yt(t,this.array),i=yt(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=yt(t,this.array),i=yt(i,this.array),s=yt(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=yt(t,this.array),i=yt(i,this.array),s=yt(s,this.array),r=yt(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==pl&&(e.usage=this.usage),e}};var xs=class extends Rt{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var wa=class extends Rt{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var lt=class extends Rt{constructor(e,t,i){super(new Float32Array(e),t,i)}},ng=0,Pn=new nt,Hh=new Vt,Qs=new N,_n=new Yn,aa=new Yn,Xt=new N,Dt=class n extends Ci{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ng++}),this.uuid=qn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Mu(e)?wa:xs)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new tt().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Pn.makeRotationFromQuaternion(e),this.applyMatrix4(Pn),this}rotateX(e){return Pn.makeRotationX(e),this.applyMatrix4(Pn),this}rotateY(e){return Pn.makeRotationY(e),this.applyMatrix4(Pn),this}rotateZ(e){return Pn.makeRotationZ(e),this.applyMatrix4(Pn),this}translate(e,t,i){return Pn.makeTranslation(e,t,i),this.applyMatrix4(Pn),this}scale(e,t,i){return Pn.makeScale(e,t,i),this.applyMatrix4(Pn),this}lookAt(e){return Hh.lookAt(e),Hh.updateMatrix(),this.applyMatrix4(Hh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Qs).negate(),this.translate(Qs.x,Qs.y,Qs.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new lt(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&He("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Yn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){at("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new N(-1/0,-1/0,-1/0),new N(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];_n.setFromBufferAttribute(r),this.morphTargetsRelative?(Xt.addVectors(this.boundingBox.min,_n.min),this.boundingBox.expandByPoint(Xt),Xt.addVectors(this.boundingBox.max,_n.max),this.boundingBox.expandByPoint(Xt)):(this.boundingBox.expandByPoint(_n.min),this.boundingBox.expandByPoint(_n.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&at('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Sn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){at("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new N,1/0);return}if(e){let i=this.boundingSphere.center;if(_n.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];aa.setFromBufferAttribute(o),this.morphTargetsRelative?(Xt.addVectors(_n.min,aa.min),_n.expandByPoint(Xt),Xt.addVectors(_n.max,aa.max),_n.expandByPoint(Xt)):(_n.expandByPoint(aa.min),_n.expandByPoint(aa.max))}_n.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)Xt.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(Xt));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Xt.fromBufferAttribute(o,c),l&&(Qs.fromBufferAttribute(e,c),Xt.add(Qs)),s=Math.max(s,i.distanceToSquared(Xt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&at('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){at("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Rt(new Float32Array(4*i.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let P=0;P<i.count;P++)o[P]=new N,l[P]=new N;let c=new N,h=new N,u=new N,f=new ve,d=new ve,p=new ve,g=new N,x=new N;function m(P,T,_){c.fromBufferAttribute(i,P),h.fromBufferAttribute(i,T),u.fromBufferAttribute(i,_),f.fromBufferAttribute(r,P),d.fromBufferAttribute(r,T),p.fromBufferAttribute(r,_),h.sub(c),u.sub(c),d.sub(f),p.sub(f);let k=1/(d.x*p.y-p.x*d.y);isFinite(k)&&(g.copy(h).multiplyScalar(p.y).addScaledVector(u,-d.y).multiplyScalar(k),x.copy(u).multiplyScalar(d.x).addScaledVector(h,-p.x).multiplyScalar(k),o[P].add(g),o[T].add(g),o[_].add(g),l[P].add(x),l[T].add(x),l[_].add(x))}let y=this.groups;y.length===0&&(y=[{start:0,count:e.count}]);for(let P=0,T=y.length;P<T;++P){let _=y[P],k=_.start,O=_.count;for(let G=k,q=k+O;G<q;G+=3)m(e.getX(G+0),e.getX(G+1),e.getX(G+2))}let b=new N,S=new N,M=new N,v=new N;function A(P){M.fromBufferAttribute(s,P),v.copy(M);let T=o[P];b.copy(T),b.sub(M.multiplyScalar(M.dot(T))).normalize(),S.crossVectors(v,T);let k=S.dot(l[P])<0?-1:1;a.setXYZW(P,b.x,b.y,b.z,k)}for(let P=0,T=y.length;P<T;++P){let _=y[P],k=_.start,O=_.count;for(let G=k,q=k+O;G<q;G+=3)A(e.getX(G+0)),A(e.getX(G+1)),A(e.getX(G+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new Rt(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let f=0,d=i.count;f<d;f++)i.setXYZ(f,0,0,0);let s=new N,r=new N,a=new N,o=new N,l=new N,c=new N,h=new N,u=new N;if(e)for(let f=0,d=e.count;f<d;f+=3){let p=e.getX(f+0),g=e.getX(f+1),x=e.getX(f+2);s.fromBufferAttribute(t,p),r.fromBufferAttribute(t,g),a.fromBufferAttribute(t,x),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(i,p),l.fromBufferAttribute(i,g),c.fromBufferAttribute(i,x),o.add(h),l.add(h),c.add(h),i.setXYZ(p,o.x,o.y,o.z),i.setXYZ(g,l.x,l.y,l.z),i.setXYZ(x,c.x,c.y,c.z)}else for(let f=0,d=t.count;f<d;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),i.setXYZ(f+0,h.x,h.y,h.z),i.setXYZ(f+1,h.x,h.y,h.z),i.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Xt.fromBufferAttribute(e,t),Xt.normalize(),e.setXYZ(t,Xt.x,Xt.y,Xt.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,u=o.normalized,f=new c.constructor(l.length*h),d=0,p=0;for(let g=0,x=l.length;g<x;g++){o.isInterleavedBufferAttribute?d=l[g]*o.data.stride+o.offset:d=l[g]*h;for(let m=0;m<h;m++)f[p++]=c[d++]}return new Rt(f,h,u)}if(this.index===null)return He("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,i);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let f=c[h],d=e(f,i);l.push(d)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let d=c[u];h.push(d.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Cf=new nt,hs=new pr,Go=new Sn,Rf=new N,Wo=new N,Xo=new N,$o=new N,Gh=new N,qo=new N,Pf=new N,Yo=new N,Xe=class extends Vt{constructor(e=new Dt,t=new Pt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){qo.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],u=r[l];h!==0&&(Gh.fromBufferAttribute(u,e),a?qo.addScaledVector(Gh,h):qo.addScaledVector(Gh.sub(t),h))}t.add(qo)}return t}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Go.copy(i.boundingSphere),Go.applyMatrix4(r),hs.copy(e.ray).recast(e.near),!(Go.containsPoint(hs.origin)===!1&&(hs.intersectSphere(Go,Rf)===null||hs.origin.distanceToSquared(Rf)>(e.far-e.near)**2))&&(Cf.copy(r).invert(),hs.copy(e.ray).applyMatrix4(Cf),!(i.boundingBox!==null&&hs.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,hs)))}_computeIntersections(e,t,i){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,g=f.length;p<g;p++){let x=f[p],m=a[x.materialIndex],y=Math.max(x.start,d.start),b=Math.min(o.count,Math.min(x.start+x.count,d.start+d.count));for(let S=y,M=b;S<M;S+=3){let v=o.getX(S),A=o.getX(S+1),P=o.getX(S+2);s=Zo(this,m,e,i,c,h,u,v,A,P),s&&(s.faceIndex=Math.floor(S/3),s.face.materialIndex=x.materialIndex,t.push(s))}}else{let p=Math.max(0,d.start),g=Math.min(o.count,d.start+d.count);for(let x=p,m=g;x<m;x+=3){let y=o.getX(x),b=o.getX(x+1),S=o.getX(x+2);s=Zo(this,a,e,i,c,h,u,y,b,S),s&&(s.faceIndex=Math.floor(x/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,g=f.length;p<g;p++){let x=f[p],m=a[x.materialIndex],y=Math.max(x.start,d.start),b=Math.min(l.count,Math.min(x.start+x.count,d.start+d.count));for(let S=y,M=b;S<M;S+=3){let v=S,A=S+1,P=S+2;s=Zo(this,m,e,i,c,h,u,v,A,P),s&&(s.faceIndex=Math.floor(S/3),s.face.materialIndex=x.materialIndex,t.push(s))}}else{let p=Math.max(0,d.start),g=Math.min(l.count,d.start+d.count);for(let x=p,m=g;x<m;x+=3){let y=x,b=x+1,S=x+2;s=Zo(this,a,e,i,c,h,u,y,b,S),s&&(s.faceIndex=Math.floor(x/3),t.push(s))}}}};function ig(n,e,t,i,s,r,a,o){let l;if(e.side===$t?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,e.side===Ai,o),l===null)return null;Yo.copy(o),Yo.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(Yo);return c<t.near||c>t.far?null:{distance:c,point:Yo.clone(),object:n}}function Zo(n,e,t,i,s,r,a,o,l,c){n.getVertexPosition(o,Wo),n.getVertexPosition(l,Xo),n.getVertexPosition(c,$o);let h=ig(n,e,t,i,Wo,Xo,$o,Pf);if(h){let u=new N;Ti.getBarycoord(Pf,Wo,Xo,$o,u),s&&(h.uv=Ti.getInterpolatedAttribute(s,o,l,c,u,new ve)),r&&(h.uv1=Ti.getInterpolatedAttribute(r,o,l,c,u,new ve)),a&&(h.normal=Ti.getInterpolatedAttribute(a,o,l,c,u,new N),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let f={a:o,b:l,c,normal:new N,materialIndex:0};Ti.getNormal(Wo,Xo,$o,f.normal),h.face=f,h.barycoord=u}return h}var Ln=class n extends Dt{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],f=0,d=0;p("z","y","x",-1,-1,i,t,e,a,r,0),p("z","y","x",1,-1,i,t,-e,a,r,1),p("x","z","y",1,1,e,i,t,s,a,2),p("x","z","y",1,-1,e,i,-t,s,a,3),p("x","y","z",1,-1,e,t,i,s,r,4),p("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new lt(c,3)),this.setAttribute("normal",new lt(h,3)),this.setAttribute("uv",new lt(u,2));function p(g,x,m,y,b,S,M,v,A,P,T){let _=S/A,k=M/P,O=S/2,G=M/2,q=v/2,ee=A+1,Q=P+1,ue=0,J=0,R=new N;for(let V=0;V<Q;V++){let j=V*k-G;for(let le=0;le<ee;le++){let De=le*_-O;R[g]=De*y,R[x]=j*b,R[m]=q,c.push(R.x,R.y,R.z),R[g]=0,R[x]=0,R[m]=v>0?1:-1,h.push(R.x,R.y,R.z),u.push(le/A),u.push(1-V/P),ue+=1}}for(let V=0;V<P;V++)for(let j=0;j<A;j++){let le=f+j+ee*V,De=f+j+ee*(V+1),it=f+(j+1)+ee*(V+1),Ge=f+(j+1)+ee*V;l.push(le,De,Ge),l.push(De,it,Ge),J+=6}o.addGroup(d,J,T),d+=J,f+=ue}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Ts(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(He("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone():Array.isArray(s)?e[t][i]=s.slice():e[t][i]=s}}return e}function nn(n){let e={};for(let t=0;t<n.length;t++){let i=Ts(n[t]);for(let s in i)e[s]=i[s]}return e}function sg(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function wu(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:dt.workingColorSpace}var Gp={clone:Ts,merge:nn},rg=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,ag=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,kn=class extends Zn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=rg,this.fragmentShader=ag,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ts(e.uniforms),this.uniformsGroups=sg(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}},Ta=class extends Vt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new nt,this.projectionMatrix=new nt,this.projectionMatrixInverse=new nt,this.coordinateSystem=$n,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Wi=new N,If=new ve,Lf=new ve,tn=class extends Ta{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=dr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(fa*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return dr*2*Math.atan(Math.tan(fa*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Wi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Wi.x,Wi.y).multiplyScalar(-e/Wi.z),Wi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Wi.x,Wi.y).multiplyScalar(-e/Wi.z)}getViewSize(e,t){return this.getViewBounds(e,If,Lf),t.subVectors(Lf,If)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(fa*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},er=-90,tr=1,yl=class extends Vt{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new tn(er,tr,e,t);s.layers=this.layers,this.add(s);let r=new tn(er,tr,e,t);r.layers=this.layers,this.add(r);let a=new tn(er,tr,e,t);a.layers=this.layers,this.add(a);let o=new tn(er,tr,e,t);o.layers=this.layers,this.add(o);let l=new tn(er,tr,e,t);l.layers=this.layers,this.add(l);let c=new tn(er,tr,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===$n)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===va)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=e.getRenderTarget(),f=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let g=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,s),e.render(t,r),e.setRenderTarget(i,1,s),e.render(t,a),e.setRenderTarget(i,2,s),e.render(t,o),e.setRenderTarget(i,3,s),e.render(t,l),e.setRenderTarget(i,4,s),e.render(t,c),i.texture.generateMipmaps=g,e.setRenderTarget(i,5,s),e.render(t,h),e.setRenderTarget(u,f,d),e.xr.enabled=p,i.texture.needsPMREMUpdate=!0}},Ea=class extends on{constructor(e=[],t=_s,i,s,r,a,o,l,c,h){super(e,t,i,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},vl=class extends ui{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new Ea(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Ln(5,5,5),r=new kn({name:"CubemapFromEquirect",uniforms:Ts(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:$t,blending:fi});r.uniforms.tEquirect.value=t;let a=new Xe(s,r),o=t.minFilter;return t.minFilter===Ki&&(t.minFilter=Mn),new yl(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}},In=class extends Vt{constructor(){super(),this.isGroup=!0,this.type="Group"}},og={type:"move"},mr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new In,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new In,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new N,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new N),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new In,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new N,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new N),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let g of e.hand.values()){let x=t.getJointPose(g,i),m=this._getHandJoint(c,g);x!==null&&(m.matrix.fromArray(x.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=x.radius),m.visible=x!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,p=.005;c.inputState.pinching&&f>d+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=d-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(og)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new In;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}};var Aa=class n{constructor(e,t=1,i=1e3){this.isFog=!0,this.name="",this.color=new Ie(e),this.near=t,this.far=i}clone(){return new n(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Ca=class extends Vt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new pn,this.environmentIntensity=1,this.environmentRotation=new pn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},Ra=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=pl,this.updateRanges=[],this.version=0,this.uuid=qn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,i){e*=this.stride,i*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[i+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=qn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),i=new this.constructor(t,this.stride);return i.setUsage(this.usage),i}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=qn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},an=new N,xr=class n{constructor(e,t,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=i,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,i=this.data.count;t<i;t++)an.fromBufferAttribute(this,t),an.applyMatrix4(e),this.setXYZ(t,an.x,an.y,an.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)an.fromBufferAttribute(this,t),an.applyNormalMatrix(e),this.setXYZ(t,an.x,an.y,an.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)an.fromBufferAttribute(this,t),an.transformDirection(e),this.setXYZ(t,an.x,an.y,an.z);return this}getComponent(e,t){let i=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(i=Xn(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=yt(i,this.array)),this.data.array[e*this.data.stride+this.offset+t]=i,this}setX(e,t){return this.normalized&&(t=yt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=yt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=yt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=yt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Xn(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Xn(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Xn(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Xn(t,this.array)),t}setXY(e,t,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=yt(t,this.array),i=yt(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this}setXYZ(e,t,i,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=yt(t,this.array),i=yt(i,this.array),s=yt(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=yt(t,this.array),i=yt(i,this.array),s=yt(s,this.array),r=yt(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){_a("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new Rt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new n(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){_a("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Ri=class extends Zn{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Ie(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},nr,oa=new N,ir=new N,sr=new N,rr=new ve,la=new ve,Wp=new nt,Ko=new N,ca=new N,Jo=new N,kf=new ve,Wh=new ve,Df=new ve,$i=class extends Vt{constructor(e=new Ri){if(super(),this.isSprite=!0,this.type="Sprite",nr===void 0){nr=new Dt;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new Ra(t,5);nr.setIndex([0,1,2,0,2,3]),nr.setAttribute("position",new xr(i,3,0,!1)),nr.setAttribute("uv",new xr(i,2,3,!1))}this.geometry=nr,this.material=e,this.center=new ve(.5,.5),this.count=1}raycast(e,t){e.camera===null&&at('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),ir.setFromMatrixScale(this.matrixWorld),Wp.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),sr.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&ir.multiplyScalar(-sr.z);let i=this.material.rotation,s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));let a=this.center;jo(Ko.set(-.5,-.5,0),sr,a,ir,s,r),jo(ca.set(.5,-.5,0),sr,a,ir,s,r),jo(Jo.set(.5,.5,0),sr,a,ir,s,r),kf.set(0,0),Wh.set(1,0),Df.set(1,1);let o=e.ray.intersectTriangle(Ko,ca,Jo,!1,oa);if(o===null&&(jo(ca.set(-.5,.5,0),sr,a,ir,s,r),Wh.set(0,1),o=e.ray.intersectTriangle(Ko,Jo,ca,!1,oa),o===null))return;let l=e.ray.origin.distanceTo(oa);l<e.near||l>e.far||t.push({distance:l,point:oa.clone(),uv:Ti.getInterpolation(oa,Ko,ca,Jo,kf,Wh,Df,new ve),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function jo(n,e,t,i,s,r){rr.subVectors(n,t).addScalar(.5).multiply(i),s!==void 0?(la.x=r*rr.x-s*rr.y,la.y=s*rr.x+r*rr.y):la.copy(rr),n.copy(e),n.x+=la.x,n.y+=la.y,n.applyMatrix4(Wp)}var Nf=new N,Uf=new Tt,Ff=new Tt,lg=new N,Of=new nt,Qo=new N,Xh=new Sn,zf=new nt,$h=new pr,gr=class extends Xe{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=jh,this.bindMatrix=new nt,this.bindMatrixInverse=new nt,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Yn),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let i=0;i<t.count;i++)this.getVertexPosition(i,Qo),this.boundingBox.expandByPoint(Qo)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Sn),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let i=0;i<t.count;i++)this.getVertexPosition(i,Qo),this.boundingSphere.expandByPoint(Qo)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let i=this.material,s=this.matrixWorld;i!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Xh.copy(this.boundingSphere),Xh.applyMatrix4(s),e.ray.intersectsSphere(Xh)!==!1&&(zf.copy(s).invert(),$h.copy(e.ray).applyMatrix4(zf),!(this.boundingBox!==null&&$h.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,$h)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new Tt,t=this.geometry.attributes.skinWeight;for(let i=0,s=t.count;i<s;i++){e.fromBufferAttribute(t,i);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(i,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===jh?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Cp?this.bindMatrixInverse.copy(this.bindMatrix).invert():He("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let i=this.skeleton,s=this.geometry;Uf.fromBufferAttribute(s.attributes.skinIndex,e),Ff.fromBufferAttribute(s.attributes.skinWeight,e),Nf.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let r=0;r<4;r++){let a=Ff.getComponent(r);if(a!==0){let o=Uf.getComponent(r);Of.multiplyMatrices(i.bones[o].matrixWorld,i.boneInverses[o]),t.addScaledVector(lg.copy(Nf).applyMatrix4(Of),a)}}return t.applyMatrix4(this.bindMatrixInverse)}},Dn=class extends Vt{constructor(){super(),this.isBone=!0,this.type="Bone"}},Pi=class extends on{constructor(e=null,t=1,i=1,s,r,a,o,l,c=Zt,h=Zt,u,f){super(null,a,o,l,c,h,s,r,u,f),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Bf=new nt,cg=new nt,Pa=class n{constructor(e=[],t=[]){this.uuid=qn(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){He("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let i=0,s=this.bones.length;i<s;i++)this.boneInverses.push(new nt)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let i=new nt;this.bones[e]&&i.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(i)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let i=this.bones[e];i&&i.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let i=this.bones[e];i&&(i.parent&&i.parent.isBone?(i.matrix.copy(i.parent.matrixWorld).invert(),i.matrix.multiply(i.matrixWorld)):i.matrix.copy(i.matrixWorld),i.matrix.decompose(i.position,i.quaternion,i.scale))}}update(){let e=this.bones,t=this.boneInverses,i=this.boneMatrices,s=this.boneTexture;for(let r=0,a=e.length;r<a;r++){let o=e[r]?e[r].matrixWorld:cg;Bf.multiplyMatrices(o,t[r]),Bf.toArray(i,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new n(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let i=new Pi(t,e,e,En,Fn);return i.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=i,this}getBoneByName(e){for(let t=0,i=this.bones.length;t<i;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let i=0,s=e.bones.length;i<s;i++){let r=e.bones[i],a=t[r];a===void 0&&(He("Skeleton: No bone found with UUID:",r),a=new Dn),this.bones.push(a),this.boneInverses.push(new nt().fromArray(e.boneInverses[i]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,i=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let a=t[s];e.bones.push(a.uuid);let o=i[s];e.boneInverses.push(o.toArray())}return e}},yr=class extends Rt{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ar=new nt,Vf=new nt,el=[],Hf=new Yn,hg=new nt,ha=new Xe,ua=new Sn,vr=class extends Xe{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new yr(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,hg)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Yn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,ar),Hf.copy(e.boundingBox).applyMatrix4(ar),this.boundingBox.union(Hf)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Sn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,ar),ua.copy(e.boundingSphere).applyMatrix4(ar),this.boundingSphere.union(ua)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(e,t){let i=this.matrixWorld,s=this.count;if(ha.geometry=this.geometry,ha.material=this.material,ha.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ua.copy(this.boundingSphere),ua.applyMatrix4(i),e.ray.intersectsSphere(ua)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,ar),Vf.multiplyMatrices(i,ar),ha.matrixWorld=Vf,ha.raycast(e,el);for(let a=0,o=el.length;a<o;a++){let l=el[a];l.instanceId=r,l.object=this,t.push(l)}el.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new yr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new Pi(new Float32Array(s*this.count),s,this.count,ws,Fn));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;r[l]=o,r.set(i,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},qh=new N,ug=new N,dg=new tt,ci=class{constructor(e=new N(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=qh.subVectors(i,t).cross(ug.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let i=e.delta(qh),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(i,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||dg.getNormalMatrix(e),s=this.coplanarPoint(qh).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},us=new Sn,fg=new ve(.5,.5),tl=new N,br=class{constructor(e=new ci,t=new ci,i=new ci,s=new ci,r=new ci,a=new ci){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=$n,i=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],f=r[6],d=r[7],p=r[8],g=r[9],x=r[10],m=r[11],y=r[12],b=r[13],S=r[14],M=r[15];if(s[0].setComponents(c-a,d-h,m-p,M-y).normalize(),s[1].setComponents(c+a,d+h,m+p,M+y).normalize(),s[2].setComponents(c+o,d+u,m+g,M+b).normalize(),s[3].setComponents(c-o,d-u,m-g,M-b).normalize(),i)s[4].setComponents(l,f,x,S).normalize(),s[5].setComponents(c-l,d-f,m-x,M-S).normalize();else if(s[4].setComponents(c-l,d-f,m-x,M-S).normalize(),t===$n)s[5].setComponents(c+l,d+f,m+x,M+S).normalize();else if(t===va)s[5].setComponents(l,f,x,S).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),us.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),us.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(us)}intersectsSprite(e){us.center.set(0,0,0);let t=fg.distanceTo(e.center);return us.radius=.7071067811865476+t,us.applyMatrix4(e.matrixWorld),this.intersectsSphere(us)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(tl.x=s.normal.x>0?e.max.x:e.min.x,tl.y=s.normal.y>0?e.max.y:e.min.y,tl.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(tl)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var _r=class extends Zn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ie(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Gf=new nt,iu=new pr,nl=new Sn,il=new N,Ia=class extends Vt{constructor(e=new Dt,t=new _r){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),nl.copy(i.boundingSphere),nl.applyMatrix4(s),nl.radius+=r,e.ray.intersectsSphere(nl)===!1)return;Gf.copy(s).invert(),iu.copy(e.ray).applyMatrix4(Gf);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=i.index,u=i.attributes.position;if(c!==null){let f=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let p=f,g=d;p<g;p++){let x=c.getX(p);il.fromBufferAttribute(u,x),Wf(il,x,l,s,e,t,this)}}else{let f=Math.max(0,a.start),d=Math.min(u.count,a.start+a.count);for(let p=f,g=d;p<g;p++)il.fromBufferAttribute(u,p),Wf(il,p,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Wf(n,e,t,i,s,r,a){let o=iu.distanceSqToPoint(n);if(o<t){let l=new N;iu.closestPointToPoint(n,l),l.applyMatrix4(i);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var La=class extends on{constructor(e,t,i,s,r,a,o,l,c){super(e,t,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},ka=class extends on{constructor(e,t,i=Ji,s,r,a,o=Zt,l=Zt,c,h=cr,u=1){if(h!==cr&&h!==Ar)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:u};super(f,s,r,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new fr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Da=class extends on{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Na=class n extends Dt{constructor(e=1,t=1,i=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:i,radialSegments:s,heightSegments:r},t=Math.max(0,t),i=Math.max(1,Math.floor(i)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],o=[],l=[],c=[],h=t/2,u=Math.PI/2*e,f=t,d=2*u+f,p=i*2+r,g=s+1,x=new N,m=new N;for(let y=0;y<=p;y++){let b=0,S=0,M=0,v=0;if(y<=i){let T=y/i,_=T*Math.PI/2;S=-h-e*Math.cos(_),M=e*Math.sin(_),v=-e*Math.cos(_),b=T*u}else if(y<=i+r){let T=(y-i)/r;S=-h+T*t,M=e,v=0,b=u+T*f}else{let T=(y-i-r)/i,_=T*Math.PI/2;S=h+e*Math.sin(_),M=e*Math.cos(_),v=e*Math.sin(_),b=u+f+T*u}let A=Math.max(0,Math.min(1,b/d)),P=0;y===0?P=.5/s:y===p&&(P=-.5/s);for(let T=0;T<=s;T++){let _=T/s,k=_*Math.PI*2,O=Math.sin(k),G=Math.cos(k);m.x=-M*G,m.y=S,m.z=M*O,o.push(m.x,m.y,m.z),x.set(-M*G,v,M*O),x.normalize(),l.push(x.x,x.y,x.z),c.push(_+P,A)}if(y>0){let T=(y-1)*g;for(let _=0;_<s;_++){let k=T+_,O=T+_+1,G=y*g+_,q=y*g+_+1;a.push(k,O,G),a.push(O,q,G)}}}this.setIndex(a),this.setAttribute("position",new lt(o,3)),this.setAttribute("normal",new lt(l,3)),this.setAttribute("uv",new lt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}};var qi=class n extends Dt{constructor(e=1,t=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],f=[],d=[],p=0,g=[],x=i/2,m=0;y(),a===!1&&(e>0&&b(!0),t>0&&b(!1)),this.setIndex(h),this.setAttribute("position",new lt(u,3)),this.setAttribute("normal",new lt(f,3)),this.setAttribute("uv",new lt(d,2));function y(){let S=new N,M=new N,v=0,A=(t-e)/i;for(let P=0;P<=r;P++){let T=[],_=P/r,k=_*(t-e)+e;for(let O=0;O<=s;O++){let G=O/s,q=G*l+o,ee=Math.sin(q),Q=Math.cos(q);M.x=k*ee,M.y=-_*i+x,M.z=k*Q,u.push(M.x,M.y,M.z),S.set(ee,A,Q).normalize(),f.push(S.x,S.y,S.z),d.push(G,1-_),T.push(p++)}g.push(T)}for(let P=0;P<s;P++)for(let T=0;T<r;T++){let _=g[T][P],k=g[T+1][P],O=g[T+1][P+1],G=g[T][P+1];(e>0||T!==0)&&(h.push(_,k,G),v+=3),(t>0||T!==r-1)&&(h.push(k,O,G),v+=3)}c.addGroup(m,v,0),m+=v}function b(S){let M=p,v=new ve,A=new N,P=0,T=S===!0?e:t,_=S===!0?1:-1;for(let O=1;O<=s;O++)u.push(0,x*_,0),f.push(0,_,0),d.push(.5,.5),p++;let k=p;for(let O=0;O<=s;O++){let q=O/s*l+o,ee=Math.cos(q),Q=Math.sin(q);A.x=T*Q,A.y=x*_,A.z=T*ee,u.push(A.x,A.y,A.z),f.push(0,_,0),v.x=ee*.5+.5,v.y=Q*.5*_+.5,d.push(v.x,v.y),p++}for(let O=0;O<s;O++){let G=M+O,q=k+O;S===!0?h.push(q,q+1,G):h.push(q+1,q,G),P+=3}c.addGroup(m,P,S===!0?1:2),m+=P}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},gs=class n extends qi{constructor(e=1,t=1,i=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,i,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new n(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},bl=class n extends Dt{constructor(e=[],t=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:i,detail:s};let r=[],a=[];o(s),c(i),h(),this.setAttribute("position",new lt(r,3)),this.setAttribute("normal",new lt(r.slice(),3)),this.setAttribute("uv",new lt(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(y){let b=new N,S=new N,M=new N;for(let v=0;v<t.length;v+=3)d(t[v+0],b),d(t[v+1],S),d(t[v+2],M),l(b,S,M,y)}function l(y,b,S,M){let v=M+1,A=[];for(let P=0;P<=v;P++){A[P]=[];let T=y.clone().lerp(S,P/v),_=b.clone().lerp(S,P/v),k=v-P;for(let O=0;O<=k;O++)O===0&&P===v?A[P][O]=T:A[P][O]=T.clone().lerp(_,O/k)}for(let P=0;P<v;P++)for(let T=0;T<2*(v-P)-1;T++){let _=Math.floor(T/2);T%2===0?(f(A[P][_+1]),f(A[P+1][_]),f(A[P][_])):(f(A[P][_+1]),f(A[P+1][_+1]),f(A[P+1][_]))}}function c(y){let b=new N;for(let S=0;S<r.length;S+=3)b.x=r[S+0],b.y=r[S+1],b.z=r[S+2],b.normalize().multiplyScalar(y),r[S+0]=b.x,r[S+1]=b.y,r[S+2]=b.z}function h(){let y=new N;for(let b=0;b<r.length;b+=3){y.x=r[b+0],y.y=r[b+1],y.z=r[b+2];let S=x(y)/2/Math.PI+.5,M=m(y)/Math.PI+.5;a.push(S,1-M)}p(),u()}function u(){for(let y=0;y<a.length;y+=6){let b=a[y+0],S=a[y+2],M=a[y+4],v=Math.max(b,S,M),A=Math.min(b,S,M);v>.9&&A<.1&&(b<.2&&(a[y+0]+=1),S<.2&&(a[y+2]+=1),M<.2&&(a[y+4]+=1))}}function f(y){r.push(y.x,y.y,y.z)}function d(y,b){let S=y*3;b.x=e[S+0],b.y=e[S+1],b.z=e[S+2]}function p(){let y=new N,b=new N,S=new N,M=new N,v=new ve,A=new ve,P=new ve;for(let T=0,_=0;T<r.length;T+=9,_+=6){y.set(r[T+0],r[T+1],r[T+2]),b.set(r[T+3],r[T+4],r[T+5]),S.set(r[T+6],r[T+7],r[T+8]),v.set(a[_+0],a[_+1]),A.set(a[_+2],a[_+3]),P.set(a[_+4],a[_+5]),M.copy(y).add(b).add(S).divideScalar(3);let k=x(M);g(v,_+0,y,k),g(A,_+2,b,k),g(P,_+4,S,k)}}function g(y,b,S,M){M<0&&y.x===1&&(a[b]=y.x-1),S.x===0&&S.z===0&&(a[b]=M/2/Math.PI+.5)}function x(y){return Math.atan2(y.z,-y.x)}function m(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.vertices,e.indices,e.radius,e.details)}};var wn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){He("Curve: .getPoint() not implemented.")}getPointAt(e,t){let i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],i,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)i=this.getPoint(a/e),r+=i.distanceTo(s),t.push(r),s=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let i=this.getLengths(),s=0,r=i.length,a;t?a=t:a=e*i[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=i[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,i[s]===a)return s/(r-1);let h=i[s],f=i[s+1]-h,d=(a-h)/f;return(s+d)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=t||(a.isVector2?new ve:new N);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){let i=new N,s=[],r=[],a=[],o=new N,l=new nt;for(let d=0;d<=e;d++){let p=d/e;s[d]=this.getTangentAt(p,new N)}r[0]=new N,a[0]=new N;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=c&&(c=h,i.set(1,0,0)),u<=c&&(c=u,i.set(0,1,0)),f<=c&&i.set(0,0,1),o.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let d=1;d<=e;d++){if(r[d]=r[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(s[d-1],s[d]),o.length()>Number.EPSILON){o.normalize();let p=Math.acos(ot(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(o,p))}a[d].crossVectors(s[d],r[d])}if(t===!0){let d=Math.acos(ot(r[0].dot(r[e]),-1,1));d/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(d=-d);for(let p=1;p<=e;p++)r[p].applyMatrix4(l.makeRotationAxis(s[p],d*p)),a[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Mr=class extends wn{constructor(e=0,t=0,i=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new ve){let i=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=l-this.aX,d=c-this.aY;l=f*h-d*u+this.aX,c=f*u+d*h+this.aY}return i.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},_l=class extends Mr{constructor(e,t,i,s,r,a){super(e,t,i,i,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Tu(){let n=0,e=0,t=0,i=0;function s(r,a,o,l){n=r,e=o,t=-3*r+3*a-2*o-l,i=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let f=(a-r)/c-(o-r)/(c+h)+(o-a)/h,d=(o-a)/h-(l-a)/(h+u)+(l-o)/u;f*=h,d*=h,s(a,o,f,d)},calc:function(r){let a=r*r,o=a*r;return n+e*r+t*a+i*o}}}var sl=new N,Yh=new Tu,Zh=new Tu,Kh=new Tu,Ml=class extends wn{constructor(e=[],t=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=s}getPoint(e,t=new N){let i=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(sl.subVectors(s[0],s[1]).add(s[0]),c=sl);let u=s[o%r],f=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(sl.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=sl),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(u),d),g=Math.pow(u.distanceToSquared(f),d),x=Math.pow(f.distanceToSquared(h),d);g<1e-4&&(g=1),p<1e-4&&(p=g),x<1e-4&&(x=g),Yh.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,p,g,x),Zh.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,p,g,x),Kh.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,p,g,x)}else this.curveType==="catmullrom"&&(Yh.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),Zh.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),Kh.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return i.set(Yh.calc(l),Zh.calc(l),Kh.calc(l)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new N().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Xf(n,e,t,i,s){let r=(i-e)*.5,a=(s-t)*.5,o=n*n,l=n*o;return(2*t-2*i+r+a)*l+(-3*t+3*i-2*r-a)*o+r*n+t}function pg(n,e){let t=1-n;return t*t*e}function mg(n,e){return 2*(1-n)*n*e}function xg(n,e){return n*n*e}function ma(n,e,t,i){return pg(n,e)+mg(n,t)+xg(n,i)}function gg(n,e){let t=1-n;return t*t*t*e}function yg(n,e){let t=1-n;return 3*t*t*n*e}function vg(n,e){return 3*(1-n)*n*n*e}function bg(n,e){return n*n*n*e}function xa(n,e,t,i,s){return gg(n,e)+yg(n,t)+vg(n,i)+bg(n,s)}var Ua=class extends wn{constructor(e=new ve,t=new ve,i=new ve,s=new ve){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new ve){let i=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(xa(e,s.x,r.x,a.x,o.x),xa(e,s.y,r.y,a.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Sl=class extends wn{constructor(e=new N,t=new N,i=new N,s=new N){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new N){let i=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(xa(e,s.x,r.x,a.x,o.x),xa(e,s.y,r.y,a.y,o.y),xa(e,s.z,r.z,a.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Fa=class extends wn{constructor(e=new ve,t=new ve){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new ve){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new ve){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},wl=class extends wn{constructor(e=new N,t=new N){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new N){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new N){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Oa=class extends wn{constructor(e=new ve,t=new ve,i=new ve){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new ve){let i=t,s=this.v0,r=this.v1,a=this.v2;return i.set(ma(e,s.x,r.x,a.x),ma(e,s.y,r.y,a.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Tl=class extends wn{constructor(e=new N,t=new N,i=new N){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new N){let i=t,s=this.v0,r=this.v1,a=this.v2;return i.set(ma(e,s.x,r.x,a.x),ma(e,s.y,r.y,a.y),ma(e,s.z,r.z,a.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},za=class extends wn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new ve){let i=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return i.set(Xf(o,l.x,c.x,h.x,u.x),Xf(o,l.y,c.y,h.y,u.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new ve().fromArray(s))}return this}},$f=Object.freeze({__proto__:null,ArcCurve:_l,CatmullRomCurve3:Ml,CubicBezierCurve:Ua,CubicBezierCurve3:Sl,EllipseCurve:Mr,LineCurve:Fa,LineCurve3:wl,QuadraticBezierCurve:Oa,QuadraticBezierCurve3:Tl,SplineCurve:za}),El=class extends wn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new $f[i](t,e))}return this}getPoint(e,t){let i=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=i){let a=s[r]-i,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let i=0,s=this.curves.length;i<s;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],i;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];i&&i.equals(h)||(t.push(h),i=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let s=e.curves[t];this.curves.push(new $f[s.type]().fromJSON(s))}return this}},Ba=class extends El{constructor(e){super(),this.type="Path",this.currentPoint=new ve,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let i=new Fa(this.currentPoint.clone(),new ve(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,s){let r=new Oa(this.currentPoint.clone(),new ve(e,t),new ve(i,s));return this.curves.push(r),this.currentPoint.set(i,s),this}bezierCurveTo(e,t,i,s,r,a){let o=new Ua(this.currentPoint.clone(),new ve(e,t),new ve(i,s),new ve(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),i=new za(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,s,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,i,s,r,a),this}absarc(e,t,i,s,r,a){return this.absellipse(e,t,i,i,s,r,a),this}ellipse(e,t,i,s,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,i,s,r,a,o,l),this}absellipse(e,t,i,s,r,a,o,l){let c=new Mr(e,t,i,s,r,a,o,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},Sr=class extends Ba{constructor(e){super(e),this.uuid=qn(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let i=0,s=this.holes.length;i<s;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let s=e.holes[t];this.holes.push(new Ba().fromJSON(s))}return this}};function _g(n,e,t=2){let i=e&&e.length,s=i?e[0]*t:n.length,r=Xp(n,0,s,t,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(i&&(r=Eg(n,e,r,t)),n.length>80*t){o=n[0],l=n[1];let h=o,u=l;for(let f=t;f<s;f+=t){let d=n[f],p=n[f+1];d<o&&(o=d),p<l&&(l=p),d>h&&(h=d),p>u&&(u=p)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return Va(r,a,t,o,l,c,0),a}function Xp(n,e,t,i,s){let r;if(s===Fg(n,e,t,i)>0)for(let a=e;a<t;a+=i)r=qf(a/i|0,n[a],n[a+1],r);else for(let a=t-i;a>=e;a-=i)r=qf(a/i|0,n[a],n[a+1],r);return r&&wr(r,r.next)&&(Ga(r),r=r.next),r}function ys(n,e){if(!n)return n;e||(e=n);let t=n,i;do if(i=!1,!t.steiner&&(wr(t,t.next)||kt(t.prev,t,t.next)===0)){if(Ga(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function Va(n,e,t,i,s,r,a){if(!n)return;!a&&r&&Ig(n,i,s,r);let o=n;for(;n.prev!==n.next;){let l=n.prev,c=n.next;if(r?Sg(n,i,s,r):Mg(n)){e.push(l.i,n.i,c.i),Ga(n),n=c.next,o=c.next;continue}if(n=c,n===o){a?a===1?(n=wg(ys(n),e),Va(n,e,t,i,s,r,2)):a===2&&Tg(n,e,t,i,s,r):Va(ys(n),e,t,i,s,r,1);break}}}function Mg(n){let e=n.prev,t=n,i=n.next;if(kt(e,t,i)>=0)return!1;let s=e.x,r=t.x,a=i.x,o=e.y,l=t.y,c=i.y,h=Math.min(s,r,a),u=Math.min(o,l,c),f=Math.max(s,r,a),d=Math.max(o,l,c),p=i.next;for(;p!==e;){if(p.x>=h&&p.x<=f&&p.y>=u&&p.y<=d&&da(s,o,r,l,a,c,p.x,p.y)&&kt(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function Sg(n,e,t,i){let s=n.prev,r=n,a=n.next;if(kt(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,h=s.y,u=r.y,f=a.y,d=Math.min(o,l,c),p=Math.min(h,u,f),g=Math.max(o,l,c),x=Math.max(h,u,f),m=su(d,p,e,t,i),y=su(g,x,e,t,i),b=n.prevZ,S=n.nextZ;for(;b&&b.z>=m&&S&&S.z<=y;){if(b.x>=d&&b.x<=g&&b.y>=p&&b.y<=x&&b!==s&&b!==a&&da(o,h,l,u,c,f,b.x,b.y)&&kt(b.prev,b,b.next)>=0||(b=b.prevZ,S.x>=d&&S.x<=g&&S.y>=p&&S.y<=x&&S!==s&&S!==a&&da(o,h,l,u,c,f,S.x,S.y)&&kt(S.prev,S,S.next)>=0))return!1;S=S.nextZ}for(;b&&b.z>=m;){if(b.x>=d&&b.x<=g&&b.y>=p&&b.y<=x&&b!==s&&b!==a&&da(o,h,l,u,c,f,b.x,b.y)&&kt(b.prev,b,b.next)>=0)return!1;b=b.prevZ}for(;S&&S.z<=y;){if(S.x>=d&&S.x<=g&&S.y>=p&&S.y<=x&&S!==s&&S!==a&&da(o,h,l,u,c,f,S.x,S.y)&&kt(S.prev,S,S.next)>=0)return!1;S=S.nextZ}return!0}function wg(n,e){let t=n;do{let i=t.prev,s=t.next.next;!wr(i,s)&&qp(i,t,t.next,s)&&Ha(i,s)&&Ha(s,i)&&(e.push(i.i,t.i,s.i),Ga(t),Ga(t.next),t=n=s),t=t.next}while(t!==n);return ys(t)}function Tg(n,e,t,i,s,r){let a=n;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Dg(a,o)){let l=Yp(a,o);a=ys(a,a.next),l=ys(l,l.next),Va(a,e,t,i,s,r,0),Va(l,e,t,i,s,r,0);return}o=o.next}a=a.next}while(a!==n)}function Eg(n,e,t,i){let s=[];for(let r=0,a=e.length;r<a;r++){let o=e[r]*i,l=r<a-1?e[r+1]*i:n.length,c=Xp(n,o,l,i,!1);c===c.next&&(c.steiner=!0),s.push(kg(c))}s.sort(Ag);for(let r=0;r<s.length;r++)t=Cg(s[r],t);return t}function Ag(n,e){let t=n.x-e.x;if(t===0&&(t=n.y-e.y,t===0)){let i=(n.next.y-n.y)/(n.next.x-n.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=i-s}return t}function Cg(n,e){let t=Rg(n,e);if(!t)return e;let i=Yp(t,n);return ys(i,i.next),ys(t,t.next)}function Rg(n,e){let t=e,i=n.x,s=n.y,r=-1/0,a;if(wr(n,t))return t;do{if(wr(n,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let u=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=i&&u>r&&(r=u,a=t.x<t.next.x?t:t.next,u===i))return a}t=t.next}while(t!==e);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;t=a;do{if(i>=t.x&&t.x>=l&&i!==t.x&&$p(s<c?i:r,s,l,c,s<c?r:i,s,t.x,t.y)){let u=Math.abs(s-t.y)/(i-t.x);Ha(t,n)&&(u<h||u===h&&(t.x>a.x||t.x===a.x&&Pg(a,t)))&&(a=t,h=u)}t=t.next}while(t!==o);return a}function Pg(n,e){return kt(n.prev,n,e.prev)<0&&kt(e.next,n,n.next)<0}function Ig(n,e,t,i){let s=n;do s.z===0&&(s.z=su(s.x,s.y,e,t,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,Lg(s)}function Lg(n){let e,t=1;do{let i=n,s;n=null;let r=null;for(e=0;i;){e++;let a=i,o=0;for(let c=0;c<t&&(o++,a=a.nextZ,!!a);c++);let l=t;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||i.z<=a.z)?(s=i,i=i.nextZ,o--):(s=a,a=a.nextZ,l--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;i=a}r.nextZ=null,t*=2}while(e>1);return n}function su(n,e,t,i,s){return n=(n-t)*s|0,e=(e-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,n|e<<1}function kg(n){let e=n,t=n;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==n);return t}function $p(n,e,t,i,s,r,a,o){return(s-a)*(e-o)>=(n-a)*(r-o)&&(n-a)*(i-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(s-a)*(i-o)}function da(n,e,t,i,s,r,a,o){return!(n===a&&e===o)&&$p(n,e,t,i,s,r,a,o)}function Dg(n,e){return n.next.i!==e.i&&n.prev.i!==e.i&&!Ng(n,e)&&(Ha(n,e)&&Ha(e,n)&&Ug(n,e)&&(kt(n.prev,n,e.prev)||kt(n,e.prev,e))||wr(n,e)&&kt(n.prev,n,n.next)>0&&kt(e.prev,e,e.next)>0)}function kt(n,e,t){return(e.y-n.y)*(t.x-e.x)-(e.x-n.x)*(t.y-e.y)}function wr(n,e){return n.x===e.x&&n.y===e.y}function qp(n,e,t,i){let s=al(kt(n,e,t)),r=al(kt(n,e,i)),a=al(kt(t,i,n)),o=al(kt(t,i,e));return!!(s!==r&&a!==o||s===0&&rl(n,t,e)||r===0&&rl(n,i,e)||a===0&&rl(t,n,i)||o===0&&rl(t,e,i))}function rl(n,e,t){return e.x<=Math.max(n.x,t.x)&&e.x>=Math.min(n.x,t.x)&&e.y<=Math.max(n.y,t.y)&&e.y>=Math.min(n.y,t.y)}function al(n){return n>0?1:n<0?-1:0}function Ng(n,e){let t=n;do{if(t.i!==n.i&&t.next.i!==n.i&&t.i!==e.i&&t.next.i!==e.i&&qp(t,t.next,n,e))return!0;t=t.next}while(t!==n);return!1}function Ha(n,e){return kt(n.prev,n,n.next)<0?kt(n,e,n.next)>=0&&kt(n,n.prev,e)>=0:kt(n,e,n.prev)<0||kt(n,n.next,e)<0}function Ug(n,e){let t=n,i=!1,s=(n.x+e.x)/2,r=(n.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==n);return i}function Yp(n,e){let t=ru(n.i,n.x,n.y),i=ru(e.i,e.x,e.y),s=n.next,r=e.prev;return n.next=e,e.prev=n,t.next=s,s.prev=t,i.next=t,t.prev=i,r.next=i,i.prev=r,i}function qf(n,e,t,i){let s=ru(n,e,t);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function Ga(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function ru(n,e,t){return{i:n,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Fg(n,e,t,i){let s=0;for(let r=e,a=t-i;r<t;r+=i)s+=(n[a]-n[r])*(n[r+1]+n[a+1]),a=r;return s}var au=class{static triangulate(e,t,i=2){return _g(e,t,i)}},lr=class n{static area(e){let t=e.length,i=0;for(let s=t-1,r=0;r<t;s=r++)i+=e[s].x*e[r].y-e[r].x*e[s].y;return i*.5}static isClockWise(e){return n.area(e)<0}static triangulateShape(e,t){let i=[],s=[],r=[];Yf(e),Zf(i,e);let a=e.length;t.forEach(Yf);for(let l=0;l<t.length;l++)s.push(a),a+=t[l].length,Zf(i,t[l]);let o=au.triangulate(i,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function Yf(n){let e=n.length;e>2&&n[e-1].equals(n[0])&&n.pop()}function Zf(n,e){for(let t=0;t<e.length;t++)n.push(e[t].x),n.push(e[t].y)}var Wa=class n extends bl{constructor(e=1,t=0){let i=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(i,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new n(e.radius,e.detail)}},Kn=class n extends Dt{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(i),l=Math.floor(s),c=o+1,h=l+1,u=e/o,f=t/l,d=[],p=[],g=[],x=[];for(let m=0;m<h;m++){let y=m*f-a;for(let b=0;b<c;b++){let S=b*u-r;p.push(S,-y,0),g.push(0,0,1),x.push(b/o),x.push(1-m/l)}}for(let m=0;m<l;m++)for(let y=0;y<o;y++){let b=y+c*m,S=y+c*(m+1),M=y+1+c*(m+1),v=y+1+c*m;d.push(b,S,v),d.push(S,M,v)}this.setIndex(d),this.setAttribute("position",new lt(p,3)),this.setAttribute("normal",new lt(g,3)),this.setAttribute("uv",new lt(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}},vs=class n extends Dt{constructor(e=.5,t=1,i=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:a},i=Math.max(3,i),s=Math.max(1,s);let o=[],l=[],c=[],h=[],u=e,f=(t-e)/s,d=new N,p=new ve;for(let g=0;g<=s;g++){for(let x=0;x<=i;x++){let m=r+x/i*a;d.x=u*Math.cos(m),d.y=u*Math.sin(m),l.push(d.x,d.y,d.z),c.push(0,0,1),p.x=(d.x/t+1)/2,p.y=(d.y/t+1)/2,h.push(p.x,p.y)}u+=f}for(let g=0;g<s;g++){let x=g*(i+1);for(let m=0;m<i;m++){let y=m+x,b=y,S=y+i+1,M=y+i+2,v=y+1;o.push(b,S,v),o.push(S,M,v)}}this.setIndex(o),this.setAttribute("position",new lt(l,3)),this.setAttribute("normal",new lt(c,3)),this.setAttribute("uv",new lt(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}},Xa=class n extends Dt{constructor(e=new Sr([new ve(0,.5),new ve(-.5,-.5),new ve(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let i=[],s=[],r=[],a=[],o=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let h=0;h<e.length;h++)c(e[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(i),this.setAttribute("position",new lt(s,3)),this.setAttribute("normal",new lt(r,3)),this.setAttribute("uv",new lt(a,2));function c(h){let u=s.length/3,f=h.extractPoints(t),d=f.shape,p=f.holes;lr.isClockWise(d)===!1&&(d=d.reverse());for(let x=0,m=p.length;x<m;x++){let y=p[x];lr.isClockWise(y)===!0&&(p[x]=y.reverse())}let g=lr.triangulateShape(d,p);for(let x=0,m=p.length;x<m;x++){let y=p[x];d=d.concat(y)}for(let x=0,m=d.length;x<m;x++){let y=d[x];s.push(y.x,y.y,0),r.push(0,0,1),a.push(y.x,y.y)}for(let x=0,m=g.length;x<m;x++){let y=g[x],b=y[0]+u,S=y[1]+u,M=y[2]+u;i.push(b,S,M),l+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return Og(t,e)}static fromJSON(e,t){let i=[];for(let s=0,r=e.shapes.length;s<r;s++){let a=t[e.shapes[s]];i.push(a)}return new n(i,e.curveSegments)}};function Og(n,e){if(e.shapes=[],Array.isArray(n))for(let t=0,i=n.length;t<i;t++){let s=n[t];e.shapes.push(s.uuid)}else e.shapes.push(n.uuid);return e}var Nn=class n extends Dt{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new N,f=new N,d=[],p=[],g=[],x=[];for(let m=0;m<=i;m++){let y=[],b=m/i,S=0;m===0&&a===0?S=.5/t:m===i&&l===Math.PI&&(S=-.5/t);for(let M=0;M<=t;M++){let v=M/t;u.x=-e*Math.cos(s+v*r)*Math.sin(a+b*o),u.y=e*Math.cos(a+b*o),u.z=e*Math.sin(s+v*r)*Math.sin(a+b*o),p.push(u.x,u.y,u.z),f.copy(u).normalize(),g.push(f.x,f.y,f.z),x.push(v+S,1-b),y.push(c++)}h.push(y)}for(let m=0;m<i;m++)for(let y=0;y<t;y++){let b=h[m][y+1],S=h[m][y],M=h[m+1][y],v=h[m+1][y+1];(m!==0||a>0)&&d.push(b,S,v),(m!==i-1||l<Math.PI)&&d.push(S,M,v)}this.setIndex(d),this.setAttribute("position",new lt(p,3)),this.setAttribute("normal",new lt(g,3)),this.setAttribute("uv",new lt(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var $a=class n extends Dt{constructor(e=1,t=.4,i=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:s,arc:r},i=Math.floor(i),s=Math.floor(s);let a=[],o=[],l=[],c=[],h=new N,u=new N,f=new N;for(let d=0;d<=i;d++)for(let p=0;p<=s;p++){let g=p/s*r,x=d/i*Math.PI*2;u.x=(e+t*Math.cos(x))*Math.cos(g),u.y=(e+t*Math.cos(x))*Math.sin(g),u.z=t*Math.sin(x),o.push(u.x,u.y,u.z),h.x=e*Math.cos(g),h.y=e*Math.sin(g),f.subVectors(u,h).normalize(),l.push(f.x,f.y,f.z),c.push(p/s),c.push(d/i)}for(let d=1;d<=i;d++)for(let p=1;p<=s;p++){let g=(s+1)*d+p-1,x=(s+1)*(d-1)+p-1,m=(s+1)*(d-1)+p,y=(s+1)*d+p;a.push(g,x,y),a.push(x,m,y)}this.setIndex(a),this.setAttribute("position",new lt(o,3)),this.setAttribute("normal",new lt(l,3)),this.setAttribute("uv",new lt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var Un=class extends Zn{constructor(e){super(),this.isMeshToonMaterial=!0,this.defines={TOON:""},this.type="MeshToonMaterial",this.color=new Ie(16777215),this.map=null,this.gradientMap=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ie(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ic,this.normalScale=new ve(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.gradientMap=e.gradientMap,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.alphaMap=e.alphaMap,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var qa=class extends Zn{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ie(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ie(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ic,this.normalScale=new ve(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new pn,this.combine=$l,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Al=class extends Zn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Pp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Cl=class extends Zn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function ol(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function zg(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}var bs=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=t[++i],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=t[--i-1],e>=r)break e}a=i,i=0;break t}break n}for(;i<a;){let o=i+a>>>1;e<t[o]?a=o:i=o+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=i[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Rl=class extends bs{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Qh,endingEnd:Qh}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case eu:r=e,o=2*t-i;break;case tu:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case eu:a=e,l=2*i-t;break;case tu:a=1,l=i+s[1]-s[0];break;default:a=e-1,l=t}let c=(i-t)*.5,h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,p=(i-t)/(s-t),g=p*p,x=g*p,m=-f*x+2*f*g-f*p,y=(1+f)*x+(-1.5-2*f)*g+(-.5+f)*p+1,b=(-1-d)*x+(1.5+d)*g+.5*p,S=d*x-d*g;for(let M=0;M!==o;++M)r[M]=m*a[h+M]+y*a[c+M]+b*a[l+M]+S*a[u+M];return r}},Pl=class extends bs{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(i-t)/(s-t),u=1-h;for(let f=0;f!==o;++f)r[f]=a[c+f]*u+a[l+f]*h;return r}},Il=class extends bs{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Tn=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=ol(t,this.TimeBufferType),this.values=ol(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:ol(e.times,Array),values:ol(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s)}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Il(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Pl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Rl(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case ga:t=this.InterpolantFactoryMethodDiscrete;break;case fl:t=this.InterpolantFactoryMethodLinear;break;case ll:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return He("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ga;case this.InterpolantFactoryMethodLinear:return fl;case this.InterpolantFactoryMethodSmooth:return ll}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e}return this}trim(e,t){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<e;)++r;for(;a!==-1&&i[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(at("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(at("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){at("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){at("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&zg(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){at("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===ll,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(s)l=!0;else{let u=o*i,f=u-i,d=u+i;for(let p=0;p!==i;++p){let g=t[u+p];if(g!==t[f+p]||g!==t[d+p]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let u=o*i,f=a*i;for(let d=0;d!==i;++d)t[f+d]=t[u+d]}++a}}if(r>0){e[a]=e[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};Tn.prototype.ValueTypeName="";Tn.prototype.TimeBufferType=Float32Array;Tn.prototype.ValueBufferType=Float32Array;Tn.prototype.DefaultInterpolation=fl;var Yi=class extends Tn{constructor(e,t,i){super(e,t,i)}};Yi.prototype.ValueTypeName="bool";Yi.prototype.ValueBufferType=Array;Yi.prototype.DefaultInterpolation=ga;Yi.prototype.InterpolantFactoryMethodLinear=void 0;Yi.prototype.InterpolantFactoryMethodSmooth=void 0;var Ll=class extends Tn{constructor(e,t,i,s){super(e,t,i,s)}};Ll.prototype.ValueTypeName="color";var kl=class extends Tn{constructor(e,t,i,s){super(e,t,i,s)}};kl.prototype.ValueTypeName="number";var Dl=class extends bs{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-t)/(s-t),c=e*o;for(let h=c+o;c!==h;c+=4)fn.slerpFlat(r,0,a,c-o,a,c,l);return r}},Ya=class extends Tn{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new Dl(this.times,this.values,this.getValueSize(),e)}};Ya.prototype.ValueTypeName="quaternion";Ya.prototype.InterpolantFactoryMethodSmooth=void 0;var Zi=class extends Tn{constructor(e,t,i){super(e,t,i)}};Zi.prototype.ValueTypeName="string";Zi.prototype.ValueBufferType=Array;Zi.prototype.DefaultInterpolation=ga;Zi.prototype.InterpolantFactoryMethodLinear=void 0;Zi.prototype.InterpolantFactoryMethodSmooth=void 0;var Nl=class extends Tn{constructor(e,t,i,s){super(e,t,i,s)}};Nl.prototype.ValueTypeName="vector";var Ul=class{constructor(e,t,i){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let d=c[u],p=c[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Zp=new Ul,Fl=class{constructor(e){this.manager=e!==void 0?e:Zp,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};Fl.DEFAULT_MATERIAL_NAME="__DEFAULT";var Za=class extends Vt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ie(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},Ka=class extends Za{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Vt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ie(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},Jh=new nt,Kf=new N,Jf=new N,ou=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ve(512,512),this.mapType=Qn,this.map=null,this.mapPass=null,this.matrix=new nt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new br,this._frameExtents=new ve(1,1),this._viewportCount=1,this._viewports=[new Tt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,i=this.matrix;Kf.setFromMatrixPosition(e.matrixWorld),t.position.copy(Kf),Jf.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Jf),t.updateMatrixWorld(),Jh.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Jh,t.coordinateSystem,t.reversedDepth),t.reversedDepth?i.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(Jh)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var Ja=class extends Ta{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,a=i+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},lu=class extends ou{constructor(){super(new Ja(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ja=class extends Za{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Vt.DEFAULT_UP),this.updateMatrix(),this.target=new Vt,this.shadow=new lu}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var Ol=class extends tn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var Eu="\\[\\]\\.:\\/",Bg=new RegExp("["+Eu+"]","g"),Au="[^"+Eu+"]",Vg="[^"+Eu.replace("\\.","")+"]",Hg=/((?:WC+[\/:])*)/.source.replace("WC",Au),Gg=/(WCOD+)?/.source.replace("WCOD",Vg),Wg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Au),Xg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Au),$g=new RegExp("^"+Hg+Gg+Wg+Xg+"$"),qg=["material","materials","bones","map"],cu=class{constructor(e,t,i){let s=i||Ct.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},Ct=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Bg,"")}static parseTrackName(e){let t=$g.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);qg.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=i(o.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){He("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){at("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){at("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){at("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){at("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){at("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){at("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){at("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=t.nodeName;at("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){at("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){at("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ct.Composite=cu;Ct.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ct.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ct.prototype.GetterByBindingType=[Ct.prototype._getValue_direct,Ct.prototype._getValue_array,Ct.prototype._getValue_arrayElement,Ct.prototype._getValue_toArray];Ct.prototype.SetterByBindingTypeAndVersioning=[[Ct.prototype._setValue_direct,Ct.prototype._setValue_direct_setNeedsUpdate,Ct.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ct.prototype._setValue_array,Ct.prototype._setValue_array_setNeedsUpdate,Ct.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ct.prototype._setValue_arrayElement,Ct.prototype._setValue_arrayElement_setNeedsUpdate,Ct.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ct.prototype._setValue_fromArray,Ct.prototype._setValue_fromArray_setNeedsUpdate,Ct.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var DM=new Float32Array(1);function Cu(n,e,t,i){let s=Yg(i);switch(t){case yu:return n*e;case ws:return n*e/s.components*s.byteLength;case Ql:return n*e/s.components*s.byteLength;case ec:return n*e*2/s.components*s.byteLength;case tc:return n*e*2/s.components*s.byteLength;case vu:return n*e*3/s.components*s.byteLength;case En:return n*e*4/s.components*s.byteLength;case nc:return n*e*4/s.components*s.byteLength;case no:case io:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case so:case ro:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case sc:case ac:return Math.max(n,16)*Math.max(e,8)/4;case ic:case rc:return Math.max(n,8)*Math.max(e,8)/2;case oc:case lc:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case cc:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case hc:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case uc:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case dc:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case fc:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case pc:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case mc:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case xc:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case gc:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case yc:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case vc:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case bc:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case _c:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case Mc:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Sc:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case wc:case Tc:case Ec:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Ac:case Cc:return Math.ceil(n/4)*Math.ceil(e/4)*8;case Rc:case Pc:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Yg(n){switch(n){case Qn:case pu:return{byteLength:1,components:1};case Tr:case mu:case Ss:return{byteLength:2,components:1};case Jl:case jl:return{byteLength:2,components:4};case Ji:case Kl:case Fn:return{byteLength:4,components:1};case xu:case gu:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"181"}}));typeof window<"u"&&(window.__THREE__?He("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="181");function y0(){let n=null,e=!1,t=null,i=null;function s(r,a){t(r,a),i=n.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function Qg(n){let e=new WeakMap;function t(o,l){let c=o.array,h=o.usage,u=c.byteLength,f=n.createBuffer();n.bindBuffer(l,f),n.bufferData(l,c,h),o.onUploadCallback();let d;if(c instanceof Float32Array)d=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=n.HALF_FLOAT:d=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=n.SHORT;else if(c instanceof Uint32Array)d=n.UNSIGNED_INT;else if(c instanceof Int32Array)d=n.INT;else if(c instanceof Int8Array)d=n.BYTE;else if(c instanceof Uint8Array)d=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function i(o,l,c){let h=l.array,u=l.updateRanges;if(n.bindBuffer(c,o),u.length===0)n.bufferSubData(c,0,h);else{u.sort((d,p)=>d.start-p.start);let f=0;for(let d=1;d<u.length;d++){let p=u[f],g=u[d];g.start<=p.start+p.count+1?p.count=Math.max(p.count,g.start+g.count-p.start):(++f,u[f]=g)}u.length=f+1;for(let d=0,p=u.length;d<p;d++){let g=u[d];n.bufferSubData(c,g.start*h.BYTES_PER_ELEMENT,h,g.start,g.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(n.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var ey=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,ty=`#ifdef USE_ALPHAHASH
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
#endif`,ny=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,iy=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,sy=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,ry=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ay=`#ifdef USE_AOMAP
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
#endif`,oy=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,ly=`#ifdef USE_BATCHING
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
#endif`,cy=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,hy=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,uy=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,dy=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,fy=`#ifdef USE_IRIDESCENCE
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
#endif`,py=`#ifdef USE_BUMPMAP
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
#endif`,my=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,xy=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,gy=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,yy=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,vy=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,by=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,_y=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,My=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Sy=`#define PI 3.141592653589793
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
} // validated`,wy=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Ty=`vec3 transformedNormal = objectNormal;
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
#endif`,Ey=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ay=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Cy=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Ry=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Py="gl_FragColor = linearToOutputTexel( gl_FragColor );",Iy=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Ly=`#ifdef USE_ENVMAP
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
#endif`,ky=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Dy=`#ifdef USE_ENVMAP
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
#endif`,Ny=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Uy=`#ifdef USE_ENVMAP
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
#endif`,Fy=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Oy=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,zy=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,By=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Vy=`#ifdef USE_GRADIENTMAP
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
}`,Hy=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Gy=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Wy=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Xy=`uniform bool receiveShadow;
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
#endif`,$y=`#ifdef USE_ENVMAP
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
#endif`,qy=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Yy=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Zy=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Ky=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Jy=`PhysicalMaterial material;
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
#endif`,jy=`uniform sampler2D dfgLUT;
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
}`,Qy=`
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
#endif`,ev=`#if defined( RE_IndirectDiffuse )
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
#endif`,tv=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,nv=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,iv=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,sv=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,rv=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,av=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,ov=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,lv=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,cv=`#if defined( USE_POINTS_UV )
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
#endif`,hv=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,uv=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,dv=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,fv=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,pv=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,mv=`#ifdef USE_MORPHTARGETS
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
#endif`,xv=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,gv=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,yv=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,vv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,bv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,_v=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Mv=`#ifdef USE_NORMALMAP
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
#endif`,Sv=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,wv=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Tv=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Ev=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Av=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Cv=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Rv=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Pv=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Iv=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Lv=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,kv=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Dv=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Nv=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Uv=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Fv=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Ov=`float getShadowMask() {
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
}`,zv=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Bv=`#ifdef USE_SKINNING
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
#endif`,Vv=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Hv=`#ifdef USE_SKINNING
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
#endif`,Gv=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Wv=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Xv=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,$v=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,qv=`#ifdef USE_TRANSMISSION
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
#endif`,Yv=`#ifdef USE_TRANSMISSION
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
#endif`,Zv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Kv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Jv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,jv=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Qv=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,eb=`uniform sampler2D t2D;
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
}`,tb=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,nb=`#ifdef ENVMAP_TYPE_CUBE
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
}`,ib=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,sb=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,rb=`#include <common>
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
}`,ab=`#if DEPTH_PACKING == 3200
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
}`,ob=`#define DISTANCE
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
}`,lb=`#define DISTANCE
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
}`,cb=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,hb=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ub=`uniform float scale;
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
}`,db=`uniform vec3 diffuse;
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
}`,fb=`#include <common>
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
}`,pb=`uniform vec3 diffuse;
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
}`,mb=`#define LAMBERT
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
}`,xb=`#define LAMBERT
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
}`,gb=`#define MATCAP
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
}`,yb=`#define MATCAP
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
}`,vb=`#define NORMAL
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
}`,bb=`#define NORMAL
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
}`,_b=`#define PHONG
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
}`,Mb=`#define PHONG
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
}`,Sb=`#define STANDARD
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
}`,wb=`#define STANDARD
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
}`,Tb=`#define TOON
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
}`,Eb=`#define TOON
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
}`,Ab=`uniform float size;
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
}`,Cb=`uniform vec3 diffuse;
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
}`,Rb=`#include <common>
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
}`,Pb=`uniform vec3 color;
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
}`,Ib=`uniform float rotation;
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
}`,Lb=`uniform vec3 diffuse;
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
}`,st={alphahash_fragment:ey,alphahash_pars_fragment:ty,alphamap_fragment:ny,alphamap_pars_fragment:iy,alphatest_fragment:sy,alphatest_pars_fragment:ry,aomap_fragment:ay,aomap_pars_fragment:oy,batching_pars_vertex:ly,batching_vertex:cy,begin_vertex:hy,beginnormal_vertex:uy,bsdfs:dy,iridescence_fragment:fy,bumpmap_pars_fragment:py,clipping_planes_fragment:my,clipping_planes_pars_fragment:xy,clipping_planes_pars_vertex:gy,clipping_planes_vertex:yy,color_fragment:vy,color_pars_fragment:by,color_pars_vertex:_y,color_vertex:My,common:Sy,cube_uv_reflection_fragment:wy,defaultnormal_vertex:Ty,displacementmap_pars_vertex:Ey,displacementmap_vertex:Ay,emissivemap_fragment:Cy,emissivemap_pars_fragment:Ry,colorspace_fragment:Py,colorspace_pars_fragment:Iy,envmap_fragment:Ly,envmap_common_pars_fragment:ky,envmap_pars_fragment:Dy,envmap_pars_vertex:Ny,envmap_physical_pars_fragment:$y,envmap_vertex:Uy,fog_vertex:Fy,fog_pars_vertex:Oy,fog_fragment:zy,fog_pars_fragment:By,gradientmap_pars_fragment:Vy,lightmap_pars_fragment:Hy,lights_lambert_fragment:Gy,lights_lambert_pars_fragment:Wy,lights_pars_begin:Xy,lights_toon_fragment:qy,lights_toon_pars_fragment:Yy,lights_phong_fragment:Zy,lights_phong_pars_fragment:Ky,lights_physical_fragment:Jy,lights_physical_pars_fragment:jy,lights_fragment_begin:Qy,lights_fragment_maps:ev,lights_fragment_end:tv,logdepthbuf_fragment:nv,logdepthbuf_pars_fragment:iv,logdepthbuf_pars_vertex:sv,logdepthbuf_vertex:rv,map_fragment:av,map_pars_fragment:ov,map_particle_fragment:lv,map_particle_pars_fragment:cv,metalnessmap_fragment:hv,metalnessmap_pars_fragment:uv,morphinstance_vertex:dv,morphcolor_vertex:fv,morphnormal_vertex:pv,morphtarget_pars_vertex:mv,morphtarget_vertex:xv,normal_fragment_begin:gv,normal_fragment_maps:yv,normal_pars_fragment:vv,normal_pars_vertex:bv,normal_vertex:_v,normalmap_pars_fragment:Mv,clearcoat_normal_fragment_begin:Sv,clearcoat_normal_fragment_maps:wv,clearcoat_pars_fragment:Tv,iridescence_pars_fragment:Ev,opaque_fragment:Av,packing:Cv,premultiplied_alpha_fragment:Rv,project_vertex:Pv,dithering_fragment:Iv,dithering_pars_fragment:Lv,roughnessmap_fragment:kv,roughnessmap_pars_fragment:Dv,shadowmap_pars_fragment:Nv,shadowmap_pars_vertex:Uv,shadowmap_vertex:Fv,shadowmask_pars_fragment:Ov,skinbase_vertex:zv,skinning_pars_vertex:Bv,skinning_vertex:Vv,skinnormal_vertex:Hv,specularmap_fragment:Gv,specularmap_pars_fragment:Wv,tonemapping_fragment:Xv,tonemapping_pars_fragment:$v,transmission_fragment:qv,transmission_pars_fragment:Yv,uv_pars_fragment:Zv,uv_pars_vertex:Kv,uv_vertex:Jv,worldpos_vertex:jv,background_vert:Qv,background_frag:eb,backgroundCube_vert:tb,backgroundCube_frag:nb,cube_vert:ib,cube_frag:sb,depth_vert:rb,depth_frag:ab,distanceRGBA_vert:ob,distanceRGBA_frag:lb,equirect_vert:cb,equirect_frag:hb,linedashed_vert:ub,linedashed_frag:db,meshbasic_vert:fb,meshbasic_frag:pb,meshlambert_vert:mb,meshlambert_frag:xb,meshmatcap_vert:gb,meshmatcap_frag:yb,meshnormal_vert:vb,meshnormal_frag:bb,meshphong_vert:_b,meshphong_frag:Mb,meshphysical_vert:Sb,meshphysical_frag:wb,meshtoon_vert:Tb,meshtoon_frag:Eb,points_vert:Ab,points_frag:Cb,shadow_vert:Rb,shadow_frag:Pb,sprite_vert:Ib,sprite_frag:Lb},xe={common:{diffuse:{value:new Ie(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new tt},alphaMap:{value:null},alphaMapTransform:{value:new tt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new tt}},envmap:{envMap:{value:null},envMapRotation:{value:new tt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new tt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new tt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new tt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new tt},normalScale:{value:new ve(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new tt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new tt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new tt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new tt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ie(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ie(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new tt},alphaTest:{value:0},uvTransform:{value:new tt}},sprite:{diffuse:{value:new Ie(16777215)},opacity:{value:1},center:{value:new ve(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new tt},alphaMap:{value:null},alphaMapTransform:{value:new tt},alphaTest:{value:0}}},pi={basic:{uniforms:nn([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.fog]),vertexShader:st.meshbasic_vert,fragmentShader:st.meshbasic_frag},lambert:{uniforms:nn([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,xe.lights,{emissive:{value:new Ie(0)}}]),vertexShader:st.meshlambert_vert,fragmentShader:st.meshlambert_frag},phong:{uniforms:nn([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,xe.lights,{emissive:{value:new Ie(0)},specular:{value:new Ie(1118481)},shininess:{value:30}}]),vertexShader:st.meshphong_vert,fragmentShader:st.meshphong_frag},standard:{uniforms:nn([xe.common,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.roughnessmap,xe.metalnessmap,xe.fog,xe.lights,{emissive:{value:new Ie(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:st.meshphysical_vert,fragmentShader:st.meshphysical_frag},toon:{uniforms:nn([xe.common,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.gradientmap,xe.fog,xe.lights,{emissive:{value:new Ie(0)}}]),vertexShader:st.meshtoon_vert,fragmentShader:st.meshtoon_frag},matcap:{uniforms:nn([xe.common,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,{matcap:{value:null}}]),vertexShader:st.meshmatcap_vert,fragmentShader:st.meshmatcap_frag},points:{uniforms:nn([xe.points,xe.fog]),vertexShader:st.points_vert,fragmentShader:st.points_frag},dashed:{uniforms:nn([xe.common,xe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:st.linedashed_vert,fragmentShader:st.linedashed_frag},depth:{uniforms:nn([xe.common,xe.displacementmap]),vertexShader:st.depth_vert,fragmentShader:st.depth_frag},normal:{uniforms:nn([xe.common,xe.bumpmap,xe.normalmap,xe.displacementmap,{opacity:{value:1}}]),vertexShader:st.meshnormal_vert,fragmentShader:st.meshnormal_frag},sprite:{uniforms:nn([xe.sprite,xe.fog]),vertexShader:st.sprite_vert,fragmentShader:st.sprite_frag},background:{uniforms:{uvTransform:{value:new tt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:st.background_vert,fragmentShader:st.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new tt}},vertexShader:st.backgroundCube_vert,fragmentShader:st.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:st.cube_vert,fragmentShader:st.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:st.equirect_vert,fragmentShader:st.equirect_frag},distanceRGBA:{uniforms:nn([xe.common,xe.displacementmap,{referencePosition:{value:new N},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:st.distanceRGBA_vert,fragmentShader:st.distanceRGBA_frag},shadow:{uniforms:nn([xe.lights,xe.fog,{color:{value:new Ie(0)},opacity:{value:1}}]),vertexShader:st.shadow_vert,fragmentShader:st.shadow_frag}};pi.physical={uniforms:nn([pi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new tt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new tt},clearcoatNormalScale:{value:new ve(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new tt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new tt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new tt},sheen:{value:0},sheenColor:{value:new Ie(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new tt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new tt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new tt},transmissionSamplerSize:{value:new ve},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new tt},attenuationDistance:{value:0},attenuationColor:{value:new Ie(0)},specularColor:{value:new Ie(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new tt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new tt},anisotropyVector:{value:new ve},anisotropyMap:{value:null},anisotropyMapTransform:{value:new tt}}]),vertexShader:st.meshphysical_vert,fragmentShader:st.meshphysical_frag};var Lc={r:0,b:0,g:0},Es=new pn,kb=new nt;function Db(n,e,t,i,s,r,a){let o=new Ie(0),l=r===!0?0:1,c,h,u=null,f=0,d=null;function p(b){let S=b.isScene===!0?b.background:null;return S&&S.isTexture&&(S=(b.backgroundBlurriness>0?t:e).get(S)),S}function g(b){let S=!1,M=p(b);M===null?m(o,l):M&&M.isColor&&(m(M,1),S=!0);let v=n.xr.getEnvironmentBlendMode();v==="additive"?i.buffers.color.setClear(0,0,0,1,a):v==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||S)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function x(b,S){let M=p(S);M&&(M.isCubeTexture||M.mapping===eo)?(h===void 0&&(h=new Xe(new Ln(1,1,1),new kn({name:"BackgroundCubeMaterial",uniforms:Ts(pi.backgroundCube.uniforms),vertexShader:pi.backgroundCube.vertexShader,fragmentShader:pi.backgroundCube.fragmentShader,side:$t,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(v,A,P){this.matrixWorld.copyPosition(P.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),Es.copy(S.backgroundRotation),Es.x*=-1,Es.y*=-1,Es.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(Es.y*=-1,Es.z*=-1),h.material.uniforms.envMap.value=M,h.material.uniforms.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(kb.makeRotationFromEuler(Es)),h.material.toneMapped=dt.getTransfer(M.colorSpace)!==vt,(u!==M||f!==M.version||d!==n.toneMapping)&&(h.material.needsUpdate=!0,u=M,f=M.version,d=n.toneMapping),h.layers.enableAll(),b.unshift(h,h.geometry,h.material,0,0,null)):M&&M.isTexture&&(c===void 0&&(c=new Xe(new Kn(2,2),new kn({name:"BackgroundMaterial",uniforms:Ts(pi.background.uniforms),vertexShader:pi.background.vertexShader,fragmentShader:pi.background.fragmentShader,side:Ai,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=M,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.toneMapped=dt.getTransfer(M.colorSpace)!==vt,M.matrixAutoUpdate===!0&&M.updateMatrix(),c.material.uniforms.uvTransform.value.copy(M.matrix),(u!==M||f!==M.version||d!==n.toneMapping)&&(c.material.needsUpdate=!0,u=M,f=M.version,d=n.toneMapping),c.layers.enableAll(),b.unshift(c,c.geometry,c.material,0,0,null))}function m(b,S){b.getRGB(Lc,wu(n)),i.buffers.color.setClear(Lc.r,Lc.g,Lc.b,S,a)}function y(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(b,S=1){o.set(b),l=S,m(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(b){l=b,m(o,l)},render:g,addToRenderList:x,dispose:y}}function Nb(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=f(null),r=s,a=!1;function o(_,k,O,G,q){let ee=!1,Q=u(G,O,k);r!==Q&&(r=Q,c(r.object)),ee=d(_,G,O,q),ee&&p(_,G,O,q),q!==null&&e.update(q,n.ELEMENT_ARRAY_BUFFER),(ee||a)&&(a=!1,S(_,k,O,G),q!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(q).buffer))}function l(){return n.createVertexArray()}function c(_){return n.bindVertexArray(_)}function h(_){return n.deleteVertexArray(_)}function u(_,k,O){let G=O.wireframe===!0,q=i[_.id];q===void 0&&(q={},i[_.id]=q);let ee=q[k.id];ee===void 0&&(ee={},q[k.id]=ee);let Q=ee[G];return Q===void 0&&(Q=f(l()),ee[G]=Q),Q}function f(_){let k=[],O=[],G=[];for(let q=0;q<t;q++)k[q]=0,O[q]=0,G[q]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:k,enabledAttributes:O,attributeDivisors:G,object:_,attributes:{},index:null}}function d(_,k,O,G){let q=r.attributes,ee=k.attributes,Q=0,ue=O.getAttributes();for(let J in ue)if(ue[J].location>=0){let V=q[J],j=ee[J];if(j===void 0&&(J==="instanceMatrix"&&_.instanceMatrix&&(j=_.instanceMatrix),J==="instanceColor"&&_.instanceColor&&(j=_.instanceColor)),V===void 0||V.attribute!==j||j&&V.data!==j.data)return!0;Q++}return r.attributesNum!==Q||r.index!==G}function p(_,k,O,G){let q={},ee=k.attributes,Q=0,ue=O.getAttributes();for(let J in ue)if(ue[J].location>=0){let V=ee[J];V===void 0&&(J==="instanceMatrix"&&_.instanceMatrix&&(V=_.instanceMatrix),J==="instanceColor"&&_.instanceColor&&(V=_.instanceColor));let j={};j.attribute=V,V&&V.data&&(j.data=V.data),q[J]=j,Q++}r.attributes=q,r.attributesNum=Q,r.index=G}function g(){let _=r.newAttributes;for(let k=0,O=_.length;k<O;k++)_[k]=0}function x(_){m(_,0)}function m(_,k){let O=r.newAttributes,G=r.enabledAttributes,q=r.attributeDivisors;O[_]=1,G[_]===0&&(n.enableVertexAttribArray(_),G[_]=1),q[_]!==k&&(n.vertexAttribDivisor(_,k),q[_]=k)}function y(){let _=r.newAttributes,k=r.enabledAttributes;for(let O=0,G=k.length;O<G;O++)k[O]!==_[O]&&(n.disableVertexAttribArray(O),k[O]=0)}function b(_,k,O,G,q,ee,Q){Q===!0?n.vertexAttribIPointer(_,k,O,q,ee):n.vertexAttribPointer(_,k,O,G,q,ee)}function S(_,k,O,G){g();let q=G.attributes,ee=O.getAttributes(),Q=k.defaultAttributeValues;for(let ue in ee){let J=ee[ue];if(J.location>=0){let R=q[ue];if(R===void 0&&(ue==="instanceMatrix"&&_.instanceMatrix&&(R=_.instanceMatrix),ue==="instanceColor"&&_.instanceColor&&(R=_.instanceColor)),R!==void 0){let V=R.normalized,j=R.itemSize,le=e.get(R);if(le===void 0)continue;let De=le.buffer,it=le.type,Ge=le.bytesPerElement,K=it===n.INT||it===n.UNSIGNED_INT||R.gpuType===Kl;if(R.isInterleavedBufferAttribute){let ie=R.data,ce=ie.stride,Te=R.offset;if(ie.isInstancedInterleavedBuffer){for(let be=0;be<J.locationSize;be++)m(J.location+be,ie.meshPerAttribute);_.isInstancedMesh!==!0&&G._maxInstanceCount===void 0&&(G._maxInstanceCount=ie.meshPerAttribute*ie.count)}else for(let be=0;be<J.locationSize;be++)x(J.location+be);n.bindBuffer(n.ARRAY_BUFFER,De);for(let be=0;be<J.locationSize;be++)b(J.location+be,j/J.locationSize,it,V,ce*Ge,(Te+j/J.locationSize*be)*Ge,K)}else{if(R.isInstancedBufferAttribute){for(let ie=0;ie<J.locationSize;ie++)m(J.location+ie,R.meshPerAttribute);_.isInstancedMesh!==!0&&G._maxInstanceCount===void 0&&(G._maxInstanceCount=R.meshPerAttribute*R.count)}else for(let ie=0;ie<J.locationSize;ie++)x(J.location+ie);n.bindBuffer(n.ARRAY_BUFFER,De);for(let ie=0;ie<J.locationSize;ie++)b(J.location+ie,j/J.locationSize,it,V,j*Ge,j/J.locationSize*ie*Ge,K)}}else if(Q!==void 0){let V=Q[ue];if(V!==void 0)switch(V.length){case 2:n.vertexAttrib2fv(J.location,V);break;case 3:n.vertexAttrib3fv(J.location,V);break;case 4:n.vertexAttrib4fv(J.location,V);break;default:n.vertexAttrib1fv(J.location,V)}}}}y()}function M(){P();for(let _ in i){let k=i[_];for(let O in k){let G=k[O];for(let q in G)h(G[q].object),delete G[q];delete k[O]}delete i[_]}}function v(_){if(i[_.id]===void 0)return;let k=i[_.id];for(let O in k){let G=k[O];for(let q in G)h(G[q].object),delete G[q];delete k[O]}delete i[_.id]}function A(_){for(let k in i){let O=i[k];if(O[_.id]===void 0)continue;let G=O[_.id];for(let q in G)h(G[q].object),delete G[q];delete O[_.id]}}function P(){T(),a=!0,r!==s&&(r=s,c(r.object))}function T(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:P,resetDefaultState:T,dispose:M,releaseStatesOfGeometry:v,releaseStatesOfProgram:A,initAttributes:g,enableAttribute:x,disableUnusedAttributes:y}}function Ub(n,e,t){let i;function s(c){i=c}function r(c,h){n.drawArrays(i,c,h),t.update(h,i,1)}function a(c,h,u){u!==0&&(n.drawArraysInstanced(i,c,h,u),t.update(h,i,u))}function o(c,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,h,0,u);let d=0;for(let p=0;p<u;p++)d+=h[p];t.update(d,i,1)}function l(c,h,u,f){if(u===0)return;let d=e.get("WEBGL_multi_draw");if(d===null)for(let p=0;p<c.length;p++)a(c[p],h[p],f[p]);else{d.multiDrawArraysInstancedWEBGL(i,c,0,h,0,f,0,u);let p=0;for(let g=0;g<u;g++)p+=h[g]*f[g];t.update(p,i,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function Fb(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let A=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(A){return!(A!==En&&i.convert(A)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(A){let P=A===Ss&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(A!==Qn&&i.convert(A)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==Fn&&!P)}function l(A){if(A==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(He("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.logarithmicDepthBuffer===!0,f=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),p=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_TEXTURE_SIZE),x=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),m=n.getParameter(n.MAX_VERTEX_ATTRIBS),y=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),b=n.getParameter(n.MAX_VARYING_VECTORS),S=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),M=p>0,v=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:f,maxTextures:d,maxVertexTextures:p,maxTextureSize:g,maxCubemapSize:x,maxAttributes:m,maxVertexUniforms:y,maxVaryings:b,maxFragmentUniforms:S,vertexTextures:M,maxSamples:v}}function Ob(n){let e=this,t=null,i=0,s=!1,r=!1,a=new ci,o=new tt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||i!==0||s;return s=f,i=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){t=h(u,f,0)},this.setState=function(u,f,d){let p=u.clippingPlanes,g=u.clipIntersection,x=u.clipShadows,m=n.get(u);if(!s||p===null||p.length===0||r&&!x)r?h(null):c();else{let y=r?0:i,b=y*4,S=m.clippingState||null;l.value=S,S=h(p,f,b,d);for(let M=0;M!==b;++M)S[M]=t[M];m.clippingState=S,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(u,f,d,p){let g=u!==null?u.length:0,x=null;if(g!==0){if(x=l.value,p!==!0||x===null){let m=d+g*4,y=f.matrixWorldInverse;o.getNormalMatrix(y),(x===null||x.length<m)&&(x=new Float32Array(m));for(let b=0,S=d;b!==g;++b,S+=4)a.copy(u[b]).applyMatrix4(y,o),a.normal.toArray(x,S),x[S+3]=a.constant}l.value=x,l.needsUpdate=!0}return e.numPlanes=g,e.numIntersection=0,x}}function zb(n){let e=new WeakMap;function t(a,o){return o===ql?a.mapping=_s:o===Yl&&(a.mapping=Ms),a}function i(a){if(a&&a.isTexture){let o=a.mapping;if(o===ql||o===Yl)if(e.has(a)){let l=e.get(a).texture;return t(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new vl(l.height);return c.fromEquirectangularTexture(n,a),e.set(a,c),a.addEventListener("dispose",s),t(c.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function r(){e=new WeakMap}return{get:i,dispose:r}}var ji=4,Kp=[.125,.215,.35,.446,.526,.582],Cs=20,Bb=512,ao=new Ja,Jp=new Ie,Ru=null,Pu=0,Iu=0,Lu=!1,Vb=new N,Dc=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){let{size:a=256,position:o=Vb}=r;Ru=this._renderer.getRenderTarget(),Pu=this._renderer.getActiveCubeFace(),Iu=this._renderer.getActiveMipmapLevel(),Lu=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,i,s,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=e0(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Qp(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(Ru,Pu,Iu),this._renderer.xr.enabled=Lu,e.scissorTest=!1,Rr(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===_s||e.mapping===Ms?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Ru=this._renderer.getRenderTarget(),Pu=this._renderer.getActiveCubeFace(),Iu=this._renderer.getActiveMipmapLevel(),Lu=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:Mn,minFilter:Mn,generateMipmaps:!1,type:Ss,format:En,colorSpace:ms,depthBuffer:!1},s=jp(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=jp(e,t,i);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=Hb(r)),this._blurMaterial=Wb(r,e,t)}return s}_compileMaterial(e){let t=new Xe(new Dt,e);this._renderer.compile(t,ao)}_sceneToCubeUV(e,t,i,s,r){let l=new tn(90,1,t,i),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,f=u.autoClear,d=u.toneMapping;u.getClearColor(Jp),u.toneMapping=jn,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(s),u.clearDepth(),u.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new Xe(new Ln,new Pt({name:"PMREM.Background",side:$t,depthWrite:!1,depthTest:!1})));let g=this._backgroundBox,x=g.material,m=!1,y=e.background;y?y.isColor&&(x.color.copy(y),e.background=null,m=!0):(x.color.copy(Jp),m=!0);for(let b=0;b<6;b++){let S=b%3;S===0?(l.up.set(0,c[b],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[b],r.y,r.z)):S===1?(l.up.set(0,0,c[b]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[b],r.z)):(l.up.set(0,c[b],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[b]));let M=this._cubeSize;Rr(s,S*M,b>2?M:0,M,M),u.setRenderTarget(s),m&&u.render(g,l),u.render(e,l)}u.toneMapping=d,u.autoClear=f,e.background=y}_textureToCubeUV(e,t){let i=this._renderer,s=e.mapping===_s||e.mapping===Ms;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=e0()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Qp());let r=s?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;let o=r.uniforms;o.envMap.value=e;let l=this._cubeSize;Rr(t,0,0,3*l,2*l),i.setRenderTarget(t),i.render(a,ao)}_applyPMREM(e){let t=this._renderer,i=t.autoClear;t.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(e,r-1,r);t.autoClear=i}_applyGGXFilter(e,t,i){let s=this._renderer,r=this._pingPongRenderTarget;if(this._ggxMaterial===null){let y=3*Math.max(this._cubeSize,16),b=4*this._cubeSize;this._ggxMaterial=Gb(this._lodMax,y,b)}let a=this._ggxMaterial,o=this._lodMeshes[i];o.material=a;let l=a.uniforms,c=i/(this._lodMeshes.length-1),h=t/(this._lodMeshes.length-1),u=Math.sqrt(c*c-h*h),f=.05+c*.95,d=u*f,{_lodMax:p}=this,g=this._sizeLods[i],x=3*g*(i>p-ji?i-p+ji:0),m=4*(this._cubeSize-g);l.envMap.value=e.texture,l.roughness.value=d,l.mipInt.value=p-t,Rr(r,x,m,3*g,2*g),s.setRenderTarget(r),s.render(o,ao),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=p-i,Rr(e,x,m,3*g,2*g),s.setRenderTarget(e),s.render(o,ao)}_blur(e,t,i,s,r){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,i,s,"latitudinal",r),this._halfBlur(a,e,i,i,s,"longitudinal",r)}_halfBlur(e,t,i,s,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&at("blur direction must be either latitudinal or longitudinal!");let h=3,u=this._lodMeshes[s];u.material=c;let f=c.uniforms,d=this._sizeLods[i]-1,p=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*Cs-1),g=r/p,x=isFinite(r)?1+Math.floor(h*g):Cs;x>Cs&&He(`sigmaRadians, ${r}, is too large and will clip, as it requested ${x} samples when the maximum is set to ${Cs}`);let m=[],y=0;for(let A=0;A<Cs;++A){let P=A/g,T=Math.exp(-P*P/2);m.push(T),A===0?y+=T:A<x&&(y+=2*T)}for(let A=0;A<m.length;A++)m[A]=m[A]/y;f.envMap.value=e.texture,f.samples.value=x,f.weights.value=m,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);let{_lodMax:b}=this;f.dTheta.value=p,f.mipInt.value=b-i;let S=this._sizeLods[s],M=3*S*(s>b-ji?s-b+ji:0),v=4*(this._cubeSize-S);Rr(t,M,v,3*S,2*S),l.setRenderTarget(t),l.render(u,ao)}};function Hb(n){let e=[],t=[],i=[],s=n,r=n-ji+1+Kp.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);e.push(o);let l=1/o;a>n-ji?l=Kp[a-n+ji-1]:a===0&&(l=0),t.push(l);let c=1/(o-2),h=-c,u=1+c,f=[h,h,u,h,u,u,h,h,u,u,h,u],d=6,p=6,g=3,x=2,m=1,y=new Float32Array(g*p*d),b=new Float32Array(x*p*d),S=new Float32Array(m*p*d);for(let v=0;v<d;v++){let A=v%3*2/3-1,P=v>2?0:-1,T=[A,P,0,A+2/3,P,0,A+2/3,P+1,0,A,P,0,A+2/3,P+1,0,A,P+1,0];y.set(T,g*p*v),b.set(f,x*p*v);let _=[v,v,v,v,v,v];S.set(_,m*p*v)}let M=new Dt;M.setAttribute("position",new Rt(y,g)),M.setAttribute("uv",new Rt(b,x)),M.setAttribute("faceIndex",new Rt(S,m)),i.push(new Xe(M,null)),s>ji&&s--}return{lodMeshes:i,sizeLods:e,sigmas:t}}function jp(n,e,t){let i=new ui(n,e,t);return i.texture.mapping=eo,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Rr(n,e,t,i,s){n.viewport.set(e,t,i,s),n.scissor.set(e,t,i,s)}function Gb(n,e,t){return new kn({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:Bb,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Uc(),fragmentShader:`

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
		`,blending:fi,depthTest:!1,depthWrite:!1})}function Wb(n,e,t){let i=new Float32Array(Cs),s=new N(0,1,0);return new kn({name:"SphericalGaussianBlur",defines:{n:Cs,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Uc(),fragmentShader:`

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
		`,blending:fi,depthTest:!1,depthWrite:!1})}function Qp(){return new kn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Uc(),fragmentShader:`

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
		`,blending:fi,depthTest:!1,depthWrite:!1})}function e0(){return new kn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Uc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:fi,depthTest:!1,depthWrite:!1})}function Uc(){return`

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
	`}function Xb(n){let e=new WeakMap,t=null;function i(o){if(o&&o.isTexture){let l=o.mapping,c=l===ql||l===Yl,h=l===_s||l===Ms;if(c||h){let u=e.get(o),f=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==f)return t===null&&(t=new Dc(n)),u=c?t.fromEquirectangular(o,u):t.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),u.texture;if(u!==void 0)return u.texture;{let d=o.image;return c&&d&&d.height>0||h&&d&&s(d)?(t===null&&(t=new Dc(n)),u=c?t.fromEquirectangular(o):t.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function s(o){let l=0,c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:a}}function $b(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&ur("WebGLRenderer: "+i+" extension not supported."),s}}}function qb(n,e,t,i){let s={},r=new WeakMap;function a(u){let f=u.target;f.index!==null&&e.remove(f.index);for(let p in f.attributes)e.remove(f.attributes[p]);f.removeEventListener("dispose",a),delete s[f.id];let d=r.get(f);d&&(e.remove(d),r.delete(f)),i.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function o(u,f){return s[f.id]===!0||(f.addEventListener("dispose",a),s[f.id]=!0,t.memory.geometries++),f}function l(u){let f=u.attributes;for(let d in f)e.update(f[d],n.ARRAY_BUFFER)}function c(u){let f=[],d=u.index,p=u.attributes.position,g=0;if(d!==null){let y=d.array;g=d.version;for(let b=0,S=y.length;b<S;b+=3){let M=y[b+0],v=y[b+1],A=y[b+2];f.push(M,v,v,A,A,M)}}else if(p!==void 0){let y=p.array;g=p.version;for(let b=0,S=y.length/3-1;b<S;b+=3){let M=b+0,v=b+1,A=b+2;f.push(M,v,v,A,A,M)}}else return;let x=new(Mu(f)?wa:xs)(f,1);x.version=g;let m=r.get(u);m&&e.remove(m),r.set(u,x)}function h(u){let f=r.get(u);if(f){let d=u.index;d!==null&&f.version<d.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function Yb(n,e,t){let i;function s(f){i=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function l(f,d){n.drawElements(i,d,r,f*a),t.update(d,i,1)}function c(f,d,p){p!==0&&(n.drawElementsInstanced(i,d,r,f*a,p),t.update(d,i,p))}function h(f,d,p){if(p===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,f,0,p);let x=0;for(let m=0;m<p;m++)x+=d[m];t.update(x,i,1)}function u(f,d,p,g){if(p===0)return;let x=e.get("WEBGL_multi_draw");if(x===null)for(let m=0;m<f.length;m++)c(f[m]/a,d[m],g[m]);else{x.multiDrawElementsInstancedWEBGL(i,d,0,r,f,0,g,0,p);let m=0;for(let y=0;y<p;y++)m+=d[y]*g[y];t.update(m,i,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function Zb(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(r/3);break;case n.LINES:t.lines+=o*(r/2);break;case n.LINE_STRIP:t.lines+=o*(r-1);break;case n.LINE_LOOP:t.lines+=o*r;break;case n.POINTS:t.points+=o*r;break;default:at("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function Kb(n,e,t){let i=new WeakMap,s=new Tt;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,f=i.get(o);if(f===void 0||f.count!==u){let T=function(){A.dispose(),i.delete(o),o.removeEventListener("dispose",T)};f!==void 0&&f.texture.dispose();let d=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,g=o.morphAttributes.color!==void 0,x=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],b=0;d===!0&&(b=1),p===!0&&(b=2),g===!0&&(b=3);let S=o.attributes.position.count*b,M=1;S>e.maxTextureSize&&(M=Math.ceil(S/e.maxTextureSize),S=e.maxTextureSize);let v=new Float32Array(S*M*4*u),A=new Ma(v,S,M,u);A.type=Fn,A.needsUpdate=!0;let P=b*4;for(let _=0;_<u;_++){let k=x[_],O=m[_],G=y[_],q=S*M*4*_;for(let ee=0;ee<k.count;ee++){let Q=ee*P;d===!0&&(s.fromBufferAttribute(k,ee),v[q+Q+0]=s.x,v[q+Q+1]=s.y,v[q+Q+2]=s.z,v[q+Q+3]=0),p===!0&&(s.fromBufferAttribute(O,ee),v[q+Q+4]=s.x,v[q+Q+5]=s.y,v[q+Q+6]=s.z,v[q+Q+7]=0),g===!0&&(s.fromBufferAttribute(G,ee),v[q+Q+8]=s.x,v[q+Q+9]=s.y,v[q+Q+10]=s.z,v[q+Q+11]=G.itemSize===4?s.w:1)}}f={count:u,texture:A,size:new ve(S,M)},i.set(o,f),o.addEventListener("dispose",T)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let d=0;for(let g=0;g<c.length;g++)d+=c[g];let p=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(n,"morphTargetBaseInfluence",p),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:r}}function Jb(n,e,t,i){let s=new WeakMap;function r(l){let c=i.render.frame,h=l.geometry,u=e.get(l,h);if(s.get(u)!==c&&(e.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(t.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,n.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return u}function a(){s=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:a}}var v0=new on,t0=new ka(1,1),b0=new Ma,_0=new gl,M0=new Ea,n0=[],i0=[],s0=new Float32Array(16),r0=new Float32Array(9),a0=new Float32Array(4);function Ir(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=n0[s];if(r===void 0&&(r=new Float32Array(s),n0[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(r,o)}return r}function Ht(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function Gt(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Fc(n,e){let t=i0[e];t===void 0&&(t=new Int32Array(e),i0[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function jb(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function Qb(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ht(t,e))return;n.uniform2fv(this.addr,e),Gt(t,e)}}function e_(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Ht(t,e))return;n.uniform3fv(this.addr,e),Gt(t,e)}}function t_(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ht(t,e))return;n.uniform4fv(this.addr,e),Gt(t,e)}}function n_(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Ht(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),Gt(t,e)}else{if(Ht(t,i))return;a0.set(i),n.uniformMatrix2fv(this.addr,!1,a0),Gt(t,i)}}function i_(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Ht(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),Gt(t,e)}else{if(Ht(t,i))return;r0.set(i),n.uniformMatrix3fv(this.addr,!1,r0),Gt(t,i)}}function s_(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Ht(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),Gt(t,e)}else{if(Ht(t,i))return;s0.set(i),n.uniformMatrix4fv(this.addr,!1,s0),Gt(t,i)}}function r_(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function a_(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ht(t,e))return;n.uniform2iv(this.addr,e),Gt(t,e)}}function o_(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ht(t,e))return;n.uniform3iv(this.addr,e),Gt(t,e)}}function l_(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ht(t,e))return;n.uniform4iv(this.addr,e),Gt(t,e)}}function c_(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function h_(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ht(t,e))return;n.uniform2uiv(this.addr,e),Gt(t,e)}}function u_(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ht(t,e))return;n.uniform3uiv(this.addr,e),Gt(t,e)}}function d_(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ht(t,e))return;n.uniform4uiv(this.addr,e),Gt(t,e)}}function f_(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(t0.compareFunction=bu,r=t0):r=v0,t.setTexture2D(e||r,s)}function p_(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||_0,s)}function m_(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTextureCube(e||M0,s)}function x_(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||b0,s)}function g_(n){switch(n){case 5126:return jb;case 35664:return Qb;case 35665:return e_;case 35666:return t_;case 35674:return n_;case 35675:return i_;case 35676:return s_;case 5124:case 35670:return r_;case 35667:case 35671:return a_;case 35668:case 35672:return o_;case 35669:case 35673:return l_;case 5125:return c_;case 36294:return h_;case 36295:return u_;case 36296:return d_;case 35678:case 36198:case 36298:case 36306:case 35682:return f_;case 35679:case 36299:case 36307:return p_;case 35680:case 36300:case 36308:case 36293:return m_;case 36289:case 36303:case 36311:case 36292:return x_}}function y_(n,e){n.uniform1fv(this.addr,e)}function v_(n,e){let t=Ir(e,this.size,2);n.uniform2fv(this.addr,t)}function b_(n,e){let t=Ir(e,this.size,3);n.uniform3fv(this.addr,t)}function __(n,e){let t=Ir(e,this.size,4);n.uniform4fv(this.addr,t)}function M_(n,e){let t=Ir(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function S_(n,e){let t=Ir(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function w_(n,e){let t=Ir(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function T_(n,e){n.uniform1iv(this.addr,e)}function E_(n,e){n.uniform2iv(this.addr,e)}function A_(n,e){n.uniform3iv(this.addr,e)}function C_(n,e){n.uniform4iv(this.addr,e)}function R_(n,e){n.uniform1uiv(this.addr,e)}function P_(n,e){n.uniform2uiv(this.addr,e)}function I_(n,e){n.uniform3uiv(this.addr,e)}function L_(n,e){n.uniform4uiv(this.addr,e)}function k_(n,e,t){let i=this.cache,s=e.length,r=Fc(t,s);Ht(i,r)||(n.uniform1iv(this.addr,r),Gt(i,r));for(let a=0;a!==s;++a)t.setTexture2D(e[a]||v0,r[a])}function D_(n,e,t){let i=this.cache,s=e.length,r=Fc(t,s);Ht(i,r)||(n.uniform1iv(this.addr,r),Gt(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||_0,r[a])}function N_(n,e,t){let i=this.cache,s=e.length,r=Fc(t,s);Ht(i,r)||(n.uniform1iv(this.addr,r),Gt(i,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||M0,r[a])}function U_(n,e,t){let i=this.cache,s=e.length,r=Fc(t,s);Ht(i,r)||(n.uniform1iv(this.addr,r),Gt(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||b0,r[a])}function F_(n){switch(n){case 5126:return y_;case 35664:return v_;case 35665:return b_;case 35666:return __;case 35674:return M_;case 35675:return S_;case 35676:return w_;case 5124:case 35670:return T_;case 35667:case 35671:return E_;case 35668:case 35672:return A_;case 35669:case 35673:return C_;case 5125:return R_;case 36294:return P_;case 36295:return I_;case 36296:return L_;case 35678:case 36198:case 36298:case 36306:case 35682:return k_;case 35679:case 36299:case 36307:return D_;case 35680:case 36300:case 36308:case 36293:return N_;case 36289:case 36303:case 36311:case 36292:return U_}}var Du=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=g_(t.type)}},Nu=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=F_(t.type)}},Uu=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],i)}}},ku=/(\w+)(\])?(\[|\.)?/g;function o0(n,e){n.seq.push(e),n.map[e.id]=e}function O_(n,e,t){let i=n.name,s=i.length;for(ku.lastIndex=0;;){let r=ku.exec(i),a=ku.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){o0(t,c===void 0?new Du(o,n,e):new Nu(o,n,e));break}else{let u=t.map[o];u===void 0&&(u=new Uu(o),o0(t,u)),t=u}}}var Pr=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){let r=e.getActiveUniform(t,s),a=e.getUniformLocation(t,r.name);O_(r,a,this)}}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&i.push(a)}return i}};function l0(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var z_=37297,B_=0;function V_(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}var c0=new tt;function H_(n){dt._getMatrix(c0,dt.workingColorSpace,n);let e=`mat3( ${c0.elements.map(t=>t.toFixed(4))} )`;switch(dt.getTransfer(n)){case ya:return[e,"LinearTransferOETF"];case vt:return[e,"sRGBTransferOETF"];default:return He("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function h0(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+V_(n.getShaderSource(e),o)}else return r}function G_(n,e){let t=H_(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function W_(n,e){let t;switch(e){case _p:t="Linear";break;case Mp:t="Reinhard";break;case Sp:t="Cineon";break;case wp:t="ACESFilmic";break;case Ep:t="AgX";break;case Ap:t="Neutral";break;case Tp:t="Custom";break;default:He("WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var kc=new N;function X_(){dt.getLuminanceCoefficients(kc);let n=kc.x.toFixed(4),e=kc.y.toFixed(4),t=kc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function $_(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(oo).join(`
`)}function q_(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function Y_(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function oo(n){return n!==""}function u0(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function d0(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Z_=/^[ \t]*#include +<([\w\d./]+)>/gm;function Fu(n){return n.replace(Z_,J_)}var K_=new Map;function J_(n,e){let t=st[e];if(t===void 0){let i=K_.get(e);if(i!==void 0)t=st[i],He('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return Fu(t)}var j_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function f0(n){return n.replace(j_,Q_)}function Q_(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function p0(n){let e=`precision ${n.precision} float;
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
#define LOW_PRECISION`),e}function e1(n){let e="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===Qa?e="SHADOWMAP_TYPE_PCF":n.shadowMapType===ep?e="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===di&&(e="SHADOWMAP_TYPE_VSM"),e}function t1(n){let e="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case _s:case Ms:e="ENVMAP_TYPE_CUBE";break;case eo:e="ENVMAP_TYPE_CUBE_UV";break}return e}function n1(n){let e="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case Ms:e="ENVMAP_MODE_REFRACTION";break}return e}function i1(n){let e="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case $l:e="ENVMAP_BLENDING_MULTIPLY";break;case vp:e="ENVMAP_BLENDING_MIX";break;case bp:e="ENVMAP_BLENDING_ADD";break}return e}function s1(n){let e=n.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function r1(n,e,t,i){let s=n.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=e1(t),c=t1(t),h=n1(t),u=i1(t),f=s1(t),d=$_(t),p=q_(r),g=s.createProgram(),x,m,y=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(x=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(oo).join(`
`),x.length>0&&(x+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(oo).join(`
`),m.length>0&&(m+=`
`)):(x=[p0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(oo).join(`
`),m=[p0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==jn?"#define TONE_MAPPING":"",t.toneMapping!==jn?st.tonemapping_pars_fragment:"",t.toneMapping!==jn?W_("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",st.colorspace_pars_fragment,G_("linearToOutputTexel",t.outputColorSpace),X_(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(oo).join(`
`)),a=Fu(a),a=u0(a,t),a=d0(a,t),o=Fu(o),o=u0(o,t),o=d0(o,t),a=f0(a),o=f0(o),t.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,x=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,m=["#define varying in",t.glslVersion===_u?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===_u?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let b=y+x+a,S=y+m+o,M=l0(s,s.VERTEX_SHADER,b),v=l0(s,s.FRAGMENT_SHADER,S);s.attachShader(g,M),s.attachShader(g,v),t.index0AttributeName!==void 0?s.bindAttribLocation(g,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function A(k){if(n.debug.checkShaderErrors){let O=s.getProgramInfoLog(g)||"",G=s.getShaderInfoLog(M)||"",q=s.getShaderInfoLog(v)||"",ee=O.trim(),Q=G.trim(),ue=q.trim(),J=!0,R=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(J=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,g,M,v);else{let V=h0(s,M,"vertex"),j=h0(s,v,"fragment");at("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+k.name+`
Material Type: `+k.type+`

Program Info Log: `+ee+`
`+V+`
`+j)}else ee!==""?He("WebGLProgram: Program Info Log:",ee):(Q===""||ue==="")&&(R=!1);R&&(k.diagnostics={runnable:J,programLog:ee,vertexShader:{log:Q,prefix:x},fragmentShader:{log:ue,prefix:m}})}s.deleteShader(M),s.deleteShader(v),P=new Pr(s,g),T=Y_(s,g)}let P;this.getUniforms=function(){return P===void 0&&A(this),P};let T;this.getAttributes=function(){return T===void 0&&A(this),T};let _=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return _===!1&&(_=s.getProgramParameter(g,z_)),_},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=B_++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=M,this.fragmentShader=v,this}var a1=0,Ou=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,i=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(i),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new zu(e),t.set(e,i)),i}},zu=class{constructor(e){this.id=a1++,this.code=e,this.usedTimes=0}};function o1(n,e,t,i,s,r,a){let o=new Sa,l=new Ou,c=new Set,h=[],u=s.logarithmicDepthBuffer,f=s.vertexTextures,d=s.precision,p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(T){return c.add(T),T===0?"uv":`uv${T}`}function x(T,_,k,O,G){let q=O.fog,ee=G.geometry,Q=T.isMeshStandardMaterial?O.environment:null,ue=(T.isMeshStandardMaterial?t:e).get(T.envMap||Q),J=ue&&ue.mapping===eo?ue.image.height:null,R=p[T.type];T.precision!==null&&(d=s.getMaxPrecision(T.precision),d!==T.precision&&He("WebGLProgram.getParameters:",T.precision,"not supported, using",d,"instead."));let V=ee.morphAttributes.position||ee.morphAttributes.normal||ee.morphAttributes.color,j=V!==void 0?V.length:0,le=0;ee.morphAttributes.position!==void 0&&(le=1),ee.morphAttributes.normal!==void 0&&(le=2),ee.morphAttributes.color!==void 0&&(le=3);let De,it,Ge,K;if(R){let bt=pi[R];De=bt.vertexShader,it=bt.fragmentShader}else De=T.vertexShader,it=T.fragmentShader,l.update(T),Ge=l.getVertexShaderID(T),K=l.getFragmentShaderID(T);let ie=n.getRenderTarget(),ce=n.state.buffers.depth.getReversed(),Te=G.isInstancedMesh===!0,be=G.isBatchedMesh===!0,Ke=!!T.map,Et=!!T.matcap,et=!!ue,ft=!!T.aoMap,D=!!T.lightMap,Je=!!T.bumpMap,Ye=!!T.normalMap,gt=!!T.displacementMap,Ce=!!T.emissiveMap,Mt=!!T.metalnessMap,Oe=!!T.roughnessMap,Qe=T.anisotropy>0,C=T.clearcoat>0,w=T.dispersion>0,H=T.iridescence>0,te=T.sheen>0,re=T.transmission>0,Y=Qe&&!!T.anisotropyMap,Ne=C&&!!T.clearcoatMap,ge=C&&!!T.clearcoatNormalMap,ze=C&&!!T.clearcoatRoughnessMap,Le=H&&!!T.iridescenceMap,ae=H&&!!T.iridescenceThicknessMap,de=te&&!!T.sheenColorMap,$e=te&&!!T.sheenRoughnessMap,Ve=!!T.specularMap,Se=!!T.specularColorMap,Ze=!!T.specularIntensityMap,F=re&&!!T.transmissionMap,ye=re&&!!T.thicknessMap,fe=!!T.gradientMap,pe=!!T.alphaMap,oe=T.alphaTest>0,se=!!T.alphaHash,Re=!!T.extensions,je=jn;T.toneMapped&&(ie===null||ie.isXRRenderTarget===!0)&&(je=n.toneMapping);let At={shaderID:R,shaderType:T.type,shaderName:T.name,vertexShader:De,fragmentShader:it,defines:T.defines,customVertexShaderID:Ge,customFragmentShaderID:K,isRawShaderMaterial:T.isRawShaderMaterial===!0,glslVersion:T.glslVersion,precision:d,batching:be,batchingColor:be&&G._colorsTexture!==null,instancing:Te,instancingColor:Te&&G.instanceColor!==null,instancingMorph:Te&&G.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:ie===null?n.outputColorSpace:ie.isXRRenderTarget===!0?ie.texture.colorSpace:ms,alphaToCoverage:!!T.alphaToCoverage,map:Ke,matcap:Et,envMap:et,envMapMode:et&&ue.mapping,envMapCubeUVHeight:J,aoMap:ft,lightMap:D,bumpMap:Je,normalMap:Ye,displacementMap:f&&gt,emissiveMap:Ce,normalMapObjectSpace:Ye&&T.normalMapType===Lp,normalMapTangentSpace:Ye&&T.normalMapType===Ic,metalnessMap:Mt,roughnessMap:Oe,anisotropy:Qe,anisotropyMap:Y,clearcoat:C,clearcoatMap:Ne,clearcoatNormalMap:ge,clearcoatRoughnessMap:ze,dispersion:w,iridescence:H,iridescenceMap:Le,iridescenceThicknessMap:ae,sheen:te,sheenColorMap:de,sheenRoughnessMap:$e,specularMap:Ve,specularColorMap:Se,specularIntensityMap:Ze,transmission:re,transmissionMap:F,thicknessMap:ye,gradientMap:fe,opaque:T.transparent===!1&&T.blending===fs&&T.alphaToCoverage===!1,alphaMap:pe,alphaTest:oe,alphaHash:se,combine:T.combine,mapUv:Ke&&g(T.map.channel),aoMapUv:ft&&g(T.aoMap.channel),lightMapUv:D&&g(T.lightMap.channel),bumpMapUv:Je&&g(T.bumpMap.channel),normalMapUv:Ye&&g(T.normalMap.channel),displacementMapUv:gt&&g(T.displacementMap.channel),emissiveMapUv:Ce&&g(T.emissiveMap.channel),metalnessMapUv:Mt&&g(T.metalnessMap.channel),roughnessMapUv:Oe&&g(T.roughnessMap.channel),anisotropyMapUv:Y&&g(T.anisotropyMap.channel),clearcoatMapUv:Ne&&g(T.clearcoatMap.channel),clearcoatNormalMapUv:ge&&g(T.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ze&&g(T.clearcoatRoughnessMap.channel),iridescenceMapUv:Le&&g(T.iridescenceMap.channel),iridescenceThicknessMapUv:ae&&g(T.iridescenceThicknessMap.channel),sheenColorMapUv:de&&g(T.sheenColorMap.channel),sheenRoughnessMapUv:$e&&g(T.sheenRoughnessMap.channel),specularMapUv:Ve&&g(T.specularMap.channel),specularColorMapUv:Se&&g(T.specularColorMap.channel),specularIntensityMapUv:Ze&&g(T.specularIntensityMap.channel),transmissionMapUv:F&&g(T.transmissionMap.channel),thicknessMapUv:ye&&g(T.thicknessMap.channel),alphaMapUv:pe&&g(T.alphaMap.channel),vertexTangents:!!ee.attributes.tangent&&(Ye||Qe),vertexColors:T.vertexColors,vertexAlphas:T.vertexColors===!0&&!!ee.attributes.color&&ee.attributes.color.itemSize===4,pointsUvs:G.isPoints===!0&&!!ee.attributes.uv&&(Ke||pe),fog:!!q,useFog:T.fog===!0,fogExp2:!!q&&q.isFogExp2,flatShading:T.flatShading===!0&&T.wireframe===!1,sizeAttenuation:T.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:ce,skinning:G.isSkinnedMesh===!0,morphTargets:ee.morphAttributes.position!==void 0,morphNormals:ee.morphAttributes.normal!==void 0,morphColors:ee.morphAttributes.color!==void 0,morphTargetsCount:j,morphTextureStride:le,numDirLights:_.directional.length,numPointLights:_.point.length,numSpotLights:_.spot.length,numSpotLightMaps:_.spotLightMap.length,numRectAreaLights:_.rectArea.length,numHemiLights:_.hemi.length,numDirLightShadows:_.directionalShadowMap.length,numPointLightShadows:_.pointShadowMap.length,numSpotLightShadows:_.spotShadowMap.length,numSpotLightShadowsWithMaps:_.numSpotLightShadowsWithMaps,numLightProbes:_.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:T.dithering,shadowMapEnabled:n.shadowMap.enabled&&k.length>0,shadowMapType:n.shadowMap.type,toneMapping:je,decodeVideoTexture:Ke&&T.map.isVideoTexture===!0&&dt.getTransfer(T.map.colorSpace)===vt,decodeVideoTextureEmissive:Ce&&T.emissiveMap.isVideoTexture===!0&&dt.getTransfer(T.emissiveMap.colorSpace)===vt,premultipliedAlpha:T.premultipliedAlpha,doubleSided:T.side===ln,flipSided:T.side===$t,useDepthPacking:T.depthPacking>=0,depthPacking:T.depthPacking||0,index0AttributeName:T.index0AttributeName,extensionClipCullDistance:Re&&T.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Re&&T.extensions.multiDraw===!0||be)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:T.customProgramCacheKey()};return At.vertexUv1s=c.has(1),At.vertexUv2s=c.has(2),At.vertexUv3s=c.has(3),c.clear(),At}function m(T){let _=[];if(T.shaderID?_.push(T.shaderID):(_.push(T.customVertexShaderID),_.push(T.customFragmentShaderID)),T.defines!==void 0)for(let k in T.defines)_.push(k),_.push(T.defines[k]);return T.isRawShaderMaterial===!1&&(y(_,T),b(_,T),_.push(n.outputColorSpace)),_.push(T.customProgramCacheKey),_.join()}function y(T,_){T.push(_.precision),T.push(_.outputColorSpace),T.push(_.envMapMode),T.push(_.envMapCubeUVHeight),T.push(_.mapUv),T.push(_.alphaMapUv),T.push(_.lightMapUv),T.push(_.aoMapUv),T.push(_.bumpMapUv),T.push(_.normalMapUv),T.push(_.displacementMapUv),T.push(_.emissiveMapUv),T.push(_.metalnessMapUv),T.push(_.roughnessMapUv),T.push(_.anisotropyMapUv),T.push(_.clearcoatMapUv),T.push(_.clearcoatNormalMapUv),T.push(_.clearcoatRoughnessMapUv),T.push(_.iridescenceMapUv),T.push(_.iridescenceThicknessMapUv),T.push(_.sheenColorMapUv),T.push(_.sheenRoughnessMapUv),T.push(_.specularMapUv),T.push(_.specularColorMapUv),T.push(_.specularIntensityMapUv),T.push(_.transmissionMapUv),T.push(_.thicknessMapUv),T.push(_.combine),T.push(_.fogExp2),T.push(_.sizeAttenuation),T.push(_.morphTargetsCount),T.push(_.morphAttributeCount),T.push(_.numDirLights),T.push(_.numPointLights),T.push(_.numSpotLights),T.push(_.numSpotLightMaps),T.push(_.numHemiLights),T.push(_.numRectAreaLights),T.push(_.numDirLightShadows),T.push(_.numPointLightShadows),T.push(_.numSpotLightShadows),T.push(_.numSpotLightShadowsWithMaps),T.push(_.numLightProbes),T.push(_.shadowMapType),T.push(_.toneMapping),T.push(_.numClippingPlanes),T.push(_.numClipIntersection),T.push(_.depthPacking)}function b(T,_){o.disableAll(),_.supportsVertexTextures&&o.enable(0),_.instancing&&o.enable(1),_.instancingColor&&o.enable(2),_.instancingMorph&&o.enable(3),_.matcap&&o.enable(4),_.envMap&&o.enable(5),_.normalMapObjectSpace&&o.enable(6),_.normalMapTangentSpace&&o.enable(7),_.clearcoat&&o.enable(8),_.iridescence&&o.enable(9),_.alphaTest&&o.enable(10),_.vertexColors&&o.enable(11),_.vertexAlphas&&o.enable(12),_.vertexUv1s&&o.enable(13),_.vertexUv2s&&o.enable(14),_.vertexUv3s&&o.enable(15),_.vertexTangents&&o.enable(16),_.anisotropy&&o.enable(17),_.alphaHash&&o.enable(18),_.batching&&o.enable(19),_.dispersion&&o.enable(20),_.batchingColor&&o.enable(21),_.gradientMap&&o.enable(22),T.push(o.mask),o.disableAll(),_.fog&&o.enable(0),_.useFog&&o.enable(1),_.flatShading&&o.enable(2),_.logarithmicDepthBuffer&&o.enable(3),_.reversedDepthBuffer&&o.enable(4),_.skinning&&o.enable(5),_.morphTargets&&o.enable(6),_.morphNormals&&o.enable(7),_.morphColors&&o.enable(8),_.premultipliedAlpha&&o.enable(9),_.shadowMapEnabled&&o.enable(10),_.doubleSided&&o.enable(11),_.flipSided&&o.enable(12),_.useDepthPacking&&o.enable(13),_.dithering&&o.enable(14),_.transmission&&o.enable(15),_.sheen&&o.enable(16),_.opaque&&o.enable(17),_.pointsUvs&&o.enable(18),_.decodeVideoTexture&&o.enable(19),_.decodeVideoTextureEmissive&&o.enable(20),_.alphaToCoverage&&o.enable(21),T.push(o.mask)}function S(T){let _=p[T.type],k;if(_){let O=pi[_];k=Gp.clone(O.uniforms)}else k=T.uniforms;return k}function M(T,_){let k;for(let O=0,G=h.length;O<G;O++){let q=h[O];if(q.cacheKey===_){k=q,++k.usedTimes;break}}return k===void 0&&(k=new r1(n,_,T,r),h.push(k)),k}function v(T){if(--T.usedTimes===0){let _=h.indexOf(T);h[_]=h[h.length-1],h.pop(),T.destroy()}}function A(T){l.remove(T)}function P(){l.dispose()}return{getParameters:x,getProgramCacheKey:m,getUniforms:S,acquireProgram:M,releaseProgram:v,releaseShaderCache:A,programs:h,dispose:P}}function l1(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,l){n.get(a)[o]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function c1(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.z!==e.z?n.z-e.z:n.id-e.id}function m0(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function x0(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(u,f,d,p,g,x){let m=n[e];return m===void 0?(m={id:u.id,object:u,geometry:f,material:d,groupOrder:p,renderOrder:u.renderOrder,z:g,group:x},n[e]=m):(m.id=u.id,m.object=u,m.geometry=f,m.material=d,m.groupOrder=p,m.renderOrder=u.renderOrder,m.z=g,m.group=x),e++,m}function o(u,f,d,p,g,x){let m=a(u,f,d,p,g,x);d.transmission>0?i.push(m):d.transparent===!0?s.push(m):t.push(m)}function l(u,f,d,p,g,x){let m=a(u,f,d,p,g,x);d.transmission>0?i.unshift(m):d.transparent===!0?s.unshift(m):t.unshift(m)}function c(u,f){t.length>1&&t.sort(u||c1),i.length>1&&i.sort(f||m0),s.length>1&&s.sort(f||m0)}function h(){for(let u=e,f=n.length;u<f;u++){let d=n[u];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:o,unshift:l,finish:h,sort:c}}function h1(){let n=new WeakMap;function e(i,s){let r=n.get(i),a;return r===void 0?(a=new x0,n.set(i,[a])):s>=r.length?(a=new x0,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function u1(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new N,color:new Ie};break;case"SpotLight":t={position:new N,direction:new N,color:new Ie,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new N,color:new Ie,distance:0,decay:0};break;case"HemisphereLight":t={direction:new N,skyColor:new Ie,groundColor:new Ie};break;case"RectAreaLight":t={color:new Ie,position:new N,halfWidth:new N,halfHeight:new N};break}return n[e.id]=t,t}}}function d1(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ve};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ve};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ve,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var f1=0;function p1(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function m1(n){let e=new u1,t=d1(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new N);let s=new N,r=new nt,a=new nt;function o(c){let h=0,u=0,f=0;for(let T=0;T<9;T++)i.probe[T].set(0,0,0);let d=0,p=0,g=0,x=0,m=0,y=0,b=0,S=0,M=0,v=0,A=0;c.sort(p1);for(let T=0,_=c.length;T<_;T++){let k=c[T],O=k.color,G=k.intensity,q=k.distance,ee=k.shadow&&k.shadow.map?k.shadow.map.texture:null;if(k.isAmbientLight)h+=O.r*G,u+=O.g*G,f+=O.b*G;else if(k.isLightProbe){for(let Q=0;Q<9;Q++)i.probe[Q].addScaledVector(k.sh.coefficients[Q],G);A++}else if(k.isDirectionalLight){let Q=e.get(k);if(Q.color.copy(k.color).multiplyScalar(k.intensity),k.castShadow){let ue=k.shadow,J=t.get(k);J.shadowIntensity=ue.intensity,J.shadowBias=ue.bias,J.shadowNormalBias=ue.normalBias,J.shadowRadius=ue.radius,J.shadowMapSize=ue.mapSize,i.directionalShadow[d]=J,i.directionalShadowMap[d]=ee,i.directionalShadowMatrix[d]=k.shadow.matrix,y++}i.directional[d]=Q,d++}else if(k.isSpotLight){let Q=e.get(k);Q.position.setFromMatrixPosition(k.matrixWorld),Q.color.copy(O).multiplyScalar(G),Q.distance=q,Q.coneCos=Math.cos(k.angle),Q.penumbraCos=Math.cos(k.angle*(1-k.penumbra)),Q.decay=k.decay,i.spot[g]=Q;let ue=k.shadow;if(k.map&&(i.spotLightMap[M]=k.map,M++,ue.updateMatrices(k),k.castShadow&&v++),i.spotLightMatrix[g]=ue.matrix,k.castShadow){let J=t.get(k);J.shadowIntensity=ue.intensity,J.shadowBias=ue.bias,J.shadowNormalBias=ue.normalBias,J.shadowRadius=ue.radius,J.shadowMapSize=ue.mapSize,i.spotShadow[g]=J,i.spotShadowMap[g]=ee,S++}g++}else if(k.isRectAreaLight){let Q=e.get(k);Q.color.copy(O).multiplyScalar(G),Q.halfWidth.set(k.width*.5,0,0),Q.halfHeight.set(0,k.height*.5,0),i.rectArea[x]=Q,x++}else if(k.isPointLight){let Q=e.get(k);if(Q.color.copy(k.color).multiplyScalar(k.intensity),Q.distance=k.distance,Q.decay=k.decay,k.castShadow){let ue=k.shadow,J=t.get(k);J.shadowIntensity=ue.intensity,J.shadowBias=ue.bias,J.shadowNormalBias=ue.normalBias,J.shadowRadius=ue.radius,J.shadowMapSize=ue.mapSize,J.shadowCameraNear=ue.camera.near,J.shadowCameraFar=ue.camera.far,i.pointShadow[p]=J,i.pointShadowMap[p]=ee,i.pointShadowMatrix[p]=k.shadow.matrix,b++}i.point[p]=Q,p++}else if(k.isHemisphereLight){let Q=e.get(k);Q.skyColor.copy(k.color).multiplyScalar(G),Q.groundColor.copy(k.groundColor).multiplyScalar(G),i.hemi[m]=Q,m++}}x>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=xe.LTC_FLOAT_1,i.rectAreaLTC2=xe.LTC_FLOAT_2):(i.rectAreaLTC1=xe.LTC_HALF_1,i.rectAreaLTC2=xe.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=f;let P=i.hash;(P.directionalLength!==d||P.pointLength!==p||P.spotLength!==g||P.rectAreaLength!==x||P.hemiLength!==m||P.numDirectionalShadows!==y||P.numPointShadows!==b||P.numSpotShadows!==S||P.numSpotMaps!==M||P.numLightProbes!==A)&&(i.directional.length=d,i.spot.length=g,i.rectArea.length=x,i.point.length=p,i.hemi.length=m,i.directionalShadow.length=y,i.directionalShadowMap.length=y,i.pointShadow.length=b,i.pointShadowMap.length=b,i.spotShadow.length=S,i.spotShadowMap.length=S,i.directionalShadowMatrix.length=y,i.pointShadowMatrix.length=b,i.spotLightMatrix.length=S+M-v,i.spotLightMap.length=M,i.numSpotLightShadowsWithMaps=v,i.numLightProbes=A,P.directionalLength=d,P.pointLength=p,P.spotLength=g,P.rectAreaLength=x,P.hemiLength=m,P.numDirectionalShadows=y,P.numPointShadows=b,P.numSpotShadows=S,P.numSpotMaps=M,P.numLightProbes=A,i.version=f1++)}function l(c,h){let u=0,f=0,d=0,p=0,g=0,x=h.matrixWorldInverse;for(let m=0,y=c.length;m<y;m++){let b=c[m];if(b.isDirectionalLight){let S=i.directional[u];S.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(x),u++}else if(b.isSpotLight){let S=i.spot[d];S.position.setFromMatrixPosition(b.matrixWorld),S.position.applyMatrix4(x),S.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(x),d++}else if(b.isRectAreaLight){let S=i.rectArea[p];S.position.setFromMatrixPosition(b.matrixWorld),S.position.applyMatrix4(x),a.identity(),r.copy(b.matrixWorld),r.premultiply(x),a.extractRotation(r),S.halfWidth.set(b.width*.5,0,0),S.halfHeight.set(0,b.height*.5,0),S.halfWidth.applyMatrix4(a),S.halfHeight.applyMatrix4(a),p++}else if(b.isPointLight){let S=i.point[f];S.position.setFromMatrixPosition(b.matrixWorld),S.position.applyMatrix4(x),f++}else if(b.isHemisphereLight){let S=i.hemi[g];S.direction.setFromMatrixPosition(b.matrixWorld),S.direction.transformDirection(x),g++}}}return{setup:o,setupView:l,state:i}}function g0(n){let e=new m1(n),t=[],i=[];function s(h){c.camera=h,t.length=0,i.length=0}function r(h){t.push(h)}function a(h){i.push(h)}function o(){e.setup(t)}function l(h){e.setupView(t,h)}let c={lightsArray:t,shadowsArray:i,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function x1(n){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new g0(n),e.set(s,[o])):r>=a.length?(o=new g0(n),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:t,dispose:i}}var g1=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,y1=`uniform sampler2D shadow_pass;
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
}`;function v1(n,e,t){let i=new br,s=new ve,r=new ve,a=new Tt,o=new Al({depthPacking:Ip}),l=new Cl,c={},h=t.maxTextureSize,u={[Ai]:$t,[$t]:Ai,[ln]:ln},f=new kn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ve},radius:{value:4}},vertexShader:g1,fragmentShader:y1}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let p=new Dt;p.setAttribute("position",new Rt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new Xe(p,f),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Qa;let m=this.type;this.render=function(v,A,P){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||v.length===0)return;let T=n.getRenderTarget(),_=n.getActiveCubeFace(),k=n.getActiveMipmapLevel(),O=n.state;O.setBlending(fi),O.buffers.depth.getReversed()===!0?O.buffers.color.setClear(0,0,0,0):O.buffers.color.setClear(1,1,1,1),O.buffers.depth.setTest(!0),O.setScissorTest(!1);let G=m!==di&&this.type===di,q=m===di&&this.type!==di;for(let ee=0,Q=v.length;ee<Q;ee++){let ue=v[ee],J=ue.shadow;if(J===void 0){He("WebGLShadowMap:",ue,"has no shadow.");continue}if(J.autoUpdate===!1&&J.needsUpdate===!1)continue;s.copy(J.mapSize);let R=J.getFrameExtents();if(s.multiply(R),r.copy(J.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/R.x),s.x=r.x*R.x,J.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/R.y),s.y=r.y*R.y,J.mapSize.y=r.y)),J.map===null||G===!0||q===!0){let j=this.type!==di?{minFilter:Zt,magFilter:Zt}:{};J.map!==null&&J.map.dispose(),J.map=new ui(s.x,s.y,j),J.map.texture.name=ue.name+".shadowMap",J.camera.updateProjectionMatrix()}n.setRenderTarget(J.map),n.clear();let V=J.getViewportCount();for(let j=0;j<V;j++){let le=J.getViewport(j);a.set(r.x*le.x,r.y*le.y,r.x*le.z,r.y*le.w),O.viewport(a),J.updateMatrices(ue,j),i=J.getFrustum(),S(A,P,J.camera,ue,this.type)}J.isPointLightShadow!==!0&&this.type===di&&y(J,P),J.needsUpdate=!1}m=this.type,x.needsUpdate=!1,n.setRenderTarget(T,_,k)};function y(v,A){let P=e.update(g);f.defines.VSM_SAMPLES!==v.blurSamples&&(f.defines.VSM_SAMPLES=v.blurSamples,d.defines.VSM_SAMPLES=v.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),v.mapPass===null&&(v.mapPass=new ui(s.x,s.y)),f.uniforms.shadow_pass.value=v.map.texture,f.uniforms.resolution.value=v.mapSize,f.uniforms.radius.value=v.radius,n.setRenderTarget(v.mapPass),n.clear(),n.renderBufferDirect(A,null,P,f,g,null),d.uniforms.shadow_pass.value=v.mapPass.texture,d.uniforms.resolution.value=v.mapSize,d.uniforms.radius.value=v.radius,n.setRenderTarget(v.map),n.clear(),n.renderBufferDirect(A,null,P,d,g,null)}function b(v,A,P,T){let _=null,k=P.isPointLight===!0?v.customDistanceMaterial:v.customDepthMaterial;if(k!==void 0)_=k;else if(_=P.isPointLight===!0?l:o,n.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0||A.alphaToCoverage===!0){let O=_.uuid,G=A.uuid,q=c[O];q===void 0&&(q={},c[O]=q);let ee=q[G];ee===void 0&&(ee=_.clone(),q[G]=ee,A.addEventListener("dispose",M)),_=ee}if(_.visible=A.visible,_.wireframe=A.wireframe,T===di?_.side=A.shadowSide!==null?A.shadowSide:A.side:_.side=A.shadowSide!==null?A.shadowSide:u[A.side],_.alphaMap=A.alphaMap,_.alphaTest=A.alphaToCoverage===!0?.5:A.alphaTest,_.map=A.map,_.clipShadows=A.clipShadows,_.clippingPlanes=A.clippingPlanes,_.clipIntersection=A.clipIntersection,_.displacementMap=A.displacementMap,_.displacementScale=A.displacementScale,_.displacementBias=A.displacementBias,_.wireframeLinewidth=A.wireframeLinewidth,_.linewidth=A.linewidth,P.isPointLight===!0&&_.isMeshDistanceMaterial===!0){let O=n.properties.get(_);O.light=P}return _}function S(v,A,P,T,_){if(v.visible===!1)return;if(v.layers.test(A.layers)&&(v.isMesh||v.isLine||v.isPoints)&&(v.castShadow||v.receiveShadow&&_===di)&&(!v.frustumCulled||i.intersectsObject(v))){v.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse,v.matrixWorld);let G=e.update(v),q=v.material;if(Array.isArray(q)){let ee=G.groups;for(let Q=0,ue=ee.length;Q<ue;Q++){let J=ee[Q],R=q[J.materialIndex];if(R&&R.visible){let V=b(v,R,T,_);v.onBeforeShadow(n,v,A,P,G,V,J),n.renderBufferDirect(P,null,G,V,v,J),v.onAfterShadow(n,v,A,P,G,V,J)}}}else if(q.visible){let ee=b(v,q,T,_);v.onBeforeShadow(n,v,A,P,G,ee,null),n.renderBufferDirect(P,null,G,ee,v,null),v.onAfterShadow(n,v,A,P,G,ee,null)}}let O=v.children;for(let G=0,q=O.length;G<q;G++)S(O[G],A,P,T,_)}function M(v){v.target.removeEventListener("dispose",M);for(let P in c){let T=c[P],_=v.target.uuid;_ in T&&(T[_].dispose(),delete T[_])}}}var b1={[zl]:Bl,[Vl]:Wl,[Hl]:Xl,[ps]:Gl,[Bl]:zl,[Wl]:Vl,[Xl]:Hl,[Gl]:ps};function _1(n,e){function t(){let F=!1,ye=new Tt,fe=null,pe=new Tt(0,0,0,0);return{setMask:function(oe){fe!==oe&&!F&&(n.colorMask(oe,oe,oe,oe),fe=oe)},setLocked:function(oe){F=oe},setClear:function(oe,se,Re,je,At){At===!0&&(oe*=je,se*=je,Re*=je),ye.set(oe,se,Re,je),pe.equals(ye)===!1&&(n.clearColor(oe,se,Re,je),pe.copy(ye))},reset:function(){F=!1,fe=null,pe.set(-1,0,0,0)}}}function i(){let F=!1,ye=!1,fe=null,pe=null,oe=null;return{setReversed:function(se){if(ye!==se){let Re=e.get("EXT_clip_control");se?Re.clipControlEXT(Re.LOWER_LEFT_EXT,Re.ZERO_TO_ONE_EXT):Re.clipControlEXT(Re.LOWER_LEFT_EXT,Re.NEGATIVE_ONE_TO_ONE_EXT),ye=se;let je=oe;oe=null,this.setClear(je)}},getReversed:function(){return ye},setTest:function(se){se?ie(n.DEPTH_TEST):ce(n.DEPTH_TEST)},setMask:function(se){fe!==se&&!F&&(n.depthMask(se),fe=se)},setFunc:function(se){if(ye&&(se=b1[se]),pe!==se){switch(se){case zl:n.depthFunc(n.NEVER);break;case Bl:n.depthFunc(n.ALWAYS);break;case Vl:n.depthFunc(n.LESS);break;case ps:n.depthFunc(n.LEQUAL);break;case Hl:n.depthFunc(n.EQUAL);break;case Gl:n.depthFunc(n.GEQUAL);break;case Wl:n.depthFunc(n.GREATER);break;case Xl:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}pe=se}},setLocked:function(se){F=se},setClear:function(se){oe!==se&&(ye&&(se=1-se),n.clearDepth(se),oe=se)},reset:function(){F=!1,fe=null,pe=null,oe=null,ye=!1}}}function s(){let F=!1,ye=null,fe=null,pe=null,oe=null,se=null,Re=null,je=null,At=null;return{setTest:function(bt){F||(bt?ie(n.STENCIL_TEST):ce(n.STENCIL_TEST))},setMask:function(bt){ye!==bt&&!F&&(n.stencilMask(bt),ye=bt)},setFunc:function(bt,si,zn){(fe!==bt||pe!==si||oe!==zn)&&(n.stencilFunc(bt,si,zn),fe=bt,pe=si,oe=zn)},setOp:function(bt,si,zn){(se!==bt||Re!==si||je!==zn)&&(n.stencilOp(bt,si,zn),se=bt,Re=si,je=zn)},setLocked:function(bt){F=bt},setClear:function(bt){At!==bt&&(n.clearStencil(bt),At=bt)},reset:function(){F=!1,ye=null,fe=null,pe=null,oe=null,se=null,Re=null,je=null,At=null}}}let r=new t,a=new i,o=new s,l=new WeakMap,c=new WeakMap,h={},u={},f=new WeakMap,d=[],p=null,g=!1,x=null,m=null,y=null,b=null,S=null,M=null,v=null,A=new Ie(0,0,0),P=0,T=!1,_=null,k=null,O=null,G=null,q=null,ee=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),Q=!1,ue=0,J=n.getParameter(n.VERSION);J.indexOf("WebGL")!==-1?(ue=parseFloat(/^WebGL (\d)/.exec(J)[1]),Q=ue>=1):J.indexOf("OpenGL ES")!==-1&&(ue=parseFloat(/^OpenGL ES (\d)/.exec(J)[1]),Q=ue>=2);let R=null,V={},j=n.getParameter(n.SCISSOR_BOX),le=n.getParameter(n.VIEWPORT),De=new Tt().fromArray(j),it=new Tt().fromArray(le);function Ge(F,ye,fe,pe){let oe=new Uint8Array(4),se=n.createTexture();n.bindTexture(F,se),n.texParameteri(F,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(F,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Re=0;Re<fe;Re++)F===n.TEXTURE_3D||F===n.TEXTURE_2D_ARRAY?n.texImage3D(ye,0,n.RGBA,1,1,pe,0,n.RGBA,n.UNSIGNED_BYTE,oe):n.texImage2D(ye+Re,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,oe);return se}let K={};K[n.TEXTURE_2D]=Ge(n.TEXTURE_2D,n.TEXTURE_2D,1),K[n.TEXTURE_CUBE_MAP]=Ge(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),K[n.TEXTURE_2D_ARRAY]=Ge(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),K[n.TEXTURE_3D]=Ge(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ie(n.DEPTH_TEST),a.setFunc(ps),Je(!1),Ye(hu),ie(n.CULL_FACE),ft(fi);function ie(F){h[F]!==!0&&(n.enable(F),h[F]=!0)}function ce(F){h[F]!==!1&&(n.disable(F),h[F]=!1)}function Te(F,ye){return u[F]!==ye?(n.bindFramebuffer(F,ye),u[F]=ye,F===n.DRAW_FRAMEBUFFER&&(u[n.FRAMEBUFFER]=ye),F===n.FRAMEBUFFER&&(u[n.DRAW_FRAMEBUFFER]=ye),!0):!1}function be(F,ye){let fe=d,pe=!1;if(F){fe=f.get(ye),fe===void 0&&(fe=[],f.set(ye,fe));let oe=F.textures;if(fe.length!==oe.length||fe[0]!==n.COLOR_ATTACHMENT0){for(let se=0,Re=oe.length;se<Re;se++)fe[se]=n.COLOR_ATTACHMENT0+se;fe.length=oe.length,pe=!0}}else fe[0]!==n.BACK&&(fe[0]=n.BACK,pe=!0);pe&&n.drawBuffers(fe)}function Ke(F){return p!==F?(n.useProgram(F),p=F,!0):!1}let Et={[Xi]:n.FUNC_ADD,[np]:n.FUNC_SUBTRACT,[ip]:n.FUNC_REVERSE_SUBTRACT};Et[sp]=n.MIN,Et[rp]=n.MAX;let et={[ap]:n.ZERO,[op]:n.ONE,[lp]:n.SRC_COLOR,[cl]:n.SRC_ALPHA,[pp]:n.SRC_ALPHA_SATURATE,[dp]:n.DST_COLOR,[hp]:n.DST_ALPHA,[cp]:n.ONE_MINUS_SRC_COLOR,[hl]:n.ONE_MINUS_SRC_ALPHA,[fp]:n.ONE_MINUS_DST_COLOR,[up]:n.ONE_MINUS_DST_ALPHA,[mp]:n.CONSTANT_COLOR,[xp]:n.ONE_MINUS_CONSTANT_COLOR,[gp]:n.CONSTANT_ALPHA,[yp]:n.ONE_MINUS_CONSTANT_ALPHA};function ft(F,ye,fe,pe,oe,se,Re,je,At,bt){if(F===fi){g===!0&&(ce(n.BLEND),g=!1);return}if(g===!1&&(ie(n.BLEND),g=!0),F!==tp){if(F!==x||bt!==T){if((m!==Xi||S!==Xi)&&(n.blendEquation(n.FUNC_ADD),m=Xi,S=Xi),bt)switch(F){case fs:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Jn:n.blendFunc(n.ONE,n.ONE);break;case uu:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case du:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:at("WebGLState: Invalid blending: ",F);break}else switch(F){case fs:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Jn:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case uu:at("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case du:at("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:at("WebGLState: Invalid blending: ",F);break}y=null,b=null,M=null,v=null,A.set(0,0,0),P=0,x=F,T=bt}return}oe=oe||ye,se=se||fe,Re=Re||pe,(ye!==m||oe!==S)&&(n.blendEquationSeparate(Et[ye],Et[oe]),m=ye,S=oe),(fe!==y||pe!==b||se!==M||Re!==v)&&(n.blendFuncSeparate(et[fe],et[pe],et[se],et[Re]),y=fe,b=pe,M=se,v=Re),(je.equals(A)===!1||At!==P)&&(n.blendColor(je.r,je.g,je.b,At),A.copy(je),P=At),x=F,T=!1}function D(F,ye){F.side===ln?ce(n.CULL_FACE):ie(n.CULL_FACE);let fe=F.side===$t;ye&&(fe=!fe),Je(fe),F.blending===fs&&F.transparent===!1?ft(fi):ft(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),a.setFunc(F.depthFunc),a.setTest(F.depthTest),a.setMask(F.depthWrite),r.setMask(F.colorWrite);let pe=F.stencilWrite;o.setTest(pe),pe&&(o.setMask(F.stencilWriteMask),o.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),o.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),Ce(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?ie(n.SAMPLE_ALPHA_TO_COVERAGE):ce(n.SAMPLE_ALPHA_TO_COVERAGE)}function Je(F){_!==F&&(F?n.frontFace(n.CW):n.frontFace(n.CCW),_=F)}function Ye(F){F!==jf?(ie(n.CULL_FACE),F!==k&&(F===hu?n.cullFace(n.BACK):F===Qf?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):ce(n.CULL_FACE),k=F}function gt(F){F!==O&&(Q&&n.lineWidth(F),O=F)}function Ce(F,ye,fe){F?(ie(n.POLYGON_OFFSET_FILL),(G!==ye||q!==fe)&&(n.polygonOffset(ye,fe),G=ye,q=fe)):ce(n.POLYGON_OFFSET_FILL)}function Mt(F){F?ie(n.SCISSOR_TEST):ce(n.SCISSOR_TEST)}function Oe(F){F===void 0&&(F=n.TEXTURE0+ee-1),R!==F&&(n.activeTexture(F),R=F)}function Qe(F,ye,fe){fe===void 0&&(R===null?fe=n.TEXTURE0+ee-1:fe=R);let pe=V[fe];pe===void 0&&(pe={type:void 0,texture:void 0},V[fe]=pe),(pe.type!==F||pe.texture!==ye)&&(R!==fe&&(n.activeTexture(fe),R=fe),n.bindTexture(F,ye||K[F]),pe.type=F,pe.texture=ye)}function C(){let F=V[R];F!==void 0&&F.type!==void 0&&(n.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function w(){try{n.compressedTexImage2D(...arguments)}catch(F){F("WebGLState:",F)}}function H(){try{n.compressedTexImage3D(...arguments)}catch(F){F("WebGLState:",F)}}function te(){try{n.texSubImage2D(...arguments)}catch(F){F("WebGLState:",F)}}function re(){try{n.texSubImage3D(...arguments)}catch(F){F("WebGLState:",F)}}function Y(){try{n.compressedTexSubImage2D(...arguments)}catch(F){F("WebGLState:",F)}}function Ne(){try{n.compressedTexSubImage3D(...arguments)}catch(F){F("WebGLState:",F)}}function ge(){try{n.texStorage2D(...arguments)}catch(F){F("WebGLState:",F)}}function ze(){try{n.texStorage3D(...arguments)}catch(F){F("WebGLState:",F)}}function Le(){try{n.texImage2D(...arguments)}catch(F){F("WebGLState:",F)}}function ae(){try{n.texImage3D(...arguments)}catch(F){F("WebGLState:",F)}}function de(F){De.equals(F)===!1&&(n.scissor(F.x,F.y,F.z,F.w),De.copy(F))}function $e(F){it.equals(F)===!1&&(n.viewport(F.x,F.y,F.z,F.w),it.copy(F))}function Ve(F,ye){let fe=c.get(ye);fe===void 0&&(fe=new WeakMap,c.set(ye,fe));let pe=fe.get(F);pe===void 0&&(pe=n.getUniformBlockIndex(ye,F.name),fe.set(F,pe))}function Se(F,ye){let pe=c.get(ye).get(F);l.get(ye)!==pe&&(n.uniformBlockBinding(ye,pe,F.__bindingPointIndex),l.set(ye,pe))}function Ze(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),h={},R=null,V={},u={},f=new WeakMap,d=[],p=null,g=!1,x=null,m=null,y=null,b=null,S=null,M=null,v=null,A=new Ie(0,0,0),P=0,T=!1,_=null,k=null,O=null,G=null,q=null,De.set(0,0,n.canvas.width,n.canvas.height),it.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ie,disable:ce,bindFramebuffer:Te,drawBuffers:be,useProgram:Ke,setBlending:ft,setMaterial:D,setFlipSided:Je,setCullFace:Ye,setLineWidth:gt,setPolygonOffset:Ce,setScissorTest:Mt,activeTexture:Oe,bindTexture:Qe,unbindTexture:C,compressedTexImage2D:w,compressedTexImage3D:H,texImage2D:Le,texImage3D:ae,updateUBOMapping:Ve,uniformBlockBinding:Se,texStorage2D:ge,texStorage3D:ze,texSubImage2D:te,texSubImage3D:re,compressedTexSubImage2D:Y,compressedTexSubImage3D:Ne,scissor:de,viewport:$e,reset:Ze}}function M1(n,e,t,i,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ve,h=new WeakMap,u,f=new WeakMap,d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(C,w){return d?new OffscreenCanvas(C,w):ba("canvas")}function g(C,w,H){let te=1,re=Qe(C);if((re.width>H||re.height>H)&&(te=H/Math.max(re.width,re.height)),te<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let Y=Math.floor(te*re.width),Ne=Math.floor(te*re.height);u===void 0&&(u=p(Y,Ne));let ge=w?p(Y,Ne):u;return ge.width=Y,ge.height=Ne,ge.getContext("2d").drawImage(C,0,0,Y,Ne),He("WebGLRenderer: Texture has been resized from ("+re.width+"x"+re.height+") to ("+Y+"x"+Ne+")."),ge}else return"data"in C&&He("WebGLRenderer: Image in DataTexture is too big ("+re.width+"x"+re.height+")."),C;return C}function x(C){return C.generateMipmaps}function m(C){n.generateMipmap(C)}function y(C){return C.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?n.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function b(C,w,H,te,re=!1){if(C!==null){if(n[C]!==void 0)return n[C];He("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let Y=w;if(w===n.RED&&(H===n.FLOAT&&(Y=n.R32F),H===n.HALF_FLOAT&&(Y=n.R16F),H===n.UNSIGNED_BYTE&&(Y=n.R8)),w===n.RED_INTEGER&&(H===n.UNSIGNED_BYTE&&(Y=n.R8UI),H===n.UNSIGNED_SHORT&&(Y=n.R16UI),H===n.UNSIGNED_INT&&(Y=n.R32UI),H===n.BYTE&&(Y=n.R8I),H===n.SHORT&&(Y=n.R16I),H===n.INT&&(Y=n.R32I)),w===n.RG&&(H===n.FLOAT&&(Y=n.RG32F),H===n.HALF_FLOAT&&(Y=n.RG16F),H===n.UNSIGNED_BYTE&&(Y=n.RG8)),w===n.RG_INTEGER&&(H===n.UNSIGNED_BYTE&&(Y=n.RG8UI),H===n.UNSIGNED_SHORT&&(Y=n.RG16UI),H===n.UNSIGNED_INT&&(Y=n.RG32UI),H===n.BYTE&&(Y=n.RG8I),H===n.SHORT&&(Y=n.RG16I),H===n.INT&&(Y=n.RG32I)),w===n.RGB_INTEGER&&(H===n.UNSIGNED_BYTE&&(Y=n.RGB8UI),H===n.UNSIGNED_SHORT&&(Y=n.RGB16UI),H===n.UNSIGNED_INT&&(Y=n.RGB32UI),H===n.BYTE&&(Y=n.RGB8I),H===n.SHORT&&(Y=n.RGB16I),H===n.INT&&(Y=n.RGB32I)),w===n.RGBA_INTEGER&&(H===n.UNSIGNED_BYTE&&(Y=n.RGBA8UI),H===n.UNSIGNED_SHORT&&(Y=n.RGBA16UI),H===n.UNSIGNED_INT&&(Y=n.RGBA32UI),H===n.BYTE&&(Y=n.RGBA8I),H===n.SHORT&&(Y=n.RGBA16I),H===n.INT&&(Y=n.RGBA32I)),w===n.RGB&&(H===n.UNSIGNED_INT_5_9_9_9_REV&&(Y=n.RGB9_E5),H===n.UNSIGNED_INT_10F_11F_11F_REV&&(Y=n.R11F_G11F_B10F)),w===n.RGBA){let Ne=re?ya:dt.getTransfer(te);H===n.FLOAT&&(Y=n.RGBA32F),H===n.HALF_FLOAT&&(Y=n.RGBA16F),H===n.UNSIGNED_BYTE&&(Y=Ne===vt?n.SRGB8_ALPHA8:n.RGBA8),H===n.UNSIGNED_SHORT_4_4_4_4&&(Y=n.RGBA4),H===n.UNSIGNED_SHORT_5_5_5_1&&(Y=n.RGB5_A1)}return(Y===n.R16F||Y===n.R32F||Y===n.RG16F||Y===n.RG32F||Y===n.RGBA16F||Y===n.RGBA32F)&&e.get("EXT_color_buffer_float"),Y}function S(C,w){let H;return C?w===null||w===Ji||w===Er?H=n.DEPTH24_STENCIL8:w===Fn?H=n.DEPTH32F_STENCIL8:w===Tr&&(H=n.DEPTH24_STENCIL8,He("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===Ji||w===Er?H=n.DEPTH_COMPONENT24:w===Fn?H=n.DEPTH_COMPONENT32F:w===Tr&&(H=n.DEPTH_COMPONENT16),H}function M(C,w){return x(C)===!0||C.isFramebufferTexture&&C.minFilter!==Zt&&C.minFilter!==Mn?Math.log2(Math.max(w.width,w.height))+1:C.mipmaps!==void 0&&C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?w.mipmaps.length:1}function v(C){let w=C.target;w.removeEventListener("dispose",v),P(w),w.isVideoTexture&&h.delete(w)}function A(C){let w=C.target;w.removeEventListener("dispose",A),_(w)}function P(C){let w=i.get(C);if(w.__webglInit===void 0)return;let H=C.source,te=f.get(H);if(te){let re=te[w.__cacheKey];re.usedTimes--,re.usedTimes===0&&T(C),Object.keys(te).length===0&&f.delete(H)}i.remove(C)}function T(C){let w=i.get(C);n.deleteTexture(w.__webglTexture);let H=C.source,te=f.get(H);delete te[w.__cacheKey],a.memory.textures--}function _(C){let w=i.get(C);if(C.depthTexture&&(C.depthTexture.dispose(),i.remove(C.depthTexture)),C.isWebGLCubeRenderTarget)for(let te=0;te<6;te++){if(Array.isArray(w.__webglFramebuffer[te]))for(let re=0;re<w.__webglFramebuffer[te].length;re++)n.deleteFramebuffer(w.__webglFramebuffer[te][re]);else n.deleteFramebuffer(w.__webglFramebuffer[te]);w.__webglDepthbuffer&&n.deleteRenderbuffer(w.__webglDepthbuffer[te])}else{if(Array.isArray(w.__webglFramebuffer))for(let te=0;te<w.__webglFramebuffer.length;te++)n.deleteFramebuffer(w.__webglFramebuffer[te]);else n.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&n.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&n.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let te=0;te<w.__webglColorRenderbuffer.length;te++)w.__webglColorRenderbuffer[te]&&n.deleteRenderbuffer(w.__webglColorRenderbuffer[te]);w.__webglDepthRenderbuffer&&n.deleteRenderbuffer(w.__webglDepthRenderbuffer)}let H=C.textures;for(let te=0,re=H.length;te<re;te++){let Y=i.get(H[te]);Y.__webglTexture&&(n.deleteTexture(Y.__webglTexture),a.memory.textures--),i.remove(H[te])}i.remove(C)}let k=0;function O(){k=0}function G(){let C=k;return C>=s.maxTextures&&He("WebGLTextures: Trying to use "+C+" texture units while this GPU supports only "+s.maxTextures),k+=1,C}function q(C){let w=[];return w.push(C.wrapS),w.push(C.wrapT),w.push(C.wrapR||0),w.push(C.magFilter),w.push(C.minFilter),w.push(C.anisotropy),w.push(C.internalFormat),w.push(C.format),w.push(C.type),w.push(C.generateMipmaps),w.push(C.premultiplyAlpha),w.push(C.flipY),w.push(C.unpackAlignment),w.push(C.colorSpace),w.join()}function ee(C,w){let H=i.get(C);if(C.isVideoTexture&&Mt(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&H.__version!==C.version){let te=C.image;if(te===null)He("WebGLRenderer: Texture marked for update but no image data found.");else if(te.complete===!1)He("WebGLRenderer: Texture marked for update but image is incomplete");else{K(H,C,w);return}}else C.isExternalTexture&&(H.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,H.__webglTexture,n.TEXTURE0+w)}function Q(C,w){let H=i.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&H.__version!==C.version){K(H,C,w);return}else C.isExternalTexture&&(H.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,H.__webglTexture,n.TEXTURE0+w)}function ue(C,w){let H=i.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&H.__version!==C.version){K(H,C,w);return}t.bindTexture(n.TEXTURE_3D,H.__webglTexture,n.TEXTURE0+w)}function J(C,w){let H=i.get(C);if(C.version>0&&H.__version!==C.version){ie(H,C,w);return}t.bindTexture(n.TEXTURE_CUBE_MAP,H.__webglTexture,n.TEXTURE0+w)}let R={[ul]:n.REPEAT,[hi]:n.CLAMP_TO_EDGE,[dl]:n.MIRRORED_REPEAT},V={[Zt]:n.NEAREST,[Rp]:n.NEAREST_MIPMAP_NEAREST,[to]:n.NEAREST_MIPMAP_LINEAR,[Mn]:n.LINEAR,[Zl]:n.LINEAR_MIPMAP_NEAREST,[Ki]:n.LINEAR_MIPMAP_LINEAR},j={[kp]:n.NEVER,[zp]:n.ALWAYS,[Dp]:n.LESS,[bu]:n.LEQUAL,[Np]:n.EQUAL,[Op]:n.GEQUAL,[Up]:n.GREATER,[Fp]:n.NOTEQUAL};function le(C,w){if(w.type===Fn&&e.has("OES_texture_float_linear")===!1&&(w.magFilter===Mn||w.magFilter===Zl||w.magFilter===to||w.magFilter===Ki||w.minFilter===Mn||w.minFilter===Zl||w.minFilter===to||w.minFilter===Ki)&&He("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(C,n.TEXTURE_WRAP_S,R[w.wrapS]),n.texParameteri(C,n.TEXTURE_WRAP_T,R[w.wrapT]),(C===n.TEXTURE_3D||C===n.TEXTURE_2D_ARRAY)&&n.texParameteri(C,n.TEXTURE_WRAP_R,R[w.wrapR]),n.texParameteri(C,n.TEXTURE_MAG_FILTER,V[w.magFilter]),n.texParameteri(C,n.TEXTURE_MIN_FILTER,V[w.minFilter]),w.compareFunction&&(n.texParameteri(C,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(C,n.TEXTURE_COMPARE_FUNC,j[w.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===Zt||w.minFilter!==to&&w.minFilter!==Ki||w.type===Fn&&e.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||i.get(w).__currentAnisotropy){let H=e.get("EXT_texture_filter_anisotropic");n.texParameterf(C,H.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),i.get(w).__currentAnisotropy=w.anisotropy}}}function De(C,w){let H=!1;C.__webglInit===void 0&&(C.__webglInit=!0,w.addEventListener("dispose",v));let te=w.source,re=f.get(te);re===void 0&&(re={},f.set(te,re));let Y=q(w);if(Y!==C.__cacheKey){re[Y]===void 0&&(re[Y]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,H=!0),re[Y].usedTimes++;let Ne=re[C.__cacheKey];Ne!==void 0&&(re[C.__cacheKey].usedTimes--,Ne.usedTimes===0&&T(w)),C.__cacheKey=Y,C.__webglTexture=re[Y].texture}return H}function it(C,w,H){return Math.floor(Math.floor(C/H)/w)}function Ge(C,w,H,te){let Y=C.updateRanges;if(Y.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,w.width,w.height,H,te,w.data);else{Y.sort((ae,de)=>ae.start-de.start);let Ne=0;for(let ae=1;ae<Y.length;ae++){let de=Y[Ne],$e=Y[ae],Ve=de.start+de.count,Se=it($e.start,w.width,4),Ze=it(de.start,w.width,4);$e.start<=Ve+1&&Se===Ze&&it($e.start+$e.count-1,w.width,4)===Se?de.count=Math.max(de.count,$e.start+$e.count-de.start):(++Ne,Y[Ne]=$e)}Y.length=Ne+1;let ge=n.getParameter(n.UNPACK_ROW_LENGTH),ze=n.getParameter(n.UNPACK_SKIP_PIXELS),Le=n.getParameter(n.UNPACK_SKIP_ROWS);n.pixelStorei(n.UNPACK_ROW_LENGTH,w.width);for(let ae=0,de=Y.length;ae<de;ae++){let $e=Y[ae],Ve=Math.floor($e.start/4),Se=Math.ceil($e.count/4),Ze=Ve%w.width,F=Math.floor(Ve/w.width),ye=Se,fe=1;n.pixelStorei(n.UNPACK_SKIP_PIXELS,Ze),n.pixelStorei(n.UNPACK_SKIP_ROWS,F),t.texSubImage2D(n.TEXTURE_2D,0,Ze,F,ye,fe,H,te,w.data)}C.clearUpdateRanges(),n.pixelStorei(n.UNPACK_ROW_LENGTH,ge),n.pixelStorei(n.UNPACK_SKIP_PIXELS,ze),n.pixelStorei(n.UNPACK_SKIP_ROWS,Le)}}function K(C,w,H){let te=n.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(te=n.TEXTURE_2D_ARRAY),w.isData3DTexture&&(te=n.TEXTURE_3D);let re=De(C,w),Y=w.source;t.bindTexture(te,C.__webglTexture,n.TEXTURE0+H);let Ne=i.get(Y);if(Y.version!==Ne.__version||re===!0){t.activeTexture(n.TEXTURE0+H);let ge=dt.getPrimaries(dt.workingColorSpace),ze=w.colorSpace===ei?null:dt.getPrimaries(w.colorSpace),Le=w.colorSpace===ei||ge===ze?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,w.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,w.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Le);let ae=g(w.image,!1,s.maxTextureSize);ae=Oe(w,ae);let de=r.convert(w.format,w.colorSpace),$e=r.convert(w.type),Ve=b(w.internalFormat,de,$e,w.colorSpace,w.isVideoTexture);le(te,w);let Se,Ze=w.mipmaps,F=w.isVideoTexture!==!0,ye=Ne.__version===void 0||re===!0,fe=Y.dataReady,pe=M(w,ae);if(w.isDepthTexture)Ve=S(w.format===Ar,w.type),ye&&(F?t.texStorage2D(n.TEXTURE_2D,1,Ve,ae.width,ae.height):t.texImage2D(n.TEXTURE_2D,0,Ve,ae.width,ae.height,0,de,$e,null));else if(w.isDataTexture)if(Ze.length>0){F&&ye&&t.texStorage2D(n.TEXTURE_2D,pe,Ve,Ze[0].width,Ze[0].height);for(let oe=0,se=Ze.length;oe<se;oe++)Se=Ze[oe],F?fe&&t.texSubImage2D(n.TEXTURE_2D,oe,0,0,Se.width,Se.height,de,$e,Se.data):t.texImage2D(n.TEXTURE_2D,oe,Ve,Se.width,Se.height,0,de,$e,Se.data);w.generateMipmaps=!1}else F?(ye&&t.texStorage2D(n.TEXTURE_2D,pe,Ve,ae.width,ae.height),fe&&Ge(w,ae,de,$e)):t.texImage2D(n.TEXTURE_2D,0,Ve,ae.width,ae.height,0,de,$e,ae.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){F&&ye&&t.texStorage3D(n.TEXTURE_2D_ARRAY,pe,Ve,Ze[0].width,Ze[0].height,ae.depth);for(let oe=0,se=Ze.length;oe<se;oe++)if(Se=Ze[oe],w.format!==En)if(de!==null)if(F){if(fe)if(w.layerUpdates.size>0){let Re=Cu(Se.width,Se.height,w.format,w.type);for(let je of w.layerUpdates){let At=Se.data.subarray(je*Re/Se.data.BYTES_PER_ELEMENT,(je+1)*Re/Se.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,oe,0,0,je,Se.width,Se.height,1,de,At)}w.clearLayerUpdates()}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,oe,0,0,0,Se.width,Se.height,ae.depth,de,Se.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,oe,Ve,Se.width,Se.height,ae.depth,0,Se.data,0,0);else He("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else F?fe&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,oe,0,0,0,Se.width,Se.height,ae.depth,de,$e,Se.data):t.texImage3D(n.TEXTURE_2D_ARRAY,oe,Ve,Se.width,Se.height,ae.depth,0,de,$e,Se.data)}else{F&&ye&&t.texStorage2D(n.TEXTURE_2D,pe,Ve,Ze[0].width,Ze[0].height);for(let oe=0,se=Ze.length;oe<se;oe++)Se=Ze[oe],w.format!==En?de!==null?F?fe&&t.compressedTexSubImage2D(n.TEXTURE_2D,oe,0,0,Se.width,Se.height,de,Se.data):t.compressedTexImage2D(n.TEXTURE_2D,oe,Ve,Se.width,Se.height,0,Se.data):He("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):F?fe&&t.texSubImage2D(n.TEXTURE_2D,oe,0,0,Se.width,Se.height,de,$e,Se.data):t.texImage2D(n.TEXTURE_2D,oe,Ve,Se.width,Se.height,0,de,$e,Se.data)}else if(w.isDataArrayTexture)if(F){if(ye&&t.texStorage3D(n.TEXTURE_2D_ARRAY,pe,Ve,ae.width,ae.height,ae.depth),fe)if(w.layerUpdates.size>0){let oe=Cu(ae.width,ae.height,w.format,w.type);for(let se of w.layerUpdates){let Re=ae.data.subarray(se*oe/ae.data.BYTES_PER_ELEMENT,(se+1)*oe/ae.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,se,ae.width,ae.height,1,de,$e,Re)}w.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,ae.width,ae.height,ae.depth,de,$e,ae.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,Ve,ae.width,ae.height,ae.depth,0,de,$e,ae.data);else if(w.isData3DTexture)F?(ye&&t.texStorage3D(n.TEXTURE_3D,pe,Ve,ae.width,ae.height,ae.depth),fe&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,ae.width,ae.height,ae.depth,de,$e,ae.data)):t.texImage3D(n.TEXTURE_3D,0,Ve,ae.width,ae.height,ae.depth,0,de,$e,ae.data);else if(w.isFramebufferTexture){if(ye)if(F)t.texStorage2D(n.TEXTURE_2D,pe,Ve,ae.width,ae.height);else{let oe=ae.width,se=ae.height;for(let Re=0;Re<pe;Re++)t.texImage2D(n.TEXTURE_2D,Re,Ve,oe,se,0,de,$e,null),oe>>=1,se>>=1}}else if(Ze.length>0){if(F&&ye){let oe=Qe(Ze[0]);t.texStorage2D(n.TEXTURE_2D,pe,Ve,oe.width,oe.height)}for(let oe=0,se=Ze.length;oe<se;oe++)Se=Ze[oe],F?fe&&t.texSubImage2D(n.TEXTURE_2D,oe,0,0,de,$e,Se):t.texImage2D(n.TEXTURE_2D,oe,Ve,de,$e,Se);w.generateMipmaps=!1}else if(F){if(ye){let oe=Qe(ae);t.texStorage2D(n.TEXTURE_2D,pe,Ve,oe.width,oe.height)}fe&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,de,$e,ae)}else t.texImage2D(n.TEXTURE_2D,0,Ve,de,$e,ae);x(w)&&m(te),Ne.__version=Y.version,w.onUpdate&&w.onUpdate(w)}C.__version=w.version}function ie(C,w,H){if(w.image.length!==6)return;let te=De(C,w),re=w.source;t.bindTexture(n.TEXTURE_CUBE_MAP,C.__webglTexture,n.TEXTURE0+H);let Y=i.get(re);if(re.version!==Y.__version||te===!0){t.activeTexture(n.TEXTURE0+H);let Ne=dt.getPrimaries(dt.workingColorSpace),ge=w.colorSpace===ei?null:dt.getPrimaries(w.colorSpace),ze=w.colorSpace===ei||Ne===ge?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,w.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,w.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,ze);let Le=w.isCompressedTexture||w.image[0].isCompressedTexture,ae=w.image[0]&&w.image[0].isDataTexture,de=[];for(let se=0;se<6;se++)!Le&&!ae?de[se]=g(w.image[se],!0,s.maxCubemapSize):de[se]=ae?w.image[se].image:w.image[se],de[se]=Oe(w,de[se]);let $e=de[0],Ve=r.convert(w.format,w.colorSpace),Se=r.convert(w.type),Ze=b(w.internalFormat,Ve,Se,w.colorSpace),F=w.isVideoTexture!==!0,ye=Y.__version===void 0||te===!0,fe=re.dataReady,pe=M(w,$e);le(n.TEXTURE_CUBE_MAP,w);let oe;if(Le){F&&ye&&t.texStorage2D(n.TEXTURE_CUBE_MAP,pe,Ze,$e.width,$e.height);for(let se=0;se<6;se++){oe=de[se].mipmaps;for(let Re=0;Re<oe.length;Re++){let je=oe[Re];w.format!==En?Ve!==null?F?fe&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,Re,0,0,je.width,je.height,Ve,je.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,Re,Ze,je.width,je.height,0,je.data):He("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):F?fe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,Re,0,0,je.width,je.height,Ve,Se,je.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,Re,Ze,je.width,je.height,0,Ve,Se,je.data)}}}else{if(oe=w.mipmaps,F&&ye){oe.length>0&&pe++;let se=Qe(de[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,pe,Ze,se.width,se.height)}for(let se=0;se<6;se++)if(ae){F?fe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,0,0,0,de[se].width,de[se].height,Ve,Se,de[se].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,0,Ze,de[se].width,de[se].height,0,Ve,Se,de[se].data);for(let Re=0;Re<oe.length;Re++){let At=oe[Re].image[se].image;F?fe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,Re+1,0,0,At.width,At.height,Ve,Se,At.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,Re+1,Ze,At.width,At.height,0,Ve,Se,At.data)}}else{F?fe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,0,0,0,Ve,Se,de[se]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,0,Ze,Ve,Se,de[se]);for(let Re=0;Re<oe.length;Re++){let je=oe[Re];F?fe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,Re+1,0,0,Ve,Se,je.image[se]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,Re+1,Ze,Ve,Se,je.image[se])}}}x(w)&&m(n.TEXTURE_CUBE_MAP),Y.__version=re.version,w.onUpdate&&w.onUpdate(w)}C.__version=w.version}function ce(C,w,H,te,re,Y){let Ne=r.convert(H.format,H.colorSpace),ge=r.convert(H.type),ze=b(H.internalFormat,Ne,ge,H.colorSpace),Le=i.get(w),ae=i.get(H);if(ae.__renderTarget=w,!Le.__hasExternalTextures){let de=Math.max(1,w.width>>Y),$e=Math.max(1,w.height>>Y);re===n.TEXTURE_3D||re===n.TEXTURE_2D_ARRAY?t.texImage3D(re,Y,ze,de,$e,w.depth,0,Ne,ge,null):t.texImage2D(re,Y,ze,de,$e,0,Ne,ge,null)}t.bindFramebuffer(n.FRAMEBUFFER,C),Ce(w)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,te,re,ae.__webglTexture,0,gt(w)):(re===n.TEXTURE_2D||re>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&re<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,te,re,ae.__webglTexture,Y),t.bindFramebuffer(n.FRAMEBUFFER,null)}function Te(C,w,H){if(n.bindRenderbuffer(n.RENDERBUFFER,C),w.depthBuffer){let te=w.depthTexture,re=te&&te.isDepthTexture?te.type:null,Y=S(w.stencilBuffer,re),Ne=w.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ge=gt(w);Ce(w)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ge,Y,w.width,w.height):H?n.renderbufferStorageMultisample(n.RENDERBUFFER,ge,Y,w.width,w.height):n.renderbufferStorage(n.RENDERBUFFER,Y,w.width,w.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Ne,n.RENDERBUFFER,C)}else{let te=w.textures;for(let re=0;re<te.length;re++){let Y=te[re],Ne=r.convert(Y.format,Y.colorSpace),ge=r.convert(Y.type),ze=b(Y.internalFormat,Ne,ge,Y.colorSpace),Le=gt(w);H&&Ce(w)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Le,ze,w.width,w.height):Ce(w)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Le,ze,w.width,w.height):n.renderbufferStorage(n.RENDERBUFFER,ze,w.width,w.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function be(C,w){if(w&&w.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(n.FRAMEBUFFER,C),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let te=i.get(w.depthTexture);te.__renderTarget=w,(!te.__webglTexture||w.depthTexture.image.width!==w.width||w.depthTexture.image.height!==w.height)&&(w.depthTexture.image.width=w.width,w.depthTexture.image.height=w.height,w.depthTexture.needsUpdate=!0),ee(w.depthTexture,0);let re=te.__webglTexture,Y=gt(w);if(w.depthTexture.format===cr)Ce(w)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,re,0,Y):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,re,0);else if(w.depthTexture.format===Ar)Ce(w)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,re,0,Y):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,re,0);else throw new Error("Unknown depthTexture format")}function Ke(C){let w=i.get(C),H=C.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==C.depthTexture){let te=C.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),te){let re=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,te.removeEventListener("dispose",re)};te.addEventListener("dispose",re),w.__depthDisposeCallback=re}w.__boundDepthTexture=te}if(C.depthTexture&&!w.__autoAllocateDepthBuffer){if(H)throw new Error("target.depthTexture not supported in Cube render targets");let te=C.texture.mipmaps;te&&te.length>0?be(w.__webglFramebuffer[0],C):be(w.__webglFramebuffer,C)}else if(H){w.__webglDepthbuffer=[];for(let te=0;te<6;te++)if(t.bindFramebuffer(n.FRAMEBUFFER,w.__webglFramebuffer[te]),w.__webglDepthbuffer[te]===void 0)w.__webglDepthbuffer[te]=n.createRenderbuffer(),Te(w.__webglDepthbuffer[te],C,!1);else{let re=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Y=w.__webglDepthbuffer[te];n.bindRenderbuffer(n.RENDERBUFFER,Y),n.framebufferRenderbuffer(n.FRAMEBUFFER,re,n.RENDERBUFFER,Y)}}else{let te=C.texture.mipmaps;if(te&&te.length>0?t.bindFramebuffer(n.FRAMEBUFFER,w.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=n.createRenderbuffer(),Te(w.__webglDepthbuffer,C,!1);else{let re=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Y=w.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,Y),n.framebufferRenderbuffer(n.FRAMEBUFFER,re,n.RENDERBUFFER,Y)}}t.bindFramebuffer(n.FRAMEBUFFER,null)}function Et(C,w,H){let te=i.get(C);w!==void 0&&ce(te.__webglFramebuffer,C,C.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),H!==void 0&&Ke(C)}function et(C){let w=C.texture,H=i.get(C),te=i.get(w);C.addEventListener("dispose",A);let re=C.textures,Y=C.isWebGLCubeRenderTarget===!0,Ne=re.length>1;if(Ne||(te.__webglTexture===void 0&&(te.__webglTexture=n.createTexture()),te.__version=w.version,a.memory.textures++),Y){H.__webglFramebuffer=[];for(let ge=0;ge<6;ge++)if(w.mipmaps&&w.mipmaps.length>0){H.__webglFramebuffer[ge]=[];for(let ze=0;ze<w.mipmaps.length;ze++)H.__webglFramebuffer[ge][ze]=n.createFramebuffer()}else H.__webglFramebuffer[ge]=n.createFramebuffer()}else{if(w.mipmaps&&w.mipmaps.length>0){H.__webglFramebuffer=[];for(let ge=0;ge<w.mipmaps.length;ge++)H.__webglFramebuffer[ge]=n.createFramebuffer()}else H.__webglFramebuffer=n.createFramebuffer();if(Ne)for(let ge=0,ze=re.length;ge<ze;ge++){let Le=i.get(re[ge]);Le.__webglTexture===void 0&&(Le.__webglTexture=n.createTexture(),a.memory.textures++)}if(C.samples>0&&Ce(C)===!1){H.__webglMultisampledFramebuffer=n.createFramebuffer(),H.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,H.__webglMultisampledFramebuffer);for(let ge=0;ge<re.length;ge++){let ze=re[ge];H.__webglColorRenderbuffer[ge]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,H.__webglColorRenderbuffer[ge]);let Le=r.convert(ze.format,ze.colorSpace),ae=r.convert(ze.type),de=b(ze.internalFormat,Le,ae,ze.colorSpace,C.isXRRenderTarget===!0),$e=gt(C);n.renderbufferStorageMultisample(n.RENDERBUFFER,$e,de,C.width,C.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ge,n.RENDERBUFFER,H.__webglColorRenderbuffer[ge])}n.bindRenderbuffer(n.RENDERBUFFER,null),C.depthBuffer&&(H.__webglDepthRenderbuffer=n.createRenderbuffer(),Te(H.__webglDepthRenderbuffer,C,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(Y){t.bindTexture(n.TEXTURE_CUBE_MAP,te.__webglTexture),le(n.TEXTURE_CUBE_MAP,w);for(let ge=0;ge<6;ge++)if(w.mipmaps&&w.mipmaps.length>0)for(let ze=0;ze<w.mipmaps.length;ze++)ce(H.__webglFramebuffer[ge][ze],C,w,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ge,ze);else ce(H.__webglFramebuffer[ge],C,w,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0);x(w)&&m(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ne){for(let ge=0,ze=re.length;ge<ze;ge++){let Le=re[ge],ae=i.get(Le),de=n.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(de=C.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(de,ae.__webglTexture),le(de,Le),ce(H.__webglFramebuffer,C,Le,n.COLOR_ATTACHMENT0+ge,de,0),x(Le)&&m(de)}t.unbindTexture()}else{let ge=n.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(ge=C.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(ge,te.__webglTexture),le(ge,w),w.mipmaps&&w.mipmaps.length>0)for(let ze=0;ze<w.mipmaps.length;ze++)ce(H.__webglFramebuffer[ze],C,w,n.COLOR_ATTACHMENT0,ge,ze);else ce(H.__webglFramebuffer,C,w,n.COLOR_ATTACHMENT0,ge,0);x(w)&&m(ge),t.unbindTexture()}C.depthBuffer&&Ke(C)}function ft(C){let w=C.textures;for(let H=0,te=w.length;H<te;H++){let re=w[H];if(x(re)){let Y=y(C),Ne=i.get(re).__webglTexture;t.bindTexture(Y,Ne),m(Y),t.unbindTexture()}}}let D=[],Je=[];function Ye(C){if(C.samples>0){if(Ce(C)===!1){let w=C.textures,H=C.width,te=C.height,re=n.COLOR_BUFFER_BIT,Y=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Ne=i.get(C),ge=w.length>1;if(ge)for(let Le=0;Le<w.length;Le++)t.bindFramebuffer(n.FRAMEBUFFER,Ne.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Le,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,Ne.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Le,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,Ne.__webglMultisampledFramebuffer);let ze=C.texture.mipmaps;ze&&ze.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ne.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ne.__webglFramebuffer);for(let Le=0;Le<w.length;Le++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(re|=n.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(re|=n.STENCIL_BUFFER_BIT)),ge){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Ne.__webglColorRenderbuffer[Le]);let ae=i.get(w[Le]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,ae,0)}n.blitFramebuffer(0,0,H,te,0,0,H,te,re,n.NEAREST),l===!0&&(D.length=0,Je.length=0,D.push(n.COLOR_ATTACHMENT0+Le),C.depthBuffer&&C.resolveDepthBuffer===!1&&(D.push(Y),Je.push(Y),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,Je)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,D))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),ge)for(let Le=0;Le<w.length;Le++){t.bindFramebuffer(n.FRAMEBUFFER,Ne.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Le,n.RENDERBUFFER,Ne.__webglColorRenderbuffer[Le]);let ae=i.get(w[Le]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,Ne.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Le,n.TEXTURE_2D,ae,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ne.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.resolveDepthBuffer===!1&&l){let w=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[w])}}}function gt(C){return Math.min(s.maxSamples,C.samples)}function Ce(C){let w=i.get(C);return C.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function Mt(C){let w=a.render.frame;h.get(C)!==w&&(h.set(C,w),C.update())}function Oe(C,w){let H=C.colorSpace,te=C.format,re=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||H!==ms&&H!==ei&&(dt.getTransfer(H)===vt?(te!==En||re!==Qn)&&He("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):at("WebGLTextures: Unsupported texture color space:",H)),w}function Qe(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=G,this.resetTextureUnits=O,this.setTexture2D=ee,this.setTexture2DArray=Q,this.setTexture3D=ue,this.setTextureCube=J,this.rebindTextures=Et,this.setupRenderTarget=et,this.updateRenderTargetMipmap=ft,this.updateMultisampleRenderTarget=Ye,this.setupDepthRenderbuffer=Ke,this.setupFrameBufferTexture=ce,this.useMultisampledRTT=Ce}function S1(n,e){function t(i,s=ei){let r,a=dt.getTransfer(s);if(i===Qn)return n.UNSIGNED_BYTE;if(i===Jl)return n.UNSIGNED_SHORT_4_4_4_4;if(i===jl)return n.UNSIGNED_SHORT_5_5_5_1;if(i===xu)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===gu)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===pu)return n.BYTE;if(i===mu)return n.SHORT;if(i===Tr)return n.UNSIGNED_SHORT;if(i===Kl)return n.INT;if(i===Ji)return n.UNSIGNED_INT;if(i===Fn)return n.FLOAT;if(i===Ss)return n.HALF_FLOAT;if(i===yu)return n.ALPHA;if(i===vu)return n.RGB;if(i===En)return n.RGBA;if(i===cr)return n.DEPTH_COMPONENT;if(i===Ar)return n.DEPTH_STENCIL;if(i===ws)return n.RED;if(i===Ql)return n.RED_INTEGER;if(i===ec)return n.RG;if(i===tc)return n.RG_INTEGER;if(i===nc)return n.RGBA_INTEGER;if(i===no||i===io||i===so||i===ro)if(a===vt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===no)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===io)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===so)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===ro)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===no)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===io)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===so)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===ro)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===ic||i===sc||i===rc||i===ac)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===ic)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===sc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===rc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===ac)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===oc||i===lc||i===cc)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===oc||i===lc)return a===vt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===cc)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===hc||i===uc||i===dc||i===fc||i===pc||i===mc||i===xc||i===gc||i===yc||i===vc||i===bc||i===_c||i===Mc||i===Sc)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===hc)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===uc)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===dc)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===fc)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===pc)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===mc)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===xc)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===gc)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===yc)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===vc)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===bc)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===_c)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Mc)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Sc)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===wc||i===Tc||i===Ec)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===wc)return a===vt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Tc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Ec)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Ac||i===Cc||i===Rc||i===Pc)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===Ac)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Cc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Rc)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Pc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Er?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var w1=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,T1=`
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

}`,Bu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new Da(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new kn({vertexShader:w1,fragmentShader:T1,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Xe(new Kn(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Vu=class extends Ci{constructor(e,t){super();let i=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,p=null,g=typeof XRWebGLBinding<"u",x=new Bu,m={},y=t.getContextAttributes(),b=null,S=null,M=[],v=[],A=new ve,P=null,T=new tn;T.viewport=new Tt;let _=new tn;_.viewport=new Tt;let k=[T,_],O=new Ol,G=null,q=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let ie=M[K];return ie===void 0&&(ie=new mr,M[K]=ie),ie.getTargetRaySpace()},this.getControllerGrip=function(K){let ie=M[K];return ie===void 0&&(ie=new mr,M[K]=ie),ie.getGripSpace()},this.getHand=function(K){let ie=M[K];return ie===void 0&&(ie=new mr,M[K]=ie),ie.getHandSpace()};function ee(K){let ie=v.indexOf(K.inputSource);if(ie===-1)return;let ce=M[ie];ce!==void 0&&(ce.update(K.inputSource,K.frame,c||a),ce.dispatchEvent({type:K.type,data:K.inputSource}))}function Q(){s.removeEventListener("select",ee),s.removeEventListener("selectstart",ee),s.removeEventListener("selectend",ee),s.removeEventListener("squeeze",ee),s.removeEventListener("squeezestart",ee),s.removeEventListener("squeezeend",ee),s.removeEventListener("end",Q),s.removeEventListener("inputsourceschange",ue);for(let K=0;K<M.length;K++){let ie=v[K];ie!==null&&(v[K]=null,M[K].disconnect(ie))}G=null,q=null,x.reset();for(let K in m)delete m[K];e.setRenderTarget(b),d=null,f=null,u=null,s=null,S=null,Ge.stop(),i.isPresenting=!1,e.setPixelRatio(P),e.setSize(A.width,A.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){r=K,i.isPresenting===!0&&He("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){o=K,i.isPresenting===!0&&He("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(K){c=K},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&g&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(K){if(s=K,s!==null){if(b=e.getRenderTarget(),s.addEventListener("select",ee),s.addEventListener("selectstart",ee),s.addEventListener("selectend",ee),s.addEventListener("squeeze",ee),s.addEventListener("squeezestart",ee),s.addEventListener("squeezeend",ee),s.addEventListener("end",Q),s.addEventListener("inputsourceschange",ue),y.xrCompatible!==!0&&await t.makeXRCompatible(),P=e.getPixelRatio(),e.getSize(A),g&&"createProjectionLayer"in XRWebGLBinding.prototype){let ce=null,Te=null,be=null;y.depth&&(be=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ce=y.stencil?Ar:cr,Te=y.stencil?Er:Ji);let Ke={colorFormat:t.RGBA8,depthFormat:be,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(Ke),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),S=new ui(f.textureWidth,f.textureHeight,{format:En,type:Qn,depthTexture:new ka(f.textureWidth,f.textureHeight,Te,void 0,void 0,void 0,void 0,void 0,void 0,ce),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{let ce={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,t,ce),s.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),S=new ui(d.framebufferWidth,d.framebufferHeight,{format:En,type:Qn,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Ge.setContext(s),Ge.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function ue(K){for(let ie=0;ie<K.removed.length;ie++){let ce=K.removed[ie],Te=v.indexOf(ce);Te>=0&&(v[Te]=null,M[Te].disconnect(ce))}for(let ie=0;ie<K.added.length;ie++){let ce=K.added[ie],Te=v.indexOf(ce);if(Te===-1){for(let Ke=0;Ke<M.length;Ke++)if(Ke>=v.length){v.push(ce),Te=Ke;break}else if(v[Ke]===null){v[Ke]=ce,Te=Ke;break}if(Te===-1)break}let be=M[Te];be&&be.connect(ce)}}let J=new N,R=new N;function V(K,ie,ce){J.setFromMatrixPosition(ie.matrixWorld),R.setFromMatrixPosition(ce.matrixWorld);let Te=J.distanceTo(R),be=ie.projectionMatrix.elements,Ke=ce.projectionMatrix.elements,Et=be[14]/(be[10]-1),et=be[14]/(be[10]+1),ft=(be[9]+1)/be[5],D=(be[9]-1)/be[5],Je=(be[8]-1)/be[0],Ye=(Ke[8]+1)/Ke[0],gt=Et*Je,Ce=Et*Ye,Mt=Te/(-Je+Ye),Oe=Mt*-Je;if(ie.matrixWorld.decompose(K.position,K.quaternion,K.scale),K.translateX(Oe),K.translateZ(Mt),K.matrixWorld.compose(K.position,K.quaternion,K.scale),K.matrixWorldInverse.copy(K.matrixWorld).invert(),be[10]===-1)K.projectionMatrix.copy(ie.projectionMatrix),K.projectionMatrixInverse.copy(ie.projectionMatrixInverse);else{let Qe=Et+Mt,C=et+Mt,w=gt-Oe,H=Ce+(Te-Oe),te=ft*et/C*Qe,re=D*et/C*Qe;K.projectionMatrix.makePerspective(w,H,te,re,Qe,C),K.projectionMatrixInverse.copy(K.projectionMatrix).invert()}}function j(K,ie){ie===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(ie.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(s===null)return;let ie=K.near,ce=K.far;x.texture!==null&&(x.depthNear>0&&(ie=x.depthNear),x.depthFar>0&&(ce=x.depthFar)),O.near=_.near=T.near=ie,O.far=_.far=T.far=ce,(G!==O.near||q!==O.far)&&(s.updateRenderState({depthNear:O.near,depthFar:O.far}),G=O.near,q=O.far),O.layers.mask=K.layers.mask|6,T.layers.mask=O.layers.mask&3,_.layers.mask=O.layers.mask&5;let Te=K.parent,be=O.cameras;j(O,Te);for(let Ke=0;Ke<be.length;Ke++)j(be[Ke],Te);be.length===2?V(O,T,_):O.projectionMatrix.copy(T.projectionMatrix),le(K,O,Te)};function le(K,ie,ce){ce===null?K.matrix.copy(ie.matrixWorld):(K.matrix.copy(ce.matrixWorld),K.matrix.invert(),K.matrix.multiply(ie.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(ie.projectionMatrix),K.projectionMatrixInverse.copy(ie.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=dr*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(K){l=K,f!==null&&(f.fixedFoveation=K),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=K)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(O)},this.getCameraTexture=function(K){return m[K]};let De=null;function it(K,ie){if(h=ie.getViewerPose(c||a),p=ie,h!==null){let ce=h.views;d!==null&&(e.setRenderTargetFramebuffer(S,d.framebuffer),e.setRenderTarget(S));let Te=!1;ce.length!==O.cameras.length&&(O.cameras.length=0,Te=!0);for(let et=0;et<ce.length;et++){let ft=ce[et],D=null;if(d!==null)D=d.getViewport(ft);else{let Ye=u.getViewSubImage(f,ft);D=Ye.viewport,et===0&&(e.setRenderTargetTextures(S,Ye.colorTexture,Ye.depthStencilTexture),e.setRenderTarget(S))}let Je=k[et];Je===void 0&&(Je=new tn,Je.layers.enable(et),Je.viewport=new Tt,k[et]=Je),Je.matrix.fromArray(ft.transform.matrix),Je.matrix.decompose(Je.position,Je.quaternion,Je.scale),Je.projectionMatrix.fromArray(ft.projectionMatrix),Je.projectionMatrixInverse.copy(Je.projectionMatrix).invert(),Je.viewport.set(D.x,D.y,D.width,D.height),et===0&&(O.matrix.copy(Je.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),Te===!0&&O.cameras.push(Je)}let be=s.enabledFeatures;if(be&&be.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&g){u=i.getBinding();let et=u.getDepthInformation(ce[0]);et&&et.isValid&&et.texture&&x.init(et,s.renderState)}if(be&&be.includes("camera-access")&&g){e.state.unbindTexture(),u=i.getBinding();for(let et=0;et<ce.length;et++){let ft=ce[et].camera;if(ft){let D=m[ft];D||(D=new Da,m[ft]=D);let Je=u.getCameraImage(ft);D.sourceTexture=Je}}}}for(let ce=0;ce<M.length;ce++){let Te=v[ce],be=M[ce];Te!==null&&be!==void 0&&be.update(Te,ie,c||a)}De&&De(K,ie),ie.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:ie}),p=null}let Ge=new y0;Ge.setAnimationLoop(it),this.setAnimationLoop=function(K){De=K},this.dispose=function(){}}},As=new pn,E1=new nt;function A1(n,e){function t(x,m){x.matrixAutoUpdate===!0&&x.updateMatrix(),m.value.copy(x.matrix)}function i(x,m){m.color.getRGB(x.fogColor.value,wu(n)),m.isFog?(x.fogNear.value=m.near,x.fogFar.value=m.far):m.isFogExp2&&(x.fogDensity.value=m.density)}function s(x,m,y,b,S){m.isMeshBasicMaterial||m.isMeshLambertMaterial?r(x,m):m.isMeshToonMaterial?(r(x,m),u(x,m)):m.isMeshPhongMaterial?(r(x,m),h(x,m)):m.isMeshStandardMaterial?(r(x,m),f(x,m),m.isMeshPhysicalMaterial&&d(x,m,S)):m.isMeshMatcapMaterial?(r(x,m),p(x,m)):m.isMeshDepthMaterial?r(x,m):m.isMeshDistanceMaterial?(r(x,m),g(x,m)):m.isMeshNormalMaterial?r(x,m):m.isLineBasicMaterial?(a(x,m),m.isLineDashedMaterial&&o(x,m)):m.isPointsMaterial?l(x,m,y,b):m.isSpriteMaterial?c(x,m):m.isShadowMaterial?(x.color.value.copy(m.color),x.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(x,m){x.opacity.value=m.opacity,m.color&&x.diffuse.value.copy(m.color),m.emissive&&x.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(x.map.value=m.map,t(m.map,x.mapTransform)),m.alphaMap&&(x.alphaMap.value=m.alphaMap,t(m.alphaMap,x.alphaMapTransform)),m.bumpMap&&(x.bumpMap.value=m.bumpMap,t(m.bumpMap,x.bumpMapTransform),x.bumpScale.value=m.bumpScale,m.side===$t&&(x.bumpScale.value*=-1)),m.normalMap&&(x.normalMap.value=m.normalMap,t(m.normalMap,x.normalMapTransform),x.normalScale.value.copy(m.normalScale),m.side===$t&&x.normalScale.value.negate()),m.displacementMap&&(x.displacementMap.value=m.displacementMap,t(m.displacementMap,x.displacementMapTransform),x.displacementScale.value=m.displacementScale,x.displacementBias.value=m.displacementBias),m.emissiveMap&&(x.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,x.emissiveMapTransform)),m.specularMap&&(x.specularMap.value=m.specularMap,t(m.specularMap,x.specularMapTransform)),m.alphaTest>0&&(x.alphaTest.value=m.alphaTest);let y=e.get(m),b=y.envMap,S=y.envMapRotation;b&&(x.envMap.value=b,As.copy(S),As.x*=-1,As.y*=-1,As.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(As.y*=-1,As.z*=-1),x.envMapRotation.value.setFromMatrix4(E1.makeRotationFromEuler(As)),x.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,x.reflectivity.value=m.reflectivity,x.ior.value=m.ior,x.refractionRatio.value=m.refractionRatio),m.lightMap&&(x.lightMap.value=m.lightMap,x.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,x.lightMapTransform)),m.aoMap&&(x.aoMap.value=m.aoMap,x.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,x.aoMapTransform))}function a(x,m){x.diffuse.value.copy(m.color),x.opacity.value=m.opacity,m.map&&(x.map.value=m.map,t(m.map,x.mapTransform))}function o(x,m){x.dashSize.value=m.dashSize,x.totalSize.value=m.dashSize+m.gapSize,x.scale.value=m.scale}function l(x,m,y,b){x.diffuse.value.copy(m.color),x.opacity.value=m.opacity,x.size.value=m.size*y,x.scale.value=b*.5,m.map&&(x.map.value=m.map,t(m.map,x.uvTransform)),m.alphaMap&&(x.alphaMap.value=m.alphaMap,t(m.alphaMap,x.alphaMapTransform)),m.alphaTest>0&&(x.alphaTest.value=m.alphaTest)}function c(x,m){x.diffuse.value.copy(m.color),x.opacity.value=m.opacity,x.rotation.value=m.rotation,m.map&&(x.map.value=m.map,t(m.map,x.mapTransform)),m.alphaMap&&(x.alphaMap.value=m.alphaMap,t(m.alphaMap,x.alphaMapTransform)),m.alphaTest>0&&(x.alphaTest.value=m.alphaTest)}function h(x,m){x.specular.value.copy(m.specular),x.shininess.value=Math.max(m.shininess,1e-4)}function u(x,m){m.gradientMap&&(x.gradientMap.value=m.gradientMap)}function f(x,m){x.metalness.value=m.metalness,m.metalnessMap&&(x.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,x.metalnessMapTransform)),x.roughness.value=m.roughness,m.roughnessMap&&(x.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,x.roughnessMapTransform)),m.envMap&&(x.envMapIntensity.value=m.envMapIntensity)}function d(x,m,y){x.ior.value=m.ior,m.sheen>0&&(x.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),x.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(x.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,x.sheenColorMapTransform)),m.sheenRoughnessMap&&(x.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,x.sheenRoughnessMapTransform))),m.clearcoat>0&&(x.clearcoat.value=m.clearcoat,x.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(x.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,x.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(x.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,x.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(x.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,x.clearcoatNormalMapTransform),x.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===$t&&x.clearcoatNormalScale.value.negate())),m.dispersion>0&&(x.dispersion.value=m.dispersion),m.iridescence>0&&(x.iridescence.value=m.iridescence,x.iridescenceIOR.value=m.iridescenceIOR,x.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],x.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(x.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,x.iridescenceMapTransform)),m.iridescenceThicknessMap&&(x.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,x.iridescenceThicknessMapTransform))),m.transmission>0&&(x.transmission.value=m.transmission,x.transmissionSamplerMap.value=y.texture,x.transmissionSamplerSize.value.set(y.width,y.height),m.transmissionMap&&(x.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,x.transmissionMapTransform)),x.thickness.value=m.thickness,m.thicknessMap&&(x.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,x.thicknessMapTransform)),x.attenuationDistance.value=m.attenuationDistance,x.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(x.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(x.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,x.anisotropyMapTransform))),x.specularIntensity.value=m.specularIntensity,x.specularColor.value.copy(m.specularColor),m.specularColorMap&&(x.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,x.specularColorMapTransform)),m.specularIntensityMap&&(x.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,x.specularIntensityMapTransform))}function p(x,m){m.matcap&&(x.matcap.value=m.matcap)}function g(x,m){let y=e.get(m).light;x.referencePosition.value.setFromMatrixPosition(y.matrixWorld),x.nearDistance.value=y.shadow.camera.near,x.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function C1(n,e,t,i){let s={},r={},a=[],o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(y,b){let S=b.program;i.uniformBlockBinding(y,S)}function c(y,b){let S=s[y.id];S===void 0&&(p(y),S=h(y),s[y.id]=S,y.addEventListener("dispose",x));let M=b.program;i.updateUBOMapping(y,M);let v=e.render.frame;r[y.id]!==v&&(f(y),r[y.id]=v)}function h(y){let b=u();y.__bindingPointIndex=b;let S=n.createBuffer(),M=y.__size,v=y.usage;return n.bindBuffer(n.UNIFORM_BUFFER,S),n.bufferData(n.UNIFORM_BUFFER,M,v),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,b,S),S}function u(){for(let y=0;y<o;y++)if(a.indexOf(y)===-1)return a.push(y),y;return at("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(y){let b=s[y.id],S=y.uniforms,M=y.__cache;n.bindBuffer(n.UNIFORM_BUFFER,b);for(let v=0,A=S.length;v<A;v++){let P=Array.isArray(S[v])?S[v]:[S[v]];for(let T=0,_=P.length;T<_;T++){let k=P[T];if(d(k,v,T,M)===!0){let O=k.__offset,G=Array.isArray(k.value)?k.value:[k.value],q=0;for(let ee=0;ee<G.length;ee++){let Q=G[ee],ue=g(Q);typeof Q=="number"||typeof Q=="boolean"?(k.__data[0]=Q,n.bufferSubData(n.UNIFORM_BUFFER,O+q,k.__data)):Q.isMatrix3?(k.__data[0]=Q.elements[0],k.__data[1]=Q.elements[1],k.__data[2]=Q.elements[2],k.__data[3]=0,k.__data[4]=Q.elements[3],k.__data[5]=Q.elements[4],k.__data[6]=Q.elements[5],k.__data[7]=0,k.__data[8]=Q.elements[6],k.__data[9]=Q.elements[7],k.__data[10]=Q.elements[8],k.__data[11]=0):(Q.toArray(k.__data,q),q+=ue.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,O,k.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function d(y,b,S,M){let v=y.value,A=b+"_"+S;if(M[A]===void 0)return typeof v=="number"||typeof v=="boolean"?M[A]=v:M[A]=v.clone(),!0;{let P=M[A];if(typeof v=="number"||typeof v=="boolean"){if(P!==v)return M[A]=v,!0}else if(P.equals(v)===!1)return P.copy(v),!0}return!1}function p(y){let b=y.uniforms,S=0,M=16;for(let A=0,P=b.length;A<P;A++){let T=Array.isArray(b[A])?b[A]:[b[A]];for(let _=0,k=T.length;_<k;_++){let O=T[_],G=Array.isArray(O.value)?O.value:[O.value];for(let q=0,ee=G.length;q<ee;q++){let Q=G[q],ue=g(Q),J=S%M,R=J%ue.boundary,V=J+R;S+=R,V!==0&&M-V<ue.storage&&(S+=M-V),O.__data=new Float32Array(ue.storage/Float32Array.BYTES_PER_ELEMENT),O.__offset=S,S+=ue.storage}}}let v=S%M;return v>0&&(S+=M-v),y.__size=S,y.__cache={},this}function g(y){let b={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(b.boundary=4,b.storage=4):y.isVector2?(b.boundary=8,b.storage=8):y.isVector3||y.isColor?(b.boundary=16,b.storage=12):y.isVector4?(b.boundary=16,b.storage=16):y.isMatrix3?(b.boundary=48,b.storage=48):y.isMatrix4?(b.boundary=64,b.storage=64):y.isTexture?He("WebGLRenderer: Texture samplers can not be part of an uniforms group."):He("WebGLRenderer: Unsupported uniform value type.",y),b}function x(y){let b=y.target;b.removeEventListener("dispose",x);let S=a.indexOf(b.__bindingPointIndex);a.splice(S,1),n.deleteBuffer(s[b.id]),delete s[b.id],delete r[b.id]}function m(){for(let y in s)n.deleteBuffer(s[y]);a=[],s={},r={}}return{bind:l,update:c,dispose:m}}var R1=new Uint16Array([11481,15204,11534,15171,11808,15015,12385,14843,12894,14716,13396,14600,13693,14483,13976,14366,14237,14171,14405,13961,14511,13770,14605,13598,14687,13444,14760,13305,14822,13066,14876,12857,14923,12675,14963,12517,14997,12379,15025,12230,15049,12023,15070,11843,15086,11687,15100,11551,15111,11433,15120,11330,15127,11217,15132,11060,15135,10922,15138,10801,15139,10695,15139,10600,13012,14923,13020,14917,13064,14886,13176,14800,13349,14666,13513,14526,13724,14398,13960,14230,14200,14020,14383,13827,14488,13651,14583,13491,14667,13348,14740,13132,14803,12908,14856,12713,14901,12542,14938,12394,14968,12241,14992,12017,15010,11822,15024,11654,15034,11507,15041,11380,15044,11269,15044,11081,15042,10913,15037,10764,15031,10635,15023,10520,15014,10419,15003,10330,13657,14676,13658,14673,13670,14660,13698,14622,13750,14547,13834,14442,13956,14317,14112,14093,14291,13889,14407,13704,14499,13538,14586,13389,14664,13201,14733,12966,14792,12758,14842,12577,14882,12418,14915,12272,14940,12033,14959,11826,14972,11646,14980,11490,14983,11355,14983,11212,14979,11008,14971,10830,14961,10675,14950,10540,14936,10420,14923,10315,14909,10204,14894,10041,14089,14460,14090,14459,14096,14452,14112,14431,14141,14388,14186,14305,14252,14130,14341,13941,14399,13756,14467,13585,14539,13430,14610,13272,14677,13026,14737,12808,14790,12617,14833,12449,14869,12303,14896,12065,14916,11845,14929,11655,14937,11490,14939,11347,14936,11184,14930,10970,14921,10783,14912,10621,14900,10480,14885,10356,14867,10247,14848,10062,14827,9894,14805,9745,14400,14208,14400,14206,14402,14198,14406,14174,14415,14122,14427,14035,14444,13913,14469,13767,14504,13613,14548,13463,14598,13324,14651,13082,14704,12858,14752,12658,14795,12483,14831,12330,14860,12106,14881,11875,14895,11675,14903,11501,14905,11351,14903,11178,14900,10953,14892,10757,14880,10589,14865,10442,14847,10313,14827,10162,14805,9965,14782,9792,14757,9642,14731,9507,14562,13883,14562,13883,14563,13877,14566,13862,14570,13830,14576,13773,14584,13689,14595,13582,14613,13461,14637,13336,14668,13120,14704,12897,14741,12695,14776,12516,14808,12358,14835,12150,14856,11910,14870,11701,14878,11519,14882,11361,14884,11187,14880,10951,14871,10748,14858,10572,14842,10418,14823,10286,14801,10099,14777,9897,14751,9722,14725,9567,14696,9430,14666,9309,14702,13604,14702,13604,14702,13600,14703,13591,14705,13570,14707,13533,14709,13477,14712,13400,14718,13305,14727,13106,14743,12907,14762,12716,14784,12539,14807,12380,14827,12190,14844,11943,14855,11727,14863,11539,14870,11376,14871,11204,14868,10960,14858,10748,14845,10565,14829,10406,14809,10269,14786,10058,14761,9852,14734,9671,14705,9512,14674,9374,14641,9253,14608,9076,14821,13366,14821,13365,14821,13364,14821,13358,14821,13344,14821,13320,14819,13252,14817,13145,14815,13011,14814,12858,14817,12698,14823,12539,14832,12389,14841,12214,14850,11968,14856,11750,14861,11558,14866,11390,14867,11226,14862,10972,14853,10754,14840,10565,14823,10401,14803,10259,14780,10032,14754,9820,14725,9635,14694,9473,14661,9333,14627,9203,14593,8988,14557,8798,14923,13014,14922,13014,14922,13012,14922,13004,14920,12987,14919,12957,14915,12907,14909,12834,14902,12738,14894,12623,14888,12498,14883,12370,14880,12203,14878,11970,14875,11759,14873,11569,14874,11401,14872,11243,14865,10986,14855,10762,14842,10568,14825,10401,14804,10255,14781,10017,14754,9799,14725,9611,14692,9445,14658,9301,14623,9139,14587,8920,14548,8729,14509,8562,15008,12672,15008,12672,15008,12671,15007,12667,15005,12656,15001,12637,14997,12605,14989,12556,14978,12490,14966,12407,14953,12313,14940,12136,14927,11934,14914,11742,14903,11563,14896,11401,14889,11247,14879,10992,14866,10767,14851,10570,14833,10400,14812,10252,14789,10007,14761,9784,14731,9592,14698,9424,14663,9279,14627,9088,14588,8868,14548,8676,14508,8508,14467,8360,15080,12386,15080,12386,15079,12385,15078,12383,15076,12378,15072,12367,15066,12347,15057,12315,15045,12253,15030,12138,15012,11998,14993,11845,14972,11685,14951,11530,14935,11383,14920,11228,14904,10981,14887,10762,14870,10567,14850,10397,14827,10248,14803,9997,14774,9771,14743,9578,14710,9407,14674,9259,14637,9048,14596,8826,14555,8632,14514,8464,14471,8317,14427,8182,15139,12008,15139,12008,15138,12008,15137,12007,15135,12003,15130,11990,15124,11969,15115,11929,15102,11872,15086,11794,15064,11693,15041,11581,15013,11459,14987,11336,14966,11170,14944,10944,14921,10738,14898,10552,14875,10387,14850,10239,14824,9983,14794,9758,14762,9563,14728,9392,14692,9244,14653,9014,14611,8791,14569,8597,14526,8427,14481,8281,14436,8110,14391,7885,15188,11617,15188,11617,15187,11617,15186,11618,15183,11617,15179,11612,15173,11601,15163,11581,15150,11546,15133,11495,15110,11427,15083,11346,15051,11246,15024,11057,14996,10868,14967,10687,14938,10517,14911,10362,14882,10206,14853,9956,14821,9737,14787,9543,14752,9375,14715,9228,14675,8980,14632,8760,14589,8565,14544,8395,14498,8248,14451,8049,14404,7824,14357,7630,15228,11298,15228,11298,15227,11299,15226,11301,15223,11303,15219,11302,15213,11299,15204,11290,15191,11271,15174,11217,15150,11129,15119,11015,15087,10886,15057,10744,15024,10599,14990,10455,14957,10318,14924,10143,14891,9911,14856,9701,14820,9516,14782,9352,14744,9200,14703,8946,14659,8725,14615,8533,14568,8366,14521,8220,14472,7992,14423,7770,14374,7578,14315,7408,15260,10819,15260,10819,15259,10822,15258,10826,15256,10832,15251,10836,15246,10841,15237,10838,15225,10821,15207,10788,15183,10734,15151,10660,15120,10571,15087,10469,15049,10359,15012,10249,14974,10041,14937,9837,14900,9647,14860,9475,14820,9320,14779,9147,14736,8902,14691,8688,14646,8499,14598,8335,14549,8189,14499,7940,14448,7720,14397,7529,14347,7363,14256,7218,15285,10410,15285,10411,15285,10413,15284,10418,15282,10425,15278,10434,15272,10442,15264,10449,15252,10445,15235,10433,15210,10403,15179,10358,15149,10301,15113,10218,15073,10059,15033,9894,14991,9726,14951,9565,14909,9413,14865,9273,14822,9073,14777,8845,14730,8641,14682,8459,14633,8300,14583,8129,14531,7883,14479,7670,14426,7482,14373,7321,14305,7176,14201,6939,15305,9939,15305,9940,15305,9945,15304,9955,15302,9967,15298,9989,15293,10010,15286,10033,15274,10044,15258,10045,15233,10022,15205,9975,15174,9903,15136,9808,15095,9697,15053,9578,15009,9451,14965,9327,14918,9198,14871,8973,14825,8766,14775,8579,14725,8408,14675,8259,14622,8058,14569,7821,14515,7615,14460,7435,14405,7276,14350,7108,14256,6866,14149,6653,15321,9444,15321,9445,15321,9448,15320,9458,15317,9470,15314,9490,15310,9515,15302,9540,15292,9562,15276,9579,15251,9577,15226,9559,15195,9519,15156,9463,15116,9389,15071,9304,15025,9208,14978,9023,14927,8838,14878,8661,14827,8496,14774,8344,14722,8206,14667,7973,14612,7749,14556,7555,14499,7382,14443,7229,14385,7025,14322,6791,14210,6588,14100,6409,15333,8920,15333,8921,15332,8927,15332,8943,15329,8965,15326,9002,15322,9048,15316,9106,15307,9162,15291,9204,15267,9221,15244,9221,15212,9196,15175,9134,15133,9043,15088,8930,15040,8801,14990,8665,14938,8526,14886,8391,14830,8261,14775,8087,14719,7866,14661,7664,14603,7482,14544,7322,14485,7178,14426,6936,14367,6713,14281,6517,14166,6348,14054,6198,15341,8360,15341,8361,15341,8366,15341,8379,15339,8399,15336,8431,15332,8473,15326,8527,15318,8585,15302,8632,15281,8670,15258,8690,15227,8690,15191,8664,15149,8612,15104,8543,15055,8456,15001,8360,14948,8259,14892,8122,14834,7923,14776,7734,14716,7558,14656,7397,14595,7250,14534,7070,14472,6835,14410,6628,14350,6443,14243,6283,14125,6135,14010,5889,15348,7715,15348,7717,15348,7725,15347,7745,15345,7780,15343,7836,15339,7905,15334,8e3,15326,8103,15310,8193,15293,8239,15270,8270,15240,8287,15204,8283,15163,8260,15118,8223,15067,8143,15014,8014,14958,7873,14899,7723,14839,7573,14778,7430,14715,7293,14652,7164,14588,6931,14524,6720,14460,6531,14396,6362,14330,6210,14207,6015,14086,5781,13969,5576,15352,7114,15352,7116,15352,7128,15352,7159,15350,7195,15348,7237,15345,7299,15340,7374,15332,7457,15317,7544,15301,7633,15280,7703,15251,7754,15216,7775,15176,7767,15131,7733,15079,7670,15026,7588,14967,7492,14906,7387,14844,7278,14779,7171,14714,6965,14648,6770,14581,6587,14515,6420,14448,6269,14382,6123,14299,5881,14172,5665,14049,5477,13929,5310,15355,6329,15355,6330,15355,6339,15355,6362,15353,6410,15351,6472,15349,6572,15344,6688,15337,6835,15323,6985,15309,7142,15287,7220,15260,7277,15226,7310,15188,7326,15142,7318,15090,7285,15036,7239,14976,7177,14914,7045,14849,6892,14782,6736,14714,6581,14645,6433,14576,6293,14506,6164,14438,5946,14369,5733,14270,5540,14140,5369,14014,5216,13892,5043,15357,5483,15357,5484,15357,5496,15357,5528,15356,5597,15354,5692,15351,5835,15347,6011,15339,6195,15328,6317,15314,6446,15293,6566,15268,6668,15235,6746,15197,6796,15152,6811,15101,6790,15046,6748,14985,6673,14921,6583,14854,6479,14785,6371,14714,6259,14643,6149,14571,5946,14499,5750,14428,5567,14358,5401,14242,5250,14109,5111,13980,4870,13856,4657,15359,4555,15359,4557,15358,4573,15358,4633,15357,4715,15355,4841,15353,5061,15349,5216,15342,5391,15331,5577,15318,5770,15299,5967,15274,6150,15243,6223,15206,6280,15161,6310,15111,6317,15055,6300,14994,6262,14928,6208,14860,6141,14788,5994,14715,5838,14641,5684,14566,5529,14492,5384,14418,5247,14346,5121,14216,4892,14079,4682,13948,4496,13822,4330,15359,3498,15359,3501,15359,3520,15359,3598,15358,3719,15356,3860,15355,4137,15351,4305,15344,4563,15334,4809,15321,5116,15303,5273,15280,5418,15250,5547,15214,5653,15170,5722,15120,5761,15064,5763,15002,5733,14935,5673,14865,5597,14792,5504,14716,5400,14640,5294,14563,5185,14486,5041,14410,4841,14335,4655,14191,4482,14051,4325,13918,4183,13790,4012,15360,2282,15360,2285,15360,2306,15360,2401,15359,2547,15357,2748,15355,3103,15352,3349,15345,3675,15336,4020,15324,4272,15307,4496,15285,4716,15255,4908,15220,5086,15178,5170,15128,5214,15072,5234,15010,5231,14943,5206,14871,5166,14796,5102,14718,4971,14639,4833,14559,4687,14480,4541,14402,4401,14315,4268,14167,4142,14025,3958,13888,3747,13759,3556,15360,923,15360,925,15360,946,15360,1052,15359,1214,15357,1494,15356,1892,15352,2274,15346,2663,15338,3099,15326,3393,15309,3679,15288,3980,15260,4183,15226,4325,15185,4437,15136,4517,15080,4570,15018,4591,14950,4581,14877,4545,14800,4485,14720,4411,14638,4325,14556,4231,14475,4136,14395,3988,14297,3803,14145,3628,13999,3465,13861,3314,13729,3177,15360,263,15360,264,15360,272,15360,325,15359,407,15358,548,15356,780,15352,1144,15347,1580,15339,2099,15328,2425,15312,2795,15292,3133,15264,3329,15232,3517,15191,3689,15143,3819,15088,3923,15025,3978,14956,3999,14882,3979,14804,3931,14722,3855,14639,3756,14554,3645,14470,3529,14388,3409,14279,3289,14124,3173,13975,3055,13834,2848,13701,2658,15360,49,15360,49,15360,52,15360,75,15359,111,15358,201,15356,283,15353,519,15348,726,15340,1045,15329,1415,15314,1795,15295,2173,15269,2410,15237,2649,15197,2866,15150,3054,15095,3140,15032,3196,14963,3228,14888,3236,14808,3224,14725,3191,14639,3146,14553,3088,14466,2976,14382,2836,14262,2692,14103,2549,13952,2409,13808,2278,13674,2154,15360,4,15360,4,15360,4,15360,13,15359,33,15358,59,15357,112,15353,199,15348,302,15341,456,15331,628,15316,827,15297,1082,15272,1332,15241,1601,15202,1851,15156,2069,15101,2172,15039,2256,14970,2314,14894,2348,14813,2358,14728,2344,14640,2311,14551,2263,14463,2203,14376,2133,14247,2059,14084,1915,13930,1761,13784,1609,13648,1464,15360,0,15360,0,15360,0,15360,3,15359,18,15358,26,15357,53,15354,80,15348,97,15341,165,15332,238,15318,326,15299,427,15275,529,15245,654,15207,771,15161,885,15108,994,15046,1089,14976,1170,14900,1229,14817,1266,14731,1284,14641,1282,14550,1260,14460,1223,14370,1174,14232,1116,14066,1050,13909,981,13761,910,13623,839]),Ii=null;function P1(){return Ii===null&&(Ii=new Pi(R1,32,32,ec,Ss),Ii.minFilter=Mn,Ii.magFilter=Mn,Ii.wrapS=hi,Ii.wrapT=hi,Ii.generateMipmaps=!1,Ii.needsUpdate=!0),Ii}var Nc=class{constructor(e={}){let{canvas:t=Bp(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1}=e;this.isWebGLRenderer=!0;let d;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=i.getContextAttributes().alpha}else d=a;let p=new Set([nc,tc,Ql]),g=new Set([Qn,Ji,Tr,Er,Jl,jl]),x=new Uint32Array(4),m=new Int32Array(4),y=null,b=null,S=[],M=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=jn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let v=this,A=!1;this._outputColorSpace=en;let P=0,T=0,_=null,k=-1,O=null,G=new Tt,q=new Tt,ee=null,Q=new Ie(0),ue=0,J=t.width,R=t.height,V=1,j=null,le=null,De=new Tt(0,0,J,R),it=new Tt(0,0,J,R),Ge=!1,K=new br,ie=!1,ce=!1,Te=new nt,be=new N,Ke=new Tt,Et={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},et=!1;function ft(){return _===null?V:1}let D=i;function Je(E,z){return t.getContext(E,z)}try{let E={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"181"}`),t.addEventListener("webglcontextlost",oe,!1),t.addEventListener("webglcontextrestored",se,!1),t.addEventListener("webglcontextcreationerror",Re,!1),D===null){let z="webgl2";if(D=Je(z,E),D===null)throw Je(z)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(E){throw E("WebGLRenderer: "+E.message),E}let Ye,gt,Ce,Mt,Oe,Qe,C,w,H,te,re,Y,Ne,ge,ze,Le,ae,de,$e,Ve,Se,Ze,F,ye;function fe(){Ye=new $b(D),Ye.init(),Ze=new S1(D,Ye),gt=new Fb(D,Ye,e,Ze),Ce=new _1(D,Ye),gt.reversedDepthBuffer&&f&&Ce.buffers.depth.setReversed(!0),Mt=new Zb(D),Oe=new l1,Qe=new M1(D,Ye,Ce,Oe,gt,Ze,Mt),C=new zb(v),w=new Xb(v),H=new Qg(D),F=new Nb(D,H),te=new qb(D,H,Mt,F),re=new Jb(D,te,H,Mt),$e=new Kb(D,gt,Qe),Le=new Ob(Oe),Y=new o1(v,C,w,Ye,gt,F,Le),Ne=new A1(v,Oe),ge=new h1,ze=new x1(Ye),de=new Db(v,C,w,Ce,re,d,l),ae=new v1(v,re,gt),ye=new C1(D,Mt,gt,Ce),Ve=new Ub(D,Ye,Mt),Se=new Yb(D,Ye,Mt),Mt.programs=Y.programs,v.capabilities=gt,v.extensions=Ye,v.properties=Oe,v.renderLists=ge,v.shadowMap=ae,v.state=Ce,v.info=Mt}fe();let pe=new Vu(v,D);this.xr=pe,this.getContext=function(){return D},this.getContextAttributes=function(){return D.getContextAttributes()},this.forceContextLoss=function(){let E=Ye.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){let E=Ye.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return V},this.setPixelRatio=function(E){E!==void 0&&(V=E,this.setSize(J,R,!1))},this.getSize=function(E){return E.set(J,R)},this.setSize=function(E,z,W=!0){if(pe.isPresenting){He("WebGLRenderer: Can't change size while VR device is presenting.");return}J=E,R=z,t.width=Math.floor(E*V),t.height=Math.floor(z*V),W===!0&&(t.style.width=E+"px",t.style.height=z+"px"),this.setViewport(0,0,E,z)},this.getDrawingBufferSize=function(E){return E.set(J*V,R*V).floor()},this.setDrawingBufferSize=function(E,z,W){J=E,R=z,V=W,t.width=Math.floor(E*W),t.height=Math.floor(z*W),this.setViewport(0,0,E,z)},this.getCurrentViewport=function(E){return E.copy(G)},this.getViewport=function(E){return E.copy(De)},this.setViewport=function(E,z,W,X){E.isVector4?De.set(E.x,E.y,E.z,E.w):De.set(E,z,W,X),Ce.viewport(G.copy(De).multiplyScalar(V).round())},this.getScissor=function(E){return E.copy(it)},this.setScissor=function(E,z,W,X){E.isVector4?it.set(E.x,E.y,E.z,E.w):it.set(E,z,W,X),Ce.scissor(q.copy(it).multiplyScalar(V).round())},this.getScissorTest=function(){return Ge},this.setScissorTest=function(E){Ce.setScissorTest(Ge=E)},this.setOpaqueSort=function(E){j=E},this.setTransparentSort=function(E){le=E},this.getClearColor=function(E){return E.copy(de.getClearColor())},this.setClearColor=function(){de.setClearColor(...arguments)},this.getClearAlpha=function(){return de.getClearAlpha()},this.setClearAlpha=function(){de.setClearAlpha(...arguments)},this.clear=function(E=!0,z=!0,W=!0){let X=0;if(E){let B=!1;if(_!==null){let he=_.texture.format;B=p.has(he)}if(B){let he=_.texture.type,Me=g.has(he),Pe=de.getClearColor(),Ee=de.getClearAlpha(),We=Pe.r,qe=Pe.g,Fe=Pe.b;Me?(x[0]=We,x[1]=qe,x[2]=Fe,x[3]=Ee,D.clearBufferuiv(D.COLOR,0,x)):(m[0]=We,m[1]=qe,m[2]=Fe,m[3]=Ee,D.clearBufferiv(D.COLOR,0,m))}else X|=D.COLOR_BUFFER_BIT}z&&(X|=D.DEPTH_BUFFER_BIT),W&&(X|=D.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),D.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",oe,!1),t.removeEventListener("webglcontextrestored",se,!1),t.removeEventListener("webglcontextcreationerror",Re,!1),de.dispose(),ge.dispose(),ze.dispose(),Oe.dispose(),C.dispose(),w.dispose(),re.dispose(),F.dispose(),ye.dispose(),Y.dispose(),pe.dispose(),pe.removeEventListener("sessionstart",fd),pe.removeEventListener("sessionend",pd),ns.stop()};function oe(E){E.preventDefault(),_a("WebGLRenderer: Context Lost."),A=!0}function se(){_a("WebGLRenderer: Context Restored."),A=!1;let E=Mt.autoReset,z=ae.enabled,W=ae.autoUpdate,X=ae.needsUpdate,B=ae.type;fe(),Mt.autoReset=E,ae.enabled=z,ae.autoUpdate=W,ae.needsUpdate=X,ae.type=B}function Re(E){at("WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function je(E){let z=E.target;z.removeEventListener("dispose",je),At(z)}function At(E){bt(E),Oe.remove(E)}function bt(E){let z=Oe.get(E).programs;z!==void 0&&(z.forEach(function(W){Y.releaseProgram(W)}),E.isShaderMaterial&&Y.releaseShaderCache(E))}this.renderBufferDirect=function(E,z,W,X,B,he){z===null&&(z=Et);let Me=B.isMesh&&B.matrixWorld.determinant()<0,Pe=om(E,z,W,X,B);Ce.setMaterial(X,Me);let Ee=W.index,We=1;if(X.wireframe===!0){if(Ee=te.getWireframeAttribute(W),Ee===void 0)return;We=2}let qe=W.drawRange,Fe=W.attributes.position,ct=qe.start*We,_t=(qe.start+qe.count)*We;he!==null&&(ct=Math.max(ct,he.start*We),_t=Math.min(_t,(he.start+he.count)*We)),Ee!==null?(ct=Math.max(ct,0),_t=Math.min(_t,Ee.count)):Fe!=null&&(ct=Math.max(ct,0),_t=Math.min(_t,Fe.count));let Nt=_t-ct;if(Nt<0||Nt===1/0)return;F.setup(B,X,Pe,W,Ee);let Ut,St=Ve;if(Ee!==null&&(Ut=H.get(Ee),St=Se,St.setIndex(Ut)),B.isMesh)X.wireframe===!0?(Ce.setLineWidth(X.wireframeLinewidth*ft()),St.setMode(D.LINES)):St.setMode(D.TRIANGLES);else if(B.isLine){let Be=X.linewidth;Be===void 0&&(Be=1),Ce.setLineWidth(Be*ft()),B.isLineSegments?St.setMode(D.LINES):B.isLineLoop?St.setMode(D.LINE_LOOP):St.setMode(D.LINE_STRIP)}else B.isPoints?St.setMode(D.POINTS):B.isSprite&&St.setMode(D.TRIANGLES);if(B.isBatchedMesh)if(B._multiDrawInstances!==null)ur("WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),St.renderMultiDrawInstances(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount,B._multiDrawInstances);else if(Ye.get("WEBGL_multi_draw"))St.renderMultiDraw(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount);else{let Be=B._multiDrawStarts,It=B._multiDrawCounts,pt=B._multiDrawCount,yn=Ee?H.get(Ee).bytesPerElement:1,Ls=Oe.get(X).currentProgram.getUniforms();for(let vn=0;vn<pt;vn++)Ls.setValue(D,"_gl_DrawID",vn),St.render(Be[vn]/yn,It[vn])}else if(B.isInstancedMesh)St.renderInstances(ct,Nt,B.count);else if(W.isInstancedBufferGeometry){let Be=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,It=Math.min(W.instanceCount,Be);St.renderInstances(ct,Nt,It)}else St.render(ct,Nt)};function si(E,z,W){E.transparent===!0&&E.side===ln&&E.forceSinglePass===!1?(E.side=$t,E.needsUpdate=!0,mo(E,z,W),E.side=Ai,E.needsUpdate=!0,mo(E,z,W),E.side=ln):mo(E,z,W)}this.compile=function(E,z,W=null){W===null&&(W=E),b=ze.get(W),b.init(z),M.push(b),W.traverseVisible(function(B){B.isLight&&B.layers.test(z.layers)&&(b.pushLight(B),B.castShadow&&b.pushShadow(B))}),E!==W&&E.traverseVisible(function(B){B.isLight&&B.layers.test(z.layers)&&(b.pushLight(B),B.castShadow&&b.pushShadow(B))}),b.setupLights();let X=new Set;return E.traverse(function(B){if(!(B.isMesh||B.isPoints||B.isLine||B.isSprite))return;let he=B.material;if(he)if(Array.isArray(he))for(let Me=0;Me<he.length;Me++){let Pe=he[Me];si(Pe,W,B),X.add(Pe)}else si(he,W,B),X.add(he)}),b=M.pop(),X},this.compileAsync=function(E,z,W=null){let X=this.compile(E,z,W);return new Promise(B=>{function he(){if(X.forEach(function(Me){Oe.get(Me).currentProgram.isReady()&&X.delete(Me)}),X.size===0){B(E);return}setTimeout(he,10)}Ye.get("KHR_parallel_shader_compile")!==null?he():setTimeout(he,10)})};let zn=null;function am(E){zn&&zn(E)}function fd(){ns.stop()}function pd(){ns.start()}let ns=new y0;ns.setAnimationLoop(am),typeof self<"u"&&ns.setContext(self),this.setAnimationLoop=function(E){zn=E,pe.setAnimationLoop(E),E===null?ns.stop():ns.start()},pe.addEventListener("sessionstart",fd),pe.addEventListener("sessionend",pd),this.render=function(E,z){if(z!==void 0&&z.isCamera!==!0){at("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(A===!0)return;if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),z.parent===null&&z.matrixWorldAutoUpdate===!0&&z.updateMatrixWorld(),pe.enabled===!0&&pe.isPresenting===!0&&(pe.cameraAutoUpdate===!0&&pe.updateCamera(z),z=pe.getCamera()),E.isScene===!0&&E.onBeforeRender(v,E,z,_),b=ze.get(E,M.length),b.init(z),M.push(b),Te.multiplyMatrices(z.projectionMatrix,z.matrixWorldInverse),K.setFromProjectionMatrix(Te,$n,z.reversedDepth),ce=this.localClippingEnabled,ie=Le.init(this.clippingPlanes,ce),y=ge.get(E,S.length),y.init(),S.push(y),pe.enabled===!0&&pe.isPresenting===!0){let he=v.xr.getDepthSensingMesh();he!==null&&jc(he,z,-1/0,v.sortObjects)}jc(E,z,0,v.sortObjects),y.finish(),v.sortObjects===!0&&y.sort(j,le),et=pe.enabled===!1||pe.isPresenting===!1||pe.hasDepthSensing()===!1,et&&de.addToRenderList(y,E),this.info.render.frame++,ie===!0&&Le.beginShadows();let W=b.state.shadowsArray;ae.render(W,E,z),ie===!0&&Le.endShadows(),this.info.autoReset===!0&&this.info.reset();let X=y.opaque,B=y.transmissive;if(b.setupLights(),z.isArrayCamera){let he=z.cameras;if(B.length>0)for(let Me=0,Pe=he.length;Me<Pe;Me++){let Ee=he[Me];xd(X,B,E,Ee)}et&&de.render(E);for(let Me=0,Pe=he.length;Me<Pe;Me++){let Ee=he[Me];md(y,E,Ee,Ee.viewport)}}else B.length>0&&xd(X,B,E,z),et&&de.render(E),md(y,E,z);_!==null&&T===0&&(Qe.updateMultisampleRenderTarget(_),Qe.updateRenderTargetMipmap(_)),E.isScene===!0&&E.onAfterRender(v,E,z),F.resetDefaultState(),k=-1,O=null,M.pop(),M.length>0?(b=M[M.length-1],ie===!0&&Le.setGlobalState(v.clippingPlanes,b.state.camera)):b=null,S.pop(),S.length>0?y=S[S.length-1]:y=null};function jc(E,z,W,X){if(E.visible===!1)return;if(E.layers.test(z.layers)){if(E.isGroup)W=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(z);else if(E.isLight)b.pushLight(E),E.castShadow&&b.pushShadow(E);else if(E.isSprite){if(!E.frustumCulled||K.intersectsSprite(E)){X&&Ke.setFromMatrixPosition(E.matrixWorld).applyMatrix4(Te);let Me=re.update(E),Pe=E.material;Pe.visible&&y.push(E,Me,Pe,W,Ke.z,null)}}else if((E.isMesh||E.isLine||E.isPoints)&&(!E.frustumCulled||K.intersectsObject(E))){let Me=re.update(E),Pe=E.material;if(X&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),Ke.copy(E.boundingSphere.center)):(Me.boundingSphere===null&&Me.computeBoundingSphere(),Ke.copy(Me.boundingSphere.center)),Ke.applyMatrix4(E.matrixWorld).applyMatrix4(Te)),Array.isArray(Pe)){let Ee=Me.groups;for(let We=0,qe=Ee.length;We<qe;We++){let Fe=Ee[We],ct=Pe[Fe.materialIndex];ct&&ct.visible&&y.push(E,Me,ct,W,Ke.z,Fe)}}else Pe.visible&&y.push(E,Me,Pe,W,Ke.z,null)}}let he=E.children;for(let Me=0,Pe=he.length;Me<Pe;Me++)jc(he[Me],z,W,X)}function md(E,z,W,X){let{opaque:B,transmissive:he,transparent:Me}=E;b.setupLightsView(W),ie===!0&&Le.setGlobalState(v.clippingPlanes,W),X&&Ce.viewport(G.copy(X)),B.length>0&&po(B,z,W),he.length>0&&po(he,z,W),Me.length>0&&po(Me,z,W),Ce.buffers.depth.setTest(!0),Ce.buffers.depth.setMask(!0),Ce.buffers.color.setMask(!0),Ce.setPolygonOffset(!1)}function xd(E,z,W,X){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;b.state.transmissionRenderTarget[X.id]===void 0&&(b.state.transmissionRenderTarget[X.id]=new ui(1,1,{generateMipmaps:!0,type:Ye.has("EXT_color_buffer_half_float")||Ye.has("EXT_color_buffer_float")?Ss:Qn,minFilter:Ki,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:dt.workingColorSpace}));let he=b.state.transmissionRenderTarget[X.id],Me=X.viewport||G;he.setSize(Me.z*v.transmissionResolutionScale,Me.w*v.transmissionResolutionScale);let Pe=v.getRenderTarget(),Ee=v.getActiveCubeFace(),We=v.getActiveMipmapLevel();v.setRenderTarget(he),v.getClearColor(Q),ue=v.getClearAlpha(),ue<1&&v.setClearColor(16777215,.5),v.clear(),et&&de.render(W);let qe=v.toneMapping;v.toneMapping=jn;let Fe=X.viewport;if(X.viewport!==void 0&&(X.viewport=void 0),b.setupLightsView(X),ie===!0&&Le.setGlobalState(v.clippingPlanes,X),po(E,W,X),Qe.updateMultisampleRenderTarget(he),Qe.updateRenderTargetMipmap(he),Ye.has("WEBGL_multisampled_render_to_texture")===!1){let ct=!1;for(let _t=0,Nt=z.length;_t<Nt;_t++){let Ut=z[_t],{object:St,geometry:Be,material:It,group:pt}=Ut;if(It.side===ln&&St.layers.test(X.layers)){let yn=It.side;It.side=$t,It.needsUpdate=!0,gd(St,W,X,Be,It,pt),It.side=yn,It.needsUpdate=!0,ct=!0}}ct===!0&&(Qe.updateMultisampleRenderTarget(he),Qe.updateRenderTargetMipmap(he))}v.setRenderTarget(Pe,Ee,We),v.setClearColor(Q,ue),Fe!==void 0&&(X.viewport=Fe),v.toneMapping=qe}function po(E,z,W){let X=z.isScene===!0?z.overrideMaterial:null;for(let B=0,he=E.length;B<he;B++){let Me=E[B],{object:Pe,geometry:Ee,group:We}=Me,qe=Me.material;qe.allowOverride===!0&&X!==null&&(qe=X),Pe.layers.test(W.layers)&&gd(Pe,z,W,Ee,qe,We)}}function gd(E,z,W,X,B,he){E.onBeforeRender(v,z,W,X,B,he),E.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),B.onBeforeRender(v,z,W,X,E,he),B.transparent===!0&&B.side===ln&&B.forceSinglePass===!1?(B.side=$t,B.needsUpdate=!0,v.renderBufferDirect(W,z,X,B,E,he),B.side=Ai,B.needsUpdate=!0,v.renderBufferDirect(W,z,X,B,E,he),B.side=ln):v.renderBufferDirect(W,z,X,B,E,he),E.onAfterRender(v,z,W,X,B,he)}function mo(E,z,W){z.isScene!==!0&&(z=Et);let X=Oe.get(E),B=b.state.lights,he=b.state.shadowsArray,Me=B.state.version,Pe=Y.getParameters(E,B.state,he,z,W),Ee=Y.getProgramCacheKey(Pe),We=X.programs;X.environment=E.isMeshStandardMaterial?z.environment:null,X.fog=z.fog,X.envMap=(E.isMeshStandardMaterial?w:C).get(E.envMap||X.environment),X.envMapRotation=X.environment!==null&&E.envMap===null?z.environmentRotation:E.envMapRotation,We===void 0&&(E.addEventListener("dispose",je),We=new Map,X.programs=We);let qe=We.get(Ee);if(qe!==void 0){if(X.currentProgram===qe&&X.lightsStateVersion===Me)return vd(E,Pe),qe}else Pe.uniforms=Y.getUniforms(E),E.onBeforeCompile(Pe,v),qe=Y.acquireProgram(Pe,Ee),We.set(Ee,qe),X.uniforms=Pe.uniforms;let Fe=X.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(Fe.clippingPlanes=Le.uniform),vd(E,Pe),X.needsLights=cm(E),X.lightsStateVersion=Me,X.needsLights&&(Fe.ambientLightColor.value=B.state.ambient,Fe.lightProbe.value=B.state.probe,Fe.directionalLights.value=B.state.directional,Fe.directionalLightShadows.value=B.state.directionalShadow,Fe.spotLights.value=B.state.spot,Fe.spotLightShadows.value=B.state.spotShadow,Fe.rectAreaLights.value=B.state.rectArea,Fe.ltc_1.value=B.state.rectAreaLTC1,Fe.ltc_2.value=B.state.rectAreaLTC2,Fe.pointLights.value=B.state.point,Fe.pointLightShadows.value=B.state.pointShadow,Fe.hemisphereLights.value=B.state.hemi,Fe.directionalShadowMap.value=B.state.directionalShadowMap,Fe.directionalShadowMatrix.value=B.state.directionalShadowMatrix,Fe.spotShadowMap.value=B.state.spotShadowMap,Fe.spotLightMatrix.value=B.state.spotLightMatrix,Fe.spotLightMap.value=B.state.spotLightMap,Fe.pointShadowMap.value=B.state.pointShadowMap,Fe.pointShadowMatrix.value=B.state.pointShadowMatrix),X.currentProgram=qe,X.uniformsList=null,qe}function yd(E){if(E.uniformsList===null){let z=E.currentProgram.getUniforms();E.uniformsList=Pr.seqWithValue(z.seq,E.uniforms)}return E.uniformsList}function vd(E,z){let W=Oe.get(E);W.outputColorSpace=z.outputColorSpace,W.batching=z.batching,W.batchingColor=z.batchingColor,W.instancing=z.instancing,W.instancingColor=z.instancingColor,W.instancingMorph=z.instancingMorph,W.skinning=z.skinning,W.morphTargets=z.morphTargets,W.morphNormals=z.morphNormals,W.morphColors=z.morphColors,W.morphTargetsCount=z.morphTargetsCount,W.numClippingPlanes=z.numClippingPlanes,W.numIntersection=z.numClipIntersection,W.vertexAlphas=z.vertexAlphas,W.vertexTangents=z.vertexTangents,W.toneMapping=z.toneMapping}function om(E,z,W,X,B){z.isScene!==!0&&(z=Et),Qe.resetTextureUnits();let he=z.fog,Me=X.isMeshStandardMaterial?z.environment:null,Pe=_===null?v.outputColorSpace:_.isXRRenderTarget===!0?_.texture.colorSpace:ms,Ee=(X.isMeshStandardMaterial?w:C).get(X.envMap||Me),We=X.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,qe=!!W.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),Fe=!!W.morphAttributes.position,ct=!!W.morphAttributes.normal,_t=!!W.morphAttributes.color,Nt=jn;X.toneMapped&&(_===null||_.isXRRenderTarget===!0)&&(Nt=v.toneMapping);let Ut=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,St=Ut!==void 0?Ut.length:0,Be=Oe.get(X),It=b.state.lights;if(ie===!0&&(ce===!0||E!==O)){let rn=E===O&&X.id===k;Le.setState(X,E,rn)}let pt=!1;X.version===Be.__version?(Be.needsLights&&Be.lightsStateVersion!==It.state.version||Be.outputColorSpace!==Pe||B.isBatchedMesh&&Be.batching===!1||!B.isBatchedMesh&&Be.batching===!0||B.isBatchedMesh&&Be.batchingColor===!0&&B.colorTexture===null||B.isBatchedMesh&&Be.batchingColor===!1&&B.colorTexture!==null||B.isInstancedMesh&&Be.instancing===!1||!B.isInstancedMesh&&Be.instancing===!0||B.isSkinnedMesh&&Be.skinning===!1||!B.isSkinnedMesh&&Be.skinning===!0||B.isInstancedMesh&&Be.instancingColor===!0&&B.instanceColor===null||B.isInstancedMesh&&Be.instancingColor===!1&&B.instanceColor!==null||B.isInstancedMesh&&Be.instancingMorph===!0&&B.morphTexture===null||B.isInstancedMesh&&Be.instancingMorph===!1&&B.morphTexture!==null||Be.envMap!==Ee||X.fog===!0&&Be.fog!==he||Be.numClippingPlanes!==void 0&&(Be.numClippingPlanes!==Le.numPlanes||Be.numIntersection!==Le.numIntersection)||Be.vertexAlphas!==We||Be.vertexTangents!==qe||Be.morphTargets!==Fe||Be.morphNormals!==ct||Be.morphColors!==_t||Be.toneMapping!==Nt||Be.morphTargetsCount!==St)&&(pt=!0):(pt=!0,Be.__version=X.version);let yn=Be.currentProgram;pt===!0&&(yn=mo(X,z,B));let Ls=!1,vn=!1,Vr=!1,Lt=yn.getUniforms(),cn=Be.uniforms;if(Ce.useProgram(yn.program)&&(Ls=!0,vn=!0,Vr=!0),X.id!==k&&(k=X.id,vn=!0),Ls||O!==E){Ce.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),Lt.setValue(D,"projectionMatrix",E.projectionMatrix),Lt.setValue(D,"viewMatrix",E.matrixWorldInverse);let hn=Lt.map.cameraPosition;hn!==void 0&&hn.setValue(D,be.setFromMatrixPosition(E.matrixWorld)),gt.logarithmicDepthBuffer&&Lt.setValue(D,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&Lt.setValue(D,"isOrthographic",E.isOrthographicCamera===!0),O!==E&&(O=E,vn=!0,Vr=!0)}if(B.isSkinnedMesh){Lt.setOptional(D,B,"bindMatrix"),Lt.setOptional(D,B,"bindMatrixInverse");let rn=B.skeleton;rn&&(rn.boneTexture===null&&rn.computeBoneTexture(),Lt.setValue(D,"boneTexture",rn.boneTexture,Qe))}B.isBatchedMesh&&(Lt.setOptional(D,B,"batchingTexture"),Lt.setValue(D,"batchingTexture",B._matricesTexture,Qe),Lt.setOptional(D,B,"batchingIdTexture"),Lt.setValue(D,"batchingIdTexture",B._indirectTexture,Qe),Lt.setOptional(D,B,"batchingColorTexture"),B._colorsTexture!==null&&Lt.setValue(D,"batchingColorTexture",B._colorsTexture,Qe));let An=W.morphAttributes;if((An.position!==void 0||An.normal!==void 0||An.color!==void 0)&&$e.update(B,W,yn),(vn||Be.receiveShadow!==B.receiveShadow)&&(Be.receiveShadow=B.receiveShadow,Lt.setValue(D,"receiveShadow",B.receiveShadow)),X.isMeshGouraudMaterial&&X.envMap!==null&&(cn.envMap.value=Ee,cn.flipEnvMap.value=Ee.isCubeTexture&&Ee.isRenderTargetTexture===!1?-1:1),X.isMeshStandardMaterial&&X.envMap===null&&z.environment!==null&&(cn.envMapIntensity.value=z.environmentIntensity),cn.dfgLUT!==void 0&&(cn.dfgLUT.value=P1()),vn&&(Lt.setValue(D,"toneMappingExposure",v.toneMappingExposure),Be.needsLights&&lm(cn,Vr),he&&X.fog===!0&&Ne.refreshFogUniforms(cn,he),Ne.refreshMaterialUniforms(cn,X,V,R,b.state.transmissionRenderTarget[E.id]),Pr.upload(D,yd(Be),cn,Qe)),X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(Pr.upload(D,yd(Be),cn,Qe),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&Lt.setValue(D,"center",B.center),Lt.setValue(D,"modelViewMatrix",B.modelViewMatrix),Lt.setValue(D,"normalMatrix",B.normalMatrix),Lt.setValue(D,"modelMatrix",B.matrixWorld),X.isShaderMaterial||X.isRawShaderMaterial){let rn=X.uniformsGroups;for(let hn=0,Qc=rn.length;hn<Qc;hn++){let is=rn[hn];ye.update(is,yn),ye.bind(is,yn)}}return yn}function lm(E,z){E.ambientLightColor.needsUpdate=z,E.lightProbe.needsUpdate=z,E.directionalLights.needsUpdate=z,E.directionalLightShadows.needsUpdate=z,E.pointLights.needsUpdate=z,E.pointLightShadows.needsUpdate=z,E.spotLights.needsUpdate=z,E.spotLightShadows.needsUpdate=z,E.rectAreaLights.needsUpdate=z,E.hemisphereLights.needsUpdate=z}function cm(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return P},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return _},this.setRenderTargetTextures=function(E,z,W){let X=Oe.get(E);X.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,X.__autoAllocateDepthBuffer===!1&&(X.__useRenderToTexture=!1),Oe.get(E.texture).__webglTexture=z,Oe.get(E.depthTexture).__webglTexture=X.__autoAllocateDepthBuffer?void 0:W,X.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,z){let W=Oe.get(E);W.__webglFramebuffer=z,W.__useDefaultFramebuffer=z===void 0};let hm=D.createFramebuffer();this.setRenderTarget=function(E,z=0,W=0){_=E,P=z,T=W;let X=!0,B=null,he=!1,Me=!1;if(E){let Ee=Oe.get(E);if(Ee.__useDefaultFramebuffer!==void 0)Ce.bindFramebuffer(D.FRAMEBUFFER,null),X=!1;else if(Ee.__webglFramebuffer===void 0)Qe.setupRenderTarget(E);else if(Ee.__hasExternalTextures)Qe.rebindTextures(E,Oe.get(E.texture).__webglTexture,Oe.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){let Fe=E.depthTexture;if(Ee.__boundDepthTexture!==Fe){if(Fe!==null&&Oe.has(Fe)&&(E.width!==Fe.image.width||E.height!==Fe.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Qe.setupDepthRenderbuffer(E)}}let We=E.texture;(We.isData3DTexture||We.isDataArrayTexture||We.isCompressedArrayTexture)&&(Me=!0);let qe=Oe.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(qe[z])?B=qe[z][W]:B=qe[z],he=!0):E.samples>0&&Qe.useMultisampledRTT(E)===!1?B=Oe.get(E).__webglMultisampledFramebuffer:Array.isArray(qe)?B=qe[W]:B=qe,G.copy(E.viewport),q.copy(E.scissor),ee=E.scissorTest}else G.copy(De).multiplyScalar(V).floor(),q.copy(it).multiplyScalar(V).floor(),ee=Ge;if(W!==0&&(B=hm),Ce.bindFramebuffer(D.FRAMEBUFFER,B)&&X&&Ce.drawBuffers(E,B),Ce.viewport(G),Ce.scissor(q),Ce.setScissorTest(ee),he){let Ee=Oe.get(E.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_CUBE_MAP_POSITIVE_X+z,Ee.__webglTexture,W)}else if(Me){let Ee=z;for(let We=0;We<E.textures.length;We++){let qe=Oe.get(E.textures[We]);D.framebufferTextureLayer(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0+We,qe.__webglTexture,W,Ee)}}else if(E!==null&&W!==0){let Ee=Oe.get(E.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,Ee.__webglTexture,W)}k=-1},this.readRenderTargetPixels=function(E,z,W,X,B,he,Me,Pe=0){if(!(E&&E.isWebGLRenderTarget)){at("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ee=Oe.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&Me!==void 0&&(Ee=Ee[Me]),Ee){Ce.bindFramebuffer(D.FRAMEBUFFER,Ee);try{let We=E.textures[Pe],qe=We.format,Fe=We.type;if(!gt.textureFormatReadable(qe)){at("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!gt.textureTypeReadable(Fe)){at("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}z>=0&&z<=E.width-X&&W>=0&&W<=E.height-B&&(E.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+Pe),D.readPixels(z,W,X,B,Ze.convert(qe),Ze.convert(Fe),he))}finally{let We=_!==null?Oe.get(_).__webglFramebuffer:null;Ce.bindFramebuffer(D.FRAMEBUFFER,We)}}},this.readRenderTargetPixelsAsync=async function(E,z,W,X,B,he,Me,Pe=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ee=Oe.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&Me!==void 0&&(Ee=Ee[Me]),Ee)if(z>=0&&z<=E.width-X&&W>=0&&W<=E.height-B){Ce.bindFramebuffer(D.FRAMEBUFFER,Ee);let We=E.textures[Pe],qe=We.format,Fe=We.type;if(!gt.textureFormatReadable(qe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!gt.textureTypeReadable(Fe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let ct=D.createBuffer();D.bindBuffer(D.PIXEL_PACK_BUFFER,ct),D.bufferData(D.PIXEL_PACK_BUFFER,he.byteLength,D.STREAM_READ),E.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+Pe),D.readPixels(z,W,X,B,Ze.convert(qe),Ze.convert(Fe),0);let _t=_!==null?Oe.get(_).__webglFramebuffer:null;Ce.bindFramebuffer(D.FRAMEBUFFER,_t);let Nt=D.fenceSync(D.SYNC_GPU_COMMANDS_COMPLETE,0);return D.flush(),await Vp(D,Nt,4),D.bindBuffer(D.PIXEL_PACK_BUFFER,ct),D.getBufferSubData(D.PIXEL_PACK_BUFFER,0,he),D.deleteBuffer(ct),D.deleteSync(Nt),he}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,z=null,W=0){let X=Math.pow(2,-W),B=Math.floor(E.image.width*X),he=Math.floor(E.image.height*X),Me=z!==null?z.x:0,Pe=z!==null?z.y:0;Qe.setTexture2D(E,0),D.copyTexSubImage2D(D.TEXTURE_2D,W,0,0,Me,Pe,B,he),Ce.unbindTexture()};let um=D.createFramebuffer(),dm=D.createFramebuffer();this.copyTextureToTexture=function(E,z,W=null,X=null,B=0,he=null){he===null&&(B!==0?(ur("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),he=B,B=0):he=0);let Me,Pe,Ee,We,qe,Fe,ct,_t,Nt,Ut=E.isCompressedTexture?E.mipmaps[he]:E.image;if(W!==null)Me=W.max.x-W.min.x,Pe=W.max.y-W.min.y,Ee=W.isBox3?W.max.z-W.min.z:1,We=W.min.x,qe=W.min.y,Fe=W.isBox3?W.min.z:0;else{let An=Math.pow(2,-B);Me=Math.floor(Ut.width*An),Pe=Math.floor(Ut.height*An),E.isDataArrayTexture?Ee=Ut.depth:E.isData3DTexture?Ee=Math.floor(Ut.depth*An):Ee=1,We=0,qe=0,Fe=0}X!==null?(ct=X.x,_t=X.y,Nt=X.z):(ct=0,_t=0,Nt=0);let St=Ze.convert(z.format),Be=Ze.convert(z.type),It;z.isData3DTexture?(Qe.setTexture3D(z,0),It=D.TEXTURE_3D):z.isDataArrayTexture||z.isCompressedArrayTexture?(Qe.setTexture2DArray(z,0),It=D.TEXTURE_2D_ARRAY):(Qe.setTexture2D(z,0),It=D.TEXTURE_2D),D.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,z.flipY),D.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,z.premultiplyAlpha),D.pixelStorei(D.UNPACK_ALIGNMENT,z.unpackAlignment);let pt=D.getParameter(D.UNPACK_ROW_LENGTH),yn=D.getParameter(D.UNPACK_IMAGE_HEIGHT),Ls=D.getParameter(D.UNPACK_SKIP_PIXELS),vn=D.getParameter(D.UNPACK_SKIP_ROWS),Vr=D.getParameter(D.UNPACK_SKIP_IMAGES);D.pixelStorei(D.UNPACK_ROW_LENGTH,Ut.width),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,Ut.height),D.pixelStorei(D.UNPACK_SKIP_PIXELS,We),D.pixelStorei(D.UNPACK_SKIP_ROWS,qe),D.pixelStorei(D.UNPACK_SKIP_IMAGES,Fe);let Lt=E.isDataArrayTexture||E.isData3DTexture,cn=z.isDataArrayTexture||z.isData3DTexture;if(E.isDepthTexture){let An=Oe.get(E),rn=Oe.get(z),hn=Oe.get(An.__renderTarget),Qc=Oe.get(rn.__renderTarget);Ce.bindFramebuffer(D.READ_FRAMEBUFFER,hn.__webglFramebuffer),Ce.bindFramebuffer(D.DRAW_FRAMEBUFFER,Qc.__webglFramebuffer);for(let is=0;is<Ee;is++)Lt&&(D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Oe.get(E).__webglTexture,B,Fe+is),D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Oe.get(z).__webglTexture,he,Nt+is)),D.blitFramebuffer(We,qe,Me,Pe,ct,_t,Me,Pe,D.DEPTH_BUFFER_BIT,D.NEAREST);Ce.bindFramebuffer(D.READ_FRAMEBUFFER,null),Ce.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else if(B!==0||E.isRenderTargetTexture||Oe.has(E)){let An=Oe.get(E),rn=Oe.get(z);Ce.bindFramebuffer(D.READ_FRAMEBUFFER,um),Ce.bindFramebuffer(D.DRAW_FRAMEBUFFER,dm);for(let hn=0;hn<Ee;hn++)Lt?D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,An.__webglTexture,B,Fe+hn):D.framebufferTexture2D(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,An.__webglTexture,B),cn?D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,rn.__webglTexture,he,Nt+hn):D.framebufferTexture2D(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,rn.__webglTexture,he),B!==0?D.blitFramebuffer(We,qe,Me,Pe,ct,_t,Me,Pe,D.COLOR_BUFFER_BIT,D.NEAREST):cn?D.copyTexSubImage3D(It,he,ct,_t,Nt+hn,We,qe,Me,Pe):D.copyTexSubImage2D(It,he,ct,_t,We,qe,Me,Pe);Ce.bindFramebuffer(D.READ_FRAMEBUFFER,null),Ce.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else cn?E.isDataTexture||E.isData3DTexture?D.texSubImage3D(It,he,ct,_t,Nt,Me,Pe,Ee,St,Be,Ut.data):z.isCompressedArrayTexture?D.compressedTexSubImage3D(It,he,ct,_t,Nt,Me,Pe,Ee,St,Ut.data):D.texSubImage3D(It,he,ct,_t,Nt,Me,Pe,Ee,St,Be,Ut):E.isDataTexture?D.texSubImage2D(D.TEXTURE_2D,he,ct,_t,Me,Pe,St,Be,Ut.data):E.isCompressedTexture?D.compressedTexSubImage2D(D.TEXTURE_2D,he,ct,_t,Ut.width,Ut.height,St,Ut.data):D.texSubImage2D(D.TEXTURE_2D,he,ct,_t,Me,Pe,St,Be,Ut);D.pixelStorei(D.UNPACK_ROW_LENGTH,pt),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,yn),D.pixelStorei(D.UNPACK_SKIP_PIXELS,Ls),D.pixelStorei(D.UNPACK_SKIP_ROWS,vn),D.pixelStorei(D.UNPACK_SKIP_IMAGES,Vr),he===0&&z.generateMipmaps&&D.generateMipmap(It),Ce.unbindTexture()},this.initRenderTarget=function(E){Oe.get(E).__webglFramebuffer===void 0&&Qe.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?Qe.setTextureCube(E,0):E.isData3DTexture?Qe.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?Qe.setTexture2DArray(E,0):Qe.setTexture2D(E,0),Ce.unbindTexture()},this.resetState=function(){P=0,T=0,_=null,Ce.reset(),F.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return $n}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=dt._getDrawingBufferColorSpace(e),t.unpackColorSpace=dt._getUnpackColorSpace()}};function Ft(n,e=!1){let t=n[0].index!==null,i=new Set(Object.keys(n[0].attributes)),s=new Set(Object.keys(n[0].morphAttributes)),r={},a={},o=n[0].morphTargetsRelative,l=new Dt,c=0;for(let h=0;h<n.length;++h){let u=n[h],f=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let d in u.attributes){if(!i.has(d))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+d+'" attribute exists among all geometries, or in none of them.'),null;r[d]===void 0&&(r[d]=[]),r[d].push(u.attributes[d]),f++}if(f!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let d in u.morphAttributes){if(!s.has(d))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;a[d]===void 0&&(a[d]=[]),a[d].push(u.morphAttributes[d])}if(e){let d;if(t)d=u.index.count;else if(u.attributes.position!==void 0)d=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,d,h),c+=d}}if(t){let h=0,u=[];for(let f=0;f<n.length;++f){let d=n[f].index;for(let p=0;p<d.count;++p)u.push(d.getX(p)+h);h+=n[f].attributes.position.count}l.setIndex(u)}for(let h in r){let u=S0(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in a){let u=a[h][0].length;if(u===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let f=0;f<u;++f){let d=[];for(let g=0;g<a[h].length;++g)d.push(a[h][g][f]);let p=S0(d);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(p)}}return l}function S0(n){let e,t,i,s=-1,r=0;for(let c=0;c<n.length;++c){let h=n[c];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=h.normalized),i!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}let a=new e(r),o=new Rt(a,t,i),l=0;for(let c=0;c<n.length;++c){let h=n[c];if(h.isInterleavedBufferAttribute){let u=l/t;for(let f=0,d=h.count;f<d;f++)for(let p=0;p<t;p++){let g=h.getComponent(f,p);o.setComponent(f+u,p,g)}}else a.set(h.array,l);l+=h.count*t}return s!==void 0&&(o.gpuType=s),o}var lo=new N;function On(n,e,t,i,s,r){let a=2*Math.PI*s/4,o=Math.max(r-2*s,0),l=Math.PI/4;lo.copy(e),lo[i]=0,lo.normalize();let c=.5*a/(a+o),h=1-lo.angleTo(n)/l;return Math.sign(lo[t])===1?h*c:o/(a+o)+c+c*(1-h)}var Oc=class n extends Ln{constructor(e=1,t=1,i=1,s=2,r=.1){let a=s*2+1;if(r=Math.min(e/2,t/2,i/2,r),super(1,1,1,a,a,a),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:i,segments:s,radius:r},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let l=new N,c=new N,h=new N(e,t,i).divideScalar(2).subScalar(r),u=this.attributes.position.array,f=this.attributes.normal.array,d=this.attributes.uv.array,p=u.length/6,g=new N,x=.5/a;for(let m=0,y=0;m<u.length;m+=3,y+=2)switch(l.fromArray(u,m),c.copy(l),c.x-=Math.sign(c.x)*x,c.y-=Math.sign(c.y)*x,c.z-=Math.sign(c.z)*x,c.normalize(),u[m+0]=h.x*Math.sign(l.x)+c.x*r,u[m+1]=h.y*Math.sign(l.y)+c.y*r,u[m+2]=h.z*Math.sign(l.z)+c.z*r,f[m+0]=c.x,f[m+1]=c.y,f[m+2]=c.z,Math.floor(m/p)){case 0:g.set(1,0,0),d[y+0]=On(g,c,"z","y",r,i),d[y+1]=1-On(g,c,"y","z",r,t);break;case 1:g.set(-1,0,0),d[y+0]=1-On(g,c,"z","y",r,i),d[y+1]=1-On(g,c,"y","z",r,t);break;case 2:g.set(0,1,0),d[y+0]=1-On(g,c,"x","z",r,e),d[y+1]=On(g,c,"z","x",r,i);break;case 3:g.set(0,-1,0),d[y+0]=1-On(g,c,"x","z",r,e),d[y+1]=1-On(g,c,"z","x",r,i);break;case 4:g.set(0,0,1),d[y+0]=1-On(g,c,"x","y",r,e),d[y+1]=1-On(g,c,"y","x",r,t);break;case 5:g.set(0,0,-1),d[y+0]=On(g,c,"x","y",r,e),d[y+1]=1-On(g,c,"y","x",r,t);break}}static fromJSON(e){return new n(e.width,e.height,e.depth,e.segments,e.radius)}};var w0={sunset:{tint:16777215,fog:16758162,hemi:16773344,ground:8022682,hemiI:1.25,sun:16766888,sunI:1.9,disc:16773296},night:{tint:5924008,fog:4870026,hemi:13160703,ground:4866160,hemiI:1.05,sun:12110079,sunI:1.25,disc:15266047},dawn:{tint:14215423,fog:15979208,hemi:16777215,ground:9079464,hemiI:1.3,sun:16773328,sunI:1.7,disc:16777184},storm:{tint:8949928,fog:8028056,hemi:14212336,ground:5921394,hemiI:1.15,sun:13687039,sunI:1.35,disc:12634336}},T0=[15843965,9262372,16767416,13010498],E0=16758162,xt=3,Lr=(()=>{let n=new Pi(new Uint8Array([90,160,220,255]),4,1,ws);return n.minFilter=n.magFilter=Zt,n.needsUpdate=!0,n})(),L1=(()=>{let n=new Pi(new Uint8Array([165,212,242,255]),4,1,ws);return n.minFilter=n.magFilter=Zt,n.needsUpdate=!0,n})(),Hu=2826824,k1=16748454,D1=3809856,Dr={uFadeOn:{value:0},uFadeA:{value:new N},uFadeB:{value:new N}},N1=`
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
  }`;function kr(n){return n.onBeforeCompile=e=>{Object.assign(e.uniforms,Dr),e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
uniform float uFadeOn;
uniform vec3 uFadeA;
uniform vec3 uFadeB;`).replace("#include <begin_vertex>","#include <begin_vertex>"+N1)},n.customProgramCacheKey=()=>"sink",n}function U1(n,e){let t=n.index?n.toNonIndexed():n.clone();for(let a of Object.keys(t.attributes))a!=="position"&&a!=="normal"&&t.deleteAttribute(a);let i=new Ie(e),s=t.attributes.position.count,r=new Float32Array(s*3);for(let a=0;a<s;a++)r[a*3]=i.r,r[a*3+1]=i.g,r[a*3+2]=i.b;return t.setAttribute("color",new Rt(r,3)),t}function L(n,e,t,i,s,r,a={}){let o=U1(e,t),l=new nt().compose(new N(i,s,r),new fn().setFromEuler(new pn(a.rx||0,a.ry||0,a.rz||0)),new N(a.sx??a.s??1,a.sy??a.s??1,a.sz??a.s??1));if(o.applyMatrix4(l),a.bone!==void 0){let c=o.attributes.position.count,h=new Uint16Array(c*4),u=new Float32Array(c*4);for(let f=0;f<c;f++)h[f*4]=a.bone,u[f*4]=1;o.setAttribute("skinIndex",new xs(h,4)),o.setAttribute("skinWeight",new lt(u,4))}return n.push(o),o}var zc=1,mi=(n,e=5)=>Math.max(e,Math.round(n*zc)),I={box:(n,e,t)=>new Ln(n,e,t),boxSides:(n,e,t,i)=>{let s=new Ln(n,e,t),r=[];for(let a of s.groups)if(i.includes(a.materialIndex))for(let o=a.start;o<a.start+a.count;o++)r.push(s.index.array[o]);return s.setIndex(r),s.clearGroups(),s},rbox:(n,e,t,i=.08)=>new Oc(n,e,t,zc<1?1:2,Math.min(i,n/2-.001,e/2-.001,t/2-.001)),cyl:(n,e,t,i=16)=>new qi(n,e,t,mi(i)),sph:(n,e=16,t=12)=>new Nn(n,mi(e),mi(t,4)),hemi:n=>new Nn(n,mi(18),mi(9,4),0,Math.PI*2,0,Math.PI/2),cone:(n,e,t=12)=>new gs(n,e,mi(t)),torus:(n,e,t=Math.PI*2)=>new $a(n,e,mi(8,4),mi(24,8),t),cap:(n,e)=>new Na(n,e,mi(4,2),mi(10)),oct:n=>new Wa(n,0)};function Qi(n,e,t){let i=document.createElement("canvas");i.width=n,i.height=e,t(i.getContext("2d"),n,e);let s=new La(i);return s.colorSpace=en,s.anisotropy=4,s}function A0(){return Qi(64,64,n=>{let e=n.createRadialGradient(32,32,0,32,32,32);e.addColorStop(0,"rgba(255,255,255,1)"),e.addColorStop(.35,"rgba(255,255,255,0.5)"),e.addColorStop(1,"rgba(255,255,255,0)"),n.fillStyle=e,n.fillRect(0,0,64,64)})}function ti(n,e="#ffffff",t=1){let i=Qi(256,64,(r,a,o)=>{r.font='900 40px ui-rounded, "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif',r.textAlign="center",r.textBaseline="middle",r.lineWidth=10,r.strokeStyle="rgba(30,20,50,0.92)",r.lineJoin="round",r.strokeText(n,a/2,o/2+2),r.fillStyle=e,r.fillText(n,a/2,o/2+2)}),s=new $i(new Ri({map:i,transparent:!0,depthWrite:!1,fog:!1}));return s.scale.set(2.2*t,.55*t,1),s}function F1(n){let e=String(n).split(" "),t=[],i="";for(let o of e)(i+" "+o).trim().length>22&&i?(t.push(i),i=o):i=(i+" "+o).trim();i&&t.push(i);let s=t.slice(0,3),r=Qi(512,300,(o,l,c)=>{let u=50+s.length*52;o.fillStyle="#ffffff",o.strokeStyle="#241a3e",o.lineWidth=8;let f=34,d=12,p=l-12,g=14,x=14+u;o.beginPath(),o.moveTo(d+f,g),o.arcTo(p,g,p,x,f),o.arcTo(p,x,d,x,f),o.lineTo(l/2+22,x),o.lineTo(l/2,x+34),o.lineTo(l/2-22,x),o.arcTo(d,x,d,g,f),o.arcTo(d,g,p,g,f),o.closePath(),o.fill(),o.stroke(),o.fillStyle="#241a3e",o.font='800 40px ui-rounded, "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif',o.textAlign="center",o.textBaseline="middle",s.forEach((m,y)=>o.fillText(m,l/2,64+y*52))}),a=new $i(new Ri({map:r,transparent:!0,depthWrite:!1,depthTest:!1,fog:!1}));return a.scale.set(2.6,1.52,1),a.renderOrder=10,a}var C0=n=>"#"+n.toString(16).padStart(6,"0"),Bc=class{constructor(e){this.renderer=new Nc({canvas:e,antialias:!0,powerPreference:"high-performance",stencil:!1}),this.renderer.outputColorSpace=en,this.renderer.toneMapping=jn,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=Qa,this.scene=new Ca,this.scene.background=new Ie(E0),this.scene.fog=new Aa(E0,75,240),this.camera=new tn(55,1,.3,420),this.pixelBudget=1920*1080,this.renderScale=1,this.shadows=!0,this.reducedMotion=!1,this.time=0,this.shake=0,this.yaw=0,this.camMode="orbit",this.camPos=new N(we/2,30,Ae+20),this.camLook=new N(we/2,0,Ae/2),this.camSnap=!0,this.cut=null,this.glowTex=A0(),this.hemi=new Ka(16773344,8022682,1.25),this.sun=new ja(16766888,1.9),this.sun.castShadow=!0,this.sun.shadow.mapSize.set(2048,2048);let t=this.sun.shadow.camera;t.left=-24,t.right=24,t.top=24,t.bottom=-24,t.near=1,t.far=120,this.sun.shadow.bias=-6e-4,this.sun.shadow.normalBias=.03,this.scene.add(this.hemi,this.sun,this.sun.target),this.hemiSky=this.hemi.color.clone(),this.toonMat=kr(new Un({vertexColors:!0,gradientMap:Lr})),this.glowMat=kr(new Pt({vertexColors:!0})),this.buildSky(),zc=.55,this.buildCity(),this.buildMuseum(),zc=1,this.buildFx(),this.chars=[],this.guards=[]}buildSky(){let e=new Nn(380,32,16),t=e.attributes.position,i=new Float32Array(t.count*3),s=[[-.2,new Ie(16762010)],[0,new Ie(16752752)],[.12,new Ie(16747168)],[.35,new Ie(11565784)],[1,new Ie(3950264)]],r=new Ie;for(let l=0;l<t.count;l++){let c=t.getY(l)/380,h=0;for(;h<s.length-2&&c>s[h+1][0];)h++;let[u,f]=s[h],[d,p]=s[h+1];r.copy(f).lerp(p,Cr.clamp((c-u)/(d-u),0,1)),i.set([r.r,r.g,r.b],l*3)}e.setAttribute("color",new Rt(i,3));let a=new Xe(e,new Pt({vertexColors:!0,side:$t,fog:!1,depthWrite:!1}));a.renderOrder=-2,this.sky=a,this.scene.add(a);let o=new $i(new Ri({map:this.glowTex,color:16773296,fog:!1,depthWrite:!1,transparent:!0}));o.scale.set(150,150,1),o.position.set(-250,40,120),o.renderOrder=-1,this.sunDisc=o,this.sunDisc=o,this.scene.add(o)}buildCity(){let e=[];L(e,I.box(600,.2,600),7170698,we/2,-.7,Ae/2),L(e,I.box(we+14,.2,Ae+14),13221080,we/2,-.55,Ae/2),L(e,I.box(we+2,.5,Ae+2),15326408,we/2,-.26,Ae/2);for(let p=-60;p<we+70;p+=6)L(e,I.box(3,.02,.3),16773544,p,-.58,Ae+13),L(e,I.box(3,.02,.3),16773544,p,-.58,-13);for(let p=-4;p<=we+4;p+=7)for(let g of[-5,Ae+5])L(e,I.cyl(.18,.24,1.6,8),9067068,p,.2,g),L(e,I.sph(1.3,10,8),5227626,p,1.9,g,{sy:1.1});let t=new Xe(Ft(e),new Un({vertexColors:!0,gradientMap:Lr}));t.receiveShadow=!0,this.scene.add(t);let i=Qi(64,128,(p,g,x)=>{p.fillStyle="#ffffff",p.fillRect(0,0,g,x);for(let m=0;m<16;m++)for(let y=0;y<6;y++){let b=Math.random()<.45;p.fillStyle=b?Math.random()<.5?"#fff2b0":"#ffd38a":"#5a5a86",p.fillRect(4+y*10,4+m*7.8,6,4.5)}}),s=Qi(64,128,(p,g,x)=>{p.drawImage(i.image,0,0);let m=p.getImageData(0,0,g,x);for(let y=0;y<m.data.length;y+=4)m.data[y+2]<200&&m.data[y]>200||(m.data[y]=m.data[y+1]=m.data[y+2]=0);p.putImageData(m,0,0)}),r=new Ln(1,1,1);r.translate(0,.5,0);let a=new qa({map:i,emissiveMap:s,emissive:16777215,emissiveIntensity:.85}),o=[],l=7,c=()=>(l=l*16807%2147483647,l/2147483647);for(let p=0;p<320&&o.length<150;p++){let g=-90+c()*(we+180),x=-90+c()*(Ae+170);g>-22&&g<we+22&&x>-22&&x<Ae+22||o.push([g,x])}let h=new vr(r,a,o.length),u=new nt,f=new Ie,d=[9403094,7311320,14058160,8219320,10465504,12614352];o.forEach(([p,g],x)=>{let m=Math.hypot(p-we/2,g-Ae/2),y=8+c()*26+(m>70?c()*30:0),b=6+c()*7,S=6+c()*7;u.compose(new N(p,-.6,g),new fn,new N(b,y,S)),h.setMatrixAt(x,u),h.setColorAt(x,f.setHex(d[x%d.length]))}),this.scene.add(h)}buildMuseum(){let e=[],t=[],i=(M,v)=>M>=0&&v>=0&&M<we&&v<Ae&&Fi[v*we+M]===1,s=[14673140,13818092];for(let M=0;M<Ae;M++)for(let v=0;v<we;v++){if(!i(v,M))continue;let A=Bs[M*we+v],P=A>=0?Bn[A].floor:s;L(e,I.boxSides(1,.1,1,[2]),P[v+M&1],v+.5,-.05,M+.5)}let r=Us[0];L(t,I.box(r.w-2,.02,.12),16765503,r.x+r.w/2,.028,r.z+r.h/2);let a=(M,v)=>{if(i(M,v))return!1;for(let A=-1;A<=1;A++)for(let P=-1;P<=1;P++)if(i(M+P,v+A))return!0;return!1},o=(M,v)=>{for(let A=-1;A<=1;A++)for(let P=-1;P<=1;P++){let T=M+P,_=v+A;if(i(T,_)&&Bs[_*we+T]>=0)return Bn[Bs[_*we+T]].accent}return 8370431};for(let M=-1;M<=Ae;M++)for(let v=-1;v<=we;v++){if(!a(v,M))continue;let A=o(v,M);L(e,I.boxSides(1,1,1,[0,1,2,4,5]),14271397,v+.5,.5,M+.5),L(e,I.boxSides(1,xt-1,1,[0,1,2,4,5]),new Ie(16774114).lerp(new Ie(A),.1).getHex(),v+.5,1+(xt-1)/2,M+.5),L(e,I.boxSides(1.02,.18,1.04,[0,1,2,4,5]),A,v+.5,xt+.09,M+.5)}let l=[];for(let M of Fs)this.addProp(M,e,t,l);this.decorate(e,t,l,i,a);let c=[];for(let M of[{x:12,z:15},{x:40,z:15},{x:18,z:22},{x:34,z:34},{x:15,z:2},{x:49,z:29},{x:37,z:8}]){let v={x:Math.round(M.x*1.5),z:Math.round(M.z*1.5)};L(c,I.cyl(.22,.28,.35,10),16722496,v.x,xt+.35,v.z)}for(let M of vi){L(e,I.rbox(1.1,.06,1.1,.02),5922936,M.x,.03,M.z);for(let v=0;v<4;v++)L(e,I.box(.9,.05,.08),2764356,M.x,.07,M.z-.33+v*.22)}L(e,I.rbox(yi.w-.2,2.4,.12,.04),12093018,yi.x+yi.w/2,1.2,yi.z-.02);for(let[M,v]of[[.8,.35],[1.7,-.3]])L(e,I.box(yi.w+.2,.22,.08),9067068,yi.x+yi.w/2,M,yi.z-.1,{rz:v});L(e,I.rbox(1,.1,.6,.03),2765136,Rn.x,1,Rn.z-.75),L(t,I.box(.8,.5,.03),4186367,Rn.x,1.35,Rn.z-1,{rx:-.3});let h=[];oi.forEach((M,v)=>{let A=v===0?h:e;L(A,I.cyl(.06,.08,1,8),6965818,M.x,.5,M.z-.7),L(A,I.box(.55,.42,.04),16775392,M.x,1.12,M.z-.68,{rx:-.35})}),this.vaultClue=new Xe(Ft(h),this.toonMat),this.scene.add(this.vaultClue);let u=[];L(u,I.rbox(.5,.36,.7,.08),15921914,0,0,0,{rx:.35}),L(u,I.cyl(.14,.14,.2,12),2761280,0,-.1,-.42,{rx:Math.PI/2+.35}),this.camBody=new Xe(Ft(u),this.toonMat),this.camBody.position.set(ai.x,ai.y,ai.z),this.scene.add(this.camBody);let f=[];L(f,I.rbox(.42,.6,.1,.04),2765136,0,0,0),L(f,I.box(.3,.2,.02),4186367,0,.12,.06);for(let M=0;M<6;M++)L(f,I.box(.07,.05,.02),16765503,-.08+M%3*.08,-.07-Math.floor(M/3)*.08,.06);this.keypad=new Xe(Ft(f),this.toonMat),this.keypad.position.set(Os.x+.7,1.4,Us[0].z-.92),this.keypad.visible=!1,this.scene.add(this.keypad);let d=[];L(d,I.cyl(.06,.08,1,8),6965818,0,.5,-.7),L(d,I.box(.55,.42,.04),16775392,0,1.12,-.68,{rx:-.35}),this.galleryClue=new Xe(Ft(d),this.toonMat),this.galleryClue.position.set(zs.x,0,zs.z),this.galleryClue.visible=!1,this.scene.add(this.galleryClue);let p=new Xe(Ft(e),this.toonMat);p.castShadow=!0,p.receiveShadow=!0,this.scene.add(p),this.scene.add(new Xe(Ft(t),this.glowMat)),this.beacons=new Xe(Ft(c),new Pt({vertexColors:!0})),this.beacons.visible=!1,this.scene.add(this.beacons);let g=Qi(512,256,M=>z1(M)),x=[],m=(M,v,A,P,T,_)=>{let k=new Kn(T,_),O=k.attributes.uv;for(let G=0;G<O.count;G++)O.setXY(G,O.getX(G)?A:M,O.getY(G)?P:v);return k};for(let M of l){let v=m(M.i*.25,0,M.i*.25+.25,1,M.w,M.h);v.rotateY(M.ry),v.translate(M.x,M.y,M.z),x.push(v)}x.length&&this.scene.add(new Xe(Ft(x),kr(new Pt({map:g})))),this.roomSigns=[];for(let M of Bn){let v=ti(M.name.toUpperCase(),C0(M.accent),1.1);v.position.set(M.x+M.w/2,xt+1.4,M.z+M.h/2),this.scene.add(v),this.roomSigns.push(v)}this.gems=Ui.map((M,v)=>{let A=new Xe(I.rbox(.82,1,.82,.08),kr(new Un({color:16777215,gradientMap:Lr})));A.position.set(M.sx,.5,M.sz),A.castShadow=!0,A.receiveShadow=!0;let P=new Un({color:16777215,gradientMap:Lr,emissive:0}),T=new Xe(I.oct(.32),P);T.position.set(M.sx,1.42,M.sz),T.castShadow=!0;let _=ti(String(v+1),"#ffffff",.9);return _.scale.multiplyScalar(.7),_.position.set(M.sx,.5,M.sz+.47),this.scene.add(A,T,_),{stand:A,gem:T,mat:P,num:_}}),this.carried=new Xe(I.oct(.3),new Un({color:16777215,gradientMap:Lr,emissive:3355443})),this.carried.visible=!1,this.scene.add(this.carried),this.buildLoot(Lr),this.doors={};for(let M of Yt){let v=[],A=M.x+M.w/2,P=M.z+M.h/2;L(v,I.rbox(M.w-.05,2.6,.3,.05),14700602,A,1.3,P),L(v,I.rbox(M.w*.8,.12,.34,.03),16763194,A,1.9,P),L(v,I.rbox(M.w*.8,.12,.34,.03),16763194,A,.7,P),L(v,I.rbox(.5,.6,.4,.1),16765503,A,1.25,P),L(v,I.torus(.16,.06),16765503,A,1.62,P,{rx:0});let T=new Xe(Ft(v),this.toonMat);T.castShadow=!0,this.scene.add(T),this.doors[M.id]=T}let y=[],b=[];for(let M of[ri.z+.15,ri.z+ri.h-.15])L(y,I.rbox(.5,2.2,.3,.06),3816026,ri.x+1,1.1,M);for(let M=0;M<4;M++)L(b,I.box(.06,.06,ri.h-.4),16722496,ri.x+1,.4+M*.5,ri.z+ri.h/2);this.scene.add(new Xe(Ft(y),this.toonMat)),this.lasers=new Xe(Ft(b),new Pt({vertexColors:!0,transparent:!0,opacity:.9,blending:Jn,depthWrite:!1})),this.scene.add(this.lasers),this.camCone=new Xe(new gs(3.2*1.5,Kr-1.3,24,1,!0),new Pt({color:16734826,transparent:!0,opacity:.12,depthWrite:!1,blending:Jn,side:ln})),this.camCone.position.set(ai.x,1.9,ai.z-(Kr-1.3)/2),this.camCone.rotation.x=Math.PI/2+.18,this.scene.add(this.camCone);let S=[];L(S,I.rbox(4.6,1.9,2.4,.35),3133640,0,1.25,0),L(S,I.rbox(4.62,.3,2.42,.1),16777215,0,1,0),L(S,I.rbox(1.2,.8,2.3,.2),2767450,1.7,1.75,0),L(S,I.rbox(2.2,.6,2.42,.1),2767450,-.6,1.8,0);for(let[M,v]of[[-1.5,-1.15],[1.5,-1.15],[-1.5,1.15],[1.5,1.15]])L(S,I.cyl(.45,.45,.35,16),2236986,M,.45,v,{rx:Math.PI/2});L(S,I.box(.1,.25,.5),16774320,2.32,1,.75),L(S,I.box(.1,.25,.5),16774320,2.32,1,-.75),this.van=new Xe(Ft(S),this.toonMat),this.vanHome=new N(fh.x,0,fh.z),this.van.position.copy(this.vanHome),this.van.castShadow=!0,this.scene.add(this.van),this.vanBeam=new Xe(new qi(1.4,1.4,4,24,1,!0),new Pt({color:6160282,transparent:!0,opacity:.25,depthWrite:!1,side:ln,blending:Jn})),this.vanBeam.position.set(ut.x,2,ut.z),this.vanBeam.visible=!1,this.scene.add(this.vanBeam)}decorate(e,t,i,s,r){let a=[],o=[],l=11,c=()=>(l=l*16807%2147483647,l/2147483647),h=[[1,0],[-1,0],[0,1],[0,-1]],u=(R,V)=>R>=0&&V>=0&&R<we&&V<Ae&&!s(R,V)&&!r(R,V),f=(R,V,j,le,De,it,Ge,K,ie=16777215)=>{let ce=[V-le,K,j-De,V+le,K,j+De,V+le+it,K,j+De+Ge,V-le+it,K,j-De+Ge],Te=new Dt,be=[0,2,1,0,3,2],Ke=[],Et=[],et=new Ie(ie),ft=[],D=[0,1,1,0],Je=[0,0,1,1];for(let Ye of be)Ke.push(ce[Ye*3],ce[Ye*3+1],ce[Ye*3+2]),Et.push(D[Ye],Je[Ye]),ft.push(et.r,et.g,et.b);Te.setAttribute("position",new lt(Ke,3)),Te.setAttribute("uv",new lt(Et,2)),Te.setAttribute("color",new lt(ft,3)),R.push(Te)},d=(R,V,j,le,De,it,Ge,K,ie)=>{let ce=new Kn(Ge,K);ce.rotateY(Math.atan2(De,it)),ce.translate(V,j,le);let Te=new Ie(ie),be=ce.attributes.position.count,Ke=new Float32Array(be*3);for(let Et=0;Et<be;Et++)Ke.set([Te.r,Te.g,Te.b],Et*3);ce.setAttribute("color",new Rt(Ke,3)),ce.deleteAttribute("normal"),R.push(ce.index?ce.toNonIndexed():ce)};for(let R=0;R<Ae;R++)for(let V=0;V<we;V++)u(V,R)&&(L(e,I.boxSides(1,xt,1,[0,1,2,4,5]),15983820,V+.5,xt/2,R+.5),L(e,I.boxSides(1,.06,1,[2]),11115712,V+.5,xt+.03,R+.5));for(let R=0;R<Ae-2;R+=2)for(let V=0;V<we-2;V+=2){if(!(u(V,R)&&u(V+1,R)&&u(V,R+1)&&u(V+1,R+1)))continue;let j=c();j<.16?(L(e,I.box(1.3,.7,1),14212328,V+1,xt+.41,R+1,{ry:c()<.5?0:Math.PI/2}),L(e,I.cyl(.32,.32,.05,16),4869734,V+1,xt+.78,R+1)):j<.28?(L(e,I.cyl(.14,.14,.6,8),12896470,V+.7,xt+.36,R+1.2),L(e,I.cyl(.22,.14,.14,8),12896470,V+.7,xt+.7,R+1.2)):j<.4&&(L(e,I.box(1.5,.12,1.1),15659256,V+1,xt+.1,R+1),L(t,I.box(1.3,.03,.9),10475775,V+1,xt+.16,R+1))}for(let R=-1;R<=Ae;R++)for(let V=-1;V<=we;V++)if(r(V,R))for(let[j,le]of h){let De=V+j,it=R+le;if(!s(De,it))continue;let Ge=j!==0?Math.PI/2:0,K=V+.5+j*.5,ie=R+.5+le*.5,ce=ft=>[K+j*ft,ie+le*ft],[Te,be]=ce(.03);L(e,I.box(1,.2,.06),7228990,Te,.1,be,{ry:Ge}),[Te,be]=ce(.035),L(e,I.box(1,.07,.07),13215610,Te,1,be,{ry:Ge}),[Te,be]=ce(.05),L(e,I.box(1,.16,.1),16775920,Te,xt-.1,be,{ry:Ge});let Ke=j!==0?R:V;if(Ke%4===0&&([Te,be]=ce(.06),L(e,I.box(.34,xt-.28,.12),16776694,Te,(xt-.28)/2+.02,be,{ry:Ge})),Ke%6===3){[Te,be]=ce(.1),L(e,I.box(.14,.36,.1),13146940,Te,2.05,be,{ry:Ge}),[Te,be]=ce(.24),L(t,I.sph(.13,10,8),16770728,Te,2.3,be),[Te,be]=ce(.02),d(o,Te,2.1,be,j,le,1.9,1.9,8018476);let ft=K+j*1.1,D=ie+le*1.1,Je=new Kn(2.6,2.6);Je.rotateX(-Math.PI/2),Je.translate(ft,.035,D);let Ye=new Ie(5915172),gt=Je.attributes.position.count,Ce=new Float32Array(gt*3);for(let Mt=0;Mt<gt;Mt++)Ce.set([Ye.r,Ye.g,Ye.b],Mt*3);Je.setAttribute("color",new Rt(Ce,3)),Je.deleteAttribute("normal"),o.push(Je.toNonIndexed())}f(a,K,ie,le!==0?.5:0,j!==0?.5:0,j*.75,le*.75,.024)}let p=(R,V,j,le,De,it,Ge)=>{R*=1.5,V*=1.5,j*=1.5,le*=1.5,L(e,I.box(j,.02,le),De,R+j/2,.01,V+le/2),L(e,I.box(j-.4,.022,le-.4),it,R+j/2,.011,V+le/2),Ge&&L(e,I.box(j-1.2,.024,le-1.2),Ge,R+j/2,.012,V+le/2)};p(3,15.45,46.5,2.1,9054272,13124700),p(21,24.5,10,7.5,2788484,16774364,15902298),p(4,7,10,5.5,5909130,8010936,10115800),p(42,25.4,6.5,3.6,14172266,16769772),p(22,4,8,5,3820152,5269664);let g=R=>Bn.find(V=>V.id===R),x=Us[0],m=g("gallery"),y=g("lobby"),b=g("dino");for(let R of[5,16.5,20.5,31,37.5,47])i.push({i:(R|0)%4,x:R*1.5,y:1.95,z:x.z+.04,w:1.7,h:1.25,ry:0});for(let R of[5,14.5,20,31.5,39.5,47])i.push({i:((R|0)+1)%4,x:R*1.5,y:1.95,z:x.z+x.h-.04,w:1.7,h:1.25,ry:Math.PI});for(let R of[6,12])i.push({i:R===6?0:2,x:m.x+.04,y:1.9,z:m.z+R,w:2,h:1.5,ry:Math.PI/2});for(let R of[6,12])i.push({i:R===6?3:1,x:m.x+m.w-.04,y:1.9,z:m.z+R,w:2,h:1.5,ry:-Math.PI/2});i.push({i:2,x:y.x+4.5,y:1.9,z:y.z+.04,w:2,h:1.5,ry:0}),i.push({i:1,x:y.x+.04,y:1.9,z:y.z+9.75,w:2,h:1.5,ry:Math.PI/2}),i.push({i:0,x:b.x+b.w-6,y:1.9,z:b.z+b.h-.04,w:2,h:1.5,ry:Math.PI});for(let R of i){if(R.flat)continue;let V=Math.sin(R.ry),j=Math.cos(R.ry);L(e,I.box(R.w+.26,R.h+.26,.07),12092974,R.x-V*.03,R.y,R.z-j*.03,{ry:R.ry}),L(e,I.box(.46,.15,.03),16775392,R.x,R.y-R.h/2-.32,R.z,{ry:R.ry}),L(e,I.box(.5,.06,.24),3814480,R.x+V*.12,R.y+R.h/2+.34,R.z+j*.12,{ry:R.ry}),d(o,R.x+V*.015,R.y+.1,R.z+j*.015,V,j,R.w+1,R.h+1.2,6967858)}let S=(R,V,j,le)=>{L(e,I.box(we+j*2,V,j),le,we/2,R,-j/2),L(e,I.box(we+j*2,V,j),le,we/2,R,Ae+j/2),L(e,I.box(j,V,Ae),le,-j/2,R,Ae/2),L(e,I.box(j,V,Ae),le,we+j/2,R,Ae/2)};S(.3,.6,.22,13350554),S(xt+.05,.32,.34,16774370),S(xt-.28,.12,.2,15258288);let M=(R,V,j,le)=>{let De=Math.atan2(j,le);L(e,I.box(.5,xt-.4,.22),16775920,R+j*.1,(xt-.4)/2+.2,V+le*.1,{ry:De})},v=(R,V,j,le)=>{let De=Math.atan2(j,le);L(e,I.box(1.1,1.75,.08),7232074,R+j*.03,1.65,V+le*.03,{ry:De}),L(t,I.box(.9,1.55,.06),16766602,R+j*.06,1.65,V+le*.06,{ry:De}),L(e,I.box(.9,.06,.1),7232074,R+j*.08,1.95,V+le*.08,{ry:De}),L(e,I.box(1.3,.1,.22),16774370,R+j*.1,.78,V+le*.1,{ry:De})},A=Math.round(20*1.5),P=Math.round(32*1.5);for(let R=0;R<=we;R+=4)M(R,0,0,-1),M(R,Ae,0,1);for(let R=4;R<Ae;R+=4)M(0,R,-1,0),M(we,R,1,0);for(let R=2;R<we;R+=4)v(R,0,0,-1),(R<A||R>P)&&v(R,Ae,0,1);for(let R=2;R<Ae;R+=4)v(0,R,-1,0),v(we,R,1,0);for(let R=0;R<3;R++)L(e,I.box(P-A+2-R*.6,.18,2.4-R*.7),15853268,(A+P)/2,-.46+R*.18,Ae+1.2-R*.35);for(let R=A+1;R<=P-1;R+=2)L(e,I.cyl(.32,.36,xt+.2,16),16775920,R,(xt+.2)/2-.1,Ae+1.35),L(e,I.box(.85,.18,.85),15853268,R,xt+.08,Ae+1.35),L(e,I.box(.85,.18,.85),15853268,R,0,Ae+1.35);L(e,I.box(P-A+1.2,.6,2.2),16774370,(A+P)/2,xt+.45,Ae+1);let T=new qi(1,1,1,3,1);T.rotateZ(Math.PI/2),T.rotateX(Math.PI/2),T.rotateY(Math.PI/2),L(e,T,16774370,(A+P)/2,xt+1.1,Ae+1,{sx:(P-A)/2+.6,sy:.9,sz:1.1}),L(e,I.rbox(3.2,2.6,.2,.06),7228990,(A+P)/2,1.3,Ae+.08),L(t,I.box(2.8,2.3,.05),16766602,(A+P)/2,1.25,Ae+.2);let _=Qi(512,96,(R,V,j)=>{R.fillStyle="#fff4e2",R.fillRect(0,0,V,j),R.fillStyle="#3a2a4a",R.font='900 54px ui-rounded, "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif',R.textAlign="center",R.textBaseline="middle",R.fillText("CITY MUSEUM",V/2,j/2+3)}),k=new Xe(new Kn(6.4,1.2),new Pt({map:_}));k.position.set((A+P)/2,xt+.45,Ae+2.12),this.scene.add(k);for(let[R,V]of[[A-1.2,16740264],[P+1.2,4176127],[8*1.5,16763194],[44*1.5,7330956]])L(e,I.box(.06,.06,.5),5917242,R,xt-.2,Ae+.25),L(e,I.box(1.1,2.2,.05),V,R,xt-1.35,Ae+.45),L(e,I.box(.6,.6,.06),16777215,R,xt-1.1,Ae+.48,{rz:Math.PI/4});let O=(R,V,j,le)=>L(e,I.box(j,.18,le),15261936,R,-.54,V);O(we/2,-7.6,we+16,.3),O(we/2,Ae+7.6,we+16,.3),O(-7.6,Ae/2,.3,Ae+15.5),O(we+7.6,Ae/2,.3,Ae+15.5);let G=(R,V)=>{L(e,I.cyl(.08,.12,3.6,8),3814480,R,1.2,V),L(e,I.cyl(.2,.25,.2,10),3814480,R,-.5,V),L(e,I.cyl(.26,.12,.3,10),3814480,R,3.1,V),L(t,I.sph(.2,10,8),16770728,R,2.88,V);let j=new Kn(4.2,4.2);j.rotateX(-Math.PI/2),j.translate(R,-.43,V);let le=new Ie(6967344),De=j.attributes.position.count,it=new Float32Array(De*3);for(let Ge=0;Ge<De;Ge++)it.set([le.r,le.g,le.b],Ge*3);j.setAttribute("color",new Rt(it,3)),j.deleteAttribute("normal"),o.push(j.toNonIndexed())};for(let R=-4;R<=we+4;R+=9)G(R+2,-6.6),G(R+2,Ae+6.6);for(let R=4;R<=Ae-2;R+=9)G(-6.6,R),G(we+6.6,R);let q=(R,V,j,le)=>{let De=[];L(De,I.rbox(3.6,.7,1.7,.2),le,0,.55,0),L(De,I.rbox(2,.6,1.5,.2),le,-.2,1.1,0),L(De,I.box(2.04,.42,1.36),2765136,-.2,1.12,0);for(let[Ge,K]of[[-1.15,-.8],[1.15,-.8],[-1.15,.8],[1.15,.8]])L(De,I.cyl(.34,.34,.26,12),2236986,Ge,.34,K,{rx:Math.PI/2});let it=new nt().compose(new N(R,-.6,V),new fn().setFromEuler(new pn(0,j,0)),new N(1,1,1));for(let Ge of De)Ge.applyMatrix4(it),e.push(Ge)},ee=[16734810,4176127,16765503,7330956,16777215,11565823,16751164],Q=0;for(let R of[-2,9,15,37,46,55])q(R*1.5,Ae+9.6,0,ee[Q++%ee.length]);for(let R of[3,18,30,41,50])q(R*1.5,-9.6,Math.PI,ee[Q++%ee.length]);for(let R=0;R<6;R++)L(e,I.box(.7,.02,4.5),16774888,(A+P)/2-2.75+R*1.1,-.58,Ae+12.6);let ue=Qi(4,64,(R,V,j)=>{let le=R.createLinearGradient(0,0,0,j);le.addColorStop(0,"#ffffff"),le.addColorStop(.35,"#737373"),le.addColorStop(1,"#000000"),R.fillStyle=le,R.fillRect(0,0,V,j)});ue.colorSpace=ei;let J=new Xe(Ft(a),new Pt({color:2760264,alphaMap:ue,transparent:!0,opacity:.42,depthWrite:!1}));if(J.renderOrder=1,this.scene.add(J),o.length){let R=new Xe(Ft(o),kr(new Pt({map:this.glowTex,vertexColors:!0,transparent:!0,depthWrite:!1,blending:Jn,polygonOffset:!0,polygonOffsetFactor:-2})));R.renderOrder=2,this.lightCards=R,this.scene.add(R)}}addProp(e,t,i,s){let r=e.x+e.w/2,a=e.z+e.h/2;switch(e.type){case"stand":break;case"bigGem":L(t,I.cyl(.95,1.05,.9,24),16643839,r,.45,a),L(t,I.cyl(.98,.98,.1,24),16765503,r,.92,a);for(let[o,l]of[[-1.6,-1.6],[1.6,-1.6],[-1.6,1.6],[1.6,1.6]])L(t,I.cyl(.07,.09,1,8),16763194,r+o,.5,a+l),L(t,I.sph(.12,8,6),16767322,r+o,1.05,a+l);for(let[o,l,c]of[[r,a-1.6,0],[r,a+1.6,0],[r-1.6,a,Math.PI/2],[r+1.6,a,Math.PI/2]])L(t,I.box(3.2,.08,.08),14692426,o,.85,l,{ry:c});break;case"vaultDoor":L(t,I.cyl(1.7,1.7,.45,32),12109016,r,1.55,a+.45,{rx:Math.PI/2}),L(t,I.torus(1.25,.12),16763194,r,1.55,a+.72),L(t,I.torus(.45,.08),16763194,r,1.55,a+.75);for(let o=0;o<6;o++){let l=o*Math.PI/3;L(t,I.box(.1,.9,.1),16767322,r+Math.cos(l)*.4,1.55+Math.sin(l)*.4,a+.78,{rz:l+Math.PI/2})}for(let o=0;o<10;o++){let l=o*Math.PI/5;L(t,I.sph(.09,8,6),8425640,r+Math.cos(l)*1.5,1.55+Math.sin(l)*1.5,a+.7)}break;case"gold":for(let o=0;o<3;o++)for(let l=0;l<3-o;l++)for(let c=0;c<2;c++)L(t,I.rbox(.55,.22,.3,.04),16763194,r-.55+l*.58+o*.29,.11+o*.23,a-.3+c*.62);break;case"bags":L(t,I.sph(.42,12,10),14201978,r,.4,a,{sy:.95}),L(t,I.cyl(.12,.2,.2,10),13213798,r,.82,a),L(t,I.torus(.13,.04),3983466,r,.78,a,{rx:Math.PI/2});break;case"dino":{L(t,I.rbox(6,.45,4,.1),13213798,r,.22,a);for(let l=0;l<7;l++)L(t,I.sph(.32-l*.015,10,8),16774102,r-1.6+l*.5,3-Math.abs(l-2)*.12,a);for(let l=0;l<6;l++)L(t,I.torus(.75-Math.abs(l-2.5)*.08,.06,Math.PI),16774102,r-1.3+l*.42,2.85,a,{ry:Math.PI/2,rz:Math.PI});L(t,I.rbox(1.3,.75,.8,.2),16774102,r+2.25,3.35,a),L(t,I.rbox(1,.22,.6,.08),16774102,r+2.35,2.85,a,{rz:-.25}),L(t,I.sph(.13,8,6),3811920,r+2.5,3.5,a+.4),L(t,I.sph(.13,8,6),3811920,r+2.5,3.5,a-.4);for(let l=0;l<6;l++)L(t,I.sph(.25-l*.03,8,6),16774102,r-2.1-l*.35,2.75-l*.28,a);for(let l of[-1,1])L(t,I.cap(.16,1.1),16774102,r-.4,1.6,a+l*.55,{rz:.2}),L(t,I.cap(.13,.9),16774102,r-.2,.85,a+l*.55,{rz:-.3}),L(t,I.rbox(.6,.15,.3,.05),16774102,r+.05,.52,a+l*.55),L(t,I.cap(.07,.45),16774102,r+1.3,2.4,a+l*.35,{rz:1.2});break}case"plant":L(t,I.cyl(.35,.26,.6,12),14711370,r,.3,a),L(t,I.sph(.5,10,8),5227626,r,1,a),L(t,I.sph(.36,10,8),7330940,r+.2,1.35,a-.1);break;case"monitors":L(t,I.rbox(e.w,2,.5,.06),2765136,r,1.4,a);for(let o=0;o<6;o++)for(let l=0;l<2;l++)L(i,I.box(.85,.7,.02),[4186367,7339930,9412863,16743120][(o+l*2)%4],e.x+.5+o,.95+l*.85,a+.27);break;case"desk":L(t,I.rbox(e.w,.12,.9,.04),11040074,r,.8,a),L(t,I.box(.1,.8,.8),9067068,e.x+.15,.4,a),L(t,I.box(.1,.8,.8),9067068,e.x+e.w-.15,.4,a),L(t,I.rbox(.5,.35,.3,.04),3816026,r-.8,1.04,a);break;case"panel":L(t,I.rbox(.9,1.4,.5,.08),15921914,r,.9,a),L(i,I.cyl(.12,.12,.05,12),16724040,r-.2,1.2,a+.26,{rx:Math.PI/2}),L(i,I.cyl(.12,.12,.05,12),3997562,r+.2,1.2,a+.26,{rx:Math.PI/2}),L(i,I.box(.6,.25,.02),4186367,r,.8,a+.26);break;case"statue":L(t,I.rbox(1.6,.8,1.6,.08),16643839,r,.4,a),L(t,I.sph(.55,14,10),16740264,r,1.35,a),L(t,I.torus(.45,.14),16763194,r,2.15,a,{rx:.4}),L(t,I.cone(.35,.7,10),7321855,r,2.75,a);break;case"bench":L(t,I.rbox(e.w,.15,e.h*.7,.05),12618330,r,.5,a),L(t,I.box(.15,.45,e.h*.6),6965818,e.x+.3,.22,a),L(t,I.box(.15,.45,e.h*.6),6965818,e.x+e.w-.3,.22,a);break;case"easel":L(t,I.box(.08,2.2,.08),9067068,r-.1,1.1,a-.6,{rx:.1}),L(t,I.box(.08,2.2,.08),9067068,r-.1,1.1,a+.6,{rx:-.1}),L(t,I.box(.1,1.3,1.6),16777215,r-.2,1.55,a),s.push({i:2,x:r-.26,y:1.55,z:a,w:1.45,h:1.15,ry:-Math.PI/2});break;case"table":L(t,I.cyl(1.1,1.1,.12,24),11040074,r,.95,a),L(t,I.cyl(.18,.3,.9,12),6965818,r,.45,a);break;case"blueprint":L(t,I.rbox(e.w,.1,e.h,.04),11040074,r,.85,a),L(t,I.box(.12,.8,.12),6965818,e.x+.2,.4,e.z+.2),L(t,I.box(.12,.8,.12),6965818,e.x+e.w-.2,.4,e.z+e.h-.2),s.push({i:3,x:r,y:.91,z:a,w:1.7,h:1.4,ry:0,flat:!0});break;case"van":break;case"crates":for(let o=0;o<e.w;o++)for(let l=0;l<e.h;l++)L(t,I.rbox(.92,.92,.92,.04),13671002,e.x+o+.5,.46,e.z+l+.5),(o+l)%2===0&&L(t,I.rbox(.8,.8,.8,.04),14725232,e.x+o+.5,1.32,e.z+l+.5,{ry:.3});break;case"laserBox":L(t,I.rbox(.8,1.6,.6,.08),3816026,r,1,a),L(i,I.sph(.1,8,6),16724040,r-.2,1.5,a+.32),L(i,I.sph(.1,8,6),16765503,r+.2,1.5,a+.32);break;default:break}e.type==="statue"&&(s.push({i:0,x:49.96,y:1.8,z:26,w:2.2,h:1.6,ry:-Math.PI/2}),s.push({i:1,x:40.04,y:1.8,z:21.5,w:2,h:1.6,ry:Math.PI/2}),s.push({i:3,x:40.04,y:1.8,z:26.5,w:2,h:1.6,ry:Math.PI/2}),s.push({i:1,x:46,y:1.8,z:29.96,w:2.2,h:1.6,ry:Math.PI}),s.push({i:0,x:30,y:1.9,z:22.04,w:2.4,h:1.7,ry:0}))}buildFx(){this.fxN=400;let t=new Dt;this.fxPos=new Float32Array(400*3).fill(-999),this.fxCol=new Float32Array(400*3),t.setAttribute("position",new Rt(this.fxPos,3)),t.setAttribute("color",new Rt(this.fxCol,3)),t.boundingSphere=new Sn(new N(26,0,20),400),this.fx=new Ia(t,new _r({size:.45,map:this.glowTex,vertexColors:!0,transparent:!0,depthWrite:!1,blending:Jn,sizeAttenuation:!0})),this.scene.add(this.fx),this.fxVel=new Float32Array(400*3),this.fxLife=new Float32Array(400),this.fxBase=new Float32Array(400*3),this.fxNext=0,this.markers=[];for(let i=0;i<8;i++){let s=ti("!","#ffd23f",1.3);s.scale.set(1.1,1.1,1),s.visible=!1,this.scene.add(s),this.markers.push(s)}{let i=new Sr;i.moveTo(0,.62),i.lineTo(.5,-.06),i.lineTo(.2,-.06),i.lineTo(.2,-.5),i.lineTo(-.2,-.5),i.lineTo(-.2,-.06),i.lineTo(-.5,-.06),i.closePath();let s=new Xa(i);s.rotateX(-Math.PI/2),s.rotateY(Math.PI),this.trailMax=16,this.trail=new vr(s,new Pt({color:16765503,transparent:!0,opacity:.85,depthWrite:!1,toneMapped:!1}),this.trailMax),this.trail.count=0,this.trail.frustumCulled=!1,this.trail.renderOrder=2,this.scene.add(this.trail),this.trailM=new nt,this.trailQ=new fn,this.trailS=new N,this.trailP=new N,this.trailUp=new N(0,1,0)}this.clueMarks=oi.map(i=>{let s=ti("?","#7fe7ff",1.3);return s.scale.set(1.1,1.1,1),s.position.set(i.x,2.4,i.z-.6),s.userData.home=i,this.scene.add(s),s}),this.ring=new Xe(new vs(.55,.72,32),new Pt({color:16765503,transparent:!0,opacity:.8,depthWrite:!1})),this.ring.rotation.x=-Math.PI/2,this.ring.visible=!1,this.scene.add(this.ring)}spark(e,t,i,s,r=16,a=2.5,o=.9){let l=new Ie(s);for(let c=0;c<r;c++){let h=this.fxNext++%this.fxN;this.fxPos.set([e,t,i],h*3);let u=Math.random()*Math.PI*2,f=Math.random();this.fxVel.set([Math.cos(u)*a*f,a*(.6+Math.random()*.8),Math.sin(u)*a*f],h*3),this.fxBase.set([l.r,l.g,l.b],h*3),this.fxLife[h]=o*(.6+Math.random()*.6)}}updateFx(e){for(let t=0;t<this.fxN;t++){if(this.fxLife[t]<=0)continue;this.fxLife[t]-=e;let i=t*3;if(this.fxLife[t]<=0){this.fxPos[i+1]=-999;continue}this.fxVel[i+1]-=4.5*e,this.fxPos[i]+=this.fxVel[i]*e,this.fxPos[i+1]+=this.fxVel[i+1]*e,this.fxPos[i+2]+=this.fxVel[i+2]*e,this.fxPos[i+1]<.05&&(this.fxPos[i+1]=.05,this.fxVel[i+1]*=-.4);let s=Math.min(1,this.fxLife[t]*2);this.fxCol[i]=this.fxBase[i]*s,this.fxCol[i+1]=this.fxBase[i+1]*s,this.fxCol[i+2]=this.fxBase[i+2]*s}this.fx.geometry.attributes.position.needsUpdate=!0,this.fx.geometry.attributes.color.needsUpdate=!0}setCrew(e){for(let t of this.chars)this.scene.remove(t.group),t.mesh.geometry.dispose(),t.outline.geometry.dispose();if(this.chars=e.map(t=>this.makeChar(t)),!this.nets){let t=new Nn(.95,14,8,0,Math.PI*2,0,Math.PI/2),i=new Pt({color:16765503,wireframe:!0,transparent:!0,opacity:.9}),s=new Pt({color:16765503,transparent:!0,opacity:.14,depthWrite:!1});this.nets=[0,1,2].map(()=>{let r=new In,a=new Xe(t,i);a.scale.y=1.9;let o=new Xe(t,s);o.scale.y=1.9;let l=new Xe(new vs(1.05,1.25,40,1,0,Math.PI*2),new Pt({color:6094730,transparent:!0,opacity:.85,side:ln,depthWrite:!1}));l.rotation.x=-Math.PI/2,l.position.y=.05;let c=ti("HELP!","#ffd23f",1);return c.scale.set(1.6,.8,1),c.position.y=2.6,r.add(a,o,l,c),r.visible=!1,r.userData={ring:l,help:c},this.scene.add(r),r})}}makeChar(e){let t=[],i=e.color,s=new Ie(i).multiplyScalar(.62).getHex(),r={root:0,armL:1,armR:2,legL:3,legR:4,head:5,eyes:6};for(let[_,k]of[[-1,r.legL],[1,r.legR]])L(t,I.rbox(.27,.5,.3,.1),3092306,_*.17,.36,0,{bone:k}),L(t,I.rbox(.32,.15,.42,.07),16777215,_*.17,.08,.05,{bone:k});L(t,I.rbox(.8,.66,.54,.2),i,0,.94,0,{bone:r.root}),L(t,I.rbox(.82,.09,.56,.04),2761280,0,.66,0,{bone:r.root}),L(t,I.rbox(.2,.08,.04,.02),16765503,0,.66,.28,{bone:r.root});let a=[],o=2761280,l=new Ie(s).multiplyScalar(.85).getHex();L(t,I.rbox(.52,.56,.16,.07),s,0,.97,-.33,{bone:r.root}),L(t,I.rbox(.38,.22,.07,.03),l,0,.86,-.43,{bone:r.root}),L(a,I.box(.4,.014,.01),o,0,1.13,-.411,{bone:r.root}),L(a,I.box(.3,.012,.01),o,0,.945,-.466,{bone:r.root}),L(a,I.rbox(.035,.06,.02,.008),16765503,.14,1.11,-.418,{bone:r.root}),L(a,I.rbox(.035,.06,.02,.008),16765503,.1,.925,-.473,{bone:r.root}),L(a,I.torus(.07,.018,Math.PI),o,0,1.25,-.33,{bone:r.root});for(let _ of[-1,1]){let k=_*.17;L(a,I.rbox(.088,.29,.044,.015),o,k,.925,.282,{bone:r.root}),L(a,I.torus(.212,.022,Math.PI/2),o,k,1.07,.07,{bone:r.root,ry:-Math.PI/2,sz:2}),L(a,I.rbox(.088,.044,.16,.015),o,k,1.282,0,{bone:r.root}),L(a,I.torus(.212,.022,Math.PI/2),o,k,1.07,-.07,{bone:r.root,ry:Math.PI/2,sz:2})}L(a,I.rbox(.3,.035,.025,.01),o,0,1,.296,{bone:r.root}),L(a,I.rbox(.07,.06,.03,.01),16765503,0,1,.304,{bone:r.root});for(let[_,k]of[[-1,r.armL],[1,r.armR]])L(t,I.cap(.12,.3),i,_*.52,.92,0,{bone:k}),L(t,I.sph(.14,10,8),16777215,_*.52,.66,.02,{bone:k});let c=[];if(L(t,I.sph(.44,24,18),e.skin,0,1.68,0,{bone:r.head}),e.noMask)for(let _ of[-1,1])L(c,I.cap(.02,.09),3811876,_*.16,1.86,.39,{bone:r.head,rz:Math.PI/2+_*.15,ry:_*.36});else{L(c,new Nn(.452,32,6,0,Math.PI*2,1.2,.47),Hu,0,1.68,0,{bone:r.head}),L(t,I.sph(.07,10,8),Hu,0,1.75,-.45,{bone:r.head,sx:1.3});for(let _ of[-1,1])L(c,I.rbox(.075,.2,.02,.009),Hu,_*.045,1.64,-.468,{bone:r.head,rz:_*.22,rx:.12})}for(let _ of[-1,1])L(c,I.sph(.105,18,14),16777215,_*.16,1.74,.405,{bone:r.eyes,sz:.3,ry:_*.36}),L(c,I.sph(.06,16,12),1709104,_*.15,1.735,.436,{bone:r.eyes,sz:.3,ry:_*.34}),L(c,I.sph(.019,8,6),16777215,_*.15+.022,1.758,.458,{bone:r.eyes,sz:.5}),L(c,I.sph(.062,14,10),k1,_*.215,1.56,.362,{bone:r.head,sz:.22,ry:_*.53});L(c,I.torus(.082,.024,Math.PI),D1,0,1.555,.42,{bone:r.head,rz:Math.PI,rx:.4});let h=e.hat;if(h==="beanie")L(t,I.hemi(.46),s,0,1.82,0,{bone:r.head,sy:.85}),L(t,I.torus(.44,.07),i,0,1.865,0,{bone:r.head,rx:Math.PI/2}),L(t,I.sph(.12,10,8),16777215,0,2.25,0,{bone:r.head});else if(h==="cap")L(t,I.hemi(.46),s,0,1.8,0,{bone:r.head,sy:.75}),L(t,I.cyl(.22,.22,.045,18),s,0,1.87,.4,{bone:r.head,sz:.95,rx:-.28}),L(t,I.sph(.06,8,6),i,0,2.15,0,{bone:r.head});else if(h==="cat")for(let _ of[-1,1])L(t,I.cone(.15,.32,8),s,_*.26,2.06,0,{bone:r.head,rz:-_*.25}),L(t,I.cone(.08,.18,8),16751280,_*.255,2.03,.06,{bone:r.head,rz:-_*.25});else if(h==="headphones"){L(t,I.torus(.46,.05,Math.PI),2761280,0,1.7,0,{bone:r.head});for(let _ of[-1,1])L(t,I.cyl(.16,.16,.14,14),s,_*.46,1.68,0,{bone:r.head,rz:Math.PI/2})}else h==="tophat"?(L(t,I.cyl(.46,.46,.05,20),2761280,0,2.04,0,{bone:r.head}),L(t,I.cyl(.3,.3,.5,20),2761280,0,2.3,0,{bone:r.head}),L(t,I.cyl(.305,.305,.1,20),i,0,2.12,0,{bone:r.head})):(L(t,I.hemi(.46),i,0,1.8,0,{bone:r.head,sy:.8}),L(t,I.cyl(.03,.03,.22,6),2761280,0,2.25,0,{bone:r.head}),L(t,I.box(.7,.03,.12),16765503,0,2.36,0,{bone:r.head,ry:.4}),L(t,I.sph(.05,8,6),16730955,0,2.38,0,{bone:r.head}));let u=Ft([...t,...a,...c]),f=Ft(t),d=new Dn,p=new Dn;p.position.set(-.5,1.12,0);let g=new Dn;g.position.set(.5,1.12,0);let x=new Dn;x.position.set(-.17,.62,0);let m=new Dn;m.position.set(.17,.62,0);let y=new Dn;y.position.set(0,1.28,0);let b=new Dn;b.position.set(0,.46,.4),d.add(p,g,x,m,y),y.add(b);let S=[d,p,g,x,m,y,b],M=new In,v=new gr(u,this.charMat||(this.charMat=new Un({vertexColors:!0,gradientMap:L1})));v.add(d),M.add(v),v.updateMatrixWorld(!0);let A=new Pa(S);v.bind(A);let P=new gr(f,this.outlineMat||(this.outlineMat=O1()));P.bind(A,v.bindMatrix),M.add(P),v.castShadow=!0,v.frustumCulled=P.frustumCulled=!1;let T=ti(e.name,C0(e.color),.8);return T.position.y=2.75,M.add(T),e.small&&(M.scale.setScalar(.74),T.scale.multiplyScalar(1/.74)),M.position.set(e.x,0,e.z),this.scene.add(M),{group:M,mesh:v,outline:P,tag:T,bones:{root:d,armL:p,armR:g,legL:x,legR:m,head:y,eyes:b},phase:Math.random()*6,heading:e.heading,blink:2+Math.random()*3,wave:0,mood:0}}setGuards(e){for(let t of this.guards)this.scene.remove(t.group);this.guards=e.map(()=>{let t=[];L(t,I.cyl(.55,.62,.3,18),3816026,0,.2,0),L(t,I.sph(.6,18,14),16054015,0,.85,0,{sy:1.05}),L(t,I.cyl(.62,.62,.14,18),4033535,0,.62,0),L(t,I.cyl(.12,.16,.22,10),2763338,0,1.5,0),L(t,I.rbox(.62,.3,.2,.08),1908536,0,1,.5);let i=new In,s=new Xe(Ft(t),this.toonMat);s.castShadow=!0;let r=new Xe(new Nn(.12,12,8),new Pt({color:4186367}));r.position.set(0,1,.6),r.scale.set(1.6,.7,.4);let a=new Xe(new Nn(.14,10,8),new Pt({color:4186367}));a.position.y=1.68;let o=new Xe(new gs(2.4,6.5,24,1,!0),new Pt({color:16773792,transparent:!0,opacity:.16,depthWrite:!1,blending:Jn,side:ln}));o.rotation.x=-Math.PI/2-.12,o.position.set(0,.7,3.35);let l=ti("!","#ff4b4b",1.4);l.scale.set(1.2,1.2,1),l.position.y=2.6,l.visible=!1;let c=ti("?!","#ff9a3c",1.4);c.scale.set(1.5,1.5,1),c.position.y=2.7,c.visible=!1;let h=ti("?","#ffd23f",1.4);h.scale.set(1.1,1.1,1),h.position.y=2.6,h.visible=!1;let u=ti("Huh?","#ffe36a",1.3);u.position.y=2.7,u.visible=!1;let f=ti("Beep boop!","#7fe7ff",1.2);return f.position.y=2.7,f.visible=!1,i.add(s,r,a,o,l,h,c,u,f),this.scene.add(i),{group:i,body:s,eye:r,siren:a,cone:o,alert:l,ask:h,huh:c,lost:u,yay:f,fx:null,fxT:0}})}buildLoot(e){let t={coins:()=>{let c=[];for(let h=0;h<3;h++)L(c,I.cyl(.2,.2,.07,18),16763194,(h-1)*.12,.05+h*.075,0);return L(c,I.cyl(.2,.2,.07,18),16769658,.05,.28,.02),c},pearl:()=>{let c=[];return L(c,I.rbox(.5,.12,.5,.05),16740264,0,.06,0),L(c,I.sph(.19,18,12),16643839,0,.3,0),c},statue:()=>{let c=[];return L(c,I.rbox(.36,.12,.36,.04),11040074,0,.06,0),L(c,I.cyl(.1,.14,.32,12),16763194,0,.28,0),L(c,I.sph(.11,14,10),16763194,0,.52,0),c}},i={};this.lootMeshes=Sh.map(c=>{let h=new Xe(Ft(t[c.kind]()),i.toon||(i.toon=kr(new Un({vertexColors:!0,gradientMap:e,emissive:3811840}))));h.position.set(c.x,0,c.z),h.castShadow=!0;let u=new $i(new Ri({map:this.glowTex||(this.glowTex=A0()),color:16765503,transparent:!0,opacity:.55,depthWrite:!1,blending:Jn}));return u.scale.set(1.3,1.3,1),u.position.y=.35,h.add(u),h.visible=!1,this.scene.add(h),h});let s=[];L(s,I.sph(.26,16,12),16765503,0,.26,0),L(s,I.sph(.17,14,10),16765503,0,.55,.15),L(s,I.cone(.08,.18,10),16747069,0,.53,.34,{rx:Math.PI/2}),L(s,I.sph(.035,8,6),2366006,.08,.6,.27),L(s,I.sph(.035,8,6),2366006,-.08,.6,.27);let r=Ft(s);this.ducks=[0,1].map(()=>{let c=new Xe(r,this.toonMat);return c.castShadow=!0,c.visible=!1,this.scene.add(c),c});let a=[];L(a,I.sph(.26,16,12),16761370,0,.26,0),L(a,I.sph(.17,14,10),16761370,0,.55,.15),L(a,I.cone(.08,.18,10),16742938,0,.53,.34,{rx:Math.PI/2}),L(a,I.sph(.035,8,6),2366006,.08,.6,.27),L(a,I.sph(.035,8,6),2366006,-.08,.6,.27);let o=Ft(a);this.goldDucks=[0,1,2].map(()=>{let c=new Xe(o,this.toonMat);return c.castShadow=!0,c.visible=!1,c.scale.setScalar(1.25),this.scene.add(c),c});let l=new Nn(1,14,10);this.smokes=[0,1].map(()=>{let c=new In,h=new Un({color:12160255,gradientMap:e,transparent:!0,opacity:.8,depthWrite:!1});for(let u=0;u<7;u++){let f=new Xe(l,h),d=u/7*Math.PI*2,p=u?1.3:0;f.position.set(Math.sin(d)*p,.9+u%3*.35,Math.cos(d)*p),f.userData.base=.9+u%2*.35,c.add(f)}return c.userData.mat=h,c.visible=!1,this.scene.add(c),c})}showLoot(e){let t=new Set(e.filter(i=>!i.gone).map(i=>i.i));this.lootMeshes.forEach((i,s)=>{i.visible=t.has(s)})}lootTaken(e){this.lootMeshes[e]&&(this.lootMeshes[e].visible=!1)}lootBack(e){this.showLoot(e)}addDuck(e,t){}addSmoke(e,t){}drawGadgets(e){let t=this.time;this.ducks.forEach((i,s)=>{let r=e&&e.ducks[s];i.visible=!!r,r&&(i.position.set(r.x,Math.abs(Math.sin(t*8))*.12,r.z),i.rotation.y=t*2,i.scale.setScalar(1+Math.sin(t*16)*.05))}),this.smokes.forEach((i,s)=>{let r=e&&e.smokes[s];if(i.visible=!!r,!r)return;i.position.set(r.x,0,r.z);let a=r.r/2.6,o=r.t;i.scale.setScalar(a*Math.min(1,(ea.time-o)*4+.3)),i.userData.mat.opacity=Math.min(.82,o*.6),i.children.forEach((l,c)=>{l.position.y=l.userData.base+Math.sin(t*1.3+c)*.15,l.scale.setScalar(1.15+Math.sin(t*.9+c*1.7)*.12)})}),this.goldDucks.forEach((i,s)=>{let r=e&&e.goldDucks&&e.goldDucks[s];i.visible=!!r&&!r.got,i.visible&&(i.position.set(r.x,.1+Math.abs(Math.sin(t*3+s))*.15,r.z),i.rotation.y=t*1.5+s,Math.floor(t*2.5+s)!==Math.floor((t-.016)*2.5+s)&&this.spark(r.x,.9,r.z,16769898,2,.6,.6))}),e&&this.lootMeshes.forEach((i,s)=>{i.visible&&(i.rotation.y=t*1.2+s,i.position.y=.05+Math.sin(t*2.4+s)*.05)})}resize(e,t){this.width=e,this.height=t;let i=window.devicePixelRatio||1,s=Math.max(.5,Math.min(i,Math.sqrt(this.pixelBudget*this.renderScale/Math.max(1,e*t))));this.renderer.setPixelRatio(s),this.renderer.setSize(e,t,!1),this.camera.aspect=e/t,this.camera.updateProjectionMatrix()}setShadows(e){this.shadows!==e&&(this.shadows=e,this.sun.castShadow=e,this.renderer.shadowMap.enabled=e,this.scene.traverse(t=>{t.material&&(t.material.needsUpdate=!0)}))}setHeist(e){let t=e?e.gemSpots:Ui;this.gems.forEach((r,a)=>{let o=t[a];r.stand.position.set(o.sx,.5,o.sz),r.gem.position.set(o.sx,1.42,o.sz),r.num.position.set(o.sx,.5,o.sz+.47);let l=e?e.gems[a]:null;r.stand.material.color.setHex(l?l.stand.hex:16643839),r.mat.color.setHex(l?l.color.hex:8386303),r.mat.emissive.setHex(new Ie(l?l.color.hex:8386303).multiplyScalar(.35).getHex())}),e&&this.carried.material.color.setHex(e.gems[e.realGem].color.hex);let i=e?e.cam:ai;this.camBody.position.set(i.x,i.y,i.z),this.keypad.visible=!!(e&&e.level.vaultHack);let s=e?e.clueSpots:oi;this.clueMarks.forEach((r,a)=>{r.userData.home=s[a],r.position.set(s[a].x,2.4,s[a].z-.6)}),this.galleryClue.visible=!!(e&&e.clueSpots[0]===zs),this.vaultClue.visible=!this.galleryClue.visible,this.setSky(e?e.level.sky:"sunset"),this.showLoot(e?e.loot:[]),this.setSuspects(e?e.suspects:[])}setSky(e){if(this.skyKind===e)return;this.skyKind=e;let t=w0[e]||w0.sunset;this.sky.material.color.setHex(t.tint),this.scene.background.setHex(t.fog),this.scene.fog.color.setHex(t.fog),this.hemi.color.setHex(t.hemi),this.hemi.groundColor.setHex(t.ground),this.hemi.intensity=t.hemiI,this.sun.color.setHex(t.sun),this.sun.intensity=t.sunI,this.hemiSky=this.hemi.color.clone(),this.sunDisc&&this.sunDisc.material.color.setHex(t.disc)}say(e,t,i=4){let s=this.suspects&&this.suspects[e];s&&(s.bubble&&(s.group.remove(s.bubble),s.bubble.material.map.dispose(),s.bubble.material.dispose()),s.bubble=F1(t),s.bubble.position.y=3.05,s.group.add(s.bubble),s.bubbleT=i,s.talkT=i)}guardFx(e,t){let i=this.guards[e];i&&(i.fx=t,i.fxT=t==="spin"?.5:1.6)}gemShow(e,t,i){this.gemFx={i:e,x:t,z:i,t:0}}cheer(e=1.2){for(let t of this.chars)t.hop=e}dance(e=2.4){for(let t of this.chars)t.dance=e}setSuspects(e){for(let t of this.suspects||[])this.scene.remove(t.group),t.mesh.geometry.dispose(),t.outline.geometry.dispose();this.suspects=e.map(t=>{let i=this.makeChar({...t,skin:T0[t.i%T0.length]});return i.group.rotation.y=t.heading,i.heading=t.heading,i.tag.visible=!0,i})}draw(e,t,i={}){this.time+=t;let s=this.time;e&&this.drawCrew(e,t,i),this.drawGadgets(e),this.gems.forEach((o,l)=>{if(this.gemFx&&this.gemFx.i===l)return;let c=e?e.gems[l].gone:!1;o.gem.visible=!c,o.gem.rotation.y=s*.9+l,o.gem.position.y=1.42+Math.sin(s*1.7+l)*.07});for(let o of Yt)this.doors[o.id].visible=!e||!e.doors[o.id];if(this.lasers.visible=!e||e.lasersOn,this.lasers.visible&&(this.lasers.material.opacity=.65+Math.sin(s*9)*.25),this.camCone.visible=!this.keyArt&&(!e||e.cameraOn),this.camCone.visible){let o=e?e.cam:ai,l=e?e.camAngle():Math.PI+Math.sin(s*.7)*.3,c=!!(e&&e.level.sweep),h=c?l:Math.PI+Math.sin(s*.7)*.25;this.camCone.position.set(o.x+Math.sin(h)*4,1.9,o.z+Math.cos(h)*4),this.camCone.rotation.set(0,0,0),this.camCone.rotateY(h),this.camCone.rotateX(-Math.PI/2-.18),this.camBody.rotation.y=h-Math.PI,this.camCone.material.color.setHex(c?16726608:16734826),this.camCone.material.opacity=(c?.17:.1)+Math.sin(s*3)*.03}if(this.clueMarks.forEach((o,l)=>{o.visible=!this.keyArt&&!!e&&!e.found[l],o.position.y=2.4+Math.sin(s*3+l)*.15}),this.suspects&&this.suspects.forEach((o,l)=>{let c=e&&e.suspects[l];if(!c)return;let h=o.bones,u=c.heading;if(e){let d=e.player;Math.hypot(d.x-c.x,d.z-c.z)<3&&(u=Math.atan2(d.x-c.x,d.z-c.z))}let f=Math.atan2(Math.sin(u-o.heading),Math.cos(u-o.heading));if(o.heading+=f*Math.min(1,t*6),o.group.rotation.y=o.heading,h.root.position.y=this.reducedMotion?0:Math.abs(Math.sin(s*1.6+l))*.03,h.head.rotation.z=this.reducedMotion?0:Math.sin(s*.9+l*2)*.06,h.armL.rotation.x=Math.sin(s*1.2+l)*.08,h.armR.rotation.x=-h.armL.rotation.x,o.blink-=t,h.eyes.scale.y=o.blink<.12?.15:1,o.blink<0&&(o.blink=2.5+l*1.7%2),o.tag.visible=!this.keyArt&&!!e&&Math.hypot(e.player.x-c.x,e.player.z-c.z)<9&&!(o.bubbleT>0),o.bubble){o.bubbleT-=t,o.bubble.visible=o.bubbleT>0;let d=Math.min(1,(4-o.bubbleT)*6);o.bubble.scale.set(2.6*d,1.52*d,1)}o.talkT>0&&(o.talkT-=t,this.reducedMotion||(h.head.rotation.x=Math.sin(s*22)*.08,h.armR.rotation.set(-1.2+Math.sin(s*9)*.4,0,-.3)))}),this.gemFx){let o=this.gemFx;o.t+=t;let l=this.gems[o.i];if(l){l.gem.visible=o.t<1.6;let c=Math.min(1,o.t/.9);if(l.gem.position.y=1.42+c*1.6,l.gem.rotation.y+=t*(6+14*(1-c)),l.gem.scale.setScalar(Math.max(.01,1+c*.8-Math.max(0,o.t-1.3)*3)),Math.floor(o.t*12)!==Math.floor((o.t-t)*12)){let h=[16730972,16765503,3985520,4033535,12160255];this.spark(o.x,1.42+c*1.6,o.z,h[Math.floor(o.t*12)%h.length],10,3.2,1.1)}}o.t>1.6&&(l&&l.gem.scale.setScalar(1),this.gemFx=null)}let r=e&&e.alertT>0;if(this.beacons.visible=!!r,r){let o=(Math.sin(s*8)+1)/2;this.hemi.color.copy(this.hemiSky).lerp(new Ie(16732256),.2+o*.25)}else this.hemi.color.copy(this.hemiSky);this.vanBeam.visible=!!(e&&e.carrier),this.vanBeam.visible&&(this.vanBeam.material.opacity=.2+Math.sin(s*5)*.08);let a=i.marks||[];this.markers.forEach((o,l)=>{let c=a[l];o.visible=!!c,c&&o.position.set(c.x,2.6+Math.sin(s*3+l)*.18,c.z)}),this.drawTrail(i.trail,s),this.updateFx(t),this.updateCamera(e,t,i),this.renderer.render(this.scene,this.camera)}drawTrail(e,t){let i=this.trail,s=0;if(e&&e.length>1){let a=1.6;for(let o=1;o<e.length&&s<this.trailMax;o++){let l=e[o-1],c=e[o],h=c.x-l.x,u=c.z-l.z,f=Math.hypot(h,u);if(f<.001)continue;let d=Math.atan2(h,u),p=a;for(;p<=f&&s<this.trailMax;){let g=this.reducedMotion?1:.8+.28*Math.max(0,Math.sin(t*5-s*.7));this.trailP.set(l.x+h*p/f,.06,l.z+u*p/f),this.trailQ.setFromAxisAngle(this.trailUp,d),this.trailS.set(g,1,g),i.setMatrixAt(s++,this.trailM.compose(this.trailP,this.trailQ,this.trailS)),p+=1.5}a=p-f}}i.count=s,i.visible=s>0&&!this.keyArt,s&&(i.instanceMatrix.needsUpdate=!0)}drawCrew(e,t,i){e.chars.forEach((r,a)=>{let o=this.chars[a];if(!o)return;let l=o.group;if(l.visible=!i.hideCrew,!l.visible)return;l.position.set(r.x,0,r.z);let h=Math.atan2(Math.sin(r.heading-o.heading),Math.cos(r.heading-o.heading))*Math.min(1,t*16);o.heading+=h,l.rotation.y=o.heading;let u=o.bones,f=this.reducedMotion,d=r.moving?Math.min(1,(r.speed??5)/5):0;o.walk=(o.walk||0)+(d-(o.walk||0))*Math.min(1,t*14);let p=o.walk,g=t>0?h/t:0;if(o.lean=(o.lean||0)+((f?0:Cr.clamp(-g*.035*p,-.16,.16))-(o.lean||0))*Math.min(1,t*10),o.work>0&&p<.3)o.phase+=t*14,u.legL.rotation.x=u.legR.rotation.x=0,u.armL.rotation.set(-1.3+Math.sin(o.phase)*.25,0,.2),u.armR.rotation.set(-1.3-Math.sin(o.phase)*.25,0,-.2),u.root.position.y=0,u.root.rotation.set(0,0,0),u.head.rotation.x=.25;else{o.phase+=t*(r.small?14:11)*Math.max(.45,p),o.idle=(o.idle||0)+t*2;let S=Math.sin(o.phase),M=Math.sin(o.idle),v=o.wave>0&&p<.5?Math.sin(this.time*14):0;u.legL.rotation.x=S*.75*p,u.legR.rotation.x=-S*.75*p;let A=r.carrying?-2.7:0,P=r.carrying?-2.6:0;u.armL.rotation.set(r.carrying?A:-S*.8*p,0,.12+M*.04*(1-p)),u.armR.rotation.set(v?-2.6:r.carrying?P:S*.8*p,0,v?-.4+v*.3:-.12-M*.04*(1-p)),u.root.position.y=Math.abs(Math.cos(o.phase))*.08*p+(f?0:M*.02*(1-p)),u.root.rotation.set(.1*p,0,o.lean),u.head.rotation.x=0,u.head.rotation.z=S*.05*p-o.lean*.5}if(o.hop>0&&(o.hop-=t,u.root.position.y+=f?0:Math.abs(Math.sin(o.hop*Math.PI*2.5))*.55,u.armL.rotation.set(-2.8,0,.3),u.armR.rotation.set(-2.8,0,-.3)),o.dance>0){o.dance-=t;let S=this.time*9+a*1.3;u.root.position.y+=f?0:Math.abs(Math.sin(S))*.35,u.root.rotation.z=Math.sin(S)*.25,u.armL.rotation.set(-2.6+Math.sin(S)*.6,0,.5),u.armR.rotation.set(-2.6-Math.sin(S)*.6,0,-.5),u.legL.rotation.x=Math.sin(S)*.5,u.legR.rotation.x=-Math.sin(S)*.5,f||(l.rotation.y=o.heading+Math.sin(this.time*2.2+a)*.9)}let x=a===e.active&&e.dashT>0;x&&!o.wasDash&&(o.sqV=(o.sqV||0)-4),o.wasMoving&&!r.moving&&(o.walk||0)>.6&&(o.sqV=(o.sqV||0)+3.2),o.wasDash=x,o.wasMoving=r.moving,o.sq=(o.sq||0)+(o.sqV||0)*t,o.sqV=((o.sqV||0)-o.sq*220*t)*Math.max(0,1-12*t);let m=f?0:Cr.clamp(o.sq,-.22,.22),y=r.small?.74:1;if(l.scale.set(y*(1+m*.6),y*(1-m),y*(1+m*.6)),p>.7&&!f){let S=Math.floor(o.phase/Math.PI);S!==o.stepN&&(o.stepN=S,this.spark(r.x,.12,r.z,9075306,2,.6,.35))}o.wave=Math.max(0,o.wave-t),o.work=Math.max(0,(o.work||0)-t),o.blink-=t;let b=o.blink<.12&&o.blink>0;if(o.blink<=0&&(o.blink=2+Math.random()*3.5),u.eyes.scale.y=b?.1:1,o.tag.visible=!this.keyArt&&(a!==e.active||!!i.showYou),r.carrying){let S=r.small?.74:1;this.carried.position.set(r.x,2.35*S+.35+Math.sin(this.time*4)*.06,r.z),this.carried.rotation.y=this.time*2}}),this.carried.visible=!!e.carrier&&!i.hideCrew,this.nets&&e.chars.forEach((r,a)=>{let o=this.nets[a],l=r.nabbed>0&&!i.hideCrew;if(o.visible=l,!l)return;o.position.set(r.x,0,r.z);let c=Math.max(.02,r.nabbed/8),h=(r.freeT||0)/1.5;o.userData.ring.geometry.dispose(),o.userData.ring.geometry=new vs(1.05,1.25,40,1,0,Math.PI*2*(h>0?h:c)),o.userData.ring.material.color.setHex(h>0?6094730:16765503),o.userData.help.position.y=2.6+(this.reducedMotion?0:Math.sin(this.time*6)*.1)});let s=e.chars[e.active];this.ring.visible=!this.keyArt&&!i.hideCrew&&!i.showYou,this.ring.position.set(s.x,.03,s.z),this.ring.material.opacity=.55+Math.sin(this.time*5)*.25,e.guards.forEach((r,a)=>{let o=this.guards[a];if(!o)return;o.group.position.set(r.x,Math.sin(this.time*4+a)*.05,r.z),o.group.rotation.y=r.heading;let l=r.state==="chase",c=e.alertT>0;o.eye.material.color.setHex(l?16724040:4186367),o.siren.material.color.setHex(l||c?Math.sin(this.time*14)>0?16724040:4033535:4186367),o.cone.material.color.setHex(l?16738922:c?16756848:16773792);let h=e.sight();if(o.cone.scale.set(h/6.5,h/6.5,h/6.5),o.cone.position.z=3.35*(h/6.5),o.alert.visible=(r.alert>0||l)&&r.state!=="investigate",o.ask.visible=r.state==="investigate",o.huh.visible=r.state==="notice",o.huh.visible){let u=1.3+(this.reducedMotion?0:Math.sin(this.time*18)*.15);o.huh.scale.set(u,u,1)}if(r.state==="notice"&&(o.alert.visible=!1),o.ask.visible&&(o.ask.position.y=2.6+Math.sin(this.time*6)*.12),o.alert.visible&&(o.alert.position.y=2.6+Math.sin(this.time*10)*.1),o.lost.visible=o.fx==="huh"&&o.fxT>0,o.yay.visible=o.fx==="yay"&&o.fxT>0,o.body.rotation.set(0,0,0),o.fxT>0){o.fxT-=t;let u=this.reducedMotion;o.fx==="spin"&&!u&&(o.group.rotation.y=r.heading+(1-o.fxT/.5)*Math.PI*2),o.fx==="huh"&&(o.body.rotation.z=u?.15:Math.sin(this.time*5)*.25,o.lost.position.y=2.7+Math.sin(this.time*4)*.08),o.fx==="yay"&&!u&&(o.body.rotation.z=Math.sin(this.time*16)*.2,o.group.position.y+=Math.abs(Math.sin(this.time*12))*.25),(o.fx==="spin"||o.fx==="yay")&&(o.alert.visible=!1,o.huh.visible=o.fx==="spin")}})}updateCamera(e,t,i){let s=new N,r=new N,a=55,o=6,l=this.cut?"cut":this.camMode,c=e&&e.chars[i.focus??e.active];if(l==="cut")s.copy(this.cut.pos),r.copy(this.cut.look),a=this.cut.fov||50,o=this.cut.rate||2.2;else if(l==="chase"&&c){s.set(c.x+Math.sin(this.yaw)*7.2*Math.cos(.5),1.2+7.2*Math.sin(.5),c.z+Math.cos(this.yaw)*7.2*Math.cos(.5));let m=this.lookAhead||(this.lookAhead=new ve),y=this.reducedMotion?0:(c.vx||0)*.22,b=this.reducedMotion?0:(c.vz||0)*.22;m.x+=(y-m.x)*Math.min(1,t*3),m.y+=(b-m.y)*Math.min(1,t*3),s.x+=m.x*.6,s.z+=m.y*.6,r.set(c.x-Math.sin(this.yaw)*1.6+m.x,1.3,c.z-Math.cos(this.yaw)*1.6+m.y),o=9}else{let g=this.time*.05;s.set(we/2+Math.sin(g)*46*1.5,30*1.5,Ae/2+Math.cos(g)*46*1.5),r.set(we/2,0,Ae/2-1),a=50,o=2}let h=this.camSnap||this.reducedMotion&&l!=="chase"?1:1-Math.exp(-t*o),u=this.camPos.distanceTo(s)>12&&!this.camSnap?.35:1;this.camPos.lerp(s,Math.min(1,h*u)),this.camLook.lerp(r,Math.min(1,h*u)),this.camSnap=!1,this.camera.fov+=(a-this.camera.fov)*Math.min(1,t*4),this.camera.updateProjectionMatrix(),this.shake=Math.max(0,this.shake-t*1.6);let f=this.reducedMotion?0:this.shake*this.shake*.3;this.camera.position.set(this.camPos.x+f*Math.sin(this.time*41),this.camPos.y+f*Math.sin(this.time*33+1),this.camPos.z),this.camera.lookAt(this.camLook),Dr.uFadeOn.value=l==="chase"&&c?1:0,c&&(Dr.uFadeA.value.copy(this.camera.position),Dr.uFadeB.value.set(c.x,1.2,c.z));let d=Math.round(this.camLook.x),p=Math.round(this.camLook.z);this.sun.target.position.set(d,0,p),this.sun.position.set(d-26,34,p+20),this.sky.position.copy(this.camera.position);for(let g of this.roomSigns){let x=this.camera.position.distanceTo(g.position),m=Cr.clamp((x-11)/7,0,1);g.material.opacity=m,g.visible=m>.02}}addShake(e){this.shake=Math.min(1,this.shake+e)}warm(e){let t=[];this.scene.traverse(s=>{s.visible||(t.push(s),s.visible=!0)});let i=Dr.uFadeOn.value;this.renderer.compile(this.scene,this.camera),this.renderer.render(this.scene,this.camera);for(let s of t)s.visible=!1;Dr.uFadeOn.value=i}};function O1(){let n=new Pt({color:2366014,side:$t});return n.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
transformed += normal * 0.035;`)},n.customProgramCacheKey=()=>"outline",n}function z1(n){let i=(s,r)=>{n.fillStyle="#c89b3c",n.fillRect(s*128,0,128,256),n.fillStyle=r,n.fillRect(s*128+10,10,108,236)};i(0,"#ffb07a"),n.fillStyle="#ffe08a",n.beginPath(),n.arc(64,110,34,0,7),n.fill(),n.fillStyle="#7a5ad8",n.beginPath(),n.moveTo(10,200),n.quadraticCurveTo(50,120,118,190),n.lineTo(118,246),n.lineTo(10,246),n.fill(),n.fillStyle="#4fc46a",n.beginPath(),n.moveTo(10,230),n.quadraticCurveTo(70,170,118,220),n.lineTo(118,246),n.lineTo(10,246),n.fill(),i(1,"#fff6e8"),n.fillStyle="#ff4b4b",n.fillRect(152,30,50,80),n.fillStyle="#3d8bff",n.beginPath(),n.arc(208,150,30,0,7),n.fill(),n.fillStyle="#ffd23f",n.beginPath(),n.moveTo(148,230),n.lineTo(198,170),n.lineTo(238,230),n.fill(),i(2,"#9fd8ff"),n.fillStyle="#ff9a3c",n.beginPath(),n.arc(320,140,40,0,7),n.fill(),n.beginPath(),n.moveTo(286,115),n.lineTo(294,80),n.lineTo(314,105),n.fill(),n.beginPath(),n.moveTo(354,115),n.lineTo(346,80),n.lineTo(326,105),n.fill(),n.fillStyle="#231d38",n.beginPath(),n.arc(306,135,5,0,7),n.arc(334,135,5,0,7),n.fill(),n.strokeStyle="#231d38",n.lineWidth=3,n.beginPath(),n.arc(320,150,12,.2,Math.PI-.2),n.stroke(),i(3,"#2f6fd8"),n.strokeStyle="#d8ecff",n.lineWidth=3,n.strokeRect(406,30,84,70),n.strokeRect(406,110,40,60),n.strokeRect(450,110,40,60),n.beginPath(),n.moveTo(406,200),n.lineTo(490,200),n.stroke(),n.fillStyle="#ffd23f",n.beginPath(),n.arc(448,65,9,0,7),n.fill(),n.font="bold 18px sans-serif",n.fillStyle="#d8ecff",n.fillText("X",442,232)}var Vc=class{constructor(){this.ctx=null,this.volume=.7,this.hostMuted=!1,this.mode="off",this.musicOn=!0,this.step=0,this.nextT=0,this.timer=null}unlock(){if(!this.ctx){let e=window.AudioContext||window.webkitAudioContext;if(!e)return;this.ctx=new e,this.master=this.ctx.createGain(),this.master.connect(this.ctx.destination),this.applyVolume();let t=this.ctx.sampleRate*.5;this.noise=this.ctx.createBuffer(1,t,this.ctx.sampleRate);let i=this.noise.getChannelData(0),s=12345;for(let r=0;r<t;r++)s=s*1103515245+12345&2147483647,i[r]=s/1073741823-1}this.ctx.state==="suspended"&&this.ctx.resume()}setVolume(e){this.volume=e,this.applyVolume()}setHostMuted(e){this.hostMuted=e,this.applyVolume()}applyVolume(){this.master&&(this.master.gain.value=this.hostMuted?0:this.volume*.5)}tone(e,t,{type:i="sine",gain:s=.3,slide:r=0,delay:a=0}={}){if(!this.ctx||this.ctx.state!=="running")return;let o=this.ctx.currentTime+a,l=this.ctx.createOscillator(),c=this.ctx.createGain();l.type=i,l.frequency.setValueAtTime(e,o),r&&l.frequency.exponentialRampToValueAtTime(Math.max(20,e*r),o+t),c.gain.setValueAtTime(1e-4,o),c.gain.exponentialRampToValueAtTime(s,o+.01),c.gain.exponentialRampToValueAtTime(1e-4,o+t),l.connect(c).connect(this.master),l.start(o),l.stop(o+t+.02)}hiss(e,{freq:t=1200,q:i=1,gain:s=.2,slide:r=1,delay:a=0}={}){if(!this.ctx||this.ctx.state!=="running")return;let o=this.ctx.currentTime+a,l=this.ctx.createBufferSource();l.buffer=this.noise;let c=this.ctx.createBiquadFilter();c.type="bandpass",c.Q.value=i,c.frequency.setValueAtTime(t,o),r!==1&&c.frequency.exponentialRampToValueAtTime(t*r,o+e);let h=this.ctx.createGain();h.gain.setValueAtTime(1e-4,o),h.gain.exponentialRampToValueAtTime(s,o+.02),h.gain.exponentialRampToValueAtTime(1e-4,o+e),l.connect(c).connect(h).connect(this.master),l.start(o),l.stop(o+e+.02)}setMusic(e){this.musicOn=e,e||this.music("off")}music(e){this.musicOn||(e="off");let t=this.mode;if(this.mode=e,e==="off"){this.timer&&(clearInterval(this.timer),this.timer=null);return}this.ctx&&(this.timer||(this.step=0,this.nextT=this.ctx.currentTime+.05,this.timer=setInterval(()=>this.schedule(),90)),e==="chase"&&t!=="chase"&&this.stinger())}stinger(){[0,.07,.14].forEach((e,t)=>this.tone([392,466,587][t],.12,{type:"square",gain:.07,delay:e}))}note(e,t,i,s,r){let a=this.ctx.createOscillator(),o=this.ctx.createGain();a.type=s,a.frequency.setValueAtTime(t,e),o.gain.setValueAtTime(1e-4,e),o.gain.exponentialRampToValueAtTime(r,e+.01),o.gain.exponentialRampToValueAtTime(1e-4,e+i),a.connect(o).connect(this.master),a.start(e),a.stop(e+i+.02)}tick(e,t,i){let s=this.ctx.createBufferSource();s.buffer=this.noise;let r=this.ctx.createBiquadFilter();r.type="highpass",r.frequency.value=i;let a=this.ctx.createGain();a.gain.setValueAtTime(t,e),a.gain.exponentialRampToValueAtTime(1e-4,e+.05),s.connect(r).connect(a).connect(this.master),s.start(e),s.stop(e+.07)}schedule(){if(!this.ctx||this.ctx.state!=="running"||this.mode==="off")return;this.nextT<this.ctx.currentTime-.5&&(this.nextT=this.ctx.currentTime+.05);let e=this.mode==="chase",t=60/(e?150:104)/2,i=[110,0,131,0,147,0,131,0,110,0,131,0,156,147,131,0],s=[110,220,110,220,131,262,131,262,147,294,147,294,165,330,196,392];for(;this.nextT<this.ctx.currentTime+.25;){let r=this.step%16,a=this.nextT,o=(e?s:i)[r];o&&this.note(a,o,e?.11:.16,e?"sawtooth":"triangle",e?.035:.07),(e||r%2===0)&&this.tick(a,e?.025:.012,e?7e3:9e3),!e&&r===12&&this.note(a,523,.09,"sine",.02),e&&r%4===0&&this.note(a,55,.2,"square",.04),this.step++,this.nextT+=t}}voice(e=260,t="triangle",i=6){let s=Math.max(3,Math.min(9,i));for(let r=0;r<s;r++){let a=e*(1+Math.sin(r*2.3+e)*.22+(r===s-1?.25:0));this.tone(a,.07,{type:t,gain:t==="square"||t==="sawtooth"?.05:.12,slide:1.1+r%2*.15,delay:r*.085})}}play(e){switch(e){case"click":this.tone(660,.06,{type:"triangle",gain:.12});break;case"step":this.hiss(.05,{freq:900,gain:.03});break;case"task":[660,880,1320].forEach((t,i)=>this.tone(t,.16,{type:"triangle",gain:.18,delay:i*.07}));break;case"botTask":this.tone(990,.08,{type:"sine",gain:.05});break;case"fail":this.tone(300,.22,{type:"square",gain:.08,slide:.6});break;case"good":this.tone(880,.08,{type:"triangle",gain:.12});break;case"alarm":for(let t=0;t<3;t++)this.tone(880,.14,{type:"square",gain:.1,delay:t*.3}),this.tone(660,.14,{type:"square",gain:.1,delay:t*.3+.15});break;case"fixed":[523,659,784,1046].forEach((t,i)=>this.tone(t,.14,{type:"triangle",gain:.15,delay:i*.06}));break;case"bubble":this.tone(300,.35,{type:"sine",gain:.22,slide:2.2}),this.hiss(.25,{freq:2500,gain:.05,delay:.1});break;case"pop":this.tone(1200,.08,{type:"sine",gain:.22,slide:.4}),this.hiss(.08,{freq:4e3,gain:.08});break;case"swipe":this.hiss(.3,{freq:3e3,slide:.3,gain:.1}),this.tone(700,.25,{type:"triangle",gain:.08,slide:.5});break;case"spotted":this.tone(1400,.1,{type:"square",gain:.1}),this.tone(1400,.1,{type:"square",gain:.1,delay:.14});break;case"shook":[659,784,988,1319].forEach((t,i)=>this.tone(t,.12,{type:"triangle",gain:.14,delay:i*.05})),this.hiss(.25,{freq:2500,slide:.4,gain:.06});break;case"caught":this.tone(500,.4,{type:"sawtooth",gain:.07,slide:.4});break;case"notice":this.tone(520,.09,{type:"triangle",gain:.16,slide:1.6}),this.tone(980,.12,{type:"triangle",gain:.12,delay:.1});break;case"phew":this.tone(700,.25,{type:"sine",gain:.1,slide:.6});break;case"bell":[0,.35].forEach(t=>{this.tone(1046,.9,{type:"sine",gain:.22,delay:t}),this.tone(1568,.6,{type:"sine",gain:.08,delay:t})});break;case"vote":this.tone(520,.08,{type:"square",gain:.08});break;case"reveal":this.tone(220,.5,{type:"sawtooth",gain:.06,slide:2}),this.hiss(.6,{freq:600,slide:4,gain:.08});break;case"win":[523,659,784,1046,784,1046,1318].forEach((t,i)=>this.tone(t,.2,{type:"triangle",gain:.16,delay:i*.11}));break;case"lose":[392,349,311,262].forEach((t,i)=>this.tone(t,.3,{type:"triangle",gain:.14,delay:i*.18}));break;case"escape":[784,988,1175,1568].forEach((t,i)=>this.tone(t,.22,{type:"square",gain:.08,delay:i*.09}));break;case"levelup":[523,784,1046,1318,1568].forEach((t,i)=>this.tone(t,.25,{type:"triangle",gain:.17,delay:i*.09}));break;case"boing":this.tone(180,.35,{type:"sine",gain:.25,slide:3.2}),this.tone(360,.2,{type:"triangle",gain:.1,slide:.5,delay:.18});break;case"cheer":[523,659,784,1046].forEach((t,i)=>this.tone(t,.18,{type:"square",gain:.07,delay:i*.07})),this.hiss(.6,{freq:1800,q:.6,gain:.12,slide:1.2,delay:.2});break;case"beep":[880,1175,880,1318].forEach((t,i)=>this.tone(t,.07,{type:"square",gain:.07,delay:i*.09}));break;case"huh":this.tone(420,.14,{type:"triangle",gain:.13,slide:.7}),this.tone(380,.22,{type:"triangle",gain:.13,slide:1.5,delay:.15});break;case"spin":this.tone(600,.3,{type:"triangle",gain:.1,slide:2.5});break;case"achoo":this.tone(700,.08,{type:"triangle",gain:.12,slide:1.4}),this.hiss(.25,{freq:3e3,gain:.14,slide:.4,delay:.12});break;case"squeak":this.tone(1300,.09,{type:"sine",gain:.18,slide:1.5}),this.tone(1500,.12,{type:"sine",gain:.15,slide:.7,delay:.1});break;case"whoosh":this.hiss(.22,{freq:1500,slide:2.2,gain:.08});break;case"sparkle":[1568,2093,2637].forEach((t,i)=>this.tone(t,.12,{type:"sine",gain:.08,delay:i*.06}));break;case"van":this.hiss(1.4,{freq:200,q:.7,gain:.18,slide:2}),this.tone(80,1.2,{type:"sawtooth",gain:.05,slide:1.8});break;default:break}}};var co=[{id:"red",hex:"#ff4b5c",name:"Red"},{id:"blue",hex:"#3d8bff",name:"Blue"},{id:"yellow",hex:"#ffd23f",name:"Yellow"},{id:"green",hex:"#3cd070",name:"Green"}];function Gu(n,{sound:e,reduced:t=!1}={}){let i={title:n.name||"Task",game:n.game||"dial"},s=document.getElementById("mg");s.innerHTML="",s.hidden=!1;let r=ht("div","mg-card"),a=ht("div","mg-head"),o=ht("h2","",i.title);o.id="mg-title";let l=ht("button","mg-x","\u2715");l.type="button",l.setAttribute("aria-label","Close task"),a.append(o,l);let c=ht("p","mg-help"),h=ht("div","mg-body");return r.append(a,c,h),r.setAttribute("role","dialog"),r.setAttribute("aria-labelledby","mg-title"),s.append(r),new Promise(u=>{let f=!1,d=[],p=m=>{if(!f){f=!0;for(let y of d)y();m?(r.classList.add("mg-win"),e&&e.play("task"),setTimeout(()=>{s.hidden=!0,s.innerHTML="",u(!0)},t?250:650)):(s.hidden=!0,s.innerHTML="",u(!1))}},g=m=>{m.code==="Escape"&&(m.preventDefault(),m.stopImmediatePropagation(),p(!1))};window.addEventListener("keydown",g,!0),d.push(()=>window.removeEventListener("keydown",g,!0)),l.onclick=()=>p(!1);let x={body:h,help:c,sound:e,reduced:t,finish:p,cleanups:d,card:r};({dial:B1,claw:V1,wires:H1,simon:G1,vent:W1})[i.game](x),setTimeout(()=>{let m=h.querySelector("button");m&&m.focus()},30)})}function ht(n,e,t){let i=document.createElement(n);return e&&(i.className=e),t!==void 0&&(i.textContent=t),i}function ho(n,e){let t=i=>{e(i)&&(i.preventDefault(),i.stopPropagation())};window.addEventListener("keydown",t,!0),n.cleanups.push(()=>window.removeEventListener("keydown",t,!0))}function Wu(n,e){let t=performance.now(),i=0,s=!0,r=a=>{s&&(e(Math.min(.05,(a-t)/1e3)),t=a,i=requestAnimationFrame(r))};i=requestAnimationFrame(r),n.cleanups.push(()=>{s=!1,cancelAnimationFrame(i)})}function Xu(n){let e=ht("div","mg-pips");for(let t=0;t<n;t++)e.append(ht("span"));return{node:e,set(t){[...e.children].forEach((i,s)=>i.classList.toggle("on",s<t))}}}function B1(n){n.help.textContent="Stop the needle in the green zone. 3 clicks to open it!";let e=ht("div","dial"),t=ht("div","dial-zone"),i=ht("div","dial-needle"),s=ht("div","dial-hub");e.append(t,i,s);let r=Xu(3),a=ht("button","mg-big","STOP!");a.type="button",n.body.append(e,r.node,a);let o=0,l=0,c=150,h=0,u=70,f=0,d=()=>{h=40+Math.random()*280,t.style.background=`conic-gradient(from ${h-u/2}deg, #3cd070 0deg ${u}deg, transparent ${u}deg 360deg)`};d(),Wu(n,g=>{if(f>0){f-=g;return}o=(o+c*g)%360,i.style.transform=`rotate(${o}deg)`});let p=()=>{if(f>0)return;if(Math.abs((o-h+540)%360-180)<=u/2+4){if(l++,r.set(l),n.sound&&n.sound.play("good"),e.classList.remove("shake"),l>=3){n.finish(!0);return}c+=45,u=Math.max(48,u-8),d(),f=.25}else n.sound&&n.sound.play("fail"),e.classList.remove("shake"),e.offsetWidth,e.classList.add("shake"),f=.35};a.onclick=p,ho(n,g=>g.code==="Space"||g.code==="Enter"?(g.repeat||p(),!0):!1)}function V1(n){n.help.textContent="Press GRAB when the claw is right above the sparkly prize. Get 2!";let e=ht("div","claw"),t=ht("div","claw-rail"),i=ht("div","claw-arm"),s=ht("div","claw-hook");i.append(s);let r=ht("div","claw-slots"),a=[];for(let m=0;m<5;m++){let y=ht("div","claw-item");r.append(y),a.push(y)}e.append(t,i,r);let o=Xu(2),l=ht("button","mg-big","GRAB!");l.type="button",n.body.append(e,o.node,l);let c=0,h=1,u=.55,f=0,d=0,p=0,g=()=>{let m;do m=Math.floor(Math.random()*5);while(m===f&&d);f=m,a.forEach((y,b)=>{y.className="claw-item"+(b===f?" prize":"")})};g(),Wu(n,m=>{if(p>0){p-=m;let y=p>.35?(.7-p)/.35:p/.35;s.style.height=20+Math.max(0,y)*110+"px";return}c+=h*u*m,c>1?(c=1,h=-1):c<0&&(c=0,h=1),i.style.left=6+c*76+"%"});let x=()=>{if(p>0)return;p=.7;let m=Math.round(c*4),y=Math.abs(c*4-f)<.42;setTimeout(()=>{if(y&&m===f){if(d++,o.set(d),n.sound&&n.sound.play("good"),a[f].classList.add("got"),d>=2){n.finish(!0);return}u+=.2,setTimeout(g,250)}else n.sound&&n.sound.play("fail")},350)};l.onclick=x,ho(n,m=>m.code==="Space"||m.code==="Enter"?(m.repeat||x(),!0):!1)}function H1(n){n.help.textContent="Tap a wire on the left, then the plug with the same colour on the right.";let e=ht("div","wires"),t=ht("div","wires-col"),i=ht("div","wires-col"),s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("class","wires-svg"),s.setAttribute("viewBox","0 0 100 100"),s.setAttribute("preserveAspectRatio","none"),e.append(t,s,i),n.body.append(e);let r=co.slice().sort(()=>Math.random()-.5),a=[],o=[],l=-1,c=0;co.forEach((f,d)=>{let p=ht("button","wire-end",String(d+1));p.type="button",p.style.setProperty("--c",f.hex),p.setAttribute("aria-label",`${f.name} wire (${d+1})`),p.onclick=()=>h(d),t.append(p),a.push(p)}),r.forEach((f,d)=>{let p=ht("button","wire-end plug","ABCD"[d]);p.type="button",p.style.setProperty("--c",f.hex),p.setAttribute("aria-label",`${f.name} plug (${"ABCD"[d]})`),p.onclick=()=>u(d),i.append(p),o.push(p)});let h=f=>{a[f].classList.contains("done")||(l=f,a.forEach((d,p)=>d.classList.toggle("sel",p===f)),n.sound&&n.sound.play("click"))},u=f=>{if(!(l<0||o[f].classList.contains("done")))if(r[f]===co[l]){let d=(l+.5)*25,p=(f+.5)*25,g=document.createElementNS("http://www.w3.org/2000/svg","path");if(g.setAttribute("d",`M0 ${d} C 50 ${d}, 50 ${p}, 100 ${p}`),g.setAttribute("stroke",co[l].hex),g.setAttribute("stroke-width","6"),g.setAttribute("fill","none"),g.setAttribute("vector-effect","non-scaling-stroke"),s.append(g),a[l].classList.add("done"),a[l].classList.remove("sel"),o[f].classList.add("done"),a[l].disabled=!0,o[f].disabled=!0,l=-1,c++,n.sound&&n.sound.play("good"),c>=4)n.finish(!0);else{let x=a.find(m=>!m.disabled);x&&x.focus()}}else n.sound&&n.sound.play("fail"),o[f].classList.remove("shake"),o[f].offsetWidth,o[f].classList.add("shake")};ho(n,f=>{let d="1234".indexOf(f.key);if(d>=0)return h(d),!0;let p="abcd".indexOf(f.key.toLowerCase());return p>=0&&f.key.length===1?(u(p),!0):!1})}function G1(n){n.help.textContent="Watch the lights, then press them in the same order.";let e=ht("div","simon"),t=co.map((g,x)=>{let m=ht("button","pad",String(x+1));return m.type="button",m.style.setProperty("--c",g.hex),m.setAttribute("aria-label",`${g.name} pad (${x+1})`),m.onclick=()=>p(x),e.append(m),m}),i=ht("p","mg-status","Watch...");i.setAttribute("aria-live","polite");let s=Xu(2);n.body.append(e,i,s.node);let r=[523,659,784,988],a=[],o=0,l=0,c=!0,h=[];n.cleanups.push(()=>h.forEach(clearTimeout));let u=(g,x)=>{t[g].classList.add("lit"),n.sound&&n.sound.tone(r[g],.22,{type:"triangle",gain:.15}),h.push(setTimeout(()=>t[g].classList.remove("lit"),x))},f=()=>{c=!0,o=0,i.textContent="Watch...";let g=n.reduced?700:560;a.forEach((x,m)=>h.push(setTimeout(()=>u(x,g*.6),800+m*g))),h.push(setTimeout(()=>{c=!1,i.textContent="Your turn!"},800+a.length*g))},d=g=>{a=[];for(let x=0;x<g;x++)a.push(Math.floor(Math.random()*4));f()},p=g=>{if(!c)if(u(g,180),a[o]===g){if(o++,o>=a.length){if(l++,s.set(l),l>=2){n.finish(!0);return}c=!0,i.textContent="Nice! One more...",h.push(setTimeout(()=>d(4),700))}}else n.sound&&n.sound.play("fail"),i.textContent="Oops! Watch again.",c=!0,h.push(setTimeout(f,800))};ho(n,g=>{let x="1234".indexOf(g.key);return x>=0?(g.repeat||p(x),!0):!1}),d(3)}function W1(n){n.help.textContent="Dodge the dust bunnies! Tap UP or DOWN (or the arrow keys).";let e=ht("div","vent"),t=ht("div","vent-mini");e.append(t);let i=ht("div","vent-bar"),s=ht("i");i.append(s);let r=ht("div","vent-btns"),a=ht("button","mg-big vent-up","UP");a.type="button";let o=ht("button","mg-big vent-down","DOWN");o.type="button",r.append(a,o),n.body.append(e,i,r);let l=1,c=0,h=0,u=.6,f=0,d=[],p=()=>{t.style.top=l*33.3+4+"%"};p();let g=x=>{let m=Math.max(0,Math.min(2,l+x));m!==l&&(l=m,p(),n.sound&&n.sound.play("whoosh"))};a.onclick=()=>g(-1),o.onclick=()=>g(1),ho(n,x=>x.code==="ArrowUp"||x.code==="KeyW"?(g(-1),!0):x.code==="ArrowDown"||x.code==="KeyS"?(g(1),!0):!1),Wu(n,x=>{let m=h>0?.07:.2;if(h=Math.max(0,h-x),c=Math.min(1,c+m*x),s.style.width=Math.round(c*100)+"%",t.classList.toggle("sneeze",h>0),u-=x,u<=0&&c<.85){u=.75+Math.random()*.5;let y=ht("div","vent-bunny"),b=Math.floor(Math.random()*3);y.style.top=b*33.3+6+"%",e.append(y),d.push({node:y,lane:b,x:100})}for(let y=d.length-1;y>=0;y--){let b=d[y];b.x-=x*55,b.node.style.left=b.x+"%",!b.hit&&b.lane===l&&b.x<22&&b.x>8&&(b.hit=!0,h=.6,f++,b.node.classList.add("poof"),n.sound&&n.sound.play("achoo")),b.x<-12&&(b.node.remove(),d.splice(y,1))}c>=1&&n.finish(!0)})}function $u(n,e){let t=li.find(s=>s.id===e),i=n.gear[e]||0;return!t||i>=2?null:i===0?t.price:t.up}function I0(n,e){let t=$u(n,e);return t===null||n.coins<t?!1:(n.coins-=t,n.gear[e]=(n.gear[e]||0)+1,n.gear[e]===1&&n.loadout.length<Oi&&n.loadout.push(e),!0)}function L0(n,e){if(!n.gear[e])return!1;let t=n.loadout.indexOf(e);return t>=0?(n.loadout.splice(t,1),!0):n.loadout.length>=Oi?!1:(n.loadout.push(e),!0)}function k0(n){return Object.fromEntries(n.loadout.filter(e=>n.gear[e]).map(e=>[e,n.gear[e]]))}var mn={play:15,clue:10,gadget:10,escape:50,firstTry:25,noCatch:20,solved:40,challenge:30};function R0(n){return 80+(n-1)*40}function Ur(n){let e=1,t=R0(1),i=n;for(;i>=t&&e<30;)i-=t,e++,t=R0(e);return{level:e,into:i,need:t}}var Hc=[{level:1,colors:["red","blue","green","yellow"],hats:["beanie","cap"]},{level:2,colors:["pink"],hats:["cat"]},{level:3,colors:["orange"],hats:["headphones"]},{level:4,colors:["purple"],hats:[]},{level:5,colors:[],hats:["tophat"]},{level:6,colors:["cyan"],hats:[]},{level:7,colors:[],hats:["propeller"]}],P0=[{level:1,name:"Rookie"},{level:3,name:"Sneaky"},{level:5,name:"Detective"},{level:7,name:"Mastermind"},{level:10,name:"Legend"},{level:14,name:"Gem Whisperer"},{level:18,name:"Grand Legend"}];function qu(n){let e=P0[0].name;for(let t of P0)n>=t.level&&(e=t.name);return e}function Yu(n){let e=[],t=[];for(let i of Hc)n>=i.level&&(e.push(...i.colors),t.push(...i.hats));return{colors:e,hats:t}}function Fr(n,e){for(let t of Hc)if(t[n].includes(e))return t.level;return 99}function D0(n){let e=n.result,t=[];t.push(["Played a heist",mn.play]);let i=n.found.filter(Boolean).length;i&&t.push([`${i} clue${i>1?"s":""} found`,i*mn.clue]);let s=n.gadgetsUsed.size;return s&&t.push([`${s} gadget${s>1?"s":""} used`,s*mn.gadget]),e&&e.crewWins&&(t.push(["Got away with the real gem",mn.escape]),e.wrongGrabs||t.push(["Real gem on the first try",mn.firstTry]),e.caught||t.push(["Nobody got caught",mn.noCatch])),{lines:t,total:t.reduce((r,a)=>r+a[1],0)}}var N0="capercrew.save.v1",Rs={v:1,coins:0,gear:{},loadout:[],xp:0,wins:0,plays:0,escapes:0,best:null,campaign:{},heistBest:{},beat:!1,solved:0,bestScore:0,daily:{key:"",done:[],played:!1},streak:{last:"",n:0,best:0,badges:[]},goldDucks:{},color:"orange",hat:"beanie",skin:null,seenIntro:!1,settings:{volume:.7,gfx:"auto",reduced:null,fps:!1,difficulty:"easy",music:!0}};function U0(n=F0()){try{let e=n&&n.getItem(N0);if(!e)return Nr(Rs);let t=JSON.parse(e);if(!t||typeof t!="object"||typeof t.xp!="number")return Nr(Rs);let i={...Nr(Rs),...t,settings:{...Rs.settings,...t.settings||{}}};i.xp=Math.max(0,Math.min(1e7,Math.floor(i.xp))),(!i.campaign||typeof i.campaign!="object")&&(i.campaign={}),(!i.heistBest||typeof i.heistBest!="object")&&(i.heistBest={});for(let r of Object.keys(i.heistBest)){let a=Math.floor(i.heistBest[r]);a>=0&&a<=5e3?i.heistBest[r]=a:delete i.heistBest[r]}(!i.daily||typeof i.daily!="object"||!Array.isArray(i.daily.done))&&(i.daily=Nr(Rs.daily)),(!i.streak||typeof i.streak!="object"||!Array.isArray(i.streak.badges))&&(i.streak=Nr(Rs.streak)),i.streak.n=Math.max(0,Math.floor(i.streak.n)||0),(!i.goldDucks||typeof i.goldDucks!="object")&&(i.goldDucks={}),i.coins=Number.isFinite(i.coins)?Math.max(0,Math.min(1e6,Math.floor(i.coins))):0;let s={};if(i.gear&&typeof i.gear=="object")for(let r of li){let a=Math.floor(i.gear[r.id]);a>=1&&(s[r.id]=Math.min(2,a))}return i.gear=s,i.loadout=Array.isArray(i.loadout)?[...new Set(i.loadout)].filter(r=>s[r]).slice(0,Oi):[],i}catch{return Nr(Rs)}}function Kt(n,e=F0()){try{return e&&e.setItem(N0,JSON.stringify(n)),!0}catch{return!1}}function Nr(n){return JSON.parse(JSON.stringify(n))}function F0(){try{return window.localStorage}catch{return null}}var Ot=n=>[n[0]*1.5,n[1]>20?n[1]*1.5:n[1],n[2]*1.5],ne=n=>document.getElementById(n),me=new Vc,$=U0(),O0=window.matchMedia?window.matchMedia("(prefers-reduced-motion: reduce)"):null,es=()=>$.settings.reduced??(O0?O0.matches:!1);Yu(Ur($.xp).level).colors.includes($.color)||($.color="red");var U={mode:"loading",h:null,paused:!1,hostPaused:!1,cut:null,over:null,busy:!1},fo=!1,$1=(async()=>{try{await Promise.race([Di.init({manifest:lh}),new Promise((n,e)=>setTimeout(()=>e(new Error("timeout")),5e3))]),fo=!0,Di.onPause(n=>{U.hostPaused=n,n&&U.mode==="play"&&Br()}),Di.audio.onHostMute(n=>me.setHostMuted(n))}catch(n){console.info("[caper-crew] OpenGame services unavailable:",n&&n.message)}})();function sd(n,e){if(fo)try{Di.track(n,e)}catch{}}async function gi(n){if(fo)try{let e=await Di.achievements.unlock(n);e.ok&&e.value.firstUnlock&&mt("Achievement: "+lh.achievements.find(t=>t.id===n)?.title,"gold")}catch{}}var Z;try{Z=new Bc(ne("game"))}catch(n){throw document.body.innerHTML='<div style="font:20px sans-serif;padding:40px;text-align:center">Caper Crew needs 3D graphics (WebGL), and this browser or device has them turned off.<br>Try a newer browser, or turn on hardware acceleration.</div>',n}Z.reducedMotion=es();var q1=["shop","loading","title","play","accuse","ending","style","howto","settings","pause","over"],ts="title";function Jt(n){for(let e of q1)ne(e).hidden=e!==n;ne("overlay").classList.toggle("hidden",!n),ne("overlay").classList.toggle("dim",!!n&&U.mode!=="title"&&U.mode!=="loading"),n&&setTimeout(()=>{let e=ne(n).querySelector("button, select, input");e&&e.focus({preventScroll:!0})},20)}var Xc=0,$c=0;function mt(n,e="",t=2.6){let i=ne("toast"),s=/\bred\b/.test(e);!s&&$c>0||($c=s?1.5:0,i.textContent=n,i.className="show "+e,Xc=t)}function Or(n=.6){es()&&(n*=.35);let e=ne("flash");e.style.transition="none",e.style.opacity=n,requestAnimationFrame(()=>{e.style.transition="opacity 0.45s",e.style.opacity=0})}var Y1=[3,7,14],Gc=(n,e,t)=>{let i=-1,s=1e9;return n.guards.forEach((r,a)=>{if(t&&!t(r))return;let o=Math.hypot(r.x-e.x,r.z-e.z);o<s&&(s=o,i=a)}),i},Qu=n=>"#"+U.h.chars[n].color.toString(16).padStart(6,"0"),xi=n=>U.h.chars[n].name,Zu={lock:"Pip",hack:"Byte",vent:"Mini"},ed={lock:1,hack:2,vent:3};function W0(){let n=Ur($.xp);ne("profile").innerHTML=`<span class="lv">Level ${n.level} \xB7 ${qu(n.level)}</span>
    <div class="xpbar"><i style="width:${Math.round(n.into/n.need*100)}%"></i></div>
    <span class="muted small">${n.into} / ${n.need} XP to level ${n.level+1} \xB7 ${$.wins} win${$.wins===1?"":"s"}</span>`}function td(){let n=Ur($.xp).level,e=Yu(n),t=ne("sw-colors");t.innerHTML="";for(let s of Gs){let r=document.createElement("button");r.type="button";let a=e.colors.includes(s.id);r.className="sw"+(a?"":" locked")+($.color===s.id?" sel":""),r.style.setProperty("--c","#"+s.hex.toString(16).padStart(6,"0")),r.setAttribute("aria-label",`${s.name}${a?"":", unlocks at level "+Fr("colors",s.id)}`),r.setAttribute("aria-pressed",$.color===s.id),a||(r.innerHTML=`<span class="lock">Lv ${Fr("colors",s.id)}</span>`),r.onclick=()=>{if(!a){mt(`Reach level ${Fr("colors",s.id)} to unlock ${s.name}.`);return}$.color=s.id,Kt($),me.play("click"),td()},t.append(r)}let i=ne("sw-hats");i.innerHTML="";for(let s of pf){let r=document.createElement("button");r.type="button";let a=e.hats.includes(s);r.className="sw hat"+(a?"":" locked")+($.hat===s?" sel":""),r.textContent=ko[s],r.setAttribute("aria-pressed",$.hat===s),a||(r.innerHTML+=`<span class="lock">Lv ${Fr("hats",s)}</span>`),r.onclick=()=>{if(!a){mt(`Reach level ${Fr("hats",s)} to unlock the ${ko[s]}.`);return}$.hat=s,Kt($),me.play("click"),td()},i.append(r)}}function rd(){U.mode="title",U.h=null,Z.cut=null,Z.camMode="orbit",Z.setCrew([]),Z.setGuards([]),Z.setHeist(null),document.body.classList.remove("cinema"),ne("hud").classList.add("hidden"),W0(),Jt("title")}var Z1=n=>n===1||!!$.campaign[n-1];function ad(){let n=$.settings.difficulty||"easy";for(let h of document.querySelectorAll(".diff"))h.setAttribute("aria-pressed",h.dataset.diff===n);ne("diff-note").textContent=n==="easy"?'Easy: slower guards that see less, and a longer "?!" before they chase.':'Tricky: faster guards that see further, and a shorter "?!" before they chase.',K1();let e=ne("heist-list");e.innerHTML="";for(let h of Vs){let u=document.createElement("button");u.type="button",u.className="heist",u.dataset.level=h.n;let f=$.campaign[h.n]||0,d=Z1(h.n);u.disabled=!d;let p=($.heistBest||{})[h.n],g=p!=null?Co(p):null,x=(($.goldDucks||{})[String(h.n)]||[]).filter(Boolean).length;u.innerHTML=`<span class="num">${h.n}</span><span><b></b><small></small></span><span class="stars">${d?`<i class="duckct" title="Golden ducks found">Ducks ${x}/3</i>`:""}${d?"\u2605".repeat(f)+"\u2606".repeat(3-f):"Locked"}${p!=null?`<em class="medal ${g?g.id:"none"}">${g?g.name:"Best"} \xB7 ${p}</em>`:""}</span>`,u.querySelector("b").textContent=h.name,u.querySelector("small").textContent=d?h.trick:`Finish heist ${h.n-1} to open this one.`,u.setAttribute("aria-label",`Heist ${h.n}: ${h.name}. ${d?f+" of 3 stars.":"Locked."}${p!=null?` Best score ${p}${g?", "+g.name+" medal":""}.`:""}`),u.onclick=()=>{me.unlock(),me.play("click"),qc(n,h.n,!1)},e.append(u)}let t=Hs();$.daily.key!==t&&($.daily={key:t,done:[],played:!1});let i=jd(t),s=ne("daily-box");s.innerHTML=`<h3>Daily heist \xB7 ${t}</h3><p class="muted small">Everyone gets the same heist today: <b></b>, with the same gems, clues and swapper. New one tomorrow (UTC).</p><ul></ul><button id="btn-daily" class="primary" type="button">Play the daily heist</button>`,s.querySelector("b").textContent=`${i.name}`;let r=$.streak,a=r.last===t,o=a||r.last===Hs(new Date(Date.now()-864e5)),l=document.createElement("p");if(l.className="streak-line",l.textContent=o&&r.n?`Streak: ${r.n} day${r.n>1?"s":""}${a?" (done today!)":" (play today to keep it!)"}`:"Play daily heists on days in a row to build a streak!",s.insertBefore(l,s.querySelector("ul")),r.badges.length){let h=document.createElement("p");h.className="badges",h.innerHTML=r.badges.map(u=>`<span class="badge">${u}-day</span>`).join(" "),s.insertBefore(h,s.querySelector("ul"))}let c=s.querySelector("ul");for(let h of bh(t)){let u=document.createElement("li"),f=$.daily.done.includes(h.id);u.className=f?"done":"",u.textContent=`${h.text} (+${mn.challenge} XP)${f?" \u2713":""}`,c.append(u)}ne("btn-daily").onclick=()=>{me.unlock(),me.play("click"),qc(n,i.n,!0)}}var od=Object.fromEntries(li.map(n=>[n.id,n.name]));function K1(){let n=$.loadout.map(e=>od[e]+($.gear[e]>1?" II":""));ne("loadout-text").textContent=`Gadgets: ${n.length?n.join(" + "):"none yet"} \xB7 ${$.coins} coins`}function nd(){ne("shop-coins").textContent=$.coins;let n=ne("shop-list");n.innerHTML="";for(let e of li){let t=$.gear[e.id]||0,i=$u($,e.id),s=$.loadout.includes(e.id),r=document.createElement("div");r.className="gadget"+(s?" on":""),r.innerHTML='<b></b><p></p><span class="lv"></span><button class="buy" type="button"></button><button class="bring" type="button"></button>',r.querySelector("b").textContent=e.name+(e.active?"":" (always on)"),r.querySelector("p").textContent=t>=1?`${e.what} Upgrade: ${e.lv2}`:e.what,r.querySelector(".lv").textContent=t===0?"Not owned yet":t===1?"Owned":"Owned \xB7 upgraded (max)";let a=r.querySelector(".buy");a.textContent=i===null?"Maxed":`${t===0?"Buy":"Upgrade"} \xB7 ${i} coins`,a.disabled=i===null||$.coins<i,a.dataset.id=e.id,a.onclick=()=>{I0($,e.id)&&(Kt($),me.play("levelup"),mt(`${t===0?"Bought":"Upgraded"}: ${e.name}!`,"green",1.8),nd())};let o=r.querySelector(".bring");o.hidden=t===0,o.dataset.id=e.id,o.setAttribute("aria-pressed",s),o.textContent=s?"Bringing it \u2713":"Leave at home",o.onclick=()=>{if(!L0($,e.id)){mt(`You can bring ${Oi} gadgets. Leave one at home first.`,"",2.2);return}Kt($),me.play("click"),nd()},n.append(r)}}ne("btn-shop").onclick=()=>{me.unlock(),me.play("click"),nd(),Jt("shop")};ne("btn-shop-back").onclick=()=>{me.play("click"),ad(),Jt("play")};function J1(){let n=U.h,e=ne("gear-bar");e.innerHTML="";let t=document.createElement("button");t.type="button",t.id="btn-dash",t.className="dash",t.innerHTML='<span class="key">Shift</span><span class="name">Dash</span><i></i>',t.setAttribute("aria-label","Dash: a quick burst of speed, key Shift"),t.onclick=()=>ld(),e.append(t);let i=0;for(let s of Object.keys(n.gear)){let r=li.find(o=>o.id===s),a=document.createElement("button");if(a.type="button",a.dataset.id=s,r.active){let o=["G","H"][i++];a.dataset.key=o,a.innerHTML=`<span class="key">${o}</span><span class="name"></span><span class="n"></span>`,a.querySelector(".name").textContent=r.name,a.onclick=()=>$0(s)}else a.className="pas",a.disabled=!1,a.innerHTML='<span class="name"></span>',a.querySelector(".name").textContent=r.name+" on",a.tabIndex=-1;e.append(a)}X0()}function X0(){let n=U.h;if(n)for(let e of document.querySelectorAll("#gear-bar button[data-key]")){let t=n.uses[e.dataset.id]||0;e.querySelector(".n").textContent=`\xD7${t}`,e.disabled=t<=0,e.setAttribute("aria-label",`${od[e.dataset.id]}: ${t} left, key ${e.dataset.key}`)}}function $0(n){let e=U.h;if(!(U.mode!=="play"||!e)){if(me.unlock(),!e.useGadget(n)){mt(`No ${od[n]} left this heist.`,"",1.6);return}gn()}}function ld(){let n=U.h;U.mode!=="play"||!n||(me.unlock(),n.dash()&&gn())}function j1(){let n=ne("btn-dash"),e=U.h;if(!n||!e)return;let t=e.dashCool||0;n.classList.toggle("cool",t>0),n.querySelector("i").style.width=`${Math.round((1-t/ta.cool)*100)}%`}function id(n){let e=document.querySelector(`#gear-bar button[data-key="${n}"]`);e&&$0(e.dataset.id)}function qc(n,e=1,t=!1){$.settings.difficulty=n,Kt($);let i=new URLSearchParams(location.search).get("seed"),s=t?Ao(Hs()):i&&/^\d{1,9}$/.test(i)?+i:void 0,r=new na({difficulty:n,color:$.color,hat:$.hat,seed:s,level:e,daily:t,gear:k0($)});U.last={diff:n,level:e,daily:t},U.h=r,U.baseLight=null,U.lightK=1,U.tickT=0,ne("dark-veil").style.opacity=0;let a=($.goldDucks||{})[String(e)]||[];r.goldDucks.forEach((o,l)=>{o.got=!!a[l]}),Z.setCrew(r.chars),Z.setGuards(r.guards),Z.setHeist(r),Z.yaw=0,Q1(),J1(),Y0(),q0(),sd("heist_start",{difficulty:n,level:e}),tM(!$.seenIntro2)}function Q1(){let n=ne("crew-bar");n.innerHTML="",U.h.chars.forEach((e,t)=>{let i=document.createElement("button");i.type="button",i.className="crew-card",i.dataset.i=t,i.style.setProperty("--c",Qu(t)),i.innerHTML=`<span class="dot">${t+1}</span><span>${e.name}<small>${e.gadgetName}${B0[e.gadget]?" \xB7 "+B0[e.gadget]:""}</small></span>`,i.setAttribute("aria-label",`${e.name}: ${e.can}. Key ${t+1}.`),i.onclick=()=>{me.unlock(),U.mode==="play"&&U.h.switchTo(t)&&gn()},n.append(i)}),zr()}function zr(){let n=U.h;for(let e of ne("crew-bar").children){let t=+e.dataset.i;e.classList.toggle("on",t===n.active),e.classList.toggle("gem",!!n.chars[t].carrying),e.classList.toggle("netted",n.chars[t].nabbed>0),e.setAttribute("aria-pressed",t===n.active)}}function q0(){let n=!!(U.h&&U.h.followOn);ne("btn-follow").classList.toggle("on",n),ne("follow-text").textContent=n?"Crew: follow me":"Crew: wait here"}function eM(n){let e=n.clueSpots.map((r,a)=>n.found[a]?null:r.room).filter(Boolean);if(n.carrier)return{step:"Last step",text:"You have the real gem! Run to the van with your crew.",marks:[ut]};if(!n.doors.security)return{step:"Step 1",text:"Open the Security door.",who:0,marks:[Yt[2].spot]};if(n.lasersOn)return{step:"Step 2",text:"Hack the Security computer. It turns off the lasers and the gem camera.",who:1,marks:[Rn]};let t=n.level.gemRoom==="vault";if((e.includes("vault")||t)&&!n.doors.vault)return n.vaultPicked?{step:"Step 3",text:"Double lock! Hack the keypad next to the Vault door.",who:1,marks:[Os]}:{step:"Step 3",text:"Open the Vault door."+(n.level.vaultHack?" It has two locks.":""),who:0,marks:[Yt[1].spot]};if(e.length){let r=[],a;return e.includes("gallery")&&!n.doors.gallery&&(r.push(Yt[0].spot),a=0),e.includes("art")&&(r.push(vi[2]),e.length===1&&(a=2)),n.clueSpots.forEach((l,c)=>{!n.found[c]&&l.room!=="art"&&(l.room!=="gallery"||n.doors.gallery)&&r.push(l)}),{step:"Clues",text:`Find the blue ? clue notes (${3-e.length} of 3 found). They tell you which gem is real.`+(e.includes("art")?" One is in the Art Wing: only Mini fits through the Lobby vent.":""),who:a,marks:r}}if(!t&&!n.doors.gallery)return{step:"Almost there",text:"Open the Gem Gallery door.",who:0,marks:[Yt[0].spot]};let s=n.candidates.length===1?n.gems[n.candidates[0]]:null;return{step:"Grab it",text:s?`Grab gem ${s.num}: it is the only one that fits all three clues.`:"Grab the gem that fits all three clues.",marks:n.candidates.map(r=>n.gemSpots[r])}}function Y0(){let n=U.h,e=eM(n);U.goal=e;let t=e.who!==void 0?n.chars[e.who]:null,i=JSON.stringify([e.text,e.who,n.active,n.found,n.candidates,n.talked,n.pagesFound]),s=ne("task-list");if(s.dataset.key===i)return;s.dataset.key=i,ne("goal-step").textContent=e.step,ne("goal-text").textContent=e.text;let r=ne("goal-who");if(r.hidden=!t,t){let c=e.who===n.active;r.textContent=c?`${t.name} can do this. Follow the glowing arrows.`:`${t.name}'s job: walk there and press E, ${t.name} steps in. (Or press ${e.who+1}.)`}else r.textContent="";if(s.innerHTML="",n.found.some(Boolean)){n.clues.forEach((d,p)=>{if(!n.found[p])return;let g=document.createElement("li");g.className="clue done-clue",g.textContent=d.text,s.append(g)});let c=document.createElement("li");c.className="gem-board",c.setAttribute("aria-hidden","true");let h=d=>"#"+d.toString(16).padStart(6,"0");for(let d of n.gems){let p=n.clues.some((x,m)=>n.found[m]&&!x.test(d)),g=document.createElement("span");g.className="gem-chip"+(p?" out":"")+(n.candidates.length===1&&n.candidates[0]===d.i?" real":""),g.style.setProperty("--gem",h(d.color.hex)),g.style.setProperty("--stand",h(d.stand.hex)),g.textContent=d.num,c.append(g)}s.append(c);let u=n.candidates.map(d=>`${n.gems[d].num} (${n.gems[d].color.name}, ${n.gems[d].stand.name})`),f=document.createElement("li");f.className="fits",f.textContent=n.candidates.length===1?`The real gem: ${u[0]}`:`Gems that still fit: ${u.join(", ")}`,s.append(f)}let o=n.talked.filter(Boolean).length,l=document.createElement("li");l.className="bonus",l.textContent=o?`Bonus case: ${o} of 4 staff asked \xB7 ${n.pagesFound.filter(Boolean).length} of ${n.pagesFound.length} camera log page${n.pagesFound.length>1?"s":""}`:"Bonus: the 4 staff in the Lobby know who swapped the gems.",s.append(l)}function cd(n,e){U.mode="cut",U.cut={shots:n,i:-1,t:0,done:e},document.body.classList.add("cinema"),ne("hud").classList.add("hidden"),ne("skip").hidden=!1,Jt(null),Z0()}function Z0(){let n=U.cut;if(n.i++,n.t=0,n.i>=n.shots.length){Jc();return}let e=n.shots[n.i];Z.cut={pos:e.pos.clone?e.pos:z0(e.pos),look:z0(e.look),fov:e.fov||50,rate:e.rate||2.4},e.snap&&(Z.camSnap=!0),e.on&&e.on();let t=ne("caption");t.textContent=e.text||"",t.classList.toggle("show",!!e.text)}function Jc(){let n=U.cut;n&&(U.cut=null,Z.cut=null,ne("caption").classList.remove("show"),ne("skip").hidden=!0,document.body.classList.remove("cinema"),n.done&&n.done())}function z0(n){return{x:n[0],y:n[1],z:n[2],clone(){return this}}}function hd(n){let e=new Z.camPos.constructor;return e.set(n.x,n.y,n.z),e}function tM(n){let e=U.h,t=e.player,i=[t.x+Math.sin(Z.yaw)*7,4.6,t.z+Math.cos(Z.yaw)*7],s=e.level,r=i;for(let u=0;u<16;u++){let f=Z.yaw+Math.PI+(u%2?1:-1)*Math.ceil(u/2)*.39,d=t.x+Math.sin(f)*4.2,p=t.z+Math.cos(f)*4.2;if(zt(d,p,.4)&&jr(d,p,t.x,t.z)){r=[d,2.3,p];break}}let a=e.guards[0],o=a?[a.x+Math.sin(a.heading)*3.6,7.5,a.z+Math.cos(a.heading)*3.6]:Ot([24,5,12.5]),l=a?[a.x-Math.sin(a.heading)*.8,.6,a.z-Math.cos(a.heading)*.8]:Ot([30,1,16.5]),c=s.gemRoom==="vault"?{pos:Ot([25,3.2,12.2]),look:Ot([25.5,1.3,6.5])}:{pos:Ot([8.5,3.2,10.5]),look:Ot([8.5,1.3,4.5])},h=n&&s.n===1?[{pos:Ot([26,34,66]),look:Ot([26,0,20]),text:"Tonight: the Sunny Hills Museum. Closed for the night...",dur:3.4,snap:!0,rate:1},{pos:Ot([8.5,3.2,10.5]),look:Ot([8.5,1.3,4.5]),text:"...with FOUR shiny gems. Only one is real. The others are candy!",dur:3.4,snap:!0,rate:1.2},{pos:r,look:[t.x,1,t.z],text:"Pip picks locks. Byte hacks computers. Little Mini fits through vents.",dur:3.4,snap:!0,rate:1.4},{pos:Ot([27.5,2.2,16.5]),look:Ot([35,1,16.5]),text:"Lasers block the hall and a camera watches the gems. Byte can switch them off.",dur:3.4,snap:!0},{pos:o,look:l,text:"Robot guards only see what is in their light. Stay out of it!",dur:3,snap:!0},{pos:Ot([26,3.6,33]),look:Ot([26,1.3,27]),text:"And someone on the museum staff swapped the gems. Ask them where they were!",dur:3.2,snap:!0},{pos:i,look:[t.x,1.3,t.z],text:"Find the clues, take the real gem, and get everyone to the van. Go, crew!",dur:2.8,snap:!0,rate:2.5}]:[{pos:Ot([26,30,62]),look:Ot([26,0,20]),text:`${e.daily?"Daily heist":"Heist "+s.n}: ${s.name}.`,dur:2.2,snap:!0,rate:1.2},{...c,text:s.trick,dur:3,snap:!0,rate:1.4},{pos:i,look:[t.x,1.3,t.z],text:"",dur:.9,rate:3}];h.forEach(u=>{u.pos=hd({x:u.pos[0],y:u.pos[1],z:u.pos[2]})}),cd(h,()=>{$.seenIntro2=!0,Kt($),nM()})}function nM(){U.mode="play",Z.camMode="chase",Z.camSnap=!0,ne("hud").classList.remove("hidden"),Jt(null),Ps=null,J0();let n=U.h;if(sn.sx=n.player.x,sn.sz=n.player.z,!n.daily){let e=($.heistBest||{})[n.level.n],t=Mh(e??0);t&&K0(e!=null?`Your best ${e}. Beat it: ${t.name} at ${t.at}!`:"Escape with the real gem! Gold medal at 4000.")}Is("move",ud()?"<b>Drag on the left side</b> of the screen to walk.":"<b>Walk with WASD</b> or the arrow keys.",12)||mt(`Follow the glowing arrows on the floor. ${document.body.classList.contains("touch")?"Tap":"Press E or tap"} the big button when it shows.`,"gold",4)}function K0(n){let e=ne("banner");e&&(e.textContent=n,e.classList.remove("show"),e.offsetWidth,e.classList.add("show"),U.bannerT=2.3)}var sn={cur:null,t:0,sx:0,sz:0},ud=()=>document.body.classList.contains("touch");function Is(n,e,t=5){let i=U.h;if(!i||i.daily||sn.cur||($.coach=$.coach||{},$.coach[n]))return!1;$.coach[n]=1,Kt($),sn.cur=n,sn.t=t;let s=ne("coach");return s.innerHTML=e,s.classList.add("show"),!0}function J0(){sn.cur=null,sn.t=0,ne("coach").classList.remove("show")}function iM(n){let e=U.h;sn.cur==="move"&&e&&Math.hypot(e.player.x-sn.sx,e.player.z-sn.sz)>2.5&&(sn.t=Math.min(sn.t,.4)),sn.cur&&(sn.t-=n,sn.t<=0&&J0()),!sn.cur&&e&&$.coach&&$.coach.move&&!$.coach.arrows&&Is("arrows","<b>Follow the glowing arrows</b> on the floor. They always lead to your next step.",4.5)}function sM(n){U.mode="ending";let e=[{pos:[ut.x+8.5,4.4,ut.z-4.5],look:[ut.x+1,1,ut.z],text:"",dur:2.4,snap:!0,on:()=>{me.play("cheer"),Z.dance(2.4),K0("HEIST COMPLETE!")}},{pos:[ut.x+7,3.2,ut.z-3],look:[ut.x-2,1.2,ut.z],text:"Everyone into the van!",dur:2.2,snap:!0,on:()=>{me.play("van");for(let t of Z.chars)t.wave=2}},{pos:[ut.x+9,5,ut.z+6],look:[ut.x-10,1,ut.z],text:"The crew got away with the real gem!",dur:2.6,on:()=>{U.vanDrive=0}}];cd(e.map(t=>({...t,pos:hd({x:t.pos[0],y:t.pos[1],z:t.pos[2]})})),()=>rM(n))}function rM(n){let e=U.h;U.mode="accuse",U.vanDrive=void 0,Z.van.position.copy(Z.vanHome);let t=ne("case-notes");t.innerHTML="";let i=document.createElement("div");i.innerHTML="<b>What the staff said</b><ul></ul>",e.suspects.forEach((l,c)=>{let h=document.createElement("li");h.textContent=e.talked[c]?`${l.name} (${l.job}): "I was in the ${e.case.claims[c].room}."`:`${l.name} (${l.job}): you did not ask.`,i.querySelector("ul").append(h)});let s=document.createElement("div");s.innerHTML="<b>Camera log pages you found</b><ul></ul>";let r=!1;e.case.pages.forEach((l,c)=>{if(e.pagesFound[c])for(let h of l){r=!0;let u=document.createElement("li");u.textContent=Eo(h),h.empty&&(u.className="empty-room"),s.querySelector("ul").append(u)}}),r||(s.querySelector("ul").innerHTML="<li>None found. (Byte prints one when hacking the Security computer; others are with the clue notes.)</li>");let a=e.pagesFound.filter(l=>!l).length;if(r&&a){let l=document.createElement("li");l.className="muted",l.textContent=`${a} page${a>1?"s":""} not found.`,s.querySelector("ul").append(l)}t.append(i,s);let o=ne("suspect-list");o.innerHTML="",e.suspects.forEach((l,c)=>{let h=document.createElement("button");h.type="button",h.className="suspect",h.innerHTML="<span></span><small></small>",h.firstChild.textContent=l.name,h.lastChild.textContent=l.job,h.onclick=()=>aM(c),o.append(h)}),ne("accuse-result").textContent="",ne("btn-accuse-next").hidden=!0,ne("btn-accuse-skip").hidden=!1,Jt("accuse")}function aM(n){let e=U.h;if(e.accused>=0)return;let t=e.accuse(n),i=e.case.culprit,s=e.suspects[i],r=e.case.claims[i].room;for(let[a,o]of[...ne("suspect-list").children].entries())o.disabled=!0,a===i?o.classList.add("right"):a===n&&o.classList.add("wrong");ne("accuse-result").textContent=t?`Case closed! ${s.name} said they were in the ${r}, but the camera log shows it was empty. ${s.name} hands back the real gems.`:`Not this time. It was ${s.name}: they said they were in the ${r}, but the camera log shows it was empty. ${e.suspects[n].name} was telling the truth.`,me.play(t?"escape":"click"),t&&Or(.3),gn(),ne("btn-accuse-skip").hidden=!0,ne("btn-accuse-next").hidden=!1,ne("btn-accuse-next").focus({preventScroll:!0})}ne("btn-accuse-skip").onclick=()=>{me.play("click"),j0(U.h.result)};ne("btn-accuse-next").onclick=()=>{me.play("click"),j0(U.h.result)};function j0(n){let e=U.h;ne("dark-veil").style.opacity=0,U.baseLight&&(Z.hemi.intensity=U.baseLight.hemi,Z.sun.intensity=U.baseLight.sun,U.lightK=1),U.mode="over",U.vanDrive=void 0,Z.van.position.copy(Z.vanHome);let t=Ur($.xp).level,{lines:i,total:s}=D0(e),r=s;n.solved&&(i.push(["Named the gem swapper",mn.solved]),r+=mn.solved,$.solved=($.solved||0)+1);let a=Hs();$.daily.key!==a&&($.daily={key:a,done:[],played:!1}),n.daily&&($.daily.played=!0);let o="";if(n.daily){let v=$.streak,A=Hs(new Date(Date.now()-864e5));if(v.last!==a){v.n=v.last===A?v.n+1:1,v.last=a,v.best=Math.max(v.best||0,v.n);for(let P of Y1)v.n>=P&&!v.badges.includes(P)&&(v.badges.push(P),o=` New badge: ${P}-day streak!`);i.push([`Daily streak: ${v.n} day${v.n>1?"s":""}`,mn.challenge]),r+=mn.challenge,v.n>=3&&gi("streak_three")}}U.streakNote=o;for(let v of bh(a))!$.daily.done.includes(v.id)&&v.test(n)&&($.daily.done.push(v.id),i.push([`Daily challenge: ${v.text}`,mn.challenge]),r+=mn.challenge);let l=n.level===5&&!$.beat;$.campaign[n.level]=Math.max($.campaign[n.level]||0,n.stars),l&&($.beat=!0),$.coins=($.coins||0)+(n.coins||0),U.lastCoins=n.coins||0;let c=_h(n);$.bestScore=Math.max($.bestScore||0,c),$.heistBest=$.heistBest||{};let h=n.daily?null:$.heistBest[n.level],u=!n.daily&&(h==null||c>h);u&&($.heistBest[n.level]=c),U.medal={score:c,prev:h,newBest:u,daily:n.daily,best:n.daily?c:$.heistBest[n.level]},$.xp+=r,$.plays++,$.wins++,$.escapes++;let f=Math.round(n.time),d=!$.best||n.stars>$.best.stars||n.stars===$.best.stars&&f<$.best.time;d&&($.best={stars:n.stars,time:f}),Kt($);let p=Ur($.xp);me.play("win");let g="\u2605".repeat(n.stars)+"\u2606".repeat(3-n.stars);ne("over-title").innerHTML='Heist done! <span class="star-row"></span>',[...g].forEach((v,A)=>{let P=document.createElement("span");P.className="star-pop"+(v==="\u2605"?" on":""),P.textContent=v,P.style.animationDelay=.25+A*.35+"s",ne("over-title").querySelector(".star-row").append(P),v==="\u2605"&&setTimeout(()=>me.play("good"),250+A*350)});let x=Math.floor(f/60),m=String(f%60).padStart(2,"0"),y=[];y.push(n.wrongGrabs?`${n.wrongGrabs} candy gem${n.wrongGrabs>1?"s":""} grabbed by mistake`:"Real gem on the first try"),y.push(n.caught?`${n.caught} catch${n.caught>1?"es":""} by guards or the camera`:"nobody got caught"),ne("over-text").textContent=`${n.daily?"Daily heist":"Heist "+n.level}: ${e.level.name}. Time ${x}:${m}. ${y.join(", ")}.${d?" New best!":""}${U.streakNote||""}`,ne("over-coins").textContent=`Coins: +${n.coins||0} (loot ${n.loot||0} from ${n.lootFound||0} of ${e.loot.length} pieces, plus ${n.stars*10} for your stars${n.shook?`, plus ${Math.min(n.shook,3)*10} for shaking off ${n.shook===1?"a chase":n.shook+" chases"}`:""}). You have ${$.coins}. Spend them in the Crew Shop.`,ne("over-case").textContent=e.accused<0?"Case: you did not name the swapper.":n.solved?"Case: closed! You named the gem swapper.":"Case: wrong person named this time.";let b=n.level<5&&!n.daily;ne("btn-again").textContent=b?`Next heist (${n.level+1})`:"Play again",U.next=b?{...U.last,level:n.level+1,daily:!1}:{...U.last},oM(c);let S=ne("over-xp");S.innerHTML="";for(let[v,A]of i){let P=document.createElement("li");P.innerHTML=`<span></span><b>+${A} XP</b>`,P.firstChild.textContent=v,S.append(P)}let M=ne("over-level");if(M.innerHTML=`<div class="muted">Level ${p.level} \xB7 ${p.into} / ${p.need} XP</div><div class="xpbar"><i style="width:${Math.round(p.into/p.need*100)}%"></i></div>`,p.level>t){let v=[];for(let P of Hc)P.level>t&&P.level<=p.level&&v.push(...P.colors.map(T=>Gs.find(_=>_.id===T).name+" suit"),...P.hats.map(T=>ko[T]));let A=document.createElement("div");A.className="lvup",A.textContent=`LEVEL UP! You're level ${p.level}: ${qu(p.level)}.`+(v.length?` Unlocked: ${v.join(", ")}.`:""),M.append(A),setTimeout(()=>me.play("levelup"),600),p.level>=5&&gi("level_five")}l?(U.afterEnding=!0,lM()):Jt("over"),gi("first_heist"),n.solved&&gi("case_closed"),l&&gi("beat_game"),n.daily&&gi("daily_done"),n.wrongGrabs||gi("sharp_eyes"),n.caught||gi("ghost_crew"),n.gadgets>=3&&gi("full_toolkit"),sd("heist_end",{result:"escaped",score:c,level:n.level,duration_ms:Math.round(n.time*1e3)})}async function oM(n){let e=ne("over-board"),t=U.medal||{},i=Co(n),s=Mh(t.best!=null?t.best:n),r=t.daily?"":`<p class="medal-line">${i?`<em class="medal ${i.id}">${i.name} medal</em> `:""}${t.newBest?t.prev==null?"First score on this heist!":`New best on this heist (was ${t.prev})!`:`Best on this heist: ${t.best}.`} ${s?`Next: <b>${s.name}</b> at ${s.at} (${s.at-(t.best!=null?t.best:n)} more points).`:"Top medal: Diamond!"}</p>`,a=`<p><b>Score ${n}</b> of 5000 (stars x 1000, the case 1000, speed up to 1000). Your best: ${$.bestScore}.</p>`+r;if(!fo){e.innerHTML=a+'<p class="muted small">The global leaderboard shows when you play Caper Crew on OpenGame. Your scores stay on this device.</p>';return}e.innerHTML=a+'<p class="muted small">Loading the leaderboard...</p>';try{let o=Di.leaderboard("heist_best");await o.submit(n).catch(()=>{});let l=await o.top({limit:5});if(!l.ok){e.innerHTML=a+'<p class="muted small">'+(l.error==="unavailable"?"The global leaderboard shows when you play Caper Crew on OpenGame.":"The leaderboard could not load just now.")+"</p>";return}let c=(l.value.entries||l.value||[]).slice(0,5),h=document.createElement("ol");for(let u of c){let f=document.createElement("li");f.textContent=`${u.name||u.displayName||"Player"}: ${u.score}`,h.append(f)}e.innerHTML=a+"<b>Top crews</b>",e.append(h);try{let u=await o.me(),f=u&&u.ok&&u.value;if(f&&f.rank){let d=document.createElement("p");d.className="rank-line",d.innerHTML=`You are <b>#${f.rank}</b> in the world with ${f.score}. ${f.rank>1?"Play again to climb!":"Top crew!"}`,e.append(d)}}catch{}}catch{e.innerHTML=a+'<p class="muted small">The leaderboard could not load just now.</p>'}}function lM(){U.mode="ending",U.h.chars.forEach((t,i)=>{t.x=24.6+i*1.4,t.z=27.2,t.heading=0,t.moving=!1});let e=[{pos:Ot([26,3.4,33.5]),look:Ot([26,1.3,27]),text:"The museums threw a party for the crew in the Lobby...",dur:3,snap:!0,on:()=>{for(let t of Z.chars)t.wave=3;me.play("levelup")}},{pos:Ot([25.5,2.2,30.2]),look:Ot([25.5,1.5,27.2]),text:"Five heists. Five real gems found. Every gem swapper caught out.",dur:3.2,snap:!0,on:()=>{Z.spark(26*1.5,2,27*1.5,16765503,60,4,1.6)}},{pos:Ot([26,40,70]),look:Ot([26,0,20]),text:"Pip, Byte and Mini: the best caper crew in the city!",dur:3.2,snap:!0}];cd(e.map(t=>({...t,pos:hd({x:t.pos[0],y:t.pos[1],z:t.pos[2]})})),()=>{U.mode="over",Jt("ending")})}ne("btn-ending-ok").onclick=()=>{me.play("click"),Jt("over")};function gn(){let n=U.h;if(n){for(let e of n.takeEvents())switch(e.type){case"swap":{let t=n.chars[e.who];me.play("click"),Z.yaw=t.heading+Math.PI,Z.camSnap=!!es(),e.forced||mt(`Now playing ${t.name}: ${t.can}.`,"",2),zr();break}case"stepin":break;case"follow":q0(),mt(e.on?"Crew: follow me!":"Crew: wait here.","",1.6),me.play("click");break;case"unlocked":me.play("fixed"),Z.addShake(.15),mt(`Click! ${Yt.find(t=>t.id===e.id).name.replace(" door","")} is open!`,"green");{let t=Yt.find(i=>i.id===e.id);Z.spark(t.x+t.w/2,1.4,t.z+.5,16765503,26,3,1)}break;case"hacked":me.play("fixed"),Or(.25),mt("Hacked! Lasers and camera OFF. Log: "+e.page.map(Eo).join(" ").replace("Camera log, 9 pm: ",""),"green",4.5),Z.spark(Rn.x,1.5,Rn.z-1,4186367,30,3,1);break;case"picked":me.play("fixed"),mt("Pip picked the first lock. Double lock! Byte (2) must hack the keypad next to the door.","gold",3.6);break;case"talk":{let t=n.suspects[e.who];me.play("pop"),Z.say(e.who,e.text,4);let i=vh[e.who]||vh[0];me.voice(i.f,i.w,e.text.split(" ").length),U.lastSay=e.text;break}case"accused":break;case"vent":me.play("pop"),mt("Mini made it through!","green",1.4),Z.camSnap=!0;break;case"clue":Is("clue","<b>Clue found!</b> Each clue crosses out gems. Find all 3: the gem left over is the real one.",5),me.play("task"),Z.spark(n.player.x,1.6,n.player.z,8382463,24,2.6,1),mt("Clue: "+e.text+(e.page?" Also a log page: "+e.page.map(Eo).join(" ").replace("Camera log, 9 pm: ",""):""),"gold",e.page?5:4);break;case"fake":{let t=n.gemSpots[e.i];me.play("boing"),Or(.25),Z.addShake(.3);for(let i of[16747224,16765503,8382463,10223482])Z.spark(t.sx,1.4,t.sz,i,14,3.8,1.3);mt("BOING! Candy! Yum. The guards heard that: sneak!","gold",3);break}case"real":{let t=n.gemSpots[e.i];me.play("escape"),me.play("sparkle"),Or(.5),Z.addShake(.45),Z.gemShow(e.i,t.sx,t.sz),Z.spark(t.sx,1.5,t.sz,16765503,50,4,1.4),Z.cheer(1.3),U.slowT=es()?0:.7,setTimeout(()=>me.play("cheer"),350),mt("The REAL gem! Now run to the van!","gold",3.5),zr();break}case"loot":{let t=n.chars[e.who];me.play("pop"),Z.spark(t.x,1,t.z,16765503,22,2.6,.9),Z.lootTaken(e.i),mt(`${ef[e.kind]}! +${e.value} coins${e.value>=25?" (risky!)":""}`,"gold",2);break}case"gadget":{X0(),e.id==="duck"?(me.play("pop"),Z.addDuck(e.x,e.z),mt(e.lured?`Squeak! ${e.lured} guard${e.lured>1?"s":""} went to stare at the duck.`:"Squeak! No guard was close enough to hear it.",e.lured?"green":"",2)):(me.play("swipe"),Z.addSmoke(e.x,e.z),mt("Poof! Guards cannot see into or through the smoke.","green",2));break}case"notice":{me.play("notice"),me.play("spin"),Z.addShake(.12);let t=Gc(n,n.chars[e.who],i=>i.state==="notice");Z.guardFx(t,"spin"),mt("?! Hide or Dash, quick!","red",1.4),Is("notice",`<b>A guard saw you!</b> Get out of its light, or ${ud()?"tap Dash":"press Shift to dash"}. Then it gives up.`,5);break}case"surprise":{e.kind==="dark"?(me.play("reveal"),mt("Lights out! The guards can barely see: sneak NOW!","gold",3)):(me.play("bell"),mt("Shift change! The guards turned around!","gold",3));break}case"phew":{me.play("huh"),Z.guardFx(Gc(n,n.chars[e.who]),"huh"),mt('Phew! "Huh? Must be the wind."',"green",1.6);break}case"rescued":{me.play("shook");let t=n.chars[e.who];Z.spark(t.x,1.2,t.z,6094730,26,3,1),mt(`${xi(e.by)} set ${xi(e.who)} free!`,"green",2.2),zr();break}case"sent":mt(`Nobody came in time: ${xi(e.who)} was sent back to the van.`,"red",2.6),zr();break;case"netted":Is("net",`<b>${xi(e.who)} got netted!</b> Walk back and stand next to the net to set them free.`,5),mt(`${xi(e.who)} is stuck in a net. Walk over and stand next to them to set them free.`,"red",2.4);break;case"spotted":me.play("spotted"),Z.addShake(.3),Or(.2),mt(`A guard spotted ${xi(e.who)}! Run! Break their line of sight to shake them off.`,"red",2.2);break;case"dash":{me.play("click");let t=n.chars[e.who];Z.spark(t.x,.3,t.z,16777215,10,2,.5),Z.addShake(.05);break}case"shook":{me.play("shook");let t=n.chars[e.who];Z.spark(t.x,1.2,t.z,7268351,24,3,1),Z.guardFx(Gc(n,t),"huh"),setTimeout(()=>me.play("huh"),250),mt(e.coins?`Shook them off! ${xi(e.who)} got away. +${e.coins} coins`:`Shook them off! ${xi(e.who)} got away.`,"green",2.2);break}case"caught":{me.play("caught"),Or(.45),Z.addShake(.55),e.by==="guard"&&(Z.guardFx(Gc(n,n.chars[e.who]),"yay"),setTimeout(()=>me.play("beep"),300));let t=xi(e.who),i=e.by==="camera"?`The gem camera saw ${t}! Byte should hack the Security computer first.`:e.nabbed?`Netted! ${e.you?`Now you're ${xi(n.active)}. `:""}Stand by ${t} to set them free.`:e.again?`Caught again so soon! ${t} was sent back to the van.`:`Caught! ${t} was sent back to the van.`;mt(i+(e.dropped?" The gem went back on its stand.":"")+(e.lost?` They dropped ${e.lost} coins of loot.`:""),"red",3.6),Z.lootBack(n.loot),e.who===n.active&&(Z.camSnap=!0),zr();break}case"goldduck":{let t=n.goldDucks[e.i];me.play("squeak"),me.play("sparkle"),Z.spark(t.x,.8,t.z,16769898,34,3,1.1);let i=String(n.level.n),s=$.goldDucks[i]=$.goldDucks[i]||[!1,!1,!1];s[e.i]=!0,Kt($);let r=s.filter(Boolean).length;mt(r===3?"Golden duck! You found all 3 here!":`Golden duck! ${r} of 3 in this museum.`,"gold",2.4),r===3&&gi("duck_hunter");break}case"over":sM(e);break;default:break}U.mode==="play"&&Y0()}}var rt=null;async function dd(){let n=U.h;if(U.mode!=="play"||!n||U.busy||(me.unlock(),rt=n.nearby(),!rt))return;if(!rt.ok){let t=rt.kind==="lock"?"lock":rt.kind==="hack"||rt.kind==="keypad"?"hack":"vent";if(n.handOff(ed[t]-1)){if(gn(),mt(`${Zu[t]} steps in!`,"",1.4),rt=n.nearby(),!rt||!rt.ok)return}else{let i={lock:"can pick this lock",hack:"can hack this computer",vent:"is small enough for vents"}[t];mt(`Only ${Zu[t]} ${i}. ${Zu[t]} is too far away: press ${ed[t]} to switch, or F so the crew follows you.`,"",3.2),me.play("click");return}}let e={lock:{name:"Pick the lock",game:"dial"},vent:{name:"Crawl through the vent",game:"vent"},hack:{name:"Hack the computer",game:"wires"},keypad:{name:"Hack the keypad",game:"simon"},gem:{name:"Grab the gem",game:"claw"}}[rt.kind];if(e&&!(rt.kind==="gem"&&rt.camera)){U.busy=!0,U.mode="minigame";let t=Z.chars[n.active];t&&(t.work=99);let i=await Gu(e,{sound:me,reduced:es()});if(t&&(t.work=0),U.busy=!1,U.mode!=="minigame"||(U.mode="play",!i))return}rt.kind==="lock"?n.unlock(rt.door.id):rt.kind==="hack"?n.hack():rt.kind==="keypad"?n.keypad():rt.kind==="talk"?n.talk(rt.who):rt.kind==="vent"?n.crawl(rt.vent.id):rt.kind==="clue"?n.readClue(rt.i):rt.kind==="gem"&&n.grab(rt.gem.i),gn()}var B0={lock:"quick dash",hack:"hides fast",vent:"small + quick"},cM={bronze:"#b8733a",silver:"#7a8796",gold:"#c99700",diamond:"#2bb5d8"};function hM(n){let e=U.h,t=ne("alarm-box");t.hidden=!(e.alertT>0||e.gemAlarm),t.classList.toggle("gem",!!e.gemAlarm&&!(e.alertT>0)),e.alertT>0?t.innerHTML=`<b>GUARDS ON ALERT!</b> They see further for <span id="alarm-time">${Math.ceil(e.alertT)}</span>s`:e.gemAlarm&&(t.innerHTML="<b>ALARM!</b> The gem is gone: get to the van!"),e.gemAlarm&&e.phase==="play"&&(U.tickT=(U.tickT||0)-n,U.tickT<=0&&(U.tickT=.5,me.tone(1600,.03,{type:"square",gain:.05}))),U.baseLight||(U.baseLight={hemi:Z.hemi.intensity,sun:Z.sun.intensity});let i=e.darkT>0?.32:1;U.lightK=(U.lightK??1)+(i-(U.lightK??1))*Math.min(1,n*3),(Math.abs(U.lightK-1)>.002||e.darkT>0)&&(Z.hemi.intensity=U.baseLight.hemi*U.lightK,Z.sun.intensity=U.baseLight.sun*U.lightK),ne("dark-veil").style.opacity=((1-U.lightK)/.68).toFixed(3);let s=1+(e.stats.caught===0?1:0)+(e.stats.wrongGrabs===0?1:0),r=_h({stars:s,solved:!1,time:e.t}),a=Co(r),o=r-s*1e3,l=ne("pace-box");l.hidden=!1,l.style.setProperty("--medal",a?cM[a.id]:"var(--muted)"),l.innerHTML=`${a?`On <b>${a.name}</b> pace`:"<b>Keep going!</b>"}<br><small>Speed bonus ${o}</small>`;let c="";if(e.carrier){let f=e.chars.filter(d=>Math.hypot(d.x-ut.x,d.z-ut.z)>=Lo).map(d=>d.name);c=f.length?`To the van! Still missing: ${f.join(", ")}`:""}let h=e.chars.reduce((f,d)=>f+e.bag(d),0);ne("loot-box").hidden=!h,h&&(ne("loot-box").textContent=`Loot: ${h} coins`),ne("status-box").hidden=!c,ne("status-box").textContent=c,rt=e.nearby();let u=ne("action");if(u.hidden=!rt,rt&&Is("action",ud()?"<b>Tap the yellow button</b> to do it. The right kid steps in by themselves.":"<b>Press E</b> (or click the yellow button) to do it. The right kid steps in by themselves.",5),e.carrier&&Is("gem","<b>You have the real gem!</b> The alarm is ringing: run to the van with your crew!",4.5),rt){let f=rt.kind,d;if(rt.ok)f==="talk"?d=`Ask ${e.suspects[rt.who].name}${rt.again?" again":""}`:f==="gem"?d=rt.camera?`Grab ${rt.gem.num} (camera ON!)`:`Grab gem ${rt.gem.num}`:d={lock:"Pick lock",hack:"Hack",keypad:"Hack keypad",vent:"Crawl in",clue:"Read clue"}[f];else{let p=f==="lock"?"lock":f==="vent"?"vent":"hack",g=e.chars[ed[p]-1],x=Math.hypot(g.x-e.player.x,g.z-e.player.z)<=6;d=x?{lock:"Pip: pick lock",hack:"Byte: hack",keypad:"Byte: hack keypad",vent:"Mini: crawl in"}[f]:{lock:"Locked: Pip",hack:"Byte's job",keypad:"Byte's job",vent:"Only Mini fits"}[f],rt.close=x}ne("action-text").textContent=d,u.className=!rt.ok&&!rt.close?"off":f==="gem"&&rt.camera?"fix":""}Ju-=n,Ju<=0&&(Ju=.1,dM())}var Ku=0;function uM(n){if(Ku-=n,Ku>0)return;Ku=.25;let e=U.h,t=e.player,i=U.goal&&U.goal.marks||[],s=null,r=1/0;for(let a of i){if(Math.hypot(a.x-t.x,a.z-t.z)<1.6)continue;let o=Vn(t.x,t.z,a.x,a.z);if(!o)continue;let l=0,c=t;for(let h of o)l+=Math.hypot(h.x-c.x,h.z-c.z),c=h;l<r&&(r=l,s=[{x:t.x,z:t.z},...o])}U.trail=s}var Ps=null,Ju=0;function dM(){let n=ne("minimap"),e=n.getContext("2d"),t=n.width,i=n.height,s=Math.min(t/we,i/Ae),r=(t-we*s)/2,a=(i-Ae*s)/2;if(!Ps){Ps=document.createElement("canvas"),Ps.width=t,Ps.height=i;let h=Ps.getContext("2d");h.fillStyle="#c9b8e8";for(let u=0;u<Ae;u++)for(let f=0;f<we;f++)Fi[u*we+f]&&h.fillRect(r+f*s,a+u*s,s+.5,s+.5);h.fillStyle="#5a6078";for(let u of vi)h.fillRect(r+u.x*s-3,a+u.z*s-3,6,6)}let o=U.h;e.clearRect(0,0,t,i),e.drawImage(Ps,0,0);let l=(h,u,f,d,p)=>{e.beginPath(),e.arc(r+h*s,a+u*s,f,0,7),e.fillStyle=d,e.fill(),p&&(e.lineWidth=2,e.strokeStyle="#241a3e",e.stroke())};for(let h of Yt)o.doors[h.id]||(e.fillStyle="#e0503a",e.fillRect(r+h.x*s,a+h.z*s,h.w*s,Math.max(2,h.h*s)));o.lasersOn&&(e.fillStyle="#ff2a40",e.fillRect(r+34.6*s,a+15*s,2,3*s)),o.clueSpots.forEach((h,u)=>{o.found[u]||l(h.x,h.z,3.5,"#7fe7ff",!0)}),o.suspects.forEach((h,u)=>{o.talked[u]||l(h.x,h.z,2.5,"#ffffff",!0)});for(let h of U.goal&&U.goal.marks||[])l(h.x,h.z,4,"#ffcf3a",!0);o.carrier&&l(ut.x,ut.z,6,"#2fbf62",!0),o.chars.forEach((h,u)=>{u!==o.active&&l(h.x,h.z,3.5,Qu(u),!0)});let c=o.player;e.save(),e.translate(r+c.x*s,a+c.z*s),e.rotate(-c.heading+Math.PI),e.beginPath(),e.moveTo(0,-7),e.lineTo(5,5),e.lineTo(-5,5),e.closePath(),e.fillStyle=Qu(o.active),e.fill(),e.lineWidth=2,e.strokeStyle="#241a3e",e.stroke(),e.restore()}var xn=new Set,qt={id:null,ox:0,oy:0,x:0,y:0},Li=null,Yc=!1;function fM(){let n=0,e=0;(xn.has("KeyA")||xn.has("ArrowLeft"))&&(n-=1),(xn.has("KeyD")||xn.has("ArrowRight"))&&(n+=1),(xn.has("KeyW")||xn.has("ArrowUp"))&&(e+=1),(xn.has("KeyS")||xn.has("ArrowDown"))&&(e-=1),qt.id!==null&&(n+=qt.x,e-=qt.y);let t=Q0();if(t){let r=t.axes[0]||0,a=t.axes[1]||0;Math.hypot(r,a)>.2&&(n+=r,e-=a)}let i=Math.hypot(n,e);i>1&&(n/=i,e/=i);let s=Z.yaw;return{mx:n*Math.cos(s)-e*Math.sin(s),mz:-n*Math.sin(s)-e*Math.cos(s)}}function Q0(){let n=navigator.getGamepads?navigator.getGamepads():[];for(let e of n)if(e&&e.connected)return e;return null}var V0=[];function pM(n){let e=Q0();if(!e)return;let t=e.axes[2]||0;Math.abs(t)>.2&&U.mode==="play"&&(Z.yaw-=t*n*2.6);let i=a=>e.buttons[a]&&e.buttons[a].pressed,s=a=>{let o=i(a),l=V0[a];return V0[a]=o,o&&!l};if(s(0))if(U.mode==="play")dd();else if(U.mode==="cut")Jc();else{let a=document.activeElement;a&&a.click&&a!==document.body&&a.click()}s(9)&&(U.mode==="play"?Br():U.mode==="paused"&&Zc());let r=s(1);r&&U.mode==="paused"&&Zc(),(s(12)||s(13))&&mM(s(13)||i(13)?1:-1),U.mode==="play"&&U.h&&(s(4)&&(U.h.cycle(-1),gn()),s(5)&&(U.h.cycle(1),gn()),s(3)&&(U.h.toggleFollow(),gn()),s(2)&&id("G"),r&&id("H"),(s(6)||s(7))&&ld())}function mM(n){let e=[...document.querySelectorAll("#overlay section:not([hidden]) button")].filter(i=>i.offsetParent);if(!e.length)return;let t=e.indexOf(document.activeElement);e[(t+n+e.length)%e.length].focus()}window.addEventListener("keydown",n=>{if(me.unlock(),!ne("mg").hidden)return;let e=n.code;if(U.mode==="play"){if(["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","KeyQ","KeyE","Space"].includes(e)&&n.preventDefault(),e==="Tab"&&n.preventDefault(),(e==="KeyE"||e==="Space"||e==="Enter")&&!n.repeat){dd();return}if(!n.repeat&&(e==="Digit1"||e==="Digit2"||e==="Digit3")){U.h.switchTo(+e.slice(5)-1),gn();return}if(!n.repeat&&e==="Tab"){U.h.cycle(n.shiftKey?-1:1),gn();return}if(!n.repeat&&e==="KeyF"){U.h.toggleFollow(),gn();return}if(!n.repeat&&(e==="KeyG"||e==="KeyH")){id(e.slice(3));return}if(!n.repeat&&(e==="ShiftLeft"||e==="ShiftRight")){ld();return}if(e==="Escape"||e==="KeyP"){Br();return}}else if(U.mode==="paused"&&(e==="Escape"||e==="KeyP")){Zc();return}else if(U.mode==="cut"&&(e==="Escape"||e==="Enter"||e==="Space")){n.preventDefault(),Jc();return}xn.add(e)});window.addEventListener("keyup",n=>xn.delete(n.code));window.addEventListener("blur",()=>{xn.clear(),U.mode==="play"&&Br()});document.addEventListener("visibilitychange",()=>{document.hidden&&U.mode==="play"&&Br()});var xM=ne("game");function em(n){if(me.unlock(),n.pointerType==="touch"&&!Yc&&(Yc=!0,document.body.classList.add("touch")),U.mode==="play"){if(n.pointerType==="touch"&&n.clientX<window.innerWidth*.5&&qt.id===null){qt.id=n.pointerId,qt.ox=n.clientX,qt.oy=n.clientY,qt.x=qt.y=0;let e=ne("stick");e.style.display="block",e.style.left=n.clientX+"px",e.style.top=n.clientY+"px",e.style.setProperty("--sx","0px"),e.style.setProperty("--sy","0px");return}Li||(Li={id:n.pointerId,x:n.clientX})}}function gM(n){if(n.pointerId===qt.id){let e=n.clientX-qt.ox,t=n.clientY-qt.oy,i=50,s=Math.hypot(e,t),r=s>i?i/s:1;qt.x=e*r/i,qt.y=t*r/i;let a=ne("stick");a.style.setProperty("--sx",e*r+"px"),a.style.setProperty("--sy",t*r+"px")}else Li&&n.pointerId===Li.id&&(Z.yaw-=(n.clientX-Li.x)*.006,Li.x=n.clientX)}function tm(n){n.pointerId===qt.id&&(qt.id=null,qt.x=qt.y=0,ne("stick").style.display="none"),Li&&n.pointerId===Li.id&&(Li=null)}xM.addEventListener("pointerdown",em);ne("stick-zone").addEventListener("pointerdown",em);window.addEventListener("pointermove",gM);window.addEventListener("pointerup",tm);window.addEventListener("pointercancel",tm);document.addEventListener("pointerdown",n=>{me.unlock(),n.pointerType==="touch"&&!Yc&&(Yc=!0,document.body.classList.add("touch"))},!0);ne("action").addEventListener("click",()=>dd());ne("btn-follow").addEventListener("click",()=>{me.unlock(),U.mode==="play"&&U.h&&(U.h.toggleFollow(),gn())});function Br(){U.mode==="play"&&(U.mode="paused",xn.clear(),ts="pause",Jt("pause"))}function Zc(){U.mode==="paused"&&(U.mode="play",Jt(null))}function nm(n){ts=n,ne("set-vol").value=$.settings.volume,ne("set-gfx").value=$.settings.gfx,ne("set-reduced").checked=es(),ne("set-music").checked=$.settings.music!==!1,ne("set-fps").checked=!!$.settings.fps,Jt("settings")}ne("set-vol").oninput=n=>{$.settings.volume=+n.target.value,me.setVolume($.settings.volume),Kt($)};ne("set-gfx").onchange=n=>{$.settings.gfx=n.target.value,im(),Kt($)};ne("set-music").onchange=n=>{$.settings.music=n.target.checked,me.setMusic($.settings.music),Kt($)};ne("set-reduced").onchange=n=>{$.settings.reduced=n.target.checked,Z.reducedMotion=es(),Kt($)};ne("set-fps").onchange=n=>{$.settings.fps=n.target.checked,ne("fps").hidden=!n.target.checked,Kt($)};for(let n of document.querySelectorAll(".back"))n.onclick=()=>{me.play("click"),Jt(ts),ts==="title"&&W0()};ne("btn-play").onclick=()=>{if(me.unlock(),me.play("click"),ts="title",!$.plays&&!$.seenIntro2&&!($.coach&&$.coach.quick)){$.coach=$.coach||{},$.coach.quick=1,Kt($),qc("easy",1,!1);return}ad(),Jt("play")};for(let n of document.querySelectorAll(".diff"))n.onclick=()=>{me.play("click"),$.settings.difficulty=n.dataset.diff,Kt($),ad(),n.focus({preventScroll:!0})};ne("btn-style").onclick=()=>{me.play("click"),ts="title",td(),Jt("style")};ne("btn-howto").onclick=()=>{me.play("click"),ts="title",Jt("howto")};ne("btn-settings").onclick=()=>{me.play("click"),nm("title")};ne("btn-resume").onclick=Zc;ne("btn-pause").onclick=()=>Br();ne("btn-pause-howto").onclick=()=>{ts="pause",Jt("howto")};ne("btn-pause-settings").onclick=()=>nm("pause");ne("btn-quit").onclick=()=>{sd("heist_quit",{}),rd()};ne("btn-again").onclick=()=>{me.play("click");let n=U.next||{diff:$.settings.difficulty||"easy",level:1,daily:!1};qc(n.diff,n.level,n.daily)};ne("btn-menu").onclick=()=>rd();ne("skip").onclick=()=>Jc();var ni={acc:0,n:0,good:0,worst:0};function im(){let n=$.settings.gfx;n==="high"?(Z.renderScale=1,Z.setShadows(!0)):n==="low"?(Z.renderScale=.6,Z.setShadows(!1)):(Z.renderScale=1,Z.setShadows(!0)),uo()}function yM(n){if(ni.acc+=n,ni.n++,ni.n<90)return;let e=ni.acc/ni.n;ni.acc=0,ni.n=0,!($.settings.gfx!=="auto"||U.mode!=="play")&&(e>21?(ni.good=0,Z.renderScale>.62?(Z.renderScale=Math.max(.6,Z.renderScale-.15),uo()):Z.shadows&&Z.setShadows(!1)):e<12.5&&(ni.good++,ni.good>=4&&Z.renderScale<1&&(Z.renderScale=Math.min(1,Z.renderScale+.1),uo(),ni.good=0)))}function uo(){Z.resize(window.innerWidth,window.innerHeight)}window.addEventListener("resize",uo);var H0=performance.now(),Wc=0,ju=0,G0=!0,ii={update:0,draw:0,n:0},Kc=typeof window<"u"&&!!window.__CC_FILM;function sm(n){if(requestAnimationFrame(sm),Kc)return;let e=(n-H0)/1e3;H0=n,rm(Math.min(.05,e),e)}function rm(n,e){let t=performance.now();pM(n);let i=U.h;if($c>0&&($c-=n),Xc>0&&(Xc-=n,Xc<=0&&ne("toast").classList.remove("show")),U.bannerT>0&&(U.bannerT-=n,U.bannerT<=0)){let o=ne("banner");o&&o.classList.remove("show")}if(U.mode==="play"&&i&&!U.hostPaused){let o=(xn.has("KeyQ")?2.4:0)-(xn.has("KeyR")?2.4:0);U.yawV=(U.yawV||0)+(o-(U.yawV||0))*Math.min(1,n*18),Math.abs(U.yawV)<.01&&(U.yawV=0),Z.yaw+=U.yawV*n;let l=U.filmInp?U.filmInp(i):fM(),c=n;for(U.slowT>0&&(U.slowT-=n,c*=.35);c>1e-6&&i.phase==="play";){let h=Math.min(.03333333333333333,c);i.update(h,l),c-=h}gn(),U.mode==="play"&&(hM(n),j1(),iM(n))}let s=i&&i.phase==="play"&&(U.mode==="play"||U.mode==="minigame")&&!U.hostPaused;if(me.music(s?i.gemAlarm||i.guards.some(o=>o.state==="chase")?"chase":"sneak":"off"),U.mode==="cut"&&U.cut){let o=U.cut;o.t+=n;let l=o.shots[o.i];l&&o.t>=l.dur&&Z0()}if(U.vanDrive!==void 0){U.vanDrive+=n;let o=Math.max(0,U.vanDrive-.4);Z.van.position.x=Z.vanHome.x-o*o*5}let r=performance.now();U.mgSkip=U.mode==="minigame"?((U.mgSkip||0)+1)%4:0,i&&U.mode==="play"?uM(n):U.trail=null,U.mgSkip===0&&Z.draw(i,n,{marks:i&&U.mode==="play"&&U.goal?U.goal.marks:[],trail:U.trail,showYou:U.mode==="cut"||U.mode==="ending",hideCrew:U.vanDrive!==void 0&&U.vanDrive>.3});let a=performance.now();ii.update+=r-t,ii.draw+=a-r,ii.n++,Kc||yM(e*1e3),Wc+=e,ju++,Wc>=.5&&(ne("fps").textContent=`${Math.round(ju/Wc)} fps \xB7 ${Z.renderer.info.render.calls} draws \xB7 ${Math.round(Z.renderScale*100)}%`,Wc=0,ju=0),G0&&(G0=!1,$1.then(()=>{fo&&Di.ready()}))}window.__capercrew={filmTick(n=1/30){rm(n,n)},get lastSay(){return U.lastSay||""},filmDrive(n){U.filmInp=n},get app(){return Kc?U:void 0},get mode(){return U.mode},get phase(){return U.h?U.h.phase:null},get music(){return me.mode},get active(){return U.h?U.h.active:-1},get crew(){return U.h?U.h.chars.map(n=>({name:n.name,gadget:n.gadget,x:n.x,z:n.z,carrying:n.carrying})):[]},get player(){let n=U.h&&U.h.player;return n?{x:n.x,z:n.z,name:n.name}:null},get near(){let n=U.h?U.h.nearby():null;return n?{kind:n.kind,ok:n.ok,gem:n.gem?n.gem.i:void 0,camera:n.camera,who:n.who}:null},get state(){let n=U.h;return n?{doors:{...n.doors},lasersOn:n.lasersOn,cameraOn:n.cameraOn,found:n.found.slice(),candidates:n.candidates,real:n.realGem,alertT:n.alertT,followOn:n.followOn,stats:{...n.stats},gems:n.gems.map(e=>({gone:e.gone})),level:n.level.n,daily:n.daily,talked:n.talked.slice(),pagesFound:n.pagesFound.slice(),vaultPicked:n.vaultPicked}:null},openMinigameForTest(n){U.mgTest=null,Gu({name:{dial:"Pick the lock",wires:"Hack the computer",simon:"Hack the keypad",claw:"Grab the gem"}[n]||"Test",game:n},{sound:me,reduced:es()}).then(e=>{U.mgTest=e})},get mgTest(){return U.mgTest},get depth(){let n=U.h;return{coins:$.coins,gear:{...$.gear},loadout:$.loadout.slice(),uses:n?{...n.uses}:{},loot:n?n.loot.map(e=>({i:e.i,x:e.x,z:e.z,value:e.value,gone:e.gone})):[],bag:n?n.chars.reduce((e,t)=>e+n.bag(t),0):0,ducks:n?n.ducks.length:0,smokes:n?n.smokes.length:0,lastCoins:U.lastCoins}},calmGuards(n=!0){U.h&&(U.h.testCalm=!!n)},testShot(n,e,t=45){Z.keyArt=!!n,Z.ring.visible=!1,Z.cut=n?{pos:{x:n[0],y:n[1],z:n[2]},look:{x:e[0],y:e[1],z:e[2]},fov:t,rate:50}:null,Z.camSnap=!0},testFace(n){let e=U.h;e&&e.chars.forEach(t=>{t.heading=n})},testNet(){let n=U.h;if(!n)return;let e=n.player;n.catchKid(e,"guard");let t=n.player,i=[[1.6,0],[-1.6,0],[0,1.6],[0,-1.6]].find(([r,a])=>zt(e.x+r,e.z+a))||[0,0];t.x=e.x+i[0],t.z=e.z+i[1];let s=n.guards[0];s.x=t.x+4,s.z=t.z,s.state="notice",s.target=t.id,s.noticeT=30,Z.camSnap=!0},testTris(){let n={};return Z.scene.traverse(e=>{if(!e.isMesh||!e.visible||!e.geometry)return;let t=e,i=!0;for(;t;)t.visible||(i=!1),t=t.parent;if(!i)return;let s=e.geometry,r=(s.index?s.index.count:s.attributes.position.count)/3*(e.isInstancedMesh?e.count:1),a=(e.name||e.parent?.name||s.type)+(e.isInstancedMesh?" (inst)":"")+(r>3e3?" #"+e.id+" mat:"+(e.material.name||e.material.type)+" col:"+(e.material.color?e.material.color.getHexString():"")+" vc:"+!!s.attributes.color:"");n[a]=(n[a]||0)+r}),Object.entries(n).sort((e,t)=>t[1]-e[1]).slice(0,25).map(([e,t])=>e+" "+Math.round(t))},testClues(n=2){let e=U.h;if(e)for(let t=0;t<n;t++)e.readClue(t)},testPlace(n,e,t=0){let i=U.h;i&&(i.chars.forEach((s,r)=>{s.x=n+(r-1)*.9,s.z=e+(r===1?0:.6),s.vx=s.vz=0}),Z.yaw=t,Z.camSnap=!0)},testChase(){let n=U.h;if(!n)return;let e=n.guards[0];e.state="chase",e.target=n.active,e.chaseT=0,e.lostT=0,e.cool=0,e.path=null},get guards(){return U.h?{calm:!!U.h.testCalm,sight:U.h.sight(),list:U.h.guards.map(n=>({x:n.x,z:n.z,heading:n.heading,state:n.state}))}:null},get goal(){return U.goal?U.goal.text:""},get goalWho(){return U.goal?U.goal.who:void 0},get trail(){return U.trail?U.trail.length:0},get trailArrows(){return Z.trail.count},get trailAim(){let n=U.trail;if(!n||Z.trail.count<1)return null;let e=new Z.trail.instanceMatrix.array.constructor(16);e.set(Z.trail.instanceMatrix.array.subarray(0,16));let t=Z.trail.geometry.attributes.position,i=0,s=0,r=-1;for(let f=0;f<t.count;f++){let d=t.getX(f),p=t.getZ(f),g=d*d+p*p;g>r&&(r=g,i=d,s=p)}let a=e[0]*i+e[8]*s,o=e[2]*i+e[10]*s,l=Math.hypot(a,o)||1,c=n[0],h=n[1],u=Math.hypot(h.x-c.x,h.z-c.z)||1;return a/l*((h.x-c.x)/u)+o/l*((h.z-c.z)/u)},get yaw(){return Z.yaw},set yaw(n){Kc&&(Z.yaw=n)},get result(){return U.h?U.h.result:null},get save(){return JSON.parse(JSON.stringify($))},get draws(){return Z.renderer.info.render.calls},get triangles(){return Z.renderer.info.render.triangles},get programs(){return Z.renderer.info.programs?Z.renderer.info.programs.length:0},get quality(){return{scale:Z.renderScale,shadows:Z.shadows,pixelRatio:Z.renderer.getPixelRatio()}},cpu(){let n={updateMs:ii.update/Math.max(1,ii.n),drawMs:ii.draw/Math.max(1,ii.n),frames:ii.n};return ii.update=ii.draw=ii.n=0,n}};function vM(){ne("fps").hidden=!$.settings.fps,me.setVolume($.settings.volume),me.setMusic($.settings.music!==!1),uo(),im(),ne("load-fill").style.width="60%";let n=new na({seed:1,color:$.color,hat:$.hat});Z.setCrew(n.chars),Z.setGuards(n.guards),Z.setHeist(n),n.alertT=5,Z.camMode="chase",Z.draw(n,.016,{marks:Ui.concat(oi,[Rn,ut]),trail:[{x:ut.x,z:ut.z},{x:ut.x+6,z:ut.z}]}),Z.setShadows(!1),Z.warm(),Z.setShadows(!0),Z.warm(),Z.camMode="orbit",Z.camSnap=!0,ne("load-fill").style.width="100%",rd(),requestAnimationFrame(sm)}vM();
/*! For license information please see game.js.LEGAL.txt */
