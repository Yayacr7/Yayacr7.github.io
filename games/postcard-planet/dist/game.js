var Rp=Object.defineProperty;var Ip=(n,e,t)=>e in n?Rp(n,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):n[e]=t;var _e=(n,e,t)=>Ip(n,typeof e!="symbol"?e+"":e,t);var Uu=0,Oc=1,Fu=2;var kc=1,go=2,Ai=3,Si=0,nn=1,Un=2,oi=0,ps=1,zc=2,Hc=3,Vc=4,Bu=5,Wi=100,Ou=101,ku=102,zu=103,Hu=104,Vu=200,Gu=201,Wu=202,Xu=203,OA=204,kA=205,qu=206,$u=207,Yu=208,ju=209,Zu=210,Ju=211,Ku=212,Qu=213,ed=214,xo=0,yo=1,vo=2,ms=3,_o=4,bo=5,Mo=6,wo=7,Gc=0,td=1,nd=2,Ci=0,id=1,sd=2,rd=3,ad=4,Ad=5,od=6,ld=7;var Wc=300,bs=301,Ms=302,So=303,To=304,Ia=306,zA=1e3,ei=1001,HA=1002,an=1003,cd=1004;var Da=1005;var wn=1006,Eo=1007;var ji=1008;var $n=1009,Xc=1010,qc=1011,xr=1012,Co=1013,Zi=1014,Yn=1015,ws=1016,Po=1017,Ro=1018,yr=1020,$c=35902,Yc=35899,jc=1021,Zc=1022,Fn=1023,nr=1026,vr=1027,Io=1028,Do=1029,Lo=1030,No=1031;var Uo=1033,La=33776,Na=33777,Ua=33778,Fa=33779,Fo=35840,Bo=35841,Oo=35842,ko=35843,zo=36196,Ho=37492,Vo=37496,Go=37808,Wo=37809,Xo=37810,qo=37811,$o=37812,Yo=37813,jo=37814,Zo=37815,Jo=37816,Ko=37817,Qo=37818,el=37819,tl=37820,nl=37821,il=36492,sl=36494,rl=36495,al=36283,Al=36284,ol=36285,ll=36286;var $r=2300,VA=2301,BA=2302,Sc=2400,Tc=2401,Ec=2402;var hd=3200,ud=3201;var Jc=0,dd=1,Pi="",en="srgb",gs="srgb-linear",Yr="linear",mt="srgb";var fs=7680;var Cc=519,fd=512,pd=513,md=514,Kc=515,gd=516,xd=517,yd=518,vd=519,GA=35044;var Qc="300 es",Gn=2e3,jr=2001;function eh(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function Zr(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function _d(){let n=Zr("canvas");return n.style.display="block",n}var nu={},ir=null;function Jr(...n){let e="THREE."+n.shift();ir?ir("log",e,...n):console.log(e,...n)}function je(...n){let e="THREE."+n.shift();ir?ir("warn",e,...n):console.warn(e,...n)}function nt(...n){let e="THREE."+n.shift();ir?ir("error",e,...n):console.error(e,...n)}function sr(...n){let e=n.join(" ");e in nu||(nu[e]=!0,je(...n))}function bd(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var Ti=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},sn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Zl=Math.PI/180,WA=180/Math.PI;function Mi(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(sn[n&255]+sn[n>>8&255]+sn[n>>16&255]+sn[n>>24&255]+"-"+sn[e&255]+sn[e>>8&255]+"-"+sn[e>>16&15|64]+sn[e>>24&255]+"-"+sn[t&63|128]+sn[t>>8&255]+"-"+sn[t>>16&255]+sn[t>>24&255]+sn[i&255]+sn[i>>8&255]+sn[i>>16&255]+sn[i>>24&255]).toLowerCase()}function at(n,e,t){return Math.max(e,Math.min(t,n))}function Dp(n,e){return(n%e+e)%e}function Jl(n,e,t){return(1-t)*n+t*e}function Qn(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function vt(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var oe=class n{constructor(e=0,t=0){n.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=at(this.x,e.x,t.x),this.y=at(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=at(this.x,e,t),this.y=at(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(at(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(at(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},fn=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,A){let o=i[s+0],l=i[s+1],c=i[s+2],h=i[s+3],u=r[a+0],d=r[a+1],g=r[a+2],m=r[a+3];if(A<=0){e[t+0]=o,e[t+1]=l,e[t+2]=c,e[t+3]=h;return}if(A>=1){e[t+0]=u,e[t+1]=d,e[t+2]=g,e[t+3]=m;return}if(h!==m||o!==u||l!==d||c!==g){let p=o*u+l*d+c*g+h*m;p<0&&(u=-u,d=-d,g=-g,m=-m,p=-p);let f=1-A;if(p<.9995){let x=Math.acos(p),y=Math.sin(x);f=Math.sin(f*x)/y,A=Math.sin(A*x)/y,o=o*f+u*A,l=l*f+d*A,c=c*f+g*A,h=h*f+m*A}else{o=o*f+u*A,l=l*f+d*A,c=c*f+g*A,h=h*f+m*A;let x=1/Math.sqrt(o*o+l*l+c*c+h*h);o*=x,l*=x,c*=x,h*=x}}e[t]=o,e[t+1]=l,e[t+2]=c,e[t+3]=h}static multiplyQuaternionsFlat(e,t,i,s,r,a){let A=i[s],o=i[s+1],l=i[s+2],c=i[s+3],h=r[a],u=r[a+1],d=r[a+2],g=r[a+3];return e[t]=A*g+c*h+o*d-l*u,e[t+1]=o*g+c*u+l*h-A*d,e[t+2]=l*g+c*d+A*u-o*h,e[t+3]=c*g-A*h-o*u-l*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,a=e._order,A=Math.cos,o=Math.sin,l=A(i/2),c=A(s/2),h=A(r/2),u=o(i/2),d=o(s/2),g=o(r/2);switch(a){case"XYZ":this._x=u*c*h+l*d*g,this._y=l*d*h-u*c*g,this._z=l*c*g+u*d*h,this._w=l*c*h-u*d*g;break;case"YXZ":this._x=u*c*h+l*d*g,this._y=l*d*h-u*c*g,this._z=l*c*g-u*d*h,this._w=l*c*h+u*d*g;break;case"ZXY":this._x=u*c*h-l*d*g,this._y=l*d*h+u*c*g,this._z=l*c*g+u*d*h,this._w=l*c*h-u*d*g;break;case"ZYX":this._x=u*c*h-l*d*g,this._y=l*d*h+u*c*g,this._z=l*c*g-u*d*h,this._w=l*c*h+u*d*g;break;case"YZX":this._x=u*c*h+l*d*g,this._y=l*d*h+u*c*g,this._z=l*c*g-u*d*h,this._w=l*c*h-u*d*g;break;case"XZY":this._x=u*c*h-l*d*g,this._y=l*d*h-u*c*g,this._z=l*c*g+u*d*h,this._w=l*c*h+u*d*g;break;default:je("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],A=t[5],o=t[9],l=t[2],c=t[6],h=t[10],u=i+A+h;if(u>0){let d=.5/Math.sqrt(u+1);this._w=.25/d,this._x=(c-o)*d,this._y=(r-l)*d,this._z=(a-s)*d}else if(i>A&&i>h){let d=2*Math.sqrt(1+i-A-h);this._w=(c-o)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+l)/d}else if(A>h){let d=2*Math.sqrt(1+A-i-h);this._w=(r-l)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(o+c)/d}else{let d=2*Math.sqrt(1+h-i-A);this._w=(a-s)/d,this._x=(r+l)/d,this._y=(o+c)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(at(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,A=t._x,o=t._y,l=t._z,c=t._w;return this._x=i*c+a*A+s*l-r*o,this._y=s*c+a*o+r*A-i*l,this._z=r*c+a*l+i*o-s*A,this._w=a*c-i*A-s*o-r*l,this._onChangeCallback(),this}slerp(e,t){if(t<=0)return this;if(t>=1)return this.copy(e);let i=e._x,s=e._y,r=e._z,a=e._w,A=this.dot(e);A<0&&(i=-i,s=-s,r=-r,a=-a,A=-A);let o=1-t;if(A<.9995){let l=Math.acos(A),c=Math.sin(l);o=Math.sin(o*l)/c,t=Math.sin(t*l)/c,this._x=this._x*o+i*t,this._y=this._y*o+s*t,this._z=this._z*o+r*t,this._w=this._w*o+a*t,this._onChangeCallback()}else this._x=this._x*o+i*t,this._y=this._y*o+s*t,this._z=this._z*o+r*t,this._w=this._w*o+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},D=class n{constructor(e=0,t=0,i=0){n.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(iu.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(iu.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,A=e.z,o=e.w,l=2*(a*s-A*i),c=2*(A*t-r*s),h=2*(r*i-a*t);return this.x=t+o*l+a*h-A*c,this.y=i+o*c+A*l-r*h,this.z=s+o*h+r*c-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=at(this.x,e.x,t.x),this.y=at(this.y,e.y,t.y),this.z=at(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=at(this.x,e,t),this.y=at(this.y,e,t),this.z=at(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(at(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,a=t.x,A=t.y,o=t.z;return this.x=s*o-r*A,this.y=r*a-i*o,this.z=i*A-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Kl.copy(this).projectOnVector(e),this.sub(Kl)}reflect(e){return this.sub(Kl.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(at(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Kl=new D,iu=new fn,et=class n{constructor(e,t,i,s,r,a,A,o,l){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,A,o,l)}set(e,t,i,s,r,a,A,o,l){let c=this.elements;return c[0]=e,c[1]=s,c[2]=A,c[3]=t,c[4]=r,c[5]=o,c[6]=i,c[7]=a,c[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],A=i[3],o=i[6],l=i[1],c=i[4],h=i[7],u=i[2],d=i[5],g=i[8],m=s[0],p=s[3],f=s[6],x=s[1],y=s[4],b=s[7],T=s[2],w=s[5],P=s[8];return r[0]=a*m+A*x+o*T,r[3]=a*p+A*y+o*w,r[6]=a*f+A*b+o*P,r[1]=l*m+c*x+h*T,r[4]=l*p+c*y+h*w,r[7]=l*f+c*b+h*P,r[2]=u*m+d*x+g*T,r[5]=u*p+d*y+g*w,r[8]=u*f+d*b+g*P,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],A=e[5],o=e[6],l=e[7],c=e[8];return t*a*c-t*A*l-i*r*c+i*A*o+s*r*l-s*a*o}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],A=e[5],o=e[6],l=e[7],c=e[8],h=c*a-A*l,u=A*o-c*r,d=l*r-a*o,g=t*h+i*u+s*d;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/g;return e[0]=h*m,e[1]=(s*l-c*i)*m,e[2]=(A*i-s*a)*m,e[3]=u*m,e[4]=(c*t-s*o)*m,e[5]=(s*r-A*t)*m,e[6]=d*m,e[7]=(i*o-l*t)*m,e[8]=(a*t-i*r)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,A){let o=Math.cos(r),l=Math.sin(r);return this.set(i*o,i*l,-i*(o*a+l*A)+a+e,-s*l,s*o,-s*(-l*a+o*A)+A+t,0,0,1),this}scale(e,t){return this.premultiply(Ql.makeScale(e,t)),this}rotate(e){return this.premultiply(Ql.makeRotation(-e)),this}translate(e,t){return this.premultiply(Ql.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Ql=new et,su=new et().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ru=new et().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Lp(){let n={enabled:!0,workingColorSpace:gs,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===mt&&(s.r=wi(s.r),s.g=wi(s.g),s.b=wi(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===mt&&(s.r=tr(s.r),s.g=tr(s.g),s.b=tr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Pi?Yr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return sr("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return sr("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[gs]:{primaries:e,whitePoint:i,transfer:Yr,toXYZ:su,fromXYZ:ru,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:en},outputColorSpaceConfig:{drawingBufferColorSpace:en}},[en]:{primaries:e,whitePoint:i,transfer:mt,toXYZ:su,fromXYZ:ru,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:en}}}),n}var ht=Lp();function wi(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function tr(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var Os,XA=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{Os===void 0&&(Os=Zr("canvas")),Os.width=e.width,Os.height=e.height;let s=Os.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=Os}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Zr("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=wi(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(wi(t[i]/255)*255):t[i]=wi(t[i]);return{data:t,width:e.width,height:e.height}}else return je("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Np=0,rr=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Np++}),this.uuid=Mi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,A=s.length;a<A;a++)s[a].isDataTexture?r.push(ec(s[a].image)):r.push(ec(s[a]))}else r=ec(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function ec(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?XA.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(je("Texture: Unable to serialize Texture."),{})}var Up=0,tc=new D,cn=class n extends Ti{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=ei,s=ei,r=wn,a=ji,A=Fn,o=$n,l=n.DEFAULT_ANISOTROPY,c=Pi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Up++}),this.uuid=Mi(),this.name="",this.source=new rr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=A,this.internalFormat=null,this.type=o,this.offset=new oe(0,0),this.repeat=new oe(1,1),this.center=new oe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new et,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=c,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(tc).x}get height(){return this.source.getSize(tc).y}get depth(){return this.source.getSize(tc).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){je(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){je(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Wc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case zA:e.x=e.x-Math.floor(e.x);break;case ei:e.x=e.x<0?0:1;break;case HA:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case zA:e.y=e.y-Math.floor(e.y);break;case ei:e.y=e.y<0?0:1;break;case HA:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};cn.DEFAULT_IMAGE=null;cn.DEFAULT_MAPPING=Wc;cn.DEFAULT_ANISOTROPY=1;var Ut=class n{constructor(e=0,t=0,i=0,s=1){n.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,o=e.elements,l=o[0],c=o[4],h=o[8],u=o[1],d=o[5],g=o[9],m=o[2],p=o[6],f=o[10];if(Math.abs(c-u)<.01&&Math.abs(h-m)<.01&&Math.abs(g-p)<.01){if(Math.abs(c+u)<.1&&Math.abs(h+m)<.1&&Math.abs(g+p)<.1&&Math.abs(l+d+f-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let y=(l+1)/2,b=(d+1)/2,T=(f+1)/2,w=(c+u)/4,P=(h+m)/4,L=(g+p)/4;return y>b&&y>T?y<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(y),s=w/i,r=P/i):b>T?b<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(b),i=w/s,r=L/s):T<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),i=P/r,s=L/r),this.set(i,s,r,t),this}let x=Math.sqrt((p-g)*(p-g)+(h-m)*(h-m)+(u-c)*(u-c));return Math.abs(x)<.001&&(x=1),this.x=(p-g)/x,this.y=(h-m)/x,this.z=(u-c)/x,this.w=Math.acos((l+d+f-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=at(this.x,e.x,t.x),this.y=at(this.y,e.y,t.y),this.z=at(this.z,e.z,t.z),this.w=at(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=at(this.x,e,t),this.y=at(this.y,e,t),this.z=at(this.z,e,t),this.w=at(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(at(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},qA=class extends Ti{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:wn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new Ut(0,0,e,t),this.scissorTest=!1,this.viewport=new Ut(0,0,e,t);let s={width:e,height:t,depth:i.depth},r=new cn(s);this.textures=[];let a=i.count;for(let A=0;A<a;A++)this.textures[A]=r.clone(),this.textures[A].isRenderTargetTexture=!0,this.textures[A].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview}_setTextureOptions(e={}){let t={minFilter:wn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new rr(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},ni=class extends qA{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},Kr=class extends cn{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=an,this.minFilter=an,this.wrapR=ei,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var $A=class extends cn{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=an,this.minFilter=an,this.wrapR=ei,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ii=class{constructor(e=new D(1/0,1/0,1/0),t=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(zn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(zn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=zn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,A=r.count;a<A;a++)e.isMesh===!0?e.getVertexPosition(a,zn):zn.fromBufferAttribute(r,a),zn.applyMatrix4(e.matrixWorld),this.expandByPoint(zn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),oA.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),oA.copy(i.boundingBox)),oA.applyMatrix4(e.matrixWorld),this.union(oA)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,zn),zn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Nr),lA.subVectors(this.max,Nr),ks.subVectors(e.a,Nr),zs.subVectors(e.b,Nr),Hs.subVectors(e.c,Nr),Oi.subVectors(zs,ks),ki.subVectors(Hs,zs),cs.subVectors(ks,Hs);let t=[0,-Oi.z,Oi.y,0,-ki.z,ki.y,0,-cs.z,cs.y,Oi.z,0,-Oi.x,ki.z,0,-ki.x,cs.z,0,-cs.x,-Oi.y,Oi.x,0,-ki.y,ki.x,0,-cs.y,cs.x,0];return!nc(t,ks,zs,Hs,lA)||(t=[1,0,0,0,1,0,0,0,1],!nc(t,ks,zs,Hs,lA))?!1:(cA.crossVectors(Oi,ki),t=[cA.x,cA.y,cA.z],nc(t,ks,zs,Hs,lA))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,zn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(zn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(gi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),gi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),gi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),gi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),gi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),gi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),gi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),gi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(gi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},gi=[new D,new D,new D,new D,new D,new D,new D,new D],zn=new D,oA=new ii,ks=new D,zs=new D,Hs=new D,Oi=new D,ki=new D,cs=new D,Nr=new D,lA=new D,cA=new D,hs=new D;function nc(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){hs.fromArray(n,r);let A=s.x*Math.abs(hs.x)+s.y*Math.abs(hs.y)+s.z*Math.abs(hs.z),o=e.dot(hs),l=t.dot(hs),c=i.dot(hs);if(Math.max(-Math.max(o,l,c),Math.min(o,l,c))>A)return!1}return!0}var Fp=new ii,Ur=new D,ic=new D,Dn=class{constructor(e=new D,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):Fp.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ur.subVectors(e,this.center);let t=Ur.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(Ur,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ic.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ur.copy(e.center).add(ic)),this.expandByPoint(Ur.copy(e.center).sub(ic))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},xi=new D,sc=new D,hA=new D,zi=new D,rc=new D,uA=new D,ac=new D,xs=class{constructor(e=new D,t=new D(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,xi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=xi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(xi.copy(this.origin).addScaledVector(this.direction,t),xi.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){sc.copy(e).add(t).multiplyScalar(.5),hA.copy(t).sub(e).normalize(),zi.copy(this.origin).sub(sc);let r=e.distanceTo(t)*.5,a=-this.direction.dot(hA),A=zi.dot(this.direction),o=-zi.dot(hA),l=zi.lengthSq(),c=Math.abs(1-a*a),h,u,d,g;if(c>0)if(h=a*o-A,u=a*A-o,g=r*c,h>=0)if(u>=-g)if(u<=g){let m=1/c;h*=m,u*=m,d=h*(h+a*u+2*A)+u*(a*h+u+2*o)+l}else u=r,h=Math.max(0,-(a*u+A)),d=-h*h+u*(u+2*o)+l;else u=-r,h=Math.max(0,-(a*u+A)),d=-h*h+u*(u+2*o)+l;else u<=-g?(h=Math.max(0,-(-a*r+A)),u=h>0?-r:Math.min(Math.max(-r,-o),r),d=-h*h+u*(u+2*o)+l):u<=g?(h=0,u=Math.min(Math.max(-r,-o),r),d=u*(u+2*o)+l):(h=Math.max(0,-(a*r+A)),u=h>0?r:Math.min(Math.max(-r,-o),r),d=-h*h+u*(u+2*o)+l);else u=a>0?-r:r,h=Math.max(0,-(a*u+A)),d=-h*h+u*(u+2*o)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(sc).addScaledVector(hA,u),d}intersectSphere(e,t){xi.subVectors(e.center,this.origin);let i=xi.dot(this.direction),s=xi.dot(xi)-i*i,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),A=i-a,o=i+a;return o<0?null:A<0?this.at(o,t):this.at(A,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,A,o,l=1/this.direction.x,c=1/this.direction.y,h=1/this.direction.z,u=this.origin;return l>=0?(i=(e.min.x-u.x)*l,s=(e.max.x-u.x)*l):(i=(e.max.x-u.x)*l,s=(e.min.x-u.x)*l),c>=0?(r=(e.min.y-u.y)*c,a=(e.max.y-u.y)*c):(r=(e.max.y-u.y)*c,a=(e.min.y-u.y)*c),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),h>=0?(A=(e.min.z-u.z)*h,o=(e.max.z-u.z)*h):(A=(e.max.z-u.z)*h,o=(e.min.z-u.z)*h),i>o||A>s)||((A>i||i!==i)&&(i=A),(o<s||s!==s)&&(s=o),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,xi)!==null}intersectTriangle(e,t,i,s,r){rc.subVectors(t,e),uA.subVectors(i,e),ac.crossVectors(rc,uA);let a=this.direction.dot(ac),A;if(a>0){if(s)return null;A=1}else if(a<0)A=-1,a=-a;else return null;zi.subVectors(this.origin,e);let o=A*this.direction.dot(uA.crossVectors(zi,uA));if(o<0)return null;let l=A*this.direction.dot(rc.cross(zi));if(l<0||o+l>a)return null;let c=-A*zi.dot(ac);return c<0?null:this.at(c/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ct=class n{constructor(e,t,i,s,r,a,A,o,l,c,h,u,d,g,m,p){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,A,o,l,c,h,u,d,g,m,p)}set(e,t,i,s,r,a,A,o,l,c,h,u,d,g,m,p){let f=this.elements;return f[0]=e,f[4]=t,f[8]=i,f[12]=s,f[1]=r,f[5]=a,f[9]=A,f[13]=o,f[2]=l,f[6]=c,f[10]=h,f[14]=u,f[3]=d,f[7]=g,f[11]=m,f[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,i=e.elements,s=1/Vs.setFromMatrixColumn(e,0).length(),r=1/Vs.setFromMatrixColumn(e,1).length(),a=1/Vs.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),A=Math.sin(i),o=Math.cos(s),l=Math.sin(s),c=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){let u=a*c,d=a*h,g=A*c,m=A*h;t[0]=o*c,t[4]=-o*h,t[8]=l,t[1]=d+g*l,t[5]=u-m*l,t[9]=-A*o,t[2]=m-u*l,t[6]=g+d*l,t[10]=a*o}else if(e.order==="YXZ"){let u=o*c,d=o*h,g=l*c,m=l*h;t[0]=u+m*A,t[4]=g*A-d,t[8]=a*l,t[1]=a*h,t[5]=a*c,t[9]=-A,t[2]=d*A-g,t[6]=m+u*A,t[10]=a*o}else if(e.order==="ZXY"){let u=o*c,d=o*h,g=l*c,m=l*h;t[0]=u-m*A,t[4]=-a*h,t[8]=g+d*A,t[1]=d+g*A,t[5]=a*c,t[9]=m-u*A,t[2]=-a*l,t[6]=A,t[10]=a*o}else if(e.order==="ZYX"){let u=a*c,d=a*h,g=A*c,m=A*h;t[0]=o*c,t[4]=g*l-d,t[8]=u*l+m,t[1]=o*h,t[5]=m*l+u,t[9]=d*l-g,t[2]=-l,t[6]=A*o,t[10]=a*o}else if(e.order==="YZX"){let u=a*o,d=a*l,g=A*o,m=A*l;t[0]=o*c,t[4]=m-u*h,t[8]=g*h+d,t[1]=h,t[5]=a*c,t[9]=-A*c,t[2]=-l*c,t[6]=d*h+g,t[10]=u-m*h}else if(e.order==="XZY"){let u=a*o,d=a*l,g=A*o,m=A*l;t[0]=o*c,t[4]=-h,t[8]=l*c,t[1]=u*h+m,t[5]=a*c,t[9]=d*h-g,t[2]=g*h-d,t[6]=A*c,t[10]=m*h+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Bp,e,Op)}lookAt(e,t,i){let s=this.elements;return bn.subVectors(e,t),bn.lengthSq()===0&&(bn.z=1),bn.normalize(),Hi.crossVectors(i,bn),Hi.lengthSq()===0&&(Math.abs(i.z)===1?bn.x+=1e-4:bn.z+=1e-4,bn.normalize(),Hi.crossVectors(i,bn)),Hi.normalize(),dA.crossVectors(bn,Hi),s[0]=Hi.x,s[4]=dA.x,s[8]=bn.x,s[1]=Hi.y,s[5]=dA.y,s[9]=bn.y,s[2]=Hi.z,s[6]=dA.z,s[10]=bn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],A=i[4],o=i[8],l=i[12],c=i[1],h=i[5],u=i[9],d=i[13],g=i[2],m=i[6],p=i[10],f=i[14],x=i[3],y=i[7],b=i[11],T=i[15],w=s[0],P=s[4],L=s[8],M=s[12],v=s[1],I=s[5],R=s[9],F=s[13],H=s[2],V=s[6],G=s[10],j=s[14],W=s[3],te=s[7],ie=s[11],Me=s[15];return r[0]=a*w+A*v+o*H+l*W,r[4]=a*P+A*I+o*V+l*te,r[8]=a*L+A*R+o*G+l*ie,r[12]=a*M+A*F+o*j+l*Me,r[1]=c*w+h*v+u*H+d*W,r[5]=c*P+h*I+u*V+d*te,r[9]=c*L+h*R+u*G+d*ie,r[13]=c*M+h*F+u*j+d*Me,r[2]=g*w+m*v+p*H+f*W,r[6]=g*P+m*I+p*V+f*te,r[10]=g*L+m*R+p*G+f*ie,r[14]=g*M+m*F+p*j+f*Me,r[3]=x*w+y*v+b*H+T*W,r[7]=x*P+y*I+b*V+T*te,r[11]=x*L+y*R+b*G+T*ie,r[15]=x*M+y*F+b*j+T*Me,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],A=e[5],o=e[9],l=e[13],c=e[2],h=e[6],u=e[10],d=e[14],g=e[3],m=e[7],p=e[11],f=e[15];return g*(+r*o*h-s*l*h-r*A*u+i*l*u+s*A*d-i*o*d)+m*(+t*o*d-t*l*u+r*a*u-s*a*d+s*l*c-r*o*c)+p*(+t*l*h-t*A*d-r*a*h+i*a*d+r*A*c-i*l*c)+f*(-s*A*c-t*o*h+t*A*u+s*a*h-i*a*u+i*o*c)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],A=e[5],o=e[6],l=e[7],c=e[8],h=e[9],u=e[10],d=e[11],g=e[12],m=e[13],p=e[14],f=e[15],x=h*p*l-m*u*l+m*o*d-A*p*d-h*o*f+A*u*f,y=g*u*l-c*p*l-g*o*d+a*p*d+c*o*f-a*u*f,b=c*m*l-g*h*l+g*A*d-a*m*d-c*A*f+a*h*f,T=g*h*o-c*m*o-g*A*u+a*m*u+c*A*p-a*h*p,w=t*x+i*y+s*b+r*T;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let P=1/w;return e[0]=x*P,e[1]=(m*u*r-h*p*r-m*s*d+i*p*d+h*s*f-i*u*f)*P,e[2]=(A*p*r-m*o*r+m*s*l-i*p*l-A*s*f+i*o*f)*P,e[3]=(h*o*r-A*u*r-h*s*l+i*u*l+A*s*d-i*o*d)*P,e[4]=y*P,e[5]=(c*p*r-g*u*r+g*s*d-t*p*d-c*s*f+t*u*f)*P,e[6]=(g*o*r-a*p*r-g*s*l+t*p*l+a*s*f-t*o*f)*P,e[7]=(a*u*r-c*o*r+c*s*l-t*u*l-a*s*d+t*o*d)*P,e[8]=b*P,e[9]=(g*h*r-c*m*r-g*i*d+t*m*d+c*i*f-t*h*f)*P,e[10]=(a*m*r-g*A*r+g*i*l-t*m*l-a*i*f+t*A*f)*P,e[11]=(c*A*r-a*h*r-c*i*l+t*h*l+a*i*d-t*A*d)*P,e[12]=T*P,e[13]=(c*m*s-g*h*s+g*i*u-t*m*u-c*i*p+t*h*p)*P,e[14]=(g*A*s-a*m*s-g*i*o+t*m*o+a*i*p-t*A*p)*P,e[15]=(a*h*s-c*A*s+c*i*o-t*h*o-a*i*u+t*A*u)*P,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,A=e.y,o=e.z,l=r*a,c=r*A;return this.set(l*a+i,l*A-s*o,l*o+s*A,0,l*A+s*o,c*A+i,c*o-s*a,0,l*o-s*A,c*o+s*a,r*o*o+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,a=t._y,A=t._z,o=t._w,l=r+r,c=a+a,h=A+A,u=r*l,d=r*c,g=r*h,m=a*c,p=a*h,f=A*h,x=o*l,y=o*c,b=o*h,T=i.x,w=i.y,P=i.z;return s[0]=(1-(m+f))*T,s[1]=(d+b)*T,s[2]=(g-y)*T,s[3]=0,s[4]=(d-b)*w,s[5]=(1-(u+f))*w,s[6]=(p+x)*w,s[7]=0,s[8]=(g+y)*P,s[9]=(p-x)*P,s[10]=(1-(u+m))*P,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements,r=Vs.set(s[0],s[1],s[2]).length(),a=Vs.set(s[4],s[5],s[6]).length(),A=Vs.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],Hn.copy(this);let l=1/r,c=1/a,h=1/A;return Hn.elements[0]*=l,Hn.elements[1]*=l,Hn.elements[2]*=l,Hn.elements[4]*=c,Hn.elements[5]*=c,Hn.elements[6]*=c,Hn.elements[8]*=h,Hn.elements[9]*=h,Hn.elements[10]*=h,t.setFromRotationMatrix(Hn),i.x=r,i.y=a,i.z=A,this}makePerspective(e,t,i,s,r,a,A=Gn,o=!1){let l=this.elements,c=2*r/(t-e),h=2*r/(i-s),u=(t+e)/(t-e),d=(i+s)/(i-s),g,m;if(o)g=r/(a-r),m=a*r/(a-r);else if(A===Gn)g=-(a+r)/(a-r),m=-2*a*r/(a-r);else if(A===jr)g=-a/(a-r),m=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+A);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=g,l[14]=m,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,i,s,r,a,A=Gn,o=!1){let l=this.elements,c=2/(t-e),h=2/(i-s),u=-(t+e)/(t-e),d=-(i+s)/(i-s),g,m;if(o)g=1/(a-r),m=a/(a-r);else if(A===Gn)g=-2/(a-r),m=-(a+r)/(a-r);else if(A===jr)g=-1/(a-r),m=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+A);return l[0]=c,l[4]=0,l[8]=0,l[12]=u,l[1]=0,l[5]=h,l[9]=0,l[13]=d,l[2]=0,l[6]=0,l[10]=g,l[14]=m,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},Vs=new D,Hn=new ct,Bp=new D(0,0,0),Op=new D(1,1,1),Hi=new D,dA=new D,bn=new D,au=new ct,Au=new fn,Ln=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],a=s[4],A=s[8],o=s[1],l=s[5],c=s[9],h=s[2],u=s[6],d=s[10];switch(t){case"XYZ":this._y=Math.asin(at(A,-1,1)),Math.abs(A)<.9999999?(this._x=Math.atan2(-c,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-at(c,-1,1)),Math.abs(c)<.9999999?(this._y=Math.atan2(A,d),this._z=Math.atan2(o,l)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(at(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-h,d),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(o,r));break;case"ZYX":this._y=Math.asin(-at(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(u,d),this._z=Math.atan2(o,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(at(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-c,l),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(A,d));break;case"XZY":this._z=Math.asin(-at(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(A,r)):(this._x=Math.atan2(-c,d),this._y=0);break;default:je("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return au.makeRotationFromQuaternion(e),this.setFromRotationMatrix(au,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Au.setFromEuler(this),this.setFromQuaternion(Au,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ln.DEFAULT_ORDER="XYZ";var ar=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},kp=0,ou=new D,Gs=new fn,yi=new ct,fA=new D,Fr=new D,zp=new D,Hp=new fn,lu=new D(1,0,0),cu=new D(0,1,0),hu=new D(0,0,1),uu={type:"added"},Vp={type:"removed"},Ws={type:"childadded",child:null},Ac={type:"childremoved",child:null},Rt=class n extends Ti{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:kp++}),this.uuid=Mi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new D,t=new Ln,i=new fn,s=new D(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ct},normalMatrix:{value:new et}}),this.matrix=new ct,this.matrixWorld=new ct,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ar,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Gs.setFromAxisAngle(e,t),this.quaternion.multiply(Gs),this}rotateOnWorldAxis(e,t){return Gs.setFromAxisAngle(e,t),this.quaternion.premultiply(Gs),this}rotateX(e){return this.rotateOnAxis(lu,e)}rotateY(e){return this.rotateOnAxis(cu,e)}rotateZ(e){return this.rotateOnAxis(hu,e)}translateOnAxis(e,t){return ou.copy(e).applyQuaternion(this.quaternion),this.position.add(ou.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(lu,e)}translateY(e){return this.translateOnAxis(cu,e)}translateZ(e){return this.translateOnAxis(hu,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(yi.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?fA.copy(e):fA.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Fr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?yi.lookAt(Fr,fA,this.up):yi.lookAt(fA,Fr,this.up),this.quaternion.setFromRotationMatrix(yi),s&&(yi.extractRotation(s.matrixWorld),Gs.setFromRotationMatrix(yi),this.quaternion.premultiply(Gs.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(nt("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(uu),Ws.child=e,this.dispatchEvent(Ws),Ws.child=null):nt("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Vp),Ac.child=e,this.dispatchEvent(Ac),Ac.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),yi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),yi.multiply(e.parent.matrixWorld)),e.applyMatrix4(yi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(uu),Ws.child=e,this.dispatchEvent(Ws),Ws.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Fr,e,zp),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Fr,Hp,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(A=>({...A,boundingBox:A.boundingBox?A.boundingBox.toJSON():void 0,boundingSphere:A.boundingSphere?A.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(A=>({...A})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(A,o){return A[o.uuid]===void 0&&(A[o.uuid]=o.toJSON(e)),o.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let A=this.geometry.parameters;if(A!==void 0&&A.shapes!==void 0){let o=A.shapes;if(Array.isArray(o))for(let l=0,c=o.length;l<c;l++){let h=o[l];r(e.shapes,h)}else r(e.shapes,o)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let A=[];for(let o=0,l=this.material.length;o<l;o++)A.push(r(e.materials,this.material[o]));s.material=A}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let A=0;A<this.children.length;A++)s.children.push(this.children[A].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let A=0;A<this.animations.length;A++){let o=this.animations[A];s.animations.push(r(e.animations,o))}}if(t){let A=a(e.geometries),o=a(e.materials),l=a(e.textures),c=a(e.images),h=a(e.shapes),u=a(e.skeletons),d=a(e.animations),g=a(e.nodes);A.length>0&&(i.geometries=A),o.length>0&&(i.materials=o),l.length>0&&(i.textures=l),c.length>0&&(i.images=c),h.length>0&&(i.shapes=h),u.length>0&&(i.skeletons=u),d.length>0&&(i.animations=d),g.length>0&&(i.nodes=g)}return i.object=s,i;function a(A){let o=[];for(let l in A){let c=A[l];delete c.metadata,o.push(c)}return o}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}};Rt.DEFAULT_UP=new D(0,1,0);Rt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Rt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Vn=new D,vi=new D,oc=new D,_i=new D,Xs=new D,qs=new D,du=new D,lc=new D,cc=new D,hc=new D,uc=new Ut,dc=new Ut,fc=new Ut,bi=class n{constructor(e=new D,t=new D,i=new D){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),Vn.subVectors(e,t),s.cross(Vn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){Vn.subVectors(s,t),vi.subVectors(i,t),oc.subVectors(e,t);let a=Vn.dot(Vn),A=Vn.dot(vi),o=Vn.dot(oc),l=vi.dot(vi),c=vi.dot(oc),h=a*l-A*A;if(h===0)return r.set(0,0,0),null;let u=1/h,d=(l*o-A*c)*u,g=(a*c-A*o)*u;return r.set(1-d-g,g,d)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,_i)===null?!1:_i.x>=0&&_i.y>=0&&_i.x+_i.y<=1}static getInterpolation(e,t,i,s,r,a,A,o){return this.getBarycoord(e,t,i,s,_i)===null?(o.x=0,o.y=0,"z"in o&&(o.z=0),"w"in o&&(o.w=0),null):(o.setScalar(0),o.addScaledVector(r,_i.x),o.addScaledVector(a,_i.y),o.addScaledVector(A,_i.z),o)}static getInterpolatedAttribute(e,t,i,s,r,a){return uc.setScalar(0),dc.setScalar(0),fc.setScalar(0),uc.fromBufferAttribute(e,t),dc.fromBufferAttribute(e,i),fc.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(uc,r.x),a.addScaledVector(dc,r.y),a.addScaledVector(fc,r.z),a}static isFrontFacing(e,t,i,s){return Vn.subVectors(i,t),vi.subVectors(e,t),Vn.cross(vi).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Vn.subVectors(this.c,this.b),vi.subVectors(this.a,this.b),Vn.cross(vi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,a,A;Xs.subVectors(s,i),qs.subVectors(r,i),lc.subVectors(e,i);let o=Xs.dot(lc),l=qs.dot(lc);if(o<=0&&l<=0)return t.copy(i);cc.subVectors(e,s);let c=Xs.dot(cc),h=qs.dot(cc);if(c>=0&&h<=c)return t.copy(s);let u=o*h-c*l;if(u<=0&&o>=0&&c<=0)return a=o/(o-c),t.copy(i).addScaledVector(Xs,a);hc.subVectors(e,r);let d=Xs.dot(hc),g=qs.dot(hc);if(g>=0&&d<=g)return t.copy(r);let m=d*l-o*g;if(m<=0&&l>=0&&g<=0)return A=l/(l-g),t.copy(i).addScaledVector(qs,A);let p=c*g-d*h;if(p<=0&&h-c>=0&&d-g>=0)return du.subVectors(r,s),A=(h-c)/(h-c+(d-g)),t.copy(s).addScaledVector(du,A);let f=1/(p+m+u);return a=m*f,A=u*f,t.copy(i).addScaledVector(Xs,a).addScaledVector(qs,A)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Md={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Vi={h:0,s:0,l:0},pA={h:0,s:0,l:0};function pc(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var Ve=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=en){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ht.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=ht.workingColorSpace){return this.r=e,this.g=t,this.b=i,ht.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=ht.workingColorSpace){if(e=Dp(e,1),t=at(t,0,1),i=at(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=pc(a,r,e+1/3),this.g=pc(a,r,e),this.b=pc(a,r,e-1/3)}return ht.colorSpaceToWorking(this,s),this}setStyle(e,t=en){function i(r){r!==void 0&&parseFloat(r)<1&&je("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],A=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(A))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(A))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(A))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:je("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);je("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=en){let i=Md[e.toLowerCase()];return i!==void 0?this.setHex(i,t):je("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=wi(e.r),this.g=wi(e.g),this.b=wi(e.b),this}copyLinearToSRGB(e){return this.r=tr(e.r),this.g=tr(e.g),this.b=tr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=en){return ht.workingToColorSpace(rn.copy(this),e),Math.round(at(rn.r*255,0,255))*65536+Math.round(at(rn.g*255,0,255))*256+Math.round(at(rn.b*255,0,255))}getHexString(e=en){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ht.workingColorSpace){ht.workingToColorSpace(rn.copy(this),t);let i=rn.r,s=rn.g,r=rn.b,a=Math.max(i,s,r),A=Math.min(i,s,r),o,l,c=(A+a)/2;if(A===a)o=0,l=0;else{let h=a-A;switch(l=c<=.5?h/(a+A):h/(2-a-A),a){case i:o=(s-r)/h+(s<r?6:0);break;case s:o=(r-i)/h+2;break;case r:o=(i-s)/h+4;break}o/=6}return e.h=o,e.s=l,e.l=c,e}getRGB(e,t=ht.workingColorSpace){return ht.workingToColorSpace(rn.copy(this),t),e.r=rn.r,e.g=rn.g,e.b=rn.b,e}getStyle(e=en){ht.workingToColorSpace(rn.copy(this),e);let t=rn.r,i=rn.g,s=rn.b;return e!==en?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Vi),this.setHSL(Vi.h+e,Vi.s+t,Vi.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Vi),e.getHSL(pA);let i=Jl(Vi.h,pA.h,t),s=Jl(Vi.s,pA.s,t),r=Jl(Vi.l,pA.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},rn=new Ve;Ve.NAMES=Md;var Gp=0,Xn=class extends Ti{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Gp++}),this.uuid=Mi(),this.name="",this.type="Material",this.blending=ps,this.side=Si,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=OA,this.blendDst=kA,this.blendEquation=Wi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ve(0,0,0),this.blendAlpha=0,this.depthFunc=ms,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Cc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=fs,this.stencilZFail=fs,this.stencilZPass=fs,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){je(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){je(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==ps&&(i.blending=this.blending),this.side!==Si&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==OA&&(i.blendSrc=this.blendSrc),this.blendDst!==kA&&(i.blendDst=this.blendDst),this.blendEquation!==Wi&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==ms&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Cc&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==fs&&(i.stencilFail=this.stencilFail),this.stencilZFail!==fs&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==fs&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let A in r){let o=r[A];delete o.metadata,a.push(o)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},pn=class extends Xn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ve(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ln,this.combine=Gc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var Ht=new D,mA=new oe,Wp=0,kt=class{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Wp++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=GA,this.updateRanges=[],this.gpuType=Yn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)mA.fromBufferAttribute(this,t),mA.applyMatrix3(e),this.setXY(t,mA.x,mA.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)Ht.fromBufferAttribute(this,t),Ht.applyMatrix3(e),this.setXYZ(t,Ht.x,Ht.y,Ht.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)Ht.fromBufferAttribute(this,t),Ht.applyMatrix4(e),this.setXYZ(t,Ht.x,Ht.y,Ht.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Ht.fromBufferAttribute(this,t),Ht.applyNormalMatrix(e),this.setXYZ(t,Ht.x,Ht.y,Ht.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Ht.fromBufferAttribute(this,t),Ht.transformDirection(e),this.setXYZ(t,Ht.x,Ht.y,Ht.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=Qn(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=vt(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Qn(t,this.array)),t}setX(e,t){return this.normalized&&(t=vt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Qn(t,this.array)),t}setY(e,t){return this.normalized&&(t=vt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Qn(t,this.array)),t}setZ(e,t){return this.normalized&&(t=vt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Qn(t,this.array)),t}setW(e,t){return this.normalized&&(t=vt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=vt(t,this.array),i=vt(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=vt(t,this.array),i=vt(i,this.array),s=vt(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=vt(t,this.array),i=vt(i,this.array),s=vt(s,this.array),r=vt(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==GA&&(e.usage=this.usage),e}};var Qr=class extends kt{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var ea=class extends kt{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var rt=class extends kt{constructor(e,t,i){super(new Float32Array(e),t,i)}},Xp=0,Rn=new ct,mc=new Rt,$s=new D,Mn=new ii,Br=new ii,Zt=new D,_t=class n extends Ti{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Xp++}),this.uuid=Mi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(eh(e)?ea:Qr)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new et().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Rn.makeRotationFromQuaternion(e),this.applyMatrix4(Rn),this}rotateX(e){return Rn.makeRotationX(e),this.applyMatrix4(Rn),this}rotateY(e){return Rn.makeRotationY(e),this.applyMatrix4(Rn),this}rotateZ(e){return Rn.makeRotationZ(e),this.applyMatrix4(Rn),this}translate(e,t,i){return Rn.makeTranslation(e,t,i),this.applyMatrix4(Rn),this}scale(e,t,i){return Rn.makeScale(e,t,i),this.applyMatrix4(Rn),this}lookAt(e){return mc.lookAt(e),mc.updateMatrix(),this.applyMatrix4(mc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter($s).negate(),this.translate($s.x,$s.y,$s.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new rt(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&je("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ii);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){nt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];Mn.setFromBufferAttribute(r),this.morphTargetsRelative?(Zt.addVectors(this.boundingBox.min,Mn.min),this.boundingBox.expandByPoint(Zt),Zt.addVectors(this.boundingBox.max,Mn.max),this.boundingBox.expandByPoint(Zt)):(this.boundingBox.expandByPoint(Mn.min),this.boundingBox.expandByPoint(Mn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&nt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Dn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){nt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(e){let i=this.boundingSphere.center;if(Mn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let A=t[r];Br.setFromBufferAttribute(A),this.morphTargetsRelative?(Zt.addVectors(Mn.min,Br.min),Mn.expandByPoint(Zt),Zt.addVectors(Mn.max,Br.max),Mn.expandByPoint(Zt)):(Mn.expandByPoint(Br.min),Mn.expandByPoint(Br.max))}Mn.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)Zt.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(Zt));if(t)for(let r=0,a=t.length;r<a;r++){let A=t[r],o=this.morphTargetsRelative;for(let l=0,c=A.count;l<c;l++)Zt.fromBufferAttribute(A,l),o&&($s.fromBufferAttribute(e,l),Zt.add($s)),s=Math.max(s,i.distanceToSquared(Zt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&nt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){nt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new kt(new Float32Array(4*i.count),4));let a=this.getAttribute("tangent"),A=[],o=[];for(let L=0;L<i.count;L++)A[L]=new D,o[L]=new D;let l=new D,c=new D,h=new D,u=new oe,d=new oe,g=new oe,m=new D,p=new D;function f(L,M,v){l.fromBufferAttribute(i,L),c.fromBufferAttribute(i,M),h.fromBufferAttribute(i,v),u.fromBufferAttribute(r,L),d.fromBufferAttribute(r,M),g.fromBufferAttribute(r,v),c.sub(l),h.sub(l),d.sub(u),g.sub(u);let I=1/(d.x*g.y-g.x*d.y);isFinite(I)&&(m.copy(c).multiplyScalar(g.y).addScaledVector(h,-d.y).multiplyScalar(I),p.copy(h).multiplyScalar(d.x).addScaledVector(c,-g.x).multiplyScalar(I),A[L].add(m),A[M].add(m),A[v].add(m),o[L].add(p),o[M].add(p),o[v].add(p))}let x=this.groups;x.length===0&&(x=[{start:0,count:e.count}]);for(let L=0,M=x.length;L<M;++L){let v=x[L],I=v.start,R=v.count;for(let F=I,H=I+R;F<H;F+=3)f(e.getX(F+0),e.getX(F+1),e.getX(F+2))}let y=new D,b=new D,T=new D,w=new D;function P(L){T.fromBufferAttribute(s,L),w.copy(T);let M=A[L];y.copy(M),y.sub(T.multiplyScalar(T.dot(M))).normalize(),b.crossVectors(w,M);let I=b.dot(o[L])<0?-1:1;a.setXYZW(L,y.x,y.y,y.z,I)}for(let L=0,M=x.length;L<M;++L){let v=x[L],I=v.start,R=v.count;for(let F=I,H=I+R;F<H;F+=3)P(e.getX(F+0)),P(e.getX(F+1)),P(e.getX(F+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new kt(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let u=0,d=i.count;u<d;u++)i.setXYZ(u,0,0,0);let s=new D,r=new D,a=new D,A=new D,o=new D,l=new D,c=new D,h=new D;if(e)for(let u=0,d=e.count;u<d;u+=3){let g=e.getX(u+0),m=e.getX(u+1),p=e.getX(u+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,m),a.fromBufferAttribute(t,p),c.subVectors(a,r),h.subVectors(s,r),c.cross(h),A.fromBufferAttribute(i,g),o.fromBufferAttribute(i,m),l.fromBufferAttribute(i,p),A.add(c),o.add(c),l.add(c),i.setXYZ(g,A.x,A.y,A.z),i.setXYZ(m,o.x,o.y,o.z),i.setXYZ(p,l.x,l.y,l.z)}else for(let u=0,d=t.count;u<d;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),c.subVectors(a,r),h.subVectors(s,r),c.cross(h),i.setXYZ(u+0,c.x,c.y,c.z),i.setXYZ(u+1,c.x,c.y,c.z),i.setXYZ(u+2,c.x,c.y,c.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Zt.fromBufferAttribute(e,t),Zt.normalize(),e.setXYZ(t,Zt.x,Zt.y,Zt.z)}toNonIndexed(){function e(A,o){let l=A.array,c=A.itemSize,h=A.normalized,u=new l.constructor(o.length*c),d=0,g=0;for(let m=0,p=o.length;m<p;m++){A.isInterleavedBufferAttribute?d=o[m]*A.data.stride+A.offset:d=o[m]*c;for(let f=0;f<c;f++)u[g++]=l[d++]}return new kt(u,c,h)}if(this.index===null)return je("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let A in s){let o=s[A],l=e(o,i);t.setAttribute(A,l)}let r=this.morphAttributes;for(let A in r){let o=[],l=r[A];for(let c=0,h=l.length;c<h;c++){let u=l[c],d=e(u,i);o.push(d)}t.morphAttributes[A]=o}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let A=0,o=a.length;A<o;A++){let l=a[A];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let o=this.parameters;for(let l in o)o[l]!==void 0&&(e[l]=o[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let o in i){let l=i[o];e.data.attributes[o]=l.toJSON(e.data)}let s={},r=!1;for(let o in this.morphAttributes){let l=this.morphAttributes[o],c=[];for(let h=0,u=l.length;h<u;h++){let d=l[h];c.push(d.toJSON(e.data))}c.length>0&&(s[o]=c,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let A=this.boundingSphere;return A!==null&&(e.data.boundingSphere=A.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let l in s){let c=s[l];this.setAttribute(l,c.clone(t))}let r=e.morphAttributes;for(let l in r){let c=[],h=r[l];for(let u=0,d=h.length;u<d;u++)c.push(h[u].clone(t));this.morphAttributes[l]=c}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let l=0,c=a.length;l<c;l++){let h=a[l];this.addGroup(h.start,h.count,h.materialIndex)}let A=e.boundingBox;A!==null&&(this.boundingBox=A.clone());let o=e.boundingSphere;return o!==null&&(this.boundingSphere=o.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},fu=new ct,us=new xs,gA=new Dn,pu=new D,xA=new D,yA=new D,vA=new D,gc=new D,_A=new D,mu=new D,bA=new D,bt=class extends Rt{constructor(e=new _t,t=new pn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let A=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[A]=r}}}}getVertexPosition(e,t){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(s,e);let A=this.morphTargetInfluences;if(r&&A){_A.set(0,0,0);for(let o=0,l=r.length;o<l;o++){let c=A[o],h=r[o];c!==0&&(gc.fromBufferAttribute(h,e),a?_A.addScaledVector(gc,c):_A.addScaledVector(gc.sub(t),c))}t.add(_A)}return t}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),gA.copy(i.boundingSphere),gA.applyMatrix4(r),us.copy(e.ray).recast(e.near),!(gA.containsPoint(us.origin)===!1&&(us.intersectSphere(gA,pu)===null||us.origin.distanceToSquared(pu)>(e.far-e.near)**2))&&(fu.copy(r).invert(),us.copy(e.ray).applyMatrix4(fu),!(i.boundingBox!==null&&us.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,us)))}_computeIntersections(e,t,i){let s,r=this.geometry,a=this.material,A=r.index,o=r.attributes.position,l=r.attributes.uv,c=r.attributes.uv1,h=r.attributes.normal,u=r.groups,d=r.drawRange;if(A!==null)if(Array.isArray(a))for(let g=0,m=u.length;g<m;g++){let p=u[g],f=a[p.materialIndex],x=Math.max(p.start,d.start),y=Math.min(A.count,Math.min(p.start+p.count,d.start+d.count));for(let b=x,T=y;b<T;b+=3){let w=A.getX(b),P=A.getX(b+1),L=A.getX(b+2);s=MA(this,f,e,i,l,c,h,w,P,L),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{let g=Math.max(0,d.start),m=Math.min(A.count,d.start+d.count);for(let p=g,f=m;p<f;p+=3){let x=A.getX(p),y=A.getX(p+1),b=A.getX(p+2);s=MA(this,a,e,i,l,c,h,x,y,b),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}else if(o!==void 0)if(Array.isArray(a))for(let g=0,m=u.length;g<m;g++){let p=u[g],f=a[p.materialIndex],x=Math.max(p.start,d.start),y=Math.min(o.count,Math.min(p.start+p.count,d.start+d.count));for(let b=x,T=y;b<T;b+=3){let w=b,P=b+1,L=b+2;s=MA(this,f,e,i,l,c,h,w,P,L),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{let g=Math.max(0,d.start),m=Math.min(o.count,d.start+d.count);for(let p=g,f=m;p<f;p+=3){let x=p,y=p+1,b=p+2;s=MA(this,a,e,i,l,c,h,x,y,b),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}}};function qp(n,e,t,i,s,r,a,A){let o;if(e.side===nn?o=i.intersectTriangle(a,r,s,!0,A):o=i.intersectTriangle(s,r,a,e.side===Si,A),o===null)return null;bA.copy(A),bA.applyMatrix4(n.matrixWorld);let l=t.ray.origin.distanceTo(bA);return l<t.near||l>t.far?null:{distance:l,point:bA.clone(),object:n}}function MA(n,e,t,i,s,r,a,A,o,l){n.getVertexPosition(A,xA),n.getVertexPosition(o,yA),n.getVertexPosition(l,vA);let c=qp(n,e,t,i,xA,yA,vA,mu);if(c){let h=new D;bi.getBarycoord(mu,xA,yA,vA,h),s&&(c.uv=bi.getInterpolatedAttribute(s,A,o,l,h,new oe)),r&&(c.uv1=bi.getInterpolatedAttribute(r,A,o,l,h,new oe)),a&&(c.normal=bi.getInterpolatedAttribute(a,A,o,l,h,new D),c.normal.dot(i.direction)>0&&c.normal.multiplyScalar(-1));let u={a:A,b:o,c:l,normal:new D,materialIndex:0};bi.getNormal(xA,yA,vA,u.normal),c.face=u,c.barycoord=h}return c}var Ei=class n extends _t{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let A=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let o=[],l=[],c=[],h=[],u=0,d=0;g("z","y","x",-1,-1,i,t,e,a,r,0),g("z","y","x",1,-1,i,t,-e,a,r,1),g("x","z","y",1,1,e,i,t,s,a,2),g("x","z","y",1,-1,e,i,-t,s,a,3),g("x","y","z",1,-1,e,t,i,s,r,4),g("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(o),this.setAttribute("position",new rt(l,3)),this.setAttribute("normal",new rt(c,3)),this.setAttribute("uv",new rt(h,2));function g(m,p,f,x,y,b,T,w,P,L,M){let v=b/P,I=T/L,R=b/2,F=T/2,H=w/2,V=P+1,G=L+1,j=0,W=0,te=new D;for(let ie=0;ie<G;ie++){let Me=ie*I-F;for(let tt=0;tt<V;tt++){let ot=tt*v-R;te[m]=ot*x,te[p]=Me*y,te[f]=H,l.push(te.x,te.y,te.z),te[m]=0,te[p]=0,te[f]=w>0?1:-1,c.push(te.x,te.y,te.z),h.push(tt/P),h.push(1-ie/L),j+=1}}for(let ie=0;ie<L;ie++)for(let Me=0;Me<P;Me++){let tt=u+Me+V*ie,ot=u+Me+V*(ie+1),ft=u+(Me+1)+V*(ie+1),pt=u+(Me+1)+V*ie;o.push(tt,ot,pt),o.push(ot,ft,pt),W+=6}A.addGroup(d,W,M),d+=W,u+=j}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Ss(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(je("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone():Array.isArray(s)?e[t][i]=s.slice():e[t][i]=s}}return e}function An(n){let e={};for(let t=0;t<n.length;t++){let i=Ss(n[t]);for(let s in i)e[s]=i[s]}return e}function $p(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function th(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:ht.workingColorSpace}var wd={clone:Ss,merge:An},Yp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,jp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Nn=class extends Xn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Yp,this.fragmentShader=jp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ss(e.uniforms),this.uniformsGroups=$p(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}},ta=class extends Rt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ct,this.projectionMatrix=new ct,this.projectionMatrixInverse=new ct,this.coordinateSystem=Gn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Gi=new D,gu=new oe,xu=new oe,tn=class extends ta{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=WA*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Zl*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return WA*2*Math.atan(Math.tan(Zl*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Gi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Gi.x,Gi.y).multiplyScalar(-e/Gi.z),Gi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Gi.x,Gi.y).multiplyScalar(-e/Gi.z)}getViewSize(e,t){return this.getViewBounds(e,gu,xu),t.subVectors(xu,gu)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Zl*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let o=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/o,t-=a.offsetY*i/l,s*=a.width/o,i*=a.height/l}let A=this.filmOffset;A!==0&&(r+=e*A/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Ys=-90,js=1,YA=class extends Rt{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new tn(Ys,js,e,t);s.layers=this.layers,this.add(s);let r=new tn(Ys,js,e,t);r.layers=this.layers,this.add(r);let a=new tn(Ys,js,e,t);a.layers=this.layers,this.add(a);let A=new tn(Ys,js,e,t);A.layers=this.layers,this.add(A);let o=new tn(Ys,js,e,t);o.layers=this.layers,this.add(o);let l=new tn(Ys,js,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,A,o]=t;for(let l of t)this.remove(l);if(e===Gn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),A.up.set(0,1,0),A.lookAt(0,0,1),o.up.set(0,1,0),o.lookAt(0,0,-1);else if(e===jr)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),A.up.set(0,-1,0),A.lookAt(0,0,1),o.up.set(0,-1,0),o.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,A,o,l,c]=this.children,h=e.getRenderTarget(),u=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let m=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,s),e.render(t,r),e.setRenderTarget(i,1,s),e.render(t,a),e.setRenderTarget(i,2,s),e.render(t,A),e.setRenderTarget(i,3,s),e.render(t,o),e.setRenderTarget(i,4,s),e.render(t,l),i.texture.generateMipmaps=m,e.setRenderTarget(i,5,s),e.render(t,c),e.setRenderTarget(h,u,d),e.xr.enabled=g,i.texture.needsPMREMUpdate=!0}},na=class extends cn{constructor(e=[],t=bs,i,s,r,a,A,o,l,c){super(e,t,i,s,r,a,A,o,l,c),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},jA=class extends ni{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new na(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Ei(5,5,5),r=new Nn({name:"CubemapFromEquirect",uniforms:Ss(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:nn,blending:oi});r.uniforms.tEquirect.value=t;let a=new bt(s,r),A=t.minFilter;return t.minFilter===ji&&(t.minFilter=wn),new YA(1,10,this).update(e,a),t.minFilter=A,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}},Wn=class extends Rt{constructor(){super(),this.isGroup=!0,this.type="Group"}},Zp={type:"move"},Ar=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Wn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Wn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Wn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null,A=this._targetRay,o=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(let m of e.hand.values()){let p=t.getJointPose(m,i),f=this._getHandJoint(l,m);p!==null&&(f.matrix.fromArray(p.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=p.radius),f.visible=p!==null}let c=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],u=c.position.distanceTo(h.position),d=.02,g=.005;l.inputState.pinching&&u>d+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&u<=d-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else o!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1));A!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(A.matrix.fromArray(s.transform.matrix),A.matrix.decompose(A.position,A.rotation,A.scale),A.matrixWorldNeedsUpdate=!0,s.linearVelocity?(A.hasLinearVelocity=!0,A.linearVelocity.copy(s.linearVelocity)):A.hasLinearVelocity=!1,s.angularVelocity?(A.hasAngularVelocity=!0,A.angularVelocity.copy(s.angularVelocity)):A.hasAngularVelocity=!1,this.dispatchEvent(Zp)))}return A!==null&&(A.visible=s!==null),o!==null&&(o.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new Wn;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}};var ia=class n{constructor(e,t=1,i=1e3){this.isFog=!0,this.name="",this.color=new Ve(e),this.near=t,this.far=i}clone(){return new n(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},or=class extends Rt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ln,this.environmentIntensity=1,this.environmentRotation=new Ln,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},sa=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=GA,this.updateRanges=[],this.version=0,this.uuid=Mi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,i){e*=this.stride,i*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[i+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Mi()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),i=new this.constructor(t,this.stride);return i.setUsage(this.usage),i}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Mi()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},ln=new D,lr=class n{constructor(e,t,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=i,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,i=this.data.count;t<i;t++)ln.fromBufferAttribute(this,t),ln.applyMatrix4(e),this.setXYZ(t,ln.x,ln.y,ln.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)ln.fromBufferAttribute(this,t),ln.applyNormalMatrix(e),this.setXYZ(t,ln.x,ln.y,ln.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)ln.fromBufferAttribute(this,t),ln.transformDirection(e),this.setXYZ(t,ln.x,ln.y,ln.z);return this}getComponent(e,t){let i=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(i=Qn(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=vt(i,this.array)),this.data.array[e*this.data.stride+this.offset+t]=i,this}setX(e,t){return this.normalized&&(t=vt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=vt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=vt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=vt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Qn(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Qn(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Qn(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Qn(t,this.array)),t}setXY(e,t,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=vt(t,this.array),i=vt(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this}setXYZ(e,t,i,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=vt(t,this.array),i=vt(i,this.array),s=vt(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=vt(t,this.array),i=vt(i,this.array),s=vt(s,this.array),r=vt(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Jr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new kt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new n(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Jr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},cr=class extends Xn{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Ve(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Zs,Or=new D,Js=new D,Ks=new D,Qs=new oe,kr=new oe,Sd=new ct,wA=new D,zr=new D,SA=new D,yu=new oe,xc=new oe,vu=new oe,ra=class extends Rt{constructor(e=new cr){if(super(),this.isSprite=!0,this.type="Sprite",Zs===void 0){Zs=new _t;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new sa(t,5);Zs.setIndex([0,1,2,0,2,3]),Zs.setAttribute("position",new lr(i,3,0,!1)),Zs.setAttribute("uv",new lr(i,2,3,!1))}this.geometry=Zs,this.material=e,this.center=new oe(.5,.5),this.count=1}raycast(e,t){e.camera===null&&nt('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Js.setFromMatrixScale(this.matrixWorld),Sd.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Ks.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Js.multiplyScalar(-Ks.z);let i=this.material.rotation,s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));let a=this.center;TA(wA.set(-.5,-.5,0),Ks,a,Js,s,r),TA(zr.set(.5,-.5,0),Ks,a,Js,s,r),TA(SA.set(.5,.5,0),Ks,a,Js,s,r),yu.set(0,0),xc.set(1,0),vu.set(1,1);let A=e.ray.intersectTriangle(wA,zr,SA,!1,Or);if(A===null&&(TA(zr.set(-.5,.5,0),Ks,a,Js,s,r),xc.set(0,1),A=e.ray.intersectTriangle(wA,SA,zr,!1,Or),A===null))return;let o=e.ray.origin.distanceTo(Or);o<e.near||o>e.far||t.push({distance:o,point:Or.clone(),uv:bi.getInterpolation(Or,wA,zr,SA,yu,xc,vu,new oe),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function TA(n,e,t,i,s,r){Qs.subVectors(n,t).addScalar(.5).multiply(i),s!==void 0?(kr.x=r*Qs.x-s*Qs.y,kr.y=s*Qs.x+r*Qs.y):kr.copy(Qs),n.copy(e),n.x+=kr.x,n.y+=kr.y,n.applyMatrix4(Sd)}var ys=class extends cn{constructor(e=null,t=1,i=1,s,r,a,A,o,l=an,c=an,h,u){super(null,a,A,o,l,c,s,r,h,u),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var hr=class extends kt{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},er=new ct,_u=new ct,EA=[],bu=new ii,Jp=new ct,Hr=new bt,Vr=new Dn,si=class extends bt{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new hr(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,Jp)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new ii),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,er),bu.copy(e.boundingBox).applyMatrix4(er),this.boundingBox.union(bu)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Dn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,er),Vr.copy(e.boundingSphere).applyMatrix4(er),this.boundingSphere.union(Vr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let A=0;A<i.length;A++)i[A]=s[a+A]}raycast(e,t){let i=this.matrixWorld,s=this.count;if(Hr.geometry=this.geometry,Hr.material=this.material,Hr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Vr.copy(this.boundingSphere),Vr.applyMatrix4(i),e.ray.intersectsSphere(Vr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,er),_u.multiplyMatrices(i,er),Hr.matrixWorld=_u,Hr.raycast(e,EA);for(let a=0,A=EA.length;a<A;a++){let o=EA[a];o.instanceId=r,o.object=this,t.push(o)}EA.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new hr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new ys(new Float32Array(s*this.count),s,this.count,Io,Yn));let r=this.morphTexture.source.data.data,a=0;for(let l=0;l<i.length;l++)a+=i[l];let A=this.geometry.morphTargetsRelative?1:1-a,o=s*e;r[o]=A,r.set(i,o+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},yc=new D,Kp=new D,Qp=new et,In=class{constructor(e=new D(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=yc.subVectors(i,t).cross(Kp.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let i=e.delta(yc),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(i,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||Qp.getNormalMatrix(e),s=this.coplanarPoint(yc).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},ds=new Dn,e0=new oe(.5,.5),CA=new D,ur=class{constructor(e=new In,t=new In,i=new In,s=new In,r=new In,a=new In){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){let A=this.planes;return A[0].copy(e),A[1].copy(t),A[2].copy(i),A[3].copy(s),A[4].copy(r),A[5].copy(a),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Gn,i=!1){let s=this.planes,r=e.elements,a=r[0],A=r[1],o=r[2],l=r[3],c=r[4],h=r[5],u=r[6],d=r[7],g=r[8],m=r[9],p=r[10],f=r[11],x=r[12],y=r[13],b=r[14],T=r[15];if(s[0].setComponents(l-a,d-c,f-g,T-x).normalize(),s[1].setComponents(l+a,d+c,f+g,T+x).normalize(),s[2].setComponents(l+A,d+h,f+m,T+y).normalize(),s[3].setComponents(l-A,d-h,f-m,T-y).normalize(),i)s[4].setComponents(o,u,p,b).normalize(),s[5].setComponents(l-o,d-u,f-p,T-b).normalize();else if(s[4].setComponents(l-o,d-u,f-p,T-b).normalize(),t===Gn)s[5].setComponents(l+o,d+u,f+p,T+b).normalize();else if(t===jr)s[5].setComponents(o,u,p,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ds.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ds.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ds)}intersectsSprite(e){ds.center.set(0,0,0);let t=e0.distanceTo(e.center);return ds.radius=.7071067811865476+t,ds.applyMatrix4(e.matrixWorld),this.intersectsSphere(ds)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(CA.x=s.normal.x>0?e.max.x:e.min.x,CA.y=s.normal.y>0?e.max.y:e.min.y,CA.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(CA)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var aa=class extends Xn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ve(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},ZA=new D,JA=new D,Mu=new ct,Gr=new xs,PA=new Dn,vc=new D,wu=new D,Aa=class extends Rt{constructor(e=new _t,t=new aa){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[0];for(let s=1,r=t.count;s<r;s++)ZA.fromBufferAttribute(t,s-1),JA.fromBufferAttribute(t,s),i[s]=i[s-1],i[s]+=ZA.distanceTo(JA);e.setAttribute("lineDistance",new rt(i,1))}else je("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),PA.copy(i.boundingSphere),PA.applyMatrix4(s),PA.radius+=r,e.ray.intersectsSphere(PA)===!1)return;Mu.copy(s).invert(),Gr.copy(e.ray).applyMatrix4(Mu);let A=r/((this.scale.x+this.scale.y+this.scale.z)/3),o=A*A,l=this.isLineSegments?2:1,c=i.index,u=i.attributes.position;if(c!==null){let d=Math.max(0,a.start),g=Math.min(c.count,a.start+a.count);for(let m=d,p=g-1;m<p;m+=l){let f=c.getX(m),x=c.getX(m+1),y=RA(this,e,Gr,o,f,x,m);y&&t.push(y)}if(this.isLineLoop){let m=c.getX(g-1),p=c.getX(d),f=RA(this,e,Gr,o,m,p,g-1);f&&t.push(f)}}else{let d=Math.max(0,a.start),g=Math.min(u.count,a.start+a.count);for(let m=d,p=g-1;m<p;m+=l){let f=RA(this,e,Gr,o,m,m+1,m);f&&t.push(f)}if(this.isLineLoop){let m=RA(this,e,Gr,o,g-1,d,g-1);m&&t.push(m)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let A=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[A]=r}}}}};function RA(n,e,t,i,s,r,a){let A=n.geometry.attributes.position;if(ZA.fromBufferAttribute(A,s),JA.fromBufferAttribute(A,r),t.distanceSqToSegment(ZA,JA,vc,wu)>i)return;vc.applyMatrix4(n.matrixWorld);let l=e.ray.origin.distanceTo(vc);if(!(l<e.near||l>e.far))return{distance:l,point:wu.clone().applyMatrix4(n.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:n}}var dr=class extends Xn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ve(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Su=new ct,Pc=new xs,IA=new Dn,DA=new D,oa=class extends Rt{constructor(e=new _t,t=new dr){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),IA.copy(i.boundingSphere),IA.applyMatrix4(s),IA.radius+=r,e.ray.intersectsSphere(IA)===!1)return;Su.copy(s).invert(),Pc.copy(e.ray).applyMatrix4(Su);let A=r/((this.scale.x+this.scale.y+this.scale.z)/3),o=A*A,l=i.index,h=i.attributes.position;if(l!==null){let u=Math.max(0,a.start),d=Math.min(l.count,a.start+a.count);for(let g=u,m=d;g<m;g++){let p=l.getX(g);DA.fromBufferAttribute(h,p),Tu(DA,p,o,s,e,t,this)}}else{let u=Math.max(0,a.start),d=Math.min(h.count,a.start+a.count);for(let g=u,m=d;g<m;g++)DA.fromBufferAttribute(h,g),Tu(DA,g,o,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let A=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[A]=r}}}}};function Tu(n,e,t,i,s,r,a){let A=Pc.distanceSqToPoint(n);if(A<t){let o=new D;Pc.closestPointToPoint(n,o),o.applyMatrix4(i);let l=s.ray.origin.distanceTo(o);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(A),point:o,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var la=class extends cn{constructor(e,t,i,s,r,a,A,o,l){super(e,t,i,s,r,a,A,o,l),this.isCanvasTexture=!0,this.needsUpdate=!0}},ca=class extends cn{constructor(e,t,i=Zi,s,r,a,A=an,o=an,l,c=nr,h=1){if(c!==nr&&c!==vr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:e,height:t,depth:h};super(u,s,r,a,A,o,c,i,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new rr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},ha=class extends cn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},zt=class n extends _t{constructor(e=1,t=1,i=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:i,radialSegments:s,heightSegments:r},t=Math.max(0,t),i=Math.max(1,Math.floor(i)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],A=[],o=[],l=[],c=t/2,h=Math.PI/2*e,u=t,d=2*h+u,g=i*2+r,m=s+1,p=new D,f=new D;for(let x=0;x<=g;x++){let y=0,b=0,T=0,w=0;if(x<=i){let M=x/i,v=M*Math.PI/2;b=-c-e*Math.cos(v),T=e*Math.sin(v),w=-e*Math.cos(v),y=M*h}else if(x<=i+r){let M=(x-i)/r;b=-c+M*t,T=e,w=0,y=h+M*u}else{let M=(x-i-r)/i,v=M*Math.PI/2;b=c+e*Math.sin(v),T=e*Math.cos(v),w=e*Math.sin(v),y=h+u+M*h}let P=Math.max(0,Math.min(1,y/d)),L=0;x===0?L=.5/s:x===g&&(L=-.5/s);for(let M=0;M<=s;M++){let v=M/s,I=v*Math.PI*2,R=Math.sin(I),F=Math.cos(I);f.x=-T*F,f.y=b,f.z=T*R,A.push(f.x,f.y,f.z),p.set(-T*F,w,T*R),p.normalize(),o.push(p.x,p.y,p.z),l.push(v+L,P)}if(x>0){let M=(x-1)*m;for(let v=0;v<s;v++){let I=M+v,R=M+v+1,F=x*m+v,H=x*m+v+1;a.push(I,R,F),a.push(R,H,F)}}}this.setIndex(a),this.setAttribute("position",new rt(A,3)),this.setAttribute("normal",new rt(o,3)),this.setAttribute("uv",new rt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}},Xi=class n extends _t{constructor(e=1,t=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:s},t=Math.max(3,t);let r=[],a=[],A=[],o=[],l=new D,c=new oe;a.push(0,0,0),A.push(0,0,1),o.push(.5,.5);for(let h=0,u=3;h<=t;h++,u+=3){let d=i+h/t*s;l.x=e*Math.cos(d),l.y=e*Math.sin(d),a.push(l.x,l.y,l.z),A.push(0,0,1),c.x=(a[u]/e+1)/2,c.y=(a[u+1]/e+1)/2,o.push(c.x,c.y)}for(let h=1;h<=t;h++)r.push(h,h+1,0);this.setIndex(r),this.setAttribute("position",new rt(a,3)),this.setAttribute("normal",new rt(A,3)),this.setAttribute("uv",new rt(o,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.segments,e.thetaStart,e.thetaLength)}},St=class n extends _t{constructor(e=1,t=1,i=1,s=32,r=1,a=!1,A=0,o=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:A,thetaLength:o};let l=this;s=Math.floor(s),r=Math.floor(r);let c=[],h=[],u=[],d=[],g=0,m=[],p=i/2,f=0;x(),a===!1&&(e>0&&y(!0),t>0&&y(!1)),this.setIndex(c),this.setAttribute("position",new rt(h,3)),this.setAttribute("normal",new rt(u,3)),this.setAttribute("uv",new rt(d,2));function x(){let b=new D,T=new D,w=0,P=(t-e)/i;for(let L=0;L<=r;L++){let M=[],v=L/r,I=v*(t-e)+e;for(let R=0;R<=s;R++){let F=R/s,H=F*o+A,V=Math.sin(H),G=Math.cos(H);T.x=I*V,T.y=-v*i+p,T.z=I*G,h.push(T.x,T.y,T.z),b.set(V,P,G).normalize(),u.push(b.x,b.y,b.z),d.push(F,1-v),M.push(g++)}m.push(M)}for(let L=0;L<s;L++)for(let M=0;M<r;M++){let v=m[M][L],I=m[M+1][L],R=m[M+1][L+1],F=m[M][L+1];(e>0||M!==0)&&(c.push(v,I,F),w+=3),(t>0||M!==r-1)&&(c.push(I,R,F),w+=3)}l.addGroup(f,w,0),f+=w}function y(b){let T=g,w=new oe,P=new D,L=0,M=b===!0?e:t,v=b===!0?1:-1;for(let R=1;R<=s;R++)h.push(0,p*v,0),u.push(0,v,0),d.push(.5,.5),g++;let I=g;for(let R=0;R<=s;R++){let H=R/s*o+A,V=Math.cos(H),G=Math.sin(H);P.x=M*G,P.y=p*v,P.z=M*V,h.push(P.x,P.y,P.z),u.push(0,v,0),w.x=V*.5+.5,w.y=G*.5*v+.5,d.push(w.x,w.y),g++}for(let R=0;R<s;R++){let F=T+R,H=I+R;b===!0?c.push(H,H+1,F):c.push(H+1,H,F),L+=3}l.addGroup(f,L,b===!0?1:2),f+=L}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},It=class n extends St{constructor(e=1,t=1,i=32,s=1,r=!1,a=0,A=Math.PI*2){super(0,e,t,i,s,r,a,A),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:A}}static fromJSON(e){return new n(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},ua=class n extends _t{constructor(e=[],t=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:i,detail:s};let r=[],a=[];A(s),l(i),c(),this.setAttribute("position",new rt(r,3)),this.setAttribute("normal",new rt(r.slice(),3)),this.setAttribute("uv",new rt(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function A(x){let y=new D,b=new D,T=new D;for(let w=0;w<t.length;w+=3)d(t[w+0],y),d(t[w+1],b),d(t[w+2],T),o(y,b,T,x)}function o(x,y,b,T){let w=T+1,P=[];for(let L=0;L<=w;L++){P[L]=[];let M=x.clone().lerp(b,L/w),v=y.clone().lerp(b,L/w),I=w-L;for(let R=0;R<=I;R++)R===0&&L===w?P[L][R]=M:P[L][R]=M.clone().lerp(v,R/I)}for(let L=0;L<w;L++)for(let M=0;M<2*(w-L)-1;M++){let v=Math.floor(M/2);M%2===0?(u(P[L][v+1]),u(P[L+1][v]),u(P[L][v])):(u(P[L][v+1]),u(P[L+1][v+1]),u(P[L+1][v]))}}function l(x){let y=new D;for(let b=0;b<r.length;b+=3)y.x=r[b+0],y.y=r[b+1],y.z=r[b+2],y.normalize().multiplyScalar(x),r[b+0]=y.x,r[b+1]=y.y,r[b+2]=y.z}function c(){let x=new D;for(let y=0;y<r.length;y+=3){x.x=r[y+0],x.y=r[y+1],x.z=r[y+2];let b=p(x)/2/Math.PI+.5,T=f(x)/Math.PI+.5;a.push(b,1-T)}g(),h()}function h(){for(let x=0;x<a.length;x+=6){let y=a[x+0],b=a[x+2],T=a[x+4],w=Math.max(y,b,T),P=Math.min(y,b,T);w>.9&&P<.1&&(y<.2&&(a[x+0]+=1),b<.2&&(a[x+2]+=1),T<.2&&(a[x+4]+=1))}}function u(x){r.push(x.x,x.y,x.z)}function d(x,y){let b=x*3;y.x=e[b+0],y.y=e[b+1],y.z=e[b+2]}function g(){let x=new D,y=new D,b=new D,T=new D,w=new oe,P=new oe,L=new oe;for(let M=0,v=0;M<r.length;M+=9,v+=6){x.set(r[M+0],r[M+1],r[M+2]),y.set(r[M+3],r[M+4],r[M+5]),b.set(r[M+6],r[M+7],r[M+8]),w.set(a[v+0],a[v+1]),P.set(a[v+2],a[v+3]),L.set(a[v+4],a[v+5]),T.copy(x).add(y).add(b).divideScalar(3);let I=p(T);m(w,v+0,x,I),m(P,v+2,y,I),m(L,v+4,b,I)}}function m(x,y,b,T){T<0&&x.x===1&&(a[y]=x.x-1),b.x===0&&b.z===0&&(a[y]=T/2/Math.PI+.5)}function p(x){return Math.atan2(x.z,-x.x)}function f(x){return Math.atan2(-x.y,Math.sqrt(x.x*x.x+x.z*x.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.vertices,e.indices,e.radius,e.details)}},da=class n extends ua{constructor(e=1,t=0){let i=(1+Math.sqrt(5))/2,s=1/i,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-i,0,-s,i,0,s,-i,0,s,i,-s,-i,0,-s,i,0,s,-i,0,s,i,0,-i,0,-s,i,0,-s,-i,0,s,i,0,s],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new n(e.radius,e.detail)}};var Sn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){je("Curve: .getPoint() not implemented.")}getPointAt(e,t){let i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],i,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)i=this.getPoint(a/e),r+=i.distanceTo(s),t.push(r),s=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let i=this.getLengths(),s=0,r=i.length,a;t?a=t:a=e*i[r-1];let A=0,o=r-1,l;for(;A<=o;)if(s=Math.floor(A+(o-A)/2),l=i[s]-a,l<0)A=s+1;else if(l>0)o=s-1;else{o=s;break}if(s=o,i[s]===a)return s/(r-1);let c=i[s],u=i[s+1]-c,d=(a-c)/u;return(s+d)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),A=this.getPoint(r),o=t||(a.isVector2?new oe:new D);return o.copy(A).sub(a).normalize(),o}getTangentAt(e,t){let i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){let i=new D,s=[],r=[],a=[],A=new D,o=new ct;for(let d=0;d<=e;d++){let g=d/e;s[d]=this.getTangentAt(g,new D)}r[0]=new D,a[0]=new D;let l=Number.MAX_VALUE,c=Math.abs(s[0].x),h=Math.abs(s[0].y),u=Math.abs(s[0].z);c<=l&&(l=c,i.set(1,0,0)),h<=l&&(l=h,i.set(0,1,0)),u<=l&&i.set(0,0,1),A.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],A),a[0].crossVectors(s[0],r[0]);for(let d=1;d<=e;d++){if(r[d]=r[d-1].clone(),a[d]=a[d-1].clone(),A.crossVectors(s[d-1],s[d]),A.length()>Number.EPSILON){A.normalize();let g=Math.acos(at(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(o.makeRotationAxis(A,g))}a[d].crossVectors(s[d],r[d])}if(t===!0){let d=Math.acos(at(r[0].dot(r[e]),-1,1));d/=e,s[0].dot(A.crossVectors(r[0],r[e]))>0&&(d=-d);for(let g=1;g<=e;g++)r[g].applyMatrix4(o.makeRotationAxis(s[g],d*g)),a[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},fr=class extends Sn{constructor(e=0,t=0,i=1,s=1,r=0,a=Math.PI*2,A=!1,o=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=A,this.aRotation=o}getPoint(e,t=new oe){let i=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let A=this.aStartAngle+e*r,o=this.aX+this.xRadius*Math.cos(A),l=this.aY+this.yRadius*Math.sin(A);if(this.aRotation!==0){let c=Math.cos(this.aRotation),h=Math.sin(this.aRotation),u=o-this.aX,d=l-this.aY;o=u*c-d*h+this.aX,l=u*h+d*c+this.aY}return i.set(o,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},KA=class extends fr{constructor(e,t,i,s,r,a){super(e,t,i,i,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function nh(){let n=0,e=0,t=0,i=0;function s(r,a,A,o){n=r,e=A,t=-3*r+3*a-2*A-o,i=2*r-2*a+A+o}return{initCatmullRom:function(r,a,A,o,l){s(a,A,l*(A-r),l*(o-a))},initNonuniformCatmullRom:function(r,a,A,o,l,c,h){let u=(a-r)/l-(A-r)/(l+c)+(A-a)/c,d=(A-a)/c-(o-a)/(c+h)+(o-A)/h;u*=c,d*=c,s(a,A,u,d)},calc:function(r){let a=r*r,A=a*r;return n+e*r+t*a+i*A}}}var LA=new D,_c=new nh,bc=new nh,Mc=new nh,QA=class extends Sn{constructor(e=[],t=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=s}getPoint(e,t=new D){let i=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,A=Math.floor(a),o=a-A;this.closed?A+=A>0?0:(Math.floor(Math.abs(A)/r)+1)*r:o===0&&A===r-1&&(A=r-2,o=1);let l,c;this.closed||A>0?l=s[(A-1)%r]:(LA.subVectors(s[0],s[1]).add(s[0]),l=LA);let h=s[A%r],u=s[(A+1)%r];if(this.closed||A+2<r?c=s[(A+2)%r]:(LA.subVectors(s[r-1],s[r-2]).add(s[r-1]),c=LA),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,g=Math.pow(l.distanceToSquared(h),d),m=Math.pow(h.distanceToSquared(u),d),p=Math.pow(u.distanceToSquared(c),d);m<1e-4&&(m=1),g<1e-4&&(g=m),p<1e-4&&(p=m),_c.initNonuniformCatmullRom(l.x,h.x,u.x,c.x,g,m,p),bc.initNonuniformCatmullRom(l.y,h.y,u.y,c.y,g,m,p),Mc.initNonuniformCatmullRom(l.z,h.z,u.z,c.z,g,m,p)}else this.curveType==="catmullrom"&&(_c.initCatmullRom(l.x,h.x,u.x,c.x,this.tension),bc.initCatmullRom(l.y,h.y,u.y,c.y,this.tension),Mc.initCatmullRom(l.z,h.z,u.z,c.z,this.tension));return i.set(_c.calc(o),bc.calc(o),Mc.calc(o)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new D().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Eu(n,e,t,i,s){let r=(i-e)*.5,a=(s-t)*.5,A=n*n,o=n*A;return(2*t-2*i+r+a)*o+(-3*t+3*i-2*r-a)*A+r*n+t}function t0(n,e){let t=1-n;return t*t*e}function n0(n,e){return 2*(1-n)*n*e}function i0(n,e){return n*n*e}function Xr(n,e,t,i){return t0(n,e)+n0(n,t)+i0(n,i)}function s0(n,e){let t=1-n;return t*t*t*e}function r0(n,e){let t=1-n;return 3*t*t*n*e}function a0(n,e){return 3*(1-n)*n*n*e}function A0(n,e){return n*n*n*e}function qr(n,e,t,i,s){return s0(n,e)+r0(n,t)+a0(n,i)+A0(n,s)}var fa=class extends Sn{constructor(e=new oe,t=new oe,i=new oe,s=new oe){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new oe){let i=t,s=this.v0,r=this.v1,a=this.v2,A=this.v3;return i.set(qr(e,s.x,r.x,a.x,A.x),qr(e,s.y,r.y,a.y,A.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},eo=class extends Sn{constructor(e=new D,t=new D,i=new D,s=new D){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new D){let i=t,s=this.v0,r=this.v1,a=this.v2,A=this.v3;return i.set(qr(e,s.x,r.x,a.x,A.x),qr(e,s.y,r.y,a.y,A.y),qr(e,s.z,r.z,a.z,A.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},pa=class extends Sn{constructor(e=new oe,t=new oe){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new oe){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new oe){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},to=class extends Sn{constructor(e=new D,t=new D){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new D){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new D){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ma=class extends Sn{constructor(e=new oe,t=new oe,i=new oe){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new oe){let i=t,s=this.v0,r=this.v1,a=this.v2;return i.set(Xr(e,s.x,r.x,a.x),Xr(e,s.y,r.y,a.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},no=class extends Sn{constructor(e=new D,t=new D,i=new D){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new D){let i=t,s=this.v0,r=this.v1,a=this.v2;return i.set(Xr(e,s.x,r.x,a.x),Xr(e,s.y,r.y,a.y),Xr(e,s.z,r.z,a.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ga=class extends Sn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new oe){let i=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),A=r-a,o=s[a===0?a:a-1],l=s[a],c=s[a>s.length-2?s.length-1:a+1],h=s[a>s.length-3?s.length-1:a+2];return i.set(Eu(A,o.x,l.x,c.x,h.x),Eu(A,o.y,l.y,c.y,h.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new oe().fromArray(s))}return this}},Rc=Object.freeze({__proto__:null,ArcCurve:KA,CatmullRomCurve3:QA,CubicBezierCurve:fa,CubicBezierCurve3:eo,EllipseCurve:fr,LineCurve:pa,LineCurve3:to,QuadraticBezierCurve:ma,QuadraticBezierCurve3:no,SplineCurve:ga}),io=class extends Sn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Rc[i](t,e))}return this}getPoint(e,t){let i=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=i){let a=s[r]-i,A=this.curves[r],o=A.getLength(),l=o===0?0:1-a/o;return A.getPointAt(l,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let i=0,s=this.curves.length;i<s;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],i;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],A=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,o=a.getPoints(A);for(let l=0;l<o.length;l++){let c=o[l];i&&i.equals(c)||(t.push(c),i=c)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let s=e.curves[t];this.curves.push(new Rc[s.type]().fromJSON(s))}return this}},xa=class extends io{constructor(e){super(),this.type="Path",this.currentPoint=new oe,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let i=new pa(this.currentPoint.clone(),new oe(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,s){let r=new ma(this.currentPoint.clone(),new oe(e,t),new oe(i,s));return this.curves.push(r),this.currentPoint.set(i,s),this}bezierCurveTo(e,t,i,s,r,a){let A=new fa(this.currentPoint.clone(),new oe(e,t),new oe(i,s),new oe(r,a));return this.curves.push(A),this.currentPoint.set(r,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),i=new ga(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,s,r,a){let A=this.currentPoint.x,o=this.currentPoint.y;return this.absarc(e+A,t+o,i,s,r,a),this}absarc(e,t,i,s,r,a){return this.absellipse(e,t,i,i,s,r,a),this}ellipse(e,t,i,s,r,a,A,o){let l=this.currentPoint.x,c=this.currentPoint.y;return this.absellipse(e+l,t+c,i,s,r,a,A,o),this}absellipse(e,t,i,s,r,a,A,o){let l=new fr(e,t,i,s,r,a,A,o);if(this.curves.length>0){let h=l.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(l);let c=l.getPoint(1);return this.currentPoint.copy(c),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},qi=class extends xa{constructor(e){super(e),this.uuid=Mi(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let i=0,s=this.holes.length;i<s;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let s=e.holes[t];this.holes.push(new xa().fromJSON(s))}return this}};function o0(n,e,t=2){let i=e&&e.length,s=i?e[0]*t:n.length,r=Td(n,0,s,t,!0),a=[];if(!r||r.next===r.prev)return a;let A,o,l;if(i&&(r=d0(n,e,r,t)),n.length>80*t){A=n[0],o=n[1];let c=A,h=o;for(let u=t;u<s;u+=t){let d=n[u],g=n[u+1];d<A&&(A=d),g<o&&(o=g),d>c&&(c=d),g>h&&(h=g)}l=Math.max(c-A,h-o),l=l!==0?32767/l:0}return ya(r,a,t,A,o,l,0),a}function Td(n,e,t,i,s){let r;if(s===w0(n,e,t,i)>0)for(let a=e;a<t;a+=i)r=Cu(a/i|0,n[a],n[a+1],r);else for(let a=t-i;a>=e;a-=i)r=Cu(a/i|0,n[a],n[a+1],r);return r&&pr(r,r.next)&&(_a(r),r=r.next),r}function vs(n,e){if(!n)return n;e||(e=n);let t=n,i;do if(i=!1,!t.steiner&&(pr(t,t.next)||Nt(t.prev,t,t.next)===0)){if(_a(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function ya(n,e,t,i,s,r,a){if(!n)return;!a&&r&&x0(n,i,s,r);let A=n;for(;n.prev!==n.next;){let o=n.prev,l=n.next;if(r?c0(n,i,s,r):l0(n)){e.push(o.i,n.i,l.i),_a(n),n=l.next,A=l.next;continue}if(n=l,n===A){a?a===1?(n=h0(vs(n),e),ya(n,e,t,i,s,r,2)):a===2&&u0(n,e,t,i,s,r):ya(vs(n),e,t,i,s,r,1);break}}}function l0(n){let e=n.prev,t=n,i=n.next;if(Nt(e,t,i)>=0)return!1;let s=e.x,r=t.x,a=i.x,A=e.y,o=t.y,l=i.y,c=Math.min(s,r,a),h=Math.min(A,o,l),u=Math.max(s,r,a),d=Math.max(A,o,l),g=i.next;for(;g!==e;){if(g.x>=c&&g.x<=u&&g.y>=h&&g.y<=d&&Wr(s,A,r,o,a,l,g.x,g.y)&&Nt(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function c0(n,e,t,i){let s=n.prev,r=n,a=n.next;if(Nt(s,r,a)>=0)return!1;let A=s.x,o=r.x,l=a.x,c=s.y,h=r.y,u=a.y,d=Math.min(A,o,l),g=Math.min(c,h,u),m=Math.max(A,o,l),p=Math.max(c,h,u),f=Ic(d,g,e,t,i),x=Ic(m,p,e,t,i),y=n.prevZ,b=n.nextZ;for(;y&&y.z>=f&&b&&b.z<=x;){if(y.x>=d&&y.x<=m&&y.y>=g&&y.y<=p&&y!==s&&y!==a&&Wr(A,c,o,h,l,u,y.x,y.y)&&Nt(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=d&&b.x<=m&&b.y>=g&&b.y<=p&&b!==s&&b!==a&&Wr(A,c,o,h,l,u,b.x,b.y)&&Nt(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=f;){if(y.x>=d&&y.x<=m&&y.y>=g&&y.y<=p&&y!==s&&y!==a&&Wr(A,c,o,h,l,u,y.x,y.y)&&Nt(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=x;){if(b.x>=d&&b.x<=m&&b.y>=g&&b.y<=p&&b!==s&&b!==a&&Wr(A,c,o,h,l,u,b.x,b.y)&&Nt(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function h0(n,e){let t=n;do{let i=t.prev,s=t.next.next;!pr(i,s)&&Cd(i,t,t.next,s)&&va(i,s)&&va(s,i)&&(e.push(i.i,t.i,s.i),_a(t),_a(t.next),t=n=s),t=t.next}while(t!==n);return vs(t)}function u0(n,e,t,i,s,r){let a=n;do{let A=a.next.next;for(;A!==a.prev;){if(a.i!==A.i&&_0(a,A)){let o=Pd(a,A);a=vs(a,a.next),o=vs(o,o.next),ya(a,e,t,i,s,r,0),ya(o,e,t,i,s,r,0);return}A=A.next}a=a.next}while(a!==n)}function d0(n,e,t,i){let s=[];for(let r=0,a=e.length;r<a;r++){let A=e[r]*i,o=r<a-1?e[r+1]*i:n.length,l=Td(n,A,o,i,!1);l===l.next&&(l.steiner=!0),s.push(v0(l))}s.sort(f0);for(let r=0;r<s.length;r++)t=p0(s[r],t);return t}function f0(n,e){let t=n.x-e.x;if(t===0&&(t=n.y-e.y,t===0)){let i=(n.next.y-n.y)/(n.next.x-n.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=i-s}return t}function p0(n,e){let t=m0(n,e);if(!t)return e;let i=Pd(t,n);return vs(i,i.next),vs(t,t.next)}function m0(n,e){let t=e,i=n.x,s=n.y,r=-1/0,a;if(pr(n,t))return t;do{if(pr(n,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let h=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(h<=i&&h>r&&(r=h,a=t.x<t.next.x?t:t.next,h===i))return a}t=t.next}while(t!==e);if(!a)return null;let A=a,o=a.x,l=a.y,c=1/0;t=a;do{if(i>=t.x&&t.x>=o&&i!==t.x&&Ed(s<l?i:r,s,o,l,s<l?r:i,s,t.x,t.y)){let h=Math.abs(s-t.y)/(i-t.x);va(t,n)&&(h<c||h===c&&(t.x>a.x||t.x===a.x&&g0(a,t)))&&(a=t,c=h)}t=t.next}while(t!==A);return a}function g0(n,e){return Nt(n.prev,n,e.prev)<0&&Nt(e.next,n,n.next)<0}function x0(n,e,t,i){let s=n;do s.z===0&&(s.z=Ic(s.x,s.y,e,t,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,y0(s)}function y0(n){let e,t=1;do{let i=n,s;n=null;let r=null;for(e=0;i;){e++;let a=i,A=0;for(let l=0;l<t&&(A++,a=a.nextZ,!!a);l++);let o=t;for(;A>0||o>0&&a;)A!==0&&(o===0||!a||i.z<=a.z)?(s=i,i=i.nextZ,A--):(s=a,a=a.nextZ,o--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;i=a}r.nextZ=null,t*=2}while(e>1);return n}function Ic(n,e,t,i,s){return n=(n-t)*s|0,e=(e-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,n|e<<1}function v0(n){let e=n,t=n;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==n);return t}function Ed(n,e,t,i,s,r,a,A){return(s-a)*(e-A)>=(n-a)*(r-A)&&(n-a)*(i-A)>=(t-a)*(e-A)&&(t-a)*(r-A)>=(s-a)*(i-A)}function Wr(n,e,t,i,s,r,a,A){return!(n===a&&e===A)&&Ed(n,e,t,i,s,r,a,A)}function _0(n,e){return n.next.i!==e.i&&n.prev.i!==e.i&&!b0(n,e)&&(va(n,e)&&va(e,n)&&M0(n,e)&&(Nt(n.prev,n,e.prev)||Nt(n,e.prev,e))||pr(n,e)&&Nt(n.prev,n,n.next)>0&&Nt(e.prev,e,e.next)>0)}function Nt(n,e,t){return(e.y-n.y)*(t.x-e.x)-(e.x-n.x)*(t.y-e.y)}function pr(n,e){return n.x===e.x&&n.y===e.y}function Cd(n,e,t,i){let s=UA(Nt(n,e,t)),r=UA(Nt(n,e,i)),a=UA(Nt(t,i,n)),A=UA(Nt(t,i,e));return!!(s!==r&&a!==A||s===0&&NA(n,t,e)||r===0&&NA(n,i,e)||a===0&&NA(t,n,i)||A===0&&NA(t,e,i))}function NA(n,e,t){return e.x<=Math.max(n.x,t.x)&&e.x>=Math.min(n.x,t.x)&&e.y<=Math.max(n.y,t.y)&&e.y>=Math.min(n.y,t.y)}function UA(n){return n>0?1:n<0?-1:0}function b0(n,e){let t=n;do{if(t.i!==n.i&&t.next.i!==n.i&&t.i!==e.i&&t.next.i!==e.i&&Cd(t,t.next,n,e))return!0;t=t.next}while(t!==n);return!1}function va(n,e){return Nt(n.prev,n,n.next)<0?Nt(n,e,n.next)>=0&&Nt(n,n.prev,e)>=0:Nt(n,e,n.prev)<0||Nt(n,n.next,e)<0}function M0(n,e){let t=n,i=!1,s=(n.x+e.x)/2,r=(n.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==n);return i}function Pd(n,e){let t=Dc(n.i,n.x,n.y),i=Dc(e.i,e.x,e.y),s=n.next,r=e.prev;return n.next=e,e.prev=n,t.next=s,s.prev=t,i.next=t,t.prev=i,r.next=i,i.prev=r,i}function Cu(n,e,t,i){let s=Dc(n,e,t);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function _a(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function Dc(n,e,t){return{i:n,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function w0(n,e,t,i){let s=0;for(let r=e,a=t-i;r<t;r+=i)s+=(n[a]-n[r])*(n[r+1]+n[a+1]),a=r;return s}var Lc=class{static triangulate(e,t,i=2){return o0(e,t,i)}},ti=class n{static area(e){let t=e.length,i=0;for(let s=t-1,r=0;r<t;s=r++)i+=e[s].x*e[r].y-e[r].x*e[s].y;return i*.5}static isClockWise(e){return n.area(e)<0}static triangulateShape(e,t){let i=[],s=[],r=[];Pu(e),Ru(i,e);let a=e.length;t.forEach(Pu);for(let o=0;o<t.length;o++)s.push(a),a+=t[o].length,Ru(i,t[o]);let A=Lc.triangulate(i,s);for(let o=0;o<A.length;o+=3)r.push(A.slice(o,o+3));return r}};function Pu(n){let e=n.length;e>2&&n[e-1].equals(n[0])&&n.pop()}function Ru(n,e){for(let t=0;t<e.length;t++)n.push(e[t].x),n.push(e[t].y)}var ba=class n extends _t{constructor(e=new qi([new oe(.5,.5),new oe(-.5,.5),new oe(-.5,-.5),new oe(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let i=this,s=[],r=[];for(let A=0,o=e.length;A<o;A++){let l=e[A];a(l)}this.setAttribute("position",new rt(s,3)),this.setAttribute("uv",new rt(r,2)),this.computeVertexNormals();function a(A){let o=[],l=t.curveSegments!==void 0?t.curveSegments:12,c=t.steps!==void 0?t.steps:1,h=t.depth!==void 0?t.depth:1,u=t.bevelEnabled!==void 0?t.bevelEnabled:!0,d=t.bevelThickness!==void 0?t.bevelThickness:.2,g=t.bevelSize!==void 0?t.bevelSize:d-.1,m=t.bevelOffset!==void 0?t.bevelOffset:0,p=t.bevelSegments!==void 0?t.bevelSegments:3,f=t.extrudePath,x=t.UVGenerator!==void 0?t.UVGenerator:S0,y,b=!1,T,w,P,L;f&&(y=f.getSpacedPoints(c),b=!0,u=!1,T=f.computeFrenetFrames(c,!1),w=new D,P=new D,L=new D),u||(p=0,d=0,g=0,m=0);let M=A.extractPoints(l),v=M.shape,I=M.holes;if(!ti.isClockWise(v)){v=v.reverse();for(let se=0,C=I.length;se<C;se++){let ne=I[se];ti.isClockWise(ne)&&(I[se]=ne.reverse())}}function F(se){let ne=10000000000000001e-36,le=se[0];for(let de=1;de<=se.length;de++){let ae=de%se.length,Pe=se[ae],ge=Pe.x-le.x,Te=Pe.y-le.y,E=ge*ge+Te*Te,_=Math.max(Math.abs(Pe.x),Math.abs(Pe.y),Math.abs(le.x),Math.abs(le.y)),z=ne*_*_;if(E<=z){se.splice(ae,1),de--;continue}le=Pe}}F(v),I.forEach(F);let H=I.length,V=v;for(let se=0;se<H;se++){let C=I[se];v=v.concat(C)}function G(se,C,ne){return C||nt("ExtrudeGeometry: vec does not exist"),se.clone().addScaledVector(C,ne)}let j=v.length;function W(se,C,ne){let le,de,ae,Pe=se.x-C.x,ge=se.y-C.y,Te=ne.x-se.x,E=ne.y-se.y,_=Pe*Pe+ge*ge,z=Pe*E-ge*Te;if(Math.abs(z)>Number.EPSILON){let Y=Math.sqrt(_),K=Math.sqrt(Te*Te+E*E),$=C.x-ge/Y,Ne=C.y+Pe/Y,xe=ne.x-E/K,ke=ne.y+Te/K,De=((xe-$)*E-(ke-Ne)*Te)/(Pe*E-ge*Te);le=$+Pe*De-se.x,de=Ne+ge*De-se.y;let re=le*le+de*de;if(re<=2)return new oe(le,de);ae=Math.sqrt(re/2)}else{let Y=!1;Pe>Number.EPSILON?Te>Number.EPSILON&&(Y=!0):Pe<-Number.EPSILON?Te<-Number.EPSILON&&(Y=!0):Math.sign(ge)===Math.sign(E)&&(Y=!0),Y?(le=-ge,de=Pe,ae=Math.sqrt(_)):(le=Pe,de=ge,ae=Math.sqrt(_/2))}return new oe(le/ae,de/ae)}let te=[];for(let se=0,C=V.length,ne=C-1,le=se+1;se<C;se++,ne++,le++)ne===C&&(ne=0),le===C&&(le=0),te[se]=W(V[se],V[ne],V[le]);let ie=[],Me,tt=te.concat();for(let se=0,C=H;se<C;se++){let ne=I[se];Me=[];for(let le=0,de=ne.length,ae=de-1,Pe=le+1;le<de;le++,ae++,Pe++)ae===de&&(ae=0),Pe===de&&(Pe=0),Me[le]=W(ne[le],ne[ae],ne[Pe]);ie.push(Me),tt=tt.concat(Me)}let ot;if(p===0)ot=ti.triangulateShape(V,I);else{let se=[],C=[];for(let ne=0;ne<p;ne++){let le=ne/p,de=d*Math.cos(le*Math.PI/2),ae=g*Math.sin(le*Math.PI/2)+m;for(let Pe=0,ge=V.length;Pe<ge;Pe++){let Te=G(V[Pe],te[Pe],ae);He(Te.x,Te.y,-de),le===0&&se.push(Te)}for(let Pe=0,ge=H;Pe<ge;Pe++){let Te=I[Pe];Me=ie[Pe];let E=[];for(let _=0,z=Te.length;_<z;_++){let Y=G(Te[_],Me[_],ae);He(Y.x,Y.y,-de),le===0&&E.push(Y)}le===0&&C.push(E)}}ot=ti.triangulateShape(se,C)}let ft=ot.length,pt=g+m;for(let se=0;se<j;se++){let C=u?G(v[se],tt[se],pt):v[se];b?(P.copy(T.normals[0]).multiplyScalar(C.x),w.copy(T.binormals[0]).multiplyScalar(C.y),L.copy(y[0]).add(P).add(w),He(L.x,L.y,L.z)):He(C.x,C.y,0)}for(let se=1;se<=c;se++)for(let C=0;C<j;C++){let ne=u?G(v[C],tt[C],pt):v[C];b?(P.copy(T.normals[se]).multiplyScalar(ne.x),w.copy(T.binormals[se]).multiplyScalar(ne.y),L.copy(y[se]).add(P).add(w),He(L.x,L.y,L.z)):He(ne.x,ne.y,h/c*se)}for(let se=p-1;se>=0;se--){let C=se/p,ne=d*Math.cos(C*Math.PI/2),le=g*Math.sin(C*Math.PI/2)+m;for(let de=0,ae=V.length;de<ae;de++){let Pe=G(V[de],te[de],le);He(Pe.x,Pe.y,h+ne)}for(let de=0,ae=I.length;de<ae;de++){let Pe=I[de];Me=ie[de];for(let ge=0,Te=Pe.length;ge<Te;ge++){let E=G(Pe[ge],Me[ge],le);b?He(E.x,E.y+y[c-1].y,y[c-1].x+ne):He(E.x,E.y,h+ne)}}}Z(),ee();function Z(){let se=s.length/3;if(u){let C=0,ne=j*C;for(let le=0;le<ft;le++){let de=ot[le];Le(de[2]+ne,de[1]+ne,de[0]+ne)}C=c+p*2,ne=j*C;for(let le=0;le<ft;le++){let de=ot[le];Le(de[0]+ne,de[1]+ne,de[2]+ne)}}else{for(let C=0;C<ft;C++){let ne=ot[C];Le(ne[2],ne[1],ne[0])}for(let C=0;C<ft;C++){let ne=ot[C];Le(ne[0]+j*c,ne[1]+j*c,ne[2]+j*c)}}i.addGroup(se,s.length/3-se,0)}function ee(){let se=s.length/3,C=0;Ee(V,C),C+=V.length;for(let ne=0,le=I.length;ne<le;ne++){let de=I[ne];Ee(de,C),C+=de.length}i.addGroup(se,s.length/3-se,1)}function Ee(se,C){let ne=se.length;for(;--ne>=0;){let le=ne,de=ne-1;de<0&&(de=se.length-1);for(let ae=0,Pe=c+p*2;ae<Pe;ae++){let ge=j*ae,Te=j*(ae+1),E=C+le+ge,_=C+de+ge,z=C+de+Te,Y=C+le+Te;st(E,_,z,Y)}}}function He(se,C,ne){o.push(se),o.push(C),o.push(ne)}function Le(se,C,ne){Mt(se),Mt(C),Mt(ne);let le=s.length/3,de=x.generateTopUV(i,s,le-3,le-2,le-1);$e(de[0]),$e(de[1]),$e(de[2])}function st(se,C,ne,le){Mt(se),Mt(C),Mt(le),Mt(C),Mt(ne),Mt(le);let de=s.length/3,ae=x.generateSideWallUV(i,s,de-6,de-3,de-2,de-1);$e(ae[0]),$e(ae[1]),$e(ae[3]),$e(ae[1]),$e(ae[2]),$e(ae[3])}function Mt(se){s.push(o[se*3+0]),s.push(o[se*3+1]),s.push(o[se*3+2])}function $e(se){r.push(se.x),r.push(se.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,i=this.parameters.options;return T0(t,i,e)}static fromJSON(e,t){let i=[];for(let r=0,a=e.shapes.length;r<a;r++){let A=t[e.shapes[r]];i.push(A)}let s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new Rc[s.type]().fromJSON(s)),new n(i,e.options)}},S0={generateTopUV:function(n,e,t,i,s){let r=e[t*3],a=e[t*3+1],A=e[i*3],o=e[i*3+1],l=e[s*3],c=e[s*3+1];return[new oe(r,a),new oe(A,o),new oe(l,c)]},generateSideWallUV:function(n,e,t,i,s,r){let a=e[t*3],A=e[t*3+1],o=e[t*3+2],l=e[i*3],c=e[i*3+1],h=e[i*3+2],u=e[s*3],d=e[s*3+1],g=e[s*3+2],m=e[r*3],p=e[r*3+1],f=e[r*3+2];return Math.abs(A-c)<Math.abs(a-l)?[new oe(a,1-o),new oe(l,1-h),new oe(u,1-g),new oe(m,1-f)]:[new oe(A,1-o),new oe(c,1-h),new oe(d,1-g),new oe(p,1-f)]}};function T0(n,e,t){if(t.shapes=[],Array.isArray(n))for(let i=0,s=n.length;i<s;i++){let r=n[i];t.shapes.push(r.uuid)}else t.shapes.push(n.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var ri=class n extends ua{constructor(e=1,t=0){let i=(1+Math.sqrt(5))/2,s=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new n(e.radius,e.detail)}};var Ma=class n extends _t{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,a=t/2,A=Math.floor(i),o=Math.floor(s),l=A+1,c=o+1,h=e/A,u=t/o,d=[],g=[],m=[],p=[];for(let f=0;f<c;f++){let x=f*u-a;for(let y=0;y<l;y++){let b=y*h-r;g.push(b,-x,0),m.push(0,0,1),p.push(y/A),p.push(1-f/o)}}for(let f=0;f<o;f++)for(let x=0;x<A;x++){let y=x+l*f,b=x+l*(f+1),T=x+1+l*(f+1),w=x+1+l*f;d.push(y,b,w),d.push(b,T,w)}this.setIndex(d),this.setAttribute("position",new rt(g,3)),this.setAttribute("normal",new rt(m,3)),this.setAttribute("uv",new rt(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}},wa=class n extends _t{constructor(e=.5,t=1,i=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:a},i=Math.max(3,i),s=Math.max(1,s);let A=[],o=[],l=[],c=[],h=e,u=(t-e)/s,d=new D,g=new oe;for(let m=0;m<=s;m++){for(let p=0;p<=i;p++){let f=r+p/i*a;d.x=h*Math.cos(f),d.y=h*Math.sin(f),o.push(d.x,d.y,d.z),l.push(0,0,1),g.x=(d.x/t+1)/2,g.y=(d.y/t+1)/2,c.push(g.x,g.y)}h+=u}for(let m=0;m<s;m++){let p=m*(i+1);for(let f=0;f<i;f++){let x=f+p,y=x,b=x+i+1,T=x+i+2,w=x+1;A.push(y,b,w),A.push(b,T,w)}}this.setIndex(A),this.setAttribute("position",new rt(o,3)),this.setAttribute("normal",new rt(l,3)),this.setAttribute("uv",new rt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}},Sa=class n extends _t{constructor(e=new qi([new oe(0,.5),new oe(-.5,-.5),new oe(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let i=[],s=[],r=[],a=[],A=0,o=0;if(Array.isArray(e)===!1)l(e);else for(let c=0;c<e.length;c++)l(e[c]),this.addGroup(A,o,c),A+=o,o=0;this.setIndex(i),this.setAttribute("position",new rt(s,3)),this.setAttribute("normal",new rt(r,3)),this.setAttribute("uv",new rt(a,2));function l(c){let h=s.length/3,u=c.extractPoints(t),d=u.shape,g=u.holes;ti.isClockWise(d)===!1&&(d=d.reverse());for(let p=0,f=g.length;p<f;p++){let x=g[p];ti.isClockWise(x)===!0&&(g[p]=x.reverse())}let m=ti.triangulateShape(d,g);for(let p=0,f=g.length;p<f;p++){let x=g[p];d=d.concat(x)}for(let p=0,f=d.length;p<f;p++){let x=d[p];s.push(x.x,x.y,0),r.push(0,0,1),a.push(x.x,x.y)}for(let p=0,f=m.length;p<f;p++){let x=m[p],y=x[0]+h,b=x[1]+h,T=x[2]+h;i.push(y,b,T),o+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return E0(t,e)}static fromJSON(e,t){let i=[];for(let s=0,r=e.shapes.length;s<r;s++){let a=t[e.shapes[s]];i.push(a)}return new n(i,e.curveSegments)}};function E0(n,e){if(e.shapes=[],Array.isArray(n))for(let t=0,i=n.length;t<i;t++){let s=n[t];e.shapes.push(s.uuid)}else e.shapes.push(n.uuid);return e}var ai=class n extends _t{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,a=0,A=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:A},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let o=Math.min(a+A,Math.PI),l=0,c=[],h=new D,u=new D,d=[],g=[],m=[],p=[];for(let f=0;f<=i;f++){let x=[],y=f/i,b=0;f===0&&a===0?b=.5/t:f===i&&o===Math.PI&&(b=-.5/t);for(let T=0;T<=t;T++){let w=T/t;h.x=-e*Math.cos(s+w*r)*Math.sin(a+y*A),h.y=e*Math.cos(a+y*A),h.z=e*Math.sin(s+w*r)*Math.sin(a+y*A),g.push(h.x,h.y,h.z),u.copy(h).normalize(),m.push(u.x,u.y,u.z),p.push(w+b,1-y),x.push(l++)}c.push(x)}for(let f=0;f<i;f++)for(let x=0;x<t;x++){let y=c[f][x+1],b=c[f][x],T=c[f+1][x],w=c[f+1][x+1];(f!==0||a>0)&&d.push(y,b,w),(f!==i-1||o<Math.PI)&&d.push(b,T,w)}this.setIndex(d),this.setAttribute("position",new rt(g,3)),this.setAttribute("normal",new rt(m,3)),this.setAttribute("uv",new rt(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var qn=class n extends _t{constructor(e=1,t=.4,i=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:s,arc:r},i=Math.floor(i),s=Math.floor(s);let a=[],A=[],o=[],l=[],c=new D,h=new D,u=new D;for(let d=0;d<=i;d++)for(let g=0;g<=s;g++){let m=g/s*r,p=d/i*Math.PI*2;h.x=(e+t*Math.cos(p))*Math.cos(m),h.y=(e+t*Math.cos(p))*Math.sin(m),h.z=t*Math.sin(p),A.push(h.x,h.y,h.z),c.x=e*Math.cos(m),c.y=e*Math.sin(m),u.subVectors(h,c).normalize(),o.push(u.x,u.y,u.z),l.push(g/s),l.push(d/i)}for(let d=1;d<=i;d++)for(let g=1;g<=s;g++){let m=(s+1)*d+g-1,p=(s+1)*(d-1)+g-1,f=(s+1)*(d-1)+g,x=(s+1)*d+g;a.push(m,p,x),a.push(p,f,x)}this.setIndex(a),this.setAttribute("position",new rt(A,3)),this.setAttribute("normal",new rt(o,3)),this.setAttribute("uv",new rt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var Tn=class extends Xn{constructor(e){super(),this.isMeshToonMaterial=!0,this.defines={TOON:""},this.type="MeshToonMaterial",this.color=new Ve(16777215),this.map=null,this.gradientMap=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ve(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Jc,this.normalScale=new oe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.gradientMap=e.gradientMap,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.alphaMap=e.alphaMap,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var so=class extends Xn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=hd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},ro=class extends Xn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};var Ta=class extends aa{constructor(e){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(e)}copy(e){return super.copy(e),this.scale=e.scale,this.dashSize=e.dashSize,this.gapSize=e.gapSize,this}};function FA(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function C0(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}var _s=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let a;t:{i:if(!(e<s)){for(let A=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===A)break;if(r=s,s=t[++i],e<s)break e}a=t.length;break t}if(!(e>=r)){let A=t[1];e<A&&(i=2,r=A);for(let o=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===o)break;if(s=r,r=t[--i-1],e>=r)break e}a=i,i=0;break t}break n}for(;i<a;){let A=i+a>>>1;e<t[A]?a=A:i=A+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=i[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},ao=class extends _s{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Sc,endingEnd:Sc}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,a=e+1,A=s[r],o=s[a];if(A===void 0)switch(this.getSettings_().endingStart){case Tc:r=e,A=2*t-i;break;case Ec:r=s.length-2,A=t+s[r]-s[r+1];break;default:r=e,A=i}if(o===void 0)switch(this.getSettings_().endingEnd){case Tc:a=e,o=2*i-t;break;case Ec:a=1,o=i+s[1]-s[0];break;default:a=e-1,o=t}let l=(i-t)*.5,c=this.valueSize;this._weightPrev=l/(t-A),this._weightNext=l/(o-i),this._offsetPrev=r*c,this._offsetNext=a*c}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,A=this.valueSize,o=e*A,l=o-A,c=this._offsetPrev,h=this._offsetNext,u=this._weightPrev,d=this._weightNext,g=(i-t)/(s-t),m=g*g,p=m*g,f=-u*p+2*u*m-u*g,x=(1+u)*p+(-1.5-2*u)*m+(-.5+u)*g+1,y=(-1-d)*p+(1.5+d)*m+.5*g,b=d*p-d*m;for(let T=0;T!==A;++T)r[T]=f*a[c+T]+x*a[l+T]+y*a[o+T]+b*a[h+T];return r}},Ao=class extends _s{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,A=this.valueSize,o=e*A,l=o-A,c=(i-t)/(s-t),h=1-c;for(let u=0;u!==A;++u)r[u]=a[l+u]*h+a[o+u]*c;return r}},oo=class extends _s{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},En=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=FA(t,this.TimeBufferType),this.values=FA(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:FA(e.times,Array),values:FA(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s)}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new oo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ao(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ao(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case $r:t=this.InterpolantFactoryMethodDiscrete;break;case VA:t=this.InterpolantFactoryMethodLinear;break;case BA:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return je("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return $r;case this.InterpolantFactoryMethodLinear:return VA;case this.InterpolantFactoryMethodSmooth:return BA}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e}return this}trim(e,t){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<e;)++r;for(;a!==-1&&i[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let A=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*A,a*A)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(nt("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(nt("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let A=0;A!==r;A++){let o=i[A];if(typeof o=="number"&&isNaN(o)){nt("KeyframeTrack: Time is not a valid number.",this,A,o),e=!1;break}if(a!==null&&a>o){nt("KeyframeTrack: Out of order keys.",this,A,o,a),e=!1;break}a=o}if(s!==void 0&&C0(s))for(let A=0,o=s.length;A!==o;++A){let l=s[A];if(isNaN(l)){nt("KeyframeTrack: Value is not a valid number.",this,A,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===BA,r=e.length-1,a=1;for(let A=1;A<r;++A){let o=!1,l=e[A],c=e[A+1];if(l!==c&&(A!==1||l!==e[0]))if(s)o=!0;else{let h=A*i,u=h-i,d=h+i;for(let g=0;g!==i;++g){let m=t[h+g];if(m!==t[u+g]||m!==t[d+g]){o=!0;break}}}if(o){if(A!==a){e[a]=e[A];let h=A*i,u=a*i;for(let d=0;d!==i;++d)t[u+d]=t[h+d]}++a}}if(r>0){e[a]=e[r];for(let A=r*i,o=a*i,l=0;l!==i;++l)t[o+l]=t[A+l];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};En.prototype.ValueTypeName="";En.prototype.TimeBufferType=Float32Array;En.prototype.ValueBufferType=Float32Array;En.prototype.DefaultInterpolation=VA;var $i=class extends En{constructor(e,t,i){super(e,t,i)}};$i.prototype.ValueTypeName="bool";$i.prototype.ValueBufferType=Array;$i.prototype.DefaultInterpolation=$r;$i.prototype.InterpolantFactoryMethodLinear=void 0;$i.prototype.InterpolantFactoryMethodSmooth=void 0;var lo=class extends En{constructor(e,t,i,s){super(e,t,i,s)}};lo.prototype.ValueTypeName="color";var co=class extends En{constructor(e,t,i,s){super(e,t,i,s)}};co.prototype.ValueTypeName="number";var ho=class extends _s{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,A=this.valueSize,o=(i-t)/(s-t),l=e*A;for(let c=l+A;l!==c;l+=4)fn.slerpFlat(r,0,a,l-A,a,l,o);return r}},Ea=class extends En{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new ho(this.times,this.values,this.getValueSize(),e)}};Ea.prototype.ValueTypeName="quaternion";Ea.prototype.InterpolantFactoryMethodSmooth=void 0;var Yi=class extends En{constructor(e,t,i){super(e,t,i)}};Yi.prototype.ValueTypeName="string";Yi.prototype.ValueBufferType=Array;Yi.prototype.DefaultInterpolation=$r;Yi.prototype.InterpolantFactoryMethodLinear=void 0;Yi.prototype.InterpolantFactoryMethodSmooth=void 0;var uo=class extends En{constructor(e,t,i,s){super(e,t,i,s)}};uo.prototype.ValueTypeName="vector";var fo=class{constructor(e,t,i){let s=this,r=!1,a=0,A=0,o,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(c){A++,r===!1&&s.onStart!==void 0&&s.onStart(c,a,A),r=!0},this.itemEnd=function(c){a++,s.onProgress!==void 0&&s.onProgress(c,a,A),a===A&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(c){s.onError!==void 0&&s.onError(c)},this.resolveURL=function(c){return o?o(c):c},this.setURLModifier=function(c){return o=c,this},this.addHandler=function(c,h){return l.push(c,h),this},this.removeHandler=function(c){let h=l.indexOf(c);return h!==-1&&l.splice(h,2),this},this.getHandler=function(c){for(let h=0,u=l.length;h<u;h+=2){let d=l[h],g=l[h+1];if(d.global&&(d.lastIndex=0),d.test(c))return g}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Rd=new fo,po=class{constructor(e){this.manager=e!==void 0?e:Rd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};po.DEFAULT_MATERIAL_NAME="__DEFAULT";var Ca=class extends Rt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ve(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},mr=class extends Ca{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Rt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ve(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},wc=new ct,Iu=new D,Du=new D,Nc=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new oe(512,512),this.mapType=$n,this.map=null,this.mapPass=null,this.matrix=new ct,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ur,this._frameExtents=new oe(1,1),this._viewportCount=1,this._viewports=[new Ut(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,i=this.matrix;Iu.setFromMatrixPosition(e.matrixWorld),t.position.copy(Iu),Du.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Du),t.updateMatrixWorld(),wc.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(wc,t.coordinateSystem,t.reversedDepth),t.reversedDepth?i.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(wc)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var Pa=class extends ta{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,a=i+e,A=s+t,o=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,c=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,A-=c*this.view.offsetY,o=A-c*this.view.height}this.projectionMatrix.makeOrthographic(r,a,A,o,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Uc=class extends Nc{constructor(){super(new Pa(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},gr=class extends Ca{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Rt.DEFAULT_UP),this.updateMatrix(),this.target=new Rt,this.shadow=new Uc}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var mo=class extends tn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var ih="\\[\\]\\.:\\/",P0=new RegExp("["+ih+"]","g"),sh="[^"+ih+"]",R0="[^"+ih.replace("\\.","")+"]",I0=/((?:WC+[\/:])*)/.source.replace("WC",sh),D0=/(WCOD+)?/.source.replace("WCOD",R0),L0=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",sh),N0=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",sh),U0=new RegExp("^"+I0+D0+L0+N0+"$"),F0=["material","materials","bones","map"],Fc=class{constructor(e,t,i){let s=i||Ct.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},Ct=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(P0,"")}static parseTrackName(e){let t=U0.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);F0.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let a=0;a<r.length;a++){let A=r[a];if(A.name===t||A.uuid===t)return A;let o=i(A.children);if(o)return o}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){je("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let l=t.objectIndex;switch(i){case"materials":if(!e.material){nt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){nt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){nt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let c=0;c<e.length;c++)if(e[c].name===l){l=c;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){nt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){nt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){nt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(l!==void 0){if(e[l]===void 0){nt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let a=e[s];if(a===void 0){let l=t.nodeName;nt("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let A=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?A=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(A=this.Versioning.MatrixWorldNeedsUpdate);let o=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){nt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){nt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}o=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(o=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(o=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[o],this.setValue=this.SetterByBindingTypeAndVersioning[o][A]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ct.Composite=Fc;Ct.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ct.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ct.prototype.GetterByBindingType=[Ct.prototype._getValue_direct,Ct.prototype._getValue_array,Ct.prototype._getValue_arrayElement,Ct.prototype._getValue_toArray];Ct.prototype.SetterByBindingTypeAndVersioning=[[Ct.prototype._setValue_direct,Ct.prototype._setValue_direct_setNeedsUpdate,Ct.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ct.prototype._setValue_array,Ct.prototype._setValue_array_setNeedsUpdate,Ct.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ct.prototype._setValue_arrayElement,Ct.prototype._setValue_arrayElement_setNeedsUpdate,Ct.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ct.prototype._setValue_fromArray,Ct.prototype._setValue_fromArray_setNeedsUpdate,Ct.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Z_=new Float32Array(1);var Lu=new ct,Ra=class{constructor(e,t,i=0,s=1/0){this.ray=new xs(e,t),this.near=i,this.far=s,this.camera=null,this.layers=new ar,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):nt("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Lu.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Lu),this}intersectObject(e,t=!0,i=[]){return Bc(e,this,i,t),i.sort(Nu),i}intersectObjects(e,t=!0,i=[]){for(let s=0,r=e.length;s<r;s++)Bc(e[s],this,i,t);return i.sort(Nu),i}};function Nu(n,e){return n.distance-e.distance}function Bc(n,e,t,i){let s=!0;if(n.layers.test(e.layers)&&n.raycast(e,t)===!1&&(s=!1),s===!0&&i===!0){let r=n.children;for(let a=0,A=r.length;a<A;a++)Bc(r[a],e,t,!0)}}function rh(n,e,t,i){let s=B0(i);switch(t){case jc:return n*e;case Io:return n*e/s.components*s.byteLength;case Do:return n*e/s.components*s.byteLength;case Lo:return n*e*2/s.components*s.byteLength;case No:return n*e*2/s.components*s.byteLength;case Zc:return n*e*3/s.components*s.byteLength;case Fn:return n*e*4/s.components*s.byteLength;case Uo:return n*e*4/s.components*s.byteLength;case La:case Na:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Ua:case Fa:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Bo:case ko:return Math.max(n,16)*Math.max(e,8)/4;case Fo:case Oo:return Math.max(n,8)*Math.max(e,8)/2;case zo:case Ho:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Vo:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Go:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Wo:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case Xo:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case qo:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case $o:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case Yo:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case jo:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case Zo:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case Jo:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Ko:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Qo:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case el:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case tl:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case nl:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case il:case sl:case rl:return Math.ceil(n/4)*Math.ceil(e/4)*16;case al:case Al:return Math.ceil(n/4)*Math.ceil(e/4)*8;case ol:case ll:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function B0(n){switch(n){case $n:case Xc:return{byteLength:1,components:1};case xr:case qc:case ws:return{byteLength:2,components:1};case Po:case Ro:return{byteLength:2,components:4};case Zi:case Co:case Yn:return{byteLength:4,components:1};case $c:case Yc:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"181"}}));typeof window<"u"&&(window.__THREE__?je("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="181");function Qd(){let n=null,e=!1,t=null,i=null;function s(r,a){t(r,a),i=n.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function V0(n){let e=new WeakMap;function t(A,o){let l=A.array,c=A.usage,h=l.byteLength,u=n.createBuffer();n.bindBuffer(o,u),n.bufferData(o,l,c),A.onUploadCallback();let d;if(l instanceof Float32Array)d=n.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)d=n.HALF_FLOAT;else if(l instanceof Uint16Array)A.isFloat16BufferAttribute?d=n.HALF_FLOAT:d=n.UNSIGNED_SHORT;else if(l instanceof Int16Array)d=n.SHORT;else if(l instanceof Uint32Array)d=n.UNSIGNED_INT;else if(l instanceof Int32Array)d=n.INT;else if(l instanceof Int8Array)d=n.BYTE;else if(l instanceof Uint8Array)d=n.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)d=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:u,type:d,bytesPerElement:l.BYTES_PER_ELEMENT,version:A.version,size:h}}function i(A,o,l){let c=o.array,h=o.updateRanges;if(n.bindBuffer(l,A),h.length===0)n.bufferSubData(l,0,c);else{h.sort((d,g)=>d.start-g.start);let u=0;for(let d=1;d<h.length;d++){let g=h[u],m=h[d];m.start<=g.start+g.count+1?g.count=Math.max(g.count,m.start+m.count-g.start):(++u,h[u]=m)}h.length=u+1;for(let d=0,g=h.length;d<g;d++){let m=h[d];n.bufferSubData(l,m.start*c.BYTES_PER_ELEMENT,c,m.start,m.count)}o.clearUpdateRanges()}o.onUploadCallback()}function s(A){return A.isInterleavedBufferAttribute&&(A=A.data),e.get(A)}function r(A){A.isInterleavedBufferAttribute&&(A=A.data);let o=e.get(A);o&&(n.deleteBuffer(o.buffer),e.delete(A))}function a(A,o){if(A.isInterleavedBufferAttribute&&(A=A.data),A.isGLBufferAttribute){let c=e.get(A);(!c||c.version<A.version)&&e.set(A,{buffer:A.buffer,type:A.type,bytesPerElement:A.elementSize,version:A.version});return}let l=e.get(A);if(l===void 0)e.set(A,t(A,o));else if(l.version<A.version){if(l.size!==A.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(l.buffer,A,o),l.version=A.version}}return{get:s,remove:r,update:a}}var G0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,W0=`#ifdef USE_ALPHAHASH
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
#endif`,X0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,q0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,$0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Y0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,j0=`#ifdef USE_AOMAP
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
#endif`,Z0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,J0=`#ifdef USE_BATCHING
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
#endif`,K0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Q0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,em=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,tm=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,nm=`#ifdef USE_IRIDESCENCE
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
#endif`,im=`#ifdef USE_BUMPMAP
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
#endif`,sm=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,rm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,am=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Am=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,om=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,lm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,cm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,hm=`#if defined( USE_COLOR_ALPHA )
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
#endif`,um=`#define PI 3.141592653589793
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
} // validated`,dm=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,fm=`vec3 transformedNormal = objectNormal;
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
#endif`,pm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,mm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,gm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,xm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ym="gl_FragColor = linearToOutputTexel( gl_FragColor );",vm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,_m=`#ifdef USE_ENVMAP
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
#endif`,bm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Mm=`#ifdef USE_ENVMAP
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
#endif`,wm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Sm=`#ifdef USE_ENVMAP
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
#endif`,Tm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Em=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Cm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Pm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Rm=`#ifdef USE_GRADIENTMAP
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
}`,Im=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Dm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Lm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Nm=`uniform bool receiveShadow;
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
#endif`,Um=`#ifdef USE_ENVMAP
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
#endif`,Fm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Bm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Om=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,km=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,zm=`PhysicalMaterial material;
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
#endif`,Hm=`uniform sampler2D dfgLUT;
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
}`,Vm=`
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
#endif`,Gm=`#if defined( RE_IndirectDiffuse )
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
#endif`,Wm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Xm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,qm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,$m=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ym=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,jm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Zm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Jm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Km=`#if defined( USE_POINTS_UV )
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
#endif`,Qm=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,eg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,tg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,ng=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,ig=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,sg=`#ifdef USE_MORPHTARGETS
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
#endif`,rg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ag=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Ag=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,og=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,lg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,cg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,hg=`#ifdef USE_NORMALMAP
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
#endif`,ug=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,dg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,fg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,pg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,mg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,gg=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,xg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,yg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,vg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,_g=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,bg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Mg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,wg=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Sg=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Tg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Eg=`float getShadowMask() {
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
}`,Cg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Pg=`#ifdef USE_SKINNING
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
#endif`,Rg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Ig=`#ifdef USE_SKINNING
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
#endif`,Dg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Lg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Ng=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Ug=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Fg=`#ifdef USE_TRANSMISSION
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
#endif`,Bg=`#ifdef USE_TRANSMISSION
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
#endif`,Og=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,kg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,zg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Hg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Vg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Gg=`uniform sampler2D t2D;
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
}`,Wg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Xg=`#ifdef ENVMAP_TYPE_CUBE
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
}`,qg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,$g=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Yg=`#include <common>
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
}`,jg=`#if DEPTH_PACKING == 3200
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
}`,Zg=`#define DISTANCE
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
}`,Jg=`#define DISTANCE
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
}`,Kg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Qg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ex=`uniform float scale;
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
}`,tx=`uniform vec3 diffuse;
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
}`,nx=`#include <common>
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
}`,ix=`uniform vec3 diffuse;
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
}`,sx=`#define LAMBERT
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
}`,rx=`#define LAMBERT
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
}`,ax=`#define MATCAP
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
}`,Ax=`#define MATCAP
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
}`,ox=`#define NORMAL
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
}`,lx=`#define NORMAL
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
}`,cx=`#define PHONG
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
}`,hx=`#define PHONG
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
}`,ux=`#define STANDARD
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
}`,dx=`#define STANDARD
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
}`,fx=`#define TOON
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
}`,px=`#define TOON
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
}`,mx=`uniform float size;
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
}`,gx=`uniform vec3 diffuse;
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
}`,xx=`#include <common>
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
}`,yx=`uniform vec3 color;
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
}`,vx=`uniform float rotation;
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
}`,_x=`uniform vec3 diffuse;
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
}`,it={alphahash_fragment:G0,alphahash_pars_fragment:W0,alphamap_fragment:X0,alphamap_pars_fragment:q0,alphatest_fragment:$0,alphatest_pars_fragment:Y0,aomap_fragment:j0,aomap_pars_fragment:Z0,batching_pars_vertex:J0,batching_vertex:K0,begin_vertex:Q0,beginnormal_vertex:em,bsdfs:tm,iridescence_fragment:nm,bumpmap_pars_fragment:im,clipping_planes_fragment:sm,clipping_planes_pars_fragment:rm,clipping_planes_pars_vertex:am,clipping_planes_vertex:Am,color_fragment:om,color_pars_fragment:lm,color_pars_vertex:cm,color_vertex:hm,common:um,cube_uv_reflection_fragment:dm,defaultnormal_vertex:fm,displacementmap_pars_vertex:pm,displacementmap_vertex:mm,emissivemap_fragment:gm,emissivemap_pars_fragment:xm,colorspace_fragment:ym,colorspace_pars_fragment:vm,envmap_fragment:_m,envmap_common_pars_fragment:bm,envmap_pars_fragment:Mm,envmap_pars_vertex:wm,envmap_physical_pars_fragment:Um,envmap_vertex:Sm,fog_vertex:Tm,fog_pars_vertex:Em,fog_fragment:Cm,fog_pars_fragment:Pm,gradientmap_pars_fragment:Rm,lightmap_pars_fragment:Im,lights_lambert_fragment:Dm,lights_lambert_pars_fragment:Lm,lights_pars_begin:Nm,lights_toon_fragment:Fm,lights_toon_pars_fragment:Bm,lights_phong_fragment:Om,lights_phong_pars_fragment:km,lights_physical_fragment:zm,lights_physical_pars_fragment:Hm,lights_fragment_begin:Vm,lights_fragment_maps:Gm,lights_fragment_end:Wm,logdepthbuf_fragment:Xm,logdepthbuf_pars_fragment:qm,logdepthbuf_pars_vertex:$m,logdepthbuf_vertex:Ym,map_fragment:jm,map_pars_fragment:Zm,map_particle_fragment:Jm,map_particle_pars_fragment:Km,metalnessmap_fragment:Qm,metalnessmap_pars_fragment:eg,morphinstance_vertex:tg,morphcolor_vertex:ng,morphnormal_vertex:ig,morphtarget_pars_vertex:sg,morphtarget_vertex:rg,normal_fragment_begin:ag,normal_fragment_maps:Ag,normal_pars_fragment:og,normal_pars_vertex:lg,normal_vertex:cg,normalmap_pars_fragment:hg,clearcoat_normal_fragment_begin:ug,clearcoat_normal_fragment_maps:dg,clearcoat_pars_fragment:fg,iridescence_pars_fragment:pg,opaque_fragment:mg,packing:gg,premultiplied_alpha_fragment:xg,project_vertex:yg,dithering_fragment:vg,dithering_pars_fragment:_g,roughnessmap_fragment:bg,roughnessmap_pars_fragment:Mg,shadowmap_pars_fragment:wg,shadowmap_pars_vertex:Sg,shadowmap_vertex:Tg,shadowmask_pars_fragment:Eg,skinbase_vertex:Cg,skinning_pars_vertex:Pg,skinning_vertex:Rg,skinnormal_vertex:Ig,specularmap_fragment:Dg,specularmap_pars_fragment:Lg,tonemapping_fragment:Ng,tonemapping_pars_fragment:Ug,transmission_fragment:Fg,transmission_pars_fragment:Bg,uv_pars_fragment:Og,uv_pars_vertex:kg,uv_vertex:zg,worldpos_vertex:Hg,background_vert:Vg,background_frag:Gg,backgroundCube_vert:Wg,backgroundCube_frag:Xg,cube_vert:qg,cube_frag:$g,depth_vert:Yg,depth_frag:jg,distanceRGBA_vert:Zg,distanceRGBA_frag:Jg,equirect_vert:Kg,equirect_frag:Qg,linedashed_vert:ex,linedashed_frag:tx,meshbasic_vert:nx,meshbasic_frag:ix,meshlambert_vert:sx,meshlambert_frag:rx,meshmatcap_vert:ax,meshmatcap_frag:Ax,meshnormal_vert:ox,meshnormal_frag:lx,meshphong_vert:cx,meshphong_frag:hx,meshphysical_vert:ux,meshphysical_frag:dx,meshtoon_vert:fx,meshtoon_frag:px,points_vert:mx,points_frag:gx,shadow_vert:xx,shadow_frag:yx,sprite_vert:vx,sprite_frag:_x},ye={common:{diffuse:{value:new Ve(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new et},alphaMap:{value:null},alphaMapTransform:{value:new et},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new et}},envmap:{envMap:{value:null},envMapRotation:{value:new et},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new et}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new et}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new et},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new et},normalScale:{value:new oe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new et},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new et}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new et}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new et}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ve(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ve(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new et},alphaTest:{value:0},uvTransform:{value:new et}},sprite:{diffuse:{value:new Ve(16777215)},opacity:{value:1},center:{value:new oe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new et},alphaMap:{value:null},alphaMapTransform:{value:new et},alphaTest:{value:0}}},li={basic:{uniforms:An([ye.common,ye.specularmap,ye.envmap,ye.aomap,ye.lightmap,ye.fog]),vertexShader:it.meshbasic_vert,fragmentShader:it.meshbasic_frag},lambert:{uniforms:An([ye.common,ye.specularmap,ye.envmap,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.fog,ye.lights,{emissive:{value:new Ve(0)}}]),vertexShader:it.meshlambert_vert,fragmentShader:it.meshlambert_frag},phong:{uniforms:An([ye.common,ye.specularmap,ye.envmap,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.fog,ye.lights,{emissive:{value:new Ve(0)},specular:{value:new Ve(1118481)},shininess:{value:30}}]),vertexShader:it.meshphong_vert,fragmentShader:it.meshphong_frag},standard:{uniforms:An([ye.common,ye.envmap,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.roughnessmap,ye.metalnessmap,ye.fog,ye.lights,{emissive:{value:new Ve(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:it.meshphysical_vert,fragmentShader:it.meshphysical_frag},toon:{uniforms:An([ye.common,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.gradientmap,ye.fog,ye.lights,{emissive:{value:new Ve(0)}}]),vertexShader:it.meshtoon_vert,fragmentShader:it.meshtoon_frag},matcap:{uniforms:An([ye.common,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.fog,{matcap:{value:null}}]),vertexShader:it.meshmatcap_vert,fragmentShader:it.meshmatcap_frag},points:{uniforms:An([ye.points,ye.fog]),vertexShader:it.points_vert,fragmentShader:it.points_frag},dashed:{uniforms:An([ye.common,ye.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:it.linedashed_vert,fragmentShader:it.linedashed_frag},depth:{uniforms:An([ye.common,ye.displacementmap]),vertexShader:it.depth_vert,fragmentShader:it.depth_frag},normal:{uniforms:An([ye.common,ye.bumpmap,ye.normalmap,ye.displacementmap,{opacity:{value:1}}]),vertexShader:it.meshnormal_vert,fragmentShader:it.meshnormal_frag},sprite:{uniforms:An([ye.sprite,ye.fog]),vertexShader:it.sprite_vert,fragmentShader:it.sprite_frag},background:{uniforms:{uvTransform:{value:new et},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:it.background_vert,fragmentShader:it.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new et}},vertexShader:it.backgroundCube_vert,fragmentShader:it.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:it.cube_vert,fragmentShader:it.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:it.equirect_vert,fragmentShader:it.equirect_frag},distanceRGBA:{uniforms:An([ye.common,ye.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:it.distanceRGBA_vert,fragmentShader:it.distanceRGBA_frag},shadow:{uniforms:An([ye.lights,ye.fog,{color:{value:new Ve(0)},opacity:{value:1}}]),vertexShader:it.shadow_vert,fragmentShader:it.shadow_frag}};li.physical={uniforms:An([li.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new et},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new et},clearcoatNormalScale:{value:new oe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new et},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new et},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new et},sheen:{value:0},sheenColor:{value:new Ve(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new et},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new et},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new et},transmissionSamplerSize:{value:new oe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new et},attenuationDistance:{value:0},attenuationColor:{value:new Ve(0)},specularColor:{value:new Ve(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new et},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new et},anisotropyVector:{value:new oe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new et}}]),vertexShader:it.meshphysical_vert,fragmentShader:it.meshphysical_frag};var cl={r:0,b:0,g:0},Ts=new Ln,bx=new ct;function Mx(n,e,t,i,s,r,a){let A=new Ve(0),o=r===!0?0:1,l,c,h=null,u=0,d=null;function g(y){let b=y.isScene===!0?y.background:null;return b&&b.isTexture&&(b=(y.backgroundBlurriness>0?t:e).get(b)),b}function m(y){let b=!1,T=g(y);T===null?f(A,o):T&&T.isColor&&(f(T,1),b=!0);let w=n.xr.getEnvironmentBlendMode();w==="additive"?i.buffers.color.setClear(0,0,0,1,a):w==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||b)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function p(y,b){let T=g(b);T&&(T.isCubeTexture||T.mapping===Ia)?(c===void 0&&(c=new bt(new Ei(1,1,1),new Nn({name:"BackgroundCubeMaterial",uniforms:Ss(li.backgroundCube.uniforms),vertexShader:li.backgroundCube.vertexShader,fragmentShader:li.backgroundCube.fragmentShader,side:nn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(w,P,L){this.matrixWorld.copyPosition(L.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(c)),Ts.copy(b.backgroundRotation),Ts.x*=-1,Ts.y*=-1,Ts.z*=-1,T.isCubeTexture&&T.isRenderTargetTexture===!1&&(Ts.y*=-1,Ts.z*=-1),c.material.uniforms.envMap.value=T,c.material.uniforms.flipEnvMap.value=T.isCubeTexture&&T.isRenderTargetTexture===!1?-1:1,c.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(bx.makeRotationFromEuler(Ts)),c.material.toneMapped=ht.getTransfer(T.colorSpace)!==mt,(h!==T||u!==T.version||d!==n.toneMapping)&&(c.material.needsUpdate=!0,h=T,u=T.version,d=n.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null)):T&&T.isTexture&&(l===void 0&&(l=new bt(new Ma(2,2),new Nn({name:"BackgroundMaterial",uniforms:Ss(li.background.uniforms),vertexShader:li.background.vertexShader,fragmentShader:li.background.fragmentShader,side:Si,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=T,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=ht.getTransfer(T.colorSpace)!==mt,T.matrixAutoUpdate===!0&&T.updateMatrix(),l.material.uniforms.uvTransform.value.copy(T.matrix),(h!==T||u!==T.version||d!==n.toneMapping)&&(l.material.needsUpdate=!0,h=T,u=T.version,d=n.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function f(y,b){y.getRGB(cl,th(n)),i.buffers.color.setClear(cl.r,cl.g,cl.b,b,a)}function x(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return A},setClearColor:function(y,b=1){A.set(y),o=b,f(A,o)},getClearAlpha:function(){return o},setClearAlpha:function(y){o=y,f(A,o)},render:m,addToRenderList:p,dispose:x}}function wx(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=u(null),r=s,a=!1;function A(v,I,R,F,H){let V=!1,G=h(F,R,I);r!==G&&(r=G,l(r.object)),V=d(v,F,R,H),V&&g(v,F,R,H),H!==null&&e.update(H,n.ELEMENT_ARRAY_BUFFER),(V||a)&&(a=!1,b(v,I,R,F),H!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(H).buffer))}function o(){return n.createVertexArray()}function l(v){return n.bindVertexArray(v)}function c(v){return n.deleteVertexArray(v)}function h(v,I,R){let F=R.wireframe===!0,H=i[v.id];H===void 0&&(H={},i[v.id]=H);let V=H[I.id];V===void 0&&(V={},H[I.id]=V);let G=V[F];return G===void 0&&(G=u(o()),V[F]=G),G}function u(v){let I=[],R=[],F=[];for(let H=0;H<t;H++)I[H]=0,R[H]=0,F[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:I,enabledAttributes:R,attributeDivisors:F,object:v,attributes:{},index:null}}function d(v,I,R,F){let H=r.attributes,V=I.attributes,G=0,j=R.getAttributes();for(let W in j)if(j[W].location>=0){let ie=H[W],Me=V[W];if(Me===void 0&&(W==="instanceMatrix"&&v.instanceMatrix&&(Me=v.instanceMatrix),W==="instanceColor"&&v.instanceColor&&(Me=v.instanceColor)),ie===void 0||ie.attribute!==Me||Me&&ie.data!==Me.data)return!0;G++}return r.attributesNum!==G||r.index!==F}function g(v,I,R,F){let H={},V=I.attributes,G=0,j=R.getAttributes();for(let W in j)if(j[W].location>=0){let ie=V[W];ie===void 0&&(W==="instanceMatrix"&&v.instanceMatrix&&(ie=v.instanceMatrix),W==="instanceColor"&&v.instanceColor&&(ie=v.instanceColor));let Me={};Me.attribute=ie,ie&&ie.data&&(Me.data=ie.data),H[W]=Me,G++}r.attributes=H,r.attributesNum=G,r.index=F}function m(){let v=r.newAttributes;for(let I=0,R=v.length;I<R;I++)v[I]=0}function p(v){f(v,0)}function f(v,I){let R=r.newAttributes,F=r.enabledAttributes,H=r.attributeDivisors;R[v]=1,F[v]===0&&(n.enableVertexAttribArray(v),F[v]=1),H[v]!==I&&(n.vertexAttribDivisor(v,I),H[v]=I)}function x(){let v=r.newAttributes,I=r.enabledAttributes;for(let R=0,F=I.length;R<F;R++)I[R]!==v[R]&&(n.disableVertexAttribArray(R),I[R]=0)}function y(v,I,R,F,H,V,G){G===!0?n.vertexAttribIPointer(v,I,R,H,V):n.vertexAttribPointer(v,I,R,F,H,V)}function b(v,I,R,F){m();let H=F.attributes,V=R.getAttributes(),G=I.defaultAttributeValues;for(let j in V){let W=V[j];if(W.location>=0){let te=H[j];if(te===void 0&&(j==="instanceMatrix"&&v.instanceMatrix&&(te=v.instanceMatrix),j==="instanceColor"&&v.instanceColor&&(te=v.instanceColor)),te!==void 0){let ie=te.normalized,Me=te.itemSize,tt=e.get(te);if(tt===void 0)continue;let ot=tt.buffer,ft=tt.type,pt=tt.bytesPerElement,Z=ft===n.INT||ft===n.UNSIGNED_INT||te.gpuType===Co;if(te.isInterleavedBufferAttribute){let ee=te.data,Ee=ee.stride,He=te.offset;if(ee.isInstancedInterleavedBuffer){for(let Le=0;Le<W.locationSize;Le++)f(W.location+Le,ee.meshPerAttribute);v.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=ee.meshPerAttribute*ee.count)}else for(let Le=0;Le<W.locationSize;Le++)p(W.location+Le);n.bindBuffer(n.ARRAY_BUFFER,ot);for(let Le=0;Le<W.locationSize;Le++)y(W.location+Le,Me/W.locationSize,ft,ie,Ee*pt,(He+Me/W.locationSize*Le)*pt,Z)}else{if(te.isInstancedBufferAttribute){for(let ee=0;ee<W.locationSize;ee++)f(W.location+ee,te.meshPerAttribute);v.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=te.meshPerAttribute*te.count)}else for(let ee=0;ee<W.locationSize;ee++)p(W.location+ee);n.bindBuffer(n.ARRAY_BUFFER,ot);for(let ee=0;ee<W.locationSize;ee++)y(W.location+ee,Me/W.locationSize,ft,ie,Me*pt,Me/W.locationSize*ee*pt,Z)}}else if(G!==void 0){let ie=G[j];if(ie!==void 0)switch(ie.length){case 2:n.vertexAttrib2fv(W.location,ie);break;case 3:n.vertexAttrib3fv(W.location,ie);break;case 4:n.vertexAttrib4fv(W.location,ie);break;default:n.vertexAttrib1fv(W.location,ie)}}}}x()}function T(){L();for(let v in i){let I=i[v];for(let R in I){let F=I[R];for(let H in F)c(F[H].object),delete F[H];delete I[R]}delete i[v]}}function w(v){if(i[v.id]===void 0)return;let I=i[v.id];for(let R in I){let F=I[R];for(let H in F)c(F[H].object),delete F[H];delete I[R]}delete i[v.id]}function P(v){for(let I in i){let R=i[I];if(R[v.id]===void 0)continue;let F=R[v.id];for(let H in F)c(F[H].object),delete F[H];delete R[v.id]}}function L(){M(),a=!0,r!==s&&(r=s,l(r.object))}function M(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:A,reset:L,resetDefaultState:M,dispose:T,releaseStatesOfGeometry:w,releaseStatesOfProgram:P,initAttributes:m,enableAttribute:p,disableUnusedAttributes:x}}function Sx(n,e,t){let i;function s(l){i=l}function r(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function a(l,c,h){h!==0&&(n.drawArraysInstanced(i,l,c,h),t.update(c,i,h))}function A(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let d=0;for(let g=0;g<h;g++)d+=c[g];t.update(d,i,1)}function o(l,c,h,u){if(h===0)return;let d=e.get("WEBGL_multi_draw");if(d===null)for(let g=0;g<l.length;g++)a(l[g],c[g],u[g]);else{d.multiDrawArraysInstancedWEBGL(i,l,0,c,0,u,0,h);let g=0;for(let m=0;m<h;m++)g+=c[m]*u[m];t.update(g,i,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=A,this.renderMultiDrawInstances=o}function Tx(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let P=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(P.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(P){return!(P!==Fn&&i.convert(P)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function A(P){let L=P===ws&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(P!==$n&&i.convert(P)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&P!==Yn&&!L)}function o(P){if(P==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";P="mediump"}return P==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",c=o(l);c!==l&&(je("WebGLRenderer:",l,"not supported, using",c,"instead."),l=c);let h=t.logarithmicDepthBuffer===!0,u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),m=n.getParameter(n.MAX_TEXTURE_SIZE),p=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),f=n.getParameter(n.MAX_VERTEX_ATTRIBS),x=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),y=n.getParameter(n.MAX_VARYING_VECTORS),b=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),T=g>0,w=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:o,textureFormatReadable:a,textureTypeReadable:A,precision:l,logarithmicDepthBuffer:h,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:g,maxTextureSize:m,maxCubemapSize:p,maxAttributes:f,maxVertexUniforms:x,maxVaryings:y,maxFragmentUniforms:b,vertexTextures:T,maxSamples:w}}function Ex(n){let e=this,t=null,i=0,s=!1,r=!1,a=new In,A=new et,o={value:null,needsUpdate:!1};this.uniform=o,this.numPlanes=0,this.numIntersection=0,this.init=function(h,u){let d=h.length!==0||u||i!==0||s;return s=u,i=h.length,d},this.beginShadows=function(){r=!0,c(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,u){t=c(h,u,0)},this.setState=function(h,u,d){let g=h.clippingPlanes,m=h.clipIntersection,p=h.clipShadows,f=n.get(h);if(!s||g===null||g.length===0||r&&!p)r?c(null):l();else{let x=r?0:i,y=x*4,b=f.clippingState||null;o.value=b,b=c(g,u,y,d);for(let T=0;T!==y;++T)b[T]=t[T];f.clippingState=b,this.numIntersection=m?this.numPlanes:0,this.numPlanes+=x}};function l(){o.value!==t&&(o.value=t,o.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function c(h,u,d,g){let m=h!==null?h.length:0,p=null;if(m!==0){if(p=o.value,g!==!0||p===null){let f=d+m*4,x=u.matrixWorldInverse;A.getNormalMatrix(x),(p===null||p.length<f)&&(p=new Float32Array(f));for(let y=0,b=d;y!==m;++y,b+=4)a.copy(h[y]).applyMatrix4(x,A),a.normal.toArray(p,b),p[b+3]=a.constant}o.value=p,o.needsUpdate=!0}return e.numPlanes=m,e.numIntersection=0,p}}function Cx(n){let e=new WeakMap;function t(a,A){return A===So?a.mapping=bs:A===To&&(a.mapping=Ms),a}function i(a){if(a&&a.isTexture){let A=a.mapping;if(A===So||A===To)if(e.has(a)){let o=e.get(a).texture;return t(o,a.mapping)}else{let o=a.image;if(o&&o.height>0){let l=new jA(o.height);return l.fromEquirectangularTexture(n,a),e.set(a,l),a.addEventListener("dispose",s),t(l.texture,a.mapping)}else return null}}return a}function s(a){let A=a.target;A.removeEventListener("dispose",s);let o=e.get(A);o!==void 0&&(e.delete(A),o.dispose())}function r(){e=new WeakMap}return{get:i,dispose:r}}var Ji=4,Id=[.125,.215,.35,.446,.526,.582],Cs=20,Px=512,Ba=new Pa,Dd=new Ve,ah=null,Ah=0,oh=0,lh=!1,Rx=new D,ul=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){let{size:a=256,position:A=Rx}=r;ah=this._renderer.getRenderTarget(),Ah=this._renderer.getActiveCubeFace(),oh=this._renderer.getActiveMipmapLevel(),lh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let o=this._allocateTargets();return o.depthBuffer=!0,this._sceneToCubeUV(e,i,s,o,A),t>0&&this._blur(o,0,0,t),this._applyPMREM(o),this._cleanup(o),o}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ud(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Nd(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(ah,Ah,oh),this._renderer.xr.enabled=lh,e.scissorTest=!1,_r(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===bs||e.mapping===Ms?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),ah=this._renderer.getRenderTarget(),Ah=this._renderer.getActiveCubeFace(),oh=this._renderer.getActiveMipmapLevel(),lh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:wn,minFilter:wn,generateMipmaps:!1,type:ws,format:Fn,colorSpace:gs,depthBuffer:!1},s=Ld(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Ld(e,t,i);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=Ix(r)),this._blurMaterial=Lx(r,e,t)}return s}_compileMaterial(e){let t=new bt(new _t,e);this._renderer.compile(t,Ba)}_sceneToCubeUV(e,t,i,s,r){let o=new tn(90,1,t,i),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,d=h.toneMapping;h.getClearColor(Dd),h.toneMapping=Ci,h.autoClear=!1,h.state.buffers.depth.getReversed()&&(h.setRenderTarget(s),h.clearDepth(),h.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new bt(new Ei,new pn({name:"PMREM.Background",side:nn,depthWrite:!1,depthTest:!1})));let m=this._backgroundBox,p=m.material,f=!1,x=e.background;x?x.isColor&&(p.color.copy(x),e.background=null,f=!0):(p.color.copy(Dd),f=!0);for(let y=0;y<6;y++){let b=y%3;b===0?(o.up.set(0,l[y],0),o.position.set(r.x,r.y,r.z),o.lookAt(r.x+c[y],r.y,r.z)):b===1?(o.up.set(0,0,l[y]),o.position.set(r.x,r.y,r.z),o.lookAt(r.x,r.y+c[y],r.z)):(o.up.set(0,l[y],0),o.position.set(r.x,r.y,r.z),o.lookAt(r.x,r.y,r.z+c[y]));let T=this._cubeSize;_r(s,b*T,y>2?T:0,T,T),h.setRenderTarget(s),f&&h.render(m,o),h.render(e,o)}h.toneMapping=d,h.autoClear=u,e.background=x}_textureToCubeUV(e,t){let i=this._renderer,s=e.mapping===bs||e.mapping===Ms;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ud()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Nd());let r=s?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;let A=r.uniforms;A.envMap.value=e;let o=this._cubeSize;_r(t,0,0,3*o,2*o),i.setRenderTarget(t),i.render(a,Ba)}_applyPMREM(e){let t=this._renderer,i=t.autoClear;t.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(e,r-1,r);t.autoClear=i}_applyGGXFilter(e,t,i){let s=this._renderer,r=this._pingPongRenderTarget;if(this._ggxMaterial===null){let x=3*Math.max(this._cubeSize,16),y=4*this._cubeSize;this._ggxMaterial=Dx(this._lodMax,x,y)}let a=this._ggxMaterial,A=this._lodMeshes[i];A.material=a;let o=a.uniforms,l=i/(this._lodMeshes.length-1),c=t/(this._lodMeshes.length-1),h=Math.sqrt(l*l-c*c),u=.05+l*.95,d=h*u,{_lodMax:g}=this,m=this._sizeLods[i],p=3*m*(i>g-Ji?i-g+Ji:0),f=4*(this._cubeSize-m);o.envMap.value=e.texture,o.roughness.value=d,o.mipInt.value=g-t,_r(r,p,f,3*m,2*m),s.setRenderTarget(r),s.render(A,Ba),o.envMap.value=r.texture,o.roughness.value=0,o.mipInt.value=g-i,_r(e,p,f,3*m,2*m),s.setRenderTarget(e),s.render(A,Ba)}_blur(e,t,i,s,r){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,i,s,"latitudinal",r),this._halfBlur(a,e,i,i,s,"longitudinal",r)}_halfBlur(e,t,i,s,r,a,A){let o=this._renderer,l=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&nt("blur direction must be either latitudinal or longitudinal!");let c=3,h=this._lodMeshes[s];h.material=l;let u=l.uniforms,d=this._sizeLods[i]-1,g=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*Cs-1),m=r/g,p=isFinite(r)?1+Math.floor(c*m):Cs;p>Cs&&je(`sigmaRadians, ${r}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${Cs}`);let f=[],x=0;for(let P=0;P<Cs;++P){let L=P/m,M=Math.exp(-L*L/2);f.push(M),P===0?x+=M:P<p&&(x+=2*M)}for(let P=0;P<f.length;P++)f[P]=f[P]/x;u.envMap.value=e.texture,u.samples.value=p,u.weights.value=f,u.latitudinal.value=a==="latitudinal",A&&(u.poleAxis.value=A);let{_lodMax:y}=this;u.dTheta.value=g,u.mipInt.value=y-i;let b=this._sizeLods[s],T=3*b*(s>y-Ji?s-y+Ji:0),w=4*(this._cubeSize-b);_r(t,T,w,3*b,2*b),o.setRenderTarget(t),o.render(h,Ba)}};function Ix(n){let e=[],t=[],i=[],s=n,r=n-Ji+1+Id.length;for(let a=0;a<r;a++){let A=Math.pow(2,s);e.push(A);let o=1/A;a>n-Ji?o=Id[a-n+Ji-1]:a===0&&(o=0),t.push(o);let l=1/(A-2),c=-l,h=1+l,u=[c,c,h,c,h,h,c,c,h,h,c,h],d=6,g=6,m=3,p=2,f=1,x=new Float32Array(m*g*d),y=new Float32Array(p*g*d),b=new Float32Array(f*g*d);for(let w=0;w<d;w++){let P=w%3*2/3-1,L=w>2?0:-1,M=[P,L,0,P+2/3,L,0,P+2/3,L+1,0,P,L,0,P+2/3,L+1,0,P,L+1,0];x.set(M,m*g*w),y.set(u,p*g*w);let v=[w,w,w,w,w,w];b.set(v,f*g*w)}let T=new _t;T.setAttribute("position",new kt(x,m)),T.setAttribute("uv",new kt(y,p)),T.setAttribute("faceIndex",new kt(b,f)),i.push(new bt(T,null)),s>Ji&&s--}return{lodMeshes:i,sizeLods:e,sigmas:t}}function Ld(n,e,t){let i=new ni(n,e,t);return i.texture.mapping=Ia,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function _r(n,e,t,i,s){n.viewport.set(e,t,i,s),n.scissor.set(e,t,i,s)}function Dx(n,e,t){return new Nn({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:Px,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:fl(),fragmentShader:`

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
		`,blending:oi,depthTest:!1,depthWrite:!1})}function Lx(n,e,t){let i=new Float32Array(Cs),s=new D(0,1,0);return new Nn({name:"SphericalGaussianBlur",defines:{n:Cs,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:fl(),fragmentShader:`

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
		`,blending:oi,depthTest:!1,depthWrite:!1})}function Nd(){return new Nn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:fl(),fragmentShader:`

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
		`,blending:oi,depthTest:!1,depthWrite:!1})}function Ud(){return new Nn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:fl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:oi,depthTest:!1,depthWrite:!1})}function fl(){return`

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
	`}function Nx(n){let e=new WeakMap,t=null;function i(A){if(A&&A.isTexture){let o=A.mapping,l=o===So||o===To,c=o===bs||o===Ms;if(l||c){let h=e.get(A),u=h!==void 0?h.texture.pmremVersion:0;if(A.isRenderTargetTexture&&A.pmremVersion!==u)return t===null&&(t=new ul(n)),h=l?t.fromEquirectangular(A,h):t.fromCubemap(A,h),h.texture.pmremVersion=A.pmremVersion,e.set(A,h),h.texture;if(h!==void 0)return h.texture;{let d=A.image;return l&&d&&d.height>0||c&&d&&s(d)?(t===null&&(t=new ul(n)),h=l?t.fromEquirectangular(A):t.fromCubemap(A),h.texture.pmremVersion=A.pmremVersion,e.set(A,h),A.addEventListener("dispose",r),h.texture):null}}}return A}function s(A){let o=0,l=6;for(let c=0;c<l;c++)A[c]!==void 0&&o++;return o===l}function r(A){let o=A.target;o.removeEventListener("dispose",r);let l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:a}}function Ux(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&sr("WebGLRenderer: "+i+" extension not supported."),s}}}function Fx(n,e,t,i){let s={},r=new WeakMap;function a(h){let u=h.target;u.index!==null&&e.remove(u.index);for(let g in u.attributes)e.remove(u.attributes[g]);u.removeEventListener("dispose",a),delete s[u.id];let d=r.get(u);d&&(e.remove(d),r.delete(u)),i.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,t.memory.geometries--}function A(h,u){return s[u.id]===!0||(u.addEventListener("dispose",a),s[u.id]=!0,t.memory.geometries++),u}function o(h){let u=h.attributes;for(let d in u)e.update(u[d],n.ARRAY_BUFFER)}function l(h){let u=[],d=h.index,g=h.attributes.position,m=0;if(d!==null){let x=d.array;m=d.version;for(let y=0,b=x.length;y<b;y+=3){let T=x[y+0],w=x[y+1],P=x[y+2];u.push(T,w,w,P,P,T)}}else if(g!==void 0){let x=g.array;m=g.version;for(let y=0,b=x.length/3-1;y<b;y+=3){let T=y+0,w=y+1,P=y+2;u.push(T,w,w,P,P,T)}}else return;let p=new(eh(u)?ea:Qr)(u,1);p.version=m;let f=r.get(h);f&&e.remove(f),r.set(h,p)}function c(h){let u=r.get(h);if(u){let d=h.index;d!==null&&u.version<d.version&&l(h)}else l(h);return r.get(h)}return{get:A,update:o,getWireframeAttribute:c}}function Bx(n,e,t){let i;function s(u){i=u}let r,a;function A(u){r=u.type,a=u.bytesPerElement}function o(u,d){n.drawElements(i,d,r,u*a),t.update(d,i,1)}function l(u,d,g){g!==0&&(n.drawElementsInstanced(i,d,r,u*a,g),t.update(d,i,g))}function c(u,d,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,u,0,g);let p=0;for(let f=0;f<g;f++)p+=d[f];t.update(p,i,1)}function h(u,d,g,m){if(g===0)return;let p=e.get("WEBGL_multi_draw");if(p===null)for(let f=0;f<u.length;f++)l(u[f]/a,d[f],m[f]);else{p.multiDrawElementsInstancedWEBGL(i,d,0,r,u,0,m,0,g);let f=0;for(let x=0;x<g;x++)f+=d[x]*m[x];t.update(f,i,1)}}this.setMode=s,this.setIndex=A,this.render=o,this.renderInstances=l,this.renderMultiDraw=c,this.renderMultiDrawInstances=h}function Ox(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,A){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=A*(r/3);break;case n.LINES:t.lines+=A*(r/2);break;case n.LINE_STRIP:t.lines+=A*(r-1);break;case n.LINE_LOOP:t.lines+=A*r;break;case n.POINTS:t.points+=A*r;break;default:nt("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function kx(n,e,t){let i=new WeakMap,s=new Ut;function r(a,A,o){let l=a.morphTargetInfluences,c=A.morphAttributes.position||A.morphAttributes.normal||A.morphAttributes.color,h=c!==void 0?c.length:0,u=i.get(A);if(u===void 0||u.count!==h){let M=function(){P.dispose(),i.delete(A),A.removeEventListener("dispose",M)};u!==void 0&&u.texture.dispose();let d=A.morphAttributes.position!==void 0,g=A.morphAttributes.normal!==void 0,m=A.morphAttributes.color!==void 0,p=A.morphAttributes.position||[],f=A.morphAttributes.normal||[],x=A.morphAttributes.color||[],y=0;d===!0&&(y=1),g===!0&&(y=2),m===!0&&(y=3);let b=A.attributes.position.count*y,T=1;b>e.maxTextureSize&&(T=Math.ceil(b/e.maxTextureSize),b=e.maxTextureSize);let w=new Float32Array(b*T*4*h),P=new Kr(w,b,T,h);P.type=Yn,P.needsUpdate=!0;let L=y*4;for(let v=0;v<h;v++){let I=p[v],R=f[v],F=x[v],H=b*T*4*v;for(let V=0;V<I.count;V++){let G=V*L;d===!0&&(s.fromBufferAttribute(I,V),w[H+G+0]=s.x,w[H+G+1]=s.y,w[H+G+2]=s.z,w[H+G+3]=0),g===!0&&(s.fromBufferAttribute(R,V),w[H+G+4]=s.x,w[H+G+5]=s.y,w[H+G+6]=s.z,w[H+G+7]=0),m===!0&&(s.fromBufferAttribute(F,V),w[H+G+8]=s.x,w[H+G+9]=s.y,w[H+G+10]=s.z,w[H+G+11]=F.itemSize===4?s.w:1)}}u={count:h,texture:P,size:new oe(b,T)},i.set(A,u),A.addEventListener("dispose",M)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)o.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let d=0;for(let m=0;m<l.length;m++)d+=l[m];let g=A.morphTargetsRelative?1:1-d;o.getUniforms().setValue(n,"morphTargetBaseInfluence",g),o.getUniforms().setValue(n,"morphTargetInfluences",l)}o.getUniforms().setValue(n,"morphTargetsTexture",u.texture,t),o.getUniforms().setValue(n,"morphTargetsTextureSize",u.size)}return{update:r}}function zx(n,e,t,i){let s=new WeakMap;function r(o){let l=i.render.frame,c=o.geometry,h=e.get(o,c);if(s.get(h)!==l&&(e.update(h),s.set(h,l)),o.isInstancedMesh&&(o.hasEventListener("dispose",A)===!1&&o.addEventListener("dispose",A),s.get(o)!==l&&(t.update(o.instanceMatrix,n.ARRAY_BUFFER),o.instanceColor!==null&&t.update(o.instanceColor,n.ARRAY_BUFFER),s.set(o,l))),o.isSkinnedMesh){let u=o.skeleton;s.get(u)!==l&&(u.update(),s.set(u,l))}return h}function a(){s=new WeakMap}function A(o){let l=o.target;l.removeEventListener("dispose",A),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:r,dispose:a}}var ef=new cn,Fd=new ca(1,1),tf=new Kr,nf=new $A,sf=new na,Bd=[],Od=[],kd=new Float32Array(16),zd=new Float32Array(9),Hd=new Float32Array(4);function Mr(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=Bd[s];if(r===void 0&&(r=new Float32Array(s),Bd[s]=r),e!==0){i.toArray(r,0);for(let a=1,A=0;a!==e;++a)A+=t,n[a].toArray(r,A)}return r}function Wt(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function Xt(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function pl(n,e){let t=Od[e];t===void 0&&(t=new Int32Array(e),Od[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function Hx(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function Vx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Wt(t,e))return;n.uniform2fv(this.addr,e),Xt(t,e)}}function Gx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Wt(t,e))return;n.uniform3fv(this.addr,e),Xt(t,e)}}function Wx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Wt(t,e))return;n.uniform4fv(this.addr,e),Xt(t,e)}}function Xx(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Wt(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),Xt(t,e)}else{if(Wt(t,i))return;Hd.set(i),n.uniformMatrix2fv(this.addr,!1,Hd),Xt(t,i)}}function qx(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Wt(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),Xt(t,e)}else{if(Wt(t,i))return;zd.set(i),n.uniformMatrix3fv(this.addr,!1,zd),Xt(t,i)}}function $x(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Wt(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),Xt(t,e)}else{if(Wt(t,i))return;kd.set(i),n.uniformMatrix4fv(this.addr,!1,kd),Xt(t,i)}}function Yx(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function jx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Wt(t,e))return;n.uniform2iv(this.addr,e),Xt(t,e)}}function Zx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Wt(t,e))return;n.uniform3iv(this.addr,e),Xt(t,e)}}function Jx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Wt(t,e))return;n.uniform4iv(this.addr,e),Xt(t,e)}}function Kx(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function Qx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Wt(t,e))return;n.uniform2uiv(this.addr,e),Xt(t,e)}}function ey(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Wt(t,e))return;n.uniform3uiv(this.addr,e),Xt(t,e)}}function ty(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Wt(t,e))return;n.uniform4uiv(this.addr,e),Xt(t,e)}}function ny(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(Fd.compareFunction=Kc,r=Fd):r=ef,t.setTexture2D(e||r,s)}function iy(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||nf,s)}function sy(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTextureCube(e||sf,s)}function ry(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||tf,s)}function ay(n){switch(n){case 5126:return Hx;case 35664:return Vx;case 35665:return Gx;case 35666:return Wx;case 35674:return Xx;case 35675:return qx;case 35676:return $x;case 5124:case 35670:return Yx;case 35667:case 35671:return jx;case 35668:case 35672:return Zx;case 35669:case 35673:return Jx;case 5125:return Kx;case 36294:return Qx;case 36295:return ey;case 36296:return ty;case 35678:case 36198:case 36298:case 36306:case 35682:return ny;case 35679:case 36299:case 36307:return iy;case 35680:case 36300:case 36308:case 36293:return sy;case 36289:case 36303:case 36311:case 36292:return ry}}function Ay(n,e){n.uniform1fv(this.addr,e)}function oy(n,e){let t=Mr(e,this.size,2);n.uniform2fv(this.addr,t)}function ly(n,e){let t=Mr(e,this.size,3);n.uniform3fv(this.addr,t)}function cy(n,e){let t=Mr(e,this.size,4);n.uniform4fv(this.addr,t)}function hy(n,e){let t=Mr(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function uy(n,e){let t=Mr(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function dy(n,e){let t=Mr(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function fy(n,e){n.uniform1iv(this.addr,e)}function py(n,e){n.uniform2iv(this.addr,e)}function my(n,e){n.uniform3iv(this.addr,e)}function gy(n,e){n.uniform4iv(this.addr,e)}function xy(n,e){n.uniform1uiv(this.addr,e)}function yy(n,e){n.uniform2uiv(this.addr,e)}function vy(n,e){n.uniform3uiv(this.addr,e)}function _y(n,e){n.uniform4uiv(this.addr,e)}function by(n,e,t){let i=this.cache,s=e.length,r=pl(t,s);Wt(i,r)||(n.uniform1iv(this.addr,r),Xt(i,r));for(let a=0;a!==s;++a)t.setTexture2D(e[a]||ef,r[a])}function My(n,e,t){let i=this.cache,s=e.length,r=pl(t,s);Wt(i,r)||(n.uniform1iv(this.addr,r),Xt(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||nf,r[a])}function wy(n,e,t){let i=this.cache,s=e.length,r=pl(t,s);Wt(i,r)||(n.uniform1iv(this.addr,r),Xt(i,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||sf,r[a])}function Sy(n,e,t){let i=this.cache,s=e.length,r=pl(t,s);Wt(i,r)||(n.uniform1iv(this.addr,r),Xt(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||tf,r[a])}function Ty(n){switch(n){case 5126:return Ay;case 35664:return oy;case 35665:return ly;case 35666:return cy;case 35674:return hy;case 35675:return uy;case 35676:return dy;case 5124:case 35670:return fy;case 35667:case 35671:return py;case 35668:case 35672:return my;case 35669:case 35673:return gy;case 5125:return xy;case 36294:return yy;case 36295:return vy;case 36296:return _y;case 35678:case 36198:case 36298:case 36306:case 35682:return by;case 35679:case 36299:case 36307:return My;case 35680:case 36300:case 36308:case 36293:return wy;case 36289:case 36303:case 36311:case 36292:return Sy}}var hh=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=ay(t.type)}},uh=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Ty(t.type)}},dh=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let A=s[r];A.setValue(e,t[A.id],i)}}},ch=/(\w+)(\])?(\[|\.)?/g;function Vd(n,e){n.seq.push(e),n.map[e.id]=e}function Ey(n,e,t){let i=n.name,s=i.length;for(ch.lastIndex=0;;){let r=ch.exec(i),a=ch.lastIndex,A=r[1],o=r[2]==="]",l=r[3];if(o&&(A=A|0),l===void 0||l==="["&&a+2===s){Vd(t,l===void 0?new hh(A,n,e):new uh(A,n,e));break}else{let h=t.map[A];h===void 0&&(h=new dh(A),Vd(t,h)),t=h}}}var br=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){let r=e.getActiveUniform(t,s),a=e.getUniformLocation(t,r.name);Ey(r,a,this)}}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){let A=t[r],o=i[A.id];o.needsUpdate!==!1&&A.setValue(e,o.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&i.push(a)}return i}};function Gd(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var Cy=37297,Py=0;function Ry(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let A=a+1;i.push(`${A===e?">":" "} ${A}: ${t[a]}`)}return i.join(`
`)}var Wd=new et;function Iy(n){ht._getMatrix(Wd,ht.workingColorSpace,n);let e=`mat3( ${Wd.elements.map(t=>t.toFixed(4))} )`;switch(ht.getTransfer(n)){case Yr:return[e,"LinearTransferOETF"];case mt:return[e,"sRGBTransferOETF"];default:return je("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function Xd(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let A=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+Ry(n.getShaderSource(e),A)}else return r}function Dy(n,e){let t=Iy(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function Ly(n,e){let t;switch(e){case id:t="Linear";break;case sd:t="Reinhard";break;case rd:t="Cineon";break;case ad:t="ACESFilmic";break;case od:t="AgX";break;case ld:t="Neutral";break;case Ad:t="Custom";break;default:je("WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var hl=new D;function Ny(){ht.getLuminanceCoefficients(hl);let n=hl.x.toFixed(4),e=hl.y.toFixed(4),t=hl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Uy(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Oa).join(`
`)}function Fy(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function By(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),a=r.name,A=1;r.type===n.FLOAT_MAT2&&(A=2),r.type===n.FLOAT_MAT3&&(A=3),r.type===n.FLOAT_MAT4&&(A=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:A}}return t}function Oa(n){return n!==""}function qd(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function $d(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Oy=/^[ \t]*#include +<([\w\d./]+)>/gm;function fh(n){return n.replace(Oy,zy)}var ky=new Map;function zy(n,e){let t=it[e];if(t===void 0){let i=ky.get(e);if(i!==void 0)t=it[i],je('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return fh(t)}var Hy=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Yd(n){return n.replace(Hy,Vy)}function Vy(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function jd(n){let e=`precision ${n.precision} float;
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
#define LOW_PRECISION`),e}function Gy(n){let e="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===kc?e="SHADOWMAP_TYPE_PCF":n.shadowMapType===go?e="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===Ai&&(e="SHADOWMAP_TYPE_VSM"),e}function Wy(n){let e="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case bs:case Ms:e="ENVMAP_TYPE_CUBE";break;case Ia:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Xy(n){let e="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case Ms:e="ENVMAP_MODE_REFRACTION";break}return e}function qy(n){let e="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case Gc:e="ENVMAP_BLENDING_MULTIPLY";break;case td:e="ENVMAP_BLENDING_MIX";break;case nd:e="ENVMAP_BLENDING_ADD";break}return e}function $y(n){let e=n.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function Yy(n,e,t,i){let s=n.getContext(),r=t.defines,a=t.vertexShader,A=t.fragmentShader,o=Gy(t),l=Wy(t),c=Xy(t),h=qy(t),u=$y(t),d=Uy(t),g=Fy(r),m=s.createProgram(),p,f,x=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Oa).join(`
`),p.length>0&&(p+=`
`),f=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Oa).join(`
`),f.length>0&&(f+=`
`)):(p=[jd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+o:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Oa).join(`
`),f=[jd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+o:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Ci?"#define TONE_MAPPING":"",t.toneMapping!==Ci?it.tonemapping_pars_fragment:"",t.toneMapping!==Ci?Ly("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",it.colorspace_pars_fragment,Dy("linearToOutputTexel",t.outputColorSpace),Ny(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Oa).join(`
`)),a=fh(a),a=qd(a,t),a=$d(a,t),A=fh(A),A=qd(A,t),A=$d(A,t),a=Yd(a),A=Yd(A),t.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,p=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,f=["#define varying in",t.glslVersion===Qc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Qc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);let y=x+p+a,b=x+f+A,T=Gd(s,s.VERTEX_SHADER,y),w=Gd(s,s.FRAGMENT_SHADER,b);s.attachShader(m,T),s.attachShader(m,w),t.index0AttributeName!==void 0?s.bindAttribLocation(m,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function P(I){if(n.debug.checkShaderErrors){let R=s.getProgramInfoLog(m)||"",F=s.getShaderInfoLog(T)||"",H=s.getShaderInfoLog(w)||"",V=R.trim(),G=F.trim(),j=H.trim(),W=!0,te=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if(W=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,m,T,w);else{let ie=Xd(s,T,"vertex"),Me=Xd(s,w,"fragment");nt("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Material Name: `+I.name+`
Material Type: `+I.type+`

Program Info Log: `+V+`
`+ie+`
`+Me)}else V!==""?je("WebGLProgram: Program Info Log:",V):(G===""||j==="")&&(te=!1);te&&(I.diagnostics={runnable:W,programLog:V,vertexShader:{log:G,prefix:p},fragmentShader:{log:j,prefix:f}})}s.deleteShader(T),s.deleteShader(w),L=new br(s,m),M=By(s,m)}let L;this.getUniforms=function(){return L===void 0&&P(this),L};let M;this.getAttributes=function(){return M===void 0&&P(this),M};let v=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return v===!1&&(v=s.getProgramParameter(m,Cy)),v},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Py++,this.cacheKey=e,this.usedTimes=1,this.program=m,this.vertexShader=T,this.fragmentShader=w,this}var jy=0,ph=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,i=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(i),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new mh(e),t.set(e,i)),i}},mh=class{constructor(e){this.id=jy++,this.code=e,this.usedTimes=0}};function Zy(n,e,t,i,s,r,a){let A=new ar,o=new ph,l=new Set,c=[],h=s.logarithmicDepthBuffer,u=s.vertexTextures,d=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function m(M){return l.add(M),M===0?"uv":`uv${M}`}function p(M,v,I,R,F){let H=R.fog,V=F.geometry,G=M.isMeshStandardMaterial?R.environment:null,j=(M.isMeshStandardMaterial?t:e).get(M.envMap||G),W=j&&j.mapping===Ia?j.image.height:null,te=g[M.type];M.precision!==null&&(d=s.getMaxPrecision(M.precision),d!==M.precision&&je("WebGLProgram.getParameters:",M.precision,"not supported, using",d,"instead."));let ie=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,Me=ie!==void 0?ie.length:0,tt=0;V.morphAttributes.position!==void 0&&(tt=1),V.morphAttributes.normal!==void 0&&(tt=2),V.morphAttributes.color!==void 0&&(tt=3);let ot,ft,pt,Z;if(te){let xt=li[te];ot=xt.vertexShader,ft=xt.fragmentShader}else ot=M.vertexShader,ft=M.fragmentShader,o.update(M),pt=o.getVertexShaderID(M),Z=o.getFragmentShaderID(M);let ee=n.getRenderTarget(),Ee=n.state.buffers.depth.getReversed(),He=F.isInstancedMesh===!0,Le=F.isBatchedMesh===!0,st=!!M.map,Mt=!!M.matcap,$e=!!j,se=!!M.aoMap,C=!!M.lightMap,ne=!!M.bumpMap,le=!!M.normalMap,de=!!M.displacementMap,ae=!!M.emissiveMap,Pe=!!M.metalnessMap,ge=!!M.roughnessMap,Te=M.anisotropy>0,E=M.clearcoat>0,_=M.dispersion>0,z=M.iridescence>0,Y=M.sheen>0,K=M.transmission>0,$=Te&&!!M.anisotropyMap,Ne=E&&!!M.clearcoatMap,xe=E&&!!M.clearcoatNormalMap,ke=E&&!!M.clearcoatRoughnessMap,De=z&&!!M.iridescenceMap,re=z&&!!M.iridescenceThicknessMap,fe=Y&&!!M.sheenColorMap,qe=Y&&!!M.sheenRoughnessMap,We=!!M.specularMap,we=!!M.specularColorMap,Ze=!!M.specularIntensityMap,N=K&&!!M.transmissionMap,ve=K&&!!M.thicknessMap,pe=!!M.gradientMap,me=!!M.alphaMap,Ae=M.alphaTest>0,J=!!M.alphaHash,Re=!!M.extensions,Je=Ci;M.toneMapped&&(ee===null||ee.isXRRenderTarget===!0)&&(Je=n.toneMapping);let Et={shaderID:te,shaderType:M.type,shaderName:M.name,vertexShader:ot,fragmentShader:ft,defines:M.defines,customVertexShaderID:pt,customFragmentShaderID:Z,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:d,batching:Le,batchingColor:Le&&F._colorsTexture!==null,instancing:He,instancingColor:He&&F.instanceColor!==null,instancingMorph:He&&F.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:ee===null?n.outputColorSpace:ee.isXRRenderTarget===!0?ee.texture.colorSpace:gs,alphaToCoverage:!!M.alphaToCoverage,map:st,matcap:Mt,envMap:$e,envMapMode:$e&&j.mapping,envMapCubeUVHeight:W,aoMap:se,lightMap:C,bumpMap:ne,normalMap:le,displacementMap:u&&de,emissiveMap:ae,normalMapObjectSpace:le&&M.normalMapType===dd,normalMapTangentSpace:le&&M.normalMapType===Jc,metalnessMap:Pe,roughnessMap:ge,anisotropy:Te,anisotropyMap:$,clearcoat:E,clearcoatMap:Ne,clearcoatNormalMap:xe,clearcoatRoughnessMap:ke,dispersion:_,iridescence:z,iridescenceMap:De,iridescenceThicknessMap:re,sheen:Y,sheenColorMap:fe,sheenRoughnessMap:qe,specularMap:We,specularColorMap:we,specularIntensityMap:Ze,transmission:K,transmissionMap:N,thicknessMap:ve,gradientMap:pe,opaque:M.transparent===!1&&M.blending===ps&&M.alphaToCoverage===!1,alphaMap:me,alphaTest:Ae,alphaHash:J,combine:M.combine,mapUv:st&&m(M.map.channel),aoMapUv:se&&m(M.aoMap.channel),lightMapUv:C&&m(M.lightMap.channel),bumpMapUv:ne&&m(M.bumpMap.channel),normalMapUv:le&&m(M.normalMap.channel),displacementMapUv:de&&m(M.displacementMap.channel),emissiveMapUv:ae&&m(M.emissiveMap.channel),metalnessMapUv:Pe&&m(M.metalnessMap.channel),roughnessMapUv:ge&&m(M.roughnessMap.channel),anisotropyMapUv:$&&m(M.anisotropyMap.channel),clearcoatMapUv:Ne&&m(M.clearcoatMap.channel),clearcoatNormalMapUv:xe&&m(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ke&&m(M.clearcoatRoughnessMap.channel),iridescenceMapUv:De&&m(M.iridescenceMap.channel),iridescenceThicknessMapUv:re&&m(M.iridescenceThicknessMap.channel),sheenColorMapUv:fe&&m(M.sheenColorMap.channel),sheenRoughnessMapUv:qe&&m(M.sheenRoughnessMap.channel),specularMapUv:We&&m(M.specularMap.channel),specularColorMapUv:we&&m(M.specularColorMap.channel),specularIntensityMapUv:Ze&&m(M.specularIntensityMap.channel),transmissionMapUv:N&&m(M.transmissionMap.channel),thicknessMapUv:ve&&m(M.thicknessMap.channel),alphaMapUv:me&&m(M.alphaMap.channel),vertexTangents:!!V.attributes.tangent&&(le||Te),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,pointsUvs:F.isPoints===!0&&!!V.attributes.uv&&(st||me),fog:!!H,useFog:M.fog===!0,fogExp2:!!H&&H.isFogExp2,flatShading:M.flatShading===!0&&M.wireframe===!1,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:Ee,skinning:F.isSkinnedMesh===!0,morphTargets:V.morphAttributes.position!==void 0,morphNormals:V.morphAttributes.normal!==void 0,morphColors:V.morphAttributes.color!==void 0,morphTargetsCount:Me,morphTextureStride:tt,numDirLights:v.directional.length,numPointLights:v.point.length,numSpotLights:v.spot.length,numSpotLightMaps:v.spotLightMap.length,numRectAreaLights:v.rectArea.length,numHemiLights:v.hemi.length,numDirLightShadows:v.directionalShadowMap.length,numPointLightShadows:v.pointShadowMap.length,numSpotLightShadows:v.spotShadowMap.length,numSpotLightShadowsWithMaps:v.numSpotLightShadowsWithMaps,numLightProbes:v.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:M.dithering,shadowMapEnabled:n.shadowMap.enabled&&I.length>0,shadowMapType:n.shadowMap.type,toneMapping:Je,decodeVideoTexture:st&&M.map.isVideoTexture===!0&&ht.getTransfer(M.map.colorSpace)===mt,decodeVideoTextureEmissive:ae&&M.emissiveMap.isVideoTexture===!0&&ht.getTransfer(M.emissiveMap.colorSpace)===mt,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===Un,flipSided:M.side===nn,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:Re&&M.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Re&&M.extensions.multiDraw===!0||Le)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return Et.vertexUv1s=l.has(1),Et.vertexUv2s=l.has(2),Et.vertexUv3s=l.has(3),l.clear(),Et}function f(M){let v=[];if(M.shaderID?v.push(M.shaderID):(v.push(M.customVertexShaderID),v.push(M.customFragmentShaderID)),M.defines!==void 0)for(let I in M.defines)v.push(I),v.push(M.defines[I]);return M.isRawShaderMaterial===!1&&(x(v,M),y(v,M),v.push(n.outputColorSpace)),v.push(M.customProgramCacheKey),v.join()}function x(M,v){M.push(v.precision),M.push(v.outputColorSpace),M.push(v.envMapMode),M.push(v.envMapCubeUVHeight),M.push(v.mapUv),M.push(v.alphaMapUv),M.push(v.lightMapUv),M.push(v.aoMapUv),M.push(v.bumpMapUv),M.push(v.normalMapUv),M.push(v.displacementMapUv),M.push(v.emissiveMapUv),M.push(v.metalnessMapUv),M.push(v.roughnessMapUv),M.push(v.anisotropyMapUv),M.push(v.clearcoatMapUv),M.push(v.clearcoatNormalMapUv),M.push(v.clearcoatRoughnessMapUv),M.push(v.iridescenceMapUv),M.push(v.iridescenceThicknessMapUv),M.push(v.sheenColorMapUv),M.push(v.sheenRoughnessMapUv),M.push(v.specularMapUv),M.push(v.specularColorMapUv),M.push(v.specularIntensityMapUv),M.push(v.transmissionMapUv),M.push(v.thicknessMapUv),M.push(v.combine),M.push(v.fogExp2),M.push(v.sizeAttenuation),M.push(v.morphTargetsCount),M.push(v.morphAttributeCount),M.push(v.numDirLights),M.push(v.numPointLights),M.push(v.numSpotLights),M.push(v.numSpotLightMaps),M.push(v.numHemiLights),M.push(v.numRectAreaLights),M.push(v.numDirLightShadows),M.push(v.numPointLightShadows),M.push(v.numSpotLightShadows),M.push(v.numSpotLightShadowsWithMaps),M.push(v.numLightProbes),M.push(v.shadowMapType),M.push(v.toneMapping),M.push(v.numClippingPlanes),M.push(v.numClipIntersection),M.push(v.depthPacking)}function y(M,v){A.disableAll(),v.supportsVertexTextures&&A.enable(0),v.instancing&&A.enable(1),v.instancingColor&&A.enable(2),v.instancingMorph&&A.enable(3),v.matcap&&A.enable(4),v.envMap&&A.enable(5),v.normalMapObjectSpace&&A.enable(6),v.normalMapTangentSpace&&A.enable(7),v.clearcoat&&A.enable(8),v.iridescence&&A.enable(9),v.alphaTest&&A.enable(10),v.vertexColors&&A.enable(11),v.vertexAlphas&&A.enable(12),v.vertexUv1s&&A.enable(13),v.vertexUv2s&&A.enable(14),v.vertexUv3s&&A.enable(15),v.vertexTangents&&A.enable(16),v.anisotropy&&A.enable(17),v.alphaHash&&A.enable(18),v.batching&&A.enable(19),v.dispersion&&A.enable(20),v.batchingColor&&A.enable(21),v.gradientMap&&A.enable(22),M.push(A.mask),A.disableAll(),v.fog&&A.enable(0),v.useFog&&A.enable(1),v.flatShading&&A.enable(2),v.logarithmicDepthBuffer&&A.enable(3),v.reversedDepthBuffer&&A.enable(4),v.skinning&&A.enable(5),v.morphTargets&&A.enable(6),v.morphNormals&&A.enable(7),v.morphColors&&A.enable(8),v.premultipliedAlpha&&A.enable(9),v.shadowMapEnabled&&A.enable(10),v.doubleSided&&A.enable(11),v.flipSided&&A.enable(12),v.useDepthPacking&&A.enable(13),v.dithering&&A.enable(14),v.transmission&&A.enable(15),v.sheen&&A.enable(16),v.opaque&&A.enable(17),v.pointsUvs&&A.enable(18),v.decodeVideoTexture&&A.enable(19),v.decodeVideoTextureEmissive&&A.enable(20),v.alphaToCoverage&&A.enable(21),M.push(A.mask)}function b(M){let v=g[M.type],I;if(v){let R=li[v];I=wd.clone(R.uniforms)}else I=M.uniforms;return I}function T(M,v){let I;for(let R=0,F=c.length;R<F;R++){let H=c[R];if(H.cacheKey===v){I=H,++I.usedTimes;break}}return I===void 0&&(I=new Yy(n,v,M,r),c.push(I)),I}function w(M){if(--M.usedTimes===0){let v=c.indexOf(M);c[v]=c[c.length-1],c.pop(),M.destroy()}}function P(M){o.remove(M)}function L(){o.dispose()}return{getParameters:p,getProgramCacheKey:f,getUniforms:b,acquireProgram:T,releaseProgram:w,releaseShaderCache:P,programs:c,dispose:L}}function Jy(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let A=n.get(a);return A===void 0&&(A={},n.set(a,A)),A}function i(a){n.delete(a)}function s(a,A,o){n.get(a)[A]=o}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function Ky(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.z!==e.z?n.z-e.z:n.id-e.id}function Zd(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function Jd(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(h,u,d,g,m,p){let f=n[e];return f===void 0?(f={id:h.id,object:h,geometry:u,material:d,groupOrder:g,renderOrder:h.renderOrder,z:m,group:p},n[e]=f):(f.id=h.id,f.object=h,f.geometry=u,f.material=d,f.groupOrder=g,f.renderOrder=h.renderOrder,f.z=m,f.group=p),e++,f}function A(h,u,d,g,m,p){let f=a(h,u,d,g,m,p);d.transmission>0?i.push(f):d.transparent===!0?s.push(f):t.push(f)}function o(h,u,d,g,m,p){let f=a(h,u,d,g,m,p);d.transmission>0?i.unshift(f):d.transparent===!0?s.unshift(f):t.unshift(f)}function l(h,u){t.length>1&&t.sort(h||Ky),i.length>1&&i.sort(u||Zd),s.length>1&&s.sort(u||Zd)}function c(){for(let h=e,u=n.length;h<u;h++){let d=n[h];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:A,unshift:o,finish:c,sort:l}}function Qy(){let n=new WeakMap;function e(i,s){let r=n.get(i),a;return r===void 0?(a=new Jd,n.set(i,[a])):s>=r.length?(a=new Jd,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function ev(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new D,color:new Ve};break;case"SpotLight":t={position:new D,direction:new D,color:new Ve,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new D,color:new Ve,distance:0,decay:0};break;case"HemisphereLight":t={direction:new D,skyColor:new Ve,groundColor:new Ve};break;case"RectAreaLight":t={color:new Ve,position:new D,halfWidth:new D,halfHeight:new D};break}return n[e.id]=t,t}}}function tv(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new oe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new oe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new oe,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var nv=0;function iv(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function sv(n){let e=new ev,t=tv(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)i.probe.push(new D);let s=new D,r=new ct,a=new ct;function A(l){let c=0,h=0,u=0;for(let M=0;M<9;M++)i.probe[M].set(0,0,0);let d=0,g=0,m=0,p=0,f=0,x=0,y=0,b=0,T=0,w=0,P=0;l.sort(iv);for(let M=0,v=l.length;M<v;M++){let I=l[M],R=I.color,F=I.intensity,H=I.distance,V=I.shadow&&I.shadow.map?I.shadow.map.texture:null;if(I.isAmbientLight)c+=R.r*F,h+=R.g*F,u+=R.b*F;else if(I.isLightProbe){for(let G=0;G<9;G++)i.probe[G].addScaledVector(I.sh.coefficients[G],F);P++}else if(I.isDirectionalLight){let G=e.get(I);if(G.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let j=I.shadow,W=t.get(I);W.shadowIntensity=j.intensity,W.shadowBias=j.bias,W.shadowNormalBias=j.normalBias,W.shadowRadius=j.radius,W.shadowMapSize=j.mapSize,i.directionalShadow[d]=W,i.directionalShadowMap[d]=V,i.directionalShadowMatrix[d]=I.shadow.matrix,x++}i.directional[d]=G,d++}else if(I.isSpotLight){let G=e.get(I);G.position.setFromMatrixPosition(I.matrixWorld),G.color.copy(R).multiplyScalar(F),G.distance=H,G.coneCos=Math.cos(I.angle),G.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),G.decay=I.decay,i.spot[m]=G;let j=I.shadow;if(I.map&&(i.spotLightMap[T]=I.map,T++,j.updateMatrices(I),I.castShadow&&w++),i.spotLightMatrix[m]=j.matrix,I.castShadow){let W=t.get(I);W.shadowIntensity=j.intensity,W.shadowBias=j.bias,W.shadowNormalBias=j.normalBias,W.shadowRadius=j.radius,W.shadowMapSize=j.mapSize,i.spotShadow[m]=W,i.spotShadowMap[m]=V,b++}m++}else if(I.isRectAreaLight){let G=e.get(I);G.color.copy(R).multiplyScalar(F),G.halfWidth.set(I.width*.5,0,0),G.halfHeight.set(0,I.height*.5,0),i.rectArea[p]=G,p++}else if(I.isPointLight){let G=e.get(I);if(G.color.copy(I.color).multiplyScalar(I.intensity),G.distance=I.distance,G.decay=I.decay,I.castShadow){let j=I.shadow,W=t.get(I);W.shadowIntensity=j.intensity,W.shadowBias=j.bias,W.shadowNormalBias=j.normalBias,W.shadowRadius=j.radius,W.shadowMapSize=j.mapSize,W.shadowCameraNear=j.camera.near,W.shadowCameraFar=j.camera.far,i.pointShadow[g]=W,i.pointShadowMap[g]=V,i.pointShadowMatrix[g]=I.shadow.matrix,y++}i.point[g]=G,g++}else if(I.isHemisphereLight){let G=e.get(I);G.skyColor.copy(I.color).multiplyScalar(F),G.groundColor.copy(I.groundColor).multiplyScalar(F),i.hemi[f]=G,f++}}p>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ye.LTC_FLOAT_1,i.rectAreaLTC2=ye.LTC_FLOAT_2):(i.rectAreaLTC1=ye.LTC_HALF_1,i.rectAreaLTC2=ye.LTC_HALF_2)),i.ambient[0]=c,i.ambient[1]=h,i.ambient[2]=u;let L=i.hash;(L.directionalLength!==d||L.pointLength!==g||L.spotLength!==m||L.rectAreaLength!==p||L.hemiLength!==f||L.numDirectionalShadows!==x||L.numPointShadows!==y||L.numSpotShadows!==b||L.numSpotMaps!==T||L.numLightProbes!==P)&&(i.directional.length=d,i.spot.length=m,i.rectArea.length=p,i.point.length=g,i.hemi.length=f,i.directionalShadow.length=x,i.directionalShadowMap.length=x,i.pointShadow.length=y,i.pointShadowMap.length=y,i.spotShadow.length=b,i.spotShadowMap.length=b,i.directionalShadowMatrix.length=x,i.pointShadowMatrix.length=y,i.spotLightMatrix.length=b+T-w,i.spotLightMap.length=T,i.numSpotLightShadowsWithMaps=w,i.numLightProbes=P,L.directionalLength=d,L.pointLength=g,L.spotLength=m,L.rectAreaLength=p,L.hemiLength=f,L.numDirectionalShadows=x,L.numPointShadows=y,L.numSpotShadows=b,L.numSpotMaps=T,L.numLightProbes=P,i.version=nv++)}function o(l,c){let h=0,u=0,d=0,g=0,m=0,p=c.matrixWorldInverse;for(let f=0,x=l.length;f<x;f++){let y=l[f];if(y.isDirectionalLight){let b=i.directional[h];b.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(p),h++}else if(y.isSpotLight){let b=i.spot[d];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(p),b.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(p),d++}else if(y.isRectAreaLight){let b=i.rectArea[g];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(p),a.identity(),r.copy(y.matrixWorld),r.premultiply(p),a.extractRotation(r),b.halfWidth.set(y.width*.5,0,0),b.halfHeight.set(0,y.height*.5,0),b.halfWidth.applyMatrix4(a),b.halfHeight.applyMatrix4(a),g++}else if(y.isPointLight){let b=i.point[u];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(p),u++}else if(y.isHemisphereLight){let b=i.hemi[m];b.direction.setFromMatrixPosition(y.matrixWorld),b.direction.transformDirection(p),m++}}}return{setup:A,setupView:o,state:i}}function Kd(n){let e=new sv(n),t=[],i=[];function s(c){l.camera=c,t.length=0,i.length=0}function r(c){t.push(c)}function a(c){i.push(c)}function A(){e.setup(t)}function o(c){e.setupView(t,c)}let l={lightsArray:t,shadowsArray:i,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:A,setupLightsView:o,pushLight:r,pushShadow:a}}function rv(n){let e=new WeakMap;function t(s,r=0){let a=e.get(s),A;return a===void 0?(A=new Kd(n),e.set(s,[A])):r>=a.length?(A=new Kd(n),a.push(A)):A=a[r],A}function i(){e=new WeakMap}return{get:t,dispose:i}}var av=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Av=`uniform sampler2D shadow_pass;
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
}`;function ov(n,e,t){let i=new ur,s=new oe,r=new oe,a=new Ut,A=new so({depthPacking:ud}),o=new ro,l={},c=t.maxTextureSize,h={[Si]:nn,[nn]:Si,[Un]:Un},u=new Nn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new oe},radius:{value:4}},vertexShader:av,fragmentShader:Av}),d=u.clone();d.defines.HORIZONTAL_PASS=1;let g=new _t;g.setAttribute("position",new kt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let m=new bt(g,u),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=kc;let f=this.type;this.render=function(w,P,L){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||w.length===0)return;let M=n.getRenderTarget(),v=n.getActiveCubeFace(),I=n.getActiveMipmapLevel(),R=n.state;R.setBlending(oi),R.buffers.depth.getReversed()===!0?R.buffers.color.setClear(0,0,0,0):R.buffers.color.setClear(1,1,1,1),R.buffers.depth.setTest(!0),R.setScissorTest(!1);let F=f!==Ai&&this.type===Ai,H=f===Ai&&this.type!==Ai;for(let V=0,G=w.length;V<G;V++){let j=w[V],W=j.shadow;if(W===void 0){je("WebGLShadowMap:",j,"has no shadow.");continue}if(W.autoUpdate===!1&&W.needsUpdate===!1)continue;s.copy(W.mapSize);let te=W.getFrameExtents();if(s.multiply(te),r.copy(W.mapSize),(s.x>c||s.y>c)&&(s.x>c&&(r.x=Math.floor(c/te.x),s.x=r.x*te.x,W.mapSize.x=r.x),s.y>c&&(r.y=Math.floor(c/te.y),s.y=r.y*te.y,W.mapSize.y=r.y)),W.map===null||F===!0||H===!0){let Me=this.type!==Ai?{minFilter:an,magFilter:an}:{};W.map!==null&&W.map.dispose(),W.map=new ni(s.x,s.y,Me),W.map.texture.name=j.name+".shadowMap",W.camera.updateProjectionMatrix()}n.setRenderTarget(W.map),n.clear();let ie=W.getViewportCount();for(let Me=0;Me<ie;Me++){let tt=W.getViewport(Me);a.set(r.x*tt.x,r.y*tt.y,r.x*tt.z,r.y*tt.w),R.viewport(a),W.updateMatrices(j,Me),i=W.getFrustum(),b(P,L,W.camera,j,this.type)}W.isPointLightShadow!==!0&&this.type===Ai&&x(W,L),W.needsUpdate=!1}f=this.type,p.needsUpdate=!1,n.setRenderTarget(M,v,I)};function x(w,P){let L=e.update(m);u.defines.VSM_SAMPLES!==w.blurSamples&&(u.defines.VSM_SAMPLES=w.blurSamples,d.defines.VSM_SAMPLES=w.blurSamples,u.needsUpdate=!0,d.needsUpdate=!0),w.mapPass===null&&(w.mapPass=new ni(s.x,s.y)),u.uniforms.shadow_pass.value=w.map.texture,u.uniforms.resolution.value=w.mapSize,u.uniforms.radius.value=w.radius,n.setRenderTarget(w.mapPass),n.clear(),n.renderBufferDirect(P,null,L,u,m,null),d.uniforms.shadow_pass.value=w.mapPass.texture,d.uniforms.resolution.value=w.mapSize,d.uniforms.radius.value=w.radius,n.setRenderTarget(w.map),n.clear(),n.renderBufferDirect(P,null,L,d,m,null)}function y(w,P,L,M){let v=null,I=L.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(I!==void 0)v=I;else if(v=L.isPointLight===!0?o:A,n.localClippingEnabled&&P.clipShadows===!0&&Array.isArray(P.clippingPlanes)&&P.clippingPlanes.length!==0||P.displacementMap&&P.displacementScale!==0||P.alphaMap&&P.alphaTest>0||P.map&&P.alphaTest>0||P.alphaToCoverage===!0){let R=v.uuid,F=P.uuid,H=l[R];H===void 0&&(H={},l[R]=H);let V=H[F];V===void 0&&(V=v.clone(),H[F]=V,P.addEventListener("dispose",T)),v=V}if(v.visible=P.visible,v.wireframe=P.wireframe,M===Ai?v.side=P.shadowSide!==null?P.shadowSide:P.side:v.side=P.shadowSide!==null?P.shadowSide:h[P.side],v.alphaMap=P.alphaMap,v.alphaTest=P.alphaToCoverage===!0?.5:P.alphaTest,v.map=P.map,v.clipShadows=P.clipShadows,v.clippingPlanes=P.clippingPlanes,v.clipIntersection=P.clipIntersection,v.displacementMap=P.displacementMap,v.displacementScale=P.displacementScale,v.displacementBias=P.displacementBias,v.wireframeLinewidth=P.wireframeLinewidth,v.linewidth=P.linewidth,L.isPointLight===!0&&v.isMeshDistanceMaterial===!0){let R=n.properties.get(v);R.light=L}return v}function b(w,P,L,M,v){if(w.visible===!1)return;if(w.layers.test(P.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&v===Ai)&&(!w.frustumCulled||i.intersectsObject(w))){w.modelViewMatrix.multiplyMatrices(L.matrixWorldInverse,w.matrixWorld);let F=e.update(w),H=w.material;if(Array.isArray(H)){let V=F.groups;for(let G=0,j=V.length;G<j;G++){let W=V[G],te=H[W.materialIndex];if(te&&te.visible){let ie=y(w,te,M,v);w.onBeforeShadow(n,w,P,L,F,ie,W),n.renderBufferDirect(L,null,F,ie,w,W),w.onAfterShadow(n,w,P,L,F,ie,W)}}}else if(H.visible){let V=y(w,H,M,v);w.onBeforeShadow(n,w,P,L,F,V,null),n.renderBufferDirect(L,null,F,V,w,null),w.onAfterShadow(n,w,P,L,F,V,null)}}let R=w.children;for(let F=0,H=R.length;F<H;F++)b(R[F],P,L,M,v)}function T(w){w.target.removeEventListener("dispose",T);for(let L in l){let M=l[L],v=w.target.uuid;v in M&&(M[v].dispose(),delete M[v])}}}var lv={[xo]:yo,[vo]:Mo,[_o]:wo,[ms]:bo,[yo]:xo,[Mo]:vo,[wo]:_o,[bo]:ms};function cv(n,e){function t(){let N=!1,ve=new Ut,pe=null,me=new Ut(0,0,0,0);return{setMask:function(Ae){pe!==Ae&&!N&&(n.colorMask(Ae,Ae,Ae,Ae),pe=Ae)},setLocked:function(Ae){N=Ae},setClear:function(Ae,J,Re,Je,Et){Et===!0&&(Ae*=Je,J*=Je,Re*=Je),ve.set(Ae,J,Re,Je),me.equals(ve)===!1&&(n.clearColor(Ae,J,Re,Je),me.copy(ve))},reset:function(){N=!1,pe=null,me.set(-1,0,0,0)}}}function i(){let N=!1,ve=!1,pe=null,me=null,Ae=null;return{setReversed:function(J){if(ve!==J){let Re=e.get("EXT_clip_control");J?Re.clipControlEXT(Re.LOWER_LEFT_EXT,Re.ZERO_TO_ONE_EXT):Re.clipControlEXT(Re.LOWER_LEFT_EXT,Re.NEGATIVE_ONE_TO_ONE_EXT),ve=J;let Je=Ae;Ae=null,this.setClear(Je)}},getReversed:function(){return ve},setTest:function(J){J?ee(n.DEPTH_TEST):Ee(n.DEPTH_TEST)},setMask:function(J){pe!==J&&!N&&(n.depthMask(J),pe=J)},setFunc:function(J){if(ve&&(J=lv[J]),me!==J){switch(J){case xo:n.depthFunc(n.NEVER);break;case yo:n.depthFunc(n.ALWAYS);break;case vo:n.depthFunc(n.LESS);break;case ms:n.depthFunc(n.LEQUAL);break;case _o:n.depthFunc(n.EQUAL);break;case bo:n.depthFunc(n.GEQUAL);break;case Mo:n.depthFunc(n.GREATER);break;case wo:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}me=J}},setLocked:function(J){N=J},setClear:function(J){Ae!==J&&(ve&&(J=1-J),n.clearDepth(J),Ae=J)},reset:function(){N=!1,pe=null,me=null,Ae=null,ve=!1}}}function s(){let N=!1,ve=null,pe=null,me=null,Ae=null,J=null,Re=null,Je=null,Et=null;return{setTest:function(xt){N||(xt?ee(n.STENCIL_TEST):Ee(n.STENCIL_TEST))},setMask:function(xt){ve!==xt&&!N&&(n.stencilMask(xt),ve=xt)},setFunc:function(xt,Kn,kn){(pe!==xt||me!==Kn||Ae!==kn)&&(n.stencilFunc(xt,Kn,kn),pe=xt,me=Kn,Ae=kn)},setOp:function(xt,Kn,kn){(J!==xt||Re!==Kn||Je!==kn)&&(n.stencilOp(xt,Kn,kn),J=xt,Re=Kn,Je=kn)},setLocked:function(xt){N=xt},setClear:function(xt){Et!==xt&&(n.clearStencil(xt),Et=xt)},reset:function(){N=!1,ve=null,pe=null,me=null,Ae=null,J=null,Re=null,Je=null,Et=null}}}let r=new t,a=new i,A=new s,o=new WeakMap,l=new WeakMap,c={},h={},u=new WeakMap,d=[],g=null,m=!1,p=null,f=null,x=null,y=null,b=null,T=null,w=null,P=new Ve(0,0,0),L=0,M=!1,v=null,I=null,R=null,F=null,H=null,V=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),G=!1,j=0,W=n.getParameter(n.VERSION);W.indexOf("WebGL")!==-1?(j=parseFloat(/^WebGL (\d)/.exec(W)[1]),G=j>=1):W.indexOf("OpenGL ES")!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),G=j>=2);let te=null,ie={},Me=n.getParameter(n.SCISSOR_BOX),tt=n.getParameter(n.VIEWPORT),ot=new Ut().fromArray(Me),ft=new Ut().fromArray(tt);function pt(N,ve,pe,me){let Ae=new Uint8Array(4),J=n.createTexture();n.bindTexture(N,J),n.texParameteri(N,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(N,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Re=0;Re<pe;Re++)N===n.TEXTURE_3D||N===n.TEXTURE_2D_ARRAY?n.texImage3D(ve,0,n.RGBA,1,1,me,0,n.RGBA,n.UNSIGNED_BYTE,Ae):n.texImage2D(ve+Re,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,Ae);return J}let Z={};Z[n.TEXTURE_2D]=pt(n.TEXTURE_2D,n.TEXTURE_2D,1),Z[n.TEXTURE_CUBE_MAP]=pt(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Z[n.TEXTURE_2D_ARRAY]=pt(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Z[n.TEXTURE_3D]=pt(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),A.setClear(0),ee(n.DEPTH_TEST),a.setFunc(ms),ne(!1),le(Oc),ee(n.CULL_FACE),se(oi);function ee(N){c[N]!==!0&&(n.enable(N),c[N]=!0)}function Ee(N){c[N]!==!1&&(n.disable(N),c[N]=!1)}function He(N,ve){return h[N]!==ve?(n.bindFramebuffer(N,ve),h[N]=ve,N===n.DRAW_FRAMEBUFFER&&(h[n.FRAMEBUFFER]=ve),N===n.FRAMEBUFFER&&(h[n.DRAW_FRAMEBUFFER]=ve),!0):!1}function Le(N,ve){let pe=d,me=!1;if(N){pe=u.get(ve),pe===void 0&&(pe=[],u.set(ve,pe));let Ae=N.textures;if(pe.length!==Ae.length||pe[0]!==n.COLOR_ATTACHMENT0){for(let J=0,Re=Ae.length;J<Re;J++)pe[J]=n.COLOR_ATTACHMENT0+J;pe.length=Ae.length,me=!0}}else pe[0]!==n.BACK&&(pe[0]=n.BACK,me=!0);me&&n.drawBuffers(pe)}function st(N){return g!==N?(n.useProgram(N),g=N,!0):!1}let Mt={[Wi]:n.FUNC_ADD,[Ou]:n.FUNC_SUBTRACT,[ku]:n.FUNC_REVERSE_SUBTRACT};Mt[zu]=n.MIN,Mt[Hu]=n.MAX;let $e={[Vu]:n.ZERO,[Gu]:n.ONE,[Wu]:n.SRC_COLOR,[OA]:n.SRC_ALPHA,[Zu]:n.SRC_ALPHA_SATURATE,[Yu]:n.DST_COLOR,[qu]:n.DST_ALPHA,[Xu]:n.ONE_MINUS_SRC_COLOR,[kA]:n.ONE_MINUS_SRC_ALPHA,[ju]:n.ONE_MINUS_DST_COLOR,[$u]:n.ONE_MINUS_DST_ALPHA,[Ju]:n.CONSTANT_COLOR,[Ku]:n.ONE_MINUS_CONSTANT_COLOR,[Qu]:n.CONSTANT_ALPHA,[ed]:n.ONE_MINUS_CONSTANT_ALPHA};function se(N,ve,pe,me,Ae,J,Re,Je,Et,xt){if(N===oi){m===!0&&(Ee(n.BLEND),m=!1);return}if(m===!1&&(ee(n.BLEND),m=!0),N!==Bu){if(N!==p||xt!==M){if((f!==Wi||b!==Wi)&&(n.blendEquation(n.FUNC_ADD),f=Wi,b=Wi),xt)switch(N){case ps:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case zc:n.blendFunc(n.ONE,n.ONE);break;case Hc:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Vc:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:nt("WebGLState: Invalid blending: ",N);break}else switch(N){case ps:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case zc:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Hc:nt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Vc:nt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:nt("WebGLState: Invalid blending: ",N);break}x=null,y=null,T=null,w=null,P.set(0,0,0),L=0,p=N,M=xt}return}Ae=Ae||ve,J=J||pe,Re=Re||me,(ve!==f||Ae!==b)&&(n.blendEquationSeparate(Mt[ve],Mt[Ae]),f=ve,b=Ae),(pe!==x||me!==y||J!==T||Re!==w)&&(n.blendFuncSeparate($e[pe],$e[me],$e[J],$e[Re]),x=pe,y=me,T=J,w=Re),(Je.equals(P)===!1||Et!==L)&&(n.blendColor(Je.r,Je.g,Je.b,Et),P.copy(Je),L=Et),p=N,M=!1}function C(N,ve){N.side===Un?Ee(n.CULL_FACE):ee(n.CULL_FACE);let pe=N.side===nn;ve&&(pe=!pe),ne(pe),N.blending===ps&&N.transparent===!1?se(oi):se(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),a.setFunc(N.depthFunc),a.setTest(N.depthTest),a.setMask(N.depthWrite),r.setMask(N.colorWrite);let me=N.stencilWrite;A.setTest(me),me&&(A.setMask(N.stencilWriteMask),A.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),A.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),ae(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?ee(n.SAMPLE_ALPHA_TO_COVERAGE):Ee(n.SAMPLE_ALPHA_TO_COVERAGE)}function ne(N){v!==N&&(N?n.frontFace(n.CW):n.frontFace(n.CCW),v=N)}function le(N){N!==Uu?(ee(n.CULL_FACE),N!==I&&(N===Oc?n.cullFace(n.BACK):N===Fu?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Ee(n.CULL_FACE),I=N}function de(N){N!==R&&(G&&n.lineWidth(N),R=N)}function ae(N,ve,pe){N?(ee(n.POLYGON_OFFSET_FILL),(F!==ve||H!==pe)&&(n.polygonOffset(ve,pe),F=ve,H=pe)):Ee(n.POLYGON_OFFSET_FILL)}function Pe(N){N?ee(n.SCISSOR_TEST):Ee(n.SCISSOR_TEST)}function ge(N){N===void 0&&(N=n.TEXTURE0+V-1),te!==N&&(n.activeTexture(N),te=N)}function Te(N,ve,pe){pe===void 0&&(te===null?pe=n.TEXTURE0+V-1:pe=te);let me=ie[pe];me===void 0&&(me={type:void 0,texture:void 0},ie[pe]=me),(me.type!==N||me.texture!==ve)&&(te!==pe&&(n.activeTexture(pe),te=pe),n.bindTexture(N,ve||Z[N]),me.type=N,me.texture=ve)}function E(){let N=ie[te];N!==void 0&&N.type!==void 0&&(n.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function _(){try{n.compressedTexImage2D(...arguments)}catch(N){N("WebGLState:",N)}}function z(){try{n.compressedTexImage3D(...arguments)}catch(N){N("WebGLState:",N)}}function Y(){try{n.texSubImage2D(...arguments)}catch(N){N("WebGLState:",N)}}function K(){try{n.texSubImage3D(...arguments)}catch(N){N("WebGLState:",N)}}function $(){try{n.compressedTexSubImage2D(...arguments)}catch(N){N("WebGLState:",N)}}function Ne(){try{n.compressedTexSubImage3D(...arguments)}catch(N){N("WebGLState:",N)}}function xe(){try{n.texStorage2D(...arguments)}catch(N){N("WebGLState:",N)}}function ke(){try{n.texStorage3D(...arguments)}catch(N){N("WebGLState:",N)}}function De(){try{n.texImage2D(...arguments)}catch(N){N("WebGLState:",N)}}function re(){try{n.texImage3D(...arguments)}catch(N){N("WebGLState:",N)}}function fe(N){ot.equals(N)===!1&&(n.scissor(N.x,N.y,N.z,N.w),ot.copy(N))}function qe(N){ft.equals(N)===!1&&(n.viewport(N.x,N.y,N.z,N.w),ft.copy(N))}function We(N,ve){let pe=l.get(ve);pe===void 0&&(pe=new WeakMap,l.set(ve,pe));let me=pe.get(N);me===void 0&&(me=n.getUniformBlockIndex(ve,N.name),pe.set(N,me))}function we(N,ve){let me=l.get(ve).get(N);o.get(ve)!==me&&(n.uniformBlockBinding(ve,me,N.__bindingPointIndex),o.set(ve,me))}function Ze(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),c={},te=null,ie={},h={},u=new WeakMap,d=[],g=null,m=!1,p=null,f=null,x=null,y=null,b=null,T=null,w=null,P=new Ve(0,0,0),L=0,M=!1,v=null,I=null,R=null,F=null,H=null,ot.set(0,0,n.canvas.width,n.canvas.height),ft.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),A.reset()}return{buffers:{color:r,depth:a,stencil:A},enable:ee,disable:Ee,bindFramebuffer:He,drawBuffers:Le,useProgram:st,setBlending:se,setMaterial:C,setFlipSided:ne,setCullFace:le,setLineWidth:de,setPolygonOffset:ae,setScissorTest:Pe,activeTexture:ge,bindTexture:Te,unbindTexture:E,compressedTexImage2D:_,compressedTexImage3D:z,texImage2D:De,texImage3D:re,updateUBOMapping:We,uniformBlockBinding:we,texStorage2D:xe,texStorage3D:ke,texSubImage2D:Y,texSubImage3D:K,compressedTexSubImage2D:$,compressedTexSubImage3D:Ne,scissor:fe,viewport:qe,reset:Ze}}function hv(n,e,t,i,s,r,a){let A=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,o=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new oe,c=new WeakMap,h,u=new WeakMap,d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(E,_){return d?new OffscreenCanvas(E,_):Zr("canvas")}function m(E,_,z){let Y=1,K=Te(E);if((K.width>z||K.height>z)&&(Y=z/Math.max(K.width,K.height)),Y<1)if(typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&E instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&E instanceof ImageBitmap||typeof VideoFrame<"u"&&E instanceof VideoFrame){let $=Math.floor(Y*K.width),Ne=Math.floor(Y*K.height);h===void 0&&(h=g($,Ne));let xe=_?g($,Ne):h;return xe.width=$,xe.height=Ne,xe.getContext("2d").drawImage(E,0,0,$,Ne),je("WebGLRenderer: Texture has been resized from ("+K.width+"x"+K.height+") to ("+$+"x"+Ne+")."),xe}else return"data"in E&&je("WebGLRenderer: Image in DataTexture is too big ("+K.width+"x"+K.height+")."),E;return E}function p(E){return E.generateMipmaps}function f(E){n.generateMipmap(E)}function x(E){return E.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:E.isWebGL3DRenderTarget?n.TEXTURE_3D:E.isWebGLArrayRenderTarget||E.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function y(E,_,z,Y,K=!1){if(E!==null){if(n[E]!==void 0)return n[E];je("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+E+"'")}let $=_;if(_===n.RED&&(z===n.FLOAT&&($=n.R32F),z===n.HALF_FLOAT&&($=n.R16F),z===n.UNSIGNED_BYTE&&($=n.R8)),_===n.RED_INTEGER&&(z===n.UNSIGNED_BYTE&&($=n.R8UI),z===n.UNSIGNED_SHORT&&($=n.R16UI),z===n.UNSIGNED_INT&&($=n.R32UI),z===n.BYTE&&($=n.R8I),z===n.SHORT&&($=n.R16I),z===n.INT&&($=n.R32I)),_===n.RG&&(z===n.FLOAT&&($=n.RG32F),z===n.HALF_FLOAT&&($=n.RG16F),z===n.UNSIGNED_BYTE&&($=n.RG8)),_===n.RG_INTEGER&&(z===n.UNSIGNED_BYTE&&($=n.RG8UI),z===n.UNSIGNED_SHORT&&($=n.RG16UI),z===n.UNSIGNED_INT&&($=n.RG32UI),z===n.BYTE&&($=n.RG8I),z===n.SHORT&&($=n.RG16I),z===n.INT&&($=n.RG32I)),_===n.RGB_INTEGER&&(z===n.UNSIGNED_BYTE&&($=n.RGB8UI),z===n.UNSIGNED_SHORT&&($=n.RGB16UI),z===n.UNSIGNED_INT&&($=n.RGB32UI),z===n.BYTE&&($=n.RGB8I),z===n.SHORT&&($=n.RGB16I),z===n.INT&&($=n.RGB32I)),_===n.RGBA_INTEGER&&(z===n.UNSIGNED_BYTE&&($=n.RGBA8UI),z===n.UNSIGNED_SHORT&&($=n.RGBA16UI),z===n.UNSIGNED_INT&&($=n.RGBA32UI),z===n.BYTE&&($=n.RGBA8I),z===n.SHORT&&($=n.RGBA16I),z===n.INT&&($=n.RGBA32I)),_===n.RGB&&(z===n.UNSIGNED_INT_5_9_9_9_REV&&($=n.RGB9_E5),z===n.UNSIGNED_INT_10F_11F_11F_REV&&($=n.R11F_G11F_B10F)),_===n.RGBA){let Ne=K?Yr:ht.getTransfer(Y);z===n.FLOAT&&($=n.RGBA32F),z===n.HALF_FLOAT&&($=n.RGBA16F),z===n.UNSIGNED_BYTE&&($=Ne===mt?n.SRGB8_ALPHA8:n.RGBA8),z===n.UNSIGNED_SHORT_4_4_4_4&&($=n.RGBA4),z===n.UNSIGNED_SHORT_5_5_5_1&&($=n.RGB5_A1)}return($===n.R16F||$===n.R32F||$===n.RG16F||$===n.RG32F||$===n.RGBA16F||$===n.RGBA32F)&&e.get("EXT_color_buffer_float"),$}function b(E,_){let z;return E?_===null||_===Zi||_===yr?z=n.DEPTH24_STENCIL8:_===Yn?z=n.DEPTH32F_STENCIL8:_===xr&&(z=n.DEPTH24_STENCIL8,je("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):_===null||_===Zi||_===yr?z=n.DEPTH_COMPONENT24:_===Yn?z=n.DEPTH_COMPONENT32F:_===xr&&(z=n.DEPTH_COMPONENT16),z}function T(E,_){return p(E)===!0||E.isFramebufferTexture&&E.minFilter!==an&&E.minFilter!==wn?Math.log2(Math.max(_.width,_.height))+1:E.mipmaps!==void 0&&E.mipmaps.length>0?E.mipmaps.length:E.isCompressedTexture&&Array.isArray(E.image)?_.mipmaps.length:1}function w(E){let _=E.target;_.removeEventListener("dispose",w),L(_),_.isVideoTexture&&c.delete(_)}function P(E){let _=E.target;_.removeEventListener("dispose",P),v(_)}function L(E){let _=i.get(E);if(_.__webglInit===void 0)return;let z=E.source,Y=u.get(z);if(Y){let K=Y[_.__cacheKey];K.usedTimes--,K.usedTimes===0&&M(E),Object.keys(Y).length===0&&u.delete(z)}i.remove(E)}function M(E){let _=i.get(E);n.deleteTexture(_.__webglTexture);let z=E.source,Y=u.get(z);delete Y[_.__cacheKey],a.memory.textures--}function v(E){let _=i.get(E);if(E.depthTexture&&(E.depthTexture.dispose(),i.remove(E.depthTexture)),E.isWebGLCubeRenderTarget)for(let Y=0;Y<6;Y++){if(Array.isArray(_.__webglFramebuffer[Y]))for(let K=0;K<_.__webglFramebuffer[Y].length;K++)n.deleteFramebuffer(_.__webglFramebuffer[Y][K]);else n.deleteFramebuffer(_.__webglFramebuffer[Y]);_.__webglDepthbuffer&&n.deleteRenderbuffer(_.__webglDepthbuffer[Y])}else{if(Array.isArray(_.__webglFramebuffer))for(let Y=0;Y<_.__webglFramebuffer.length;Y++)n.deleteFramebuffer(_.__webglFramebuffer[Y]);else n.deleteFramebuffer(_.__webglFramebuffer);if(_.__webglDepthbuffer&&n.deleteRenderbuffer(_.__webglDepthbuffer),_.__webglMultisampledFramebuffer&&n.deleteFramebuffer(_.__webglMultisampledFramebuffer),_.__webglColorRenderbuffer)for(let Y=0;Y<_.__webglColorRenderbuffer.length;Y++)_.__webglColorRenderbuffer[Y]&&n.deleteRenderbuffer(_.__webglColorRenderbuffer[Y]);_.__webglDepthRenderbuffer&&n.deleteRenderbuffer(_.__webglDepthRenderbuffer)}let z=E.textures;for(let Y=0,K=z.length;Y<K;Y++){let $=i.get(z[Y]);$.__webglTexture&&(n.deleteTexture($.__webglTexture),a.memory.textures--),i.remove(z[Y])}i.remove(E)}let I=0;function R(){I=0}function F(){let E=I;return E>=s.maxTextures&&je("WebGLTextures: Trying to use "+E+" texture units while this GPU supports only "+s.maxTextures),I+=1,E}function H(E){let _=[];return _.push(E.wrapS),_.push(E.wrapT),_.push(E.wrapR||0),_.push(E.magFilter),_.push(E.minFilter),_.push(E.anisotropy),_.push(E.internalFormat),_.push(E.format),_.push(E.type),_.push(E.generateMipmaps),_.push(E.premultiplyAlpha),_.push(E.flipY),_.push(E.unpackAlignment),_.push(E.colorSpace),_.join()}function V(E,_){let z=i.get(E);if(E.isVideoTexture&&Pe(E),E.isRenderTargetTexture===!1&&E.isExternalTexture!==!0&&E.version>0&&z.__version!==E.version){let Y=E.image;if(Y===null)je("WebGLRenderer: Texture marked for update but no image data found.");else if(Y.complete===!1)je("WebGLRenderer: Texture marked for update but image is incomplete");else{Z(z,E,_);return}}else E.isExternalTexture&&(z.__webglTexture=E.sourceTexture?E.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,z.__webglTexture,n.TEXTURE0+_)}function G(E,_){let z=i.get(E);if(E.isRenderTargetTexture===!1&&E.version>0&&z.__version!==E.version){Z(z,E,_);return}else E.isExternalTexture&&(z.__webglTexture=E.sourceTexture?E.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,z.__webglTexture,n.TEXTURE0+_)}function j(E,_){let z=i.get(E);if(E.isRenderTargetTexture===!1&&E.version>0&&z.__version!==E.version){Z(z,E,_);return}t.bindTexture(n.TEXTURE_3D,z.__webglTexture,n.TEXTURE0+_)}function W(E,_){let z=i.get(E);if(E.version>0&&z.__version!==E.version){ee(z,E,_);return}t.bindTexture(n.TEXTURE_CUBE_MAP,z.__webglTexture,n.TEXTURE0+_)}let te={[zA]:n.REPEAT,[ei]:n.CLAMP_TO_EDGE,[HA]:n.MIRRORED_REPEAT},ie={[an]:n.NEAREST,[cd]:n.NEAREST_MIPMAP_NEAREST,[Da]:n.NEAREST_MIPMAP_LINEAR,[wn]:n.LINEAR,[Eo]:n.LINEAR_MIPMAP_NEAREST,[ji]:n.LINEAR_MIPMAP_LINEAR},Me={[fd]:n.NEVER,[vd]:n.ALWAYS,[pd]:n.LESS,[Kc]:n.LEQUAL,[md]:n.EQUAL,[yd]:n.GEQUAL,[gd]:n.GREATER,[xd]:n.NOTEQUAL};function tt(E,_){if(_.type===Yn&&e.has("OES_texture_float_linear")===!1&&(_.magFilter===wn||_.magFilter===Eo||_.magFilter===Da||_.magFilter===ji||_.minFilter===wn||_.minFilter===Eo||_.minFilter===Da||_.minFilter===ji)&&je("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(E,n.TEXTURE_WRAP_S,te[_.wrapS]),n.texParameteri(E,n.TEXTURE_WRAP_T,te[_.wrapT]),(E===n.TEXTURE_3D||E===n.TEXTURE_2D_ARRAY)&&n.texParameteri(E,n.TEXTURE_WRAP_R,te[_.wrapR]),n.texParameteri(E,n.TEXTURE_MAG_FILTER,ie[_.magFilter]),n.texParameteri(E,n.TEXTURE_MIN_FILTER,ie[_.minFilter]),_.compareFunction&&(n.texParameteri(E,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(E,n.TEXTURE_COMPARE_FUNC,Me[_.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(_.magFilter===an||_.minFilter!==Da&&_.minFilter!==ji||_.type===Yn&&e.has("OES_texture_float_linear")===!1)return;if(_.anisotropy>1||i.get(_).__currentAnisotropy){let z=e.get("EXT_texture_filter_anisotropic");n.texParameterf(E,z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(_.anisotropy,s.getMaxAnisotropy())),i.get(_).__currentAnisotropy=_.anisotropy}}}function ot(E,_){let z=!1;E.__webglInit===void 0&&(E.__webglInit=!0,_.addEventListener("dispose",w));let Y=_.source,K=u.get(Y);K===void 0&&(K={},u.set(Y,K));let $=H(_);if($!==E.__cacheKey){K[$]===void 0&&(K[$]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,z=!0),K[$].usedTimes++;let Ne=K[E.__cacheKey];Ne!==void 0&&(K[E.__cacheKey].usedTimes--,Ne.usedTimes===0&&M(_)),E.__cacheKey=$,E.__webglTexture=K[$].texture}return z}function ft(E,_,z){return Math.floor(Math.floor(E/z)/_)}function pt(E,_,z,Y){let $=E.updateRanges;if($.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,_.width,_.height,z,Y,_.data);else{$.sort((re,fe)=>re.start-fe.start);let Ne=0;for(let re=1;re<$.length;re++){let fe=$[Ne],qe=$[re],We=fe.start+fe.count,we=ft(qe.start,_.width,4),Ze=ft(fe.start,_.width,4);qe.start<=We+1&&we===Ze&&ft(qe.start+qe.count-1,_.width,4)===we?fe.count=Math.max(fe.count,qe.start+qe.count-fe.start):(++Ne,$[Ne]=qe)}$.length=Ne+1;let xe=n.getParameter(n.UNPACK_ROW_LENGTH),ke=n.getParameter(n.UNPACK_SKIP_PIXELS),De=n.getParameter(n.UNPACK_SKIP_ROWS);n.pixelStorei(n.UNPACK_ROW_LENGTH,_.width);for(let re=0,fe=$.length;re<fe;re++){let qe=$[re],We=Math.floor(qe.start/4),we=Math.ceil(qe.count/4),Ze=We%_.width,N=Math.floor(We/_.width),ve=we,pe=1;n.pixelStorei(n.UNPACK_SKIP_PIXELS,Ze),n.pixelStorei(n.UNPACK_SKIP_ROWS,N),t.texSubImage2D(n.TEXTURE_2D,0,Ze,N,ve,pe,z,Y,_.data)}E.clearUpdateRanges(),n.pixelStorei(n.UNPACK_ROW_LENGTH,xe),n.pixelStorei(n.UNPACK_SKIP_PIXELS,ke),n.pixelStorei(n.UNPACK_SKIP_ROWS,De)}}function Z(E,_,z){let Y=n.TEXTURE_2D;(_.isDataArrayTexture||_.isCompressedArrayTexture)&&(Y=n.TEXTURE_2D_ARRAY),_.isData3DTexture&&(Y=n.TEXTURE_3D);let K=ot(E,_),$=_.source;t.bindTexture(Y,E.__webglTexture,n.TEXTURE0+z);let Ne=i.get($);if($.version!==Ne.__version||K===!0){t.activeTexture(n.TEXTURE0+z);let xe=ht.getPrimaries(ht.workingColorSpace),ke=_.colorSpace===Pi?null:ht.getPrimaries(_.colorSpace),De=_.colorSpace===Pi||xe===ke?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,_.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,_.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,De);let re=m(_.image,!1,s.maxTextureSize);re=ge(_,re);let fe=r.convert(_.format,_.colorSpace),qe=r.convert(_.type),We=y(_.internalFormat,fe,qe,_.colorSpace,_.isVideoTexture);tt(Y,_);let we,Ze=_.mipmaps,N=_.isVideoTexture!==!0,ve=Ne.__version===void 0||K===!0,pe=$.dataReady,me=T(_,re);if(_.isDepthTexture)We=b(_.format===vr,_.type),ve&&(N?t.texStorage2D(n.TEXTURE_2D,1,We,re.width,re.height):t.texImage2D(n.TEXTURE_2D,0,We,re.width,re.height,0,fe,qe,null));else if(_.isDataTexture)if(Ze.length>0){N&&ve&&t.texStorage2D(n.TEXTURE_2D,me,We,Ze[0].width,Ze[0].height);for(let Ae=0,J=Ze.length;Ae<J;Ae++)we=Ze[Ae],N?pe&&t.texSubImage2D(n.TEXTURE_2D,Ae,0,0,we.width,we.height,fe,qe,we.data):t.texImage2D(n.TEXTURE_2D,Ae,We,we.width,we.height,0,fe,qe,we.data);_.generateMipmaps=!1}else N?(ve&&t.texStorage2D(n.TEXTURE_2D,me,We,re.width,re.height),pe&&pt(_,re,fe,qe)):t.texImage2D(n.TEXTURE_2D,0,We,re.width,re.height,0,fe,qe,re.data);else if(_.isCompressedTexture)if(_.isCompressedArrayTexture){N&&ve&&t.texStorage3D(n.TEXTURE_2D_ARRAY,me,We,Ze[0].width,Ze[0].height,re.depth);for(let Ae=0,J=Ze.length;Ae<J;Ae++)if(we=Ze[Ae],_.format!==Fn)if(fe!==null)if(N){if(pe)if(_.layerUpdates.size>0){let Re=rh(we.width,we.height,_.format,_.type);for(let Je of _.layerUpdates){let Et=we.data.subarray(Je*Re/we.data.BYTES_PER_ELEMENT,(Je+1)*Re/we.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,Ae,0,0,Je,we.width,we.height,1,fe,Et)}_.clearLayerUpdates()}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,Ae,0,0,0,we.width,we.height,re.depth,fe,we.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,Ae,We,we.width,we.height,re.depth,0,we.data,0,0);else je("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else N?pe&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,Ae,0,0,0,we.width,we.height,re.depth,fe,qe,we.data):t.texImage3D(n.TEXTURE_2D_ARRAY,Ae,We,we.width,we.height,re.depth,0,fe,qe,we.data)}else{N&&ve&&t.texStorage2D(n.TEXTURE_2D,me,We,Ze[0].width,Ze[0].height);for(let Ae=0,J=Ze.length;Ae<J;Ae++)we=Ze[Ae],_.format!==Fn?fe!==null?N?pe&&t.compressedTexSubImage2D(n.TEXTURE_2D,Ae,0,0,we.width,we.height,fe,we.data):t.compressedTexImage2D(n.TEXTURE_2D,Ae,We,we.width,we.height,0,we.data):je("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):N?pe&&t.texSubImage2D(n.TEXTURE_2D,Ae,0,0,we.width,we.height,fe,qe,we.data):t.texImage2D(n.TEXTURE_2D,Ae,We,we.width,we.height,0,fe,qe,we.data)}else if(_.isDataArrayTexture)if(N){if(ve&&t.texStorage3D(n.TEXTURE_2D_ARRAY,me,We,re.width,re.height,re.depth),pe)if(_.layerUpdates.size>0){let Ae=rh(re.width,re.height,_.format,_.type);for(let J of _.layerUpdates){let Re=re.data.subarray(J*Ae/re.data.BYTES_PER_ELEMENT,(J+1)*Ae/re.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,J,re.width,re.height,1,fe,qe,Re)}_.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,re.width,re.height,re.depth,fe,qe,re.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,We,re.width,re.height,re.depth,0,fe,qe,re.data);else if(_.isData3DTexture)N?(ve&&t.texStorage3D(n.TEXTURE_3D,me,We,re.width,re.height,re.depth),pe&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,re.width,re.height,re.depth,fe,qe,re.data)):t.texImage3D(n.TEXTURE_3D,0,We,re.width,re.height,re.depth,0,fe,qe,re.data);else if(_.isFramebufferTexture){if(ve)if(N)t.texStorage2D(n.TEXTURE_2D,me,We,re.width,re.height);else{let Ae=re.width,J=re.height;for(let Re=0;Re<me;Re++)t.texImage2D(n.TEXTURE_2D,Re,We,Ae,J,0,fe,qe,null),Ae>>=1,J>>=1}}else if(Ze.length>0){if(N&&ve){let Ae=Te(Ze[0]);t.texStorage2D(n.TEXTURE_2D,me,We,Ae.width,Ae.height)}for(let Ae=0,J=Ze.length;Ae<J;Ae++)we=Ze[Ae],N?pe&&t.texSubImage2D(n.TEXTURE_2D,Ae,0,0,fe,qe,we):t.texImage2D(n.TEXTURE_2D,Ae,We,fe,qe,we);_.generateMipmaps=!1}else if(N){if(ve){let Ae=Te(re);t.texStorage2D(n.TEXTURE_2D,me,We,Ae.width,Ae.height)}pe&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,fe,qe,re)}else t.texImage2D(n.TEXTURE_2D,0,We,fe,qe,re);p(_)&&f(Y),Ne.__version=$.version,_.onUpdate&&_.onUpdate(_)}E.__version=_.version}function ee(E,_,z){if(_.image.length!==6)return;let Y=ot(E,_),K=_.source;t.bindTexture(n.TEXTURE_CUBE_MAP,E.__webglTexture,n.TEXTURE0+z);let $=i.get(K);if(K.version!==$.__version||Y===!0){t.activeTexture(n.TEXTURE0+z);let Ne=ht.getPrimaries(ht.workingColorSpace),xe=_.colorSpace===Pi?null:ht.getPrimaries(_.colorSpace),ke=_.colorSpace===Pi||Ne===xe?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,_.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,_.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,ke);let De=_.isCompressedTexture||_.image[0].isCompressedTexture,re=_.image[0]&&_.image[0].isDataTexture,fe=[];for(let J=0;J<6;J++)!De&&!re?fe[J]=m(_.image[J],!0,s.maxCubemapSize):fe[J]=re?_.image[J].image:_.image[J],fe[J]=ge(_,fe[J]);let qe=fe[0],We=r.convert(_.format,_.colorSpace),we=r.convert(_.type),Ze=y(_.internalFormat,We,we,_.colorSpace),N=_.isVideoTexture!==!0,ve=$.__version===void 0||Y===!0,pe=K.dataReady,me=T(_,qe);tt(n.TEXTURE_CUBE_MAP,_);let Ae;if(De){N&&ve&&t.texStorage2D(n.TEXTURE_CUBE_MAP,me,Ze,qe.width,qe.height);for(let J=0;J<6;J++){Ae=fe[J].mipmaps;for(let Re=0;Re<Ae.length;Re++){let Je=Ae[Re];_.format!==Fn?We!==null?N?pe&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,Re,0,0,Je.width,Je.height,We,Je.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,Re,Ze,Je.width,Je.height,0,Je.data):je("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):N?pe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,Re,0,0,Je.width,Je.height,We,we,Je.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,Re,Ze,Je.width,Je.height,0,We,we,Je.data)}}}else{if(Ae=_.mipmaps,N&&ve){Ae.length>0&&me++;let J=Te(fe[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,me,Ze,J.width,J.height)}for(let J=0;J<6;J++)if(re){N?pe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,fe[J].width,fe[J].height,We,we,fe[J].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Ze,fe[J].width,fe[J].height,0,We,we,fe[J].data);for(let Re=0;Re<Ae.length;Re++){let Et=Ae[Re].image[J].image;N?pe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,Re+1,0,0,Et.width,Et.height,We,we,Et.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,Re+1,Ze,Et.width,Et.height,0,We,we,Et.data)}}else{N?pe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,We,we,fe[J]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Ze,We,we,fe[J]);for(let Re=0;Re<Ae.length;Re++){let Je=Ae[Re];N?pe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,Re+1,0,0,We,we,Je.image[J]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,Re+1,Ze,We,we,Je.image[J])}}}p(_)&&f(n.TEXTURE_CUBE_MAP),$.__version=K.version,_.onUpdate&&_.onUpdate(_)}E.__version=_.version}function Ee(E,_,z,Y,K,$){let Ne=r.convert(z.format,z.colorSpace),xe=r.convert(z.type),ke=y(z.internalFormat,Ne,xe,z.colorSpace),De=i.get(_),re=i.get(z);if(re.__renderTarget=_,!De.__hasExternalTextures){let fe=Math.max(1,_.width>>$),qe=Math.max(1,_.height>>$);K===n.TEXTURE_3D||K===n.TEXTURE_2D_ARRAY?t.texImage3D(K,$,ke,fe,qe,_.depth,0,Ne,xe,null):t.texImage2D(K,$,ke,fe,qe,0,Ne,xe,null)}t.bindFramebuffer(n.FRAMEBUFFER,E),ae(_)?A.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Y,K,re.__webglTexture,0,de(_)):(K===n.TEXTURE_2D||K>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&K<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,Y,K,re.__webglTexture,$),t.bindFramebuffer(n.FRAMEBUFFER,null)}function He(E,_,z){if(n.bindRenderbuffer(n.RENDERBUFFER,E),_.depthBuffer){let Y=_.depthTexture,K=Y&&Y.isDepthTexture?Y.type:null,$=b(_.stencilBuffer,K),Ne=_.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,xe=de(_);ae(_)?A.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,xe,$,_.width,_.height):z?n.renderbufferStorageMultisample(n.RENDERBUFFER,xe,$,_.width,_.height):n.renderbufferStorage(n.RENDERBUFFER,$,_.width,_.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Ne,n.RENDERBUFFER,E)}else{let Y=_.textures;for(let K=0;K<Y.length;K++){let $=Y[K],Ne=r.convert($.format,$.colorSpace),xe=r.convert($.type),ke=y($.internalFormat,Ne,xe,$.colorSpace),De=de(_);z&&ae(_)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,De,ke,_.width,_.height):ae(_)?A.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,De,ke,_.width,_.height):n.renderbufferStorage(n.RENDERBUFFER,ke,_.width,_.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Le(E,_){if(_&&_.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(n.FRAMEBUFFER,E),!(_.depthTexture&&_.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let Y=i.get(_.depthTexture);Y.__renderTarget=_,(!Y.__webglTexture||_.depthTexture.image.width!==_.width||_.depthTexture.image.height!==_.height)&&(_.depthTexture.image.width=_.width,_.depthTexture.image.height=_.height,_.depthTexture.needsUpdate=!0),V(_.depthTexture,0);let K=Y.__webglTexture,$=de(_);if(_.depthTexture.format===nr)ae(_)?A.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,K,0,$):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,K,0);else if(_.depthTexture.format===vr)ae(_)?A.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,K,0,$):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,K,0);else throw new Error("Unknown depthTexture format")}function st(E){let _=i.get(E),z=E.isWebGLCubeRenderTarget===!0;if(_.__boundDepthTexture!==E.depthTexture){let Y=E.depthTexture;if(_.__depthDisposeCallback&&_.__depthDisposeCallback(),Y){let K=()=>{delete _.__boundDepthTexture,delete _.__depthDisposeCallback,Y.removeEventListener("dispose",K)};Y.addEventListener("dispose",K),_.__depthDisposeCallback=K}_.__boundDepthTexture=Y}if(E.depthTexture&&!_.__autoAllocateDepthBuffer){if(z)throw new Error("target.depthTexture not supported in Cube render targets");let Y=E.texture.mipmaps;Y&&Y.length>0?Le(_.__webglFramebuffer[0],E):Le(_.__webglFramebuffer,E)}else if(z){_.__webglDepthbuffer=[];for(let Y=0;Y<6;Y++)if(t.bindFramebuffer(n.FRAMEBUFFER,_.__webglFramebuffer[Y]),_.__webglDepthbuffer[Y]===void 0)_.__webglDepthbuffer[Y]=n.createRenderbuffer(),He(_.__webglDepthbuffer[Y],E,!1);else{let K=E.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,$=_.__webglDepthbuffer[Y];n.bindRenderbuffer(n.RENDERBUFFER,$),n.framebufferRenderbuffer(n.FRAMEBUFFER,K,n.RENDERBUFFER,$)}}else{let Y=E.texture.mipmaps;if(Y&&Y.length>0?t.bindFramebuffer(n.FRAMEBUFFER,_.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,_.__webglFramebuffer),_.__webglDepthbuffer===void 0)_.__webglDepthbuffer=n.createRenderbuffer(),He(_.__webglDepthbuffer,E,!1);else{let K=E.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,$=_.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,$),n.framebufferRenderbuffer(n.FRAMEBUFFER,K,n.RENDERBUFFER,$)}}t.bindFramebuffer(n.FRAMEBUFFER,null)}function Mt(E,_,z){let Y=i.get(E);_!==void 0&&Ee(Y.__webglFramebuffer,E,E.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),z!==void 0&&st(E)}function $e(E){let _=E.texture,z=i.get(E),Y=i.get(_);E.addEventListener("dispose",P);let K=E.textures,$=E.isWebGLCubeRenderTarget===!0,Ne=K.length>1;if(Ne||(Y.__webglTexture===void 0&&(Y.__webglTexture=n.createTexture()),Y.__version=_.version,a.memory.textures++),$){z.__webglFramebuffer=[];for(let xe=0;xe<6;xe++)if(_.mipmaps&&_.mipmaps.length>0){z.__webglFramebuffer[xe]=[];for(let ke=0;ke<_.mipmaps.length;ke++)z.__webglFramebuffer[xe][ke]=n.createFramebuffer()}else z.__webglFramebuffer[xe]=n.createFramebuffer()}else{if(_.mipmaps&&_.mipmaps.length>0){z.__webglFramebuffer=[];for(let xe=0;xe<_.mipmaps.length;xe++)z.__webglFramebuffer[xe]=n.createFramebuffer()}else z.__webglFramebuffer=n.createFramebuffer();if(Ne)for(let xe=0,ke=K.length;xe<ke;xe++){let De=i.get(K[xe]);De.__webglTexture===void 0&&(De.__webglTexture=n.createTexture(),a.memory.textures++)}if(E.samples>0&&ae(E)===!1){z.__webglMultisampledFramebuffer=n.createFramebuffer(),z.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let xe=0;xe<K.length;xe++){let ke=K[xe];z.__webglColorRenderbuffer[xe]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,z.__webglColorRenderbuffer[xe]);let De=r.convert(ke.format,ke.colorSpace),re=r.convert(ke.type),fe=y(ke.internalFormat,De,re,ke.colorSpace,E.isXRRenderTarget===!0),qe=de(E);n.renderbufferStorageMultisample(n.RENDERBUFFER,qe,fe,E.width,E.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+xe,n.RENDERBUFFER,z.__webglColorRenderbuffer[xe])}n.bindRenderbuffer(n.RENDERBUFFER,null),E.depthBuffer&&(z.__webglDepthRenderbuffer=n.createRenderbuffer(),He(z.__webglDepthRenderbuffer,E,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if($){t.bindTexture(n.TEXTURE_CUBE_MAP,Y.__webglTexture),tt(n.TEXTURE_CUBE_MAP,_);for(let xe=0;xe<6;xe++)if(_.mipmaps&&_.mipmaps.length>0)for(let ke=0;ke<_.mipmaps.length;ke++)Ee(z.__webglFramebuffer[xe][ke],E,_,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+xe,ke);else Ee(z.__webglFramebuffer[xe],E,_,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+xe,0);p(_)&&f(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ne){for(let xe=0,ke=K.length;xe<ke;xe++){let De=K[xe],re=i.get(De),fe=n.TEXTURE_2D;(E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(fe=E.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(fe,re.__webglTexture),tt(fe,De),Ee(z.__webglFramebuffer,E,De,n.COLOR_ATTACHMENT0+xe,fe,0),p(De)&&f(fe)}t.unbindTexture()}else{let xe=n.TEXTURE_2D;if((E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(xe=E.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(xe,Y.__webglTexture),tt(xe,_),_.mipmaps&&_.mipmaps.length>0)for(let ke=0;ke<_.mipmaps.length;ke++)Ee(z.__webglFramebuffer[ke],E,_,n.COLOR_ATTACHMENT0,xe,ke);else Ee(z.__webglFramebuffer,E,_,n.COLOR_ATTACHMENT0,xe,0);p(_)&&f(xe),t.unbindTexture()}E.depthBuffer&&st(E)}function se(E){let _=E.textures;for(let z=0,Y=_.length;z<Y;z++){let K=_[z];if(p(K)){let $=x(E),Ne=i.get(K).__webglTexture;t.bindTexture($,Ne),f($),t.unbindTexture()}}}let C=[],ne=[];function le(E){if(E.samples>0){if(ae(E)===!1){let _=E.textures,z=E.width,Y=E.height,K=n.COLOR_BUFFER_BIT,$=E.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Ne=i.get(E),xe=_.length>1;if(xe)for(let De=0;De<_.length;De++)t.bindFramebuffer(n.FRAMEBUFFER,Ne.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+De,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,Ne.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+De,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,Ne.__webglMultisampledFramebuffer);let ke=E.texture.mipmaps;ke&&ke.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ne.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ne.__webglFramebuffer);for(let De=0;De<_.length;De++){if(E.resolveDepthBuffer&&(E.depthBuffer&&(K|=n.DEPTH_BUFFER_BIT),E.stencilBuffer&&E.resolveStencilBuffer&&(K|=n.STENCIL_BUFFER_BIT)),xe){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Ne.__webglColorRenderbuffer[De]);let re=i.get(_[De]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,re,0)}n.blitFramebuffer(0,0,z,Y,0,0,z,Y,K,n.NEAREST),o===!0&&(C.length=0,ne.length=0,C.push(n.COLOR_ATTACHMENT0+De),E.depthBuffer&&E.resolveDepthBuffer===!1&&(C.push($),ne.push($),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,ne)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,C))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),xe)for(let De=0;De<_.length;De++){t.bindFramebuffer(n.FRAMEBUFFER,Ne.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+De,n.RENDERBUFFER,Ne.__webglColorRenderbuffer[De]);let re=i.get(_[De]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,Ne.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+De,n.TEXTURE_2D,re,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ne.__webglMultisampledFramebuffer)}else if(E.depthBuffer&&E.resolveDepthBuffer===!1&&o){let _=E.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[_])}}}function de(E){return Math.min(s.maxSamples,E.samples)}function ae(E){let _=i.get(E);return E.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&_.__useRenderToTexture!==!1}function Pe(E){let _=a.render.frame;c.get(E)!==_&&(c.set(E,_),E.update())}function ge(E,_){let z=E.colorSpace,Y=E.format,K=E.type;return E.isCompressedTexture===!0||E.isVideoTexture===!0||z!==gs&&z!==Pi&&(ht.getTransfer(z)===mt?(Y!==Fn||K!==$n)&&je("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):nt("WebGLTextures: Unsupported texture color space:",z)),_}function Te(E){return typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement?(l.width=E.naturalWidth||E.width,l.height=E.naturalHeight||E.height):typeof VideoFrame<"u"&&E instanceof VideoFrame?(l.width=E.displayWidth,l.height=E.displayHeight):(l.width=E.width,l.height=E.height),l}this.allocateTextureUnit=F,this.resetTextureUnits=R,this.setTexture2D=V,this.setTexture2DArray=G,this.setTexture3D=j,this.setTextureCube=W,this.rebindTextures=Mt,this.setupRenderTarget=$e,this.updateRenderTargetMipmap=se,this.updateMultisampleRenderTarget=le,this.setupDepthRenderbuffer=st,this.setupFrameBufferTexture=Ee,this.useMultisampledRTT=ae}function uv(n,e){function t(i,s=Pi){let r,a=ht.getTransfer(s);if(i===$n)return n.UNSIGNED_BYTE;if(i===Po)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Ro)return n.UNSIGNED_SHORT_5_5_5_1;if(i===$c)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Yc)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Xc)return n.BYTE;if(i===qc)return n.SHORT;if(i===xr)return n.UNSIGNED_SHORT;if(i===Co)return n.INT;if(i===Zi)return n.UNSIGNED_INT;if(i===Yn)return n.FLOAT;if(i===ws)return n.HALF_FLOAT;if(i===jc)return n.ALPHA;if(i===Zc)return n.RGB;if(i===Fn)return n.RGBA;if(i===nr)return n.DEPTH_COMPONENT;if(i===vr)return n.DEPTH_STENCIL;if(i===Io)return n.RED;if(i===Do)return n.RED_INTEGER;if(i===Lo)return n.RG;if(i===No)return n.RG_INTEGER;if(i===Uo)return n.RGBA_INTEGER;if(i===La||i===Na||i===Ua||i===Fa)if(a===mt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===La)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Na)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Ua)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Fa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===La)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Na)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Ua)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Fa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Fo||i===Bo||i===Oo||i===ko)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Fo)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Bo)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Oo)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===ko)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===zo||i===Ho||i===Vo)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===zo||i===Ho)return a===mt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Vo)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Go||i===Wo||i===Xo||i===qo||i===$o||i===Yo||i===jo||i===Zo||i===Jo||i===Ko||i===Qo||i===el||i===tl||i===nl)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Go)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Wo)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Xo)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===qo)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===$o)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Yo)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===jo)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Zo)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Jo)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Ko)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Qo)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===el)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===tl)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===nl)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===il||i===sl||i===rl)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===il)return a===mt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===sl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===rl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===al||i===Al||i===ol||i===ll)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===al)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Al)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===ol)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===ll)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===yr?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var dv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,fv=`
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

}`,gh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new ha(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new Nn({vertexShader:dv,fragmentShader:fv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new bt(new Ma(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},xh=class extends Ti{constructor(e,t){super();let i=this,s=null,r=1,a=null,A="local-floor",o=1,l=null,c=null,h=null,u=null,d=null,g=null,m=typeof XRWebGLBinding<"u",p=new gh,f={},x=t.getContextAttributes(),y=null,b=null,T=[],w=[],P=new oe,L=null,M=new tn;M.viewport=new Ut;let v=new tn;v.viewport=new Ut;let I=[M,v],R=new mo,F=null,H=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let ee=T[Z];return ee===void 0&&(ee=new Ar,T[Z]=ee),ee.getTargetRaySpace()},this.getControllerGrip=function(Z){let ee=T[Z];return ee===void 0&&(ee=new Ar,T[Z]=ee),ee.getGripSpace()},this.getHand=function(Z){let ee=T[Z];return ee===void 0&&(ee=new Ar,T[Z]=ee),ee.getHandSpace()};function V(Z){let ee=w.indexOf(Z.inputSource);if(ee===-1)return;let Ee=T[ee];Ee!==void 0&&(Ee.update(Z.inputSource,Z.frame,l||a),Ee.dispatchEvent({type:Z.type,data:Z.inputSource}))}function G(){s.removeEventListener("select",V),s.removeEventListener("selectstart",V),s.removeEventListener("selectend",V),s.removeEventListener("squeeze",V),s.removeEventListener("squeezestart",V),s.removeEventListener("squeezeend",V),s.removeEventListener("end",G),s.removeEventListener("inputsourceschange",j);for(let Z=0;Z<T.length;Z++){let ee=w[Z];ee!==null&&(w[Z]=null,T[Z].disconnect(ee))}F=null,H=null,p.reset();for(let Z in f)delete f[Z];e.setRenderTarget(y),d=null,u=null,h=null,s=null,b=null,pt.stop(),i.isPresenting=!1,e.setPixelRatio(L),e.setSize(P.width,P.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){r=Z,i.isPresenting===!0&&je("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){A=Z,i.isPresenting===!0&&je("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(Z){l=Z},this.getBaseLayer=function(){return u!==null?u:d},this.getBinding=function(){return h===null&&m&&(h=new XRWebGLBinding(s,t)),h},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(Z){if(s=Z,s!==null){if(y=e.getRenderTarget(),s.addEventListener("select",V),s.addEventListener("selectstart",V),s.addEventListener("selectend",V),s.addEventListener("squeeze",V),s.addEventListener("squeezestart",V),s.addEventListener("squeezeend",V),s.addEventListener("end",G),s.addEventListener("inputsourceschange",j),x.xrCompatible!==!0&&await t.makeXRCompatible(),L=e.getPixelRatio(),e.getSize(P),m&&"createProjectionLayer"in XRWebGLBinding.prototype){let Ee=null,He=null,Le=null;x.depth&&(Le=x.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Ee=x.stencil?vr:nr,He=x.stencil?yr:Zi);let st={colorFormat:t.RGBA8,depthFormat:Le,scaleFactor:r};h=this.getBinding(),u=h.createProjectionLayer(st),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),b=new ni(u.textureWidth,u.textureHeight,{format:Fn,type:$n,depthTexture:new ca(u.textureWidth,u.textureHeight,He,void 0,void 0,void 0,void 0,void 0,void 0,Ee),stencilBuffer:x.stencil,colorSpace:e.outputColorSpace,samples:x.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1})}else{let Ee={antialias:x.antialias,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,t,Ee),s.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),b=new ni(d.framebufferWidth,d.framebufferHeight,{format:Fn,type:$n,colorSpace:e.outputColorSpace,stencilBuffer:x.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(o),l=null,a=await s.requestReferenceSpace(A),pt.setContext(s),pt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function j(Z){for(let ee=0;ee<Z.removed.length;ee++){let Ee=Z.removed[ee],He=w.indexOf(Ee);He>=0&&(w[He]=null,T[He].disconnect(Ee))}for(let ee=0;ee<Z.added.length;ee++){let Ee=Z.added[ee],He=w.indexOf(Ee);if(He===-1){for(let st=0;st<T.length;st++)if(st>=w.length){w.push(Ee),He=st;break}else if(w[st]===null){w[st]=Ee,He=st;break}if(He===-1)break}let Le=T[He];Le&&Le.connect(Ee)}}let W=new D,te=new D;function ie(Z,ee,Ee){W.setFromMatrixPosition(ee.matrixWorld),te.setFromMatrixPosition(Ee.matrixWorld);let He=W.distanceTo(te),Le=ee.projectionMatrix.elements,st=Ee.projectionMatrix.elements,Mt=Le[14]/(Le[10]-1),$e=Le[14]/(Le[10]+1),se=(Le[9]+1)/Le[5],C=(Le[9]-1)/Le[5],ne=(Le[8]-1)/Le[0],le=(st[8]+1)/st[0],de=Mt*ne,ae=Mt*le,Pe=He/(-ne+le),ge=Pe*-ne;if(ee.matrixWorld.decompose(Z.position,Z.quaternion,Z.scale),Z.translateX(ge),Z.translateZ(Pe),Z.matrixWorld.compose(Z.position,Z.quaternion,Z.scale),Z.matrixWorldInverse.copy(Z.matrixWorld).invert(),Le[10]===-1)Z.projectionMatrix.copy(ee.projectionMatrix),Z.projectionMatrixInverse.copy(ee.projectionMatrixInverse);else{let Te=Mt+Pe,E=$e+Pe,_=de-ge,z=ae+(He-ge),Y=se*$e/E*Te,K=C*$e/E*Te;Z.projectionMatrix.makePerspective(_,z,Y,K,Te,E),Z.projectionMatrixInverse.copy(Z.projectionMatrix).invert()}}function Me(Z,ee){ee===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(ee.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(s===null)return;let ee=Z.near,Ee=Z.far;p.texture!==null&&(p.depthNear>0&&(ee=p.depthNear),p.depthFar>0&&(Ee=p.depthFar)),R.near=v.near=M.near=ee,R.far=v.far=M.far=Ee,(F!==R.near||H!==R.far)&&(s.updateRenderState({depthNear:R.near,depthFar:R.far}),F=R.near,H=R.far),R.layers.mask=Z.layers.mask|6,M.layers.mask=R.layers.mask&3,v.layers.mask=R.layers.mask&5;let He=Z.parent,Le=R.cameras;Me(R,He);for(let st=0;st<Le.length;st++)Me(Le[st],He);Le.length===2?ie(R,M,v):R.projectionMatrix.copy(M.projectionMatrix),tt(Z,R,He)};function tt(Z,ee,Ee){Ee===null?Z.matrix.copy(ee.matrixWorld):(Z.matrix.copy(Ee.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(ee.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(ee.projectionMatrix),Z.projectionMatrixInverse.copy(ee.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=WA*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return R},this.getFoveation=function(){if(!(u===null&&d===null))return o},this.setFoveation=function(Z){o=Z,u!==null&&(u.fixedFoveation=Z),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=Z)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(R)},this.getCameraTexture=function(Z){return f[Z]};let ot=null;function ft(Z,ee){if(c=ee.getViewerPose(l||a),g=ee,c!==null){let Ee=c.views;d!==null&&(e.setRenderTargetFramebuffer(b,d.framebuffer),e.setRenderTarget(b));let He=!1;Ee.length!==R.cameras.length&&(R.cameras.length=0,He=!0);for(let $e=0;$e<Ee.length;$e++){let se=Ee[$e],C=null;if(d!==null)C=d.getViewport(se);else{let le=h.getViewSubImage(u,se);C=le.viewport,$e===0&&(e.setRenderTargetTextures(b,le.colorTexture,le.depthStencilTexture),e.setRenderTarget(b))}let ne=I[$e];ne===void 0&&(ne=new tn,ne.layers.enable($e),ne.viewport=new Ut,I[$e]=ne),ne.matrix.fromArray(se.transform.matrix),ne.matrix.decompose(ne.position,ne.quaternion,ne.scale),ne.projectionMatrix.fromArray(se.projectionMatrix),ne.projectionMatrixInverse.copy(ne.projectionMatrix).invert(),ne.viewport.set(C.x,C.y,C.width,C.height),$e===0&&(R.matrix.copy(ne.matrix),R.matrix.decompose(R.position,R.quaternion,R.scale)),He===!0&&R.cameras.push(ne)}let Le=s.enabledFeatures;if(Le&&Le.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&m){h=i.getBinding();let $e=h.getDepthInformation(Ee[0]);$e&&$e.isValid&&$e.texture&&p.init($e,s.renderState)}if(Le&&Le.includes("camera-access")&&m){e.state.unbindTexture(),h=i.getBinding();for(let $e=0;$e<Ee.length;$e++){let se=Ee[$e].camera;if(se){let C=f[se];C||(C=new ha,f[se]=C);let ne=h.getCameraImage(se);C.sourceTexture=ne}}}}for(let Ee=0;Ee<T.length;Ee++){let He=w[Ee],Le=T[Ee];He!==null&&Le!==void 0&&Le.update(He,ee,l||a)}ot&&ot(Z,ee),ee.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:ee}),g=null}let pt=new Qd;pt.setAnimationLoop(ft),this.setAnimationLoop=function(Z){ot=Z},this.dispose=function(){}}},Es=new Ln,pv=new ct;function mv(n,e){function t(p,f){p.matrixAutoUpdate===!0&&p.updateMatrix(),f.value.copy(p.matrix)}function i(p,f){f.color.getRGB(p.fogColor.value,th(n)),f.isFog?(p.fogNear.value=f.near,p.fogFar.value=f.far):f.isFogExp2&&(p.fogDensity.value=f.density)}function s(p,f,x,y,b){f.isMeshBasicMaterial||f.isMeshLambertMaterial?r(p,f):f.isMeshToonMaterial?(r(p,f),h(p,f)):f.isMeshPhongMaterial?(r(p,f),c(p,f)):f.isMeshStandardMaterial?(r(p,f),u(p,f),f.isMeshPhysicalMaterial&&d(p,f,b)):f.isMeshMatcapMaterial?(r(p,f),g(p,f)):f.isMeshDepthMaterial?r(p,f):f.isMeshDistanceMaterial?(r(p,f),m(p,f)):f.isMeshNormalMaterial?r(p,f):f.isLineBasicMaterial?(a(p,f),f.isLineDashedMaterial&&A(p,f)):f.isPointsMaterial?o(p,f,x,y):f.isSpriteMaterial?l(p,f):f.isShadowMaterial?(p.color.value.copy(f.color),p.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(p,f){p.opacity.value=f.opacity,f.color&&p.diffuse.value.copy(f.color),f.emissive&&p.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(p.map.value=f.map,t(f.map,p.mapTransform)),f.alphaMap&&(p.alphaMap.value=f.alphaMap,t(f.alphaMap,p.alphaMapTransform)),f.bumpMap&&(p.bumpMap.value=f.bumpMap,t(f.bumpMap,p.bumpMapTransform),p.bumpScale.value=f.bumpScale,f.side===nn&&(p.bumpScale.value*=-1)),f.normalMap&&(p.normalMap.value=f.normalMap,t(f.normalMap,p.normalMapTransform),p.normalScale.value.copy(f.normalScale),f.side===nn&&p.normalScale.value.negate()),f.displacementMap&&(p.displacementMap.value=f.displacementMap,t(f.displacementMap,p.displacementMapTransform),p.displacementScale.value=f.displacementScale,p.displacementBias.value=f.displacementBias),f.emissiveMap&&(p.emissiveMap.value=f.emissiveMap,t(f.emissiveMap,p.emissiveMapTransform)),f.specularMap&&(p.specularMap.value=f.specularMap,t(f.specularMap,p.specularMapTransform)),f.alphaTest>0&&(p.alphaTest.value=f.alphaTest);let x=e.get(f),y=x.envMap,b=x.envMapRotation;y&&(p.envMap.value=y,Es.copy(b),Es.x*=-1,Es.y*=-1,Es.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(Es.y*=-1,Es.z*=-1),p.envMapRotation.value.setFromMatrix4(pv.makeRotationFromEuler(Es)),p.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=f.reflectivity,p.ior.value=f.ior,p.refractionRatio.value=f.refractionRatio),f.lightMap&&(p.lightMap.value=f.lightMap,p.lightMapIntensity.value=f.lightMapIntensity,t(f.lightMap,p.lightMapTransform)),f.aoMap&&(p.aoMap.value=f.aoMap,p.aoMapIntensity.value=f.aoMapIntensity,t(f.aoMap,p.aoMapTransform))}function a(p,f){p.diffuse.value.copy(f.color),p.opacity.value=f.opacity,f.map&&(p.map.value=f.map,t(f.map,p.mapTransform))}function A(p,f){p.dashSize.value=f.dashSize,p.totalSize.value=f.dashSize+f.gapSize,p.scale.value=f.scale}function o(p,f,x,y){p.diffuse.value.copy(f.color),p.opacity.value=f.opacity,p.size.value=f.size*x,p.scale.value=y*.5,f.map&&(p.map.value=f.map,t(f.map,p.uvTransform)),f.alphaMap&&(p.alphaMap.value=f.alphaMap,t(f.alphaMap,p.alphaMapTransform)),f.alphaTest>0&&(p.alphaTest.value=f.alphaTest)}function l(p,f){p.diffuse.value.copy(f.color),p.opacity.value=f.opacity,p.rotation.value=f.rotation,f.map&&(p.map.value=f.map,t(f.map,p.mapTransform)),f.alphaMap&&(p.alphaMap.value=f.alphaMap,t(f.alphaMap,p.alphaMapTransform)),f.alphaTest>0&&(p.alphaTest.value=f.alphaTest)}function c(p,f){p.specular.value.copy(f.specular),p.shininess.value=Math.max(f.shininess,1e-4)}function h(p,f){f.gradientMap&&(p.gradientMap.value=f.gradientMap)}function u(p,f){p.metalness.value=f.metalness,f.metalnessMap&&(p.metalnessMap.value=f.metalnessMap,t(f.metalnessMap,p.metalnessMapTransform)),p.roughness.value=f.roughness,f.roughnessMap&&(p.roughnessMap.value=f.roughnessMap,t(f.roughnessMap,p.roughnessMapTransform)),f.envMap&&(p.envMapIntensity.value=f.envMapIntensity)}function d(p,f,x){p.ior.value=f.ior,f.sheen>0&&(p.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),p.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(p.sheenColorMap.value=f.sheenColorMap,t(f.sheenColorMap,p.sheenColorMapTransform)),f.sheenRoughnessMap&&(p.sheenRoughnessMap.value=f.sheenRoughnessMap,t(f.sheenRoughnessMap,p.sheenRoughnessMapTransform))),f.clearcoat>0&&(p.clearcoat.value=f.clearcoat,p.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(p.clearcoatMap.value=f.clearcoatMap,t(f.clearcoatMap,p.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,t(f.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(p.clearcoatNormalMap.value=f.clearcoatNormalMap,t(f.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===nn&&p.clearcoatNormalScale.value.negate())),f.dispersion>0&&(p.dispersion.value=f.dispersion),f.iridescence>0&&(p.iridescence.value=f.iridescence,p.iridescenceIOR.value=f.iridescenceIOR,p.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(p.iridescenceMap.value=f.iridescenceMap,t(f.iridescenceMap,p.iridescenceMapTransform)),f.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=f.iridescenceThicknessMap,t(f.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),f.transmission>0&&(p.transmission.value=f.transmission,p.transmissionSamplerMap.value=x.texture,p.transmissionSamplerSize.value.set(x.width,x.height),f.transmissionMap&&(p.transmissionMap.value=f.transmissionMap,t(f.transmissionMap,p.transmissionMapTransform)),p.thickness.value=f.thickness,f.thicknessMap&&(p.thicknessMap.value=f.thicknessMap,t(f.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=f.attenuationDistance,p.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(p.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(p.anisotropyMap.value=f.anisotropyMap,t(f.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=f.specularIntensity,p.specularColor.value.copy(f.specularColor),f.specularColorMap&&(p.specularColorMap.value=f.specularColorMap,t(f.specularColorMap,p.specularColorMapTransform)),f.specularIntensityMap&&(p.specularIntensityMap.value=f.specularIntensityMap,t(f.specularIntensityMap,p.specularIntensityMapTransform))}function g(p,f){f.matcap&&(p.matcap.value=f.matcap)}function m(p,f){let x=e.get(f).light;p.referencePosition.value.setFromMatrixPosition(x.matrixWorld),p.nearDistance.value=x.shadow.camera.near,p.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function gv(n,e,t,i){let s={},r={},a=[],A=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function o(x,y){let b=y.program;i.uniformBlockBinding(x,b)}function l(x,y){let b=s[x.id];b===void 0&&(g(x),b=c(x),s[x.id]=b,x.addEventListener("dispose",p));let T=y.program;i.updateUBOMapping(x,T);let w=e.render.frame;r[x.id]!==w&&(u(x),r[x.id]=w)}function c(x){let y=h();x.__bindingPointIndex=y;let b=n.createBuffer(),T=x.__size,w=x.usage;return n.bindBuffer(n.UNIFORM_BUFFER,b),n.bufferData(n.UNIFORM_BUFFER,T,w),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,y,b),b}function h(){for(let x=0;x<A;x++)if(a.indexOf(x)===-1)return a.push(x),x;return nt("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(x){let y=s[x.id],b=x.uniforms,T=x.__cache;n.bindBuffer(n.UNIFORM_BUFFER,y);for(let w=0,P=b.length;w<P;w++){let L=Array.isArray(b[w])?b[w]:[b[w]];for(let M=0,v=L.length;M<v;M++){let I=L[M];if(d(I,w,M,T)===!0){let R=I.__offset,F=Array.isArray(I.value)?I.value:[I.value],H=0;for(let V=0;V<F.length;V++){let G=F[V],j=m(G);typeof G=="number"||typeof G=="boolean"?(I.__data[0]=G,n.bufferSubData(n.UNIFORM_BUFFER,R+H,I.__data)):G.isMatrix3?(I.__data[0]=G.elements[0],I.__data[1]=G.elements[1],I.__data[2]=G.elements[2],I.__data[3]=0,I.__data[4]=G.elements[3],I.__data[5]=G.elements[4],I.__data[6]=G.elements[5],I.__data[7]=0,I.__data[8]=G.elements[6],I.__data[9]=G.elements[7],I.__data[10]=G.elements[8],I.__data[11]=0):(G.toArray(I.__data,H),H+=j.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,R,I.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function d(x,y,b,T){let w=x.value,P=y+"_"+b;if(T[P]===void 0)return typeof w=="number"||typeof w=="boolean"?T[P]=w:T[P]=w.clone(),!0;{let L=T[P];if(typeof w=="number"||typeof w=="boolean"){if(L!==w)return T[P]=w,!0}else if(L.equals(w)===!1)return L.copy(w),!0}return!1}function g(x){let y=x.uniforms,b=0,T=16;for(let P=0,L=y.length;P<L;P++){let M=Array.isArray(y[P])?y[P]:[y[P]];for(let v=0,I=M.length;v<I;v++){let R=M[v],F=Array.isArray(R.value)?R.value:[R.value];for(let H=0,V=F.length;H<V;H++){let G=F[H],j=m(G),W=b%T,te=W%j.boundary,ie=W+te;b+=te,ie!==0&&T-ie<j.storage&&(b+=T-ie),R.__data=new Float32Array(j.storage/Float32Array.BYTES_PER_ELEMENT),R.__offset=b,b+=j.storage}}}let w=b%T;return w>0&&(b+=T-w),x.__size=b,x.__cache={},this}function m(x){let y={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(y.boundary=4,y.storage=4):x.isVector2?(y.boundary=8,y.storage=8):x.isVector3||x.isColor?(y.boundary=16,y.storage=12):x.isVector4?(y.boundary=16,y.storage=16):x.isMatrix3?(y.boundary=48,y.storage=48):x.isMatrix4?(y.boundary=64,y.storage=64):x.isTexture?je("WebGLRenderer: Texture samplers can not be part of an uniforms group."):je("WebGLRenderer: Unsupported uniform value type.",x),y}function p(x){let y=x.target;y.removeEventListener("dispose",p);let b=a.indexOf(y.__bindingPointIndex);a.splice(b,1),n.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function f(){for(let x in s)n.deleteBuffer(s[x]);a=[],s={},r={}}return{bind:o,update:l,dispose:f}}var xv=new Uint16Array([11481,15204,11534,15171,11808,15015,12385,14843,12894,14716,13396,14600,13693,14483,13976,14366,14237,14171,14405,13961,14511,13770,14605,13598,14687,13444,14760,13305,14822,13066,14876,12857,14923,12675,14963,12517,14997,12379,15025,12230,15049,12023,15070,11843,15086,11687,15100,11551,15111,11433,15120,11330,15127,11217,15132,11060,15135,10922,15138,10801,15139,10695,15139,10600,13012,14923,13020,14917,13064,14886,13176,14800,13349,14666,13513,14526,13724,14398,13960,14230,14200,14020,14383,13827,14488,13651,14583,13491,14667,13348,14740,13132,14803,12908,14856,12713,14901,12542,14938,12394,14968,12241,14992,12017,15010,11822,15024,11654,15034,11507,15041,11380,15044,11269,15044,11081,15042,10913,15037,10764,15031,10635,15023,10520,15014,10419,15003,10330,13657,14676,13658,14673,13670,14660,13698,14622,13750,14547,13834,14442,13956,14317,14112,14093,14291,13889,14407,13704,14499,13538,14586,13389,14664,13201,14733,12966,14792,12758,14842,12577,14882,12418,14915,12272,14940,12033,14959,11826,14972,11646,14980,11490,14983,11355,14983,11212,14979,11008,14971,10830,14961,10675,14950,10540,14936,10420,14923,10315,14909,10204,14894,10041,14089,14460,14090,14459,14096,14452,14112,14431,14141,14388,14186,14305,14252,14130,14341,13941,14399,13756,14467,13585,14539,13430,14610,13272,14677,13026,14737,12808,14790,12617,14833,12449,14869,12303,14896,12065,14916,11845,14929,11655,14937,11490,14939,11347,14936,11184,14930,10970,14921,10783,14912,10621,14900,10480,14885,10356,14867,10247,14848,10062,14827,9894,14805,9745,14400,14208,14400,14206,14402,14198,14406,14174,14415,14122,14427,14035,14444,13913,14469,13767,14504,13613,14548,13463,14598,13324,14651,13082,14704,12858,14752,12658,14795,12483,14831,12330,14860,12106,14881,11875,14895,11675,14903,11501,14905,11351,14903,11178,14900,10953,14892,10757,14880,10589,14865,10442,14847,10313,14827,10162,14805,9965,14782,9792,14757,9642,14731,9507,14562,13883,14562,13883,14563,13877,14566,13862,14570,13830,14576,13773,14584,13689,14595,13582,14613,13461,14637,13336,14668,13120,14704,12897,14741,12695,14776,12516,14808,12358,14835,12150,14856,11910,14870,11701,14878,11519,14882,11361,14884,11187,14880,10951,14871,10748,14858,10572,14842,10418,14823,10286,14801,10099,14777,9897,14751,9722,14725,9567,14696,9430,14666,9309,14702,13604,14702,13604,14702,13600,14703,13591,14705,13570,14707,13533,14709,13477,14712,13400,14718,13305,14727,13106,14743,12907,14762,12716,14784,12539,14807,12380,14827,12190,14844,11943,14855,11727,14863,11539,14870,11376,14871,11204,14868,10960,14858,10748,14845,10565,14829,10406,14809,10269,14786,10058,14761,9852,14734,9671,14705,9512,14674,9374,14641,9253,14608,9076,14821,13366,14821,13365,14821,13364,14821,13358,14821,13344,14821,13320,14819,13252,14817,13145,14815,13011,14814,12858,14817,12698,14823,12539,14832,12389,14841,12214,14850,11968,14856,11750,14861,11558,14866,11390,14867,11226,14862,10972,14853,10754,14840,10565,14823,10401,14803,10259,14780,10032,14754,9820,14725,9635,14694,9473,14661,9333,14627,9203,14593,8988,14557,8798,14923,13014,14922,13014,14922,13012,14922,13004,14920,12987,14919,12957,14915,12907,14909,12834,14902,12738,14894,12623,14888,12498,14883,12370,14880,12203,14878,11970,14875,11759,14873,11569,14874,11401,14872,11243,14865,10986,14855,10762,14842,10568,14825,10401,14804,10255,14781,10017,14754,9799,14725,9611,14692,9445,14658,9301,14623,9139,14587,8920,14548,8729,14509,8562,15008,12672,15008,12672,15008,12671,15007,12667,15005,12656,15001,12637,14997,12605,14989,12556,14978,12490,14966,12407,14953,12313,14940,12136,14927,11934,14914,11742,14903,11563,14896,11401,14889,11247,14879,10992,14866,10767,14851,10570,14833,10400,14812,10252,14789,10007,14761,9784,14731,9592,14698,9424,14663,9279,14627,9088,14588,8868,14548,8676,14508,8508,14467,8360,15080,12386,15080,12386,15079,12385,15078,12383,15076,12378,15072,12367,15066,12347,15057,12315,15045,12253,15030,12138,15012,11998,14993,11845,14972,11685,14951,11530,14935,11383,14920,11228,14904,10981,14887,10762,14870,10567,14850,10397,14827,10248,14803,9997,14774,9771,14743,9578,14710,9407,14674,9259,14637,9048,14596,8826,14555,8632,14514,8464,14471,8317,14427,8182,15139,12008,15139,12008,15138,12008,15137,12007,15135,12003,15130,11990,15124,11969,15115,11929,15102,11872,15086,11794,15064,11693,15041,11581,15013,11459,14987,11336,14966,11170,14944,10944,14921,10738,14898,10552,14875,10387,14850,10239,14824,9983,14794,9758,14762,9563,14728,9392,14692,9244,14653,9014,14611,8791,14569,8597,14526,8427,14481,8281,14436,8110,14391,7885,15188,11617,15188,11617,15187,11617,15186,11618,15183,11617,15179,11612,15173,11601,15163,11581,15150,11546,15133,11495,15110,11427,15083,11346,15051,11246,15024,11057,14996,10868,14967,10687,14938,10517,14911,10362,14882,10206,14853,9956,14821,9737,14787,9543,14752,9375,14715,9228,14675,8980,14632,8760,14589,8565,14544,8395,14498,8248,14451,8049,14404,7824,14357,7630,15228,11298,15228,11298,15227,11299,15226,11301,15223,11303,15219,11302,15213,11299,15204,11290,15191,11271,15174,11217,15150,11129,15119,11015,15087,10886,15057,10744,15024,10599,14990,10455,14957,10318,14924,10143,14891,9911,14856,9701,14820,9516,14782,9352,14744,9200,14703,8946,14659,8725,14615,8533,14568,8366,14521,8220,14472,7992,14423,7770,14374,7578,14315,7408,15260,10819,15260,10819,15259,10822,15258,10826,15256,10832,15251,10836,15246,10841,15237,10838,15225,10821,15207,10788,15183,10734,15151,10660,15120,10571,15087,10469,15049,10359,15012,10249,14974,10041,14937,9837,14900,9647,14860,9475,14820,9320,14779,9147,14736,8902,14691,8688,14646,8499,14598,8335,14549,8189,14499,7940,14448,7720,14397,7529,14347,7363,14256,7218,15285,10410,15285,10411,15285,10413,15284,10418,15282,10425,15278,10434,15272,10442,15264,10449,15252,10445,15235,10433,15210,10403,15179,10358,15149,10301,15113,10218,15073,10059,15033,9894,14991,9726,14951,9565,14909,9413,14865,9273,14822,9073,14777,8845,14730,8641,14682,8459,14633,8300,14583,8129,14531,7883,14479,7670,14426,7482,14373,7321,14305,7176,14201,6939,15305,9939,15305,9940,15305,9945,15304,9955,15302,9967,15298,9989,15293,10010,15286,10033,15274,10044,15258,10045,15233,10022,15205,9975,15174,9903,15136,9808,15095,9697,15053,9578,15009,9451,14965,9327,14918,9198,14871,8973,14825,8766,14775,8579,14725,8408,14675,8259,14622,8058,14569,7821,14515,7615,14460,7435,14405,7276,14350,7108,14256,6866,14149,6653,15321,9444,15321,9445,15321,9448,15320,9458,15317,9470,15314,9490,15310,9515,15302,9540,15292,9562,15276,9579,15251,9577,15226,9559,15195,9519,15156,9463,15116,9389,15071,9304,15025,9208,14978,9023,14927,8838,14878,8661,14827,8496,14774,8344,14722,8206,14667,7973,14612,7749,14556,7555,14499,7382,14443,7229,14385,7025,14322,6791,14210,6588,14100,6409,15333,8920,15333,8921,15332,8927,15332,8943,15329,8965,15326,9002,15322,9048,15316,9106,15307,9162,15291,9204,15267,9221,15244,9221,15212,9196,15175,9134,15133,9043,15088,8930,15040,8801,14990,8665,14938,8526,14886,8391,14830,8261,14775,8087,14719,7866,14661,7664,14603,7482,14544,7322,14485,7178,14426,6936,14367,6713,14281,6517,14166,6348,14054,6198,15341,8360,15341,8361,15341,8366,15341,8379,15339,8399,15336,8431,15332,8473,15326,8527,15318,8585,15302,8632,15281,8670,15258,8690,15227,8690,15191,8664,15149,8612,15104,8543,15055,8456,15001,8360,14948,8259,14892,8122,14834,7923,14776,7734,14716,7558,14656,7397,14595,7250,14534,7070,14472,6835,14410,6628,14350,6443,14243,6283,14125,6135,14010,5889,15348,7715,15348,7717,15348,7725,15347,7745,15345,7780,15343,7836,15339,7905,15334,8e3,15326,8103,15310,8193,15293,8239,15270,8270,15240,8287,15204,8283,15163,8260,15118,8223,15067,8143,15014,8014,14958,7873,14899,7723,14839,7573,14778,7430,14715,7293,14652,7164,14588,6931,14524,6720,14460,6531,14396,6362,14330,6210,14207,6015,14086,5781,13969,5576,15352,7114,15352,7116,15352,7128,15352,7159,15350,7195,15348,7237,15345,7299,15340,7374,15332,7457,15317,7544,15301,7633,15280,7703,15251,7754,15216,7775,15176,7767,15131,7733,15079,7670,15026,7588,14967,7492,14906,7387,14844,7278,14779,7171,14714,6965,14648,6770,14581,6587,14515,6420,14448,6269,14382,6123,14299,5881,14172,5665,14049,5477,13929,5310,15355,6329,15355,6330,15355,6339,15355,6362,15353,6410,15351,6472,15349,6572,15344,6688,15337,6835,15323,6985,15309,7142,15287,7220,15260,7277,15226,7310,15188,7326,15142,7318,15090,7285,15036,7239,14976,7177,14914,7045,14849,6892,14782,6736,14714,6581,14645,6433,14576,6293,14506,6164,14438,5946,14369,5733,14270,5540,14140,5369,14014,5216,13892,5043,15357,5483,15357,5484,15357,5496,15357,5528,15356,5597,15354,5692,15351,5835,15347,6011,15339,6195,15328,6317,15314,6446,15293,6566,15268,6668,15235,6746,15197,6796,15152,6811,15101,6790,15046,6748,14985,6673,14921,6583,14854,6479,14785,6371,14714,6259,14643,6149,14571,5946,14499,5750,14428,5567,14358,5401,14242,5250,14109,5111,13980,4870,13856,4657,15359,4555,15359,4557,15358,4573,15358,4633,15357,4715,15355,4841,15353,5061,15349,5216,15342,5391,15331,5577,15318,5770,15299,5967,15274,6150,15243,6223,15206,6280,15161,6310,15111,6317,15055,6300,14994,6262,14928,6208,14860,6141,14788,5994,14715,5838,14641,5684,14566,5529,14492,5384,14418,5247,14346,5121,14216,4892,14079,4682,13948,4496,13822,4330,15359,3498,15359,3501,15359,3520,15359,3598,15358,3719,15356,3860,15355,4137,15351,4305,15344,4563,15334,4809,15321,5116,15303,5273,15280,5418,15250,5547,15214,5653,15170,5722,15120,5761,15064,5763,15002,5733,14935,5673,14865,5597,14792,5504,14716,5400,14640,5294,14563,5185,14486,5041,14410,4841,14335,4655,14191,4482,14051,4325,13918,4183,13790,4012,15360,2282,15360,2285,15360,2306,15360,2401,15359,2547,15357,2748,15355,3103,15352,3349,15345,3675,15336,4020,15324,4272,15307,4496,15285,4716,15255,4908,15220,5086,15178,5170,15128,5214,15072,5234,15010,5231,14943,5206,14871,5166,14796,5102,14718,4971,14639,4833,14559,4687,14480,4541,14402,4401,14315,4268,14167,4142,14025,3958,13888,3747,13759,3556,15360,923,15360,925,15360,946,15360,1052,15359,1214,15357,1494,15356,1892,15352,2274,15346,2663,15338,3099,15326,3393,15309,3679,15288,3980,15260,4183,15226,4325,15185,4437,15136,4517,15080,4570,15018,4591,14950,4581,14877,4545,14800,4485,14720,4411,14638,4325,14556,4231,14475,4136,14395,3988,14297,3803,14145,3628,13999,3465,13861,3314,13729,3177,15360,263,15360,264,15360,272,15360,325,15359,407,15358,548,15356,780,15352,1144,15347,1580,15339,2099,15328,2425,15312,2795,15292,3133,15264,3329,15232,3517,15191,3689,15143,3819,15088,3923,15025,3978,14956,3999,14882,3979,14804,3931,14722,3855,14639,3756,14554,3645,14470,3529,14388,3409,14279,3289,14124,3173,13975,3055,13834,2848,13701,2658,15360,49,15360,49,15360,52,15360,75,15359,111,15358,201,15356,283,15353,519,15348,726,15340,1045,15329,1415,15314,1795,15295,2173,15269,2410,15237,2649,15197,2866,15150,3054,15095,3140,15032,3196,14963,3228,14888,3236,14808,3224,14725,3191,14639,3146,14553,3088,14466,2976,14382,2836,14262,2692,14103,2549,13952,2409,13808,2278,13674,2154,15360,4,15360,4,15360,4,15360,13,15359,33,15358,59,15357,112,15353,199,15348,302,15341,456,15331,628,15316,827,15297,1082,15272,1332,15241,1601,15202,1851,15156,2069,15101,2172,15039,2256,14970,2314,14894,2348,14813,2358,14728,2344,14640,2311,14551,2263,14463,2203,14376,2133,14247,2059,14084,1915,13930,1761,13784,1609,13648,1464,15360,0,15360,0,15360,0,15360,3,15359,18,15358,26,15357,53,15354,80,15348,97,15341,165,15332,238,15318,326,15299,427,15275,529,15245,654,15207,771,15161,885,15108,994,15046,1089,14976,1170,14900,1229,14817,1266,14731,1284,14641,1282,14550,1260,14460,1223,14370,1174,14232,1116,14066,1050,13909,981,13761,910,13623,839]),Ri=null;function yv(){return Ri===null&&(Ri=new ys(xv,32,32,Lo,ws),Ri.minFilter=wn,Ri.magFilter=wn,Ri.wrapS=ei,Ri.wrapT=ei,Ri.generateMipmaps=!1,Ri.needsUpdate=!0),Ri}var dl=class{constructor(e={}){let{canvas:t=_d(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:A=!1,premultipliedAlpha:o=!0,preserveDrawingBuffer:l=!1,powerPreference:c="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:u=!1}=e;this.isWebGLRenderer=!0;let d;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=i.getContextAttributes().alpha}else d=a;let g=new Set([Uo,No,Do]),m=new Set([$n,Zi,xr,yr,Po,Ro]),p=new Uint32Array(4),f=new Int32Array(4),x=null,y=null,b=[],T=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Ci,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let w=this,P=!1;this._outputColorSpace=en;let L=0,M=0,v=null,I=-1,R=null,F=new Ut,H=new Ut,V=null,G=new Ve(0),j=0,W=t.width,te=t.height,ie=1,Me=null,tt=null,ot=new Ut(0,0,W,te),ft=new Ut(0,0,W,te),pt=!1,Z=new ur,ee=!1,Ee=!1,He=new ct,Le=new D,st=new Ut,Mt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},$e=!1;function se(){return v===null?ie:1}let C=i;function ne(S,B){return t.getContext(S,B)}try{let S={alpha:!0,depth:s,stencil:r,antialias:A,premultipliedAlpha:o,preserveDrawingBuffer:l,powerPreference:c,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"181"}`),t.addEventListener("webglcontextlost",Ae,!1),t.addEventListener("webglcontextrestored",J,!1),t.addEventListener("webglcontextcreationerror",Re,!1),C===null){let B="webgl2";if(C=ne(B,S),C===null)throw ne(B)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(S){throw S("WebGLRenderer: "+S.message),S}let le,de,ae,Pe,ge,Te,E,_,z,Y,K,$,Ne,xe,ke,De,re,fe,qe,We,we,Ze,N,ve;function pe(){le=new Ux(C),le.init(),Ze=new uv(C,le),de=new Tx(C,le,e,Ze),ae=new cv(C,le),de.reversedDepthBuffer&&u&&ae.buffers.depth.setReversed(!0),Pe=new Ox(C),ge=new Jy,Te=new hv(C,le,ae,ge,de,Ze,Pe),E=new Cx(w),_=new Nx(w),z=new V0(C),N=new wx(C,z),Y=new Fx(C,z,Pe,N),K=new zx(C,Y,z,Pe),qe=new kx(C,de,Te),De=new Ex(ge),$=new Zy(w,E,_,le,de,N,De),Ne=new mv(w,ge),xe=new Qy,ke=new rv(le),fe=new Mx(w,E,_,ae,K,d,o),re=new ov(w,K,de),ve=new gv(C,Pe,de,ae),We=new Sx(C,le,Pe),we=new Bx(C,le,Pe),Pe.programs=$.programs,w.capabilities=de,w.extensions=le,w.properties=ge,w.renderLists=xe,w.shadowMap=re,w.state=ae,w.info=Pe}pe();let me=new xh(w,C);this.xr=me,this.getContext=function(){return C},this.getContextAttributes=function(){return C.getContextAttributes()},this.forceContextLoss=function(){let S=le.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){let S=le.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return ie},this.setPixelRatio=function(S){S!==void 0&&(ie=S,this.setSize(W,te,!1))},this.getSize=function(S){return S.set(W,te)},this.setSize=function(S,B,X=!0){if(me.isPresenting){je("WebGLRenderer: Can't change size while VR device is presenting.");return}W=S,te=B,t.width=Math.floor(S*ie),t.height=Math.floor(B*ie),X===!0&&(t.style.width=S+"px",t.style.height=B+"px"),this.setViewport(0,0,S,B)},this.getDrawingBufferSize=function(S){return S.set(W*ie,te*ie).floor()},this.setDrawingBufferSize=function(S,B,X){W=S,te=B,ie=X,t.width=Math.floor(S*X),t.height=Math.floor(B*X),this.setViewport(0,0,S,B)},this.getCurrentViewport=function(S){return S.copy(F)},this.getViewport=function(S){return S.copy(ot)},this.setViewport=function(S,B,X,q){S.isVector4?ot.set(S.x,S.y,S.z,S.w):ot.set(S,B,X,q),ae.viewport(F.copy(ot).multiplyScalar(ie).round())},this.getScissor=function(S){return S.copy(ft)},this.setScissor=function(S,B,X,q){S.isVector4?ft.set(S.x,S.y,S.z,S.w):ft.set(S,B,X,q),ae.scissor(H.copy(ft).multiplyScalar(ie).round())},this.getScissorTest=function(){return pt},this.setScissorTest=function(S){ae.setScissorTest(pt=S)},this.setOpaqueSort=function(S){Me=S},this.setTransparentSort=function(S){tt=S},this.getClearColor=function(S){return S.copy(fe.getClearColor())},this.setClearColor=function(){fe.setClearColor(...arguments)},this.getClearAlpha=function(){return fe.getClearAlpha()},this.setClearAlpha=function(){fe.setClearAlpha(...arguments)},this.clear=function(S=!0,B=!0,X=!0){let q=0;if(S){let O=!1;if(v!==null){let ue=v.texture.format;O=g.has(ue)}if(O){let ue=v.texture.type,be=m.has(ue),Ie=fe.getClearColor(),Ce=fe.getClearAlpha(),Xe=Ie.r,Ye=Ie.g,ze=Ie.b;be?(p[0]=Xe,p[1]=Ye,p[2]=ze,p[3]=Ce,C.clearBufferuiv(C.COLOR,0,p)):(f[0]=Xe,f[1]=Ye,f[2]=ze,f[3]=Ce,C.clearBufferiv(C.COLOR,0,f))}else q|=C.COLOR_BUFFER_BIT}B&&(q|=C.DEPTH_BUFFER_BIT),X&&(q|=C.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),C.clear(q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",Ae,!1),t.removeEventListener("webglcontextrestored",J,!1),t.removeEventListener("webglcontextcreationerror",Re,!1),fe.dispose(),xe.dispose(),ke.dispose(),ge.dispose(),E.dispose(),_.dispose(),K.dispose(),N.dispose(),ve.dispose(),$.dispose(),me.dispose(),me.removeEventListener("sessionstart",jh),me.removeEventListener("sessionend",Zh),os.stop()};function Ae(S){S.preventDefault(),Jr("WebGLRenderer: Context Lost."),P=!0}function J(){Jr("WebGLRenderer: Context Restored."),P=!1;let S=Pe.autoReset,B=re.enabled,X=re.autoUpdate,q=re.needsUpdate,O=re.type;pe(),Pe.autoReset=S,re.enabled=B,re.autoUpdate=X,re.needsUpdate=q,re.type=O}function Re(S){nt("WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function Je(S){let B=S.target;B.removeEventListener("dispose",Je),Et(B)}function Et(S){xt(S),ge.remove(S)}function xt(S){let B=ge.get(S).programs;B!==void 0&&(B.forEach(function(X){$.releaseProgram(X)}),S.isShaderMaterial&&$.releaseShaderCache(S))}this.renderBufferDirect=function(S,B,X,q,O,ue){B===null&&(B=Mt);let be=O.isMesh&&O.matrixWorld.determinant()<0,Ie=wp(S,B,X,q,O);ae.setMaterial(q,be);let Ce=X.index,Xe=1;if(q.wireframe===!0){if(Ce=Y.getWireframeAttribute(X),Ce===void 0)return;Xe=2}let Ye=X.drawRange,ze=X.attributes.position,lt=Ye.start*Xe,yt=(Ye.start+Ye.count)*Xe;ue!==null&&(lt=Math.max(lt,ue.start*Xe),yt=Math.min(yt,(ue.start+ue.count)*Xe)),Ce!==null?(lt=Math.max(lt,0),yt=Math.min(yt,Ce.count)):ze!=null&&(lt=Math.max(lt,0),yt=Math.min(yt,ze.count));let Bt=yt-lt;if(Bt<0||Bt===1/0)return;N.setup(O,q,Ie,X,Ce);let Ot,wt=We;if(Ce!==null&&(Ot=z.get(Ce),wt=we,wt.setIndex(Ot)),O.isMesh)q.wireframe===!0?(ae.setLineWidth(q.wireframeLinewidth*se()),wt.setMode(C.LINES)):wt.setMode(C.TRIANGLES);else if(O.isLine){let Ge=q.linewidth;Ge===void 0&&(Ge=1),ae.setLineWidth(Ge*se()),O.isLineSegments?wt.setMode(C.LINES):O.isLineLoop?wt.setMode(C.LINE_LOOP):wt.setMode(C.LINE_STRIP)}else O.isPoints?wt.setMode(C.POINTS):O.isSprite&&wt.setMode(C.TRIANGLES);if(O.isBatchedMesh)if(O._multiDrawInstances!==null)sr("WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),wt.renderMultiDrawInstances(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount,O._multiDrawInstances);else if(le.get("WEBGL_multi_draw"))wt.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{let Ge=O._multiDrawStarts,Dt=O._multiDrawCounts,dt=O._multiDrawCount,vn=Ce?z.get(Ce).bytesPerElement:1,Bs=ge.get(q).currentProgram.getUniforms();for(let _n=0;_n<dt;_n++)Bs.setValue(C,"_gl_DrawID",_n),wt.render(Ge[_n]/vn,Dt[_n])}else if(O.isInstancedMesh)wt.renderInstances(lt,Bt,O.count);else if(X.isInstancedBufferGeometry){let Ge=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,Dt=Math.min(X.instanceCount,Ge);wt.renderInstances(lt,Bt,Dt)}else wt.render(lt,Bt)};function Kn(S,B,X){S.transparent===!0&&S.side===Un&&S.forceSinglePass===!1?(S.side=nn,S.needsUpdate=!0,AA(S,B,X),S.side=Si,S.needsUpdate=!0,AA(S,B,X),S.side=Un):AA(S,B,X)}this.compile=function(S,B,X=null){X===null&&(X=S),y=ke.get(X),y.init(B),T.push(y),X.traverseVisible(function(O){O.isLight&&O.layers.test(B.layers)&&(y.pushLight(O),O.castShadow&&y.pushShadow(O))}),S!==X&&S.traverseVisible(function(O){O.isLight&&O.layers.test(B.layers)&&(y.pushLight(O),O.castShadow&&y.pushShadow(O))}),y.setupLights();let q=new Set;return S.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;let ue=O.material;if(ue)if(Array.isArray(ue))for(let be=0;be<ue.length;be++){let Ie=ue[be];Kn(Ie,X,O),q.add(Ie)}else Kn(ue,X,O),q.add(ue)}),y=T.pop(),q},this.compileAsync=function(S,B,X=null){let q=this.compile(S,B,X);return new Promise(O=>{function ue(){if(q.forEach(function(be){ge.get(be).currentProgram.isReady()&&q.delete(be)}),q.size===0){O(S);return}setTimeout(ue,10)}le.get("KHR_parallel_shader_compile")!==null?ue():setTimeout(ue,10)})};let kn=null;function Mp(S){kn&&kn(S)}function jh(){os.stop()}function Zh(){os.start()}let os=new Qd;os.setAnimationLoop(Mp),typeof self<"u"&&os.setContext(self),this.setAnimationLoop=function(S){kn=S,me.setAnimationLoop(S),S===null?os.stop():os.start()},me.addEventListener("sessionstart",jh),me.addEventListener("sessionend",Zh),this.render=function(S,B){if(B!==void 0&&B.isCamera!==!0){nt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),me.enabled===!0&&me.isPresenting===!0&&(me.cameraAutoUpdate===!0&&me.updateCamera(B),B=me.getCamera()),S.isScene===!0&&S.onBeforeRender(w,S,B,v),y=ke.get(S,T.length),y.init(B),T.push(y),He.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),Z.setFromProjectionMatrix(He,Gn,B.reversedDepth),Ee=this.localClippingEnabled,ee=De.init(this.clippingPlanes,Ee),x=xe.get(S,b.length),x.init(),b.push(x),me.enabled===!0&&me.isPresenting===!0){let ue=w.xr.getDepthSensingMesh();ue!==null&&Yl(ue,B,-1/0,w.sortObjects)}Yl(S,B,0,w.sortObjects),x.finish(),w.sortObjects===!0&&x.sort(Me,tt),$e=me.enabled===!1||me.isPresenting===!1||me.hasDepthSensing()===!1,$e&&fe.addToRenderList(x,S),this.info.render.frame++,ee===!0&&De.beginShadows();let X=y.state.shadowsArray;re.render(X,S,B),ee===!0&&De.endShadows(),this.info.autoReset===!0&&this.info.reset();let q=x.opaque,O=x.transmissive;if(y.setupLights(),B.isArrayCamera){let ue=B.cameras;if(O.length>0)for(let be=0,Ie=ue.length;be<Ie;be++){let Ce=ue[be];Kh(q,O,S,Ce)}$e&&fe.render(S);for(let be=0,Ie=ue.length;be<Ie;be++){let Ce=ue[be];Jh(x,S,Ce,Ce.viewport)}}else O.length>0&&Kh(q,O,S,B),$e&&fe.render(S),Jh(x,S,B);v!==null&&M===0&&(Te.updateMultisampleRenderTarget(v),Te.updateRenderTargetMipmap(v)),S.isScene===!0&&S.onAfterRender(w,S,B),N.resetDefaultState(),I=-1,R=null,T.pop(),T.length>0?(y=T[T.length-1],ee===!0&&De.setGlobalState(w.clippingPlanes,y.state.camera)):y=null,b.pop(),b.length>0?x=b[b.length-1]:x=null};function Yl(S,B,X,q){if(S.visible===!1)return;if(S.layers.test(B.layers)){if(S.isGroup)X=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(B);else if(S.isLight)y.pushLight(S),S.castShadow&&y.pushShadow(S);else if(S.isSprite){if(!S.frustumCulled||Z.intersectsSprite(S)){q&&st.setFromMatrixPosition(S.matrixWorld).applyMatrix4(He);let be=K.update(S),Ie=S.material;Ie.visible&&x.push(S,be,Ie,X,st.z,null)}}else if((S.isMesh||S.isLine||S.isPoints)&&(!S.frustumCulled||Z.intersectsObject(S))){let be=K.update(S),Ie=S.material;if(q&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),st.copy(S.boundingSphere.center)):(be.boundingSphere===null&&be.computeBoundingSphere(),st.copy(be.boundingSphere.center)),st.applyMatrix4(S.matrixWorld).applyMatrix4(He)),Array.isArray(Ie)){let Ce=be.groups;for(let Xe=0,Ye=Ce.length;Xe<Ye;Xe++){let ze=Ce[Xe],lt=Ie[ze.materialIndex];lt&&lt.visible&&x.push(S,be,lt,X,st.z,ze)}}else Ie.visible&&x.push(S,be,Ie,X,st.z,null)}}let ue=S.children;for(let be=0,Ie=ue.length;be<Ie;be++)Yl(ue[be],B,X,q)}function Jh(S,B,X,q){let{opaque:O,transmissive:ue,transparent:be}=S;y.setupLightsView(X),ee===!0&&De.setGlobalState(w.clippingPlanes,X),q&&ae.viewport(F.copy(q)),O.length>0&&aA(O,B,X),ue.length>0&&aA(ue,B,X),be.length>0&&aA(be,B,X),ae.buffers.depth.setTest(!0),ae.buffers.depth.setMask(!0),ae.buffers.color.setMask(!0),ae.setPolygonOffset(!1)}function Kh(S,B,X,q){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;y.state.transmissionRenderTarget[q.id]===void 0&&(y.state.transmissionRenderTarget[q.id]=new ni(1,1,{generateMipmaps:!0,type:le.has("EXT_color_buffer_half_float")||le.has("EXT_color_buffer_float")?ws:$n,minFilter:ji,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ht.workingColorSpace}));let ue=y.state.transmissionRenderTarget[q.id],be=q.viewport||F;ue.setSize(be.z*w.transmissionResolutionScale,be.w*w.transmissionResolutionScale);let Ie=w.getRenderTarget(),Ce=w.getActiveCubeFace(),Xe=w.getActiveMipmapLevel();w.setRenderTarget(ue),w.getClearColor(G),j=w.getClearAlpha(),j<1&&w.setClearColor(16777215,.5),w.clear(),$e&&fe.render(X);let Ye=w.toneMapping;w.toneMapping=Ci;let ze=q.viewport;if(q.viewport!==void 0&&(q.viewport=void 0),y.setupLightsView(q),ee===!0&&De.setGlobalState(w.clippingPlanes,q),aA(S,X,q),Te.updateMultisampleRenderTarget(ue),Te.updateRenderTargetMipmap(ue),le.has("WEBGL_multisampled_render_to_texture")===!1){let lt=!1;for(let yt=0,Bt=B.length;yt<Bt;yt++){let Ot=B[yt],{object:wt,geometry:Ge,material:Dt,group:dt}=Ot;if(Dt.side===Un&&wt.layers.test(q.layers)){let vn=Dt.side;Dt.side=nn,Dt.needsUpdate=!0,Qh(wt,X,q,Ge,Dt,dt),Dt.side=vn,Dt.needsUpdate=!0,lt=!0}}lt===!0&&(Te.updateMultisampleRenderTarget(ue),Te.updateRenderTargetMipmap(ue))}w.setRenderTarget(Ie,Ce,Xe),w.setClearColor(G,j),ze!==void 0&&(q.viewport=ze),w.toneMapping=Ye}function aA(S,B,X){let q=B.isScene===!0?B.overrideMaterial:null;for(let O=0,ue=S.length;O<ue;O++){let be=S[O],{object:Ie,geometry:Ce,group:Xe}=be,Ye=be.material;Ye.allowOverride===!0&&q!==null&&(Ye=q),Ie.layers.test(X.layers)&&Qh(Ie,B,X,Ce,Ye,Xe)}}function Qh(S,B,X,q,O,ue){S.onBeforeRender(w,B,X,q,O,ue),S.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),O.onBeforeRender(w,B,X,q,S,ue),O.transparent===!0&&O.side===Un&&O.forceSinglePass===!1?(O.side=nn,O.needsUpdate=!0,w.renderBufferDirect(X,B,q,O,S,ue),O.side=Si,O.needsUpdate=!0,w.renderBufferDirect(X,B,q,O,S,ue),O.side=Un):w.renderBufferDirect(X,B,q,O,S,ue),S.onAfterRender(w,B,X,q,O,ue)}function AA(S,B,X){B.isScene!==!0&&(B=Mt);let q=ge.get(S),O=y.state.lights,ue=y.state.shadowsArray,be=O.state.version,Ie=$.getParameters(S,O.state,ue,B,X),Ce=$.getProgramCacheKey(Ie),Xe=q.programs;q.environment=S.isMeshStandardMaterial?B.environment:null,q.fog=B.fog,q.envMap=(S.isMeshStandardMaterial?_:E).get(S.envMap||q.environment),q.envMapRotation=q.environment!==null&&S.envMap===null?B.environmentRotation:S.envMapRotation,Xe===void 0&&(S.addEventListener("dispose",Je),Xe=new Map,q.programs=Xe);let Ye=Xe.get(Ce);if(Ye!==void 0){if(q.currentProgram===Ye&&q.lightsStateVersion===be)return tu(S,Ie),Ye}else Ie.uniforms=$.getUniforms(S),S.onBeforeCompile(Ie,w),Ye=$.acquireProgram(Ie,Ce),Xe.set(Ce,Ye),q.uniforms=Ie.uniforms;let ze=q.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(ze.clippingPlanes=De.uniform),tu(S,Ie),q.needsLights=Tp(S),q.lightsStateVersion=be,q.needsLights&&(ze.ambientLightColor.value=O.state.ambient,ze.lightProbe.value=O.state.probe,ze.directionalLights.value=O.state.directional,ze.directionalLightShadows.value=O.state.directionalShadow,ze.spotLights.value=O.state.spot,ze.spotLightShadows.value=O.state.spotShadow,ze.rectAreaLights.value=O.state.rectArea,ze.ltc_1.value=O.state.rectAreaLTC1,ze.ltc_2.value=O.state.rectAreaLTC2,ze.pointLights.value=O.state.point,ze.pointLightShadows.value=O.state.pointShadow,ze.hemisphereLights.value=O.state.hemi,ze.directionalShadowMap.value=O.state.directionalShadowMap,ze.directionalShadowMatrix.value=O.state.directionalShadowMatrix,ze.spotShadowMap.value=O.state.spotShadowMap,ze.spotLightMatrix.value=O.state.spotLightMatrix,ze.spotLightMap.value=O.state.spotLightMap,ze.pointShadowMap.value=O.state.pointShadowMap,ze.pointShadowMatrix.value=O.state.pointShadowMatrix),q.currentProgram=Ye,q.uniformsList=null,Ye}function eu(S){if(S.uniformsList===null){let B=S.currentProgram.getUniforms();S.uniformsList=br.seqWithValue(B.seq,S.uniforms)}return S.uniformsList}function tu(S,B){let X=ge.get(S);X.outputColorSpace=B.outputColorSpace,X.batching=B.batching,X.batchingColor=B.batchingColor,X.instancing=B.instancing,X.instancingColor=B.instancingColor,X.instancingMorph=B.instancingMorph,X.skinning=B.skinning,X.morphTargets=B.morphTargets,X.morphNormals=B.morphNormals,X.morphColors=B.morphColors,X.morphTargetsCount=B.morphTargetsCount,X.numClippingPlanes=B.numClippingPlanes,X.numIntersection=B.numClipIntersection,X.vertexAlphas=B.vertexAlphas,X.vertexTangents=B.vertexTangents,X.toneMapping=B.toneMapping}function wp(S,B,X,q,O){B.isScene!==!0&&(B=Mt),Te.resetTextureUnits();let ue=B.fog,be=q.isMeshStandardMaterial?B.environment:null,Ie=v===null?w.outputColorSpace:v.isXRRenderTarget===!0?v.texture.colorSpace:gs,Ce=(q.isMeshStandardMaterial?_:E).get(q.envMap||be),Xe=q.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,Ye=!!X.attributes.tangent&&(!!q.normalMap||q.anisotropy>0),ze=!!X.morphAttributes.position,lt=!!X.morphAttributes.normal,yt=!!X.morphAttributes.color,Bt=Ci;q.toneMapped&&(v===null||v.isXRRenderTarget===!0)&&(Bt=w.toneMapping);let Ot=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,wt=Ot!==void 0?Ot.length:0,Ge=ge.get(q),Dt=y.state.lights;if(ee===!0&&(Ee===!0||S!==R)){let on=S===R&&q.id===I;De.setState(q,S,on)}let dt=!1;q.version===Ge.__version?(Ge.needsLights&&Ge.lightsStateVersion!==Dt.state.version||Ge.outputColorSpace!==Ie||O.isBatchedMesh&&Ge.batching===!1||!O.isBatchedMesh&&Ge.batching===!0||O.isBatchedMesh&&Ge.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&Ge.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&Ge.instancing===!1||!O.isInstancedMesh&&Ge.instancing===!0||O.isSkinnedMesh&&Ge.skinning===!1||!O.isSkinnedMesh&&Ge.skinning===!0||O.isInstancedMesh&&Ge.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&Ge.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&Ge.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&Ge.instancingMorph===!1&&O.morphTexture!==null||Ge.envMap!==Ce||q.fog===!0&&Ge.fog!==ue||Ge.numClippingPlanes!==void 0&&(Ge.numClippingPlanes!==De.numPlanes||Ge.numIntersection!==De.numIntersection)||Ge.vertexAlphas!==Xe||Ge.vertexTangents!==Ye||Ge.morphTargets!==ze||Ge.morphNormals!==lt||Ge.morphColors!==yt||Ge.toneMapping!==Bt||Ge.morphTargetsCount!==wt)&&(dt=!0):(dt=!0,Ge.__version=q.version);let vn=Ge.currentProgram;dt===!0&&(vn=AA(q,B,O));let Bs=!1,_n=!1,Lr=!1,Lt=vn.getUniforms(),un=Ge.uniforms;if(ae.useProgram(vn.program)&&(Bs=!0,_n=!0,Lr=!0),q.id!==I&&(I=q.id,_n=!0),Bs||R!==S){ae.buffers.depth.getReversed()&&S.reversedDepth!==!0&&(S._reversedDepth=!0,S.updateProjectionMatrix()),Lt.setValue(C,"projectionMatrix",S.projectionMatrix),Lt.setValue(C,"viewMatrix",S.matrixWorldInverse);let dn=Lt.map.cameraPosition;dn!==void 0&&dn.setValue(C,Le.setFromMatrixPosition(S.matrixWorld)),de.logarithmicDepthBuffer&&Lt.setValue(C,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(q.isMeshPhongMaterial||q.isMeshToonMaterial||q.isMeshLambertMaterial||q.isMeshBasicMaterial||q.isMeshStandardMaterial||q.isShaderMaterial)&&Lt.setValue(C,"isOrthographic",S.isOrthographicCamera===!0),R!==S&&(R=S,_n=!0,Lr=!0)}if(O.isSkinnedMesh){Lt.setOptional(C,O,"bindMatrix"),Lt.setOptional(C,O,"bindMatrixInverse");let on=O.skeleton;on&&(on.boneTexture===null&&on.computeBoneTexture(),Lt.setValue(C,"boneTexture",on.boneTexture,Te))}O.isBatchedMesh&&(Lt.setOptional(C,O,"batchingTexture"),Lt.setValue(C,"batchingTexture",O._matricesTexture,Te),Lt.setOptional(C,O,"batchingIdTexture"),Lt.setValue(C,"batchingIdTexture",O._indirectTexture,Te),Lt.setOptional(C,O,"batchingColorTexture"),O._colorsTexture!==null&&Lt.setValue(C,"batchingColorTexture",O._colorsTexture,Te));let Pn=X.morphAttributes;if((Pn.position!==void 0||Pn.normal!==void 0||Pn.color!==void 0)&&qe.update(O,X,vn),(_n||Ge.receiveShadow!==O.receiveShadow)&&(Ge.receiveShadow=O.receiveShadow,Lt.setValue(C,"receiveShadow",O.receiveShadow)),q.isMeshGouraudMaterial&&q.envMap!==null&&(un.envMap.value=Ce,un.flipEnvMap.value=Ce.isCubeTexture&&Ce.isRenderTargetTexture===!1?-1:1),q.isMeshStandardMaterial&&q.envMap===null&&B.environment!==null&&(un.envMapIntensity.value=B.environmentIntensity),un.dfgLUT!==void 0&&(un.dfgLUT.value=yv()),_n&&(Lt.setValue(C,"toneMappingExposure",w.toneMappingExposure),Ge.needsLights&&Sp(un,Lr),ue&&q.fog===!0&&Ne.refreshFogUniforms(un,ue),Ne.refreshMaterialUniforms(un,q,ie,te,y.state.transmissionRenderTarget[S.id]),br.upload(C,eu(Ge),un,Te)),q.isShaderMaterial&&q.uniformsNeedUpdate===!0&&(br.upload(C,eu(Ge),un,Te),q.uniformsNeedUpdate=!1),q.isSpriteMaterial&&Lt.setValue(C,"center",O.center),Lt.setValue(C,"modelViewMatrix",O.modelViewMatrix),Lt.setValue(C,"normalMatrix",O.normalMatrix),Lt.setValue(C,"modelMatrix",O.matrixWorld),q.isShaderMaterial||q.isRawShaderMaterial){let on=q.uniformsGroups;for(let dn=0,jl=on.length;dn<jl;dn++){let ls=on[dn];ve.update(ls,vn),ve.bind(ls,vn)}}return vn}function Sp(S,B){S.ambientLightColor.needsUpdate=B,S.lightProbe.needsUpdate=B,S.directionalLights.needsUpdate=B,S.directionalLightShadows.needsUpdate=B,S.pointLights.needsUpdate=B,S.pointLightShadows.needsUpdate=B,S.spotLights.needsUpdate=B,S.spotLightShadows.needsUpdate=B,S.rectAreaLights.needsUpdate=B,S.hemisphereLights.needsUpdate=B}function Tp(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return L},this.getActiveMipmapLevel=function(){return M},this.getRenderTarget=function(){return v},this.setRenderTargetTextures=function(S,B,X){let q=ge.get(S);q.__autoAllocateDepthBuffer=S.resolveDepthBuffer===!1,q.__autoAllocateDepthBuffer===!1&&(q.__useRenderToTexture=!1),ge.get(S.texture).__webglTexture=B,ge.get(S.depthTexture).__webglTexture=q.__autoAllocateDepthBuffer?void 0:X,q.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(S,B){let X=ge.get(S);X.__webglFramebuffer=B,X.__useDefaultFramebuffer=B===void 0};let Ep=C.createFramebuffer();this.setRenderTarget=function(S,B=0,X=0){v=S,L=B,M=X;let q=!0,O=null,ue=!1,be=!1;if(S){let Ce=ge.get(S);if(Ce.__useDefaultFramebuffer!==void 0)ae.bindFramebuffer(C.FRAMEBUFFER,null),q=!1;else if(Ce.__webglFramebuffer===void 0)Te.setupRenderTarget(S);else if(Ce.__hasExternalTextures)Te.rebindTextures(S,ge.get(S.texture).__webglTexture,ge.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){let ze=S.depthTexture;if(Ce.__boundDepthTexture!==ze){if(ze!==null&&ge.has(ze)&&(S.width!==ze.image.width||S.height!==ze.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Te.setupDepthRenderbuffer(S)}}let Xe=S.texture;(Xe.isData3DTexture||Xe.isDataArrayTexture||Xe.isCompressedArrayTexture)&&(be=!0);let Ye=ge.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(Ye[B])?O=Ye[B][X]:O=Ye[B],ue=!0):S.samples>0&&Te.useMultisampledRTT(S)===!1?O=ge.get(S).__webglMultisampledFramebuffer:Array.isArray(Ye)?O=Ye[X]:O=Ye,F.copy(S.viewport),H.copy(S.scissor),V=S.scissorTest}else F.copy(ot).multiplyScalar(ie).floor(),H.copy(ft).multiplyScalar(ie).floor(),V=pt;if(X!==0&&(O=Ep),ae.bindFramebuffer(C.FRAMEBUFFER,O)&&q&&ae.drawBuffers(S,O),ae.viewport(F),ae.scissor(H),ae.setScissorTest(V),ue){let Ce=ge.get(S.texture);C.framebufferTexture2D(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_CUBE_MAP_POSITIVE_X+B,Ce.__webglTexture,X)}else if(be){let Ce=B;for(let Xe=0;Xe<S.textures.length;Xe++){let Ye=ge.get(S.textures[Xe]);C.framebufferTextureLayer(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0+Xe,Ye.__webglTexture,X,Ce)}}else if(S!==null&&X!==0){let Ce=ge.get(S.texture);C.framebufferTexture2D(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_2D,Ce.__webglTexture,X)}I=-1},this.readRenderTargetPixels=function(S,B,X,q,O,ue,be,Ie=0){if(!(S&&S.isWebGLRenderTarget)){nt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ce=ge.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&be!==void 0&&(Ce=Ce[be]),Ce){ae.bindFramebuffer(C.FRAMEBUFFER,Ce);try{let Xe=S.textures[Ie],Ye=Xe.format,ze=Xe.type;if(!de.textureFormatReadable(Ye)){nt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!de.textureTypeReadable(ze)){nt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=S.width-q&&X>=0&&X<=S.height-O&&(S.textures.length>1&&C.readBuffer(C.COLOR_ATTACHMENT0+Ie),C.readPixels(B,X,q,O,Ze.convert(Ye),Ze.convert(ze),ue))}finally{let Xe=v!==null?ge.get(v).__webglFramebuffer:null;ae.bindFramebuffer(C.FRAMEBUFFER,Xe)}}},this.readRenderTargetPixelsAsync=async function(S,B,X,q,O,ue,be,Ie=0){if(!(S&&S.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ce=ge.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&be!==void 0&&(Ce=Ce[be]),Ce)if(B>=0&&B<=S.width-q&&X>=0&&X<=S.height-O){ae.bindFramebuffer(C.FRAMEBUFFER,Ce);let Xe=S.textures[Ie],Ye=Xe.format,ze=Xe.type;if(!de.textureFormatReadable(Ye))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!de.textureTypeReadable(ze))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let lt=C.createBuffer();C.bindBuffer(C.PIXEL_PACK_BUFFER,lt),C.bufferData(C.PIXEL_PACK_BUFFER,ue.byteLength,C.STREAM_READ),S.textures.length>1&&C.readBuffer(C.COLOR_ATTACHMENT0+Ie),C.readPixels(B,X,q,O,Ze.convert(Ye),Ze.convert(ze),0);let yt=v!==null?ge.get(v).__webglFramebuffer:null;ae.bindFramebuffer(C.FRAMEBUFFER,yt);let Bt=C.fenceSync(C.SYNC_GPU_COMMANDS_COMPLETE,0);return C.flush(),await bd(C,Bt,4),C.bindBuffer(C.PIXEL_PACK_BUFFER,lt),C.getBufferSubData(C.PIXEL_PACK_BUFFER,0,ue),C.deleteBuffer(lt),C.deleteSync(Bt),ue}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(S,B=null,X=0){let q=Math.pow(2,-X),O=Math.floor(S.image.width*q),ue=Math.floor(S.image.height*q),be=B!==null?B.x:0,Ie=B!==null?B.y:0;Te.setTexture2D(S,0),C.copyTexSubImage2D(C.TEXTURE_2D,X,0,0,be,Ie,O,ue),ae.unbindTexture()};let Cp=C.createFramebuffer(),Pp=C.createFramebuffer();this.copyTextureToTexture=function(S,B,X=null,q=null,O=0,ue=null){ue===null&&(O!==0?(sr("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ue=O,O=0):ue=0);let be,Ie,Ce,Xe,Ye,ze,lt,yt,Bt,Ot=S.isCompressedTexture?S.mipmaps[ue]:S.image;if(X!==null)be=X.max.x-X.min.x,Ie=X.max.y-X.min.y,Ce=X.isBox3?X.max.z-X.min.z:1,Xe=X.min.x,Ye=X.min.y,ze=X.isBox3?X.min.z:0;else{let Pn=Math.pow(2,-O);be=Math.floor(Ot.width*Pn),Ie=Math.floor(Ot.height*Pn),S.isDataArrayTexture?Ce=Ot.depth:S.isData3DTexture?Ce=Math.floor(Ot.depth*Pn):Ce=1,Xe=0,Ye=0,ze=0}q!==null?(lt=q.x,yt=q.y,Bt=q.z):(lt=0,yt=0,Bt=0);let wt=Ze.convert(B.format),Ge=Ze.convert(B.type),Dt;B.isData3DTexture?(Te.setTexture3D(B,0),Dt=C.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(Te.setTexture2DArray(B,0),Dt=C.TEXTURE_2D_ARRAY):(Te.setTexture2D(B,0),Dt=C.TEXTURE_2D),C.pixelStorei(C.UNPACK_FLIP_Y_WEBGL,B.flipY),C.pixelStorei(C.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),C.pixelStorei(C.UNPACK_ALIGNMENT,B.unpackAlignment);let dt=C.getParameter(C.UNPACK_ROW_LENGTH),vn=C.getParameter(C.UNPACK_IMAGE_HEIGHT),Bs=C.getParameter(C.UNPACK_SKIP_PIXELS),_n=C.getParameter(C.UNPACK_SKIP_ROWS),Lr=C.getParameter(C.UNPACK_SKIP_IMAGES);C.pixelStorei(C.UNPACK_ROW_LENGTH,Ot.width),C.pixelStorei(C.UNPACK_IMAGE_HEIGHT,Ot.height),C.pixelStorei(C.UNPACK_SKIP_PIXELS,Xe),C.pixelStorei(C.UNPACK_SKIP_ROWS,Ye),C.pixelStorei(C.UNPACK_SKIP_IMAGES,ze);let Lt=S.isDataArrayTexture||S.isData3DTexture,un=B.isDataArrayTexture||B.isData3DTexture;if(S.isDepthTexture){let Pn=ge.get(S),on=ge.get(B),dn=ge.get(Pn.__renderTarget),jl=ge.get(on.__renderTarget);ae.bindFramebuffer(C.READ_FRAMEBUFFER,dn.__webglFramebuffer),ae.bindFramebuffer(C.DRAW_FRAMEBUFFER,jl.__webglFramebuffer);for(let ls=0;ls<Ce;ls++)Lt&&(C.framebufferTextureLayer(C.READ_FRAMEBUFFER,C.COLOR_ATTACHMENT0,ge.get(S).__webglTexture,O,ze+ls),C.framebufferTextureLayer(C.DRAW_FRAMEBUFFER,C.COLOR_ATTACHMENT0,ge.get(B).__webglTexture,ue,Bt+ls)),C.blitFramebuffer(Xe,Ye,be,Ie,lt,yt,be,Ie,C.DEPTH_BUFFER_BIT,C.NEAREST);ae.bindFramebuffer(C.READ_FRAMEBUFFER,null),ae.bindFramebuffer(C.DRAW_FRAMEBUFFER,null)}else if(O!==0||S.isRenderTargetTexture||ge.has(S)){let Pn=ge.get(S),on=ge.get(B);ae.bindFramebuffer(C.READ_FRAMEBUFFER,Cp),ae.bindFramebuffer(C.DRAW_FRAMEBUFFER,Pp);for(let dn=0;dn<Ce;dn++)Lt?C.framebufferTextureLayer(C.READ_FRAMEBUFFER,C.COLOR_ATTACHMENT0,Pn.__webglTexture,O,ze+dn):C.framebufferTexture2D(C.READ_FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_2D,Pn.__webglTexture,O),un?C.framebufferTextureLayer(C.DRAW_FRAMEBUFFER,C.COLOR_ATTACHMENT0,on.__webglTexture,ue,Bt+dn):C.framebufferTexture2D(C.DRAW_FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_2D,on.__webglTexture,ue),O!==0?C.blitFramebuffer(Xe,Ye,be,Ie,lt,yt,be,Ie,C.COLOR_BUFFER_BIT,C.NEAREST):un?C.copyTexSubImage3D(Dt,ue,lt,yt,Bt+dn,Xe,Ye,be,Ie):C.copyTexSubImage2D(Dt,ue,lt,yt,Xe,Ye,be,Ie);ae.bindFramebuffer(C.READ_FRAMEBUFFER,null),ae.bindFramebuffer(C.DRAW_FRAMEBUFFER,null)}else un?S.isDataTexture||S.isData3DTexture?C.texSubImage3D(Dt,ue,lt,yt,Bt,be,Ie,Ce,wt,Ge,Ot.data):B.isCompressedArrayTexture?C.compressedTexSubImage3D(Dt,ue,lt,yt,Bt,be,Ie,Ce,wt,Ot.data):C.texSubImage3D(Dt,ue,lt,yt,Bt,be,Ie,Ce,wt,Ge,Ot):S.isDataTexture?C.texSubImage2D(C.TEXTURE_2D,ue,lt,yt,be,Ie,wt,Ge,Ot.data):S.isCompressedTexture?C.compressedTexSubImage2D(C.TEXTURE_2D,ue,lt,yt,Ot.width,Ot.height,wt,Ot.data):C.texSubImage2D(C.TEXTURE_2D,ue,lt,yt,be,Ie,wt,Ge,Ot);C.pixelStorei(C.UNPACK_ROW_LENGTH,dt),C.pixelStorei(C.UNPACK_IMAGE_HEIGHT,vn),C.pixelStorei(C.UNPACK_SKIP_PIXELS,Bs),C.pixelStorei(C.UNPACK_SKIP_ROWS,_n),C.pixelStorei(C.UNPACK_SKIP_IMAGES,Lr),ue===0&&B.generateMipmaps&&C.generateMipmap(Dt),ae.unbindTexture()},this.initRenderTarget=function(S){ge.get(S).__webglFramebuffer===void 0&&Te.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?Te.setTextureCube(S,0):S.isData3DTexture?Te.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?Te.setTexture2DArray(S,0):Te.setTexture2D(S,0),ae.unbindTexture()},this.resetState=function(){L=0,M=0,v=null,ae.reset(),N.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Gn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=ht._getDrawingBufferColorSpace(e),t.unpackColorSpace=ht._getUnpackColorSpace()}};var vv=["http://localhost:4590","http://localhost:4591","http://127.0.0.1:4590","http://127.0.0.1:4591"],_v={numericBounds:{fps:[0,1e3],heap_mb:[0,65536],sample_rate:[1e-6,1]},keys:["level","mode","difficulty","score","duration_ms","result","step","board","fps","heap_mb","sample_rate"],bytesMax:1024,stringCharsMax:120,digitRunMin:9},bv={boardKeyCharsMax:48,boardLabelCharsMax:60,boardColumnsMax:8,boardColumnKeyCharsMax:32,boardColumnLabelCharsMax:24,boardVariantsMax:3,boardVariantValuesMax:12,boardVariantCombosMax:48,boardRunsPerPlayerMax:100},rf={keys:{label:"string",mode:"string",level:"string",character:"string",duration_ms:"number",accuracy:"number",combo:"number"},maxStringLength:24,maxBytes:384,digitRunMin:9,reservedLabels:["Before OpenGame"]},Mv=["Before OpenGame"],wv=["https://opengame.io","https://admin.opengame.io"],Sv={sampleRate:.1,sampleWindowMs:5e3,sampleIntervalMs:6e4,samplesPerSessionMax:20,errorsPerSessionMax:20,errorIntervalMs:1e3};async function Th(n,e,t){let i=n.body?.getReader();if(!i)throw new Error("invalid_response");let s=()=>{i.cancel().catch(()=>{})};t.addEventListener("abort",s,{once:!0});let r=new TextDecoder,a=0,A="";try{if(t.aborted)throw new Error("timeout");for(;;){let{value:o,done:l}=await i.read();if(t.aborted)throw new Error("timeout");if(l)break;if(a+=o.byteLength,a>e)throw new Error("response_too_large");A+=r.decode(o,{stream:!0})}return JSON.parse(A+r.decode())}finally{t.removeEventListener("abort",s),s(),i.releaseLock()}}function Ha(n){n.body?.cancel().catch(()=>{})}var Tv=class{constructor(n,e=()=>{}){_e(this,"session");_e(this,"note");this.session=n,this.note=e}validId(n){return typeof n=="string"&&n.length<=48&&/^[a-z0-9][a-z0-9_-]*$/.test(n)}async request(n){let e=this.session();if(e.disposed)return{ok:!1,error:"disposed"};if(e.preview)return{ok:!1,error:"unavailable_in_preview"};if(!e.token)return{ok:!1,error:"unavailable"};let t=()=>{let i=this.session();return i.disposed?{ok:!1,error:"disposed"}:i.generation!==e.generation||i.token!==e.token?{ok:!1,error:"session_changed"}:null};try{let i=AbortSignal.timeout(1e4),s=await fetch(new URL("/v1/achievements","https://api.opengame.gg"),{method:n===void 0?"GET":"POST",credentials:"omit",cache:"no-store",redirect:"error",referrerPolicy:"no-referrer",signal:i,headers:{Authorization:`Bearer ${e.token}`,...n?{"Content-Type":"application/json"}:{}},...n?{body:JSON.stringify({achievement:n})}:{}}),r=t();if(r||!s.ok||s.status===202)return Ha(s),r??{ok:!1,error:s.status===400?"invalid_achievement":"achievement_unavailable"};let a;try{a=await Th(s,131072,i)}catch{return t()??{ok:!1,error:i.aborted?"network":"invalid_response"}}let A=a,o=n===void 0?Array.isArray(a)&&a.every(l=>l&&typeof l=="object"&&this.validId(l.achievementId)&&typeof l.title=="string"&&typeof l.description=="string"&&typeof l.unlocked=="boolean"&&(l.unlocked?typeof l.unlockedAt=="string":l.unlockedAt===null)&&l.source==="game_reported"):A&&typeof A=="object"&&A.achievementId===n&&A.unlocked===!0&&typeof A.firstUnlock=="boolean"&&typeof A.unlockedAt=="string"&&A.source==="game_reported";return t()??(o?{ok:!0,value:a}:{ok:!1,error:"invalid_response"})}catch{return t()??{ok:!1,error:"network"}}}unlock(n){return this.note("achievement_unlock"),this.validId(n)?this.request(n):Promise.resolve({ok:!1,error:"invalid_achievement"})}list(){return this.note("achievement_list"),this.request()}};function Ev(n,e,t,i){let s=!1,r=0,a,A=0,o=0,l=-1/0,c=[],h=Math.random()<e.sampleRate,u=()=>{for(;c.length&&i("runtime_error",c[0]);)c.shift()},d=m=>{let p=Date.now();if(s||o>=e.errorsPerSessionMax||p-l<e.errorIntervalMs)return;o++,l=p;let f=m.type==="unhandledrejection",x;try{x=(f?m.reason:m.error)?.name}catch{}let y={TypeError:"type_error",RangeError:"range_error",ReferenceError:"reference_error",SyntaxError:"syntax_error",SecurityError:"security_error",NetworkError:"network_error",Error:"error"};c.push({result:typeof x=="string"&&Object.hasOwn(y,x)?y[x]:"unknown",step:f?"rejection":m.target&&m.target!==n?"resource":"exception"}),u()},g=()=>{if(u(),!h||s||r||A>=e.samplesPerSessionMax||!t()||!n.requestAnimationFrame)return;let m,p=0,f=x=>{if(r=0,s||!t())return;m===void 0?m=x:p++;let y=x-m;if(y<e.sampleWindowMs){r=n.requestAnimationFrame(f);return}let b={fps:p*1e3/y,sample_rate:e.sampleRate},T=n.performance.memory?.usedJSHeapSize;typeof T=="number"&&Number.isFinite(T)&&T>=0&&(b.heap_mb=T/(1024*1024)),i("runtime_performance",b)&&A++};r=n.requestAnimationFrame(f)};return n.addEventListener("error",d,!0),n.addEventListener("unhandledrejection",d),{reset(){r&&n.cancelAnimationFrame(r),r=0,c.length=0},resume(){if(u(),!t()){r&&n.cancelAnimationFrame(r),r=0,clearInterval(a),a=void 0;return}h&&!s&&(g(),a||(a=setInterval(g,e.sampleIntervalMs)))},stop(){s=!0,clearInterval(a),r&&n.cancelAnimationFrame(r),c.length=0,n.removeEventListener("error",d,!0),n.removeEventListener("unhandledrejection",d)}}}var _h=Symbol.for("opengame.sdk"),bh=globalThis;function yf(){if(!Object.hasOwn(bh,_h))return;let n=bh[_h];if(n&&Object.hasOwn(n,"major")&&n.major===0&&Object.hasOwn(n,"capabilities"))return n.capabilities}function Cv(n){let e=yf();return e&&Object.hasOwn(e,n)?e[n]:void 0}function Pv(n,e,t=!1){return bh[_h]=Object.freeze({major:0,capabilities:Object.freeze({...t?{}:yf(),[n]:e})}),e}function Rv(n,e,t=[]){if(typeof n!="string"||!n||n.length>e||/[\s\\\u0000-\u001f\u007f]/u.test(n)||!/^https:\/\//i.test(n))return null;let i=n.slice(8).split(/[/?#]/u)[0];if(!i||/[%@]/u.test(i)||!/^[\x21-\x7e]+$/u.test(i))return null;try{let s=new URL(n);return i.toLowerCase()!==s.host.toLowerCase()||s.protocol!=="https:"||s.username||s.password||!s.hostname||t.includes(s.origin)?null:s.href.length<=e?s.href:null}catch{return null}}function Mh(n){let e=Array.isArray(n)?n[0]:n;if(typeof e!="string")return null;if(/^[\w-]{22}$/.test(e))return e;let t=e.toUpperCase().replace(/[^A-Z0-9]/g,"");return/^[A-Z0-9]{4,12}$/.test(t)?t:null}function Iv(n,e){if(typeof n!="string"||Mh(e)!==e)return null;try{let t=new URL(n);return t.searchParams.set("join",e),t.hash="",t.href}catch{return null}}var Dv=/^[a-z]{1,16}(\.[a-z]{1,16}){2}(\.[a-z]{1,16}(\.(male|female)(\.[a-z]{1,16}){0,4})?)?$/;function Lv(n){return typeof n!="string"?null:Dv.exec(n)?.[0]===n?n:null}var Nv=/^c[1-9]\d*(?:\.[a-z]{1,16}(?:-[a-z]{1,16})*){5,}$/;function Uv(n){return typeof n=="string"&&n.length<=256&&Nv.test(n)?n:null}function vf(n,e){let t={};if(!n||typeof n!="object")return t;let i=new RegExp(`\\p{Nd}{${e.digitRunMin},}`,"u"),s=r=>r.split(/\s+/u).some(a=>a.split("@").some((A,o,l)=>{let c=A.indexOf(".",1);return o>0&&l[o-1].length>0&&c>0&&c<A.length-1}));for(let r of e.keys){if(!Object.hasOwn(n,r))continue;let a=n[r],A=e.numericBounds?.[r];if(A&&(typeof a!="number"||!Number.isFinite(a)||a<A[0]||a>A[1]))continue;if(typeof a=="number"){if(!Number.isFinite(a)||Math.abs(a)>=10**(e.digitRunMin-1))continue}else if(typeof a=="string"){if(a.length>e.bytesMax)continue;let l=a.normalize("NFKC");if(l.length>e.bytesMax||s(l)||i.test(l))continue;a=a.slice(0,e.stringCharsMax)}else if(typeof a!="boolean")continue;let o={...t,[r]:a};new TextEncoder().encode(JSON.stringify(o)).byteLength>e.bytesMax||(t[r]=a)}return t}var Fv={\u0430:"a",\u0251:"a",\u0435:"e",\u03B5:"e",\u0456:"i",\u03B9:"i",\u0131:"i","\u04CF":"l",\u0261:"g",\u043E:"o",\u03BF:"o",\u0440:"p",\u03C1:"p",\u0441:"c",\u03F2:"c",\u0455:"s",\u0442:"t",\u03C4:"t",\u0443:"y",\u0445:"x",\u03C7:"x",\u03BA:"k",\u043F:"n"},af={0:"o",1:"i",3:"e",4:"a",5:"s",7:"t","@":"a",$:"s"};function Bv(n){let e=n.normalize("NFKC").toLowerCase().normalize("NFD").replace(/[\p{M}\p{Cf}]/gu,"").replace(/./gu,i=>Fv[i]??i),t=e.replace(/[013457@$]/g,i=>af[i]);return e.includes("1")?[t,e.replace(/[013457@$]/g,i=>i==="1"?"l":af[i])]:[t]}function Af(n,e){if(n==null)return{ok:!0,meta:{}};if(typeof n!="object"||Array.isArray(n))return{ok:!1,reason:"meta must be an object"};let t={};for(let[i,s]of Object.entries(n)){let r=Object.hasOwn(e.keys,i)?e.keys[i]:void 0;if(r===void 0)return{ok:!1,reason:`meta key not allowed: ${i}`};if(typeof s!==r)return{ok:!1,reason:`meta.${i} must be a ${r}`};if(r==="string"){if(s.length>e.maxStringLength)return{ok:!1,reason:`meta.${i} is longer than ${e.maxStringLength}`};let a=vf({[i]:s},{keys:[i],bytesMax:e.maxBytes,stringCharsMax:e.maxStringLength,digitRunMin:e.digitRunMin});if(!Object.hasOwn(a,i))return{ok:!1,reason:`meta.${i} contains a private contact value`}}else if(r==="number"&&!Number.isFinite(s))return{ok:!1,reason:`meta.${i} must be finite`};t[i]=s}return new TextEncoder().encode(JSON.stringify(t)).byteLength>e.maxBytes?{ok:!1,reason:`meta is larger than ${e.maxBytes} bytes`}:{ok:!0,meta:t}}function Ov(n,e,t){if(!Number.isFinite(n))return{state:"rejected",stored:0};let i=e.plausible_max,s=e.plausible_min;return i!==null&&n>i?{state:n>i*t?"rejected":"clamped",stored:i}:s!==null&&n<s?{state:n*t<s?"rejected":"clamped",stored:s}:{state:"ok",stored:n}}function kv(n,e){if(typeof n!="string"||!Array.isArray(e)||e.length===0)return!1;let t=s=>Bv(s).map(r=>r.replace(/[^\p{L}\p{N}]/gu,"")),i=new Set(t(n));return e.some(s=>typeof s=="string"&&t(s).some(r=>i.has(r)))}var Va=Object.freeze(["number","integer","duration_ms","duration_s","percent","distance_m"]),zv=Object.freeze(["best","runs","career"]),of=Object.freeze(["sum","count","max","min"]),lf=Object.freeze(["count","sum","max","min","avg","ratio"]),cf=Object.freeze(["eq","lt","lte","gt","gte"]),Ga="score",Hv=new Set([Ga,"rank","player","name","all"]),Wa=/^[a-z][a-z0-9_]*$/,Vv=/^[a-z0-9][a-z0-9_-]*$/,Ki=n=>!!(n&&typeof n=="object"&&!Array.isArray(n)),Bn=n=>typeof n=="number"&&Number.isFinite(n),Xa=(n,e)=>typeof n=="string"&&n.trim().length>0&&[...n.trim()].length<=e,Be=n=>({ok:!1,reason:n});function Gv(n,e){if(!Ki(n))return Be("A leaderboard must be an object.");let t=new Set(["key","label","order","min","max","scoreLabel","format","keep","runsPerPlayer","columns","variants","from","scoreAgg"]);for(let o of Object.keys(n))if(!t.has(o))return Be(`Unknown leaderboard field: ${o.slice(0,32)}.`);if(typeof n.key!="string"||!Wa.test(n.key)||n.key.length>e.boardKeyCharsMax)return Be("Use a lowercase board key.");if(n.order!=="asc"&&n.order!=="desc")return Be(`${n.key}: order must be asc or desc.`);if(n.label!==void 0&&!Xa(n.label,e.boardLabelCharsMax))return Be(`${n.key}: label is empty or too long.`);let i=_f(n,n.key);if(i)return Be(i);if(n.scoreLabel!==void 0&&!Xa(n.scoreLabel,e.boardColumnLabelCharsMax))return Be(`${n.key}: scoreLabel is empty or too long.`);if(n.format!==void 0&&!Va.includes(n.format))return Be(`${n.key}: format must be one of ${Va.join(", ")}.`);if(n.keep!==void 0&&!zv.includes(n.keep))return Be(`${n.key}: keep must be best, runs or career.`);let s=n.keep??"best",r=s==="career";if(r!==(n.from!==void 0)||r!==(n.scoreAgg!==void 0))return Be(`${n.key}: a career board names the board it is fed from and its scoreAgg, and only a career board does.`);if(r){if(typeof n.from!="string"||!Wa.test(n.from)||n.from.length>e.boardKeyCharsMax||n.from===n.key)return Be(`${n.key}: from names another board of this game by its key.`);if(!of.includes(n.scoreAgg))return Be(`${n.key}: scoreAgg must be one of ${of.join(", ")}.`);if(n.min!==void 0||n.max!==void 0)return Be(`${n.key}: a career board has no bounds of its own; its source board's bounds hold every run it counts.`)}if(s==="runs"!=(n.runsPerPlayer!==void 0)||n.runsPerPlayer!==void 0&&(!Number.isSafeInteger(n.runsPerPlayer)||n.runsPerPlayer<1||n.runsPerPlayer>e.boardRunsPerPlayerMax))return Be(`${n.key}: a board that keeps runs sets runsPerPlayer, a whole number from 1 to ${e.boardRunsPerPlayerMax}, and only such a board sets it.`);let a=[];if(n.columns!==void 0){if(!Array.isArray(n.columns)||n.columns.length>e.boardColumnsMax)return Be(`${n.key}: at most ${e.boardColumnsMax} columns.`);for(let o of n.columns){let l=Wv(o,e,n.key,r);if(!l.ok)return l;if(a.some(h=>h.key===l.column.key))return Be(`${n.key}: column ${l.column.key} is declared twice.`);let c=l.column.agg==="ratio"?l.column:null;if(c&&c.of.some(h=>!a.some(u=>u.key===h&&u.agg!=="ratio")))return Be(`${n.key}.${c.key}: a ratio divides two columns declared before it.`);if(c?.requires&&!a.some(h=>h.key===c.requires.column&&h.agg!=="ratio"))return Be(`${n.key}.${c.key}: requires names a column declared before it.`);a.push(l.column)}}if(r){let o=2;for(let l of a)o+=l.agg==="avg"?3*l.key.length+8+90:l.key.length+30;if(o>1024)return Be(`${n.key}: its columns could outgrow a row's 1024 bytes of stats; use fewer columns, shorter keys or fewer averages.`)}let A=[];if(n.variants!==void 0){if(!Array.isArray(n.variants)||n.variants.length>e.boardVariantsMax)return Be(`${n.key}: at most ${e.boardVariantsMax} variants.`);let o=1;for(let l of n.variants){let c=$v(l,e,n.key);if(!c.ok)return c;if(A.some(h=>h.key===c.variant.key))return Be(`${n.key}: variant ${c.variant.key} is declared twice.`);A.push(c.variant),o*=c.variant.values.length+1}if(o>e.boardVariantCombosMax)return Be(`${n.key}: its variants make ${o} combinations, more than ${e.boardVariantCombosMax}.`)}return{ok:!0,shape:Object.freeze({key:n.key,label:n.label?.trim()??null,order:n.order,min:Bn(n.min)?n.min:null,max:Bn(n.max)?n.max:null,scoreLabel:n.scoreLabel?.trim()??null,format:n.format??"number",keep:s,runsPerPlayer:s==="runs"?n.runsPerPlayer:1,columns:Object.freeze(a),variants:Object.freeze(A),...r?{from:n.from,scoreAgg:n.scoreAgg}:{}})}}var hf=n=>n==null||Bn(n)&&(n===0||Math.abs(n)>=1e-300&&Math.abs(n)<=1e300);function _f(n,e){return hf(n.min)?hf(n.max)?Bn(n.min)&&Bn(n.max)&&n.min>n.max?`${e}: min is greater than max.`:null:`${e}: max must be a number between -1e300 and 1e300.`:`${e}: min must be a number between -1e300 and 1e300.`}function Wv(n,e,t,i=!1){if(!Ki(n))return Be(`${t}: a column must be an object.`);let s=["key","label","format","order","sortable","min","max","decimals",...i?["agg","of","where","scale","requires"]:[]];for(let o of Object.keys(n))if(!s.includes(o))return Be(`${t}: unknown column field ${o.slice(0,32)}${i?"":" (agg, of and where belong to career boards)"}.`);if(typeof n.key!="string"||!Wa.test(n.key)||n.key.length>e.boardColumnKeyCharsMax)return Be(`${t}: use a lowercase column key.`);if(Hv.has(n.key))return Be(`${t}: ${n.key} is reserved; pick another column key.`);if(!Xa(n.label,e.boardColumnLabelCharsMax))return Be(`${t}.${n.key}: label is empty or too long.`);if(n.format!==void 0&&!Va.includes(n.format))return Be(`${t}.${n.key}: format must be one of ${Va.join(", ")}.`);if(n.order!==void 0&&n.order!=="asc"&&n.order!=="desc")return Be(`${t}.${n.key}: order must be asc or desc.`);if(n.sortable!==void 0&&typeof n.sortable!="boolean")return Be(`${t}.${n.key}: sortable must be true or false.`);let r=_f(n,`${t}.${n.key}`);if(r)return Be(r);let a={key:n.key,label:n.label.trim(),format:n.format??"number",order:n.order??"desc",sortable:n.sortable??!0,min:Bn(n.min)?n.min:null,max:Bn(n.max)?n.max:null};if(n.decimals!==void 0&&(!Number.isSafeInteger(n.decimals)||n.decimals<0||n.decimals>4))return Be(`${t}.${n.key}: decimals is a whole number from 0 to 4.`);if(n.decimals!==void 0&&(a.decimals=n.decimals),!i)return{ok:!0,column:Object.freeze(a)};a.decimals===void 0&&(n.agg==="avg"||n.agg==="ratio")&&(a.decimals=1);let A=Xv(n,`${t}.${n.key}`);return A.ok?n.min!==void 0||n.max!==void 0?Be(`${t}.${n.key}: a career column has no bounds; the runs it counts were held to the source board's.`):{ok:!0,column:Object.freeze({...a,...A.agg})}:A}function Xv(n,e){if(!lf.includes(n.agg))return Be(`${e}: agg must be one of ${lf.join(", ")}.`);let t=s=>s===Ga||typeof s=="string"&&Wa.test(s)&&s.length<=32;if(n.agg==="ratio"){if(!Array.isArray(n.of)||n.of.length!==2||!n.of.every(t)||n.of[0]===n.of[1])return Be(`${e}: a ratio's of is two column keys, [numerator, denominator].`);if(n.where!==void 0)return Be(`${e}: a ratio has no where.`);if(n.scale!==void 0&&(!Bn(n.scale)||n.scale<=0||n.scale>1e6))return Be(`${e}: scale is a positive number, such as 100 for a percentage.`);let s=null;if(n.requires!==void 0){if(!Ki(n.requires)||Object.keys(n.requires).some(r=>r!=="column"&&r!=="atLeast")||!t(n.requires.column)||!Bn(n.requires.atLeast)||n.requires.atLeast<0)return Be(`${e}: requires is { column, atLeast }, such as { "column": "matches", "atLeast": 5 }.`);s={column:n.requires.column,atLeast:n.requires.atLeast}}return{ok:!0,agg:{agg:"ratio",of:[...n.of],scale:n.scale??1,requires:s}}}if(n.scale!==void 0||n.requires!==void 0)return Be(`${e}: scale and requires belong to a ratio.`);if(n.agg==="count"?n.of!==void 0&&!t(n.of):!t(n.of))return Be(`${e}: of names what is aggregated, score or a column of the source board${n.agg==="count"?" (a count may leave it out)":""}.`);let i=null;if(n.where!==void 0){if(!Ki(n.where)||Object.keys(n.where).some(s=>!["of","op","value"].includes(s))||!t(n.where.of)||!cf.includes(n.where.op)||!Bn(n.where.value))return Be(`${e}: where is { of, op, value }, op one of ${cf.join(", ")}, such as { "of": "placement", "op": "eq", "value": 1 }.`);i={of:n.where.of,op:n.where.op,value:n.where.value}}return{ok:!0,agg:{agg:n.agg,of:n.of??null,where:i}}}function qv(n){for(let e of n.filter(t=>t.keep==="career")){let t=n.find(s=>s.key===e.from);if(!t)return`${e.key}: it is fed from ${e.from}, which this game does not declare.`;if(t.keep==="career")return`${e.key}: a career board is fed by a board of runs or bests, not by ${e.from}, another career board.`;let i=new Set([Ga,...t.columns.map(s=>s.key)]);for(let s of e.columns){let r=(s.agg==="ratio"?[]:[s.of,s.where?.of].filter(Boolean)).find(a=>!i.has(a));if(r)return`${e.key}.${s.key}: ${r} is not ${e.from}'s score or one of its columns.`}for(let s of e.variants){let r=t.variants.find(a=>a.key===s.key);if(!r||s.values.some(a=>!r.values.some(A=>A.key===a.key)))return`${e.key}: variant ${s.key} must be one of ${e.from}'s, with values it has.`}}return null}function $v(n,e,t){if(!Ki(n))return Be(`${t}: a variant must be an object.`);for(let s of Object.keys(n))if(!["key","label","values"].includes(s))return Be(`${t}: unknown variant field ${s.slice(0,32)}.`);if(typeof n.key!="string"||!Wa.test(n.key)||n.key.length>e.boardColumnKeyCharsMax)return Be(`${t}: use a lowercase variant key.`);if(!Xa(n.label,e.boardColumnLabelCharsMax))return Be(`${t}.${n.key}: label is empty or too long.`);if(!Array.isArray(n.values)||n.values.length<1||n.values.length>e.boardVariantValuesMax)return Be(`${t}.${n.key}: declare from 1 to ${e.boardVariantValuesMax} values.`);let i=[];for(let s of n.values){if(!Ki(s)||Object.keys(s).some(r=>r!=="key"&&r!=="label")||typeof s.key!="string"||!Vv.test(s.key)||s.key.length>e.boardColumnKeyCharsMax||s.key==="all"||!Xa(s.label,e.boardColumnLabelCharsMax))return Be(`${t}.${n.key}: each value needs a lowercase key (not "all") and a label.`);if(i.some(r=>r.key===s.key))return Be(`${t}.${n.key}: value ${s.key} is declared twice.`);i.push(Object.freeze({key:s.key,label:s.label.trim()}))}return{ok:!0,variant:Object.freeze({key:n.key,label:n.label.trim(),values:Object.freeze(i)})}}function uf(n,e){if(n==null)return{ok:!0,tags:{}};if(!Ki(n))return Be("tags must be an object");let t={};for(let[i,s]of Object.entries(n)){let r=e.find(a=>a.key===i);if(!r)return Be(`tags.${i.slice(0,32)} is not a variant of this board`);if(typeof s!="string"||!r.values.some(a=>a.key===s))return Be(`tags.${i} must be one of ${r.values.map(a=>a.key).join(", ")}`);t[i]=s}return{ok:!0,tags:t}}function Yv(n,e,t){if(n==null)return{ok:!0,stats:{},ignored:[],state:"ok"};if(!Ki(n))return Be("stats must be an object");let i={},s=[],r="ok";for(let[a,A]of Object.entries(n)){let o=e.find(c=>c.key===a);if(!o){s.length<8&&s.push(`stats.${a.slice(0,24)}`);continue}if(!jv(A))return Be(`stats.${a} must be a finite number from -1e15 to 1e15, and 0 or at least 1e-6 from it`);let l=Zv(A,o.min,o.max,t.clampTolerance);i[a]=l.stored,r=bf(r,l.state)}return new TextEncoder().encode(JSON.stringify(i)).byteLength>t.statsBytesMax?Be(`stats is larger than ${t.statsBytesMax} bytes`):{ok:!0,stats:i,ignored:s,state:r}}var jv=n=>Bn(n)&&Math.abs(n)<=1e15&&(n===0||Math.abs(n)>=1e-6);function Zv(n,e,t,i){return Bn(n)?t!==null&&n>t?{state:n>t*i?"rejected":"clamped",stored:t}:e!==null&&n<e?{state:n*i<e?"rejected":"clamped",stored:e}:{state:"ok",stored:n}:{state:"rejected",stored:0}}var df={ok:0,clamped:1,rejected:2};function bf(n,e){return df[e]>df[n]?e:n}function Jv(n,e){if(n==null||n===""||n===Ga)return{key:Ga,order:e.order};let t=e.columns.find(i=>i.key===n&&i.sortable);return t?{key:t.key,order:t.order}:null}function ff(n){return Object.keys(n??{}).sort().map(e=>`${e}:${n[e]}`).join(",")}var Ue=(n,e)=>({ok:!1,error:n,reason:e}),Jt=n=>!!(n&&typeof n=="object"&&!Array.isArray(n)),wr=n=>typeof n=="number"&&Number.isFinite(n);function ka(n,e){return n==null?Object.freeze({}):!Jt(n)||!Object.values(n).every(e)?null:Object.freeze({...n})}var mn=n=>typeof n=="string",pf=/^[a-z][a-z0-9_]*$/,Kv=/^[a-z0-9][a-z0-9_-]*$/,Qv=({key:n,order:e,min:t,max:i,runsPerPlayer:s,columns:r,...a})=>Object.freeze({...a,columns:Object.freeze(r.map(({min:A,max:o,...l})=>Object.freeze(l)))}),e_=class{constructor(n,e,t=()=>{}){_e(this,"context");_e(this,"initialize");_e(this,"note");_e(this,"generation",0);_e(this,"cancellation","session_changed");_e(this,"suppliedManifest");_e(this,"rawManifest",null);_e(this,"manifest",null);_e(this,"requests",new Set);this.context=n,this.initialize=e,this.note=t}isHostedOrigin(n=this.context().win?.location.hostname){let e=new URL("https://api.opengame.gg").hostname.replace(/^api\./,"");return n===e||!!n?.endsWith(`.${e}`)}configure(n){this.suppliedManifest=n}cancel(n){this.generation++,this.cancellation=n;for(let e of this.requests)e.abort(n)}board(n){return Object.freeze({submit:(e,t)=>this.submit(n,{value:e,meta:t}),submitRun:e=>Jt(e)?this.submit(n,e):Promise.resolve(Ue("invalid_score","Pass a run object with a finite value.")),top:e=>this.read(n,"top",e),me:async e=>{let t=await this.read(n,"me",e);return t.ok?{ok:!0,value:t.value.entries[0]??null}:t},around:e=>this.read(n,"around",e)})}async stats(){this.note("player_stats"),await this.initialize();let n=this.context(),e=this.generation;if(n.disposed||!n.win||!n.enabled)return Ue("unavailable",n.disposed?"disposed":"leaderboards_unavailable");if(!n.local&&!n.token)return Ue("unavailable","session_unavailable");let t=(A,o,l,c)=>Object.freeze({board:A,label:typeof o=="string"?o:null,keep:l==="runs"||l==="career"?l:"best",entry:c}),i=A=>A&&Object.freeze({score:A.score,stats:A.stats,tags:A.tags,meta:A.meta,createdAt:A.createdAt,imported:A.imported});if(n.local){let A=await this.definitions();if(!A.ok)return A;try{let o=[...A.value].sort((l,c)=>l.key<c.key?-1:1).map(l=>{let c=l.keep==="career"?null:this.stored(l);return t(l.key,l.label,l.keep,i(c?.state==="ok"?c.entry:null))});return{ok:!0,value:Object.freeze({boards:Object.freeze(o),preview:!1,source:"game_reported"})}}catch{return Ue("unavailable","local_storage_unavailable")}}if(!this.host(n))return Ue("unavailable","unsupported_game_origin");let s=await this.json(new URL("/v1/player/stats","https://api.opengame.gg"),{headers:{Authorization:`Bearer ${n.token}`},cache:"no-store"},131072,e);if(!s.ok)return s;if(this.context().disposed||e!==this.generation||!this.context().enabled)return Ue("unavailable","session_changed");let r=s.value;if(!Jt(r)||r.source!=="game_reported"||!!r.preview!==n.preview||!Array.isArray(r.boards))return Ue("unavailable","invalid_response");let a=[];for(let A of r.boards){if(!Jt(A)||typeof A.board!="string")return Ue("unavailable","invalid_response");let o=A.entry===null?null:this.entry(Jt(A.entry)?{...A.entry,rank:1,player_name:null}:null);if(A.entry!==null&&!o)return Ue("unavailable","invalid_response");a.push(t(A.board,A.label,A.keep,i(o)))}return{ok:!0,value:Object.freeze({boards:Object.freeze(a),preview:n.preview,source:"game_reported"})}}validKey(n){return typeof n=="string"&&n.length<=48&&/^[a-z][a-z0-9_]*$/.test(n)}async state(n){if(!this.validKey(n))return Ue("invalid_board","Use a board key declared in opengame.json.");await this.initialize();let e=this.context();return e.disposed||!e.win||!e.enabled?Ue("unavailable",e.disposed?"disposed":"leaderboards_unavailable"):!e.local&&!e.token?Ue("unavailable","session_unavailable"):{ok:!0,value:{...e,generation:this.generation}}}host(n){let e=new URL("https://api.opengame.gg").hostname.replace(/^api\./,""),t=n.win.location.hostname;if(!t.endsWith(`.${e}`))return null;let i=t.slice(0,-(e.length+1));return/^[a-z0-9][a-z0-9-]*$/.test(i)?i:null}async json(n,e,t,i=this.generation){if(i!==this.generation||this.context().disposed)return Ue("unavailable",this.cancellation);let s=new AbortController;this.requests.add(s);let r=setTimeout(()=>s.abort("timeout"),5e3);try{let a=await fetch(n,{...e,credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",signal:s.signal});if(s.signal.aborted)throw new Error("cancelled");return a.ok?Number(a.headers.get("content-length"))>t||!a.body?(Ha(a),Ue("unavailable","invalid_response")):{ok:!0,value:await Th(a,t,s.signal)}:(Ha(a),a.status===404?Ue("board_unavailable","board_not_found"):a.status===401||a.status===403?Ue("unavailable","session_rejected"):a.status===429?Ue("rate_limited","Try again after the rate-limit window."):Ue(a.status>=500?"unavailable":"invalid_request",`http_${a.status}`))}catch(a){return Ue("unavailable",s.signal.aborted?String(s.signal.reason):a?.message==="response_too_large"?"response_too_large":"network_or_invalid_response")}finally{clearTimeout(r),this.requests.delete(s)}}manifestInput(){return this.rawManifest?this.rawManifest:(this.rawManifest=(async()=>{if(this.suppliedManifest!==void 0)return{ok:!0,value:this.suppliedManifest};let n=this.context().win;if(!n)return Ue("unavailable","local_manifest_unavailable");let e=await this.json(new URL("./opengame.json",n.location.href),{cache:"no-store"},65536);return e.ok?e:Ue("unavailable","local_manifest_unavailable")})(),this.rawManifest.then(n=>{n.ok||(this.rawManifest=null)}),this.rawManifest)}async definitions(){if(this.manifest)return this.manifest;this.manifest=(async()=>{let e=await this.manifestInput();if(!e.ok)return e;let t=e.value;if(!Jt(t)||t.leaderboards!==void 0&&!Array.isArray(t.leaderboards))return Ue("invalid_manifest","Invalid leaderboard declarations.");let i=t.leaderboards??[];if(i.length>25)return Ue("invalid_manifest","Too many leaderboard declarations.");let s=[];for(let a of i){let A=Gv(a,bv);if(!A.ok)return Ue("invalid_manifest",A.reason);if(s.some(o=>o.key===A.shape.key))return Ue("invalid_manifest",`${A.shape.key} is declared twice.`);s.push(A.shape)}let r=qv(s);return r?Ue("invalid_manifest",r):{ok:!0,value:s}})();let n=await this.manifest;return n.ok||(this.manifest=null),n}async localBoard(n){let e=await this.definitions();if(!e.ok)return e;let t=e.value.find(i=>i.key===n);return t?{ok:!0,value:t}:Ue("board_unavailable","Declare this board in opengame.json.")}storageKey(n){return`og:dev:leaderboard:v1:${new URL("./opengame.json",this.context().win.location.href).pathname}:${n}`}definition(n){let{label:e,scoreLabel:t,format:i,...s}=n;return JSON.stringify(s)}stored(n){let e=this.context().win.localStorage.getItem(this.storageKey(n.key));if(!e)return null;if(e.length>131072)throw new Error("invalid local score");let t=JSON.parse(e);if(!Jt(t)||typeof t.definition!="string")throw new Error("invalid local score");if(t.definition!==this.definition(n))return null;if(!Jt(t.entry)||t.state!=="ok"&&t.state!=="clamped"&&t.state!=="rejected")throw new Error("invalid local score");let i=this.entry(t.entry,!0);if(!i)throw new Error("invalid local score");return{entry:i,state:t.state}}entry(n,e=!1){if(!Jt(n)||!wr(n.score)||!Number.isSafeInteger(n.rank)||Number(n.rank)<1||!(n.player_name===null||typeof n.player_name=="string")||typeof n.created_at!="string"||!Number.isFinite(Date.parse(n.created_at)))return null;let t=Af(n.meta,rf),i=ka(n.stats,wr),s=ka(n.tags,mn);return!t.ok||!i||!s?null:Object.freeze({name:n.player_name,score:n.score,stats:i,tags:s,meta:t.meta,createdAt:n.created_at,rank:Number(n.rank),isMe:e||n.is_me===!0,imported:n.imported===!0})}shape(n){if(n==null)return null;if(!Jt(n)||!["best","runs","career"].includes(n.keep)||!Array.isArray(n.columns)||!Array.isArray(n.variants))return!1;let e=r=>typeof r=="string"?r:null,t=r=>Va.includes(r)?r:"number",i=n.columns.filter(Jt).filter(r=>mn(r.key)&&mn(r.label)).map(({agg:r,of:a,where:A,scale:o,requires:l,...c})=>Object.freeze({key:c.key,label:c.label,format:t(c.format),order:c.order==="asc"?"asc":"desc",sortable:c.sortable!==!1,...Number.isSafeInteger(c.decimals)&&c.decimals>=0&&c.decimals<=4?{decimals:c.decimals}:{},...mn(r)?{agg:r,of:mn(a)||Array.isArray(a)?a:null,...r==="ratio"?{scale:wr(o)?o:1,requires:Jt(l)?l:null}:{where:Jt(A)?A:null}}:{}})),s=n.variants.filter(Jt).filter(r=>mn(r.key)&&mn(r.label)&&Array.isArray(r.values)).map(r=>Object.freeze({key:r.key,label:r.label,values:Object.freeze(r.values.filter(Jt).filter(a=>mn(a.key)&&mn(a.label)).map(a=>Object.freeze({key:a.key,label:a.label})))}));return Object.freeze({label:e(n.label),scoreLabel:e(n.scoreLabel),format:t(n.format),keep:n.keep,...mn(n.from)?{from:n.from}:{},...mn(n.scoreAgg)?{scoreAgg:n.scoreAgg}:{},columns:Object.freeze(i),variants:Object.freeze(s)})}async read(n,e,t={}){this.note("score_read");let i=t.limit,s=t.offset??0,r=t.filter??{};if(i!==void 0&&(!Number.isSafeInteger(i)||i<1))return Ue("invalid_limit","Use a positive integer limit.");if(!Number.isSafeInteger(s)||s<0||s>1e4||s&&e!=="top")return Ue("invalid_query","offset is a whole number from 0 to 10000, on top() only.");if(t.sort!==void 0&&(typeof t.sort!="string"||!pf.test(t.sort)))return Ue("invalid_query","sort is score or a sortable column key.");if(!Jt(r)||Object.entries(r).some(([b,T])=>!pf.test(b)||typeof T!="string"||!Kv.test(T)))return Ue("invalid_query",'filter names a variant key and one of its value keys, such as { mode: "solo" }.');let a=t.sort??"score",A=ff(r),o=Math.min(i??50,100),l=await this.state(n);if(!l.ok)return l;let c=l.value;if(c.generation!==this.generation||this.context().disposed)return Ue("unavailable",this.cancellation);if(c.local){let b=await this.localBoard(n);if(!b.ok)return b;if(this.context().disposed||!this.context().local)return Ue("unavailable","session_changed");if(!Jv(a,b.value))return Ue("invalid_query",`${a} is not a sortable column of this board.`);let T=uf(r,b.value.variants);if(!T.ok)return Ue("invalid_query",T.reason);try{let w=this.stored(b.value),P=w?.state==="ok"&&Object.entries(r).every(([M,v])=>w.entry.tags[M]===v)?w.entry:null,L=s?null:P;return{ok:!0,value:{entries:L?[L]:[],order:b.value.order,preview:!1,source:"game_reported",total:P?1:0,offset:s,sort:a,filter:Object.freeze({...r}),shape:Qv(b.value)}}}catch{return Ue("unavailable","local_storage_unavailable")}}let h=this.host(c);if(!h)return Ue("unavailable","unsupported_game_origin");let u=new URL("/v1/scores","https://api.opengame.gg"),d=new URLSearchParams(c.preview?{board:n,view:e,limit:String(o)}:{board:n,host:h,view:e,limit:String(o)});s&&d.set("offset",String(s)),t.sort!==void 0&&d.set("sort",a),A&&d.set("filter",A),u.search=d.toString();let g=await this.json(u,{headers:{Authorization:`Bearer ${c.token}`},cache:e==="top"?"default":"no-store"},131072,c.generation);if(!g.ok)return g;if(this.context().disposed||c.generation!==this.generation||!this.context().enabled)return Ue("unavailable","session_changed");let m=g.value,p=e==="top"?o:e==="me"?1:21;if(!Jt(m)||m.board!==n||m.source!=="game_reported"||m.direction!=="asc"&&m.direction!=="desc"||!!m.preview!==c.preview||!Array.isArray(m.entries)||m.entries.length>p)return Ue("unavailable","invalid_response");let f=ka(m.filter,mn),x=this.shape(m.shape);if(!f||ff(f)!==A||(m.sort??"score")!==a||(m.offset??0)!==s||x===!1||!(m.total===void 0||m.total===null||Number.isSafeInteger(m.total)&&Number(m.total)>=0))return Ue("unavailable","invalid_response");let y=[];for(let b of m.entries){let T=this.entry(b);if(!T)return Ue("unavailable","invalid_response");y.push(T)}return e!=="top"&&y.length&&y.filter(b=>b.isMe).length!==1?Ue("unavailable","invalid_response"):{ok:!0,value:{entries:y,order:m.direction,preview:c.preview,source:"game_reported",total:typeof m.total=="number"?m.total:null,offset:s,sort:a,filter:f,shape:x}}}async submit(n,e){this.note("score_submit");let{value:t}=e;if(!wr(t))return Ue("invalid_score","Use a finite number.");let i=Af(e.meta,rf);if(!i.ok)return Ue("invalid_meta",i.reason);if(kv(i.meta.label,Mv))return Ue("invalid_meta","meta.label is reserved for imported scores");if(!ka(e.stats,wr))return Ue("invalid_run","stats maps column keys to finite numbers.");if(!ka(e.tags,mn))return Ue("invalid_run","tags maps variant keys to value keys.");let s=await this.state(n);if(!s.ok)return s;let r=s.value;if(r.generation!==this.generation||this.context().disposed)return Ue("unavailable",this.cancellation);if(r.local){let o=await this.localBoard(n);if(!o.ok)return o;if(o.value.from)return Ue("invalid_run",`${n} is a career board, fed by ${o.value.from}; submit runs there.`);let l=Yv(e.stats,o.value.columns,{clampTolerance:10,statsBytesMax:512});if(!l.ok)return Ue("invalid_run",l.reason);let c=uf(e.tags,o.value.variants);if(!c.ok)return Ue("invalid_run",c.reason);let h=()=>{if(this.context().disposed||!this.context().local)return Ue("unavailable","session_changed");let u=Ov(t,{plausible_min:o.value.min,plausible_max:o.value.max},10),d={stored:u.stored,state:bf(u.state,l.state)},g=this.stored(o.value),m=g&&(o.value.order==="asc"?d.stored<g.entry.score:d.stored>g.entry.score),p=!g||d.state!=="rejected"&&(g.state==="rejected"||d.state==="ok"&&g.state!=="ok"||d.state===g.state&&!!m);return p&&this.context().win.localStorage.setItem(this.storageKey(n),JSON.stringify({definition:this.definition(o.value),state:d.state,entry:{player_name:"dev",score:d.stored,stats:l.stats,tags:c.tags,meta:i.meta,created_at:new Date().toISOString(),rank:1}})),{ok:!0,value:{state:d.state,score:d.stored,best:p,preview:!1,ignored:Object.freeze(l.ignored)}}};try{let u=r.win.navigator?.locks;if(!u)return h();let d=new AbortController;this.requests.add(d);let g=setTimeout(()=>d.abort("timeout"),5e3);try{return await u.request(this.storageKey(n),{signal:d.signal},h)}finally{clearTimeout(g),this.requests.delete(d)}}catch{return Ue("unavailable","local_storage_unavailable")}}if(!this.host(r))return Ue("unavailable","unsupported_game_origin");let a=await this.json(new URL("/v1/scores","https://api.opengame.gg"),{method:"POST",cache:"no-store",headers:{Authorization:`Bearer ${r.token}`,"Content-Type":"application/json"},body:JSON.stringify({board:n,value:t,meta:i.meta,stats:e.stats,tags:e.tags})},131072,r.generation);if(!a.ok)return a;if(this.context().disposed||r.generation!==this.generation||!this.context().enabled)return Ue("unavailable","session_changed");let A=a.value;return!Jt(A)||A.ok!==!0||!wr(A.stored)||typeof A.best!="boolean"||A.state!=="ok"&&A.state!=="clamped"&&A.state!=="rejected"||!!A.preview!==r.preview?Ue("unavailable","invalid_response"):{ok:!0,value:{score:A.stored,state:A.state,best:A.best,preview:r.preview,ignored:Object.freeze(Array.isArray(A.ignored)?A.ignored.filter(mn):[])}}}},Mf=wv,t_=new Set(["identity","leaderboards","analytics","external-links","avatar"]),mf=Object.freeze({id:null,handle:null,ogNumber:null,signedIn:!1}),wh=n=>n==="localhost"||n==="127.0.0.1"||n==="[::1]",yh={guest:Object.freeze({id:"dev-guest",handle:null,ogNumber:null,signedIn:!1}),"signed-in":Object.freeze({id:"dev-account",handle:"dev",ogNumber:1,signedIn:!0,avatar:Object.freeze({seed:1,palette:"sky",look:"circle.classic.white",character:"c4.classic.regular.hoodie.jeans.cape-watch.retro.avatar.avatar.avatar.avatar"})}),"no-handle":Object.freeze({id:"dev-account",handle:null,ogNumber:null,signedIn:!0})};function n_(){let n=crypto.getRandomValues(new Uint8Array(10)),e=Array.from(n,i=>i.toString(16).padStart(2,"0")).join(""),t=Date.now().toString(16).padStart(12,"0");return`${t.slice(0,8)}-${t.slice(8)}-7${e.slice(0,3)}-${(8+(n[9]&3)).toString(16)}${e.slice(3,6)}-${e.slice(6,18)}`}var i_=14;function vh(n,e){if(Mf.includes(n))return!0;try{let t=new URL(n),i=new URL(e);return(t.protocol==="http:"||t.protocol==="https:")&&wh(t.hostname)&&(i.protocol==="http:"||i.protocol==="https:")&&wh(i.hostname)&&t.origin===n}catch{return!1}}function za(n,e){for(let t of n)try{t(e)}catch{}}function gl(n,e,t){n.add(e);try{e(t)}catch{}return()=>{n.delete(e)}}var s_=new Set(["paper","ink","sky","meadow","coral","iris","honey","tide"]);function r_(n,e){if(!n||typeof n!="object"||Array.isArray(n))return null;let t=n,i=Lv(t.look),s=i&&Uv(e),r={seed:Number(t.seed),palette:t.palette,...i?{look:i}:{}};return Object.keys(t).length!==Object.keys(r).length||!Number.isSafeInteger(t.seed)||r.seed<0||!s_.has(r.palette)?null:Object.freeze(s?{...r,character:s}:r)}function a_(n,e=!1){if(!n||typeof n!="object")return null;let t=n;if(typeof t.id!="string"||!t.id||typeof t.signedIn!="boolean"||!(t.handle===null||typeof t.handle=="string")||!(t.ogNumber===null||Number.isSafeInteger(t.ogNumber)&&Number(t.ogNumber)>0))return null;let i=e&&t.signedIn?r_(t.avatar,t.character):null;return Object.freeze({id:t.id,handle:t.handle,ogNumber:t.ogNumber,signedIn:t.signedIn,...i?{avatar:i}:{}})}var gf=!1;function A_(n,e){if(gf)return;try{let{protocol:i,hostname:s}=n.location;if(i!=="file:"&&!wh(s)||/jsdom|happy-?dom/i.test(n.navigator?.userAgent??""))return}catch{return}gf=!0;let t=e==="signed-in";globalThis.console?.info?.(`OpenGame SDK 0.5.1: local mock
Playing as ${t?"@dev, signed in":e==="guest"?"a guest":"an account with no handle yet"}. Add ?og-dev-player=${t?"guest":"signed-in"} to switch.
Scores stay in this browser.`)}var xf=class{constructor(){_e(this,"win");_e(this,"localMode",!1);_e(this,"sessionToken",null);_e(this,"account","");_e(this,"devPlayer","guest");_e(this,"parentListeners",new Set);_e(this,"boards",new e_(()=>({win:this.win,local:this.localMode,token:this.sessionToken,enabled:this.capabilities.includes("leaderboards"),preview:this.env.preview,disposed:this.disposed}),()=>this.init(),n=>this.feature(n)));_e(this,"parentOrigin",null);_e(this,"initialization",null);_e(this,"settle",null);_e(this,"extendedHandshake",!1);_e(this,"handshakeTimer");_e(this,"initRetry");_e(this,"readyRetry");_e(this,"readyDeadline");_e(this,"batchTimer");_e(this,"readySent",!1);_e(this,"readyReported",!1);_e(this,"readyElapsed",0);_e(this,"inputReported",!1);_e(this,"attentionReported",!1);_e(this,"health");_e(this,"bootedAt",Date.now());_e(this,"sessionGeneration",0);_e(this,"startupOpen",!0);_e(this,"disposed",!1);_e(this,"hostPaused",!1);_e(this,"held",!1);_e(this,"playWaiters",new Set);_e(this,"paused",!1);_e(this,"muted",!1);_e(this,"full",!1);_e(this,"playerValue",mf);_e(this,"environment",Object.freeze({embedded:!1,connected:!1,preview:!1,sdkVersion:"0.5.1",capabilities:Object.freeze([])}));_e(this,"playerListeners",new Set);_e(this,"muteListeners",new Set);_e(this,"pauseListeners",new Set);_e(this,"fullscreenListeners",new Set);_e(this,"cancelLink",null);_e(this,"achievements",new Tv(()=>({token:this.sessionToken,preview:this.env.preview,disposed:this.disposed,generation:this.sessionGeneration}),n=>this.feature(n)));_e(this,"events",[]);_e(this,"flushing",!1);_e(this,"eventsRecorded",0);_e(this,"eventTimes",[]);_e(this,"player",(()=>{let n=this;return{get id(){return n.playerValue.id},get handle(){return n.playerValue.handle},get ogNumber(){return n.playerValue.ogNumber},get signedIn(){return n.playerValue.signedIn},get avatar(){return n.feature("avatar"),n.playerValue.avatar??null},onChange:e=>gl(this.playerListeners,e,this.playerValue),stats:()=>this.boards.stats(),requestSignIn:()=>(this.feature("sign_in"),this.capabilities.includes("identity")?this.localMode?(this.playerValue.signedIn||this.setLocalPlayer("signed-in"),{ok:!0,value:void 0}):this.send({type:"sign-in"}):{ok:!1,error:"unavailable"})}})());_e(this,"audio",(()=>{let n=this;return{get muted(){return n.muted},onHostMute:e=>(this.feature("mute"),gl(this.muteListeners,e,this.muted))}})());_e(this,"fullscreen",(()=>{let n=this;return{get active(){return n.full},request:()=>(this.feature("fullscreen"),this.send({type:"fullscreen"})),onChange:e=>gl(this.fullscreenListeners,e,this.full)}})());_e(this,"invite",(()=>{let n=this;return{get code(){return n.feature("invite"),n.joinCode},link:e=>(n.feature("invite"),Iv(n.localMode?n.localInvitePage():n.invitePage,e))}})());_e(this,"invitePage",null);_e(this,"joinCode",null);_e(this,"receive",n=>{let e=this.win;if(!e||n.source!==e.parent||!vh(n.origin,e.location.origin)||this.parentOrigin&&n.origin!==this.parentOrigin)return;let t=n.data;if(!(!t||typeof t!="object"||t.og!==1)){for(let i of this.parentListeners)try{i(t)}catch{}if(t.type==="session-pending")(this.settle||!this.initialization)&&!this.extendedHandshake&&(this.extendedHandshake=!0,this.parentOrigin=n.origin,clearInterval(this.initRetry),clearTimeout(this.handshakeTimer),this.handshakeTimer=setTimeout(()=>this.finish(),10500));else if(t.type==="session-request")this.send({type:"ready",phase:"init",sdk:"0.5.1",isolated:e.crossOriginIsolated===!0});else if(t.type==="ready-ack"&&t.phase==="playable")clearInterval(this.readyRetry),clearTimeout(this.readyDeadline);else if(t.type==="session"){if(!(typeof t.token=="string"||t.token===null))return;let i=this.environment.preview||t.preview===!0,s=(Array.isArray(t.capabilities)?[...new Set(t.capabilities.filter(h=>t_.has(h)))]:["leaderboards","analytics"]).filter(h=>!(i&&(h==="identity"||h==="avatar"))),r=a_(t.player,s.includes("avatar"))??mf;r.avatar||(s=s.filter(h=>h!=="avatar"));let a=r.id!==null?JSON.stringify(["player",r.id,r.signedIn,t.token!==null,i]):JSON.stringify(["token",t.token,i]);s.includes("external-links")||this.cancelLink?.("unavailable"),(this.localMode||a!==this.account)&&(this.cancelLink?.("session_changed"),this.finishPlayWaiters({ok:!1,error:"session_changed"}),this.boards.cancel("session_changed"));let A=this.sessionToken!==t.token,o=this.account!==a,l=s.includes("analytics")!==this.capabilities.includes("analytics");if((A||o||i!==this.env.preview||l)&&this.sessionGeneration++,o&&(this.attentionReported=!1,this.inputReported=!1),this.account=a,this.sessionToken=t.token,!s.includes("analytics"))this.events=this.events.filter(h=>h.token!==null),this.startupOpen=!1;else if(t.token&&this.startupOpen)for(let h of this.events)h.token===null&&(h.token=t.token);t.token&&(this.startupOpen=!1),(A||o||l)&&this.health?.reset(),this.localMode=!1,this.held=t.held===!0,this.held||this.finishPlayWaiters({ok:!0,value:void 0}),this.parentOrigin=n.origin;let c=null;try{c=new URL(t.page)}catch{}this.invitePage=c?.origin===n.origin&&/^\/g\/[^/]+$/.test(c.pathname)?c.href:null,this.joinCode=Mh(t.join),s.includes("leaderboards")||this.boards.cancel("leaderboards_unavailable"),this.environment=Object.freeze({...this.environment,connected:!0,preview:i,capabilities:Object.freeze(s)}),JSON.stringify(r)!==JSON.stringify(this.playerValue)&&(this.playerValue=r,za(this.playerListeners,r)),this.finish(),this.reportReady()}else t.type==="mute"&&typeof t.muted=="boolean"&&this.muted!==t.muted?(this.muted=t.muted,za(this.muteListeners,this.muted)):t.type==="activity"&&typeof t.active=="boolean"?(this.hostPaused=!t.active,this.visibility()):t.type==="fullscreen"&&typeof t.active=="boolean"&&this.full!==t.active?(this.full=t.active,za(this.fullscreenListeners,this.full)):t.type==="play"&&(this.held=!1,this.finishPlayWaiters({ok:!0,value:void 0}),this.hostPaused=!1,this.visibility())}});_e(this,"reportReady",()=>{this.readySent&&!this.readyReported&&(this.localMode||this.sessionToken)&&this.capabilities.includes("analytics")&&this.track("sdk_ready",{duration_ms:this.readyElapsed}).ok&&(this.readyReported=!0),this.reportAttention(),this.features(),this.health?.resume()});_e(this,"hushed",!1);_e(this,"used",new Set);_e(this,"noted",new Set);_e(this,"reportAttention",()=>!this.readySent||!this.sessionToken||this.paused||this.held||!this.capabilities.includes("analytics")?!1:(!this.attentionReported&&this.track("attention_coverage",{result:"sdk_v1"}).ok&&(this.attentionReported=!0),this.attentionReported));_e(this,"firstInput",n=>{!n.isTrusted||this.disposed||this.reportAttention()&&!this.inputReported&&this.track("first_input",{duration_ms:Date.now()-this.bootedAt}).ok&&(this.inputReported=!0)});_e(this,"visibility",()=>{let n=this.hostPaused||this.win?.document.visibilityState==="hidden";n!==this.paused&&(this.paused=n,za(this.pauseListeners,n)),this.reportAttention(),this.health?.resume()});_e(this,"flush",()=>{if(!this.events.length||this.flushing)return;if(this.localMode){let s=this.events.splice(0);typeof globalThis.console?.debug=="function"&&globalThis.console.debug("[opengame] events",s);return}let n=this.events[0]?.token;if(!n)return;let e=[];for(let{token:s,...r}of this.events){if(s!==n||e.length>=200||new TextEncoder().encode(JSON.stringify({events:[...e,r]})).byteLength>65536)break;e.push(r)}if(!e.length)return;let t=new Set(e.map(s=>s.eventId)),i=s=>{this.disposed||(this.events=this.events.filter(r=>r.token!==n||!s.has(r.eventId)))};this.flushing=!0,(async()=>{try{let s=AbortSignal.timeout(1e4),r=await fetch(new URL("/v1/events","https://api.opengame.gg"),{method:"POST",credentials:"omit",cache:"no-store",redirect:"error",referrerPolicy:"no-referrer",keepalive:!0,signal:s,headers:{Authorization:`Bearer ${n}`,"Content-Type":"application/json"},body:JSON.stringify({events:e})});if(!r.ok){[400,401,403,404,410,413,422].includes(r.status)&&i(t),Ha(r);return}if(r.status===202){Ha(r);return}let a=await Th(r,65536,s);if(!a||typeof a!="object"||Array.isArray(a)||a.queued===!0)return;let{accepted:A,refused:o=0,limited:l=0,acceptedIds:c}=a;if(![A,o,l].every(u=>typeof u=="number"&&Number.isSafeInteger(u)&&u>=0&&u<=e.length)||A+o+l>e.length||o>0&&a.limited===void 0||c!==void 0&&(!Array.isArray(c)||c.length!==A||new Set(c).size!==c.length||!c.every(u=>typeof u=="string"&&t.has(u))))return;let h=A+o===e.length&&l===0;(h||c!==void 0)&&i(h?t:new Set(c))}catch{}finally{this.flushing=!1}})()})}onParentMessage(n){return this.parentListeners.add(n),()=>{this.parentListeners.delete(n)}}postToParent(n){return this.send(n)}get env(){return this.environment}get capabilities(){return this.environment.capabilities}onPause(n){return this.feature("pause"),gl(this.pauseListeners,n,this.paused)}openLink(n){if(this.feature("open_link"),this.disposed)return Promise.resolve({ok:!1,error:"disposed"});if(!this.capabilities.includes("external-links")||!this.parentOrigin)return Promise.resolve({ok:!1,error:"unavailable"});let e=Rv(n,2048,[this.parentOrigin,this.win?.location.origin??""]);return e?this.win?.navigator.userActivation?.isActive?this.cancelLink?Promise.resolve({ok:!1,error:"busy"}):new Promise(t=>{let{port1:i,port2:s}=new MessageChannel,r=!1,a=l=>{r||(r=!0,clearTimeout(A),i.close(),s.close(),this.cancelLink=null,t(l))},A=setTimeout(()=>a({ok:!1,error:"timeout"}),30500);this.cancelLink=l=>a({ok:!1,error:l}),i.onmessage=l=>{let c=l.data;!c||c.og!==1||c.type!=="open-link"||typeof c.ok!="boolean"||a(c.ok?{ok:!0,value:void 0}:{ok:!1,error:typeof c.error=="string"?c.error:"cancelled"})},i.onmessageerror=()=>a({ok:!1,error:"invalid_response"});let o=this.send({type:"open-link",url:e},[s]);o.ok||a(o)}):Promise.resolve({ok:!1,error:"gesture_required"}):Promise.resolve({ok:!1,error:"invalid_request"})}waitForPlay(n){return this.disposed?Promise.resolve({ok:!1,error:"disposed"}):this.held?new Promise(e=>{let t=s=>{this.playWaiters.delete(t),n?.removeEventListener("abort",i),e(s)},i=()=>t({ok:!1,error:"cancelled"});this.playWaiters.add(t),n?.aborted?i():n?.addEventListener("abort",i,{once:!0})}):Promise.resolve({ok:!0,value:void 0})}finishPlayWaiters(n){for(let e of this.playWaiters)e(n)}leaderboard(n){return this.boards.board(n)}connect(){let n=typeof window>"u"?void 0:window;this.win||this.disposed||!n||n.parent===n||!this.boards.isHostedOrigin(n.location.hostname)||(this.attach(n),this.handshake())}attach(n){let e=!!(n&&n.parent!==n);this.win=n,this.environment=Object.freeze({...this.environment,embedded:e,preview:!!(n&&/^p-[a-z2-7]{52}\./.test(n.location.hostname))}),e&&n.addEventListener("message",this.receive)}handshake(){clearTimeout(this.handshakeTimer),clearInterval(this.initRetry),this.handshakeTimer=setTimeout(()=>this.finish(),4e3);let n=()=>this.send({type:"ready",phase:"init",sdk:"0.5.1",isolated:this.win?.crossOriginIsolated===!0});this.initRetry=setInterval(n,500),n()}init(n={}){if(this.initialization)return this.initialization;if(this.disposed)return Promise.resolve(this.environment);this.boards.configure(n.manifest),n.dev?.player&&Object.hasOwn(yh,n.dev.player)&&(this.devPlayer=n.dev.player),this.win||this.attach(typeof window>"u"?void 0:window);let e=this.win,t=this.environment.embedded;return this.initialization=new Promise(i=>{this.settle=i}),e?.document.addEventListener("visibilitychange",this.visibility),e?.addEventListener("pointerdown",this.firstInput,!0),e?.addEventListener("keydown",this.firstInput,!0),e&&(this.health=Ev(e,Sv,()=>this.readySent&&(this.localMode||!!this.sessionToken)&&this.capabilities.includes("analytics")&&!this.paused&&!this.held,(i,s)=>this.track(i,s).ok)),this.visibility(),!e||!t?(this.finish(),this.initialization):(e.addEventListener("pagehide",this.flush),this.batchTimer??(this.batchTimer=setInterval(this.flush,1e4)),this.environment.connected?this.finish():this.extendedHandshake?(clearTimeout(this.handshakeTimer),this.handshakeTimer=setTimeout(()=>this.finish(),10500)):this.initRetry===void 0&&this.handshake(),this.initialization)}ready(){if(this.readySent||this.disposed||(this.init(),this.readySent=!0,this.readyElapsed=Date.now()-this.bootedAt,this.reportReady(),!this.win))return;if(this.win.parent===this.win){try{this.win.postMessage({og:1,type:"ready",phase:"playable",sdk:"0.5.1",isolated:this.win.crossOriginIsolated===!0},this.win.location.origin)}catch{}return}let n=()=>this.send({type:"ready",phase:"playable",sdk:"0.5.1",isolated:this.win?.crossOriginIsolated===!0});this.readyRetry=setInterval(n,500),this.readyDeadline=setTimeout(()=>clearInterval(this.readyRetry),4e3),n()}finish(){if(!this.disposed&&this.win&&!this.environment.connected&&!this.boards.isHostedOrigin()&&this.win.__OG_DEV__===1){this.localMode=!0;let n=null;try{n=new URL(this.win.location.href)}catch{}let e=n?.searchParams.get("og-dev-player");e&&Object.hasOwn(yh,e)&&(this.devPlayer=e),this.joinCode=Mh(n?.searchParams.get("join")),this.invitePage=n?.href??null,this.setLocalPlayer(this.devPlayer),A_(this.win,this.devPlayer)}clearTimeout(this.handshakeTimer),clearInterval(this.initRetry),this.initRetry=void 0,this.settle?.(this.environment),this.settle=null}localInvitePage(){if(!this.invitePage)return null;let n=new URL(this.invitePage);return n.searchParams.set("og-dev-player",this.devPlayer==="guest"?"signed-in":"guest"),n.href}setLocalPlayer(n){let e=yh[n];this.playerValue!==e&&(this.environment=Object.freeze({...this.environment,capabilities:Object.freeze(["identity","leaderboards","analytics"].concat(e.avatar?"avatar":[]))}),this.devPlayer=n,this.playerValue=e,this.account=`local:${e.id}:${e.signedIn}`,za(this.playerListeners,e))}send(n,e){let t=this.win;if(!t||t.parent===t||this.disposed)return{ok:!1,error:"unavailable"};if(e){if(!this.parentOrigin)return{ok:!1,error:"unavailable"};try{t.parent.postMessage({...n,og:1},this.parentOrigin,e)}catch{return{ok:!1,error:"unavailable"}}return{ok:!0,value:void 0}}let i=this.parentOrigin?[this.parentOrigin]:[...Mf,...vv.filter(s=>vh(s,t.location.origin))];try{let s=new URL(t.document.referrer||t.location.ancestorOrigins?.[0]||"").origin;!this.parentOrigin&&vh(s,t.location.origin)&&(i=[s])}catch{}for(let s of i)try{t.parent.postMessage({...n,og:1},s)}catch{}return{ok:!0,value:void 0}}feature(n){!this.hushed&&(this.used.has(n)||this.used.size<i_)&&(this.used.add(n),this.features())}hush(n){this.hushed=!0;try{n()}finally{this.hushed=!1}}features(){if(!this.localMode){if(this.sessionToken&&!this.capabilities.includes("analytics"))this.used.clear();else if(this.sessionToken&&this.readySent)for(let n of this.used)!this.noted.has(n)&&this.record("sdk_feature",{feature:n},!0).ok&&this.noted.add(n)}}track(n,e={}){return n==="sdk_feature"?{ok:!1,error:"invalid_event"}:this.record(n,e,!1)}record(n,e,t){let i=this.startupOpen&&this.initialization&&!this.sessionToken;if(this.disposed||!this.initialization||!this.localMode&&!i&&(!this.sessionToken||!this.capabilities.includes("analytics")))return{ok:!1,error:"unavailable"};if(typeof n!="string"||!/^[a-z][a-z0-9_]*$/.test(n)||n.length>48)return{ok:!1,error:"invalid_event"};let s=vf(e,_v);if(n==="attention_coverage"){if(s.result!=="sdk_v1")return{ok:!1,error:"invalid_event"};s={result:"sdk_v1"}}if(n==="sdk_feature"?s={feature:String(e.feature)}:n==="sdk_ready"?s.sdk_version="0.5.1":/^(runtime_|first_input|attention_)/.test(n)||this.feature("track"),n==="runtime_performance"&&(typeof s.fps!="number"||typeof s.sample_rate!="number"))return{ok:!1,error:"invalid_event"};if(new TextEncoder().encode(JSON.stringify({name:n,props:s})).byteLength>1024)return{ok:!1,error:"invalid_event"};let r=Date.now();this.eventTimes=this.eventTimes.filter(h=>h>r-6e4);let a=!(t&&n==="sdk_feature");if(a&&(this.eventTimes.length>=600||this.eventsRecorded>=5e3))return{ok:!1,error:"rate_limited"};let A;try{A=n_()}catch{return{ok:!1,error:"unavailable"}}let o={name:n,props:s,token:this.sessionToken,eventId:A,occurredAt:new Date(r).toISOString()},{token:l,...c}=o;return new TextEncoder().encode(JSON.stringify({events:[c]})).byteLength>65536?{ok:!1,error:"invalid_event"}:(a&&(this.eventTimes.push(r),this.eventsRecorded++),this.events.push(o),this.batchTimer||(this.batchTimer=setInterval(this.flush,1e4)),{ok:!0,value:void 0})}dispose(){this.disposed||(this.cancelLink?.("disposed"),this.finishPlayWaiters({ok:!1,error:"disposed"}),this.flush(),this.events=[],this.disposed=!0,this.sessionGeneration++,this.sessionToken=null,this.boards.cancel("disposed"),this.finish(),clearInterval(this.batchTimer),clearInterval(this.readyRetry),clearTimeout(this.readyDeadline),this.win?.removeEventListener("message",this.receive),this.win?.removeEventListener("pagehide",this.flush),this.win?.removeEventListener("pointerdown",this.firstInput,!0),this.win?.removeEventListener("keydown",this.firstInput,!0),this.health?.stop(),this.win?.document.removeEventListener("visibilitychange",this.visibility),this.playerListeners.clear(),this.muteListeners.clear(),this.pauseListeners.clear(),this.fullscreenListeners.clear(),this.parentListeners.clear())}},Ps=Cv("core"),Sh=Ps&&Object.hasOwn(Ps,"og")&&Object.hasOwn(Ps,"OpenGameClient")&&typeof Ps.OpenGameClient=="function"&&Ps.og instanceof Ps.OpenGameClient?Ps:Pv("core",{OpenGameClient:xf,og:new xf},!0);if(!("invite"in Sh.og))try{Object.defineProperty(Sh.og,"invite",{value:Object.freeze({code:null,link:()=>null})})}catch{}var{OpenGameClient:kM,og:ci}=Sh;var wf={title:"Postcard Planet",tagline:"A cozy travel journal on a toy globe.",description:"Spin a toy globe and fly to 43 famous landmarks, each a little island to walk around. Bring every landmark to life: ring the bell, raise the bridge, light the tower. Befriend a local animal, find hidden keepsakes, read the sign for a fact and a passport stamp, and rank up from Bronze to Diamond. Relaxing music for every continent, a Daily Mystery Destination, and a photo mode that makes postcards. No timer, no way to fail.",genre:"auto",kind:"game",controls:["keyboard","mouse","gamepad"],players:"single",build:{command:"npm run build",output:"dist"},leaderboards:[{key:"mystery_best",order:"desc",label:"Best daily mystery score",min:0,max:6e3}],achievements:[{id:"first_stamp",title:"First stamp",description:"Read a landmark's sign and get your first passport stamp."},{id:"rank_bronze",title:"Bronze traveller",description:"Collect 5 stamps."},{id:"rank_silver",title:"Silver traveller",description:"Collect 12 stamps."},{id:"rank_gold",title:"Gold traveller",description:"Collect 22 stamps."},{id:"rank_platinum",title:"Platinum traveller",description:"Collect 32 stamps."},{id:"rank_diamond",title:"Diamond traveller",description:"Collect all 43 stamps."},{id:"six_continents",title:"Six continents",description:"Get a stamp on every continent with a landmark."},{id:"mystery_first",title:"Mystery solver",description:"Make your first Daily Mystery guess."},{id:"mystery_close",title:"Sharp eye",description:"Guess a Daily Mystery within 500 km."},{id:"first_postcard",title:"Wish you were here",description:"Make your first postcard in photo mode."},{id:"first_wonder",title:"It is alive!",description:"Bring a landmark to life."},{id:"first_friend",title:"New friend",description:"Pet an animal on an island."},{id:"ten_friends",title:"Friends everywhere",description:"Meet 10 animals."},{id:"island_complete",title:"Gold stamp",description:"Find everything on one island."}]};var xl=["Europe","Asia","Africa","North America","South America","Oceania"],Ft=[{id:"eiffel",name:"Eiffel Tower",place:"Paris",country:"France",continent:"Europe",lat:48.8584,lon:2.2945,kind:"lattice",fact:"It was built for the 1889 World\u2019s Fair in Paris and was only meant to stand for 20 years.",c1:"An iron giant that was supposed to be temporary.",c2:"It stands beside a river in a famous capital known for bakeries and art."},{id:"bigben",name:"Big Ben",place:"London",country:"United Kingdom",continent:"Europe",lat:51.5007,lon:-.1246,kind:"clocktower",fact:"\u201CBig Ben\u201D is really the name of the huge bell inside. The tower itself was renamed Elizabeth Tower in 2012.",c1:"Its famous name belongs to something you can hear, not see.",c2:"A clock tower beside a parliament on a river."},{id:"towerbridge",name:"Tower Bridge",place:"London",country:"United Kingdom",continent:"Europe",lat:51.5055,lon:-.0754,kind:"liftbridge",fact:"Its road splits in the middle and lifts up so tall ships can sail through. It opened in 1894.",c1:"A bridge with two towers whose road can open like a drawbridge.",c2:"It crosses the same river as a famous clock tower."},{id:"colosseum",name:"Colosseum",place:"Rome",country:"Italy",continent:"Europe",lat:41.8902,lon:12.4922,kind:"arena",fact:"This huge oval arena opened almost 2,000 years ago and could hold tens of thousands of people.",c1:"An ancient oval arena full of arches.",c2:"It is in a capital city that was once the heart of a great empire."},{id:"pisa",name:"Leaning Tower of Pisa",place:"Pisa",country:"Italy",continent:"Europe",lat:43.723,lon:10.3966,kind:"leaning",fact:"It started to lean while it was still being built in the 1100s, because the ground underneath is soft.",c1:"A white bell tower that is famous for not standing straight.",c2:"Visitors love to pretend to hold it up in photos."},{id:"sagrada",name:"Sagrada Fam\xEDlia",place:"Barcelona",country:"Spain",continent:"Europe",lat:41.4036,lon:2.1744,kind:"spires",fact:"Designed by Antoni Gaud\xED, this church was started in 1882 and builders are still working on it.",c1:"A church that has been under construction for more than 140 years.",c2:"It is in a sunny city on the Mediterranean coast."},{id:"parthenon",name:"Parthenon",place:"Athens",country:"Greece",continent:"Europe",lat:37.9715,lon:23.7267,kind:"temple",fact:"This marble temple was built about 2,400 years ago for the goddess Athena, on a hill called the Acropolis.",c1:"Rows of marble columns on a rocky hill.",c2:"Its city is named after the goddess the temple honours."},{id:"stonehenge",name:"Stonehenge",place:"Wiltshire",country:"United Kingdom",continent:"Europe",lat:51.1789,lon:-1.8262,kind:"stones",fact:"People began building this stone circle about 5,000 years ago. It lines up with the sunrise on the longest day of summer.",c1:"A ring of giant standing stones in a grassy field.",c2:"Nobody alive knows exactly why it was built."},{id:"neuschwanstein",name:"Neuschwanstein Castle",place:"Bavaria",country:"Germany",continent:"Europe",lat:47.5576,lon:10.7498,kind:"castle",fact:"It was built for King Ludwig II of Bavaria, starting in 1869, and looks like a castle from a fairy tale.",c1:"A white fairy-tale castle on a hill in the mountains.",c2:"A king who loved music and legends had it built."},{id:"brandenburg",name:"Brandenburg Gate",place:"Berlin",country:"Germany",continent:"Europe",lat:52.5163,lon:13.3777,kind:"gate",fact:"On top stands a statue of a chariot pulled by four horses, called the Quadriga.",c1:"A gate of columns topped by four horses.",c2:"It became a symbol of a city that was once divided by a wall."},{id:"stbasil",name:"St. Basil's Cathedral",place:"Moscow",country:"Russia",continent:"Europe",lat:55.7525,lon:37.6231,kind:"onion",fact:"Its colourful onion-shaped domes were built in the 1550s on Red Square.",c1:"Swirly, colourful domes shaped like onions.",c2:"It stands on a famous square in a very cold capital."},{id:"montstmichel",name:"Mont-Saint-Michel",place:"Normandy",country:"France",continent:"Europe",lat:48.6361,lon:-1.5115,kind:"abbeyisle",fact:"This rocky island has an abbey on top. At high tide the sea can surround it completely.",c1:"An abbey on a small rocky island that the tide can cut off.",c2:"It sits near the coast, not far from where a big country meets the English Channel."},{id:"hoankiem",name:"Ho\xE0n Ki\u1EBFm Lake",place:"Hanoi",country:"Vietnam",continent:"Asia",lat:21.0287,lon:105.8524,kind:"lake",fact:"Its name means \u201CLake of the Returned Sword\u201D. The small Turtle Tower stands on an island in the middle.",c1:"A lake named after a legendary sword.",c2:"A tiny tower sits on an island in the middle of a busy capital."},{id:"goldenbridge",name:"Golden Bridge (C\u1EA7u V\xE0ng)",place:"Ba Na Hills, Da Nang",country:"Vietnam",continent:"Asia",lat:15.995,lon:107.9965,kind:"handbridge",fact:"This golden walkway, opened in 2018, looks like it is held up by two giant stone hands.",c1:"A long walkway held up by two enormous stone hands.",c2:"It is high in green hills near a beach city."},{id:"halong",name:"Ha Long Bay",place:"Qu\u1EA3ng Ninh",country:"Vietnam",continent:"Asia",lat:20.9101,lon:107.1839,kind:"karst",fact:"Thousands of steep limestone islands rise out of the green water. It is a UNESCO World Heritage Site.",c1:"Thousands of steep rocky islands in calm green water.",c2:"Boats with tall sails cruise between the rocks."},{id:"greatwall",name:"Great Wall of China",place:"Badaling",country:"China",continent:"Asia",lat:40.3594,lon:116.0204,kind:"wall",fact:"It was built and rebuilt over many centuries. Despite the famous myth, it is very hard to see from space with just your eyes.",c1:"A very long wall that snakes over mountains.",c2:"A myth says you can see it from space. You really can\u2019t, easily."},{id:"forbidden",name:"Forbidden City",place:"Beijing",country:"China",continent:"Asia",lat:39.9163,lon:116.3972,kind:"palace",fact:"Emperors lived in this palace for about 500 years. Ordinary people were not allowed inside, which gave it its name.",c1:"A palace with red walls and golden roofs that ordinary people couldn\u2019t enter.",c2:"It is in the middle of a huge capital city."},{id:"fuji",name:"Mount Fuji",place:"Honshu",country:"Japan",continent:"Asia",lat:35.3606,lon:138.7274,kind:"volcano",fact:"At 3,776 metres it is the tallest mountain in its country, and it is a volcano.",c1:"A snowy, cone-shaped volcano.",c2:"It is the tallest mountain on an island country."},{id:"fushimi",name:"Fushimi Inari Shrine",place:"Kyoto",country:"Japan",continent:"Asia",lat:34.9671,lon:135.7727,kind:"torii",fact:"Thousands of bright orange torii gates line the paths up the mountain behind the shrine.",c1:"Paths made of thousands of orange gates.",c2:"It is in an old city full of temples that was once its country\u2019s capital."},{id:"taj",name:"Taj Mahal",place:"Agra",country:"India",continent:"Asia",lat:27.1751,lon:78.0421,kind:"tajdome",fact:"Emperor Shah Jahan built this white marble tomb in memory of his wife, Mumtaz Mahal.",c1:"A white marble dome built out of love.",c2:"Four slim towers stand around it beside a river."},{id:"angkor",name:"Angkor Wat",place:"Siem Reap",country:"Cambodia",continent:"Asia",lat:13.4125,lon:103.867,kind:"angkor",fact:"It is the largest religious monument in the world, and it appears on its country\u2019s flag.",c1:"Five stone towers shaped like lotus buds.",c2:"It is pictured on its own country\u2019s flag."},{id:"petronas",name:"Petronas Towers",place:"Kuala Lumpur",country:"Malaysia",continent:"Asia",lat:3.1579,lon:101.7116,kind:"twin",fact:"These twin towers are joined by a sky bridge. They were the tallest buildings in the world from 1998 to 2004.",c1:"Two matching towers holding hands with a bridge.",c2:"It is in a hot, rainy capital near the equator."},{id:"marinabay",name:"Marina Bay Sands",place:"Singapore",country:"Singapore",continent:"Asia",lat:1.2834,lon:103.8607,kind:"skyship",fact:"A long park shaped like a ship rests on top of its three hotel towers.",c1:"Three towers carrying a ship on their heads.",c2:"It is in a small island country at the tip of a peninsula."},{id:"burj",name:"Burj Khalifa",place:"Dubai",country:"United Arab Emirates",continent:"Asia",lat:25.1972,lon:55.2744,kind:"needle",fact:"At about 828 metres, it is the tallest building in the world. It opened in 2010.",c1:"The tallest building on Earth.",c2:"It rises out of a desert city by the sea."},{id:"petra",name:"Petra",place:"Ma'an",country:"Jordan",continent:"Asia",lat:30.3285,lon:35.4444,kind:"carved",fact:"This ancient city was carved straight into pink sandstone cliffs. Its most famous building is called the Treasury.",c1:"A grand building carved into a pink cliff.",c2:"You reach it by walking through a narrow canyon in the desert."},{id:"giza",name:"Pyramids of Giza",place:"Giza",country:"Egypt",continent:"Africa",lat:29.9792,lon:31.1342,kind:"pyramids",fact:"The Great Pyramid is about 4,500 years old. It is the only one of the Seven Wonders of the Ancient World still standing.",c1:"The last ancient wonder still standing.",c2:"Three giant triangles in the desert near a great river."},{id:"victoria",name:"Victoria Falls",place:"Zambezi River",country:"Zambia and Zimbabwe",continent:"Africa",lat:-17.9243,lon:25.8572,kind:"falls",fact:"Its local name, Mosi-oa-Tunya, means \u201Cthe smoke that thunders\u201D because of its roaring spray.",c1:"A waterfall called \u201Cthe smoke that thunders\u201D.",c2:"It sits on the border between two countries in the south of its continent."},{id:"kilimanjaro",name:"Mount Kilimanjaro",place:"Kilimanjaro",country:"Tanzania",continent:"Africa",lat:-3.0674,lon:37.3556,kind:"snowpeak",fact:"At 5,895 metres it is the highest mountain in Africa. It is a volcano that has not erupted in a very long time.",c1:"A snowy mountain top close to the equator.",c2:"It is the highest mountain on its continent."},{id:"tablemtn",name:"Table Mountain",place:"Cape Town",country:"South Africa",continent:"Africa",lat:-33.9628,lon:18.4098,kind:"mesa",fact:"Its top is so flat that the clouds spilling over it are called the \u201Ctablecloth\u201D.",c1:"A flat-topped mountain that is often covered by a blanket of cloud.",c2:"It towers over a city near the southern tip of a continent."},{id:"djenne",name:"Great Mosque of Djenn\xE9",place:"Djenn\xE9",country:"Mali",continent:"Africa",lat:13.9053,lon:-4.555,kind:"mudmosque",fact:"It is the largest mud-brick building in the world. Every year the whole town helps plaster it with fresh mud in a festival.",c1:"A huge building made of mud, with wooden sticks poking out.",c2:"The whole town re-plasters it together every year."},{id:"liberty",name:"Statue of Liberty",place:"New York",country:"United States",continent:"North America",lat:40.6892,lon:-74.0445,kind:"liberty",fact:"It was a gift from France in 1886. It is made of copper, which slowly turned green in the weather.",c1:"A green lady holding up a torch.",c2:"She was a gift from across the ocean and stands at the entrance to a big harbour."},{id:"goldengate",name:"Golden Gate Bridge",place:"San Francisco",country:"United States",continent:"North America",lat:37.8199,lon:-122.4783,kind:"suspension",fact:"Its colour is called \u201CInternational Orange\u201D. The bridge opened in 1937.",c1:"A long orange bridge that is often wrapped in fog.",c2:"It crosses the entrance to a bay on a western coast."},{id:"grandcanyon",name:"Grand Canyon",place:"Arizona",country:"United States",continent:"North America",lat:36.1069,lon:-112.1129,kind:"canyon",fact:"The Colorado River carved this canyon. Its rock layers show close to two billion years of Earth\u2019s history.",c1:"A giant canyon of red and orange rock layers.",c2:"A river carved it slowly over millions of years in a desert state."},{id:"cntower",name:"CN Tower",place:"Toronto",country:"Canada",continent:"North America",lat:43.6426,lon:-79.3871,kind:"cntower",fact:"It has a glass floor where you can stand and look straight down at the city far below.",c1:"A tall concrete tower with a glass floor near the top.",c2:"It stands beside a great lake in a big northern country."},{id:"niagara",name:"Niagara Falls",place:"Niagara",country:"Canada and the United States",continent:"North America",lat:43.0962,lon:-79.0377,kind:"falls",fact:"It is really three waterfalls together, on the river that forms the border between Canada and the United States.",c1:"Three waterfalls that share one famous name.",c2:"They are on a river between two big countries."},{id:"chichen",name:"Chich\xE9n Itz\xE1",place:"Yucat\xE1n",country:"Mexico",continent:"North America",lat:20.6843,lon:-88.5678,kind:"steppyramid",fact:"At the spring and autumn equinoxes, the shadows on the steps of El Castillo look like a snake sliding down.",c1:"A stepped pyramid where a shadow snake appears twice a year.",c2:"It was built by the Maya in a warm, jungly peninsula."},{id:"christ",name:"Christ the Redeemer",place:"Rio de Janeiro",country:"Brazil",continent:"South America",lat:-22.9519,lon:-43.2105,kind:"armsout",fact:"This statue with open arms stands on top of Corcovado mountain. It was finished in 1931.",c1:"A huge statue with its arms open wide on a mountain top.",c2:"It looks over a beach city famous for its carnival."},{id:"machupicchu",name:"Machu Picchu",place:"Cusco Region",country:"Peru",continent:"South America",lat:-13.1631,lon:-72.545,kind:"terraces",fact:"The Inca built this stone city in the 1400s, high in the Andes mountains.",c1:"Stone terraces and houses high up on a mountain ridge.",c2:"An ancient empire built it in a long mountain range."},{id:"moai",name:"Moai of Rapa Nui",place:"Easter Island",country:"Chile",continent:"South America",lat:-27.1258,lon:-109.277,kind:"moai",fact:"The Rapa Nui people carved hundreds of these giant stone figures, called moai.",c1:"Giant stone heads on a lonely island.",c2:"The island is far out in the ocean, but belongs to a long, thin country."},{id:"iguazu",name:"Iguazu Falls",place:"Iguazu River",country:"Argentina and Brazil",continent:"South America",lat:-25.6953,lon:-54.4367,kind:"falls",fact:"Hundreds of waterfalls spread along the border between Argentina and Brazil.",c1:"Hundreds of waterfalls in a rainforest.",c2:"They line the border of two neighbouring countries."},{id:"sydneyopera",name:"Sydney Opera House",place:"Sydney",country:"Australia",continent:"Oceania",lat:-33.8568,lon:151.2153,kind:"shells",fact:"Its roofs look like sails or shells and are covered in more than a million tiles. It opened in 1973.",c1:"Roofs shaped like white sails beside a harbour.",c2:"It is in the biggest city of a country that is also a continent."},{id:"uluru",name:"Uluru",place:"Northern Territory",country:"Australia",continent:"Oceania",lat:-25.3444,lon:131.0369,kind:"rock",fact:"This giant sandstone rock is sacred to the A\u1E49angu people. Climbing it has not been allowed since 2019.",c1:"A giant red rock that glows at sunset.",c2:"It sits in the dry middle of its country."},{id:"milford",name:"Milford Sound",place:"Fiordland",country:"New Zealand",continent:"Oceania",lat:-44.6414,lon:167.8974,kind:"fiord",fact:"This fiord was carved by glaciers. Steep green cliffs and waterfalls drop straight into the sea.",c1:"Steep green cliffs and waterfalls dropping into the sea.",c2:"Glaciers carved it on an island country far to the south-east."}],qa=[{name:"Traveller",need:0,color:"#9aa7b8"},{name:"Bronze",need:5,color:"#c27a3e"},{name:"Silver",need:12,color:"#b9c3cf"},{name:"Gold",need:22,color:"#f2c14e"},{name:"Platinum",need:32,color:"#8fe3d6"},{name:"Diamond",need:43,color:"#9fd2ff"}];var Qi=Math.PI/180,l_=6371;function $a(n,e,t,i){let s=(t-n)*Qi,r=(i-e)*Qi,a=Math.sin(s/2)**2+Math.cos(n*Qi)*Math.cos(t*Qi)*Math.sin(r/2)**2;return 2*l_*Math.asin(Math.min(1,Math.sqrt(a)))}function Ii(n,e,t=1){let i=n*Qi,s=e*Qi;return[t*Math.cos(i)*Math.sin(s),t*Math.sin(i),t*Math.cos(i)*Math.cos(s)]}function yl(n,e,t){let i=Math.hypot(n,e,t)||1;return{lat:Math.asin(Math.max(-1,Math.min(1,e/i)))/Qi,lon:Math.atan2(n,t)/Qi}}function Ya(n){let e=qa[0];for(let i of qa)n>=i.need&&(e=i);let t=qa[qa.indexOf(e)+1]||null;return{rank:e,next:t,toNext:t?t.need-n:0}}function es(n=new Date){return n.toISOString().slice(0,10)}function c_(n){let e=2166136261;for(let t=0;t<n.length;t++)e^=n.charCodeAt(t),e=Math.imul(e,16777619);return e^=e>>>13,e=Math.imul(e,1540483477),e^=e>>>15,e>>>0}function vl(n){return Ft[c_("postcard-planet:"+n)%Ft.length]}function Tf(n){return[n.c1,n.c2,`It is in ${n.country}.`]}function Ef(n,e,t){let i=Math.round(5e3*Math.exp(-n/1500)),s=i>0?Math.round(1e3*Math.max(0,1-e/120)*Math.min(1,i/2500)):0,r=500*Math.max(0,t-1);return{accuracy:i,speed:s,cluePenalty:r,total:Math.max(0,i+s-r)}}function Sf(n){return n.normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/g,"d").replace(/Đ/g,"D").toLowerCase()}function Eh(n,e){let t=Sf(n.trim());return Ft.filter(i=>(!e||i.continent===e)&&(!t||Sf(`${i.name} ${i.place} ${i.country} ${i.continent}`).includes(t)))}function Cf(n,e){let t=Ft.find(s=>s.id===n),i=Ft.filter(s=>!e[s.id]&&s.id!==n);return i.length?(t&&i.sort((s,r)=>$a(t.lat,t.lon,s.lat,s.lon)-$a(t.lat,t.lon,r.lat,r.lon)),i[0]):null}function ts(n,e=!1){let t=n[0].index!==null,i=new Set(Object.keys(n[0].attributes)),s=new Set(Object.keys(n[0].morphAttributes)),r={},a={},A=n[0].morphTargetsRelative,o=new _t,l=0;for(let c=0;c<n.length;++c){let h=n[c],u=0;if(t!==(h.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+c+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let d in h.attributes){if(!i.has(d))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+c+'. All geometries must have compatible attributes; make sure "'+d+'" attribute exists among all geometries, or in none of them.'),null;r[d]===void 0&&(r[d]=[]),r[d].push(h.attributes[d]),u++}if(u!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+c+". Make sure all geometries have the same number of attributes."),null;if(A!==h.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+c+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let d in h.morphAttributes){if(!s.has(d))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+c+".  .morphAttributes must be consistent throughout all geometries."),null;a[d]===void 0&&(a[d]=[]),a[d].push(h.morphAttributes[d])}if(e){let d;if(t)d=h.index.count;else if(h.attributes.position!==void 0)d=h.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+c+". The geometry must have either an index or a position attribute"),null;o.addGroup(l,d,c),l+=d}}if(t){let c=0,h=[];for(let u=0;u<n.length;++u){let d=n[u].index;for(let g=0;g<d.count;++g)h.push(d.getX(g)+c);c+=n[u].attributes.position.count}o.setIndex(h)}for(let c in r){let h=Pf(r[c]);if(!h)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+c+" attribute."),null;o.setAttribute(c,h)}for(let c in a){let h=a[c][0].length;if(h===0)break;o.morphAttributes=o.morphAttributes||{},o.morphAttributes[c]=[];for(let u=0;u<h;++u){let d=[];for(let m=0;m<a[c].length;++m)d.push(a[c][m][u]);let g=Pf(d);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+c+" morphAttribute."),null;o.morphAttributes[c].push(g)}}return o}function Pf(n){let e,t,i,s=-1,r=0;for(let l=0;l<n.length;++l){let c=n[l];if(e===void 0&&(e=c.array.constructor),e!==c.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=c.itemSize),t!==c.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=c.normalized),i!==c.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=c.gpuType),s!==c.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=c.count*t}let a=new e(r),A=new kt(a,t,i),o=0;for(let l=0;l<n.length;++l){let c=n[l];if(c.isInterleavedBufferAttribute){let h=o/t;for(let u=0,d=c.count;u<d;u++)for(let g=0;g<t;g++){let m=c.getComponent(u,g);A.setComponent(u+h,g,m)}}else a.set(c.array,o);o+=c.count*t}return s!==void 0&&(A.gpuType=s),A}function Rf(n,e=1e-4){e=Math.max(e,Number.EPSILON);let t={},i=n.getIndex(),s=n.getAttribute("position"),r=i?i.count:s.count,a=0,A=Object.keys(n.attributes),o={},l={},c=[],h=["getX","getY","getZ","getW"],u=["setX","setY","setZ","setW"];for(let x=0,y=A.length;x<y;x++){let b=A[x],T=n.attributes[b];o[b]=new T.constructor(new T.array.constructor(T.count*T.itemSize),T.itemSize,T.normalized);let w=n.morphAttributes[b];w&&(l[b]||(l[b]=[]),w.forEach((P,L)=>{let M=new P.array.constructor(P.count*P.itemSize);l[b][L]=new P.constructor(M,P.itemSize,P.normalized)}))}let d=e*.5,g=Math.log10(1/e),m=Math.pow(10,g),p=d*m;for(let x=0;x<r;x++){let y=i?i.getX(x):x,b="";for(let T=0,w=A.length;T<w;T++){let P=A[T],L=n.getAttribute(P),M=L.itemSize;for(let v=0;v<M;v++)b+=`${~~(L[h[v]](y)*m+p)},`}if(b in t)c.push(t[b]);else{for(let T=0,w=A.length;T<w;T++){let P=A[T],L=n.getAttribute(P),M=n.morphAttributes[P],v=L.itemSize,I=o[P],R=l[P];for(let F=0;F<v;F++){let H=h[F],V=u[F];if(I[V](a,L[H](y)),M)for(let G=0,j=M.length;G<j;G++)R[G][V](a,M[G][H](y))}}t[b]=a,c.push(a),a++}}let f=n.clone();for(let x in n.attributes){let y=o[x];if(f.setAttribute(x,new y.constructor(y.array.slice(0,a*y.itemSize),y.itemSize,y.normalized)),x in l)for(let b=0;b<l[x].length;b++){let T=l[x][b];f.morphAttributes[x][b]=new T.constructor(T.array.slice(0,a*T.itemSize),T.itemSize,T.normalized)}}return f.setIndex(c),f}var If="AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMT5//8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQD7///kBAAAA4OP/////DwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADw8f////8fAE74sP////8fAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7//////3/A9/////////9/PoAfAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8MDP//f//x/A////////////z/9/AAAAAAAAAAAAAAAAAAAAAIAPAAAAAAAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/IP7f/j/f+D///////////////8HAAAAAAAAAAAAAAAAAABgfeCHzwEAAAAAAAD8DwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/7/5/P//D/z//////////////30AAAAAAAAAAEAjBwAAAADAA08bAAAAAAAAAAD/AwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///zz//fAcD//////////////wwAAAAAAADgL8/8HwAAAAAAAAAAAAAAAAAAAADz/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AMAgP+///8BAOD//////////////wMAAAAAAABAfz/AAAAAAAAAAAAAAAAAAAAAAADgPzgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP444P/9//8H8P//////////////PwAAAAAAAAAg//8HAAAAAAAAAAAAAAAAAAAAAAAAAP4DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAODxAVf+//+B////////////////HwIAAAAAAAAAhD8cAAAAAAAAAAAAAAAAAAAAAAAAgD8QAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMgPADgAHwDv/w8A+P///////////////xEAAAAAAAAAAB/4AwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/gEAYAAAAAj8bwAAwP///////////////wUAAAAAAAAA4AcAAAAAAAAAAAAAAAAAAAAAAAQAAPgHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACA/xhgAADAP/j//w8A4P//////////////FwAAAAAAAAAAAAMAAAAAAAAAAAAAAPADAAAAAAAAAPw/AAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAD4Ay/wALYfwD8AwAAAwH/5////////////fwQAAAAAAAAAAAAAAAAAAAAAAAAAzP8AAAAAAACAg////wUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAzP/BH/gPAD8APwAAAAAA/P///////////wEAAAAAAAAAAAAAAAAAAAAAAADg/wEAAAAAAAD+/////w0AAAAAgPj9AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4P//zwEPn////wEAAAAA8P//////////fw0AAAAAAAAAAAAAAAAAAAAAAAD8AwAAAAAAAP7//////wcAAAAAAPzf8wUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPAHAAAAHP///QAAAAAAwP//////////vwEAAAAAAAAAAAAAAAAAAAAAAAD/AAAAAAAA0P///////wAAAAAAAGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAID/GAAAAAAAAAAAAAAAAAAAgP///////////wAAAAAAAAAAAAAAAAAAAAAAAMAfAAAAAAAA4P//////DwMAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//wAAMMA//Ac+QAAAAAAAAP/////////ffwAAAAAAAAAAAAAAAAAAAAAAAPAHAAAAAAAAuv//////2QQAAAAAAAA8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAID/fw4AcYAP/sHPv38AAAAAAP7////////nAQAAAAAAAAAAAAAAAAAAAAAAAPgAAABwAAD+7/////8P//8fgP8BAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMD/9+cxH5g/zuDnfwAAAAAAAPv////////3DwAAAAAAAAAAAAAAAAAAAAAAAH4AAAD8QUD+//////////v///8DAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOD/8f9/P8B/DPDHP+8DAAAAAP7/////////DAAAAAAAAAAAAAAAAAAAAAAAAH4AAAD+QfDw//////////////8GAMD//AMAAAAAAAAAAAAAAAAAAAAAAAAAAIB//P//fgA+DvDv//8TAAAAAN7/////////DwAAAAAAAAAAAAAAAAAAAAAAgH8AAAD+ef+n//////////////8HAoD/8wMAAAAAAAAA4P////8////////////xPwAAgP9/wH9gAAAA/P///y8AAAAAAABg4P///////////////////////wX//z8ABg8gAAAAAAAAAAAAAAD4AAgAAID///////8/AAAAAAD9fwAAAAAAAAAA8P///wCAf8D/////OwAAADj+//////8eHwAAAAAAAAAAAABA1gYAAAAAAOAHAID/8f+/////////////////////////fwAAAAAAAAAAAOD///8AAAAAAAIAAL7//x+A/wH4//v/nwAAANj///////9zAAAAAAAAAAAAAACw+z8AAAAAAABgAMD/8f/f/////////////////////////wAAAAAAAAAAAPz/////HwAA90ccwP///zcYfgDggMH//wIAAPz6////////AQAAAAAAAAAAAGD//7cDAAAAAACAH8D/+f///////////////////////////wAA5/8BAAAAAP7//////wd/////A/D/+w/46CPgHyT+/wcAAAD8//////8/AAAAAAAAAAAAAPz///9fAAAADgAA/gP/8f//////////////////////////////wf9//P//DwAAAAAAAAAAAAAAABjA4+8HHgg/4H8HgP////8DAAAAAADw////////////HwYAAAAA+P///fOPAcADHAQAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAA4P//DwAAAAAAAAAAAAAAAPx/xv+HB4AL+H8cAPT//38BAAAAAPD/////////////1wAAAAAAwP/wHygAAAAAHAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7/fwAAAAAAAAAAAAAAAPjgADgyAQAH8B98AID//98CAAAAwP//////////////PwAAAAAAAP74AwAAAAAAPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPz//wAAAAAAAAAAAAAAAAAAAQAAAAAC4L//AAD8/w8AAAAA4P//////////////fwAAAAAAAPz4AAAAAAAADwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAz+/wcAAAAAAAAAAAAAAAAAAQAAAACA8P8/AADg/z8AAAAA8P//////////////BwAAAAAMAPwBAAAAAACMAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgDwDz8AAAAAAAAAAAAAAAAAAAAAAACw//8HAAb4/x8AAAAQ/v//83/8////////CwAAAADwA48AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgD4AQAAAAAAAAAAAAAAAAAAAAAAADCI//8fAB/4/z8CAADg////YQD4////////AQDgAQDA/wEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/oD/BwAAAAAAAAAAAAAAAAAAAAAAAAAO/x8AADz+/38AAAD/////BwDg////////AwD4BwDg/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgA+M/////////////////////////5B/D7/xcAAADx/38AAAAA+f8PAAAAAACA//8D/v8/Pv///////////////////////////////////////////789AAAAAMD////////////////////////4H0DA/x8AAAD+/18AAAAA8P8BAAAAAADg//8D////8P////////////////////////////////////////////8fAAAAAMD/////////////////////fw/8eACA/38AAAD+/38AAAAAgB8AAAAAAAD6///B//////////////////////////////////////////////////8fAAB4APj//////////////////////wcgABgA/jwAAAD8/z8AAAAAAAAAAAAAAAD//z/w//////////////////////////////////////////////////8/AAAAwP//////////////////////fwAADgAA5CMAAAD4/w8AAAAAAAAAAAAAAMD//w/8//////////////////////////////////////////////////97AAAA4P//////////////////////PwAAAvE7gA8AAADg/wcAAAAAAAAAAAQAAPj//wf4/////////////////////////////////////////////z////8AAAAA8P//////////////////////HwAAAPH/AAAAAADg/wcAAAAAAAAAAAAAAPz//wf4////////////////////////////////////////////Bz7//w8AAAAA4P////P/////////////////DwAAAOD/AQAAAACA/wcAAAAAAAAAAAAAAPz//wP4////////////////////////////////////////////AQf//wEAAAAAQP7//374////////////////BwAAAOD/HwAAAAAA8QcAAAAAAAAAAAAAAPz//wf4////////////////////////////////////////////AMH/fwAAAAAAnP//f/6D////////////////BwAAAOD/n0AAAAAAYAMAAAAAAAAAAAAgAPz//5/wB/z///////////////////////////////////////8/APAnEAAAAAAAAPD/Pw8AwP7/////////////AwAAAOD/H+AAAAAAAAAAAAAAAAAAAAAAAPT//z8AAP7///////////////////////////////////////8fAHwAAAAAAAAAAPD/DwMAAPz/////////////AwAAAPD/H+ABAAAAAAAAAAAAAAAAAAAAAPTf/x+A//////////////////////////////////////8fEAA/AD8AAAAAAAAAABDaHwAAAHD/////////////FwAAAPj/b/gDAAAAAAAAAAAAAAAAAAAAAPjH/wOA//////////////////////////////////////8PAAAAgJ8AAAAAAAAAAADgzwAAAAD7////////////PwAAAOD///8DAAAAAAAAAAAAAAAAAOQBAOCB/wEQ/v////////////////////////////////////8BAAAA4A8AAAAAAAAAAADgcQAAAADp////////////fwAAAMD///8PAAAAAAAAAAAAAAAAAOAAAACA/yEA/v////////////////////////////////////8AAAAA/D8AAAAAAAAAAAB4OAAAAADr////////////fwAAAID///8PAAAAAAAAAAAAAAAAAPgPAAAY/xE4/v///////////////////////////////////z8AAAAA/D8AAAAAAAAAAAAcAAAAAACM/////////////38AAID///8fAAAAAAAAAAAAAAAAAPAHAAAe/gP8/////////////////////////////////////x8AAAAA/z8AAAAAAAAAAIAHAAAAAACk//////////////8AAIb///8fAAAAAAAAAAAAAAAAAOAHAAA//AD8/////////////////////////////////////w8AAAAA/38AAAAAAAAAAPAAAAAAAABg/v////////////8HAMD///9/AAAAAAAAAAAAAAAAAMgPAAAPDQD8/////////////////////////////////////wMAAACA/w8AAAAAAAAAAEwAAAAAAADg////////////////AfD///9/AQAAAAAAAAAAAAAAAMIfAAD2IQD8/////////////////////////////////////wAAAACA/w8AAAAAAAAAgAMAAAAAAABA8P//////////////D/7/////DwAAAAAAAAAAAAAAgB8eAADOABj/////////////////////////////////////fwgAAACA/w+AAAAAAAAAAAAAAAAAAAAA8P//////////////B/7/////BwAAAAAAAAAAAAAA8B9+AAA8A////////////////////////////////////////6MgAAAA/wAAAAAAAAAABAAAAAAAAABA+P//////////////D/z/////fAAAAAAAAAAAAAAA8A/8AAD+7////////////////////////////////////////+chAAAA/wAAAAAAAACAAAAAAAAAAACAoP//////////////D/z//////wAAAAAAAAAAAAAA4I//Afj///////////////////////////////////////////83AAAA/wAAAAAAAAAAAAAAAAAAAAAAof//////////////T/z//////wAAAAAAAAAAAAAA4A//B/7///////////////////////////////////////////93AAAAHwAAAAAAAAgAAAAAAAAAAAAAAv7/////////////D/j//////wEAAAAAAAAAAAAA+If/B/7///////////////////////////////////////////8/AAAAHgAAAAAAYAAAAAAAAAAAAAAAAP//////////////f/z/////fwAAAAAAAAAAAAAAcMD/A/////////////////////////////////////////////9zAAAADgAAAAAAAAAAAAAAAAAAAAAAAP7///////////////7/////xwAAAAAAAAAAAAAAAAD8x/////////////////////////////////////////////9xAAAABgAAAAAAAAAAAAAAAAAAAAAAgPn/////////////////////wwAAAAAAAAAAAAAAAIA/+P////////////////////////////////////////////9xAAAAAQAAAAAAAAAAAAAAAAAAAAAAAP///////////////////w/yYAAAAAAAAAAAAAAAACAB+P/////////////////////////////////////////////xAADAAAAAAAAAAAAAAAAAAAAAAAAAADz//////////////////wMDsAAAAAAAAAAAAAAAAAAA/v/////////////////////////////////////////////xAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPD8/////////////////wAM8B0AAAAAAAAAAAAAAADg//////////////////////////////////////////////8xAQAAAAAAAAAAAAAAAAAAAAAAAAAAAMD5////////////////P38A+A8AAAAAAAAAAAAAAADi//////////////////////////////////////////////8wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAID4////////////////338A/B8AAAAAAAAAAAAAAID///////////////////////////////////////////////8QAAAAAAAAAAAAAAAAAAAAAAAAAAAAAID7////////////////7z8A/mcAAAAAAAAAAAAAAAD+/////////////////////////////////////////////38QAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//////////////////z8AADIAAAAAAAAAAAAAAADw////////////3////////////////////////////////z8wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//////////////////79AACAAAAAAAAAAAAAAAADw////////////4///D/z//////////////////////////x9wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+//////////////+//3/mAAAAAAAAAAAAAAAAAADA/////////59/4P//A/z//////////////////////////w8QAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///////////////////+jAAAAAAAAAAAAAAAAAADA////+////w888P//APz//////////////////////////wcAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAD////////////////3/w8/AAAAAAAAAAAAAAAAAADA////+P///wf8/f9/gP///////////////////////////wMYAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAD//////////////////+MDAAAAAAAAAAAAAAAAAADA////wf///wMY+P8/wP///////////////////////////wEwQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/////////////////P3AAAAAAAAAAAAAAAAAAAADg///5wf///wEAwP8/4P///////////////////////////wB4BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/////////////////DzAAAAAAAAAAAAAAAAAAAADg/3/gA////wEAgP9/wP//////////////////////////fwD4AwAAAAAAAAAAAAAAAAAAAAAAAAAAAID/////////////////BwAAAAAAAAAAAAAAAAAAwP//fxjgD/z//wAAAP5/gP//////////////////////////HgD4BwAAAAAAAAAAAAAAAAAAAAAAAAAAAID/////////////////AwAAAAAAAAAAAAAAAAAAwP//PwDQD/D//wAAAPh/AP7///////////////////////9/BAD/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAID/////////////////AwAAAAAAAAAAAAAAAAAAgP//PwCGH8D//wAAAPj/AP7///////////////////////8fAABhAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/////////////////BwAAAAAAAAAAAAAAAAAAwP//PwAG/oD//wB+APj/AfL///////////////////////8PAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///////////////8/AAAAAAAAAAAAAAAAAAAAgP//DwAA+IH//4P/A/z/A+D///////////////////////8HAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///////////////8/AAAAAAAAAAAAAAAAAAAAgP//AwAH4If/cvD/////B+T/////////////////////8/8HAAAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAID///////////////8PAAAAAAAAAAAAAAAAAAAAwP//AQAGwJPf4f//////B/7/////////////////////8f8BAAAPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///////////////8PAAAAAAAAAAAAAAAAAAAAwP//YAAGAIE/8P//////B/j///////////////////9/eH4AAAAPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//////////////38FAAAAAAAAAAAAAAAAAAAA4P9/AAAGAAN+8P//////B/j///////////////////8/CHgAAAAPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+/////////////38DAAAAAAAAAAAAAAACAAAA4P//AAAAAAE8wP//////A/D///////////////////8HAPgAAIAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD8/////////////z8DAAAAAAAAAAAAAAAAAAAAwP9/AAAAgAHI4f//////A/D///////////////////8PAPwBAIADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADw/////////////38BAAAAAAAAAAAAAAAgAAAAwP8/AAAAPgA64P//////A/D///////////////////8/AuADAMADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4/////////////38AAAAAAAAAAAAAAAAAAAAAwP8PAAAIOAA4gP//////H/D///////////////////8/H8AHAOADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADw//////////////8AAAAAAAAAAAAAAAAAAAAAAPgEwPs/IAAAgJ9f////P/z/////////////////////B/AHAP4BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADw//////////////8AAAAAAAAAAAAAAAAAAAAAABAA/v8fAAAAAAgO////////////////////////////AeAHBP8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADg//////////////8BAAAAAAAAAAAAAAAAAAAAABCA//8/AAAAAAAA////////////////////////////AOAHAP8DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADA/////////////38AAAAAAAAAAAAAAAAAAAAAAHDh//8/AACAFwAM//////////////////////////9/AOAH/j8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACA/////////////38AAAAAAAAAAAAAAAAAAAAAAPj///9/AAAAAAAG//////////////////////////8/ACAA3xkAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v///////////w8AAAAAAAAAAAAAAAAAAAAAAPj///8PAAAAAACA////////////////////////////AQDE+QEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8P///////////wMAAAAAAAAAAAAAAAAAAAAAAP7///8/AAAAAACA////////////////////////////AQAongAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4P///////////wEAAAAAAAAAAAAAAAAAAAAAgP////8/AAAAAADA////////////////////////////ARD4AgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4P///////////wAAAAAAAAAAAAAAAAAAAEAAwP//////DwAcAADA////////////////////////////AwDyAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwP//////////fwAAAAAAAAAAAAAAAAAAAAAA4P//////fwA/AADA////////////////////////////BwBgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgP//////////PwAAAAAAAAAAAAAAAAAAAAAA4P//////fwD/AwDg////////////////////////////DwB4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgMP/////////HwAAAAAAAAAAAAAAAAAAAAAA8P///////wH/f/Dx////////////////////////////BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMf/////////HwAAAAAAAAAAAAAAAAAAAAAA8P///////w//////////////////////////////////BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMf//////5fwHwAAAAAAAAAAAAAAAAAAAAAA4P//////////////////////////////////////////BQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI7/////yx8gPgAAAAAAAAAAAAAAAAAAAAAA8P//////////////////4f//////////////////////DwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADz/////AywAPAAAAAAAAAAAAAAAAAAAAAAA+P/////////////d////4P//////////////////////DwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADj/////AQAAeAAAAAAAAAAAAAAAAAAAABAA/P/////////////f////wf//////////////////////BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADL+//8/AAAAeAAAAAAAAAAAAAAAAAAAAEAA/v/////////////7////gf//////////////////////AwAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHT4//8fAAAAfAAAAAAAAAAAAAAAAAAAAADA//////////////+H////A///////////////////////AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPj4//8fAAAA+AAAAAAAAAAAAAAAAAAAAADg//////////////8P////B/z/////////////////////AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMDx//8fAAAA8AAAAAAAAAAAAAAAAAAAAADg//////////////8P////D7j8//////////////////9/AAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIDh//8fAAAA8AAAAAAAAAAAAAAAAAAAAAD4//////////////8P/v//DwD8//////////////////9/AIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADh//8/AAAA4AAAAAAAAAAAAAAAAAAAAAD4//////////////8f/P//TwD5//////////////////9/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACD//8fAAAAQAAAAAAAAAAAAAAAAAAAAAD8//////////////8//P//X4ABXOD///////////////9/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH//8fAAAAAAgAAAAAAAAAAAAAAAAAAAD8//////////////8//P//f+ABAMD///////////////8fDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAO/v8fAAAAABAAAAAAAAAAAAAAAAAAAAD+//////////////9/+P///+ADAID///////////////8PBgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAY/P8fAAAAAAAAAAAAAAAAAAAAAAAAAAD///////////////9/4P////8PAAD///////////////8HBwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQ+P8PAAAAAAAAAAAAAAAAAAAAAAAAAAD///////////////9/4P////8/AAD+//////////////8BBwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8P8PAAAA/wEIAAAAAAAAAAAAAAAAAID/////////////////wP////9/AADg/////9///////z8AAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4P8PAACA8QcAAAAAAAAAAAAAAAAAAID/////////////////wf//////AAD8/v///z///////wcAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4P8fAAAABB8AAAAAAAAAAAAAAAAAAMD/////////////////w/////9/AAD4/v///wf//////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwP8fAPADAHgAAAAAAAAAAAAAAAAAAMD/////////////////w/////8/AADw/v//PwD///9/EAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAA4P8/APgDAPAAAAAAAAAAAAAAAAAAAID/////////////////g/////8fAAAg/P//PwD+//8fEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4P8/APgBAOAPAAAAAAAAAAAAAAAAAAD/////////////////A/////8vAAAA/P//HwD8//8fAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAA4P9/APgBAADgBgAAAAAAAAAAAAAAAID/////////////////B/z///8HAAAA/v//AwD4//8POAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAwP//APwBAADAPwAAAAAAAAAAAAAAAID/////////////////B/z///8PAAAA/P//AwD4//8PHgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//AP4BAACAfwAAAAAAAAAAAAAAAAD/////////////////B/z///8DAAAA/P//AQDw//8HHgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPz/9/8AAHjwSxwAAAAAAAAAAAAAAAD/////////////////H/j///8BAAAA/P//AADg//8PAAAAHgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOD///8AAAAAAEAAAAAAAAAAAAAAAAD/////////////////H/D//38AAAAA/P9/AADg//8fAAAADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMD//38AAAAAAAAAAAAAAAAAAAAAAAD/////////////////P+D//z8AAAAA/P8fAADg//8/AAAAHgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+/38AAAAAAAAAAAAAAAAAAAAAAID/////////////////P+D//wcAAAAA+P8fAADg+v9/AAAAHgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4+38AAAAAAAAwAAAAAAAAAAAAAID/////////////////P8D//wEAAAAA+P8DAADw+P//AAAADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADA4H//AAAAAAAAAAAAAAAAAAAAAID/////////////////f+D//wAAAAAA+P8BAAAA+P//AQAABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwP//AAAAAAAAAAAAAAAAAAAAAcD/////////////////f+D/fwAAAAAA8P8AAAAA8P//AwAABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgP//AQAAAAAAAAAAAAAAAAAAAOD//////////////////8P/BwAAAAAA8P8AAAAA8P//AwAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//AwAAAAAAAAAAAAAAAAAAAMD//////////////////8f/AwAAAAAA4P8AAAAA8P//AwAAJgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPD/AQAAAAAAAAAAAAAAAAAAAID//////////////////69/AAAAAAAA4P8AAAAA8P//AwAA1QEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMD+AQAAAAAgAAAAAAAAAAAAAMD//////////////////98HAAAAAAAA4P8BAAAA4Pz/BwAAhgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+AQAAAAAAAAAAAAAAAAAAAMD//////////////////78BAAAAAAAAwP8AAAAC4Pz/BwAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD8AQAAAwAAAAAAAAAAAAAAAID//////////////////38AAAAAAAAAwP8AAAAA4OD/AwAAxAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4AQCAAQAAAAAAAAAAAAAAAAD+/////////////////z8AIAAAAAAAgP8AAAAC4MD/AwAAEAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADwAADweAAAAAAAAAAAAAAAAAD//////////////////38APgAAAAAAAP8AAAAAYMD/AwAAsAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAQD+fwAgAAAAAAAAAAAAAAD4///////////////////4PwAAAAAAAP8AAAAAcMD/AAAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADwAQD+/o8nAAAAAAAAAAAAAAD4////////////////////PwAAAAAAAH8AAAAAIAAeAABAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACgAwD+/P8fAAAAAAAAAAAAAADg////////////////////PwAAAAAAAD4BAAAAIAAcAAAgIAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABw///P8/AAAAAAAAAAAAAADg////////////////////HwAAAAAAAH4DAAAA4AAMAAAQQAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/pn///8/AAAAAAAAAAAAAADA////////////////////HwAAAAAAAA4DAAAA8AAAAAAIABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcPj/////AQAAAAAAAAAAAADA////////////////////DwAAAAAAAAwHAAAA4AEAAAAAwB8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4Pj/////AwAAAAAAAAAAAACA////////////////////DwAAAAAAAAAHAAAAwAAAAAAAcB8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQPD/////BwAAAAAAAAAAAAAA////////////////////BwAAAAAAAAAPAAAAgAEAAAAEEBcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOD/////DwAAAAAAAAAAAAAA/v//////////////////AwAAAAAAAAAPAAAAAAcAAAAGAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOD/////HwAAAAAAAAAAAAAA+P//D/7/////////////AwAAAAAAAAAHAAAAAA8AAAAHAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOD//////w8AAAAAAAAAAAAA8P//APz/////////////AwAAAAAAAAAAAAAAAB4AAAAfAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOD//////38AAAAAAAAAAAAA4P89APj/////////////AQAAAAAAAAAAAADAAz4AAIB/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOD///////8AAAAAAAAAAAAAgAcAAPj/////////////AAAAAAAAAAAAAACAD34AAOAfAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOD///////8BAAAAAAAAAAAAAAAAAAD8////////////AAAAAAAAAAAAAAAAH34AAPAPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMD///////8DAAAAAAAAAAAAAAAAAAD6//////////9/AAAAAAAAAAAAAAAAPnwAAfgHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOD///////8DAAAAAAAAAAAAAAAAAADw//////////8/AAAAAAAAAAAAAAAAfHgAAPwHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPD///////8DAAAAAAAAAAAAAAAAAADw//////////8fAAAAAAAAAAAAAACA+HgAgP8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPj///////8HAAAAAAAAAAAAAAAAAADw//////////8HAAAAAAAAAAAAAAAA8PEAwP8PAAABAAAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAPz///////8PAAAAAAAAAAAAAAAAAAD4//////////8DAAAAAAAAAAAAAAAA4McAyP8PAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPz///////8PAAAAAAAAAAAAAAAAAAD4//////////8AAAAAAAAAAAAAAAAAxB8A/P8fBIIBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////////8HAAAAAAAAAAAAAAAAAAD4/////////38AAAAAAAAAAAAAAAAAyB8A/P8P/4EBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////////8XAAAAAAAAAAAAAAAAAAD4/////////z8AAAAAAAAAAAAAAAAAgF8A/P8HAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAgP////////95AAAAAAAAAAAAAAAAAAD4/////////x8AAAAAAAAAAAAAAAAAAH8A/P+HAIBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAgP////////9/AwAAAAAAAAAAAAAAAAD8/////////w8AAAAAAAAAAAAAAAAAAH8A+P+HQMCBjwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwP////////+/DwAAAAAAAAAAAAAAAAD8/////////w8AAAAAAAAAAAAAAAAAIP4B8P+DHQDADwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwP/////////ffwAAAAAAAAAAAAAAAAD4/////////wcAAAAAAAAAAAAAAAAAAP4J8P+BDwIQDxsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwP//////////fwAAAAAAAAAAAAAAAAD4/////////wMAAAAAAAAAAAAAAAAAgPwD8P/BDwAAAn4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///////////wcAAAAAAAAAAAAAAADw/////////wAAAAAAAAAAAAAAAAAAAPif8P/BDQAAHf8HAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////////////8BAAAAAAAAAAAAAADg/////////wAAAAAAAAAAAAAAAAAAAPgPAPvAHTAevv8fAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwP////////////8HAAAAAAAAAAAAAADA/////////wAAAAAAAAAAAAAAAAAAAPAPAGCBHSAg9P//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwP////////////8PAAAAAAAAAAAAAACA////////fwAAAAAAAAAAAAAAAAAAAOAPAACAOQAAwP//A4ACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4P////////////8fAAAAAAAAAAAAAAAA////////PwAAAAAAAAAAAAAAAAAAAIAPAACACQAAAP7/B4ABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwP//////////////AQAAAAAAAAAAAAAA////////vwAAAAAAAAAAAAAAAAAAAAAPAACAIQAAAPj/D8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwP//////////////AwAAAAAAAAAAAAAA////////PwAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAEvD/H34gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwP//////////////AwAAAAAAAAAAAAAA/v//////fwAAAAAAAAAAAAAAAAAAAADwAAAAAAAAEOD/fxhAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//////////////AwAAAAAAAAAAAAAA/v//////fwAAAAAAAAAAAAAAAAAAAAD4YQAAAAAAEMD/PwCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7/////////////AwAAAAAAAAAAAAAA/P//////fwAAAAAAAAAAAAAAAAAAAADg/wEAAAAAAOD/PwAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7/////////////AwAAAAAAAAAAAAAA/P//////fwAAAAAAAAAAAAAAAAAAAAAA+R8AABBAAPD/fAAAIgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPz/////////////AwAAAAAAAAAAAAAA+P//////fwAAAAAAAAAAAAAAAAAAAAAAwH8AwAMAADh/8AAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPz/////////////AwAAAAAAAAAAAAAA+P//////fwAAAAAAAAAAAAAAAAAAAAAAAEAdDzwAAAB+4AEAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPj/////////////AQAAAAAAAAAAAAAA/P//////fwAAAAAAAAAAAAAAAAAAAAAAAAAAAAcAAAAgwBMAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPj/////////////AAAAAAAAAAAAAAAA/P//////fwAAAAAAAAAAAAAAAAAAAAAAAACAgQMAAAAAgA8AAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPD/////////////AAAAAAAAAAAAAAAA+P///////wAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAAAAADwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPD///////////8/AAAAAAAAAAAAAAAA+P///////wEAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOD///////////8/AAAAAAAAAAAAAAAA8P///////wEAAAAAAAAAAAAAAAAAAAAAAAAAAABAAQAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMD///////////8fAAAAAAAAAAAAAAAA8P///////0EAAAAAAAAAAAAAAAAAAAAAAAAAAAAwBgAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMD///////////8PAAAAAAAAAAAAAAAA+P///////wEABAAAAAAAAAAAAAAAAAAAAAAAAABA/wI4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAID///////////8PAAAAAAAAAAAAAAAA/P///////wEABAAAAAAAAAAAAAAAAAAAAAAAAADg/wFwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAID///////////8DAAAAAAAAAAAAAAAA/v///////wEADAAAAAAAAAAAAAAAAAAAAAAAAADw/wB4AAAAAAAAAAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///////////8DAAAAAAAAAAAAAAAA/v///////wEADwAAAAAAAAAAAAAAAAAAAAAAAADw/wF4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///////////8DAAAAAAAAAAAAAAAA/v///////wEADwAAAAAAAAAAAAAAAAAAAAAAAHD4/wJ4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///////////8DAAAAAAAAAAAAAAAA/////////wOADwAAAAAAAAAAAAAAAAAAAAAAAPz4fwD4AwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD8//////////8DAAAAAAAAAAAAAAAA/////////wHAHwAAAAAAAAAAAAAAAAAAAAAAAPz+/wD4BwAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4//////////8DAAAAAAAAAAAAAAAA/////////wHgFwAAAAAAAAAAAAAAAAAAAAAAAP7//wH4BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADg//////////8DAAAAAAAAAAAAAAAA/////////wD+DwAAAAAAAAAAAAAAAAAAAAAAgP7//wf4BwAAAAAAAQCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACA//////////8DAAAAAAAAAAAAAAAA////////fwD+BwAAAAAAAAAAAAAAAAAAAAAAoP///x/8BwAAAAAAAQAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v////////8DAAAAAAAAAAAAAACA////////DwD/BwAAAAAAAAAAAAAAAAAAAAAA8P///z/8DwAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAA/P////////8DAAAAAAAAAAAAAACA////////AwD/BwAAAAAAAAAAAAAAAAAAAAAA8P//////DwAAAAAAAAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P////////8BAAAAAAAAAAAAAAAA////////AwD/BwAAAAAAAAAAAAAAAAAAAAAA8P//////HwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P////////8BAAAAAAAAAAAAAAAA/v//////AQD/AwAAAAAAAAAAAAAAAAAAAAAA+P//////HwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P////////8BAAAAAAAAAAAAAAAA/v////9/AAD+AwAAAAAAAAAAAAAAAAAAAAAA+P//////PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8P////////8AAAAAAAAAAAAAAAAA/P////8fAAD+AwAAAAAAAAAAAAAAAAAAAAAA/v//////fwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8P///////38AAAAAAAAAAAAAAAAA/P////8fAAD+AQAIAAAAAAAAAAAAAAAAAADA/////////wEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8P///////38AAAAAAAAAAAAAAAAA+P////8/AAD/AQAAAAAAAAAAAAAAAAAAAAD+/////////wMAAABCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8P///////z8AAAAAAAAAAAAAAAAA+P////8/AID/AYAAAAAAAAAAAAAAAAAAAAD//////////wMAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8P///////z8AAAAAAAAAAAAAAAAA8P////9/AID/AAAAAAAAAAAAAAAAAAAAAMD//////////wcAAAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8P///////x8AAAAAAAAAAAAAAAAA4P////9/AID/AAAAAAAAAAAAAAAAAAAAAOD//////////wcAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P///////w8AAAAAAAAAAAAAAAAA4P////9/AID/AAAAAAAAAAAAAAAAAAAAAPj//////////z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P//////fwAAAAAAAAAAAAAAAAAA4P////9/AIB/AAAAAAAAAAAAAAAAAAAAAPD//////////z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P//////HwAAAAAAAAAAAAAAAAAA4P////9/AIB/AAAAAAAAAAAAAAAAAAAAAPj//////////38AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P//////AwAAAAAAAAAAAAAAAAAA4P////9/AIB/AAAAAAAAAAAAAAAAAAAAAPj///////////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P//////AQAAAAAAAAAAAAAAAAAA4P////8/AAA/AAAAAAAAAAAAAAAAAAAAAPj///////////8FAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P//////AAAAAAAAAAAAAAAAAAAAwP////8HAAAOAAAAAAAAAAAAAAAAAAAAAPD///////////8FAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P////9/AAAAAAAAAAAAAAAAAAAAwP////8BAAAAAAAAAAAAAAAAAAAAAAAAAPD///////////8DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P////9/AAAAAAAAAAAAAAAAAAAAwP////8DAAAAAAAAAAAAAAAAAAAAAAAAAPT///////////8DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/P////9/AAAAAAAAAAAAAAAAAAAAwP////8DAAAAAAAAAAAAAAAAAAAAAAAAAPj///////////8DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/P////9/AAAAAAAAAAAAAAAAAAAAgP////8DAAAAAAAAAAAAAAAAAAAAAAAAAPD///////////8DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/P////9/AAAAAAAAAAAAAAAAAAAAgP////8BAAAAAAAAAAAAAAAAAAAAAAAAAPD///////////8HAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/P////9/AAAAAAAAAAAAAAAAAAAAAP////8BAAAAAAAAAAAAAAAAAAAAAAAAAOD///////////8HAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v////8/AAAAAAAAAAAAAAAAAAAAAP7///8AAAAAAAAAAAAAAAAAAAAAAAAAAOD///////////8HAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v////8fAAAAAAAAAAAAAAAAAAAAAPz//38AAAAAAAAAAAAAAAAAAAAAAAAAAMD///////////8HAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v////8PAAAAAAAAAAAAAAAAAAAAAPz//z8AAAAAAAAAAAAAAAAAAAAAAAAAAMD///////////8HAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v////8NAAAAAAAAAAAAAAAAAAAAAPj//z8AAAAAAAAAAAAAAAAAAAAAAAAAAMD///////////8DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v////8BAAAAAAAAAAAAAAAAAAAAAPj//x8AAAAAAAAAAAAAAAAAAAAAAAAAAMD///////////8DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v////8BAAAAAAAAAAAAAAAAAAAAAPD//w8AAAAAAAAAAAAAAAAAAAAAAAAAAID///////////8DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v////8AAAAAAAAAAAAAAAAAAAAAAPD//wcAAAAAAAAAAAAAAAAAAAAAAAAAAID///8D//////8DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v////8AAAAAAAAAAAAAAAAAAAAAAOD//wMAAAAAAAAAAAAAAAAAAAAAAAAAAID//38A+P////8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v///38AAAAAAAAAAAAAAAAAAAAAAPD//wAAAAAAAAAAAAAAAAAAAAAAAAAAAID//wMA8P////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v///38AAAAAAAAAAAAAAAAAAAAAAPD/fwAAAAAAAAAAAAAAAAAAAAAAAAAAAID//wAA4Pf//38AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////x8AAAAAAAAAAAAAAAAAAAAAAOD/DwAAAAAAAAAAAAAAAAAAAAAAAAAAAMD/fwAAwPv//38AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////9x8AAAAAAAAAAAAAAAAAAAAAAMAPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMB/AAAAgPn//z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////jwcAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAfAAAAgOj//z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACA////HwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOD//x8AAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACA////HwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMb//w8AAAAAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADA////PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAID//w8AAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADA////fwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//w8AAAAAAKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADg////PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//w8AAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADg////HwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+/wcAAAAAAMAZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADg////DwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4fQAAAAAAAOAfAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADg////AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADA//8HAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADg//8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADg//8HAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADw//8HAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAAAAMABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADw/z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/gEAAAAAAPsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACg/z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/AEAAAAAgB8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADQ//8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+AAAAAAAgA8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADQ/z8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+AAAAAAAwAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADY/z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAA8AEAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADA/x8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/AMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADA/x8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAfwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADo/x8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADw/wMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADg/wEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAHwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADs/wEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACADwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD8/wMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4/w8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADo/w8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD8/wcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD8/wMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD8/wEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD6fwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD8PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD0PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADwPwAADwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD0XwAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACgewAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAegAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABg8wEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4gMAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA6L8AAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAoAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADIEwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB7AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOQXAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwP8AAAAAAAAAAAAAAPwH4A8AAADgzwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPkAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4v8BAAAAAAAAAOD/////8X8AwD/4//8DAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwD4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/P8/AAAAAAAA/////////48//v//////AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD8/////w8AAAD4////////////////////HgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOD///////8PAMD/////////////////////PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHxBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAP7///////8HAPD//////////////////////785AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/wLAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+gP////////8HAPz/////////////////////////HwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACn/8HAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAD8i/////////8DAP///////////////////////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMP8HAAAAAAAAAAAAAAAAAAAABAEEBCEAMMD//////////38A/v///////////////////////////wMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcfP4PAAAAAAAAAAAAAAAAABAGAP5//z+cAf////////////8D//////////////////////////////c/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAf/4/AAAAAAAAAAAAAAAAOA4A/v////////////////////+B////////////////////////////////AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB+//w/AAAAAAAAAAAAAAAA/v///////////////////////3/A////////////////////////////////PwAAAAAAAAAAAAAAAAAAAAAAAAAAAIC/AQAAAAAAevx/AAAAAAAAAAAAAAAA/v///////////////////////3/y////////////////////////////////DwAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAEIAAAAAAP5/AAAAAAAAAAAAAADI/////////////////////////z//////////////////////////////////DwAAAAAAAAAAAAAAAAAAAAAAAAAAAPw/9vkRgAMX8P/PAAAAAAAAAAAAAAD//////////////////////////7////////////////////////////////8/AAAAAAAAAAAAAAAAAAAAAAg+AAAAALz/////5z////8/AAAAAAAAAAAAQAD///////////////////////////////////////////////////////////8PAAAAAAAAAAAAAAAAAAAAAAA8ABwDAOD///////////8PAAAAAAAAAAAAQAD8//////////////////////////////////////////////////////////8DAAAAAAAAAAAAAAAAAAAHAP/g/w8GAAD///////////8LAAAAAAAAAAAAAPD//////////////////////////////////////////////////////////58AAAAAAAAAAAAAAAAAAP////////9/8B/4//////////8AAAAAAAAAAAAAAPj//////////////////////////////////////////////////////////wcAAAAAAAAAAAAAAACA/////////////////////////z8AAAAAAAAAAAAA/////////////////////////////////////////////////////////////x8AAAAAAAAAAAAAAMD3////////////////////////fwAAAAAAAAAAAAD//////////////////////////////////////////////////////////////x8AAAAAAAAAAAAAAGzg/////////////////////z8AAQAAAAAAAAAAAPj//////////////////////////////////////////////////////////////z8AAAAAAAAAAADwD8Lg/////////////////////38AAAAAAAAAAAAAwP///////////////////////////////////////////////////////////////38gAAAAAAAAAAD4/+////////////////////////8/AAAAAAAAAAAA+P////////////////////////////////////////////////////////////////8gAAAAAAAAAAAA+P///////////////////////QcAAAAAAADg/wAA//////////////////////////////////////////////////////////////////81AAAAAAAAAAYA////////////////////////wQcA4AEAAAD4HwAA/////////////////////////////////////////////////////////////////3cAAAAAAAAAgH8AAP//////////////////////HwAAHgMAAAD4/wOAD/D//////////////////////////////////////////////////////////////wEAAAAAAAAAAOADAID///////////////////////8AAAwAAAD8/wMAAAXg/////////////////////////////////////////////////////////////wAAAAAAAAAAAAAAAPj///////////////////////8AAAjgAeD/fwAAAPD/////////////////////////////////////////////////////////////PwAAAAAAAAAAAAAAAMD///////////////////////8BBwD8APgfAAAA/v///////////////////////////////////////////////////////////////wEAAAAAAAAAAADA/////////////////////////////wMAAAAAAOD//////////////////////////////////////////////////////////////////wEAAAAAAAAAAAAA8P///////////////////////////x8AAAAAAPj//////////////////////////////////////////////////////////////////x8AAAAAAAAAAAAA4P///////////////////////////w9gAPD/D/7//////////////////////////////////////////////////////////////////z8AAAAAAAAAAAAA+P////////////////////////////8HwP////////////////////////////////////////////////////////////////////////8fAAAAAAD8HwDA//////////////////////////////8f/P////////////////////////////////////////////////////////////////////////9/AAAAAAAA/////////////////////////////////////////////////////////////////////////////////////////////////////////////////wcAAAAAAP////////////////////////////////////////////////////////////////////////////////////////////////////////////////9/AAAA//8DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",_l=null;function h_(){let n=typeof atob=="function"?atob(If):Buffer.from(If,"base64").toString("binary");_l=new Uint8Array(n.length);for(let e=0;e<n.length;e++)_l[e]=n.charCodeAt(e)}function u_(n,e){if(_l||h_(),n=(n%720+720)%720,e<0||e>=360)return e>=360;let t=e*720+n;return(_l[t>>3]&1<<(t&7))!==0}function Df(n,e){return u_(Math.floor((e+180)/(360/720)),Math.floor((90-n)/(180/360)))}var jn=10,d_=jn+.12;function Lf(n,e){return n>15&&n<32&&e>-17&&e<58||n>-31&&n<-19&&e>117&&e<143||n>38&&n<46&&e>92&&e<112||n>-27&&n<-18&&e>15&&e<25||n>30&&n<37&&e>-117&&e<-104||n>24&&n<32&&e>58&&e<72}function hi(n,e,t){let i=Math.sin(n*12.9898+e*78.233+t*37.719)*43758.5453;return i-Math.floor(i)}function Nf(n){let e=new Wn,t=new ri(jn,30);t.deleteAttribute("normal"),t.deleteAttribute("uv"),t=Rf(t);let i=t.attributes.position,s=new Uint8Array(i.count),r=new D;for(let R=0;R<i.count;R++){r.fromBufferAttribute(i,R);let{lat:F,lon:H}=yl(r.x,r.y,r.z),V=Df(F,H)?1:0;s[R]=V;let G=V?jn+.13+hi(r.x,r.y,r.z)*.1+(F>72||F<-62?.06:0):jn-.02;r.setLength(G),i.setXYZ(R,r.x,r.y,r.z)}let a=t.index.array,A=t.toNonIndexed(),o=A.attributes.position,l=new Float32Array(o.count*3),c=new Ve;for(let R=0;R<a.length/3;R++){let F=s[a[R*3]]+s[a[R*3+1]]+s[a[R*3+2]],H=(o.getX(R*3)+o.getX(R*3+1)+o.getX(R*3+2))/3,V=(o.getY(R*3)+o.getY(R*3+1)+o.getY(R*3+2))/3,G=(o.getZ(R*3)+o.getZ(R*3+1)+o.getZ(R*3+2))/3,{lat:j,lon:W}=yl(H,V,G),te=hi(H,V,G),ie=j>72||j<-62||j>60&&W>-60&&W<-20;F===0?c.setHex(te<.5?4167631:4891094):F===1?c.setHex(ie?14280943:6471136):ie?c.setHex(te<.5?16054523:14937587):F===2?c.setHex(Lf(j,W)?15323026:15785120):Lf(j,W)?c.setHex(te<.5?15123068:14464108):Math.abs(j)<20?c.setHex(te<.5?5221966:6010970):Math.abs(j)>52?c.setHex(te<.5?6265436:6989157):c.setHex(te<.5?7913570:8833386);for(let Me=0;Me<3;Me++)l[(R*3+Me)*3]=c.r,l[(R*3+Me)*3+1]=c.g,l[(R*3+Me)*3+2]=c.b}A.setAttribute("color",new kt(l,3)),A.computeVertexNormals();let h=new bt(A,new Tn({vertexColors:!0,gradientMap:n}));e.add(h);let u=new bt(new ai(jn*1.06,40,24),new pn({color:10475775,transparent:!0,opacity:.16,side:nn,depthWrite:!1}));e.add(u);let d=[];for(let R=0;R<16;R++){let F=-55+hi(R,1,2)*120,H=-180+hi(R,3,4)*360,[V,G,j]=Ii(F,H,jn+1),W=new D(V,G,j),te=new fn().setFromUnitVectors(new D(0,1,0),W.clone().normalize());for(let ie=0;ie<3;ie++){let Me=new ri(.32+hi(R,ie,9)*.2,0),tt=new D((ie-1)*.42,0,(hi(R,ie,5)-.5)*.3).applyQuaternion(te);Me.applyMatrix4(new ct().compose(W.clone().add(tt),te,new D(1,.6,1))),d.push(Me)}}let g=new bt(ts(d),new Tn({color:16777215,gradientMap:n,transparent:!0,opacity:.92}));e.add(g);let m=new St(.035,.035,.55,5);m.translate(0,.275,0);let p=new ai(.16,10,8);p.translate(0,.62,0),m.deleteAttribute("uv"),p.deleteAttribute("uv");let f=ts([m,p]),x=new si(f,new Tn({color:16777215,gradientMap:n}),Ft.length),y=[],b=new ct,T=new D(0,1,0);Ft.forEach((R,F)=>{let[H,V,G]=Ii(R.lat,R.lon,d_),j=new D(H,V,G),W=new fn().setFromUnitVectors(T,j.clone().normalize());y.push({base:j,q:W,head:j.clone().add(j.clone().normalize().multiplyScalar(.62))}),b.compose(j,W,new D(1,1,1)),x.setMatrixAt(F,b),x.setColorAt(F,new Ve(16739166))}),e.add(x);let w=new bt(new It(.22,.7,8).translate(0,.35,0).rotateX(Math.PI),new Tn({color:8084735,gradientMap:n}));w.visible=!1,e.add(w);let P=new _t().setFromPoints(new Array(48).fill(0).map(()=>new D)),L=new Aa(P,new Ta({color:8084735,dashSize:.3,gapSize:.18}));L.visible=!1,e.add(L);let M=new Float32Array(700*3);for(let R=0;R<700;R++){let F=new D(hi(R,0,1)-.5,hi(R,2,3)-.5,hi(R,4,5)-.5).normalize().multiplyScalar(220+hi(R,6,7)*60);M.set([F.x,F.y,F.z],R*3)}let v=new oa(new _t().setAttribute("position",new kt(M,3)),new dr({color:16777215,size:1.4,sizeAttenuation:!1}));return e.add(v),{group:e,earth:h,clouds:g,pins:x,pinPos:y,paint(R,F,H,V=1){let G=new D;Ft.forEach((j,W)=>{let te=F.has(j.id),ie=j.id===H;G.setScalar(te?(ie?1.5:1)*V:1e-4),b.compose(y[W].base,y[W].q,G),x.setMatrixAt(W,b),x.setColorAt(W,new Ve(ie?8084735:R[j.id]?15909198:16739166))}),x.instanceMatrix.needsUpdate=!0,x.instanceColor.needsUpdate=!0},setGuess(R,F){if(R==null){w.visible=!1,L.visible=!1;return}let[H,V,G]=Ii(R,F,jn+.15);w.position.set(H,V,G),w.quaternion.setFromUnitVectors(new D(0,-1,0),w.position.clone().normalize().negate()),w.visible=!0},setArc(R,F){let H=new D(...Ii(R.lat,R.lon,1)),V=new D(...Ii(F.lat,F.lon,1)),G=P.attributes.position,j=H.angleTo(V);for(let W=0;W<48;W++){let te=W/47,ie=new D;j<1e-4?ie.copy(H):ie.copy(H).multiplyScalar(Math.sin((1-te)*j)/Math.sin(j)).add(V.clone().multiplyScalar(Math.sin(te*j)/Math.sin(j))),ie.normalize().multiplyScalar(jn+.2+Math.sin(te*Math.PI)*Math.min(3,j*2.2)),G.setXYZ(W,ie.x,ie.y,ie.z)}G.needsUpdate=!0,L.computeLineDistances(),L.visible=!0},warm(R){w.visible=R,L.visible=R,R&&L.computeLineDistances()},pick(R){let F=e.matrixWorld.clone().invert(),V=R.clone().applyMatrix4(F).intersectSphere(new Dn(new D,jn+.1),new D);return V?yl(V.x,V.y,V.z):null}}}var U={stone:14273972,sand:15258266,white:16052714,cream:15721416,iron:8088156,red:13125181,orange:15234094,gold:15909198,green:7061337,dark:4869980,wood:9067067,roof:4026255,copper:8373416,glass:10275296,snow:16777215,rock:10127994,redrock:13132860,pink:15181455,grass:8177770,water:5223385,brick:12084554,jade:5025674,mud:12159578,concrete:13223616};function f_(n,e){let t=n.index?n.toNonIndexed():n;for(let a of Object.keys(t.attributes))a!=="position"&&a!=="normal"&&t.deleteAttribute(a);let i=new Ve(e),s=t.attributes.position.count,r=new Float32Array(s*3);for(let a=0;a<s;a++)r[a*3]=i.r,r[a*3+1]=i.g,r[a*3+2]=i.b;return t.setAttribute("color",new kt(r,3)),t}var Di=class n{constructor(){this.parts=[],this.foot=[],this.moving=[]}piece(e,t,i,s,r){let a=new n;return r(a),this.moving.push({kind:e,x:t,y:i,z:s,geometry:a.merged()}),this}add(e,t,i=0,s=0,r=0,a){a=a||{};let A=f_(e,t);return A.applyMatrix4(new ct().compose(new D(i,s,r),new fn().setFromEuler(new Ln(a.rx||0,a.ry||0,a.rz||0)),new D(a.sx??a.s??1,a.sy??a.s??1,a.sz??a.s??1))),this.parts.push(A),this}box(e,t,i,s,r,a,A,o){return this.add(new Ei(e,t,i),s,r,a+t/2,A,o)}cyl(e,t,i,s,r,a,A,o=8,l){return this.add(new St(e,t,i,o),s,r,a+i/2,A,l)}cone(e,t,i,s,r,a,A=8,o){return this.add(new It(e,t,A),i,s,r+t/2,a,o)}sph(e,t,i,s,r,a,A=8,o=6){return this.add(new ai(e,A,o),t,i,s,r,a)}dome(e,t,i,s,r,a){return this.add(new ai(e,10,5,0,Math.PI*2,0,Math.PI/2),t,i,s,r,a)}block(e,t,i){return this.foot.push({x:e,z:t,r:i}),this}merged(){return ts(this.parts)}},Uf={lattice(n){for(let[e,t]of[[-1,-1],[1,-1],[-1,1],[1,1]])n.add(new St(.18,.32,4,4),U.iron,e*1.3,2,t*1.3,{rz:e*.28,rx:-t*.28});n.box(3.2,.35,3.2,U.iron,0,3.8,0).cyl(.55,.9,4,U.iron,0,4.1,0,4).box(1.5,.25,1.5,U.iron,0,8,0).cyl(.18,.45,3.6,U.iron,0,8.2,0,4).cyl(.04,.08,.9,U.dark,0,11.8,0,4),n.add(new qn(1.1,.12,4,12,Math.PI),U.iron,0,2.2,1.55),n.block(0,0,2.2)},clocktower(n){n.box(2.2,7,2.2,U.cream,0,0,0).box(2.5,2.4,2.5,U.cream,0,7,0);for(let e of[0,Math.PI/2,Math.PI,-Math.PI/2])n.add(new St(.9,.9,.12,14),U.white,Math.sin(e)*1.27,8.2,Math.cos(e)*1.27,{rx:Math.PI/2,rz:0,ry:e});for(let e of[0,Math.PI/2,Math.PI,-Math.PI/2])n.box(.08,.6,.08,U.dark,Math.sin(e)*1.35,8.1,Math.cos(e)*1.35);n.cone(1.8,3,U.roof,0,9.4,0,4,{ry:Math.PI/4}).cyl(.05,.05,1,U.gold,0,12.4,0,4),n.box(6,2,2.4,U.cream,-3.6,0,.6),n.block(0,0,1.8).block(-3.6,.6,1.8)},liftbridge(n){n.box(14,.3,4,U.water,0,-.25,0);for(let e of[-3,3]){n.box(2,6,2,U.stone,e,0,0);for(let t of[-.8,.8])for(let i of[-.8,.8])n.cone(.25,1.2,U.roof,e+t,6,i,4)}n.piece("liftL",-2,1.75,0,e=>e.box(2,.3,1.6,U.roof,1,-.15,0)).piece("liftR",2,1.75,0,e=>e.box(2,.3,1.6,U.roof,-1,-.15,0)),n.box(4,.4,.6,U.roof,0,5,.6).box(4,.4,.6,U.roof,0,5,-.6),n.box(3,.3,1.6,U.roof,-5.5,1.5,0).box(3,.3,1.6,U.roof,5.5,1.5,0),n.block(-3,0,1.6).block(3,0,1.6).block(0,0,1.4)},arena(n){for(let t=0;t<18;t++){let i=t/18*Math.PI*2,s=t<12?4:2.4;if(n.box(1.25,s,.7,U.stone,Math.sin(i)*4.2,0,Math.cos(i)*3.4,{ry:i}),t<12)for(let r of[.4,1.8,3.1])n.box(.55,.8,.75,9075300,Math.sin(i)*4.25,r,Math.cos(i)*3.45,{ry:i})}n.cyl(3.2,3.2,.2,U.sand,0,0,0,16,{sz:.8}),n.block(0,0,4.4)},leaning(n){for(let t=0;t<7;t++)n.cyl(1.2,1.2,1,t%2?U.white:U.cream,Math.sin(.08)*t,t*1.05,0,12,{rz:-.08});n.cyl(.9,.9,.9,U.white,Math.sin(.08)*7.3,7.3,0,12,{rz:-.08}),n.box(5,1.6,3,U.white,-4.5,0,1.5).cone(1.6,1,U.red,-4.5,1.6,1.5,4,{ry:Math.PI/4,sx:1.6}),n.block(.3,0,1.6).block(-4.5,1.5,2.4)},spires(n){n.box(6,3,3,U.sand,0,0,0);let e=[[-2.2,1,7],[-.8,1,8],[.8,1,8],[2.2,1,7],[0,-.6,10]];for(let[t,i,s]of e)n.cyl(.35,.55,s,U.sand,t,0,i,6),n.cone(.45,1.6,10211434,t,s,i,6),n.sph(.25,U.orange,t,s+1.7,i);n.block(0,0,3.4)},temple(n){n.box(7,.6,4,U.stone,0,0,0).box(6.6,.3,3.6,U.stone,0,.6,0);for(let e=0;e<8;e++)for(let t of[-1.6,1.6])n.cyl(.22,.25,2.8,U.white,-2.9+e*.83,.9,t,8);for(let e of[-2.9,2.9])for(let t of[-.5,.5])n.cyl(.22,.25,2.8,U.white,e,.9,t,8);n.box(6.8,.5,3.8,U.stone,0,3.7,0).add(new St(2,2,6.8,3,1),U.stone,0,4.5,0,{rz:Math.PI/2,sy:1,sx:.4}),n.block(0,0,3.8)},stones(n){for(let t=0;t<10;t++){let i=t/10*Math.PI*2;n.box(.8,2.6,.5,U.rock,Math.sin(i)*3.2,0,Math.cos(i)*3.2,{ry:i}),t%2===0&&n.box(1.9,.45,.55,U.rock,Math.sin(i+.31)*3.2,2.6,Math.cos(i+.31)*3.2,{ry:i+.31+Math.PI/2})}n.box(.9,3.2,.6,U.rock,-.6,0,0).box(.9,3.2,.6,U.rock,.6,0,0).box(2.2,.5,.65,U.rock,0,3.2,0);for(let t=0;t<10;t++){let i=t/10*Math.PI*2;n.block(Math.sin(i)*3.2,Math.cos(i)*3.2,.6)}n.block(0,0,1.3)},castle(n){n.box(5,4,3,U.white,0,0,0).cone(2.6,2,U.roof,0,4,0,4,{ry:Math.PI/4,sz:.65});for(let[e,t,i]of[[-2.6,1.2,6],[2.6,1.2,5],[1.2,-1.6,7.5],[-1.5,-1.4,4.5]])n.cyl(.7,.7,i,U.white,e,0,t,10),n.cone(.85,2,U.roof,e,i,t,10);n.box(.9,1.4,.2,U.wood,0,0,1.55),n.block(0,0,3.4)},gate(n){n.box(9,.5,2.6,U.stone,0,0,0);for(let e=0;e<6;e++)n.cyl(.32,.36,4,U.stone,-3.6+e*1.44,.5,0,10);n.box(9,1.2,2.6,U.stone,0,4.5,0).box(2.2,.5,1,U.copper,0,5.7,0);for(let e=0;e<4;e++)n.box(.32,.9,.7,U.copper,-.75+e*.5,6.2,0);n.box(.6,.9,1,U.copper,.9,6.2,0);for(let e of[-3.6,-2.16,-.72,.72,2.16,3.6])n.block(e,0,.6)},onion(n){n.box(4,3,4,U.brick,0,0,0);let e=[[0,0,7,U.gold,1],[-1.6,-1.6,4.4,U.green,.8],[1.6,-1.6,4.4,U.red,.8],[-1.6,1.6,4.4,U.roof,.8],[1.6,1.6,4.4,14725692,.8]];for(let[t,i,s,r,a]of e)n.cyl(a*.7,a*.8,s,U.brick,t,0,i,8),n.sph(a,r,t,s+a*.7,i,{sy:1.2}),n.cone(a*.55,a*1.1,r,t,s+a*1.4,i,8),n.cyl(.04,.04,.6,U.gold,t,s+a*2.4,i,4);n.block(0,0,3)},abbeyisle(n){n.add(new It(4.6,5,9),U.rock,0,2.5,0),n.box(2.8,1.5,2,U.stone,0,3.2,0).cyl(.4,.5,2.5,U.stone,0,4.6,0,6).cone(.5,2.2,U.dark,0,7.1,0,6).sph(.15,U.gold,0,9.4,0);for(let e=0;e<6;e++){let t=e*1.05;n.box(.9,.9,.9,U.cream,Math.sin(t)*2.7,1.2,Math.cos(t)*2.7).cone(.7,.6,U.roof,Math.sin(t)*2.7,2.1,Math.cos(t)*2.7,4)}n.block(0,0,4.4)},lake(n){n.cyl(4.6,4.6,.12,U.water,0,.02,-.5,18,{sx:1.1}),n.cyl(.9,1.1,.4,U.grass,.8,0,-1,8).box(.9,1.2,.9,U.cream,.8,.4,-1).box(.7,.8,.7,U.cream,.8,1.6,-1).cone(.6,.5,U.roof,.8,2.4,-1,4,{ry:Math.PI/4});for(let e=0;e<7;e++)n.box(.55,.25,.9,U.red,-3.6+e*.5,.2+Math.sin(e/6*Math.PI)*.7,2.6);n.cyl(.25,.3,2.4,U.wood,-2.6,0,-3).sph(1.1,U.green,-2.6,2.8,-3),n.block(-2.6,-3,.4),n.block(0,-.5,4.6)},handbridge(n){for(let t of[-2.4,2.4]){n.box(1.6,3,1.6,9080710,t,0,0);for(let i=0;i<4;i++)n.add(new zt(.22,1.2,3,6),9080710,t-.55+i*.37,3.7,.6,{rx:.5});n.add(new zt(.24,.8,3,6),9080710,t+(t<0?.9:-.9),3.2,.2,{rz:t<0?-.8:.8})}let e=14;for(let t=0;t<e;t++){let i=-.7+t/(e-1)*1.4;n.box(.9,.18,1.3,U.gold,Math.sin(i)*5,4.3,Math.cos(i)*5-5,{ry:i})}for(let[t,i]of[[-4,-2],[3.6,-2.5],[0,-3.6]])n.cyl(.25,.3,1.6,U.wood,t,0,i),n.sph(1,U.green,t,2.2,i),n.block(t,i,.4);n.block(-2.4,0,1.3).block(2.4,0,1.3)},karst(n){n.cyl(5,5,.1,4171151,0,.02,0,16);for(let[e,t,i,s]of[[-2.5,-1,5,1.2],[1,-2,6.5,1.3],[3,1,4,1],[-.5,1.6,3.2,.9],[-3.4,2,2.6,.7]])n.cyl(s*.8,s,i,U.rock,e,0,t,7),n.dome(s*.85,U.green,e,i,t,{sy:.6});n.piece("sail",1.5,.1,3.4,e=>e.box(1.4,.4,.6,U.wood,0,0,0).box(.08,1.8,.08,U.wood,0,.4,0).box(.9,1.1,.05,U.red,.1,.8,0).box(.6,.8,.05,U.red,-.6,.7,0)),n.block(0,0,4.4)},wall(n){let e=[];for(let t=0;t<=16;t++){let i=t/16;e.push([-6+i*12,Math.sin(i*Math.PI*2)*2.4,.4+Math.sin(i*Math.PI)*1.6])}for(let t=0;t<e.length-1;t++){let[i,s,r]=e[t],[a,A,o]=e[t+1],l=Math.hypot(a-i,A-s),c=Math.atan2(A-s,a-i);n.box(l+.1,1.3+Math.max(r,o),1,U.stone,(i+a)/2,0,(s+A)/2,{ry:-c}),n.foot.push({x:(i+a)/2,z:(s+A)/2,r:.8})}for(let t of[3,9,15]){let[i,s,r]=e[t];n.box(1.8,3.2+r,1.8,U.stone,i,0,s).cone(1.4,.8,U.dark,i,3.2+r,s,4,{ry:Math.PI/4})}},palace(n){n.box(9,.6,5,U.white,0,0,0).box(8,.5,4.4,U.white,0,.6,0).box(7,2.2,3.4,U.red,0,1.1,0),n.add(new St(.1,5.3,1.8,4,1),U.gold,0,4.2,0,{ry:Math.PI/4,sz:.62}),n.add(new St(.1,4.2,1.2,4,1),U.gold,0,5.4,0,{ry:Math.PI/4,sz:.62}),n.box(4.2,2,.6,U.red,-3.4,0,4.2).box(4.2,2,.6,U.red,3.4,0,4.2).box(2.8,.7,.8,U.gold,0,2,4.2).box(.4,2,.6,U.red,-1.2,0,4.2).box(.4,2,.6,U.red,1.2,0,4.2),n.block(0,0,4.4);for(let e of[-5,-4,-3,-2,-1.2,1.2,2,3,4,5])n.block(e,4.2,.55)},volcano(n){n.add(new It(5.5,7,12),8030874,0,3.5,-1),n.add(new It(2.4,3,12),U.snow,0,5.65,-1),n.cyl(.6,.6,.1,10134445,0,7.1,-1,12);for(let[e,t]of[[-4,3],[-2.6,4.2],[4,3.4]])n.cyl(.2,.25,1,U.wood,e,0,t),n.cone(.9,1.4,15902659,e,1,t,7),n.block(e,t,.5);n.block(0,-1,5.2)},torii(n){for(let e=0;e<8;e++){let t=3-e*1,i=e*.35;n.box(.25,3,.25,U.orange,-1.2,i,t).box(.25,3,.25,U.orange,1.2,i,t).box(3.3,.28,.4,U.orange,0,i+3,t).box(3.7,.22,.45,U.dark,0,i+3.3,t).box(2.6,.2,.25,U.orange,0,i+2.4,t),n.box(2.2,.35,.95,U.stone,0,i,t),n.foot.push({x:-1.2,z:t,r:.3},{x:1.2,z:t,r:.3})}n.add(new It(5,4,8),U.green,0,2,-6.5);for(let e of[-2,2])n.box(.5,1,.5,U.stone,e,0,4.2).sph(.35,U.white,e,1.25,4.2)},tajdome(n){n.box(7,.6,7,U.white,0,0,0).box(4.2,3.6,4.2,U.white,0,.6,0);for(let[e,t]of[[-1.5,-1.5],[1.5,-1.5],[-1.5,1.5],[1.5,1.5]])n.dome(.6,U.white,e,4.2,t).cyl(.5,.5,.4,U.white,e,4.2,t,8);n.cyl(1.5,1.5,.8,U.white,0,4.2,0,12).sph(1.8,U.white,0,5.8,0,{sy:1.15},12,8).cone(.3,1.2,U.gold,0,7.6,0,8);for(let[e,t]of[[-3.1,-3.1],[3.1,-3.1],[-3.1,3.1],[3.1,3.1]])n.cyl(.25,.32,5.5,U.white,e,.6,t,8).dome(.35,U.white,e,6.1,t);n.box(.9,.05,5,U.water,0,.02,6.5),n.block(0,0,3.6)},angkor(n){n.box(8,1,8,10129272,0,0,0).box(6,1,6,10129272,0,1,0).box(4,1,4,10129272,0,2,0);let e=[[0,0,4],[-2.5,-2.5,2.4],[2.5,-2.5,2.4],[-2.5,2.5,2.4],[2.5,2.5,2.4]];for(let[t,i,s]of e){let r=t===0?3:2;n.cyl(.5,.9,s,9076840,t,r,i,8),n.sph(.75,9076840,t,r+s,i,{sy:1.5}),n.cone(.35,1,9076840,t,r+s+.6,i,8)}n.cyl(6,6,.08,U.water,0,.02,0,16,{sx:1.05}),n.block(0,0,5.4)},twin(n){for(let e of[-1.6,1.6]){for(let t=0;t<6;t++)n.cyl(.95-t*.12,1-t*.12,1.8,t%2?U.glass:U.concrete,e,t*1.8,0,8);n.cone(.3,2.2,U.concrete,e,10.8,0,8).cyl(.03,.03,1,U.dark,e,13,0,4)}n.box(2.2,.35,.5,U.concrete,0,5.2,0),n.block(-1.6,0,1.1).block(1.6,0,1.1)},skyship(n){for(let e of[-2.6,0,2.6])n.add(new Ei(1.4,7,1.6),U.concrete,e,3.5,0,{rz:e*.02});n.box(8.6,.45,1.8,U.white,.6,7,0).box(1.4,.5,1.4,U.green,-1,7.45,0).box(3,.1,1.2,U.water,1.8,7.45,0),n.add(new It(.9,1.6,4),U.white,5.1,7.25,0,{rz:-Math.PI/2,sy:1,sx:.5}),n.block(-2.6,0,1.1).block(0,0,1.1).block(2.6,0,1.1)},needle(n){let e=[[1.4,3],[1.15,3],[.9,3],[.65,2.5],[.42,2]],t=0;for(let[i,s]of e)n.cyl(i*.85,i,s,U.glass,0,t,0,6),n.cyl(i*.5,i*.6,s,U.concrete,i*.8,t,0,6),t+=s;n.cyl(.05,.25,3.2,U.concrete,0,t,0,6),n.block(0,0,1.6)},carved(n){n.box(9,9,2.4,U.pink,0,0,-2),n.box(5.4,.3,.4,13668216,0,3.2,-.6).add(new St(.1,2.9,1.1,3,1),13668216,0,3.9,-.6,{ry:Math.PI/2,sz:.15});for(let e=0;e<6;e++)n.cyl(.22,.25,3.2,14196874,-2.2+e*.88,0,-.6,8);n.box(1.2,2.6,.2,8014394,0,0,-.75),n.cyl(.6,.6,1.6,14196874,0,4.8,-.6,10).cone(.6,.7,14196874,0,6.4,-.6,10);for(let e of[-1.9,1.9])n.box(1.2,1.6,.4,14196874,e,4.6,-.6);n.box(3,9,6,U.pink,-6,0,0).box(3,9,6,U.pink,6,0,0),n.block(0,-2.2,1.6).block(-3,-2.2,1.6).block(3,-2.2,1.6).block(-6,0,2.5).block(6,0,2.5)},pyramids(n){for(let[e,t,i]of[[-1.5,-1,6],[3.5,-3.2,4.8],[-4.8,2.4,2.8]])n.add(new It(i*.72,i*.85,4),U.sand,e,i*.425,t,{ry:Math.PI/4});n.box(.8,1.3,2.4,U.sand,3.6,0,3).box(.9,.9,.8,U.sand,3.6,1,4).box(.95,.4,.5,3960752,3.6,1.6,3.85),n.block(-1.5,-1,4).block(3.5,-3.2,3.3).block(-4.8,2.4,2).block(3.6,3.4,1)},falls(n){n.box(12,4,3,U.rock,0,0,-3).box(12,.2,2.4,U.water,0,4,-3);for(let e=0;e<5;e++)n.box(1.6,4,.2,14086651,-4.4+e*2.2,0,-1.4);n.cyl(5.5,5.5,.1,U.water,0,.02,1,16,{sz:.45});for(let e=0;e<6;e++)n.sph(.6,16777215,-5+e*2,.6,-.8,{sy:.6});for(let[e,t]of[[-5,-3],[-2.4,-3.4],[1.5,-3],[4.4,-3.4]])n.cyl(.15,.2,1,U.wood,e,4,t),n.sph(.8,U.green,e,5.4,t);n.block(-4,-2.5,2).block(0,-2.5,2).block(4,-2.5,2).block(0,.6,2.2)},snowpeak(n){n.add(new It(6,6,9),9075304,0,3,-1.5).add(new St(1.6,2.6,1.4,9),U.snow,0,5.3,-1.5).add(new St(1.6,1.6,.1,9),U.snow,0,6,-1.5);for(let[e,t]of[[-4,3],[3.6,3.6],[-1,4.6]])n.cyl(.18,.25,1.6,U.wood,e,0,t),n.cyl(1.4,.2,.5,8367695,e,1.6,t,7),n.block(e,t,.5);n.block(0,-1.5,5.6)},mesa(n){n.add(new St(5.2,6.4,4.5,10),9076586,0,2.25,-2,{sx:1.3,sz:.6}),n.add(new St(5.6,5.4,.7,10),16185078,0,4.6,-2,{sx:1.3,sz:.6});for(let e=0;e<4;e++)n.box(.7,1.3,.2,16185078,-3+e*2,3.4,1.4);for(let[e,t]of[[-3,3],[2,3.6],[4,2.4]])n.box(.9,.7,.9,U.white,e,0,t).cone(.8,.5,U.red,e,.7,t,4).block(e,t,.7);n.block(0,-2,5.6)},mudmosque(n){n.box(8,3.5,4,U.mud,0,0,0);for(let e of[-2.6,0,2.6]){n.box(1.4,6,1.4,U.mud,e,0,1.4),n.cone(.7,1.1,U.mud,e,6,1.4,4,{ry:Math.PI/4}),n.sph(.25,16051158,e,7.3,1.4);for(let t=1;t<6;t+=1.1)n.box(1.8,.1,.1,U.wood,e,t,1.6)}for(let e=0;e<9;e++)n.box(.4,4.2,.4,U.mud,-3.8+e*.95,0,-2);n.block(0,0,4.2)},liberty(n){n.box(3.6,1.6,3.6,U.stone,0,0,0).box(2.2,2.6,2.2,U.stone,0,1.6,0),n.cyl(.6,1,3.4,U.copper,0,4.2,0,8).sph(.55,U.copper,0,8.1,0);for(let e=0;e<7;e++)n.cone(.09,.5,U.copper,Math.cos(e*.5-1.5)*.55,8.5,Math.sin(e*.5-1.5)*.15,4,{rz:-(e*.5-1.5)*.6});n.add(new St(.16,.2,2.2,6),U.copper,.75,8.6,0,{rz:-.15}).cone(.25,.5,U.gold,.95,9.7,0,8).sph(.25,16765562,.95,10.3,0),n.box(.5,.9,.25,U.copper,-.75,6,.4,{rz:.3}),n.block(0,0,2.6)},suspension(n){n.box(16,.3,4,U.water,0,-.25,0),n.box(16,.3,1.5,U.orange,0,1.8,0);for(let t of[-4,4]){for(let i of[-.6,.6])n.box(.4,7,.4,U.orange,t,0,i);n.box(.4,.4,1.6,U.orange,t,4,0).box(.4,.4,1.6,U.orange,t,6.5,0)}for(let t of[-.6,.6])for(let s=0;s<20;s++){let r=-8+s/20*16,a=-8+(s+1)/20*16,A=e(r),o=e(a);n.add(new St(.06,.06,Math.hypot(a-r,o-A),4),U.orange,(r+a)/2,(A+o)/2,t,{rz:Math.PI/2+Math.atan2(o-A,a-r)}),s%2===0&&n.box(.04,Math.max(.1,A-2.1),.04,U.orange,r,2.1,t)}function e(t){let i=Math.abs(t);return i<=4?2.4+4.6*(i/4)**2:7-(i-4)*1.1}n.block(-4,0,.9).block(4,0,.9)},canyon(n){let e=[13132860,14715468,11686970,15245408,10504756];for(let t of[-1,1])for(let i=0;i<5;i++)n.box(5-i*.5,1,9,e[i],t*(3.6+i*.25),i,-1);n.box(2,.1,9,U.water,0,.05,-1),n.add(new St(.9,1.4,3.5,6),13660224,0,1.75,-3).add(new St(1.1,.9,.5,6),15245408,0,3.75,-3),n.block(-4.4,-1,2.6).block(4.4,-1,2.6).block(-4.4,-4,2.6).block(4.4,-4,2.6).block(-4.4,2,2.6).block(4.4,2,2.6).block(0,-3,1.4)},cntower(n){n.add(new St(.25,.6,8,3),U.concrete,0,4,0),n.cyl(1.2,.9,.9,U.concrete,0,7.6,0,12).cyl(1.3,1.3,.5,U.glass,0,8.1,0,12).cyl(.5,.5,.6,U.concrete,0,9.4,0,8).cyl(.06,.2,3.2,U.white,0,10,0,6).sph(.12,U.red,0,13.3,0),n.block(0,0,1.1)},steppyramid(n){for(let e=0;e<9;e++)n.box(8-e*.75,.6,8-e*.75,e%2?13218956:12560250,0,e*.6,0);n.box(2.2,1.6,2.2,11770476,0,5.4,0).box(1,1,.2,U.dark,0,5.4,1.12),n.box(1.6,5.4,1.4,13745556,0,0,3.4,{rx:-.62}),n.sph(.4,U.jade,-.6,.4,4.3).sph(.4,U.jade,.6,.4,4.3),n.block(0,0,4.8)},armsout(n){n.add(new It(5,4,9),U.green,0,2,-1),n.box(1.2,1.2,1.2,U.stone,0,4,-1).cyl(.5,.75,3.2,U.white,0,5.2,-1,8).box(4.6,.55,.5,U.white,0,7.6,-1).sph(.38,U.white,0,8.6,-1),n.block(0,-1,4.6)},terraces(n){for(let e=0;e<5;e++)n.box(10-e*1.6,.7,7-e*1,e%2?9224298:7910490,0,e*.7,-1);for(let[e,t,i]of[[-2.4,-1.6,2.1],[-1,-1.8,2.8],[1,-1,2.8],[2.6,-.4,2.1],[0,.4,2.1]])n.box(.9,.7,.9,U.stone,e,i,t).cone(.75,.6,13214282,e,i+.7,t,4,{ry:Math.PI/4});n.add(new It(2.6,8,7),5933642,2.2,4,-5.4).add(new It(.8,1.4,7),6986330,2.2,8.5,-5.4),n.block(0,-1,4.6)},moai(n){n.box(9,.8,2,U.rock,0,0,-1);for(let e=0;e<5;e++){let t=-3.4+e*1.7,i=2.6+e%2*.4;n.box(1.1,i,.9,7234648,t,.8,-1).box(1.2,.5,1.2,7234648,t,.8+i-.1,-.85).box(.35,.8,.35,6182218,t,.8+i*.55,-.45),e===2&&n.cyl(.55,.55,.5,U.redrock,t,.8+i+.4,-1,8)}n.block(0,-1,4.6)},shells(n){n.box(9,1,5,13934714,0,0,0);let e=[[-2.6,.9,4.5],[-.4,.9,5.4],[1.8,.9,4.8],[3.6,.9,3.4]];for(let[t,i,s]of e)n.add(new It(1.7,s,3,1,!1,0,Math.PI),U.white,t,i+s/2,.4,{rx:.25,ry:Math.PI/2+.2}),n.add(new It(1.4,s*.8,3,1,!1,0,Math.PI),15525850,t-.9,i+s*.4,.4,{rx:.25,ry:-Math.PI/2+.2});n.box(14,.12,3,U.water,0,.02,4),n.block(0,0,4.6)},rock(n){n.add(new ai(4,10,6,0,Math.PI*2,0,Math.PI/2),U.redrock,0,0,-1,{sx:1.6,sy:.85});for(let e=0;e<6;e++)n.box(.15,2.8,.05,11030574,-4+e*1.6,.1,2.7-Math.abs(e-2.5)*.5,{ry:(e-2.5)*.18});for(let[e,t]of[[-6,3],[5.6,2.6],[-3,4.8]])n.sph(.6,10134378,e,.4,t,{sy:.6});n.block(0,-1,5.6).block(-3.5,-1,4).block(3.5,-1,4)},fiord(n){n.cyl(5,5,.1,3116976,0,.02,.5,16,{sx:.7});for(let e of[-1,1])n.add(new It(3.6,9,6),4160074,e*4.6,4.5,-2,{sx:.8}),n.add(new It(1,1.6,6),U.snow,e*4.6,8.3,-2);n.add(new It(2.8,7,6),4885078,0,3.5,-5),n.box(.5,6,.1,14086651,-2.6,.1,-1.5,{rz:.15}).box(.4,5,.1,14086651,2.8,.1,-1.2,{rz:-.15}),n.piece("sail",.6,.1,1.9,e=>e.box(1.6,.4,.6,U.white,0,0,0).box(.6,.4,.5,U.red,0,.4,0)),n.block(-4.6,-2,3).block(4.6,-2,3).block(0,-5,2.6).block(0,.5,2.4)}},sw=Object.keys(Uf),Ch=new Set(["pyramids","carved","rock","canyon","needle","mudmosque"]);function Ff(n,e=Math.random){let t=new Di,i=Ch.has(n.kind),s=n.lat>54,r=i?15255946:s?11130252:U.grass;t.add(new St(13,11.5,2.4,22),i?13214826:9071178,0,-1.4,0),t.add(new St(13.6,13,.5,22),U.sand,0,-.42,0),t.add(new St(12.6,12.6,.3,22),r,0,-.15,0);for(let o=0;o<6;o++)t.add(new St(.7,.7,.08,7),15260864,.6+Math.sin(o)*.3,.02,11-o*1.3);t.box(2,.25,3,U.wood,0,-.05,13.6);for(let o of[-.8,.8])for(let l of[12.6,14.8])t.cyl(.12,.12,1.2,U.wood,o,-.9,l,5);t.cyl(.1,.1,1.5,U.wood,gt.x,0,gt.z,5).box(1.6,.9,.12,16181185,gt.x,1.2,gt.z,{ry:-.4}).box(1.75,.08,.16,U.wood,gt.x,2.1,gt.z,{ry:-.4}),t.cyl(.08,.08,1,U.wood,-gt.x,0,gt.z+.4,5).box(.5,.45,.7,U.red,-gt.x,1,gt.z+.4);let a=[];for(let o=0;o<26;o++){let l=e()*Math.PI*2,c=9.4+e()*2.6,h=Math.sin(l)*c,u=Math.cos(l)*c;if(u>7&&Math.abs(h)<3.5)continue;a.push([h,u]);let d=e();if(d<.45)i?t.cyl(.25,.3,1.6,6987850,h,0,u,6).cyl(.15,.15,.7,6987850,h+.35,.6,u,5):s?t.cyl(.12,.15,.6,U.wood,h,0,u,5).cone(.8,1.8,4160074,h,.5,u,6).cone(.4,.5,U.snow,h,2,u,6):t.cyl(.14,.18,.9,U.wood,h,0,u,5).add(new ri(.9,0),e()<.5?6270542:8175714,h,1.5,u),t.block(h,u,.6);else if(d<.65)t.add(new da(.4+e()*.3,0),12103844,h,.2,u);else for(let g=0;g<3;g++)t.sph(.12,[16748454,16765286,16777215,11771355][(o+g)%4],h+g*.25,.15,u+g%2*.2,null,5,4)}let A=new Di;return Uf[n.kind](A),t.foot.push(...A.foot),t.block(gt.x,gt.z,.5).block(-gt.x,gt.z+.4,.5),{geometry:t.merged(),landmark:A.merged(),moving:A.moving,foot:t.foot}}var gt={x:2.6,z:7.2},bl={x:-gt.x,z:gt.z+.4},Li={x:.4,z:10.8};function Ml(n,e){return e>12.1&&Math.abs(n)<1?.2:0}function ui(n,e,t){if(!(t>11.5&&t<15&&Math.abs(e)<.95)&&Math.hypot(e,t)>12.3)return!0;for(let s of n)if((e-s.x)**2+(t-s.z)**2<(s.r+.35)**2)return!0;return!1}var Ke=(n,e,t={})=>({verb:n,fx:e,...t}),Qe=(n,e)=>({animal:n,name:e}),kf={eiffel:[Ke("Light it up","sparkle",{sky:"night",colors:[16771496,16777215]}),Qe("poodle","Coco")],bigben:[Ke("Ring the bell","rings",{sound:"bell"}),Qe("corgi","Biscuit")],towerbridge:[Ke("Raise the bridge","lift",{sound:"whoosh"}),Qe("fox","Rusty")],colosseum:[Ke("Hear the crowd","confetti",{colors:[13715803,15909198,16777215]}),Qe("cat","Luna")],pisa:[Ke("Give it a push","lean",{sound:"boing"}),Qe("pigeon","Pippo")],sagrada:[Ke("Let the colours in","sparkle",{colors:[16736109,16761713,4704687,6000111,11955711]}),Qe("lizard","Gala")],parthenon:[Ke("Watch the sunset","sun",{sky:"warm"}),Qe("owl","Sophia")],stonehenge:[Ke("Call the sunrise","sun",{sky:"warm"}),Qe("sheep","Pebble")],neuschwanstein:[Ke("Start the fireworks","fireworks",{sky:"night"}),Qe("swan","Elsa")],brandenburg:[Ke("Light the gate","sparkle",{sky:"night",colors:[16765562,16774096]}),Qe("bear","Bruno")],stbasil:[Ke("Let it snow","snow"),Qe("cat","Misha")],montstmichel:[Ke("Call the tide","tide",{sound:"wave"}),Qe("sheep","Marin")],hoankiem:[Ke("Float the lanterns","lanterns",{sky:"night"}),Qe("turtle","R\xF9a")],goldenbridge:[Ke("Bring the clouds","mist",{sound:"wave"}),Qe("monkey","Bao")],halong:[Ke("Sail the boat","sail",{sound:"wave"}),Qe("crab","Snip")],greatwall:[Ke("Light the beacons","lanterns",{sky:"night"}),Qe("panda","Bamboo")],forbidden:[Ke("Light the lanterns","lanterns",{sky:"night"}),Qe("cat","Ginger")],fuji:[Ke("Bring the blossoms","petals"),Qe("monkey","Yuki")],fushimi:[Ke("Ring the shrine bell","rings",{sound:"bell"}),Qe("fox","Kiko")],taj:[Ke("Wait for sunrise","sun",{sky:"warm"}),Qe("elephant","Moti")],angkor:[Ke("Call the sunrise","sun",{sky:"warm"}),Qe("monkey","Dara")],petronas:[Ke("Light the towers","sparkle",{sky:"night",colors:[16777215,12576511]}),Qe("hornbill","Beaky")],marinabay:[Ke("Start the light show","fireworks",{sky:"night"}),Qe("otter","Splash")],burj:[Ke("Start the fountain","splash",{sound:"wave"}),Qe("camel","Dune")],petra:[Ke("Light the candles","sparkle",{sky:"night",colors:[16757850,16767370],low:!0}),Qe("camel","Rosie")],giza:[Ke("Bring out the stars","stars",{sky:"night"}),Qe("camel","Cairo")],victoria:[Ke("Find the rainbow","rainbow",{sound:"wave"}),Qe("elephant","Tembo")],kilimanjaro:[Ke("Let it snow","snow"),Qe("giraffe","Twiga")],tablemtn:[Ke("Lay the cloud cloth","mist",{sound:"wave"}),Qe("penguin","Waddle")],djenne:[Ke("Call the birds","birds",{sound:"chirp"}),Qe("goat","Kola")],liberty:[Ke("Light the torch","sparkle",{sky:"night",colors:[16765562,16777215]}),Qe("squirrel","Nutmeg")],goldengate:[Ke("Roll in the fog","mist",{sound:"wave"}),Qe("sealion","Barker")],grandcanyon:[Ke("Shout hello","rings",{sound:"echo"}),Qe("bighorn","Clip")],cntower:[Ke("Light the tower","sparkle",{sky:"night",colors:[16736109,16777215,6000111]}),Qe("raccoon","Bandit")],niagara:[Ke("Find the rainbow","rainbow",{sound:"wave"}),Qe("beaver","Maple")],chichen:[Ke("Clap for an echo","rings",{sound:"chirp"}),Qe("lizard","Sol")],christ:[Ke("Start the carnival","confetti",{colors:[3120727,16765503,4033535,16736176]}),Qe("toucan","Tuca")],machupicchu:[Ke("Call the clouds","mist",{sound:"wave"}),Qe("llama","Paco")],moai:[Ke("Bring out the stars","stars",{sky:"night"}),Qe("horse","Vai")],iguazu:[Ke("Find the rainbow","rainbow",{sound:"wave"}),Qe("toucan","Mango")],sydneyopera:[Ke("Light the sails","sparkle",{sky:"night",colors:[16736176,4704767,11955711,16765503]}),Qe("cockatoo","Kiki")],uluru:[Ke("Watch it glow","sun",{sky:"warm"}),Qe("kangaroo","Joey")],milford:[Ke("Sail the boat","sail",{sound:"wave"}),Qe("penguin","Tawa")]},Tl=n=>kf[n][0],Tr=n=>kf[n][1],Sr=.5,Bf=(n,e)=>n*1e3+e;function zf(n){let e=new Map,t=Math.round(Li.x/Sr),i=Math.round(Li.z/Sr),s=[[t,i]];for(e.set(Bf(t,i),{x:t*Sr,z:i*Sr});s.length;){let[r,a]=s.pop();for(let[A,o]of[[1,0],[-1,0],[0,1],[0,-1]]){let l=Bf(r+A,a+o),c=(r+A)*Sr,h=(a+o)*Sr;e.has(l)||ui(n,c,h)||(e.set(l,{x:c,z:h}),s.push([r+A,a+o]))}}return e}function Sl(n,e,t){let i=Math.hypot(t.x-e.x,t.z-e.z),s=Math.ceil(i/.15);for(let r=1;r<=s;r++)if(ui(n,e.x+(t.x-e.x)*r/s,e.z+(t.z-e.z)*r/s))return!1;return!0}function Of(n,e){let t=null,i=1e9;for(let[s,r]of n){let a=(r.x-e.x)**2+(r.z-e.z)**2;a<i&&(i=a,t=s)}return t}function El(n,e,t,i){if(Sl(n,t,i))return[{x:i.x,z:i.z}];let s=Of(e,t),r=Of(e,i),a=new Map([[s,null]]),A=[s];for(;A.length&&!a.has(r);){let u=[];for(let d of A)for(let g of[1e3,-1e3,1,-1])e.has(d+g)&&!a.has(d+g)&&(a.set(d+g,d),u.push(d+g));A=u}let o=[];for(let u=r;u!=null;u=a.get(u))o.unshift(e.get(u));let l=[],c=t,h=0;for(;h<o.length;){let u=o.length-1;for(;u>h&&!Sl(n,c,o[u]);)u--;l.push(o[u]),c=o[u],h=u+1}return l}var wl=(n,e,t)=>Math.hypot(n.x-e.x,n.z-e.z)>t;function Hf(n,e,t){let i={x:0,z:6.5};for(let l=6.5;l>=4.4&&!ui(n,0,l);l-=.1)i={x:0,z:l};let s=[...e.values()].filter(l=>wl(l,gt,3)&&wl(l,bl,3)&&wl(l,i,2.6)&&l.z<9&&!ui(n,l.x+.4,l.z)&&!ui(n,l.x-.4,l.z)&&!ui(n,l.x,l.z+.4)&&!ui(n,l.x,l.z-.4)),r=[],a=l=>{let c=s.filter(g=>r.every(m=>wl(g,m,3))),h=c.filter(l),u=h.length?h:c,d=u[Math.floor(t()*u.length)];return r.push(d),{x:d.x,z:d.z}},A=[a(l=>l.z<-6),a(l=>l.x<-6.5&&l.z>-4),a(l=>l.x>6.5&&l.z>-4)],o=a(l=>Math.abs(l.x)>3.5&&Math.abs(l.x)<8&&l.z>2.5);return{pad:i,keeps:A,friend:o}}function gn(n,e){let t=n.play&&n.play[e]||{},i=[0,1,2].filter(s=>(t.k||0)&1<<s).length;return{stamp:!!n.stamps[e],wonder:!!t.w,friend:!!t.f,keeps:i,all:!!n.stamps[e]&&!!t.w&&!!t.f&&i===3}}var di=2894394;function qt(n,e){let{body:t,belly:i=t,leg:s=.45,len:r=1,r:a=.34,neck:A=0,head:o=.28,snout:l=i,ears:c="point",earC:h=t,tail:u="thin",tailC:d=t}=e,g=s+a*.8,m=r*.5+A*.25,p=g+a*.55+A;n.add(new zt(a,r*.6,3,8),t,0,g,0,{rx:Math.PI/2});for(let x of[-a*.6,a*.6])for(let y of[-r*.32,r*.32])n.cyl(.08,.09,s+.1,e.legC??t,x,0,y,6);A&&n.add(new zt(a*.42,A,3,7),t,0,g+A*.5+.1,r*.42,{rx:.2}),n.sph(o,e.face??t,0,p,m,null,10,8),n.sph(o*.55,l,0,p-o*.2,m+o*.75,{sz:e.snoutLen??1}).sph(o*.16,di,0,p-o*.05,m+o*(.75+.5*(e.snoutLen??1)));for(let x of[-1,1]){e.patch!==void 0&&n.sph(o*.34,e.patch,x*o*.45,p+o*.18,m+o*.66,{sz:.6}),n.sph(o*.15,di,x*o*.45,p+o*.2,m+o*(e.patch!==void 0?.95:.85)),e.patch!==void 0&&n.sph(o*.06,16777215,x*o*.42,p+o*.27,m+o*1.05);let y=x*o*.62,b=p+o*.8;c==="point"?n.cone(o*.34,o*.8,h,y,b-.06,m,4):c==="round"?n.sph(o*.36,h,y,b,m,{sz:.5}):c==="floppy"?n.sph(o*.4,h,x*o*1,p-.02,m,{sx:.45,sy:1.3}):c==="big"?n.sph(o*.95,h,x*o*1.35,p+.05,m-.12,{sz:.22}):c==="tall"&&n.add(new zt(o*.17,o*.7,3,6),h,y*.8,b+o*.35,m,{rz:-x*.15}),e.horn&&n.add(new qn(o*.6,o*.17,5,8,Math.PI*1.3),e.horn,x*o*.85,p+o*.35,m-.08,{ry:Math.PI/2})}let f=-r*.5-a*.45;return u==="bushy"?n.sph(.24,d,0,g+.22,f-.12,{sy:1.5,rx:.5}).sph(.12,e.tip??d,0,g+.52,f-.22):u==="puff"?n.sph(.13,d,0,g+.12,f+.06):u==="flat"?n.sph(.24,d,0,g-.15,f-.2,{sy:.25,sz:1.4}):u==="thin"&&n.add(new zt(.05,.45,2,5),d,0,g+.2,f,{rx:.7}),{y:g,hy:p,hz:m,head:o,r:a,len:r}}function Rs(n,e){let{body:t,belly:i=t,wing:s=t,beak:r=15900733,s:a=1,neck:A=0,beakLen:o=.2}=e,l=.5*a,c=l+.42*a+A,h=.12*a+A*.3;n.sph(.34*a,t,0,l,0,{sy:e.tall??1.05},10,8).sph(.28*a,i,0,l-.02,.11*a,{sy:e.tall??1.05},8,7),A&&n.add(new zt(.1*a,A,3,7),t,0,l+.2+A*.5,.2,{rx:.15}),n.sph(.23*a,e.face??t,0,c,h,null,10,8),n.cone(.09*a,o,r,0,c-.03-o/2,h+.2*a+o*.4,6,{rx:Math.PI/2,s:e.beakFat??1});for(let u of[-1,1])e.ring&&n.sph(.09*a,e.ring,u*.11*a,c+.04,h+.155*a,{sz:.5}),n.sph(.04*a,di,u*.11*a,c+.04,h+.2*a),n.sph(.22*a,s,u*.31*a,l,-.03,{sx:.35,sy:1.2}),n.box(.09*a,.05,.18*a,r,u*.12*a,0,.06).cyl(.025,.025,.2*a,r,u*.12*a,.03,0,4);if(n.box(.2*a,.05,.3*a,s,0,l-.1,-.4*a),e.crest)for(let u=-1;u<=1;u++)n.cone(.045,.3,e.crest,u*.06,c+.16*a,h-.06+Math.abs(u)*.03,4,{rx:-.35,rz:-u*.3})}var Wf={poodle(n){qt(n,{body:16052714,ears:"floppy",earC:14866116,tail:"puff",len:.8,r:.3}),n.sph(.2,16052714,0,1.17,.38)},corgi(n){qt(n,{body:14916172,belly:16777215,leg:.2,legC:16777215,ears:"point",tail:"puff",len:1,r:.32})},fox(n){qt(n,{body:15234094,belly:16777215,legC:4864564,leg:.38,r:.27,ears:"point",tail:"bushy",tip:16777215})},cat(n){qt(n,{body:15770190,belly:16770756,leg:.34,r:.25,len:.85,head:.26,ears:"point",snoutLen:.6})},bear(n){qt(n,{body:10120005,belly:14267532,leg:.32,r:.42,len:1,head:.34,ears:"round",tail:"puff"})},panda(n){qt(n,{body:16777215,legC:2894394,leg:.3,r:.42,len:.95,head:.36,ears:"round",earC:2894394,patch:2894394,tail:"puff",snoutLen:.6})},sheep(n){qt(n,{body:16183782,face:4866104,belly:4866104,legC:4866104,leg:.36,r:.42,len:.9,head:.24,ears:"floppy",earC:4866104,tail:"puff"});for(let e=0;e<8;e++)n.sph(.2,16183782,Math.sin(e*2.4)*.3,.85+e%3*.08,Math.cos(e*1.7)*.42,null,6,5)},goat(n){qt(n,{body:15327440,legC:9075304,r:.3,neck:.15,ears:"floppy",tail:"puff"});for(let e of[-.12,.12])n.cone(.05,.35,9075304,e,1.28,.45,5,{rx:-.4})},bighorn(n){qt(n,{body:11109212,belly:15787216,r:.34,neck:.12,ears:"none",horn:14271386,tail:"puff",tailC:16777215})},monkey(n){qt(n,{body:10122322,face:15779744,belly:15779744,leg:.34,r:.26,len:.75,head:.3,ears:"round",earC:15779744,snoutLen:.7}),n.sph(.29,10122322,0,.88,.3,{sz:.8})},elephant(n){qt(n,{body:10135480,leg:.5,r:.55,len:1.2,head:.42,ears:"big",earC:12042960,snoutLen:.6});for(let[e,t,i]of[[.95,1.12,.14],[.72,1.2,.12],[.5,1.22,.1],[.34,1.3,.09]])n.sph(i,10135480,0,e,t)},camel(n){qt(n,{body:14264416,leg:.8,r:.34,len:1.2,neck:.55,head:.24,ears:"round",tail:"thin",snoutLen:1.3}),n.sph(.34,13210960,0,1.4,-.05,{sy:1.1}).box(.75,.1,.5,13715803,0,1.22,-.05)},giraffe(n){qt(n,{body:15909470,leg:1,r:.32,len:1,neck:1.3,head:.24,ears:"round",snoutLen:1.3});for(let e=0;e<14;e++)n.sph(.09,11890732,(e%2?1:-1)*(e<8?.29:.13),1.15+(e<8?e%3*.13:(e-8)*.22+.35),e<8?-.4+e*.11:.45,{sx:.5},5,4);for(let e of[-.08,.08])n.cyl(.03,.03,.22,11890732,e,2.95,.8,5)},llama(n){qt(n,{body:15984338,leg:.6,r:.38,len:.95,neck:.6,head:.24,ears:"tall",tail:"puff"}),n.box(.82,.08,.5,13715803,0,1.24,-.05).box(.83,.05,.16,4704687,0,1.27,-.05)},horse(n){qt(n,{body:9067067,leg:.8,r:.36,len:1.25,neck:.5,head:.24,ears:"point",tail:"bushy",tailC:3811874,snoutLen:1.7});for(let e=0;e<5;e++)n.sph(.12,3811874,0,1.25+e*.16,.32+e*.04)},squirrel(n){qt(n,{body:11562818,belly:15981760,leg:.22,r:.22,len:.6,head:.23,ears:"round",tail:"bushy",tailC:13207126})},otter(n){qt(n,{body:8018498,belly:14863792,leg:.18,r:.25,len:1.1,head:.25,ears:"round",tail:"thin"})},beaver(n){qt(n,{body:9067580,belly:14267532,leg:.18,r:.36,len:.8,head:.28,ears:"round",tail:"flat",tailC:4864564}),n.box(.1,.12,.04,16777215,0,.45,.9)},raccoon(n){qt(n,{body:10132132,face:13224400,belly:16777215,legC:4868692,leg:.26,r:.29,len:.8,head:.28,ears:"point",earC:4868692,patch:3816004,tail:"none"});for(let e=0;e<4;e++)n.sph(.16,e%2?3816004:11842750,0,.55+e*.1,-.6-e*.12)},kangaroo(n){n.sph(.36,13140298,0,.75,0,{sy:1.4}).sph(.27,15782830,0,.7,.15,{sy:1.3}).sph(.24,13140298,0,1.45,.14).sph(.13,15782830,0,1.38,.36).sph(.045,di,0,1.42,.49);for(let e of[-1,1])n.add(new zt(.07,.3,3,6),13140298,e*.1,1.8,.1,{rz:-e*.15}).sph(.04,di,e*.12,1.5,.34).sph(.22,13140298,e*.26,.42,0,{sy:1.2}).box(.14,.1,.6,11562812,e*.24,0,.15).add(new zt(.05,.22,2,5),13140298,e*.2,.95,.34,{rx:1});n.add(new zt(.1,.7,3,6),13140298,0,.3,-.55,{rx:1.2})},turtle(n){n.dome(.6,5151317,0,.18,0,{sy:.8}).cyl(.62,.6,.1,12113290,0,.12,0,12).sph(.2,10275962,0,.4,.72);for(let e of[-1,1]){n.sph(.04,di,e*.1,.46,.88);for(let t of[-.36,.38])n.sph(.15,10275962,e*.5,.12,t,{sy:.7})}for(let e=0;e<5;e++)n.sph(.13,4029765,Math.sin(e*1.26)*.33,.53,Math.cos(e*1.26)*.33,{sy:.5})},lizard(n){n.add(new zt(.17,.7,3,8),4173450,0,.24,0,{rx:Math.PI/2}).sph(.2,4173450,0,.34,.6,{sz:1.2}),n.add(new It(.13,.8,6),4173450,0,.2,-.85,{rx:-Math.PI/2});for(let e of[-1,1]){n.sph(.06,16777215,e*.13,.46,.68).sph(.035,di,e*.15,.48,.73);for(let t of[-.3,.3])n.box(.3,.07,.1,4173450,e*.28,.02,t)}for(let e=0;e<5;e++)n.sph(.08,[15909198,16739166,6000111][e%3],0,.42,-.4+e*.2)},crab(n){n.sph(.38,15225918,0,.32,0,{sy:.6,sz:.8});for(let e of[-1,1]){n.cyl(.03,.03,.2,15225918,e*.13,.48,.18,4).sph(.07,16777215,e*.13,.72,.2).sph(.035,di,e*.13,.73,.26).sph(.17,16743006,e*.55,.42,.32,{sz:.6});for(let t=0;t<3;t++)n.box(.32,.06,.06,13123630,e*.42,.08,-.2+t*.16,{rz:-e*.5})}},sealion(n){n.sph(.4,8020816,0,.4,-.15,{sz:1.7}).add(new zt(.23,.45,3,8),8020816,0,.8,.4,{rx:.35}).sph(.25,8020816,0,1.2,.52).sph(.13,11770496,0,1.14,.75).sph(.05,di,0,1.18,.87);for(let e of[-1,1])n.sph(.045,di,e*.12,1.28,.71).sph(.22,6179902,e*.45,.14,.25,{sy:.3,sz:.7}).sph(.17,6179902,e*.16,.14,-.9,{sy:.3,sz:1.3})},pigeon(n){Rs(n,{body:10135480,belly:12174289,wing:8161952,beak:15896463,s:.9})},owl(n){Rs(n,{body:11109212,belly:15785152,wing:9070148,ring:16777215,beakLen:.12,s:1.1});for(let e of[-.13,.13])n.cone(.06,.18,9070148,e,1.2,.08,4)},swan(n){Rs(n,{body:16777215,neck:.45,beak:15895086,tall:.8,s:1.05})},hornbill(n){Rs(n,{body:2894394,belly:16777215,wing:3815496,beak:15905341,beakLen:.5,s:1.05}),n.sph(.09,15225918,0,1.2,.3,{sz:1.8})},toucan(n){Rs(n,{body:2894394,belly:16777215,wing:2894394,ring:6000111,beak:15895086,beakLen:.55,beakFat:1.3})},cockatoo(n){Rs(n,{body:16777215,wing:16052454,beak:4868692,crest:16765503,beakLen:.14})},penguin(n){Rs(n,{body:3093576,belly:16777215,wing:3093576,beak:15900733,tall:1.35,s:1.05,beakLen:.16})}},cw=Object.keys(Wf);function Xf(n){let e=new Di;return Wf[n](e),e.merged()}function Ph(n,e){let t=document.createElement("canvas");t.width=t.height=128;let i=t.getContext("2d");i.fillStyle="#fffaf0",i.strokeStyle=e,i.lineWidth=10,i.beginPath(),i.arc(64,58,48,0,7),i.fill(),i.stroke(),i.fillStyle=e,i.beginPath(),i.moveTo(50,106),i.lineTo(78,106),i.lineTo(64,126),i.fill(),n(i);let s=new la(t);return s.colorSpace=en,s}var p_=(n,e,t,i)=>{n.beginPath();for(let s=0;s<10;s++){let r=-Math.PI/2+s*Math.PI/5,a=s%2?i*.45:i;n.lineTo(e+Math.cos(r)*a,t+Math.sin(r)*a)}n.closePath(),n.fill()};function qf(){let n=(e,t=1.25)=>{let i=new ra(new cr({map:e,transparent:!0}));return i.scale.setScalar(t),i};return{sign:n(Ph(e=>{e.fillStyle="#ff6b5e",e.fillRect(36,38,26,38),e.fillRect(66,38,26,38),e.fillStyle="#fffaf0";for(let t of[41,71])for(let i of[46,55,64])e.fillRect(t,i,16,4)},"#ff6b5e")),wonder:n(Ph(e=>{e.fillStyle="#f2a81d",p_(e,64,58,32)},"#f2a81d")),friend:n(Ph(e=>{e.fillStyle="#2f9e8f",e.beginPath(),e.ellipse(64,70,18,14,0,0,7),e.fill();for(let[t,i]of[[41,55],[55,40],[73,40],[87,55]])e.beginPath(),e.ellipse(t,i,7,9,0,0,7),e.fill()},"#2f9e8f"))}}var Rh=110,Vf=[16736109,16752451,16769126,6214015,4892927,10185727],m_=5617888,Gf={night:{sky:2568799,sea:2379902,sun:.7,hemi:.75},warm:{sky:16759178,sea:7315396,sun:2.5,hemi:1.15}},Cl=class{constructor(e,t){let i=(a,A)=>{let o=new si(a,new pn({fog:!1}),A);o.frustumCulled=!1;for(let l=0;l<A;l++)o.setColorAt(l,new Ve(1,1,1));return o.visible=!1,e.add(o),o};this.dots=i(new ri(.5,1),Rh),this.rings=i(new qn(1,.035,5,40).rotateX(Math.PI/2),5);let s=Vf.map((a,A)=>{let o=new Di;return o.add(new qn(6.6-A*.32,.17,5,36,Math.PI),a),o.merged()});this.bow=new bt(ts(s),new pn({vertexColors:!0,transparent:!0,opacity:.85,fog:!1})),this.bow.visible=!1,e.add(this.bow),this.sun=new bt(new Xi(3.4,28),new pn({color:16769952,fog:!1})),this.sun.visible=!1,e.add(this.sun);let r=new qi;r.moveTo(0,-.5),r.bezierCurveTo(-.9,.1,-.45,.75,0,.3),r.bezierCurveTo(.45,.75,.9,.1,0,-.5),this.hearts=i(new Sa(r,6),7);for(let a=0;a<7;a++)this.hearts.setColorAt(a,new Ve(a%2?16739210:16752564));this.hearts.material.side=Un,this.hearts.material.depthTest=!1,this.hearts.renderOrder=5,this.heartT=9,this.t=0,this.len=0,this.play=null,this.mood=0,this.o=new Rt,this.c=new Ve,this.mat=t}get on(){return!!this.play}warm(e){for(let t of[this.dots,this.rings,this.bow,this.sun,this.hearts])t.visible=e}start(e,t,i){this.stop(t),this.play=e,this.t=0,this.len=e.fx==="lift"?9:8,this.calm=i;let s=t.mesh.geometry.attributes.position,r=[],a=s.count,A=0;for(let l=0;l<a;l+=3)A=Math.max(A,s.getY(l));this.top=A;for(let l=0;r.length<Rh&&l<6e4;l++){let c=.4+r.length*.618%1*((e.low?Math.min(3,A):A)-.4),h=Math.floor(Math.random()*a/3)*3,u=Math.random(),d=Math.random();u+d>1&&(u=1-u,d=1-d);let g=p=>s[p](h)*(1-u-d)+s[p](h+1)*u+s[p](h+2)*d,m=g("getY");Math.abs(m-c)<.25&&r.push([g("getX")*1.03,m,g("getZ")*1.03+.05])}for(;r.length<Rh;)r.push([0,2,0]);let o=e.colors||{petals:[16762076,16752324,16777215],lanterns:[16757575,16747084,16765562],stars:[16777215,16773304],fireworks:Vf,birds:[4869980,7041152],splash:[12577535,16777215]}[e.fx]||[16777215];this.p=r.map((l,c)=>(this.dots.setColorAt(c,this.c.setHex(o[(e.fx==="fireworks"?Math.floor(c/22):c)%o.length])),{q:l,a:Math.random()*6.283,b:Math.random(),d:Math.random()})),this.dots.instanceColor.needsUpdate=!0}stop(e){if(this.play=null,this.dots.visible=this.rings.visible=this.bow.visible=this.sun.visible=!1,e){e.mesh.scale.set(1,1,1),e.mesh.rotation.set(0,0,0);for(let t of e.moving)t.mesh.position.set(t.x,t.y,t.z),t.mesh.rotation.set(0,0,0)}this.tide=0}love(e,t,i){this.heartT=0,this.hp={x:e,y:t,z:i}}put(e,t,i,s,r,a,A=0,o=a){let l=this.o;l.position.set(i,s,r),l.rotation.set(0,A,0),l.scale.set(a,o,a),l.updateMatrix(),e.setMatrixAt(t,l.matrix)}update(e,t,i){if(this.heartT<1.6){this.heartT+=e,this.hearts.visible=this.heartT<1.6;for(let o=0;o<7;o++){let l=Math.max(0,Math.min(1,this.heartT/1.5-o*.05));this.put(this.hearts,o,this.hp.x+Math.sin(o*2.3)*.7*l,this.hp.y+l*1.7+o%3*.2,this.hp.z+Math.cos(o*1.9)*.2,.42*Math.sin(l*Math.PI),i.yaw)}this.hearts.instanceMatrix.needsUpdate=!0}let s=this.play,r=0;if(s){this.t+=e;let o=this.t,l=this.len,c=Math.min(1,o/.8,Math.max(0,(l-o)/1.2));if(r=s.sky&&o<l-1.5?1:0,s.sky&&(this.skyKind=s.sky),!this.calm){let m=Math.exp(-o*3.2)*Math.sin(o*13)*.07;t.mesh.scale.set(1-m*.6,1+m,1-m*.6)}let h=this.dots,u=this.p,d=!0,g=c;switch(s.fx){case"sparkle":u.forEach((m,p)=>this.put(h,p,m.q[0],m.q[1],m.q[2],.32*g*Math.min(1,Math.max(0,o*1.3-m.b*2))*(.45+.55*Math.abs(Math.sin(o*(2+m.d*2)+m.a)))));break;case"stars":u.forEach((m,p)=>{let f=26+m.b*6,x=.04+m.d*.42,y=i.yaw+Math.PI+(m.a/Math.PI-1)*.95;this.put(h,p,Math.sin(y)*f*Math.cos(x),Math.sin(x)*f,Math.cos(y)*f*Math.cos(x),(.28+m.b*.3)*g*(.6+.4*Math.sin(o*3+m.a*5)))});break;case"fireworks":u.forEach((m,p)=>{let f=Math.floor(p/22),x=.3+f*1.25,y=o-x,b=Math.sin(f*2.4)*5,T=Math.min(this.top+1,7.5)+f%2*1.2;if(y<0||y>2.6)return this.put(h,p,0,-9,0,.001);if(y<.7)return this.put(h,p,b,T*(y/.7),-2,p%22?.001:.3);let w=y-.7,P=Math.acos(1-2*m.b),L=4.2*(1-Math.exp(-w*2.4));this.put(h,p,b+Math.sin(P)*Math.cos(m.a)*L,T+Math.cos(P)*L-w*w*.7,-2+Math.sin(P)*Math.sin(m.a)*L,.6*Math.max(0,1-w/1.9))});break;case"snow":case"petals":case"confetti":u.forEach((m,p)=>{let f=s.fx==="snow"?1.6:s.fx==="petals"?1.3:2.4,x=13-(o*f+m.b*13)%13,y=11*Math.sqrt(m.d);this.put(h,p,Math.sin(m.a)*y+Math.sin(o*1.3+m.a*3)*.7,x,Math.cos(m.a)*y,.27*g,o*2+m.a,s.fx==="snow"?.27*g:.1*g)});break;case"lanterns":u.forEach((m,p)=>{if(p>45)return this.put(h,p,0,-9,0,.001);let f=2.5+m.d*8,x=Math.max(0,o-m.b*2.5);this.put(h,p,Math.sin(m.a)*f+Math.sin(o+m.a)*.3,.4+x*(1+m.d*.7),Math.cos(m.a)*f,.55*g*Math.min(1,x*2),0,.75*g*Math.min(1,x*2))});break;case"mist":u.forEach((m,p)=>{if(p>60)return this.put(h,p,0,-9,0,.001);let f=-14+(m.b*28+o*2.1)%28,x=Math.max(0,1-Math.abs(f)/13);this.put(h,p,f,.6+m.d*this.top*.45,-5+Math.cos(m.a)*5.5,(1.2+m.d*1.5)*x*g,0,(.55+m.d*.6)*x*g)});break;case"splash":case"rainbow":u.forEach((m,p)=>{let f=(o*.55+m.b)%1,x=s.fx==="splash",y=x?Math.sin(m.a)*(1.2+m.d)+Math.sin(m.a)*f*1.6:-5+m.b*10;this.put(h,p,y,x?7.5*4*f*(1-f)*(.5+m.d*.5):4.2*f*(1-f)*(.4+m.d),x?2.6+Math.cos(m.a)*f*1.4:.3+m.d*1.6*f,.24*g*(1-f*.5))}),s.fx==="rainbow"&&(this.bow.visible=!0,this.bow.position.set(0,.2,1),this.bow.material.opacity=.85*Math.min(1,o/1.6)*Math.min(1,Math.max(0,(l-o)/1.2)));break;case"birds":u.forEach((m,p)=>{if(p>23)return this.put(h,p,0,-9,0,.001);let f=o*.8+m.a*.3+Math.floor(p/8)*2.1,x=5.5+m.d*3,y=Math.sin(o*12+m.a);this.put(h,p,Math.sin(f)*x,5.5+m.b*3.5+Math.sin(o+m.a)*.4+Math.abs(y)*.1,Math.cos(f)*x,.6*g,f,(.12+.25*Math.abs(y))*g)});break;default:d=!1}if(h.visible=d,d&&(h.instanceMatrix.needsUpdate=!0),s.fx==="rings"){this.rings.visible=!0;for(let m=0;m<5;m++){let p=(o-m*.9)/2.8,f=p>0&&p<1?1+p*11:.001;this.put(this.rings,m,0,this.top*.72,0,f,0,f*(1-p)*1.6),this.rings.setColorAt(m,this.c.setHex(m%2?16765562:16777215))}this.rings.instanceMatrix.needsUpdate=!0,this.rings.instanceColor.needsUpdate=!0}if(s.fx==="sun"){this.sun.visible=!0;let m=Math.min(1,o/3.5),p=1-(1-m)**2;this.sun.position.set(-Math.sin(i.yaw)*30-5*Math.cos(i.yaw),-4+p*13,-Math.cos(i.yaw)*30+5*Math.sin(i.yaw)),this.sun.rotation.y=i.yaw}if(s.fx==="lean"){let m=Math.exp(-o*.5);t.mesh.rotation.z=this.calm?0:-Math.sin(o*3)*.13*m}s.fx==="tide"&&(this.tide=.42*Math.sin(Math.min(1,o/l)*Math.PI));for(let m of t.moving){let p=Math.min(1,o/2,Math.max(0,(l-o)/2)),f=p*p*(3-2*p);s.fx==="lift"&&(m.mesh.rotation.z=(m.kind==="liftL"?1:-1)*f*1.05),s.fx==="sail"&&(m.mesh.position.x=m.x+Math.sin(Math.min(1,o/l)*Math.PI*2)*-2.2,m.mesh.position.y=m.y+Math.sin(o*2.4)*.06,m.mesh.rotation.z=Math.sin(o*2.1)*.06)}o>=l&&this.stop(t)}this.mood+=(r-this.mood)*(1-Math.exp(-e*2.2)),this.mood<.004&&!r&&(this.mood=0);let a=Gf[this.skyKind]||Gf.night,A=this.mood;i.sky.setHex(i.base).lerp(this.c.setHex(a.sky),A),i.fog.copy(i.sky),i.sun.intensity=2.2+(a.sun-2.2)*A,i.hemi.intensity=1.5+(a.hemi-1.5)*A,i.water.material.color.setHex(m_).lerp(this.c.setHex(a.sea),A),i.water.position.y=-.55+(this.tide||0)}},Pl=class{constructor(e){let t=(i,s)=>new Xi(.13,8).rotateX(-Math.PI/2).scale(.75,1,1.35).translate(i,0,s);this.n=14,this.m=new si(ts([t(-.14,.1),t(.14,-.12)]),new pn({color:16739166,transparent:!0,opacity:.9}),this.n),this.m.frustumCulled=!1,this.m.visible=!1,this.o=new Rt,e.add(this.m)}show(e,t){if(!e||e.length<2){this.m.visible=!1;return}let i=1.1+t*.9%.95,s=0,r=0,a=this.o;for(;r<e.length-1&&s<this.n;){let A=e[r],o=e[r+1],l=Math.hypot(o.x-A.x,o.z-A.z);if(i>l){i-=l,r++;continue}let c=i/l;a.position.set(A.x+(o.x-A.x)*c,.12,A.z+(o.z-A.z)*c),a.rotation.set(0,Math.atan2(o.x-A.x,o.z-A.z),0),a.updateMatrix(),this.m.setMatrixAt(s++,a.matrix),i+=.95}this.m.count=s,this.m.visible=s>0,this.m.instanceMatrix.needsUpdate=!0}};function $f(){let n=new qi;for(let e=0;e<10;e++){let t=Math.PI/2+e*Math.PI/5,i=e%2?.17:.38;n[e?"lineTo":"moveTo"](Math.cos(t)*i,Math.sin(t)*i)}return new ba(n,{depth:.12,bevelEnabled:!1}).translate(0,0,-.06)}var Is=(n,e,t,i,s,r)=>({root:n,bpm:e,wave:t,scale:i,chords:s,seed:r}),Ih=[0,2,4,5,7,9,11],g_=[0,2,3,5,7,9,10],x_=[0,2,4,5,7,9,10],Yf=[0,2,4,6,7,9,11],jf={globe:Is(53,66,"sine",Ih,[0,5,3,4],11),Europe:Is(55,76,"triangle",Ih,[0,4,5,3],23),Asia:Is(50,64,"sine",Yf,[0,1,5,0],37),Africa:Is(52,80,"triangle",x_,[0,6,3,0],41),"North America":Is(48,72,"triangle",Ih,[0,3,0,4],59),"South America":Is(57,78,"sine",g_,[0,3,6,0],67),Oceania:Is(51,68,"sine",Yf,[0,4,1,0],73)},Rl=n=>440*2**((n-69)/12),y_=[0,1,2,4,5];function v_(n){let e=n*7919+1;return()=>(e=e*16807%2147483647,e/2147483647)}function Dh(n,e){return n.root+n.scale[(e%7+7)%7]+12*Math.floor(e/7)}function __(n){let e=v_(n.seed),t=r=>{let a=[],A=4+Math.floor(e()*4);for(let o=0;o<16;o+=1)!(o%4===0?e()<.8:o%2===0?e()<.42:e()<.1)||o>r||(A=Math.max(0,Math.min(9,A+Math.round((e()-.5)*4))),a.push([o,A]));return a},i=t(13),s=t(14);return[i,i,s,i]}var ja=class{constructor(e,t){this.ctx=e,this.name=null,this.tune=null,this.bar=0,this.at=0,this.on=null,this.gain=e.createGain(),this.gain.gain.value=1,this.echo=e.createDelay(1),this.echo.delayTime.value=.42;let i=e.createGain(),s=e.createGain(),r=e.createBiquadFilter();i.gain.value=.32,s.gain.value=.3,r.type="lowpass",r.frequency.value=1800,this.echo.connect(r).connect(i).connect(this.echo),r.connect(s).connect(this.gain),this.gain.connect(t)}set(e){if(this.name===e||!jf[e])return;let t=!this.name,i=this.ctx.currentTime;if(this.name=e,this.bus){let s=this.bus.gain;s.cancelScheduledValues(i),s.setValueAtTime(s.value,i),s.linearRampToValueAtTime(0,i+1.4);let r=this.bus;setTimeout(()=>r.disconnect(),9e3)}this.bus=this.ctx.createGain(),this.bus.gain.setValueAtTime(0,i),this.bus.gain.linearRampToValueAtTime(1,i+(t?2:2.2)),this.bus.connect(this.gain),this.bus.connect(this.echo),this.tune=jf[e],this.mel=__(this.tune),this.bar=0,this.at=i+(t?.15:1)}tick(e=.8){if(!this.tune)return;let t=this.ctx.currentTime;for(this.at<t-.5&&(this.at=t+.1);this.at<t+e;)this.twoBars(this.at),this.at+=60/this.tune.bpm*8,this.bar++}voice(e,t,i,s,r,a,A){let o=this.ctx,l=o.createOscillator(),c=o.createGain();if(l.type=e,l.frequency.value=t,c.gain.setValueAtTime(0,i),c.gain.linearRampToValueAtTime(r,i+a),a>.1?(c.gain.setValueAtTime(r,i+Math.max(a,s-1)),c.gain.linearRampToValueAtTime(0,i+s+.9)):c.gain.exponentialRampToValueAtTime(5e-4,i+s),A){let h=o.createBiquadFilter();h.type="lowpass",h.frequency.value=A,l.connect(h).connect(c)}else l.connect(c);c.connect(this.bus),l.start(i),l.stop(i+s+1)}twoBars(e){let t=this.tune,i=60/t.bpm,s=t.chords[this.bar%t.chords.length],r=i*8;for(let[o,l]of[0,2,4].entries()){let c=Rl(Dh(t,s+l));this.voice("triangle",c*(1+(o-1)*.0015),e,r,.032,1.1,900)}let a=Dh(t,s)-12;if(this.voice("sine",Rl(a),e,i*3.6,.11,.03),this.voice("sine",Rl(a+7),e+i*4,i*3.2,.07,.03),!(Math.floor(this.bar/4)%3===2&&this.bar%4<2))for(let[o,l]of this.mel[this.bar%4]){let c=y_[l%5]+7*Math.floor(l/5),h=Rl(Dh(t,c)+12),u=e+o*i/2;this.voice(t.wave,h,u,1.5,.075,.008),this.voice("sine",h*2,u,.5,.016,.005)}}};var Q=n=>document.getElementById(n),Ui=Object.fromEntries(Ft.map(n=>[n.id,n])),Bl={Europe:"#d1495b",Asia:"#e07a1f",Africa:"#8a6d1d","North America":"#2f7fb5","South America":"#2f9e57",Oceania:"#7b5cff"},Uh="postcardplanet.save.v1",Ol=!0;function Ll(){return{v:1,stamps:{},play:{},guide:0,mystery:{},cards:[],settings:{gfx:"auto",calm:!1,musicVol:60,soundVol:80,fps:!1},welcomed:!1,lastId:null}}function b_(){try{let n=localStorage.getItem(Uh);if(!n)return Ll();let e=JSON.parse(n),t=Ll();if(!e||typeof e!="object")return t;let i={...t.settings,...e.settings||{}};e.settings&&e.settings.sound===!1&&(i.musicVol=0,i.soundVol=0),delete i.sound;for(let a of["musicVol","soundVol"])i[a]=Number.isFinite(+i[a])?Math.max(0,Math.min(100,+i[a])):t.settings[a];let s=e.play&&typeof e.play=="object"?e.play:{},r=Number.isInteger(e.guide)?e.guide:e.welcomed?99:0;return{...t,...e,settings:i,play:s,guide:r,stamps:e.stamps||{},mystery:e.mystery||{},cards:Array.isArray(e.cards)?e.cards:[]}}catch{return Ol=!1,Ll()}}var he=b_();function hn(){if(Ol)try{localStorage.setItem(Uh,JSON.stringify(he))}catch{for(;he.cards.length>0;){he.cards.pop();try{localStorage.setItem(Uh,JSON.stringify(he));return}catch{}}Ol=!1,Fi("This browser is not keeping progress, so stamps last until you close the page.")}}var Ds=()=>Object.keys(he.stamps).filter(n=>Ui[n]).length,ss=!1,np=(async()=>{try{await Promise.race([ci.init({manifest:wf}),new Promise((n,e)=>setTimeout(()=>e(new Error("timeout")),5e3))]),ss=!0,ci.onPause(n=>{k.hostPaused=n,ut.rest(n||document.hidden)}),ci.audio.onHostMute(n=>{ut.hostMuted=n,ut.level()})}catch{ss=!1}})();function Rr(n,e){if(ss)try{ci.track(n,e)}catch{}}async function fi(n){if(ss)try{await ci.achievements.unlock(n)}catch{}}var M_={stamp:[523,659,784,1047],click:[880],whoosh:[220,330],rank:[523,659,784,988,1175],snap:[1400,900],guess:[392,523],pick:[784,1175],pet:[659,880,784],chime:[784,988,1175,1568],boing:[196,294,247,330],done:[523,659,784,1047,1319],echo:[440,554],chirp:[1760,2093,1865]},ut={ctx:null,hostMuted:!1,music:null,ensure(){if(!this.ctx)try{this.ctx=new(window.AudioContext||window.webkitAudioContext);let n=this.ctx.createDynamicsCompressor();n.threshold.value=-12,n.connect(this.ctx.destination),this.master=this.ctx.createGain(),this.master.connect(n),this.sfx=this.ctx.createGain(),this.sfx.connect(this.master),this.mus=this.ctx.createGain(),this.mus.connect(this.master),this.music=new ja(this.ctx,this.mus);let e=this.ctx.sampleRate*4,t=this.ctx.createBuffer(1,e,this.ctx.sampleRate),i=t.getChannelData(0);for(let l=0;l<e;l++)i[l]=Math.random()*2-1;this.noise=t;let s=this.ctx.createBufferSource(),r=this.ctx.createBiquadFilter(),a=this.ctx.createOscillator(),A=this.ctx.createGain(),o=this.ctx.createGain();s.buffer=t,s.loop=!0,r.type="lowpass",r.frequency.value=420,o.gain.value=.022,a.frequency.value=.11,A.gain.value=.014,this.sea=this.ctx.createGain(),this.sea.gain.value=0,a.connect(A).connect(o.gain),s.connect(r).connect(o).connect(this.sea).connect(this.sfx),s.start(),a.start(),this.level(),this.tune()}catch{this.ctx=null;return}this.ctx.state==="suspended"&&!document.hidden&&!k.hostPaused&&this.ctx.resume()},level(){if(!this.ctx)return;let n=this.ctx.currentTime,e=t=>(t/100)**1.6;this.master.gain.setTargetAtTime(this.hostMuted?0:1,n,.05),this.sfx.gain.setTargetAtTime(e(he.settings.soundVol)*1.3,n,.05),this.mus.gain.setTargetAtTime(e(he.settings.musicVol)*1.7,n,.1)},tune(){this.ctx&&(this.music.set(k.mode==="island"?k.lm.continent:"globe"),this.sea.gain.setTargetAtTime(k.mode==="island"?1:0,this.ctx.currentTime,.8))},rest(n){this.ctx&&(n?this.ctx.suspend():this.ctx.resume())},tone(n,e,t,i,s,r=.01){let a=this.ctx.createOscillator(),A=this.ctx.createGain();a.type=n,a.frequency.value=e,A.gain.setValueAtTime(0,t),A.gain.linearRampToValueAtTime(s,t+r),A.gain.exponentialRampToValueAtTime(6e-4,t+i),a.connect(A).connect(this.sfx),a.start(t),a.stop(t+i+.05)},play(n){if(!this.ctx||!he.settings.soundVol)return;let e=this.ctx.currentTime;if(n==="bell"){for(let s of[0,1.9])for(let[r,a,A]of[[1,.16,3.4],[2.02,.08,2.4],[2.76,.06,1.8],[5.4,.025,.8]])this.tone("sine",165*r,e+s,A,a,.004);return}if(n==="wave"){let s=this.ctx.createBufferSource(),r=this.ctx.createBiquadFilter(),a=this.ctx.createGain();s.buffer=this.noise,r.type="lowpass",r.frequency.setValueAtTime(300,e),r.frequency.linearRampToValueAtTime(1100,e+1.4),r.frequency.linearRampToValueAtTime(250,e+3.6),a.gain.setValueAtTime(0,e),a.gain.linearRampToValueAtTime(.09,e+1.3),a.gain.linearRampToValueAtTime(0,e+3.7),s.connect(r).connect(a).connect(this.sfx),s.start(e),s.stop(e+3.8);return}let t=n==="whoosh";(n==="echo"?[1,.5,.25,.12]:n==="chirp"?[1,.45,.2]:[1]).forEach((s,r)=>(M_[n]||[660]).forEach((a,A)=>this.tone(t||n==="pet"?"sine":"triangle",a,e+r*.7+A*(n==="click"?0:.08),t?.5:.35,.12*s)))}};setInterval(()=>{ut.ctx&&ut.ctx.state==="running"&&he.settings.musicVol&&ut.music.tick()},150);document.addEventListener("visibilitychange",()=>ut.rest(document.hidden||k.hostPaused));var jt=Q("game"),yn;try{yn=new dl({canvas:jt,antialias:!0,powerPreference:"high-performance"})}catch{throw Q("loading").querySelector("span").textContent="This browser could not start 3D graphics (WebGL). Try another browser or turn on hardware acceleration.",new Error("no webgl")}yn.outputColorSpace=en;yn.shadowMap.type=go;var sA=(()=>{let n=new ys(new Uint8Array([120,120,120,255,190,190,190,255,235,235,235,255,255,255,255,255]),4,1);return n.minFilter=n.magFilter=an,n.needsUpdate=!0,n})(),k={mode:"globe",lm:null,selected:null,filterCont:null,unstampedOnly:!1,photo:!1,filter:"Original",guessing:!1,pendingGuess:null,hostPaused:!1,quality:1,shadows:!0},Ir=new or;Ir.background=new Ve(1780298);var Yt=new tn(38,1,.5,700),Kt=Nf(sA);Ir.add(Kt.group);Ir.add(new mr(16777215,5925536,1.3));var ip=new gr(16773596,2.2);Ir.add(ip);var Fe={lat:30,lon:5,dist:32,vlat:0,vlon:0},Vt=null;function sp(){let[n,e,t]=Ii(Fe.lat,Fe.lon,Fe.dist);Yt.position.set(n,e,t),Yt.up.set(0,1,0),Yt.lookAt(0,0,0);let i=new D().crossVectors(Yt.position,Yt.up).normalize();ip.position.copy(Yt.position).add(Yt.up.clone().multiplyScalar(14)).add(i.multiplyScalar(-10))}var Qt=new or,Hl=11066613,w_=15980968;Qt.background=new Ve(Hl);Qt.fog=new ia(Hl,45,120);var On=new tn(50,1,.3,300),rp=new mr(16777215,8956535,1.5);Qt.add(rp);var mi=new gr(16773336,2.2);mi.position.set(12,22,9);mi.castShadow=!0;mi.shadow.mapSize.set(1024,1024);Object.assign(mi.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:60});mi.shadow.bias=-8e-4;mi.shadow.normalBias=.03;Qt.add(mi,mi.target);var Vl=new bt(new Xi(140,48).rotateX(-Math.PI/2),new Tn({color:5617888,gradientMap:sA}));Vl.position.y=-.55;Vl.receiveShadow=!0;Qt.add(Vl);var Gl=new Tn({vertexColors:!0,gradientMap:sA}),Fh=null,is=[],Cr=new Map,Us=null,Ni=qf();for(let n of["sign","wonder","friend"])Qt.add(Ni[n]);Ni.sign.position.set(gt.x,3,gt.z);var Ka=new bt(new wa(.62,.9,28).rotateX(-Math.PI/2),new pn({color:16765773,transparent:!0,opacity:.9}));Qt.add(Ka);var Qa=new si($f(),new Tn({color:16763196,gradientMap:sA,emissive:8014336}),3);Qa.frustumCulled=!1;Qt.add(Qa);var pi=new bt(new _t,Gl);pi.castShadow=!0;Qt.add(pi);var Gt=new Cl(Qt,Gl),Ls=new Pl(Qt),Bh={sky:Qt.background,fog:Qt.fog.color,base:Hl,sun:mi,hemi:rp,water:Vl,yaw:0},Tt={pad:{x:0,z:5},keeps:[],got:0,friend:{x:0,z:0}},Se={x:0,z:0,face:0,route:null,wait:1,hop:0,follow:!1,met:!1},Ns=new Wn;{let n=new Di;n.add(new zt(.36,.5,4,10),3120783,0,1.05,0),n.sph(.36,15909787,0,1.78,0,null,14,10),n.sph(.05,2894394,-.12,1.82,.32).sph(.05,2894394,.12,1.82,.32),n.add(new qn(.07,.018,4,10,Math.PI),9059131,0,1.69,.33,{rz:Math.PI}),n.sph(.06,16752294,-.2,1.72,.28,{sz:.4}).sph(.06,16752294,.2,1.72,.28,{sz:.4}),n.cyl(.62,.62,.05,15909198,0,2.02,0,16).cyl(.3,.36,.3,15909198,0,2.05,0,14).cyl(.37,.37,.08,16739166,0,2.06,0,14),n.box(.56,.62,.3,13132860,0,.82,-.42).box(.4,.2,.32,14715468,0,1.2,-.42),n.add(new zt(.1,.42,3,6),3120783,-.45,1.05,0,{rz:.25}),n.add(new zt(.1,.42,3,6),3120783,.45,1.05,0,{rz:-.25});let e=new bt(n.merged(),Gl);e.castShadow=!0,Ns.add(e);for(let t of[-.17,.17]){let i=new bt(new zt(.13,.38,3,6).translate(0,-.3,0),new Tn({color:4016747,gradientMap:sA}));i.position.set(t,.62,0),i.castShadow=!0,Ns.add(i)}}Qt.add(Ns);var ce={x:0,z:0,face:Math.PI,walk:0,route:null,auto:null,stuck:0},Oe={yaw:0,yawV:0,dist:16,pitch:.5,x:0,y:6,z:12,wide:0,intro:0,lx:0,ly:0,lz:0},S_=1920*1080;function Er(){let n=window.innerWidth,e=window.innerHeight,t=he.settings.gfx==="low"?1:Math.min(window.devicePixelRatio||1,2),i=Math.min(t*k.quality,Math.sqrt(S_/(n*e)));yn.setPixelRatio(Math.max(.5,i)),yn.setSize(n,e,!1),Yt.aspect=On.aspect=n/e,Yt.updateProjectionMatrix(),On.updateProjectionMatrix();let s=he.settings.gfx!=="low"&&k.shadows;yn.shadowMap.enabled=s,mi.castShadow=s}window.addEventListener("resize",Er);var xn={acc:0,n:0,t:0,fpsT:0,fpsN:0};function T_(n){if(he.settings.gfx!=="auto"||k.photo||(xn.acc+=n,xn.n++,xn.acc<2.5))return;let e=xn.acc/xn.n*1e3;xn.acc=0,xn.n=0,e>24?k.quality>.6?(k.quality=Math.max(.6,k.quality*.85),Er()):k.shadows&&(k.shadows=!1,Er()):e<14&&k.quality<1&&(k.quality=Math.min(1,k.quality*1.1),Er())}var Zf=0;function Fi(n,e=2600){let t=Q("toast");t.textContent=n,t.classList.add("on"),clearTimeout(Zf),Zf=setTimeout(()=>t.classList.remove("on"),e)}var At=n=>String(n).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),Oh=null,Ja=null;function as(n,e,t){Ja=document.activeElement,Q("modal-title").textContent=n,Q("modal-body").innerHTML=e,Q("modal").hidden=!1,Oh=t||null,(Q("modal-body").querySelector("[autofocus]")||Q("modal-x")).focus(),Pt.clear()}function Jn(){if(Q("modal").hidden)return;Q("modal").hidden=!0;let n=Oh;Oh=null,n&&n(),Ja&&Ja.focus&&document.body.contains(Ja)?Ja.focus():jt.focus()}Q("modal-x").onclick=Jn;Q("modal").addEventListener("pointerdown",n=>{n.target===Q("modal")&&Jn()});var Bi=()=>!Q("modal").hidden;function Cn(){let n=Ds(),{rank:e,next:t,toNext:i}=Ya(n);Q("rank-dot").style.background=e.color,Q("rank-name").textContent=e.name,Q("rank-count").textContent=`${n} / ${Ft.length}`,Q("rank").title=t?`${i} more stamp${i===1?"":"s"} to ${t.name}`:"Every stamp collected";let s=k.mode==="island";Q("place").hidden=!s,Q("turn").hidden=!s,Q("btn-globe").hidden=!s,s&&(Q("place-name").textContent=k.lm.name,Q("place-sub").textContent=`${k.lm.place}, ${k.lm.country}`);let r=(A,o)=>`<span>${A.map(l=>`<kbd>${l}</kbd>`).join("")} ${o}</span>`,a;s?a=r(["W","A","S","D"],"or click to walk")+r(["E"],"use")+r(["Q","R"],"turn")+r(["N"],"next")+r(["P"],"photo"):k.guessing?a="<span>Click the globe where you think it is</span>"+r(["M"],"clues"):a="<span>Drag to spin</span><span>Scroll to zoom</span><span>Click a pin</span>"+r(["N"],"next")+(k.filterCont?`<span>Showing ${k.filterCont} only (F to change)</span>`:""),Q("hint").innerHTML=a,Q("hint").hidden=vp(),E_(),Pr()}function Wl(){return k.guessing?new Set:new Set(Eh("",k.filterCont).filter(n=>!k.unstampedOnly||!he.stamps[n.id]).map(n=>n.id))}var ap={stamp:'<svg viewBox="0 0 24 24"><path d="M4 5h7v14H4zM13 5h7v14h-7z"/></svg>',wonder:'<svg viewBox="0 0 24 24"><path d="m12 2 2.9 6.6 7.1.7-5.4 4.7 1.6 7L12 17.300l-6.200 3.700 1.600-7L2 9.300l7.100-.7z"/></svg>',friend:'<svg viewBox="0 0 24 24"><ellipse cx="12" cy="16" rx="5.500" ry="4.500"/><ellipse cx="4.800" cy="10.800" rx="2.200" ry="2.800"/><ellipse cx="9.200" cy="6" rx="2.200" ry="2.900"/><ellipse cx="14.800" cy="6" rx="2.200" ry="2.900"/><ellipse cx="19.200" cy="10.800" rx="2.200" ry="2.800"/></svg>',keeps:'<svg viewBox="0 0 24 24"><path d="M12 3a7 7 0 0 1 7 7c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 7-7z"/></svg>'};function E_(){let n=k.mode==="island";if(Q("todo").hidden=!n,!n)return;let e=gn(he,k.lm.id),t=Tl(k.lm.id).verb,i=Tr(k.lm.id),s=(r,a,A,o="")=>`<i class="td-${r}${a?" ok":""}" role="img" aria-label="${At(A)}: ${a?"done":"to do"}" title="${At(A)}">${ap[r]}${o}</i>`;Q("todo").innerHTML=s("stamp",e.stamp,"Passport stamp")+s("wonder",e.wonder,t)+s("friend",e.friend,`Meet ${i.name}`)+s("keeps",e.keeps===3,"Keepsakes",`<b>${e.keeps}/3</b>`),Q("todo").classList.toggle("all",e.all)}var kh=1;function Pr(){Kt.paint(he.stamps,Wl(),k.selected?.id,kh)}function Dr(n){if(k.selected=n,!n){Q("pin-card").hidden=!0,Pr();return}Q("pc-name").textContent=n.name,Q("pc-sub").textContent=`${n.place}, ${n.country} \xB7 ${n.continent}`,Q("pc-stamp").hidden=!he.stamps[n.id],Q("pin-card").hidden=!1,Pr(),ut.play("click")}Q("pc-go").onclick=()=>k.selected&&Fs(k.selected);Q("pc-close").onclick=()=>Dr(null);function Ap(n,e){let t=Wl(),i=new D,s=Yt.position.clone().normalize(),r=null,a=676;return Ft.forEach((A,o)=>{if(!t.has(A.id))return;let l=Kt.pinPos[o].head;if(l.clone().normalize().dot(s)<.15)return;i.copy(l).project(Yt);let c=(i.x+1)/2*window.innerWidth,h=(1-i.y)/2*window.innerHeight,u=(c-n)**2+(h-e)**2;u<a&&(a=u,r=A)}),r}function op(n,e){let t=(e-n+540)%360-180;return n+t}var C_=n=>n<.5?2*n*n:1-(-2*n+2)**2/2;function Fs(n){if(!n)return;he.guide===5&&k.mode==="island"&&(he.guide=99,he.welcomed=!0),Jn(),As(),k.guessing=!1,k.pendingGuess=null,Kt.setGuess(null),Q("guess-bar").hidden=!0,Dr(null),k.mode==="island"&&rA(!0);let e=$a(Fe.lat,Fe.lon,n.lat,n.lon);Vt={t:0,dur:he.settings.calm?.6:1.2+Math.min(1,e/12e3),lat0:Fe.lat,lon0:Fe.lon,lat1:Math.max(-70,Math.min(70,n.lat)),lon1:op(Fe.lon,n.lon),d0:Fe.dist,d1:15.5,bump:Math.min(10,e/1200),lm:n},k.mode="flying",ut.play("whoosh"),Cn()}function P_(n){Q("fade").classList.add("on"),setTimeout(()=>{Gh(n),requestAnimationFrame(()=>Q("fade").classList.remove("on"))},he.settings.calm?60:360)}function iA(){let n=k.lm?.id||k.selected?.id||he.lastId,e=Cf(n,he.stamps);if(!e){Fi("You have a stamp from every landmark. Wonderful trip!"),rs();return}Fs(e)}function R_(n){let e=n>>>0||1;return()=>(e^=e<<13,e^=e>>>17,e^=e<<5,(e>>>0)/4294967296)}function I_(){if(Fh){Gt.stop(Us);for(let n of[Fh,Us.mesh,...Us.moving.map(e=>e.mesh)])Qt.remove(n),n.geometry.dispose()}}function Gh(n,e=!1){I_();let t=R_([...n.id].reduce((r,a)=>r*31+a.charCodeAt(0),7)),i=Ff(n,t),s=r=>{let a=new bt(r,Gl);return a.castShadow=a.receiveShadow=!0,Qt.add(a),a};Fh=s(i.geometry),Us={mesh:s(i.landmark),moving:i.moving.map(r=>{let a=s(r.geometry);return a.position.set(r.x,r.y,r.z),{...r,mesh:a}})},is=i.foot,Cr=zf(is),Object.assign(Tt,Hf(is,Cr,t)),Tt.got=he.play[n.id]?.k||0,Ka.position.set(Tt.pad.x,.09,Tt.pad.z),Ni.wonder.position.set(Tt.pad.x,2.3,Tt.pad.z),pi.geometry.dispose(),pi.geometry=Xf(Tr(n.id).animal),Object.assign(Se,{x:Tt.friend.x,z:Tt.friend.z,face:Math.atan2(Li.x-Tt.friend.x,Li.z-Tt.friend.z),route:null,wait:1.5,hop:0,follow:!1,met:!1}),Bh.base=Ch.has(n.kind)?w_:Hl,Gt.mood=0,k.lm=n,k.mode="island",!e&&(he.lastId=n.id,hn(),ce.x=Li.x,ce.z=Li.z,ce.face=Math.PI,ce.route=null,ce.auto=null,Oe.yaw=0,Oe.yawV=0,Oe.dist=14.5,Oe.pitch=.5,Oe.intro=he.settings.calm?0:1.7,Oe.wide=he.settings.calm?0:1,eA(),Cn(),ut.tune(),Rr("visit",{level:n.id}),jt.focus())}function rA(n){if(k.mode!=="island")return;let e=k.lm;Fe.lat=Math.max(-70,Math.min(70,e.lat)),Fe.lon=e.lon,Fe.dist=18,k.mode="globe",k.lm=null,ce.route=null,Gt.stop(Us),ut.tune(),n||(Q("fade").classList.add("on"),setTimeout(()=>Q("fade").classList.remove("on"),60),Dr(e)),Cn()}var Lh=(n,e)=>ui(is,n,e);function D_(n,e){let t=!1;return Lh(ce.x+n,ce.z+e)?Lh(ce.x+n,ce.z)?Lh(ce.x,ce.z+e)||(ce.z+=e,t=!0):(ce.x+=n,t=!0):(ce.x+=n,ce.z+=e,t=!0),t}function lp(){let n=Oe.wide*Oe.wide*(3-2*Oe.wide),e=(o,l)=>o+(l-o)*n,t=Math.max(1,1.25/On.aspect),i=e(ce.x,0),s=e(Ml(ce.x,ce.z)+1.3,4.3),r=e(ce.z,0),a=e(Oe.dist*Math.min(1.45,t),21*t),A=e(Oe.pitch,.27);return{tx:i,ty:s,tz:r,x:i+Math.sin(Oe.yaw)*Math.cos(A)*a,y:s+Math.sin(A)*a,z:r+Math.cos(Oe.yaw)*Math.cos(A)*a}}function eA(){let n=lp();Object.assign(Oe,{x:n.x,y:n.y,z:n.z,lx:n.tx,ly:n.ty,lz:n.tz}),On.position.set(n.x,n.y,n.z),On.lookAt(n.tx,n.ty,n.tz)}function kl(){let n=(t,i)=>Math.hypot(ce.x-t.x,ce.z-t.z)/i,e=[[n(gt,2.4),{kind:"sign",text:he.stamps[k.lm.id]?"Read the sign again":"Read the sign"}],[n(bl,2.2),{kind:"mail",text:"Open your postcards"}],[ce.z>11.9&&Math.abs(ce.x)<1.2?.5:9,{kind:"dock",text:"Back to the globe"}],[Gt.on?9:n(Tt.pad,1.7),{kind:"wonder",text:Tl(k.lm.id).verb}],[Se.met?9:n(Se,2.2),{kind:"friend",text:`Pet ${Tr(k.lm.id).name}`}]].sort((t,i)=>t[0]-i[0])[0];return e[0]<1?e[1]:null}function Xl(){if(k.mode!=="island"||Bi()||k.photo)return;let n=kl();n&&{sign:F_,mail:()=>rs("cards"),dock:()=>rA(!1),wonder:hp,friend:L_}[n.kind]()}Q("action").onclick=Xl;var Wh=n=>{var e;return(e=he.play)[n]||(e[n]={})},cp=n=>Object.entries(he.play).filter(([e,t])=>Ui[e]&&t[n]).length;function ql(n){hn(),Cn();let e=k.lm.id,t=k.lm.name;gn(he,e).all&&!n.all&&(setTimeout(()=>{ut.play("done"),Fi(`${t}: everything found! Gold stamp.`,3600)},900),fi("island_complete"))}function hp(){let n=Tl(k.lm.id),e=gn(he,k.lm.id);Gt.on||(ce.route=null,Gt.start(n,Us,he.settings.calm),ut.play(n.sound||"chime"),ce.face=Math.PI+Math.atan2(ce.x,ce.z),Wh(k.lm.id).w=1,fi("first_wonder"),Rr("wonder",{level:k.lm.id}),ql(e))}function L_(){let n=Tr(k.lm.id),e=gn(he,k.lm.id);Se.met=!0,Se.follow=!0,Se.route=null,Se.hop=1.2,Se.wait=1.4,Se.face=Math.atan2(ce.x-Se.x,ce.z-Se.z),ce.face=Se.face+Math.PI,ce.route=null,Gt.love(Se.x,1.3,Se.z),ut.play("pet"),Fi(e.friend?`${n.name} remembers you!`:`New friend: ${n.name} the ${up[n.animal]||n.animal}!`),Wh(k.lm.id).f=1,fi("first_friend"),cp("f")>=10&&fi("ten_friends"),Rr("friend",{level:k.lm.id}),ql(e)}var up={sealion:"sea lion",bighorn:"bighorn sheep"};function N_(){Tt.keeps.forEach((n,e)=>{if(Tt.got&1<<e||Math.hypot(ce.x-n.x,ce.z-n.z)>.95)return;let t=gn(he,k.lm.id);Tt.got|=1<<e,Wh(k.lm.id).k=Tt.got,ut.play("pick"),Gt.love(n.x,.8,n.z),ql(t),Fi(`Keepsake ${gn(he,k.lm.id).keeps} of 3`,1500)})}function Il(n,e){ce.route=El(is,Cr,ce,n),ce.stuck=0,ce.auto=e}function U_(n,e){Se.wait-=n,Se.hop=Math.max(0,Se.hop-n);let t=Math.hypot(ce.x-Se.x,ce.z-Se.z);if(Se.follow)t<1.9?Se.route=null:t>2.6&&Se.wait<=0&&(Se.route=El(is,Cr,Se,ce),Se.wait=.5);else if(!Se.route&&Se.wait<=0&&t>2.6){let a=[...Cr.values()].filter(A=>Math.hypot(A.x-Tt.friend.x,A.z-Tt.friend.z)<2.6&&Sl(is,Se,A));a.length&&(Se.route=[a[Math.floor(Math.random()*a.length)]]),Se.wait=2.5+Math.random()*3}else!Se.follow&&t<2.6&&(Se.route=null,zh(Se,Math.atan2(ce.x-Se.x,ce.z-Se.z),n*5));let i=!1;if(Se.route&&Se.route.length){let a=Se.route[0],A=a.x-Se.x,o=a.z-Se.z,l=Math.hypot(A,o),c=(Se.follow?4.4:1.3)*n;l<.15+c?(Se.route.shift(),Se.route.length||(Se.route=null)):(Se.x+=A/l*c,Se.z+=o/l*c,zh(Se,Math.atan2(A,o),n*9),i=!0)}let s=he.settings.calm,r=s?0:Se.hop>0?Math.abs(Math.sin(Se.hop*9))*.4:i?Math.abs(Math.sin(e*9))*.1:0;pi.position.set(Se.x,Ml(Se.x,Se.z)+r,Se.z),pi.rotation.y=Se.face,pi.scale.y=s?1:1+Math.sin(e*2.6)*.015}function zh(n,e,t){let i=(e-n.face+Math.PI*3)%(Math.PI*2)-Math.PI;n.face+=i*Math.min(1,t)}function F_(){let n=gn(he,k.lm.id),e=k.lm,t=!he.stamps[e.id],i=Ya(Ds()).rank;t&&(he.stamps[e.id]=es(),hn(),ut.play("stamp"));let s=Ya(Ds()),r=s.rank.name!==i.name;r&&setTimeout(()=>ut.play("rank"),500);let a=he.stamps[e.id],A=`<p class="muted">${At(e.place)}, ${At(e.country)} \xB7 ${At(e.continent)}</p>
    <p class="fact">${At(e.fact)}</p>
    <div class="big-stamp ${t?"anim":""}" style="border-color:${Bl[e.continent]};color:${Bl[e.continent]}">${At(e.name)}<br><small>${At(a)}</small></div>
    <p style="text-align:center">${t?"<b>Stamped!</b> ":"Already in your passport. "}${r?`You are now <b>${At(s.rank.name)}</b>! `:""}${s.next?`${s.toNext} more to ${At(s.next.name)}.`:"Your passport is complete."}</p>
    <div class="row" style="justify-content:center">${gn(he,e.id).all?'<button type="button" class="primary" id="sg-next" autofocus>Next landmark (N)</button><button type="button" id="sg-stay">Keep exploring</button>':'<button type="button" class="primary" id="sg-stay" autofocus>Keep exploring</button><button type="button" id="sg-next">Next landmark (N)</button>'}</div>`;if(as(e.name,A),Q("sg-next").onclick=iA,Q("sg-stay").onclick=Jn,t){ql(n),Rr("stamp",{level:e.id,score:Ds()});let o=Ds();fi("first_stamp");for(let[l,c]of[[5,"rank_bronze"],[12,"rank_silver"],[22,"rank_gold"],[32,"rank_platinum"],[43,"rank_diamond"]])o>=l&&fi(c);xl.every(l=>Ft.some(c=>c.continent===l&&he.stamps[c.id]))&&fi("six_continents")}}var Pt=new Set,B_=()=>{let n=document.activeElement;return n&&(n.tagName==="INPUT"||n.tagName==="SELECT"||n.tagName==="TEXTAREA")};window.addEventListener("keydown",n=>{if(ut.ensure(),n.key==="Escape"){n.preventDefault(),dp();return}if(B_())return;if(Bi()){n.code==="KeyN"&&k.mode==="island"&&(n.preventDefault(),iA());return}let e=n.code;["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"].includes(e)&&n.preventDefault(),Pt.add(e),!n.repeat&&(e==="KeyE"||e==="Enter"&&k.mode==="island"?Xl():e==="Enter"&&k.mode==="globe"&&k.selected?Fs(k.selected):e==="KeyN"?iA():e==="KeyP"?$h():e==="KeyM"?$l():e==="KeyF"||n.key==="/"?(n.preventDefault(),mp()):e==="KeyB"&&rs())});window.addEventListener("keyup",n=>Pt.delete(n.code));window.addEventListener("blur",()=>Pt.clear());function dp(){if(Bi())return Jn();if(k.photo)return As();if(k.pendingGuess){k.pendingGuess=null,Kt.setGuess(null),Q("guess-bar").hidden=!0;return}if(k.guessing){k.guessing=!1,Cn(),Fi("Mystery paused. Press M to come back to it.");return}if(k.mode==="island")return rA(!1);k.selected&&Dr(null)}for(let n of document.querySelectorAll("[data-act]")){let e=n.dataset.act;if(e==="turnL"||e==="turnR"){let t=e==="turnL"?"KeyQ":"KeyR";n.addEventListener("pointerdown",i=>{i.preventDefault(),Pt.add(t)});for(let i of["pointerup","pointerleave","pointercancel"])n.addEventListener(i,()=>Pt.delete(t));continue}n.addEventListener("click",()=>{ut.ensure(),{explore:mp,passport:()=>rs(),mystery:$l,photo:$h,next:iA,globe:()=>rA(!1),settings:W_}[e]()})}Q("rank").onclick=()=>rs();var Zn=new Map,$t=null,tA=null;jt.tabIndex=0;jt.addEventListener("pointerdown",n=>{if(ut.ensure(),jt.focus(),Zn.set(n.pointerId,{x:n.clientX,y:n.clientY}),jt.setPointerCapture?.(n.pointerId),Zn.size===2){let[e,t]=[...Zn.values()];tA={d:Math.hypot(e.x-t.x,e.y-t.y)},$t=null;return}$t={x:n.clientX,y:n.clientY,sx:n.clientX,sy:n.clientY,moved:!1,t:performance.now()}});jt.addEventListener("pointermove",n=>{if(Zn.has(n.pointerId)&&Zn.set(n.pointerId,{x:n.clientX,y:n.clientY}),tA&&Zn.size===2){let[i,s]=[...Zn.values()],r=Math.hypot(i.x-s.x,i.y-s.y);pp((tA.d-r)*3),tA.d=r;return}if(!$t){k.mode==="globe"&&!k.guessing&&(jt.style.cursor=Ap(n.clientX,n.clientY)?"pointer":"grab");return}let e=n.clientX-$t.x,t=n.clientY-$t.y;if(!$t.moved&&Math.hypot(n.clientX-$t.sx,n.clientY-$t.sy)>6&&($t.moved=!0),!!$t.moved)if($t.x=n.clientX,$t.y=n.clientY,k.mode==="globe"){let i=.22*(Fe.dist/32);Fe.lon-=e*i,Fe.lat=Math.max(-80,Math.min(80,Fe.lat+t*i)),Fe.vlon=-e*i*60,Fe.vlat=t*i*60,jt.style.cursor="grabbing"}else k.mode==="island"&&(Oe.yaw-=e*.008,Oe.pitch=Math.max(.25,Math.min(1.1,Oe.pitch+t*.004)))});function fp(n){if(Zn.delete(n.pointerId),Zn.size<2&&(tA=null),!$t||Zn.size){Zn.size||($t=null);return}let e=$t;$t=null,!(n.type==="pointercancel"||e.moved)&&O_(n.clientX,n.clientY)}jt.addEventListener("pointerup",fp);jt.addEventListener("pointercancel",fp);jt.addEventListener("wheel",n=>{n.preventDefault(),pp(n.deltaY)},{passive:!1});function pp(n){k.mode==="globe"?Fe.dist=Math.max(14.5,Math.min(44,Fe.dist*(1+n*.001))):k.mode==="island"&&(Oe.dist=Math.max(7,Math.min(24,Oe.dist*(1+n*.001))))}var Dl=new Ra,Nh=new oe;function O_(n,e){if(Nh.set(n/window.innerWidth*2-1,-(e/window.innerHeight)*2+1),k.mode==="globe"){if(k.guessing){Dl.setFromCamera(Nh,Yt);let t=Kt.pick(Dl.ray);t&&(k.pendingGuess=t,Kt.setGuess(t.lat,t.lon),Q("guess-bar").hidden=!1,ut.play("click"));return}if(k.photo)return;Dr(Ap(n,e))}else if(k.mode==="island"&&!k.photo){Dl.setFromCamera(Nh,On);let t=Dl.ray.intersectPlane(new In(new D(0,1,0),0),new D);if(!t)return;let i=t.x,s=t.z,r=Math.hypot(i,s);Oe.intro=0,r>12&&!(s>11.5&&Math.abs(i)<1)&&(i*=12/r,s*=12/r);let a=new D,A=(l,c,h)=>(a.set(l.x,c,l.z).project(On),a.z<1&&Math.hypot((a.x+1)/2*window.innerWidth-n,(1-a.y)/2*window.innerHeight-e)<h),o=(l,c)=>Math.hypot(i-l.x,s-l.z)<1.3||A(l,c,34);!Se.met&&o(Se,.8)?Il(Se,"friend"):o(gt,1.7)||A(gt,3,34)?Il({x:gt.x-.7,z:gt.z+1.3},"sign"):!Gt.on&&(o(Tt.pad,.1)||A(Tt.pad,2.3,34))?Il(Tt.pad,"wonder"):Il({x:i,z:s},null)}}var Jf={};function k_(){let e=[...navigator.getGamepads?navigator.getGamepads():[]].find(Boolean);if(!e)return{x:0,y:0};let t=r=>!!e.buttons[r]?.pressed,i=r=>{let a=t(r),A=Jf[r];return Jf[r]=a,a&&!A};Bi()?[0,2,3,8,9].forEach(i):(i(0)&&(k.mode==="island"?Xl():k.selected&&Fs(k.selected)),i(3)&&iA(),i(2)&&$h(),i(8)&&$l(),i(9)&&rs()),i(1)&&dp();let s=r=>Math.abs(r)<.18?0:r;return{x:s(e.axes[0]||0),y:s(e.axes[1]||0),turn:(t(4)?1:0)-(t(5)?1:0)}}function mp(){k.photo&&As();let n=[null,...xl].map(t=>`<button type="button" data-c="${t||""}" aria-pressed="${k.filterCont===t}">${t||"All"}</button>`).join("");as("Explore",`<input type="search" id="ex-q" placeholder="Search a landmark, city or country" aria-label="Search" autofocus autocomplete="off">
    <div class="chips" id="ex-chips">${n}</div>
    <label class="row muted"><input type="checkbox" id="ex-un" ${k.unstampedOnly?"checked":""}> Only places without a stamp</label>
    <div class="list" id="ex-list"></div>
    <p class="muted">The globe shows only the pins that match the continent you pick. Pick a place to fly there.</p>`,Cn);let e=()=>{let t=Eh(Q("ex-q").value,k.filterCont).filter(i=>!k.unstampedOnly||!he.stamps[i.id]);Q("ex-list").innerHTML=t.length?t.map(i=>`<button type="button" data-id="${i.id}"><span><b>${At(i.name)}</b><small>${At(i.place)}, ${At(i.country)}</small></span>${he.stamps[i.id]?'<span class="tick">\u2713 stamped</span>':""}</button>`).join(""):'<p class="muted">No landmark matches that. Try another word.</p>';for(let i of Q("ex-list").querySelectorAll("button"))i.onclick=()=>Fs(Ui[i.dataset.id])};Q("ex-q").oninput=e;for(let t of Q("ex-chips").querySelectorAll("button"))t.onclick=()=>{k.filterCont=t.dataset.c||null;for(let i of Q("ex-chips").querySelectorAll("button"))i.setAttribute("aria-pressed",String(i===t));e(),Pr()};Q("ex-un").onchange=t=>{k.unstampedOnly=t.target.checked,e(),Pr()},e()}function rs(n="stamps"){k.photo&&As();let e=Ds(),{rank:t,next:i,toNext:s}=Ya(e),r=`<div class="row"><b style="color:${t.color};font-size:20px">${At(t.name)}</b><span class="muted">${e} of ${Ft.length} stamps${i?` \xB7 ${s} more to ${At(i.name)}`:" \xB7 complete"}</span></div>
    <div class="bar"><i style="width:${e/Ft.length*100}%"></i></div>
    <p class="muted">Ranks: Bronze 5 \xB7 Silver 12 \xB7 Gold 22 \xB7 Platinum 32 \xB7 Diamond 43</p>`,a=`<div class="tabs" role="tablist"><button type="button" role="tab" data-t="stamps" aria-selected="${n==="stamps"}">Stamps</button><button type="button" role="tab" data-t="cards" aria-selected="${n==="cards"}">Postcards (${he.cards.length})</button><button type="button" role="tab" data-t="friends" aria-selected="${n==="friends"}">Friends (${cp("f")})</button></div>`,A="";n==="stamps"?A=xl.map(o=>`<div class="cont">${o}</div><div class="stamps">${Ft.filter(l=>l.continent===o).map((l,c)=>{let h=he.stamps[l.id];return h?`<button type="button" class="stamp got${gn(he,l.id).all?" gold":""}" data-id="${l.id}" style="--c:${Bl[o]};--r:${c%5*4-8}deg" title="Fly to ${At(l.name)}${gn(he,l.id).all?" (everything found)":""}">${At(l.name)}<small>${At(h)}</small></button>`:`<button type="button" class="stamp" data-id="${l.id}" title="Fly to ${At(l.name)}">${At(l.name)}</button>`}).join("")}</div>`).join(""):n==="friends"?A=`<div class="friends">${Ft.map(o=>{let l=Tr(o.id),c=he.play[o.id]?.f;return`<button type="button" class="friend${c?" met":""}" data-id="${o.id}" title="Fly to ${At(o.name)}">${ap.friend}<b>${c?At(l.name):"?"}</b><small>${At(c?up[l.animal]||l.animal:o.place)}</small></button>`}).join("")}</div>
      <p class="muted">Every island has a toy animal to meet. Finish everything on an island and its stamp turns gold.</p>`:A=he.cards.length?`<div class="cards">${he.cards.map((o,l)=>`<figure><img src="${o.img}" alt="Postcard from ${At(o.name)}"><figcaption><span>${At(o.name)} \xB7 ${At(o.date)}</span><span><a href="${o.img}" download="postcard-${l+1}.jpg">Save</a> \xB7 <a href="#" data-del="${l}">Remove</a></span></figcaption></figure>`).join("")}</div>
      <p class="muted">Small copies are kept on this device. Use \u201CDownload\u201D right after making a postcard for the full-size picture.</p>`:"<p>No postcards yet. Press <b>P</b> anywhere for photo mode, pick a filter and make one.</p>",as("Passport",r+a+A);for(let o of Q("modal-body").querySelectorAll("[data-t]"))o.onclick=()=>rs(o.dataset.t);for(let o of Q("modal-body").querySelectorAll(".stamp, .friend"))o.onclick=()=>Fs(Ui[o.dataset.id]);for(let o of Q("modal-body").querySelectorAll("[data-del]"))o.onclick=l=>{l.preventDefault(),he.cards.splice(+o.dataset.del,1),hn(),rs("cards")}}function Xh(){var i;let n=es(),e=vl(n);(i=he.mystery)[n]||(i[n]={start:Date.now(),clues:1});let t=Object.keys(he.mystery).sort();for(;t.length>30;)delete he.mystery[t.shift()];return hn(),{key:n,lm:e,m:he.mystery[n]}}function z_(){let n=new Date,e=Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate()+1)-n.getTime(),t=Math.floor(e/36e5),i=Math.floor(e%36e5/6e4);return`${t} h ${i} min`}function $l(){if(k.photo&&As(),k.mode==="island"&&rA(!0),k.mode==="flying")return;let{key:n,lm:e,m:t}=Xh();if(t.done)return gp();let i=Tf(e),s=`<p class="muted">${At(n)} \xB7 the same secret place for everyone today</p>
    ${i.slice(0,t.clues).map((r,a)=>`<div class="clue"><b>Clue ${a+1}.</b> ${At(r)}</div>`).join("")}
    ${t.clues<3?`<button type="button" id="my-more">Show clue ${t.clues+1} (\u2212500 points)</button>`:""}
    <p>Spin the globe and click where you think it is. Closer guesses score more, and guessing within 2 minutes of opening adds a small speed bonus. You get one guess a day. Pins are hidden while you guess.</p>
    <div class="row"><button type="button" class="primary" id="my-go" autofocus>Place my guess</button></div>`;as("Daily Mystery Destination",s),Q("my-go").onclick=()=>{k.guessing=!0,Dr(null),Jn(),Cn(),Fi("Click the globe where you think it is.")},Q("my-more")&&(Q("my-more").onclick=()=>{t.clues=Math.min(3,t.clues+1),hn(),$l()})}Q("guess-move").onclick=()=>{k.pendingGuess=null,Kt.setGuess(null),Q("guess-bar").hidden=!0};Q("guess-ok").onclick=H_;function H_(){if(!k.pendingGuess)return;let{lm:n,m:e}=Xh(),t=k.pendingGuess,i=Math.round($a(t.lat,t.lon,n.lat,n.lon)),s=Math.max(0,(Date.now()-e.start)/1e3),r=Ef(i,s,e.clues);e.done={km:i,secs:Math.round(s),lat:t.lat,lon:t.lon,...r},hn(),k.guessing=!1,k.pendingGuess=null,Q("guess-bar").hidden=!0,Kt.setArc(t,n),ut.play("guess"),Vt={t:0,dur:he.settings.calm?.3:1.4,lat0:Fe.lat,lon0:Fe.lon,lat1:Math.max(-70,Math.min(70,(t.lat+n.lat)/2)),lon1:op(Fe.lon,n.lon),d0:Fe.dist,d1:Math.min(40,20+i/900),bump:0,lm:null},k.mode="flying",Cn(),Rr("mystery",{score:r.total,result:i<500?"close":"far"}),fi("mystery_first"),i<500&&fi("mystery_close"),ss&&ci.leaderboard("mystery_best").submit(r.total,{label:es()}).catch(()=>{}),setTimeout(gp,he.settings.calm?350:1500)}function gp(){let{lm:n,m:e}=Xh(),t=e.done;Kt.setGuess(t.lat,t.lon),Kt.setArc(t,n);let i=Object.entries(he.mystery).filter(([,r])=>r.done).sort((r,a)=>r[0]<a[0]?1:-1).slice(0,7),s=`<p>It was <b>${At(n.name)}</b> in ${At(n.place)}, ${At(n.country)}.</p>
    <div class="row"><span class="score-big">${t.total.toLocaleString()}</span><span class="muted">points \xB7 your guess was ${t.km.toLocaleString()} km away</span></div>
    <p class="muted">Accuracy ${t.accuracy} \xB7 speed bonus ${t.speed} \xB7 clues \u2212${t.cluePenalty}</p>
    <div class="row"><button type="button" class="primary" id="my-visit" autofocus>Visit ${At(n.name)}</button></div>
    <p class="muted">Next mystery in ${z_()} (midnight UTC).</p>
    <h3>Leaderboard</h3><div id="lb">Loading\u2026</div>
    <h3>Your last days</h3><table class="lb">${i.map(([r,a])=>`<tr><td>${At(r)}</td><td>${At(Ui[vl(r).id].name)}</td><td>${a.done.km.toLocaleString()} km</td><td>${a.done.total.toLocaleString()}</td></tr>`).join("")}</table>`;as("Daily Mystery: result",s),Q("my-visit").onclick=()=>Fs(n),V_()}async function V_(){let n=()=>Q("lb");if(await np,!ss){n()&&(n().innerHTML='<p class="muted">The global leaderboard shows when you play Postcard Planet on OpenGame. Your own scores are kept on this device.</p>');return}try{let e=ci.leaderboard("mystery_best"),[t,i]=await Promise.all([e.top({limit:10}),e.me()]);if(!n())return;if(!t.ok){n().innerHTML=t.error==="unavailable"?'<p class="muted">The global leaderboard shows when you play Postcard Planet on OpenGame. Your own scores are kept on this device.</p>':'<p class="muted">The leaderboard could not load just now. Try again later.</p>';return}let s=t.value.entries.map(a=>`<tr class="${a.isMe?"me":""}"><td>#${a.rank}</td><td>${At(a.name||"Traveller")}</td><td>${a.score.toLocaleString()}</td></tr>`).join(""),r=i.ok&&i.value&&!t.value.entries.some(a=>a.isMe)?`<tr class="me"><td>#${i.value.rank}</td><td>You</td><td>${i.value.score.toLocaleString()}</td></tr>`:"";n().innerHTML=s||r?`<table class="lb">${s}${r}</table><p class="muted">Each traveller's best single-day mystery score. Scores are sent by the game, not checked by a referee.</p>`:'<p class="muted">No scores yet. Yours could be first.</p>'}catch{n()&&(n().innerHTML='<p class="muted">The leaderboard could not load just now.</p>')}}var qh={Original:{css:"none",px:null},Warm:{css:"sepia(.25) saturate(1.25) hue-rotate(-8deg)",px:(n,e,t)=>[n*1.08+10,e*1.02+4,t*.88]},Cool:{css:"saturate(.9) hue-rotate(12deg) brightness(1.04)",px:(n,e,t)=>[n*.9,e*1+4,t*1.1+12]},Vintage:{css:"sepia(.55) contrast(.9) brightness(1.06)",px:(n,e,t)=>{let i=n*.3+e*.59+t*.11;return[i*.6+n*.4+28,i*.6+e*.4+16,i*.6+t*.4-4]}},Mono:{css:"grayscale(1) contrast(1.1)",px:(n,e,t)=>{let i=(n*.3+e*.59+t*.11-128)*1.1+128;return[i,i,i]}},Vivid:{css:"saturate(1.6) contrast(1.08)",px:(n,e,t)=>{let i=n*.3+e*.59+t*.11;return[i+(n-i)*1.6,i+(e-i)*1.6,i+(t-i)*1.6]}},Dream:{css:"saturate(1.3) brightness(1.1) contrast(.9)",px:(n,e,t)=>{let i=n*.3+e*.59+t*.11;return[(i+(n-i)*1.3)*.9+32,(i+(e-i)*1.3)*.9+24,(i+(t-i)*1.3)*.9+40]}}};Q("filters").innerHTML=Object.keys(qh).map(n=>`<button type="button" role="radio" data-f="${n}" aria-checked="${n==="Original"}">${n}</button>`).join("");for(let n of Q("filters").querySelectorAll("button"))n.onclick=()=>xp(n.dataset.f);function xp(n){k.filter=n,jt.style.filter=k.photo?qh[n].css:"";for(let e of Q("filters").querySelectorAll("button"))e.setAttribute("aria-checked",String(e.dataset.f===n))}function $h(){k.photo?As():yp()}function yp(){k.mode==="flying"||Bi()||(k.photo=!0,Q("hud").classList.add("hidden"),Q("photo-bar").hidden=!1,xp(k.filter),Q("snap").focus())}function As(){k.photo&&(k.photo=!1,Q("hud").classList.remove("hidden"),Q("photo-bar").hidden=!0,jt.style.filter="")}Q("photo-close").onclick=As;Q("snap").onclick=G_;function Kf(n,e){_p();let t=document.createElement("canvas");t.width=n,t.height=e;let i=t.getContext("2d"),s=Math.round(n*.024),r=Math.round(e*.78);i.fillStyle="#fffaf0",i.fillRect(0,0,n,e);let a=jt.width,A=jt.height,o=n-s*2,l=o/r,c=a,h=a/l;h>A&&(h=A,c=A*l),i.drawImage(jt,(a-c)/2,(A-h)/2,c,h,s,s,o,r);let u=qh[k.filter].px;if(u){let P=i.getImageData(s,s,o,r),L=P.data;for(let M=0;M<L.length;M+=4){let[v,I,R]=u(L[M],L[M+1],L[M+2]);L[M]=v,L[M+1]=I,L[M+2]=R}i.putImageData(P,s,s)}i.strokeStyle="rgba(0,0,0,.12)",i.lineWidth=2,i.strokeRect(s,s,o,r);let d=k.mode==="island"?k.lm:null,g=d?d.name:"Planet Earth",m=d?`${d.place}, ${d.country}`:"Seen from space",p=s+r,f=e-p,x=Math.round(e*.06);i.fillStyle="#2c2a3a",i.textBaseline="middle",i.font=`italic ${Math.round(x*.45)}px Georgia, serif`,i.fillText("Greetings from",s+6,p+f*.27),i.font=`800 ${x}px ui-rounded, "Segoe UI", system-ui, sans-serif`;let y=x;for(;i.measureText(g).width>n*.62&&y>16;)y-=2,i.font=`800 ${y}px ui-rounded, "Segoe UI", system-ui, sans-serif`;i.fillStyle=d?Bl[d.continent]:"#3f97cf",i.fillText(g,s+4,p+f*.56),i.fillStyle="#6a6474",i.font=`${Math.round(x*.38)}px ui-rounded, system-ui, sans-serif`,i.fillText(m,s+6,p+f*.83);let b=n-s-f*1.25,T=p+f*.5,w=f*.36;i.strokeStyle="rgba(123,92,255,.75)",i.lineWidth=3,i.beginPath(),i.arc(b,T,w,0,Math.PI*2),i.stroke(),i.beginPath(),i.arc(b,T,w*.78,0,Math.PI*2),i.stroke(),i.fillStyle="rgba(123,92,255,.85)",i.textAlign="center",i.font=`700 ${Math.round(w*.26)}px ui-rounded, system-ui, sans-serif`,i.fillText("POSTCARD",b,T-w*.25),i.fillText("PLANET",b,T+w*.05),i.font=`${Math.round(w*.22)}px ui-monospace, monospace`,i.fillText(es(),b,T+w*.38);for(let P=0;P<4;P++)i.beginPath(),i.moveTo(b+w*1.1,T-w*.5+P*w*.33),i.bezierCurveTo(b+w*1.5,T-w*.7+P*w*.33,b+w*1.7,T-w*.3+P*w*.33,b+w*2.1,T-w*.5+P*w*.33),i.stroke();return i.textAlign="left",t}function G_(){ut.play("snap");let n=Kf(1200,800),e=Kf(480,320),t=n.toDataURL("image/png"),i=e.toDataURL("image/jpeg",.78),s=k.mode==="island"?k.lm.name:"Planet Earth";he.cards.unshift({name:s,date:es(),img:i}),he.cards=he.cards.slice(0,12),hn(),fi("first_postcard"),Rr("postcard",{level:k.lm?.id||"globe",mode:k.filter}),As();let r=`postcard-${k.lm?.id||"planet"}-${es()}.png`;as("Your postcard",`<img id="post-img" alt="Your postcard from ${At(s)}" src="${t}">
    <div class="row" style="margin-top:10px"><a class="dl" href="${t}" download="${r}"><button type="button" class="primary" tabindex="-1">Download</button></a><button type="button" id="pc-again">Take another</button></div>
    <p class="muted">A small copy is saved in your passport, on this device only.</p>`),Q("pc-again").onclick=()=>{Jn(),yp()}}function W_(){let n=he.settings;as("Settings",`<div class="set">
    <label>Graphics <select id="st-gfx"><option value="auto">Auto (keeps it smooth)</option><option value="high">High</option><option value="low">Low (fastest)</option></select></label>
    <label>Calm motion (shorter flights, no stamp bounce) <input type="checkbox" id="st-calm" ${n.calm?"checked":""}></label>
    <label>Music <input type="range" id="st-music" min="0" max="100" step="5" value="${n.musicVol}"></label>
    <label>Sounds <input type="range" id="st-sound" min="0" max="100" step="5" value="${n.soundVol}"></label>
    <label>Show frame rate <input type="checkbox" id="st-fps" ${n.fps?"checked":""}></label>
    <div class="row"><button type="button" id="st-help">How to play</button><button type="button" id="st-reset">Reset progress</button></div>
    <p class="muted">Your stamps, mystery scores and postcards stay in this browser on this device. Nothing is uploaded, except your daily mystery score when you play on OpenGame, which goes to OpenGame's leaderboard (OpenGame's own privacy policy applies there). Everything else works offline.</p>
    <p class="muted">Map outlines from Natural Earth (public domain). Landmarks are simple toy models, not exact copies. Facts were checked against general knowledge.</p></div>`),Q("st-gfx").value=n.gfx,Q("st-gfx").onchange=t=>{n.gfx=t.target.value,k.quality=1,k.shadows=!0,hn(),Er()},Q("st-calm").onchange=t=>{n.calm=t.target.checked,document.body.classList.toggle("calm",n.calm),hn()};for(let[t,i]of[["st-music","musicVol"],["st-sound","soundVol"]])Q(t).oninput=s=>{n[i]=+s.target.value,ut.ensure(),ut.level()},Q(t).onchange=()=>{hn(),i==="soundVol"&&ut.play("pick")};Q("st-fps").onchange=t=>{n.fps=t.target.checked,Q("fps").hidden=!n.fps,hn()},Q("st-help").onclick=X_;let e=!1;Q("st-reset").onclick=t=>{if(!e){e=!0,t.target.textContent="Tap again to erase everything";return}let i=he.settings;Object.assign(he,Ll(),{settings:i,welcomed:!0,guide:99}),hn(),Tt.got=0,Se.met=Se.follow=!1,Jn(),Cn(),Fi("Progress reset. A fresh passport!")}}var Hh={spin:'<svg viewBox="0 0 90 60"><circle cx="45" cy="28" r="20" fill="#3f97cf"/><path d="M31 20q8-8 15-3t-2 9-13 2zM48 32q9-3 12 2t-9 8z" fill="#7cc86a"/><g class="a-drag"><use href="#hand" x="34" y="24"/></g></svg>',pin:'<svg viewBox="0 0 90 60"><path d="M45 50V26" stroke="#2c2a3a" stroke-width="3"/><circle cx="45" cy="18" r="9" fill="#ff6b5e"/><circle class="a-ring" cx="45" cy="18" r="13" fill="none" stroke="#ff6b5e" stroke-width="3"/><g class="a-tap"><use href="#hand" x="42" y="18"/></g></svg>',walk:'<svg viewBox="0 0 90 60"><g class="a-keys"><use href="#cap" x="35" y="6"/><use href="#cap" x="13" y="28"/><use href="#cap" x="35" y="28"/><use href="#cap" x="57" y="28"/></g><g fill="#2c2a3a" font-size="12" font-weight="800" text-anchor="middle"><text x="45" y="20">W</text><text x="23" y="42">A</text><text x="45" y="42">S</text><text x="67" y="42">D</text></g></svg>',tapwalk:'<svg viewBox="0 0 90 60"><ellipse cx="45" cy="44" rx="34" ry="11" fill="#7cc86a"/><ellipse class="a-ring" cx="52" cy="42" rx="11" ry="4" fill="none" stroke="#ff6b5e" stroke-width="3"/><g class="a-tap"><use href="#hand" x="49" y="40" transform="translate(0,-2)"/></g><circle cx="24" cy="30" r="5" fill="#f2c14e"/><path d="M20 36h8v9h-8z" fill="#2f9e8f"/></svg>',sign:'<svg viewBox="0 0 90 60"><path d="M45 56V34" stroke="#8a5a3b" stroke-width="5"/><rect x="24" y="10" width="42" height="26" rx="3" fill="#f6e7c1" stroke="#8a5a3b" stroke-width="3"/><path d="M31 18h28M31 24h28M31 30h16" stroke="#c9b48c" stroke-width="3"/><circle class="a-pop" cx="68" cy="38" r="11" fill="none" stroke="#d1495b" stroke-width="3" stroke-dasharray="4 2"/></svg>',wonder:'<svg viewBox="0 0 90 60"><path d="M45 6 60 54H30z" fill="#7b6a5c"/><ellipse cx="45" cy="54" rx="26" ry="5" fill="none" stroke="#f2a81d" stroke-width="3"/><g class="a-twinkle" fill="#f2c14e"><circle cx="22" cy="18" r="4"/><circle cx="68" cy="14" r="5"/><circle cx="74" cy="36" r="3.500"/><circle cx="16" cy="38" r="3.500"/><circle cx="45" cy="24" r="4"/></g></svg>',friend:'<svg viewBox="0 0 90 60"><ellipse cx="42" cy="40" rx="17" ry="11" fill="#e8742e"/><circle cx="59" cy="29" r="10" fill="#e8742e"/><path d="m51 22 2-9 6 6zM61 19l6-6 1 9z" fill="#e8742e"/><circle cx="62" cy="28" r="1.800" fill="#2c2a3a"/><path d="M30 46v9M40 48v7M52 46v9" stroke="#4a3a34" stroke-width="4"/><path d="M26 38q-14-4-10-18 8 4 14 14z" fill="#e8742e"/><path class="a-pop" d="M78 14c-3-6-11-2-6 4l6 6 6-6c5-6-3-10-6-4z" fill="#ff6b8a"/></svg>',keeps:'<svg viewBox="0 0 90 60"><g class="a-pop" fill="#f2c14e" stroke="#c98a12" stroke-width="1.500"><path id="st" d="m22 20 3 7 7 .500-5.500 4.500 2 7-6.500-4-6.500 4 2-7L12 27.500l7-.500z"/><path d="m45 10 3 7 7 .500-5.500 4.500 2 7-6.500-4-6.500 4 2-7L35 17.500l7-.500z"/><path d="m68 20 3 7 7 .500-5.500 4.500 2 7-6.500-4-6.500 4 2-7L58 27.500l7-.500z"/></g></svg>',next:'<svg viewBox="0 0 90 60"><path d="M12 46Q45 2 78 40" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="5 5"/><circle cx="12" cy="46" r="6" fill="#f2c14e"/><circle cx="78" cy="42" r="6" fill="#ff6b5e"/><path class="a-fly" d="m36 22 20-6-7 18-4-8z" fill="#7b5cff"/></svg>'},Yh=matchMedia("(pointer: coarse)").matches;function X_(){let n=(e,t)=>`<figure class="how">${Hh[e]}<figcaption>${t}</figcaption></figure>`;as("How to play",`<div class="hows">${n("spin","Spin")}${n("pin","Pick a place")}${n(Yh?"tapwalk":"walk","Walk")}${n("sign","Read, get a stamp")}${n("wonder","Bring it to life")}${n("friend","Make a friend")}${n("keeps","Find 3 keepsakes")}${n("next","Next trip")}</div>
    <p class="muted">No timer and no way to fail. Keys: E use, Q/R turn, N next, P photo, M mystery, F search, B passport.</p>
    <div class="row"><button type="button" class="primary" id="hp-ok" autofocus>Got it</button><button type="button" id="hp-guide">Show me around</button></div>`),Q("hp-ok").onclick=Jn,Q("hp-guide").onclick=()=>{Vh=0,Fl=Fe.lon,Jn(),nA(k.mode==="island"?2:0)}}var zl=[["spin","Spin the globe"],["pin","Pick a place"],["walk","Follow the footprints"],["wonder","Bring it to life"],["friend","Say hello"],["next","Next trip"]],Nl=0,Ul=null,Qf="",ns=null,Vh=0,Fl=0;function vp(){return he.guide<zl.length&&!k.guessing}function nA(n){he.guide=n,Nl=0,Ul=null,ns=null,hn(),n>=zl.length&&(he.welcomed=!0,hn()),Cn()}Q("guide-skip").onclick=()=>{nA(99),jt.focus()};function q_(n,e){let t=vp()&&!Bi()&&!k.photo&&k.mode!=="flying";Q("guide").hidden=!t;let i=Q("point"),s=()=>{i.hidden=!0};if(!t){s(),Ls.show(null);return}Nl+=n;let r=he.guide;if(r<2&&k.mode==="island"&&(nA(2),r=2),r>=2&&r<5)if(k.mode==="globe")r=1;else{let h=gn(he,k.lm.id),u=h.stamp?h.wonder?Gt.on?-1:h.friend?5:4:3:2;if(u!==r&&u>0&&(nA(u),r=u),u<0){Q("guide").hidden=!0,s(),Ls.show(null);return}}r===0&&(Vh+=Math.abs(Fe.lon-Fl)<40&&($t?.moved||Pt.size)?Math.abs(Fe.lon-Fl):0,Fl=Fe.lon,Vh>25&&(nA(1),r=1));let a=k.mode==="island"?kl():null,A=a&&a.kind===["","","sign","wonder","friend"][r],o=`${r}|${A}|${k.selected?1:0}`;if(o!==Qf){Qf=o;let[h,u]=zl[r];Q("guide-pic").innerHTML=A?Hh[h==="walk"?"sign":h]:Hh[h==="walk"&&Yh?"tapwalk":h],Q("guide-word").textContent=r===1&&k.selected?"Fly there":A&&r===2?"Read it":u,Q("guide-dots").innerHTML=zl.map((d,g)=>`<i class="${g<r?"ok":g===r?"now":""}"></i>`).join("")}Q("pc-go").classList.toggle("pulse",r===1&&!!k.selected),Q("action").classList.toggle("pulse",!!A),document.querySelector('[data-act="next"]').classList.toggle("pulse",r===5);let l=(h,u,d)=>{i.hidden=!1,i.className=d,i.style.left=`${h}px`,i.style.top=`${u}px`};if(r===0)l(window.innerWidth/2,window.innerHeight*.52,"drag");else if(r===1&&!k.selected){let h=Yt.position.clone().normalize(),u=m=>Kt.pinPos[m].head.clone().normalize().dot(h),d=Wl(),g=m=>{let p=Kt.pinPos[m].head.clone().project(Yt);return Math.abs(p.x)<.8&&Math.abs(p.y)<.6};if(ns===null||u(ns)<.72||!g(ns)||!d.has(Ft[ns].id)){let m=-1;Ft.forEach((p,f)=>{d.has(p.id)&&(m<0||u(f)>u(m))&&(m=f)}),ns=m<0?null:m}if(ns===null)s();else{let m=Kt.pinPos[ns].head.clone().project(Yt);l((m.x+1)/2*window.innerWidth,(1-m.y)/2*window.innerHeight,"tap")}}else s();let c=r===2?{x:gt.x-.7,z:gt.z+1.2}:r===3?Tt.pad:r===4?Se:null;c&&!A&&Oe.wide<.5?((!Ul||Nl>.4)&&(Ul=El(is,Cr,ce,c),Nl=0),Ls.show([{x:ce.x,z:ce.z},...Ul],he.settings.calm?0:e/1e3)):Ls.show(null)}var ep=performance.now(),tp=!0;function _p(){yn.render(k.mode==="island"?Qt:Ir,k.mode==="island"?On:Yt)}function bp(n){requestAnimationFrame(bp);let e=Math.min(.05,(n-ep)/1e3);if(ep=n,k.hostPaused)return;let t=k_();k.mode==="globe"||k.mode==="flying"?$_(e,t):Y_(e,t,n),q_(e,n),_p(),T_(e),xn.fpsT+=e,xn.fpsN++,xn.fpsT>.5&&(he.settings.fps&&(Q("fps").textContent=`${Math.round(xn.fpsN/xn.fpsT)} fps \xB7 ${yn.info.render.calls} draws`),xn.fpsT=0,xn.fpsN=0),tp&&(tp=!1,Q("loading").classList.add("gone"),Q("hud").classList.remove("hidden"),np.then(()=>{ss&&ci.ready()}),Ol||Fi("This browser is not keeping progress, so stamps last until you close the page.",4e3))}function $_(n,e){if(Vt){Vt.t=Math.min(1,Vt.t+n/Vt.dur);let i=C_(Vt.t);if(Fe.lat=Vt.lat0+(Vt.lat1-Vt.lat0)*i,Fe.lon=Vt.lon0+(Vt.lon1-Vt.lon0)*i,Fe.dist=Vt.d0+(Vt.d1-Vt.d0)*i+Math.sin(i*Math.PI)*Vt.bump,Vt.t>=1){let s=Vt.lm;Vt=null,k.mode="globe",s?P_(s):Cn()}}else if(!Bi()){let i=(Pt.has("KeyD")||Pt.has("ArrowRight")?1:0)-(Pt.has("KeyA")||Pt.has("ArrowLeft")?1:0)+e.x,s=(Pt.has("KeyW")||Pt.has("ArrowUp")?1:0)-(Pt.has("KeyS")||Pt.has("ArrowDown")?1:0)-e.y;if((i||s)&&(Fe.lon+=i*70*n*(Fe.dist/32),Fe.lat=Math.max(-80,Math.min(80,Fe.lat+s*50*n*(Fe.dist/32))),Fe.vlon=Fe.vlat=0),!$t){Fe.lon+=Fe.vlon*n,Fe.lat=Math.max(-80,Math.min(80,Fe.lat+Fe.vlat*n));let r=Math.exp(-n*4);Fe.vlon*=r,Fe.vlat*=r}!$t&&!k.selected&&!k.guessing&&he.guide!==1&&!i&&!s&&Math.abs(Fe.vlon)<.5&&!he.settings.calm&&(Fe.lon+=n*2.5)}let t=Math.max(.5,Math.min(1,Fe.dist/30));Math.abs(t-kh)>.03&&(kh=t,Pr()),Kt.clouds.rotation.y+=n*(he.settings.calm?.004:.012),sp()}var Za=new Rt;function Y_(n,e,t){let i=Bi(),s=(Pt.has("KeyQ")?1:0)-(Pt.has("KeyR")?1:0)+(e.turn||0);!i&&s&&(Oe.yaw+=s*1.9*n);let r=0,a=0;!i&&!(k.photo&&!1)&&(r=(Pt.has("KeyD")||Pt.has("ArrowRight")?1:0)-(Pt.has("KeyA")||Pt.has("ArrowLeft")?1:0)+e.x,a=(Pt.has("KeyW")||Pt.has("ArrowUp")?1:0)-(Pt.has("KeyS")||Pt.has("ArrowDown")?1:0)-e.y);let A=0,o=0;if(r||a){ce.route=null,ce.auto=null,Oe.intro=0;let w=Math.hypot(r,a);w>1&&(r/=w,a/=w),A=r*Math.cos(Oe.yaw)-a*Math.sin(Oe.yaw),o=-r*Math.sin(Oe.yaw)-a*Math.cos(Oe.yaw)}else if(ce.route&&!i){let w=ce.auto==="friend"?Se:null,P=ce.route[0],L=P.x-ce.x,M=P.z-ce.z,v=Math.hypot(L,M);if(w&&Math.hypot(w.x-ce.x,w.z-ce.z)<1.7?ce.route=null:v<Math.max(.2,5*n)?(ce.route.shift(),ce.route.length||(ce.route=null)):(A=L/v,o=M/v),!ce.route){let I=ce.auto;ce.auto=null,I&&kl()?.kind===I&&Xl()}}let l=5;if(A||o){let w=D_(A*l*n,o*l*n);!w&&ce.route&&(ce.stuck+=n,ce.stuck>.6&&(ce.route=null,ce.auto=null)),!w&&r===0&&a===0&&!ce.route&&(ce.walk=0);let P=Math.atan2(A,o);zh(ce,P,n*12),ce.walk+=n*10}else ce.walk=0;let c=Ml(ce.x,ce.z);Ns.position.set(ce.x,c+(ce.walk?Math.abs(Math.sin(ce.walk))*.08:0),ce.z),Ns.rotation.y=ce.face;let h=ce.walk?Math.sin(ce.walk)*.6:0;Ns.children[1].rotation.x=h,Ns.children[2].rotation.x=-h,!i&&!k.photo&&N_();let u=t/1e3,d=he.settings.calm;U_(n,u),Oe.intro=Math.max(0,Oe.intro-n);let g=Oe.intro>0||Gt.on&&!ce.walk&&!k.photo?1:0;Oe.wide+=Math.sign(g-Oe.wide)*Math.min(Math.abs(g-Oe.wide),n*(g?1.3:1.1));let m=lp(),p=1-Math.exp(-n*8);Oe.x+=(m.x-Oe.x)*p,Oe.y+=(m.y-Oe.y)*p,Oe.z+=(m.z-Oe.z)*p,Oe.lx=m.tx,Oe.ly=m.ty,Oe.lz=m.tz,On.position.set(Oe.x,Oe.y,Oe.z),On.lookAt(Oe.lx,Oe.ly,Oe.lz),Bh.yaw=Oe.yaw,Gt.update(n,Us,Bh);let f=gn(he,k.lm.id),x=!k.photo,y=d?0:Math.sin(t/400)*.14;Ni.sign.visible=x&&!f.stamp,Ni.sign.position.y=3+y,Ni.wonder.visible=x&&!f.wonder&&!Gt.on,Ni.wonder.position.y=2.3+y,Ni.friend.visible=x&&!f.friend&&!Se.met,pi.geometry.boundingBox||pi.geometry.computeBoundingBox(),Ni.friend.position.set(Se.x,pi.geometry.boundingBox.max.y+.95+y,Se.z),Ka.visible=x&&!Gt.on,Ka.scale.setScalar(d?1:1+Math.sin(t/300)*.07),Ka.position.y=.09;let b=0;Tt.keeps.forEach((w,P)=>{let L=!(Tt.got&1<<P);L&&b++,Za.position.set(w.x,.85+(d?0:Math.sin(t/500+P)*.1),w.z),Za.rotation.set(0,d?0:u*1.6+P,0),Za.scale.setScalar(L?1.25:1e-4),Za.updateMatrix(),Qa.setMatrixAt(P,Za.matrix)}),Qa.visible=b>0,Qa.instanceMatrix.needsUpdate=!0;let T=!i&&!k.photo?kl():null;Q("action").hidden=!T,T&&(Q("action-text").textContent=T.text)}document.body.classList.toggle("calm",!!he.settings.calm);Q("fps").hidden=!he.settings.fps;Er();sp();Cn();he.lastId&&Ui[he.lastId]&&(Fe.lat=Math.max(-70,Math.min(70,Ui[he.lastId].lat)),Fe.lon=Ui[he.lastId].lon);Gh(Ft[0],!0);eA();Gt.warm(!0);Ls.m.visible=!0;yn.render(Qt,On);Gt.warm(!1);Ls.m.visible=!1;k.mode="globe";k.lm=null;Kt.warm(!0);yn.render(Ir,Yt);Kt.warm(!1);Cn();requestAnimationFrame(bp);window.__pp={get state(){return{mode:k.mode,lm:k.lm?.id||null,selected:k.selected?.id||null,x:ce.x,z:ce.z,stamps:Ds(),photo:k.photo,guessing:k.guessing,modal:Bi()?Q("modal-title").textContent:null,quality:k.quality,shadows:k.shadows,orbit:{...Fe}}},sign:gt,spawn:Li,touch:Yh,get play(){return{pad:Tt.pad,keeps:Tt.keeps,got:Tt.got,friend:{x:Se.x,z:Se.z,met:Se.met,follow:Se.follow},fx:Gt.on?Gt.play.fx:null,wide:Oe.wide,mood:Gt.mood,trail:Ls.m.visible,guide:he.guide,route:!!ce.route,done:k.lm?gn(he,k.lm.id):null}},audio:()=>({on:!!ut.ctx,state:ut.ctx?.state||null,tune:ut.music?.name||null,bar:ut.music?.bar||0,music:ut.mus?.gain.value,sfx:ut.sfx?.gain.value,master:ut.master?.gain.value}),Music:ja,mystery:()=>vl(es()).id,progs:()=>yn.info.programs.map(n=>n.name+":"+n.cacheKey.length),info:()=>({calls:yn.info.render.calls,tris:yn.info.render.triangles,programs:yn.info.programs?.length||0}),pinScreen(n){let e=Ft.findIndex(i=>i.id===n),t=Kt.pinPos[e].head.clone().project(Yt);return{x:(t.x+1)/2*window.innerWidth,y:(1-t.y)/2*window.innerHeight}},lookAt(n,e){Fe.lat=n,Fe.lon=e,Fe.vlat=Fe.vlon=0},screenOf(n,e){let t=new D(...Ii(n,e,jn+.1)).project(Yt);return{x:(t.x+1)/2*window.innerWidth,y:(1-t.y)/2*window.innerHeight}},groundScreen(n,e){let t=new D(n,0,e).project(On);return{x:(t.x+1)/2*window.innerWidth,y:(1-t.y)/2*window.innerHeight}},sdk:()=>ss,board:async()=>{let n=ci.leaderboard("mystery_best");return{top:await n.top({limit:10}),me:await n.me()}},shown:()=>Wl().size,cards:()=>he.cards.length,enter(n){Jn(),Gh(Ui[n]),Oe.intro=0,Oe.wide=0,eA()},near(){Oe.dist=7,eA()},wonder(){hp()},put(n,e){ce.x=n,ce.z=e,ce.route=null},fxTime(n){Gt.t=n,Oe.wide=1,eA()}};
/*! For license information please see game.js.LEGAL.txt */
