var Nf=Object.defineProperty;var Ff=(n,e,t)=>e in n?Nf(n,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):n[e]=t;var pe=(n,e,t)=>Ff(n,typeof e!="symbol"?e+"":e,t);var kf=["http://localhost:4590","http://localhost:4591","http://127.0.0.1:4590","http://127.0.0.1:4591"],Of={numericBounds:{fps:[0,1e3],heap_mb:[0,65536],sample_rate:[1e-6,1]},keys:["level","mode","difficulty","score","duration_ms","result","step","board","fps","heap_mb","sample_rate"],bytesMax:1024,stringCharsMax:120,digitRunMin:9},Bf={boardKeyCharsMax:48,boardLabelCharsMax:60,boardColumnsMax:8,boardColumnKeyCharsMax:32,boardColumnLabelCharsMax:24,boardVariantsMax:3,boardVariantValuesMax:12,boardVariantCombosMax:48,boardRunsPerPlayerMax:100},Ph={keys:{label:"string",mode:"string",level:"string",character:"string",duration_ms:"number",accuracy:"number",combo:"number"},maxStringLength:24,maxBytes:384,digitRunMin:9,reservedLabels:["Before OpenGame"]},zf=["Before OpenGame"],Vf=["https://opengame.io","https://admin.opengame.io"],Gf={sampleRate:.1,sampleWindowMs:5e3,sampleIntervalMs:6e4,samplesPerSessionMax:20,errorsPerSessionMax:20,errorIntervalMs:1e3};async function Hl(n,e,t){let i=n.body?.getReader();if(!i)throw new Error("invalid_response");let s=()=>{i.cancel().catch(()=>{})};t.addEventListener("abort",s,{once:!0});let r=new TextDecoder,a=0,o="";try{if(t.aborted)throw new Error("timeout");for(;;){let{value:l,done:c}=await i.read();if(t.aborted)throw new Error("timeout");if(c)break;if(a+=l.byteLength,a>e)throw new Error("response_too_large");o+=r.decode(l,{stream:!0})}return JSON.parse(o+r.decode())}finally{t.removeEventListener("abort",s),s(),i.releaseLock()}}function rr(n){n.body?.cancel().catch(()=>{})}var Hf=class{constructor(n,e=()=>{}){pe(this,"session");pe(this,"note");this.session=n,this.note=e}validId(n){return typeof n=="string"&&n.length<=48&&/^[a-z0-9][a-z0-9_-]*$/.test(n)}async request(n){let e=this.session();if(e.disposed)return{ok:!1,error:"disposed"};if(e.preview)return{ok:!1,error:"unavailable_in_preview"};if(!e.token)return{ok:!1,error:"unavailable"};let t=()=>{let i=this.session();return i.disposed?{ok:!1,error:"disposed"}:i.generation!==e.generation||i.token!==e.token?{ok:!1,error:"session_changed"}:null};try{let i=AbortSignal.timeout(1e4),s=await fetch(new URL("/v1/achievements","https://api.opengame.gg"),{method:n===void 0?"GET":"POST",credentials:"omit",cache:"no-store",redirect:"error",referrerPolicy:"no-referrer",signal:i,headers:{Authorization:`Bearer ${e.token}`,...n?{"Content-Type":"application/json"}:{}},...n?{body:JSON.stringify({achievement:n})}:{}}),r=t();if(r||!s.ok||s.status===202)return rr(s),r??{ok:!1,error:s.status===400?"invalid_achievement":"achievement_unavailable"};let a;try{a=await Hl(s,131072,i)}catch{return t()??{ok:!1,error:i.aborted?"network":"invalid_response"}}let o=a,l=n===void 0?Array.isArray(a)&&a.every(c=>c&&typeof c=="object"&&this.validId(c.achievementId)&&typeof c.title=="string"&&typeof c.description=="string"&&typeof c.unlocked=="boolean"&&(c.unlocked?typeof c.unlockedAt=="string":c.unlockedAt===null)&&c.source==="game_reported"):o&&typeof o=="object"&&o.achievementId===n&&o.unlocked===!0&&typeof o.firstUnlock=="boolean"&&typeof o.unlockedAt=="string"&&o.source==="game_reported";return t()??(l?{ok:!0,value:a}:{ok:!1,error:"invalid_response"})}catch{return t()??{ok:!1,error:"network"}}}unlock(n){return this.note("achievement_unlock"),this.validId(n)?this.request(n):Promise.resolve({ok:!1,error:"invalid_achievement"})}list(){return this.note("achievement_list"),this.request()}};function Wf(n,e,t,i){let s=!1,r=0,a,o=0,l=0,c=-1/0,h=[],u=Math.random()<e.sampleRate,p=()=>{for(;h.length&&i("runtime_error",h[0]);)h.shift()},f=g=>{let m=Date.now();if(s||l>=e.errorsPerSessionMax||m-c<e.errorIntervalMs)return;l++,c=m;let d=g.type==="unhandledrejection",y;try{y=(d?g.reason:g.error)?.name}catch{}let _={TypeError:"type_error",RangeError:"range_error",ReferenceError:"reference_error",SyntaxError:"syntax_error",SecurityError:"security_error",NetworkError:"network_error",Error:"error"};h.push({result:typeof y=="string"&&Object.hasOwn(_,y)?_[y]:"unknown",step:d?"rejection":g.target&&g.target!==n?"resource":"exception"}),p()},x=()=>{if(p(),!u||s||r||o>=e.samplesPerSessionMax||!t()||!n.requestAnimationFrame)return;let g,m=0,d=y=>{if(r=0,s||!t())return;g===void 0?g=y:m++;let _=y-g;if(_<e.sampleWindowMs){r=n.requestAnimationFrame(d);return}let w={fps:m*1e3/_,sample_rate:e.sampleRate},E=n.performance.memory?.usedJSHeapSize;typeof E=="number"&&Number.isFinite(E)&&E>=0&&(w.heap_mb=E/(1024*1024)),i("runtime_performance",w)&&o++};r=n.requestAnimationFrame(d)};return n.addEventListener("error",f,!0),n.addEventListener("unhandledrejection",f),{reset(){r&&n.cancelAnimationFrame(r),r=0,h.length=0},resume(){if(p(),!t()){r&&n.cancelAnimationFrame(r),r=0,clearInterval(a),a=void 0;return}u&&!s&&(x(),a||(a=setInterval(x,e.sampleIntervalMs)))},stop(){s=!0,clearInterval(a),r&&n.cancelAnimationFrame(r),h.length=0,n.removeEventListener("error",f,!0),n.removeEventListener("unhandledrejection",f)}}}var Ol=Symbol.for("opengame.sdk"),Bl=globalThis;function Wh(){if(!Object.hasOwn(Bl,Ol))return;let n=Bl[Ol];if(n&&Object.hasOwn(n,"major")&&n.major===0&&Object.hasOwn(n,"capabilities"))return n.capabilities}function Xf(n){let e=Wh();return e&&Object.hasOwn(e,n)?e[n]:void 0}function qf(n,e,t=!1){return Bl[Ol]=Object.freeze({major:0,capabilities:Object.freeze({...t?{}:Wh(),[n]:e})}),e}function $f(n,e,t=[]){if(typeof n!="string"||!n||n.length>e||/[\s\\\u0000-\u001f\u007f]/u.test(n)||!/^https:\/\//i.test(n))return null;let i=n.slice(8).split(/[/?#]/u)[0];if(!i||/[%@]/u.test(i)||!/^[\x21-\x7e]+$/u.test(i))return null;try{let s=new URL(n);return i.toLowerCase()!==s.host.toLowerCase()||s.protocol!=="https:"||s.username||s.password||!s.hostname||t.includes(s.origin)?null:s.href.length<=e?s.href:null}catch{return null}}function zl(n){let e=Array.isArray(n)?n[0]:n;if(typeof e!="string")return null;if(/^[\w-]{22}$/.test(e))return e;let t=e.toUpperCase().replace(/[^A-Z0-9]/g,"");return/^[A-Z0-9]{4,12}$/.test(t)?t:null}function Yf(n,e){if(typeof n!="string"||zl(e)!==e)return null;try{let t=new URL(n);return t.searchParams.set("join",e),t.hash="",t.href}catch{return null}}var Zf=/^[a-z]{1,16}(\.[a-z]{1,16}){2}(\.[a-z]{1,16}(\.(male|female)(\.[a-z]{1,16}){0,4})?)?$/;function Jf(n){return typeof n!="string"?null:Zf.exec(n)?.[0]===n?n:null}var Kf=/^c[1-9]\d*(?:\.[a-z]{1,16}(?:-[a-z]{1,16})*){5,}$/;function jf(n){return typeof n=="string"&&n.length<=256&&Kf.test(n)?n:null}function Xh(n,e){let t={};if(!n||typeof n!="object")return t;let i=new RegExp(`\\p{Nd}{${e.digitRunMin},}`,"u"),s=r=>r.split(/\s+/u).some(a=>a.split("@").some((o,l,c)=>{let h=o.indexOf(".",1);return l>0&&c[l-1].length>0&&h>0&&h<o.length-1}));for(let r of e.keys){if(!Object.hasOwn(n,r))continue;let a=n[r],o=e.numericBounds?.[r];if(o&&(typeof a!="number"||!Number.isFinite(a)||a<o[0]||a>o[1]))continue;if(typeof a=="number"){if(!Number.isFinite(a)||Math.abs(a)>=10**(e.digitRunMin-1))continue}else if(typeof a=="string"){if(a.length>e.bytesMax)continue;let c=a.normalize("NFKC");if(c.length>e.bytesMax||s(c)||i.test(c))continue;a=a.slice(0,e.stringCharsMax)}else if(typeof a!="boolean")continue;let l={...t,[r]:a};new TextEncoder().encode(JSON.stringify(l)).byteLength>e.bytesMax||(t[r]=a)}return t}var Qf={\u0430:"a",\u0251:"a",\u0435:"e",\u03B5:"e",\u0456:"i",\u03B9:"i",\u0131:"i","\u04CF":"l",\u0261:"g",\u043E:"o",\u03BF:"o",\u0440:"p",\u03C1:"p",\u0441:"c",\u03F2:"c",\u0455:"s",\u0442:"t",\u03C4:"t",\u0443:"y",\u0445:"x",\u03C7:"x",\u03BA:"k",\u043F:"n"},Ih={0:"o",1:"i",3:"e",4:"a",5:"s",7:"t","@":"a",$:"s"};function ep(n){let e=n.normalize("NFKC").toLowerCase().normalize("NFD").replace(/[\p{M}\p{Cf}]/gu,"").replace(/./gu,i=>Qf[i]??i),t=e.replace(/[013457@$]/g,i=>Ih[i]);return e.includes("1")?[t,e.replace(/[013457@$]/g,i=>i==="1"?"l":Ih[i])]:[t]}function Lh(n,e){if(n==null)return{ok:!0,meta:{}};if(typeof n!="object"||Array.isArray(n))return{ok:!1,reason:"meta must be an object"};let t={};for(let[i,s]of Object.entries(n)){let r=Object.hasOwn(e.keys,i)?e.keys[i]:void 0;if(r===void 0)return{ok:!1,reason:`meta key not allowed: ${i}`};if(typeof s!==r)return{ok:!1,reason:`meta.${i} must be a ${r}`};if(r==="string"){if(s.length>e.maxStringLength)return{ok:!1,reason:`meta.${i} is longer than ${e.maxStringLength}`};let a=Xh({[i]:s},{keys:[i],bytesMax:e.maxBytes,stringCharsMax:e.maxStringLength,digitRunMin:e.digitRunMin});if(!Object.hasOwn(a,i))return{ok:!1,reason:`meta.${i} contains a private contact value`}}else if(r==="number"&&!Number.isFinite(s))return{ok:!1,reason:`meta.${i} must be finite`};t[i]=s}return new TextEncoder().encode(JSON.stringify(t)).byteLength>e.maxBytes?{ok:!1,reason:`meta is larger than ${e.maxBytes} bytes`}:{ok:!0,meta:t}}function tp(n,e,t){if(!Number.isFinite(n))return{state:"rejected",stored:0};let i=e.plausible_max,s=e.plausible_min;return i!==null&&n>i?{state:n>i*t?"rejected":"clamped",stored:i}:s!==null&&n<s?{state:n*t<s?"rejected":"clamped",stored:s}:{state:"ok",stored:n}}function np(n,e){if(typeof n!="string"||!Array.isArray(e)||e.length===0)return!1;let t=s=>ep(s).map(r=>r.replace(/[^\p{L}\p{N}]/gu,"")),i=new Set(t(n));return e.some(s=>typeof s=="string"&&t(s).some(r=>i.has(r)))}var ar=Object.freeze(["number","integer","duration_ms","duration_s","percent","distance_m"]),ip=Object.freeze(["best","runs","career"]),Dh=Object.freeze(["sum","count","max","min"]),Uh=Object.freeze(["count","sum","max","min","avg","ratio"]),Nh=Object.freeze(["eq","lt","lte","gt","gte"]),or="score",sp=new Set([or,"rank","player","name","all"]),lr=/^[a-z][a-z0-9_]*$/,rp=/^[a-z0-9][a-z0-9_-]*$/,mi=n=>!!(n&&typeof n=="object"&&!Array.isArray(n)),pn=n=>typeof n=="number"&&Number.isFinite(n),cr=(n,e)=>typeof n=="string"&&n.trim().length>0&&[...n.trim()].length<=e,Te=n=>({ok:!1,reason:n});function ap(n,e){if(!mi(n))return Te("A leaderboard must be an object.");let t=new Set(["key","label","order","min","max","scoreLabel","format","keep","runsPerPlayer","columns","variants","from","scoreAgg"]);for(let l of Object.keys(n))if(!t.has(l))return Te(`Unknown leaderboard field: ${l.slice(0,32)}.`);if(typeof n.key!="string"||!lr.test(n.key)||n.key.length>e.boardKeyCharsMax)return Te("Use a lowercase board key.");if(n.order!=="asc"&&n.order!=="desc")return Te(`${n.key}: order must be asc or desc.`);if(n.label!==void 0&&!cr(n.label,e.boardLabelCharsMax))return Te(`${n.key}: label is empty or too long.`);let i=qh(n,n.key);if(i)return Te(i);if(n.scoreLabel!==void 0&&!cr(n.scoreLabel,e.boardColumnLabelCharsMax))return Te(`${n.key}: scoreLabel is empty or too long.`);if(n.format!==void 0&&!ar.includes(n.format))return Te(`${n.key}: format must be one of ${ar.join(", ")}.`);if(n.keep!==void 0&&!ip.includes(n.keep))return Te(`${n.key}: keep must be best, runs or career.`);let s=n.keep??"best",r=s==="career";if(r!==(n.from!==void 0)||r!==(n.scoreAgg!==void 0))return Te(`${n.key}: a career board names the board it is fed from and its scoreAgg, and only a career board does.`);if(r){if(typeof n.from!="string"||!lr.test(n.from)||n.from.length>e.boardKeyCharsMax||n.from===n.key)return Te(`${n.key}: from names another board of this game by its key.`);if(!Dh.includes(n.scoreAgg))return Te(`${n.key}: scoreAgg must be one of ${Dh.join(", ")}.`);if(n.min!==void 0||n.max!==void 0)return Te(`${n.key}: a career board has no bounds of its own; its source board's bounds hold every run it counts.`)}if(s==="runs"!=(n.runsPerPlayer!==void 0)||n.runsPerPlayer!==void 0&&(!Number.isSafeInteger(n.runsPerPlayer)||n.runsPerPlayer<1||n.runsPerPlayer>e.boardRunsPerPlayerMax))return Te(`${n.key}: a board that keeps runs sets runsPerPlayer, a whole number from 1 to ${e.boardRunsPerPlayerMax}, and only such a board sets it.`);let a=[];if(n.columns!==void 0){if(!Array.isArray(n.columns)||n.columns.length>e.boardColumnsMax)return Te(`${n.key}: at most ${e.boardColumnsMax} columns.`);for(let l of n.columns){let c=op(l,e,n.key,r);if(!c.ok)return c;if(a.some(u=>u.key===c.column.key))return Te(`${n.key}: column ${c.column.key} is declared twice.`);let h=c.column.agg==="ratio"?c.column:null;if(h&&h.of.some(u=>!a.some(p=>p.key===u&&p.agg!=="ratio")))return Te(`${n.key}.${h.key}: a ratio divides two columns declared before it.`);if(h?.requires&&!a.some(u=>u.key===h.requires.column&&u.agg!=="ratio"))return Te(`${n.key}.${h.key}: requires names a column declared before it.`);a.push(c.column)}}if(r){let l=2;for(let c of a)l+=c.agg==="avg"?3*c.key.length+8+90:c.key.length+30;if(l>1024)return Te(`${n.key}: its columns could outgrow a row's 1024 bytes of stats; use fewer columns, shorter keys or fewer averages.`)}let o=[];if(n.variants!==void 0){if(!Array.isArray(n.variants)||n.variants.length>e.boardVariantsMax)return Te(`${n.key}: at most ${e.boardVariantsMax} variants.`);let l=1;for(let c of n.variants){let h=hp(c,e,n.key);if(!h.ok)return h;if(o.some(u=>u.key===h.variant.key))return Te(`${n.key}: variant ${h.variant.key} is declared twice.`);o.push(h.variant),l*=h.variant.values.length+1}if(l>e.boardVariantCombosMax)return Te(`${n.key}: its variants make ${l} combinations, more than ${e.boardVariantCombosMax}.`)}return{ok:!0,shape:Object.freeze({key:n.key,label:n.label?.trim()??null,order:n.order,min:pn(n.min)?n.min:null,max:pn(n.max)?n.max:null,scoreLabel:n.scoreLabel?.trim()??null,format:n.format??"number",keep:s,runsPerPlayer:s==="runs"?n.runsPerPlayer:1,columns:Object.freeze(a),variants:Object.freeze(o),...r?{from:n.from,scoreAgg:n.scoreAgg}:{}})}}var Fh=n=>n==null||pn(n)&&(n===0||Math.abs(n)>=1e-300&&Math.abs(n)<=1e300);function qh(n,e){return Fh(n.min)?Fh(n.max)?pn(n.min)&&pn(n.max)&&n.min>n.max?`${e}: min is greater than max.`:null:`${e}: max must be a number between -1e300 and 1e300.`:`${e}: min must be a number between -1e300 and 1e300.`}function op(n,e,t,i=!1){if(!mi(n))return Te(`${t}: a column must be an object.`);let s=["key","label","format","order","sortable","min","max","decimals",...i?["agg","of","where","scale","requires"]:[]];for(let l of Object.keys(n))if(!s.includes(l))return Te(`${t}: unknown column field ${l.slice(0,32)}${i?"":" (agg, of and where belong to career boards)"}.`);if(typeof n.key!="string"||!lr.test(n.key)||n.key.length>e.boardColumnKeyCharsMax)return Te(`${t}: use a lowercase column key.`);if(sp.has(n.key))return Te(`${t}: ${n.key} is reserved; pick another column key.`);if(!cr(n.label,e.boardColumnLabelCharsMax))return Te(`${t}.${n.key}: label is empty or too long.`);if(n.format!==void 0&&!ar.includes(n.format))return Te(`${t}.${n.key}: format must be one of ${ar.join(", ")}.`);if(n.order!==void 0&&n.order!=="asc"&&n.order!=="desc")return Te(`${t}.${n.key}: order must be asc or desc.`);if(n.sortable!==void 0&&typeof n.sortable!="boolean")return Te(`${t}.${n.key}: sortable must be true or false.`);let r=qh(n,`${t}.${n.key}`);if(r)return Te(r);let a={key:n.key,label:n.label.trim(),format:n.format??"number",order:n.order??"desc",sortable:n.sortable??!0,min:pn(n.min)?n.min:null,max:pn(n.max)?n.max:null};if(n.decimals!==void 0&&(!Number.isSafeInteger(n.decimals)||n.decimals<0||n.decimals>4))return Te(`${t}.${n.key}: decimals is a whole number from 0 to 4.`);if(n.decimals!==void 0&&(a.decimals=n.decimals),!i)return{ok:!0,column:Object.freeze(a)};a.decimals===void 0&&(n.agg==="avg"||n.agg==="ratio")&&(a.decimals=1);let o=lp(n,`${t}.${n.key}`);return o.ok?n.min!==void 0||n.max!==void 0?Te(`${t}.${n.key}: a career column has no bounds; the runs it counts were held to the source board's.`):{ok:!0,column:Object.freeze({...a,...o.agg})}:o}function lp(n,e){if(!Uh.includes(n.agg))return Te(`${e}: agg must be one of ${Uh.join(", ")}.`);let t=s=>s===or||typeof s=="string"&&lr.test(s)&&s.length<=32;if(n.agg==="ratio"){if(!Array.isArray(n.of)||n.of.length!==2||!n.of.every(t)||n.of[0]===n.of[1])return Te(`${e}: a ratio's of is two column keys, [numerator, denominator].`);if(n.where!==void 0)return Te(`${e}: a ratio has no where.`);if(n.scale!==void 0&&(!pn(n.scale)||n.scale<=0||n.scale>1e6))return Te(`${e}: scale is a positive number, such as 100 for a percentage.`);let s=null;if(n.requires!==void 0){if(!mi(n.requires)||Object.keys(n.requires).some(r=>r!=="column"&&r!=="atLeast")||!t(n.requires.column)||!pn(n.requires.atLeast)||n.requires.atLeast<0)return Te(`${e}: requires is { column, atLeast }, such as { "column": "matches", "atLeast": 5 }.`);s={column:n.requires.column,atLeast:n.requires.atLeast}}return{ok:!0,agg:{agg:"ratio",of:[...n.of],scale:n.scale??1,requires:s}}}if(n.scale!==void 0||n.requires!==void 0)return Te(`${e}: scale and requires belong to a ratio.`);if(n.agg==="count"?n.of!==void 0&&!t(n.of):!t(n.of))return Te(`${e}: of names what is aggregated, score or a column of the source board${n.agg==="count"?" (a count may leave it out)":""}.`);let i=null;if(n.where!==void 0){if(!mi(n.where)||Object.keys(n.where).some(s=>!["of","op","value"].includes(s))||!t(n.where.of)||!Nh.includes(n.where.op)||!pn(n.where.value))return Te(`${e}: where is { of, op, value }, op one of ${Nh.join(", ")}, such as { "of": "placement", "op": "eq", "value": 1 }.`);i={of:n.where.of,op:n.where.op,value:n.where.value}}return{ok:!0,agg:{agg:n.agg,of:n.of??null,where:i}}}function cp(n){for(let e of n.filter(t=>t.keep==="career")){let t=n.find(s=>s.key===e.from);if(!t)return`${e.key}: it is fed from ${e.from}, which this game does not declare.`;if(t.keep==="career")return`${e.key}: a career board is fed by a board of runs or bests, not by ${e.from}, another career board.`;let i=new Set([or,...t.columns.map(s=>s.key)]);for(let s of e.columns){let r=(s.agg==="ratio"?[]:[s.of,s.where?.of].filter(Boolean)).find(a=>!i.has(a));if(r)return`${e.key}.${s.key}: ${r} is not ${e.from}'s score or one of its columns.`}for(let s of e.variants){let r=t.variants.find(a=>a.key===s.key);if(!r||s.values.some(a=>!r.values.some(o=>o.key===a.key)))return`${e.key}: variant ${s.key} must be one of ${e.from}'s, with values it has.`}}return null}function hp(n,e,t){if(!mi(n))return Te(`${t}: a variant must be an object.`);for(let s of Object.keys(n))if(!["key","label","values"].includes(s))return Te(`${t}: unknown variant field ${s.slice(0,32)}.`);if(typeof n.key!="string"||!lr.test(n.key)||n.key.length>e.boardColumnKeyCharsMax)return Te(`${t}: use a lowercase variant key.`);if(!cr(n.label,e.boardColumnLabelCharsMax))return Te(`${t}.${n.key}: label is empty or too long.`);if(!Array.isArray(n.values)||n.values.length<1||n.values.length>e.boardVariantValuesMax)return Te(`${t}.${n.key}: declare from 1 to ${e.boardVariantValuesMax} values.`);let i=[];for(let s of n.values){if(!mi(s)||Object.keys(s).some(r=>r!=="key"&&r!=="label")||typeof s.key!="string"||!rp.test(s.key)||s.key.length>e.boardColumnKeyCharsMax||s.key==="all"||!cr(s.label,e.boardColumnLabelCharsMax))return Te(`${t}.${n.key}: each value needs a lowercase key (not "all") and a label.`);if(i.some(r=>r.key===s.key))return Te(`${t}.${n.key}: value ${s.key} is declared twice.`);i.push(Object.freeze({key:s.key,label:s.label.trim()}))}return{ok:!0,variant:Object.freeze({key:n.key,label:n.label.trim(),values:Object.freeze(i)})}}function kh(n,e){if(n==null)return{ok:!0,tags:{}};if(!mi(n))return Te("tags must be an object");let t={};for(let[i,s]of Object.entries(n)){let r=e.find(a=>a.key===i);if(!r)return Te(`tags.${i.slice(0,32)} is not a variant of this board`);if(typeof s!="string"||!r.values.some(a=>a.key===s))return Te(`tags.${i} must be one of ${r.values.map(a=>a.key).join(", ")}`);t[i]=s}return{ok:!0,tags:t}}function up(n,e,t){if(n==null)return{ok:!0,stats:{},ignored:[],state:"ok"};if(!mi(n))return Te("stats must be an object");let i={},s=[],r="ok";for(let[a,o]of Object.entries(n)){let l=e.find(h=>h.key===a);if(!l){s.length<8&&s.push(`stats.${a.slice(0,24)}`);continue}if(!dp(o))return Te(`stats.${a} must be a finite number from -1e15 to 1e15, and 0 or at least 1e-6 from it`);let c=fp(o,l.min,l.max,t.clampTolerance);i[a]=c.stored,r=$h(r,c.state)}return new TextEncoder().encode(JSON.stringify(i)).byteLength>t.statsBytesMax?Te(`stats is larger than ${t.statsBytesMax} bytes`):{ok:!0,stats:i,ignored:s,state:r}}var dp=n=>pn(n)&&Math.abs(n)<=1e15&&(n===0||Math.abs(n)>=1e-6);function fp(n,e,t,i){return pn(n)?t!==null&&n>t?{state:n>t*i?"rejected":"clamped",stored:t}:e!==null&&n<e?{state:n*i<e?"rejected":"clamped",stored:e}:{state:"ok",stored:n}:{state:"rejected",stored:0}}var Oh={ok:0,clamped:1,rejected:2};function $h(n,e){return Oh[e]>Oh[n]?e:n}function pp(n,e){if(n==null||n===""||n===or)return{key:or,order:e.order};let t=e.columns.find(i=>i.key===n&&i.sortable);return t?{key:t.key,order:t.order}:null}function Bh(n){return Object.keys(n??{}).sort().map(e=>`${e}:${n[e]}`).join(",")}var Se=(n,e)=>({ok:!1,error:n,reason:e}),Nt=n=>!!(n&&typeof n=="object"&&!Array.isArray(n)),ls=n=>typeof n=="number"&&Number.isFinite(n);function ir(n,e){return n==null?Object.freeze({}):!Nt(n)||!Object.values(n).every(e)?null:Object.freeze({...n})}var Qt=n=>typeof n=="string",zh=/^[a-z][a-z0-9_]*$/,mp=/^[a-z0-9][a-z0-9_-]*$/,xp=({key:n,order:e,min:t,max:i,runsPerPlayer:s,columns:r,...a})=>Object.freeze({...a,columns:Object.freeze(r.map(({min:o,max:l,...c})=>Object.freeze(c)))}),gp=class{constructor(n,e,t=()=>{}){pe(this,"context");pe(this,"initialize");pe(this,"note");pe(this,"generation",0);pe(this,"cancellation","session_changed");pe(this,"suppliedManifest");pe(this,"rawManifest",null);pe(this,"manifest",null);pe(this,"requests",new Set);this.context=n,this.initialize=e,this.note=t}isHostedOrigin(n=this.context().win?.location.hostname){let e=new URL("https://api.opengame.gg").hostname.replace(/^api\./,"");return n===e||!!n?.endsWith(`.${e}`)}configure(n){this.suppliedManifest=n}cancel(n){this.generation++,this.cancellation=n;for(let e of this.requests)e.abort(n)}board(n){return Object.freeze({submit:(e,t)=>this.submit(n,{value:e,meta:t}),submitRun:e=>Nt(e)?this.submit(n,e):Promise.resolve(Se("invalid_score","Pass a run object with a finite value.")),top:e=>this.read(n,"top",e),me:async e=>{let t=await this.read(n,"me",e);return t.ok?{ok:!0,value:t.value.entries[0]??null}:t},around:e=>this.read(n,"around",e)})}async stats(){this.note("player_stats"),await this.initialize();let n=this.context(),e=this.generation;if(n.disposed||!n.win||!n.enabled)return Se("unavailable",n.disposed?"disposed":"leaderboards_unavailable");if(!n.local&&!n.token)return Se("unavailable","session_unavailable");let t=(o,l,c,h)=>Object.freeze({board:o,label:typeof l=="string"?l:null,keep:c==="runs"||c==="career"?c:"best",entry:h}),i=o=>o&&Object.freeze({score:o.score,stats:o.stats,tags:o.tags,meta:o.meta,createdAt:o.createdAt,imported:o.imported});if(n.local){let o=await this.definitions();if(!o.ok)return o;try{let l=[...o.value].sort((c,h)=>c.key<h.key?-1:1).map(c=>{let h=c.keep==="career"?null:this.stored(c);return t(c.key,c.label,c.keep,i(h?.state==="ok"?h.entry:null))});return{ok:!0,value:Object.freeze({boards:Object.freeze(l),preview:!1,source:"game_reported"})}}catch{return Se("unavailable","local_storage_unavailable")}}if(!this.host(n))return Se("unavailable","unsupported_game_origin");let s=await this.json(new URL("/v1/player/stats","https://api.opengame.gg"),{headers:{Authorization:`Bearer ${n.token}`},cache:"no-store"},131072,e);if(!s.ok)return s;if(this.context().disposed||e!==this.generation||!this.context().enabled)return Se("unavailable","session_changed");let r=s.value;if(!Nt(r)||r.source!=="game_reported"||!!r.preview!==n.preview||!Array.isArray(r.boards))return Se("unavailable","invalid_response");let a=[];for(let o of r.boards){if(!Nt(o)||typeof o.board!="string")return Se("unavailable","invalid_response");let l=o.entry===null?null:this.entry(Nt(o.entry)?{...o.entry,rank:1,player_name:null}:null);if(o.entry!==null&&!l)return Se("unavailable","invalid_response");a.push(t(o.board,o.label,o.keep,i(l)))}return{ok:!0,value:Object.freeze({boards:Object.freeze(a),preview:n.preview,source:"game_reported"})}}validKey(n){return typeof n=="string"&&n.length<=48&&/^[a-z][a-z0-9_]*$/.test(n)}async state(n){if(!this.validKey(n))return Se("invalid_board","Use a board key declared in opengame.json.");await this.initialize();let e=this.context();return e.disposed||!e.win||!e.enabled?Se("unavailable",e.disposed?"disposed":"leaderboards_unavailable"):!e.local&&!e.token?Se("unavailable","session_unavailable"):{ok:!0,value:{...e,generation:this.generation}}}host(n){let e=new URL("https://api.opengame.gg").hostname.replace(/^api\./,""),t=n.win.location.hostname;if(!t.endsWith(`.${e}`))return null;let i=t.slice(0,-(e.length+1));return/^[a-z0-9][a-z0-9-]*$/.test(i)?i:null}async json(n,e,t,i=this.generation){if(i!==this.generation||this.context().disposed)return Se("unavailable",this.cancellation);let s=new AbortController;this.requests.add(s);let r=setTimeout(()=>s.abort("timeout"),5e3);try{let a=await fetch(n,{...e,credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",signal:s.signal});if(s.signal.aborted)throw new Error("cancelled");return a.ok?Number(a.headers.get("content-length"))>t||!a.body?(rr(a),Se("unavailable","invalid_response")):{ok:!0,value:await Hl(a,t,s.signal)}:(rr(a),a.status===404?Se("board_unavailable","board_not_found"):a.status===401||a.status===403?Se("unavailable","session_rejected"):a.status===429?Se("rate_limited","Try again after the rate-limit window."):Se(a.status>=500?"unavailable":"invalid_request",`http_${a.status}`))}catch(a){return Se("unavailable",s.signal.aborted?String(s.signal.reason):a?.message==="response_too_large"?"response_too_large":"network_or_invalid_response")}finally{clearTimeout(r),this.requests.delete(s)}}manifestInput(){return this.rawManifest?this.rawManifest:(this.rawManifest=(async()=>{if(this.suppliedManifest!==void 0)return{ok:!0,value:this.suppliedManifest};let n=this.context().win;if(!n)return Se("unavailable","local_manifest_unavailable");let e=await this.json(new URL("./opengame.json",n.location.href),{cache:"no-store"},65536);return e.ok?e:Se("unavailable","local_manifest_unavailable")})(),this.rawManifest.then(n=>{n.ok||(this.rawManifest=null)}),this.rawManifest)}async definitions(){if(this.manifest)return this.manifest;this.manifest=(async()=>{let e=await this.manifestInput();if(!e.ok)return e;let t=e.value;if(!Nt(t)||t.leaderboards!==void 0&&!Array.isArray(t.leaderboards))return Se("invalid_manifest","Invalid leaderboard declarations.");let i=t.leaderboards??[];if(i.length>25)return Se("invalid_manifest","Too many leaderboard declarations.");let s=[];for(let a of i){let o=ap(a,Bf);if(!o.ok)return Se("invalid_manifest",o.reason);if(s.some(l=>l.key===o.shape.key))return Se("invalid_manifest",`${o.shape.key} is declared twice.`);s.push(o.shape)}let r=cp(s);return r?Se("invalid_manifest",r):{ok:!0,value:s}})();let n=await this.manifest;return n.ok||(this.manifest=null),n}async localBoard(n){let e=await this.definitions();if(!e.ok)return e;let t=e.value.find(i=>i.key===n);return t?{ok:!0,value:t}:Se("board_unavailable","Declare this board in opengame.json.")}storageKey(n){return`og:dev:leaderboard:v1:${new URL("./opengame.json",this.context().win.location.href).pathname}:${n}`}definition(n){let{label:e,scoreLabel:t,format:i,...s}=n;return JSON.stringify(s)}stored(n){let e=this.context().win.localStorage.getItem(this.storageKey(n.key));if(!e)return null;if(e.length>131072)throw new Error("invalid local score");let t=JSON.parse(e);if(!Nt(t)||typeof t.definition!="string")throw new Error("invalid local score");if(t.definition!==this.definition(n))return null;if(!Nt(t.entry)||t.state!=="ok"&&t.state!=="clamped"&&t.state!=="rejected")throw new Error("invalid local score");let i=this.entry(t.entry,!0);if(!i)throw new Error("invalid local score");return{entry:i,state:t.state}}entry(n,e=!1){if(!Nt(n)||!ls(n.score)||!Number.isSafeInteger(n.rank)||Number(n.rank)<1||!(n.player_name===null||typeof n.player_name=="string")||typeof n.created_at!="string"||!Number.isFinite(Date.parse(n.created_at)))return null;let t=Lh(n.meta,Ph),i=ir(n.stats,ls),s=ir(n.tags,Qt);return!t.ok||!i||!s?null:Object.freeze({name:n.player_name,score:n.score,stats:i,tags:s,meta:t.meta,createdAt:n.created_at,rank:Number(n.rank),isMe:e||n.is_me===!0,imported:n.imported===!0})}shape(n){if(n==null)return null;if(!Nt(n)||!["best","runs","career"].includes(n.keep)||!Array.isArray(n.columns)||!Array.isArray(n.variants))return!1;let e=r=>typeof r=="string"?r:null,t=r=>ar.includes(r)?r:"number",i=n.columns.filter(Nt).filter(r=>Qt(r.key)&&Qt(r.label)).map(({agg:r,of:a,where:o,scale:l,requires:c,...h})=>Object.freeze({key:h.key,label:h.label,format:t(h.format),order:h.order==="asc"?"asc":"desc",sortable:h.sortable!==!1,...Number.isSafeInteger(h.decimals)&&h.decimals>=0&&h.decimals<=4?{decimals:h.decimals}:{},...Qt(r)?{agg:r,of:Qt(a)||Array.isArray(a)?a:null,...r==="ratio"?{scale:ls(l)?l:1,requires:Nt(c)?c:null}:{where:Nt(o)?o:null}}:{}})),s=n.variants.filter(Nt).filter(r=>Qt(r.key)&&Qt(r.label)&&Array.isArray(r.values)).map(r=>Object.freeze({key:r.key,label:r.label,values:Object.freeze(r.values.filter(Nt).filter(a=>Qt(a.key)&&Qt(a.label)).map(a=>Object.freeze({key:a.key,label:a.label})))}));return Object.freeze({label:e(n.label),scoreLabel:e(n.scoreLabel),format:t(n.format),keep:n.keep,...Qt(n.from)?{from:n.from}:{},...Qt(n.scoreAgg)?{scoreAgg:n.scoreAgg}:{},columns:Object.freeze(i),variants:Object.freeze(s)})}async read(n,e,t={}){this.note("score_read");let i=t.limit,s=t.offset??0,r=t.filter??{};if(i!==void 0&&(!Number.isSafeInteger(i)||i<1))return Se("invalid_limit","Use a positive integer limit.");if(!Number.isSafeInteger(s)||s<0||s>1e4||s&&e!=="top")return Se("invalid_query","offset is a whole number from 0 to 10000, on top() only.");if(t.sort!==void 0&&(typeof t.sort!="string"||!zh.test(t.sort)))return Se("invalid_query","sort is score or a sortable column key.");if(!Nt(r)||Object.entries(r).some(([w,E])=>!zh.test(w)||typeof E!="string"||!mp.test(E)))return Se("invalid_query",'filter names a variant key and one of its value keys, such as { mode: "solo" }.');let a=t.sort??"score",o=Bh(r),l=Math.min(i??50,100),c=await this.state(n);if(!c.ok)return c;let h=c.value;if(h.generation!==this.generation||this.context().disposed)return Se("unavailable",this.cancellation);if(h.local){let w=await this.localBoard(n);if(!w.ok)return w;if(this.context().disposed||!this.context().local)return Se("unavailable","session_changed");if(!pp(a,w.value))return Se("invalid_query",`${a} is not a sortable column of this board.`);let E=kh(r,w.value.variants);if(!E.ok)return Se("invalid_query",E.reason);try{let T=this.stored(w.value),C=T?.state==="ok"&&Object.entries(r).every(([S,b])=>T.entry.tags[S]===b)?T.entry:null,L=s?null:C;return{ok:!0,value:{entries:L?[L]:[],order:w.value.order,preview:!1,source:"game_reported",total:C?1:0,offset:s,sort:a,filter:Object.freeze({...r}),shape:xp(w.value)}}}catch{return Se("unavailable","local_storage_unavailable")}}let u=this.host(h);if(!u)return Se("unavailable","unsupported_game_origin");let p=new URL("/v1/scores","https://api.opengame.gg"),f=new URLSearchParams(h.preview?{board:n,view:e,limit:String(l)}:{board:n,host:u,view:e,limit:String(l)});s&&f.set("offset",String(s)),t.sort!==void 0&&f.set("sort",a),o&&f.set("filter",o),p.search=f.toString();let x=await this.json(p,{headers:{Authorization:`Bearer ${h.token}`},cache:e==="top"?"default":"no-store"},131072,h.generation);if(!x.ok)return x;if(this.context().disposed||h.generation!==this.generation||!this.context().enabled)return Se("unavailable","session_changed");let g=x.value,m=e==="top"?l:e==="me"?1:21;if(!Nt(g)||g.board!==n||g.source!=="game_reported"||g.direction!=="asc"&&g.direction!=="desc"||!!g.preview!==h.preview||!Array.isArray(g.entries)||g.entries.length>m)return Se("unavailable","invalid_response");let d=ir(g.filter,Qt),y=this.shape(g.shape);if(!d||Bh(d)!==o||(g.sort??"score")!==a||(g.offset??0)!==s||y===!1||!(g.total===void 0||g.total===null||Number.isSafeInteger(g.total)&&Number(g.total)>=0))return Se("unavailable","invalid_response");let _=[];for(let w of g.entries){let E=this.entry(w);if(!E)return Se("unavailable","invalid_response");_.push(E)}return e!=="top"&&_.length&&_.filter(w=>w.isMe).length!==1?Se("unavailable","invalid_response"):{ok:!0,value:{entries:_,order:g.direction,preview:h.preview,source:"game_reported",total:typeof g.total=="number"?g.total:null,offset:s,sort:a,filter:d,shape:y}}}async submit(n,e){this.note("score_submit");let{value:t}=e;if(!ls(t))return Se("invalid_score","Use a finite number.");let i=Lh(e.meta,Ph);if(!i.ok)return Se("invalid_meta",i.reason);if(np(i.meta.label,zf))return Se("invalid_meta","meta.label is reserved for imported scores");if(!ir(e.stats,ls))return Se("invalid_run","stats maps column keys to finite numbers.");if(!ir(e.tags,Qt))return Se("invalid_run","tags maps variant keys to value keys.");let s=await this.state(n);if(!s.ok)return s;let r=s.value;if(r.generation!==this.generation||this.context().disposed)return Se("unavailable",this.cancellation);if(r.local){let l=await this.localBoard(n);if(!l.ok)return l;if(l.value.from)return Se("invalid_run",`${n} is a career board, fed by ${l.value.from}; submit runs there.`);let c=up(e.stats,l.value.columns,{clampTolerance:10,statsBytesMax:512});if(!c.ok)return Se("invalid_run",c.reason);let h=kh(e.tags,l.value.variants);if(!h.ok)return Se("invalid_run",h.reason);let u=()=>{if(this.context().disposed||!this.context().local)return Se("unavailable","session_changed");let p=tp(t,{plausible_min:l.value.min,plausible_max:l.value.max},10),f={stored:p.stored,state:$h(p.state,c.state)},x=this.stored(l.value),g=x&&(l.value.order==="asc"?f.stored<x.entry.score:f.stored>x.entry.score),m=!x||f.state!=="rejected"&&(x.state==="rejected"||f.state==="ok"&&x.state!=="ok"||f.state===x.state&&!!g);return m&&this.context().win.localStorage.setItem(this.storageKey(n),JSON.stringify({definition:this.definition(l.value),state:f.state,entry:{player_name:"dev",score:f.stored,stats:c.stats,tags:h.tags,meta:i.meta,created_at:new Date().toISOString(),rank:1}})),{ok:!0,value:{state:f.state,score:f.stored,best:m,preview:!1,ignored:Object.freeze(c.ignored)}}};try{let p=r.win.navigator?.locks;if(!p)return u();let f=new AbortController;this.requests.add(f);let x=setTimeout(()=>f.abort("timeout"),5e3);try{return await p.request(this.storageKey(n),{signal:f.signal},u)}finally{clearTimeout(x),this.requests.delete(f)}}catch{return Se("unavailable","local_storage_unavailable")}}if(!this.host(r))return Se("unavailable","unsupported_game_origin");let a=await this.json(new URL("/v1/scores","https://api.opengame.gg"),{method:"POST",cache:"no-store",headers:{Authorization:`Bearer ${r.token}`,"Content-Type":"application/json"},body:JSON.stringify({board:n,value:t,meta:i.meta,stats:e.stats,tags:e.tags})},131072,r.generation);if(!a.ok)return a;if(this.context().disposed||r.generation!==this.generation||!this.context().enabled)return Se("unavailable","session_changed");let o=a.value;return!Nt(o)||o.ok!==!0||!ls(o.stored)||typeof o.best!="boolean"||o.state!=="ok"&&o.state!=="clamped"&&o.state!=="rejected"||!!o.preview!==r.preview?Se("unavailable","invalid_response"):{ok:!0,value:{score:o.stored,state:o.state,best:o.best,preview:r.preview,ignored:Object.freeze(Array.isArray(o.ignored)?o.ignored.filter(Qt):[])}}}},Yh=Vf,yp=new Set(["identity","leaderboards","analytics","external-links","avatar"]),Vh=Object.freeze({id:null,handle:null,ogNumber:null,signedIn:!1}),Vl=n=>n==="localhost"||n==="127.0.0.1"||n==="[::1]",Fl={guest:Object.freeze({id:"dev-guest",handle:null,ogNumber:null,signedIn:!1}),"signed-in":Object.freeze({id:"dev-account",handle:"dev",ogNumber:1,signedIn:!0,avatar:Object.freeze({seed:1,palette:"sky",look:"circle.classic.white",character:"c4.classic.regular.hoodie.jeans.cape-watch.retro.avatar.avatar.avatar.avatar"})}),"no-handle":Object.freeze({id:"dev-account",handle:null,ogNumber:null,signedIn:!0})};function vp(){let n=crypto.getRandomValues(new Uint8Array(10)),e=Array.from(n,i=>i.toString(16).padStart(2,"0")).join(""),t=Date.now().toString(16).padStart(12,"0");return`${t.slice(0,8)}-${t.slice(8)}-7${e.slice(0,3)}-${(8+(n[9]&3)).toString(16)}${e.slice(3,6)}-${e.slice(6,18)}`}var _p=14;function kl(n,e){if(Yh.includes(n))return!0;try{let t=new URL(n),i=new URL(e);return(t.protocol==="http:"||t.protocol==="https:")&&Vl(t.hostname)&&(i.protocol==="http:"||i.protocol==="https:")&&Vl(i.hostname)&&t.origin===n}catch{return!1}}function sr(n,e){for(let t of n)try{t(e)}catch{}}function ya(n,e,t){n.add(e);try{e(t)}catch{}return()=>{n.delete(e)}}var bp=new Set(["paper","ink","sky","meadow","coral","iris","honey","tide"]);function Mp(n,e){if(!n||typeof n!="object"||Array.isArray(n))return null;let t=n,i=Jf(t.look),s=i&&jf(e),r={seed:Number(t.seed),palette:t.palette,...i?{look:i}:{}};return Object.keys(t).length!==Object.keys(r).length||!Number.isSafeInteger(t.seed)||r.seed<0||!bp.has(r.palette)?null:Object.freeze(s?{...r,character:s}:r)}function Sp(n,e=!1){if(!n||typeof n!="object")return null;let t=n;if(typeof t.id!="string"||!t.id||typeof t.signedIn!="boolean"||!(t.handle===null||typeof t.handle=="string")||!(t.ogNumber===null||Number.isSafeInteger(t.ogNumber)&&Number(t.ogNumber)>0))return null;let i=e&&t.signedIn?Mp(t.avatar,t.character):null;return Object.freeze({id:t.id,handle:t.handle,ogNumber:t.ogNumber,signedIn:t.signedIn,...i?{avatar:i}:{}})}var Gh=!1;function wp(n,e){if(Gh)return;try{let{protocol:i,hostname:s}=n.location;if(i!=="file:"&&!Vl(s)||/jsdom|happy-?dom/i.test(n.navigator?.userAgent??""))return}catch{return}Gh=!0;let t=e==="signed-in";globalThis.console?.info?.(`OpenGame SDK 0.5.1: local mock
Playing as ${t?"@dev, signed in":e==="guest"?"a guest":"an account with no handle yet"}. Add ?og-dev-player=${t?"guest":"signed-in"} to switch.
Scores stay in this browser.`)}var Hh=class{constructor(){pe(this,"win");pe(this,"localMode",!1);pe(this,"sessionToken",null);pe(this,"account","");pe(this,"devPlayer","guest");pe(this,"parentListeners",new Set);pe(this,"boards",new gp(()=>({win:this.win,local:this.localMode,token:this.sessionToken,enabled:this.capabilities.includes("leaderboards"),preview:this.env.preview,disposed:this.disposed}),()=>this.init(),n=>this.feature(n)));pe(this,"parentOrigin",null);pe(this,"initialization",null);pe(this,"settle",null);pe(this,"extendedHandshake",!1);pe(this,"handshakeTimer");pe(this,"initRetry");pe(this,"readyRetry");pe(this,"readyDeadline");pe(this,"batchTimer");pe(this,"readySent",!1);pe(this,"readyReported",!1);pe(this,"readyElapsed",0);pe(this,"inputReported",!1);pe(this,"attentionReported",!1);pe(this,"health");pe(this,"bootedAt",Date.now());pe(this,"sessionGeneration",0);pe(this,"startupOpen",!0);pe(this,"disposed",!1);pe(this,"hostPaused",!1);pe(this,"held",!1);pe(this,"playWaiters",new Set);pe(this,"paused",!1);pe(this,"muted",!1);pe(this,"full",!1);pe(this,"playerValue",Vh);pe(this,"environment",Object.freeze({embedded:!1,connected:!1,preview:!1,sdkVersion:"0.5.1",capabilities:Object.freeze([])}));pe(this,"playerListeners",new Set);pe(this,"muteListeners",new Set);pe(this,"pauseListeners",new Set);pe(this,"fullscreenListeners",new Set);pe(this,"cancelLink",null);pe(this,"achievements",new Hf(()=>({token:this.sessionToken,preview:this.env.preview,disposed:this.disposed,generation:this.sessionGeneration}),n=>this.feature(n)));pe(this,"events",[]);pe(this,"flushing",!1);pe(this,"eventsRecorded",0);pe(this,"eventTimes",[]);pe(this,"player",(()=>{let n=this;return{get id(){return n.playerValue.id},get handle(){return n.playerValue.handle},get ogNumber(){return n.playerValue.ogNumber},get signedIn(){return n.playerValue.signedIn},get avatar(){return n.feature("avatar"),n.playerValue.avatar??null},onChange:e=>ya(this.playerListeners,e,this.playerValue),stats:()=>this.boards.stats(),requestSignIn:()=>(this.feature("sign_in"),this.capabilities.includes("identity")?this.localMode?(this.playerValue.signedIn||this.setLocalPlayer("signed-in"),{ok:!0,value:void 0}):this.send({type:"sign-in"}):{ok:!1,error:"unavailable"})}})());pe(this,"audio",(()=>{let n=this;return{get muted(){return n.muted},onHostMute:e=>(this.feature("mute"),ya(this.muteListeners,e,this.muted))}})());pe(this,"fullscreen",(()=>{let n=this;return{get active(){return n.full},request:()=>(this.feature("fullscreen"),this.send({type:"fullscreen"})),onChange:e=>ya(this.fullscreenListeners,e,this.full)}})());pe(this,"invite",(()=>{let n=this;return{get code(){return n.feature("invite"),n.joinCode},link:e=>(n.feature("invite"),Yf(n.localMode?n.localInvitePage():n.invitePage,e))}})());pe(this,"invitePage",null);pe(this,"joinCode",null);pe(this,"receive",n=>{let e=this.win;if(!e||n.source!==e.parent||!kl(n.origin,e.location.origin)||this.parentOrigin&&n.origin!==this.parentOrigin)return;let t=n.data;if(!(!t||typeof t!="object"||t.og!==1)){for(let i of this.parentListeners)try{i(t)}catch{}if(t.type==="session-pending")(this.settle||!this.initialization)&&!this.extendedHandshake&&(this.extendedHandshake=!0,this.parentOrigin=n.origin,clearInterval(this.initRetry),clearTimeout(this.handshakeTimer),this.handshakeTimer=setTimeout(()=>this.finish(),10500));else if(t.type==="session-request")this.send({type:"ready",phase:"init",sdk:"0.5.1",isolated:e.crossOriginIsolated===!0});else if(t.type==="ready-ack"&&t.phase==="playable")clearInterval(this.readyRetry),clearTimeout(this.readyDeadline);else if(t.type==="session"){if(!(typeof t.token=="string"||t.token===null))return;let i=this.environment.preview||t.preview===!0,s=(Array.isArray(t.capabilities)?[...new Set(t.capabilities.filter(u=>yp.has(u)))]:["leaderboards","analytics"]).filter(u=>!(i&&(u==="identity"||u==="avatar"))),r=Sp(t.player,s.includes("avatar"))??Vh;r.avatar||(s=s.filter(u=>u!=="avatar"));let a=r.id!==null?JSON.stringify(["player",r.id,r.signedIn,t.token!==null,i]):JSON.stringify(["token",t.token,i]);s.includes("external-links")||this.cancelLink?.("unavailable"),(this.localMode||a!==this.account)&&(this.cancelLink?.("session_changed"),this.finishPlayWaiters({ok:!1,error:"session_changed"}),this.boards.cancel("session_changed"));let o=this.sessionToken!==t.token,l=this.account!==a,c=s.includes("analytics")!==this.capabilities.includes("analytics");if((o||l||i!==this.env.preview||c)&&this.sessionGeneration++,l&&(this.attentionReported=!1,this.inputReported=!1),this.account=a,this.sessionToken=t.token,!s.includes("analytics"))this.events=this.events.filter(u=>u.token!==null),this.startupOpen=!1;else if(t.token&&this.startupOpen)for(let u of this.events)u.token===null&&(u.token=t.token);t.token&&(this.startupOpen=!1),(o||l||c)&&this.health?.reset(),this.localMode=!1,this.held=t.held===!0,this.held||this.finishPlayWaiters({ok:!0,value:void 0}),this.parentOrigin=n.origin;let h=null;try{h=new URL(t.page)}catch{}this.invitePage=h?.origin===n.origin&&/^\/g\/[^/]+$/.test(h.pathname)?h.href:null,this.joinCode=zl(t.join),s.includes("leaderboards")||this.boards.cancel("leaderboards_unavailable"),this.environment=Object.freeze({...this.environment,connected:!0,preview:i,capabilities:Object.freeze(s)}),JSON.stringify(r)!==JSON.stringify(this.playerValue)&&(this.playerValue=r,sr(this.playerListeners,r)),this.finish(),this.reportReady()}else t.type==="mute"&&typeof t.muted=="boolean"&&this.muted!==t.muted?(this.muted=t.muted,sr(this.muteListeners,this.muted)):t.type==="activity"&&typeof t.active=="boolean"?(this.hostPaused=!t.active,this.visibility()):t.type==="fullscreen"&&typeof t.active=="boolean"&&this.full!==t.active?(this.full=t.active,sr(this.fullscreenListeners,this.full)):t.type==="play"&&(this.held=!1,this.finishPlayWaiters({ok:!0,value:void 0}),this.hostPaused=!1,this.visibility())}});pe(this,"reportReady",()=>{this.readySent&&!this.readyReported&&(this.localMode||this.sessionToken)&&this.capabilities.includes("analytics")&&this.track("sdk_ready",{duration_ms:this.readyElapsed}).ok&&(this.readyReported=!0),this.reportAttention(),this.features(),this.health?.resume()});pe(this,"hushed",!1);pe(this,"used",new Set);pe(this,"noted",new Set);pe(this,"reportAttention",()=>!this.readySent||!this.sessionToken||this.paused||this.held||!this.capabilities.includes("analytics")?!1:(!this.attentionReported&&this.track("attention_coverage",{result:"sdk_v1"}).ok&&(this.attentionReported=!0),this.attentionReported));pe(this,"firstInput",n=>{!n.isTrusted||this.disposed||this.reportAttention()&&!this.inputReported&&this.track("first_input",{duration_ms:Date.now()-this.bootedAt}).ok&&(this.inputReported=!0)});pe(this,"visibility",()=>{let n=this.hostPaused||this.win?.document.visibilityState==="hidden";n!==this.paused&&(this.paused=n,sr(this.pauseListeners,n)),this.reportAttention(),this.health?.resume()});pe(this,"flush",()=>{if(!this.events.length||this.flushing)return;if(this.localMode){let s=this.events.splice(0);typeof globalThis.console?.debug=="function"&&globalThis.console.debug("[opengame] events",s);return}let n=this.events[0]?.token;if(!n)return;let e=[];for(let{token:s,...r}of this.events){if(s!==n||e.length>=200||new TextEncoder().encode(JSON.stringify({events:[...e,r]})).byteLength>65536)break;e.push(r)}if(!e.length)return;let t=new Set(e.map(s=>s.eventId)),i=s=>{this.disposed||(this.events=this.events.filter(r=>r.token!==n||!s.has(r.eventId)))};this.flushing=!0,(async()=>{try{let s=AbortSignal.timeout(1e4),r=await fetch(new URL("/v1/events","https://api.opengame.gg"),{method:"POST",credentials:"omit",cache:"no-store",redirect:"error",referrerPolicy:"no-referrer",keepalive:!0,signal:s,headers:{Authorization:`Bearer ${n}`,"Content-Type":"application/json"},body:JSON.stringify({events:e})});if(!r.ok){[400,401,403,404,410,413,422].includes(r.status)&&i(t),rr(r);return}if(r.status===202){rr(r);return}let a=await Hl(r,65536,s);if(!a||typeof a!="object"||Array.isArray(a)||a.queued===!0)return;let{accepted:o,refused:l=0,limited:c=0,acceptedIds:h}=a;if(![o,l,c].every(p=>typeof p=="number"&&Number.isSafeInteger(p)&&p>=0&&p<=e.length)||o+l+c>e.length||l>0&&a.limited===void 0||h!==void 0&&(!Array.isArray(h)||h.length!==o||new Set(h).size!==h.length||!h.every(p=>typeof p=="string"&&t.has(p))))return;let u=o+l===e.length&&c===0;(u||h!==void 0)&&i(u?t:new Set(h))}catch{}finally{this.flushing=!1}})()})}onParentMessage(n){return this.parentListeners.add(n),()=>{this.parentListeners.delete(n)}}postToParent(n){return this.send(n)}get env(){return this.environment}get capabilities(){return this.environment.capabilities}onPause(n){return this.feature("pause"),ya(this.pauseListeners,n,this.paused)}openLink(n){if(this.feature("open_link"),this.disposed)return Promise.resolve({ok:!1,error:"disposed"});if(!this.capabilities.includes("external-links")||!this.parentOrigin)return Promise.resolve({ok:!1,error:"unavailable"});let e=$f(n,2048,[this.parentOrigin,this.win?.location.origin??""]);return e?this.win?.navigator.userActivation?.isActive?this.cancelLink?Promise.resolve({ok:!1,error:"busy"}):new Promise(t=>{let{port1:i,port2:s}=new MessageChannel,r=!1,a=c=>{r||(r=!0,clearTimeout(o),i.close(),s.close(),this.cancelLink=null,t(c))},o=setTimeout(()=>a({ok:!1,error:"timeout"}),30500);this.cancelLink=c=>a({ok:!1,error:c}),i.onmessage=c=>{let h=c.data;!h||h.og!==1||h.type!=="open-link"||typeof h.ok!="boolean"||a(h.ok?{ok:!0,value:void 0}:{ok:!1,error:typeof h.error=="string"?h.error:"cancelled"})},i.onmessageerror=()=>a({ok:!1,error:"invalid_response"});let l=this.send({type:"open-link",url:e},[s]);l.ok||a(l)}):Promise.resolve({ok:!1,error:"gesture_required"}):Promise.resolve({ok:!1,error:"invalid_request"})}waitForPlay(n){return this.disposed?Promise.resolve({ok:!1,error:"disposed"}):this.held?new Promise(e=>{let t=s=>{this.playWaiters.delete(t),n?.removeEventListener("abort",i),e(s)},i=()=>t({ok:!1,error:"cancelled"});this.playWaiters.add(t),n?.aborted?i():n?.addEventListener("abort",i,{once:!0})}):Promise.resolve({ok:!0,value:void 0})}finishPlayWaiters(n){for(let e of this.playWaiters)e(n)}leaderboard(n){return this.boards.board(n)}connect(){let n=typeof window>"u"?void 0:window;this.win||this.disposed||!n||n.parent===n||!this.boards.isHostedOrigin(n.location.hostname)||(this.attach(n),this.handshake())}attach(n){let e=!!(n&&n.parent!==n);this.win=n,this.environment=Object.freeze({...this.environment,embedded:e,preview:!!(n&&/^p-[a-z2-7]{52}\./.test(n.location.hostname))}),e&&n.addEventListener("message",this.receive)}handshake(){clearTimeout(this.handshakeTimer),clearInterval(this.initRetry),this.handshakeTimer=setTimeout(()=>this.finish(),4e3);let n=()=>this.send({type:"ready",phase:"init",sdk:"0.5.1",isolated:this.win?.crossOriginIsolated===!0});this.initRetry=setInterval(n,500),n()}init(n={}){if(this.initialization)return this.initialization;if(this.disposed)return Promise.resolve(this.environment);this.boards.configure(n.manifest),n.dev?.player&&Object.hasOwn(Fl,n.dev.player)&&(this.devPlayer=n.dev.player),this.win||this.attach(typeof window>"u"?void 0:window);let e=this.win,t=this.environment.embedded;return this.initialization=new Promise(i=>{this.settle=i}),e?.document.addEventListener("visibilitychange",this.visibility),e?.addEventListener("pointerdown",this.firstInput,!0),e?.addEventListener("keydown",this.firstInput,!0),e&&(this.health=Wf(e,Gf,()=>this.readySent&&(this.localMode||!!this.sessionToken)&&this.capabilities.includes("analytics")&&!this.paused&&!this.held,(i,s)=>this.track(i,s).ok)),this.visibility(),!e||!t?(this.finish(),this.initialization):(e.addEventListener("pagehide",this.flush),this.batchTimer??(this.batchTimer=setInterval(this.flush,1e4)),this.environment.connected?this.finish():this.extendedHandshake?(clearTimeout(this.handshakeTimer),this.handshakeTimer=setTimeout(()=>this.finish(),10500)):this.initRetry===void 0&&this.handshake(),this.initialization)}ready(){if(this.readySent||this.disposed||(this.init(),this.readySent=!0,this.readyElapsed=Date.now()-this.bootedAt,this.reportReady(),!this.win))return;if(this.win.parent===this.win){try{this.win.postMessage({og:1,type:"ready",phase:"playable",sdk:"0.5.1",isolated:this.win.crossOriginIsolated===!0},this.win.location.origin)}catch{}return}let n=()=>this.send({type:"ready",phase:"playable",sdk:"0.5.1",isolated:this.win?.crossOriginIsolated===!0});this.readyRetry=setInterval(n,500),this.readyDeadline=setTimeout(()=>clearInterval(this.readyRetry),4e3),n()}finish(){if(!this.disposed&&this.win&&!this.environment.connected&&!this.boards.isHostedOrigin()&&this.win.__OG_DEV__===1){this.localMode=!0;let n=null;try{n=new URL(this.win.location.href)}catch{}let e=n?.searchParams.get("og-dev-player");e&&Object.hasOwn(Fl,e)&&(this.devPlayer=e),this.joinCode=zl(n?.searchParams.get("join")),this.invitePage=n?.href??null,this.setLocalPlayer(this.devPlayer),wp(this.win,this.devPlayer)}clearTimeout(this.handshakeTimer),clearInterval(this.initRetry),this.initRetry=void 0,this.settle?.(this.environment),this.settle=null}localInvitePage(){if(!this.invitePage)return null;let n=new URL(this.invitePage);return n.searchParams.set("og-dev-player",this.devPlayer==="guest"?"signed-in":"guest"),n.href}setLocalPlayer(n){let e=Fl[n];this.playerValue!==e&&(this.environment=Object.freeze({...this.environment,capabilities:Object.freeze(["identity","leaderboards","analytics"].concat(e.avatar?"avatar":[]))}),this.devPlayer=n,this.playerValue=e,this.account=`local:${e.id}:${e.signedIn}`,sr(this.playerListeners,e))}send(n,e){let t=this.win;if(!t||t.parent===t||this.disposed)return{ok:!1,error:"unavailable"};if(e){if(!this.parentOrigin)return{ok:!1,error:"unavailable"};try{t.parent.postMessage({...n,og:1},this.parentOrigin,e)}catch{return{ok:!1,error:"unavailable"}}return{ok:!0,value:void 0}}let i=this.parentOrigin?[this.parentOrigin]:[...Yh,...kf.filter(s=>kl(s,t.location.origin))];try{let s=new URL(t.document.referrer||t.location.ancestorOrigins?.[0]||"").origin;!this.parentOrigin&&kl(s,t.location.origin)&&(i=[s])}catch{}for(let s of i)try{t.parent.postMessage({...n,og:1},s)}catch{}return{ok:!0,value:void 0}}feature(n){!this.hushed&&(this.used.has(n)||this.used.size<_p)&&(this.used.add(n),this.features())}hush(n){this.hushed=!0;try{n()}finally{this.hushed=!1}}features(){if(!this.localMode){if(this.sessionToken&&!this.capabilities.includes("analytics"))this.used.clear();else if(this.sessionToken&&this.readySent)for(let n of this.used)!this.noted.has(n)&&this.record("sdk_feature",{feature:n},!0).ok&&this.noted.add(n)}}track(n,e={}){return n==="sdk_feature"?{ok:!1,error:"invalid_event"}:this.record(n,e,!1)}record(n,e,t){let i=this.startupOpen&&this.initialization&&!this.sessionToken;if(this.disposed||!this.initialization||!this.localMode&&!i&&(!this.sessionToken||!this.capabilities.includes("analytics")))return{ok:!1,error:"unavailable"};if(typeof n!="string"||!/^[a-z][a-z0-9_]*$/.test(n)||n.length>48)return{ok:!1,error:"invalid_event"};let s=Xh(e,Of);if(n==="attention_coverage"){if(s.result!=="sdk_v1")return{ok:!1,error:"invalid_event"};s={result:"sdk_v1"}}if(n==="sdk_feature"?s={feature:String(e.feature)}:n==="sdk_ready"?s.sdk_version="0.5.1":/^(runtime_|first_input|attention_)/.test(n)||this.feature("track"),n==="runtime_performance"&&(typeof s.fps!="number"||typeof s.sample_rate!="number"))return{ok:!1,error:"invalid_event"};if(new TextEncoder().encode(JSON.stringify({name:n,props:s})).byteLength>1024)return{ok:!1,error:"invalid_event"};let r=Date.now();this.eventTimes=this.eventTimes.filter(u=>u>r-6e4);let a=!(t&&n==="sdk_feature");if(a&&(this.eventTimes.length>=600||this.eventsRecorded>=5e3))return{ok:!1,error:"rate_limited"};let o;try{o=vp()}catch{return{ok:!1,error:"unavailable"}}let l={name:n,props:s,token:this.sessionToken,eventId:o,occurredAt:new Date(r).toISOString()},{token:c,...h}=l;return new TextEncoder().encode(JSON.stringify({events:[h]})).byteLength>65536?{ok:!1,error:"invalid_event"}:(a&&(this.eventTimes.push(r),this.eventsRecorded++),this.events.push(l),this.batchTimer||(this.batchTimer=setInterval(this.flush,1e4)),{ok:!0,value:void 0})}dispose(){this.disposed||(this.cancelLink?.("disposed"),this.finishPlayWaiters({ok:!1,error:"disposed"}),this.flush(),this.events=[],this.disposed=!0,this.sessionGeneration++,this.sessionToken=null,this.boards.cancel("disposed"),this.finish(),clearInterval(this.batchTimer),clearInterval(this.readyRetry),clearTimeout(this.readyDeadline),this.win?.removeEventListener("message",this.receive),this.win?.removeEventListener("pagehide",this.flush),this.win?.removeEventListener("pointerdown",this.firstInput,!0),this.win?.removeEventListener("keydown",this.firstInput,!0),this.health?.stop(),this.win?.document.removeEventListener("visibilitychange",this.visibility),this.playerListeners.clear(),this.muteListeners.clear(),this.pauseListeners.clear(),this.fullscreenListeners.clear(),this.parentListeners.clear())}},Fi=Xf("core"),Gl=Fi&&Object.hasOwn(Fi,"og")&&Object.hasOwn(Fi,"OpenGameClient")&&typeof Fi.OpenGameClient=="function"&&Fi.og instanceof Fi.OpenGameClient?Fi:qf("core",{OpenGameClient:Hh,og:new Hh},!0);if(!("invite"in Gl.og))try{Object.defineProperty(Gl.og,"invite",{value:Object.freeze({code:null,link:()=>null})})}catch{}var{OpenGameClient:Zv,og:ki}=Gl;var Wl={title:"Caper Crew: Who's the Mole?",tagline:"A cartoon museum heist with a secret Mole in your crew.",description:"A kid-friendly 3D heist mystery. Sneak into a cartoon museum with five computer crewmates, do quick mini-game tasks to fill the Heist Meter and dodge robot guards. One crewmate is secretly the Mole, faking tasks, setting off alarms and trapping people in bubble gum. Talk it out, spot the fib and vote, or fill the meter and race to the van. Level up to unlock suits and hats. No violence.",genre:"auto",kind:"game",controls:["keyboard","mouse","gamepad"],players:"single",build:{command:"npm run build",output:"dist"},achievements:[{id:"first_heist",title:"First caper",description:"Finish any heist."},{id:"mole_catcher",title:"Mole catcher",description:"Vote out the Mole."},{id:"getaway",title:"Clean getaway",description:"Fill the Heist Meter and reach the van."},{id:"sharp_eyes",title:"Sharp eyes",description:"Win a heist without a single wrong vote."},{id:"level_five",title:"Detective",description:"Reach level 5."}]};var Vn=[{id:"gallery",name:"Gem Gallery",x:2,z:2,w:14,h:12,floor:[10120432,9067744],accent:16767050},{id:"vault",name:"Vault",x:19,z:2,w:14,h:10,floor:[7311295,6521779],accent:16763194},{id:"dino",name:"Dino Hall",x:36,z:2,w:14,h:12,floor:[15781774,15123068],accent:7330956},{id:"security",name:"Security Room",x:2,z:19,w:10,h:8,floor:[4872838,4346235],accent:4186367},{id:"art",name:"Art Wing",x:40,z:19,w:10,h:11,floor:[16756936,16097980],accent:16740264},{id:"lobby",name:"Lobby",x:18,z:22,w:16,h:12,floor:[16773590,6543046],accent:16747069},{id:"dock",name:"Loading Dock",x:2,z:31,w:14,h:7,floor:[9278371,8752027],accent:16765503}],Ap="Hallway",Ep=[{x:2,z:15,w:48,h:3},{x:8,z:14,w:3,h:1},{x:24,z:12,w:4,h:3},{x:41,z:14,w:3,h:1},{x:5,z:18,w:3,h:1},{x:43,z:18,w:3,h:1},{x:24,z:18,w:4,h:4},{x:5,z:27,w:3,h:4},{x:16,z:32,w:2,h:3}],ql=[{type:"bigGem",x:8,z:7,w:2,h:2},{type:"pedestal",x:4,z:4,w:1,h:1},{type:"pedestal",x:8,z:3,w:1,h:1},{type:"pedestal",x:13,z:4,w:1,h:1},{type:"pedestal",x:4,z:10,w:1,h:1},{type:"pedestal",x:13,z:10,w:1,h:1},{type:"vaultDoor",x:24,z:2,w:4,h:1},{type:"gold",x:20,z:3,w:2,h:2},{type:"gold",x:30,z:3,w:2,h:2},{type:"bags",x:20,z:8,w:1,h:1},{type:"bags",x:31,z:8,w:1,h:1},{type:"dino",x:40,z:4,w:6,h:4},{type:"plant",x:36,z:2,w:1,h:1},{type:"plant",x:49,z:2,w:1,h:1},{type:"plant",x:36,z:13,w:1,h:1},{type:"plant",x:49,z:13,w:1,h:1},{type:"monitors",x:3,z:19,w:6,h:1},{type:"desk",x:4,z:20,w:4,h:1},{type:"panel",x:10,z:19,w:1,h:1},{type:"statue",x:44,z:23,w:2,h:2},{type:"bench",x:41,z:27,w:3,h:1},{type:"easel",x:49,z:21,w:1,h:2},{type:"table",x:25,z:27,w:2,h:2},{type:"blueprint",x:20,z:26,w:2,h:2},{type:"bench",x:19,z:32,w:3,h:1},{type:"bench",x:30,z:32,w:3,h:1},{type:"plant",x:18,z:22,w:1,h:1},{type:"plant",x:33,z:22,w:1,h:1},{type:"plant",x:33,z:33,w:1,h:1},{type:"van",x:3,z:32,w:5,h:3},{type:"crates",x:12,z:32,w:2,h:2},{type:"crates",x:14,z:36,w:1,h:1},{type:"laserBox",x:30,z:15,w:1,h:1}],Tn=[{id:"gem",room:"gallery",x:9,z:10,game:"claw",name:"Grab the giant gem"},{id:"safe",room:"vault",x:26,z:4.2,game:"dial",name:"Crack the vault safe"},{id:"bag",room:"vault",x:22,z:9,game:"claw",name:"Fill the loot bag"},{id:"bones",room:"dino",x:43,z:9.2,game:"simon",name:"Unlock the T-Rex case"},{id:"wires",room:"security",x:6,z:21.6,game:"wires",name:"Cut the camera wires"},{id:"paint",room:"art",x:48,z:22,game:"simon",name:"Swap the painting"},{id:"blueprint",room:"lobby",x:22.8,z:27,game:"wires",name:"Check the blueprint"},{id:"load",room:"dock",x:9.2,z:36.2,game:"claw",name:"Load the getaway van"},{id:"lasers",room:null,x:30.5,z:16.6,game:"dial",name:"Turn off the hall lasers"}],hs=[{x:14.5,z:3},{x:48.5,z:28.5},{x:37,z:8}],mn={x:10.5,z:20.6},nt={x:26,z:28},Et={x:8.8,z:33.4},$l={x:10.5,z:35.5},Oi=(()=>{let n=[];for(let e=0;e<6;e++){let t=e/6*Math.PI*2+.3;n.push({x:nt.x+Math.cos(t)*2.6,z:nt.z+Math.sin(t)*2.6})}return n})(),Jh=[[{x:4,z:16.5},{x:48,z:16.5}],[{x:19.2,z:23.5},{x:32.5,z:23.5},{x:32.5,z:30.5},{x:19.2,z:30.5}]],gi=new Uint8Array(2080),xi=new Uint8Array(2080),us=new Int8Array(2080).fill(-1);function Yl(n,e){for(let t=n.z;t<n.z+n.h;t++)for(let i=n.x;i<n.x+n.w;i++)e(t*52+i)}Vn.forEach((n,e)=>Yl(n,t=>{gi[t]=1,us[t]=e}));Ep.forEach(n=>Yl(n,e=>{gi[e]=1}));xi.set(gi);ql.forEach(n=>Yl(n,e=>{xi[e]=0}));var _a=(n,e)=>Math.floor(e)*52+Math.floor(n);function ba(n,e){return n>=0&&e>=0&&n<52&&e<40}function Cp(n,e){return ba(n,e)&&gi[_a(n,e)]===1}function va(n,e){return ba(n,e)&&xi[_a(n,e)]===1}function jn(n,e){return ba(n,e)?us[_a(n,e)]:-1}function An(n){return n>=0?Vn[n].name:Ap}var hr=.34;function Kn(n,e,t=hr){return va(n-t,e-t)&&va(n+t,e-t)&&va(n-t,e+t)&&va(n+t,e+t)}function Zl(n,e,t){if(e&&Kn(n.x+e,n.z))n.x+=e;else if(e){let i=Math.sign(e)*.02;for(let s=0;s<12&&Kn(n.x+i,n.z);s++)n.x+=i}if(t&&Kn(n.x,n.z+t))n.z+=t;else if(t){let i=Math.sign(t)*.02;for(let s=0;s<12&&Kn(n.x,n.z+i);s++)n.z+=i}}function Qn(n,e,t,i){let s=Math.hypot(t-n,i-e),r=Math.ceil(s/.25);for(let a=1;a<r;a++){let o=a/r;if(!Cp(n+(t-n)*o,e+(i-e)*o))return!1}return!0}var cs=new Int32Array(2080),Xl=new Int32Array(2080);function Rp(n,e,t,i){let s=Math.hypot(t-n,i-e),r=Math.ceil(s/.2);for(let a=1;a<=r;a++){let o=a/r;if(!Kn(n+(t-n)*o,e+(i-e)*o,hr+.04))return!1}return!0}function Zh(n,e){let t=_a(n,e);if(ba(n,e)&&xi[t])return t;for(let i=1;i<4;i++)for(let s=-i;s<=i;s++)for(let r=-i;r<=i;r++){let a=Math.floor(n)+r,o=Math.floor(e)+s;if(a>=0&&o>=0&&a<52&&o<40&&xi[o*52+a])return o*52+a}return-1}function ur(n,e,t,i){let s=Zh(n,e),r=Zh(t,i);if(s<0||r<0)return null;cs.fill(-1),cs[s]=s;let a=0,o=0;for(Xl[o++]=s;a<o;){let f=Xl[a++];if(f===r)break;let x=f%52,g=f/52|0;for(let m=-1;m<=1;m++)for(let d=-1;d<=1;d++){if(!d&&!m)continue;let y=x+d,_=g+m;if(y<0||_<0||y>=52||_>=40)continue;let w=_*52+y;!xi[w]||cs[w]!==-1||d&&m&&(!xi[g*52+y]||!xi[_*52+x])||(cs[w]=f,Xl[o++]=w)}}if(cs[r]===-1)return null;let l=[];for(let f=r;f!==s;f=cs[f])l.push(f);l.reverse();let c=l.map(f=>({x:f%52+.5,z:(f/52|0)+.5}));c[c.length-1]={x:t,z:i};let h=[],u={x:n,z:e},p=0;for(;p<c.length;){let f=c.length-1;for(;f>p&&!Rp(u.x,u.z,c[f].x,c[f].z);)f--;h.push(c[f]),u=c[f],p=f+1}return h}function Kh(n){let e=n>>>0;return()=>{e=e+1831565813>>>0;let t=e;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}}var fs=[{id:"red",name:"Red",hex:16730955},{id:"blue",name:"Blue",hex:4033535},{id:"green",name:"Green",hex:3593835},{id:"yellow",name:"Yellow",hex:16765503},{id:"pink",name:"Pink",hex:16740303},{id:"orange",name:"Orange",hex:16747050},{id:"purple",name:"Purple",hex:10185727},{id:"cyan",name:"Cyan",hex:3135712}],Jl=["beanie","cap","cat","headphones","tophat","propeller"],Ma={beanie:"Beanie",cap:"Cap",cat:"Cat ears",headphones:"Headphones",tophat:"Top hat",propeller:"Propeller"},Pp=[16767416,15843965,13010498,9262372,14724201,16769220],jh=5,Qh=3.7,ds=400,ei=6,Ip=5,Lp=8,Dp=2,Up=12,dr=class{constructor(e={}){this.seed=e.seed??(Date.now()^Math.random()*1e9)>>>0,this.r=Kh(this.seed),this.easy=e.difficulty==="easy",this.t=0,this.meter=0,this.phase="play",this.events=[],this.result=null,this.escape=!1;let t=fs.find(a=>a.id===e.color)||fs[5],i=this.shuffle(fs.filter(a=>a!==t)).slice(0,ei-1),s=this.shuffle(Jl.filter(a=>a!==e.hat)),r=this.shuffle(Pp.slice());this.chars=[],[t,...i].forEach((a,o)=>{let l=Oi[o];this.chars.push({id:o,name:a.name,colorId:a.id,color:a.hex,hat:o===0?e.hat||"beanie":s[(o-1)%s.length],skin:o===0?e.skin??r[0]:r[o%r.length],isPlayer:o===0,mole:!1,status:"active",x:l.x,z:l.z,heading:Math.atan2(nt.x-l.x,nt.z-l.z),moving:!1,working:!1,path:null,pi:0,goal:null,timer:this.r()*1.5,lastTask:null,repath:0})}),this.moleId=1+Math.floor(this.r()*(ei-1)),this.chars[this.moleId].mole=!0,this.playerTasks=this.shuffle(Tn.slice()).slice(0,Ip).map(a=>({id:a.id,done:!1})),this.bodies=[],this.alarm={on:!1,left:0,fixer:-1,fixDelay:0},this.bellCooldown=15,this.playerBubbleT=0,this.moleCd=this.easy?30:20,this.lastSabotage=null,this.footprints=[],this.stats={tasks:0,caught:0,meetings:0,wrongVotes:0},this.roomHist=new Int8Array(ei*ds).fill(-3),this.samples=0,this.sampleT=0,this.sightLog=[],this.vouchT=new Float32Array(ei*ei).fill(-999),this.guards=Jh.map(a=>({x:a[0].x,z:a[0].z,route:a,wi:1,heading:0,state:"patrol",chaseT:0,lostT:0,cool:0,path:null,pi:0,repath:0,alert:0})),this.sample()}shuffle(e){for(let t=e.length-1;t>0;t--){let i=Math.floor(this.r()*(t+1));[e[t],e[i]]=[e[i],e[t]]}return e}emit(e,t={}){this.events.push({type:e,...t})}get player(){return this.chars[0]}get mole(){return this.chars[this.moleId]}activeCrew(){return this.chars.filter(e=>!e.mole&&e.status==="active")}update(e,t={mx:0,mz:0}){if(this.phase==="play"){this.t+=e,this.bellCooldown=Math.max(0,this.bellCooldown-e),this.updatePlayer(e,t);for(let i of this.chars)!i.isPlayer&&i.status==="active"&&this.think(i,e);if(this.updateGuards(e),this.alarm.on&&(this.alarm.left-=e,this.alarm.fixDelay-=e,this.alarm.left<=0)){this.end(!1,"alarm");return}this.escape||(this.moleCd-=e),this.sampleT+=e,this.sampleT>=.5&&(this.sampleT-=.5,this.sample()),this.footprints=this.footprints.filter(i=>this.t-i.t<25);for(let i of this.chars)if(!(i.isPlayer||i.mole||i.status!=="active")){for(let s of this.bodies)if(Math.hypot(s.x-i.x,s.z-i.z)<6&&Qn(i.x,i.z,s.x,s.z)){this.callMeeting("body",i.id,s);return}}if(this.meter>=100&&!this.escape&&(this.escape=!0,this.alarm.on=!1,this.emit("escape")),this.escape){let i=this.player;if(i.status==="active"&&Math.hypot(i.x-Et.x,i.z-Et.z)<2.4){this.end(!0,"escaped");return}}this.checkOutnumbered()}}updatePlayer(e,t){let i=this.player;if(i.status==="bubbled"){this.playerBubbleT-=e,i.moving=!1,this.playerBubbleT<=0&&(i.status="active",this.emit("popped"));return}let s=Math.hypot(t.mx,t.mz);if(s>.05){let r=Math.min(1,s),a=t.mx/s*r*jh,o=t.mz/s*r*jh;Zl(i,a*e,o*e),i.heading=Math.atan2(a,o),i.moving=!0}else i.moving=!1}goTo(e,t,i,s){e.path=ur(e.x,e.z,t,i),e.pi=0,e.goal=s,e.working=!1,e.path||(e.goal=null,e.timer=.5)}follow(e,t,i){if(!e.path)return!0;let s=i*t;for(;s>0&&e.pi<e.path.length;){let r=e.path[e.pi],a=r.x-e.x,o=r.z-e.z,l=Math.hypot(a,o);if(l<=s){this.stepTo(e,r.x,r.z),e.pi++,s-=l;continue}this.stepTo(e,e.x+a/l*s,e.z+o/l*s),e.heading=Math.atan2(a,o),s=0}return e.moving=e.pi<e.path.length,e.moving?!1:(e.path=null,!0)}stepTo(e,t,i){Kn(t,i,hr-.1)||!Kn(e.x,e.z,hr-.1)?(e.x=t,e.z=i):Zl(e,t-e.x,i-e.z)}think(e,t){if(e.mole&&this.moleCd<=0&&!this.escape&&(!e.goal||!e.goal.sneaky)&&this.planSabotage(e),e.mole&&e.goal&&e.goal.type==="bubble")return this.chase(e,t);if(!e.mole&&this.alarm.on&&this.alarm.fixer===e.id&&this.alarm.fixDelay<=0&&(!e.goal||e.goal.type!=="fix")&&this.goTo(e,mn.x,mn.z,{type:"fix"}),this.escape&&!e.mole&&(!e.goal||e.goal.type!=="escape")&&this.goTo(e,Et.x+e.id%3*.9,Et.z+1.4,{type:"escape"}),e.path){this.follow(e,t,Qh)&&this.arrive(e);return}if(e.moving=!1,e.timer-=t,!(e.timer>0)){if(e.working){this.finishWork(e);return}this.chooseNext(e)}}chooseNext(e){if(this.escape)return;if(this.r()<.15){let r=Vn[Math.floor(this.r()*Vn.length)];for(let a=0;a<8;a++){let o=r.x+1+this.r()*(r.w-2),l=r.z+1+this.r()*(r.h-2);if(Kn(o,l)){this.goTo(e,o,l,{type:"wander"});return}}}let t=new Set(this.chars.filter(r=>r!==e&&r.goal&&r.goal.task).map(r=>r.goal.task.id)),i=Tn.filter(r=>r.id!==e.lastTask&&!t.has(r.id)),s=i[Math.floor(this.r()*i.length)]||Tn[0];this.goTo(e,s.x,s.z,{type:"task",task:s})}arrive(e){let t=e.goal;if(e.moving=!1,!t){e.timer=.4;return}if(t.type==="task"){e.working=!0,e.timer=5+this.r()*3,e.heading=Math.atan2(0,-1);return}if(t.type==="fix"){if(this.alarm.on){e.working=!0,e.timer=2.5;return}e.goal=null,e.timer=.3;return}if(t.type==="alarm"){this.startAlarm(e),e.goal=null,e.timer=.6;return}if(t.type==="swipe"){this.trySwipe(e),e.goal=null,e.timer=.6;return}if(t.type==="escape"){e.timer=99;return}e.goal=null,e.timer=.4+this.r()*1.2}finishWork(e){let t=e.goal;if(e.working=!1,t&&t.type==="fix")this.alarm.on&&(this.alarm.on=!1,this.emit("fixed",{who:e.id}));else if(t&&t.type==="task"&&(e.lastTask=t.task.id,!e.mole)){this.addMeter(Dp),this.emit("task",{who:e.id,x:e.x,z:e.z});for(let i of this.chars)i===e||i.mole||i.status!=="active"||i.isPlayer||Math.hypot(i.x-e.x,i.z-e.z)<9&&Qn(i.x,i.z,e.x,e.z)&&(this.vouchT[i.id*ei+e.id]=this.t)}e.goal=null,e.timer=.4+this.r()*1}addMeter(e){this.meter=Math.min(100,this.meter+e)}isolated(e){for(let t of this.chars)if(!(t===e||t.mole||t.status!=="active")&&Math.hypot(t.x-e.x,t.z-e.z)<10&&Qn(t.x,t.z,e.x,e.z))return!1;return!0}playerWatching(e){let t=this.player;return t.status==="active"&&Math.hypot(t.x-e.x,t.z-e.z)<13&&Qn(t.x,t.z,e.x,e.z)}planSabotage(e){let t=[],i=this.t>60&&this.r()<(this.easy?.2:.4),s=this.chars.filter(o=>!o.mole&&o.status==="active"&&(!o.isPlayer||i)&&this.isolated(o));if(s.length&&t.push(["bubble",.55]),this.alarm.on||t.push(["alarm",.28]),this.meter>=15&&t.push(["swipe",.2]),!t.length){this.moleCd=4;return}let r=this.r()*t.reduce((o,l)=>o+l[1],0),a=t[0][0];for(let[o,l]of t)if((r-=l)<=0){a=o;break}if(e.working=!1,a==="bubble"){let o=s[0],l=1e9;for(let c of s){let h=Math.hypot(c.x-e.x,c.z-e.z);h<l&&(l=h,o=c)}e.goal={type:"bubble",sneaky:!0,target:o.id,give:14},e.path=null,e.repath=0}else if(a==="alarm"){let o=hs[0],l=1e9;for(let c of hs){let h=Math.hypot(c.x-e.x,c.z-e.z);h<l&&(l=h,o=c)}this.goTo(e,o.x,o.z,{type:"alarm",sneaky:!0})}else this.goTo(e,Et.x+.5,Et.z+1.6,{type:"swipe",sneaky:!0});e.goal||(this.moleCd=4)}chase(e,t){let i=e.goal,s=this.chars[i.target];i.give-=t;let r=o=>{e.goal=null,e.path=null,e.timer=.3,this.moleCd=o};if(s.status!=="active"||i.give<=0||this.escape)return r(6);e.repath-=t;let a=!s.isPlayer&&this.playerWatching(e)&&!(this.easy&&this.r()<.3);if(!this.isolated(s)||a)return r(5);if((e.repath<=0||!e.path)&&(e.repath=.6,e.path=ur(e.x,e.z,s.x,s.z),e.pi=0,!e.path))return r(4);this.follow(e,t,Qh*1.12),e.path||(e.path=null),Math.hypot(s.x-e.x,s.z-e.z)<1.3&&(this.bubble(s,e),e.goal=null,e.path=null,e.timer=.5,this.moleCd=this.easy?48+this.r()*10:30+this.r()*10)}bubble(e,t){let i=jn(e.x,e.z);if(this.lastSabotage={type:"bubble",room:i,t:this.t,x:e.x,z:e.z,by:t.id,victim:e.id},e.isPlayer){e.status="bubbled",e.moving=!1,this.playerBubbleT=8,this.emit("playerBubbled",{by:t.id});return}e.status="bubbled",e.moving=!1,e.path=null,e.goal=null,e.working=!1,this.bodies.push({id:e.id,x:e.x,z:e.z,t:this.t}),this.emit("bubble",{who:e.id}),this.checkOutnumbered()}startAlarm(e){if(this.alarm.on||this.escape){this.moleCd=6;return}let t=jn(e.x,e.z);this.lastSabotage={type:"alarm",room:t,t:this.t,x:e.x,z:e.z,by:e.id};let i=this.chars.filter(a=>!a.isPlayer&&!a.mole&&a.status==="active"),s=-1,r=1e9;for(let a of i){let o=Math.hypot(a.x-mn.x,a.z-mn.z);o<r&&(r=o,s=a.id)}this.alarm={on:!0,left:this.easy?70:50,fixer:s,fixDelay:this.easy?18:22},this.emit("alarm",{room:t}),this.moleCd=this.easy?50+this.r()*10:32+this.r()*10}trySwipe(e){for(let i of this.chars)if(!(i.mole||i.status!=="active")&&Math.hypot(i.x-e.x,i.z-e.z)<10&&Qn(i.x,i.z,e.x,e.z)){this.moleCd=6;return}let t=jn(e.x,e.z);this.lastSabotage={type:"swipe",room:t,t:this.t,x:e.x,z:e.z,by:e.id},this.meter=Math.max(0,this.meter-Up),this.emit("swipe",{room:t}),e.trailUntil=this.t+14,this.moleCd=this.easy?45+this.r()*10:30+this.r()*10}updateGuards(e){let t=this.player,i=t.status==="active"&&this.phase==="play"&&Math.hypot(t.x-nt.x,t.z-nt.z)>2.9;for(let s of this.guards){s.cool=Math.max(0,s.cool-e),s.alert=Math.max(0,s.alert-e);let r=this.alarm.on?8:this.easy?5.2:6.5,a=t.x-s.x,o=t.z-s.z,l=Math.hypot(a,o),c=!1;if(i&&s.cool<=0&&l<r){let u=Math.atan2(a,o)-s.heading;c=(Math.abs(Math.atan2(Math.sin(u),Math.cos(u)))<.75||l<1.6)&&Qn(s.x,s.z,t.x,t.z)}s.state==="patrol"&&c&&(s.state="chase",s.chaseT=0,s.lostT=0,s.alert=1.2,this.emit("spotted"));let h=s.state==="chase"?this.alarm.on?4.9:this.easy?3.9:4.4:2.1;if(s.state==="chase"&&(s.chaseT+=e,s.lostT=c||l<r&&Qn(s.x,s.z,t.x,t.z)?0:s.lostT+e,s.lostT>1.2||s.chaseT>5.5||!i?(s.state="return",s.path=null):(s.repath-=e,(s.repath<=0||!s.path)&&(s.repath=.4,s.path=ur(s.x,s.z,t.x,t.z),s.pi=0),this.follow(s,e,h),l<.85&&(t.x=$l.x,t.z=$l.z,this.stats.caught++,this.emit("caught"),s.state="return",s.path=null,s.cool=3))),s.state==="return"){if(!s.path){let u=s.route[s.wi];s.path=ur(s.x,s.z,u.x,u.z),s.pi=0,s.path||(s.x=u.x,s.z=u.z,s.state="patrol")}s.path&&this.follow(s,e,2.6)&&(s.state="patrol")}if(s.state==="patrol"){let u=s.route[s.wi],p=u.x-s.x,f=u.z-s.z,x=Math.hypot(p,f),g=h*e;if(x<=g)s.x=u.x,s.z=u.z,s.wi=(s.wi+1)%s.route.length;else{s.x+=p/x*g,s.z+=f/x*g;let m=Math.atan2(p,f),d=Math.atan2(Math.sin(m-s.heading),Math.cos(m-s.heading));s.heading+=d*Math.min(1,e*5)}}}}sample(){let e=this.samples++;for(let i of this.chars)this.roomHist[i.id*ds+e%ds]=i.status==="active"?jn(i.x,i.z):-3;this.moleId>=0&&this.mole.trailUntil>this.t&&this.mole.status==="active"&&this.footprints.push({x:this.mole.x,z:this.mole.z,t:this.t});let t=this.easy?11:9;for(let i of this.chars)if(!(i.isPlayer||i.mole||i.status!=="active"))for(let s of this.chars)s===i||s.status!=="active"||Math.hypot(s.x-i.x,s.z-i.z)<t&&Qn(i.x,i.z,s.x,s.z)&&this.sightLog.push({t:this.t,obs:i.id,other:s.id,room:jn(s.x,s.z)});this.sightLog.length>4e3&&(this.sightLog=this.sightLog.filter(i=>this.t-i.t<90))}roomAt(e,t){let i=Math.round(t/.5);return i=Math.min(i,this.samples-1),this.samples-i>ds||i<0?-3:this.roomHist[e*ds+i%ds]}nearby(){let e=this.player;if(this.phase!=="play")return null;let t=i=>Math.hypot(i.x-e.x,i.z-e.z);if(e.status==="active"){for(let i of this.bodies)if(t(i)<2.6)return{kind:"report",body:i};if(this.alarm.on&&t(mn)<2)return{kind:"fix"}}if(e.status==="active"){for(let i of this.playerTasks){if(i.done)continue;let s=Tn.find(r=>r.id===i.id);if(t(s)<1.7)return{kind:"task",task:s}}if(t(nt)<2.9)return{kind:"bell",ready:this.bellCooldown<=0&&!this.escape}}return null}completePlayerTask(e){let t=this.playerTasks.find(i=>i.id===e);return!t||t.done||this.phase!=="play"?!1:(t.done=!0,this.stats.tasks++,this.addMeter(Lp),this.emit("task",{who:0,x:this.player.x,z:this.player.z,mine:!0}),this.playerTasks.every(i=>i.done)&&this.emit("allTasks"),!0)}fixAlarm(){return this.alarm.on?(this.alarm.on=!1,this.emit("fixed",{who:0}),!0):!1}ringBell(){return this.bellCooldown>0||this.phase!=="play"||this.escape?!1:(this.callMeeting("bell",0,null),!0)}report(e){this.phase==="play"&&this.callMeeting("body",0,e)}callMeeting(e,t,i){this.phase="meeting",this.stats.meetings++;for(let s of this.chars)s.path=null,s.goal=null,s.working=!1,s.moving=!1;this.meeting=this.buildMeeting(e,t,i),this.emit("meeting",{reason:e})}buildMeeting(e,t,i){let s=this.lastSabotage&&this.t-this.lastSabotage.t<100?this.lastSabotage:null,r=s?s.t:this.t,a=s?s.room:-9,o=[],l=x=>x===0?"You":this.chars[x].name;if(e==="body"){let x=this.chars[i.id];o.push({who:t,text:`I found ${x.name} stuck in a bubble in the ${An(jn(i.x,i.z))}!`})}else o.push({who:0,text:"I rang the Huddle Bell! Let's talk."});if(s&&e!=="body"){let x={alarm:"Someone set off the alarm",swipe:"Someone swiped loot from the van",bubble:"Someone got bubbled"}[s.type];o.push({who:-1,text:`${x} in the ${An(s.room)}.`})}let c=this.chars.filter(x=>!x.isPlayer&&x.status==="active"),h={};for(let x of c){let g=this.roomAt(x.id,r);x.mole&&(g=this.moleClaim(x,r,a)),h[x.id]=g}for(let x of c)h[x.id]!==-3&&o.push({who:x.id,text:h[x.id]===-1?"I was in the Hallway.":`I was in the ${An(h[x.id])}.`,claim:h[x.id]});let u={contra:{},near:{},vouch:{}};for(let x of c){if(x.mole)continue;let g=this.roomAt(x.id,r);for(let m of c)m===x||h[m.id]!==g||g===-3||this.roomAt(m.id,r)!==g&&(o.push({who:x.id,text:`Wait! I was in the ${An(g)} and ${m.name} wasn't there!`}),u.contra[m.id]=(u.contra[m.id]||0)+1)}if(s){let x=new Set;for(let g of this.sightLog){if(g.t<r-10||g.t>r+1||g.room!==a)continue;let m=this.chars[g.obs];if(m.status!=="active"||m.mole||g.other===g.obs||this.chars[g.other].status==="bubbled"&&g.other===(s.victim??-1))continue;let d=g.obs+":"+g.other;x.has(d)||(x.add(d),o.push({who:g.obs,text:`I saw ${l(g.other)} near the ${An(a)} right before.`}),u.near[g.other]=(u.near[g.other]||0)+1)}}for(let x of c)if(!x.mole)for(let g of c)g===x||this.t-this.vouchT[x.id*ei+g.id]>70||(o.push({who:x.id,text:`${g.name} is clean. I saw them finish a task!`}),u.vouch[g.id]=(u.vouch[g.id]||0)+1);let p=this.mole;if(p.status==="active"&&this.r()<(this.easy?.5:.7)){let x=c.filter(g=>!g.mole);if(x.length){let g=x[Math.floor(this.r()*x.length)];o.push({who:p.id,text:`${g.name} has been acting kinda sneaky...`,accuse:g.id})}}let f=s?An(a):null;return{reason:e,caller:t,body:i,lines:o,claims:h,clues:u,roomText:f,victim:i?i.id:-1}}moleClaim(e,t,i){let s=this.roomAt(e.id,t),r=[-1,...Vn.map((c,h)=>h)].filter(c=>c!==s&&c!==i);if(this.easy)return r[Math.floor(this.r()*r.length)];let a=new Set(this.chars.filter(c=>!c.mole&&c.status==="active"&&!c.isPlayer).map(c=>this.roomAt(c.id,t))),o=r.filter(c=>!a.has(c)),l=o.length&&this.r()<.8?o:r;return l[Math.floor(this.r()*l.length)]}suspicion(e){let t=this.meeting.clues;return(t.contra[e]||0)*4+(t.near[e]||0)*1-(t.vouch[e]||0)*3}vote(e){if(this.phase!=="meeting")return null;let t=new Array(ei).fill(0),i={},s=0,r=(f,x)=>{i[f]=x,x<0?s++:t[x]++};this.player.status!=="home"&&r(0,this.player.status==="active"||this.player.status==="bubbled"?e:-1);let a=this.chars.filter(f=>f.status==="active"||f.isPlayer&&f.status==="bubbled");for(let f of this.chars){if(f.isPlayer||f.status!=="active")continue;let x=a.filter(d=>d!==f&&!d.isPlayer),g=-1,m=-99;for(let d of x){let y=this.suspicion(d.id);y>m&&(m=y,g=d.id)}if(f.mole){let d=x.filter(y=>!y.mole);e>0&&e!==f.id&&this.r()<.6?r(f.id,e):d.length&&this.r()<.5?r(f.id,d[Math.floor(this.r()*d.length)].id):r(f.id,-1);continue}m>=3?r(f.id,g):e>0&&e!==f.id&&this.t-this.vouchT[f.id*ei+e]>70&&this.suspicion(e)>-3&&this.r()<(this.easy?.85:.65)?r(f.id,e):r(f.id,-1)}let o=-1,l=0,c=!1;t.forEach((f,x)=>{f>l?(l=f,o=x,c=!1):f===l&&f>0&&(c=!0)});let h=o>=0&&!c&&l>s?o:-1,u=h>=0&&this.chars[h].mole;h>=0&&(this.chars[h].status="home",u||this.stats.wrongVotes++);let p={votes:t,skip:s,who:i,ejected:h,wasMole:u};return this.lastVote=p,p}endMeeting(){if(this.phase!=="meeting")return;for(let t of this.bodies)this.chars[t.id].status="home";if(this.bodies=[],this.meeting=null,this.lastVote&&this.lastVote.wasMole){this.end(!0,"caught");return}this.phase="play",this.alarm={on:!1,left:0,fixer:-1,fixDelay:0};let e=0;for(let t of this.chars){if(t.status==="bubbled"&&t.isPlayer&&(t.status="active",this.playerBubbleT=0),t.status!=="active")continue;let i=Oi[e++%Oi.length];t.x=i.x,t.z=i.z,t.path=null,t.goal=null,t.timer=.5+this.r()*1.5,t.moving=!1,t.heading=Math.atan2(nt.x-i.x,nt.z-i.z),t.trailUntil=0}this.footprints=[],this.lastSabotage=null,this.moleCd=this.easy?34:22,this.bellCooldown=30;for(let t of this.guards)t.state="return",t.path=null,t.cool=2;this.checkOutnumbered()}checkOutnumbered(){if(this.phase==="over")return;let e=this.chars.filter(t=>!t.mole&&(t.status==="active"||t.isPlayer&&t.status==="bubbled"));this.mole.status==="active"&&e.length<=2&&this.end(!1,"outnumbered")}end(e,t){this.phase!=="over"&&(this.phase="over",this.result={crewWins:e,kind:t,mole:this.moleId,moleName:this.mole.name,time:this.t,stats:{...this.stats},meter:this.meter},this.emit("over",this.result))}takeEvents(){let e=this.events;return this.events=[],e}};var Lu=0,Ic=1,Du=2;var Qr=1,Uu=2,$n=3,li=0,kt=1,un=2,Yn=0,Wi=1,Ci=2,Lc=3,Dc=4,Nu=5,wi=100,Fu=101,ku=102,Ou=103,Bu=104,zu=200,Vu=201,Gu=202,Hu=203,Za=204,Ja=205,Wu=206,Xu=207,qu=208,$u=209,Yu=210,Zu=211,Ju=212,Ku=213,ju=214,_o=0,bo=1,Mo=2,Xi=3,So=4,wo=5,To=6,Ao=7,Eo=0,Qu=1,ed=2,Nn=0,td=1,nd=2,id=3,sd=4,rd=5,ad=6,od=7,Mc="attached",ld="detached",Uc=300,ji=301,Qi=302,Co=303,Ro=304,ea=306,Ka=1e3,Hn=1001,ja=1002,zt=1003,cd=1004;var ta=1005;var on=1006,Po=1007;var Ri=1008;var Fn=1009,Nc=1010,Fc=1011,Xs=1012,Io=1013,Pi=1014,bn=1015,es=1016,Lo=1017,Do=1018,qs=1020,kc=35902,Oc=35899,Bc=1021,zc=1022,dn=1023,Ls=1026,$s=1027,ts=1028,Uo=1029,No=1030,Fo=1031;var ko=1033,na=33776,ia=33777,sa=33778,ra=33779,Oo=35840,Bo=35841,zo=35842,Vo=35843,Go=36196,Ho=37492,Wo=37496,Xo=37808,qo=37809,$o=37810,Yo=37811,Zo=37812,Jo=37813,Ko=37814,jo=37815,Qo=37816,el=37817,tl=37818,nl=37819,il=37820,sl=37821,rl=36492,al=36494,ol=36495,ll=36283,cl=36284,hl=36285,ul=36286;var wr=2300,Qa=2301,Ya=2302,Sc=2400,wc=2401,Tc=2402;var hd=3200,ud=3201;var dl=0,dd=1,di="",Wt="srgb",qi="srgb-linear",Tr="linear",lt="srgb";var Hi=7680;var Ac=519,fd=512,pd=513,md=514,Vc=515,xd=516,gd=517,yd=518,vd=519,eo=35044;var Gc="300 es",In=2e3,Ar=2001;function Hc(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function Er(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function _d(){let n=Er("canvas");return n.style.display="block",n}var eu={},Ds=null;function Cr(...n){let e="THREE."+n.shift();Ds?Ds("log",e,...n):console.log(e,...n)}function Fe(...n){let e="THREE."+n.shift();Ds?Ds("warn",e,...n):console.warn(e,...n)}function qe(...n){let e="THREE."+n.shift();Ds?Ds("error",e,...n):console.error(e,...n)}function Us(...n){let e=n.join(" ");e in eu||(eu[e]=!0,Fe(...n))}function bd(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var ci=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},Gt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],tu=1234567,Mr=Math.PI/180,Ns=180/Math.PI;function Xn(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Gt[n&255]+Gt[n>>8&255]+Gt[n>>16&255]+Gt[n>>24&255]+"-"+Gt[e&255]+Gt[e>>8&255]+"-"+Gt[e>>16&15|64]+Gt[e>>24&255]+"-"+Gt[t&63|128]+Gt[t>>8&255]+"-"+Gt[t>>16&255]+Gt[t>>24&255]+Gt[i&255]+Gt[i>>8&255]+Gt[i>>16&255]+Gt[i>>24&255]).toLowerCase()}function et(n,e,t){return Math.max(e,Math.min(t,n))}function Wc(n,e){return(n%e+e)%e}function Np(n,e,t,i,s){return i+(n-e)*(s-i)/(t-e)}function Fp(n,e,t){return n!==e?(t-n)/(e-n):0}function Sr(n,e,t){return(1-t)*n+t*e}function kp(n,e,t,i){return Sr(n,e,1-Math.exp(-t*i))}function Op(n,e=1){return e-Math.abs(Wc(n,e*2)-e)}function Bp(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function zp(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function Vp(n,e){return n+Math.floor(Math.random()*(e-n+1))}function Gp(n,e){return n+Math.random()*(e-n)}function Hp(n){return n*(.5-Math.random())}function Wp(n){n!==void 0&&(tu=n);let e=tu+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Xp(n){return n*Mr}function qp(n){return n*Ns}function $p(n){return(n&n-1)===0&&n!==0}function Yp(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function Zp(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function Jp(n,e,t,i,s){let r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+i)/2),h=a((e+i)/2),u=r((e-i)/2),p=a((e-i)/2),f=r((i-e)/2),x=a((i-e)/2);switch(s){case"XYX":n.set(o*h,l*u,l*p,o*c);break;case"YZY":n.set(l*p,o*h,l*u,o*c);break;case"ZXZ":n.set(l*u,l*p,o*h,o*c);break;case"XZX":n.set(o*h,l*x,l*f,o*c);break;case"YXY":n.set(l*f,o*h,l*x,o*c);break;case"ZYZ":n.set(l*x,l*f,o*h,o*c);break;default:Fe("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Pn(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function ot(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var Xc={DEG2RAD:Mr,RAD2DEG:Ns,generateUUID:Xn,clamp:et,euclideanModulo:Wc,mapLinear:Np,inverseLerp:Fp,lerp:Sr,damp:kp,pingpong:Op,smoothstep:Bp,smootherstep:zp,randInt:Vp,randFloat:Gp,randFloatSpread:Hp,seededRandom:Wp,degToRad:Xp,radToDeg:qp,isPowerOfTwo:$p,ceilPowerOfTwo:Yp,floorPowerOfTwo:Zp,setQuaternionFromProperEuler:Jp,normalize:ot,denormalize:Pn},ze=class n{constructor(e=0,t=0){n.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=et(this.x,e.x,t.x),this.y=et(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=et(this.x,e,t),this.y=et(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(et(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(et(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},gn=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,o){let l=i[s+0],c=i[s+1],h=i[s+2],u=i[s+3],p=r[a+0],f=r[a+1],x=r[a+2],g=r[a+3];if(o<=0){e[t+0]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u;return}if(o>=1){e[t+0]=p,e[t+1]=f,e[t+2]=x,e[t+3]=g;return}if(u!==g||l!==p||c!==f||h!==x){let m=l*p+c*f+h*x+u*g;m<0&&(p=-p,f=-f,x=-x,g=-g,m=-m);let d=1-o;if(m<.9995){let y=Math.acos(m),_=Math.sin(y);d=Math.sin(d*y)/_,o=Math.sin(o*y)/_,l=l*d+p*o,c=c*d+f*o,h=h*d+x*o,u=u*d+g*o}else{l=l*d+p*o,c=c*d+f*o,h=h*d+x*o,u=u*d+g*o;let y=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=y,c*=y,h*=y,u*=y}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,i,s,r,a){let o=i[s],l=i[s+1],c=i[s+2],h=i[s+3],u=r[a],p=r[a+1],f=r[a+2],x=r[a+3];return e[t]=o*x+h*u+l*f-c*p,e[t+1]=l*x+h*p+c*u-o*f,e[t+2]=c*x+h*f+o*p-l*u,e[t+3]=h*x-o*u-l*p-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(s/2),u=o(r/2),p=l(i/2),f=l(s/2),x=l(r/2);switch(a){case"XYZ":this._x=p*h*u+c*f*x,this._y=c*f*u-p*h*x,this._z=c*h*x+p*f*u,this._w=c*h*u-p*f*x;break;case"YXZ":this._x=p*h*u+c*f*x,this._y=c*f*u-p*h*x,this._z=c*h*x-p*f*u,this._w=c*h*u+p*f*x;break;case"ZXY":this._x=p*h*u-c*f*x,this._y=c*f*u+p*h*x,this._z=c*h*x+p*f*u,this._w=c*h*u-p*f*x;break;case"ZYX":this._x=p*h*u-c*f*x,this._y=c*f*u+p*h*x,this._z=c*h*x-p*f*u,this._w=c*h*u+p*f*x;break;case"YZX":this._x=p*h*u+c*f*x,this._y=c*f*u+p*h*x,this._z=c*h*x-p*f*u,this._w=c*h*u-p*f*x;break;case"XZY":this._x=p*h*u-c*f*x,this._y=c*f*u-p*h*x,this._z=c*h*x+p*f*u,this._w=c*h*u+p*f*x;break;default:Fe("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],u=t[10],p=i+o+u;if(p>0){let f=.5/Math.sqrt(p+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-s)*f}else if(i>o&&i>u){let f=2*Math.sqrt(1+i-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+c)/f}else if(o>u){let f=2*Math.sqrt(1+o-i-u);this._w=(r-c)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-i-o);this._w=(a-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(et(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=i*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-i*c,this._z=r*h+a*c+i*l-s*o,this._w=a*h-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t<=0)return this;if(t>=1)return this.copy(e);let i=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},D=class n{constructor(e=0,t=0,i=0){n.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(nu.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(nu.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*i),h=2*(o*t-r*s),u=2*(r*i-a*t);return this.x=t+l*c+a*u-o*h,this.y=i+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=et(this.x,e.x,t.x),this.y=et(this.y,e.y,t.y),this.z=et(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=et(this.x,e,t),this.y=et(this.y,e,t),this.z=et(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(et(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Kl.copy(this).projectOnVector(e),this.sub(Kl)}reflect(e){return this.sub(Kl.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(et(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Kl=new D,nu=new gn,We=class n{constructor(e,t,i,s,r,a,o,l,c){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c)}set(e,t,i,s,r,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],u=i[7],p=i[2],f=i[5],x=i[8],g=s[0],m=s[3],d=s[6],y=s[1],_=s[4],w=s[7],E=s[2],T=s[5],C=s[8];return r[0]=a*g+o*y+l*E,r[3]=a*m+o*_+l*T,r[6]=a*d+o*w+l*C,r[1]=c*g+h*y+u*E,r[4]=c*m+h*_+u*T,r[7]=c*d+h*w+u*C,r[2]=p*g+f*y+x*E,r[5]=p*m+f*_+x*T,r[8]=p*d+f*w+x*C,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-i*r*h+i*o*l+s*r*c-s*a*l}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,p=o*l-h*r,f=c*r-a*l,x=t*u+i*p+s*f;if(x===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/x;return e[0]=u*g,e[1]=(s*c-h*i)*g,e[2]=(o*i-s*a)*g,e[3]=p*g,e[4]=(h*t-s*l)*g,e[5]=(s*r-o*t)*g,e[6]=f*g,e[7]=(i*l-c*t)*g,e[8]=(a*t-i*r)*g,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(jl.makeScale(e,t)),this}rotate(e){return this.premultiply(jl.makeRotation(-e)),this}translate(e,t){return this.premultiply(jl.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},jl=new We,iu=new We().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),su=new We().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Kp(){let n={enabled:!0,workingColorSpace:qi,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===lt&&(s.r=oi(s.r),s.g=oi(s.g),s.b=oi(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===lt&&(s.r=Is(s.r),s.g=Is(s.g),s.b=Is(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===di?Tr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Us("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Us("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[qi]:{primaries:e,whitePoint:i,transfer:Tr,toXYZ:iu,fromXYZ:su,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Wt},outputColorSpaceConfig:{drawingBufferColorSpace:Wt}},[Wt]:{primaries:e,whitePoint:i,transfer:lt,toXYZ:iu,fromXYZ:su,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Wt}}}),n}var it=Kp();function oi(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Is(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var ps,to=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{ps===void 0&&(ps=Er("canvas")),ps.width=e.width,ps.height=e.height;let s=ps.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=ps}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Er("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=oi(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(oi(t[i]/255)*255):t[i]=oi(t[i]);return{data:t,width:e.width,height:e.height}}else return Fe("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},jp=0,Fs=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:jp++}),this.uuid=Xn(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Ql(s[a].image)):r.push(Ql(s[a]))}else r=Ql(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function Ql(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?to.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Fe("Texture: Unable to serialize Texture."),{})}var Qp=0,ec=new D,Zt=class n extends ci{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=Hn,s=Hn,r=on,a=Ri,o=dn,l=Fn,c=n.DEFAULT_ANISOTROPY,h=di){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Qp++}),this.uuid=Xn(),this.name="",this.source=new Fs(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ze(0,0),this.repeat=new ze(1,1),this.center=new ze(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new We,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(ec).x}get height(){return this.source.getSize(ec).y}get depth(){return this.source.getSize(ec).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){Fe(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Fe(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Uc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ka:e.x=e.x-Math.floor(e.x);break;case Hn:e.x=e.x<0?0:1;break;case ja:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ka:e.y=e.y-Math.floor(e.y);break;case Hn:e.y=e.y<0?0:1;break;case ja:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Zt.DEFAULT_IMAGE=null;Zt.DEFAULT_MAPPING=Uc;Zt.DEFAULT_ANISOTROPY=1;var gt=class n{constructor(e=0,t=0,i=0,s=1){n.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,l=e.elements,c=l[0],h=l[4],u=l[8],p=l[1],f=l[5],x=l[9],g=l[2],m=l[6],d=l[10];if(Math.abs(h-p)<.01&&Math.abs(u-g)<.01&&Math.abs(x-m)<.01){if(Math.abs(h+p)<.1&&Math.abs(u+g)<.1&&Math.abs(x+m)<.1&&Math.abs(c+f+d-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let _=(c+1)/2,w=(f+1)/2,E=(d+1)/2,T=(h+p)/4,C=(u+g)/4,L=(x+m)/4;return _>w&&_>E?_<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(_),s=T/i,r=C/i):w>E?w<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(w),i=T/s,r=L/s):E<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),i=C/r,s=L/r),this.set(i,s,r,t),this}let y=Math.sqrt((m-x)*(m-x)+(u-g)*(u-g)+(p-h)*(p-h));return Math.abs(y)<.001&&(y=1),this.x=(m-x)/y,this.y=(u-g)/y,this.z=(p-h)/y,this.w=Math.acos((c+f+d-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=et(this.x,e.x,t.x),this.y=et(this.y,e.y,t.y),this.z=et(this.z,e.z,t.z),this.w=et(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=et(this.x,e,t),this.y=et(this.y,e,t),this.z=et(this.z,e,t),this.w=et(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(et(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},no=class extends ci{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:on,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new gt(0,0,e,t),this.scissorTest=!1,this.viewport=new gt(0,0,e,t);let s={width:e,height:t,depth:i.depth},r=new Zt(s);this.textures=[];let a=i.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview}_setTextureOptions(e={}){let t={minFilter:on,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Fs(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},qn=class extends no{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},Rr=class extends Zt{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=zt,this.minFilter=zt,this.wrapR=Hn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var io=class extends Zt{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=zt,this.minFilter=zt,this.wrapR=Hn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ln=class{constructor(e=new D(1/0,1/0,1/0),t=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(En.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(En.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=En.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,En):En.fromBufferAttribute(r,a),En.applyMatrix4(e.matrixWorld),this.expandByPoint(En);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Sa.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Sa.copy(i.boundingBox)),Sa.applyMatrix4(e.matrixWorld),this.union(Sa)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,En),En.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(fr),wa.subVectors(this.max,fr),ms.subVectors(e.a,fr),xs.subVectors(e.b,fr),gs.subVectors(e.c,fr),yi.subVectors(xs,ms),vi.subVectors(gs,xs),Bi.subVectors(ms,gs);let t=[0,-yi.z,yi.y,0,-vi.z,vi.y,0,-Bi.z,Bi.y,yi.z,0,-yi.x,vi.z,0,-vi.x,Bi.z,0,-Bi.x,-yi.y,yi.x,0,-vi.y,vi.x,0,-Bi.y,Bi.x,0];return!tc(t,ms,xs,gs,wa)||(t=[1,0,0,0,1,0,0,0,1],!tc(t,ms,xs,gs,wa))?!1:(Ta.crossVectors(yi,vi),t=[Ta.x,Ta.y,Ta.z],tc(t,ms,xs,gs,wa))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,En).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(En).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ti[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ti[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ti[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ti[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ti[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ti[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ti[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ti[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ti),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ti=[new D,new D,new D,new D,new D,new D,new D,new D],En=new D,Sa=new Ln,ms=new D,xs=new D,gs=new D,yi=new D,vi=new D,Bi=new D,fr=new D,wa=new D,Ta=new D,zi=new D;function tc(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){zi.fromArray(n,r);let o=s.x*Math.abs(zi.x)+s.y*Math.abs(zi.y)+s.z*Math.abs(zi.z),l=e.dot(zi),c=t.dot(zi),h=i.dot(zi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var em=new Ln,pr=new D,nc=new D,ln=class{constructor(e=new D,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):em.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;pr.subVectors(e,this.center);let t=pr.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(pr,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(nc.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(pr.copy(e.center).add(nc)),this.expandByPoint(pr.copy(e.center).sub(nc))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},ni=new D,ic=new D,Aa=new D,_i=new D,sc=new D,Ea=new D,rc=new D,ks=class{constructor(e=new D,t=new D(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ni)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ni.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ni.copy(this.origin).addScaledVector(this.direction,t),ni.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){ic.copy(e).add(t).multiplyScalar(.5),Aa.copy(t).sub(e).normalize(),_i.copy(this.origin).sub(ic);let r=e.distanceTo(t)*.5,a=-this.direction.dot(Aa),o=_i.dot(this.direction),l=-_i.dot(Aa),c=_i.lengthSq(),h=Math.abs(1-a*a),u,p,f,x;if(h>0)if(u=a*l-o,p=a*o-l,x=r*h,u>=0)if(p>=-x)if(p<=x){let g=1/h;u*=g,p*=g,f=u*(u+a*p+2*o)+p*(a*u+p+2*l)+c}else p=r,u=Math.max(0,-(a*p+o)),f=-u*u+p*(p+2*l)+c;else p=-r,u=Math.max(0,-(a*p+o)),f=-u*u+p*(p+2*l)+c;else p<=-x?(u=Math.max(0,-(-a*r+o)),p=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+p*(p+2*l)+c):p<=x?(u=0,p=Math.min(Math.max(-r,-l),r),f=p*(p+2*l)+c):(u=Math.max(0,-(a*r+o)),p=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+p*(p+2*l)+c);else p=a>0?-r:r,u=Math.max(0,-(a*p+o)),f=-u*u+p*(p+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(ic).addScaledVector(Aa,p),f}intersectSphere(e,t){ni.subVectors(e.center,this.origin);let i=ni.dot(this.direction),s=ni.dot(ni)-i*i,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,p=this.origin;return c>=0?(i=(e.min.x-p.x)*c,s=(e.max.x-p.x)*c):(i=(e.max.x-p.x)*c,s=(e.min.x-p.x)*c),h>=0?(r=(e.min.y-p.y)*h,a=(e.max.y-p.y)*h):(r=(e.max.y-p.y)*h,a=(e.min.y-p.y)*h),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(e.min.z-p.z)*u,l=(e.max.z-p.z)*u):(o=(e.max.z-p.z)*u,l=(e.min.z-p.z)*u),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,ni)!==null}intersectTriangle(e,t,i,s,r){sc.subVectors(t,e),Ea.subVectors(i,e),rc.crossVectors(sc,Ea);let a=this.direction.dot(rc),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;_i.subVectors(this.origin,e);let l=o*this.direction.dot(Ea.crossVectors(_i,Ea));if(l<0)return null;let c=o*this.direction.dot(sc.cross(_i));if(c<0||l+c>a)return null;let h=-o*_i.dot(rc);return h<0?null:this.at(h/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},$e=class n{constructor(e,t,i,s,r,a,o,l,c,h,u,p,f,x,g,m){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c,h,u,p,f,x,g,m)}set(e,t,i,s,r,a,o,l,c,h,u,p,f,x,g,m){let d=this.elements;return d[0]=e,d[4]=t,d[8]=i,d[12]=s,d[1]=r,d[5]=a,d[9]=o,d[13]=l,d[2]=c,d[6]=h,d[10]=u,d[14]=p,d[3]=f,d[7]=x,d[11]=g,d[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,i=e.elements,s=1/ys.setFromMatrixColumn(e,0).length(),r=1/ys.setFromMatrixColumn(e,1).length(),a=1/ys.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let p=a*h,f=a*u,x=o*h,g=o*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=f+x*c,t[5]=p-g*c,t[9]=-o*l,t[2]=g-p*c,t[6]=x+f*c,t[10]=a*l}else if(e.order==="YXZ"){let p=l*h,f=l*u,x=c*h,g=c*u;t[0]=p+g*o,t[4]=x*o-f,t[8]=a*c,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=f*o-x,t[6]=g+p*o,t[10]=a*l}else if(e.order==="ZXY"){let p=l*h,f=l*u,x=c*h,g=c*u;t[0]=p-g*o,t[4]=-a*u,t[8]=x+f*o,t[1]=f+x*o,t[5]=a*h,t[9]=g-p*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let p=a*h,f=a*u,x=o*h,g=o*u;t[0]=l*h,t[4]=x*c-f,t[8]=p*c+g,t[1]=l*u,t[5]=g*c+p,t[9]=f*c-x,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let p=a*l,f=a*c,x=o*l,g=o*c;t[0]=l*h,t[4]=g-p*u,t[8]=x*u+f,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=f*u+x,t[10]=p-g*u}else if(e.order==="XZY"){let p=a*l,f=a*c,x=o*l,g=o*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=p*u+g,t[5]=a*h,t[9]=f*u-x,t[2]=x*u-f,t[6]=o*h,t[10]=g*u+p}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(tm,e,nm)}lookAt(e,t,i){let s=this.elements;return rn.subVectors(e,t),rn.lengthSq()===0&&(rn.z=1),rn.normalize(),bi.crossVectors(i,rn),bi.lengthSq()===0&&(Math.abs(i.z)===1?rn.x+=1e-4:rn.z+=1e-4,rn.normalize(),bi.crossVectors(i,rn)),bi.normalize(),Ca.crossVectors(rn,bi),s[0]=bi.x,s[4]=Ca.x,s[8]=rn.x,s[1]=bi.y,s[5]=Ca.y,s[9]=rn.y,s[2]=bi.z,s[6]=Ca.z,s[10]=rn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],u=i[5],p=i[9],f=i[13],x=i[2],g=i[6],m=i[10],d=i[14],y=i[3],_=i[7],w=i[11],E=i[15],T=s[0],C=s[4],L=s[8],S=s[12],b=s[1],I=s[5],F=s[9],O=s[13],G=s[2],Y=s[6],q=s[10],oe=s[14],X=s[3],re=s[7],he=s[11],Pe=s[15];return r[0]=a*T+o*b+l*G+c*X,r[4]=a*C+o*I+l*Y+c*re,r[8]=a*L+o*F+l*q+c*he,r[12]=a*S+o*O+l*oe+c*Pe,r[1]=h*T+u*b+p*G+f*X,r[5]=h*C+u*I+p*Y+f*re,r[9]=h*L+u*F+p*q+f*he,r[13]=h*S+u*O+p*oe+f*Pe,r[2]=x*T+g*b+m*G+d*X,r[6]=x*C+g*I+m*Y+d*re,r[10]=x*L+g*F+m*q+d*he,r[14]=x*S+g*O+m*oe+d*Pe,r[3]=y*T+_*b+w*G+E*X,r[7]=y*C+_*I+w*Y+E*re,r[11]=y*L+_*F+w*q+E*he,r[15]=y*S+_*O+w*oe+E*Pe,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],p=e[10],f=e[14],x=e[3],g=e[7],m=e[11],d=e[15];return x*(+r*l*u-s*c*u-r*o*p+i*c*p+s*o*f-i*l*f)+g*(+t*l*f-t*c*p+r*a*p-s*a*f+s*c*h-r*l*h)+m*(+t*c*u-t*o*f-r*a*u+i*a*f+r*o*h-i*c*h)+d*(-s*o*h-t*l*u+t*o*p+s*a*u-i*a*p+i*l*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],p=e[10],f=e[11],x=e[12],g=e[13],m=e[14],d=e[15],y=u*m*c-g*p*c+g*l*f-o*m*f-u*l*d+o*p*d,_=x*p*c-h*m*c-x*l*f+a*m*f+h*l*d-a*p*d,w=h*g*c-x*u*c+x*o*f-a*g*f-h*o*d+a*u*d,E=x*u*l-h*g*l-x*o*p+a*g*p+h*o*m-a*u*m,T=t*y+i*_+s*w+r*E;if(T===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let C=1/T;return e[0]=y*C,e[1]=(g*p*r-u*m*r-g*s*f+i*m*f+u*s*d-i*p*d)*C,e[2]=(o*m*r-g*l*r+g*s*c-i*m*c-o*s*d+i*l*d)*C,e[3]=(u*l*r-o*p*r-u*s*c+i*p*c+o*s*f-i*l*f)*C,e[4]=_*C,e[5]=(h*m*r-x*p*r+x*s*f-t*m*f-h*s*d+t*p*d)*C,e[6]=(x*l*r-a*m*r-x*s*c+t*m*c+a*s*d-t*l*d)*C,e[7]=(a*p*r-h*l*r+h*s*c-t*p*c-a*s*f+t*l*f)*C,e[8]=w*C,e[9]=(x*u*r-h*g*r-x*i*f+t*g*f+h*i*d-t*u*d)*C,e[10]=(a*g*r-x*o*r+x*i*c-t*g*c-a*i*d+t*o*d)*C,e[11]=(h*o*r-a*u*r-h*i*c+t*u*c+a*i*f-t*o*f)*C,e[12]=E*C,e[13]=(h*g*s-x*u*s+x*i*p-t*g*p-h*i*m+t*u*m)*C,e[14]=(x*o*s-a*g*s-x*i*l+t*g*l+a*i*m-t*o*m)*C,e[15]=(a*u*s-h*o*s+h*i*l-t*u*l-a*i*p+t*o*p)*C,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+i,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,u=o+o,p=r*c,f=r*h,x=r*u,g=a*h,m=a*u,d=o*u,y=l*c,_=l*h,w=l*u,E=i.x,T=i.y,C=i.z;return s[0]=(1-(g+d))*E,s[1]=(f+w)*E,s[2]=(x-_)*E,s[3]=0,s[4]=(f-w)*T,s[5]=(1-(p+d))*T,s[6]=(m+y)*T,s[7]=0,s[8]=(x+_)*C,s[9]=(m-y)*C,s[10]=(1-(p+g))*C,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements,r=ys.set(s[0],s[1],s[2]).length(),a=ys.set(s[4],s[5],s[6]).length(),o=ys.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],Cn.copy(this);let c=1/r,h=1/a,u=1/o;return Cn.elements[0]*=c,Cn.elements[1]*=c,Cn.elements[2]*=c,Cn.elements[4]*=h,Cn.elements[5]*=h,Cn.elements[6]*=h,Cn.elements[8]*=u,Cn.elements[9]*=u,Cn.elements[10]*=u,t.setFromRotationMatrix(Cn),i.x=r,i.y=a,i.z=o,this}makePerspective(e,t,i,s,r,a,o=In,l=!1){let c=this.elements,h=2*r/(t-e),u=2*r/(i-s),p=(t+e)/(t-e),f=(i+s)/(i-s),x,g;if(l)x=r/(a-r),g=a*r/(a-r);else if(o===In)x=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===Ar)x=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=p,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=x,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,a,o=In,l=!1){let c=this.elements,h=2/(t-e),u=2/(i-s),p=-(t+e)/(t-e),f=-(i+s)/(i-s),x,g;if(l)x=1/(a-r),g=a/(a-r);else if(o===In)x=-2/(a-r),g=-(a+r)/(a-r);else if(o===Ar)x=-1/(a-r),g=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=p,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=x,c[14]=g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},ys=new D,Cn=new $e,tm=new D(0,0,0),nm=new D(1,1,1),bi=new D,Ca=new D,rn=new D,ru=new $e,au=new gn,cn=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],p=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(et(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(p,c),this._z=0);break;case"YXZ":this._x=Math.asin(-et(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(et(p,-1,1)),Math.abs(p)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-et(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(p,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(et(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-et(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(p,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Fe("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return ru.makeRotationFromQuaternion(e),this.setFromRotationMatrix(ru,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return au.setFromEuler(this),this.setFromQuaternion(au,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};cn.DEFAULT_ORDER="XYZ";var Pr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},im=0,ou=new D,vs=new gn,ii=new $e,Ra=new D,mr=new D,sm=new D,rm=new gn,lu=new D(1,0,0),cu=new D(0,1,0),hu=new D(0,0,1),uu={type:"added"},am={type:"removed"},_s={type:"childadded",child:null},ac={type:"childremoved",child:null},Pt=class n extends ci{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:im++}),this.uuid=Xn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new D,t=new cn,i=new gn,s=new D(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new $e},normalMatrix:{value:new We}}),this.matrix=new $e,this.matrixWorld=new $e,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Pr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return vs.setFromAxisAngle(e,t),this.quaternion.multiply(vs),this}rotateOnWorldAxis(e,t){return vs.setFromAxisAngle(e,t),this.quaternion.premultiply(vs),this}rotateX(e){return this.rotateOnAxis(lu,e)}rotateY(e){return this.rotateOnAxis(cu,e)}rotateZ(e){return this.rotateOnAxis(hu,e)}translateOnAxis(e,t){return ou.copy(e).applyQuaternion(this.quaternion),this.position.add(ou.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(lu,e)}translateY(e){return this.translateOnAxis(cu,e)}translateZ(e){return this.translateOnAxis(hu,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ii.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Ra.copy(e):Ra.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),mr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ii.lookAt(mr,Ra,this.up):ii.lookAt(Ra,mr,this.up),this.quaternion.setFromRotationMatrix(ii),s&&(ii.extractRotation(s.matrixWorld),vs.setFromRotationMatrix(ii),this.quaternion.premultiply(vs.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(qe("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(uu),_s.child=e,this.dispatchEvent(_s),_s.child=null):qe("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(am),ac.child=e,this.dispatchEvent(ac),ac.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ii.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ii.multiply(e.parent.matrixWorld)),e.applyMatrix4(ii),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(uu),_s.child=e,this.dispatchEvent(_s),_s.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(mr,e,sm),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(mr,rm,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),p=a(e.skeletons),f=a(e.animations),x=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),p.length>0&&(i.skeletons=p),f.length>0&&(i.animations=f),x.length>0&&(i.nodes=x)}return i.object=s,i;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}};Pt.DEFAULT_UP=new D(0,1,0);Pt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Pt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Rn=new D,si=new D,oc=new D,ri=new D,bs=new D,Ms=new D,du=new D,lc=new D,cc=new D,hc=new D,uc=new gt,dc=new gt,fc=new gt,ai=class n{constructor(e=new D,t=new D,i=new D){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),Rn.subVectors(e,t),s.cross(Rn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){Rn.subVectors(s,t),si.subVectors(i,t),oc.subVectors(e,t);let a=Rn.dot(Rn),o=Rn.dot(si),l=Rn.dot(oc),c=si.dot(si),h=si.dot(oc),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let p=1/u,f=(c*l-o*h)*p,x=(a*h-o*l)*p;return r.set(1-f-x,x,f)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,ri)===null?!1:ri.x>=0&&ri.y>=0&&ri.x+ri.y<=1}static getInterpolation(e,t,i,s,r,a,o,l){return this.getBarycoord(e,t,i,s,ri)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,ri.x),l.addScaledVector(a,ri.y),l.addScaledVector(o,ri.z),l)}static getInterpolatedAttribute(e,t,i,s,r,a){return uc.setScalar(0),dc.setScalar(0),fc.setScalar(0),uc.fromBufferAttribute(e,t),dc.fromBufferAttribute(e,i),fc.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(uc,r.x),a.addScaledVector(dc,r.y),a.addScaledVector(fc,r.z),a}static isFrontFacing(e,t,i,s){return Rn.subVectors(i,t),si.subVectors(e,t),Rn.cross(si).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Rn.subVectors(this.c,this.b),si.subVectors(this.a,this.b),Rn.cross(si).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,a,o;bs.subVectors(s,i),Ms.subVectors(r,i),lc.subVectors(e,i);let l=bs.dot(lc),c=Ms.dot(lc);if(l<=0&&c<=0)return t.copy(i);cc.subVectors(e,s);let h=bs.dot(cc),u=Ms.dot(cc);if(h>=0&&u<=h)return t.copy(s);let p=l*u-h*c;if(p<=0&&l>=0&&h<=0)return a=l/(l-h),t.copy(i).addScaledVector(bs,a);hc.subVectors(e,r);let f=bs.dot(hc),x=Ms.dot(hc);if(x>=0&&f<=x)return t.copy(r);let g=f*c-l*x;if(g<=0&&c>=0&&x<=0)return o=c/(c-x),t.copy(i).addScaledVector(Ms,o);let m=h*x-f*u;if(m<=0&&u-h>=0&&f-x>=0)return du.subVectors(r,s),o=(u-h)/(u-h+(f-x)),t.copy(s).addScaledVector(du,o);let d=1/(m+g+p);return a=g*d,o=p*d,t.copy(i).addScaledVector(bs,a).addScaledVector(Ms,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Md={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Mi={h:0,s:0,l:0},Pa={h:0,s:0,l:0};function pc(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var Ce=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Wt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,it.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=it.workingColorSpace){return this.r=e,this.g=t,this.b=i,it.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=it.workingColorSpace){if(e=Wc(e,1),t=et(t,0,1),i=et(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=pc(a,r,e+1/3),this.g=pc(a,r,e),this.b=pc(a,r,e-1/3)}return it.colorSpaceToWorking(this,s),this}setStyle(e,t=Wt){function i(r){r!==void 0&&parseFloat(r)<1&&Fe("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Fe("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Fe("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Wt){let i=Md[e.toLowerCase()];return i!==void 0?this.setHex(i,t):Fe("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=oi(e.r),this.g=oi(e.g),this.b=oi(e.b),this}copyLinearToSRGB(e){return this.r=Is(e.r),this.g=Is(e.g),this.b=Is(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Wt){return it.workingToColorSpace(Ht.copy(this),e),Math.round(et(Ht.r*255,0,255))*65536+Math.round(et(Ht.g*255,0,255))*256+Math.round(et(Ht.b*255,0,255))}getHexString(e=Wt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=it.workingColorSpace){it.workingToColorSpace(Ht.copy(this),t);let i=Ht.r,s=Ht.g,r=Ht.b,a=Math.max(i,s,r),o=Math.min(i,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case i:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-i)/u+2;break;case r:l=(i-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=it.workingColorSpace){return it.workingToColorSpace(Ht.copy(this),t),e.r=Ht.r,e.g=Ht.g,e.b=Ht.b,e}getStyle(e=Wt){it.workingToColorSpace(Ht.copy(this),e);let t=Ht.r,i=Ht.g,s=Ht.b;return e!==Wt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Mi),this.setHSL(Mi.h+e,Mi.s+t,Mi.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Mi),e.getHSL(Pa);let i=Sr(Mi.h,Pa.h,t),s=Sr(Mi.s,Pa.s,t),r=Sr(Mi.l,Pa.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ht=new Ce;Ce.NAMES=Md;var om=0,Dn=class extends ci{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:om++}),this.uuid=Xn(),this.name="",this.type="Material",this.blending=Wi,this.side=li,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Za,this.blendDst=Ja,this.blendEquation=wi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ce(0,0,0),this.blendAlpha=0,this.depthFunc=Xi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ac,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Hi,this.stencilZFail=Hi,this.stencilZPass=Hi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){Fe(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Fe(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Wi&&(i.blending=this.blending),this.side!==li&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==Za&&(i.blendSrc=this.blendSrc),this.blendDst!==Ja&&(i.blendDst=this.blendDst),this.blendEquation!==wi&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Xi&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Ac&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Hi&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Hi&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Hi&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Vt=class extends Dn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ce(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new cn,this.combine=Eo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var Rt=new D,Ia=new ze,lm=0,At=class{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:lm++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=eo,this.updateRanges=[],this.gpuType=bn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Ia.fromBufferAttribute(this,t),Ia.applyMatrix3(e),this.setXY(t,Ia.x,Ia.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)Rt.fromBufferAttribute(this,t),Rt.applyMatrix3(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)Rt.fromBufferAttribute(this,t),Rt.applyMatrix4(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Rt.fromBufferAttribute(this,t),Rt.applyNormalMatrix(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Rt.fromBufferAttribute(this,t),Rt.transformDirection(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=Pn(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=ot(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Pn(t,this.array)),t}setX(e,t){return this.normalized&&(t=ot(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Pn(t,this.array)),t}setY(e,t){return this.normalized&&(t=ot(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Pn(t,this.array)),t}setZ(e,t){return this.normalized&&(t=ot(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Pn(t,this.array)),t}setW(e,t){return this.normalized&&(t=ot(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=ot(t,this.array),i=ot(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=ot(t,this.array),i=ot(i,this.array),s=ot(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=ot(t,this.array),i=ot(i,this.array),s=ot(s,this.array),r=ot(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==eo&&(e.usage=this.usage),e}};var $i=class extends At{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var Ir=class extends At{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var at=class extends At{constructor(e,t,i){super(new Float32Array(e),t,i)}},cm=0,xn=new $e,mc=new Pt,Ss=new D,an=new Ln,xr=new Ln,Ft=new D,Ct=class n extends ci{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:cm++}),this.uuid=Xn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Hc(e)?Ir:$i)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new We().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return xn.makeRotationFromQuaternion(e),this.applyMatrix4(xn),this}rotateX(e){return xn.makeRotationX(e),this.applyMatrix4(xn),this}rotateY(e){return xn.makeRotationY(e),this.applyMatrix4(xn),this}rotateZ(e){return xn.makeRotationZ(e),this.applyMatrix4(xn),this}translate(e,t,i){return xn.makeTranslation(e,t,i),this.applyMatrix4(xn),this}scale(e,t,i){return xn.makeScale(e,t,i),this.applyMatrix4(xn),this}lookAt(e){return mc.lookAt(e),mc.updateMatrix(),this.applyMatrix4(mc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ss).negate(),this.translate(Ss.x,Ss.y,Ss.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new at(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Fe("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ln);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){qe("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];an.setFromBufferAttribute(r),this.morphTargetsRelative?(Ft.addVectors(this.boundingBox.min,an.min),this.boundingBox.expandByPoint(Ft),Ft.addVectors(this.boundingBox.max,an.max),this.boundingBox.expandByPoint(Ft)):(this.boundingBox.expandByPoint(an.min),this.boundingBox.expandByPoint(an.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&qe('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ln);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){qe("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(e){let i=this.boundingSphere.center;if(an.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];xr.setFromBufferAttribute(o),this.morphTargetsRelative?(Ft.addVectors(an.min,xr.min),an.expandByPoint(Ft),Ft.addVectors(an.max,xr.max),an.expandByPoint(Ft)):(an.expandByPoint(xr.min),an.expandByPoint(xr.max))}an.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)Ft.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(Ft));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Ft.fromBufferAttribute(o,c),l&&(Ss.fromBufferAttribute(e,c),Ft.add(Ss)),s=Math.max(s,i.distanceToSquared(Ft))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&qe('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){qe("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new At(new Float32Array(4*i.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let L=0;L<i.count;L++)o[L]=new D,l[L]=new D;let c=new D,h=new D,u=new D,p=new ze,f=new ze,x=new ze,g=new D,m=new D;function d(L,S,b){c.fromBufferAttribute(i,L),h.fromBufferAttribute(i,S),u.fromBufferAttribute(i,b),p.fromBufferAttribute(r,L),f.fromBufferAttribute(r,S),x.fromBufferAttribute(r,b),h.sub(c),u.sub(c),f.sub(p),x.sub(p);let I=1/(f.x*x.y-x.x*f.y);isFinite(I)&&(g.copy(h).multiplyScalar(x.y).addScaledVector(u,-f.y).multiplyScalar(I),m.copy(u).multiplyScalar(f.x).addScaledVector(h,-x.x).multiplyScalar(I),o[L].add(g),o[S].add(g),o[b].add(g),l[L].add(m),l[S].add(m),l[b].add(m))}let y=this.groups;y.length===0&&(y=[{start:0,count:e.count}]);for(let L=0,S=y.length;L<S;++L){let b=y[L],I=b.start,F=b.count;for(let O=I,G=I+F;O<G;O+=3)d(e.getX(O+0),e.getX(O+1),e.getX(O+2))}let _=new D,w=new D,E=new D,T=new D;function C(L){E.fromBufferAttribute(s,L),T.copy(E);let S=o[L];_.copy(S),_.sub(E.multiplyScalar(E.dot(S))).normalize(),w.crossVectors(T,S);let I=w.dot(l[L])<0?-1:1;a.setXYZW(L,_.x,_.y,_.z,I)}for(let L=0,S=y.length;L<S;++L){let b=y[L],I=b.start,F=b.count;for(let O=I,G=I+F;O<G;O+=3)C(e.getX(O+0)),C(e.getX(O+1)),C(e.getX(O+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new At(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let p=0,f=i.count;p<f;p++)i.setXYZ(p,0,0,0);let s=new D,r=new D,a=new D,o=new D,l=new D,c=new D,h=new D,u=new D;if(e)for(let p=0,f=e.count;p<f;p+=3){let x=e.getX(p+0),g=e.getX(p+1),m=e.getX(p+2);s.fromBufferAttribute(t,x),r.fromBufferAttribute(t,g),a.fromBufferAttribute(t,m),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(i,x),l.fromBufferAttribute(i,g),c.fromBufferAttribute(i,m),o.add(h),l.add(h),c.add(h),i.setXYZ(x,o.x,o.y,o.z),i.setXYZ(g,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let p=0,f=t.count;p<f;p+=3)s.fromBufferAttribute(t,p+0),r.fromBufferAttribute(t,p+1),a.fromBufferAttribute(t,p+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),i.setXYZ(p+0,h.x,h.y,h.z),i.setXYZ(p+1,h.x,h.y,h.z),i.setXYZ(p+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Ft.fromBufferAttribute(e,t),Ft.normalize(),e.setXYZ(t,Ft.x,Ft.y,Ft.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,u=o.normalized,p=new c.constructor(l.length*h),f=0,x=0;for(let g=0,m=l.length;g<m;g++){o.isInterleavedBufferAttribute?f=l[g]*o.data.stride+o.offset:f=l[g]*h;for(let d=0;d<h;d++)p[x++]=c[f++]}return new At(p,h,u)}if(this.index===null)return Fe("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,i);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let p=c[h],f=e(p,i);l.push(f)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,p=c.length;u<p;u++){let f=c[u];h.push(f.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let p=0,f=u.length;p<f;p++)h.push(u[p].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},fu=new $e,Vi=new ks,La=new ln,pu=new D,Da=new D,Ua=new D,Na=new D,xc=new D,Fa=new D,mu=new D,ka=new D,rt=class extends Pt{constructor(e=new Ct,t=new Vt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){Fa.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],u=r[l];h!==0&&(xc.fromBufferAttribute(u,e),a?Fa.addScaledVector(xc,h):Fa.addScaledVector(xc.sub(t),h))}t.add(Fa)}return t}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),La.copy(i.boundingSphere),La.applyMatrix4(r),Vi.copy(e.ray).recast(e.near),!(La.containsPoint(Vi.origin)===!1&&(Vi.intersectSphere(La,pu)===null||Vi.origin.distanceToSquared(pu)>(e.far-e.near)**2))&&(fu.copy(r).invert(),Vi.copy(e.ray).applyMatrix4(fu),!(i.boundingBox!==null&&Vi.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Vi)))}_computeIntersections(e,t,i){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,p=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let x=0,g=p.length;x<g;x++){let m=p[x],d=a[m.materialIndex],y=Math.max(m.start,f.start),_=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let w=y,E=_;w<E;w+=3){let T=o.getX(w),C=o.getX(w+1),L=o.getX(w+2);s=Oa(this,d,e,i,c,h,u,T,C,L),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let x=Math.max(0,f.start),g=Math.min(o.count,f.start+f.count);for(let m=x,d=g;m<d;m+=3){let y=o.getX(m),_=o.getX(m+1),w=o.getX(m+2);s=Oa(this,a,e,i,c,h,u,y,_,w),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let x=0,g=p.length;x<g;x++){let m=p[x],d=a[m.materialIndex],y=Math.max(m.start,f.start),_=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let w=y,E=_;w<E;w+=3){let T=w,C=w+1,L=w+2;s=Oa(this,d,e,i,c,h,u,T,C,L),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let x=Math.max(0,f.start),g=Math.min(l.count,f.start+f.count);for(let m=x,d=g;m<d;m+=3){let y=m,_=m+1,w=m+2;s=Oa(this,a,e,i,c,h,u,y,_,w),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function hm(n,e,t,i,s,r,a,o){let l;if(e.side===kt?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,e.side===li,o),l===null)return null;ka.copy(o),ka.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(ka);return c<t.near||c>t.far?null:{distance:c,point:ka.clone(),object:n}}function Oa(n,e,t,i,s,r,a,o,l,c){n.getVertexPosition(o,Da),n.getVertexPosition(l,Ua),n.getVertexPosition(c,Na);let h=hm(n,e,t,i,Da,Ua,Na,mu);if(h){let u=new D;ai.getBarycoord(mu,Da,Ua,Na,u),s&&(h.uv=ai.getInterpolatedAttribute(s,o,l,c,u,new ze)),r&&(h.uv1=ai.getInterpolatedAttribute(r,o,l,c,u,new ze)),a&&(h.normal=ai.getInterpolatedAttribute(a,o,l,c,u,new D),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let p={a:o,b:l,c,normal:new D,materialIndex:0};ai.getNormal(Da,Ua,Na,p.normal),h.face=p,h.barycoord=u}return h}var Un=class n extends Ct{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],p=0,f=0;x("z","y","x",-1,-1,i,t,e,a,r,0),x("z","y","x",1,-1,i,t,-e,a,r,1),x("x","z","y",1,1,e,i,t,s,a,2),x("x","z","y",1,-1,e,i,-t,s,a,3),x("x","y","z",1,-1,e,t,i,s,r,4),x("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new at(c,3)),this.setAttribute("normal",new at(h,3)),this.setAttribute("uv",new at(u,2));function x(g,m,d,y,_,w,E,T,C,L,S){let b=w/C,I=E/L,F=w/2,O=E/2,G=T/2,Y=C+1,q=L+1,oe=0,X=0,re=new D;for(let he=0;he<q;he++){let Pe=he*I-O;for(let tt=0;tt<Y;tt++){let ct=tt*b-F;re[g]=ct*y,re[m]=Pe*_,re[d]=G,c.push(re.x,re.y,re.z),re[g]=0,re[m]=0,re[d]=T>0?1:-1,h.push(re.x,re.y,re.z),u.push(tt/C),u.push(1-he/L),oe+=1}}for(let he=0;he<L;he++)for(let Pe=0;Pe<C;Pe++){let tt=p+Pe+Y*he,ct=p+Pe+Y*(he+1),pt=p+(Pe+1)+Y*(he+1),mt=p+(Pe+1)+Y*he;l.push(tt,ct,mt),l.push(ct,pt,mt),X+=6}o.addGroup(f,X,S),f+=X,p+=oe}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function ns(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(Fe("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone():Array.isArray(s)?e[t][i]=s.slice():e[t][i]=s}}return e}function qt(n){let e={};for(let t=0;t<n.length;t++){let i=ns(n[t]);for(let s in i)e[s]=i[s]}return e}function um(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function qc(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:it.workingColorSpace}var Sd={clone:ns,merge:qt},dm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,fm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,yn=class extends Dn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=dm,this.fragmentShader=fm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ns(e.uniforms),this.uniformsGroups=um(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}},Lr=class extends Pt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new $e,this.projectionMatrix=new $e,this.projectionMatrixInverse=new $e,this.coordinateSystem=In,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Si=new D,xu=new ze,gu=new ze,Xt=class extends Lr{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Ns*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Mr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Ns*2*Math.atan(Math.tan(Mr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Si.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Si.x,Si.y).multiplyScalar(-e/Si.z),Si.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Si.x,Si.y).multiplyScalar(-e/Si.z)}getViewSize(e,t){return this.getViewBounds(e,xu,gu),t.subVectors(gu,xu)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Mr*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},ws=-90,Ts=1,so=class extends Pt{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Xt(ws,Ts,e,t);s.layers=this.layers,this.add(s);let r=new Xt(ws,Ts,e,t);r.layers=this.layers,this.add(r);let a=new Xt(ws,Ts,e,t);a.layers=this.layers,this.add(a);let o=new Xt(ws,Ts,e,t);o.layers=this.layers,this.add(o);let l=new Xt(ws,Ts,e,t);l.layers=this.layers,this.add(l);let c=new Xt(ws,Ts,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===In)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Ar)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=e.getRenderTarget(),p=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),x=e.xr.enabled;e.xr.enabled=!1;let g=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,s),e.render(t,r),e.setRenderTarget(i,1,s),e.render(t,a),e.setRenderTarget(i,2,s),e.render(t,o),e.setRenderTarget(i,3,s),e.render(t,l),e.setRenderTarget(i,4,s),e.render(t,c),i.texture.generateMipmaps=g,e.setRenderTarget(i,5,s),e.render(t,h),e.setRenderTarget(u,p,f),e.xr.enabled=x,i.texture.needsPMREMUpdate=!0}},Dr=class extends Zt{constructor(e=[],t=ji,i,s,r,a,o,l,c,h){super(e,t,i,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},ro=class extends qn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new Dr(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Un(5,5,5),r=new yn({name:"CubemapFromEquirect",uniforms:ns(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:kt,blending:Yn});r.uniforms.tEquirect.value=t;let a=new rt(s,r),o=t.minFilter;return t.minFilter===Ri&&(t.minFilter=on),new so(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}},Wn=class extends Pt{constructor(){super(),this.isGroup=!0,this.type="Group"}},pm={type:"move"},Os=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Wn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Wn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Wn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let g of e.hand.values()){let m=t.getJointPose(g,i),d=this._getHandJoint(c,g);m!==null&&(d.matrix.fromArray(m.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=m.radius),d.visible=m!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],p=h.position.distanceTo(u.position),f=.02,x=.005;c.inputState.pinching&&p>f+x?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&p<=f-x&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(pm)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new Wn;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}};var Ur=class n{constructor(e,t=1,i=1e3){this.isFog=!0,this.name="",this.color=new Ce(e),this.near=t,this.far=i}clone(){return new n(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Nr=class extends Pt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new cn,this.environmentIntensity=1,this.environmentRotation=new cn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},Fr=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=eo,this.updateRanges=[],this.version=0,this.uuid=Xn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,i){e*=this.stride,i*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[i+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Xn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),i=new this.constructor(t,this.stride);return i.setUsage(this.usage),i}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Xn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},Yt=new D,Bs=class n{constructor(e,t,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=i,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,i=this.data.count;t<i;t++)Yt.fromBufferAttribute(this,t),Yt.applyMatrix4(e),this.setXYZ(t,Yt.x,Yt.y,Yt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Yt.fromBufferAttribute(this,t),Yt.applyNormalMatrix(e),this.setXYZ(t,Yt.x,Yt.y,Yt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Yt.fromBufferAttribute(this,t),Yt.transformDirection(e),this.setXYZ(t,Yt.x,Yt.y,Yt.z);return this}getComponent(e,t){let i=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(i=Pn(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=ot(i,this.array)),this.data.array[e*this.data.stride+this.offset+t]=i,this}setX(e,t){return this.normalized&&(t=ot(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=ot(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=ot(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=ot(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Pn(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Pn(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Pn(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Pn(t,this.array)),t}setXY(e,t,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=ot(t,this.array),i=ot(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this}setXYZ(e,t,i,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=ot(t,this.array),i=ot(i,this.array),s=ot(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=ot(t,this.array),i=ot(i,this.array),s=ot(s,this.array),r=ot(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Cr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new At(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new n(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Cr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Ti=class extends Dn{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Ce(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},As,gr=new D,Es=new D,Cs=new D,Rs=new ze,yr=new ze,wd=new $e,Ba=new D,vr=new D,za=new D,yu=new ze,gc=new ze,vu=new ze,Yi=class extends Pt{constructor(e=new Ti){if(super(),this.isSprite=!0,this.type="Sprite",As===void 0){As=new Ct;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new Fr(t,5);As.setIndex([0,1,2,0,2,3]),As.setAttribute("position",new Bs(i,3,0,!1)),As.setAttribute("uv",new Bs(i,2,3,!1))}this.geometry=As,this.material=e,this.center=new ze(.5,.5),this.count=1}raycast(e,t){e.camera===null&&qe('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Es.setFromMatrixScale(this.matrixWorld),wd.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Cs.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Es.multiplyScalar(-Cs.z);let i=this.material.rotation,s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));let a=this.center;Va(Ba.set(-.5,-.5,0),Cs,a,Es,s,r),Va(vr.set(.5,-.5,0),Cs,a,Es,s,r),Va(za.set(.5,.5,0),Cs,a,Es,s,r),yu.set(0,0),gc.set(1,0),vu.set(1,1);let o=e.ray.intersectTriangle(Ba,vr,za,!1,gr);if(o===null&&(Va(vr.set(-.5,.5,0),Cs,a,Es,s,r),gc.set(0,1),o=e.ray.intersectTriangle(Ba,za,vr,!1,gr),o===null))return;let l=e.ray.origin.distanceTo(gr);l<e.near||l>e.far||t.push({distance:l,point:gr.clone(),uv:ai.getInterpolation(gr,Ba,vr,za,yu,gc,vu,new ze),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function Va(n,e,t,i,s,r){Rs.subVectors(n,t).addScalar(.5).multiply(i),s!==void 0?(yr.x=r*Rs.x-s*Rs.y,yr.y=s*Rs.x+r*Rs.y):yr.copy(Rs),n.copy(e),n.x+=yr.x,n.y+=yr.y,n.applyMatrix4(wd)}var _u=new D,bu=new gt,Mu=new gt,mm=new D,Su=new $e,Ga=new D,yc=new ln,wu=new $e,vc=new ks,zs=class extends rt{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Mc,this.bindMatrix=new $e,this.bindMatrixInverse=new $e,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Ln),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let i=0;i<t.count;i++)this.getVertexPosition(i,Ga),this.boundingBox.expandByPoint(Ga)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new ln),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let i=0;i<t.count;i++)this.getVertexPosition(i,Ga),this.boundingSphere.expandByPoint(Ga)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let i=this.material,s=this.matrixWorld;i!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),yc.copy(this.boundingSphere),yc.applyMatrix4(s),e.ray.intersectsSphere(yc)!==!1&&(wu.copy(s).invert(),vc.copy(e.ray).applyMatrix4(wu),!(this.boundingBox!==null&&vc.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,vc)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new gt,t=this.geometry.attributes.skinWeight;for(let i=0,s=t.count;i<s;i++){e.fromBufferAttribute(t,i);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(i,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Mc?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===ld?this.bindMatrixInverse.copy(this.bindMatrix).invert():Fe("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let i=this.skeleton,s=this.geometry;bu.fromBufferAttribute(s.attributes.skinIndex,e),Mu.fromBufferAttribute(s.attributes.skinWeight,e),_u.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let r=0;r<4;r++){let a=Mu.getComponent(r);if(a!==0){let o=bu.getComponent(r);Su.multiplyMatrices(i.bones[o].matrixWorld,i.boneInverses[o]),t.addScaledVector(mm.copy(_u).applyMatrix4(Su),a)}}return t.applyMatrix4(this.bindMatrixInverse)}},vn=class extends Pt{constructor(){super(),this.isBone=!0,this.type="Bone"}},hi=class extends Zt{constructor(e=null,t=1,i=1,s,r,a,o,l,c=zt,h=zt,u,p){super(null,a,o,l,c,h,s,r,u,p),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Tu=new $e,xm=new $e,kr=class n{constructor(e=[],t=[]){this.uuid=Xn(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){Fe("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let i=0,s=this.bones.length;i<s;i++)this.boneInverses.push(new $e)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let i=new $e;this.bones[e]&&i.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(i)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let i=this.bones[e];i&&i.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let i=this.bones[e];i&&(i.parent&&i.parent.isBone?(i.matrix.copy(i.parent.matrixWorld).invert(),i.matrix.multiply(i.matrixWorld)):i.matrix.copy(i.matrixWorld),i.matrix.decompose(i.position,i.quaternion,i.scale))}}update(){let e=this.bones,t=this.boneInverses,i=this.boneMatrices,s=this.boneTexture;for(let r=0,a=e.length;r<a;r++){let o=e[r]?e[r].matrixWorld:xm;Tu.multiplyMatrices(o,t[r]),Tu.toArray(i,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new n(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let i=new hi(t,e,e,dn,bn);return i.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=i,this}getBoneByName(e){for(let t=0,i=this.bones.length;t<i;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let i=0,s=e.bones.length;i<s;i++){let r=e.bones[i],a=t[r];a===void 0&&(Fe("Skeleton: No bone found with UUID:",r),a=new vn),this.bones.push(a),this.boneInverses.push(new $e().fromArray(e.boneInverses[i]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,i=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let a=t[s];e.bones.push(a.uuid);let o=i[s];e.boneInverses.push(o.toArray())}return e}},Vs=class extends At{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Ps=new $e,Au=new $e,Ha=[],Eu=new Ln,gm=new $e,_r=new rt,br=new ln,Or=class extends rt{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Vs(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,gm)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Ln),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Ps),Eu.copy(e.boundingBox).applyMatrix4(Ps),this.boundingBox.union(Eu)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new ln),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Ps),br.copy(e.boundingSphere).applyMatrix4(Ps),this.boundingSphere.union(br)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(e,t){let i=this.matrixWorld,s=this.count;if(_r.geometry=this.geometry,_r.material=this.material,_r.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),br.copy(this.boundingSphere),br.applyMatrix4(i),e.ray.intersectsSphere(br)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ps),Au.multiplyMatrices(i,Ps),_r.matrixWorld=Au,_r.raycast(e,Ha);for(let a=0,o=Ha.length;a<o;a++){let l=Ha[a];l.instanceId=r,l.object=this,t.push(l)}Ha.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Vs(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new hi(new Float32Array(s*this.count),s,this.count,ts,bn));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;r[l]=o,r.set(i,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},_c=new D,ym=new D,vm=new We,Gn=class{constructor(e=new D(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=_c.subVectors(i,t).cross(ym.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let i=e.delta(_c),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(i,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||vm.getNormalMatrix(e),s=this.coplanarPoint(_c).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Gi=new ln,_m=new ze(.5,.5),Wa=new D,Gs=class{constructor(e=new Gn,t=new Gn,i=new Gn,s=new Gn,r=new Gn,a=new Gn){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=In,i=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],p=r[6],f=r[7],x=r[8],g=r[9],m=r[10],d=r[11],y=r[12],_=r[13],w=r[14],E=r[15];if(s[0].setComponents(c-a,f-h,d-x,E-y).normalize(),s[1].setComponents(c+a,f+h,d+x,E+y).normalize(),s[2].setComponents(c+o,f+u,d+g,E+_).normalize(),s[3].setComponents(c-o,f-u,d-g,E-_).normalize(),i)s[4].setComponents(l,p,m,w).normalize(),s[5].setComponents(c-l,f-p,d-m,E-w).normalize();else if(s[4].setComponents(c-l,f-p,d-m,E-w).normalize(),t===In)s[5].setComponents(c+l,f+p,d+m,E+w).normalize();else if(t===Ar)s[5].setComponents(l,p,m,w).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Gi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Gi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Gi)}intersectsSprite(e){Gi.center.set(0,0,0);let t=_m.distanceTo(e.center);return Gi.radius=.7071067811865476+t,Gi.applyMatrix4(e.matrixWorld),this.intersectsSphere(Gi)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(Wa.x=s.normal.x>0?e.max.x:e.min.x,Wa.y=s.normal.y>0?e.max.y:e.min.y,Wa.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Wa)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Hs=class extends Dn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ce(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Cu=new $e,Ec=new ks,Xa=new ln,qa=new D,Br=class extends Pt{constructor(e=new Ct,t=new Hs){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Xa.copy(i.boundingSphere),Xa.applyMatrix4(s),Xa.radius+=r,e.ray.intersectsSphere(Xa)===!1)return;Cu.copy(s).invert(),Ec.copy(e.ray).applyMatrix4(Cu);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=i.index,u=i.attributes.position;if(c!==null){let p=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let x=p,g=f;x<g;x++){let m=c.getX(x);qa.fromBufferAttribute(u,m),Ru(qa,m,l,s,e,t,this)}}else{let p=Math.max(0,a.start),f=Math.min(u.count,a.start+a.count);for(let x=p,g=f;x<g;x++)qa.fromBufferAttribute(u,x),Ru(qa,x,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Ru(n,e,t,i,s,r,a){let o=Ec.distanceSqToPoint(n);if(o<t){let l=new D;Ec.closestPointToPoint(n,l),l.applyMatrix4(i);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var zr=class extends Zt{constructor(e,t,i,s,r,a,o,l,c){super(e,t,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Vr=class extends Zt{constructor(e,t,i=Pi,s,r,a,o=zt,l=zt,c,h=Ls,u=1){if(h!==Ls&&h!==$s)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let p={width:e,height:t,depth:u};super(p,s,r,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Fs(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Gr=class extends Zt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Hr=class n extends Ct{constructor(e=1,t=1,i=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:i,radialSegments:s,heightSegments:r},t=Math.max(0,t),i=Math.max(1,Math.floor(i)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],o=[],l=[],c=[],h=t/2,u=Math.PI/2*e,p=t,f=2*u+p,x=i*2+r,g=s+1,m=new D,d=new D;for(let y=0;y<=x;y++){let _=0,w=0,E=0,T=0;if(y<=i){let S=y/i,b=S*Math.PI/2;w=-h-e*Math.cos(b),E=e*Math.sin(b),T=-e*Math.cos(b),_=S*u}else if(y<=i+r){let S=(y-i)/r;w=-h+S*t,E=e,T=0,_=u+S*p}else{let S=(y-i-r)/i,b=S*Math.PI/2;w=h+e*Math.sin(b),E=e*Math.cos(b),T=e*Math.sin(b),_=u+p+S*u}let C=Math.max(0,Math.min(1,_/f)),L=0;y===0?L=.5/s:y===x&&(L=-.5/s);for(let S=0;S<=s;S++){let b=S/s,I=b*Math.PI*2,F=Math.sin(I),O=Math.cos(I);d.x=-E*O,d.y=w,d.z=E*F,o.push(d.x,d.y,d.z),m.set(-E*O,T,E*F),m.normalize(),l.push(m.x,m.y,m.z),c.push(b+L,C)}if(y>0){let S=(y-1)*g;for(let b=0;b<s;b++){let I=S+b,F=S+b+1,O=y*g+b,G=y*g+b+1;a.push(I,F,O),a.push(F,G,O)}}}this.setIndex(a),this.setAttribute("position",new at(o,3)),this.setAttribute("normal",new at(l,3)),this.setAttribute("uv",new at(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}};var Zi=class n extends Ct{constructor(e=1,t=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],p=[],f=[],x=0,g=[],m=i/2,d=0;y(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(h),this.setAttribute("position",new at(u,3)),this.setAttribute("normal",new at(p,3)),this.setAttribute("uv",new at(f,2));function y(){let w=new D,E=new D,T=0,C=(t-e)/i;for(let L=0;L<=r;L++){let S=[],b=L/r,I=b*(t-e)+e;for(let F=0;F<=s;F++){let O=F/s,G=O*l+o,Y=Math.sin(G),q=Math.cos(G);E.x=I*Y,E.y=-b*i+m,E.z=I*q,u.push(E.x,E.y,E.z),w.set(Y,C,q).normalize(),p.push(w.x,w.y,w.z),f.push(O,1-b),S.push(x++)}g.push(S)}for(let L=0;L<s;L++)for(let S=0;S<r;S++){let b=g[S][L],I=g[S+1][L],F=g[S+1][L+1],O=g[S][L+1];(e>0||S!==0)&&(h.push(b,I,O),T+=3),(t>0||S!==r-1)&&(h.push(I,F,O),T+=3)}c.addGroup(d,T,0),d+=T}function _(w){let E=x,T=new ze,C=new D,L=0,S=w===!0?e:t,b=w===!0?1:-1;for(let F=1;F<=s;F++)u.push(0,m*b,0),p.push(0,b,0),f.push(.5,.5),x++;let I=x;for(let F=0;F<=s;F++){let G=F/s*l+o,Y=Math.cos(G),q=Math.sin(G);C.x=S*q,C.y=m*b,C.z=S*Y,u.push(C.x,C.y,C.z),p.push(0,b,0),T.x=Y*.5+.5,T.y=q*.5*b+.5,f.push(T.x,T.y),x++}for(let F=0;F<s;F++){let O=E+F,G=I+F;w===!0?h.push(G,G+1,O):h.push(G+1,G,O),L+=3}c.addGroup(d,L,w===!0?1:2),d+=L}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Ws=class n extends Zi{constructor(e=1,t=1,i=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,i,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new n(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},ao=class n extends Ct{constructor(e=[],t=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:i,detail:s};let r=[],a=[];o(s),c(i),h(),this.setAttribute("position",new at(r,3)),this.setAttribute("normal",new at(r.slice(),3)),this.setAttribute("uv",new at(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(y){let _=new D,w=new D,E=new D;for(let T=0;T<t.length;T+=3)f(t[T+0],_),f(t[T+1],w),f(t[T+2],E),l(_,w,E,y)}function l(y,_,w,E){let T=E+1,C=[];for(let L=0;L<=T;L++){C[L]=[];let S=y.clone().lerp(w,L/T),b=_.clone().lerp(w,L/T),I=T-L;for(let F=0;F<=I;F++)F===0&&L===T?C[L][F]=S:C[L][F]=S.clone().lerp(b,F/I)}for(let L=0;L<T;L++)for(let S=0;S<2*(T-L)-1;S++){let b=Math.floor(S/2);S%2===0?(p(C[L][b+1]),p(C[L+1][b]),p(C[L][b])):(p(C[L][b+1]),p(C[L+1][b+1]),p(C[L+1][b]))}}function c(y){let _=new D;for(let w=0;w<r.length;w+=3)_.x=r[w+0],_.y=r[w+1],_.z=r[w+2],_.normalize().multiplyScalar(y),r[w+0]=_.x,r[w+1]=_.y,r[w+2]=_.z}function h(){let y=new D;for(let _=0;_<r.length;_+=3){y.x=r[_+0],y.y=r[_+1],y.z=r[_+2];let w=m(y)/2/Math.PI+.5,E=d(y)/Math.PI+.5;a.push(w,1-E)}x(),u()}function u(){for(let y=0;y<a.length;y+=6){let _=a[y+0],w=a[y+2],E=a[y+4],T=Math.max(_,w,E),C=Math.min(_,w,E);T>.9&&C<.1&&(_<.2&&(a[y+0]+=1),w<.2&&(a[y+2]+=1),E<.2&&(a[y+4]+=1))}}function p(y){r.push(y.x,y.y,y.z)}function f(y,_){let w=y*3;_.x=e[w+0],_.y=e[w+1],_.z=e[w+2]}function x(){let y=new D,_=new D,w=new D,E=new D,T=new ze,C=new ze,L=new ze;for(let S=0,b=0;S<r.length;S+=9,b+=6){y.set(r[S+0],r[S+1],r[S+2]),_.set(r[S+3],r[S+4],r[S+5]),w.set(r[S+6],r[S+7],r[S+8]),T.set(a[b+0],a[b+1]),C.set(a[b+2],a[b+3]),L.set(a[b+4],a[b+5]),E.copy(y).add(_).add(w).divideScalar(3);let I=m(E);g(T,b+0,y,I),g(C,b+2,_,I),g(L,b+4,w,I)}}function g(y,_,w,E){E<0&&y.x===1&&(a[_]=y.x-1),w.x===0&&w.z===0&&(a[_]=E/2/Math.PI+.5)}function m(y){return Math.atan2(y.z,-y.x)}function d(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.vertices,e.indices,e.radius,e.details)}};var Wr=class n extends ao{constructor(e=1,t=0){let i=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(i,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new n(e.radius,e.detail)}},Ji=class n extends Ct{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(i),l=Math.floor(s),c=o+1,h=l+1,u=e/o,p=t/l,f=[],x=[],g=[],m=[];for(let d=0;d<h;d++){let y=d*p-a;for(let _=0;_<c;_++){let w=_*u-r;x.push(w,-y,0),g.push(0,0,1),m.push(_/o),m.push(1-d/l)}}for(let d=0;d<l;d++)for(let y=0;y<o;y++){let _=y+c*d,w=y+c*(d+1),E=y+1+c*(d+1),T=y+1+c*d;f.push(_,w,T),f.push(w,E,T)}this.setIndex(f),this.setAttribute("position",new at(x,3)),this.setAttribute("normal",new at(g,3)),this.setAttribute("uv",new at(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}},Xr=class n extends Ct{constructor(e=.5,t=1,i=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:a},i=Math.max(3,i),s=Math.max(1,s);let o=[],l=[],c=[],h=[],u=e,p=(t-e)/s,f=new D,x=new ze;for(let g=0;g<=s;g++){for(let m=0;m<=i;m++){let d=r+m/i*a;f.x=u*Math.cos(d),f.y=u*Math.sin(d),l.push(f.x,f.y,f.z),c.push(0,0,1),x.x=(f.x/t+1)/2,x.y=(f.y/t+1)/2,h.push(x.x,x.y)}u+=p}for(let g=0;g<s;g++){let m=g*(i+1);for(let d=0;d<i;d++){let y=d+m,_=y,w=y+i+1,E=y+i+2,T=y+1;o.push(_,w,T),o.push(w,E,T)}}this.setIndex(o),this.setAttribute("position",new at(l,3)),this.setAttribute("normal",new at(c,3)),this.setAttribute("uv",new at(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var _n=class n extends Ct{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new D,p=new D,f=[],x=[],g=[],m=[];for(let d=0;d<=i;d++){let y=[],_=d/i,w=0;d===0&&a===0?w=.5/t:d===i&&l===Math.PI&&(w=-.5/t);for(let E=0;E<=t;E++){let T=E/t;u.x=-e*Math.cos(s+T*r)*Math.sin(a+_*o),u.y=e*Math.cos(a+_*o),u.z=e*Math.sin(s+T*r)*Math.sin(a+_*o),x.push(u.x,u.y,u.z),p.copy(u).normalize(),g.push(p.x,p.y,p.z),m.push(T+w,1-_),y.push(c++)}h.push(y)}for(let d=0;d<i;d++)for(let y=0;y<t;y++){let _=h[d][y+1],w=h[d][y],E=h[d+1][y],T=h[d+1][y+1];(d!==0||a>0)&&f.push(_,w,T),(d!==i-1||l<Math.PI)&&f.push(w,E,T)}this.setIndex(f),this.setAttribute("position",new at(x,3)),this.setAttribute("normal",new at(g,3)),this.setAttribute("uv",new at(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var qr=class n extends Ct{constructor(e=1,t=.4,i=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:s,arc:r},i=Math.floor(i),s=Math.floor(s);let a=[],o=[],l=[],c=[],h=new D,u=new D,p=new D;for(let f=0;f<=i;f++)for(let x=0;x<=s;x++){let g=x/s*r,m=f/i*Math.PI*2;u.x=(e+t*Math.cos(m))*Math.cos(g),u.y=(e+t*Math.cos(m))*Math.sin(g),u.z=t*Math.sin(m),o.push(u.x,u.y,u.z),h.x=e*Math.cos(g),h.y=e*Math.sin(g),p.subVectors(u,h).normalize(),l.push(p.x,p.y,p.z),c.push(x/s),c.push(f/i)}for(let f=1;f<=i;f++)for(let x=1;x<=s;x++){let g=(s+1)*f+x-1,m=(s+1)*(f-1)+x-1,d=(s+1)*(f-1)+x,y=(s+1)*f+x;a.push(g,m,y),a.push(m,d,y)}this.setIndex(a),this.setAttribute("position",new at(o,3)),this.setAttribute("normal",new at(l,3)),this.setAttribute("uv",new at(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var ui=class extends Dn{constructor(e){super(),this.isMeshToonMaterial=!0,this.defines={TOON:""},this.type="MeshToonMaterial",this.color=new Ce(16777215),this.map=null,this.gradientMap=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ce(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=dl,this.normalScale=new ze(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.gradientMap=e.gradientMap,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.alphaMap=e.alphaMap,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var $r=class extends Dn{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ce(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ce(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=dl,this.normalScale=new ze(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new cn,this.combine=Eo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},oo=class extends Dn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=hd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},lo=class extends Dn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function $a(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function bm(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}var Ki=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=t[++i],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=t[--i-1],e>=r)break e}a=i,i=0;break t}break n}for(;i<a;){let o=i+a>>>1;e<t[o]?a=o:i=o+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=i[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},co=class extends Ki{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Sc,endingEnd:Sc}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case wc:r=e,o=2*t-i;break;case Tc:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case wc:a=e,l=2*i-t;break;case Tc:a=1,l=i+s[1]-s[0];break;default:a=e-1,l=t}let c=(i-t)*.5,h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,p=this._weightPrev,f=this._weightNext,x=(i-t)/(s-t),g=x*x,m=g*x,d=-p*m+2*p*g-p*x,y=(1+p)*m+(-1.5-2*p)*g+(-.5+p)*x+1,_=(-1-f)*m+(1.5+f)*g+.5*x,w=f*m-f*g;for(let E=0;E!==o;++E)r[E]=d*a[h+E]+y*a[c+E]+_*a[l+E]+w*a[u+E];return r}},ho=class extends Ki{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(i-t)/(s-t),u=1-h;for(let p=0;p!==o;++p)r[p]=a[c+p]*u+a[l+p]*h;return r}},uo=class extends Ki{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},hn=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=$a(t,this.TimeBufferType),this.values=$a(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:$a(e.times,Array),values:$a(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s)}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new uo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new ho(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new co(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case wr:t=this.InterpolantFactoryMethodDiscrete;break;case Qa:t=this.InterpolantFactoryMethodLinear;break;case Ya:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Fe("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return wr;case this.InterpolantFactoryMethodLinear:return Qa;case this.InterpolantFactoryMethodSmooth:return Ya}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e}return this}trim(e,t){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<e;)++r;for(;a!==-1&&i[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(qe("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(qe("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){qe("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){qe("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&bm(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){qe("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Ya,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(s)l=!0;else{let u=o*i,p=u-i,f=u+i;for(let x=0;x!==i;++x){let g=t[u+x];if(g!==t[p+x]||g!==t[f+x]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let u=o*i,p=a*i;for(let f=0;f!==i;++f)t[p+f]=t[u+f]}++a}}if(r>0){e[a]=e[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};hn.prototype.ValueTypeName="";hn.prototype.TimeBufferType=Float32Array;hn.prototype.ValueBufferType=Float32Array;hn.prototype.DefaultInterpolation=Qa;var Ai=class extends hn{constructor(e,t,i){super(e,t,i)}};Ai.prototype.ValueTypeName="bool";Ai.prototype.ValueBufferType=Array;Ai.prototype.DefaultInterpolation=wr;Ai.prototype.InterpolantFactoryMethodLinear=void 0;Ai.prototype.InterpolantFactoryMethodSmooth=void 0;var fo=class extends hn{constructor(e,t,i,s){super(e,t,i,s)}};fo.prototype.ValueTypeName="color";var po=class extends hn{constructor(e,t,i,s){super(e,t,i,s)}};po.prototype.ValueTypeName="number";var mo=class extends Ki{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-t)/(s-t),c=e*o;for(let h=c+o;c!==h;c+=4)gn.slerpFlat(r,0,a,c-o,a,c,l);return r}},Yr=class extends hn{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new mo(this.times,this.values,this.getValueSize(),e)}};Yr.prototype.ValueTypeName="quaternion";Yr.prototype.InterpolantFactoryMethodSmooth=void 0;var Ei=class extends hn{constructor(e,t,i){super(e,t,i)}};Ei.prototype.ValueTypeName="string";Ei.prototype.ValueBufferType=Array;Ei.prototype.DefaultInterpolation=wr;Ei.prototype.InterpolantFactoryMethodLinear=void 0;Ei.prototype.InterpolantFactoryMethodSmooth=void 0;var xo=class extends hn{constructor(e,t,i,s){super(e,t,i,s)}};xo.prototype.ValueTypeName="vector";var go=class{constructor(e,t,i){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,p=c.length;u<p;u+=2){let f=c[u],x=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return x}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Td=new go,yo=class{constructor(e){this.manager=e!==void 0?e:Td,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};yo.DEFAULT_MATERIAL_NAME="__DEFAULT";var Zr=class extends Pt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ce(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},Jr=class extends Zr{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Pt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ce(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},bc=new $e,Pu=new D,Iu=new D,Cc=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ze(512,512),this.mapType=Fn,this.map=null,this.mapPass=null,this.matrix=new $e,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Gs,this._frameExtents=new ze(1,1),this._viewportCount=1,this._viewports=[new gt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,i=this.matrix;Pu.setFromMatrixPosition(e.matrixWorld),t.position.copy(Pu),Iu.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Iu),t.updateMatrixWorld(),bc.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(bc,t.coordinateSystem,t.reversedDepth),t.reversedDepth?i.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(bc)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var Kr=class extends Lr{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,a=i+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Rc=class extends Cc{constructor(){super(new Kr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},jr=class extends Zr{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Pt.DEFAULT_UP),this.updateMatrix(),this.target=new Pt,this.shadow=new Rc}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var vo=class extends Xt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var $c="\\[\\]\\.:\\/",Mm=new RegExp("["+$c+"]","g"),Yc="[^"+$c+"]",Sm="[^"+$c.replace("\\.","")+"]",wm=/((?:WC+[\/:])*)/.source.replace("WC",Yc),Tm=/(WCOD+)?/.source.replace("WCOD",Sm),Am=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Yc),Em=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Yc),Cm=new RegExp("^"+wm+Tm+Am+Em+"$"),Rm=["material","materials","bones","map"],Pc=class{constructor(e,t,i){let s=i||vt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},vt=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Mm,"")}static parseTrackName(e){let t=Cm.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);Rm.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=i(o.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Fe("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){qe("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){qe("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){qe("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){qe("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){qe("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){qe("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){qe("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=t.nodeName;qe("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){qe("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){qe("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};vt.Composite=Pc;vt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};vt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};vt.prototype.GetterByBindingType=[vt.prototype._getValue_direct,vt.prototype._getValue_array,vt.prototype._getValue_arrayElement,vt.prototype._getValue_toArray];vt.prototype.SetterByBindingTypeAndVersioning=[[vt.prototype._setValue_direct,vt.prototype._setValue_direct_setNeedsUpdate,vt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[vt.prototype._setValue_array,vt.prototype._setValue_array_setNeedsUpdate,vt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[vt.prototype._setValue_arrayElement,vt.prototype._setValue_arrayElement_setNeedsUpdate,vt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[vt.prototype._setValue_fromArray,vt.prototype._setValue_fromArray_setNeedsUpdate,vt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var r_=new Float32Array(1);function Zc(n,e,t,i){let s=Pm(i);switch(t){case Bc:return n*e;case ts:return n*e/s.components*s.byteLength;case Uo:return n*e/s.components*s.byteLength;case No:return n*e*2/s.components*s.byteLength;case Fo:return n*e*2/s.components*s.byteLength;case zc:return n*e*3/s.components*s.byteLength;case dn:return n*e*4/s.components*s.byteLength;case ko:return n*e*4/s.components*s.byteLength;case na:case ia:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case sa:case ra:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Bo:case Vo:return Math.max(n,16)*Math.max(e,8)/4;case Oo:case zo:return Math.max(n,8)*Math.max(e,8)/2;case Go:case Ho:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Wo:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Xo:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case qo:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case $o:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case Yo:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case Zo:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case Jo:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Ko:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case jo:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case Qo:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case el:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case tl:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case nl:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case il:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case sl:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case rl:case al:case ol:return Math.ceil(n/4)*Math.ceil(e/4)*16;case ll:case cl:return Math.ceil(n/4)*Math.ceil(e/4)*8;case hl:case ul:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Pm(n){switch(n){case Fn:case Nc:return{byteLength:1,components:1};case Xs:case Fc:case es:return{byteLength:2,components:1};case Lo:case Do:return{byteLength:2,components:4};case Pi:case Io:case bn:return{byteLength:4,components:1};case kc:case Oc:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"181"}}));typeof window<"u"&&(window.__THREE__?Fe("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="181");function Yd(){let n=null,e=!1,t=null,i=null;function s(r,a){t(r,a),i=n.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function Nm(n){let e=new WeakMap;function t(o,l){let c=o.array,h=o.usage,u=c.byteLength,p=n.createBuffer();n.bindBuffer(l,p),n.bufferData(l,c,h),o.onUploadCallback();let f;if(c instanceof Float32Array)f=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=n.HALF_FLOAT:f=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=n.SHORT;else if(c instanceof Uint32Array)f=n.UNSIGNED_INT;else if(c instanceof Int32Array)f=n.INT;else if(c instanceof Int8Array)f=n.BYTE;else if(c instanceof Uint8Array)f=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:p,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function i(o,l,c){let h=l.array,u=l.updateRanges;if(n.bindBuffer(c,o),u.length===0)n.bufferSubData(c,0,h);else{u.sort((f,x)=>f.start-x.start);let p=0;for(let f=1;f<u.length;f++){let x=u[p],g=u[f];g.start<=x.start+x.count+1?x.count=Math.max(x.count,g.start+g.count-x.start):(++p,u[p]=g)}u.length=p+1;for(let f=0,x=u.length;f<x;f++){let g=u[f];n.bufferSubData(c,g.start*h.BYTES_PER_ELEMENT,h,g.start,g.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(n.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var Fm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,km=`#ifdef USE_ALPHAHASH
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
#endif`,Om=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Bm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,zm=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Vm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Gm=`#ifdef USE_AOMAP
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
#endif`,Hm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Wm=`#ifdef USE_BATCHING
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
#endif`,Xm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,qm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,$m=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Ym=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Zm=`#ifdef USE_IRIDESCENCE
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
#endif`,Jm=`#ifdef USE_BUMPMAP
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
#endif`,Km=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,jm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Qm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,e0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,t0=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,n0=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,i0=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,s0=`#if defined( USE_COLOR_ALPHA )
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
#endif`,r0=`#define PI 3.141592653589793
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
} // validated`,a0=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,o0=`vec3 transformedNormal = objectNormal;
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
#endif`,l0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,c0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,h0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,u0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,d0="gl_FragColor = linearToOutputTexel( gl_FragColor );",f0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,p0=`#ifdef USE_ENVMAP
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
#endif`,m0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,x0=`#ifdef USE_ENVMAP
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
#endif`,g0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,y0=`#ifdef USE_ENVMAP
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
#endif`,v0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,_0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,b0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,M0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,S0=`#ifdef USE_GRADIENTMAP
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
}`,w0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,T0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,A0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,E0=`uniform bool receiveShadow;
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
#endif`,C0=`#ifdef USE_ENVMAP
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
#endif`,R0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,P0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,I0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,L0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,D0=`PhysicalMaterial material;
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
#endif`,U0=`uniform sampler2D dfgLUT;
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
}`,N0=`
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
#endif`,F0=`#if defined( RE_IndirectDiffuse )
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
#endif`,k0=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,O0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,B0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,z0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,V0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,G0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,H0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,W0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,X0=`#if defined( USE_POINTS_UV )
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
#endif`,q0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,$0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Y0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Z0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,J0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,K0=`#ifdef USE_MORPHTARGETS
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
#endif`,j0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Q0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,ex=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,tx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,nx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ix=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,sx=`#ifdef USE_NORMALMAP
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
#endif`,rx=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,ax=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,ox=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,lx=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,cx=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,hx=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,ux=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,dx=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,fx=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,px=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,mx=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,xx=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,gx=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,yx=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,vx=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,_x=`float getShadowMask() {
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
}`,bx=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Mx=`#ifdef USE_SKINNING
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
#endif`,Sx=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,wx=`#ifdef USE_SKINNING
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
#endif`,Tx=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Ax=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Ex=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Cx=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Rx=`#ifdef USE_TRANSMISSION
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
#endif`,Px=`#ifdef USE_TRANSMISSION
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
#endif`,Ix=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Lx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Dx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Ux=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Nx=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Fx=`uniform sampler2D t2D;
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
}`,kx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ox=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Bx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,zx=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Vx=`#include <common>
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
}`,Gx=`#if DEPTH_PACKING == 3200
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
}`,Hx=`#define DISTANCE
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
}`,Wx=`#define DISTANCE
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
}`,Xx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,qx=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,$x=`uniform float scale;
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
}`,Yx=`uniform vec3 diffuse;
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
}`,Zx=`#include <common>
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
}`,Jx=`uniform vec3 diffuse;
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
}`,Kx=`#define LAMBERT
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
}`,jx=`#define LAMBERT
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
}`,Qx=`#define MATCAP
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
}`,eg=`#define MATCAP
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
}`,tg=`#define NORMAL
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
}`,ng=`#define NORMAL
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
}`,ig=`#define PHONG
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
}`,sg=`#define PHONG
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
}`,rg=`#define STANDARD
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
}`,ag=`#define STANDARD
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
}`,og=`#define TOON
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
}`,lg=`#define TOON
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
}`,cg=`uniform float size;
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
}`,hg=`uniform vec3 diffuse;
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
}`,ug=`#include <common>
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
}`,dg=`uniform vec3 color;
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
}`,fg=`uniform float rotation;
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
}`,pg=`uniform vec3 diffuse;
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
}`,Xe={alphahash_fragment:Fm,alphahash_pars_fragment:km,alphamap_fragment:Om,alphamap_pars_fragment:Bm,alphatest_fragment:zm,alphatest_pars_fragment:Vm,aomap_fragment:Gm,aomap_pars_fragment:Hm,batching_pars_vertex:Wm,batching_vertex:Xm,begin_vertex:qm,beginnormal_vertex:$m,bsdfs:Ym,iridescence_fragment:Zm,bumpmap_pars_fragment:Jm,clipping_planes_fragment:Km,clipping_planes_pars_fragment:jm,clipping_planes_pars_vertex:Qm,clipping_planes_vertex:e0,color_fragment:t0,color_pars_fragment:n0,color_pars_vertex:i0,color_vertex:s0,common:r0,cube_uv_reflection_fragment:a0,defaultnormal_vertex:o0,displacementmap_pars_vertex:l0,displacementmap_vertex:c0,emissivemap_fragment:h0,emissivemap_pars_fragment:u0,colorspace_fragment:d0,colorspace_pars_fragment:f0,envmap_fragment:p0,envmap_common_pars_fragment:m0,envmap_pars_fragment:x0,envmap_pars_vertex:g0,envmap_physical_pars_fragment:C0,envmap_vertex:y0,fog_vertex:v0,fog_pars_vertex:_0,fog_fragment:b0,fog_pars_fragment:M0,gradientmap_pars_fragment:S0,lightmap_pars_fragment:w0,lights_lambert_fragment:T0,lights_lambert_pars_fragment:A0,lights_pars_begin:E0,lights_toon_fragment:R0,lights_toon_pars_fragment:P0,lights_phong_fragment:I0,lights_phong_pars_fragment:L0,lights_physical_fragment:D0,lights_physical_pars_fragment:U0,lights_fragment_begin:N0,lights_fragment_maps:F0,lights_fragment_end:k0,logdepthbuf_fragment:O0,logdepthbuf_pars_fragment:B0,logdepthbuf_pars_vertex:z0,logdepthbuf_vertex:V0,map_fragment:G0,map_pars_fragment:H0,map_particle_fragment:W0,map_particle_pars_fragment:X0,metalnessmap_fragment:q0,metalnessmap_pars_fragment:$0,morphinstance_vertex:Y0,morphcolor_vertex:Z0,morphnormal_vertex:J0,morphtarget_pars_vertex:K0,morphtarget_vertex:j0,normal_fragment_begin:Q0,normal_fragment_maps:ex,normal_pars_fragment:tx,normal_pars_vertex:nx,normal_vertex:ix,normalmap_pars_fragment:sx,clearcoat_normal_fragment_begin:rx,clearcoat_normal_fragment_maps:ax,clearcoat_pars_fragment:ox,iridescence_pars_fragment:lx,opaque_fragment:cx,packing:hx,premultiplied_alpha_fragment:ux,project_vertex:dx,dithering_fragment:fx,dithering_pars_fragment:px,roughnessmap_fragment:mx,roughnessmap_pars_fragment:xx,shadowmap_pars_fragment:gx,shadowmap_pars_vertex:yx,shadowmap_vertex:vx,shadowmask_pars_fragment:_x,skinbase_vertex:bx,skinning_pars_vertex:Mx,skinning_vertex:Sx,skinnormal_vertex:wx,specularmap_fragment:Tx,specularmap_pars_fragment:Ax,tonemapping_fragment:Ex,tonemapping_pars_fragment:Cx,transmission_fragment:Rx,transmission_pars_fragment:Px,uv_pars_fragment:Ix,uv_pars_vertex:Lx,uv_vertex:Dx,worldpos_vertex:Ux,background_vert:Nx,background_frag:Fx,backgroundCube_vert:kx,backgroundCube_frag:Ox,cube_vert:Bx,cube_frag:zx,depth_vert:Vx,depth_frag:Gx,distanceRGBA_vert:Hx,distanceRGBA_frag:Wx,equirect_vert:Xx,equirect_frag:qx,linedashed_vert:$x,linedashed_frag:Yx,meshbasic_vert:Zx,meshbasic_frag:Jx,meshlambert_vert:Kx,meshlambert_frag:jx,meshmatcap_vert:Qx,meshmatcap_frag:eg,meshnormal_vert:tg,meshnormal_frag:ng,meshphong_vert:ig,meshphong_frag:sg,meshphysical_vert:rg,meshphysical_frag:ag,meshtoon_vert:og,meshtoon_frag:lg,points_vert:cg,points_frag:hg,shadow_vert:ug,shadow_frag:dg,sprite_vert:fg,sprite_frag:pg},ue={common:{diffuse:{value:new Ce(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new We},alphaMap:{value:null},alphaMapTransform:{value:new We},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new We}},envmap:{envMap:{value:null},envMapRotation:{value:new We},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new We}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new We}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new We},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new We},normalScale:{value:new ze(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new We},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new We}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new We}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new We}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ce(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ce(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new We},alphaTest:{value:0},uvTransform:{value:new We}},sprite:{diffuse:{value:new Ce(16777215)},opacity:{value:1},center:{value:new ze(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new We},alphaMap:{value:null},alphaMapTransform:{value:new We},alphaTest:{value:0}}},Zn={basic:{uniforms:qt([ue.common,ue.specularmap,ue.envmap,ue.aomap,ue.lightmap,ue.fog]),vertexShader:Xe.meshbasic_vert,fragmentShader:Xe.meshbasic_frag},lambert:{uniforms:qt([ue.common,ue.specularmap,ue.envmap,ue.aomap,ue.lightmap,ue.emissivemap,ue.bumpmap,ue.normalmap,ue.displacementmap,ue.fog,ue.lights,{emissive:{value:new Ce(0)}}]),vertexShader:Xe.meshlambert_vert,fragmentShader:Xe.meshlambert_frag},phong:{uniforms:qt([ue.common,ue.specularmap,ue.envmap,ue.aomap,ue.lightmap,ue.emissivemap,ue.bumpmap,ue.normalmap,ue.displacementmap,ue.fog,ue.lights,{emissive:{value:new Ce(0)},specular:{value:new Ce(1118481)},shininess:{value:30}}]),vertexShader:Xe.meshphong_vert,fragmentShader:Xe.meshphong_frag},standard:{uniforms:qt([ue.common,ue.envmap,ue.aomap,ue.lightmap,ue.emissivemap,ue.bumpmap,ue.normalmap,ue.displacementmap,ue.roughnessmap,ue.metalnessmap,ue.fog,ue.lights,{emissive:{value:new Ce(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag},toon:{uniforms:qt([ue.common,ue.aomap,ue.lightmap,ue.emissivemap,ue.bumpmap,ue.normalmap,ue.displacementmap,ue.gradientmap,ue.fog,ue.lights,{emissive:{value:new Ce(0)}}]),vertexShader:Xe.meshtoon_vert,fragmentShader:Xe.meshtoon_frag},matcap:{uniforms:qt([ue.common,ue.bumpmap,ue.normalmap,ue.displacementmap,ue.fog,{matcap:{value:null}}]),vertexShader:Xe.meshmatcap_vert,fragmentShader:Xe.meshmatcap_frag},points:{uniforms:qt([ue.points,ue.fog]),vertexShader:Xe.points_vert,fragmentShader:Xe.points_frag},dashed:{uniforms:qt([ue.common,ue.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Xe.linedashed_vert,fragmentShader:Xe.linedashed_frag},depth:{uniforms:qt([ue.common,ue.displacementmap]),vertexShader:Xe.depth_vert,fragmentShader:Xe.depth_frag},normal:{uniforms:qt([ue.common,ue.bumpmap,ue.normalmap,ue.displacementmap,{opacity:{value:1}}]),vertexShader:Xe.meshnormal_vert,fragmentShader:Xe.meshnormal_frag},sprite:{uniforms:qt([ue.sprite,ue.fog]),vertexShader:Xe.sprite_vert,fragmentShader:Xe.sprite_frag},background:{uniforms:{uvTransform:{value:new We},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Xe.background_vert,fragmentShader:Xe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new We}},vertexShader:Xe.backgroundCube_vert,fragmentShader:Xe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Xe.cube_vert,fragmentShader:Xe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Xe.equirect_vert,fragmentShader:Xe.equirect_frag},distanceRGBA:{uniforms:qt([ue.common,ue.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Xe.distanceRGBA_vert,fragmentShader:Xe.distanceRGBA_frag},shadow:{uniforms:qt([ue.lights,ue.fog,{color:{value:new Ce(0)},opacity:{value:1}}]),vertexShader:Xe.shadow_vert,fragmentShader:Xe.shadow_frag}};Zn.physical={uniforms:qt([Zn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new We},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new We},clearcoatNormalScale:{value:new ze(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new We},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new We},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new We},sheen:{value:0},sheenColor:{value:new Ce(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new We},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new We},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new We},transmissionSamplerSize:{value:new ze},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new We},attenuationDistance:{value:0},attenuationColor:{value:new Ce(0)},specularColor:{value:new Ce(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new We},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new We},anisotropyVector:{value:new ze},anisotropyMap:{value:null},anisotropyMapTransform:{value:new We}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag};var fl={r:0,b:0,g:0},is=new cn,mg=new $e;function xg(n,e,t,i,s,r,a){let o=new Ce(0),l=r===!0?0:1,c,h,u=null,p=0,f=null;function x(_){let w=_.isScene===!0?_.background:null;return w&&w.isTexture&&(w=(_.backgroundBlurriness>0?t:e).get(w)),w}function g(_){let w=!1,E=x(_);E===null?d(o,l):E&&E.isColor&&(d(E,1),w=!0);let T=n.xr.getEnvironmentBlendMode();T==="additive"?i.buffers.color.setClear(0,0,0,1,a):T==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||w)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function m(_,w){let E=x(w);E&&(E.isCubeTexture||E.mapping===ea)?(h===void 0&&(h=new rt(new Un(1,1,1),new yn({name:"BackgroundCubeMaterial",uniforms:ns(Zn.backgroundCube.uniforms),vertexShader:Zn.backgroundCube.vertexShader,fragmentShader:Zn.backgroundCube.fragmentShader,side:kt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(T,C,L){this.matrixWorld.copyPosition(L.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),is.copy(w.backgroundRotation),is.x*=-1,is.y*=-1,is.z*=-1,E.isCubeTexture&&E.isRenderTargetTexture===!1&&(is.y*=-1,is.z*=-1),h.material.uniforms.envMap.value=E,h.material.uniforms.flipEnvMap.value=E.isCubeTexture&&E.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=w.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(mg.makeRotationFromEuler(is)),h.material.toneMapped=it.getTransfer(E.colorSpace)!==lt,(u!==E||p!==E.version||f!==n.toneMapping)&&(h.material.needsUpdate=!0,u=E,p=E.version,f=n.toneMapping),h.layers.enableAll(),_.unshift(h,h.geometry,h.material,0,0,null)):E&&E.isTexture&&(c===void 0&&(c=new rt(new Ji(2,2),new yn({name:"BackgroundMaterial",uniforms:ns(Zn.background.uniforms),vertexShader:Zn.background.vertexShader,fragmentShader:Zn.background.fragmentShader,side:li,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=E,c.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,c.material.toneMapped=it.getTransfer(E.colorSpace)!==lt,E.matrixAutoUpdate===!0&&E.updateMatrix(),c.material.uniforms.uvTransform.value.copy(E.matrix),(u!==E||p!==E.version||f!==n.toneMapping)&&(c.material.needsUpdate=!0,u=E,p=E.version,f=n.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null))}function d(_,w){_.getRGB(fl,qc(n)),i.buffers.color.setClear(fl.r,fl.g,fl.b,w,a)}function y(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(_,w=1){o.set(_),l=w,d(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(_){l=_,d(o,l)},render:g,addToRenderList:m,dispose:y}}function gg(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=p(null),r=s,a=!1;function o(b,I,F,O,G){let Y=!1,q=u(O,F,I);r!==q&&(r=q,c(r.object)),Y=f(b,O,F,G),Y&&x(b,O,F,G),G!==null&&e.update(G,n.ELEMENT_ARRAY_BUFFER),(Y||a)&&(a=!1,w(b,I,F,O),G!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(G).buffer))}function l(){return n.createVertexArray()}function c(b){return n.bindVertexArray(b)}function h(b){return n.deleteVertexArray(b)}function u(b,I,F){let O=F.wireframe===!0,G=i[b.id];G===void 0&&(G={},i[b.id]=G);let Y=G[I.id];Y===void 0&&(Y={},G[I.id]=Y);let q=Y[O];return q===void 0&&(q=p(l()),Y[O]=q),q}function p(b){let I=[],F=[],O=[];for(let G=0;G<t;G++)I[G]=0,F[G]=0,O[G]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:I,enabledAttributes:F,attributeDivisors:O,object:b,attributes:{},index:null}}function f(b,I,F,O){let G=r.attributes,Y=I.attributes,q=0,oe=F.getAttributes();for(let X in oe)if(oe[X].location>=0){let he=G[X],Pe=Y[X];if(Pe===void 0&&(X==="instanceMatrix"&&b.instanceMatrix&&(Pe=b.instanceMatrix),X==="instanceColor"&&b.instanceColor&&(Pe=b.instanceColor)),he===void 0||he.attribute!==Pe||Pe&&he.data!==Pe.data)return!0;q++}return r.attributesNum!==q||r.index!==O}function x(b,I,F,O){let G={},Y=I.attributes,q=0,oe=F.getAttributes();for(let X in oe)if(oe[X].location>=0){let he=Y[X];he===void 0&&(X==="instanceMatrix"&&b.instanceMatrix&&(he=b.instanceMatrix),X==="instanceColor"&&b.instanceColor&&(he=b.instanceColor));let Pe={};Pe.attribute=he,he&&he.data&&(Pe.data=he.data),G[X]=Pe,q++}r.attributes=G,r.attributesNum=q,r.index=O}function g(){let b=r.newAttributes;for(let I=0,F=b.length;I<F;I++)b[I]=0}function m(b){d(b,0)}function d(b,I){let F=r.newAttributes,O=r.enabledAttributes,G=r.attributeDivisors;F[b]=1,O[b]===0&&(n.enableVertexAttribArray(b),O[b]=1),G[b]!==I&&(n.vertexAttribDivisor(b,I),G[b]=I)}function y(){let b=r.newAttributes,I=r.enabledAttributes;for(let F=0,O=I.length;F<O;F++)I[F]!==b[F]&&(n.disableVertexAttribArray(F),I[F]=0)}function _(b,I,F,O,G,Y,q){q===!0?n.vertexAttribIPointer(b,I,F,G,Y):n.vertexAttribPointer(b,I,F,O,G,Y)}function w(b,I,F,O){g();let G=O.attributes,Y=F.getAttributes(),q=I.defaultAttributeValues;for(let oe in Y){let X=Y[oe];if(X.location>=0){let re=G[oe];if(re===void 0&&(oe==="instanceMatrix"&&b.instanceMatrix&&(re=b.instanceMatrix),oe==="instanceColor"&&b.instanceColor&&(re=b.instanceColor)),re!==void 0){let he=re.normalized,Pe=re.itemSize,tt=e.get(re);if(tt===void 0)continue;let ct=tt.buffer,pt=tt.type,mt=tt.bytesPerElement,Z=pt===n.INT||pt===n.UNSIGNED_INT||re.gpuType===Io;if(re.isInterleavedBufferAttribute){let j=re.data,ye=j.stride,He=re.offset;if(j.isInstancedInterleavedBuffer){for(let Ae=0;Ae<X.locationSize;Ae++)d(X.location+Ae,j.meshPerAttribute);b.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let Ae=0;Ae<X.locationSize;Ae++)m(X.location+Ae);n.bindBuffer(n.ARRAY_BUFFER,ct);for(let Ae=0;Ae<X.locationSize;Ae++)_(X.location+Ae,Pe/X.locationSize,pt,he,ye*mt,(He+Pe/X.locationSize*Ae)*mt,Z)}else{if(re.isInstancedBufferAttribute){for(let j=0;j<X.locationSize;j++)d(X.location+j,re.meshPerAttribute);b.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=re.meshPerAttribute*re.count)}else for(let j=0;j<X.locationSize;j++)m(X.location+j);n.bindBuffer(n.ARRAY_BUFFER,ct);for(let j=0;j<X.locationSize;j++)_(X.location+j,Pe/X.locationSize,pt,he,Pe*mt,Pe/X.locationSize*j*mt,Z)}}else if(q!==void 0){let he=q[oe];if(he!==void 0)switch(he.length){case 2:n.vertexAttrib2fv(X.location,he);break;case 3:n.vertexAttrib3fv(X.location,he);break;case 4:n.vertexAttrib4fv(X.location,he);break;default:n.vertexAttrib1fv(X.location,he)}}}}y()}function E(){L();for(let b in i){let I=i[b];for(let F in I){let O=I[F];for(let G in O)h(O[G].object),delete O[G];delete I[F]}delete i[b]}}function T(b){if(i[b.id]===void 0)return;let I=i[b.id];for(let F in I){let O=I[F];for(let G in O)h(O[G].object),delete O[G];delete I[F]}delete i[b.id]}function C(b){for(let I in i){let F=i[I];if(F[b.id]===void 0)continue;let O=F[b.id];for(let G in O)h(O[G].object),delete O[G];delete F[b.id]}}function L(){S(),a=!0,r!==s&&(r=s,c(r.object))}function S(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:L,resetDefaultState:S,dispose:E,releaseStatesOfGeometry:T,releaseStatesOfProgram:C,initAttributes:g,enableAttribute:m,disableUnusedAttributes:y}}function yg(n,e,t){let i;function s(c){i=c}function r(c,h){n.drawArrays(i,c,h),t.update(h,i,1)}function a(c,h,u){u!==0&&(n.drawArraysInstanced(i,c,h,u),t.update(h,i,u))}function o(c,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,h,0,u);let f=0;for(let x=0;x<u;x++)f+=h[x];t.update(f,i,1)}function l(c,h,u,p){if(u===0)return;let f=e.get("WEBGL_multi_draw");if(f===null)for(let x=0;x<c.length;x++)a(c[x],h[x],p[x]);else{f.multiDrawArraysInstancedWEBGL(i,c,0,h,0,p,0,u);let x=0;for(let g=0;g<u;g++)x+=h[g]*p[g];t.update(x,i,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function vg(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let C=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(C.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(C){return!(C!==dn&&i.convert(C)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(C){let L=C===es&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(C!==Fn&&i.convert(C)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&C!==bn&&!L)}function l(C){if(C==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";C="mediump"}return C==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(Fe("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.logarithmicDepthBuffer===!0,p=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),d=n.getParameter(n.MAX_VERTEX_ATTRIBS),y=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),_=n.getParameter(n.MAX_VARYING_VECTORS),w=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),E=x>0,T=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:p,maxTextures:f,maxVertexTextures:x,maxTextureSize:g,maxCubemapSize:m,maxAttributes:d,maxVertexUniforms:y,maxVaryings:_,maxFragmentUniforms:w,vertexTextures:E,maxSamples:T}}function _g(n){let e=this,t=null,i=0,s=!1,r=!1,a=new Gn,o=new We,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,p){let f=u.length!==0||p||i!==0||s;return s=p,i=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,p){t=h(u,p,0)},this.setState=function(u,p,f){let x=u.clippingPlanes,g=u.clipIntersection,m=u.clipShadows,d=n.get(u);if(!s||x===null||x.length===0||r&&!m)r?h(null):c();else{let y=r?0:i,_=y*4,w=d.clippingState||null;l.value=w,w=h(x,p,_,f);for(let E=0;E!==_;++E)w[E]=t[E];d.clippingState=w,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(u,p,f,x){let g=u!==null?u.length:0,m=null;if(g!==0){if(m=l.value,x!==!0||m===null){let d=f+g*4,y=p.matrixWorldInverse;o.getNormalMatrix(y),(m===null||m.length<d)&&(m=new Float32Array(d));for(let _=0,w=f;_!==g;++_,w+=4)a.copy(u[_]).applyMatrix4(y,o),a.normal.toArray(m,w),m[w+3]=a.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=g,e.numIntersection=0,m}}function bg(n){let e=new WeakMap;function t(a,o){return o===Co?a.mapping=ji:o===Ro&&(a.mapping=Qi),a}function i(a){if(a&&a.isTexture){let o=a.mapping;if(o===Co||o===Ro)if(e.has(a)){let l=e.get(a).texture;return t(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new ro(l.height);return c.fromEquirectangularTexture(n,a),e.set(a,c),a.addEventListener("dispose",s),t(c.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function r(){e=new WeakMap}return{get:i,dispose:r}}var Ii=4,Ad=[.125,.215,.35,.446,.526,.582],rs=20,Mg=512,aa=new Kr,Ed=new Ce,Jc=null,Kc=0,jc=0,Qc=!1,Sg=new D,ml=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){let{size:a=256,position:o=Sg}=r;Jc=this._renderer.getRenderTarget(),Kc=this._renderer.getActiveCubeFace(),jc=this._renderer.getActiveMipmapLevel(),Qc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,i,s,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Pd(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Rd(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(Jc,Kc,jc),this._renderer.xr.enabled=Qc,e.scissorTest=!1,Ys(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===ji||e.mapping===Qi?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Jc=this._renderer.getRenderTarget(),Kc=this._renderer.getActiveCubeFace(),jc=this._renderer.getActiveMipmapLevel(),Qc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:on,minFilter:on,generateMipmaps:!1,type:es,format:dn,colorSpace:qi,depthBuffer:!1},s=Cd(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Cd(e,t,i);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=wg(r)),this._blurMaterial=Ag(r,e,t)}return s}_compileMaterial(e){let t=new rt(new Ct,e);this._renderer.compile(t,aa)}_sceneToCubeUV(e,t,i,s,r){let l=new Xt(90,1,t,i),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,p=u.autoClear,f=u.toneMapping;u.getClearColor(Ed),u.toneMapping=Nn,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(s),u.clearDepth(),u.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new rt(new Un,new Vt({name:"PMREM.Background",side:kt,depthWrite:!1,depthTest:!1})));let g=this._backgroundBox,m=g.material,d=!1,y=e.background;y?y.isColor&&(m.color.copy(y),e.background=null,d=!0):(m.color.copy(Ed),d=!0);for(let _=0;_<6;_++){let w=_%3;w===0?(l.up.set(0,c[_],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[_],r.y,r.z)):w===1?(l.up.set(0,0,c[_]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[_],r.z)):(l.up.set(0,c[_],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[_]));let E=this._cubeSize;Ys(s,w*E,_>2?E:0,E,E),u.setRenderTarget(s),d&&u.render(g,l),u.render(e,l)}u.toneMapping=f,u.autoClear=p,e.background=y}_textureToCubeUV(e,t){let i=this._renderer,s=e.mapping===ji||e.mapping===Qi;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Pd()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Rd());let r=s?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;let o=r.uniforms;o.envMap.value=e;let l=this._cubeSize;Ys(t,0,0,3*l,2*l),i.setRenderTarget(t),i.render(a,aa)}_applyPMREM(e){let t=this._renderer,i=t.autoClear;t.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(e,r-1,r);t.autoClear=i}_applyGGXFilter(e,t,i){let s=this._renderer,r=this._pingPongRenderTarget;if(this._ggxMaterial===null){let y=3*Math.max(this._cubeSize,16),_=4*this._cubeSize;this._ggxMaterial=Tg(this._lodMax,y,_)}let a=this._ggxMaterial,o=this._lodMeshes[i];o.material=a;let l=a.uniforms,c=i/(this._lodMeshes.length-1),h=t/(this._lodMeshes.length-1),u=Math.sqrt(c*c-h*h),p=.05+c*.95,f=u*p,{_lodMax:x}=this,g=this._sizeLods[i],m=3*g*(i>x-Ii?i-x+Ii:0),d=4*(this._cubeSize-g);l.envMap.value=e.texture,l.roughness.value=f,l.mipInt.value=x-t,Ys(r,m,d,3*g,2*g),s.setRenderTarget(r),s.render(o,aa),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=x-i,Ys(e,m,d,3*g,2*g),s.setRenderTarget(e),s.render(o,aa)}_blur(e,t,i,s,r){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,i,s,"latitudinal",r),this._halfBlur(a,e,i,i,s,"longitudinal",r)}_halfBlur(e,t,i,s,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&qe("blur direction must be either latitudinal or longitudinal!");let h=3,u=this._lodMeshes[s];u.material=c;let p=c.uniforms,f=this._sizeLods[i]-1,x=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*rs-1),g=r/x,m=isFinite(r)?1+Math.floor(h*g):rs;m>rs&&Fe(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${rs}`);let d=[],y=0;for(let C=0;C<rs;++C){let L=C/g,S=Math.exp(-L*L/2);d.push(S),C===0?y+=S:C<m&&(y+=2*S)}for(let C=0;C<d.length;C++)d[C]=d[C]/y;p.envMap.value=e.texture,p.samples.value=m,p.weights.value=d,p.latitudinal.value=a==="latitudinal",o&&(p.poleAxis.value=o);let{_lodMax:_}=this;p.dTheta.value=x,p.mipInt.value=_-i;let w=this._sizeLods[s],E=3*w*(s>_-Ii?s-_+Ii:0),T=4*(this._cubeSize-w);Ys(t,E,T,3*w,2*w),l.setRenderTarget(t),l.render(u,aa)}};function wg(n){let e=[],t=[],i=[],s=n,r=n-Ii+1+Ad.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);e.push(o);let l=1/o;a>n-Ii?l=Ad[a-n+Ii-1]:a===0&&(l=0),t.push(l);let c=1/(o-2),h=-c,u=1+c,p=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,x=6,g=3,m=2,d=1,y=new Float32Array(g*x*f),_=new Float32Array(m*x*f),w=new Float32Array(d*x*f);for(let T=0;T<f;T++){let C=T%3*2/3-1,L=T>2?0:-1,S=[C,L,0,C+2/3,L,0,C+2/3,L+1,0,C,L,0,C+2/3,L+1,0,C,L+1,0];y.set(S,g*x*T),_.set(p,m*x*T);let b=[T,T,T,T,T,T];w.set(b,d*x*T)}let E=new Ct;E.setAttribute("position",new At(y,g)),E.setAttribute("uv",new At(_,m)),E.setAttribute("faceIndex",new At(w,d)),i.push(new rt(E,null)),s>Ii&&s--}return{lodMeshes:i,sizeLods:e,sigmas:t}}function Cd(n,e,t){let i=new qn(n,e,t);return i.texture.mapping=ea,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Ys(n,e,t,i,s){n.viewport.set(e,t,i,s),n.scissor.set(e,t,i,s)}function Tg(n,e,t){return new yn({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:Mg,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:gl(),fragmentShader:`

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
		`,blending:Yn,depthTest:!1,depthWrite:!1})}function Ag(n,e,t){let i=new Float32Array(rs),s=new D(0,1,0);return new yn({name:"SphericalGaussianBlur",defines:{n:rs,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:gl(),fragmentShader:`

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
		`,blending:Yn,depthTest:!1,depthWrite:!1})}function Rd(){return new yn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:gl(),fragmentShader:`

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
		`,blending:Yn,depthTest:!1,depthWrite:!1})}function Pd(){return new yn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:gl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Yn,depthTest:!1,depthWrite:!1})}function gl(){return`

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
	`}function Eg(n){let e=new WeakMap,t=null;function i(o){if(o&&o.isTexture){let l=o.mapping,c=l===Co||l===Ro,h=l===ji||l===Qi;if(c||h){let u=e.get(o),p=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==p)return t===null&&(t=new ml(n)),u=c?t.fromEquirectangular(o,u):t.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),u.texture;if(u!==void 0)return u.texture;{let f=o.image;return c&&f&&f.height>0||h&&f&&s(f)?(t===null&&(t=new ml(n)),u=c?t.fromEquirectangular(o):t.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function s(o){let l=0,c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:a}}function Cg(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&Us("WebGLRenderer: "+i+" extension not supported."),s}}}function Rg(n,e,t,i){let s={},r=new WeakMap;function a(u){let p=u.target;p.index!==null&&e.remove(p.index);for(let x in p.attributes)e.remove(p.attributes[x]);p.removeEventListener("dispose",a),delete s[p.id];let f=r.get(p);f&&(e.remove(f),r.delete(p)),i.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function o(u,p){return s[p.id]===!0||(p.addEventListener("dispose",a),s[p.id]=!0,t.memory.geometries++),p}function l(u){let p=u.attributes;for(let f in p)e.update(p[f],n.ARRAY_BUFFER)}function c(u){let p=[],f=u.index,x=u.attributes.position,g=0;if(f!==null){let y=f.array;g=f.version;for(let _=0,w=y.length;_<w;_+=3){let E=y[_+0],T=y[_+1],C=y[_+2];p.push(E,T,T,C,C,E)}}else if(x!==void 0){let y=x.array;g=x.version;for(let _=0,w=y.length/3-1;_<w;_+=3){let E=_+0,T=_+1,C=_+2;p.push(E,T,T,C,C,E)}}else return;let m=new(Hc(p)?Ir:$i)(p,1);m.version=g;let d=r.get(u);d&&e.remove(d),r.set(u,m)}function h(u){let p=r.get(u);if(p){let f=u.index;f!==null&&p.version<f.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function Pg(n,e,t){let i;function s(p){i=p}let r,a;function o(p){r=p.type,a=p.bytesPerElement}function l(p,f){n.drawElements(i,f,r,p*a),t.update(f,i,1)}function c(p,f,x){x!==0&&(n.drawElementsInstanced(i,f,r,p*a,x),t.update(f,i,x))}function h(p,f,x){if(x===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,f,0,r,p,0,x);let m=0;for(let d=0;d<x;d++)m+=f[d];t.update(m,i,1)}function u(p,f,x,g){if(x===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let d=0;d<p.length;d++)c(p[d]/a,f[d],g[d]);else{m.multiDrawElementsInstancedWEBGL(i,f,0,r,p,0,g,0,x);let d=0;for(let y=0;y<x;y++)d+=f[y]*g[y];t.update(d,i,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function Ig(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(r/3);break;case n.LINES:t.lines+=o*(r/2);break;case n.LINE_STRIP:t.lines+=o*(r-1);break;case n.LINE_LOOP:t.lines+=o*r;break;case n.POINTS:t.points+=o*r;break;default:qe("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function Lg(n,e,t){let i=new WeakMap,s=new gt;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,p=i.get(o);if(p===void 0||p.count!==u){let S=function(){C.dispose(),i.delete(o),o.removeEventListener("dispose",S)};p!==void 0&&p.texture.dispose();let f=o.morphAttributes.position!==void 0,x=o.morphAttributes.normal!==void 0,g=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],d=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],_=0;f===!0&&(_=1),x===!0&&(_=2),g===!0&&(_=3);let w=o.attributes.position.count*_,E=1;w>e.maxTextureSize&&(E=Math.ceil(w/e.maxTextureSize),w=e.maxTextureSize);let T=new Float32Array(w*E*4*u),C=new Rr(T,w,E,u);C.type=bn,C.needsUpdate=!0;let L=_*4;for(let b=0;b<u;b++){let I=m[b],F=d[b],O=y[b],G=w*E*4*b;for(let Y=0;Y<I.count;Y++){let q=Y*L;f===!0&&(s.fromBufferAttribute(I,Y),T[G+q+0]=s.x,T[G+q+1]=s.y,T[G+q+2]=s.z,T[G+q+3]=0),x===!0&&(s.fromBufferAttribute(F,Y),T[G+q+4]=s.x,T[G+q+5]=s.y,T[G+q+6]=s.z,T[G+q+7]=0),g===!0&&(s.fromBufferAttribute(O,Y),T[G+q+8]=s.x,T[G+q+9]=s.y,T[G+q+10]=s.z,T[G+q+11]=O.itemSize===4?s.w:1)}}p={count:u,texture:C,size:new ze(w,E)},i.set(o,p),o.addEventListener("dispose",S)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let f=0;for(let g=0;g<c.length;g++)f+=c[g];let x=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(n,"morphTargetBaseInfluence",x),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",p.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",p.size)}return{update:r}}function Dg(n,e,t,i){let s=new WeakMap;function r(l){let c=i.render.frame,h=l.geometry,u=e.get(l,h);if(s.get(u)!==c&&(e.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(t.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,n.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let p=l.skeleton;s.get(p)!==c&&(p.update(),s.set(p,c))}return u}function a(){s=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:a}}var Zd=new Zt,Id=new Vr(1,1),Jd=new Rr,Kd=new io,jd=new Dr,Ld=[],Dd=[],Ud=new Float32Array(16),Nd=new Float32Array(9),Fd=new Float32Array(4);function Js(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=Ld[s];if(r===void 0&&(r=new Float32Array(s),Ld[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(r,o)}return r}function It(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function Lt(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function yl(n,e){let t=Dd[e];t===void 0&&(t=new Int32Array(e),Dd[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function Ug(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function Ng(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(It(t,e))return;n.uniform2fv(this.addr,e),Lt(t,e)}}function Fg(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(It(t,e))return;n.uniform3fv(this.addr,e),Lt(t,e)}}function kg(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(It(t,e))return;n.uniform4fv(this.addr,e),Lt(t,e)}}function Og(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(It(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),Lt(t,e)}else{if(It(t,i))return;Fd.set(i),n.uniformMatrix2fv(this.addr,!1,Fd),Lt(t,i)}}function Bg(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(It(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),Lt(t,e)}else{if(It(t,i))return;Nd.set(i),n.uniformMatrix3fv(this.addr,!1,Nd),Lt(t,i)}}function zg(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(It(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),Lt(t,e)}else{if(It(t,i))return;Ud.set(i),n.uniformMatrix4fv(this.addr,!1,Ud),Lt(t,i)}}function Vg(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function Gg(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(It(t,e))return;n.uniform2iv(this.addr,e),Lt(t,e)}}function Hg(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(It(t,e))return;n.uniform3iv(this.addr,e),Lt(t,e)}}function Wg(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(It(t,e))return;n.uniform4iv(this.addr,e),Lt(t,e)}}function Xg(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function qg(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(It(t,e))return;n.uniform2uiv(this.addr,e),Lt(t,e)}}function $g(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(It(t,e))return;n.uniform3uiv(this.addr,e),Lt(t,e)}}function Yg(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(It(t,e))return;n.uniform4uiv(this.addr,e),Lt(t,e)}}function Zg(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(Id.compareFunction=Vc,r=Id):r=Zd,t.setTexture2D(e||r,s)}function Jg(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||Kd,s)}function Kg(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTextureCube(e||jd,s)}function jg(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||Jd,s)}function Qg(n){switch(n){case 5126:return Ug;case 35664:return Ng;case 35665:return Fg;case 35666:return kg;case 35674:return Og;case 35675:return Bg;case 35676:return zg;case 5124:case 35670:return Vg;case 35667:case 35671:return Gg;case 35668:case 35672:return Hg;case 35669:case 35673:return Wg;case 5125:return Xg;case 36294:return qg;case 36295:return $g;case 36296:return Yg;case 35678:case 36198:case 36298:case 36306:case 35682:return Zg;case 35679:case 36299:case 36307:return Jg;case 35680:case 36300:case 36308:case 36293:return Kg;case 36289:case 36303:case 36311:case 36292:return jg}}function ey(n,e){n.uniform1fv(this.addr,e)}function ty(n,e){let t=Js(e,this.size,2);n.uniform2fv(this.addr,t)}function ny(n,e){let t=Js(e,this.size,3);n.uniform3fv(this.addr,t)}function iy(n,e){let t=Js(e,this.size,4);n.uniform4fv(this.addr,t)}function sy(n,e){let t=Js(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function ry(n,e){let t=Js(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function ay(n,e){let t=Js(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function oy(n,e){n.uniform1iv(this.addr,e)}function ly(n,e){n.uniform2iv(this.addr,e)}function cy(n,e){n.uniform3iv(this.addr,e)}function hy(n,e){n.uniform4iv(this.addr,e)}function uy(n,e){n.uniform1uiv(this.addr,e)}function dy(n,e){n.uniform2uiv(this.addr,e)}function fy(n,e){n.uniform3uiv(this.addr,e)}function py(n,e){n.uniform4uiv(this.addr,e)}function my(n,e,t){let i=this.cache,s=e.length,r=yl(t,s);It(i,r)||(n.uniform1iv(this.addr,r),Lt(i,r));for(let a=0;a!==s;++a)t.setTexture2D(e[a]||Zd,r[a])}function xy(n,e,t){let i=this.cache,s=e.length,r=yl(t,s);It(i,r)||(n.uniform1iv(this.addr,r),Lt(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Kd,r[a])}function gy(n,e,t){let i=this.cache,s=e.length,r=yl(t,s);It(i,r)||(n.uniform1iv(this.addr,r),Lt(i,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||jd,r[a])}function yy(n,e,t){let i=this.cache,s=e.length,r=yl(t,s);It(i,r)||(n.uniform1iv(this.addr,r),Lt(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Jd,r[a])}function vy(n){switch(n){case 5126:return ey;case 35664:return ty;case 35665:return ny;case 35666:return iy;case 35674:return sy;case 35675:return ry;case 35676:return ay;case 5124:case 35670:return oy;case 35667:case 35671:return ly;case 35668:case 35672:return cy;case 35669:case 35673:return hy;case 5125:return uy;case 36294:return dy;case 36295:return fy;case 36296:return py;case 35678:case 36198:case 36298:case 36306:case 35682:return my;case 35679:case 36299:case 36307:return xy;case 35680:case 36300:case 36308:case 36293:return gy;case 36289:case 36303:case 36311:case 36292:return yy}}var th=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=Qg(t.type)}},nh=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=vy(t.type)}},ih=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],i)}}},eh=/(\w+)(\])?(\[|\.)?/g;function kd(n,e){n.seq.push(e),n.map[e.id]=e}function _y(n,e,t){let i=n.name,s=i.length;for(eh.lastIndex=0;;){let r=eh.exec(i),a=eh.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){kd(t,c===void 0?new th(o,n,e):new nh(o,n,e));break}else{let u=t.map[o];u===void 0&&(u=new ih(o),kd(t,u)),t=u}}}var Zs=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){let r=e.getActiveUniform(t,s),a=e.getUniformLocation(t,r.name);_y(r,a,this)}}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&i.push(a)}return i}};function Od(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var by=37297,My=0;function Sy(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}var Bd=new We;function wy(n){it._getMatrix(Bd,it.workingColorSpace,n);let e=`mat3( ${Bd.elements.map(t=>t.toFixed(4))} )`;switch(it.getTransfer(n)){case Tr:return[e,"LinearTransferOETF"];case lt:return[e,"sRGBTransferOETF"];default:return Fe("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function zd(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+Sy(n.getShaderSource(e),o)}else return r}function Ty(n,e){let t=wy(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function Ay(n,e){let t;switch(e){case td:t="Linear";break;case nd:t="Reinhard";break;case id:t="Cineon";break;case sd:t="ACESFilmic";break;case ad:t="AgX";break;case od:t="Neutral";break;case rd:t="Custom";break;default:Fe("WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var pl=new D;function Ey(){it.getLuminanceCoefficients(pl);let n=pl.x.toFixed(4),e=pl.y.toFixed(4),t=pl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Cy(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(oa).join(`
`)}function Ry(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function Py(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function oa(n){return n!==""}function Vd(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Gd(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Iy=/^[ \t]*#include +<([\w\d./]+)>/gm;function sh(n){return n.replace(Iy,Dy)}var Ly=new Map;function Dy(n,e){let t=Xe[e];if(t===void 0){let i=Ly.get(e);if(i!==void 0)t=Xe[i],Fe('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return sh(t)}var Uy=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Hd(n){return n.replace(Uy,Ny)}function Ny(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Wd(n){let e=`precision ${n.precision} float;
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
#define LOW_PRECISION`),e}function Fy(n){let e="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===Qr?e="SHADOWMAP_TYPE_PCF":n.shadowMapType===Uu?e="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===$n&&(e="SHADOWMAP_TYPE_VSM"),e}function ky(n){let e="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case ji:case Qi:e="ENVMAP_TYPE_CUBE";break;case ea:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Oy(n){let e="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case Qi:e="ENVMAP_MODE_REFRACTION";break}return e}function By(n){let e="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case Eo:e="ENVMAP_BLENDING_MULTIPLY";break;case Qu:e="ENVMAP_BLENDING_MIX";break;case ed:e="ENVMAP_BLENDING_ADD";break}return e}function zy(n){let e=n.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function Vy(n,e,t,i){let s=n.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=Fy(t),c=ky(t),h=Oy(t),u=By(t),p=zy(t),f=Cy(t),x=Ry(r),g=s.createProgram(),m,d,y=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x].filter(oa).join(`
`),m.length>0&&(m+=`
`),d=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x].filter(oa).join(`
`),d.length>0&&(d+=`
`)):(m=[Wd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(oa).join(`
`),d=[Wd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",p?"#define CUBEUV_TEXEL_WIDTH "+p.texelWidth:"",p?"#define CUBEUV_TEXEL_HEIGHT "+p.texelHeight:"",p?"#define CUBEUV_MAX_MIP "+p.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Nn?"#define TONE_MAPPING":"",t.toneMapping!==Nn?Xe.tonemapping_pars_fragment:"",t.toneMapping!==Nn?Ay("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Xe.colorspace_pars_fragment,Ty("linearToOutputTexel",t.outputColorSpace),Ey(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(oa).join(`
`)),a=sh(a),a=Vd(a,t),a=Gd(a,t),o=sh(o),o=Vd(o,t),o=Gd(o,t),a=Hd(a),o=Hd(o),t.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,d=["#define varying in",t.glslVersion===Gc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Gc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);let _=y+m+a,w=y+d+o,E=Od(s,s.VERTEX_SHADER,_),T=Od(s,s.FRAGMENT_SHADER,w);s.attachShader(g,E),s.attachShader(g,T),t.index0AttributeName!==void 0?s.bindAttribLocation(g,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function C(I){if(n.debug.checkShaderErrors){let F=s.getProgramInfoLog(g)||"",O=s.getShaderInfoLog(E)||"",G=s.getShaderInfoLog(T)||"",Y=F.trim(),q=O.trim(),oe=G.trim(),X=!0,re=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(X=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,g,E,T);else{let he=zd(s,E,"vertex"),Pe=zd(s,T,"fragment");qe("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+I.name+`
Material Type: `+I.type+`

Program Info Log: `+Y+`
`+he+`
`+Pe)}else Y!==""?Fe("WebGLProgram: Program Info Log:",Y):(q===""||oe==="")&&(re=!1);re&&(I.diagnostics={runnable:X,programLog:Y,vertexShader:{log:q,prefix:m},fragmentShader:{log:oe,prefix:d}})}s.deleteShader(E),s.deleteShader(T),L=new Zs(s,g),S=Py(s,g)}let L;this.getUniforms=function(){return L===void 0&&C(this),L};let S;this.getAttributes=function(){return S===void 0&&C(this),S};let b=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return b===!1&&(b=s.getProgramParameter(g,by)),b},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=My++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=E,this.fragmentShader=T,this}var Gy=0,rh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,i=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(i),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new ah(e),t.set(e,i)),i}},ah=class{constructor(e){this.id=Gy++,this.code=e,this.usedTimes=0}};function Hy(n,e,t,i,s,r,a){let o=new Pr,l=new rh,c=new Set,h=[],u=s.logarithmicDepthBuffer,p=s.vertexTextures,f=s.precision,x={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(S){return c.add(S),S===0?"uv":`uv${S}`}function m(S,b,I,F,O){let G=F.fog,Y=O.geometry,q=S.isMeshStandardMaterial?F.environment:null,oe=(S.isMeshStandardMaterial?t:e).get(S.envMap||q),X=oe&&oe.mapping===ea?oe.image.height:null,re=x[S.type];S.precision!==null&&(f=s.getMaxPrecision(S.precision),f!==S.precision&&Fe("WebGLProgram.getParameters:",S.precision,"not supported, using",f,"instead."));let he=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,Pe=he!==void 0?he.length:0,tt=0;Y.morphAttributes.position!==void 0&&(tt=1),Y.morphAttributes.normal!==void 0&&(tt=2),Y.morphAttributes.color!==void 0&&(tt=3);let ct,pt,mt,Z;if(re){let ht=Zn[re];ct=ht.vertexShader,pt=ht.fragmentShader}else ct=S.vertexShader,pt=S.fragmentShader,l.update(S),mt=l.getVertexShaderID(S),Z=l.getFragmentShaderID(S);let j=n.getRenderTarget(),ye=n.state.buffers.depth.getReversed(),He=O.isInstancedMesh===!0,Ae=O.isBatchedMesh===!0,Je=!!S.map,Bt=!!S.matcap,Ze=!!oe,_t=!!S.aoMap,R=!!S.lightMap,Ke=!!S.bumpMap,je=!!S.normalMap,xt=!!S.displacementMap,be=!!S.emissiveMap,bt=!!S.metalnessMap,Re=!!S.roughnessMap,Ge=S.anisotropy>0,A=S.clearcoat>0,v=S.dispersion>0,k=S.iridescence>0,$=S.sheen>0,K=S.transmission>0,V=Ge&&!!S.anisotropyMap,we=A&&!!S.clearcoatMap,de=A&&!!S.clearcoatNormalMap,Ie=A&&!!S.clearcoatRoughnessMap,Me=k&&!!S.iridescenceMap,Q=k&&!!S.iridescenceThicknessMap,se=$&&!!S.sheenColorMap,ke=$&&!!S.sheenRoughnessMap,Ue=!!S.specularMap,xe=!!S.specularColorMap,Be=!!S.specularIntensityMap,P=K&&!!S.transmissionMap,fe=K&&!!S.thicknessMap,le=!!S.gradientMap,ce=!!S.alphaMap,ne=S.alphaTest>0,J=!!S.alphaHash,ve=!!S.extensions,Ve=Nn;S.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(Ve=n.toneMapping);let yt={shaderID:re,shaderType:S.type,shaderName:S.name,vertexShader:ct,fragmentShader:pt,defines:S.defines,customVertexShaderID:mt,customFragmentShaderID:Z,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:f,batching:Ae,batchingColor:Ae&&O._colorsTexture!==null,instancing:He,instancingColor:He&&O.instanceColor!==null,instancingMorph:He&&O.morphTexture!==null,supportsVertexTextures:p,outputColorSpace:j===null?n.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:qi,alphaToCoverage:!!S.alphaToCoverage,map:Je,matcap:Bt,envMap:Ze,envMapMode:Ze&&oe.mapping,envMapCubeUVHeight:X,aoMap:_t,lightMap:R,bumpMap:Ke,normalMap:je,displacementMap:p&&xt,emissiveMap:be,normalMapObjectSpace:je&&S.normalMapType===dd,normalMapTangentSpace:je&&S.normalMapType===dl,metalnessMap:bt,roughnessMap:Re,anisotropy:Ge,anisotropyMap:V,clearcoat:A,clearcoatMap:we,clearcoatNormalMap:de,clearcoatRoughnessMap:Ie,dispersion:v,iridescence:k,iridescenceMap:Me,iridescenceThicknessMap:Q,sheen:$,sheenColorMap:se,sheenRoughnessMap:ke,specularMap:Ue,specularColorMap:xe,specularIntensityMap:Be,transmission:K,transmissionMap:P,thicknessMap:fe,gradientMap:le,opaque:S.transparent===!1&&S.blending===Wi&&S.alphaToCoverage===!1,alphaMap:ce,alphaTest:ne,alphaHash:J,combine:S.combine,mapUv:Je&&g(S.map.channel),aoMapUv:_t&&g(S.aoMap.channel),lightMapUv:R&&g(S.lightMap.channel),bumpMapUv:Ke&&g(S.bumpMap.channel),normalMapUv:je&&g(S.normalMap.channel),displacementMapUv:xt&&g(S.displacementMap.channel),emissiveMapUv:be&&g(S.emissiveMap.channel),metalnessMapUv:bt&&g(S.metalnessMap.channel),roughnessMapUv:Re&&g(S.roughnessMap.channel),anisotropyMapUv:V&&g(S.anisotropyMap.channel),clearcoatMapUv:we&&g(S.clearcoatMap.channel),clearcoatNormalMapUv:de&&g(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ie&&g(S.clearcoatRoughnessMap.channel),iridescenceMapUv:Me&&g(S.iridescenceMap.channel),iridescenceThicknessMapUv:Q&&g(S.iridescenceThicknessMap.channel),sheenColorMapUv:se&&g(S.sheenColorMap.channel),sheenRoughnessMapUv:ke&&g(S.sheenRoughnessMap.channel),specularMapUv:Ue&&g(S.specularMap.channel),specularColorMapUv:xe&&g(S.specularColorMap.channel),specularIntensityMapUv:Be&&g(S.specularIntensityMap.channel),transmissionMapUv:P&&g(S.transmissionMap.channel),thicknessMapUv:fe&&g(S.thicknessMap.channel),alphaMapUv:ce&&g(S.alphaMap.channel),vertexTangents:!!Y.attributes.tangent&&(je||Ge),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,pointsUvs:O.isPoints===!0&&!!Y.attributes.uv&&(Je||ce),fog:!!G,useFog:S.fog===!0,fogExp2:!!G&&G.isFogExp2,flatShading:S.flatShading===!0&&S.wireframe===!1,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:ye,skinning:O.isSkinnedMesh===!0,morphTargets:Y.morphAttributes.position!==void 0,morphNormals:Y.morphAttributes.normal!==void 0,morphColors:Y.morphAttributes.color!==void 0,morphTargetsCount:Pe,morphTextureStride:tt,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:S.dithering,shadowMapEnabled:n.shadowMap.enabled&&I.length>0,shadowMapType:n.shadowMap.type,toneMapping:Ve,decodeVideoTexture:Je&&S.map.isVideoTexture===!0&&it.getTransfer(S.map.colorSpace)===lt,decodeVideoTextureEmissive:be&&S.emissiveMap.isVideoTexture===!0&&it.getTransfer(S.emissiveMap.colorSpace)===lt,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===un,flipSided:S.side===kt,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionClipCullDistance:ve&&S.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ve&&S.extensions.multiDraw===!0||Ae)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()};return yt.vertexUv1s=c.has(1),yt.vertexUv2s=c.has(2),yt.vertexUv3s=c.has(3),c.clear(),yt}function d(S){let b=[];if(S.shaderID?b.push(S.shaderID):(b.push(S.customVertexShaderID),b.push(S.customFragmentShaderID)),S.defines!==void 0)for(let I in S.defines)b.push(I),b.push(S.defines[I]);return S.isRawShaderMaterial===!1&&(y(b,S),_(b,S),b.push(n.outputColorSpace)),b.push(S.customProgramCacheKey),b.join()}function y(S,b){S.push(b.precision),S.push(b.outputColorSpace),S.push(b.envMapMode),S.push(b.envMapCubeUVHeight),S.push(b.mapUv),S.push(b.alphaMapUv),S.push(b.lightMapUv),S.push(b.aoMapUv),S.push(b.bumpMapUv),S.push(b.normalMapUv),S.push(b.displacementMapUv),S.push(b.emissiveMapUv),S.push(b.metalnessMapUv),S.push(b.roughnessMapUv),S.push(b.anisotropyMapUv),S.push(b.clearcoatMapUv),S.push(b.clearcoatNormalMapUv),S.push(b.clearcoatRoughnessMapUv),S.push(b.iridescenceMapUv),S.push(b.iridescenceThicknessMapUv),S.push(b.sheenColorMapUv),S.push(b.sheenRoughnessMapUv),S.push(b.specularMapUv),S.push(b.specularColorMapUv),S.push(b.specularIntensityMapUv),S.push(b.transmissionMapUv),S.push(b.thicknessMapUv),S.push(b.combine),S.push(b.fogExp2),S.push(b.sizeAttenuation),S.push(b.morphTargetsCount),S.push(b.morphAttributeCount),S.push(b.numDirLights),S.push(b.numPointLights),S.push(b.numSpotLights),S.push(b.numSpotLightMaps),S.push(b.numHemiLights),S.push(b.numRectAreaLights),S.push(b.numDirLightShadows),S.push(b.numPointLightShadows),S.push(b.numSpotLightShadows),S.push(b.numSpotLightShadowsWithMaps),S.push(b.numLightProbes),S.push(b.shadowMapType),S.push(b.toneMapping),S.push(b.numClippingPlanes),S.push(b.numClipIntersection),S.push(b.depthPacking)}function _(S,b){o.disableAll(),b.supportsVertexTextures&&o.enable(0),b.instancing&&o.enable(1),b.instancingColor&&o.enable(2),b.instancingMorph&&o.enable(3),b.matcap&&o.enable(4),b.envMap&&o.enable(5),b.normalMapObjectSpace&&o.enable(6),b.normalMapTangentSpace&&o.enable(7),b.clearcoat&&o.enable(8),b.iridescence&&o.enable(9),b.alphaTest&&o.enable(10),b.vertexColors&&o.enable(11),b.vertexAlphas&&o.enable(12),b.vertexUv1s&&o.enable(13),b.vertexUv2s&&o.enable(14),b.vertexUv3s&&o.enable(15),b.vertexTangents&&o.enable(16),b.anisotropy&&o.enable(17),b.alphaHash&&o.enable(18),b.batching&&o.enable(19),b.dispersion&&o.enable(20),b.batchingColor&&o.enable(21),b.gradientMap&&o.enable(22),S.push(o.mask),o.disableAll(),b.fog&&o.enable(0),b.useFog&&o.enable(1),b.flatShading&&o.enable(2),b.logarithmicDepthBuffer&&o.enable(3),b.reversedDepthBuffer&&o.enable(4),b.skinning&&o.enable(5),b.morphTargets&&o.enable(6),b.morphNormals&&o.enable(7),b.morphColors&&o.enable(8),b.premultipliedAlpha&&o.enable(9),b.shadowMapEnabled&&o.enable(10),b.doubleSided&&o.enable(11),b.flipSided&&o.enable(12),b.useDepthPacking&&o.enable(13),b.dithering&&o.enable(14),b.transmission&&o.enable(15),b.sheen&&o.enable(16),b.opaque&&o.enable(17),b.pointsUvs&&o.enable(18),b.decodeVideoTexture&&o.enable(19),b.decodeVideoTextureEmissive&&o.enable(20),b.alphaToCoverage&&o.enable(21),S.push(o.mask)}function w(S){let b=x[S.type],I;if(b){let F=Zn[b];I=Sd.clone(F.uniforms)}else I=S.uniforms;return I}function E(S,b){let I;for(let F=0,O=h.length;F<O;F++){let G=h[F];if(G.cacheKey===b){I=G,++I.usedTimes;break}}return I===void 0&&(I=new Vy(n,b,S,r),h.push(I)),I}function T(S){if(--S.usedTimes===0){let b=h.indexOf(S);h[b]=h[h.length-1],h.pop(),S.destroy()}}function C(S){l.remove(S)}function L(){l.dispose()}return{getParameters:m,getProgramCacheKey:d,getUniforms:w,acquireProgram:E,releaseProgram:T,releaseShaderCache:C,programs:h,dispose:L}}function Wy(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,l){n.get(a)[o]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function Xy(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.z!==e.z?n.z-e.z:n.id-e.id}function Xd(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function qd(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(u,p,f,x,g,m){let d=n[e];return d===void 0?(d={id:u.id,object:u,geometry:p,material:f,groupOrder:x,renderOrder:u.renderOrder,z:g,group:m},n[e]=d):(d.id=u.id,d.object=u,d.geometry=p,d.material=f,d.groupOrder=x,d.renderOrder=u.renderOrder,d.z=g,d.group=m),e++,d}function o(u,p,f,x,g,m){let d=a(u,p,f,x,g,m);f.transmission>0?i.push(d):f.transparent===!0?s.push(d):t.push(d)}function l(u,p,f,x,g,m){let d=a(u,p,f,x,g,m);f.transmission>0?i.unshift(d):f.transparent===!0?s.unshift(d):t.unshift(d)}function c(u,p){t.length>1&&t.sort(u||Xy),i.length>1&&i.sort(p||Xd),s.length>1&&s.sort(p||Xd)}function h(){for(let u=e,p=n.length;u<p;u++){let f=n[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:o,unshift:l,finish:h,sort:c}}function qy(){let n=new WeakMap;function e(i,s){let r=n.get(i),a;return r===void 0?(a=new qd,n.set(i,[a])):s>=r.length?(a=new qd,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function $y(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new D,color:new Ce};break;case"SpotLight":t={position:new D,direction:new D,color:new Ce,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new D,color:new Ce,distance:0,decay:0};break;case"HemisphereLight":t={direction:new D,skyColor:new Ce,groundColor:new Ce};break;case"RectAreaLight":t={color:new Ce,position:new D,halfWidth:new D,halfHeight:new D};break}return n[e.id]=t,t}}}function Yy(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ze};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ze};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ze,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var Zy=0;function Jy(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function Ky(n){let e=new $y,t=Yy(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new D);let s=new D,r=new $e,a=new $e;function o(c){let h=0,u=0,p=0;for(let S=0;S<9;S++)i.probe[S].set(0,0,0);let f=0,x=0,g=0,m=0,d=0,y=0,_=0,w=0,E=0,T=0,C=0;c.sort(Jy);for(let S=0,b=c.length;S<b;S++){let I=c[S],F=I.color,O=I.intensity,G=I.distance,Y=I.shadow&&I.shadow.map?I.shadow.map.texture:null;if(I.isAmbientLight)h+=F.r*O,u+=F.g*O,p+=F.b*O;else if(I.isLightProbe){for(let q=0;q<9;q++)i.probe[q].addScaledVector(I.sh.coefficients[q],O);C++}else if(I.isDirectionalLight){let q=e.get(I);if(q.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let oe=I.shadow,X=t.get(I);X.shadowIntensity=oe.intensity,X.shadowBias=oe.bias,X.shadowNormalBias=oe.normalBias,X.shadowRadius=oe.radius,X.shadowMapSize=oe.mapSize,i.directionalShadow[f]=X,i.directionalShadowMap[f]=Y,i.directionalShadowMatrix[f]=I.shadow.matrix,y++}i.directional[f]=q,f++}else if(I.isSpotLight){let q=e.get(I);q.position.setFromMatrixPosition(I.matrixWorld),q.color.copy(F).multiplyScalar(O),q.distance=G,q.coneCos=Math.cos(I.angle),q.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),q.decay=I.decay,i.spot[g]=q;let oe=I.shadow;if(I.map&&(i.spotLightMap[E]=I.map,E++,oe.updateMatrices(I),I.castShadow&&T++),i.spotLightMatrix[g]=oe.matrix,I.castShadow){let X=t.get(I);X.shadowIntensity=oe.intensity,X.shadowBias=oe.bias,X.shadowNormalBias=oe.normalBias,X.shadowRadius=oe.radius,X.shadowMapSize=oe.mapSize,i.spotShadow[g]=X,i.spotShadowMap[g]=Y,w++}g++}else if(I.isRectAreaLight){let q=e.get(I);q.color.copy(F).multiplyScalar(O),q.halfWidth.set(I.width*.5,0,0),q.halfHeight.set(0,I.height*.5,0),i.rectArea[m]=q,m++}else if(I.isPointLight){let q=e.get(I);if(q.color.copy(I.color).multiplyScalar(I.intensity),q.distance=I.distance,q.decay=I.decay,I.castShadow){let oe=I.shadow,X=t.get(I);X.shadowIntensity=oe.intensity,X.shadowBias=oe.bias,X.shadowNormalBias=oe.normalBias,X.shadowRadius=oe.radius,X.shadowMapSize=oe.mapSize,X.shadowCameraNear=oe.camera.near,X.shadowCameraFar=oe.camera.far,i.pointShadow[x]=X,i.pointShadowMap[x]=Y,i.pointShadowMatrix[x]=I.shadow.matrix,_++}i.point[x]=q,x++}else if(I.isHemisphereLight){let q=e.get(I);q.skyColor.copy(I.color).multiplyScalar(O),q.groundColor.copy(I.groundColor).multiplyScalar(O),i.hemi[d]=q,d++}}m>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ue.LTC_FLOAT_1,i.rectAreaLTC2=ue.LTC_FLOAT_2):(i.rectAreaLTC1=ue.LTC_HALF_1,i.rectAreaLTC2=ue.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=p;let L=i.hash;(L.directionalLength!==f||L.pointLength!==x||L.spotLength!==g||L.rectAreaLength!==m||L.hemiLength!==d||L.numDirectionalShadows!==y||L.numPointShadows!==_||L.numSpotShadows!==w||L.numSpotMaps!==E||L.numLightProbes!==C)&&(i.directional.length=f,i.spot.length=g,i.rectArea.length=m,i.point.length=x,i.hemi.length=d,i.directionalShadow.length=y,i.directionalShadowMap.length=y,i.pointShadow.length=_,i.pointShadowMap.length=_,i.spotShadow.length=w,i.spotShadowMap.length=w,i.directionalShadowMatrix.length=y,i.pointShadowMatrix.length=_,i.spotLightMatrix.length=w+E-T,i.spotLightMap.length=E,i.numSpotLightShadowsWithMaps=T,i.numLightProbes=C,L.directionalLength=f,L.pointLength=x,L.spotLength=g,L.rectAreaLength=m,L.hemiLength=d,L.numDirectionalShadows=y,L.numPointShadows=_,L.numSpotShadows=w,L.numSpotMaps=E,L.numLightProbes=C,i.version=Zy++)}function l(c,h){let u=0,p=0,f=0,x=0,g=0,m=h.matrixWorldInverse;for(let d=0,y=c.length;d<y;d++){let _=c[d];if(_.isDirectionalLight){let w=i.directional[u];w.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(m),u++}else if(_.isSpotLight){let w=i.spot[f];w.position.setFromMatrixPosition(_.matrixWorld),w.position.applyMatrix4(m),w.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(m),f++}else if(_.isRectAreaLight){let w=i.rectArea[x];w.position.setFromMatrixPosition(_.matrixWorld),w.position.applyMatrix4(m),a.identity(),r.copy(_.matrixWorld),r.premultiply(m),a.extractRotation(r),w.halfWidth.set(_.width*.5,0,0),w.halfHeight.set(0,_.height*.5,0),w.halfWidth.applyMatrix4(a),w.halfHeight.applyMatrix4(a),x++}else if(_.isPointLight){let w=i.point[p];w.position.setFromMatrixPosition(_.matrixWorld),w.position.applyMatrix4(m),p++}else if(_.isHemisphereLight){let w=i.hemi[g];w.direction.setFromMatrixPosition(_.matrixWorld),w.direction.transformDirection(m),g++}}}return{setup:o,setupView:l,state:i}}function $d(n){let e=new Ky(n),t=[],i=[];function s(h){c.camera=h,t.length=0,i.length=0}function r(h){t.push(h)}function a(h){i.push(h)}function o(){e.setup(t)}function l(h){e.setupView(t,h)}let c={lightsArray:t,shadowsArray:i,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function jy(n){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new $d(n),e.set(s,[o])):r>=a.length?(o=new $d(n),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:t,dispose:i}}var Qy=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ev=`uniform sampler2D shadow_pass;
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
}`;function tv(n,e,t){let i=new Gs,s=new ze,r=new ze,a=new gt,o=new oo({depthPacking:ud}),l=new lo,c={},h=t.maxTextureSize,u={[li]:kt,[kt]:li,[un]:un},p=new yn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ze},radius:{value:4}},vertexShader:Qy,fragmentShader:ev}),f=p.clone();f.defines.HORIZONTAL_PASS=1;let x=new Ct;x.setAttribute("position",new At(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new rt(x,p),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Qr;let d=this.type;this.render=function(T,C,L){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||T.length===0)return;let S=n.getRenderTarget(),b=n.getActiveCubeFace(),I=n.getActiveMipmapLevel(),F=n.state;F.setBlending(Yn),F.buffers.depth.getReversed()===!0?F.buffers.color.setClear(0,0,0,0):F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let O=d!==$n&&this.type===$n,G=d===$n&&this.type!==$n;for(let Y=0,q=T.length;Y<q;Y++){let oe=T[Y],X=oe.shadow;if(X===void 0){Fe("WebGLShadowMap:",oe,"has no shadow.");continue}if(X.autoUpdate===!1&&X.needsUpdate===!1)continue;s.copy(X.mapSize);let re=X.getFrameExtents();if(s.multiply(re),r.copy(X.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/re.x),s.x=r.x*re.x,X.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/re.y),s.y=r.y*re.y,X.mapSize.y=r.y)),X.map===null||O===!0||G===!0){let Pe=this.type!==$n?{minFilter:zt,magFilter:zt}:{};X.map!==null&&X.map.dispose(),X.map=new qn(s.x,s.y,Pe),X.map.texture.name=oe.name+".shadowMap",X.camera.updateProjectionMatrix()}n.setRenderTarget(X.map),n.clear();let he=X.getViewportCount();for(let Pe=0;Pe<he;Pe++){let tt=X.getViewport(Pe);a.set(r.x*tt.x,r.y*tt.y,r.x*tt.z,r.y*tt.w),F.viewport(a),X.updateMatrices(oe,Pe),i=X.getFrustum(),w(C,L,X.camera,oe,this.type)}X.isPointLightShadow!==!0&&this.type===$n&&y(X,L),X.needsUpdate=!1}d=this.type,m.needsUpdate=!1,n.setRenderTarget(S,b,I)};function y(T,C){let L=e.update(g);p.defines.VSM_SAMPLES!==T.blurSamples&&(p.defines.VSM_SAMPLES=T.blurSamples,f.defines.VSM_SAMPLES=T.blurSamples,p.needsUpdate=!0,f.needsUpdate=!0),T.mapPass===null&&(T.mapPass=new qn(s.x,s.y)),p.uniforms.shadow_pass.value=T.map.texture,p.uniforms.resolution.value=T.mapSize,p.uniforms.radius.value=T.radius,n.setRenderTarget(T.mapPass),n.clear(),n.renderBufferDirect(C,null,L,p,g,null),f.uniforms.shadow_pass.value=T.mapPass.texture,f.uniforms.resolution.value=T.mapSize,f.uniforms.radius.value=T.radius,n.setRenderTarget(T.map),n.clear(),n.renderBufferDirect(C,null,L,f,g,null)}function _(T,C,L,S){let b=null,I=L.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(I!==void 0)b=I;else if(b=L.isPointLight===!0?l:o,n.localClippingEnabled&&C.clipShadows===!0&&Array.isArray(C.clippingPlanes)&&C.clippingPlanes.length!==0||C.displacementMap&&C.displacementScale!==0||C.alphaMap&&C.alphaTest>0||C.map&&C.alphaTest>0||C.alphaToCoverage===!0){let F=b.uuid,O=C.uuid,G=c[F];G===void 0&&(G={},c[F]=G);let Y=G[O];Y===void 0&&(Y=b.clone(),G[O]=Y,C.addEventListener("dispose",E)),b=Y}if(b.visible=C.visible,b.wireframe=C.wireframe,S===$n?b.side=C.shadowSide!==null?C.shadowSide:C.side:b.side=C.shadowSide!==null?C.shadowSide:u[C.side],b.alphaMap=C.alphaMap,b.alphaTest=C.alphaToCoverage===!0?.5:C.alphaTest,b.map=C.map,b.clipShadows=C.clipShadows,b.clippingPlanes=C.clippingPlanes,b.clipIntersection=C.clipIntersection,b.displacementMap=C.displacementMap,b.displacementScale=C.displacementScale,b.displacementBias=C.displacementBias,b.wireframeLinewidth=C.wireframeLinewidth,b.linewidth=C.linewidth,L.isPointLight===!0&&b.isMeshDistanceMaterial===!0){let F=n.properties.get(b);F.light=L}return b}function w(T,C,L,S,b){if(T.visible===!1)return;if(T.layers.test(C.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&b===$n)&&(!T.frustumCulled||i.intersectsObject(T))){T.modelViewMatrix.multiplyMatrices(L.matrixWorldInverse,T.matrixWorld);let O=e.update(T),G=T.material;if(Array.isArray(G)){let Y=O.groups;for(let q=0,oe=Y.length;q<oe;q++){let X=Y[q],re=G[X.materialIndex];if(re&&re.visible){let he=_(T,re,S,b);T.onBeforeShadow(n,T,C,L,O,he,X),n.renderBufferDirect(L,null,O,he,T,X),T.onAfterShadow(n,T,C,L,O,he,X)}}}else if(G.visible){let Y=_(T,G,S,b);T.onBeforeShadow(n,T,C,L,O,Y,null),n.renderBufferDirect(L,null,O,Y,T,null),T.onAfterShadow(n,T,C,L,O,Y,null)}}let F=T.children;for(let O=0,G=F.length;O<G;O++)w(F[O],C,L,S,b)}function E(T){T.target.removeEventListener("dispose",E);for(let L in c){let S=c[L],b=T.target.uuid;b in S&&(S[b].dispose(),delete S[b])}}}var nv={[_o]:bo,[Mo]:To,[So]:Ao,[Xi]:wo,[bo]:_o,[To]:Mo,[Ao]:So,[wo]:Xi};function iv(n,e){function t(){let P=!1,fe=new gt,le=null,ce=new gt(0,0,0,0);return{setMask:function(ne){le!==ne&&!P&&(n.colorMask(ne,ne,ne,ne),le=ne)},setLocked:function(ne){P=ne},setClear:function(ne,J,ve,Ve,yt){yt===!0&&(ne*=Ve,J*=Ve,ve*=Ve),fe.set(ne,J,ve,Ve),ce.equals(fe)===!1&&(n.clearColor(ne,J,ve,Ve),ce.copy(fe))},reset:function(){P=!1,le=null,ce.set(-1,0,0,0)}}}function i(){let P=!1,fe=!1,le=null,ce=null,ne=null;return{setReversed:function(J){if(fe!==J){let ve=e.get("EXT_clip_control");J?ve.clipControlEXT(ve.LOWER_LEFT_EXT,ve.ZERO_TO_ONE_EXT):ve.clipControlEXT(ve.LOWER_LEFT_EXT,ve.NEGATIVE_ONE_TO_ONE_EXT),fe=J;let Ve=ne;ne=null,this.setClear(Ve)}},getReversed:function(){return fe},setTest:function(J){J?j(n.DEPTH_TEST):ye(n.DEPTH_TEST)},setMask:function(J){le!==J&&!P&&(n.depthMask(J),le=J)},setFunc:function(J){if(fe&&(J=nv[J]),ce!==J){switch(J){case _o:n.depthFunc(n.NEVER);break;case bo:n.depthFunc(n.ALWAYS);break;case Mo:n.depthFunc(n.LESS);break;case Xi:n.depthFunc(n.LEQUAL);break;case So:n.depthFunc(n.EQUAL);break;case wo:n.depthFunc(n.GEQUAL);break;case To:n.depthFunc(n.GREATER);break;case Ao:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}ce=J}},setLocked:function(J){P=J},setClear:function(J){ne!==J&&(fe&&(J=1-J),n.clearDepth(J),ne=J)},reset:function(){P=!1,le=null,ce=null,ne=null,fe=!1}}}function s(){let P=!1,fe=null,le=null,ce=null,ne=null,J=null,ve=null,Ve=null,yt=null;return{setTest:function(ht){P||(ht?j(n.STENCIL_TEST):ye(n.STENCIL_TEST))},setMask:function(ht){fe!==ht&&!P&&(n.stencilMask(ht),fe=ht)},setFunc:function(ht,zn,wn){(le!==ht||ce!==zn||ne!==wn)&&(n.stencilFunc(ht,zn,wn),le=ht,ce=zn,ne=wn)},setOp:function(ht,zn,wn){(J!==ht||ve!==zn||Ve!==wn)&&(n.stencilOp(ht,zn,wn),J=ht,ve=zn,Ve=wn)},setLocked:function(ht){P=ht},setClear:function(ht){yt!==ht&&(n.clearStencil(ht),yt=ht)},reset:function(){P=!1,fe=null,le=null,ce=null,ne=null,J=null,ve=null,Ve=null,yt=null}}}let r=new t,a=new i,o=new s,l=new WeakMap,c=new WeakMap,h={},u={},p=new WeakMap,f=[],x=null,g=!1,m=null,d=null,y=null,_=null,w=null,E=null,T=null,C=new Ce(0,0,0),L=0,S=!1,b=null,I=null,F=null,O=null,G=null,Y=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),q=!1,oe=0,X=n.getParameter(n.VERSION);X.indexOf("WebGL")!==-1?(oe=parseFloat(/^WebGL (\d)/.exec(X)[1]),q=oe>=1):X.indexOf("OpenGL ES")!==-1&&(oe=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),q=oe>=2);let re=null,he={},Pe=n.getParameter(n.SCISSOR_BOX),tt=n.getParameter(n.VIEWPORT),ct=new gt().fromArray(Pe),pt=new gt().fromArray(tt);function mt(P,fe,le,ce){let ne=new Uint8Array(4),J=n.createTexture();n.bindTexture(P,J),n.texParameteri(P,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(P,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let ve=0;ve<le;ve++)P===n.TEXTURE_3D||P===n.TEXTURE_2D_ARRAY?n.texImage3D(fe,0,n.RGBA,1,1,ce,0,n.RGBA,n.UNSIGNED_BYTE,ne):n.texImage2D(fe+ve,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,ne);return J}let Z={};Z[n.TEXTURE_2D]=mt(n.TEXTURE_2D,n.TEXTURE_2D,1),Z[n.TEXTURE_CUBE_MAP]=mt(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Z[n.TEXTURE_2D_ARRAY]=mt(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Z[n.TEXTURE_3D]=mt(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),j(n.DEPTH_TEST),a.setFunc(Xi),Ke(!1),je(Ic),j(n.CULL_FACE),_t(Yn);function j(P){h[P]!==!0&&(n.enable(P),h[P]=!0)}function ye(P){h[P]!==!1&&(n.disable(P),h[P]=!1)}function He(P,fe){return u[P]!==fe?(n.bindFramebuffer(P,fe),u[P]=fe,P===n.DRAW_FRAMEBUFFER&&(u[n.FRAMEBUFFER]=fe),P===n.FRAMEBUFFER&&(u[n.DRAW_FRAMEBUFFER]=fe),!0):!1}function Ae(P,fe){let le=f,ce=!1;if(P){le=p.get(fe),le===void 0&&(le=[],p.set(fe,le));let ne=P.textures;if(le.length!==ne.length||le[0]!==n.COLOR_ATTACHMENT0){for(let J=0,ve=ne.length;J<ve;J++)le[J]=n.COLOR_ATTACHMENT0+J;le.length=ne.length,ce=!0}}else le[0]!==n.BACK&&(le[0]=n.BACK,ce=!0);ce&&n.drawBuffers(le)}function Je(P){return x!==P?(n.useProgram(P),x=P,!0):!1}let Bt={[wi]:n.FUNC_ADD,[Fu]:n.FUNC_SUBTRACT,[ku]:n.FUNC_REVERSE_SUBTRACT};Bt[Ou]=n.MIN,Bt[Bu]=n.MAX;let Ze={[zu]:n.ZERO,[Vu]:n.ONE,[Gu]:n.SRC_COLOR,[Za]:n.SRC_ALPHA,[Yu]:n.SRC_ALPHA_SATURATE,[qu]:n.DST_COLOR,[Wu]:n.DST_ALPHA,[Hu]:n.ONE_MINUS_SRC_COLOR,[Ja]:n.ONE_MINUS_SRC_ALPHA,[$u]:n.ONE_MINUS_DST_COLOR,[Xu]:n.ONE_MINUS_DST_ALPHA,[Zu]:n.CONSTANT_COLOR,[Ju]:n.ONE_MINUS_CONSTANT_COLOR,[Ku]:n.CONSTANT_ALPHA,[ju]:n.ONE_MINUS_CONSTANT_ALPHA};function _t(P,fe,le,ce,ne,J,ve,Ve,yt,ht){if(P===Yn){g===!0&&(ye(n.BLEND),g=!1);return}if(g===!1&&(j(n.BLEND),g=!0),P!==Nu){if(P!==m||ht!==S){if((d!==wi||w!==wi)&&(n.blendEquation(n.FUNC_ADD),d=wi,w=wi),ht)switch(P){case Wi:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Ci:n.blendFunc(n.ONE,n.ONE);break;case Lc:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Dc:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:qe("WebGLState: Invalid blending: ",P);break}else switch(P){case Wi:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Ci:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Lc:qe("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Dc:qe("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:qe("WebGLState: Invalid blending: ",P);break}y=null,_=null,E=null,T=null,C.set(0,0,0),L=0,m=P,S=ht}return}ne=ne||fe,J=J||le,ve=ve||ce,(fe!==d||ne!==w)&&(n.blendEquationSeparate(Bt[fe],Bt[ne]),d=fe,w=ne),(le!==y||ce!==_||J!==E||ve!==T)&&(n.blendFuncSeparate(Ze[le],Ze[ce],Ze[J],Ze[ve]),y=le,_=ce,E=J,T=ve),(Ve.equals(C)===!1||yt!==L)&&(n.blendColor(Ve.r,Ve.g,Ve.b,yt),C.copy(Ve),L=yt),m=P,S=!1}function R(P,fe){P.side===un?ye(n.CULL_FACE):j(n.CULL_FACE);let le=P.side===kt;fe&&(le=!le),Ke(le),P.blending===Wi&&P.transparent===!1?_t(Yn):_t(P.blending,P.blendEquation,P.blendSrc,P.blendDst,P.blendEquationAlpha,P.blendSrcAlpha,P.blendDstAlpha,P.blendColor,P.blendAlpha,P.premultipliedAlpha),a.setFunc(P.depthFunc),a.setTest(P.depthTest),a.setMask(P.depthWrite),r.setMask(P.colorWrite);let ce=P.stencilWrite;o.setTest(ce),ce&&(o.setMask(P.stencilWriteMask),o.setFunc(P.stencilFunc,P.stencilRef,P.stencilFuncMask),o.setOp(P.stencilFail,P.stencilZFail,P.stencilZPass)),be(P.polygonOffset,P.polygonOffsetFactor,P.polygonOffsetUnits),P.alphaToCoverage===!0?j(n.SAMPLE_ALPHA_TO_COVERAGE):ye(n.SAMPLE_ALPHA_TO_COVERAGE)}function Ke(P){b!==P&&(P?n.frontFace(n.CW):n.frontFace(n.CCW),b=P)}function je(P){P!==Lu?(j(n.CULL_FACE),P!==I&&(P===Ic?n.cullFace(n.BACK):P===Du?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):ye(n.CULL_FACE),I=P}function xt(P){P!==F&&(q&&n.lineWidth(P),F=P)}function be(P,fe,le){P?(j(n.POLYGON_OFFSET_FILL),(O!==fe||G!==le)&&(n.polygonOffset(fe,le),O=fe,G=le)):ye(n.POLYGON_OFFSET_FILL)}function bt(P){P?j(n.SCISSOR_TEST):ye(n.SCISSOR_TEST)}function Re(P){P===void 0&&(P=n.TEXTURE0+Y-1),re!==P&&(n.activeTexture(P),re=P)}function Ge(P,fe,le){le===void 0&&(re===null?le=n.TEXTURE0+Y-1:le=re);let ce=he[le];ce===void 0&&(ce={type:void 0,texture:void 0},he[le]=ce),(ce.type!==P||ce.texture!==fe)&&(re!==le&&(n.activeTexture(le),re=le),n.bindTexture(P,fe||Z[P]),ce.type=P,ce.texture=fe)}function A(){let P=he[re];P!==void 0&&P.type!==void 0&&(n.bindTexture(P.type,null),P.type=void 0,P.texture=void 0)}function v(){try{n.compressedTexImage2D(...arguments)}catch(P){P("WebGLState:",P)}}function k(){try{n.compressedTexImage3D(...arguments)}catch(P){P("WebGLState:",P)}}function $(){try{n.texSubImage2D(...arguments)}catch(P){P("WebGLState:",P)}}function K(){try{n.texSubImage3D(...arguments)}catch(P){P("WebGLState:",P)}}function V(){try{n.compressedTexSubImage2D(...arguments)}catch(P){P("WebGLState:",P)}}function we(){try{n.compressedTexSubImage3D(...arguments)}catch(P){P("WebGLState:",P)}}function de(){try{n.texStorage2D(...arguments)}catch(P){P("WebGLState:",P)}}function Ie(){try{n.texStorage3D(...arguments)}catch(P){P("WebGLState:",P)}}function Me(){try{n.texImage2D(...arguments)}catch(P){P("WebGLState:",P)}}function Q(){try{n.texImage3D(...arguments)}catch(P){P("WebGLState:",P)}}function se(P){ct.equals(P)===!1&&(n.scissor(P.x,P.y,P.z,P.w),ct.copy(P))}function ke(P){pt.equals(P)===!1&&(n.viewport(P.x,P.y,P.z,P.w),pt.copy(P))}function Ue(P,fe){let le=c.get(fe);le===void 0&&(le=new WeakMap,c.set(fe,le));let ce=le.get(P);ce===void 0&&(ce=n.getUniformBlockIndex(fe,P.name),le.set(P,ce))}function xe(P,fe){let ce=c.get(fe).get(P);l.get(fe)!==ce&&(n.uniformBlockBinding(fe,ce,P.__bindingPointIndex),l.set(fe,ce))}function Be(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),h={},re=null,he={},u={},p=new WeakMap,f=[],x=null,g=!1,m=null,d=null,y=null,_=null,w=null,E=null,T=null,C=new Ce(0,0,0),L=0,S=!1,b=null,I=null,F=null,O=null,G=null,ct.set(0,0,n.canvas.width,n.canvas.height),pt.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:j,disable:ye,bindFramebuffer:He,drawBuffers:Ae,useProgram:Je,setBlending:_t,setMaterial:R,setFlipSided:Ke,setCullFace:je,setLineWidth:xt,setPolygonOffset:be,setScissorTest:bt,activeTexture:Re,bindTexture:Ge,unbindTexture:A,compressedTexImage2D:v,compressedTexImage3D:k,texImage2D:Me,texImage3D:Q,updateUBOMapping:Ue,uniformBlockBinding:xe,texStorage2D:de,texStorage3D:Ie,texSubImage2D:$,texSubImage3D:K,compressedTexSubImage2D:V,compressedTexSubImage3D:we,scissor:se,viewport:ke,reset:Be}}function sv(n,e,t,i,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ze,h=new WeakMap,u,p=new WeakMap,f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function x(A,v){return f?new OffscreenCanvas(A,v):Er("canvas")}function g(A,v,k){let $=1,K=Ge(A);if((K.width>k||K.height>k)&&($=k/Math.max(K.width,K.height)),$<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){let V=Math.floor($*K.width),we=Math.floor($*K.height);u===void 0&&(u=x(V,we));let de=v?x(V,we):u;return de.width=V,de.height=we,de.getContext("2d").drawImage(A,0,0,V,we),Fe("WebGLRenderer: Texture has been resized from ("+K.width+"x"+K.height+") to ("+V+"x"+we+")."),de}else return"data"in A&&Fe("WebGLRenderer: Image in DataTexture is too big ("+K.width+"x"+K.height+")."),A;return A}function m(A){return A.generateMipmaps}function d(A){n.generateMipmap(A)}function y(A){return A.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?n.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function _(A,v,k,$,K=!1){if(A!==null){if(n[A]!==void 0)return n[A];Fe("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let V=v;if(v===n.RED&&(k===n.FLOAT&&(V=n.R32F),k===n.HALF_FLOAT&&(V=n.R16F),k===n.UNSIGNED_BYTE&&(V=n.R8)),v===n.RED_INTEGER&&(k===n.UNSIGNED_BYTE&&(V=n.R8UI),k===n.UNSIGNED_SHORT&&(V=n.R16UI),k===n.UNSIGNED_INT&&(V=n.R32UI),k===n.BYTE&&(V=n.R8I),k===n.SHORT&&(V=n.R16I),k===n.INT&&(V=n.R32I)),v===n.RG&&(k===n.FLOAT&&(V=n.RG32F),k===n.HALF_FLOAT&&(V=n.RG16F),k===n.UNSIGNED_BYTE&&(V=n.RG8)),v===n.RG_INTEGER&&(k===n.UNSIGNED_BYTE&&(V=n.RG8UI),k===n.UNSIGNED_SHORT&&(V=n.RG16UI),k===n.UNSIGNED_INT&&(V=n.RG32UI),k===n.BYTE&&(V=n.RG8I),k===n.SHORT&&(V=n.RG16I),k===n.INT&&(V=n.RG32I)),v===n.RGB_INTEGER&&(k===n.UNSIGNED_BYTE&&(V=n.RGB8UI),k===n.UNSIGNED_SHORT&&(V=n.RGB16UI),k===n.UNSIGNED_INT&&(V=n.RGB32UI),k===n.BYTE&&(V=n.RGB8I),k===n.SHORT&&(V=n.RGB16I),k===n.INT&&(V=n.RGB32I)),v===n.RGBA_INTEGER&&(k===n.UNSIGNED_BYTE&&(V=n.RGBA8UI),k===n.UNSIGNED_SHORT&&(V=n.RGBA16UI),k===n.UNSIGNED_INT&&(V=n.RGBA32UI),k===n.BYTE&&(V=n.RGBA8I),k===n.SHORT&&(V=n.RGBA16I),k===n.INT&&(V=n.RGBA32I)),v===n.RGB&&(k===n.UNSIGNED_INT_5_9_9_9_REV&&(V=n.RGB9_E5),k===n.UNSIGNED_INT_10F_11F_11F_REV&&(V=n.R11F_G11F_B10F)),v===n.RGBA){let we=K?Tr:it.getTransfer($);k===n.FLOAT&&(V=n.RGBA32F),k===n.HALF_FLOAT&&(V=n.RGBA16F),k===n.UNSIGNED_BYTE&&(V=we===lt?n.SRGB8_ALPHA8:n.RGBA8),k===n.UNSIGNED_SHORT_4_4_4_4&&(V=n.RGBA4),k===n.UNSIGNED_SHORT_5_5_5_1&&(V=n.RGB5_A1)}return(V===n.R16F||V===n.R32F||V===n.RG16F||V===n.RG32F||V===n.RGBA16F||V===n.RGBA32F)&&e.get("EXT_color_buffer_float"),V}function w(A,v){let k;return A?v===null||v===Pi||v===qs?k=n.DEPTH24_STENCIL8:v===bn?k=n.DEPTH32F_STENCIL8:v===Xs&&(k=n.DEPTH24_STENCIL8,Fe("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===Pi||v===qs?k=n.DEPTH_COMPONENT24:v===bn?k=n.DEPTH_COMPONENT32F:v===Xs&&(k=n.DEPTH_COMPONENT16),k}function E(A,v){return m(A)===!0||A.isFramebufferTexture&&A.minFilter!==zt&&A.minFilter!==on?Math.log2(Math.max(v.width,v.height))+1:A.mipmaps!==void 0&&A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?v.mipmaps.length:1}function T(A){let v=A.target;v.removeEventListener("dispose",T),L(v),v.isVideoTexture&&h.delete(v)}function C(A){let v=A.target;v.removeEventListener("dispose",C),b(v)}function L(A){let v=i.get(A);if(v.__webglInit===void 0)return;let k=A.source,$=p.get(k);if($){let K=$[v.__cacheKey];K.usedTimes--,K.usedTimes===0&&S(A),Object.keys($).length===0&&p.delete(k)}i.remove(A)}function S(A){let v=i.get(A);n.deleteTexture(v.__webglTexture);let k=A.source,$=p.get(k);delete $[v.__cacheKey],a.memory.textures--}function b(A){let v=i.get(A);if(A.depthTexture&&(A.depthTexture.dispose(),i.remove(A.depthTexture)),A.isWebGLCubeRenderTarget)for(let $=0;$<6;$++){if(Array.isArray(v.__webglFramebuffer[$]))for(let K=0;K<v.__webglFramebuffer[$].length;K++)n.deleteFramebuffer(v.__webglFramebuffer[$][K]);else n.deleteFramebuffer(v.__webglFramebuffer[$]);v.__webglDepthbuffer&&n.deleteRenderbuffer(v.__webglDepthbuffer[$])}else{if(Array.isArray(v.__webglFramebuffer))for(let $=0;$<v.__webglFramebuffer.length;$++)n.deleteFramebuffer(v.__webglFramebuffer[$]);else n.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&n.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&n.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let $=0;$<v.__webglColorRenderbuffer.length;$++)v.__webglColorRenderbuffer[$]&&n.deleteRenderbuffer(v.__webglColorRenderbuffer[$]);v.__webglDepthRenderbuffer&&n.deleteRenderbuffer(v.__webglDepthRenderbuffer)}let k=A.textures;for(let $=0,K=k.length;$<K;$++){let V=i.get(k[$]);V.__webglTexture&&(n.deleteTexture(V.__webglTexture),a.memory.textures--),i.remove(k[$])}i.remove(A)}let I=0;function F(){I=0}function O(){let A=I;return A>=s.maxTextures&&Fe("WebGLTextures: Trying to use "+A+" texture units while this GPU supports only "+s.maxTextures),I+=1,A}function G(A){let v=[];return v.push(A.wrapS),v.push(A.wrapT),v.push(A.wrapR||0),v.push(A.magFilter),v.push(A.minFilter),v.push(A.anisotropy),v.push(A.internalFormat),v.push(A.format),v.push(A.type),v.push(A.generateMipmaps),v.push(A.premultiplyAlpha),v.push(A.flipY),v.push(A.unpackAlignment),v.push(A.colorSpace),v.join()}function Y(A,v){let k=i.get(A);if(A.isVideoTexture&&bt(A),A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&k.__version!==A.version){let $=A.image;if($===null)Fe("WebGLRenderer: Texture marked for update but no image data found.");else if($.complete===!1)Fe("WebGLRenderer: Texture marked for update but image is incomplete");else{Z(k,A,v);return}}else A.isExternalTexture&&(k.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,k.__webglTexture,n.TEXTURE0+v)}function q(A,v){let k=i.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&k.__version!==A.version){Z(k,A,v);return}else A.isExternalTexture&&(k.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,k.__webglTexture,n.TEXTURE0+v)}function oe(A,v){let k=i.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&k.__version!==A.version){Z(k,A,v);return}t.bindTexture(n.TEXTURE_3D,k.__webglTexture,n.TEXTURE0+v)}function X(A,v){let k=i.get(A);if(A.version>0&&k.__version!==A.version){j(k,A,v);return}t.bindTexture(n.TEXTURE_CUBE_MAP,k.__webglTexture,n.TEXTURE0+v)}let re={[Ka]:n.REPEAT,[Hn]:n.CLAMP_TO_EDGE,[ja]:n.MIRRORED_REPEAT},he={[zt]:n.NEAREST,[cd]:n.NEAREST_MIPMAP_NEAREST,[ta]:n.NEAREST_MIPMAP_LINEAR,[on]:n.LINEAR,[Po]:n.LINEAR_MIPMAP_NEAREST,[Ri]:n.LINEAR_MIPMAP_LINEAR},Pe={[fd]:n.NEVER,[vd]:n.ALWAYS,[pd]:n.LESS,[Vc]:n.LEQUAL,[md]:n.EQUAL,[yd]:n.GEQUAL,[xd]:n.GREATER,[gd]:n.NOTEQUAL};function tt(A,v){if(v.type===bn&&e.has("OES_texture_float_linear")===!1&&(v.magFilter===on||v.magFilter===Po||v.magFilter===ta||v.magFilter===Ri||v.minFilter===on||v.minFilter===Po||v.minFilter===ta||v.minFilter===Ri)&&Fe("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(A,n.TEXTURE_WRAP_S,re[v.wrapS]),n.texParameteri(A,n.TEXTURE_WRAP_T,re[v.wrapT]),(A===n.TEXTURE_3D||A===n.TEXTURE_2D_ARRAY)&&n.texParameteri(A,n.TEXTURE_WRAP_R,re[v.wrapR]),n.texParameteri(A,n.TEXTURE_MAG_FILTER,he[v.magFilter]),n.texParameteri(A,n.TEXTURE_MIN_FILTER,he[v.minFilter]),v.compareFunction&&(n.texParameteri(A,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(A,n.TEXTURE_COMPARE_FUNC,Pe[v.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===zt||v.minFilter!==ta&&v.minFilter!==Ri||v.type===bn&&e.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||i.get(v).__currentAnisotropy){let k=e.get("EXT_texture_filter_anisotropic");n.texParameterf(A,k.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,s.getMaxAnisotropy())),i.get(v).__currentAnisotropy=v.anisotropy}}}function ct(A,v){let k=!1;A.__webglInit===void 0&&(A.__webglInit=!0,v.addEventListener("dispose",T));let $=v.source,K=p.get($);K===void 0&&(K={},p.set($,K));let V=G(v);if(V!==A.__cacheKey){K[V]===void 0&&(K[V]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,k=!0),K[V].usedTimes++;let we=K[A.__cacheKey];we!==void 0&&(K[A.__cacheKey].usedTimes--,we.usedTimes===0&&S(v)),A.__cacheKey=V,A.__webglTexture=K[V].texture}return k}function pt(A,v,k){return Math.floor(Math.floor(A/k)/v)}function mt(A,v,k,$){let V=A.updateRanges;if(V.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,v.width,v.height,k,$,v.data);else{V.sort((Q,se)=>Q.start-se.start);let we=0;for(let Q=1;Q<V.length;Q++){let se=V[we],ke=V[Q],Ue=se.start+se.count,xe=pt(ke.start,v.width,4),Be=pt(se.start,v.width,4);ke.start<=Ue+1&&xe===Be&&pt(ke.start+ke.count-1,v.width,4)===xe?se.count=Math.max(se.count,ke.start+ke.count-se.start):(++we,V[we]=ke)}V.length=we+1;let de=n.getParameter(n.UNPACK_ROW_LENGTH),Ie=n.getParameter(n.UNPACK_SKIP_PIXELS),Me=n.getParameter(n.UNPACK_SKIP_ROWS);n.pixelStorei(n.UNPACK_ROW_LENGTH,v.width);for(let Q=0,se=V.length;Q<se;Q++){let ke=V[Q],Ue=Math.floor(ke.start/4),xe=Math.ceil(ke.count/4),Be=Ue%v.width,P=Math.floor(Ue/v.width),fe=xe,le=1;n.pixelStorei(n.UNPACK_SKIP_PIXELS,Be),n.pixelStorei(n.UNPACK_SKIP_ROWS,P),t.texSubImage2D(n.TEXTURE_2D,0,Be,P,fe,le,k,$,v.data)}A.clearUpdateRanges(),n.pixelStorei(n.UNPACK_ROW_LENGTH,de),n.pixelStorei(n.UNPACK_SKIP_PIXELS,Ie),n.pixelStorei(n.UNPACK_SKIP_ROWS,Me)}}function Z(A,v,k){let $=n.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&($=n.TEXTURE_2D_ARRAY),v.isData3DTexture&&($=n.TEXTURE_3D);let K=ct(A,v),V=v.source;t.bindTexture($,A.__webglTexture,n.TEXTURE0+k);let we=i.get(V);if(V.version!==we.__version||K===!0){t.activeTexture(n.TEXTURE0+k);let de=it.getPrimaries(it.workingColorSpace),Ie=v.colorSpace===di?null:it.getPrimaries(v.colorSpace),Me=v.colorSpace===di||de===Ie?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,v.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,v.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Me);let Q=g(v.image,!1,s.maxTextureSize);Q=Re(v,Q);let se=r.convert(v.format,v.colorSpace),ke=r.convert(v.type),Ue=_(v.internalFormat,se,ke,v.colorSpace,v.isVideoTexture);tt($,v);let xe,Be=v.mipmaps,P=v.isVideoTexture!==!0,fe=we.__version===void 0||K===!0,le=V.dataReady,ce=E(v,Q);if(v.isDepthTexture)Ue=w(v.format===$s,v.type),fe&&(P?t.texStorage2D(n.TEXTURE_2D,1,Ue,Q.width,Q.height):t.texImage2D(n.TEXTURE_2D,0,Ue,Q.width,Q.height,0,se,ke,null));else if(v.isDataTexture)if(Be.length>0){P&&fe&&t.texStorage2D(n.TEXTURE_2D,ce,Ue,Be[0].width,Be[0].height);for(let ne=0,J=Be.length;ne<J;ne++)xe=Be[ne],P?le&&t.texSubImage2D(n.TEXTURE_2D,ne,0,0,xe.width,xe.height,se,ke,xe.data):t.texImage2D(n.TEXTURE_2D,ne,Ue,xe.width,xe.height,0,se,ke,xe.data);v.generateMipmaps=!1}else P?(fe&&t.texStorage2D(n.TEXTURE_2D,ce,Ue,Q.width,Q.height),le&&mt(v,Q,se,ke)):t.texImage2D(n.TEXTURE_2D,0,Ue,Q.width,Q.height,0,se,ke,Q.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){P&&fe&&t.texStorage3D(n.TEXTURE_2D_ARRAY,ce,Ue,Be[0].width,Be[0].height,Q.depth);for(let ne=0,J=Be.length;ne<J;ne++)if(xe=Be[ne],v.format!==dn)if(se!==null)if(P){if(le)if(v.layerUpdates.size>0){let ve=Zc(xe.width,xe.height,v.format,v.type);for(let Ve of v.layerUpdates){let yt=xe.data.subarray(Ve*ve/xe.data.BYTES_PER_ELEMENT,(Ve+1)*ve/xe.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ne,0,0,Ve,xe.width,xe.height,1,se,yt)}v.clearLayerUpdates()}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ne,0,0,0,xe.width,xe.height,Q.depth,se,xe.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,ne,Ue,xe.width,xe.height,Q.depth,0,xe.data,0,0);else Fe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else P?le&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,ne,0,0,0,xe.width,xe.height,Q.depth,se,ke,xe.data):t.texImage3D(n.TEXTURE_2D_ARRAY,ne,Ue,xe.width,xe.height,Q.depth,0,se,ke,xe.data)}else{P&&fe&&t.texStorage2D(n.TEXTURE_2D,ce,Ue,Be[0].width,Be[0].height);for(let ne=0,J=Be.length;ne<J;ne++)xe=Be[ne],v.format!==dn?se!==null?P?le&&t.compressedTexSubImage2D(n.TEXTURE_2D,ne,0,0,xe.width,xe.height,se,xe.data):t.compressedTexImage2D(n.TEXTURE_2D,ne,Ue,xe.width,xe.height,0,xe.data):Fe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):P?le&&t.texSubImage2D(n.TEXTURE_2D,ne,0,0,xe.width,xe.height,se,ke,xe.data):t.texImage2D(n.TEXTURE_2D,ne,Ue,xe.width,xe.height,0,se,ke,xe.data)}else if(v.isDataArrayTexture)if(P){if(fe&&t.texStorage3D(n.TEXTURE_2D_ARRAY,ce,Ue,Q.width,Q.height,Q.depth),le)if(v.layerUpdates.size>0){let ne=Zc(Q.width,Q.height,v.format,v.type);for(let J of v.layerUpdates){let ve=Q.data.subarray(J*ne/Q.data.BYTES_PER_ELEMENT,(J+1)*ne/Q.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,J,Q.width,Q.height,1,se,ke,ve)}v.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,Q.width,Q.height,Q.depth,se,ke,Q.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,Ue,Q.width,Q.height,Q.depth,0,se,ke,Q.data);else if(v.isData3DTexture)P?(fe&&t.texStorage3D(n.TEXTURE_3D,ce,Ue,Q.width,Q.height,Q.depth),le&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,Q.width,Q.height,Q.depth,se,ke,Q.data)):t.texImage3D(n.TEXTURE_3D,0,Ue,Q.width,Q.height,Q.depth,0,se,ke,Q.data);else if(v.isFramebufferTexture){if(fe)if(P)t.texStorage2D(n.TEXTURE_2D,ce,Ue,Q.width,Q.height);else{let ne=Q.width,J=Q.height;for(let ve=0;ve<ce;ve++)t.texImage2D(n.TEXTURE_2D,ve,Ue,ne,J,0,se,ke,null),ne>>=1,J>>=1}}else if(Be.length>0){if(P&&fe){let ne=Ge(Be[0]);t.texStorage2D(n.TEXTURE_2D,ce,Ue,ne.width,ne.height)}for(let ne=0,J=Be.length;ne<J;ne++)xe=Be[ne],P?le&&t.texSubImage2D(n.TEXTURE_2D,ne,0,0,se,ke,xe):t.texImage2D(n.TEXTURE_2D,ne,Ue,se,ke,xe);v.generateMipmaps=!1}else if(P){if(fe){let ne=Ge(Q);t.texStorage2D(n.TEXTURE_2D,ce,Ue,ne.width,ne.height)}le&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,se,ke,Q)}else t.texImage2D(n.TEXTURE_2D,0,Ue,se,ke,Q);m(v)&&d($),we.__version=V.version,v.onUpdate&&v.onUpdate(v)}A.__version=v.version}function j(A,v,k){if(v.image.length!==6)return;let $=ct(A,v),K=v.source;t.bindTexture(n.TEXTURE_CUBE_MAP,A.__webglTexture,n.TEXTURE0+k);let V=i.get(K);if(K.version!==V.__version||$===!0){t.activeTexture(n.TEXTURE0+k);let we=it.getPrimaries(it.workingColorSpace),de=v.colorSpace===di?null:it.getPrimaries(v.colorSpace),Ie=v.colorSpace===di||we===de?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,v.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,v.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ie);let Me=v.isCompressedTexture||v.image[0].isCompressedTexture,Q=v.image[0]&&v.image[0].isDataTexture,se=[];for(let J=0;J<6;J++)!Me&&!Q?se[J]=g(v.image[J],!0,s.maxCubemapSize):se[J]=Q?v.image[J].image:v.image[J],se[J]=Re(v,se[J]);let ke=se[0],Ue=r.convert(v.format,v.colorSpace),xe=r.convert(v.type),Be=_(v.internalFormat,Ue,xe,v.colorSpace),P=v.isVideoTexture!==!0,fe=V.__version===void 0||$===!0,le=K.dataReady,ce=E(v,ke);tt(n.TEXTURE_CUBE_MAP,v);let ne;if(Me){P&&fe&&t.texStorage2D(n.TEXTURE_CUBE_MAP,ce,Be,ke.width,ke.height);for(let J=0;J<6;J++){ne=se[J].mipmaps;for(let ve=0;ve<ne.length;ve++){let Ve=ne[ve];v.format!==dn?Ue!==null?P?le&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,ve,0,0,Ve.width,Ve.height,Ue,Ve.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,ve,Be,Ve.width,Ve.height,0,Ve.data):Fe("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):P?le&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,ve,0,0,Ve.width,Ve.height,Ue,xe,Ve.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,ve,Be,Ve.width,Ve.height,0,Ue,xe,Ve.data)}}}else{if(ne=v.mipmaps,P&&fe){ne.length>0&&ce++;let J=Ge(se[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,ce,Be,J.width,J.height)}for(let J=0;J<6;J++)if(Q){P?le&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,se[J].width,se[J].height,Ue,xe,se[J].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Be,se[J].width,se[J].height,0,Ue,xe,se[J].data);for(let ve=0;ve<ne.length;ve++){let yt=ne[ve].image[J].image;P?le&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,ve+1,0,0,yt.width,yt.height,Ue,xe,yt.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,ve+1,Be,yt.width,yt.height,0,Ue,xe,yt.data)}}else{P?le&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,Ue,xe,se[J]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Be,Ue,xe,se[J]);for(let ve=0;ve<ne.length;ve++){let Ve=ne[ve];P?le&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,ve+1,0,0,Ue,xe,Ve.image[J]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,ve+1,Be,Ue,xe,Ve.image[J])}}}m(v)&&d(n.TEXTURE_CUBE_MAP),V.__version=K.version,v.onUpdate&&v.onUpdate(v)}A.__version=v.version}function ye(A,v,k,$,K,V){let we=r.convert(k.format,k.colorSpace),de=r.convert(k.type),Ie=_(k.internalFormat,we,de,k.colorSpace),Me=i.get(v),Q=i.get(k);if(Q.__renderTarget=v,!Me.__hasExternalTextures){let se=Math.max(1,v.width>>V),ke=Math.max(1,v.height>>V);K===n.TEXTURE_3D||K===n.TEXTURE_2D_ARRAY?t.texImage3D(K,V,Ie,se,ke,v.depth,0,we,de,null):t.texImage2D(K,V,Ie,se,ke,0,we,de,null)}t.bindFramebuffer(n.FRAMEBUFFER,A),be(v)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,$,K,Q.__webglTexture,0,xt(v)):(K===n.TEXTURE_2D||K>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&K<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,$,K,Q.__webglTexture,V),t.bindFramebuffer(n.FRAMEBUFFER,null)}function He(A,v,k){if(n.bindRenderbuffer(n.RENDERBUFFER,A),v.depthBuffer){let $=v.depthTexture,K=$&&$.isDepthTexture?$.type:null,V=w(v.stencilBuffer,K),we=v.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,de=xt(v);be(v)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,de,V,v.width,v.height):k?n.renderbufferStorageMultisample(n.RENDERBUFFER,de,V,v.width,v.height):n.renderbufferStorage(n.RENDERBUFFER,V,v.width,v.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,we,n.RENDERBUFFER,A)}else{let $=v.textures;for(let K=0;K<$.length;K++){let V=$[K],we=r.convert(V.format,V.colorSpace),de=r.convert(V.type),Ie=_(V.internalFormat,we,de,V.colorSpace),Me=xt(v);k&&be(v)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Me,Ie,v.width,v.height):be(v)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Me,Ie,v.width,v.height):n.renderbufferStorage(n.RENDERBUFFER,Ie,v.width,v.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Ae(A,v){if(v&&v.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(n.FRAMEBUFFER,A),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let $=i.get(v.depthTexture);$.__renderTarget=v,(!$.__webglTexture||v.depthTexture.image.width!==v.width||v.depthTexture.image.height!==v.height)&&(v.depthTexture.image.width=v.width,v.depthTexture.image.height=v.height,v.depthTexture.needsUpdate=!0),Y(v.depthTexture,0);let K=$.__webglTexture,V=xt(v);if(v.depthTexture.format===Ls)be(v)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,K,0,V):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,K,0);else if(v.depthTexture.format===$s)be(v)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,K,0,V):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,K,0);else throw new Error("Unknown depthTexture format")}function Je(A){let v=i.get(A),k=A.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==A.depthTexture){let $=A.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),$){let K=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,$.removeEventListener("dispose",K)};$.addEventListener("dispose",K),v.__depthDisposeCallback=K}v.__boundDepthTexture=$}if(A.depthTexture&&!v.__autoAllocateDepthBuffer){if(k)throw new Error("target.depthTexture not supported in Cube render targets");let $=A.texture.mipmaps;$&&$.length>0?Ae(v.__webglFramebuffer[0],A):Ae(v.__webglFramebuffer,A)}else if(k){v.__webglDepthbuffer=[];for(let $=0;$<6;$++)if(t.bindFramebuffer(n.FRAMEBUFFER,v.__webglFramebuffer[$]),v.__webglDepthbuffer[$]===void 0)v.__webglDepthbuffer[$]=n.createRenderbuffer(),He(v.__webglDepthbuffer[$],A,!1);else{let K=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,V=v.__webglDepthbuffer[$];n.bindRenderbuffer(n.RENDERBUFFER,V),n.framebufferRenderbuffer(n.FRAMEBUFFER,K,n.RENDERBUFFER,V)}}else{let $=A.texture.mipmaps;if($&&$.length>0?t.bindFramebuffer(n.FRAMEBUFFER,v.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=n.createRenderbuffer(),He(v.__webglDepthbuffer,A,!1);else{let K=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,V=v.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,V),n.framebufferRenderbuffer(n.FRAMEBUFFER,K,n.RENDERBUFFER,V)}}t.bindFramebuffer(n.FRAMEBUFFER,null)}function Bt(A,v,k){let $=i.get(A);v!==void 0&&ye($.__webglFramebuffer,A,A.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),k!==void 0&&Je(A)}function Ze(A){let v=A.texture,k=i.get(A),$=i.get(v);A.addEventListener("dispose",C);let K=A.textures,V=A.isWebGLCubeRenderTarget===!0,we=K.length>1;if(we||($.__webglTexture===void 0&&($.__webglTexture=n.createTexture()),$.__version=v.version,a.memory.textures++),V){k.__webglFramebuffer=[];for(let de=0;de<6;de++)if(v.mipmaps&&v.mipmaps.length>0){k.__webglFramebuffer[de]=[];for(let Ie=0;Ie<v.mipmaps.length;Ie++)k.__webglFramebuffer[de][Ie]=n.createFramebuffer()}else k.__webglFramebuffer[de]=n.createFramebuffer()}else{if(v.mipmaps&&v.mipmaps.length>0){k.__webglFramebuffer=[];for(let de=0;de<v.mipmaps.length;de++)k.__webglFramebuffer[de]=n.createFramebuffer()}else k.__webglFramebuffer=n.createFramebuffer();if(we)for(let de=0,Ie=K.length;de<Ie;de++){let Me=i.get(K[de]);Me.__webglTexture===void 0&&(Me.__webglTexture=n.createTexture(),a.memory.textures++)}if(A.samples>0&&be(A)===!1){k.__webglMultisampledFramebuffer=n.createFramebuffer(),k.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,k.__webglMultisampledFramebuffer);for(let de=0;de<K.length;de++){let Ie=K[de];k.__webglColorRenderbuffer[de]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,k.__webglColorRenderbuffer[de]);let Me=r.convert(Ie.format,Ie.colorSpace),Q=r.convert(Ie.type),se=_(Ie.internalFormat,Me,Q,Ie.colorSpace,A.isXRRenderTarget===!0),ke=xt(A);n.renderbufferStorageMultisample(n.RENDERBUFFER,ke,se,A.width,A.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+de,n.RENDERBUFFER,k.__webglColorRenderbuffer[de])}n.bindRenderbuffer(n.RENDERBUFFER,null),A.depthBuffer&&(k.__webglDepthRenderbuffer=n.createRenderbuffer(),He(k.__webglDepthRenderbuffer,A,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(V){t.bindTexture(n.TEXTURE_CUBE_MAP,$.__webglTexture),tt(n.TEXTURE_CUBE_MAP,v);for(let de=0;de<6;de++)if(v.mipmaps&&v.mipmaps.length>0)for(let Ie=0;Ie<v.mipmaps.length;Ie++)ye(k.__webglFramebuffer[de][Ie],A,v,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+de,Ie);else ye(k.__webglFramebuffer[de],A,v,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+de,0);m(v)&&d(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(we){for(let de=0,Ie=K.length;de<Ie;de++){let Me=K[de],Q=i.get(Me),se=n.TEXTURE_2D;(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(se=A.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(se,Q.__webglTexture),tt(se,Me),ye(k.__webglFramebuffer,A,Me,n.COLOR_ATTACHMENT0+de,se,0),m(Me)&&d(se)}t.unbindTexture()}else{let de=n.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(de=A.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(de,$.__webglTexture),tt(de,v),v.mipmaps&&v.mipmaps.length>0)for(let Ie=0;Ie<v.mipmaps.length;Ie++)ye(k.__webglFramebuffer[Ie],A,v,n.COLOR_ATTACHMENT0,de,Ie);else ye(k.__webglFramebuffer,A,v,n.COLOR_ATTACHMENT0,de,0);m(v)&&d(de),t.unbindTexture()}A.depthBuffer&&Je(A)}function _t(A){let v=A.textures;for(let k=0,$=v.length;k<$;k++){let K=v[k];if(m(K)){let V=y(A),we=i.get(K).__webglTexture;t.bindTexture(V,we),d(V),t.unbindTexture()}}}let R=[],Ke=[];function je(A){if(A.samples>0){if(be(A)===!1){let v=A.textures,k=A.width,$=A.height,K=n.COLOR_BUFFER_BIT,V=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,we=i.get(A),de=v.length>1;if(de)for(let Me=0;Me<v.length;Me++)t.bindFramebuffer(n.FRAMEBUFFER,we.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Me,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,we.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Me,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,we.__webglMultisampledFramebuffer);let Ie=A.texture.mipmaps;Ie&&Ie.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,we.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,we.__webglFramebuffer);for(let Me=0;Me<v.length;Me++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(K|=n.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(K|=n.STENCIL_BUFFER_BIT)),de){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,we.__webglColorRenderbuffer[Me]);let Q=i.get(v[Me]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Q,0)}n.blitFramebuffer(0,0,k,$,0,0,k,$,K,n.NEAREST),l===!0&&(R.length=0,Ke.length=0,R.push(n.COLOR_ATTACHMENT0+Me),A.depthBuffer&&A.resolveDepthBuffer===!1&&(R.push(V),Ke.push(V),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,Ke)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,R))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),de)for(let Me=0;Me<v.length;Me++){t.bindFramebuffer(n.FRAMEBUFFER,we.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Me,n.RENDERBUFFER,we.__webglColorRenderbuffer[Me]);let Q=i.get(v[Me]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,we.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Me,n.TEXTURE_2D,Q,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,we.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.resolveDepthBuffer===!1&&l){let v=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[v])}}}function xt(A){return Math.min(s.maxSamples,A.samples)}function be(A){let v=i.get(A);return A.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function bt(A){let v=a.render.frame;h.get(A)!==v&&(h.set(A,v),A.update())}function Re(A,v){let k=A.colorSpace,$=A.format,K=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||k!==qi&&k!==di&&(it.getTransfer(k)===lt?($!==dn||K!==Fn)&&Fe("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):qe("WebGLTextures: Unsupported texture color space:",k)),v}function Ge(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=O,this.resetTextureUnits=F,this.setTexture2D=Y,this.setTexture2DArray=q,this.setTexture3D=oe,this.setTextureCube=X,this.rebindTextures=Bt,this.setupRenderTarget=Ze,this.updateRenderTargetMipmap=_t,this.updateMultisampleRenderTarget=je,this.setupDepthRenderbuffer=Je,this.setupFrameBufferTexture=ye,this.useMultisampledRTT=be}function rv(n,e){function t(i,s=di){let r,a=it.getTransfer(s);if(i===Fn)return n.UNSIGNED_BYTE;if(i===Lo)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Do)return n.UNSIGNED_SHORT_5_5_5_1;if(i===kc)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Oc)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Nc)return n.BYTE;if(i===Fc)return n.SHORT;if(i===Xs)return n.UNSIGNED_SHORT;if(i===Io)return n.INT;if(i===Pi)return n.UNSIGNED_INT;if(i===bn)return n.FLOAT;if(i===es)return n.HALF_FLOAT;if(i===Bc)return n.ALPHA;if(i===zc)return n.RGB;if(i===dn)return n.RGBA;if(i===Ls)return n.DEPTH_COMPONENT;if(i===$s)return n.DEPTH_STENCIL;if(i===ts)return n.RED;if(i===Uo)return n.RED_INTEGER;if(i===No)return n.RG;if(i===Fo)return n.RG_INTEGER;if(i===ko)return n.RGBA_INTEGER;if(i===na||i===ia||i===sa||i===ra)if(a===lt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===na)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===ia)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===sa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===ra)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===na)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===ia)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===sa)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===ra)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Oo||i===Bo||i===zo||i===Vo)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Oo)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Bo)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===zo)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Vo)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Go||i===Ho||i===Wo)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Go||i===Ho)return a===lt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Wo)return a===lt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Xo||i===qo||i===$o||i===Yo||i===Zo||i===Jo||i===Ko||i===jo||i===Qo||i===el||i===tl||i===nl||i===il||i===sl)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Xo)return a===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===qo)return a===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===$o)return a===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Yo)return a===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Zo)return a===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Jo)return a===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Ko)return a===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===jo)return a===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Qo)return a===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===el)return a===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===tl)return a===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===nl)return a===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===il)return a===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===sl)return a===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===rl||i===al||i===ol)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===rl)return a===lt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===al)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===ol)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===ll||i===cl||i===hl||i===ul)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===ll)return r.COMPRESSED_RED_RGTC1_EXT;if(i===cl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===hl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===ul)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===qs?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var av=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,ov=`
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

}`,oh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new Gr(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new yn({vertexShader:av,fragmentShader:ov,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new rt(new Ji(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},lh=class extends ci{constructor(e,t){super();let i=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,p=null,f=null,x=null,g=typeof XRWebGLBinding<"u",m=new oh,d={},y=t.getContextAttributes(),_=null,w=null,E=[],T=[],C=new ze,L=null,S=new Xt;S.viewport=new gt;let b=new Xt;b.viewport=new gt;let I=[S,b],F=new vo,O=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let j=E[Z];return j===void 0&&(j=new Os,E[Z]=j),j.getTargetRaySpace()},this.getControllerGrip=function(Z){let j=E[Z];return j===void 0&&(j=new Os,E[Z]=j),j.getGripSpace()},this.getHand=function(Z){let j=E[Z];return j===void 0&&(j=new Os,E[Z]=j),j.getHandSpace()};function Y(Z){let j=T.indexOf(Z.inputSource);if(j===-1)return;let ye=E[j];ye!==void 0&&(ye.update(Z.inputSource,Z.frame,c||a),ye.dispatchEvent({type:Z.type,data:Z.inputSource}))}function q(){s.removeEventListener("select",Y),s.removeEventListener("selectstart",Y),s.removeEventListener("selectend",Y),s.removeEventListener("squeeze",Y),s.removeEventListener("squeezestart",Y),s.removeEventListener("squeezeend",Y),s.removeEventListener("end",q),s.removeEventListener("inputsourceschange",oe);for(let Z=0;Z<E.length;Z++){let j=T[Z];j!==null&&(T[Z]=null,E[Z].disconnect(j))}O=null,G=null,m.reset();for(let Z in d)delete d[Z];e.setRenderTarget(_),f=null,p=null,u=null,s=null,w=null,mt.stop(),i.isPresenting=!1,e.setPixelRatio(L),e.setSize(C.width,C.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){r=Z,i.isPresenting===!0&&Fe("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){o=Z,i.isPresenting===!0&&Fe("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Z){c=Z},this.getBaseLayer=function(){return p!==null?p:f},this.getBinding=function(){return u===null&&g&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return x},this.getSession=function(){return s},this.setSession=async function(Z){if(s=Z,s!==null){if(_=e.getRenderTarget(),s.addEventListener("select",Y),s.addEventListener("selectstart",Y),s.addEventListener("selectend",Y),s.addEventListener("squeeze",Y),s.addEventListener("squeezestart",Y),s.addEventListener("squeezeend",Y),s.addEventListener("end",q),s.addEventListener("inputsourceschange",oe),y.xrCompatible!==!0&&await t.makeXRCompatible(),L=e.getPixelRatio(),e.getSize(C),g&&"createProjectionLayer"in XRWebGLBinding.prototype){let ye=null,He=null,Ae=null;y.depth&&(Ae=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ye=y.stencil?$s:Ls,He=y.stencil?qs:Pi);let Je={colorFormat:t.RGBA8,depthFormat:Ae,scaleFactor:r};u=this.getBinding(),p=u.createProjectionLayer(Je),s.updateRenderState({layers:[p]}),e.setPixelRatio(1),e.setSize(p.textureWidth,p.textureHeight,!1),w=new qn(p.textureWidth,p.textureHeight,{format:dn,type:Fn,depthTexture:new Vr(p.textureWidth,p.textureHeight,He,void 0,void 0,void 0,void 0,void 0,void 0,ye),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}else{let ye={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,ye),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),w=new qn(f.framebufferWidth,f.framebufferHeight,{format:dn,type:Fn,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),mt.setContext(s),mt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function oe(Z){for(let j=0;j<Z.removed.length;j++){let ye=Z.removed[j],He=T.indexOf(ye);He>=0&&(T[He]=null,E[He].disconnect(ye))}for(let j=0;j<Z.added.length;j++){let ye=Z.added[j],He=T.indexOf(ye);if(He===-1){for(let Je=0;Je<E.length;Je++)if(Je>=T.length){T.push(ye),He=Je;break}else if(T[Je]===null){T[Je]=ye,He=Je;break}if(He===-1)break}let Ae=E[He];Ae&&Ae.connect(ye)}}let X=new D,re=new D;function he(Z,j,ye){X.setFromMatrixPosition(j.matrixWorld),re.setFromMatrixPosition(ye.matrixWorld);let He=X.distanceTo(re),Ae=j.projectionMatrix.elements,Je=ye.projectionMatrix.elements,Bt=Ae[14]/(Ae[10]-1),Ze=Ae[14]/(Ae[10]+1),_t=(Ae[9]+1)/Ae[5],R=(Ae[9]-1)/Ae[5],Ke=(Ae[8]-1)/Ae[0],je=(Je[8]+1)/Je[0],xt=Bt*Ke,be=Bt*je,bt=He/(-Ke+je),Re=bt*-Ke;if(j.matrixWorld.decompose(Z.position,Z.quaternion,Z.scale),Z.translateX(Re),Z.translateZ(bt),Z.matrixWorld.compose(Z.position,Z.quaternion,Z.scale),Z.matrixWorldInverse.copy(Z.matrixWorld).invert(),Ae[10]===-1)Z.projectionMatrix.copy(j.projectionMatrix),Z.projectionMatrixInverse.copy(j.projectionMatrixInverse);else{let Ge=Bt+bt,A=Ze+bt,v=xt-Re,k=be+(He-Re),$=_t*Ze/A*Ge,K=R*Ze/A*Ge;Z.projectionMatrix.makePerspective(v,k,$,K,Ge,A),Z.projectionMatrixInverse.copy(Z.projectionMatrix).invert()}}function Pe(Z,j){j===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(j.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(s===null)return;let j=Z.near,ye=Z.far;m.texture!==null&&(m.depthNear>0&&(j=m.depthNear),m.depthFar>0&&(ye=m.depthFar)),F.near=b.near=S.near=j,F.far=b.far=S.far=ye,(O!==F.near||G!==F.far)&&(s.updateRenderState({depthNear:F.near,depthFar:F.far}),O=F.near,G=F.far),F.layers.mask=Z.layers.mask|6,S.layers.mask=F.layers.mask&3,b.layers.mask=F.layers.mask&5;let He=Z.parent,Ae=F.cameras;Pe(F,He);for(let Je=0;Je<Ae.length;Je++)Pe(Ae[Je],He);Ae.length===2?he(F,S,b):F.projectionMatrix.copy(S.projectionMatrix),tt(Z,F,He)};function tt(Z,j,ye){ye===null?Z.matrix.copy(j.matrixWorld):(Z.matrix.copy(ye.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(j.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(j.projectionMatrix),Z.projectionMatrixInverse.copy(j.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=Ns*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return F},this.getFoveation=function(){if(!(p===null&&f===null))return l},this.setFoveation=function(Z){l=Z,p!==null&&(p.fixedFoveation=Z),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Z)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(F)},this.getCameraTexture=function(Z){return d[Z]};let ct=null;function pt(Z,j){if(h=j.getViewerPose(c||a),x=j,h!==null){let ye=h.views;f!==null&&(e.setRenderTargetFramebuffer(w,f.framebuffer),e.setRenderTarget(w));let He=!1;ye.length!==F.cameras.length&&(F.cameras.length=0,He=!0);for(let Ze=0;Ze<ye.length;Ze++){let _t=ye[Ze],R=null;if(f!==null)R=f.getViewport(_t);else{let je=u.getViewSubImage(p,_t);R=je.viewport,Ze===0&&(e.setRenderTargetTextures(w,je.colorTexture,je.depthStencilTexture),e.setRenderTarget(w))}let Ke=I[Ze];Ke===void 0&&(Ke=new Xt,Ke.layers.enable(Ze),Ke.viewport=new gt,I[Ze]=Ke),Ke.matrix.fromArray(_t.transform.matrix),Ke.matrix.decompose(Ke.position,Ke.quaternion,Ke.scale),Ke.projectionMatrix.fromArray(_t.projectionMatrix),Ke.projectionMatrixInverse.copy(Ke.projectionMatrix).invert(),Ke.viewport.set(R.x,R.y,R.width,R.height),Ze===0&&(F.matrix.copy(Ke.matrix),F.matrix.decompose(F.position,F.quaternion,F.scale)),He===!0&&F.cameras.push(Ke)}let Ae=s.enabledFeatures;if(Ae&&Ae.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&g){u=i.getBinding();let Ze=u.getDepthInformation(ye[0]);Ze&&Ze.isValid&&Ze.texture&&m.init(Ze,s.renderState)}if(Ae&&Ae.includes("camera-access")&&g){e.state.unbindTexture(),u=i.getBinding();for(let Ze=0;Ze<ye.length;Ze++){let _t=ye[Ze].camera;if(_t){let R=d[_t];R||(R=new Gr,d[_t]=R);let Ke=u.getCameraImage(_t);R.sourceTexture=Ke}}}}for(let ye=0;ye<E.length;ye++){let He=T[ye],Ae=E[ye];He!==null&&Ae!==void 0&&Ae.update(He,j,c||a)}ct&&ct(Z,j),j.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:j}),x=null}let mt=new Yd;mt.setAnimationLoop(pt),this.setAnimationLoop=function(Z){ct=Z},this.dispose=function(){}}},ss=new cn,lv=new $e;function cv(n,e){function t(m,d){m.matrixAutoUpdate===!0&&m.updateMatrix(),d.value.copy(m.matrix)}function i(m,d){d.color.getRGB(m.fogColor.value,qc(n)),d.isFog?(m.fogNear.value=d.near,m.fogFar.value=d.far):d.isFogExp2&&(m.fogDensity.value=d.density)}function s(m,d,y,_,w){d.isMeshBasicMaterial||d.isMeshLambertMaterial?r(m,d):d.isMeshToonMaterial?(r(m,d),u(m,d)):d.isMeshPhongMaterial?(r(m,d),h(m,d)):d.isMeshStandardMaterial?(r(m,d),p(m,d),d.isMeshPhysicalMaterial&&f(m,d,w)):d.isMeshMatcapMaterial?(r(m,d),x(m,d)):d.isMeshDepthMaterial?r(m,d):d.isMeshDistanceMaterial?(r(m,d),g(m,d)):d.isMeshNormalMaterial?r(m,d):d.isLineBasicMaterial?(a(m,d),d.isLineDashedMaterial&&o(m,d)):d.isPointsMaterial?l(m,d,y,_):d.isSpriteMaterial?c(m,d):d.isShadowMaterial?(m.color.value.copy(d.color),m.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function r(m,d){m.opacity.value=d.opacity,d.color&&m.diffuse.value.copy(d.color),d.emissive&&m.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(m.map.value=d.map,t(d.map,m.mapTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,t(d.alphaMap,m.alphaMapTransform)),d.bumpMap&&(m.bumpMap.value=d.bumpMap,t(d.bumpMap,m.bumpMapTransform),m.bumpScale.value=d.bumpScale,d.side===kt&&(m.bumpScale.value*=-1)),d.normalMap&&(m.normalMap.value=d.normalMap,t(d.normalMap,m.normalMapTransform),m.normalScale.value.copy(d.normalScale),d.side===kt&&m.normalScale.value.negate()),d.displacementMap&&(m.displacementMap.value=d.displacementMap,t(d.displacementMap,m.displacementMapTransform),m.displacementScale.value=d.displacementScale,m.displacementBias.value=d.displacementBias),d.emissiveMap&&(m.emissiveMap.value=d.emissiveMap,t(d.emissiveMap,m.emissiveMapTransform)),d.specularMap&&(m.specularMap.value=d.specularMap,t(d.specularMap,m.specularMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest);let y=e.get(d),_=y.envMap,w=y.envMapRotation;_&&(m.envMap.value=_,ss.copy(w),ss.x*=-1,ss.y*=-1,ss.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(ss.y*=-1,ss.z*=-1),m.envMapRotation.value.setFromMatrix4(lv.makeRotationFromEuler(ss)),m.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=d.reflectivity,m.ior.value=d.ior,m.refractionRatio.value=d.refractionRatio),d.lightMap&&(m.lightMap.value=d.lightMap,m.lightMapIntensity.value=d.lightMapIntensity,t(d.lightMap,m.lightMapTransform)),d.aoMap&&(m.aoMap.value=d.aoMap,m.aoMapIntensity.value=d.aoMapIntensity,t(d.aoMap,m.aoMapTransform))}function a(m,d){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,d.map&&(m.map.value=d.map,t(d.map,m.mapTransform))}function o(m,d){m.dashSize.value=d.dashSize,m.totalSize.value=d.dashSize+d.gapSize,m.scale.value=d.scale}function l(m,d,y,_){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,m.size.value=d.size*y,m.scale.value=_*.5,d.map&&(m.map.value=d.map,t(d.map,m.uvTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,t(d.alphaMap,m.alphaMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest)}function c(m,d){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,m.rotation.value=d.rotation,d.map&&(m.map.value=d.map,t(d.map,m.mapTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,t(d.alphaMap,m.alphaMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest)}function h(m,d){m.specular.value.copy(d.specular),m.shininess.value=Math.max(d.shininess,1e-4)}function u(m,d){d.gradientMap&&(m.gradientMap.value=d.gradientMap)}function p(m,d){m.metalness.value=d.metalness,d.metalnessMap&&(m.metalnessMap.value=d.metalnessMap,t(d.metalnessMap,m.metalnessMapTransform)),m.roughness.value=d.roughness,d.roughnessMap&&(m.roughnessMap.value=d.roughnessMap,t(d.roughnessMap,m.roughnessMapTransform)),d.envMap&&(m.envMapIntensity.value=d.envMapIntensity)}function f(m,d,y){m.ior.value=d.ior,d.sheen>0&&(m.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),m.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(m.sheenColorMap.value=d.sheenColorMap,t(d.sheenColorMap,m.sheenColorMapTransform)),d.sheenRoughnessMap&&(m.sheenRoughnessMap.value=d.sheenRoughnessMap,t(d.sheenRoughnessMap,m.sheenRoughnessMapTransform))),d.clearcoat>0&&(m.clearcoat.value=d.clearcoat,m.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(m.clearcoatMap.value=d.clearcoatMap,t(d.clearcoatMap,m.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,t(d.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(m.clearcoatNormalMap.value=d.clearcoatNormalMap,t(d.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===kt&&m.clearcoatNormalScale.value.negate())),d.dispersion>0&&(m.dispersion.value=d.dispersion),d.iridescence>0&&(m.iridescence.value=d.iridescence,m.iridescenceIOR.value=d.iridescenceIOR,m.iridescenceThicknessMinimum.value=d.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=d.iridescenceThicknessRange[1],d.iridescenceMap&&(m.iridescenceMap.value=d.iridescenceMap,t(d.iridescenceMap,m.iridescenceMapTransform)),d.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=d.iridescenceThicknessMap,t(d.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),d.transmission>0&&(m.transmission.value=d.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),d.transmissionMap&&(m.transmissionMap.value=d.transmissionMap,t(d.transmissionMap,m.transmissionMapTransform)),m.thickness.value=d.thickness,d.thicknessMap&&(m.thicknessMap.value=d.thicknessMap,t(d.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=d.attenuationDistance,m.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(m.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(m.anisotropyMap.value=d.anisotropyMap,t(d.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=d.specularIntensity,m.specularColor.value.copy(d.specularColor),d.specularColorMap&&(m.specularColorMap.value=d.specularColorMap,t(d.specularColorMap,m.specularColorMapTransform)),d.specularIntensityMap&&(m.specularIntensityMap.value=d.specularIntensityMap,t(d.specularIntensityMap,m.specularIntensityMapTransform))}function x(m,d){d.matcap&&(m.matcap.value=d.matcap)}function g(m,d){let y=e.get(d).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function hv(n,e,t,i){let s={},r={},a=[],o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(y,_){let w=_.program;i.uniformBlockBinding(y,w)}function c(y,_){let w=s[y.id];w===void 0&&(x(y),w=h(y),s[y.id]=w,y.addEventListener("dispose",m));let E=_.program;i.updateUBOMapping(y,E);let T=e.render.frame;r[y.id]!==T&&(p(y),r[y.id]=T)}function h(y){let _=u();y.__bindingPointIndex=_;let w=n.createBuffer(),E=y.__size,T=y.usage;return n.bindBuffer(n.UNIFORM_BUFFER,w),n.bufferData(n.UNIFORM_BUFFER,E,T),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,_,w),w}function u(){for(let y=0;y<o;y++)if(a.indexOf(y)===-1)return a.push(y),y;return qe("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function p(y){let _=s[y.id],w=y.uniforms,E=y.__cache;n.bindBuffer(n.UNIFORM_BUFFER,_);for(let T=0,C=w.length;T<C;T++){let L=Array.isArray(w[T])?w[T]:[w[T]];for(let S=0,b=L.length;S<b;S++){let I=L[S];if(f(I,T,S,E)===!0){let F=I.__offset,O=Array.isArray(I.value)?I.value:[I.value],G=0;for(let Y=0;Y<O.length;Y++){let q=O[Y],oe=g(q);typeof q=="number"||typeof q=="boolean"?(I.__data[0]=q,n.bufferSubData(n.UNIFORM_BUFFER,F+G,I.__data)):q.isMatrix3?(I.__data[0]=q.elements[0],I.__data[1]=q.elements[1],I.__data[2]=q.elements[2],I.__data[3]=0,I.__data[4]=q.elements[3],I.__data[5]=q.elements[4],I.__data[6]=q.elements[5],I.__data[7]=0,I.__data[8]=q.elements[6],I.__data[9]=q.elements[7],I.__data[10]=q.elements[8],I.__data[11]=0):(q.toArray(I.__data,G),G+=oe.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,F,I.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function f(y,_,w,E){let T=y.value,C=_+"_"+w;if(E[C]===void 0)return typeof T=="number"||typeof T=="boolean"?E[C]=T:E[C]=T.clone(),!0;{let L=E[C];if(typeof T=="number"||typeof T=="boolean"){if(L!==T)return E[C]=T,!0}else if(L.equals(T)===!1)return L.copy(T),!0}return!1}function x(y){let _=y.uniforms,w=0,E=16;for(let C=0,L=_.length;C<L;C++){let S=Array.isArray(_[C])?_[C]:[_[C]];for(let b=0,I=S.length;b<I;b++){let F=S[b],O=Array.isArray(F.value)?F.value:[F.value];for(let G=0,Y=O.length;G<Y;G++){let q=O[G],oe=g(q),X=w%E,re=X%oe.boundary,he=X+re;w+=re,he!==0&&E-he<oe.storage&&(w+=E-he),F.__data=new Float32Array(oe.storage/Float32Array.BYTES_PER_ELEMENT),F.__offset=w,w+=oe.storage}}}let T=w%E;return T>0&&(w+=E-T),y.__size=w,y.__cache={},this}function g(y){let _={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(_.boundary=4,_.storage=4):y.isVector2?(_.boundary=8,_.storage=8):y.isVector3||y.isColor?(_.boundary=16,_.storage=12):y.isVector4?(_.boundary=16,_.storage=16):y.isMatrix3?(_.boundary=48,_.storage=48):y.isMatrix4?(_.boundary=64,_.storage=64):y.isTexture?Fe("WebGLRenderer: Texture samplers can not be part of an uniforms group."):Fe("WebGLRenderer: Unsupported uniform value type.",y),_}function m(y){let _=y.target;_.removeEventListener("dispose",m);let w=a.indexOf(_.__bindingPointIndex);a.splice(w,1),n.deleteBuffer(s[_.id]),delete s[_.id],delete r[_.id]}function d(){for(let y in s)n.deleteBuffer(s[y]);a=[],s={},r={}}return{bind:l,update:c,dispose:d}}var uv=new Uint16Array([11481,15204,11534,15171,11808,15015,12385,14843,12894,14716,13396,14600,13693,14483,13976,14366,14237,14171,14405,13961,14511,13770,14605,13598,14687,13444,14760,13305,14822,13066,14876,12857,14923,12675,14963,12517,14997,12379,15025,12230,15049,12023,15070,11843,15086,11687,15100,11551,15111,11433,15120,11330,15127,11217,15132,11060,15135,10922,15138,10801,15139,10695,15139,10600,13012,14923,13020,14917,13064,14886,13176,14800,13349,14666,13513,14526,13724,14398,13960,14230,14200,14020,14383,13827,14488,13651,14583,13491,14667,13348,14740,13132,14803,12908,14856,12713,14901,12542,14938,12394,14968,12241,14992,12017,15010,11822,15024,11654,15034,11507,15041,11380,15044,11269,15044,11081,15042,10913,15037,10764,15031,10635,15023,10520,15014,10419,15003,10330,13657,14676,13658,14673,13670,14660,13698,14622,13750,14547,13834,14442,13956,14317,14112,14093,14291,13889,14407,13704,14499,13538,14586,13389,14664,13201,14733,12966,14792,12758,14842,12577,14882,12418,14915,12272,14940,12033,14959,11826,14972,11646,14980,11490,14983,11355,14983,11212,14979,11008,14971,10830,14961,10675,14950,10540,14936,10420,14923,10315,14909,10204,14894,10041,14089,14460,14090,14459,14096,14452,14112,14431,14141,14388,14186,14305,14252,14130,14341,13941,14399,13756,14467,13585,14539,13430,14610,13272,14677,13026,14737,12808,14790,12617,14833,12449,14869,12303,14896,12065,14916,11845,14929,11655,14937,11490,14939,11347,14936,11184,14930,10970,14921,10783,14912,10621,14900,10480,14885,10356,14867,10247,14848,10062,14827,9894,14805,9745,14400,14208,14400,14206,14402,14198,14406,14174,14415,14122,14427,14035,14444,13913,14469,13767,14504,13613,14548,13463,14598,13324,14651,13082,14704,12858,14752,12658,14795,12483,14831,12330,14860,12106,14881,11875,14895,11675,14903,11501,14905,11351,14903,11178,14900,10953,14892,10757,14880,10589,14865,10442,14847,10313,14827,10162,14805,9965,14782,9792,14757,9642,14731,9507,14562,13883,14562,13883,14563,13877,14566,13862,14570,13830,14576,13773,14584,13689,14595,13582,14613,13461,14637,13336,14668,13120,14704,12897,14741,12695,14776,12516,14808,12358,14835,12150,14856,11910,14870,11701,14878,11519,14882,11361,14884,11187,14880,10951,14871,10748,14858,10572,14842,10418,14823,10286,14801,10099,14777,9897,14751,9722,14725,9567,14696,9430,14666,9309,14702,13604,14702,13604,14702,13600,14703,13591,14705,13570,14707,13533,14709,13477,14712,13400,14718,13305,14727,13106,14743,12907,14762,12716,14784,12539,14807,12380,14827,12190,14844,11943,14855,11727,14863,11539,14870,11376,14871,11204,14868,10960,14858,10748,14845,10565,14829,10406,14809,10269,14786,10058,14761,9852,14734,9671,14705,9512,14674,9374,14641,9253,14608,9076,14821,13366,14821,13365,14821,13364,14821,13358,14821,13344,14821,13320,14819,13252,14817,13145,14815,13011,14814,12858,14817,12698,14823,12539,14832,12389,14841,12214,14850,11968,14856,11750,14861,11558,14866,11390,14867,11226,14862,10972,14853,10754,14840,10565,14823,10401,14803,10259,14780,10032,14754,9820,14725,9635,14694,9473,14661,9333,14627,9203,14593,8988,14557,8798,14923,13014,14922,13014,14922,13012,14922,13004,14920,12987,14919,12957,14915,12907,14909,12834,14902,12738,14894,12623,14888,12498,14883,12370,14880,12203,14878,11970,14875,11759,14873,11569,14874,11401,14872,11243,14865,10986,14855,10762,14842,10568,14825,10401,14804,10255,14781,10017,14754,9799,14725,9611,14692,9445,14658,9301,14623,9139,14587,8920,14548,8729,14509,8562,15008,12672,15008,12672,15008,12671,15007,12667,15005,12656,15001,12637,14997,12605,14989,12556,14978,12490,14966,12407,14953,12313,14940,12136,14927,11934,14914,11742,14903,11563,14896,11401,14889,11247,14879,10992,14866,10767,14851,10570,14833,10400,14812,10252,14789,10007,14761,9784,14731,9592,14698,9424,14663,9279,14627,9088,14588,8868,14548,8676,14508,8508,14467,8360,15080,12386,15080,12386,15079,12385,15078,12383,15076,12378,15072,12367,15066,12347,15057,12315,15045,12253,15030,12138,15012,11998,14993,11845,14972,11685,14951,11530,14935,11383,14920,11228,14904,10981,14887,10762,14870,10567,14850,10397,14827,10248,14803,9997,14774,9771,14743,9578,14710,9407,14674,9259,14637,9048,14596,8826,14555,8632,14514,8464,14471,8317,14427,8182,15139,12008,15139,12008,15138,12008,15137,12007,15135,12003,15130,11990,15124,11969,15115,11929,15102,11872,15086,11794,15064,11693,15041,11581,15013,11459,14987,11336,14966,11170,14944,10944,14921,10738,14898,10552,14875,10387,14850,10239,14824,9983,14794,9758,14762,9563,14728,9392,14692,9244,14653,9014,14611,8791,14569,8597,14526,8427,14481,8281,14436,8110,14391,7885,15188,11617,15188,11617,15187,11617,15186,11618,15183,11617,15179,11612,15173,11601,15163,11581,15150,11546,15133,11495,15110,11427,15083,11346,15051,11246,15024,11057,14996,10868,14967,10687,14938,10517,14911,10362,14882,10206,14853,9956,14821,9737,14787,9543,14752,9375,14715,9228,14675,8980,14632,8760,14589,8565,14544,8395,14498,8248,14451,8049,14404,7824,14357,7630,15228,11298,15228,11298,15227,11299,15226,11301,15223,11303,15219,11302,15213,11299,15204,11290,15191,11271,15174,11217,15150,11129,15119,11015,15087,10886,15057,10744,15024,10599,14990,10455,14957,10318,14924,10143,14891,9911,14856,9701,14820,9516,14782,9352,14744,9200,14703,8946,14659,8725,14615,8533,14568,8366,14521,8220,14472,7992,14423,7770,14374,7578,14315,7408,15260,10819,15260,10819,15259,10822,15258,10826,15256,10832,15251,10836,15246,10841,15237,10838,15225,10821,15207,10788,15183,10734,15151,10660,15120,10571,15087,10469,15049,10359,15012,10249,14974,10041,14937,9837,14900,9647,14860,9475,14820,9320,14779,9147,14736,8902,14691,8688,14646,8499,14598,8335,14549,8189,14499,7940,14448,7720,14397,7529,14347,7363,14256,7218,15285,10410,15285,10411,15285,10413,15284,10418,15282,10425,15278,10434,15272,10442,15264,10449,15252,10445,15235,10433,15210,10403,15179,10358,15149,10301,15113,10218,15073,10059,15033,9894,14991,9726,14951,9565,14909,9413,14865,9273,14822,9073,14777,8845,14730,8641,14682,8459,14633,8300,14583,8129,14531,7883,14479,7670,14426,7482,14373,7321,14305,7176,14201,6939,15305,9939,15305,9940,15305,9945,15304,9955,15302,9967,15298,9989,15293,10010,15286,10033,15274,10044,15258,10045,15233,10022,15205,9975,15174,9903,15136,9808,15095,9697,15053,9578,15009,9451,14965,9327,14918,9198,14871,8973,14825,8766,14775,8579,14725,8408,14675,8259,14622,8058,14569,7821,14515,7615,14460,7435,14405,7276,14350,7108,14256,6866,14149,6653,15321,9444,15321,9445,15321,9448,15320,9458,15317,9470,15314,9490,15310,9515,15302,9540,15292,9562,15276,9579,15251,9577,15226,9559,15195,9519,15156,9463,15116,9389,15071,9304,15025,9208,14978,9023,14927,8838,14878,8661,14827,8496,14774,8344,14722,8206,14667,7973,14612,7749,14556,7555,14499,7382,14443,7229,14385,7025,14322,6791,14210,6588,14100,6409,15333,8920,15333,8921,15332,8927,15332,8943,15329,8965,15326,9002,15322,9048,15316,9106,15307,9162,15291,9204,15267,9221,15244,9221,15212,9196,15175,9134,15133,9043,15088,8930,15040,8801,14990,8665,14938,8526,14886,8391,14830,8261,14775,8087,14719,7866,14661,7664,14603,7482,14544,7322,14485,7178,14426,6936,14367,6713,14281,6517,14166,6348,14054,6198,15341,8360,15341,8361,15341,8366,15341,8379,15339,8399,15336,8431,15332,8473,15326,8527,15318,8585,15302,8632,15281,8670,15258,8690,15227,8690,15191,8664,15149,8612,15104,8543,15055,8456,15001,8360,14948,8259,14892,8122,14834,7923,14776,7734,14716,7558,14656,7397,14595,7250,14534,7070,14472,6835,14410,6628,14350,6443,14243,6283,14125,6135,14010,5889,15348,7715,15348,7717,15348,7725,15347,7745,15345,7780,15343,7836,15339,7905,15334,8e3,15326,8103,15310,8193,15293,8239,15270,8270,15240,8287,15204,8283,15163,8260,15118,8223,15067,8143,15014,8014,14958,7873,14899,7723,14839,7573,14778,7430,14715,7293,14652,7164,14588,6931,14524,6720,14460,6531,14396,6362,14330,6210,14207,6015,14086,5781,13969,5576,15352,7114,15352,7116,15352,7128,15352,7159,15350,7195,15348,7237,15345,7299,15340,7374,15332,7457,15317,7544,15301,7633,15280,7703,15251,7754,15216,7775,15176,7767,15131,7733,15079,7670,15026,7588,14967,7492,14906,7387,14844,7278,14779,7171,14714,6965,14648,6770,14581,6587,14515,6420,14448,6269,14382,6123,14299,5881,14172,5665,14049,5477,13929,5310,15355,6329,15355,6330,15355,6339,15355,6362,15353,6410,15351,6472,15349,6572,15344,6688,15337,6835,15323,6985,15309,7142,15287,7220,15260,7277,15226,7310,15188,7326,15142,7318,15090,7285,15036,7239,14976,7177,14914,7045,14849,6892,14782,6736,14714,6581,14645,6433,14576,6293,14506,6164,14438,5946,14369,5733,14270,5540,14140,5369,14014,5216,13892,5043,15357,5483,15357,5484,15357,5496,15357,5528,15356,5597,15354,5692,15351,5835,15347,6011,15339,6195,15328,6317,15314,6446,15293,6566,15268,6668,15235,6746,15197,6796,15152,6811,15101,6790,15046,6748,14985,6673,14921,6583,14854,6479,14785,6371,14714,6259,14643,6149,14571,5946,14499,5750,14428,5567,14358,5401,14242,5250,14109,5111,13980,4870,13856,4657,15359,4555,15359,4557,15358,4573,15358,4633,15357,4715,15355,4841,15353,5061,15349,5216,15342,5391,15331,5577,15318,5770,15299,5967,15274,6150,15243,6223,15206,6280,15161,6310,15111,6317,15055,6300,14994,6262,14928,6208,14860,6141,14788,5994,14715,5838,14641,5684,14566,5529,14492,5384,14418,5247,14346,5121,14216,4892,14079,4682,13948,4496,13822,4330,15359,3498,15359,3501,15359,3520,15359,3598,15358,3719,15356,3860,15355,4137,15351,4305,15344,4563,15334,4809,15321,5116,15303,5273,15280,5418,15250,5547,15214,5653,15170,5722,15120,5761,15064,5763,15002,5733,14935,5673,14865,5597,14792,5504,14716,5400,14640,5294,14563,5185,14486,5041,14410,4841,14335,4655,14191,4482,14051,4325,13918,4183,13790,4012,15360,2282,15360,2285,15360,2306,15360,2401,15359,2547,15357,2748,15355,3103,15352,3349,15345,3675,15336,4020,15324,4272,15307,4496,15285,4716,15255,4908,15220,5086,15178,5170,15128,5214,15072,5234,15010,5231,14943,5206,14871,5166,14796,5102,14718,4971,14639,4833,14559,4687,14480,4541,14402,4401,14315,4268,14167,4142,14025,3958,13888,3747,13759,3556,15360,923,15360,925,15360,946,15360,1052,15359,1214,15357,1494,15356,1892,15352,2274,15346,2663,15338,3099,15326,3393,15309,3679,15288,3980,15260,4183,15226,4325,15185,4437,15136,4517,15080,4570,15018,4591,14950,4581,14877,4545,14800,4485,14720,4411,14638,4325,14556,4231,14475,4136,14395,3988,14297,3803,14145,3628,13999,3465,13861,3314,13729,3177,15360,263,15360,264,15360,272,15360,325,15359,407,15358,548,15356,780,15352,1144,15347,1580,15339,2099,15328,2425,15312,2795,15292,3133,15264,3329,15232,3517,15191,3689,15143,3819,15088,3923,15025,3978,14956,3999,14882,3979,14804,3931,14722,3855,14639,3756,14554,3645,14470,3529,14388,3409,14279,3289,14124,3173,13975,3055,13834,2848,13701,2658,15360,49,15360,49,15360,52,15360,75,15359,111,15358,201,15356,283,15353,519,15348,726,15340,1045,15329,1415,15314,1795,15295,2173,15269,2410,15237,2649,15197,2866,15150,3054,15095,3140,15032,3196,14963,3228,14888,3236,14808,3224,14725,3191,14639,3146,14553,3088,14466,2976,14382,2836,14262,2692,14103,2549,13952,2409,13808,2278,13674,2154,15360,4,15360,4,15360,4,15360,13,15359,33,15358,59,15357,112,15353,199,15348,302,15341,456,15331,628,15316,827,15297,1082,15272,1332,15241,1601,15202,1851,15156,2069,15101,2172,15039,2256,14970,2314,14894,2348,14813,2358,14728,2344,14640,2311,14551,2263,14463,2203,14376,2133,14247,2059,14084,1915,13930,1761,13784,1609,13648,1464,15360,0,15360,0,15360,0,15360,3,15359,18,15358,26,15357,53,15354,80,15348,97,15341,165,15332,238,15318,326,15299,427,15275,529,15245,654,15207,771,15161,885,15108,994,15046,1089,14976,1170,14900,1229,14817,1266,14731,1284,14641,1282,14550,1260,14460,1223,14370,1174,14232,1116,14066,1050,13909,981,13761,910,13623,839]),fi=null;function dv(){return fi===null&&(fi=new hi(uv,32,32,No,es),fi.minFilter=on,fi.magFilter=on,fi.wrapS=Hn,fi.wrapT=Hn,fi.generateMipmaps=!1,fi.needsUpdate=!0),fi}var xl=class{constructor(e={}){let{canvas:t=_d(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:p=!1}=e;this.isWebGLRenderer=!0;let f;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=i.getContextAttributes().alpha}else f=a;let x=new Set([ko,Fo,Uo]),g=new Set([Fn,Pi,Xs,qs,Lo,Do]),m=new Uint32Array(4),d=new Int32Array(4),y=null,_=null,w=[],E=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Nn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,C=!1;this._outputColorSpace=Wt;let L=0,S=0,b=null,I=-1,F=null,O=new gt,G=new gt,Y=null,q=new Ce(0),oe=0,X=t.width,re=t.height,he=1,Pe=null,tt=null,ct=new gt(0,0,X,re),pt=new gt(0,0,X,re),mt=!1,Z=new Gs,j=!1,ye=!1,He=new $e,Ae=new D,Je=new gt,Bt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ze=!1;function _t(){return b===null?he:1}let R=i;function Ke(M,U){return t.getContext(M,U)}try{let M={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"181"}`),t.addEventListener("webglcontextlost",ne,!1),t.addEventListener("webglcontextrestored",J,!1),t.addEventListener("webglcontextcreationerror",ve,!1),R===null){let U="webgl2";if(R=Ke(U,M),R===null)throw Ke(U)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(M){throw M("WebGLRenderer: "+M.message),M}let je,xt,be,bt,Re,Ge,A,v,k,$,K,V,we,de,Ie,Me,Q,se,ke,Ue,xe,Be,P,fe;function le(){je=new Cg(R),je.init(),Be=new rv(R,je),xt=new vg(R,je,e,Be),be=new iv(R,je),xt.reversedDepthBuffer&&p&&be.buffers.depth.setReversed(!0),bt=new Ig(R),Re=new Wy,Ge=new sv(R,je,be,Re,xt,Be,bt),A=new bg(T),v=new Eg(T),k=new Nm(R),P=new gg(R,k),$=new Rg(R,k,bt,P),K=new Dg(R,$,k,bt),ke=new Lg(R,xt,Ge),Me=new _g(Re),V=new Hy(T,A,v,je,xt,P,Me),we=new cv(T,Re),de=new qy,Ie=new jy(je),se=new xg(T,A,v,be,K,f,l),Q=new tv(T,K,xt),fe=new hv(R,bt,xt,be),Ue=new yg(R,je,bt),xe=new Pg(R,je,bt),bt.programs=V.programs,T.capabilities=xt,T.extensions=je,T.properties=Re,T.renderLists=de,T.shadowMap=Q,T.state=be,T.info=bt}le();let ce=new lh(T,R);this.xr=ce,this.getContext=function(){return R},this.getContextAttributes=function(){return R.getContextAttributes()},this.forceContextLoss=function(){let M=je.get("WEBGL_lose_context");M&&M.loseContext()},this.forceContextRestore=function(){let M=je.get("WEBGL_lose_context");M&&M.restoreContext()},this.getPixelRatio=function(){return he},this.setPixelRatio=function(M){M!==void 0&&(he=M,this.setSize(X,re,!1))},this.getSize=function(M){return M.set(X,re)},this.setSize=function(M,U,B=!0){if(ce.isPresenting){Fe("WebGLRenderer: Can't change size while VR device is presenting.");return}X=M,re=U,t.width=Math.floor(M*he),t.height=Math.floor(U*he),B===!0&&(t.style.width=M+"px",t.style.height=U+"px"),this.setViewport(0,0,M,U)},this.getDrawingBufferSize=function(M){return M.set(X*he,re*he).floor()},this.setDrawingBufferSize=function(M,U,B){X=M,re=U,he=B,t.width=Math.floor(M*B),t.height=Math.floor(U*B),this.setViewport(0,0,M,U)},this.getCurrentViewport=function(M){return M.copy(O)},this.getViewport=function(M){return M.copy(ct)},this.setViewport=function(M,U,B,z){M.isVector4?ct.set(M.x,M.y,M.z,M.w):ct.set(M,U,B,z),be.viewport(O.copy(ct).multiplyScalar(he).round())},this.getScissor=function(M){return M.copy(pt)},this.setScissor=function(M,U,B,z){M.isVector4?pt.set(M.x,M.y,M.z,M.w):pt.set(M,U,B,z),be.scissor(G.copy(pt).multiplyScalar(he).round())},this.getScissorTest=function(){return mt},this.setScissorTest=function(M){be.setScissorTest(mt=M)},this.setOpaqueSort=function(M){Pe=M},this.setTransparentSort=function(M){tt=M},this.getClearColor=function(M){return M.copy(se.getClearColor())},this.setClearColor=function(){se.setClearColor(...arguments)},this.getClearAlpha=function(){return se.getClearAlpha()},this.setClearAlpha=function(){se.setClearAlpha(...arguments)},this.clear=function(M=!0,U=!0,B=!0){let z=0;if(M){let N=!1;if(b!==null){let ie=b.texture.format;N=x.has(ie)}if(N){let ie=b.texture.type,me=g.has(ie),_e=se.getClearColor(),ge=se.getClearAlpha(),Ne=_e.r,Oe=_e.g,Ee=_e.b;me?(m[0]=Ne,m[1]=Oe,m[2]=Ee,m[3]=ge,R.clearBufferuiv(R.COLOR,0,m)):(d[0]=Ne,d[1]=Oe,d[2]=Ee,d[3]=ge,R.clearBufferiv(R.COLOR,0,d))}else z|=R.COLOR_BUFFER_BIT}U&&(z|=R.DEPTH_BUFFER_BIT),B&&(z|=R.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),R.clear(z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",ne,!1),t.removeEventListener("webglcontextrestored",J,!1),t.removeEventListener("webglcontextcreationerror",ve,!1),se.dispose(),de.dispose(),Ie.dispose(),Re.dispose(),A.dispose(),v.dispose(),K.dispose(),P.dispose(),fe.dispose(),V.dispose(),ce.dispose(),ce.removeEventListener("sessionstart",Sh),ce.removeEventListener("sessionend",wh),Ui.stop()};function ne(M){M.preventDefault(),Cr("WebGLRenderer: Context Lost."),C=!0}function J(){Cr("WebGLRenderer: Context Restored."),C=!1;let M=bt.autoReset,U=Q.enabled,B=Q.autoUpdate,z=Q.needsUpdate,N=Q.type;le(),bt.autoReset=M,Q.enabled=U,Q.autoUpdate=B,Q.needsUpdate=z,Q.type=N}function ve(M){qe("WebGLRenderer: A WebGL context could not be created. Reason: ",M.statusMessage)}function Ve(M){let U=M.target;U.removeEventListener("dispose",Ve),yt(U)}function yt(M){ht(M),Re.remove(M)}function ht(M){let U=Re.get(M).programs;U!==void 0&&(U.forEach(function(B){V.releaseProgram(B)}),M.isShaderMaterial&&V.releaseShaderCache(M))}this.renderBufferDirect=function(M,U,B,z,N,ie){U===null&&(U=Bt);let me=N.isMesh&&N.matrixWorld.determinant()<0,_e=Rf(M,U,B,z,N);be.setMaterial(z,me);let ge=B.index,Ne=1;if(z.wireframe===!0){if(ge=$.getWireframeAttribute(B),ge===void 0)return;Ne=2}let Oe=B.drawRange,Ee=B.attributes.position,Qe=Oe.start*Ne,ut=(Oe.start+Oe.count)*Ne;ie!==null&&(Qe=Math.max(Qe,ie.start*Ne),ut=Math.min(ut,(ie.start+ie.count)*Ne)),ge!==null?(Qe=Math.max(Qe,0),ut=Math.min(ut,ge.count)):Ee!=null&&(Qe=Math.max(Qe,0),ut=Math.min(ut,Ee.count));let wt=ut-Qe;if(wt<0||wt===1/0)return;P.setup(N,z,_e,B,ge);let Tt,ft=Ue;if(ge!==null&&(Tt=k.get(ge),ft=xe,ft.setIndex(Tt)),N.isMesh)z.wireframe===!0?(be.setLineWidth(z.wireframeLinewidth*_t()),ft.setMode(R.LINES)):ft.setMode(R.TRIANGLES);else if(N.isLine){let Le=z.linewidth;Le===void 0&&(Le=1),be.setLineWidth(Le*_t()),N.isLineSegments?ft.setMode(R.LINES):N.isLineLoop?ft.setMode(R.LINE_LOOP):ft.setMode(R.LINE_STRIP)}else N.isPoints?ft.setMode(R.POINTS):N.isSprite&&ft.setMode(R.TRIANGLES);if(N.isBatchedMesh)if(N._multiDrawInstances!==null)Us("WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),ft.renderMultiDrawInstances(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount,N._multiDrawInstances);else if(je.get("WEBGL_multi_draw"))ft.renderMultiDraw(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount);else{let Le=N._multiDrawStarts,Mt=N._multiDrawCounts,st=N._multiDrawCount,nn=ge?k.get(ge).bytesPerElement:1,os=Re.get(z).currentProgram.getUniforms();for(let sn=0;sn<st;sn++)os.setValue(R,"_gl_DrawID",sn),ft.render(Le[sn]/nn,Mt[sn])}else if(N.isInstancedMesh)ft.renderInstances(Qe,wt,N.count);else if(B.isInstancedBufferGeometry){let Le=B._maxInstanceCount!==void 0?B._maxInstanceCount:1/0,Mt=Math.min(B.instanceCount,Le);ft.renderInstances(Qe,wt,Mt)}else ft.render(Qe,wt)};function zn(M,U,B){M.transparent===!0&&M.side===un&&M.forceSinglePass===!1?(M.side=kt,M.needsUpdate=!0,ga(M,U,B),M.side=li,M.needsUpdate=!0,ga(M,U,B),M.side=un):ga(M,U,B)}this.compile=function(M,U,B=null){B===null&&(B=M),_=Ie.get(B),_.init(U),E.push(_),B.traverseVisible(function(N){N.isLight&&N.layers.test(U.layers)&&(_.pushLight(N),N.castShadow&&_.pushShadow(N))}),M!==B&&M.traverseVisible(function(N){N.isLight&&N.layers.test(U.layers)&&(_.pushLight(N),N.castShadow&&_.pushShadow(N))}),_.setupLights();let z=new Set;return M.traverse(function(N){if(!(N.isMesh||N.isPoints||N.isLine||N.isSprite))return;let ie=N.material;if(ie)if(Array.isArray(ie))for(let me=0;me<ie.length;me++){let _e=ie[me];zn(_e,B,N),z.add(_e)}else zn(ie,B,N),z.add(ie)}),_=E.pop(),z},this.compileAsync=function(M,U,B=null){let z=this.compile(M,U,B);return new Promise(N=>{function ie(){if(z.forEach(function(me){Re.get(me).currentProgram.isReady()&&z.delete(me)}),z.size===0){N(M);return}setTimeout(ie,10)}je.get("KHR_parallel_shader_compile")!==null?ie():setTimeout(ie,10)})};let wn=null;function Cf(M){wn&&wn(M)}function Sh(){Ui.stop()}function wh(){Ui.start()}let Ui=new Yd;Ui.setAnimationLoop(Cf),typeof self<"u"&&Ui.setContext(self),this.setAnimationLoop=function(M){wn=M,ce.setAnimationLoop(M),M===null?Ui.stop():Ui.start()},ce.addEventListener("sessionstart",Sh),ce.addEventListener("sessionend",wh),this.render=function(M,U){if(U!==void 0&&U.isCamera!==!0){qe("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;if(M.matrixWorldAutoUpdate===!0&&M.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),ce.enabled===!0&&ce.isPresenting===!0&&(ce.cameraAutoUpdate===!0&&ce.updateCamera(U),U=ce.getCamera()),M.isScene===!0&&M.onBeforeRender(T,M,U,b),_=Ie.get(M,E.length),_.init(U),E.push(_),He.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),Z.setFromProjectionMatrix(He,In,U.reversedDepth),ye=this.localClippingEnabled,j=Me.init(this.clippingPlanes,ye),y=de.get(M,w.length),y.init(),w.push(y),ce.enabled===!0&&ce.isPresenting===!0){let ie=T.xr.getDepthSensingMesh();ie!==null&&Ul(ie,U,-1/0,T.sortObjects)}Ul(M,U,0,T.sortObjects),y.finish(),T.sortObjects===!0&&y.sort(Pe,tt),Ze=ce.enabled===!1||ce.isPresenting===!1||ce.hasDepthSensing()===!1,Ze&&se.addToRenderList(y,M),this.info.render.frame++,j===!0&&Me.beginShadows();let B=_.state.shadowsArray;Q.render(B,M,U),j===!0&&Me.endShadows(),this.info.autoReset===!0&&this.info.reset();let z=y.opaque,N=y.transmissive;if(_.setupLights(),U.isArrayCamera){let ie=U.cameras;if(N.length>0)for(let me=0,_e=ie.length;me<_e;me++){let ge=ie[me];Ah(z,N,M,ge)}Ze&&se.render(M);for(let me=0,_e=ie.length;me<_e;me++){let ge=ie[me];Th(y,M,ge,ge.viewport)}}else N.length>0&&Ah(z,N,M,U),Ze&&se.render(M),Th(y,M,U);b!==null&&S===0&&(Ge.updateMultisampleRenderTarget(b),Ge.updateRenderTargetMipmap(b)),M.isScene===!0&&M.onAfterRender(T,M,U),P.resetDefaultState(),I=-1,F=null,E.pop(),E.length>0?(_=E[E.length-1],j===!0&&Me.setGlobalState(T.clippingPlanes,_.state.camera)):_=null,w.pop(),w.length>0?y=w[w.length-1]:y=null};function Ul(M,U,B,z){if(M.visible===!1)return;if(M.layers.test(U.layers)){if(M.isGroup)B=M.renderOrder;else if(M.isLOD)M.autoUpdate===!0&&M.update(U);else if(M.isLight)_.pushLight(M),M.castShadow&&_.pushShadow(M);else if(M.isSprite){if(!M.frustumCulled||Z.intersectsSprite(M)){z&&Je.setFromMatrixPosition(M.matrixWorld).applyMatrix4(He);let me=K.update(M),_e=M.material;_e.visible&&y.push(M,me,_e,B,Je.z,null)}}else if((M.isMesh||M.isLine||M.isPoints)&&(!M.frustumCulled||Z.intersectsObject(M))){let me=K.update(M),_e=M.material;if(z&&(M.boundingSphere!==void 0?(M.boundingSphere===null&&M.computeBoundingSphere(),Je.copy(M.boundingSphere.center)):(me.boundingSphere===null&&me.computeBoundingSphere(),Je.copy(me.boundingSphere.center)),Je.applyMatrix4(M.matrixWorld).applyMatrix4(He)),Array.isArray(_e)){let ge=me.groups;for(let Ne=0,Oe=ge.length;Ne<Oe;Ne++){let Ee=ge[Ne],Qe=_e[Ee.materialIndex];Qe&&Qe.visible&&y.push(M,me,Qe,B,Je.z,Ee)}}else _e.visible&&y.push(M,me,_e,B,Je.z,null)}}let ie=M.children;for(let me=0,_e=ie.length;me<_e;me++)Ul(ie[me],U,B,z)}function Th(M,U,B,z){let{opaque:N,transmissive:ie,transparent:me}=M;_.setupLightsView(B),j===!0&&Me.setGlobalState(T.clippingPlanes,B),z&&be.viewport(O.copy(z)),N.length>0&&xa(N,U,B),ie.length>0&&xa(ie,U,B),me.length>0&&xa(me,U,B),be.buffers.depth.setTest(!0),be.buffers.depth.setMask(!0),be.buffers.color.setMask(!0),be.setPolygonOffset(!1)}function Ah(M,U,B,z){if((B.isScene===!0?B.overrideMaterial:null)!==null)return;_.state.transmissionRenderTarget[z.id]===void 0&&(_.state.transmissionRenderTarget[z.id]=new qn(1,1,{generateMipmaps:!0,type:je.has("EXT_color_buffer_half_float")||je.has("EXT_color_buffer_float")?es:Fn,minFilter:Ri,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:it.workingColorSpace}));let ie=_.state.transmissionRenderTarget[z.id],me=z.viewport||O;ie.setSize(me.z*T.transmissionResolutionScale,me.w*T.transmissionResolutionScale);let _e=T.getRenderTarget(),ge=T.getActiveCubeFace(),Ne=T.getActiveMipmapLevel();T.setRenderTarget(ie),T.getClearColor(q),oe=T.getClearAlpha(),oe<1&&T.setClearColor(16777215,.5),T.clear(),Ze&&se.render(B);let Oe=T.toneMapping;T.toneMapping=Nn;let Ee=z.viewport;if(z.viewport!==void 0&&(z.viewport=void 0),_.setupLightsView(z),j===!0&&Me.setGlobalState(T.clippingPlanes,z),xa(M,B,z),Ge.updateMultisampleRenderTarget(ie),Ge.updateRenderTargetMipmap(ie),je.has("WEBGL_multisampled_render_to_texture")===!1){let Qe=!1;for(let ut=0,wt=U.length;ut<wt;ut++){let Tt=U[ut],{object:ft,geometry:Le,material:Mt,group:st}=Tt;if(Mt.side===un&&ft.layers.test(z.layers)){let nn=Mt.side;Mt.side=kt,Mt.needsUpdate=!0,Eh(ft,B,z,Le,Mt,st),Mt.side=nn,Mt.needsUpdate=!0,Qe=!0}}Qe===!0&&(Ge.updateMultisampleRenderTarget(ie),Ge.updateRenderTargetMipmap(ie))}T.setRenderTarget(_e,ge,Ne),T.setClearColor(q,oe),Ee!==void 0&&(z.viewport=Ee),T.toneMapping=Oe}function xa(M,U,B){let z=U.isScene===!0?U.overrideMaterial:null;for(let N=0,ie=M.length;N<ie;N++){let me=M[N],{object:_e,geometry:ge,group:Ne}=me,Oe=me.material;Oe.allowOverride===!0&&z!==null&&(Oe=z),_e.layers.test(B.layers)&&Eh(_e,U,B,ge,Oe,Ne)}}function Eh(M,U,B,z,N,ie){M.onBeforeRender(T,U,B,z,N,ie),M.modelViewMatrix.multiplyMatrices(B.matrixWorldInverse,M.matrixWorld),M.normalMatrix.getNormalMatrix(M.modelViewMatrix),N.onBeforeRender(T,U,B,z,M,ie),N.transparent===!0&&N.side===un&&N.forceSinglePass===!1?(N.side=kt,N.needsUpdate=!0,T.renderBufferDirect(B,U,z,N,M,ie),N.side=li,N.needsUpdate=!0,T.renderBufferDirect(B,U,z,N,M,ie),N.side=un):T.renderBufferDirect(B,U,z,N,M,ie),M.onAfterRender(T,U,B,z,N,ie)}function ga(M,U,B){U.isScene!==!0&&(U=Bt);let z=Re.get(M),N=_.state.lights,ie=_.state.shadowsArray,me=N.state.version,_e=V.getParameters(M,N.state,ie,U,B),ge=V.getProgramCacheKey(_e),Ne=z.programs;z.environment=M.isMeshStandardMaterial?U.environment:null,z.fog=U.fog,z.envMap=(M.isMeshStandardMaterial?v:A).get(M.envMap||z.environment),z.envMapRotation=z.environment!==null&&M.envMap===null?U.environmentRotation:M.envMapRotation,Ne===void 0&&(M.addEventListener("dispose",Ve),Ne=new Map,z.programs=Ne);let Oe=Ne.get(ge);if(Oe!==void 0){if(z.currentProgram===Oe&&z.lightsStateVersion===me)return Rh(M,_e),Oe}else _e.uniforms=V.getUniforms(M),M.onBeforeCompile(_e,T),Oe=V.acquireProgram(_e,ge),Ne.set(ge,Oe),z.uniforms=_e.uniforms;let Ee=z.uniforms;return(!M.isShaderMaterial&&!M.isRawShaderMaterial||M.clipping===!0)&&(Ee.clippingPlanes=Me.uniform),Rh(M,_e),z.needsLights=If(M),z.lightsStateVersion=me,z.needsLights&&(Ee.ambientLightColor.value=N.state.ambient,Ee.lightProbe.value=N.state.probe,Ee.directionalLights.value=N.state.directional,Ee.directionalLightShadows.value=N.state.directionalShadow,Ee.spotLights.value=N.state.spot,Ee.spotLightShadows.value=N.state.spotShadow,Ee.rectAreaLights.value=N.state.rectArea,Ee.ltc_1.value=N.state.rectAreaLTC1,Ee.ltc_2.value=N.state.rectAreaLTC2,Ee.pointLights.value=N.state.point,Ee.pointLightShadows.value=N.state.pointShadow,Ee.hemisphereLights.value=N.state.hemi,Ee.directionalShadowMap.value=N.state.directionalShadowMap,Ee.directionalShadowMatrix.value=N.state.directionalShadowMatrix,Ee.spotShadowMap.value=N.state.spotShadowMap,Ee.spotLightMatrix.value=N.state.spotLightMatrix,Ee.spotLightMap.value=N.state.spotLightMap,Ee.pointShadowMap.value=N.state.pointShadowMap,Ee.pointShadowMatrix.value=N.state.pointShadowMatrix),z.currentProgram=Oe,z.uniformsList=null,Oe}function Ch(M){if(M.uniformsList===null){let U=M.currentProgram.getUniforms();M.uniformsList=Zs.seqWithValue(U.seq,M.uniforms)}return M.uniformsList}function Rh(M,U){let B=Re.get(M);B.outputColorSpace=U.outputColorSpace,B.batching=U.batching,B.batchingColor=U.batchingColor,B.instancing=U.instancing,B.instancingColor=U.instancingColor,B.instancingMorph=U.instancingMorph,B.skinning=U.skinning,B.morphTargets=U.morphTargets,B.morphNormals=U.morphNormals,B.morphColors=U.morphColors,B.morphTargetsCount=U.morphTargetsCount,B.numClippingPlanes=U.numClippingPlanes,B.numIntersection=U.numClipIntersection,B.vertexAlphas=U.vertexAlphas,B.vertexTangents=U.vertexTangents,B.toneMapping=U.toneMapping}function Rf(M,U,B,z,N){U.isScene!==!0&&(U=Bt),Ge.resetTextureUnits();let ie=U.fog,me=z.isMeshStandardMaterial?U.environment:null,_e=b===null?T.outputColorSpace:b.isXRRenderTarget===!0?b.texture.colorSpace:qi,ge=(z.isMeshStandardMaterial?v:A).get(z.envMap||me),Ne=z.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,Oe=!!B.attributes.tangent&&(!!z.normalMap||z.anisotropy>0),Ee=!!B.morphAttributes.position,Qe=!!B.morphAttributes.normal,ut=!!B.morphAttributes.color,wt=Nn;z.toneMapped&&(b===null||b.isXRRenderTarget===!0)&&(wt=T.toneMapping);let Tt=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,ft=Tt!==void 0?Tt.length:0,Le=Re.get(z),Mt=_.state.lights;if(j===!0&&(ye===!0||M!==F)){let $t=M===F&&z.id===I;Me.setState(z,M,$t)}let st=!1;z.version===Le.__version?(Le.needsLights&&Le.lightsStateVersion!==Mt.state.version||Le.outputColorSpace!==_e||N.isBatchedMesh&&Le.batching===!1||!N.isBatchedMesh&&Le.batching===!0||N.isBatchedMesh&&Le.batchingColor===!0&&N.colorTexture===null||N.isBatchedMesh&&Le.batchingColor===!1&&N.colorTexture!==null||N.isInstancedMesh&&Le.instancing===!1||!N.isInstancedMesh&&Le.instancing===!0||N.isSkinnedMesh&&Le.skinning===!1||!N.isSkinnedMesh&&Le.skinning===!0||N.isInstancedMesh&&Le.instancingColor===!0&&N.instanceColor===null||N.isInstancedMesh&&Le.instancingColor===!1&&N.instanceColor!==null||N.isInstancedMesh&&Le.instancingMorph===!0&&N.morphTexture===null||N.isInstancedMesh&&Le.instancingMorph===!1&&N.morphTexture!==null||Le.envMap!==ge||z.fog===!0&&Le.fog!==ie||Le.numClippingPlanes!==void 0&&(Le.numClippingPlanes!==Me.numPlanes||Le.numIntersection!==Me.numIntersection)||Le.vertexAlphas!==Ne||Le.vertexTangents!==Oe||Le.morphTargets!==Ee||Le.morphNormals!==Qe||Le.morphColors!==ut||Le.toneMapping!==wt||Le.morphTargetsCount!==ft)&&(st=!0):(st=!0,Le.__version=z.version);let nn=Le.currentProgram;st===!0&&(nn=ga(z,U,N));let os=!1,sn=!1,nr=!1,St=nn.getUniforms(),Kt=Le.uniforms;if(be.useProgram(nn.program)&&(os=!0,sn=!0,nr=!0),z.id!==I&&(I=z.id,sn=!0),os||F!==M){be.buffers.depth.getReversed()&&M.reversedDepth!==!0&&(M._reversedDepth=!0,M.updateProjectionMatrix()),St.setValue(R,"projectionMatrix",M.projectionMatrix),St.setValue(R,"viewMatrix",M.matrixWorldInverse);let jt=St.map.cameraPosition;jt!==void 0&&jt.setValue(R,Ae.setFromMatrixPosition(M.matrixWorld)),xt.logarithmicDepthBuffer&&St.setValue(R,"logDepthBufFC",2/(Math.log(M.far+1)/Math.LN2)),(z.isMeshPhongMaterial||z.isMeshToonMaterial||z.isMeshLambertMaterial||z.isMeshBasicMaterial||z.isMeshStandardMaterial||z.isShaderMaterial)&&St.setValue(R,"isOrthographic",M.isOrthographicCamera===!0),F!==M&&(F=M,sn=!0,nr=!0)}if(N.isSkinnedMesh){St.setOptional(R,N,"bindMatrix"),St.setOptional(R,N,"bindMatrixInverse");let $t=N.skeleton;$t&&($t.boneTexture===null&&$t.computeBoneTexture(),St.setValue(R,"boneTexture",$t.boneTexture,Ge))}N.isBatchedMesh&&(St.setOptional(R,N,"batchingTexture"),St.setValue(R,"batchingTexture",N._matricesTexture,Ge),St.setOptional(R,N,"batchingIdTexture"),St.setValue(R,"batchingIdTexture",N._indirectTexture,Ge),St.setOptional(R,N,"batchingColorTexture"),N._colorsTexture!==null&&St.setValue(R,"batchingColorTexture",N._colorsTexture,Ge));let fn=B.morphAttributes;if((fn.position!==void 0||fn.normal!==void 0||fn.color!==void 0)&&ke.update(N,B,nn),(sn||Le.receiveShadow!==N.receiveShadow)&&(Le.receiveShadow=N.receiveShadow,St.setValue(R,"receiveShadow",N.receiveShadow)),z.isMeshGouraudMaterial&&z.envMap!==null&&(Kt.envMap.value=ge,Kt.flipEnvMap.value=ge.isCubeTexture&&ge.isRenderTargetTexture===!1?-1:1),z.isMeshStandardMaterial&&z.envMap===null&&U.environment!==null&&(Kt.envMapIntensity.value=U.environmentIntensity),Kt.dfgLUT!==void 0&&(Kt.dfgLUT.value=dv()),sn&&(St.setValue(R,"toneMappingExposure",T.toneMappingExposure),Le.needsLights&&Pf(Kt,nr),ie&&z.fog===!0&&we.refreshFogUniforms(Kt,ie),we.refreshMaterialUniforms(Kt,z,he,re,_.state.transmissionRenderTarget[M.id]),Zs.upload(R,Ch(Le),Kt,Ge)),z.isShaderMaterial&&z.uniformsNeedUpdate===!0&&(Zs.upload(R,Ch(Le),Kt,Ge),z.uniformsNeedUpdate=!1),z.isSpriteMaterial&&St.setValue(R,"center",N.center),St.setValue(R,"modelViewMatrix",N.modelViewMatrix),St.setValue(R,"normalMatrix",N.normalMatrix),St.setValue(R,"modelMatrix",N.matrixWorld),z.isShaderMaterial||z.isRawShaderMaterial){let $t=z.uniformsGroups;for(let jt=0,Nl=$t.length;jt<Nl;jt++){let Ni=$t[jt];fe.update(Ni,nn),fe.bind(Ni,nn)}}return nn}function Pf(M,U){M.ambientLightColor.needsUpdate=U,M.lightProbe.needsUpdate=U,M.directionalLights.needsUpdate=U,M.directionalLightShadows.needsUpdate=U,M.pointLights.needsUpdate=U,M.pointLightShadows.needsUpdate=U,M.spotLights.needsUpdate=U,M.spotLightShadows.needsUpdate=U,M.rectAreaLights.needsUpdate=U,M.hemisphereLights.needsUpdate=U}function If(M){return M.isMeshLambertMaterial||M.isMeshToonMaterial||M.isMeshPhongMaterial||M.isMeshStandardMaterial||M.isShadowMaterial||M.isShaderMaterial&&M.lights===!0}this.getActiveCubeFace=function(){return L},this.getActiveMipmapLevel=function(){return S},this.getRenderTarget=function(){return b},this.setRenderTargetTextures=function(M,U,B){let z=Re.get(M);z.__autoAllocateDepthBuffer=M.resolveDepthBuffer===!1,z.__autoAllocateDepthBuffer===!1&&(z.__useRenderToTexture=!1),Re.get(M.texture).__webglTexture=U,Re.get(M.depthTexture).__webglTexture=z.__autoAllocateDepthBuffer?void 0:B,z.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(M,U){let B=Re.get(M);B.__webglFramebuffer=U,B.__useDefaultFramebuffer=U===void 0};let Lf=R.createFramebuffer();this.setRenderTarget=function(M,U=0,B=0){b=M,L=U,S=B;let z=!0,N=null,ie=!1,me=!1;if(M){let ge=Re.get(M);if(ge.__useDefaultFramebuffer!==void 0)be.bindFramebuffer(R.FRAMEBUFFER,null),z=!1;else if(ge.__webglFramebuffer===void 0)Ge.setupRenderTarget(M);else if(ge.__hasExternalTextures)Ge.rebindTextures(M,Re.get(M.texture).__webglTexture,Re.get(M.depthTexture).__webglTexture);else if(M.depthBuffer){let Ee=M.depthTexture;if(ge.__boundDepthTexture!==Ee){if(Ee!==null&&Re.has(Ee)&&(M.width!==Ee.image.width||M.height!==Ee.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Ge.setupDepthRenderbuffer(M)}}let Ne=M.texture;(Ne.isData3DTexture||Ne.isDataArrayTexture||Ne.isCompressedArrayTexture)&&(me=!0);let Oe=Re.get(M).__webglFramebuffer;M.isWebGLCubeRenderTarget?(Array.isArray(Oe[U])?N=Oe[U][B]:N=Oe[U],ie=!0):M.samples>0&&Ge.useMultisampledRTT(M)===!1?N=Re.get(M).__webglMultisampledFramebuffer:Array.isArray(Oe)?N=Oe[B]:N=Oe,O.copy(M.viewport),G.copy(M.scissor),Y=M.scissorTest}else O.copy(ct).multiplyScalar(he).floor(),G.copy(pt).multiplyScalar(he).floor(),Y=mt;if(B!==0&&(N=Lf),be.bindFramebuffer(R.FRAMEBUFFER,N)&&z&&be.drawBuffers(M,N),be.viewport(O),be.scissor(G),be.setScissorTest(Y),ie){let ge=Re.get(M.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_CUBE_MAP_POSITIVE_X+U,ge.__webglTexture,B)}else if(me){let ge=U;for(let Ne=0;Ne<M.textures.length;Ne++){let Oe=Re.get(M.textures[Ne]);R.framebufferTextureLayer(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0+Ne,Oe.__webglTexture,B,ge)}}else if(M!==null&&B!==0){let ge=Re.get(M.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,ge.__webglTexture,B)}I=-1},this.readRenderTargetPixels=function(M,U,B,z,N,ie,me,_e=0){if(!(M&&M.isWebGLRenderTarget)){qe("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ge=Re.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&me!==void 0&&(ge=ge[me]),ge){be.bindFramebuffer(R.FRAMEBUFFER,ge);try{let Ne=M.textures[_e],Oe=Ne.format,Ee=Ne.type;if(!xt.textureFormatReadable(Oe)){qe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!xt.textureTypeReadable(Ee)){qe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=M.width-z&&B>=0&&B<=M.height-N&&(M.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+_e),R.readPixels(U,B,z,N,Be.convert(Oe),Be.convert(Ee),ie))}finally{let Ne=b!==null?Re.get(b).__webglFramebuffer:null;be.bindFramebuffer(R.FRAMEBUFFER,Ne)}}},this.readRenderTargetPixelsAsync=async function(M,U,B,z,N,ie,me,_e=0){if(!(M&&M.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ge=Re.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&me!==void 0&&(ge=ge[me]),ge)if(U>=0&&U<=M.width-z&&B>=0&&B<=M.height-N){be.bindFramebuffer(R.FRAMEBUFFER,ge);let Ne=M.textures[_e],Oe=Ne.format,Ee=Ne.type;if(!xt.textureFormatReadable(Oe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!xt.textureTypeReadable(Ee))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Qe=R.createBuffer();R.bindBuffer(R.PIXEL_PACK_BUFFER,Qe),R.bufferData(R.PIXEL_PACK_BUFFER,ie.byteLength,R.STREAM_READ),M.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+_e),R.readPixels(U,B,z,N,Be.convert(Oe),Be.convert(Ee),0);let ut=b!==null?Re.get(b).__webglFramebuffer:null;be.bindFramebuffer(R.FRAMEBUFFER,ut);let wt=R.fenceSync(R.SYNC_GPU_COMMANDS_COMPLETE,0);return R.flush(),await bd(R,wt,4),R.bindBuffer(R.PIXEL_PACK_BUFFER,Qe),R.getBufferSubData(R.PIXEL_PACK_BUFFER,0,ie),R.deleteBuffer(Qe),R.deleteSync(wt),ie}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(M,U=null,B=0){let z=Math.pow(2,-B),N=Math.floor(M.image.width*z),ie=Math.floor(M.image.height*z),me=U!==null?U.x:0,_e=U!==null?U.y:0;Ge.setTexture2D(M,0),R.copyTexSubImage2D(R.TEXTURE_2D,B,0,0,me,_e,N,ie),be.unbindTexture()};let Df=R.createFramebuffer(),Uf=R.createFramebuffer();this.copyTextureToTexture=function(M,U,B=null,z=null,N=0,ie=null){ie===null&&(N!==0?(Us("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ie=N,N=0):ie=0);let me,_e,ge,Ne,Oe,Ee,Qe,ut,wt,Tt=M.isCompressedTexture?M.mipmaps[ie]:M.image;if(B!==null)me=B.max.x-B.min.x,_e=B.max.y-B.min.y,ge=B.isBox3?B.max.z-B.min.z:1,Ne=B.min.x,Oe=B.min.y,Ee=B.isBox3?B.min.z:0;else{let fn=Math.pow(2,-N);me=Math.floor(Tt.width*fn),_e=Math.floor(Tt.height*fn),M.isDataArrayTexture?ge=Tt.depth:M.isData3DTexture?ge=Math.floor(Tt.depth*fn):ge=1,Ne=0,Oe=0,Ee=0}z!==null?(Qe=z.x,ut=z.y,wt=z.z):(Qe=0,ut=0,wt=0);let ft=Be.convert(U.format),Le=Be.convert(U.type),Mt;U.isData3DTexture?(Ge.setTexture3D(U,0),Mt=R.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(Ge.setTexture2DArray(U,0),Mt=R.TEXTURE_2D_ARRAY):(Ge.setTexture2D(U,0),Mt=R.TEXTURE_2D),R.pixelStorei(R.UNPACK_FLIP_Y_WEBGL,U.flipY),R.pixelStorei(R.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),R.pixelStorei(R.UNPACK_ALIGNMENT,U.unpackAlignment);let st=R.getParameter(R.UNPACK_ROW_LENGTH),nn=R.getParameter(R.UNPACK_IMAGE_HEIGHT),os=R.getParameter(R.UNPACK_SKIP_PIXELS),sn=R.getParameter(R.UNPACK_SKIP_ROWS),nr=R.getParameter(R.UNPACK_SKIP_IMAGES);R.pixelStorei(R.UNPACK_ROW_LENGTH,Tt.width),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,Tt.height),R.pixelStorei(R.UNPACK_SKIP_PIXELS,Ne),R.pixelStorei(R.UNPACK_SKIP_ROWS,Oe),R.pixelStorei(R.UNPACK_SKIP_IMAGES,Ee);let St=M.isDataArrayTexture||M.isData3DTexture,Kt=U.isDataArrayTexture||U.isData3DTexture;if(M.isDepthTexture){let fn=Re.get(M),$t=Re.get(U),jt=Re.get(fn.__renderTarget),Nl=Re.get($t.__renderTarget);be.bindFramebuffer(R.READ_FRAMEBUFFER,jt.__webglFramebuffer),be.bindFramebuffer(R.DRAW_FRAMEBUFFER,Nl.__webglFramebuffer);for(let Ni=0;Ni<ge;Ni++)St&&(R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,Re.get(M).__webglTexture,N,Ee+Ni),R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,Re.get(U).__webglTexture,ie,wt+Ni)),R.blitFramebuffer(Ne,Oe,me,_e,Qe,ut,me,_e,R.DEPTH_BUFFER_BIT,R.NEAREST);be.bindFramebuffer(R.READ_FRAMEBUFFER,null),be.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else if(N!==0||M.isRenderTargetTexture||Re.has(M)){let fn=Re.get(M),$t=Re.get(U);be.bindFramebuffer(R.READ_FRAMEBUFFER,Df),be.bindFramebuffer(R.DRAW_FRAMEBUFFER,Uf);for(let jt=0;jt<ge;jt++)St?R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,fn.__webglTexture,N,Ee+jt):R.framebufferTexture2D(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,fn.__webglTexture,N),Kt?R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,$t.__webglTexture,ie,wt+jt):R.framebufferTexture2D(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,$t.__webglTexture,ie),N!==0?R.blitFramebuffer(Ne,Oe,me,_e,Qe,ut,me,_e,R.COLOR_BUFFER_BIT,R.NEAREST):Kt?R.copyTexSubImage3D(Mt,ie,Qe,ut,wt+jt,Ne,Oe,me,_e):R.copyTexSubImage2D(Mt,ie,Qe,ut,Ne,Oe,me,_e);be.bindFramebuffer(R.READ_FRAMEBUFFER,null),be.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else Kt?M.isDataTexture||M.isData3DTexture?R.texSubImage3D(Mt,ie,Qe,ut,wt,me,_e,ge,ft,Le,Tt.data):U.isCompressedArrayTexture?R.compressedTexSubImage3D(Mt,ie,Qe,ut,wt,me,_e,ge,ft,Tt.data):R.texSubImage3D(Mt,ie,Qe,ut,wt,me,_e,ge,ft,Le,Tt):M.isDataTexture?R.texSubImage2D(R.TEXTURE_2D,ie,Qe,ut,me,_e,ft,Le,Tt.data):M.isCompressedTexture?R.compressedTexSubImage2D(R.TEXTURE_2D,ie,Qe,ut,Tt.width,Tt.height,ft,Tt.data):R.texSubImage2D(R.TEXTURE_2D,ie,Qe,ut,me,_e,ft,Le,Tt);R.pixelStorei(R.UNPACK_ROW_LENGTH,st),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,nn),R.pixelStorei(R.UNPACK_SKIP_PIXELS,os),R.pixelStorei(R.UNPACK_SKIP_ROWS,sn),R.pixelStorei(R.UNPACK_SKIP_IMAGES,nr),ie===0&&U.generateMipmaps&&R.generateMipmap(Mt),be.unbindTexture()},this.initRenderTarget=function(M){Re.get(M).__webglFramebuffer===void 0&&Ge.setupRenderTarget(M)},this.initTexture=function(M){M.isCubeTexture?Ge.setTextureCube(M,0):M.isData3DTexture?Ge.setTexture3D(M,0):M.isDataArrayTexture||M.isCompressedArrayTexture?Ge.setTexture2DArray(M,0):Ge.setTexture2D(M,0),be.unbindTexture()},this.resetState=function(){L=0,S=0,b=null,be.reset(),P.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return In}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=it._getDrawingBufferColorSpace(e),t.unpackColorSpace=it._getUnpackColorSpace()}};function kn(n,e=!1){let t=n[0].index!==null,i=new Set(Object.keys(n[0].attributes)),s=new Set(Object.keys(n[0].morphAttributes)),r={},a={},o=n[0].morphTargetsRelative,l=new Ct,c=0;for(let h=0;h<n.length;++h){let u=n[h],p=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let f in u.attributes){if(!i.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+f+'" attribute exists among all geometries, or in none of them.'),null;r[f]===void 0&&(r[f]=[]),r[f].push(u.attributes[f]),p++}if(p!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let f in u.morphAttributes){if(!s.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;a[f]===void 0&&(a[f]=[]),a[f].push(u.morphAttributes[f])}if(e){let f;if(t)f=u.index.count;else if(u.attributes.position!==void 0)f=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,f,h),c+=f}}if(t){let h=0,u=[];for(let p=0;p<n.length;++p){let f=n[p].index;for(let x=0;x<f.count;++x)u.push(f.getX(x)+h);h+=n[p].attributes.position.count}l.setIndex(u)}for(let h in r){let u=Qd(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in a){let u=a[h][0].length;if(u===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let p=0;p<u;++p){let f=[];for(let g=0;g<a[h].length;++g)f.push(a[h][g][p]);let x=Qd(f);if(!x)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(x)}}return l}function Qd(n){let e,t,i,s=-1,r=0;for(let c=0;c<n.length;++c){let h=n[c];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=h.normalized),i!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}let a=new e(r),o=new At(a,t,i),l=0;for(let c=0;c<n.length;++c){let h=n[c];if(h.isInterleavedBufferAttribute){let u=l/t;for(let p=0,f=h.count;p<f;p++)for(let x=0;x<t;x++){let g=h.getComponent(p,x);o.setComponent(p+u,x,g)}}else a.set(h.array,l);l+=h.count*t}return s!==void 0&&(o.gpuType=s),o}var la=new D;function Mn(n,e,t,i,s,r){let a=2*Math.PI*s/4,o=Math.max(r-2*s,0),l=Math.PI/4;la.copy(e),la[i]=0,la.normalize();let c=.5*a/(a+o),h=1-la.angleTo(n)/l;return Math.sign(la[t])===1?h*c:o/(a+o)+c+c*(1-h)}var vl=class n extends Un{constructor(e=1,t=1,i=1,s=2,r=.1){let a=s*2+1;if(r=Math.min(e/2,t/2,i/2,r),super(1,1,1,a,a,a),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:i,segments:s,radius:r},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let l=new D,c=new D,h=new D(e,t,i).divideScalar(2).subScalar(r),u=this.attributes.position.array,p=this.attributes.normal.array,f=this.attributes.uv.array,x=u.length/6,g=new D,m=.5/a;for(let d=0,y=0;d<u.length;d+=3,y+=2)switch(l.fromArray(u,d),c.copy(l),c.x-=Math.sign(c.x)*m,c.y-=Math.sign(c.y)*m,c.z-=Math.sign(c.z)*m,c.normalize(),u[d+0]=h.x*Math.sign(l.x)+c.x*r,u[d+1]=h.y*Math.sign(l.y)+c.y*r,u[d+2]=h.z*Math.sign(l.z)+c.z*r,p[d+0]=c.x,p[d+1]=c.y,p[d+2]=c.z,Math.floor(d/x)){case 0:g.set(1,0,0),f[y+0]=Mn(g,c,"z","y",r,i),f[y+1]=1-Mn(g,c,"y","z",r,t);break;case 1:g.set(-1,0,0),f[y+0]=1-Mn(g,c,"z","y",r,i),f[y+1]=1-Mn(g,c,"y","z",r,t);break;case 2:g.set(0,1,0),f[y+0]=1-Mn(g,c,"x","z",r,e),f[y+1]=Mn(g,c,"z","x",r,i);break;case 3:g.set(0,-1,0),f[y+0]=1-Mn(g,c,"x","z",r,e),f[y+1]=1-Mn(g,c,"z","x",r,i);break;case 4:g.set(0,0,1),f[y+0]=1-Mn(g,c,"x","y",r,e),f[y+1]=1-Mn(g,c,"y","x",r,t);break;case 5:g.set(0,0,-1),f[y+0]=Mn(g,c,"x","y",r,e),f[y+1]=1-Mn(g,c,"y","x",r,t);break}}static fromJSON(e){return new n(e.width,e.height,e.depth,e.segments,e.radius)}};var ef=16758162,ca=3,_l=(()=>{let n=new hi(new Uint8Array([90,160,220,255]),4,1,ts);return n.minFilter=n.magFilter=zt,n.needsUpdate=!0,n})(),pv=(()=>{let n=new hi(new Uint8Array([165,212,242,255]),4,1,ts);return n.minFilter=n.magFilter=zt,n.needsUpdate=!0,n})(),ch=2826824,mv=16748454,xv=3809856,Ks={uFadeOn:{value:0},uFadeA:{value:new D},uFadeB:{value:new D}};function gv(n){return n.onBeforeCompile=e=>{Object.assign(e.uniforms,Ks),e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vWPos;`).replace("#include <project_vertex>",`#include <project_vertex>
vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vWPos;
uniform float uFadeOn;
uniform vec3 uFadeA;
uniform vec3 uFadeB;`).replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
      if (uFadeOn > 0.5 && vWPos.y > 0.3) {
        vec3 ab = uFadeB - uFadeA;
        float t = clamp(dot(vWPos - uFadeA, ab) / dot(ab, ab), 0.0, 1.0);
        float d = length(vWPos - (uFadeA + ab * t));
        if (t < 0.94) {
          float k = 1.0 - smoothstep(1.2, 2.3, d);
          vec2 p = floor(gl_FragCoord.xy);
          float b = mod(p.x, 2.0) * 0.5 + mod(p.y, 2.0) * 0.25 + mod(floor(p.x * 0.5) + floor(p.y * 0.5), 2.0) * 0.125;
          if (k * 0.92 > b + 0.05) discard;
        }
      }`)},n.customProgramCacheKey=()=>"fade",n}function yv(n,e){let t=n.index?n.toNonIndexed():n.clone();for(let a of Object.keys(t.attributes))a!=="position"&&a!=="normal"&&t.deleteAttribute(a);let i=new Ce(e),s=t.attributes.position.count,r=new Float32Array(s*3);for(let a=0;a<s;a++)r[a*3]=i.r,r[a*3+1]=i.g,r[a*3+2]=i.b;return t.setAttribute("color",new At(r,3)),t}function H(n,e,t,i,s,r,a={}){let o=yv(e,t),l=new $e().compose(new D(i,s,r),new gn().setFromEuler(new cn(a.rx||0,a.ry||0,a.rz||0)),new D(a.sx??a.s??1,a.sy??a.s??1,a.sz??a.s??1));if(o.applyMatrix4(l),a.bone!==void 0){let c=o.attributes.position.count,h=new Uint16Array(c*4),u=new Float32Array(c*4);for(let p=0;p<c;p++)h[p*4]=a.bone,u[p*4]=1;o.setAttribute("skinIndex",new $i(h,4)),o.setAttribute("skinWeight",new at(u,4))}return n.push(o),o}var W={box:(n,e,t)=>new Un(n,e,t),rbox:(n,e,t,i=.08)=>new vl(n,e,t,2,Math.min(i,n/2-.001,e/2-.001,t/2-.001)),cyl:(n,e,t,i=16)=>new Zi(n,e,t,i),sph:(n,e=16,t=12)=>new _n(n,e,t),hemi:n=>new _n(n,18,9,0,Math.PI*2,0,Math.PI/2),cone:(n,e,t=12)=>new Ws(n,e,t),torus:(n,e,t=Math.PI*2)=>new qr(n,e,8,24,t),cap:(n,e)=>new Hr(n,e,4,10),oct:n=>new Wr(n,0)};function ua(n,e,t){let i=document.createElement("canvas");i.width=n,i.height=e,t(i.getContext("2d"),n,e);let s=new zr(i);return s.colorSpace=Wt,s.anisotropy=4,s}function vv(){return ua(64,64,n=>{let e=n.createRadialGradient(32,32,0,32,32,32);e.addColorStop(0,"rgba(255,255,255,1)"),e.addColorStop(.35,"rgba(255,255,255,0.5)"),e.addColorStop(1,"rgba(255,255,255,0)"),n.fillStyle=e,n.fillRect(0,0,64,64)})}function ha(n,e="#ffffff",t=1){let i=ua(256,64,(r,a,o)=>{r.font='900 40px ui-rounded, "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif',r.textAlign="center",r.textBaseline="middle",r.lineWidth=10,r.strokeStyle="rgba(30,20,50,0.92)",r.lineJoin="round",r.strokeText(n,a/2,o/2+2),r.fillStyle=e,r.fillText(n,a/2,o/2+2)}),s=new Yi(new Ti({map:i,transparent:!0,depthWrite:!1,fog:!1}));return s.scale.set(2.2*t,.55*t,1),s}var tf=n=>"#"+n.toString(16).padStart(6,"0"),bl=class{constructor(e){this.renderer=new xl({canvas:e,antialias:!0,powerPreference:"high-performance",stencil:!1}),this.renderer.outputColorSpace=Wt,this.renderer.toneMapping=Nn,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=Qr,this.scene=new Nr,this.scene.background=new Ce(ef),this.scene.fog=new Ur(ef,75,240),this.camera=new Xt(55,1,.3,420),this.pixelBudget=1920*1080,this.renderScale=1,this.shadows=!0,this.reducedMotion=!1,this.time=0,this.shake=0,this.yaw=0,this.camMode="orbit",this.camPos=new D(26,30,60),this.camLook=new D(26,0,20),this.camSnap=!0,this.cut=null,this.glowTex=vv(),this.hemi=new Jr(16773344,8022682,1.25),this.sun=new jr(16766888,1.9),this.sun.castShadow=!0,this.sun.shadow.mapSize.set(2048,2048);let t=this.sun.shadow.camera;t.left=-24,t.right=24,t.top=24,t.bottom=-24,t.near=1,t.far=120,this.sun.shadow.bias=-6e-4,this.sun.shadow.normalBias=.03,this.scene.add(this.hemi,this.sun,this.sun.target),this.hemiSky=this.hemi.color.clone(),this.toonMat=gv(new ui({vertexColors:!0,gradientMap:_l})),this.glowMat=new Vt({vertexColors:!0}),this.buildSky(),this.buildCity(),this.buildMuseum(),this.buildFx(),this.chars=[],this.guards=[]}buildSky(){let e=new _n(380,32,16),t=e.attributes.position,i=new Float32Array(t.count*3),s=[[-.2,new Ce(16762010)],[0,new Ce(16752752)],[.12,new Ce(16747168)],[.35,new Ce(11565784)],[1,new Ce(3950264)]],r=new Ce;for(let l=0;l<t.count;l++){let c=t.getY(l)/380,h=0;for(;h<s.length-2&&c>s[h+1][0];)h++;let[u,p]=s[h],[f,x]=s[h+1];r.copy(p).lerp(x,Xc.clamp((c-u)/(f-u),0,1)),i.set([r.r,r.g,r.b],l*3)}e.setAttribute("color",new At(i,3));let a=new rt(e,new Vt({vertexColors:!0,side:kt,fog:!1,depthWrite:!1}));a.renderOrder=-2,this.sky=a,this.scene.add(a);let o=new Yi(new Ti({map:this.glowTex,color:16773296,fog:!1,depthWrite:!1,transparent:!0}));o.scale.set(150,150,1),o.position.set(-250,40,120),o.renderOrder=-1,this.sunDisc=o,this.scene.add(o)}buildCity(){let e=[];H(e,W.box(600,.2,600),7170698,26,-.7,20),H(e,W.box(66,.2,54),13221080,52/2,-.55,40/2),H(e,W.box(54,.5,42),15326408,52/2,-.26,40/2);for(let x=-60;x<120;x+=6)H(e,W.box(3,.02,.3),16773544,x,-.58,53),H(e,W.box(3,.02,.3),16773544,x,-.58,-13);for(let x=-4;x<=56;x+=7)for(let g of[-5,45])H(e,W.cyl(.18,.24,1.6,8),9067068,x,.2,g),H(e,W.sph(1.3,10,8),5227626,x,1.9,g,{sy:1.1});let t=new rt(kn(e),new ui({vertexColors:!0,gradientMap:_l}));t.receiveShadow=!0,this.scene.add(t);let i=ua(64,128,(x,g,m)=>{x.fillStyle="#ffffff",x.fillRect(0,0,g,m);for(let d=0;d<16;d++)for(let y=0;y<6;y++){let _=Math.random()<.45;x.fillStyle=_?Math.random()<.5?"#fff2b0":"#ffd38a":"#5a5a86",x.fillRect(4+y*10,4+d*7.8,6,4.5)}}),s=ua(64,128,(x,g,m)=>{x.drawImage(i.image,0,0);let d=x.getImageData(0,0,g,m);for(let y=0;y<d.data.length;y+=4)d.data[y+2]<200&&d.data[y]>200||(d.data[y]=d.data[y+1]=d.data[y+2]=0);x.putImageData(d,0,0)}),r=new Un(1,1,1);r.translate(0,.5,0);let a=new $r({map:i,emissiveMap:s,emissive:16777215,emissiveIntensity:.85}),o=[],l=7,c=()=>(l=l*16807%2147483647,l/2147483647);for(let x=0;x<260&&o.length<150;x++){let g=-90+c()*230,m=-90+c()*210;g>-22&&g<74&&m>-22&&m<62||o.push([g,m])}let h=new Or(r,a,o.length),u=new $e,p=new Ce,f=[9403094,7311320,14058160,8219320,10465504,12614352];o.forEach(([x,g],m)=>{let d=Math.hypot(x-26,g-20),y=8+c()*26+(d>70?c()*30:0),_=6+c()*7,w=6+c()*7;u.compose(new D(x,-.6,g),new gn,new D(_,y,w)),h.setMatrixAt(m,u),h.setColorAt(m,p.setHex(f[m%f.length]))}),this.scene.add(h)}buildMuseum(){let e=[],t=[],i=(m,d)=>m>=0&&d>=0&&m<52&&d<40&&gi[d*52+m]===1,s=[14673140,13818092];for(let m=0;m<40;m++)for(let d=0;d<52;d++){if(!i(d,m))continue;let y=us[m*52+d],_=y>=0?Vn[y].floor:s;H(e,W.box(1,.1,1),_[d+m&1],d+.5,-.05,m+.5)}H(t,W.box(46,.02,.12),16765503,26,.012,16.5);let r=(m,d)=>{if(i(m,d))return!1;for(let y=-1;y<=1;y++)for(let _=-1;_<=1;_++)if(i(m+_,d+y))return!0;return!1},a=(m,d)=>{for(let y=-1;y<=1;y++)for(let _=-1;_<=1;_++){let w=m+_,E=d+y;if(i(w,E)&&us[E*52+w]>=0)return Vn[us[E*52+w]].accent}return 8370431};for(let m=-1;m<=40;m++){let d=-1;for(;d<=52;){if(!r(d,m)){d++;continue}let y=d,_=a(d,m);for(;d<=52&&r(d,m)&&a(d,m)===_;)d++;let w=d-y,E=y+w/2;H(e,W.box(w,1,1),14271397,E,.5,m+.5),H(e,W.box(w,ca-1,1),16774114,E,1+(ca-1)/2,m+.5),H(e,W.box(w+.02,.18,1.04),_,E,ca+.09,m+.5)}}let o=[];for(let m of ql)this.addProp(m,e,t,o);let l=[];for(let m of[...hs,{x:12,z:15},{x:40,z:15},{x:18,z:22},{x:34,z:34}])H(l,W.cyl(.22,.28,.35,10),16722496,Math.round(m.x),ca+.35,Math.round(m.z));for(let m of hs)H(e,W.rbox(.6,.8,.3,.06),16777215,m.x,1.4,m.z),H(t,W.sph(.14,10,8),16724040,m.x,1.5,m.z+.15);let c=new rt(kn(e),this.toonMat);c.castShadow=!0,c.receiveShadow=!0,this.scene.add(c),this.scene.add(new rt(kn(t),this.glowMat)),this.beacons=new rt(kn(l),new Vt({vertexColors:!0})),this.beacons.visible=!1,this.scene.add(this.beacons);let h=ua(512,256,m=>bv(m)),u=[],p=(m,d,y,_,w,E)=>{let T=new Ji(w,E),C=T.attributes.uv;for(let L=0;L<C.count;L++)C.setXY(L,C.getX(L)?y:m,C.getY(L)?_:d);return T};for(let m of o){let d=p(m.i*.25,0,m.i*.25+.25,1,m.w,m.h);d.rotateY(m.ry),d.translate(m.x,m.y,m.z),u.push(d)}u.length&&this.scene.add(new rt(kn(u),new Vt({map:h})));for(let m of Vn){let d=ha(m.name.toUpperCase(),tf(m.accent),1.1);d.position.set(m.x+m.w/2,ca+1.4,m.z+m.h/2),this.scene.add(d)}this.bigGem=new rt(W.oct(.75),new ui({color:6287615,gradientMap:_l,emissive:2789296})),this.bigGem.position.set(9,1.9,8),this.bigGem.castShadow=!0,this.scene.add(this.bigGem);let f=new Yi(new Ti({map:this.glowTex,color:8386303,transparent:!0,opacity:.55,depthWrite:!1,blending:Ci}));f.scale.set(3.4,3.4,1),f.position.copy(this.bigGem.position),this.scene.add(f);let x=[];H(x,W.cyl(.18,.55,.7,20),16763194,0,.35,0),H(x,W.sph(.22,14,10),16767322,0,.72,0),H(x,W.sph(.1,10,8),12089872,0,-.02,0),this.bell=new rt(kn(x),this.toonMat),this.bell.position.set(nt.x,1,nt.z),this.bell.castShadow=!0,this.scene.add(this.bell),this.bellRing=new rt(new Xr(1.5,1.75,40),new Vt({color:16765503,transparent:!0,opacity:.6,depthWrite:!1})),this.bellRing.rotation.x=-Math.PI/2,this.bellRing.position.set(nt.x,.03,nt.z),this.scene.add(this.bellRing);let g=[];H(g,W.rbox(4.6,1.9,2.4,.35),3133640,0,1.25,0),H(g,W.rbox(4.62,.3,2.42,.1),16777215,0,1,0),H(g,W.rbox(1.2,.8,2.3,.2),2767450,1.7,1.75,0),H(g,W.rbox(2.2,.6,2.42,.1),2767450,-.6,1.8,0);for(let[m,d]of[[-1.5,-1.15],[1.5,-1.15],[-1.5,1.15],[1.5,1.15]])H(g,W.cyl(.45,.45,.35,16),2236986,m,.45,d,{rx:Math.PI/2});H(g,W.box(.1,.25,.5),16774320,2.32,1,.75),H(g,W.box(.1,.25,.5),16774320,2.32,1,-.75),this.van=new rt(kn(g),this.toonMat),this.vanHome=new D(5.5,0,33.5),this.van.position.copy(this.vanHome),this.van.castShadow=!0,this.scene.add(this.van),this.vanBeam=new rt(new Zi(1.4,1.4,4,24,1,!0),new Vt({color:6160282,transparent:!0,opacity:.25,depthWrite:!1,side:un,blending:Ci})),this.vanBeam.position.set(Et.x,2,Et.z),this.vanBeam.visible=!1,this.scene.add(this.vanBeam)}addProp(e,t,i,s){let r=e.x+e.w/2,a=e.z+e.h/2;switch(e.type){case"pedestal":H(t,W.rbox(.8,1,.8,.06),16643839,r,.5,a),H(i,W.oct(.22),[16736208,6287615,10354538,16765514][(e.x+e.z)%4],r,1.3,a);break;case"bigGem":H(t,W.cyl(.95,1.05,.9,24),16643839,r,.45,a),H(t,W.cyl(.98,.98,.1,24),16765503,r,.92,a);for(let[o,l]of[[-1.6,-1.6],[1.6,-1.6],[-1.6,1.6],[1.6,1.6]])H(t,W.cyl(.07,.09,1,8),16763194,r+o,.5,a+l),H(t,W.sph(.12,8,6),16767322,r+o,1.05,a+l);for(let[o,l,c]of[[r,a-1.6,0],[r,a+1.6,0],[r-1.6,a,Math.PI/2],[r+1.6,a,Math.PI/2]])H(t,W.box(3.2,.08,.08),14692426,o,.85,l,{ry:c});break;case"vaultDoor":H(t,W.cyl(1.7,1.7,.45,32),12109016,r,1.55,a+.45,{rx:Math.PI/2}),H(t,W.torus(1.25,.12),16763194,r,1.55,a+.72),H(t,W.torus(.45,.08),16763194,r,1.55,a+.75);for(let o=0;o<6;o++){let l=o*Math.PI/3;H(t,W.box(.1,.9,.1),16767322,r+Math.cos(l)*.4,1.55+Math.sin(l)*.4,a+.78,{rz:l+Math.PI/2})}for(let o=0;o<10;o++){let l=o*Math.PI/5;H(t,W.sph(.09,8,6),8425640,r+Math.cos(l)*1.5,1.55+Math.sin(l)*1.5,a+.7)}break;case"gold":for(let o=0;o<3;o++)for(let l=0;l<3-o;l++)for(let c=0;c<2;c++)H(t,W.rbox(.55,.22,.3,.04),16763194,r-.55+l*.58+o*.29,.11+o*.23,a-.3+c*.62);break;case"bags":H(t,W.sph(.42,12,10),14201978,r,.4,a,{sy:.95}),H(t,W.cyl(.12,.2,.2,10),13213798,r,.82,a),H(t,W.torus(.13,.04),3983466,r,.78,a,{rx:Math.PI/2});break;case"dino":{H(t,W.rbox(6,.45,4,.1),13213798,r,.22,a);for(let l=0;l<7;l++)H(t,W.sph(.32-l*.015,10,8),16774102,r-1.6+l*.5,3-Math.abs(l-2)*.12,a);for(let l=0;l<6;l++)H(t,W.torus(.75-Math.abs(l-2.5)*.08,.06,Math.PI),16774102,r-1.3+l*.42,2.85,a,{ry:Math.PI/2,rz:Math.PI});H(t,W.rbox(1.3,.75,.8,.2),16774102,r+2.25,3.35,a),H(t,W.rbox(1,.22,.6,.08),16774102,r+2.35,2.85,a,{rz:-.25}),H(t,W.sph(.13,8,6),3811920,r+2.5,3.5,a+.4),H(t,W.sph(.13,8,6),3811920,r+2.5,3.5,a-.4);for(let l=0;l<6;l++)H(t,W.sph(.25-l*.03,8,6),16774102,r-2.1-l*.35,2.75-l*.28,a);for(let l of[-1,1])H(t,W.cap(.16,1.1),16774102,r-.4,1.6,a+l*.55,{rz:.2}),H(t,W.cap(.13,.9),16774102,r-.2,.85,a+l*.55,{rz:-.3}),H(t,W.rbox(.6,.15,.3,.05),16774102,r+.05,.52,a+l*.55),H(t,W.cap(.07,.45),16774102,r+1.3,2.4,a+l*.35,{rz:1.2});break}case"plant":H(t,W.cyl(.35,.26,.6,12),14711370,r,.3,a),H(t,W.sph(.5,10,8),5227626,r,1,a),H(t,W.sph(.36,10,8),7330940,r+.2,1.35,a-.1);break;case"monitors":H(t,W.rbox(e.w,2,.5,.06),2765136,r,1.4,a);for(let o=0;o<6;o++)for(let l=0;l<2;l++)H(i,W.box(.85,.7,.02),[4186367,7339930,9412863,16743120][(o+l*2)%4],e.x+.5+o,.95+l*.85,a+.27);break;case"desk":H(t,W.rbox(e.w,.12,.9,.04),11040074,r,.8,a),H(t,W.box(.1,.8,.8),9067068,e.x+.15,.4,a),H(t,W.box(.1,.8,.8),9067068,e.x+e.w-.15,.4,a),H(t,W.rbox(.5,.35,.3,.04),3816026,r-.8,1.04,a);break;case"panel":H(t,W.rbox(.9,1.4,.5,.08),15921914,r,.9,a),H(i,W.cyl(.12,.12,.05,12),16724040,r-.2,1.2,a+.26,{rx:Math.PI/2}),H(i,W.cyl(.12,.12,.05,12),3997562,r+.2,1.2,a+.26,{rx:Math.PI/2}),H(i,W.box(.6,.25,.02),4186367,r,.8,a+.26);break;case"statue":H(t,W.rbox(1.6,.8,1.6,.08),16643839,r,.4,a),H(t,W.sph(.55,14,10),16740264,r,1.35,a),H(t,W.torus(.45,.14),16763194,r,2.15,a,{rx:.4}),H(t,W.cone(.35,.7,10),7321855,r,2.75,a);break;case"bench":H(t,W.rbox(e.w,.15,e.h*.7,.05),12618330,r,.5,a),H(t,W.box(.15,.45,e.h*.6),6965818,e.x+.3,.22,a),H(t,W.box(.15,.45,e.h*.6),6965818,e.x+e.w-.3,.22,a);break;case"easel":H(t,W.box(.08,2.2,.08),9067068,r-.1,1.1,a-.6,{rx:.1}),H(t,W.box(.08,2.2,.08),9067068,r-.1,1.1,a+.6,{rx:-.1}),H(t,W.box(.1,1.3,1.6),16777215,r-.2,1.55,a),s.push({i:2,x:r-.26,y:1.55,z:a,w:1.45,h:1.15,ry:-Math.PI/2});break;case"table":H(t,W.cyl(1.1,1.1,.12,24),11040074,r,.95,a),H(t,W.cyl(.18,.3,.9,12),6965818,r,.45,a);break;case"blueprint":H(t,W.rbox(e.w,.1,e.h,.04),11040074,r,.85,a),H(t,W.box(.12,.8,.12),6965818,e.x+.2,.4,e.z+.2),H(t,W.box(.12,.8,.12),6965818,e.x+e.w-.2,.4,e.z+e.h-.2),s.push({i:3,x:r,y:.91,z:a,w:1.7,h:1.4,ry:0,flat:!0});break;case"van":break;case"crates":for(let o=0;o<e.w;o++)for(let l=0;l<e.h;l++)H(t,W.rbox(.92,.92,.92,.04),13671002,e.x+o+.5,.46,e.z+l+.5),(o+l)%2===0&&H(t,W.rbox(.8,.8,.8,.04),14725232,e.x+o+.5,1.32,e.z+l+.5,{ry:.3});break;case"laserBox":H(t,W.rbox(.8,1.6,.6,.08),3816026,r,1,a),H(i,W.sph(.1,8,6),16724040,r-.2,1.5,a+.32),H(i,W.sph(.1,8,6),16765503,r+.2,1.5,a+.32);break;default:break}e.type==="statue"&&(s.push({i:0,x:49.96,y:1.8,z:26,w:2.2,h:1.6,ry:-Math.PI/2}),s.push({i:1,x:40.04,y:1.8,z:21.5,w:2,h:1.6,ry:Math.PI/2}),s.push({i:3,x:40.04,y:1.8,z:26.5,w:2,h:1.6,ry:Math.PI/2}),s.push({i:1,x:46,y:1.8,z:29.96,w:2.2,h:1.6,ry:Math.PI}),s.push({i:0,x:30,y:1.9,z:22.04,w:2.4,h:1.7,ry:0}))}buildFx(){this.fxN=400;let t=new Ct;this.fxPos=new Float32Array(400*3).fill(-999),this.fxCol=new Float32Array(400*3),t.setAttribute("position",new At(this.fxPos,3)),t.setAttribute("color",new At(this.fxCol,3)),t.boundingSphere=new ln(new D(26,0,20),400),this.fx=new Br(t,new Hs({size:.45,map:this.glowTex,vertexColors:!0,transparent:!0,depthWrite:!1,blending:Ci,sizeAttenuation:!0})),this.scene.add(this.fx),this.fxVel=new Float32Array(400*3),this.fxLife=new Float32Array(400),this.fxBase=new Float32Array(400*3),this.fxNext=0,this.markers=[];for(let s=0;s<5;s++){let r=ha("!","#ffd23f",1.3);r.scale.set(1.1,1.1,1),r.visible=!1,this.scene.add(r),this.markers.push(r)}this.panelMarker=ha("FIX!","#ff5a6a",1.1),this.panelMarker.position.set(mn.x,3.2,mn.z),this.panelMarker.visible=!1,this.scene.add(this.panelMarker),this.bubbles=[];let i=new _n(1.05,24,16);for(let s=0;s<6;s++){let r=new rt(i,new ui({color:16747224,gradientMap:_l,transparent:!0,opacity:.45,depthWrite:!1})),a=new rt(new _n(.2,10,8),new Vt({color:16777215,transparent:!0,opacity:.8}));a.position.set(-.45,.5,.6),r.add(a),r.visible=!1,r.renderOrder=2,this.scene.add(r),this.bubbles.push(r)}}spark(e,t,i,s,r=16,a=2.5,o=.9){let l=new Ce(s);for(let c=0;c<r;c++){let h=this.fxNext++%this.fxN;this.fxPos.set([e,t,i],h*3);let u=Math.random()*Math.PI*2,p=Math.random();this.fxVel.set([Math.cos(u)*a*p,a*(.6+Math.random()*.8),Math.sin(u)*a*p],h*3),this.fxBase.set([l.r,l.g,l.b],h*3),this.fxLife[h]=o*(.6+Math.random()*.6)}}updateFx(e){for(let t=0;t<this.fxN;t++){if(this.fxLife[t]<=0)continue;this.fxLife[t]-=e;let i=t*3;if(this.fxLife[t]<=0){this.fxPos[i+1]=-999;continue}this.fxVel[i+1]-=4.5*e,this.fxPos[i]+=this.fxVel[i]*e,this.fxPos[i+1]+=this.fxVel[i+1]*e,this.fxPos[i+2]+=this.fxVel[i+2]*e,this.fxPos[i+1]<.05&&(this.fxPos[i+1]=.05,this.fxVel[i+1]*=-.4);let s=Math.min(1,this.fxLife[t]*2);this.fxCol[i]=this.fxBase[i]*s,this.fxCol[i+1]=this.fxBase[i+1]*s,this.fxCol[i+2]=this.fxBase[i+2]*s}this.fx.geometry.attributes.position.needsUpdate=!0,this.fx.geometry.attributes.color.needsUpdate=!0}setCrew(e){for(let t of this.chars)this.scene.remove(t.group),t.mesh.geometry.dispose(),t.outline.geometry.dispose();this.chars=e.map(t=>this.makeChar(t))}makeChar(e){let t=[],i=e.color,s=new Ce(i).multiplyScalar(.62).getHex(),r={root:0,armL:1,armR:2,legL:3,legR:4,head:5,eyes:6};for(let[C,L]of[[-1,r.legL],[1,r.legR]])H(t,W.rbox(.27,.5,.3,.1),3092306,C*.17,.36,0,{bone:L}),H(t,W.rbox(.32,.15,.42,.07),16777215,C*.17,.08,.05,{bone:L});H(t,W.rbox(.8,.66,.54,.2),i,0,.94,0,{bone:r.root}),H(t,W.rbox(.82,.09,.56,.04),2761280,0,.66,0,{bone:r.root}),H(t,W.rbox(.2,.08,.04,.02),16765503,0,.66,.28,{bone:r.root}),H(t,W.rbox(.52,.52,.24,.1),s,0,.98,-.36,{bone:r.root});for(let[C,L]of[[-1,r.armL],[1,r.armR]])H(t,W.cap(.12,.3),i,C*.52,.92,0,{bone:L}),H(t,W.sph(.14,10,8),16777215,C*.52,.66,.02,{bone:L});let a=[];H(t,W.sph(.44,24,18),e.skin,0,1.68,0,{bone:r.head}),H(a,new _n(.452,32,6,0,Math.PI*2,1.2,.47),ch,0,1.68,0,{bone:r.head}),H(t,W.sph(.07,10,8),ch,0,1.75,-.45,{bone:r.head,sx:1.3});for(let C of[-1,1])H(t,W.cap(.035,.12),ch,C*.07,1.62,-.46,{bone:r.head,rz:C*.5,rx:.3});for(let C of[-1,1])H(a,W.sph(.105,18,14),16777215,C*.16,1.74,.405,{bone:r.eyes,sz:.3,ry:C*.36}),H(a,W.sph(.06,16,12),1709104,C*.15,1.735,.436,{bone:r.eyes,sz:.3,ry:C*.34}),H(a,W.sph(.019,8,6),16777215,C*.15+.022,1.758,.458,{bone:r.eyes,sz:.5}),H(a,W.sph(.062,14,10),mv,C*.215,1.56,.362,{bone:r.head,sz:.22,ry:C*.53});H(a,W.torus(.082,.024,Math.PI),xv,0,1.555,.42,{bone:r.head,rz:Math.PI,rx:.4});let o=e.hat;if(o==="beanie")H(t,W.hemi(.46),s,0,1.82,0,{bone:r.head,sy:.85}),H(t,W.torus(.44,.07),i,0,1.865,0,{bone:r.head,rx:Math.PI/2}),H(t,W.sph(.12,10,8),16777215,0,2.25,0,{bone:r.head});else if(o==="cap")H(t,W.hemi(.46),s,0,1.8,0,{bone:r.head,sy:.75}),H(t,W.cyl(.22,.22,.045,18),s,0,1.87,.4,{bone:r.head,sz:.95,rx:-.28}),H(t,W.sph(.06,8,6),i,0,2.15,0,{bone:r.head});else if(o==="cat")for(let C of[-1,1])H(t,W.cone(.15,.32,8),s,C*.26,2.06,0,{bone:r.head,rz:-C*.25}),H(t,W.cone(.08,.18,8),16751280,C*.255,2.03,.06,{bone:r.head,rz:-C*.25});else if(o==="headphones"){H(t,W.torus(.46,.05,Math.PI),2761280,0,1.7,0,{bone:r.head});for(let C of[-1,1])H(t,W.cyl(.16,.16,.14,14),s,C*.46,1.68,0,{bone:r.head,rz:Math.PI/2})}else o==="tophat"?(H(t,W.cyl(.46,.46,.05,20),2761280,0,2.04,0,{bone:r.head}),H(t,W.cyl(.3,.3,.5,20),2761280,0,2.3,0,{bone:r.head}),H(t,W.cyl(.305,.305,.1,20),i,0,2.12,0,{bone:r.head})):(H(t,W.hemi(.46),i,0,1.8,0,{bone:r.head,sy:.8}),H(t,W.cyl(.03,.03,.22,6),2761280,0,2.25,0,{bone:r.head}),H(t,W.box(.7,.03,.12),16765503,0,2.36,0,{bone:r.head,ry:.4}),H(t,W.sph(.05,8,6),16730955,0,2.38,0,{bone:r.head}));let l=kn([...t,...a]),c=kn(t),h=new vn,u=new vn;u.position.set(-.5,1.12,0);let p=new vn;p.position.set(.5,1.12,0);let f=new vn;f.position.set(-.17,.62,0);let x=new vn;x.position.set(.17,.62,0);let g=new vn;g.position.set(0,1.28,0);let m=new vn;m.position.set(0,.46,.4),h.add(u,p,f,x,g),g.add(m);let d=[h,u,p,f,x,g,m],y=new Wn,_=new zs(l,this.charMat||(this.charMat=new ui({vertexColors:!0,gradientMap:pv})));_.add(h),y.add(_),_.updateMatrixWorld(!0);let w=new kr(d);_.bind(w);let E=new zs(c,this.outlineMat||(this.outlineMat=_v()));E.bind(w,_.bindMatrix),y.add(E),_.castShadow=!0,_.frustumCulled=E.frustumCulled=!1;let T=ha(e.isPlayer?"YOU":e.name,tf(e.color),.8);return T.position.y=2.75,y.add(T),y.position.set(e.x,0,e.z),this.scene.add(y),{group:y,mesh:_,outline:E,tag:T,bones:{root:h,armL:u,armR:p,legL:f,legR:x,head:g,eyes:m},phase:Math.random()*6,heading:e.heading,blink:2+Math.random()*3,wave:0,mood:0}}setGuards(e){for(let t of this.guards)this.scene.remove(t.group);this.guards=e.map(()=>{let t=[];H(t,W.cyl(.55,.62,.3,18),3816026,0,.2,0),H(t,W.sph(.6,18,14),16054015,0,.85,0,{sy:1.05}),H(t,W.cyl(.62,.62,.14,18),4033535,0,.62,0),H(t,W.cyl(.12,.16,.22,10),2763338,0,1.5,0),H(t,W.rbox(.62,.3,.2,.08),1908536,0,1,.5);let i=new Wn,s=new rt(kn(t),this.toonMat);s.castShadow=!0;let r=new rt(new _n(.12,12,8),new Vt({color:4186367}));r.position.set(0,1,.6),r.scale.set(1.6,.7,.4);let a=new rt(new _n(.14,10,8),new Vt({color:4186367}));a.position.y=1.68;let o=new rt(new Ws(2.4,6.5,24,1,!0),new Vt({color:16773792,transparent:!0,opacity:.16,depthWrite:!1,blending:Ci,side:un}));o.rotation.x=-Math.PI/2-.12,o.position.set(0,.7,3.35);let l=ha("!","#ff4b4b",1.4);return l.scale.set(1.2,1.2,1),l.position.y=2.6,l.visible=!1,i.add(s,r,a,o,l),this.scene.add(i),{group:i,eye:r,siren:a,cone:o,alert:l}})}resize(e,t){this.width=e,this.height=t;let i=window.devicePixelRatio||1,s=Math.max(.5,Math.min(i,Math.sqrt(this.pixelBudget*this.renderScale/Math.max(1,e*t))));this.renderer.setPixelRatio(s),this.renderer.setSize(e,t,!1),this.camera.aspect=e/t,this.camera.updateProjectionMatrix()}setShadows(e){this.shadows!==e&&(this.shadows=e,this.sun.castShadow=e,this.renderer.shadowMap.enabled=e,this.scene.traverse(t=>{t.material&&(t.material.needsUpdate=!0)}))}draw(e,t,i={}){this.time+=t;let s=this.time;e&&this.drawCrew(e,t,i),this.bigGem.rotation.y+=t*.8,this.bigGem.position.y=1.9+Math.sin(s*1.6)*.12;let r=i.nearBell?1:0;this.bell.rotation.z=(i.bellShake||0)*Math.sin(s*30)*.25,this.bellRing.material.opacity=.25+r*.4+Math.sin(s*3)*.1,this.bellRing.visible=!!e;let a=e&&e.alarm.on;if(this.beacons.visible=!!a,a){let l=(Math.sin(s*8)+1)/2;this.hemi.color.copy(this.hemiSky).lerp(new Ce(16732256),.35+l*.35),this.beacons.rotation.y=0}else this.hemi.color.copy(this.hemiSky);this.panelMarker.visible=!!a,a&&(this.panelMarker.position.y=3.2+Math.sin(s*6)*.15),this.vanBeam.visible=!!(e&&e.escape),this.vanBeam.visible&&(this.vanBeam.material.opacity=.2+Math.sin(s*5)*.08);let o=i.myTasks||[];this.markers.forEach((l,c)=>{let h=o[c];l.visible=!!h,h&&l.position.set(h.x,2.6+Math.sin(s*3+c)*.18,h.z)}),this.updateFx(t),this.updateCamera(e,t,i),this.renderer.render(this.scene,this.camera)}drawCrew(e,t,i){let s=0;for(e.chars.forEach((r,a)=>{let o=this.chars[a];if(!o)return;let l=o.group,c=r.status==="home";if(l.visible=(!c||i.showAll)&&!(i.hideCrew&&!r.mole),!l.visible)return;let h=r.status==="bubbled",u=r.x,p=r.z;l.position.x=u,l.position.z=p;let f=r.heading,x=Math.atan2(Math.sin(f-o.heading),Math.cos(f-o.heading));o.heading+=x*Math.min(1,t*12),l.rotation.y=o.heading;let g=o.bones,m=this.reducedMotion;if(h){l.position.y=.6+Math.sin(this.time*2+a)*.15,l.rotation.y=this.time*.6+a,g.armL.rotation.set(0,0,-2.4),g.armR.rotation.set(0,0,2.4),g.legL.rotation.x=.3,g.legR.rotation.x=-.3;let _=this.bubbles[s++];_&&(_.visible=!0,_.position.set(u,1.55+Math.sin(this.time*2+a)*.15,p))}else{if(l.position.y=0,r.moving){o.phase+=t*11;let _=Math.sin(o.phase);g.legL.rotation.x=_*.75,g.legR.rotation.x=-_*.75,g.armL.rotation.set(-_*.8,0,.12),g.armR.rotation.set(_*.8,0,-.12),g.root.position.y=Math.abs(Math.cos(o.phase))*.08,g.root.rotation.x=.08,g.head.rotation.z=_*.05}else if(r.working)o.phase+=t*14,g.legL.rotation.x=g.legR.rotation.x=0,g.armL.rotation.set(-1.3+Math.sin(o.phase)*.25,0,.2),g.armR.rotation.set(-1.3-Math.sin(o.phase)*.25,0,-.2),g.root.position.y=0,g.root.rotation.x=0,g.head.rotation.x=.25;else{o.phase+=t*2,g.legL.rotation.x=g.legR.rotation.x=0;let _=o.wave>0?Math.sin(this.time*14):0;g.armL.rotation.set(0,0,.12+Math.sin(o.phase)*.04),g.armR.rotation.set(_?-2.6:0,0,_?-.4+_*.3:-.12-Math.sin(o.phase)*.04),g.root.position.y=m?0:Math.sin(o.phase)*.02,g.root.rotation.x=0,g.head.rotation.x=0,g.head.rotation.z=0}o.wave=Math.max(0,o.wave-t)}o.blink-=t;let d=o.blink<.12&&o.blink>0;o.blink<=0&&(o.blink=2+Math.random()*3.5),g.eyes.scale.y=d?.1:1,o.tag.visible=!r.isPlayer||i.showYou;let y=r.isPlayer&&r.status==="bubbled";o.mesh.material.opacity=1,o.outline.visible=!y});s<this.bubbles.length;s++)this.bubbles[s].visible=!1;if(e.guards.forEach((r,a)=>{let o=this.guards[a];if(!o)return;o.group.position.set(r.x,Math.sin(this.time*4+a)*.05,r.z),o.group.rotation.y=r.heading;let l=r.state==="chase";o.eye.material.color.setHex(l?16724040:4186367),o.siren.material.color.setHex(l||e.alarm.on?Math.sin(this.time*14)>0?16724040:4033535:4186367),o.cone.material.color.setHex(l?16738922:16773792),o.alert.visible=r.alert>0||l,o.alert.visible&&(o.alert.position.y=2.6+Math.sin(this.time*10)*.1)}),e.footprints.length&&Math.random()<.5){let r=e.footprints[Math.floor(Math.random()*e.footprints.length)];this.spark(r.x,.1,r.z,13798655,2,.6,.8)}}updateCamera(e,t,i){let s=new D,r=new D,a=55,o=6,l=this.cut?"cut":this.camMode,c=e&&e.chars[i.focus??0];if(l==="cut")s.copy(this.cut.pos),r.copy(this.cut.look),a=this.cut.fov||50,o=this.cut.rate||2.2;else if(l==="chase"&&c)s.set(c.x+Math.sin(this.yaw)*7.2*Math.cos(.5),1.2+7.2*Math.sin(.5),c.z+Math.cos(this.yaw)*7.2*Math.cos(.5)),r.set(c.x-Math.sin(this.yaw)*1.6,1.3,c.z-Math.cos(this.yaw)*1.6),o=9;else if(l==="meeting")s.set(nt.x,9.5,nt.z+8.5),r.set(nt.x,.8,nt.z),a=50,o=3;else{let g=this.time*.05;s.set(26+Math.sin(g)*46,30,20+Math.cos(g)*46),r.set(26,0,19),a=50,o=2}let h=this.camSnap||this.reducedMotion&&l!=="chase"?1:1-Math.exp(-t*o),u=this.camPos.distanceTo(s)>12&&!this.camSnap?.35:1;this.camPos.lerp(s,Math.min(1,h*u)),this.camLook.lerp(r,Math.min(1,h*u)),this.camSnap=!1,this.camera.fov+=(a-this.camera.fov)*Math.min(1,t*4),this.camera.updateProjectionMatrix(),this.shake=Math.max(0,this.shake-t*1.6);let p=this.reducedMotion?0:this.shake*this.shake*.3;this.camera.position.set(this.camPos.x+p*Math.sin(this.time*41),this.camPos.y+p*Math.sin(this.time*33+1),this.camPos.z),this.camera.lookAt(this.camLook),Ks.uFadeOn.value=l==="chase"&&c?1:0,c&&(Ks.uFadeA.value.copy(this.camera.position),Ks.uFadeB.value.set(c.x,1.2,c.z));let f=Math.round(this.camLook.x),x=Math.round(this.camLook.z);this.sun.target.position.set(f,0,x),this.sun.position.set(f-26,34,x+20),this.sky.position.copy(this.camera.position)}addShake(e){this.shake=Math.min(1,this.shake+e)}warm(e){let t=[];this.scene.traverse(s=>{s.visible||(t.push(s),s.visible=!0)});let i=Ks.uFadeOn.value;this.renderer.compile(this.scene,this.camera),this.renderer.render(this.scene,this.camera);for(let s of t)s.visible=!1;Ks.uFadeOn.value=i}};function _v(){let n=new Vt({color:2366014,side:kt});return n.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
transformed += normal * 0.035;`)},n.customProgramCacheKey=()=>"outline",n}function bv(n){let i=(s,r)=>{n.fillStyle="#c89b3c",n.fillRect(s*128,0,128,256),n.fillStyle=r,n.fillRect(s*128+10,10,108,236)};i(0,"#ffb07a"),n.fillStyle="#ffe08a",n.beginPath(),n.arc(64,110,34,0,7),n.fill(),n.fillStyle="#7a5ad8",n.beginPath(),n.moveTo(10,200),n.quadraticCurveTo(50,120,118,190),n.lineTo(118,246),n.lineTo(10,246),n.fill(),n.fillStyle="#4fc46a",n.beginPath(),n.moveTo(10,230),n.quadraticCurveTo(70,170,118,220),n.lineTo(118,246),n.lineTo(10,246),n.fill(),i(1,"#fff6e8"),n.fillStyle="#ff4b4b",n.fillRect(152,30,50,80),n.fillStyle="#3d8bff",n.beginPath(),n.arc(208,150,30,0,7),n.fill(),n.fillStyle="#ffd23f",n.beginPath(),n.moveTo(148,230),n.lineTo(198,170),n.lineTo(238,230),n.fill(),i(2,"#9fd8ff"),n.fillStyle="#ff9a3c",n.beginPath(),n.arc(320,140,40,0,7),n.fill(),n.beginPath(),n.moveTo(286,115),n.lineTo(294,80),n.lineTo(314,105),n.fill(),n.beginPath(),n.moveTo(354,115),n.lineTo(346,80),n.lineTo(326,105),n.fill(),n.fillStyle="#231d38",n.beginPath(),n.arc(306,135,5,0,7),n.arc(334,135,5,0,7),n.fill(),n.strokeStyle="#231d38",n.lineWidth=3,n.beginPath(),n.arc(320,150,12,.2,Math.PI-.2),n.stroke(),i(3,"#2f6fd8"),n.strokeStyle="#d8ecff",n.lineWidth=3,n.strokeRect(406,30,84,70),n.strokeRect(406,110,40,60),n.strokeRect(450,110,40,60),n.beginPath(),n.moveTo(406,200),n.lineTo(490,200),n.stroke(),n.fillStyle="#ffd23f",n.beginPath(),n.arc(448,65,9,0,7),n.fill(),n.font="bold 18px sans-serif",n.fillStyle="#d8ecff",n.fillText("X",442,232)}var Ml=class{constructor(){this.ctx=null,this.volume=.7,this.hostMuted=!1}unlock(){if(!this.ctx){let e=window.AudioContext||window.webkitAudioContext;if(!e)return;this.ctx=new e,this.master=this.ctx.createGain(),this.master.connect(this.ctx.destination),this.applyVolume();let t=this.ctx.sampleRate*.5;this.noise=this.ctx.createBuffer(1,t,this.ctx.sampleRate);let i=this.noise.getChannelData(0),s=12345;for(let r=0;r<t;r++)s=s*1103515245+12345&2147483647,i[r]=s/1073741823-1}this.ctx.state==="suspended"&&this.ctx.resume()}setVolume(e){this.volume=e,this.applyVolume()}setHostMuted(e){this.hostMuted=e,this.applyVolume()}applyVolume(){this.master&&(this.master.gain.value=this.hostMuted?0:this.volume*.5)}tone(e,t,{type:i="sine",gain:s=.3,slide:r=0,delay:a=0}={}){if(!this.ctx||this.ctx.state!=="running")return;let o=this.ctx.currentTime+a,l=this.ctx.createOscillator(),c=this.ctx.createGain();l.type=i,l.frequency.setValueAtTime(e,o),r&&l.frequency.exponentialRampToValueAtTime(Math.max(20,e*r),o+t),c.gain.setValueAtTime(1e-4,o),c.gain.exponentialRampToValueAtTime(s,o+.01),c.gain.exponentialRampToValueAtTime(1e-4,o+t),l.connect(c).connect(this.master),l.start(o),l.stop(o+t+.02)}hiss(e,{freq:t=1200,q:i=1,gain:s=.2,slide:r=1,delay:a=0}={}){if(!this.ctx||this.ctx.state!=="running")return;let o=this.ctx.currentTime+a,l=this.ctx.createBufferSource();l.buffer=this.noise;let c=this.ctx.createBiquadFilter();c.type="bandpass",c.Q.value=i,c.frequency.setValueAtTime(t,o),r!==1&&c.frequency.exponentialRampToValueAtTime(t*r,o+e);let h=this.ctx.createGain();h.gain.setValueAtTime(1e-4,o),h.gain.exponentialRampToValueAtTime(s,o+.02),h.gain.exponentialRampToValueAtTime(1e-4,o+e),l.connect(c).connect(h).connect(this.master),l.start(o),l.stop(o+e+.02)}play(e){switch(e){case"click":this.tone(660,.06,{type:"triangle",gain:.12});break;case"step":this.hiss(.05,{freq:900,gain:.03});break;case"task":[660,880,1320].forEach((t,i)=>this.tone(t,.16,{type:"triangle",gain:.18,delay:i*.07}));break;case"botTask":this.tone(990,.08,{type:"sine",gain:.05});break;case"fail":this.tone(300,.22,{type:"square",gain:.08,slide:.6});break;case"good":this.tone(880,.08,{type:"triangle",gain:.12});break;case"alarm":for(let t=0;t<3;t++)this.tone(880,.14,{type:"square",gain:.1,delay:t*.3}),this.tone(660,.14,{type:"square",gain:.1,delay:t*.3+.15});break;case"fixed":[523,659,784,1046].forEach((t,i)=>this.tone(t,.14,{type:"triangle",gain:.15,delay:i*.06}));break;case"bubble":this.tone(300,.35,{type:"sine",gain:.22,slide:2.2}),this.hiss(.25,{freq:2500,gain:.05,delay:.1});break;case"pop":this.tone(1200,.08,{type:"sine",gain:.22,slide:.4}),this.hiss(.08,{freq:4e3,gain:.08});break;case"swipe":this.hiss(.3,{freq:3e3,slide:.3,gain:.1}),this.tone(700,.25,{type:"triangle",gain:.08,slide:.5});break;case"spotted":this.tone(1400,.1,{type:"square",gain:.1}),this.tone(1400,.1,{type:"square",gain:.1,delay:.14});break;case"caught":this.tone(500,.4,{type:"sawtooth",gain:.07,slide:.4});break;case"bell":[0,.35].forEach(t=>{this.tone(1046,.9,{type:"sine",gain:.22,delay:t}),this.tone(1568,.6,{type:"sine",gain:.08,delay:t})});break;case"vote":this.tone(520,.08,{type:"square",gain:.08});break;case"reveal":this.tone(220,.5,{type:"sawtooth",gain:.06,slide:2}),this.hiss(.6,{freq:600,slide:4,gain:.08});break;case"win":[523,659,784,1046,784,1046,1318].forEach((t,i)=>this.tone(t,.2,{type:"triangle",gain:.16,delay:i*.11}));break;case"lose":[392,349,311,262].forEach((t,i)=>this.tone(t,.3,{type:"triangle",gain:.14,delay:i*.18}));break;case"escape":[784,988,1175,1568].forEach((t,i)=>this.tone(t,.22,{type:"square",gain:.08,delay:i*.09}));break;case"levelup":[523,784,1046,1318,1568].forEach((t,i)=>this.tone(t,.25,{type:"triangle",gain:.17,delay:i*.09}));break;case"van":this.hiss(1.4,{freq:200,q:.7,gain:.18,slide:2}),this.tone(80,1.2,{type:"sawtooth",gain:.05,slide:1.8});break;default:break}}};var da=[{id:"red",hex:"#ff4b5c",name:"Red"},{id:"blue",hex:"#3d8bff",name:"Blue"},{id:"yellow",hex:"#ffd23f",name:"Yellow"},{id:"green",hex:"#3cd070",name:"Green"}];function nf(n,{sound:e,reduced:t=!1}={}){let i={title:n.name||"Task",game:n.game||"dial"},s=document.getElementById("mg");s.innerHTML="",s.hidden=!1;let r=dt("div","mg-card"),a=dt("div","mg-head"),o=dt("h2","",i.title);o.id="mg-title";let l=dt("button","mg-x","\u2715");l.type="button",l.setAttribute("aria-label","Close task"),a.append(o,l);let c=dt("p","mg-help"),h=dt("div","mg-body");return r.append(a,c,h),r.setAttribute("role","dialog"),r.setAttribute("aria-labelledby","mg-title"),s.append(r),new Promise(u=>{let p=!1,f=[],x=d=>{if(!p){p=!0;for(let y of f)y();d?(r.classList.add("mg-win"),e&&e.play("task"),setTimeout(()=>{s.hidden=!0,s.innerHTML="",u(!0)},t?250:650)):(s.hidden=!0,s.innerHTML="",u(!1))}},g=d=>{d.code==="Escape"&&(d.preventDefault(),d.stopImmediatePropagation(),x(!1))};window.addEventListener("keydown",g,!0),f.push(()=>window.removeEventListener("keydown",g,!0)),l.onclick=()=>x(!1);let m={body:h,help:c,sound:e,reduced:t,finish:x,cleanups:f,card:r};({dial:Mv,claw:Sv,wires:wv,simon:Tv})[i.game](m),setTimeout(()=>{let d=h.querySelector("button");d&&d.focus()},30)})}function dt(n,e,t){let i=document.createElement(n);return e&&(i.className=e),t!==void 0&&(i.textContent=t),i}function Sl(n,e){let t=i=>{e(i)&&(i.preventDefault(),i.stopPropagation())};window.addEventListener("keydown",t,!0),n.cleanups.push(()=>window.removeEventListener("keydown",t,!0))}function sf(n,e){let t=performance.now(),i=0,s=!0,r=a=>{s&&(e(Math.min(.05,(a-t)/1e3)),t=a,i=requestAnimationFrame(r))};i=requestAnimationFrame(r),n.cleanups.push(()=>{s=!1,cancelAnimationFrame(i)})}function hh(n){let e=dt("div","mg-pips");for(let t=0;t<n;t++)e.append(dt("span"));return{node:e,set(t){[...e.children].forEach((i,s)=>i.classList.toggle("on",s<t))}}}function Mv(n){n.help.textContent="Stop the needle in the green zone. 3 clicks to open it!";let e=dt("div","dial"),t=dt("div","dial-zone"),i=dt("div","dial-needle"),s=dt("div","dial-hub");e.append(t,i,s);let r=hh(3),a=dt("button","mg-big","STOP!");a.type="button",n.body.append(e,r.node,a);let o=0,l=0,c=150,h=0,u=70,p=0,f=()=>{h=40+Math.random()*280,t.style.background=`conic-gradient(from ${h-u/2}deg, #3cd070 0deg ${u}deg, transparent ${u}deg 360deg)`};f(),sf(n,g=>{if(p>0){p-=g;return}o=(o+c*g)%360,i.style.transform=`rotate(${o}deg)`});let x=()=>{if(p>0)return;if(Math.abs((o-h+540)%360-180)<=u/2+4){if(l++,r.set(l),n.sound&&n.sound.play("good"),e.classList.remove("shake"),l>=3){n.finish(!0);return}c+=45,u=Math.max(48,u-8),f(),p=.25}else n.sound&&n.sound.play("fail"),e.classList.remove("shake"),e.offsetWidth,e.classList.add("shake"),p=.35};a.onclick=x,Sl(n,g=>g.code==="Space"||g.code==="Enter"?(g.repeat||x(),!0):!1)}function Sv(n){n.help.textContent="Press GRAB when the claw is right above the sparkly prize. Get 2!";let e=dt("div","claw"),t=dt("div","claw-rail"),i=dt("div","claw-arm"),s=dt("div","claw-hook");i.append(s);let r=dt("div","claw-slots"),a=[];for(let d=0;d<5;d++){let y=dt("div","claw-item");r.append(y),a.push(y)}e.append(t,i,r);let o=hh(2),l=dt("button","mg-big","GRAB!");l.type="button",n.body.append(e,o.node,l);let c=0,h=1,u=.55,p=0,f=0,x=0,g=()=>{let d;do d=Math.floor(Math.random()*5);while(d===p&&f);p=d,a.forEach((y,_)=>{y.className="claw-item"+(_===p?" prize":"")})};g(),sf(n,d=>{if(x>0){x-=d;let y=x>.35?(.7-x)/.35:x/.35;s.style.height=20+Math.max(0,y)*110+"px";return}c+=h*u*d,c>1?(c=1,h=-1):c<0&&(c=0,h=1),i.style.left=6+c*76+"%"});let m=()=>{if(x>0)return;x=.7;let d=Math.round(c*4),y=Math.abs(c*4-p)<.42;setTimeout(()=>{if(y&&d===p){if(f++,o.set(f),n.sound&&n.sound.play("good"),a[p].classList.add("got"),f>=2){n.finish(!0);return}u+=.2,setTimeout(g,250)}else n.sound&&n.sound.play("fail")},350)};l.onclick=m,Sl(n,d=>d.code==="Space"||d.code==="Enter"?(d.repeat||m(),!0):!1)}function wv(n){n.help.textContent="Tap a wire on the left, then the plug with the same colour on the right.";let e=dt("div","wires"),t=dt("div","wires-col"),i=dt("div","wires-col"),s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("class","wires-svg"),s.setAttribute("viewBox","0 0 100 100"),s.setAttribute("preserveAspectRatio","none"),e.append(t,s,i),n.body.append(e);let r=da.slice().sort(()=>Math.random()-.5),a=[],o=[],l=-1,c=0;da.forEach((p,f)=>{let x=dt("button","wire-end",String(f+1));x.type="button",x.style.setProperty("--c",p.hex),x.setAttribute("aria-label",`${p.name} wire (${f+1})`),x.onclick=()=>h(f),t.append(x),a.push(x)}),r.forEach((p,f)=>{let x=dt("button","wire-end plug","ABCD"[f]);x.type="button",x.style.setProperty("--c",p.hex),x.setAttribute("aria-label",`${p.name} plug (${"ABCD"[f]})`),x.onclick=()=>u(f),i.append(x),o.push(x)});let h=p=>{a[p].classList.contains("done")||(l=p,a.forEach((f,x)=>f.classList.toggle("sel",x===p)),n.sound&&n.sound.play("click"))},u=p=>{if(!(l<0||o[p].classList.contains("done")))if(r[p]===da[l]){let f=(l+.5)*25,x=(p+.5)*25,g=document.createElementNS("http://www.w3.org/2000/svg","path");if(g.setAttribute("d",`M0 ${f} C 50 ${f}, 50 ${x}, 100 ${x}`),g.setAttribute("stroke",da[l].hex),g.setAttribute("stroke-width","6"),g.setAttribute("fill","none"),g.setAttribute("vector-effect","non-scaling-stroke"),s.append(g),a[l].classList.add("done"),a[l].classList.remove("sel"),o[p].classList.add("done"),a[l].disabled=!0,o[p].disabled=!0,l=-1,c++,n.sound&&n.sound.play("good"),c>=4)n.finish(!0);else{let m=a.find(d=>!d.disabled);m&&m.focus()}}else n.sound&&n.sound.play("fail"),o[p].classList.remove("shake"),o[p].offsetWidth,o[p].classList.add("shake")};Sl(n,p=>{let f="1234".indexOf(p.key);if(f>=0)return h(f),!0;let x="abcd".indexOf(p.key.toLowerCase());return x>=0&&p.key.length===1?(u(x),!0):!1})}function Tv(n){n.help.textContent="Watch the lights, then press them in the same order.";let e=dt("div","simon"),t=da.map((g,m)=>{let d=dt("button","pad",String(m+1));return d.type="button",d.style.setProperty("--c",g.hex),d.setAttribute("aria-label",`${g.name} pad (${m+1})`),d.onclick=()=>x(m),e.append(d),d}),i=dt("p","mg-status","Watch...");i.setAttribute("aria-live","polite");let s=hh(2);n.body.append(e,i,s.node);let r=[523,659,784,988],a=[],o=0,l=0,c=!0,h=[];n.cleanups.push(()=>h.forEach(clearTimeout));let u=(g,m)=>{t[g].classList.add("lit"),n.sound&&n.sound.tone(r[g],.22,{type:"triangle",gain:.15}),h.push(setTimeout(()=>t[g].classList.remove("lit"),m))},p=()=>{c=!0,o=0,i.textContent="Watch...";let g=n.reduced?700:560;a.forEach((m,d)=>h.push(setTimeout(()=>u(m,g*.6),800+d*g))),h.push(setTimeout(()=>{c=!1,i.textContent="Your turn!"},800+a.length*g))},f=g=>{a=[];for(let m=0;m<g;m++)a.push(Math.floor(Math.random()*4));p()},x=g=>{if(!c)if(u(g,180),a[o]===g){if(o++,o>=a.length){if(l++,s.set(l),l>=2){n.finish(!0);return}c=!0,i.textContent="Nice! One more...",h.push(setTimeout(()=>f(4),700))}}else n.sound&&n.sound.play("fail"),i.textContent="Oops! Watch again.",c=!0,h.push(setTimeout(p,800))};Sl(n,g=>{let m="1234".indexOf(g.key);return m>=0?(g.repeat||x(m),!0):!1}),f(3)}var Li={task:10,fix:15,report:5,catchMole:60,escape:50,win:40,play:15,noWrongVote:20};function rf(n){return 80+(n-1)*40}function js(n){let e=1,t=rf(1),i=n;for(;i>=t&&e<30;)i-=t,e++,t=rf(e);return{level:e,into:i,need:t}}var Tl=[{level:1,colors:["red","blue","green","yellow"],hats:["beanie","cap"]},{level:2,colors:["pink"],hats:["cat"]},{level:3,colors:["orange"],hats:["headphones"]},{level:4,colors:["purple"],hats:[]},{level:5,colors:[],hats:["tophat"]},{level:6,colors:["cyan"],hats:[]},{level:7,colors:[],hats:["propeller"]}],af=[{level:1,name:"Rookie"},{level:3,name:"Sneaky"},{level:5,name:"Detective"},{level:7,name:"Mastermind"},{level:10,name:"Legend"}];function uh(n){let e=af[0].name;for(let t of af)n>=t.level&&(e=t.name);return e}function dh(n){let e=[],t=[];for(let i of Tl)n>=i.level&&(e.push(...i.colors),t.push(...i.hats));return{colors:e,hats:t}}function Qs(n,e){for(let t of Tl)if(t[n].includes(e))return t.level;return 99}function of(n){let e=n.result,t=[];return t.push(["Played a heist",Li.play]),n.stats.tasks&&t.push([`${n.stats.tasks} task${n.stats.tasks>1?"s":""}`,n.stats.tasks*Li.task]),n.playerFixes&&t.push([`Fixed the alarm${n.playerFixes>1?" x"+n.playerFixes:""}`,n.playerFixes*Li.fix]),n.playerReports&&t.push(["Reported a bubble",n.playerReports*Li.report]),e&&e.crewWins&&(e.kind==="caught"&&t.push(["Caught the Mole",Li.catchMole]),e.kind==="escaped"&&t.push(["Got away in the van",Li.escape]),t.push(["Crew wins",Li.win]),n.stats.wrongVotes||t.push(["No wrong votes",Li.noWrongVote])),{lines:t,total:t.reduce((i,s)=>i+s[1],0)}}var lf="capercrew.save.v1",fa={v:1,xp:0,wins:0,plays:0,molesCaught:0,escapes:0,color:"orange",hat:"beanie",skin:null,seenIntro:!1,settings:{volume:.7,gfx:"auto",reduced:null,fps:!1,difficulty:"easy"}};function cf(n=hf()){try{let e=n&&n.getItem(lf);if(!e)return wl(fa);let t=JSON.parse(e);if(!t||typeof t!="object"||typeof t.xp!="number")return wl(fa);let i={...wl(fa),...t,settings:{...fa.settings,...t.settings||{}}};return i.xp=Math.max(0,Math.min(1e7,Math.floor(i.xp))),i}catch{return wl(fa)}}function Jn(n,e=hf()){try{return e&&e.setItem(lf,JSON.stringify(n)),!0}catch{return!1}}function wl(n){return JSON.parse(JSON.stringify(n))}function hf(){try{return window.localStorage}catch{return null}}var te=n=>document.getElementById(n),Ye=new Ml,De=cf(),uf=window.matchMedia?window.matchMedia("(prefers-reduced-motion: reduce)"):null,er=()=>De.settings.reduced??(uf?uf.matches:!1);dh(js(De.xp).level).colors.includes(De.color)||(De.color="red");var ee={mode:"loading",h:null,paused:!1,hostPaused:!1,cut:null,meeting:null,over:null,busy:!1},Il=!1,Ev=(async()=>{try{await Promise.race([ki.init({manifest:Wl}),new Promise((n,e)=>setTimeout(()=>e(new Error("timeout")),5e3))]),Il=!0,ki.onPause(n=>{ee.hostPaused=n,n&&ee.mode==="play"&&tr()}),ki.audio.onHostMute(n=>Ye.setHostMuted(n))}catch(n){console.info("[caper-crew] OpenGame services unavailable:",n&&n.message)}})();function Ll(n,e){if(Il)try{ki.track(n,e)}catch{}}async function pa(n){if(Il)try{let e=await ki.achievements.unlock(n);e.ok&&e.value.firstUnlock&&Jt("Achievement: "+Wl.achievements.find(t=>t.id===n)?.title,"gold")}catch{}}var ae;try{ae=new bl(te("game"))}catch(n){throw document.body.innerHTML='<div style="font:20px sans-serif;padding:40px;text-align:center">Caper Crew needs 3D graphics (WebGL), and this browser or device has them turned off.<br>Try a newer browser, or turn on hardware acceleration.</div>',n}ae.reducedMotion=er();var Cv=["loading","title","play","style","howto","settings","pause","over"],Di="title";function Sn(n){for(let e of Cv)te(e).hidden=e!==n;te("overlay").classList.toggle("hidden",!n),te("overlay").classList.toggle("dim",!!n&&ee.mode!=="title"&&ee.mode!=="loading"),n&&setTimeout(()=>{let e=te(n).querySelector("button, select, input");e&&e.focus({preventScroll:!0})},20)}var El=0;function Jt(n,e="",t=2.6){let i=te("toast");i.textContent=n,i.className="show "+e,El=t}function Cl(n=.6){er()&&(n*=.35);let e=te("flash");e.style.transition="none",e.style.opacity=n,requestAnimationFrame(()=>{e.style.transition="opacity 0.45s",e.style.opacity=0})}var gh=n=>"#"+ee.h.chars[n].color.toString(16).padStart(6,"0"),yh=n=>n===0?"You":ee.h.chars[n].name;function xf(){let n=js(De.xp);te("profile").innerHTML=`<span class="lv">Level ${n.level} \xB7 ${uh(n.level)}</span>
    <div class="xpbar"><i style="width:${Math.round(n.into/n.need*100)}%"></i></div>
    <span class="muted small">${n.into} / ${n.need} XP to level ${n.level+1} \xB7 ${De.wins} win${De.wins===1?"":"s"}</span>`}function mh(){let n=js(De.xp).level,e=dh(n),t=te("sw-colors");t.innerHTML="";for(let s of fs){let r=document.createElement("button");r.type="button";let a=e.colors.includes(s.id);r.className="sw"+(a?"":" locked")+(De.color===s.id?" sel":""),r.style.setProperty("--c","#"+s.hex.toString(16).padStart(6,"0")),r.setAttribute("aria-label",`${s.name}${a?"":", unlocks at level "+Qs("colors",s.id)}`),r.setAttribute("aria-pressed",De.color===s.id),a||(r.innerHTML=`<span class="lock">Lv ${Qs("colors",s.id)}</span>`),r.onclick=()=>{if(!a){Jt(`Reach level ${Qs("colors",s.id)} to unlock ${s.name}.`);return}De.color=s.id,Jn(De),Ye.play("click"),mh()},t.append(r)}let i=te("sw-hats");i.innerHTML="";for(let s of Jl){let r=document.createElement("button");r.type="button";let a=e.hats.includes(s);r.className="sw hat"+(a?"":" locked")+(De.hat===s?" sel":""),r.textContent=Ma[s],r.setAttribute("aria-pressed",De.hat===s),a||(r.innerHTML+=`<span class="lock">Lv ${Qs("hats",s)}</span>`),r.onclick=()=>{if(!a){Jt(`Reach level ${Qs("hats",s)} to unlock the ${Ma[s]}.`);return}De.hat=s,Jn(De),Ye.play("click"),mh()},i.append(r)}}function vh(){ee.mode="title",ee.h=null,ae.cut=null,ae.camMode="orbit",ae.setCrew([]),ae.setGuards([]),document.body.classList.remove("cinema"),te("hud").classList.add("hidden"),te("meeting").hidden=!0,xf(),Sn("title")}function gf(n){De.settings.difficulty=n,Jn(De);let e=new URLSearchParams(location.search).get("seed"),t=new dr({difficulty:n,color:De.color,hat:De.hat,seed:e&&/^\d{1,9}$/.test(e)?+e:void 0});t.playerFixes=0,t.playerReports=0,ee.h=t,ae.setCrew(t.chars),ae.setGuards(t.guards),ae.yaw=t.player.heading+Math.PI,te("meeting").hidden=!0,Rv(),Ll("heist_start",{difficulty:n}),Pv(!De.seenIntro)}function Rv(){let n=te("task-list");n.innerHTML="";for(let e of ee.h.playerTasks){let t=Tn.find(s=>s.id===e.id),i=document.createElement("li");i.dataset.id=e.id,i.innerHTML=`<span>${t.name} <small>\xB7 ${An(jn(t.x,t.z))}</small></span>`,n.append(i)}}function yf(n,e){ee.mode="cut",ee.cut={shots:n,i:-1,t:0,done:e},document.body.classList.add("cinema"),te("hud").classList.add("hidden"),te("skip").hidden=!1,Sn(null),vf()}function vf(){let n=ee.cut;if(n.i++,n.t=0,n.i>=n.shots.length){Dl();return}let e=n.shots[n.i];ae.cut={pos:e.pos.clone?e.pos:xh(e.pos),look:xh(e.look),fov:e.fov||50,rate:e.rate||2.4},e.snap&&(ae.camSnap=!0),e.on&&e.on();let t=te("caption");t.textContent=e.text||"",t.classList.toggle("show",!!e.text)}function Dl(){let n=ee.cut;n&&(ee.cut=null,ae.cut=null,te("caption").classList.remove("show"),te("skip").hidden=!0,document.body.classList.remove("cinema"),n.done&&n.done())}function xh(n){return{x:n[0],y:n[1],z:n[2],clone(){return this}}}function _h(n){let e=new ae.camPos.constructor;return e.set(n.x,n.y,n.z),e}function Pv(n){let t=ee.h.player,i=[t.x+Math.sin(ae.yaw)*7,4.6,t.z+Math.cos(ae.yaw)*7],s=n?[{pos:[26,34,66],look:[26,0,20],text:"Tonight: the Sunny Hills Museum. Closed for the night...",dur:3.4,snap:!0,rate:1},{pos:[4,4.5,3.5],look:[9,1.6,8],text:"...and full of shiny loot. Like the Starlight Gem!",dur:3.2,snap:!0,rate:1.2},{pos:[26,7,19],look:[26,1,26],text:"Do tasks to fill the Heist Meter, then get to the van.",dur:3.2,snap:!0,rate:1.4},{pos:[12,5,12.8],look:[24,1,16.5],text:"Robot guards patrol the halls. Stay out of their light!",dur:3.2,snap:!0},{pos:[nt.x,4.5,nt.z+6],look:[nt.x,1.2,nt.z],text:"But one of your crew is secretly THE MOLE...",dur:3.4,snap:!0,rate:1.6},{pos:i,look:[t.x,1.3,t.z],text:"Find the Mole. Or finish the job. Go, crew!",dur:2.4,rate:2.5}]:[{pos:[nt.x,9,nt.z+10],look:[nt.x,1,nt.z],text:"One of the crew is the Mole. Watch closely!",dur:2.6,snap:!0,rate:1.5},{pos:i,look:[t.x,1.3,t.z],text:"",dur:.9,rate:3}];s.forEach(r=>{r.pos=_h({x:r.pos[0],y:r.pos[1],z:r.pos[2]})}),yf(s,()=>{De.seenIntro=!0,Jn(De),Iv()})}function Iv(){ee.mode="play",ae.camMode="chase",te("hud").classList.remove("hidden"),Sn(null),as=null,Jt("Find your tasks! Look for the yellow !","gold",3)}function Lv(){let n=ee.h,e=n.meeting;ee.mode="meeting",Ye.play("bell");let t=0;for(let i of n.chars){if(i.status==="home"||i.status==="bubbled"&&!i.isPlayer)continue;let s=Oi[t++%Oi.length];i.x=s.x,i.z=s.z,i.moving=!1,i.working=!1,i.heading=Math.atan2(nt.x-s.x,nt.z-s.z)}ae.camMode="meeting",ae.camSnap=!0,Cl(.5),te("hud").classList.add("hidden"),te("meeting").hidden=!1,te("m-title").textContent=e.reason==="body"?"Bubble found! Huddle!":"Huddle Bell!",te("m-chat").innerHTML="",te("m-vote").hidden=!0,te("m-result").hidden=!0,te("m-next").hidden=!1,te("m-next").textContent="Next",ee.meeting={lines:e.lines.slice(),shown:0,t:.4,stage:"talk",choice:null},te("m-next").focus()}function _f(n){let e=ee.h,t=document.createElement("div");if(t.className="line"+(n.who<0?" sys":"")+(/Wait!|saw|clean/.test(n.text)?" clue":""),n.who>=0){t.style.setProperty("--c",gh(n.who)),t.innerHTML=`<span class="dot"></span><span><span class="who">${yh(n.who)}:</span> <span class="txt"></span></span>`,t.querySelector(".txt").textContent=n.text;let s=ae.chars[n.who];s&&(s.wave=1.2)}else t.innerHTML='<span class="txt"></span>',t.querySelector(".txt").textContent=n.text;te("m-chat").append(t);let i=te("m-chat").parentNode;i.scrollTop=i.scrollHeight,Ye.play("click")}function Dv(n){let e=ee.meeting;!e||e.stage!=="talk"||(e.t-=n,e.t<=0&&e.shown<e.lines.length&&(_f(e.lines[e.shown++]),e.t=er()?.6:1.1,e.shown>=e.lines.length&&(te("m-next").textContent="Vote")))}function bf(){let n=ee.meeting;if(n)if(Ye.unlock(),n.stage==="talk"){if(n.shown<n.lines.length){for(;n.shown<n.lines.length;)_f(n.lines[n.shown++]);te("m-next").textContent="Vote";return}Uv()}else n.stage==="result"&&Nv()}function Uv(){let n=ee.h,e=ee.meeting;e.stage="vote",te("m-next").hidden=!0,te("m-vote").hidden=!1;let t=te("m-choices");t.innerHTML="";for(let s of n.chars){if(s.isPlayer||s.status!=="active")continue;let r=document.createElement("button");r.type="button",r.className="vote",r.style.setProperty("--c",gh(s.id));let a=n.meeting.claims[s.id];r.innerHTML=`<span class="dot"></span><span>${s.name}<small>${a===void 0||a===-3?"said nothing":"said: "+An(a)}</small></span>`,r.onclick=()=>df(s.id),t.append(r)}te("m-skip").onclick=()=>df(-1);let i=t.querySelector("button");i&&i.focus()}function df(n){let e=ee.h,t=ee.meeting;if(t.stage!=="vote")return;Ye.play("vote");let i=e.vote(n);t.stage="result",t.result=i,te("m-vote").hidden=!0;let s=te("m-result");s.hidden=!1;let r=[];i.votes.forEach((o,l)=>{o&&r.push(`${yh(l)}: ${o}`)}),i.skip&&r.push(`Skipped: ${i.skip}`);let a;if(i.ejected<0?a="No one got enough votes. The heist goes on!":i.wasMole?a=`${e.chars[i.ejected].name} WAS the Mole!`:a=`${e.chars[i.ejected].name} was NOT the Mole... uh oh.`,s.innerHTML='<div></div><div class="tally"></div>',s.firstChild.textContent=a,s.lastChild.textContent="Votes: "+r.join(" \xB7 "),te("m-next").hidden=!1,te("m-next").textContent=i.wasMole?"Reveal!":"Back to the heist",te("m-next").focus(),i.ejected>=0){let o=e.chars[i.ejected];ae.cut={pos:_h({x:o.x+Math.sin(o.heading)*4.2,y:2.4,z:o.z+Math.cos(o.heading)*4.2}),look:xh([o.x,1.4,o.z]),fov:45,rate:3},Ye.play(i.wasMole?"reveal":"fail"),i.wasMole&&ae.spark(o.x,2,o.z,16765503,40,4,1.2),Ll("vote",{ejected:i.ejected>=0,wasMole:i.wasMole})}}function Nv(){let n=ee.h;if(te("meeting").hidden=!0,ae.cut=null,ee.meeting=null,n.endMeeting(),n.phase==="over"){bh();return}ee.mode="play",ae.camMode="chase",ae.yaw=n.player.heading+Math.PI,ae.camSnap=!0,te("hud").classList.remove("hidden")}function Fv(n){let e=ee.h;ee.mode="ending";let t=e.mole;t.status==="home"&&(t.status="active",t.x=nt.x,t.z=nt.z+1.5,t.heading=0);let i=[];n.crewWins&&n.kind==="escaped"&&(i.push({pos:[Et.x+7,3.2,Et.z-3],look:[Et.x-2,1.2,Et.z],text:"Everyone into the van!",dur:2.2,snap:!0,on:()=>Ye.play("van")}),i.push({pos:[Et.x+9,5,Et.z+6],look:[Et.x-10,1,Et.z],text:"The crew got away with the loot!",dur:2.6,on:()=>{ee.vanDrive=0}})),i.push({pos:[t.x+Math.sin(t.heading)*3.6,2.2,t.z+Math.cos(t.heading)*3.6],look:[t.x,1.5,t.z],snap:!0,rate:2,text:n.kind==="caught"?`Busted! ${t.name} was the Mole all along.`:`The Mole was... ${t.name}!`,dur:3,on:()=>{let s=ae.chars[t.id];s&&(s.group.visible=!0,s.wave=3),ae.spark(t.x,2.2,t.z,16736168,36,3.5,1.2),Ye.play("reveal")}}),yf(i.map(s=>({...s,pos:_h({x:s.pos[0],y:s.pos[1],z:s.pos[2]})})),()=>kv(n))}function kv(n){let e=ee.h;ee.mode="over",ee.vanDrive=void 0,ae.van.position.copy(ae.vanHome);let t=js(De.xp).level,{lines:i,total:s}=of(e);De.xp+=s,De.plays++,n.crewWins&&De.wins++,n.kind==="caught"&&De.molesCaught++,n.kind==="escaped"&&De.escapes++,Jn(De);let r=js(De.xp);Ye.play(n.crewWins?"win":"lose");let a={caught:["Mole caught!","You voted out the Mole. Great detective work!"],escaped:["Clean getaway!","The meter was full and the crew made it to the van."],alarm:["The alarm won...","Nobody fixed the alarm in time. Next time, run to the Security panel!"],outnumbered:["The Mole wins...","Too many crewmates got bubbled or sent home."]},[o,l]=a[n.kind]||["Heist over",""];te("over-title").textContent=o,te("over-text").textContent=`${l} The Mole was ${e.mole.name}.`;let c=te("over-xp");c.innerHTML="";for(let[u,p]of i){let f=document.createElement("li");f.innerHTML=`<span></span><b>+${p} XP</b>`,f.firstChild.textContent=u,c.append(f)}let h=te("over-level");if(h.innerHTML=`<div class="muted">Level ${r.level} \xB7 ${r.into} / ${r.need} XP</div><div class="xpbar"><i style="width:${Math.round(r.into/r.need*100)}%"></i></div>`,r.level>t){let u=[];for(let f of Tl)f.level>t&&f.level<=r.level&&u.push(...f.colors.map(x=>fs.find(g=>g.id===x).name+" suit"),...f.hats.map(x=>Ma[x]));let p=document.createElement("div");p.className="lvup",p.textContent=`LEVEL UP! You're level ${r.level}: ${uh(r.level)}.`+(u.length?` Unlocked: ${u.join(", ")}.`:""),h.append(p),setTimeout(()=>Ye.play("levelup"),600),r.level>=5&&pa("level_five")}Sn("over"),pa("first_heist"),n.kind==="caught"&&pa("mole_catcher"),n.kind==="escaped"&&pa("getaway"),n.crewWins&&!e.stats.wrongVotes&&pa("sharp_eyes"),Ll("heist_end",{kind:n.kind,crewWins:n.crewWins,time:Math.round(n.time),tasks:e.stats.tasks})}function bh(){let n=ee.h;if(!n)return;let e=n.player;for(let t of n.takeEvents())switch(t.type){case"task":t.mine?(ae.spark(t.x,1.4,t.z,16765503,30,3.2,1.1),ae.addShake(.2),Ov()):Math.hypot(t.x-e.x,t.z-e.z)<14&&(ae.spark(t.x,1.4,t.z,10354538,10,2,.8),Ye.play("botTask"));break;case"allTasks":Jt("All your tasks are done! Help the crew, or hunt the Mole.","green",3.4);break;case"alarm":Ye.play("alarm"),Cl(.35),ae.addShake(.35),Jt(`ALARM in the ${An(t.room)}! Fix it at the Security panel!`,"red",3.6);break;case"fixed":Ye.play("fixed"),Jt(t.who===0?"You fixed the alarm. Hero!":`${yh(t.who)} fixed the alarm!`,"green");break;case"bubble":{let i=n.chars[t.who],s=Math.hypot(i.x-e.x,i.z-e.z)<14;Ye.play("bubble"),Jt(s?`Uh oh! ${i.name} got trapped in bubble gum!`:"Pop! Someone got trapped in bubble gum somewhere...","pink",3);break}case"playerBubbled":Ye.play("bubble"),ae.addShake(.4),Jt(`${n.chars[t.by].name} bubbled you! You'll pop free soon. Remember who did it!`,"pink",4);break;case"popped":Ye.play("pop"),Jt("Pop! You're free!","green",1.6);break;case"swipe":Ye.play("swipe"),Jt("Someone swiped loot from the van! Meter down.","red",3);break;case"spotted":Ye.play("spotted"),Jt("A guard spotted you! Run!","red",1.8);break;case"caught":Ye.play("caught"),Cl(.5),Jt("Caught! The guard sent you back to the Loading Dock.","red",2.8),ae.camSnap=!0;break;case"escape":Ye.play("escape"),Cl(.4),Jt("Heist Meter full! RUN TO THE VAN!","gold",4);break;case"meeting":Lv();break;case"over":Fv(t);break;default:break}}function Ov(){for(let n of ee.h.playerTasks){let e=te("task-list").querySelector(`[data-id="${n.id}"]`);e&&e.classList.toggle("done",n.done)}}var Ut=null;async function Mh(){let n=ee.h;if(!(ee.mode!=="play"||!n||ee.busy)&&(Ye.unlock(),Ut=n.nearby(),!!Ut)){if(Ut.kind==="task"){ee.busy=!0,ee.mode="minigame";let e=await nf(Ut.task,{sound:Ye,reduced:er()});if(ee.busy=!1,ee.mode!=="minigame")return;ee.mode="play",e&&n.completePlayerTask(Ut.task.id),te("game").focus&&te("game").blur()}else Ut.kind==="fix"?n.fixAlarm()&&n.playerFixes++:Ut.kind==="report"?(n.playerReports++,n.report(Ut.body)):Ut.kind==="bell"&&(n.ringBell()||Jt(n.escape?"No time for talk. Get to the van!":`The bell needs ${Math.ceil(n.bellCooldown)} more seconds.`));bh()}}function Bv(n){let e=ee.h;te("meter-fill").style.width=e.meter.toFixed(1)+"%",te("meter-fill").classList.toggle("full",e.meter>=100),te("meter-num").textContent=Math.floor(e.meter)+"%",te("alarm-box").hidden=!e.alarm.on,e.alarm.on&&(te("alarm-time").textContent=Math.ceil(e.alarm.left));let t=e.player,i="";t.status==="bubbled"?i=`Stuck in bubble gum! Popping in ${Math.ceil(e.playerBubbleT)}...`:e.escape&&(i="Run to the getaway van at the Loading Dock!"),te("status-box").hidden=!i,te("status-box").textContent=i,Ut=e.nearby();let s=te("action"),r={task:"Do task",fix:"Fix alarm",report:"Report",bell:"Ring bell"};s.hidden=!Ut,Ut&&(te("action-text").textContent=r[Ut.kind],s.className=Ut.kind==="report"?"report":Ut.kind==="fix"?"fix":Ut.kind==="bell"&&!Ut.ready?"off":""),fh-=n,fh<=0&&(fh=.1,zv())}var as=null,fh=0;function zv(){let n=te("minimap"),e=n.getContext("2d"),t=n.width,i=n.height,s=Math.min(t/52,i/40),r=(t-52*s)/2,a=(i-40*s)/2;if(!as){as=document.createElement("canvas"),as.width=t,as.height=i;let h=as.getContext("2d");h.fillStyle="#c9b8e8";for(let u=0;u<40;u++)for(let p=0;p<52;p++)gi[u*52+p]&&h.fillRect(r+p*s,a+u*s,s+.5,s+.5)}let o=ee.h;e.clearRect(0,0,t,i),e.drawImage(as,0,0);let l=(h,u,p,f,x)=>{e.beginPath(),e.arc(r+h*s,a+u*s,p,0,7),e.fillStyle=f,e.fill(),x&&(e.lineWidth=2,e.strokeStyle="#241a3e",e.stroke())};for(let h of o.playerTasks)if(!h.done){let u=Tn.find(p=>p.id===h.id);l(u.x,u.z,4,"#ffcf3a",!0)}l(nt.x,nt.z,3,"#ff8a2a"),o.alarm.on&&Math.sin(ae.time*10)>0&&l(mn.x,mn.z,6,"#ff4b5c",!0),o.escape&&l(Et.x,Et.z,6,"#2fbf62",!0);let c=o.player;e.save(),e.translate(r+c.x*s,a+c.z*s),e.rotate(-c.heading+Math.PI),e.beginPath(),e.moveTo(0,-7),e.lineTo(5,5),e.lineTo(-5,5),e.closePath(),e.fillStyle=gh(0),e.fill(),e.lineWidth=2,e.strokeStyle="#241a3e",e.stroke(),e.restore()}var tn=new Set,Ot={id:null,ox:0,oy:0,x:0,y:0},pi=null,Rl=!1;function Vv(){let n=0,e=0;(tn.has("KeyA")||tn.has("ArrowLeft"))&&(n-=1),(tn.has("KeyD")||tn.has("ArrowRight"))&&(n+=1),(tn.has("KeyW")||tn.has("ArrowUp"))&&(e+=1),(tn.has("KeyS")||tn.has("ArrowDown"))&&(e-=1),Ot.id!==null&&(n+=Ot.x,e-=Ot.y);let t=Mf();if(t){let r=t.axes[0]||0,a=t.axes[1]||0;Math.hypot(r,a)>.2&&(n+=r,e-=a)}let i=Math.hypot(n,e);i>1&&(n/=i,e/=i);let s=ae.yaw;return{mx:n*Math.cos(s)-e*Math.sin(s),mz:-n*Math.sin(s)-e*Math.cos(s)}}function Mf(){let n=navigator.getGamepads?navigator.getGamepads():[];for(let e of n)if(e&&e.connected)return e;return null}var ff=[];function Gv(n){let e=Mf();if(!e)return;let t=e.axes[2]||0;Math.abs(t)>.2&&ee.mode==="play"&&(ae.yaw-=t*n*2.6);let i=r=>e.buttons[r]&&e.buttons[r].pressed,s=r=>{let a=i(r),o=ff[r];return ff[r]=a,a&&!o};if(s(0))if(ee.mode==="play")Mh();else if(ee.mode==="meeting")bf();else if(ee.mode==="cut")Dl();else{let r=document.activeElement;r&&r.click&&r!==document.body&&r.click()}s(9)&&(ee.mode==="play"?tr():ee.mode==="paused"&&Pl()),s(1)&&ee.mode==="paused"&&Pl(),(s(12)||s(13))&&Hv(s(13)||i(13)?1:-1)}function Hv(n){let e=[...document.querySelectorAll("#overlay section:not([hidden]) button, #meeting:not([hidden]) button:not([hidden])")].filter(i=>i.offsetParent);if(!e.length)return;let t=e.indexOf(document.activeElement);e[(t+n+e.length)%e.length].focus()}window.addEventListener("keydown",n=>{if(Ye.unlock(),!te("mg").hidden)return;let e=n.code;if(ee.mode==="play"){if(["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","KeyQ","KeyE","Space"].includes(e)&&n.preventDefault(),(e==="KeyE"||e==="Space"||e==="Enter")&&!n.repeat){Mh();return}if(e==="Escape"||e==="KeyP"){tr();return}}else if(ee.mode==="paused"&&(e==="Escape"||e==="KeyP")){Pl();return}else if(ee.mode==="cut"&&(e==="Escape"||e==="Enter"||e==="Space")){n.preventDefault(),Dl();return}else if(ee.mode==="meeting"&&e==="Escape")return;tn.add(e)});window.addEventListener("keyup",n=>tn.delete(n.code));window.addEventListener("blur",()=>{tn.clear(),ee.mode==="play"&&tr()});document.addEventListener("visibilitychange",()=>{document.hidden&&ee.mode==="play"&&tr()});var Wv=te("game");function Sf(n){if(Ye.unlock(),n.pointerType==="touch"&&!Rl&&(Rl=!0,document.body.classList.add("touch")),ee.mode==="play"){if(n.pointerType==="touch"&&n.clientX<window.innerWidth*.5&&Ot.id===null){Ot.id=n.pointerId,Ot.ox=n.clientX,Ot.oy=n.clientY,Ot.x=Ot.y=0;let e=te("stick");e.style.display="block",e.style.left=n.clientX+"px",e.style.top=n.clientY+"px",e.style.setProperty("--sx","0px"),e.style.setProperty("--sy","0px");return}pi||(pi={id:n.pointerId,x:n.clientX})}}function Xv(n){if(n.pointerId===Ot.id){let e=n.clientX-Ot.ox,t=n.clientY-Ot.oy,i=50,s=Math.hypot(e,t),r=s>i?i/s:1;Ot.x=e*r/i,Ot.y=t*r/i;let a=te("stick");a.style.setProperty("--sx",e*r+"px"),a.style.setProperty("--sy",t*r+"px")}else pi&&n.pointerId===pi.id&&(ae.yaw-=(n.clientX-pi.x)*.006,pi.x=n.clientX)}function wf(n){n.pointerId===Ot.id&&(Ot.id=null,Ot.x=Ot.y=0,te("stick").style.display="none"),pi&&n.pointerId===pi.id&&(pi=null)}Wv.addEventListener("pointerdown",Sf);te("stick-zone").addEventListener("pointerdown",Sf);window.addEventListener("pointermove",Xv);window.addEventListener("pointerup",wf);window.addEventListener("pointercancel",wf);document.addEventListener("pointerdown",n=>{Ye.unlock(),n.pointerType==="touch"&&!Rl&&(Rl=!0,document.body.classList.add("touch"))},!0);te("action").addEventListener("click",()=>Mh());function tr(){ee.mode==="play"&&(ee.mode="paused",tn.clear(),Di="pause",Sn("pause"))}function Pl(){ee.mode==="paused"&&(ee.mode="play",Sn(null))}function Tf(n){Di=n,te("set-vol").value=De.settings.volume,te("set-gfx").value=De.settings.gfx,te("set-reduced").checked=er(),te("set-fps").checked=!!De.settings.fps,Sn("settings")}te("set-vol").oninput=n=>{De.settings.volume=+n.target.value,Ye.setVolume(De.settings.volume),Jn(De)};te("set-gfx").onchange=n=>{De.settings.gfx=n.target.value,Af(),Jn(De)};te("set-reduced").onchange=n=>{De.settings.reduced=n.target.checked,ae.reducedMotion=er(),Jn(De)};te("set-fps").onchange=n=>{De.settings.fps=n.target.checked,te("fps").hidden=!n.target.checked,Jn(De)};for(let n of document.querySelectorAll(".back"))n.onclick=()=>{Ye.play("click"),Sn(Di),Di==="title"&&xf()};te("btn-play").onclick=()=>{Ye.unlock(),Ye.play("click"),Di="title",Sn("play")};te("btn-style").onclick=()=>{Ye.play("click"),Di="title",mh(),Sn("style")};te("btn-howto").onclick=()=>{Ye.play("click"),Di="title",Sn("howto")};te("btn-settings").onclick=()=>{Ye.play("click"),Tf("title")};for(let n of document.querySelectorAll(".choice"))n.onclick=()=>{Ye.unlock(),Ye.play("click"),gf(n.dataset.diff)};te("btn-resume").onclick=Pl;te("btn-pause").onclick=()=>tr();te("btn-pause-howto").onclick=()=>{Di="pause",Sn("howto")};te("btn-pause-settings").onclick=()=>Tf("pause");te("btn-quit").onclick=()=>{Ll("heist_quit",{}),vh()};te("btn-again").onclick=()=>{Ye.play("click"),gf(De.settings.difficulty||"easy")};te("btn-menu").onclick=()=>vh();te("m-next").onclick=bf;te("skip").onclick=()=>Dl();var On={acc:0,n:0,good:0,worst:0};function Af(){let n=De.settings.gfx;n==="high"?(ae.renderScale=1,ae.setShadows(!0)):n==="low"?(ae.renderScale=.6,ae.setShadows(!1)):(ae.renderScale=1,ae.setShadows(!0)),ma()}function qv(n){if(On.acc+=n,On.n++,On.n<90)return;let e=On.acc/On.n;On.acc=0,On.n=0,!(De.settings.gfx!=="auto"||ee.mode!=="play")&&(e>21?(On.good=0,ae.renderScale>.62?(ae.renderScale=Math.max(.6,ae.renderScale-.15),ma()):ae.shadows&&ae.setShadows(!1)):e<12.5&&(On.good++,On.good>=4&&ae.renderScale<1&&(ae.renderScale=Math.min(1,ae.renderScale+.1),ma(),On.good=0)))}function ma(){ae.resize(window.innerWidth,window.innerHeight)}window.addEventListener("resize",ma);var pf=performance.now(),Al=0,ph=0,mf=!0,Bn={update:0,draw:0,n:0};function Ef(n){requestAnimationFrame(Ef);let e=(n-pf)/1e3;pf=n;let t=Math.min(.05,e),i=performance.now();Gv(t);let s=ee.h;if(El>0&&(El-=t,El<=0&&te("toast").classList.remove("show")),ee.mode==="play"&&s&&!ee.hostPaused){tn.has("KeyQ")&&(ae.yaw+=t*2.2),tn.has("KeyR")&&(ae.yaw-=t*2.2);let o=Vv(),l=t;for(;l>1e-6&&s.phase==="play";){let c=Math.min(.03333333333333333,l);s.update(c,o),l-=c}bh(),ee.mode==="play"&&Bv(t)}else ee.mode==="meeting"&&Dv(t);if(ee.mode==="cut"&&ee.cut){let o=ee.cut;o.t+=t;let l=o.shots[o.i];l&&o.t>=l.dur&&vf()}if(ee.vanDrive!==void 0){ee.vanDrive+=t;let o=Math.max(0,ee.vanDrive-.4);ae.van.position.x=ae.vanHome.x-o*o*5}let r=performance.now();ae.draw(s,t,{myTasks:s&&ee.mode!=="meeting"?s.playerTasks.filter(o=>!o.done).map(o=>Tn.find(l=>l.id===o.id)):[],nearBell:Ut&&Ut.kind==="bell",showYou:ee.mode==="meeting"||ee.mode==="cut",hideCrew:ee.vanDrive!==void 0&&ee.vanDrive>.3});let a=performance.now();Bn.update+=r-i,Bn.draw+=a-r,Bn.n++,qv(e*1e3),Al+=e,ph++,Al>=.5&&(te("fps").textContent=`${Math.round(ph/Al)} fps \xB7 ${ae.renderer.info.render.calls} draws \xB7 ${Math.round(ae.renderScale*100)}%`,Al=0,ph=0),mf&&(mf=!1,Ev.then(()=>{Il&&ki.ready()}))}window.__capercrew={get mode(){return ee.mode},get phase(){return ee.h?ee.h.phase:null},get meter(){return ee.h?ee.h.meter:0},get player(){let n=ee.h&&ee.h.player;return n?{x:n.x,z:n.z,status:n.status}:null},get near(){return ee.h?ee.h.nearby():null},get tasks(){return ee.h?ee.h.playerTasks.map(n=>({...n,...Tn.find(e=>e.id===n.id)})):[]},get yaw(){return ae.yaw},get result(){return ee.h?ee.h.result:null},get save(){return JSON.parse(JSON.stringify(De))},get draws(){return ae.renderer.info.render.calls},get triangles(){return ae.renderer.info.render.triangles},get programs(){return ae.renderer.info.programs?ae.renderer.info.programs.length:0},get quality(){return{scale:ae.renderScale,shadows:ae.shadows,pixelRatio:ae.renderer.getPixelRatio()}},cpu(){let n={updateMs:Bn.update/Math.max(1,Bn.n),drawMs:Bn.draw/Math.max(1,Bn.n),frames:Bn.n};return Bn.update=Bn.draw=Bn.n=0,n}};function $v(){te("fps").hidden=!De.settings.fps,Ye.setVolume(De.settings.volume),ma(),Af(),te("load-fill").style.width="60%";let n=new dr({seed:1,color:De.color,hat:De.hat});ae.setCrew(n.chars),ae.setGuards(n.guards),ae.camMode="chase",ae.draw(n,.016,{myTasks:Tn.slice(0,5)}),ae.setShadows(!1),ae.warm(),ae.setShadows(!0),ae.warm(),ae.camMode="orbit",ae.camSnap=!0,te("load-fill").style.width="100%",vh(),requestAnimationFrame(Ef)}$v();
/*! For license information please see game.js.LEGAL.txt */
