(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var ir=`attached`,gi=1e3,bu=1001,xu=1002,i=1003,a=1004,o=1005,s=1006,c=1007,l=1008,u=1009,d=1010,f=1011,p=1012,m=1013,h=1014,g=1015,_=1016,v=1017,y=1018,b=1020,x=35902,S=35899,C=1021,w=1022,T=1023,E=1026,D=1027,O=1028,k=1029,A=1030,j=1031,M=1033,N=33776,P=33777,ee=33778,te=33779,F=35840,I=35841,ne=35842,L=35843,re=36196,ie=37492,ae=37496,oe=37488,se=37489,ce=37490,R=37491,le=37808,ue=37809,de=37810,fe=37811,pe=37812,me=37813,he=37814,ge=37815,_e=37816,ve=37817,z=37818,ye=37819,be=37820,xe=37821,Se=36492,Ce=36494,we=36495,Te=36283,Ee=36284,et=36285,B=36286,tt=2300,nt=2301,rt=2302,V=2303,it=2400,at=2401,ot=2402,H=2500,st=3200,ct=`srgb`,U=`srgb-linear`,lt=`linear`,ut=`srgb`,dt=7680,ft=35044,pt=35048,mt=2e3;function ht(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}var gt={};function _t(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function vt(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function W(...e){e=vt(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function yt(...e){e=vt(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function bt(...e){let t=e.join(` `);t in gt||(gt[t]=!0,W(...e))}var xt={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},St=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},Ct=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),wt=1234567,Tt=Math.PI/180,Et=180/Math.PI;function en(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(Ct[e&255]+Ct[e>>8&255]+Ct[e>>16&255]+Ct[e>>24&255]+`-`+Ct[t&255]+Ct[t>>8&255]+`-`+Ct[t>>16&15|64]+Ct[t>>24&255]+`-`+Ct[n&63|128]+Ct[n>>8&255]+`-`+Ct[n>>16&255]+Ct[n>>24&255]+Ct[r&255]+Ct[r>>8&255]+Ct[r>>16&255]+Ct[r>>24&255]).toLowerCase()}function tn(e,t,n){return Math.max(t,Math.min(n,e))}function nn(e,t){return(e%t+t)%t}function rn(e,t,n){return(1-n)*e+n*t}function an(e){return 2**Math.floor(Math.log2(e))}function on(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function sn(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=on(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function cn(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=on(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var G={DEG2RAD:Tt,RAD2DEG:Et,generateUUID:en,clamp:tn,euclideanModulo:nn,mapLinear:function(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)},inverseLerp:function(e,t,n){return e===t?0:(n-e)/(t-e)},lerp:rn,damp:function(e,t,n,r){return rn(e,t,1-Math.exp(-n*r))},pingpong:function(e,t=1){return t-Math.abs(nn(e,t*2)-t)},smoothstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*(3-2*e)},smootherstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*e*(e*(e*6-15)+10)},randInt:function(e,t){return e+Math.floor(Math.random()*(t-e+1))},randFloat:function(e,t){return e+Math.random()*(t-e)},randFloatSpread:function(e){return e*(.5-Math.random())},seededRandom:function(e){e!==void 0&&(wt=e);let t=wt+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),(((t^=t+Math.imul(t^t>>>7,t|61))^t>>>14)>>>0)/4294967296},degToRad:function(e){return e*Tt},radToDeg:function(e){return e*Et},isPowerOfTwo:function(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e},ceilPowerOfTwo:function(e){return 2**Math.ceil(Math.log2(e))},floorPowerOfTwo:an,setQuaternionFromProperEuler:function(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:W(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}},normalize:cn,denormalize:sn},K=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=tn(this.x,e.x,t.x),this.y=tn(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=tn(this.x,e,t),this.y=tn(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(tn(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(tn(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},ln=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:W(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0):(this._x=0,this._y=-e.z,this._z=e.y)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x),this._w=n,this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(tn(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},q=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(dn.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(dn.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=tn(this.x,e.x,t.x),this.y=tn(this.y,e.y,t.y),this.z=tn(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=tn(this.x,e,t),this.y=tn(this.y,e,t),this.z=tn(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(tn(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return un.copy(this).projectOnVector(e),this.sub(un)}reflect(e){return this.sub(un.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(tn(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},un=new q,dn=new ln,fn=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return bt(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(pn.makeScale(e,t)),this}rotate(e){return bt(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(pn.makeRotation(-e)),this}translate(e,t){return bt(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(pn.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},pn=new fn,mn=new fn().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),hn=new fn().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),gn=function(){let e={enabled:!0,workingColorSpace:U,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=_n(e.r),e.g=_n(e.g),e.b=_n(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=vn(e.r),e.g=vn(e.g),e.b=vn(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?lt:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[U]:{primaries:t,whitePoint:r,transfer:lt,toXYZ:mn,fromXYZ:hn,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:ct},outputColorSpaceConfig:{drawingBufferColorSpace:ct}},[ct]:{primaries:t,whitePoint:r,transfer:ut,toXYZ:mn,fromXYZ:hn,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:ct}}}),e}();function _n(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function vn(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var yn,bn=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{yn===void 0&&(yn=ht(`canvas`)),yn.width=e.width,yn.height=e.height;let t=yn.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=yn}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=ht(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=_n(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(_n(t[e]/255)*255):t[e]=_n(t[e]);return{data:t,width:e.width,height:e.height}}return W(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},xn=0,Sn=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:xn++}),this.uuid=en(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Cn(r[t].image)):e.push(Cn(r[t]))}else e=Cn(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Cn(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?bn.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(W(`Texture: Unable to serialize Texture.`),{})}var wn=0,Tn=new q,En=class e extends St{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=bu,i=bu,a=s,o=l,c=T,d=u,f=e.DEFAULT_ANISOTROPY,p=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:wn++}),this.uuid=en(),this.name=``,this.source=new Sn(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=f,this.format=c,this.internalFormat=null,this.type=d,this.offset=new K(0,0),this.repeat=new K(1,1),this.center=new K(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new fn,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=p,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Tn).x}get height(){return this.source.getSize(Tn).y}get depth(){return this.source.getSize(Tn).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){W(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?W(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case gi:e.x-=Math.floor(e.x);break;case bu:e.x=e.x<0?0:1;break;case xu:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case gi:e.y-=Math.floor(e.y);break;case bu:e.y=e.y<0?0:1;break;case xu:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};En.DEFAULT_IMAGE=null,En.DEFAULT_MAPPING=300,En.DEFAULT_ANISOTROPY=1;var er=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=tn(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=e.elements,o=a[0],s=a[4],c=a[8],l=a[1],u=a[5],d=a[9],f=a[2],p=a[6],m=a[10];if(Math.abs(s-l)<.01&&Math.abs(c-f)<.01&&Math.abs(d-p)<.01){if(Math.abs(s+l)<.1&&Math.abs(c+f)<.1&&Math.abs(d+p)<.1&&Math.abs(o+u+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let e=(o+1)/2,a=(u+1)/2,h=(m+1)/2,g=(s+l)/4,_=(c+f)/4,v=(d+p)/4;return e>a&&e>h?e<.01?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=g/n,i=_/n):a>h?a<.01?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(a),n=g/r,i=v/r):h<.01?(r=n=.707106781,i=0):(i=Math.sqrt(h),n=_/i,r=v/i),this.set(n,r,i,t),this}let h=Math.sqrt((p-d)*(p-d)+(c-f)*(c-f)+(l-s)*(l-s));return Math.abs(h)<.001&&(h=1),this.x=(p-d)/h,this.y=(c-f)/h,this.z=(l-s)/h,this.w=Math.acos((o+u+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=tn(this.x,e.x,t.x),this.y=tn(this.y,e.y,t.y),this.z=tn(this.z,e.z,t.z),this.w=tn(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=tn(this.x,e,t),this.y=tn(this.y,e,t),this.z=tn(this.z,e,t),this.w=tn(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(tn(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},tr=class extends St{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:s,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new er(0,0,e,t),this.scissorTest=!1,this.viewport=new er(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new En({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:s,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++){let i=this.textures[r],a=i.images?i.images[0]:i.image;a.width=e,a.height=t,a.depth=n,i.isData3DTexture!==!0&&(i.isArrayTexture=a.depth>1)}let r=this._depthTexture;this.textures.length===0&&r!==null&&r.renderTarget===this&&(r.image.width=e,r.image.height=t,r.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Sn(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},nr=class extends tr{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},rr=class extends En{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=i,this.minFilter=i,this.wrapR=bu,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},e=class extends En{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=i,this.minFilter=i,this.wrapR=bu,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},J=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1)):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2)),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/ar.setFromMatrixColumn(e,0).length(),i=1/ar.setFromMatrixColumn(e,1).length(),a=1/ar.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(sr,e,cr)}lookAt(e,t,n){let r=this.elements;return dr.subVectors(e,t),dr.lengthSq()===0&&(dr.z=1),dr.normalize(),lr.crossVectors(n,dr),lr.lengthSq()===0&&(Math.abs(n.z)===1?dr.x+=1e-4:dr.z+=1e-4,dr.normalize(),lr.crossVectors(n,dr)),lr.normalize(),ur.crossVectors(dr,lr),r[0]=lr.x,r[4]=ur.x,r[8]=dr.x,r[1]=lr.y,r[5]=ur.y,r[9]=dr.y,r[2]=lr.z,r[6]=ur.z,r[10]=dr.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],P=r[7],ee=r[11],te=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*P,i[8]=a*C+o*D+s*j+c*ee,i[12]=a*w+o*O+s*M+c*te,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*P,i[9]=l*C+u*D+d*j+f*ee,i[13]=l*w+u*O+d*M+f*te,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*P,i[10]=p*C+m*D+h*j+g*ee,i[14]=p*w+m*O+h*M+g*te,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*P,i[11]=_*C+v*D+y*j+b*ee,i[15]=_*w+v*O+y*M+b*te,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=ar.set(r[0],r[1],r[2]).length(),o=ar.set(r[4],r[5],r[6]).length(),s=ar.set(r[8],r[9],r[10]).length();i<0&&(a=-a),or.copy(this);let c=1/a,l=1/o,u=1/s;return or.elements[0]*=c,or.elements[1]*=c,or.elements[2]*=c,or.elements[4]*=l,or.elements[5]*=l,or.elements[6]*=l,or.elements[8]*=u,or.elements[9]*=u,or.elements[10]*=u,t.setFromRotationMatrix(or),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=mt,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=mt,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},ar=new q,or=new J,sr=new q(0,0,0),cr=new q(1,1,1),lr=new q,ur=new q,dr=new q,fr=new J,pr=new ln,mr=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(tn(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-tn(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(tn(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-tn(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(tn(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-tn(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:W(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return fr.makeRotationFromQuaternion(e),this.setFromRotationMatrix(fr,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return pr.setFromEuler(this),this.setFromQuaternion(pr,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};mr.DEFAULT_ORDER=`XYZ`;var hr=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},gr=0,_r=new q,vr=new ln,yr=new J,br=new q,xr=new q,Sr=new q,Cr=new ln,wr=new q(1,0,0),Tr=new q(0,1,0),Er=new q(0,0,1),ei={type:`added`},ti={type:`removed`},ni={type:`childadded`,child:null},ri={type:`childremoved`,child:null},ii=!0,ai=!0,oi=class e extends St{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:gr++}),this.uuid=en(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new q,n=new mr,r=new ln,i=new q(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new J},normalMatrix:{value:new fn}}),this.matrix=new J,this.matrixWorld=new J,this.matrixAutoUpdate=ii,this.matrixWorldAutoUpdate=ai,this.matrixWorldNeedsUpdate=!1,this.layers=new hr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return vr.setFromAxisAngle(e,t),this.quaternion.multiply(vr),this}rotateOnWorldAxis(e,t){return vr.setFromAxisAngle(e,t),this.quaternion.premultiply(vr),this}rotateX(e){return this.rotateOnAxis(wr,e)}rotateY(e){return this.rotateOnAxis(Tr,e)}rotateZ(e){return this.rotateOnAxis(Er,e)}translateOnAxis(e,t){return _r.copy(e).applyQuaternion(this.quaternion),this.position.add(_r.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(wr,e)}translateY(e){return this.translateOnAxis(Tr,e)}translateZ(e){return this.translateOnAxis(Er,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(yr.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?br.copy(e):br.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),xr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?yr.lookAt(xr,br,this.up):yr.lookAt(br,xr,this.up),this.quaternion.setFromRotationMatrix(yr),r&&(yr.extractRotation(r.matrixWorld),vr.setFromRotationMatrix(yr),this.quaternion.premultiply(vr.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?yt(`Object3D.add: object can't be added as a child of itself.`,e):e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ei),ni.child=e,this.dispatchEvent(ni),ni.child=null):yt(`Object3D.add: object not an instance of THREE.Object3D.`,e),this}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(ti),ri.child=e,this.dispatchEvent(ri),ri.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),yr.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),yr.multiply(e.parent.matrixWorld)),e.applyMatrix4(yr),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ei),ni.child=e,this.dispatchEvent(ni),ni.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xr,e,Sr),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xr,Cr,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,r.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(r.count=this.count),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(r.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return bt(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),ii}static set DEFAULT_MATRIX_AUTO_UPDATE(e){bt(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),ii=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return bt(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),ai}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){bt(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),ai=e}};oi.DEFAULT_UP=new q(0,1,0);var si=class extends oi{constructor(){super(),this.isGroup=!0,this.type=`Group`}},ci={type:`move`},li=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new si,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new si,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new q,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new q),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new si,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new q,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new q,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(ci)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new si;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},ui={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},di={h:0,s:0,l:0},fi={h:0,s:0,l:0};function pi(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var Y=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){return t===void 0&&n===void 0?e&&e.isColor?this.copy(e):typeof e==`number`?this.setHex(e):typeof e==`string`&&this.setStyle(e):this.setRGB(e,t,n),this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=ct){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,gn.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=gn.workingColorSpace){return this.r=e,this.g=t,this.b=n,gn.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=gn.workingColorSpace){if(e=nn(e,1),t=tn(t,0,1),n=tn(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=pi(i,r,e+1/3),this.g=pi(i,r,e),this.b=pi(i,r,e-1/3)}return gn.colorSpaceToWorking(this,r),this}setStyle(e,t=ct){function n(t){t!==void 0&&parseFloat(t)<1&&W(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:W(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);W(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=ct){let n=ui[e.toLowerCase()];return n===void 0?W(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=_n(e.r),this.g=_n(e.g),this.b=_n(e.b),this}copyLinearToSRGB(e){return this.r=vn(e.r),this.g=vn(e.g),this.b=vn(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=ct){return gn.workingToColorSpace(mi.copy(this),e),Math.round(tn(mi.r*255,0,255))*65536+Math.round(tn(mi.g*255,0,255))*256+Math.round(tn(mi.b*255,0,255))}getHexString(e=ct){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=gn.workingColorSpace){gn.workingToColorSpace(mi.copy(this),t);let n=mi.r,r=mi.g,i=mi.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=gn.workingColorSpace){return gn.workingToColorSpace(mi.copy(this),t),e.r=mi.r,e.g=mi.g,e.b=mi.b,e}getStyle(e=ct){gn.workingToColorSpace(mi.copy(this),e);let t=mi.r,n=mi.g,r=mi.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(di),this.setHSL(di.h+e,di.s+t,di.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(di),e.getHSL(fi),di.s===0&&(di.h=fi.h),fi.s===0&&(fi.h=di.h);let n=rn(di.h,fi.h,t),r=rn(di.s,fi.s,t),i=rn(di.l,fi.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},mi=new Y;Y.NAMES=ui;var hi=class e{constructor(e,t=1,n=1e3){this.isFog=!0,this.name=``,this.color=new Y(e),this.near=t,this.far=n}clone(){return new e(this.color,this.near,this.far)}toJSON(){return{type:`Fog`,name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},t=class extends oi{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new mr,this.environmentIntensity=1,this.environmentRotation=new mr,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},_i=new q,vi=new q,yi=new q,bi=new q,xi=new q,Si=new q,Ci=new q,wi=new q,Ti=new q,Ei=new q,ea=new er,ta=new er,na=new er,ra=class e{constructor(e=new q,t=new q,n=new q){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),_i.subVectors(e,t),r.cross(_i);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){_i.subVectors(r,t),vi.subVectors(n,t),yi.subVectors(e,t);let a=_i.dot(_i),o=_i.dot(vi),s=_i.dot(yi),c=vi.dot(vi),l=vi.dot(yi),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,bi)!==null&&bi.x>=0&&bi.y>=0&&bi.x+bi.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,bi)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,bi.x),s.addScaledVector(a,bi.y),s.addScaledVector(o,bi.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return ea.setScalar(0),ta.setScalar(0),na.setScalar(0),ea.fromBufferAttribute(e,t),ta.fromBufferAttribute(e,n),na.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(ea,i.x),a.addScaledVector(ta,i.y),a.addScaledVector(na,i.z),a}static isFrontFacing(e,t,n,r){return _i.subVectors(n,t),vi.subVectors(e,t),_i.cross(vi).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return _i.subVectors(this.c,this.b),vi.subVectors(this.a,this.b),_i.cross(vi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;xi.subVectors(r,n),Si.subVectors(i,n),wi.subVectors(e,n);let s=xi.dot(wi),c=Si.dot(wi);if(s<=0&&c<=0)return t.copy(n);Ti.subVectors(e,r);let l=xi.dot(Ti),u=Si.dot(Ti);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(xi,a);Ei.subVectors(e,i);let f=xi.dot(Ei),p=Si.dot(Ei);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Si,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return Ci.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(Ci,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(xi,a).addScaledVector(Si,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},ia=class{constructor(e=new q(1/0,1/0,1/0),t=new q(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(oa.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(oa.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=oa.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,oa):oa.fromBufferAttribute(r,t),oa.applyMatrix4(e.matrixWorld),this.expandByPoint(oa);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),sa.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),sa.copy(e.boundingBox)),sa.applyMatrix4(e.matrixWorld),this.union(sa)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return!e.isEmpty()&&(this.clampPoint(e.center,oa),oa.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(ma),ha.subVectors(this.max,ma),ca.subVectors(e.a,ma),la.subVectors(e.b,ma),ua.subVectors(e.c,ma),!ya(va,ca,la,ua,ha)))return!1;da.subVectors(la,ca),fa.subVectors(ua,la),pa.subVectors(ca,ua);let t=[0,-da.z,da.y,0,-fa.z,fa.y,0,-pa.z,pa.y,da.z,0,-da.x,fa.z,0,-fa.x,pa.z,0,-pa.x,-da.y,da.x,0,-fa.y,fa.x,0,-pa.y,pa.x,0];return ya(t,ca,la,ua,ha)?(ga.crossVectors(da,fa),t=[ga.x,ga.y,ga.z],ya(t,ca,la,ua,ha)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,oa).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(oa).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(aa[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),aa[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),aa[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),aa[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),aa[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),aa[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),aa[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),aa[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(aa)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},aa=[new q,new q,new q,new q,new q,new q,new q,new q],oa=new q,sa=new ia,ca=new q,la=new q,ua=new q,da=new q,fa=new q,pa=new q,ma=new q,ha=new q,ga=new q,_a=new q,va=[1,0,0,0,1,0,0,0,1];function ya(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){_a.fromArray(e,a);let o=i.x*Math.abs(_a.x)+i.y*Math.abs(_a.y)+i.z*Math.abs(_a.z),s=t.dot(_a),c=n.dot(_a),l=r.dot(_a);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var ba=new q,xa=new K,Sa=0,Ca=class extends St{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Sa++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=ft,this.updateRanges=[],this.gpuType=g,this.version=0,this._normalizationScale=e===void 0?void 0:on(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)xa.fromBufferAttribute(this,t),xa.applyMatrix3(e),this.setXY(t,xa.x,xa.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)ba.fromBufferAttribute(this,t),ba.applyMatrix3(e),this.setXYZ(t,ba.x,ba.y,ba.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)ba.fromBufferAttribute(this,t),ba.applyMatrix4(e),this.setXYZ(t,ba.x,ba.y,ba.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)ba.fromBufferAttribute(this,t),ba.applyNormalMatrix(e),this.setXYZ(t,ba.x,ba.y,ba.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)ba.fromBufferAttribute(this,t),ba.transformDirection(e),this.setXYZ(t,ba.x,ba.y,ba.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?sn(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?cn(e,this.array):Math.round(e*t)}},wa=class extends Ca{constructor(e,t,n){super(new Uint16Array(e),t,n)}},Ta=class extends Ca{constructor(e,t,n){super(new Uint32Array(e),t,n)}},Ea=class extends Ca{constructor(e,t,n){super(new Float32Array(e),t,n)}},eo=new ia,to=new q,no=new q,ro=class{constructor(e=new q,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?eo.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?e.makeEmpty():(e.set(this.center,this.center),e.expandByScalar(this.radius)),e}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;to.subVectors(e,this.center);let t=to.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(to,n/e),this.radius+=n}return this}union(e){return e.isEmpty()||(this.isEmpty()?this.copy(e):this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(no.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(to.copy(e.center).add(no)),this.expandByPoint(to.copy(e.center).sub(no)))),this}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},io=0,ao=new J,oo=new oi,so=new q,co=new ia,lo=new ia,uo=new q,fo=new q,po=new q,mo=class e extends St{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:io++}),this.uuid=en(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(function(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}(e)?Ta:wa)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new fn().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return ao.makeRotationFromQuaternion(e),this.applyMatrix4(ao),this}rotateX(e){return ao.makeRotationX(e),this.applyMatrix4(ao),this}rotateY(e){return ao.makeRotationY(e),this.applyMatrix4(ao),this}rotateZ(e){return ao.makeRotationZ(e),this.applyMatrix4(ao),this}translate(e,t,n){return ao.makeTranslation(e,t,n),this.applyMatrix4(ao),this}scale(e,t,n){return ao.makeScale(e,t,n),this.applyMatrix4(ao),this}lookAt(e){return oo.lookAt(e),oo.updateMatrix(),this.applyMatrix4(oo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(so).negate(),this.translate(so.x,so.y,so.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new Ea(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&W(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ia);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)yt(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new q(-1/0,-1/0,-1/0),new q(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];co.setFromBufferAttribute(n),this.morphTargetsRelative?(fo.addVectors(this.boundingBox.min,co.min),po.addVectors(this.boundingBox.max,co.max),this.boundingBox.expandByPoint(fo),this.boundingBox.expandByPoint(po)):(this.boundingBox.expandByPoint(co.min),this.boundingBox.expandByPoint(co.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&yt(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ro);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)yt(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new q,1/0);else if(e){let n=this.boundingSphere.center;if(co.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];lo.setFromBufferAttribute(n),this.morphTargetsRelative?(fo.addVectors(co.min,lo.min),po.addVectors(co.max,lo.max),co.expandByPoint(fo),co.expandByPoint(po)):(co.expandByPoint(lo.min),co.expandByPoint(lo.max))}co.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)uo.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(uo));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)uo.fromBufferAttribute(a,t),o&&(so.fromBufferAttribute(e,t),uo.add(so)),r=Math.max(r,n.distanceToSquared(uo))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&yt(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){yt(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new Ca(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new q,s[e]=new q;let l=new q,u=new q,d=new q,f=new K,p=new K,m=new K,h=new q,g=new q;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=Math.min(e.count,r+i);t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new q,b=new q,x=new q,S=new q;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),y.lengthSq()===0&&(Math.abs(S.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(S,y).normalize()),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new Ca(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new q,i=new q,a=new q,o=new q,s=new q,c=new q,l=new q,u=new q;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)uo.fromBufferAttribute(e,t),uo.normalize(),e.setXYZ(t,uo.x,uo.y,uo.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new Ca(a,r,i)}if(this.index===null)return W(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},ho=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=ft,this.updateRanges=[],this.version=0,this.uuid=en()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=go(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=go(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function go(e){return e.buffer._uuid===void 0&&(e.buffer._uuid=en()),e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e.buffer._uuid:e.buffer._uuid+`:`+e.byteOffset+`:`+e.byteLength}var _o=new q,vo=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r,this._normalizationScale=e===void 0?void 0:on(e.array)}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)_o.fromBufferAttribute(this,t),_o.applyMatrix4(e),this.setXYZ(t,_o.x,_o.y,_o.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)_o.fromBufferAttribute(this,t),_o.applyNormalMatrix(e),this.setXYZ(t,_o.x,_o.y,_o.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)_o.fromBufferAttribute(this,t),_o.transformDirection(e),this.setXYZ(t,_o.x,_o.y,_o.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){_t(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new Ca(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){_t(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t===void 0?sn(e,this.data.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?cn(e,this.data.array):Math.round(e*t)}},yo=new q,bo=new q,xo=new fn,So=class{constructor(e=new q(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=yo.subVectors(n,t).cross(bo.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(yo),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||xo.getNormalMatrix(e),r=this.coplanarPoint(yo).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Co=0,wo=class extends St{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Co++}),this.uuid=en(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Y(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=dt,this.stencilZFail=dt,this.stencilZPass=dt,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){W(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?W(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Y().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new So().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new K().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new K().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},To=class extends wo{constructor(e){super(),this.isSpriteMaterial=!0,this.type=`SpriteMaterial`,this.color=new Y(0xffffff),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Eo,es=new q,ts=new q,ns=new q,rs=new K,is=new K,as=new J,os=new q,ss=new q,cs=new q,ls=new K,us=new K,ds=new K,fs=class extends oi{constructor(e=new To){if(super(),this.isSprite=!0,this.type=`Sprite`,Eo===void 0){Eo=new mo;let e=new ho(new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),5);Eo.setIndex([0,1,2,0,2,3]),Eo.setAttribute(`position`,new vo(e,3,0,!1)),Eo.setAttribute(`uv`,new vo(e,2,3,!1))}this.geometry=Eo,this.material=e,this.center=new K(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&yt(`Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.`),ts.setFromMatrixScale(this.matrixWorld),as.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),ns.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&ts.multiplyScalar(-ns.z);let n=this.material.rotation,r,i;n!==0&&(i=Math.cos(n),r=Math.sin(n));let a=this.center;ps(os.set(-.5,-.5,0),ns,a,ts,r,i),ps(ss.set(.5,-.5,0),ns,a,ts,r,i),ps(cs.set(.5,.5,0),ns,a,ts,r,i),ls.set(0,0),us.set(1,0),ds.set(1,1);let o=e.ray.intersectTriangle(os,ss,cs,!1,es);if(o===null&&(ps(ss.set(-.5,.5,0),ns,a,ts,r,i),us.set(0,1),(o=e.ray.intersectTriangle(os,cs,ss,!1,es))===null))return;let s=e.ray.origin.distanceTo(es);s<e.near||s>e.far||t.push({distance:s,point:es.clone(),uv:ra.getInterpolation(es,os,ss,cs,ls,us,ds,new K),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this.count=e.count,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t.object.count=this.count,t}};function ps(e,t,n,r,i,a){rs.subVectors(e,n).addScalar(.5).multiply(r),i===void 0?is.copy(rs):(is.x=a*rs.x-i*rs.y,is.y=i*rs.x+a*rs.y),e.copy(t),e.x+=is.x,e.y+=is.y,e.applyMatrix4(as)}var ms=new q,hs=new q,gs=new q,_s=new q,vs=class{constructor(e=new q,t=new q(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ms)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ms.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ms.copy(this.origin).addScaledVector(this.direction,t),ms.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){hs.copy(e).add(t).multiplyScalar(.5),gs.copy(t).sub(e).normalize(),_s.copy(this.origin).sub(hs);let i=e.distanceTo(t)*.5,a=-this.direction.dot(gs),o=_s.dot(this.direction),s=-_s.dot(gs),c=_s.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(hs).addScaledVector(gs,d),f}intersectSphere(e,t){if(e.radius<0)return null;ms.subVectors(e.center,this.origin);let n=ms.dot(this.direction),r=ms.dot(ms)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,ms)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,N;if(y>=b&&y>=x?(w=s,D=u,A=p,N=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,N=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,N=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let P=S/w,ee=C/w,te=1/w,F=T-P*D,I=E-ee*D,ne=O-P*A,L=k-ee*A,re=j-P*N,ie=M-ee*N,ae=re*L-ie*ne,oe=F*ie-I*re,se=ne*I-L*F;if(r){if(ae<0||oe<0||se<0)return null}else if((ae<0||oe<0||se<0)&&(ae>0||oe>0||se>0))return null;let ce=ae+oe+se;if(ce===0)return null;let R=te*(ae*D+oe*A+se*N);return(ce>0?R<0:R>0)?null:this.at(R/ce,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ys=class extends wo{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new Y(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new mr,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},bs=new J,xs=new vs,Ss=new ro,Cs=new q,ws=new q,Ts=new q,Es=new q,ec=new q,tc=new q,nc=new q,rc=new K,ic=new K,ac=new K,oc=new er,sc=new er,cc=new q,lc=new q,uc=class extends oi{constructor(e=new mo,t=new ys){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){return this.getVertexAttribute(`position`,e,t)}getVertexAttribute(e,t,n){let r=this.geometry,i=r.attributes[e],a=r.morphAttributes[e],o=r.morphTargetsRelative;n.fromBufferAttribute(i,t);let s=this.morphTargetInfluences;if(a&&s){sc.setScalar(0);for(let e=0,r=a.length;e<r;e++){let r=s[e];r!==0&&(oc.fromBufferAttribute(a[e],t),o?sc.addScaledVector(oc,r):sc.addScaledVector(oc.sub(n),r))}n.add(sc)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ss.copy(n.boundingSphere),Ss.applyMatrix4(i),xs.copy(e.ray).recast(e.near),Ss.containsPoint(xs.origin)===!1&&(xs.intersectSphere(Ss,Cs)===null||xs.origin.distanceToSquared(Cs)>(e.far-e.near)**2)||(bs.copy(i).invert(),xs.copy(e.ray).applyMatrix4(bs),(n.boundingBox===null||xs.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,xs)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=dc(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=dc(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=dc(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=dc(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function dc(e,t,n,r,i,a,o,s,c,l){e.getVertexAttribute(`position`,s,ws),e.getVertexAttribute(`position`,c,Ts),e.getVertexAttribute(`position`,l,Es);let u=function(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;lc.copy(s),lc.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(lc);return c<n.near||c>n.far?null:{distance:c,point:lc.clone(),object:e}}(e,t,n,r,ws,Ts,Es,cc);if(u){let t=new q;ra.getBarycoord(cc,ws,Ts,Es,t),i&&(e.getVertexAttribute(`uv`,s,rc),e.getVertexAttribute(`uv`,c,ic),e.getVertexAttribute(`uv`,l,ac),u.uv=new K().addScaledVector(rc,t.x).addScaledVector(ic,t.y).addScaledVector(ac,t.z)),a&&(e.getVertexAttribute(`uv1`,s,rc),e.getVertexAttribute(`uv1`,c,ic),e.getVertexAttribute(`uv1`,l,ac),u.uv1=new K().addScaledVector(rc,t.x).addScaledVector(ic,t.y).addScaledVector(ac,t.z)),o&&(e.getVertexAttribute(`normal`,s,ec),e.getVertexAttribute(`normal`,c,tc),e.getVertexAttribute(`normal`,l,nc),u.normal=new q().addScaledVector(ec,t.x).addScaledVector(tc,t.y).addScaledVector(nc,t.z),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let n={a:s,b:c,c:l,normal:new q,materialIndex:0};ra.getNormal(ws,Ts,Es,n.normal),u.face=n,u.barycoord=t}return u}var fc=new er,pc=new er,mc=new er,hc=new er,gc=new er,_c=new q,vc=new ro,yc=new J,bc=new vs,xc=class extends uc{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type=`SkinnedMesh`,this.bindMode=ir,this.bindMatrix=new J,this.bindMatrixInverse=new J,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new ia),this.boundingBox.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,_c),this.boundingBox.expandByPoint(_c)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new ro),this.boundingSphere.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,_c),this.boundingSphere.expandByPoint(_c)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}raycast(e,t){let n=this.material,r=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),vc.copy(this.boundingSphere),vc.applyMatrix4(r),e.ray.intersectsSphere(vc)!==!1&&(yc.copy(r).invert(),bc.copy(e.ray).applyMatrix4(yc),this.boundingBox===null||bc.intersectsBox(this.boundingBox)!==!1)&&this._computeIntersections(e,t,bc))}getVertexAttribute(e,t,n){return super.getVertexAttribute(e,t,n),e===`position`?this.applyBoneTransform(t,n):(e===`normal`||e===`tangent`)&&(gc.set(n.x,n.y,n.z,0),this.applyBoneTransform(t,gc),n.x=gc.x,n.y=gc.y,n.z=gc.z),n}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new er,t=this.geometry.attributes.skinWeight;for(let n=0,r=t.count;n<r;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r===1/0?e.set(1,0,0,0):e.multiplyScalar(r),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===`attached`?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===`detached`?this.bindMatrixInverse.copy(this.bindMatrix).invert():W(`SkinnedMesh: Unrecognized bindMode: `+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,r=this.geometry;pc.fromBufferAttribute(r.attributes.skinIndex,e),mc.fromBufferAttribute(r.attributes.skinWeight,e),t.isVector4?(fc.copy(t),t.set(0,0,0,0)):(fc.set(t.x,t.y,t.z,1),t.set(0,0,0)),fc.applyMatrix4(this.bindMatrix);for(let e=0;e<4;e++){let r=mc.getComponent(e);if(r!==0){let i=pc.getComponent(e);hc.copy(fc).applyMatrix4(n.boneInverses[i]).applyMatrix4(n.bones[i].matrixWorld),t.addScaledVector(hc,r)}}return t.isVector4&&(t.w=fc.w),t.applyMatrix4(this.bindMatrixInverse)}},Sc=class extends oi{constructor(){super(),this.isBone=!0,this.type=`Bone`}},Cc=class extends En{constructor(e=null,t=1,n=1,r,a,o,s,c,l=i,u=i,d,f){super(null,o,s,c,l,u,r,a,d,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},wc=new J,Tc=new J,Ec=class e{constructor(e=[],t=[]){this.uuid=en(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){W(`Skeleton: Number of inverse bone matrices does not match amount of bones.`),this.boneInverses=[];for(let e=0,t=this.bones.length;e<t;e++)this.boneInverses.push(new J)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let t=new J;this.bones[e]&&t.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(t)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&t.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&(t.parent&&t.parent.isBone?(t.matrix.copy(t.parent.matrixWorld).invert(),t.matrix.multiply(t.matrixWorld)):t.matrix.copy(t.matrixWorld),t.matrix.decompose(t.position,t.quaternion,t.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,r=this.boneTexture;for(let r=0,i=e.length;r<i;r++){let i=e[r]?e[r].matrixWorld:Tc;wc.multiplyMatrices(i,t[r]),wc.toArray(n,r*16)}r!==null&&(r.needsUpdate=!0)}clone(){return new e(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new Cc(t,e,e,T,g);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let n=this.bones[t];if(n.name===e)return n}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,r=e.bones.length;n<r;n++){let r=e.bones[n],i=t[r];i===void 0&&(W(`Skeleton: No bone found with UUID:`,r),i=new Sc),this.bones.push(i),this.boneInverses.push(new J().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:`Skeleton`,generator:`Skeleton.toJSON`},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let r=0,i=t.length;r<i;r++){let i=t[r];e.bones.push(i.uuid);let a=n[r];e.boneInverses.push(a.toArray())}return e}},el=class extends Ca{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},tl=new J,nl=new J,rl=[],il=new ia,al=new J,ol=new uc,sl=new ro,cl=class extends uc{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new el(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,al)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new ia),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,tl),il.copy(e.boundingBox).applyMatrix4(tl),this.boundingBox.union(il)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new ro),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,tl),sl.copy(e.boundingSphere).applyMatrix4(tl),this.boundingSphere.union(sl)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(ol.geometry=this.geometry,ol.material=this.material,ol.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),sl.copy(this.boundingSphere),sl.applyMatrix4(n),e.ray.intersectsSphere(sl)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,tl),nl.multiplyMatrices(n,tl),ol.matrixWorld=nl,ol.raycast(e,rl);for(let e=0,n=rl.length;e<n;e++){let n=rl[e];n.instanceId=i,n.object=this,t.push(n)}rl.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new el(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new Cc(new Float32Array(r*this.count),r,this.count,O,g));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},ll=new ro,ul=new K(.5,.5),dl=new q,fl=class{constructor(e=new So,t=new So,n=new So,r=new So,i=new So,a=new So){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=mt,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ll.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ll.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ll)}intersectsSprite(e){return ll.center.set(0,0,0),ll.radius=.7071067811865476+ul.distanceTo(e.center),ll.applyMatrix4(e.matrixWorld),this.intersectsSphere(ll)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(dl.x=r.normal.x>0?e.max.x:e.min.x,dl.y=r.normal.y>0?e.max.y:e.min.y,dl.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(dl)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},pl=new J,ml=class e{constructor(){this.coordinateSystem=mt,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];pl.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new fl),n[e].setFromProjectionMatrix(pl,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new fl),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},hl=class extends wo{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new Y(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},gl=new q,_l=new q,vl=new J,yl=new vs,bl=new ro,xl=new q,Sl=new q,Cl=class extends oi{constructor(e=new mo,t=new hl){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)gl.fromBufferAttribute(t,e-1),_l.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=gl.distanceTo(_l);e.setAttribute(`lineDistance`,new Ea(n,1))}else W(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),bl.copy(n.boundingSphere),bl.applyMatrix4(r),bl.radius+=i,e.ray.intersectsSphere(bl)===!1)return;vl.copy(r).invert(),yl.copy(e.ray).applyMatrix4(vl);let o=i/r.getMaxScaleOnAxis(),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=wl(this,e,yl,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=wl(this,e,yl,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=wl(this,e,yl,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=wl(this,e,yl,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function wl(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(gl.fromBufferAttribute(s,i),_l.fromBufferAttribute(s,a),n.distanceSqToSegment(gl,_l,xl,Sl)>r)return;xl.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(xl);if(!(c<t.near||c>t.far))return{distance:c,point:Sl.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var Tl=new q,El=new q,eu=class extends Cl{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)Tl.fromBufferAttribute(t,e),El.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+Tl.distanceTo(El);e.setAttribute(`lineDistance`,new Ea(n,1))}else W(`LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},tu=class extends Cl{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type=`LineLoop`}},nu=class extends wo{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new Y(0xffffff),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},ru=new J,iu=new vs,au=new ro,ou=new q,su=class extends oi{constructor(e=new mo,t=new nu){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),au.copy(n.boundingSphere),au.applyMatrix4(r),au.radius+=i,e.ray.intersectsSphere(au)===!1)return;ru.copy(r).invert(),iu.copy(e.ray).applyMatrix4(ru);let o=i/r.getMaxScaleOnAxis(),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);ou.fromBufferAttribute(l,n),cu(ou,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)ou.fromBufferAttribute(l,a),cu(ou,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function cu(e,t,n,r,i,a,o){let s=iu.distanceSqToPoint(e);if(s<n){let n=new q;iu.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var lu=class extends En{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},uu=class extends En{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},du=class extends En{constructor(e,t,n=h,r,a,o,s=i,c=i,l,u=E,d=1){if(u!==1026&&u!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:d},r,a,o,s,c,u,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Sn(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},fu=class extends du{constructor(e,t=h,n=301,r,a,o=i,s=i,c,l=E){let u={width:e,height:e,depth:1},d=[u,u,u,u,u,u];super(e,e,t,n,r,a,o,s,c,l),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},pu=class extends En{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},mu=class e extends mo{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new Ea(c,3)),this.setAttribute(`normal`,new Ea(l,3)),this.setAttribute(`uv`,new Ea(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new q;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},hu=class e extends mo{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new q,_=new q,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new Ea(u,3)),this.setAttribute(`normal`,new Ea(d,3)),this.setAttribute(`uv`,new Ea(f,2));function _(n){let i=p,a=new K,m=new q,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},gu=class e extends mo{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];(function(e){let n=new q,r=new q,i=new q;for(let a=0;a<t.length;a+=3)c(t[a+0],n),c(t[a+1],r),c(t[a+2],i),o(n,r,i,e)})(r),function(e){let t=new q;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}(n),function(){let e=new q;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=u(e)/2/Math.PI+.5,r=d(e)/Math.PI+.5;a.push(n,1-r)}(function(){let e=new q,t=new q,n=new q,r=new q,o=new K,s=new K,c=new K;for(let d=0,f=0;d<i.length;d+=9,f+=6){e.set(i[d+0],i[d+1],i[d+2]),t.set(i[d+3],i[d+4],i[d+5]),n.set(i[d+6],i[d+7],i[d+8]),o.set(a[f+0],a[f+1]),s.set(a[f+2],a[f+3]),c.set(a[f+4],a[f+5]),r.copy(e).add(t).add(n).divideScalar(3);let p=u(r);l(o,f+0,e,p),l(s,f+2,t,p),l(c,f+4,n,p)}})(),function(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}()}(),this.setAttribute(`position`,new Ea(i,3)),this.setAttribute(`normal`,new Ea(i.slice(),3)),this.setAttribute(`uv`,new Ea(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(s(a[e][n+1]),s(a[e+1][n]),s(a[e][n])):(s(a[e][n+1]),s(a[e+1][n+1]),s(a[e+1][n]))}}function s(e){i.push(e.x,e.y,e.z)}function c(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function l(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function u(e){return Math.atan2(e.z,-e.x)}function d(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},_u=class e extends gu{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=1/n,i=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-r,-n,0,-r,n,0,r,-n,0,r,n,-r,-n,0,-r,n,0,r,-n,0,r,n,0,-n,0,-r,n,0,-r,-n,0,r,n,0,r];super(i,[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9],e,t),this.type=`DodecahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},vu=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){W(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),(c=n[r]-a)<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=e-1e-4,r=e+1e-4;n<0&&(n=0),r>1&&(r=1);let i=this.getPoint(n),a=this.getPoint(r),o=t||(i.isVector2?new K:new q);return o.copy(a).sub(i).normalize(),o}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new q,r=[],i=[],a=[],o=new q,s=new J;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new q)}i[0]=new q,a[0]=new q;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(tn(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(tn(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},yu=class extends vu{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new K){let n=Math.PI*2,r=this.aEndAngle-this.aStartAngle,i=Math.abs(r)<2**-52;for(;r<0;)r+=n;for(;r>n;)r-=n;r<2**-52&&(r=i?0:n),this.aClockwise===!0&&!i&&(r===n?r=-n:r-=n);let a=this.aStartAngle+e*r,o=this.aX+this.xRadius*Math.cos(a),s=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=o-this.aX,r=s-this.aY;o=n*e-r*t+this.aX,s=n*t+r*e+this.aY}return t.set(o,s)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},n=class extends yu{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function r(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var Su=new q,Cu=new q,wu=new r,Tu=new r,Eu=new r,ed=class extends vu{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new q){let n=this.points,r=n.length,i=(r-+!this.closed)*e,a=Math.floor(i),o=i-a,s,c;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:o===0&&a===r-1&&(a=r-2,o=1),this.closed||a>0?s=n[(a-1)%r]:(Cu.subVectors(n[0],n[1]).add(n[0]),s=Cu);let l=n[a%r],u=n[(a+1)%r];if(this.closed||a+2<r?c=n[(a+2)%r]:(Su.subVectors(n[r-1],n[r-2]).add(n[r-1]),c=Su),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=s.distanceToSquared(l)**+e,n=l.distanceToSquared(u)**+e,r=u.distanceToSquared(c)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),wu.initNonuniformCatmullRom(s.x,l.x,u.x,c.x,t,n,r),Tu.initNonuniformCatmullRom(s.y,l.y,u.y,c.y,t,n,r),Eu.initNonuniformCatmullRom(s.z,l.z,u.z,c.z,t,n,r)}else this.curveType===`catmullrom`&&(wu.initCatmullRom(s.x,l.x,u.x,c.x,this.tension),Tu.initCatmullRom(s.y,l.y,u.y,c.y,this.tension),Eu.initCatmullRom(s.z,l.z,u.z,c.z,this.tension));return t.set(wu.calc(o),Tu.calc(o),Eu.calc(o)),t}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new q().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function td(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function nd(e,t,n,r){return function(e,t){let n=1-e;return n*n*t}(e,t)+2*(1-e)*e*n+e*e*r}function rd(e,t,n,r,i){return function(e,t){let n=1-e;return n*n*n*t}(e,t)+function(e,t){let n=1-e;return 3*n*n*e*t}(e,n)+3*(1-e)*e*e*r+e*e*e*i}var id=class extends vu{constructor(e=new K,t=new K,n=new K,r=new K){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new K){let n=this.v0,r=this.v1,i=this.v2,a=this.v3;return t.set(rd(e,n.x,r.x,i.x,a.x),rd(e,n.y,r.y,i.y,a.y)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ad=class extends vu{constructor(e=new q,t=new q,n=new q,r=new q){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new q){let n=this.v0,r=this.v1,i=this.v2,a=this.v3;return t.set(rd(e,n.x,r.x,i.x,a.x),rd(e,n.y,r.y,i.y,a.y),rd(e,n.z,r.z,i.z,a.z)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},od=class extends vu{constructor(e=new K,t=new K){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new K){return e===1?t.copy(this.v2):(t.copy(this.v2).sub(this.v1),t.multiplyScalar(e).add(this.v1)),t}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new K){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},sd=class extends vu{constructor(e=new q,t=new q){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new q){return e===1?t.copy(this.v2):(t.copy(this.v2).sub(this.v1),t.multiplyScalar(e).add(this.v1)),t}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new q){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},cd=class extends vu{constructor(e=new K,t=new K,n=new K){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new K){let n=this.v0,r=this.v1,i=this.v2;return t.set(nd(e,n.x,r.x,i.x),nd(e,n.y,r.y,i.y)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ld=class extends vu{constructor(e=new q,t=new q,n=new q){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new q){let n=this.v0,r=this.v1,i=this.v2;return t.set(nd(e,n.x,r.x,i.x),nd(e,n.y,r.y,i.y),nd(e,n.z,r.z,i.z)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ud=class extends vu{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new K){let n=this.points,r=(n.length-1)*e,i=Math.floor(r),a=r-i,o=n[i===0?i:i-1],s=n[i],c=n[i>n.length-2?n.length-1:i+1],l=n[i>n.length-3?n.length-1:i+2];return t.set(td(a,o.x,s.x,c.x,l.x),td(a,o.y,s.y,c.y,l.y)),t}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new K().fromArray(n))}return this}},dd=Object.freeze({__proto__:null,ArcCurve:n,CatmullRomCurve3:ed,CubicBezierCurve:id,CubicBezierCurve3:ad,EllipseCurve:yu,LineCurve:od,LineCurve3:sd,QuadraticBezierCurve:cd,QuadraticBezierCurve3:ld,SplineCurve:ud}),fd=class extends vu{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new dd[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new dd[n.type]().fromJSON(n))}return this.cacheLengths=null,this}},pd=class extends fd{constructor(e){super(),this.type=`Path`,this.currentPoint=new K,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new od(this.currentPoint.clone(),new K(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new cd(this.currentPoint.clone(),new K(e,t),new K(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new id(this.currentPoint.clone(),new K(e,t),new K(n,r),new K(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new ud([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new yu(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},md=class extends pd{constructor(e){super(e),this.uuid=en(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new pd().fromJSON(n))}return this}};function hd(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=gd(e,0,i,n,!0),o=[],s,c,l;if(!a||a.next===a.prev)return o;if(r&&(a=function(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=gd(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(ef(o))}i.sort(Cd);for(let e=0;e<i.length;e++)n=wd(i[e],n);return n}(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return vd(a,o,n,s,c,l,0),o}function gd(e,t,n,r,i){let a;if(i===function(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=ff(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=ff(i/r|0,e[i],e[i+1],a);return a&&of(a,a.next)&&(pf(a),a=a.next),a}function _d(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(of(n,n.next)||af(n.prev,n,n.next)===0)){if(pf(n),(n=t=n.prev)===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function vd(e,t,n,r,i,a,o){if(!e)return;!o&&a&&function(e,t,n,r){let i=e;do i.z===0&&(i.z=Ed(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,function(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}(i)}(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?bd(e,r,i,a):yd(e))t.push(c.i,e.i,l.i),pf(e),e=l.next,s=l.next;else if((e=l)===s){o?o===1?(e=xd(_d(e),t),vd(e,t,n,r,i,a,2)):o===2&&Sd(e,t,n,r,i,a):vd(_d(e),t,n,r,i,a,1);break}}}function yd(e){let t=e.prev,n=e.next;if(af(t,e,n)>=0)return!1;let r=t.x,i=e.x,a=n.x,o=t.y,s=e.y,c=n.y,l=Math.min(r,i,a),u=Math.min(o,s,c),d=Math.max(r,i,a),f=Math.max(o,s,c),p=n.next;for(;p!==t;){if(p.x>=l&&p.x<=d&&p.y>=u&&p.y<=f&&nf(r,o,i,s,a,c,p.x,p.y)&&af(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function bd(e,t,n,r){let i=e.prev,a=e.next;if(af(i,e,a)>=0)return!1;let o=i.x,s=e.x,c=a.x,l=i.y,u=e.y,d=a.y,f=Math.min(o,s,c),p=Math.min(l,u,d),m=Math.max(o,s,c),h=Math.max(l,u,d),g=Ed(f,p,t,n,r),_=Ed(m,h,t,n,r),v=e.prevZ,y=e.nextZ;for(;v&&v.z>=g&&y&&y.z<=_;){if(v.x>=f&&v.x<=m&&v.y>=p&&v.y<=h&&v!==i&&v!==a&&nf(o,l,s,u,c,d,v.x,v.y)&&af(v.prev,v,v.next)>=0||(v=v.prevZ,y.x>=f&&y.x<=m&&y.y>=p&&y.y<=h&&y!==i&&y!==a&&nf(o,l,s,u,c,d,y.x,y.y)&&af(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;v&&v.z>=g;){if(v.x>=f&&v.x<=m&&v.y>=p&&v.y<=h&&v!==i&&v!==a&&nf(o,l,s,u,c,d,v.x,v.y)&&af(v.prev,v,v.next)>=0)return!1;v=v.prevZ}for(;y&&y.z<=_;){if(y.x>=f&&y.x<=m&&y.y>=p&&y.y<=h&&y!==i&&y!==a&&nf(o,l,s,u,c,d,y.x,y.y)&&af(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function xd(e,t){let n=e;do{let r=n.prev,i=n.next.next;!of(r,i)&&sf(r,n,n.next,i)&&uf(r,i)&&uf(i,r)&&(t.push(r.i,n.i,i.i),pf(n),pf(n.next),n=e=i),n=n.next}while(n!==e);return _d(n)}function Sd(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&rf(o,e)){let s=df(o,e);o=_d(o,o.next),s=_d(s,s.next),vd(o,t,n,r,i,a,0),vd(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function Cd(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y)===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x)),n}function wd(e,t){let n=function(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(of(e,n))return n;do{if(of(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&tf(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);uf(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&Td(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}(e,t);if(!n)return t;let r=df(n,e);return _d(r,r.next),_d(n,n.next)}function Td(e,t){return af(e.prev,e,t.prev)<0&&af(t.next,e,e.next)<0}function Ed(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}function ef(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function tf(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function nf(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&tf(e,t,n,r,i,a,o,s)}function rf(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!function(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&sf(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}(e,t)&&(uf(e,t)&&uf(t,e)&&function(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}(e,t)&&(af(e.prev,e,t.prev)||af(e,t.prev,t))||of(e,t)&&af(e.prev,e,e.next)>0&&af(t.prev,t,t.next)>0)}function af(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function of(e,t){return e.x===t.x&&e.y===t.y}function sf(e,t,n,r){let i=lf(af(e,t,n)),a=lf(af(e,t,r)),o=lf(af(n,r,e)),s=lf(af(n,r,t));return!!(i!==a&&o!==s||i===0&&cf(e,n,t)||a===0&&cf(e,r,t)||o===0&&cf(n,e,r)||s===0&&cf(n,t,r))}function cf(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function lf(e){return e>0?1:e<0?-1:0}function uf(e,t){return af(e.prev,e,e.next)<0?af(e,t,e.next)>=0&&af(e,e.prev,t)>=0:af(e,t,e.prev)<0||af(e,e.next,t)<0}function df(e,t){let n=mf(e.i,e.x,e.y),r=mf(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function ff(e,t,n,r){let i=mf(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function pf(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function mf(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}var hf=class{static triangulate(e,t,n=2){return hd(e,t,n)}},gf=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];_f(e),vf(n,e);let a=e.length;t.forEach(_f);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,vf(n,t[e]);let o=hf.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function _f(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function vf(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var yf=class e extends gu{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},bf=class e extends gu{constructor(e=1,t=0){super([1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2],e,t),this.type=`OctahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},xf=class e extends mo{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new Ea(p,3)),this.setAttribute(`normal`,new Ea(m,3)),this.setAttribute(`uv`,new Ea(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},Sf=class e extends mo{constructor(e=.5,t=1,n=32,r=1,i=0,a=Math.PI*2){super(),this.type=`RingGeometry`,this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:i,thetaLength:a},n=Math.max(3,n),r=Math.max(1,r);let o=[],s=[],c=[],l=[],u=e,d=(t-e)/r,f=new q,p=new K;for(let e=0;e<=r;e++){for(let e=0;e<=n;e++){let r=i+e/n*a;f.x=u*Math.cos(r),f.y=u*Math.sin(r),s.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,l.push(p.x,p.y)}u+=d}for(let e=0;e<r;e++){let t=e*(n+1);for(let e=0;e<n;e++){let r=e+t,i=r+n+1,a=r+n+2,s=r+1;o.push(r,i,s),o.push(i,a,s)}}this.setIndex(o),this.setAttribute(`position`,new Ea(s,3)),this.setAttribute(`normal`,new Ea(c,3)),this.setAttribute(`uv`,new Ea(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},Cf=class e extends mo{constructor(e=new md([new K(0,.5),new K(-.5,-.5),new K(.5,-.5)]),t=12){super(),this.type=`ShapeGeometry`,this.parameters={shapes:e,curveSegments:t};let n=[],r=[],i=[],a=[],o=0,s=0;if(Array.isArray(e)===!1)c(e);else for(let t=0;t<e.length;t++)c(e[t]),this.addGroup(o,s,t),o+=s,s=0;this.setIndex(n),this.setAttribute(`position`,new Ea(r,3)),this.setAttribute(`normal`,new Ea(i,3)),this.setAttribute(`uv`,new Ea(a,2));function c(e){let o=r.length/3,c=e.extractPoints(t),l=c.shape,u=c.holes;gf.isClockWise(l)===!1&&(l=l.reverse());for(let e=0,t=u.length;e<t;e++){let t=u[e];gf.isClockWise(t)===!0&&(u[e]=t.reverse())}let d=gf.triangulateShape(l,u);for(let e=0,t=u.length;e<t;e++){let t=u[e];l=l.concat(t)}for(let e=0,t=l.length;e<t;e++){let t=l[e];r.push(t.x,t.y,0),i.push(0,0,1),a.push(t.x,t.y)}for(let e=0,t=d.length;e<t;e++){let t=d[e],r=t[0]+o,i=t[1]+o,a=t[2]+o;n.push(r,i,a),s+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return function(e,t){if(t.shapes=[],Array.isArray(e))for(let n=0,r=e.length;n<r;n++){let r=e[n];t.shapes.push(r.uuid)}else t.shapes.push(e.uuid);return t}(this.parameters.shapes,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}return new e(r,t.curveSegments)}},wf=class e extends mo{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new q,d=new q,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new Ea(p,3)),this.setAttribute(`normal`,new Ea(m,3)),this.setAttribute(`uv`,new Ea(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function Tf(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(ep(i))i.isRenderTargetTexture?(W(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(ep(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function Ef(e){let t={};for(let n=0;n<e.length;n++){let r=Tf(e[n]);for(let e in r)t[e]=r[e]}return t}function ep(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function tp(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:gn.workingColorSpace}var np={clone:Tf,merge:Ef},rp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,ip=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ap=class extends wo{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=rp,this.fragmentShader=ip,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Tf(e.uniforms),this.uniformsGroups=function(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new Y().setHex(r.value);break;case`v2`:this.uniforms[n].value=new K().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new q().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new er().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new fn().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new J().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},op=class extends ap{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},sp=class extends wo{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new Y(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Y(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new K(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new mr,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},cp=class extends sp{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:``,PHYSICAL:``},this.type=`MeshPhysicalMaterial`,this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new K(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new Y(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Y(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Y(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get reflectivity(){return tn(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(e){this.ior=(1+.4*e)/(1-.4*e)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return bt(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){bt(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:``,PHYSICAL:``},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}},lp=class extends wo{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=st,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},up=class extends wo{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function dp(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function fp(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}function pp(e){let t=e.length,n=Array(t);for(let e=0;e!==t;++e)n[e]=e;return n.sort(function(t,n){return e[t]-e[n]}),n}function mp(e,t,n){let r=e.length,i=new e.constructor(r);for(let a=0,o=0;o!==r;++a){let r=n[a]*t;for(let n=0;n!==t;++n)i[o++]=e[r+n]}return i}var hp=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},gp=class extends hp{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:it,endingEnd:it}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case at:i=e,o=2*t-n;break;case ot:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case at:a=e,s=2*n-t;break;case ot:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},_p=class extends hp{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},vp=class extends hp{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},yp=class extends hp{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=Sp(n,t,g,y,r);i[p]=bp(x,o,_,b,m)}return i}};function bp(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function xp(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function Sp(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=bp(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=xp(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var Cp=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=dp(t,this.TimeBufferType),this.values=dp(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:dp(e.times,Array),values:dp(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),fp(e.settings)&&(n.settings={inTangents:dp(e.settings.inTangents,Array),outTangents:dp(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new vp(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new _p(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new gp(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new yp(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case tt:t=this.InterpolantFactoryMethodDiscrete;break;case nt:t=this.InterpolantFactoryMethodLinear;break;case rt:t=this.InterpolantFactoryMethodSmooth;break;case V:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return W(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return tt;case this.InterpolantFactoryMethodLinear:return nt;case this.InterpolantFactoryMethodSmooth:return rt;case this.InterpolantFactoryMethodBezier:return V}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;fp(this.settings)&&(wp(this.settings.inTangents,e),wp(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;fp(this.settings)&&(Tp(this.settings.inTangents,e),Tp(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(yt(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(yt(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){yt(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){yt(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&ArrayBuffer.isView(r)&&!(r instanceof DataView))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){yt(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===rt,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,fp(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function wp(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function Tp(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}Cp.prototype.ValueTypeName=``,Cp.prototype.TimeBufferType=Float32Array,Cp.prototype.ValueBufferType=Float32Array,Cp.prototype.DefaultInterpolation=nt;var Ep=class extends Cp{constructor(e,t,n){super(e,t,n)}};Ep.prototype.ValueTypeName=`bool`,Ep.prototype.ValueBufferType=Array,Ep.prototype.DefaultInterpolation=tt,Ep.prototype.InterpolantFactoryMethodLinear=void 0,Ep.prototype.InterpolantFactoryMethodSmooth=void 0;var em=class extends Cp{constructor(e,t,n,r){super(e,t,n,r)}};em.prototype.ValueTypeName=`color`;var tm=class extends Cp{constructor(e,t,n,r){super(e,t,n,r)}};tm.prototype.ValueTypeName=`number`;var nm=class extends hp{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)ln.slerpFlat(i,0,a,c-o,a,c,s);return i}},rm=class extends Cp{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new nm(this.times,this.values,this.getValueSize(),e)}};rm.prototype.ValueTypeName=`quaternion`,rm.prototype.InterpolantFactoryMethodSmooth=void 0;var im=class extends Cp{constructor(e,t,n){super(e,t,n)}};im.prototype.ValueTypeName=`string`,im.prototype.ValueBufferType=Array,im.prototype.DefaultInterpolation=tt,im.prototype.InterpolantFactoryMethodLinear=void 0,im.prototype.InterpolantFactoryMethodSmooth=void 0;var am=class extends Cp{constructor(e,t,n,r){super(e,t,n,r)}};am.prototype.ValueTypeName=`vector`;var om=class{constructor(e=``,t=-1,n=[],r=H){this.name=e,this.tracks=n,this.duration=t,this.blendMode=r,this.uuid=en(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,r=1/(e.fps||1);for(let e=0,i=n.length;e!==i;++e)t.push(sm(n[e]).scale(r));let i=new this(e.name,e.duration,t,e.blendMode);return i.uuid=e.uuid,i.userData=JSON.parse(e.userData||`{}`),i}static toJSON(e){let t=[],n=e.tracks,r={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let e=0,r=n.length;e!==r;++e)t.push(Cp.toJSON(n[e]));return r}static CreateFromMorphTargetSequence(e,t,n,r){let i=t.length,a=[];for(let e=0;e<i;e++){let o=[],s=[];o.push((e+i-1)%i,e,(e+1)%i),s.push(0,1,0);let c=pp(o);o=mp(o,1,c),s=mp(s,1,c),!r&&o[0]===0&&(o.push(i),s.push(s[0])),a.push(new tm(`.morphTargetInfluences[`+t[e].name+`]`,o,s).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;Array.isArray(e)||(n=e.geometry&&e.geometry.animations||e.animations);for(let e=0;e<n.length;e++)if(n[e].name===t)return n[e];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let r={},i=/^([\w-]*?)([\d]+)$/;for(let t=0,n=e.length;t<n;t++){let n=e[t],a=n.name.match(i);if(a&&a.length>1){let e=a[1],t=r[e];t||(r[e]=t=[]),t.push(n)}}let a=[];for(let e in r)a.push(this.CreateFromMorphTargetSequence(e,r[e],t,n));return a}resetDuration(){let e=this.tracks,t=0;for(let n=0,r=e.length;n!==r;++n){let e=this.tracks[n];t=Math.max(t,e.times[e.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e&&=this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function sm(e){if(e.type===void 0)throw Error(`THREE.KeyframeTrack: track type undefined, can not parse`);let t=function(e){switch(e.toLowerCase()){case`scalar`:case`double`:case`float`:case`number`:case`integer`:return tm;case`vector`:case`vector2`:case`vector3`:case`vector4`:return am;case`color`:return em;case`quaternion`:return rm;case`bool`:case`boolean`:return Ep;case`string`:return im}throw Error(`THREE.KeyframeTrack: Unsupported typeName: `+e)}(e.type),n;if(e.times===void 0){let t=[],n=[];(function(e,t,n,r){let i=1,a=e[0];for(;a!==void 0&&a[r]===void 0;)a=e[i++];if(a===void 0)return;let o=a[r];if(o!==void 0){if(Array.isArray(o))do(o=a[r])!==void 0&&(t.push(a.time),n.push(...o)),a=e[i++];while(a!==void 0);else if(o.toArray!==void 0)do(o=a[r])!==void 0&&(t.push(a.time),o.toArray(n,n.length)),a=e[i++];while(a!==void 0);else do(o=a[r])!==void 0&&(t.push(a.time),n.push(o)),a=e[i++];while(a!==void 0)}})(e.keys,t,n,`value`),e.times=t,e.values=n}return n=t.parse===void 0?new t(e.name,e.times,e.values,e.interpolation):t.parse(e),fp(e.settings)&&(n.settings={inTangents:dp(e.settings.inTangents,Float32Array),outTangents:dp(e.settings.outTangents,Float32Array)}),n}var cm={enabled:!1,files:{},add:function(e,t){this.enabled!==!1&&(lm(e)||(this.files[e]=t))},get:function(e){if(this.enabled!==!1&&!lm(e))return this.files[e]},remove:function(e){delete this.files[e]},clear:function(){this.files={}}};function lm(e){try{let t=e.slice(e.indexOf(`:`)+1);return new URL(t).protocol===`blob:`}catch{return!1}}var um=new class{constructor(e,t,n){let r=this,i=!1,a=0,o=0,s,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(e){o++,i===!1&&r.onStart!==void 0&&r.onStart(e,a,o),i=!0},this.itemEnd=function(e){a++,r.onProgress!==void 0&&r.onProgress(e,a,o),a===o&&(i=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(e){r.onError!==void 0&&r.onError(e)},this.resolveURL=function(e){return e=e.normalize(`NFC`),s?s(e):e},this.setURLModifier=function(e){return s=e,this},this.addHandler=function(e,t){return c.push(e,t),this},this.removeHandler=function(e){let t=c.indexOf(e);return t!==-1&&c.splice(t,2),this},this.getHandler=function(e){for(let t=0,n=c.length;t<n;t+=2){let n=c[t],r=c[t+1];if(n.global&&(n.lastIndex=0),n.test(e))return r}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||=new AbortController,this._abortController}},dm=class{constructor(e){this.manager=e===void 0?um:e,this.crossOrigin=`anonymous`,this.withCredentials=!1,this.path=``,this.resourcePath=``,this.requestHeader={},this.priority=`auto`,this.cache=`default`,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(r,i){n.load(e,r,t,i)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};dm.DEFAULT_MATERIAL_NAME=`__DEFAULT`;var fm={},pm=class extends Error{constructor(e,t){super(e),this.response=t}},mm=class extends dm{constructor(e){super(e),this.mimeType=``,this.responseType=``,this._abortController=new AbortController}load(e,t,n,r){e===void 0&&(e=``),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=cm.get(`file:${e}`);if(i!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(i),this.manager.itemEnd(e)},0);return}if(fm[e]!==void 0){fm[e].push({onLoad:t,onProgress:n,onError:r});return}fm[e]=[],fm[e].push({onLoad:t,onProgress:n,onError:r});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?`include`:`same-origin`,priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any==`function`?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,s=this.responseType;fetch(a).then(t=>{if(t.status===200||t.status===0){if(t.status===0&&W(`FileLoader: HTTP Status 0 received.`),typeof ReadableStream>`u`||t.body===void 0||t.body.getReader===void 0)return t;let n=fm[e],r=t.body.getReader(),i=t.headers.get(`X-File-Size`)||t.headers.get(`Content-Length`),a=i?parseInt(i):0,o=a!==0,s=0,c=new ReadableStream({start(e){t();function t(){r.read().then(({done:r,value:i})=>{if(r)e.close();else{s+=i.byteLength;let r=new ProgressEvent(`progress`,{lengthComputable:o,loaded:s,total:a});for(let e=0,t=n.length;e<t;e++){let t=n[e];t.onProgress&&t.onProgress(r)}e.enqueue(i),t()}},t=>{e.error(t)})}}});return new Response(c)}throw new pm(`fetch for "${t.url}" responded with ${t.status}: ${t.statusText}`,t)}).then(e=>{switch(s){case`arraybuffer`:return e.arrayBuffer();case`blob`:return e.blob();case`document`:return e.text().then(e=>new DOMParser().parseFromString(e,o));case`json`:return e.json();default:if(o===``)return e.text();{let t=/charset="?([^;"\s]*)"?/i.exec(o),n=t&&t[1]?t[1].toLowerCase():void 0,r=new TextDecoder(n);return e.arrayBuffer().then(e=>r.decode(e))}}}).then(t=>{cm.add(`file:${e}`,t);let n=fm[e];delete fm[e];for(let e=0,r=n.length;e<r;e++){let r=n[e];r.onLoad&&r.onLoad(t)}}).catch(t=>{let n=fm[e];if(n===void 0)throw this.manager.itemError(e),t;delete fm[e];for(let e=0,r=n.length;e<r;e++){let r=n[e];r.onError&&r.onError(t)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},hm=new WeakMap,gm=class extends dm{constructor(e){super(e)}load(e,t,n,r){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=this,a=cm.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)i.manager.itemStart(e),setTimeout(function(){t&&t(a),i.manager.itemEnd(e)},0);else{let e=hm.get(a);e===void 0&&(e=[],hm.set(a,e)),e.push({onLoad:t,onError:r})}return a}let o=ht(`img`);function s(){l(),t&&t(this);let n=hm.get(this)||[];for(let e=0;e<n.length;e++){let t=n[e];t.onLoad&&t.onLoad(this)}hm.delete(this),i.manager.itemEnd(e)}function c(t){l(),r&&r(t),cm.remove(`image:${e}`);let n=hm.get(this)||[];for(let e=0;e<n.length;e++){let r=n[e];r.onError&&r.onError(t)}hm.delete(this),i.manager.itemError(e),i.manager.itemEnd(e)}function l(){o.removeEventListener(`load`,s,!1),o.removeEventListener(`error`,c,!1)}return o.addEventListener(`load`,s,!1),o.addEventListener(`error`,c,!1),e.slice(0,5)!==`data:`&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),cm.add(`image:${e}`,o),i.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}},_m=class extends dm{constructor(e){super(e)}load(e,t,n,r){let i=new En,a=new gm(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(e){i.image=e,i.needsUpdate=!0,t!==void 0&&t(i)},n,r),i}},vm=class extends oi{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new Y(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},ym=class extends vm{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(oi.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Y(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},bm=new J,xm=new q,Sm=new q,Cm=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new K(512,512),this.mapType=u,this.map=null,this.mapPass=null,this.matrix=new J,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new fl,this._frameExtents=new K(1,1),this._viewportCount=1,this._viewports=[new er(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;xm.setFromMatrixPosition(e.matrixWorld),t.position.copy(xm),Sm.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Sm),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){bm.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(bm,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(bm)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},wm=new q,Tm=new ln,Em=new q,eh=class extends oi{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new J,this.projectionMatrix=new J,this.projectionMatrixInverse=new J,this.coordinateSystem=mt,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(wm,Tm,Em),Em.x===1&&Em.y===1&&Em.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(wm,Tm,Em.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let r=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(wm,Tm,Em),Em.x===1&&Em.y===1&&Em.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(wm,Tm,Em.set(1,1,1)).invert(),r}clone(){return new this.constructor().copy(this)}},th=new q,nh=new K,rh=new K,ih=class extends eh{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Et*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Tt*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Et*2*Math.atan(Math.tan(Tt*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){th.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(th.x,th.y).multiplyScalar(-e/th.z),th.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(th.x,th.y).multiplyScalar(-e/th.z)}getViewSize(e,t){return this.getViewBounds(e,nh,rh),t.subVectors(rh,nh)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Tt*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},ah=class extends Cm{constructor(){super(new ih(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=Et*2*e.angle*this.focus,r=this.mapSize.width/this.mapSize.height*this.aspect,i=e.distance||t.far;(n!==t.fov||r!==t.aspect||i!==t.far)&&(t.fov=n,t.aspect=r,t.far=i,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},oh=class extends vm{constructor(e,t,n=0,r=Math.PI/3,i=0,a=2){super(e,t),this.isSpotLight=!0,this.type=`SpotLight`,this.position.copy(oi.DEFAULT_UP),this.updateMatrix(),this.target=new oi,this.distance=n,this.angle=r,this.penumbra=i,this.decay=a,this.map=null,this.shadow=new ah}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},sh=class extends Cm{constructor(){super(new ih(90,1,.5,500)),this.isPointLightShadow=!0}},ch=class extends vm{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new sh}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},lh=class extends eh{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},uh=class extends Cm{constructor(){super(new lh(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},dh=class extends vm{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(oi.DEFAULT_UP),this.updateMatrix(),this.target=new oi,this.shadow=new uh}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},fh=class{static extractUrlBase(e){let t=e.lastIndexOf(`/`);return t===-1?`./`:e.slice(0,t+1)}static resolveURL(e,t){return typeof e!=`string`||e===``?``:(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,`$1`)),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}},ph=class extends mo{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type=`InstancedBufferGeometry`,this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}},mh=new WeakMap,hh=class extends dm{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>`u`&&W(`ImageBitmapLoader: createImageBitmap() not supported.`),typeof fetch>`u`&&W(`ImageBitmapLoader: fetch() not supported.`),this.options={premultiplyAlpha:`none`},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,r){e===void 0&&(e=``),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=this,a=cm.get(`image-bitmap:${e}`);if(a!==void 0){if(i.manager.itemStart(e),a.then){a.then(n=>{mh.has(a)===!0?(r&&r(mh.get(a)),i.manager.itemError(e)):t&&t(n),i.manager.itemEnd(e)});return}setTimeout(function(){t&&t(a),i.manager.itemEnd(e)},0);return}let o={};o.credentials=this.withCredentials||this.crossOrigin!==`anonymous`?`include`:`same-origin`,o.headers=this.requestHeader,o.priority=this.priority,o.cache=this.cache,o.signal=typeof AbortSignal.any==`function`?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let s=fetch(e,o).then(function(e){return e.blob()}).then(function(e){return createImageBitmap(e,Object.assign({},i.options,{colorSpaceConversion:`none`}))}).then(function(n){return cm.add(`image-bitmap:${e}`,n),t&&t(n),i.manager.itemEnd(e),n}).catch(function(t){r&&r(t),mh.set(s,t),cm.remove(`image-bitmap:${e}`),i.manager.itemError(e),i.manager.itemEnd(e)});cm.add(`image-bitmap:${e}`,s),i.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},gh=-90,_h=1,vh=class extends oi{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new ih(gh,_h,e,t);r.layers=this.layers,this.add(r);let i=new ih(gh,_h,e,t);i.layers=this.layers,this.add(i);let a=new ih(gh,_h,e,t);a.layers=this.layers,this.add(a);let o=new ih(gh,_h,e,t);o.layers=this.layers,this.add(o);let s=new ih(gh,_h,e,t);s.layers=this.layers,this.add(s);let c=new ih(gh,_h,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},yh=class extends ih{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},bh=RegExp(`[\\[\\]\\.:\\/]`,`g`),xh=`[^\\[\\]\\.:\\/]`,Sh=`((?:WC+[\\/:])*)`.replace(`WC`,xh),Ch=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,xh),wh=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,xh),Th=RegExp(`^`+Sh+`([^\\[\\]:\\/]+)?`+Ch+wh+`$`),Eh=[`material`,`materials`,`bones`,`map`],eg=[`__proto__`,`constructor`,`prototype`],tg=class{constructor(e,t,n){let r=n||ng.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},ng=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(bh,``)}static parseTrackName(e){let t=Th.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);Eh.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){W(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(eg.includes(r)||eg.includes(n.objectIndex)||eg.includes(i)||eg.includes(a)){yt(`PropertyBinding: Can not bind to unsafe property for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){yt(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){yt(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){yt(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){yt(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){yt(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){yt(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){yt(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){yt(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){yt(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){yt(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}if(o[a]===void 0){yt(`PropertyBinding: Trying to update property index for track: `+this.path+` but it wasn't found.`,t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ng.Composite=tg,ng.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},ng.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},ng.prototype.GetterByBindingType=[ng.prototype._getValue_direct,ng.prototype._getValue_array,ng.prototype._getValue_arrayElement,ng.prototype._getValue_toArray],ng.prototype.SetterByBindingTypeAndVersioning=[[ng.prototype._setValue_direct,ng.prototype._setValue_direct_setNeedsUpdate,ng.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ng.prototype._setValue_array,ng.prototype._setValue_array_setNeedsUpdate,ng.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ng.prototype._setValue_arrayElement,ng.prototype._setValue_arrayElement_setNeedsUpdate,ng.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ng.prototype._setValue_fromArray,ng.prototype._setValue_fromArray_setNeedsUpdate,ng.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var rg=new J,ig=class{constructor(e,t,n=0,r=1/0){this.ray=new vs(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new hr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):yt(`Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return rg.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(rg),this}intersectObject(e,t=!0,n=[]){return og(e,this,n,t),n.sort(ag),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)og(e[r],this,n,t);return n.sort(ag),n}};function ag(e,t){return e.distance-t.distance}function og(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)og(r[e],t,n,!0)}}(class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}});var sg=function(){let e=new ArrayBuffer(4),t=new Float32Array(e),n=new Uint32Array(e),r=new Uint32Array(512),i=new Uint32Array(512);for(let e=0;e<256;++e){let t=e-127;t<-27?(r[e]=0,r[e|256]=32768,i[e]=24,i[e|256]=24):t<-14?(r[e]=1024>>-t-14,r[e|256]=1024>>-t-14|32768,i[e]=-t-1,i[e|256]=-t-1):t<=15?(r[e]=t+15<<10,r[e|256]=t+15<<10|32768,i[e]=13,i[e|256]=13):t<128?(r[e]=31744,r[e|256]=64512,i[e]=24,i[e|256]=24):(r[e]=31744,r[e|256]=64512,i[e]=13,i[e|256]=13)}let a=new Uint32Array(2048),o=new Uint32Array(64),s=new Uint32Array(64);for(let e=1;e<1024;++e){let t=e<<13,n=0;for(;!(t&8388608);)t<<=1,n-=8388608;t&=-8388609,n+=947912704,a[e]=t|n}for(let e=1024;e<2048;++e)a[e]=939524096+(e-1024<<13);for(let e=1;e<31;++e)o[e]=e<<23;o[31]=0x47800000,o[32]=0x80000000;for(let e=33;e<63;++e)o[e]=0x80000000+(e-32<<23);o[63]=0xc7800000;for(let e=1;e<64;++e)e!==32&&(s[e]=1024);return{floatView:t,uint32View:n,baseTable:r,shiftTable:i,mantissaTable:a,exponentTable:o,offsetTable:s}}(),cg=class{static toHalfFloat(e){return function(e){Math.abs(e)>65504&&W(`DataUtils.toHalfFloat(): Value out of range.`),e=tn(e,-65504,65504),sg.floatView[0]=e;let t=sg.uint32View[0],n=t>>23&511;return sg.baseTable[n]+((t&8388607)>>sg.shiftTable[n])}(e)}static fromHalfFloat(e){return function(e){let t=e>>10;return sg.uint32View[0]=sg.mantissaTable[sg.offsetTable[t]+(e&1023)]+sg.exponentTable[t],sg.floatView[0]}(e)}};function lg(e,t,n,r){let i=function(e){switch(e){case u:case d:return{byteLength:1,components:1};case p:case f:case _:return{byteLength:2,components:1};case v:case y:return{byteLength:2,components:4};case h:case m:case g:return{byteLength:4,components:1};case x:case S:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}(r);switch(n){case C:return e*t;case O:case k:return e*t/i.components*i.byteLength;case A:case j:return e*t*2/i.components*i.byteLength;case w:return e*t*3/i.components*i.byteLength;case T:case M:return e*t*4/i.components*i.byteLength;case N:case P:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case ee:case te:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case I:case L:return Math.max(e,16)*Math.max(t,8)/4;case F:case ne:return Math.max(e,8)*Math.max(t,8)/2;case re:case ie:case oe:case se:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case ae:case ce:case R:case le:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case ue:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case de:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case fe:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case pe:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case me:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case he:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case ge:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case _e:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case ve:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case z:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case ye:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case be:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case xe:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Se:case Ce:case we:return Math.ceil(e/4)*Math.ceil(t/4)*16;case Te:case Ee:return Math.ceil(e/4)*Math.ceil(t/4)*8;case et:case B:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`188`}})),typeof window<`u`&&(window.__THREE__?W(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`188`);function ug(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function dg(e){let t=new WeakMap;function n(e,t){return e.start-t.start}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(r,i){if(r.isInterleavedBufferAttribute&&(r=r.data),r.isGLBufferAttribute){let e=t.get(r);(!e||e.version<r.version)&&t.set(r,{buffer:r.buffer,type:r.type,bytesPerElement:r.elementSize,version:r.version});return}let a=t.get(r);if(a===void 0)t.set(r,function(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}(r,i));else if(a.version<r.version){if(a.size!==r.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);(function(t,r,i){let a=r.array,o=r.updateRanges;if(e.bindBuffer(i,t),o.length===0)e.bufferSubData(i,0,a);else{o.sort(n);let t=0;for(let e=1;e<o.length;e++){let n=o[t],r=o[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,o[t]=r)}o.length=t+1;for(let t=0,n=o.length;t<n;t++){let n=o[t];e.bufferSubData(i,n.start*a.BYTES_PER_ELEMENT,a,n.start,n.count)}r.clearUpdateRanges()}r.onUploadCallback()})(a.buffer,r,i),a.version=r.version}}}}var fg={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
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
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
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
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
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
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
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
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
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
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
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
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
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
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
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
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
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
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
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
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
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
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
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
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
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
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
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
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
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
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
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
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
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
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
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
		return 0.5 / max( gv + gl, EPSILON );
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
		float roughness = max( material.clearcoatRoughness, 0.045 );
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
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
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
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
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
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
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
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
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
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,lights_fragment_begin:`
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
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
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
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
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
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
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
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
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
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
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
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
	#ifdef DOUBLE_SIDED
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
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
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
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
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
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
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
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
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
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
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
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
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
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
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
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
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
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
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
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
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
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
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
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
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
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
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
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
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
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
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
}`,depth_frag:`#if DEPTH_PACKING == 3200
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
}`,distance_vert:`#define DISTANCE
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
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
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
}`,linedashed_frag:`uniform vec3 diffuse;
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
}`,meshbasic_vert:`#include <common>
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
}`,meshbasic_frag:`uniform vec3 diffuse;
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
}`,meshlambert_vert:`#define LAMBERT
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
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
}`,meshmatcap_vert:`#define MATCAP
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
}`,meshmatcap_frag:`#define MATCAP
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
}`,meshnormal_vert:`#define NORMAL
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
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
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
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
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
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
}`,meshphysical_vert:`#define STANDARD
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
}`,meshphysical_frag:`#define STANDARD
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
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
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
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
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
}`,meshtoon_vert:`#define TOON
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
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
}`,points_vert:`uniform float size;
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
}`,points_frag:`uniform vec3 diffuse;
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
}`,shadow_vert:`#include <common>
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
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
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
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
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
}`,sprite_frag:`uniform vec3 diffuse;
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
}`},pg=class extends nr{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new lu(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new mu(5,5,5),i=new ap({name:`CubemapFromEquirect`,uniforms:Tf(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new uc(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=s),new vh(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},mg=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new vh(1,10,null),this._boxMesh=new uc(new mu(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=vg(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=_g(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=vg(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=_g(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function hg(e,t,n){return new pg(e,{minFilter:l,generateMipmaps:t,type:_,colorSpace:U,depthBuffer:n})}function gg(e,t,n){return new ap({name:e,uniforms:t,vertexShader:fg.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function _g(e){return gg(e+`EquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function vg(e){return gg(e+`CubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var yg=256,bg=256,xg=512,Sg=class{constructor(e){this._cubeMapGenerator=new mg(e,`BackgroundBlur`),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let r=t*9-1,i=(r<0?Math.max(r+1,0):2**r)/64,a=Math.min(Math.max(an(6/i),16),yg),o=Math.min(2*a,bg),c=2/o,l=2/a,u=Math.max(Math.sqrt(Math.max(i*i-l*l/3-c*c/6,0)),.25*l);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=hg(a,!1,!1),n.texture.minFilter=s);let d=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=gg(`BackgroundBlur`,{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`));let f=this._blurMaterial.uniforms;return f.envMap.value=d.texture,f.falloff.value=-.5/(u*u),f.level.value=Math.log2(d.width/o),f.sourceSize.value=o,f.radius.value=a>16?Math.ceil(4*u/c):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,n=e.mapping===301||e.mapping===302?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(an(n),bg),xg);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=hg(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}},X={common:{diffuse:{value:new Y(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new fn},alphaMap:{value:null},alphaMapTransform:{value:new fn},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new fn}},envmap:{envMap:{value:null},envMapRotation:{value:new fn},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new fn}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new fn}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new fn},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new fn},normalScale:{value:new K(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new fn},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new fn}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new fn}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new fn}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Y(0xffffff)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Y(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new fn},alphaTest:{value:0},uvTransform:{value:new fn}},sprite:{diffuse:{value:new Y(0xffffff)},opacity:{value:1},center:{value:new K(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new fn},alphaMap:{value:null},alphaMapTransform:{value:new fn},alphaTest:{value:0}}},Cg={basic:{uniforms:Ef([X.common,X.specularmap,X.envmap,X.aomap,X.lightmap,X.fog]),vertexShader:fg.meshbasic_vert,fragmentShader:fg.meshbasic_frag},lambert:{uniforms:Ef([X.common,X.specularmap,X.envmap,X.aomap,X.lightmap,X.emissivemap,X.bumpmap,X.normalmap,X.displacementmap,X.fog,X.lights,{emissive:{value:new Y(0)},envMapIntensity:{value:1}}]),vertexShader:fg.meshlambert_vert,fragmentShader:fg.meshlambert_frag},phong:{uniforms:Ef([X.common,X.specularmap,X.envmap,X.aomap,X.lightmap,X.emissivemap,X.bumpmap,X.normalmap,X.displacementmap,X.fog,X.lights,{emissive:{value:new Y(0)},specular:{value:new Y(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:fg.meshphong_vert,fragmentShader:fg.meshphong_frag},standard:{uniforms:Ef([X.common,X.envmap,X.aomap,X.lightmap,X.emissivemap,X.bumpmap,X.normalmap,X.displacementmap,X.roughnessmap,X.metalnessmap,X.fog,X.lights,{emissive:{value:new Y(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:fg.meshphysical_vert,fragmentShader:fg.meshphysical_frag},toon:{uniforms:Ef([X.common,X.aomap,X.lightmap,X.emissivemap,X.bumpmap,X.normalmap,X.displacementmap,X.gradientmap,X.fog,X.lights,{emissive:{value:new Y(0)}}]),vertexShader:fg.meshtoon_vert,fragmentShader:fg.meshtoon_frag},matcap:{uniforms:Ef([X.common,X.bumpmap,X.normalmap,X.displacementmap,X.fog,{matcap:{value:null}}]),vertexShader:fg.meshmatcap_vert,fragmentShader:fg.meshmatcap_frag},points:{uniforms:Ef([X.points,X.fog]),vertexShader:fg.points_vert,fragmentShader:fg.points_frag},dashed:{uniforms:Ef([X.common,X.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:fg.linedashed_vert,fragmentShader:fg.linedashed_frag},depth:{uniforms:Ef([X.common,X.displacementmap]),vertexShader:fg.depth_vert,fragmentShader:fg.depth_frag},normal:{uniforms:Ef([X.common,X.bumpmap,X.normalmap,X.displacementmap,{opacity:{value:1}}]),vertexShader:fg.meshnormal_vert,fragmentShader:fg.meshnormal_frag},sprite:{uniforms:Ef([X.sprite,X.fog]),vertexShader:fg.sprite_vert,fragmentShader:fg.sprite_frag},background:{uniforms:{uvTransform:{value:new fn},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:fg.background_vert,fragmentShader:fg.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new fn}},vertexShader:fg.backgroundCube_vert,fragmentShader:fg.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:fg.cube_vert,fragmentShader:fg.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:fg.equirect_vert,fragmentShader:fg.equirect_frag},distance:{uniforms:Ef([X.common,X.displacementmap,{referencePosition:{value:new q},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:fg.distance_vert,fragmentShader:fg.distance_frag},shadow:{uniforms:Ef([X.lights,X.fog,{color:{value:new Y(0)},opacity:{value:1}}]),vertexShader:fg.shadow_vert,fragmentShader:fg.shadow_frag}};Cg.physical={uniforms:Ef([Cg.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new fn},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new fn},clearcoatNormalScale:{value:new K(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new fn},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new fn},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new fn},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new fn},sheen:{value:0},sheenColor:{value:new Y(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new fn},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new fn},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new fn},transmissionSamplerSize:{value:new K},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new fn},attenuationDistance:{value:0},attenuationColor:{value:new Y(0)},specularColor:{value:new Y(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new fn},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new fn},anisotropyVector:{value:new K},anisotropyMap:{value:null},anisotropyMapTransform:{value:new fn}}]),vertexShader:fg.meshphysical_vert,fragmentShader:fg.meshphysical_frag};var wg={r:0,b:0,g:0},Tg=new J,Eg=new fn;Eg.set(-1,0,0,0,1,0,0,0,1);function e_(e,t,n,r,i,a){let o=new Y(0),s=i===!0?0:1,c,l,u=null,d=0,f=null,p=new WeakMap,m=null;function h(n){let r=n.isScene===!0?n.background:null;if(r&&r.isTexture){let i=r.mapping;r=(i===301||i===302||i===303||i===304)&&n.backgroundBlurriness>0&&r.isPMREMTexture===!1?function(t){let n=t.background,r=p.get(t);r===void 0&&(r={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){r.texture.removeEventListener(`dispose`,r.onTextureDispose),r.texture=null,r.renderTarget.dispose(),r.renderTarget=null}},p.set(t,r));let i=t.backgroundBlurriness;if(r.texture!==n||r.version!==n.pmremVersion||r.blurriness!==i){let t=n.image;if(!(t&&(n.isCubeTexture===!0?t.length===6&&t.includes(void 0)===!1:t.height>0)))return null;m===null&&(m=new Sg(e)),r.renderTarget=m.fromTexture(n,i,r.renderTarget),r.texture!==n&&(r.texture!==null&&r.texture.removeEventListener(`dispose`,r.onTextureDispose),n.addEventListener(`dispose`,r.onTextureDispose),r.texture=n),r.version=n.pmremVersion,r.blurriness=i}return r.renderTarget.texture}(n):t.get(r)}return r}function g(t,r){t.getRGB(wg,tp(e)),n.buffers.color.setClear(wg.r,wg.g,wg.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:function(t){let r=!1,i=h(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=h(n);i&&i.isCubeTexture?(l===void 0&&(l=new uc(new mu(1,1,1),new ap({name:`BackgroundCubeMaterial`,uniforms:Tf(Cg.backgroundCube.uniforms),vertexShader:Cg.backgroundCube.vertexShader,fragmentShader:Cg.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Tg.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Eg),l.material.toneMapped=gn.getTransfer(i.colorSpace)!==ut,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new uc(new xf(2,2),new ap({name:`BackgroundMaterial`,uniforms:Tf(Cg.background.uniforms),vertexShader:Cg.background.vertexShader,fragmentShader:Cg.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=gn.getTransfer(i.colorSpace)!==ut,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),p=new WeakMap,m!==null&&(m.dispose(),m=null)}}}function t_(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=l(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function u(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function d(e){f(e,0)}function f(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function p(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function m(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function h(){g(),o=!0,a!==i&&(a=i,s(a.object))}function g(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,i,c,h,g){let _=!1,v=function(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,u=s[c];u===void 0&&(u={},s[c]=u);let d=u[i.id];d===void 0&&(d={},u[i.id]=d);let f=d[o];return f===void 0&&(f=l(e.createVertexArray()),d[o]=f),f}(n,h,c,i);a!==v&&(a=v,s(a.object)),(_=function(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}(n,h,c,g))&&function(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}(n,h,c,g),g!==null&&t.update(g,e.ELEMENT_ARRAY_BUFFER),(_||o)&&(o=!1,function(n,r,i,a){u();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,p=c.bytesPerElement,h=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,g=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,c*p,(g+o/i.locationSize*e)*p,h)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,o*p,o/i.locationSize*e*p,h)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}p()}(n,i,c,h),g!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(g).buffer))},reset:h,resetDefaultState:g,dispose:function(){h();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:u,enableAttribute:d,disableUnusedAttributes:p}}function n_(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function r_(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(W(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&W(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&W(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function i_(e){let t=this,n=null,r=0,i=!1,a=!1,o=new So,s=new fn,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var a_=256,o_=3,s_=20,c_=256,l_=16,u_=3,d_=new q,f_=new Y,p_=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new mg(e,`PMREM`),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=d_}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(f_));let h=new vh(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(a_,an(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?a_:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=hg(e,!1,!1),n=Math.log2(e)-o_;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=hg(t,!0,e)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=gg(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${c_}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`),this._integrationMaterial=gg(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:l_}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`));let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/l_);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-u_)a.roughness.value=s,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(c_*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=gg(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${s_}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`));let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._cubeMapGenerator.render(e,0,n),r.envMap.value=e.texture,this._cubeMapGenerator.render(i,0,n)}};function m_(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function a(e){let n=e.target;n.removeEventListener(`dispose`,a);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function o(e){let t=e.target;t.removeEventListener(`dispose`,o);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(s,c=!1){return s==null?null:c?function(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,s=i===301||i===302;if(a||s){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new p_(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||s&&c&&function(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}(c)?(r===null&&(r=new p_(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,o),i.texture):null}}}return t}(s):function(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return i(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let o=new pg(r.height);return o.fromEquirectangularTexture(e,n),t.set(n,o),n.addEventListener(`dispose`,a),i(o.texture,n.mapping)}return null}}}return n}(s)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function h_(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&bt(`WebGLRenderer: `+e+` extension not supported.`),t}}}function g_(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.count-1:n.count,s=new(r.count>=65535?Ta:wa)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function __(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function v_(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:yt(`WebGLInfo: Unknown draw mode:`,r)}}}}function y_(e,t,n){let r=new WeakMap,i=new er;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),_=new rr(h,p,m,u);_.type=g,_.needsUpdate=!0;let v=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*v;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}function y(){_.dispose(),r.delete(o),o.removeEventListener(`dispose`,y)}d={count:u,texture:_,size:new K(p,m)},r.set(o,d),o.addEventListener(`dispose`,y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function b_(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var x_={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function S_(e,t,n,r,i,a){let o=new nr(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new mo;u.setAttribute(`position`,new Ea([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new Ea([0,2,0,0,2,0],2));let d=new op({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new uc(u,d),p=new lh(-1,1,1,-1,0,1),m=null,h=null,g=!1,v,y=null,x=[],S=!1,C=performance.now();this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<x.length;n++){let r=x[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){x=e,S=x.length>0&&x[0].isRenderPass===!0;let t=o.width,n=o.height;x.length>0&&s===null&&(s=new nr(t,n,{type:_,depthBuffer:!1,stencilBuffer:!1}),c=new nr(t,n,{type:_,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&x.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new du(t,n),a===!0&&(l.format=D,l.type=b)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<x.length;e++){let i=x[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&x.length===0)return!1;if(y=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return S===!1&&e.setRenderTarget(o),v=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return S},this.end=function(e){e.toneMapping=v,g=!0;let t=performance.now(),n=(t-C)/1e3;C=t;let r=o,i=s;for(let t=0;t<x.length;t++){let a=x[t];a.enabled!==!1&&(a.render(e,i,r,n),a.needsSwap!==!1&&(r=i,i=i===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},gn.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=x_[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=r.texture,e.setRenderTarget(y),e.render(f,p),y=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}var C_=new En,w_=new du(1,1),T_=new fu(1),E_=new rr,e1=new e,t1=new lu,n1=[],r1=[],i1=new Float32Array(16),a1=new Float32Array(9),o1=new Float32Array(4);function s1(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=n1[i];if(a===void 0&&(a=new Float32Array(i),n1[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function c1(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function l1(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function u1(e,t){let n=r1[t];n===void 0&&(n=new Int32Array(t),r1[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function d1(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function f1(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(c1(n,t))return;e.uniform2fv(this.addr,t),l1(n,t)}}function p1(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(c1(n,t))return;e.uniform3fv(this.addr,t),l1(n,t)}}function m1(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(c1(n,t))return;e.uniform4fv(this.addr,t),l1(n,t)}}function h1(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(c1(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),l1(n,t)}else{if(c1(n,r))return;o1.set(r),e.uniformMatrix2fv(this.addr,!1,o1),l1(n,r)}}function g1(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(c1(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),l1(n,t)}else{if(c1(n,r))return;a1.set(r),e.uniformMatrix3fv(this.addr,!1,a1),l1(n,r)}}function _1(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(c1(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),l1(n,t)}else{if(c1(n,r))return;i1.set(r),e.uniformMatrix4fv(this.addr,!1,i1),l1(n,r)}}function v1(e,t){let n=this.cache;t=Number(t),n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function y1(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(c1(n,t))return;e.uniform2iv(this.addr,t),l1(n,t)}}function b1(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(c1(n,t))return;e.uniform3iv(this.addr,t),l1(n,t)}}function x1(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(c1(n,t))return;e.uniform4iv(this.addr,t),l1(n,t)}}function S1(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function C1(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(c1(n,t))return;e.uniform2uiv(this.addr,t),l1(n,t)}}function w1(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(c1(n,t))return;e.uniform3uiv(this.addr,t),l1(n,t)}}function T1(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(c1(n,t))return;e.uniform4uiv(this.addr,t),l1(n,t)}}function E1(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function e0(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?E1(w_):C_,n.setTexture2D(t||a,i)}function t0(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||e1,i)}function n0(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?E1(T_):t1,n.setTextureCube(t||a,i)}function r0(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||E_,i)}function i0(e,t){e.uniform1fv(this.addr,t)}function a0(e,t){let n=s1(t,this.size,2);e.uniform2fv(this.addr,n)}function o0(e,t){let n=s1(t,this.size,3);e.uniform3fv(this.addr,n)}function s0(e,t){let n=s1(t,this.size,4);e.uniform4fv(this.addr,n)}function c0(e,t){let n=s1(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function l0(e,t){let n=s1(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function u0(e,t){let n=s1(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function d0(e,t){e.uniform1iv(this.addr,t)}function f0(e,t){e.uniform2iv(this.addr,t)}function p0(e,t){e.uniform3iv(this.addr,t)}function m0(e,t){e.uniform4iv(this.addr,t)}function h0(e,t){e.uniform1uiv(this.addr,t)}function g0(e,t){e.uniform2uiv(this.addr,t)}function _0(e,t){e.uniform3uiv(this.addr,t)}function v0(e,t){e.uniform4uiv(this.addr,t)}function y0(e,t,n){let r=this.cache,i=t.length,a=u1(n,i),o;c1(r,a)||(e.uniform1iv(this.addr,a),l1(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?E1(w_):C_;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function b0(e,t,n){let r=this.cache,i=t.length,a=u1(n,i);c1(r,a)||(e.uniform1iv(this.addr,a),l1(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||e1,a[e])}function x0(e,t,n){let r=this.cache,i=t.length,a=u1(n,i),o;c1(r,a)||(e.uniform1iv(this.addr,a),l1(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?E1(T_):t1;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function S0(e,t,n){let r=this.cache,i=t.length,a=u1(n,i);c1(r,a)||(e.uniform1iv(this.addr,a),l1(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||E_,a[e])}var C0=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=function(e){switch(e){case 5126:return d1;case 35664:return f1;case 35665:return p1;case 35666:return m1;case 35674:return h1;case 35675:return g1;case 35676:return _1;case 5124:case 35670:return v1;case 35667:case 35671:return y1;case 35668:case 35672:return b1;case 35669:case 35673:return x1;case 5125:return S1;case 36294:return C1;case 36295:return w1;case 36296:return T1;case 35678:case 36198:case 36298:case 36306:case 35682:return e0;case 35679:case 36299:case 36307:return t0;case 35680:case 36300:case 36308:case 36293:return n0;case 36289:case 36303:case 36311:case 36292:return r0}}(t.type)}},w0=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=function(e){switch(e){case 5126:return i0;case 35664:return a0;case 35665:return o0;case 35666:return s0;case 35674:return c0;case 35675:return l0;case 35676:return u0;case 5124:case 35670:return d0;case 35667:case 35671:return f0;case 35668:case 35672:return p0;case 35669:case 35673:return m0;case 5125:return h0;case 36294:return g0;case 36295:return _0;case 36296:return v0;case 35678:case 36198:case 36298:case 36306:case 35682:return y0;case 35679:case 36299:case 36307:return b0;case 35680:case 36300:case 36308:case 36293:return x0;case 36289:case 36303:case 36311:case 36292:return S0}}(t.type)}},T0=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},E0=/(\w+)(\])?(\[|\.)?/g;function ev(e,t){e.seq.push(t),e.map[t.id]=t}function tv(e,t,n){let r=e.name,i=r.length;for(E0.lastIndex=0;;){let a=E0.exec(r),o=E0.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){ev(n,l===void 0?new C0(s,e,t):new w0(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new T0(s),ev(n,e)),n=e}}}var nv=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);tv(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function rv(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var iv=37297,av=0,ov=new fn;function sv(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+function(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}(e.getShaderSource(t),r)}return i}var cv={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},lv=new q;function uv(e){return e!==``}function dv(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function fv(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var pv=/^[ \t]*#include +<([\w\d./]+)>/gm;function mv(e){return e.replace(pv,hv)}function hv(e,t){let n=fg[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return mv(n)}var gv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function _v(e){return e.replace(gv,vv)}function vv(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function yv(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var bv={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},xv={302:`ENVMAP_MODE_REFRACTION`},Sv={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function Cv(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return bv[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:xv[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:Sv[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(uv).join(`
`),p=function(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(uv).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(uv).join(`
`)).length>0&&(g+=`
`)):(h=[yv(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(uv).join(`
`),g=[yv(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:fg.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=cv[t];return n===void 0?(W(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,fg.colorspace_pars_fragment,function(e,t){let n=function(e){gn._getMatrix(ov,gn.workingColorSpace,e);let t=`mat3( ${ov.elements.map(e=>e.toFixed(4))} )`;switch(gn.getTransfer(e)){case lt:return[t,`LinearTransferOETF`];case ut:return[t,`sRGBTransferOETF`];default:return W(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(gn.getLuminanceCoefficients(lv),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${lv.x.toFixed(4)}, ${lv.y.toFixed(4)}, ${lv.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(uv).join(`
`)),o=mv(o),o=dv(o,n),o=fv(o,n),s=mv(s),s=dv(s,n),s=fv(s,n),o=_v(o),s=_v(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=rv(i,i.VERTEX_SHADER,v),x=rv(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=sv(i,b,`vertex`),n=sv(i,x,`fragment`);yt(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):W(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new nv(i,m),w=function(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,iv)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=av++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var wv=0,Tv=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Ev(e),t.set(e,n)),n}},Ev=class{constructor(e){this.id=wv++,this.code=e,this.usedTimes=0}};function ey(e,t,n,r,i,a){let o=new hr,s=new Tv,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&W(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=Cg[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let j=e.getRenderTarget(),M=e.state.buffers.depth.getReversed(),N=m.isInstancedMesh===!0,P=m.isBatchedMesh===!0,ee=!!i.map,te=!!i.matcap,F=!!x,I=F&&x.isPMREMTexture===!0,ne=!!i.aoMap,L=!!i.lightMap,re=!!i.bumpMap&&i.wireframe===!1,ie=!!i.normalMap,ae=!!i.displacementMap,oe=!!i.emissiveMap,se=!!i.metalnessMap,ce=!!i.roughnessMap,R=i.anisotropy>0,le=i.clearcoat>0,ue=i.diffuseRoughness>0,de=i.dispersion>0,fe=i.retroreflectivity>0,pe=i.iridescence>0,me=i.sheen>0,he=i.transmission>0,ge=R&&!!i.anisotropyMap,_e=le&&!!i.clearcoatMap,ve=le&&!!i.clearcoatNormalMap,z=le&&!!i.clearcoatRoughnessMap,ye=ue&&!!i.diffuseRoughnessMap,be=pe&&!!i.iridescenceMap,xe=pe&&!!i.iridescenceThicknessMap,Se=me&&!!i.sheenColorMap,Ce=me&&!!i.sheenRoughnessMap,we=!!i.specularMap,Te=!!i.specularColorMap,Ee=!!i.specularIntensityMap,et=he&&!!i.transmissionMap,B=he&&!!i.thicknessMap,tt=!!i.gradientMap,nt=!!i.alphaMap,rt=i.alphaTest>0,V=!!i.alphaHash,it=!!i.extensions,at=0;i.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(at=e.toneMapping);let ot=I?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,H={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:P,batchingColor:P&&m._colorsTexture!==null,instancing:N,instancingColor:N&&m.instanceColor!==null,instancingMorph:N&&m.morphTexture!==null,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:gn.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:ee,matcap:te,envMap:F,envMapMode:F&&x.mapping,envMapPMREM:I,envMapMaxLod:I?ot.length-1:null,envMapSize:I?ot[0].width:null,aoMap:ne,lightMap:L,bumpMap:re,normalMap:ie,displacementMap:ae,emissiveMap:oe,normalMapObjectSpace:ie&&i.normalMapType===1,normalMapTangentSpace:ie&&i.normalMapType===0,packedNormalMap:ie&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:se,roughnessMap:ce,anisotropy:R,anisotropyMap:ge,clearcoat:le,clearcoatMap:_e,clearcoatNormalMap:ve,clearcoatRoughnessMap:z,diffuseRoughness:ue,diffuseRoughnessMap:ye,dispersion:de,retroreflection:fe,iridescence:pe,iridescenceMap:be,iridescenceThicknessMap:xe,sheen:me,sheenColorMap:Se,sheenRoughnessMap:Ce,specularMap:we,specularColorMap:Te,specularIntensityMap:Ee,transmission:he,transmissionMap:et,thicknessMap:B,gradientMap:tt,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:nt,alphaTest:rt,alphaHash:V,combine:i.combine,mapUv:ee&&p(i.map.channel),aoMapUv:ne&&p(i.aoMap.channel),lightMapUv:L&&p(i.lightMap.channel),bumpMapUv:re&&p(i.bumpMap.channel),normalMapUv:ie&&p(i.normalMap.channel),displacementMapUv:ae&&p(i.displacementMap.channel),emissiveMapUv:oe&&p(i.emissiveMap.channel),metalnessMapUv:se&&p(i.metalnessMap.channel),roughnessMapUv:ce&&p(i.roughnessMap.channel),anisotropyMapUv:ge&&p(i.anisotropyMap.channel),clearcoatMapUv:_e&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:ve&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:z&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ye&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:be&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:xe&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:Se&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:Ce&&p(i.sheenRoughnessMap.channel),specularMapUv:we&&p(i.specularMap.channel),specularColorMapUv:Te&&p(i.specularColorMap.channel),specularIntensityMapUv:Ee&&p(i.specularIntensityMap.channel),transmissionMapUv:et&&p(i.transmissionMap.channel),thicknessMapUv:B&&p(i.thicknessMap.channel),alphaMapUv:nt&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(ie||R),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(ee||nt),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&ie===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:M,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:at,decodeVideoTexture:ee&&i.map.isVideoTexture===!0&&gn.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:oe&&i.emissiveMap.isVideoTexture===!0&&gn.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:it&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(it&&i.extensions.multiDraw===!0||P)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return H.vertexUv1s=c.has(1),H.vertexUv2s=c.has(2),H.vertexUv3s=c.has(3),c.clear(),H},getProgramCacheKey:function(e){let t=[];if(e.shaderID?t.push(e.shaderID):(t.push(e.customVertexShaderID),t.push(e.customFragmentShaderID)),e.defines!==void 0)for(let n in e.defines)t.push(n),t.push(e.defines[n]);return e.isRawShaderMaterial===!1&&(t.push(e.precision),t.push(e.outputColorSpace),t.push(e.envMapMode),t.push(e.envMapPMREM),t.push(e.envMapMaxLod),t.push(e.envMapSize),t.push(e.mapUv),t.push(e.alphaMapUv),t.push(e.lightMapUv),t.push(e.aoMapUv),t.push(e.bumpMapUv),t.push(e.normalMapUv),t.push(e.displacementMapUv),t.push(e.emissiveMapUv),t.push(e.metalnessMapUv),t.push(e.roughnessMapUv),t.push(e.anisotropyMapUv),t.push(e.clearcoatMapUv),t.push(e.clearcoatNormalMapUv),t.push(e.clearcoatRoughnessMapUv),t.push(e.diffuseRoughnessMapUv),t.push(e.iridescenceMapUv),t.push(e.iridescenceThicknessMapUv),t.push(e.sheenColorMapUv),t.push(e.sheenRoughnessMapUv),t.push(e.specularMapUv),t.push(e.specularColorMapUv),t.push(e.specularIntensityMapUv),t.push(e.transmissionMapUv),t.push(e.thicknessMapUv),t.push(e.combine),t.push(e.fogExp2),t.push(e.sizeAttenuation),t.push(e.morphTargetsCount),t.push(e.numSunLights),t.push(e.numDirLights),t.push(e.numPointLights),t.push(e.numSpotLights),t.push(e.numSpotLightMaps),t.push(e.numHemiLights),t.push(e.numRectAreaLights),t.push(e.numSunLightShadows),t.push(e.numDirLightShadows),t.push(e.numPointLightShadows),t.push(e.numSpotLightShadows),t.push(e.numSpotLightShadowsWithMaps),t.push(e.numLightProbeGrids),t.push(e.shadowMapType),t.push(e.toneMapping),t.push(e.numClippingPlanes),t.push(e.numClipIntersection),t.push(e.depthPacking),o.disableAll(),e.instancing&&o.enable(0),e.instancingColor&&o.enable(1),e.instancingMorph&&o.enable(2),e.matcap&&o.enable(3),e.envMap&&o.enable(4),e.normalMapObjectSpace&&o.enable(5),e.normalMapTangentSpace&&o.enable(6),e.clearcoat&&o.enable(7),e.iridescence&&o.enable(8),e.alphaTest&&o.enable(9),e.vertexColors&&o.enable(10),e.vertexAlphas&&o.enable(11),e.vertexUv1s&&o.enable(12),e.vertexUv2s&&o.enable(13),e.vertexUv3s&&o.enable(14),e.vertexTangents&&o.enable(15),e.anisotropy&&o.enable(16),e.alphaHash&&o.enable(17),e.batching&&o.enable(18),e.dispersion&&o.enable(19),e.retroreflection&&o.enable(24),e.diffuseRoughness&&o.enable(25),e.batchingColor&&o.enable(20),e.gradientMap&&o.enable(21),e.packedNormalMap&&o.enable(22),e.vertexNormals&&o.enable(23),t.push(o.mask),o.disableAll(),e.fog&&o.enable(0),e.useFog&&o.enable(1),e.flatShading&&o.enable(2),e.logarithmicDepthBuffer&&o.enable(3),e.reversedDepthBuffer&&o.enable(4),e.skinning&&o.enable(5),e.morphTargets&&o.enable(6),e.morphNormals&&o.enable(7),e.morphColors&&o.enable(8),e.premultipliedAlpha&&o.enable(9),e.shadowMapEnabled&&o.enable(10),e.doubleSided&&o.enable(11),e.flipSided&&o.enable(12),e.useDepthPacking&&o.enable(13),e.dithering&&o.enable(14),e.transmission&&o.enable(15),e.sheen&&o.enable(16),e.opaque&&o.enable(17),e.pointsUvs&&o.enable(18),e.decodeVideoTexture&&o.enable(19),e.decodeVideoTextureEmissive&&o.enable(20),e.alphaToCoverage&&o.enable(21),e.numLightProbeGrids>0&&o.enable(22),e.hasPositionAttribute&&o.enable(23),t.push(o.mask)),t.push(e.customProgramCacheKey),t.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=Cg[t];n=np.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new Cv(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function ty(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function ny(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function ry(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function iy(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||ny),r.length>1&&r.sort(t||ry),i.length>1&&i.sort(t||ry)}}}function ay(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new iy,e.set(t,[i])):n>=r.length?(i=new iy,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function oy(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new q,color:new Y};break;case`SpotLight`:n={position:new q,direction:new q,color:new Y,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new q,color:new Y,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new q,skyColor:new Y,groundColor:new Y};break;case`RectAreaLight`:n={color:new Y,position:new q,halfWidth:new q,halfHeight:new q}}return e[t.id]=n,n}}}var sy=0;function cy(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function ly(e){let t=new oy,n=function(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new K};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new K,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new q,a=new J,o=new J;return{setup:function(i){let a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;i.sort(cy);for(let e=0,x=i.length;e<x;e++){let x=i[e],S=x.color,C=x.intensity,w=x.distance,T=null;if(x.shadow&&x.shadow.map&&(T=x.shadow.map.texture.format===1030?x.shadow.map.texture:x.shadow.map.depthTexture||x.shadow.map.texture),x.isAmbientLight)a+=S.r*C,o+=S.g*C,s+=S.b*C;else if(x.isSunLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=T;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(x.isDirectionalLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=T,r.directionalShadowMatrix[d]=x.shadow.matrix,g++}r.directional[d]=e,d++}else if(x.isSpotLight){let e=t.get(x);e.position.setFromMatrixPosition(x.matrixWorld),e.color.copy(S).multiplyScalar(C),e.distance=w,e.coneCos=Math.cos(x.angle),e.penumbraCos=Math.cos(x.angle*(1-x.penumbra)),e.decay=x.decay,r.spot[p]=e;let i=x.shadow;if(x.map&&(r.spotLightMap[y]=x.map,y++,i.updateMatrices(x),x.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,x.castShadow){let e=n.get(x);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=T,v++}p++}else if(x.isRectAreaLight){let e=t.get(x);e.color.copy(S).multiplyScalar(C),e.halfWidth.set(x.width*.5,0,0),e.halfHeight.set(0,x.height*.5,0),r.rectArea[m]=e,m++}else if(x.isPointLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),e.distance=x.distance,e.decay=x.decay,x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=T,r.pointShadowMatrix[f]=x.shadow.matrix,_++}r.point[f]=e,f++}else if(x.isHemisphereLight){let e=t.get(x);e.skyColor.copy(x.color).multiplyScalar(C),e.groundColor.copy(x.groundColor).multiplyScalar(C),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=X.LTC_FLOAT_1,r.rectAreaLTC2=X.LTC_FLOAT_2):(r.rectAreaLTC1=X.LTC_HALF_1,r.rectAreaLTC2=X.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let x=r.hash;(x.sunLength!==c||x.directionalLength!==d||x.pointLength!==f||x.spotLength!==p||x.rectAreaLength!==m||x.hemiLength!==h||x.numSunShadows!==l||x.numDirectionalShadows!==g||x.numPointShadows!==_||x.numSpotShadows!==v||x.numSpotMaps!==y)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,x.sunLength=c,x.directionalLength=d,x.pointLength=f,x.spotLength=p,x.rectAreaLength=m,x.hemiLength=h,x.numSunShadows=l,x.numDirectionalShadows=g,x.numPointShadows=_,x.numSpotShadows=v,x.numSpotMaps=y,r.version=sy++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function uy(e){let t=new ly(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function dy(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new uy(e),t.set(n,[a])):r>=i.length?(a=new uy(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var fy=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,py=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,my=[new q(1,0,0),new q(-1,0,0),new q(0,1,0),new q(0,-1,0),new q(0,0,1),new q(0,0,-1)],hy=[new q(0,-1,0),new q(0,-1,0),new q(0,0,1),new q(0,0,-1),new q(0,-1,0),new q(0,-1,0)],gy=new J,_y=new q,vy=new q;function yy(e,t,n){let r=new fl,a=new K,o=new K,c=new er,l=new lp,u=new up,d={},f=n.maxTextureSize,p={0:1,1:0,2:2},m=new ap({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new K},radius:{value:4}},vertexShader:fy,fragmentShader:py}),v=m.clone();v.defines.HORIZONTAL_PASS=1;let y=new mo;y.setAttribute(`position`,new Ca(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let b=new uc(y,m),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let S=this.type;this.render=function(t,n,l){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||t.length===0)return;this.type===2&&(W(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let u=e.getRenderTarget(),d=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),m=e.state;m.setBlending(0),m.buffers.depth.getReversed()===!0?m.buffers.color.setClear(0,0,0,0):m.buffers.color.setClear(1,1,1,1),m.buffers.depth.setTest(!0),m.setScissorTest(!1);let v=S!==this.type;v&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let u=0,d=t.length;u<d;u++){let d=t[u],p=d.shadow;if(p===void 0){W(`WebGLShadowMap:`,d,`has no shadow.`);continue}if(p.autoUpdate===!1&&p.needsUpdate===!1)continue;a.copy(p.mapSize);let y=p.getFrameExtents();a.multiply(y),o.copy(p.mapSize),(a.x>f||a.y>f)&&(a.x>f&&(o.x=Math.floor(f/y.x),a.x=o.x*y.x,p.mapSize.x=o.x),a.y>f&&(o.y=Math.floor(f/y.y),a.y=o.y*y.y,p.mapSize.y=o.y));let b=e.state.buffers.depth.getReversed();if(p.camera._reversedDepth=b,p.map===null||v===!0){if(p.map!==null&&(p.map.depthTexture!==null&&(p.map.depthTexture.dispose(),p.map.depthTexture=null),p.map.dispose()),this.type===3){if(d.isPointLight){W(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}p.map=new nr(a.x,a.y,{format:A,type:_,minFilter:s,magFilter:s,generateMipmaps:!1}),p.map.texture.name=d.name+`.shadowMap`,p.map.depthTexture=new du(a.x,a.y,g),p.map.depthTexture.name=d.name+`.shadowMapDepth`,p.map.depthTexture.format=E,p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=i,p.map.depthTexture.magFilter=i}else d.isPointLight?(p.map=new pg(a.x),p.map.depthTexture=new fu(a.x,h)):(p.map=new nr(a.x,a.y),p.map.depthTexture=new du(a.x,a.y,h)),p.map.depthTexture.name=d.name+`.shadowMap`,p.map.depthTexture.format=E,this.type===1?(p.map.depthTexture.compareFunction=b?518:515,p.map.depthTexture.minFilter=s,p.map.depthTexture.magFilter=s):(p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=i,p.map.depthTexture.magFilter=i);p.camera.updateProjectionMatrix()}p.map.isWebGLCubeRenderTarget!==!0&&(p.map.width!==a.x||p.map.height!==a.y)&&p.map.setSize(a.x,a.y);let x=p.map.isWebGLCubeRenderTarget?6:p.getViewportCount();d.isPointLight!==!0&&p.updateMatrices(d,l);let S=p.camera.layers.mask&0xfffffffe?p.camera.layers:l.layers;for(let t=0;t<x;t++){let i=p.getCamera(t);if(d.isPointLight){let e=p.camera,n=p.matrix,r=d.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),_y.setFromMatrixPosition(d.matrixWorld),e.position.copy(_y),vy.copy(e.position),vy.add(my[t]),e.up.copy(hy[t]),e.lookAt(vy),e.updateMatrixWorld(),n.makeTranslation(-_y.x,-_y.y,-_y.z),gy.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),p._frustum.setFromProjectionMatrix(gy,e.coordinateSystem,e.reversedDepth)}if(p.map.isWebGLCubeRenderTarget)e.setRenderTarget(p.map,t),e.clear();else{t===0&&(e.setRenderTarget(p.map),e.clear());let n=p.getViewport(t);c.set(o.x*n.x,o.y*n.y,o.x*n.z,o.y*n.w),m.viewport(c)}r=p.getFrustum(t),T(n,l,i,d,S,this.type)}p.isPointLightShadow!==!0&&this.type===3&&C(p,l),p.needsUpdate=!1}S=this.type,x.needsUpdate=!1,e.setRenderTarget(u,d,p)};function C(n,r){let i=t.update(b);m.defines.VSM_SAMPLES!==n.blurSamples&&(m.defines.VSM_SAMPLES=n.blurSamples,v.defines.VSM_SAMPLES=n.blurSamples,m.needsUpdate=!0,v.needsUpdate=!0),n.mapPass===null?n.mapPass=new nr(a.x,a.y,{format:A,type:_}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),m.uniforms.shadow_pass.value=n.map.depthTexture,m.uniforms.resolution.value.set(n.map.width,n.map.height),m.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,i,m,b,null),v.uniforms.shadow_pass.value=n.mapPass.texture,v.uniforms.resolution.value.set(n.map.width,n.map.height),v.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,i,v,b,null)}function w(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?u:l,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=d[e];r===void 0&&(r={},d[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,D)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?p[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function T(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=w(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=w(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)T(l[e],i,a,o,s,c)}function D(e){e.target.removeEventListener(`dispose`,D);for(let t in d){let n=d[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function by(e,t){let n=new function(){let t=!1,n=new er,r=null,i=new er(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?re(e.DEPTH_TEST):ie(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=xt[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?re(e.STENCIL_TEST):ie(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new Y(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,M=e.getParameter(e.VERSION);M.indexOf(`WebGL`)===-1?M.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(M)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(M)[1]),A=j>=1);let N=null,P={},ee=e.getParameter(e.SCISSOR_BOX),te=e.getParameter(e.VIEWPORT),F=new er().fromArray(ee),I=new er().fromArray(te);function ne(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let L={};L[e.TEXTURE_2D]=ne(e.TEXTURE_2D,e.TEXTURE_2D,1),L[e.TEXTURE_CUBE_MAP]=ne(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),L[e.TEXTURE_2D_ARRAY]=ne(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),L[e.TEXTURE_3D]=ne(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),re(e.DEPTH_TEST),r.setFunc(3),ce(!1),R(1),re(e.CULL_FACE),se(0);function re(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function ie(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let ae={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ae[103]=e.MIN,ae[104]=e.MAX;let oe={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function se(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(ie(e.BLEND),p=!1);else if(p===!1&&(re(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:yt(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:yt(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:yt(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:yt(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(ae[n],ae[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(oe[r],oe[i],oe[o],oe[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function ce(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function R(t){t===0?ie(e.CULL_FACE):(re(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function le(t,n,i){t?(re(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):ie(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:re,disable:ie,bindFramebuffer:function(t,n){return t===e.FRAMEBUFFER?l[e.DRAW_FRAMEBUFFER]===n&&l[e.READ_FRAMEBUFFER]===n?!1:(e.bindFramebuffer(e.FRAMEBUFFER,n),l[e.DRAW_FRAMEBUFFER]=n,l[e.READ_FRAMEBUFFER]=n,!0):l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,!0)},getBoundFramebuffer:function(t){return t===e.FRAMEBUFFER&&(t=e.DRAW_FRAMEBUFFER),l[t]||null},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:se,setMaterial:function(t,a){t.side===2?ie(e.CULL_FACE):re(e.CULL_FACE);let o=t.side===1;a&&(o=!o),ce(o),t.blending===1&&t.transparent===!1?se(0):se(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),le(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?re(e.SAMPLE_ALPHA_TO_COVERAGE):ie(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:ce,setCullFace:R,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:le,setScissorTest:function(t){t?re(e.SCISSOR_TEST):ie(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),N!==t&&(e.activeTexture(t),N=t)},bindTexture:function(t,n,r){r===void 0&&(r=N===null?e.TEXTURE0+k-1:N);let i=P[r];i===void 0&&(i={type:void 0,texture:void 0},P[r]=i),(i.type!==t||i.texture!==n)&&(N!==r&&(e.activeTexture(r),N=r),e.bindTexture(t,n||L[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=P[N];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){yt(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){yt(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){yt(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){yt(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){yt(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){yt(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){yt(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){yt(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){yt(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){yt(`WebGLState:`,e)}},scissor:function(t){F.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),F.copy(t))},viewport:function(t){I.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),I.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},N=null,P={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new Y(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,F.set(0,0,e.canvas.width,e.canvas.height),I.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function xy(e,t,n,r,u,d,f){let p=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,m=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),h=new K,g=new WeakMap,_=new Set,v,y=new WeakMap,b=new Set,x=new FinalizationRegistry(e=>b.delete(e)),S=!1;try{S=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function C(e,t){return S?new OffscreenCanvas(e,t):ht(`canvas`)}function w(e,t,n){let r=1,i=ve(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);v===void 0&&(v=C(n,a));let o=t?C(n,a):v;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),W(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&W(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function T(e){return e.type===1015&&(t.has(`OES_texture_float_linear`)===!1||t.has(`EXT_color_buffer_float`)===!1)?!1:e.generateMipmaps}function E(t){e.generateMipmap(t)}function O(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function k(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];W(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||W(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?lt:gn.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function A(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,W(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function j(e,t){return T(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function M(e){let t=new WeakRef(e);r.get(e).__ref=t,b.add(t),x.register(e,t,t)}function N(e){let t=r.get(e).__ref;t!==void 0&&(b.delete(t),x.unregister(t))}function P(e){te(e.target)}function ee(e){F(e.target)}function te(e){e.removeEventListener(`dispose`,P),N(e),function(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=y.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&I(e),Object.keys(i).length===0&&y.delete(n)}r.remove(e)}(e),e.isVideoTexture&&g.delete(e),e.isHTMLTexture&&_.delete(e)}function F(t){t.removeEventListener(`dispose`,ee),N(t),function(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&te(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),f.memory.textures--),r.remove(a[t])}r.remove(t)}(t)}function I(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=y.get(i);delete a[n.__cacheKey],f.memory.textures--}let ne=0;function L(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=f.render.frame;g.get(e)!==t&&(g.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)W(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)W(`WebGLRenderer: Texture marked for update but image is incomplete`);else{le(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function re(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?function(t,i,a){if(i.image.length!==6)return;let o=ce(t,i),s=i.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+a);let c=r.get(s);if(s.version!==c.__version||o===!0){n.activeTexture(e.TEXTURE0+a);let t=gn.getPrimaries(gn.workingColorSpace),r=i.colorSpace===``?null:gn.getPrimaries(i.colorSpace),l=i.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,i.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,i.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,i.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,l);let f=i.isCompressedTexture||i.image[0].isCompressedTexture,p=i.image[0]&&i.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=w(i.image[e],!0,u.maxCubemapSize):m[e]=p?i.image[e].image:i.image[e],m[e]=_e(i,m[e]);let h=m[0],g=d.convert(i.format,i.colorSpace),_=d.convert(i.type),v=k(i.internalFormat,g,_,i.normalized,i.colorSpace),y=i.isVideoTexture!==!0,b=c.__version===void 0||o===!0,x=s.dataReady,S=j(i,h),C;if(se(e.TEXTURE_CUBE_MAP,i),i.isDepthTexture){if(v=A(i.format===D,i.type),b){if(y)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,v,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,h.width,h.height,0,g,_,null)}}else if(f){y&&b&&n.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,h.width,h.height);for(let t=0;t<6;t++){C=m[t].mipmaps;for(let r=0;r<C.length;r++){let a=C[r];i.format===1023?y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,a.width,a.height,g,_,a.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,a.width,a.height,0,g,_,a.data):g===null?W(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):y?x&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,a.width,a.height,g,a.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,a.width,a.height,0,a.data)}}}else{if(C=i.mipmaps,y&&b){C.length>0&&S++;let t=ve(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,t.width,t.height)}for(let t=0;t<6;t++)if(p){y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<C.length;r++){let i=C[r].image[t].image;y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,i.width,i.height,0,g,_,i.data)}}else{y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,g,_,m[t]);for(let r=0;r<C.length;r++){let i=C[r];y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,g,_,i.image[t])}}}T(i)&&i.mipmapsAutoUpdate===!0&&E(e.TEXTURE_CUBE_MAP),c.__version=s.version,i.onUpdate&&i.onUpdate(i)}t.__version=i.version}(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let ie={[gi]:e.REPEAT,[bu]:e.CLAMP_TO_EDGE,[xu]:e.MIRRORED_REPEAT},ae={[i]:e.NEAREST,[a]:e.NEAREST_MIPMAP_NEAREST,[o]:e.NEAREST_MIPMAP_LINEAR,[s]:e.LINEAR,[c]:e.LINEAR_MIPMAP_NEAREST,[l]:e.LINEAR_MIPMAP_LINEAR},oe={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function se(n,o){let s=o.magFilter,c=o.minFilter;if(o.type===1015&&o.format!==1026&&o.format!==1027&&t.has(`OES_texture_float_linear`)===!1&&((s!==1003||c!==1003&&c!==1004)&&bt(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.`),s=i,c=c!==1003&&c!==1006&&o.mipmaps.length>0?a:i),e.texParameteri(n,e.TEXTURE_WRAP_S,ie[o.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,ie[o.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,ie[o.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ae[s]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ae[c]),o.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,oe[o.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(o.magFilter===1003||o.minFilter!==1005&&o.minFilter!==1008||o.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(o.anisotropy>1||r.get(o).__currentAnisotropy){let i=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,i.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(o.anisotropy,u.getMaxAnisotropy())),r.get(o).__currentAnisotropy=o.anisotropy}}}function ce(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,P),M(n));let i=n.source,a=y.get(i);a===void 0&&(a={},y.set(i,a));let o=function(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}(n);if(o!==t.__cacheKey){a[o]===void 0&&(a[o]={texture:e.createTexture(),usedTimes:0},f.memory.textures++,r=!0),a[o].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&I(n)),t.__cacheKey=o,t.__webglTexture=a[o].texture}return r}function R(e,t,n){return Math.floor(Math.floor(e/n)/t)}function le(t,i,a){let o=e.TEXTURE_2D;(i.isDataArrayTexture||i.isCompressedArrayTexture)&&(o=e.TEXTURE_2D_ARRAY),i.isData3DTexture&&(o=e.TEXTURE_3D);let s=ce(t,i),c=i.source;n.bindTexture(o,t.__webglTexture,e.TEXTURE0+a);let l=r.get(c);if(c.version!==l.__version||s===!0){if(n.activeTexture(e.TEXTURE0+a),!(typeof ImageBitmap<`u`&&i.image instanceof ImageBitmap)){let t=gn.getPrimaries(gn.workingColorSpace),r=i.colorSpace===``?null:gn.getPrimaries(i.colorSpace),a=i.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,i.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,i.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,a)}n.pixelStorei(e.UNPACK_ALIGNMENT,i.unpackAlignment);let r=w(i.image,!1,u.maxTextureSize);r=_e(i,r);let f=d.convert(i.format,i.colorSpace),p=d.convert(i.type),m=k(i.internalFormat,f,p,i.normalized,i.colorSpace,i.isVideoTexture);se(o,i);let h,g=i.mipmaps,v=i.isVideoTexture!==!0,y=l.__version===void 0||s===!0,b=c.dataReady,x=j(i,r);if(i.isDepthTexture)m=A(i.format===D,i.type),y&&(v?n.texStorage2D(e.TEXTURE_2D,1,m,r.width,r.height):n.texImage2D(e.TEXTURE_2D,0,m,r.width,r.height,0,f,p,null));else if(i.isDataTexture){if(g.length>0){v&&y&&n.texStorage2D(e.TEXTURE_2D,x,m,g[0].width,g[0].height);for(let t=0,r=g.length;t<r;t++)h=g[t],v?b&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,f,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,f,p,h.data);i.generateMipmaps=!1}else v?(y&&n.texStorage2D(e.TEXTURE_2D,x,m,r.width,r.height),b&&function(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=R(n.start,r.width,4),c=R(t.start,r.width,4);n.start<=i+1&&a===c&&R(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width);n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,l,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}(i,r,f,p)):n.texImage2D(e.TEXTURE_2D,0,m,r.width,r.height,0,f,p,r.data)}else if(i.isCompressedTexture){if(i.isCompressedArrayTexture){v&&y&&n.texStorage3D(e.TEXTURE_2D_ARRAY,x,m,g[0].width,g[0].height,r.depth);for(let t=0,a=g.length;t<a;t++)if(h=g[t],i.format!==1023){if(f!==null){if(v){if(b){if(i.layerUpdates.size>0){let r=lg(h.width,h.height,i.format,i.type);for(let a of i.layerUpdates){let i=h.data.subarray(a*r/h.data.BYTES_PER_ELEMENT,(a+1)*r/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,a,h.width,h.height,1,f,i)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,h.width,h.height,r.depth,f,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,m,h.width,h.height,r.depth,0,h.data,0,0)}else W(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else v?b&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,h.width,h.height,r.depth,f,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,m,h.width,h.height,r.depth,0,f,p,h.data);i.layerUpdates.size>0&&i.clearLayerUpdates()}else{v&&y&&n.texStorage2D(e.TEXTURE_2D,x,m,g[0].width,g[0].height);for(let t=0,r=g.length;t<r;t++)h=g[t],i.format===1023?v?b&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,f,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,f,p,h.data):f===null?W(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):v?b&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,f,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(i.isDataArrayTexture){if(v){if(y&&n.texStorage3D(e.TEXTURE_2D_ARRAY,x,m,r.width,r.height,r.depth),b){if(i.layerUpdates.size>0){let t=lg(r.width,r.height,i.format,i.type);for(let a of i.layerUpdates){let i=r.data.subarray(a*t/r.data.BYTES_PER_ELEMENT,(a+1)*t/r.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,r.width,r.height,1,f,p,i)}i.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,r.width,r.height,r.depth,f,p,r.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,r.width,r.height,r.depth,0,f,p,r.data)}else if(i.isData3DTexture)v?(y&&n.texStorage3D(e.TEXTURE_3D,x,m,r.width,r.height,r.depth),b&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,r.width,r.height,r.depth,f,p,r.data)):n.texImage3D(e.TEXTURE_3D,0,m,r.width,r.height,r.depth,0,f,p,r.data);else if(i.isFramebufferTexture){if(y){if(v)n.texStorage2D(e.TEXTURE_2D,x,m,r.width,r.height);else{let t=r.width,i=r.height;for(let r=0;r<x;r++)n.texImage2D(e.TEXTURE_2D,r,m,t,i,0,f,p,null),t>>=1,i>>=1}}}else if(i.isHTMLTexture){if(typeof e.texElementSubImage2D==`function`){let a=e.canvas,o;if(a.getAttribute(`content`)!==`drawable`&&a.setAttribute(`content`,`drawable`),r.hasAttribute(`drawable`)||r.setAttribute(`drawable`,``),r.parentNode!==a){a.appendChild(r),_.add(i),a.onpaint=e=>{let t=e.changedElements;for(let e of _)t.includes(e.image)&&(e.needsUpdate=!0)},a.requestPaint();return}try{o=a.getElementImageDefaultSize(r)}catch(e){if(e.name!==`InvalidStateError`)throw e;a.requestPaint();return}let s=Math.ceil(o.width),c=Math.ceil(o.height);if(s===0||c===0)return;(y||t.__width!==s||t.__height!==c)&&(n.texImage2D(e.TEXTURE_2D,0,e.RGBA8,s,c,0,e.RGBA,e.UNSIGNED_BYTE,null),t.__width=s,t.__height=c),e.texElementSubImage2D(e.TEXTURE_2D,0,0,0,r,{width:s,height:c}),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(v&&y){let t=ve(g[0]);n.texStorage2D(e.TEXTURE_2D,x,m,t.width,t.height)}for(let t=0,r=g.length;t<r;t++)h=g[t],v?b&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,f,p,h):n.texImage2D(e.TEXTURE_2D,t,m,f,p,h);i.generateMipmaps=!1}else if(v){if(y){let t=ve(r);n.texStorage2D(e.TEXTURE_2D,x,m,t.width,t.height)}b&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,f,p,r)}else n.texImage2D(e.TEXTURE_2D,0,m,f,p,r);T(i)&&i.mipmapsAutoUpdate===!0&&E(o),l.__version=c.version,i.onUpdate&&i.onUpdate(i)}t.__version=i.version}function ue(t,i,a,o,s,c){let l=d.convert(a.format,a.colorSpace),u=d.convert(a.type),f=k(a.internalFormat,l,u,a.normalized,a.colorSpace),m=r.get(i),h=r.get(a);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>c),r=Math.max(1,i.height>>c);s===e.TEXTURE_3D||s===e.TEXTURE_2D_ARRAY?n.texImage3D(s,c,f,t,r,i.depth,0,l,u,null):n.texImage2D(s,c,f,t,r,0,l,u,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),ge(i)?p.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,o,s,h.__webglTexture,0,he(i)):(s===e.TEXTURE_2D||s>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&s<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,o,s,h.__webglTexture,c),n.bindFramebuffer(e.FRAMEBUFFER,null)}function de(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=A(n.stencilBuffer,a),s=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;ge(n)?p.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,he(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,he(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,s,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let a=t[i],o=d.convert(a.format,a.colorSpace),s=d.convert(a.type),c=k(a.internalFormat,o,s,a.normalized,a.colorSpace);ge(n)?p.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,he(n),c,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,he(n),c,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,c,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function fe(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let s=r.get(i.depthTexture);s.__renderTarget=i;let c=o?i.depthTexture.image[0]:i.depthTexture.image;s.__webglTexture&&c.width===i.width&&c.height===i.height||(c.width=i.width,c.height=i.height,i.depthTexture.needsUpdate=!0),o?re(i.depthTexture,0):L(i.depthTexture,0);let l=s.__webglTexture,u=he(i),d=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,f=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)ge(i)?p.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,f,d,l,0,u):e.framebufferTexture2D(e.FRAMEBUFFER,f,d,l,0);else if(i.depthTexture.format===1027)ge(i)?p.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,f,d,l,0,u):e.framebufferTexture2D(e.FRAMEBUFFER,f,d,l,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function pe(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)fe(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?fe(i.__webglFramebuffer[0],t,0):fe(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),de(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),de(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let me=[];function he(e){return Math.min(u.maxSamples,e.samples)}function ge(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function _e(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(gn.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&W(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):yt(`WebGLTextures: Unsupported texture color space:`,n)),t}function ve(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(h.width=e.naturalWidth||e.width,h.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(h.width=e.displayWidth,h.height=e.displayHeight):(h.width=e.width,h.height=e.height),h}this.allocateTextureUnit=function(){let e=ne;return e>=u.maxTextures&&W(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+u.maxTextures),ne+=1,e},this.resetTextureUnits=function(){ne=0},this.getTextureUnits=function(){return ne},this.setTextureUnits=function(e){ne=e},this.setTexture2D=L,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?le(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?le(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=re,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&ue(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&pe(t)},this.setupRenderTarget=function(t){let i=t.texture,a=r.get(t),o=r.get(i);t.addEventListener(`dispose`,ee),M(t);let s=t.textures,c=t.isWebGLCubeRenderTarget===!0,l=s.length>1;if(l||(o.__webglTexture===void 0&&(o.__webglTexture=e.createTexture()),o.__version=i.version,f.memory.textures++),c){a.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){a.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)a.__webglFramebuffer[t][n]=e.createFramebuffer()}else a.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){a.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)a.__webglFramebuffer[t]=e.createFramebuffer()}else a.__webglFramebuffer=e.createFramebuffer();if(l)for(let t=0,n=s.length;t<n;t++){let n=r.get(s[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),f.memory.textures++)}if(t.samples>0&&ge(t)===!1){a.__webglMultisampledFramebuffer=e.createFramebuffer(),a.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,a.__webglMultisampledFramebuffer);for(let n=0;n<s.length;n++){let r=s[n];a.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,a.__webglColorRenderbuffer[n]);let i=d.convert(r.format,r.colorSpace),o=d.convert(r.type),c=k(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),l=he(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,l,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,a.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(a.__webglDepthRenderbuffer=e.createRenderbuffer(),de(a.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(c){n.bindTexture(e.TEXTURE_CUBE_MAP,o.__webglTexture),se(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)ue(a.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else ue(a.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);T(i)?E(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(l){for(let i=0,o=s.length;i<o;i++){let o=s[i],c=r.get(o),l=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(l=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(l,c.__webglTexture),se(l,o),ue(a.__webglFramebuffer,t,o,e.COLOR_ATTACHMENT0+i,l,0),T(o)&&E(l)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,o.__webglTexture),se(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)ue(a.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else ue(a.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);T(i)?E(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&pe(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(T(a)&&a.mipmapsAutoUpdate===!0){let t=O(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),E(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(ge(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,c=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,l=r.get(t),u=i.length>1;if(u)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,l.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,l.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,l.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,l.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,l.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),u){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,l.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),m===!0&&(me.length=0,me.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&me.push(c),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,me))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),u)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,l.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,l.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,l.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,l.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&m){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=pe,this.setupFrameBufferTexture=ue,this.useMultisampledRTT=ge,this.dispose=function(){for(let e of b){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?F(t):te(t))}b.clear(),_.clear()}}function Sy(e,t){return{convert:function(n,r=``){let i,a=gn.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var Cy=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,wy=`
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

}`,Ty=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new pu(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new ap({vertexShader:Cy,fragmentShader:wy,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new uc(new xf(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Ey=class extends St{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,d=null,f=null,p=null,m=null,g=typeof XRWebGLBinding<`u`,_=new Ty,v={},y=t.getContextAttributes(),x=null,S=null,C=[],w=[],O=new K,k=null,A=null,j=new ih;j.viewport=new er;let M=new ih;M.viewport=new er;let N=[j,M],P=new yh,ee=null,te=null;function F(e){let t=w.indexOf(e.inputSource);if(t===-1)return;let n=C[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function I(){r.removeEventListener(`select`,F),r.removeEventListener(`selectstart`,F),r.removeEventListener(`selectend`,F),r.removeEventListener(`squeeze`,F),r.removeEventListener(`squeezestart`,F),r.removeEventListener(`squeezeend`,F),r.removeEventListener(`end`,I),r.removeEventListener(`inputsourceschange`,ne);for(let e=0;e<C.length;e++){let t=w[e];t!==null&&(w[e]=null,C[e].disconnect(t))}ee=null,te=null,_.reset();for(let e in v)delete v[e];if(e.setRenderTarget(x),p=null,f=null,d=null,r=null,S=null,ie.stop(),n.isPresenting=!1,e.setPixelRatio(k),e.setSize(O.width,O.height,!1),A!==null){let e=A.camera;e.fov=A.fov,e.zoom=A.zoom,e.updateProjectionMatrix(),A=null}n.dispatchEvent({type:`sessionend`})}function ne(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=w.indexOf(n);r>=0&&(w[r]=null,C[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=w.indexOf(n);if(r===-1){for(let e=0;e<C.length;e++)if(e>=w.length){w.push(n),r=e;break}else if(w[e]===null){w[e]=n,r=e;break}if(r===-1)break}let i=C[r];i&&i.connect(n)}}function L(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=C[e];return t===void 0&&(t=new li,C[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=C[e];return t===void 0&&(t=new li,C[e]=t),t.getGripSpace()},this.getHand=function(e){let t=C[e];return t===void 0&&(t=new li,C[e]=t),t.getHandSpace()},this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&W(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&W(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return f===null?p:f},this.getBinding=function(){return d===null&&g&&(d=new XRWebGLBinding(r,t)),d},this.getFrame=function(){return m},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(x=e.getRenderTarget(),r.addEventListener(`select`,F),r.addEventListener(`selectstart`,F),r.addEventListener(`selectend`,F),r.addEventListener(`squeeze`,F),r.addEventListener(`squeezestart`,F),r.addEventListener(`squeezeend`,F),r.addEventListener(`end`,I),r.addEventListener(`inputsourceschange`,ne),y.xrCompatible!==!0&&await t.makeXRCompatible(),k=e.getPixelRatio(),e.getSize(O),g&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;y.depth&&(o=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=y.stencil?D:E,a=y.stencil?b:h);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};d=this.getBinding(),f=d.createProjectionLayer(s),r.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),S=new nr(f.textureWidth,f.textureHeight,{format:T,type:u,depthTexture:new du(f.textureWidth,f.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let n={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:i};p=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),S=new nr(p.framebufferWidth,p.framebufferHeight,{format:T,type:u,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),ie.setContext(r),ie.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()},this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;_.texture!==null&&(_.depthNear>0&&(t=_.depthNear),_.depthFar>0&&(n=_.depthFar)),P.near=M.near=j.near=t,P.far=M.far=j.far=n,(ee!==P.near||te!==P.far)&&(r.updateRenderState({depthNear:P.near,depthFar:P.far}),ee=P.near,te=P.far),P.layers.mask=e.layers.mask|6,j.layers.mask=P.layers.mask&-5,M.layers.mask=P.layers.mask&-3;let i=e.parent,a=P.cameras;L(P,i);for(let e=0;e<a.length;e++)L(a[e],i);P.projectionMatrix.copy(j.projectionMatrix),P.projectionMatrixInverse.copy(j.projectionMatrixInverse),A===null&&e.isPerspectiveCamera&&(A={camera:e,fov:e.fov,zoom:e.zoom}),function(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=Et*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}(e,P,i)},this.getCamera=function(){return P},this.getFoveation=function(){if(f!==null||p!==null)return s},this.setFoveation=function(e){s=e,f!==null&&(f.fixedFoveation=e),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=e)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(P)},this.getCameraTexture=function(e){return v[e]};let re=null,ie=new ug;ie.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),m=i,l!==null){let t=l.views;p!==null&&(e.setRenderTargetFramebuffer(S,p.framebuffer),e.setRenderTarget(S));let i=!1;t.length!==P.cameras.length&&(P.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(p!==null)a=p.getViewport(r);else{let t=d.getViewSubImage(f,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(S,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(S))}let o=N[n];o===void 0&&(o=new ih,o.layers.enable(n),o.viewport=new er,N[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(P.matrix.copy(o.matrix),P.matrix.decompose(P.position,P.quaternion,P.scale)),i===!0&&P.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&g){d=n.getBinding();let e=d.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&_.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&g){e.state.unbindTexture(),d=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=v[n];e||(e=new pu,v[n]=e);let t=d.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<C.length;e++){let t=w[e],n=C[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}re&&re(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),m=null}),this.setAnimationLoop=function(e){re=e},this.dispose=function(){}}},e2=new J,t2=new fn;t2.set(-1,0,0,0,1,0,0,0,1);function n2(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(e2.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(t2),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,tp(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,i,a,o,s){i.isNodeMaterial?i.uniformsNeedUpdate=!1:i.isMeshBasicMaterial?r(e,i):i.isMeshLambertMaterial?(r(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshToonMaterial?(r(e,i),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,i)):i.isMeshPhongMaterial?(r(e,i),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshStandardMaterial?(r(e,i),function(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}(e,i),i.isMeshPhysicalMaterial&&function(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}(e,i,s)):i.isMeshMatcapMaterial?(r(e,i),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,i)):i.isMeshDepthMaterial?r(e,i):i.isMeshDistanceMaterial?(r(e,i),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,i)):i.isMeshNormalMaterial?r(e,i):i.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,i),i.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,i)):i.isPointsMaterial?function(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i,a,o):i.isSpriteMaterial?function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i):i.isShadowMaterial?(e.color.value.copy(i.color),e.opacity.value=i.opacity):i.isShaderMaterial&&(i.uniformsNeedUpdate=!1)}}}function r2(e,t,n,r){let i={},a={};function o(t,n,r,i){if(function(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)c(i[n],e,n)===!0&&(t=!0);return t}return c(i,r,a)}(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=l(i,!0);s(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else s(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function s(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function c(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function l(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?W(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):W(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function u(t){let n=t.target;n.removeEventListener(`dispose`,u),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(function(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=l(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,u));let d=s.program;r.updateUBOMapping(n,d);let f=t.render.frame;a[n.id]!==f&&(function(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)o(t[n],e,n,a);else o(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}(n),a[n.id]=f)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var i2=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),a2=null,o2=class{constructor(e={}){let{canvas:t=function(){let e=ht(`canvas`);return e.style.display=`block`,e}(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:d=!1,powerPreference:f=`default`,failIfMajorPerformanceCaveat:m=!1,reversedDepthBuffer:g=!1,outputBufferType:x=u}=e;this.isWebGLRenderer=!0;let S;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);S=n.getContextAttributes().alpha}else S=a;let C=x,w=new Set([M,j,k]),T=new Set([u,h,p,b,v,y]),E=new Uint32Array(4),D=new Int32Array(4),O={textures:[],min:[],max:[],resolution:[],intensity:[]},N=null,P=null,ee=[],te=[],F=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let I=this,ne=!1,L=null,re=null,ie=null,ae=null;this._outputColorSpace=ct;let oe=0,se=0,ce=null,R=-1,le=null,ue=new er,de=new er,fe=null,pe=new Y(0),me=0,he=t.width,ge=t.height,_e=1,ve=null,z=null,ye=new er(0,0,he,ge),be=new er(0,0,he,ge),xe=!1,Se=new fl,Ce=new ml,we=!1,Te=!1,Ee=new J,et=new q,B=new er,tt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},nt=!1;function rt(){return ce===null?_e:1}let V=n;function it(e,n){return t.getContext(e,n)}let at,ot,H,st,U,lt,ut,dt,ft,pt,gt,vt,bt,xt,St,Ct,wt,Tt,Et,en,tn,nn,rn;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:d,powerPreference:f,failIfMajorPerformanceCaveat:m};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r188`),t.addEventListener(`webglcontextlost`,sn,!1),t.addEventListener(`webglcontextrestored`,cn,!1),t.addEventListener(`webglcontextcreationerror`,G,!1),V===null){let t=`webgl2`;if((V=it(t,e))===null)throw it(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}an()}catch(e){throw t.removeEventListener(`webglcontextlost`,sn,!1),t.removeEventListener(`webglcontextrestored`,cn,!1),t.removeEventListener(`webglcontextcreationerror`,G,!1),yt(`WebGLRenderer: `+e.message),e}function an(){at=new h_(V),at.init(),tn=new Sy(V,at),ot=new r_(V,at,e,tn),H=new by(V,at),ot.reversedDepthBuffer&&g&&H.buffers.depth.setReversed(!0),re=V.createFramebuffer(),ie=V.createFramebuffer(),ae=V.createFramebuffer(),st=new v_(V),U=new ty,lt=new xy(V,at,H,U,ot,tn,st),ut=new m_(I),dt=new dg(V),nn=new t_(V,dt),ft=new g_(V,dt,st,nn),pt=new b_(V,ft,dt,nn,st),Tt=new y_(V,ot,lt),St=new i_(U),gt=new ey(I,ut,at,ot,nn,St),vt=new n2(I,U),bt=new ay,xt=new dy(at),wt=new e_(I,ut,H,pt,S,c),Ct=new yy(I,pt,ot),rn=new r2(V,st,ot,H),Et=new n_(V,at,st),en=new __(V,at,st),st.programs=gt.programs,I.capabilities=ot,I.extensions=at,I.properties=U,I.renderLists=bt,I.shadowMap=Ct,I.state=H,I.info=st}C!==1009&&(F=new S_(C,t.width,t.height,o,r,i));let on=new Ey(I,V);function sn(e){e.preventDefault(),_t(`WebGLRenderer: Context Lost.`),ne=!0}function cn(){_t(`WebGLRenderer: Context Restored.`),ne=!1;let e=st.autoReset,t=Ct.enabled,n=Ct.autoUpdate,r=Ct.needsUpdate,i=Ct.type;an(),st.autoReset=e,Ct.enabled=t,Ct.autoUpdate=n,Ct.needsUpdate=r,Ct.type=i}function G(e){yt(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function K(e){let t=e.target;t.removeEventListener(`dispose`,K),function(e){(function(e){let t=U.get(e).programs;t!==void 0&&(t.forEach(function(e){gt.releaseProgram(e)}),e.isShaderMaterial||e.isNodeMaterial)&&gt.releaseShaderCache(e)})(e),U.remove(e)}(t)}function ln(e,t,n,r){L!==null&&e.isNodeMaterial&&L.setObject(r,e),we===!0&&St.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,xn(e,t,r),e.side=0,e.needsUpdate=!0,xn(e,t,r),e.side=2):xn(e,t,r)}this.xr=on,this.getContext=function(){return V},this.getContextAttributes=function(){return V.getContextAttributes()},this.forceContextLoss=function(){let e=at.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=at.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return _e},this.setPixelRatio=function(e){e!==void 0&&e!==_e&&(_e=e,this.setSize(he,ge,!1))},this.getSize=function(e){return e.set(he,ge)},this.setSize=function(e,n,r=!0){on.isPresenting?W(`WebGLRenderer: Can't change size while VR device is presenting.`):(he=e,ge=n,t.width=Math.floor(e*_e),t.height=Math.floor(n*_e),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),F!==null&&F.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(he*_e,ge*_e).floor()},this.setDrawingBufferSize=function(e,n,r){he=e,ge=n,_e=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),F!==null&&F.setSize(t.width,t.height),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(C===1009)yt(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){W(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}F.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(ue)},this.getViewport=function(e){return e.copy(ye)},this.setViewport=function(e,t,n,r){e.isVector4?ye.set(e.x,e.y,e.z,e.w):ye.set(e,t,n,r),H.viewport(ue.copy(ye).multiplyScalar(rt()).round())},this.getScissor=function(e){return e.copy(be)},this.setScissor=function(e,t,n,r){e.isVector4?be.set(e.x,e.y,e.z,e.w):be.set(e,t,n,r),H.scissor(de.copy(be).multiplyScalar(rt()).round())},this.getScissorTest=function(){return xe},this.setScissorTest=function(e){H.setScissorTest(xe=e)},this.setOpaqueSort=function(e){ve=e},this.setTransparentSort=function(e){z=e},this.getClearColor=function(e){return e.copy(wt.getClearColor())},this.setClearColor=function(){wt.setClearColor(...arguments)},this.getClearAlpha=function(){return wt.getClearAlpha()},this.setClearAlpha=function(){wt.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(ce!==null){let t=ce.texture.format;e=w.has(t)}if(e){let e=ce.texture.type,t=T.has(e),n=wt.getClearColor(),r=wt.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(E[0]=i,E[1]=a,E[2]=o,E[3]=r,V.clearBufferuiv(V.COLOR,0,E)):(D[0]=i,D[1]=a,D[2]=o,D[3]=r,V.clearBufferiv(V.COLOR,0,D))}else r|=V.COLOR_BUFFER_BIT}t&&(r|=V.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=V.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&V.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),L=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,sn,!1),t.removeEventListener(`webglcontextrestored`,cn,!1),t.removeEventListener(`webglcontextcreationerror`,G,!1),F!==null&&F.dispose(),wt.dispose(),bt.dispose(),xt.dispose(),lt.dispose(),U.dispose(),ut.dispose(),pt.dispose(),ft.dispose(),nn.dispose(),rn.dispose(),gt.dispose(),on.dispose(),on.removeEventListener(`sessionstart`,dn),on.removeEventListener(`sessionend`,fn),pn.stop()},this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=tt);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,c=function(e,t,n,r,i){t.isScene!==!0&&(t=tt),lt.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,c=ce===null?I.outputColorSpace:ce.isXRRenderTarget===!0?ce.texture.colorSpace:gn.workingColorSpace,l=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,u=ut.get(r.envMap||o,l),d=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,f=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),p=!!n.morphAttributes.position,m=!!n.morphAttributes.normal,h=!!n.morphAttributes.color,g=0;r.toneMapped&&(ce===null||ce.isXRRenderTarget===!0)&&(g=I.toneMapping);let v=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,y=v===void 0?0:v.length,b=U.get(r),x=P.state.lights;if(we===!0&&(Te===!0||e!==le)){let t=e===le&&r.id===R;St.setState(r,e,t)}let S=!1,C=!1;r.version===b.__version?b.needsLights&&b.lightsStateVersion!==x.state.version||i.isBatchedMesh&&b.batching===!1||!i.isBatchedMesh&&b.batching===!0||i.isBatchedMesh&&b.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&b.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&b.instancing===!1||!i.isInstancedMesh&&b.instancing===!0||i.isSkinnedMesh&&b.skinning===!1||!i.isSkinnedMesh&&b.skinning===!0||i.isInstancedMesh&&b.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&b.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&b.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&b.instancingMorph===!1&&i.morphTexture!==null?S=!0:b.envMap===u?r.fog===!0&&b.fog!==a||b.numClippingPlanes!==void 0&&(b.numClippingPlanes!==St.numPlanes||b.numIntersection!==St.numIntersection)?S=!0:b.vertexAlphas===d&&b.vertexTangents===f&&b.morphTargets===p&&b.morphNormals===m&&b.morphColors===h&&b.morphTargetsCount===y&&b.numLightProbeGrids===bn(P.state.lightProbeGridArray)?(b.outputColorSpace!==c||b.toneMapping!==g)&&(C=!0):S=!0:S=!0:(S=!0,b.__version=r.version);let w=b.currentProgram;(S===!0||C===!0)&&(w=C===!0?function(e,t,n,r,i){let a=U.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=xn(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}(r,t,i,c,g):xn(r,t,i),L&&r.isNodeMaterial&&L.onUpdateProgram(r,w,b));let T=!1,E=!1,D=!1,k=w.getUniforms(),j=b.uniforms;if(H.useProgram(w.program)&&(D=E=T=!0),r.id!==R&&(R=r.id,E=!0),T||le!==e){H.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),k.setValue(V,`projectionMatrix`,e.projectionMatrix),k.setValue(V,`viewMatrix`,e.matrixWorldInverse);let t=k.map.cameraPosition;t!==void 0&&t.setValue(V,et.setFromMatrixPosition(e.matrixWorld)),ot.logarithmicDepthBuffer&&k.setValue(V,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&k.setValue(V,`isOrthographic`,e.isOrthographicCamera===!0),le!==e&&(le=e,D=E=!0)}if(b.needsLights&&(x.state.sunShadowMap.length>0&&k.setValue(V,`sunShadowMap`,x.state.sunShadowMap,lt),x.state.directionalShadowMap.length>0&&k.setValue(V,`directionalShadowMap`,x.state.directionalShadowMap,lt),x.state.spotShadowMap.length>0&&k.setValue(V,`spotShadowMap`,x.state.spotShadowMap,lt),x.state.pointShadowMap.length>0&&k.setValue(V,`pointShadowMap`,x.state.pointShadowMap,lt)),i.isSkinnedMesh){k.setOptional(V,i,`bindMatrix`),k.setOptional(V,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),k.setValue(V,`boneTexture`,e.boneTexture,lt))}i.isBatchedMesh&&(k.setOptional(V,i,`batchingTexture`),k.setValue(V,`batchingTexture`,i._matricesTexture,lt),k.setOptional(V,i,`batchingIdTexture`),k.setValue(V,`batchingIdTexture`,i._indirectTexture,lt),k.setOptional(V,i,`batchingColorTexture`),i._colorsTexture!==null&&k.setValue(V,`batchingColorTexture`,i._colorsTexture,lt));let M=n.morphAttributes;if((M.position!==void 0||M.normal!==void 0||M.color!==void 0)&&Tt.update(i,n,w),(E||b.receiveShadow!==i.receiveShadow)&&(b.receiveShadow=i.receiveShadow,k.setValue(V,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=(a2===null&&(a2=new Cc(i2,16,16,A,_),a2.name=`DFG_LUT`,a2.minFilter=s,a2.magFilter=s,a2.wrapS=bu,a2.wrapT=bu,a2.generateMipmaps=!1,a2.needsUpdate=!0),a2)),E){if(k.setValue(V,`toneMappingExposure`,I.toneMappingExposure),b.needsLights&&function(e,t){e.ambientLightColor.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}(j,D),a&&r.fog===!0&&vt.refreshFogUniforms(j,a),vt.refreshMaterialUniforms(j,r,_e,ge,P.state.transmissionRenderTarget[e.id]),b.needsLights&&b.numLightProbeGrids>0){let e=O,t=0;for(let n of P.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,e.intensity[t]=n.intensity,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution,j.probesIntensity.value=e.intensity}nv.upload(V,Sn(b),j,lt)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(nv.upload(V,Sn(b),j,lt),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&k.setValue(V,`center`,i.center),k.setValue(V,`modelViewMatrix`,i.modelViewMatrix),k.setValue(V,`normalMatrix`,i.normalMatrix),k.setValue(V,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];rn.update(n,w),rn.bind(n,w)}}return w}(e,t,n,r,i);H.setMaterial(r,o);let l=n.index,u=1;if(r.wireframe===!0){if((l=ft.getWireframeAttribute(n))===void 0)return;u=2}let d=n.drawRange,f=n.attributes.position,p=d.start*u,m=(d.start+d.count)*u;a!==null&&(p=Math.max(p,a.start*u),m=Math.min(m,(a.start+a.count)*u)),l===null?f!=null&&(p=Math.max(p,0),m=Math.min(m,f.count)):(p=Math.max(p,0),m=Math.min(m,l.count));let h=m-p;if(h<0||h===1/0)return;nn.setup(i,r,c,n,l);let g,v=Et;if(l!==null&&(g=dt.get(l),(v=en).setIndex(g)),i.isMesh)r.wireframe===!0?(H.setLineWidth(r.wireframeLinewidth*rt()),v.setMode(V.LINES)):v.setMode(V.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),H.setLineWidth(e*rt()),i.isLineSegments?v.setMode(V.LINES):i.isLineLoop?v.setMode(V.LINE_LOOP):v.setMode(V.LINE_STRIP)}else i.isPoints?v.setMode(V.POINTS):i.isSprite&&v.setMode(V.TRIANGLES);if(i.isBatchedMesh){if(at.get(`WEBGL_multi_draw`))v.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=l?dt.get(l).bytesPerElement:1,o=U.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(V,`_gl_DrawID`,r),v.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)v.renderInstances(p,h,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);v.renderInstances(p,h,t)}else v.render(p,h)},this.compile=function(e,t,n=null){n===null&&(n=e),L!==null&&L.renderStart(e,t,n),P=xt.get(n),P.init(t),te.push(P),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(P.pushLight(e),e.castShadow&&P.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(P.pushLight(e),e.castShadow&&P.pushShadow(e))}),P.setupLights(),L!==null&&L.updateLights(P.state.lightsArray),Te=this.localClippingEnabled,(we=St.init(this.clippingPlanes,Te))===!0&&St.setGlobalState(this.clippingPlanes,t),L!==null&&Ct.render(P.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];ln(o,n,t,e),r.add(o)}else ln(i,n,t,e),r.add(i)}}),P=te.pop(),L!==null&&L.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=U.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}at.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let un=null;function dn(){pn.stop()}function fn(){pn.start()}let pn=new ug;function mn(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)P.pushLight(e),e.castShadow&&P.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?Ce:Se;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&B.setFromMatrixPosition(e.matrixWorld).applyMatrix4(Ee);let i=pt.update(e),a=e.material;a.visible&&N.push(e,i,a,n,B.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?Ce:Se;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=pt.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),B.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),B.copy(e.boundingSphere.center)),B.applyMatrix4(e.matrixWorld).applyMatrix4(Ee)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&N.push(e,i,c,n,B.z,s,t)}}else a.visible&&N.push(e,i,a,n,B.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)mn(i[e],t,n,r)}function hn(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;P.setupLightsView(n),we===!0&&St.setGlobalState(I.clippingPlanes,n),r&&H.viewport(ue.copy(r)),i.length>0&&vn(i,t,n),a.length>0&&vn(a,t,n),o.length>0&&vn(o,t,n),H.buffers.depth.setTest(!0),H.buffers.depth.setMask(!0),H.buffers.color.setMask(!0),H.setPolygonOffset(!1)}function _n(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(P.state.transmissionRenderTarget[r.id]===void 0){let e=at.has(`EXT_color_buffer_half_float`)||at.has(`EXT_color_buffer_float`);P.state.transmissionRenderTarget[r.id]=new nr(1,1,{generateMipmaps:!0,type:e?_:u,minFilter:l,samples:Math.max(4,ot.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:gn.workingColorSpace})}let a=P.state.transmissionRenderTarget[r.id],o=r.viewport||ue;a.setSize(o.z*I.transmissionResolutionScale,o.w*I.transmissionResolutionScale);let s=I.getRenderTarget(),c=I.getActiveCubeFace(),d=I.getActiveMipmapLevel();I.setRenderTarget(a),I.getClearColor(pe),(me=I.getClearAlpha())<1&&I.setClearColor(0xffffff,.5),I.clear(),nt&&wt.render(n);let f=I.toneMapping;I.toneMapping=0;let p=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),P.setupLightsView(r),we===!0&&St.setGlobalState(I.clippingPlanes,r),vn(e,n,r),lt.updateMultisampleRenderTarget(a),lt.updateRenderTargetMipmap(a),at.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,yn(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(lt.updateMultisampleRenderTarget(a),lt.updateRenderTargetMipmap(a))}I.setRenderTarget(s,c,d),I.setClearColor(pe,me),p!==void 0&&(r.viewport=p),I.toneMapping=f}function vn(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&yn(o,t,n,s,l,c)}}function yn(e,t,n,r,i,a){L!==null&&i.isNodeMaterial&&L.setObject(e,i),e.onBeforeRender(I,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(I,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,I.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,I.renderBufferDirect(n,t,r,i,e,a),i.side=2):I.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(I,t,n,r,i,a)}function bn(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function xn(e,t,n){t.isScene!==!0&&(t=tt);let r=U.get(e),i=P.state.lights,a=P.state.shadowsArray,o=i.state.version,s=gt.getParameters(e,i.state,a,t,n,P.state.lightProbeGridArray),c=gt.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=ut.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,K),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return Cn(e,s),d}else s.uniforms=gt.getUniforms(e),L!==null&&e.isNodeMaterial&&L.build(e,n,s),e.onBeforeCompile(s,I),d=gt.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=St.uniform),Cn(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=bn(P.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function Sn(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=nv.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function Cn(e,t){let n=U.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function wn(e){let t=U.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=ot.textureFormatReadable(e.format),t.__typeReadable=ot.textureTypeReadable(e.type)),t}pn.setAnimationLoop(function(e){un&&un(e)}),typeof self<`u`&&pn.setContext(self),this.setAnimationLoop=function(e){un=e,on.setAnimationLoop(e),e===null?pn.stop():pn.start()},on.addEventListener(`sessionstart`,dn),on.addEventListener(`sessionend`,fn),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){yt(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(ne===!0)return;L!==null&&L.renderStart(e,t);let n=on.enabled===!0&&on.isPresenting===!0,r=F!==null&&(ce===null||n)&&F.begin(I,ce);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),on.enabled===!0&&on.isPresenting===!0&&(F===null||F.isCompositing()===!1)&&(on.cameraAutoUpdate===!0&&on.updateCamera(t),t=on.getCamera()),e.isScene===!0&&e.onBeforeRender(I,e,t,ce),P=xt.get(e,te.length),P.init(t),P.state.textureUnits=lt.getTextureUnits(),te.push(P),Ee.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?Ce.setFromArrayCamera(t):Se.setFromProjectionMatrix(Ee,mt,t.reversedDepth),Te=this.localClippingEnabled,we=St.init(this.clippingPlanes,Te),N=bt.get(e,ee.length),N.init(),ee.push(N),this.info.render.frame++,on.enabled===!0&&on.isPresenting===!0){let e=I.xr.getDepthSensingMesh();e!==null&&mn(e,t,-1/0,I.sortObjects)}mn(e,t,0,I.sortObjects),N.finish(),L!==null&&L.updateLights(P.state.lightsArray),I.sortObjects===!0&&N.sort(ve,z),(nt=on.enabled===!1||on.isPresenting===!1||on.hasDepthSensing()===!1)&&wt.addToRenderList(N,e),this.info.autoReset===!0&&this.info.reset(),we===!0&&St.beginShadows();let i=P.state.shadowsArray;if(Ct.render(i,e,t),we===!0&&St.endShadows(),(r&&F.hasRenderPass())===!1){let n=N.opaque,r=N.transmissive;if(P.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)_n(n,r,e,i[t]);nt&&wt.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];hn(N,e,n,n.viewport)}}else r.length>0&&_n(n,r,e,t),nt&&wt.render(e),hn(N,e,t)}ce!==null&&se===0&&(lt.updateMultisampleRenderTarget(ce),lt.updateRenderTargetMipmap(ce)),r&&F.end(I),e.isScene===!0&&e.onAfterRender(I,e,t),nn.resetDefaultState(),R=-1,le=null,te.pop(),te.length>0?(P=te[te.length-1],lt.setTextureUnits(P.state.textureUnits),we===!0&&St.setGlobalState(I.clippingPlanes,P.state.camera)):P=null,ee.pop(),N=ee.length>0?ee[ee.length-1]:null,L!==null&&L.renderEnd()},this.getActiveCubeFace=function(){return oe},this.getActiveMipmapLevel=function(){return se},this.getRenderTarget=function(){return ce},this.setRenderTargetTextures=function(e,t,n){let r=U.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),U.get(e.texture).__webglTexture=t,U.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=U.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){ce=e,oe=t,se=n;let r=null,i=!1,a=!1;if(e){let o=U.get(e);if(o.__useDefaultFramebuffer!==void 0){H.bindFramebuffer(V.FRAMEBUFFER,o.__webglFramebuffer),ue.copy(e.viewport),de.copy(e.scissor),fe=e.scissorTest,H.viewport(ue),H.scissor(de),H.setScissorTest(fe),R=-1;return}if(o.__webglFramebuffer===void 0)lt.setupRenderTarget(e);else if(o.__hasExternalTextures)lt.rebindTextures(e,U.get(e.texture).__webglTexture,U.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&U.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);lt.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=U.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&lt.useMultisampledRTT(e)===!1?U.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,ue.copy(e.viewport),de.copy(e.scissor),fe=e.scissorTest}else ue.copy(ye).multiplyScalar(_e).round(),de.copy(be).multiplyScalar(_e).round(),fe=xe;if(n!==0&&(r=re),H.bindFramebuffer(V.FRAMEBUFFER,r)&&H.drawBuffers(e,r),H.viewport(ue),H.scissor(de),H.setScissorTest(fe),i){let r=U.get(e.texture);V.framebufferTexture2D(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a)for(let r=0;r<e.textures.length;r++){let i=U.get(e.textures[r]);V.framebufferTextureLayer(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0+r,i.__webglTexture,n,t)}else if(e!==null&&n!==0){let t=U.get(e.texture);V.framebufferTexture2D(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,t.__webglTexture,n)}R=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){yt(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=U.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){let o=H.getBoundFramebuffer(V.READ_FRAMEBUFFER);H.bindFramebuffer(V.READ_FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&V.readBuffer(V.COLOR_ATTACHMENT0+s);let u=wn(o);if(u.__formatReadable===!1){yt(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){yt(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&V.readPixels(t,n,r,i,tn.convert(c),tn.convert(l),a)}finally{H.bindFramebuffer(V.READ_FRAMEBUFFER,o)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=U.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){let o=H.getBoundFramebuffer(V.READ_FRAMEBUFFER);H.bindFramebuffer(V.READ_FRAMEBUFFER,c);let l=e.textures[s],u=l.format,d=l.type;e.textures.length>1&&V.readBuffer(V.COLOR_ATTACHMENT0+s);let f=wn(l);if(f.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(f.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let p=V.createBuffer();V.bindBuffer(V.PIXEL_PACK_BUFFER,p),V.bufferData(V.PIXEL_PACK_BUFFER,a.byteLength,V.STREAM_READ),V.readPixels(t,n,r,i,tn.convert(u),tn.convert(d),0),V.bindBuffer(V.PIXEL_PACK_BUFFER,null),H.bindFramebuffer(V.READ_FRAMEBUFFER,o);let m=V.fenceSync(V.SYNC_GPU_COMMANDS_COMPLETE,0);return V.flush(),await function(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}(V,m,4),V.bindBuffer(V.PIXEL_PACK_BUFFER,p),V.getBufferSubData(V.PIXEL_PACK_BUFFER,0,a),V.bindBuffer(V.PIXEL_PACK_BUFFER,null),V.deleteBuffer(p),V.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;lt.setTexture2D(e,0),H.activeTexture(V.TEXTURE0),V.copyTexSubImage2D(V.TEXTURE_2D,n,0,0,o,s,i,a),H.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(e.width*t),s=Math.floor(e.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=tn.convert(t.format),_=tn.convert(t.type),v;t.isData3DTexture?(lt.setTexture3D(t,0),v=V.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(lt.setTexture2DArray(t,0),v=V.TEXTURE_2D_ARRAY):(lt.setTexture2D(t,0),v=V.TEXTURE_2D),H.activeTexture(V.TEXTURE0),H.pixelStorei(V.UNPACK_FLIP_Y_WEBGL,t.flipY),H.pixelStorei(V.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),H.pixelStorei(V.UNPACK_ALIGNMENT,t.unpackAlignment);let y=H.getParameter(V.UNPACK_ROW_LENGTH),b=H.getParameter(V.UNPACK_IMAGE_HEIGHT),x=H.getParameter(V.UNPACK_SKIP_PIXELS),S=H.getParameter(V.UNPACK_SKIP_ROWS),C=H.getParameter(V.UNPACK_SKIP_IMAGES);H.pixelStorei(V.UNPACK_ROW_LENGTH,h.width),H.pixelStorei(V.UNPACK_IMAGE_HEIGHT,h.height),H.pixelStorei(V.UNPACK_SKIP_PIXELS,l),H.pixelStorei(V.UNPACK_SKIP_ROWS,u),H.pixelStorei(V.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=U.get(e),r=U.get(t),h=U.get(n.__renderTarget),g=U.get(r.__renderTarget);H.bindFramebuffer(V.READ_FRAMEBUFFER,h.__webglFramebuffer),H.bindFramebuffer(V.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(V.framebufferTextureLayer(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,U.get(e).__webglTexture,i,d+n),V.framebufferTextureLayer(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,U.get(t).__webglTexture,a,m+n)),V.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,V.DEPTH_BUFFER_BIT,V.NEAREST);H.bindFramebuffer(V.READ_FRAMEBUFFER,null),H.bindFramebuffer(V.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||U.has(e)){let n=U.get(e),r=U.get(t);H.bindFramebuffer(V.READ_FRAMEBUFFER,ie),H.bindFramebuffer(V.DRAW_FRAMEBUFFER,ae);for(let e=0;e<c;e++)w?V.framebufferTextureLayer(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):V.framebufferTexture2D(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,n.__webglTexture,i),T?V.framebufferTextureLayer(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):V.framebufferTexture2D(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,r.__webglTexture,a),i===0?T?V.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):V.copyTexSubImage2D(v,a,f,p,l,u,o,s):V.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,V.COLOR_BUFFER_BIT,V.NEAREST);H.bindFramebuffer(V.READ_FRAMEBUFFER,null),H.bindFramebuffer(V.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?V.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?V.compressedTexSubImage3D(v,a,f,p,m,h.width,h.height,c,g,h.data):V.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?V.texSubImage2D(V.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?V.compressedTexSubImage2D(V.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):V.texSubImage2D(V.TEXTURE_2D,a,f,p,o,s,g,_,h);H.pixelStorei(V.UNPACK_ROW_LENGTH,y),H.pixelStorei(V.UNPACK_IMAGE_HEIGHT,b),H.pixelStorei(V.UNPACK_SKIP_PIXELS,x),H.pixelStorei(V.UNPACK_SKIP_ROWS,S),H.pixelStorei(V.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&V.generateMipmap(v),H.unbindTexture()},this.initRenderTarget=function(e){U.get(e).__webglFramebuffer===void 0&&lt.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?lt.setTextureCube(e,0):e.isData3DTexture?lt.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?lt.setTexture2DArray(e,0):lt.setTexture2D(e,0),H.unbindTexture()},this.resetState=function(){oe=0,se=0,ce=null,H.reset(),nn.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return mt}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=gn._getDrawingBufferColorSpace(e),t.unpackColorSpace=gn._getUnpackColorSpace()}},s2={stencilWrite:!0,stencilRef:1,stencilZPass:7681},c2={stencilWrite:!0,stencilRef:0,stencilZPass:7681},l2={transparent:!0,depthWrite:!1,blending:5,blendSrc:204,blendDst:201,blendSrcAlpha:200,blendDstAlpha:201},u2=class extends mo{constructor(e=new uc,t=new q,n=new mr,r=new q(1,1,1)){super();let i=[],a=[],o=[],s=new q,c=new fn().getNormalMatrix(e.matrixWorld),l=new J;l.makeRotationFromEuler(n),l.setPosition(t);let u=new J;u.copy(l).invert(),function(){let t=[],n=new q,c=new q,u=e.geometry,p=u.attributes.position,m=u.attributes.normal;if(u.index!==null){let e=u.index;for(let r=0;r<e.count;r++)n.fromBufferAttribute(p,e.getX(r)),m?(c.fromBufferAttribute(m,e.getX(r)),d(t,n,c)):d(t,n)}else{if(p===void 0)return;for(let e=0;e<p.count;e++)n.fromBufferAttribute(p,e),m?(c.fromBufferAttribute(m,e),d(t,n,c)):d(t,n)}t=f(t,s.set(1,0,0)),t=f(t,s.set(-1,0,0)),t=f(t,s.set(0,1,0)),t=f(t,s.set(0,-1,0)),t=f(t,s.set(0,0,1)),t=f(t,s.set(0,0,-1));for(let e=0;e<t.length;e++){let n=t[e];o.push(.5+n.position.x/r.x,.5+n.position.y/r.y),n.position.applyMatrix4(l),i.push(n.position.x,n.position.y,n.position.z),n.normal!==null&&a.push(n.normal.x,n.normal.y,n.normal.z)}}(),this.setAttribute(`position`,new Ea(i,3)),this.setAttribute(`uv`,new Ea(o,2)),a.length>0&&this.setAttribute(`normal`,new Ea(a,3));function d(t,n,r=null){n.applyMatrix4(e.matrixWorld),n.applyMatrix4(u),r?(r.applyNormalMatrix(c),t.push(new d2(n.clone(),r.clone()))):t.push(new d2(n.clone()))}function f(e,t){let n=[],i=.5*Math.abs(r.dot(t));for(let r=0;r<e.length;r+=3){let a,o,s,c,l=e[r+0].position.dot(t)-i,u=e[r+1].position.dot(t)-i,d=e[r+2].position.dot(t)-i,f=l>0,m=u>0,h=d>0;switch(+!!f+ +!!m+ +!!h){case 0:n.push(e[r]),n.push(e[r+1]),n.push(e[r+2]);break;case 1:if(f&&(a=e[r+1],o=e[r+2],s=p(e[r],a,t,i),c=p(e[r],o,t,i)),m){a=e[r],o=e[r+2],s=p(e[r+1],a,t,i),c=p(e[r+1],o,t,i),n.push(s),n.push(o.clone()),n.push(a.clone()),n.push(o.clone()),n.push(s.clone()),n.push(c);break}h&&(a=e[r],o=e[r+1],s=p(e[r+2],a,t,i),c=p(e[r+2],o,t,i)),n.push(a.clone()),n.push(o.clone()),n.push(s),n.push(c),n.push(s.clone()),n.push(o.clone());break;case 2:f||(a=e[r].clone(),o=p(a,e[r+1],t,i),s=p(a,e[r+2],t,i),n.push(a),n.push(o),n.push(s)),m||(a=e[r+1].clone(),o=p(a,e[r+2],t,i),s=p(a,e[r],t,i),n.push(a),n.push(o),n.push(s)),h||(a=e[r+2].clone(),o=p(a,e[r],t,i),s=p(a,e[r+1],t,i),n.push(a),n.push(o),n.push(s))}}return n}function p(e,t,n,r){let i=e.position.dot(n)-r,a=i/(i-(t.position.dot(n)-r)),o=new q(e.position.x+a*(t.position.x-e.position.x),e.position.y+a*(t.position.y-e.position.y),e.position.z+a*(t.position.z-e.position.z)),s=null;return e.normal!==null&&t.normal!==null&&(s=new q(e.normal.x+a*(t.normal.x-e.normal.x),e.normal.y+a*(t.normal.y-e.normal.y),e.normal.z+a*(t.normal.z-e.normal.z))),new d2(o,s)}}},d2=class{constructor(e,t=null){this.position=e,this.normal=t}clone(){let e=this.position.clone(),t=this.normal===null?null:this.normal.clone();return new this.constructor(e,t)}},f2=new q(0,1,0),p2=new q(0,0,1),m2=G.smoothstep;function h2(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new mo;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=g2(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=g2(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function g2(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;let c=s.isInterleavedBufferAttribute?g:s.gpuType;if(i===-1&&(i=c),i!==c)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new Ca(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}new Int32Array(new Float64Array(1).buffer);function _2(e,t){if(t===0)return console.warn(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles.`),e;if(t===2||t===1){let n=e.getIndex();if(n===null){let t=[],r=e.getAttribute(`position`);if(r!==void 0){for(let e=0;e<r.count;e++)t.push(e);e.setIndex(t),n=e.getIndex()}else return console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible.`),e}let r=n.count-2,i=[];if(t===2)for(let e=1;e<=r;e++)i.push(n.getX(0)),i.push(n.getX(e)),i.push(n.getX(e+1));else for(let e=0;e<r;e++)e%2==0?(i.push(n.getX(e)),i.push(n.getX(e+1)),i.push(n.getX(e+2))):(i.push(n.getX(e+2)),i.push(n.getX(e+1)),i.push(n.getX(e)));return i.length/3!==r&&console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.`),e.setIndex(i),e.clearGroups(),e}return console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:`,t),e}function v2(e){let t=new Map,n=new Map,r=e.clone();return y2(e,r,function(e,r){t.set(r,e),n.set(e,r)}),r.traverse(function(e){if(!e.isSkinnedMesh)return;let r=t.get(e),i=r.skeleton.bones;e.skeleton=r.skeleton.clone(),e.bindMatrix.copy(r.bindMatrix),e.skeleton.bones=i.map(function(e){return n.get(e)}),e.bind(e.skeleton,e.bindMatrix)}),r}function y2(e,t,n){n(e,t);for(let r=0;r<e.children.length;r++)y2(e.children[r],t.children[r],n)}var b2=class extends dm{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(e){return new e4(e)}),this.register(function(e){return new t4(e)}),this.register(function(e){return new n4(e)}),this.register(function(e){return new d4(e)}),this.register(function(e){return new f4(e)}),this.register(function(e){return new p4(e)}),this.register(function(e){return new i4(e)}),this.register(function(e){return new a4(e)}),this.register(function(e){return new o4(e)}),this.register(function(e){return new s4(e)}),this.register(function(e){return new E2(e)}),this.register(function(e){return new c4(e)}),this.register(function(e){return new r4(e)}),this.register(function(e){return new u4(e)}),this.register(function(e){return new l4(e)}),this.register(function(e){return new w2(e)}),this.register(function(e){return new m4(e,C2.EXT_MESHOPT_COMPRESSION)}),this.register(function(e){return new m4(e,C2.KHR_MESHOPT_COMPRESSION)}),this.register(function(e){return new h4(e)})}load(e,t,n,r){let i=this,a;if(this.resourcePath!==``)a=this.resourcePath;else if(this.path!==``){let t=fh.extractUrlBase(e);a=fh.resolveURL(t,this.path)}else a=fh.extractUrlBase(e);this.manager.itemStart(e);let o=function(t){r?r(t):console.error(t),i.manager.itemError(e),i.manager.itemEnd(e)},s=new mm(this.manager);s.setPriority(this.priority),s.setCache(this.cache),s.setPath(this.path),s.setResponseType(`arraybuffer`),s.setRequestHeader(this.requestHeader),s.setWithCredentials(this.withCredentials),s.load(e,function(n){try{i.parse(n,a,function(n){t(n),i.manager.itemEnd(e)},o)}catch(e){o(e)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,r){let i,a={},o={},s=new TextDecoder;if(typeof e==`string`)i=JSON.parse(e);else if(e instanceof ArrayBuffer){if(s.decode(new Uint8Array(e,0,4))===g4){try{a[C2.KHR_BINARY_GLTF]=new y4(e)}catch(e){r&&r(e);return}i=JSON.parse(a[C2.KHR_BINARY_GLTF].content)}else i=JSON.parse(s.decode(e))}else i=e;if(i.asset===void 0||i.asset.version[0]<2){r&&r(Error(`THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported.`));return}let c=new g3(i,{path:t||this.resourcePath||``,crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let e=0;e<this.pluginCallbacks.length;e++){let t=this.pluginCallbacks[e](c);t.name||console.error(`THREE.GLTFLoader: Invalid plugin found: missing name`),o[t.name]=t,a[t.name]=!0}if(i.extensionsUsed)for(let e=0;e<i.extensionsUsed.length;++e){let t=i.extensionsUsed[e],n=i.extensionsRequired||[];switch(t){case C2.KHR_MATERIALS_UNLIT:a[t]=new T2;break;case C2.KHR_DRACO_MESH_COMPRESSION:a[t]=new b4(i,this.dracoLoader);break;case C2.KHR_TEXTURE_TRANSFORM:a[t]=new x4;break;case C2.KHR_MESH_QUANTIZATION:a[t]=new S4;break;default:n.indexOf(t)>=0&&o[t]===void 0&&console.warn(`THREE.GLTFLoader: Unknown extension "`+t+`".`)}}c.setExtensions(a),c.setPlugins(o),c.parse(n,r)}parseAsync(e,t){let n=this;return new Promise(function(r,i){n.parse(e,t,r,i)})}};function x2(){let e={};return{get:function(t){return e[t]},add:function(t,n){e[t]=n},remove:function(t){delete e[t]},removeAll:function(){e={}}}}function S2(e,t,n){let r=e.json.materials[t];return r.extensions&&r.extensions[n]?r.extensions[n]:null}var C2={KHR_BINARY_GLTF:`KHR_binary_glTF`,KHR_DRACO_MESH_COMPRESSION:`KHR_draco_mesh_compression`,KHR_LIGHTS_PUNCTUAL:`KHR_lights_punctual`,KHR_MATERIALS_CLEARCOAT:`KHR_materials_clearcoat`,KHR_MATERIALS_DIFFUSE_ROUGHNESS:`KHR_materials_diffuse_roughness`,KHR_MATERIALS_DISPERSION:`KHR_materials_dispersion`,KHR_MATERIALS_IOR:`KHR_materials_ior`,KHR_MATERIALS_SHEEN:`KHR_materials_sheen`,KHR_MATERIALS_SPECULAR:`KHR_materials_specular`,KHR_MATERIALS_TRANSMISSION:`KHR_materials_transmission`,KHR_MATERIALS_IRIDESCENCE:`KHR_materials_iridescence`,KHR_MATERIALS_ANISOTROPY:`KHR_materials_anisotropy`,KHR_MATERIALS_UNLIT:`KHR_materials_unlit`,KHR_MATERIALS_VOLUME:`KHR_materials_volume`,KHR_TEXTURE_BASISU:`KHR_texture_basisu`,KHR_TEXTURE_TRANSFORM:`KHR_texture_transform`,KHR_MESH_QUANTIZATION:`KHR_mesh_quantization`,KHR_MATERIALS_EMISSIVE_STRENGTH:`KHR_materials_emissive_strength`,EXT_MATERIALS_BUMP:`EXT_materials_bump`,EXT_TEXTURE_WEBP:`EXT_texture_webp`,EXT_TEXTURE_AVIF:`EXT_texture_avif`,EXT_MESHOPT_COMPRESSION:`EXT_meshopt_compression`,KHR_MESHOPT_COMPRESSION:`KHR_meshopt_compression`,EXT_MESH_GPU_INSTANCING:`EXT_mesh_gpu_instancing`},w2=class{constructor(e){this.parser=e,this.name=C2.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,r=t.length;n<r;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n=`light:`+e,r=t.cache.get(n);if(r)return r;let i=t.json,a=((i.extensions&&i.extensions[this.name]||{}).lights||[])[e],o,s=new Y(0xffffff);a.color!==void 0&&s.setRGB(a.color[0],a.color[1],a.color[2],U);let c=a.range===void 0?0:a.range;switch(a.type){case`directional`:(o=new dh(s)).target.position.set(0,0,-1),o.add(o.target);break;case`point`:o=new ch(s),o.distance=c;break;case`spot`:o=new oh(s),o.distance=c,a.spot=a.spot||{},a.spot.innerConeAngle=a.spot.innerConeAngle===void 0?0:a.spot.innerConeAngle,a.spot.outerConeAngle=a.spot.outerConeAngle===void 0?Math.PI/4:a.spot.outerConeAngle,o.angle=a.spot.outerConeAngle,o.penumbra=1-a.spot.innerConeAngle/a.spot.outerConeAngle,o.target.position.set(0,0,-1),o.add(o.target);break;default:throw Error(`THREE.GLTFLoader: Unexpected light type: `+a.type)}return o.position.set(0,0,0),u3(o,a),a.intensity!==void 0&&(o.intensity=a.intensity),o.name=t.createUniqueName(a.name||`light_`+e),r=Promise.resolve(o),t.cache.add(n,r),r}getDependency(e,t){if(e===`light`)return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],i=(r.extensions&&r.extensions[this.name]||{}).light;return i===void 0?null:this._loadLight(i).then(function(e){return n._getNodeRef(t.cache,i,e)})}},T2=class{constructor(){this.name=C2.KHR_MATERIALS_UNLIT}getMaterialType(){return ys}extendParams(e,t,n){let r=[];e.color=new Y(1,1,1),e.opacity=1;let i=t.pbrMetallicRoughness;if(i){if(Array.isArray(i.baseColorFactor)){let t=i.baseColorFactor;e.color.setRGB(t[0],t[1],t[2],U),e.opacity=t[3]}i.baseColorTexture!==void 0&&r.push(n.assignTexture(e,`map`,i.baseColorTexture,ct))}return Promise.all(r)}},E2=class{constructor(e){this.parser=e,this.name=C2.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=S2(this.parser,e,this.name);return n===null||n.emissiveStrength!==void 0&&(t.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},e4=class{constructor(e){this.parser=e,this.name=C2.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return S2(this.parser,e,this.name)===null?null:cp}extendMaterialParams(e,t){let n=S2(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];if(n.clearcoatFactor!==void 0&&(t.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&r.push(this.parser.assignTexture(t,`clearcoatMap`,n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,`clearcoatRoughnessMap`,n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(r.push(this.parser.assignTexture(t,`clearcoatNormalMap`,n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let e=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new K(e,e)}return Promise.all(r)}},t4=class{constructor(e){this.parser=e,this.name=C2.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return S2(this.parser,e,this.name)===null?null:cp}extendMaterialParams(e,t){let n=S2(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return t.diffuseRoughness=n.diffuseRoughnessFactor===void 0?0:n.diffuseRoughnessFactor,n.diffuseRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,`diffuseRoughnessMap`,n.diffuseRoughnessTexture)),Promise.all(r)}},n4=class{constructor(e){this.parser=e,this.name=C2.KHR_MATERIALS_DISPERSION}getMaterialType(e){return S2(this.parser,e,this.name)===null?null:cp}extendMaterialParams(e,t){let n=S2(this.parser,e,this.name);return n===null||(t.dispersion=n.dispersion===void 0?0:n.dispersion),Promise.resolve()}},r4=class{constructor(e){this.parser=e,this.name=C2.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return S2(this.parser,e,this.name)===null?null:cp}extendMaterialParams(e,t){let n=S2(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return n.iridescenceFactor!==void 0&&(t.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&r.push(this.parser.assignTexture(t,`iridescenceMap`,n.iridescenceTexture)),n.iridescenceIor!==void 0&&(t.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&r.push(this.parser.assignTexture(t,`iridescenceThicknessMap`,n.iridescenceThicknessTexture)),Promise.all(r)}},i4=class{constructor(e){this.parser=e,this.name=C2.KHR_MATERIALS_SHEEN}getMaterialType(e){return S2(this.parser,e,this.name)===null?null:cp}extendMaterialParams(e,t){let n=S2(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];if(t.sheenColor=new Y(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let e=n.sheenColorFactor;t.sheenColor.setRGB(e[0],e[1],e[2],U)}return n.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&r.push(this.parser.assignTexture(t,`sheenColorMap`,n.sheenColorTexture,ct)),n.sheenRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,`sheenRoughnessMap`,n.sheenRoughnessTexture)),Promise.all(r)}},a4=class{constructor(e){this.parser=e,this.name=C2.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return S2(this.parser,e,this.name)===null?null:cp}extendMaterialParams(e,t){let n=S2(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return n.transmissionFactor!==void 0&&(t.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&r.push(this.parser.assignTexture(t,`transmissionMap`,n.transmissionTexture)),Promise.all(r)}},o4=class{constructor(e){this.parser=e,this.name=C2.KHR_MATERIALS_VOLUME}getMaterialType(e){return S2(this.parser,e,this.name)===null?null:cp}extendMaterialParams(e,t){let n=S2(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];t.thickness=n.thicknessFactor===void 0?0:n.thicknessFactor,n.thicknessTexture!==void 0&&r.push(this.parser.assignTexture(t,`thicknessMap`,n.thicknessTexture)),t.attenuationDistance=n.attenuationDistance||1/0;let i=n.attenuationColor||[1,1,1];return t.attenuationColor=new Y().setRGB(i[0],i[1],i[2],U),Promise.all(r)}},s4=class{constructor(e){this.parser=e,this.name=C2.KHR_MATERIALS_IOR}getMaterialType(e){return S2(this.parser,e,this.name)===null?null:cp}extendMaterialParams(e,t){let n=S2(this.parser,e,this.name);return n===null||(t.ior=n.ior===void 0?1.5:n.ior,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},c4=class{constructor(e){this.parser=e,this.name=C2.KHR_MATERIALS_SPECULAR}getMaterialType(e){return S2(this.parser,e,this.name)===null?null:cp}extendMaterialParams(e,t){let n=S2(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];t.specularIntensity=n.specularFactor===void 0?1:n.specularFactor,n.specularTexture!==void 0&&r.push(this.parser.assignTexture(t,`specularIntensityMap`,n.specularTexture));let i=n.specularColorFactor||[1,1,1];return t.specularColor=new Y().setRGB(i[0],i[1],i[2],U),n.specularColorTexture!==void 0&&r.push(this.parser.assignTexture(t,`specularColorMap`,n.specularColorTexture,ct)),Promise.all(r)}},l4=class{constructor(e){this.parser=e,this.name=C2.EXT_MATERIALS_BUMP}getMaterialType(e){return S2(this.parser,e,this.name)===null?null:cp}extendMaterialParams(e,t){let n=S2(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return t.bumpScale=n.bumpFactor===void 0?1:n.bumpFactor,n.bumpTexture!==void 0&&r.push(this.parser.assignTexture(t,`bumpMap`,n.bumpTexture)),Promise.all(r)}},u4=class{constructor(e){this.parser=e,this.name=C2.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return S2(this.parser,e,this.name)===null?null:cp}extendMaterialParams(e,t){let n=S2(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return n.anisotropyStrength!==void 0&&(t.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(t.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&r.push(this.parser.assignTexture(t,`anisotropyMap`,n.anisotropyTexture)),Promise.all(r)}},d4=class{constructor(e){this.parser=e,this.name=C2.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,r=n.textures[e];if(!r.extensions||!r.extensions[this.name])return null;let i=r.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw Error(`THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures`);return null}return t.loadTextureImage(e,i.source,a)}},f4=class{constructor(e){this.parser=e,this.name=C2.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,r=n.json,i=r.textures[e];if(!i.extensions||!i.extensions[t])return null;let a=i.extensions[t],o=r.images[a.source],s=n.textureLoader;if(o.uri){let e=n.options.manager.getHandler(o.uri);e!==null&&(s=e)}return n.loadTextureImage(e,a.source,s)}},p4=class{constructor(e){this.parser=e,this.name=C2.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,r=n.json,i=r.textures[e];if(!i.extensions||!i.extensions[t])return null;let a=i.extensions[t],o=r.images[a.source],s=n.textureLoader;if(o.uri){let e=n.options.manager.getHandler(o.uri);e!==null&&(s=e)}return n.loadTextureImage(e,a.source,s)}},m4=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let e=n.extensions[this.name],r=this.parser.getDependency(`buffer`,e.buffer),i=this.parser.options.meshoptDecoder;if(!i||!i.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw Error(`THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files`);return null}return r.then(function(t){let n=e.byteOffset||0,r=e.byteLength||0,a=e.count,o=e.byteStride,s=new Uint8Array(t,n,r);return i.decodeGltfBufferAsync?i.decodeGltfBufferAsync(a,o,s,e.mode,e.filter).then(function(e){return e.buffer}):i.ready.then(function(){let t=new ArrayBuffer(a*o);return i.decodeGltfBuffer(new Uint8Array(t),a,o,s,e.mode,e.filter),t})})}return null}},h4=class{constructor(e){this.name=C2.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let r=t.meshes[n.mesh];for(let e of r.primitives)if(e.mode!==E4.TRIANGLES&&e.mode!==E4.TRIANGLE_STRIP&&e.mode!==E4.TRIANGLE_FAN&&e.mode!==void 0)return null;let i=n.extensions[this.name].attributes,a=[],o={};for(let e in i)a.push(this.parser.getDependency(`accessor`,i[e]).then(t=>(o[e]=t,o[e])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(e=>{let t=e.pop(),n=t.isGroup?t.children:[t],r=e[0].count,i=[];for(let e of n){let t=new J,n=new q,a=new ln,s=new q(1,1,1),c=new cl(e.geometry,e.material,r);for(let e=0;e<r;e++)o.TRANSLATION&&n.fromBufferAttribute(o.TRANSLATION,e),o.ROTATION&&a.fromBufferAttribute(o.ROTATION,e),o.SCALE&&s.fromBufferAttribute(o.SCALE,e),c.setMatrixAt(e,t.compose(n,a,s));let l=null;for(let e in o)if(e===`_COLOR_0`){let t=o[e];c.instanceColor=new el(t.array,t.itemSize,t.normalized)}else if(e!==`TRANSLATION`&&e!==`ROTATION`&&e!==`SCALE`){if(l===null){let e=c.geometry;l=new mo,l.name=e.name;for(let t in e.attributes)l.setAttribute(t,e.attributes[t]);for(let t in e.morphAttributes)l.morphAttributes[t]=e.morphAttributes[t];e.index!==null&&l.setIndex(e.index),l.morphTargetsRelative=e.morphTargetsRelative;for(let t of e.groups)l.addGroup(t.start,t.count,t.materialIndex);e.boundingBox!==null&&(l.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(l.boundingSphere=e.boundingSphere.clone()),l.drawRange.start=e.drawRange.start,l.drawRange.count=e.drawRange.count,l.userData=Object.assign({},e.userData),c.geometry=l}let t=o[e];l.setAttribute(e,new el(t.array,t.itemSize,t.normalized))}oi.prototype.copy.call(c,e),this.parser.assignFinalMaterial(c),i.push(c)}return t.isGroup?(t.clear(),t.add(...i),t):i[0]}))}},g4=`glTF`,_4=12,v4={JSON:0x4e4f534a,BIN:5130562},y4=class{constructor(e){this.name=C2.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,_4),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==g4)throw Error(`THREE.GLTFLoader: Unsupported glTF-Binary header.`);if(this.header.version<2)throw Error(`THREE.GLTFLoader: Legacy binary file detected.`);let r=this.header.length-_4,i=new DataView(e,_4),a=0;for(;a<r;){let t=i.getUint32(a,!0);a+=4;let r=i.getUint32(a,!0);if(a+=4,r===v4.JSON){let r=new Uint8Array(e,_4+a,t);this.content=n.decode(r)}else if(r===v4.BIN){let n=_4+a;this.body=e.slice(n,n+t)}a+=t}if(this.content===null)throw Error(`THREE.GLTFLoader: JSON content not found.`)}},b4=class{constructor(e,t){if(!t)throw Error(`THREE.GLTFLoader: No DRACOLoader instance provided.`);this.name=C2.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,r=this.dracoLoader,i=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},s={},c={};for(let e in a){let t=i3[e]||e.toLowerCase();o[t]=a[e]}for(let t in e.attributes){let r=i3[t]||t.toLowerCase();if(a[t]!==void 0){let i=n.accessors[e.attributes[t]];c[r]=e3[i.componentType].name,s[r]=i.normalized===!0}}return t.getDependency(`bufferView`,i).then(function(e){return new Promise(function(t,n){r.decodeDracoFile(e,function(e){for(let t in e.attributes){let n=e.attributes[t],r=s[t];r!==void 0&&(n.normalized=r)}t(e)},o,c,U,n)})})}},x4=class{constructor(){this.name=C2.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let t=Math.cos(e.rotation),n=Math.sin(e.rotation);e.matrix.set(e.repeat.x*t,e.repeat.y*n,e.offset.x,-e.repeat.x*n,e.repeat.y*t,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},S4=class{constructor(){this.name=C2.KHR_MESH_QUANTIZATION}},C4=class extends hp{constructor(e,t,n,r){super(e,t,n,r)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r*3+r;for(let e=0;e!==r;e++)t[e]=n[i+e];return t}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=o*2,c=o*3,l=r-t,u=(n-t)/l,d=u*u,f=d*u,p=e*c,m=p-c,h=-2*f+3*d,g=f-d,_=1-h,v=g-d+u;for(let e=0;e!==o;e++){let t=a[m+e+o],n=a[m+e+s]*l,r=a[p+e+o],c=a[p+e]*l;i[e]=_*t+v*n+h*r+g*c}return i}},w4=new ln,T4=class extends C4{interpolate_(e,t,n,r){let i=super.interpolate_(e,t,n,r);return w4.fromArray(i).normalize().toArray(i),i}},E4={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},e3={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},t3={9728:i,9729:s,9984:a,9985:c,9986:o,9987:l},n3={33071:bu,33648:xu,10497:gi},r3={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},i3={POSITION:`position`,NORMAL:`normal`,TANGENT:`tangent`,TEXCOORD_0:`uv`,TEXCOORD_1:`uv1`,TEXCOORD_2:`uv2`,TEXCOORD_3:`uv3`,COLOR_0:`color`,WEIGHTS_0:`skinWeight`,JOINTS_0:`skinIndex`},a3={scale:`scale`,translation:`position`,rotation:`quaternion`,weights:`morphTargetInfluences`},o3={CUBICSPLINE:void 0,LINEAR:nt,STEP:tt},s3={OPAQUE:`OPAQUE`,MASK:`MASK`,BLEND:`BLEND`};function c3(e){return e.DefaultMaterial===void 0&&(e.DefaultMaterial=new sp({color:0xffffff,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:0})),e.DefaultMaterial}function l3(e,t,n){for(let r in n.extensions)e[r]===void 0&&(t.userData.gltfExtensions=t.userData.gltfExtensions||{},t.userData.gltfExtensions[r]=n.extensions[r])}function u3(e,t){t.extras!==void 0&&(typeof t.extras==`object`?Object.assign(e.userData,t.extras):console.warn(`THREE.GLTFLoader: Ignoring primitive type .extras, `+t.extras))}function d3(e,t){if(e.updateMorphTargets(),t.weights!==void 0)for(let n=0,r=t.weights.length;n<r;n++)e.morphTargetInfluences[n]=t.weights[n];if(t.extras&&Array.isArray(t.extras.targetNames)){let n=t.extras.targetNames;if(e.morphTargetInfluences.length===n.length){e.morphTargetDictionary={};for(let t=0,r=n.length;t<r;t++)e.morphTargetDictionary[n[t]]=t}else console.warn(`THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.`)}}function f3(e){let t,n=e.extensions&&e.extensions[C2.KHR_DRACO_MESH_COMPRESSION];if(t=n?`draco:`+n.bufferView+`:`+n.indices+`:`+p3(n.attributes):e.indices+`:`+p3(e.attributes)+`:`+e.mode,e.targets!==void 0)for(let n=0,r=e.targets.length;n<r;n++)t+=`:`+p3(e.targets[n]);return t}function p3(e){let t=``,n=Object.keys(e).sort();for(let r=0,i=n.length;r<i;r++)t+=n[r]+`:`+e[n[r]]+`;`;return t}function m3(e){switch(e){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw Error(`THREE.GLTFLoader: Unsupported normalized accessor component type.`)}}var h3=new J,g3=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new x2,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed=new Map;let n=!1,r=-1,i=!1,a=-1;if(typeof navigator<`u`&&navigator.userAgent!==void 0){let e=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(e)===!0;let t=e.match(/Version\/(\d+)/);r=n&&t?parseInt(t[1],10):-1,i=e.indexOf(`Firefox`)>-1,a=i?e.match(/Firefox\/([0-9]+)\./)[1]:-1}this.textureLoader=typeof createImageBitmap>`u`||n&&r<17||i&&a<98?new _m(this.options.manager):new hh(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new mm(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType(`arraybuffer`),(this.options.withCredentials||this.options.crossOrigin===`use-credentials`)&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,r=this.json,i=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(e){return e._markDefs&&e._markDefs()}),Promise.all(this._invokeAll(function(e){return e.beforeRoot&&e.beforeRoot()})).then(function(){return Promise.all([n.getDependencies(`scene`),n.getDependencies(`animation`),n.getDependencies(`camera`)])}).then(function(t){let a={scene:t[0][r.scene||0],scenes:t[0],animations:t[1],cameras:t[2],asset:r.asset,parser:n,userData:{}};return l3(i,a,r),u3(a,r),Promise.all(n._invokeAll(function(e){return e.afterRoot&&e.afterRoot(a)})).then(function(){for(let e of a.scenes)e.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let n=0,r=t.length;n<r;n++){let r=t[n].joints;for(let t=0,n=r.length;t<n;t++)e[r[t]].isBone=!0}for(let t=0,r=e.length;t<r;t++){let r=e[t];r.mesh!==void 0&&(this._addNodeRef(this.meshCache,r.mesh),r.skin!==void 0&&(n[r.mesh].isSkinnedMesh=!0)),r.camera!==void 0&&this._addNodeRef(this.cameraCache,r.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let r=n.clone(),i=(e,t)=>{let n=this.associations.get(e);n!=null&&this.associations.set(t,n);for(let[n,r]of e.children.entries())i(r,t.children[n])};return i(n,r),r.name+=`_instance_`+e.uses[t]++,r}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let r=e(t[n]);if(r)return r}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let r=0;r<t.length;r++){let i=e(t[r]);i&&n.push(i)}return n}getDependency(e,t){let n=e+`:`+t,r=this.cache.get(n);if(!r){switch(e){case`scene`:r=this.loadScene(t);break;case`node`:r=this._invokeOne(function(e){return e.loadNode&&e.loadNode(t)});break;case`mesh`:r=this._invokeOne(function(e){return e.loadMesh&&e.loadMesh(t)});break;case`accessor`:r=this.loadAccessor(t);break;case`bufferView`:r=this._invokeOne(function(e){return e.loadBufferView&&e.loadBufferView(t)});break;case`buffer`:r=this.loadBuffer(t);break;case`material`:r=this._invokeOne(function(e){return e.loadMaterial&&e.loadMaterial(t)});break;case`texture`:r=this._invokeOne(function(e){return e.loadTexture&&e.loadTexture(t)});break;case`skin`:r=this.loadSkin(t);break;case`animation`:r=this._invokeOne(function(e){return e.loadAnimation&&e.loadAnimation(t)});break;case`camera`:r=this.loadCamera(t);break;default:if(!(r=this._invokeOne(function(n){return n!=this&&n.getDependency&&n.getDependency(e,t)})))throw Error(`Unknown type: `+e)}this.cache.add(n,r)}return r}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,r=this.json[e+(e===`mesh`?`es`:`s`)]||[];t=Promise.all(r.map(function(t,r){return n.getDependency(e,r)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!==`arraybuffer`)throw Error(`THREE.GLTFLoader: `+t.type+` buffer type is not supported.`);if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[C2.KHR_BINARY_GLTF].body);let r=this.options;return new Promise(function(e,i){n.load(fh.resolveURL(t.uri,r.path),e,void 0,function(){i(Error(`THREE.GLTFLoader: Failed to load buffer "`+t.uri+`".`))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency(`buffer`,t.buffer).then(function(e){let n=t.byteLength||0,r=t.byteOffset||0;return e.slice(r,r+n)})}loadAccessor(e){let t=this,n=this.json,r=this.json.accessors[e];if(r.bufferView===void 0&&r.sparse===void 0){let e=r3[r.type],t=e3[r.componentType],n=r.normalized===!0,i=new t(r.count*e);return Promise.resolve(new Ca(i,e,n))}let i=[];return r.bufferView===void 0?i.push(null):i.push(this.getDependency(`bufferView`,r.bufferView)),r.sparse!==void 0&&(i.push(this.getDependency(`bufferView`,r.sparse.indices.bufferView)),i.push(this.getDependency(`bufferView`,r.sparse.values.bufferView))),Promise.all(i).then(function(e){let i=e[0],a=r3[r.type],o=e3[r.componentType],s=o.BYTES_PER_ELEMENT,c=s*a,l=r.byteOffset||0,u=r.bufferView===void 0?void 0:n.bufferViews[r.bufferView].byteStride,d=r.normalized===!0,f,p;if(u&&u!==c){let e=Math.floor(l/u),n=`InterleavedBuffer:`+r.bufferView+`:`+r.componentType+`:`+e+`:`+r.count,c=t.cache.get(n);c||(f=new o(i,e*u,r.count*u/s),c=new ho(f,u/s),t.cache.add(n,c)),p=new vo(c,a,l%u/s,d)}else f=i===null?new o(r.count*a):new o(i,l,r.count*a),p=new Ca(f,a,d);if(r.sparse!==void 0){let t=r3.SCALAR,n=e3[r.sparse.indices.componentType],s=r.sparse.indices.byteOffset||0,c=r.sparse.values.byteOffset||0,l=new n(e[1],s,r.sparse.count*t),u=new o(e[2],c,r.sparse.count*a);i!==null&&(p=new Ca(p.array.slice(),p.itemSize,p.normalized)),p.normalized=!1;for(let e=0,t=l.length;e<t;e++){let t=l[e];if(p.setX(t,u[e*a]),a>=2&&p.setY(t,u[e*a+1]),a>=3&&p.setZ(t,u[e*a+2]),a>=4&&p.setW(t,u[e*a+3]),a>=5)throw Error(`THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.`)}p.normalized=d}return p})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,i=t.images[r],a=this.textureLoader;if(i.uri){let e=n.manager.getHandler(i.uri);e!==null&&(a=e)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){let r=this,i=this.json,a=i.textures[e],o=i.images[t],s=(o.uri||o.bufferView)+`:`+a.sampler;if(this.textureCache[s])return this.textureCache[s];let c=this.loadImageSource(t,n).then(function(t){t.flipY=!1,t.name=a.name||o.name||``,t.name===``&&typeof o.uri==`string`&&o.uri.startsWith(`data:image/`)===!1&&(t.name=o.uri);let n=(i.samplers||{})[a.sampler]||{};return t.magFilter=t3[n.magFilter]||1006,t.minFilter=t3[n.minFilter]||1008,t.wrapS=n3[n.wrapS]||1e3,t.wrapT=n3[n.wrapT]||1e3,t.generateMipmaps=!t.isCompressedTexture&&t.minFilter!==1003&&t.minFilter!==1006,r.associations.set(t,{textures:e}),t}).catch(function(){return null});return this.textureCache[s]=c,c}loadImageSource(e,t){let n=this,r=this.json,i=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(e=>e.clone());let a=r.images[e],o=self.URL||self.webkitURL,s=a.uri||``,c=!1,l;if(t.isKTX2Loader===!0&&a.bufferView!==void 0)l=n.getDependency(`bufferView`,a.bufferView).then(function(e){return new Promise(function(n,r){t.parse(e,n,r)})});else{if(a.bufferView!==void 0)s=n.getDependency(`bufferView`,a.bufferView).then(function(e){c=!0;let t=new Blob([e],{type:a.mimeType});return s=o.createObjectURL(t)});else if(a.uri===void 0)throw Error(`THREE.GLTFLoader: Image `+e+` is missing URI and bufferView`);l=Promise.resolve(s).then(function(e){return new Promise(function(n,r){let a=n;t.isImageBitmapLoader===!0&&(a=function(e){let t=new En(e);t.needsUpdate=!0,n(t)}),t.load(fh.resolveURL(e,i.path),a,void 0,r)})})}let u=l.then(function(e){var t;return c===!0&&o.revokeObjectURL(s),u3(e,a),e.userData.mimeType=a.mimeType||((t=a.uri).search(/\.jpe?g($|\?)/i)>0||t.search(/^data\:image\/jpeg/)===0?`image/jpeg`:t.search(/\.webp($|\?)/i)>0||t.search(/^data\:image\/webp/)===0?`image/webp`:t.search(/\.ktx2($|\?)/i)>0||t.search(/^data\:image\/ktx2/)===0?`image/ktx2`:`image/png`),e}).catch(function(e){throw console.error(`THREE.GLTFLoader: Couldn't load texture`,s),e});return this.sourceCache[e]=u,u}assignTexture(e,t,n,r){let i=this;return this.getDependency(`texture`,n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),i.extensions[C2.KHR_TEXTURE_TRANSFORM]){let e=n.extensions===void 0?void 0:n.extensions[C2.KHR_TEXTURE_TRANSFORM];if(e){let t=i.associations.get(a);a=i.extensions[C2.KHR_TEXTURE_TRANSFORM].extendTexture(a,e),i.associations.set(a,t)}}return r!==void 0&&(a.colorSpace=r),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,n=e.material,r=t.attributes.tangent===void 0,i=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let e=`PointsMaterial:`+n.uuid,t=this.cache.get(e);t||(t=new nu,wo.prototype.copy.call(t,n),t.color.copy(n.color),t.map=n.map,t.sizeAttenuation=!1,this.cache.add(e,t)),n=t}else if(e.isLine){let e=`LineBasicMaterial:`+n.uuid,t=this.cache.get(e);t||(t=new hl,wo.prototype.copy.call(t,n),t.color.copy(n.color),t.map=n.map,this.cache.add(e,t)),n=t}if(r||i||a){let e=`ClonedMaterial:`+n.uuid+`:`;r&&(e+=`derivative-tangents:`),i&&(e+=`vertex-colors:`),a&&(e+=`flat-shading:`);let t=this.cache.get(e);t||(t=n.clone(),i&&(t.vertexColors=!0),a&&(t.flatShading=!0),r&&(t.normalScale&&(t.normalScale.y*=-1),t.clearcoatNormalScale&&(t.clearcoatNormalScale.y*=-1)),this.cache.add(e,t),this.associations.set(t,this.associations.get(n))),n=t}e.material=n}getMaterialType(){return sp}loadMaterial(e){let t=this,n=this.json,r=this.extensions,i=n.materials[e],a,o={},s=i.extensions||{},c=[];if(s[C2.KHR_MATERIALS_UNLIT]){let e=r[C2.KHR_MATERIALS_UNLIT];a=e.getMaterialType(),c.push(e.extendParams(o,i,t))}else{let n=i.pbrMetallicRoughness||{};if(o.color=new Y(1,1,1),o.opacity=1,Array.isArray(n.baseColorFactor)){let e=n.baseColorFactor;o.color.setRGB(e[0],e[1],e[2],U),o.opacity=e[3]}n.baseColorTexture!==void 0&&c.push(t.assignTexture(o,`map`,n.baseColorTexture,ct)),o.metalness=n.metallicFactor===void 0?1:n.metallicFactor,o.roughness=n.roughnessFactor===void 0?1:n.roughnessFactor,n.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(o,`metalnessMap`,n.metallicRoughnessTexture)),c.push(t.assignTexture(o,`roughnessMap`,n.metallicRoughnessTexture))),a=this._invokeOne(function(t){return t.getMaterialType&&t.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(t){return t.extendMaterialParams&&t.extendMaterialParams(e,o)})))}i.doubleSided===!0&&(o.side=2);let l=i.alphaMode||s3.OPAQUE;if(l===s3.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,l===s3.MASK&&(o.alphaTest=i.alphaCutoff===void 0?.5:i.alphaCutoff)),i.normalTexture!==void 0&&a!==ys&&(c.push(t.assignTexture(o,`normalMap`,i.normalTexture)),o.normalScale=new K(1,1),i.normalTexture.scale!==void 0)){let e=i.normalTexture.scale;o.normalScale.set(e,e)}if(i.occlusionTexture!==void 0&&a!==ys&&(c.push(t.assignTexture(o,`aoMap`,i.occlusionTexture)),i.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=i.occlusionTexture.strength)),i.emissiveFactor!==void 0&&a!==ys){let e=i.emissiveFactor;o.emissive=new Y().setRGB(e[0],e[1],e[2],U)}return i.emissiveTexture!==void 0&&a!==ys&&c.push(t.assignTexture(o,`emissiveMap`,i.emissiveTexture,ct)),Promise.all(c).then(function(){let n=new a(o);return i.name&&(n.name=i.name),u3(n,i),t.associations.set(n,{materials:e}),i.extensions&&l3(r,n,i),n})}createUniqueName(e){let t=ng.sanitizeNodeName(e||``);if(this.nodeNamesUsed.has(t)){let e=this.nodeNamesUsed.get(t)+1;return this.nodeNamesUsed.set(t,e),t+`_`+e}return this.nodeNamesUsed.set(t,0),t}loadGeometries(e){let t=this,n=this.extensions,r=this.primitiveCache;function i(e){return n[C2.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(e,t).then(function(n){return _3(n,e,t)})}let a=[];for(let n=0,o=e.length;n<o;n++){let o=e[n],s=f3(o),c=r[s];if(c)a.push(c.promise);else{let e;e=o.extensions&&o.extensions[C2.KHR_DRACO_MESH_COMPRESSION]?i(o):_3(new mo,o,t),o.mode===E4.TRIANGLE_STRIP?e=e.then(e=>_2(e,1)):o.mode===E4.TRIANGLE_FAN&&(e=e.then(e=>_2(e,2))),r[s]={primitive:o,promise:e},a.push(e)}}return Promise.all(a)}loadMesh(e){let t=this,n=this.json,r=this.extensions,i=n.meshes[e],a=i.primitives,o=[];for(let e=0,t=a.length;e<t;e++){let t=a[e].material===void 0?c3(this.cache):this.getDependency(`material`,a[e].material);o.push(t)}return o.push(t.loadGeometries(a)),Promise.all(o).then(async function(n){let o=n.slice(0,n.length-1),s=n[n.length-1],c=[];for(let n=0,l=s.length;n<l;n++){let l=s[n],u=a[n],d,f=o[n];if(u.mode===E4.TRIANGLES||u.mode===E4.TRIANGLE_STRIP||u.mode===E4.TRIANGLE_FAN||u.mode===void 0){let e=i.isSkinnedMesh===!0,t=l.hasAttribute(`skinIndex`)&&l.hasAttribute(`skinWeight`);e&&t===!1&&console.warn(`THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled.`),d=e&&t?new xc(l,f):new uc(l,f),d.isSkinnedMesh===!0&&d.normalizeSkinWeights()}else if(u.mode===E4.LINES)d=new eu(l,f);else if(u.mode===E4.LINE_STRIP)d=new Cl(l,f);else if(u.mode===E4.LINE_LOOP)d=new tu(l,f);else if(u.mode===E4.POINTS)d=new su(l,f);else throw Error(`THREE.GLTFLoader: Primitive mode unsupported: `+u.mode);Object.keys(d.geometry.morphAttributes).length>0&&d3(d,i),d.name=t.createUniqueName(i.name||`mesh_`+e),u3(d,i),u.extensions&&l3(r,d,u),t.assignFinalMaterial(d),c.push(d)}for(let n=0,r=c.length;n<r;n++)t.associations.set(c[n],{meshes:e,primitives:n});if(c.length===1)return i.extensions&&l3(r,c[0],i),c[0];let l=new si;i.extensions&&l3(r,l,i),t.associations.set(l,{meshes:e});for(let e=0,t=c.length;e<t;e++)l.add(c[e]);return l})}loadCamera(e){let t,n=this.json.cameras[e],r=n[n.type];if(!r)console.warn(`THREE.GLTFLoader: Missing camera parameters.`);else return n.type===`perspective`?t=new ih(G.radToDeg(r.yfov),r.aspectRatio||1,r.znear||1,r.zfar||2e6):n.type===`orthographic`&&(t=new lh(-r.xmag,r.xmag,r.ymag,-r.ymag,r.znear,r.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),u3(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let e=0,r=t.joints.length;e<r;e++)n.push(this._loadNodeShallow(t.joints[e]));return t.inverseBindMatrices===void 0?n.push(null):n.push(this.getDependency(`accessor`,t.inverseBindMatrices)),Promise.all(n).then(function(e){let n=e.pop(),r=[],i=[];for(let a=0,o=e.length;a<o;a++){let o=e[a];if(o){r.push(o);let e=new J;n!==null&&e.fromArray(n.array,a*16),i.push(e)}else console.warn(`THREE.GLTFLoader: Joint "%s" could not be found.`,t.joints[a])}return new Ec(r,i)})}loadAnimation(e){let t=this.json,n=this,r=t.animations[e],i=r.name?r.name:`animation_`+e,a=[],o=[],s=[],c=[],l=[];for(let e=0,t=r.channels.length;e<t;e++){let t=r.channels[e],n=r.samplers[t.sampler],i=t.target,u=i.node,d=r.parameters===void 0?n.input:r.parameters[n.input],f=r.parameters===void 0?n.output:r.parameters[n.output];i.node!==void 0&&(a.push(this.getDependency(`node`,u)),o.push(this.getDependency(`accessor`,d)),s.push(this.getDependency(`accessor`,f)),c.push(n),l.push(i))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(s),Promise.all(c),Promise.all(l)]).then(function(e){let t=e[0],a=e[1],o=e[2],s=e[3],c=e[4],l=[];for(let e=0,r=t.length;e<r;e++){let r=t[e],i=a[e],u=o[e],d=s[e],f=c[e];if(r===void 0)continue;r.updateMatrix&&r.updateMatrix();let p=n._createAnimationTracks(r,i,u,d,f);if(p)for(let e=0;e<p.length;e++)l.push(p[e])}let u=new om(i,void 0,l);return u3(u,r),u})}createNodeMesh(e){let t=this.json,n=this,r=t.nodes[e];return r.mesh===void 0?null:n.getDependency(`mesh`,r.mesh).then(function(e){let t=n._getNodeRef(n.meshCache,r.mesh,e);return r.weights!==void 0&&t.traverse(function(e){if(e.isMesh)for(let t=0,n=r.weights.length;t<n;t++)e.morphTargetInfluences[t]=r.weights[t]}),t})}loadNode(e){let t=this.json,n=this,r=t.nodes[e],i=n._loadNodeShallow(e),a=[],o=r.children||[];for(let e=0,t=o.length;e<t;e++)a.push(n.getDependency(`node`,o[e]));let s=r.skin===void 0?Promise.resolve(null):n.getDependency(`skin`,r.skin);return Promise.all([i,Promise.all(a),s]).then(function(e){let t=e[0],n=e[1],r=e[2];r!==null&&t.traverse(function(e){e.isSkinnedMesh&&e.bind(r,h3)});for(let e=0,r=n.length;e<r;e++)t.add(n[e]);if(t.userData.pivot!==void 0&&n.length>0){let e=t.userData.pivot,r=n[0];t.pivot=new q().fromArray(e),t.position.x-=e[0],t.position.y-=e[1],t.position.z-=e[2],r.position.set(0,0,0),delete t.userData.pivot}return t})}_loadNodeShallow(e){let t=this.json,n=this.extensions,r=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let i=t.nodes[e],a=i.name?r.createUniqueName(i.name):``,o=[],s=r._invokeOne(function(t){return t.createNodeMesh&&t.createNodeMesh(e)});return s&&o.push(s),i.camera!==void 0&&o.push(r.getDependency(`camera`,i.camera).then(function(e){return r._getNodeRef(r.cameraCache,i.camera,e)})),r._invokeAll(function(t){return t.createNodeAttachment&&t.createNodeAttachment(e)}).forEach(function(e){o.push(e)}),this.nodeCache[e]=Promise.all(o).then(function(t){let o;if((o=i.isBone===!0?new Sc:t.length>1?new si:t.length===1?t[0]:new oi)!==t[0])for(let e=0,n=t.length;e<n;e++)o.add(t[e]);if(i.name&&(o.userData.name=i.name,o.name=a),u3(o,i),i.extensions&&l3(n,o,i),i.matrix!==void 0){let e=new J;e.fromArray(i.matrix),o.applyMatrix4(e)}else i.translation!==void 0&&o.position.fromArray(i.translation),i.rotation!==void 0&&o.quaternion.fromArray(i.rotation),i.scale!==void 0&&o.scale.fromArray(i.scale);if(!r.associations.has(o))r.associations.set(o,{});else if(i.mesh!==void 0&&r.meshCache.refs[i.mesh]>1){let e=r.associations.get(o);r.associations.set(o,{...e})}return r.associations.get(o).nodes=e,o}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],r=this,i=new si;n.name&&(i.name=r.createUniqueName(n.name)),u3(i,n),n.extensions&&l3(t,i,n);let a=n.nodes||[],o=[];for(let e=0,t=a.length;e<t;e++)o.push(r.getDependency(`node`,a[e]));return Promise.all(o).then(function(e){for(let t=0,n=e.length;t<n;t++){let n=e[t];n.parent===null?i.add(n):i.add(v2(n))}return r.associations=(e=>{let t=new Map;for(let[e,n]of r.associations)(e instanceof wo||e instanceof En)&&t.set(e,n);return e.traverse(e=>{let n=r.associations.get(e);n!=null&&t.set(e,n)}),t})(i),i})}_createAnimationTracks(e,t,n,r,i){let a=[],o=e.name?e.name:e.uuid,s=[],c;function l(e){e.morphTargetInfluences&&s.push(e.name?e.name:e.uuid)}switch(a3[i.path]===a3.weights?(l(e),e.isGroup&&e.children.forEach(l)):s.push(o),a3[i.path]){case a3.weights:c=tm;break;case a3.rotation:c=rm;break;case a3.translation:case a3.scale:c=am;break;default:c=n.itemSize===1?tm:am}let u=r.interpolation===void 0?nt:o3[r.interpolation],d=this._getArrayFromAccessor(n);for(let e=0,n=s.length;e<n;e++){let n=new c(s[e]+`.`+a3[i.path],t.array,d,u);r.interpolation===`CUBICSPLINE`&&this._createCubicSplineTrackInterpolant(n),a.push(n)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let e=m3(t.constructor),n=new Float32Array(t.length);for(let r=0,i=t.length;r<i;r++)n[r]=t[r]*e;t=n}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(e){return new(this instanceof rm?T4:C4)(this.times,this.values,this.getValueSize()/3,e)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function _3(e,t,n){let r=t.attributes,i=[];function a(t,r){return n.getDependency(`accessor`,t).then(function(t){e.setAttribute(r,t)})}for(let t in r){let n=i3[t]||t.toLowerCase();n in e.attributes||i.push(a(r[t],n))}if(t.indices!==void 0&&!e.index){let r=n.getDependency(`accessor`,t.indices).then(function(t){e.setIndex(t)});i.push(r)}return gn.workingColorSpace!==`srgb-linear`&&`COLOR_0`in r&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${gn.workingColorSpace}" not supported.`),u3(e,t),function(e,t,n){let r=t.attributes,i=new ia;if(r.POSITION!==void 0){let e=n.json.accessors[r.POSITION],t=e.min,a=e.max;if(t!==void 0&&a!==void 0){if(i.set(new q(t[0],t[1],t[2]),new q(a[0],a[1],a[2])),e.normalized){let t=m3(e3[e.componentType]);i.min.multiplyScalar(t),i.max.multiplyScalar(t)}}else{console.warn(`THREE.GLTFLoader: Missing min/max properties for accessor POSITION.`);return}}else return;let a=t.targets;if(a!==void 0){let e=new q,t=new q;for(let r=0,i=a.length;r<i;r++){let i=a[r];if(i.POSITION!==void 0){let r=n.json.accessors[i.POSITION],a=r.min,o=r.max;if(a!==void 0&&o!==void 0){if(t.setX(Math.max(Math.abs(a[0]),Math.abs(o[0]))),t.setY(Math.max(Math.abs(a[1]),Math.abs(o[1]))),t.setZ(Math.max(Math.abs(a[2]),Math.abs(o[2]))),r.normalized){let e=m3(e3[r.componentType]);t.multiplyScalar(e)}e.max(t)}else console.warn(`THREE.GLTFLoader: Missing min/max properties for accessor POSITION.`)}}i.expandByVector(e)}e.boundingBox=i;let o=new ro;i.getCenter(o.center),o.radius=i.min.distanceTo(i.max)/2,e.boundingSphere=o}(e,t,n),Promise.all(i).then(function(){return t.targets===void 0?e:function(e,t,n){let r=!1,i=!1,a=!1;for(let e=0,n=t.length;e<n;e++){let n=t[e];if(n.POSITION!==void 0&&(r=!0),n.NORMAL!==void 0&&(i=!0),n.COLOR_0!==void 0&&(a=!0),r&&i&&a)break}if(!r&&!i&&!a)return Promise.resolve(e);let o=[],s=[],c=[];for(let l=0,u=t.length;l<u;l++){let u=t[l];if(r){let t=u.POSITION===void 0?e.attributes.position:n.getDependency(`accessor`,u.POSITION);o.push(t)}if(i){let t=u.NORMAL===void 0?e.attributes.normal:n.getDependency(`accessor`,u.NORMAL);s.push(t)}if(a){let t=u.COLOR_0===void 0?e.attributes.color:n.getDependency(`accessor`,u.COLOR_0);c.push(t)}}return Promise.all([Promise.all(o),Promise.all(s),Promise.all(c)]).then(function(t){let n=t[0],o=t[1],s=t[2];return r&&(e.morphAttributes.position=n),i&&(e.morphAttributes.normal=o),a&&(e.morphAttributes.color=s),e.morphTargetsRelative=!0,e})}(e,t.targets,n)})}var v3=e=>.85*Math.sin(e*.36)+.3*Math.sin(e*.83);function y3(e,t){let n=Math.max(0,Math.min(1,(4-t+.6*Math.sin(e*.6))/13));return 4.5*n*n*(3-2*n)+.24*Math.sin(e*.8)*Math.cos(t*.55)}var b3={x:7.3,z:-.6,radius:4.2},x3=[[v3(7.3)+.5,7.3,1.6,1.08],[v3(10.9)-.45,10.9,1.85,1.22],[v3(5.3)-1.3,5.3,.8,.54],[v3(-11.6)+.2,-11.6,1.75,1.18]].map(([e,t,n,r])=>({x:e,z:t,rx:n,rz:r,level:y3(e,t)-.05})),S3=(e,t)=>Math.min(...x3.map(n=>Math.hypot((e-n.x)/n.rx,(t-n.z)/n.rz)));function Z(e,t){let n=y3(e,t),r=Math.max(0,1-((e-b3.x)**2+(t-b3.z)**2)/27);n+=.72*r*r*(3-2*r);for(let r of x3){let i=Math.hypot((e-r.x)/r.rx,(t-r.z)/r.rz);if(i>1.8)continue;let a=Math.max(0,Math.min(1,(1.8-i)/.7));n+=(r.level-n)*a*a*(3-2*a)}return n}var C3=`
  const vec4 pools[${x3.length}] = vec4[](${x3.map(e=>`vec4(${[e.x,e.z,e.rx,e.rz].map(e=>e.toFixed(3)).join(`,`)})`).join(`,`)});
  float poolAt(vec2 p) {
    float q = 9.;
    for (int i = 0; i < ${x3.length}; i++) q = min(q, length((p-pools[i].xy)/pools[i].zw));
    return q;
  }
`,w3={x:v3(1.4)-1.75,z:1.4},T3={x:-7,z:10.5,radius:2.9};function E3(e,t){let n=Math.atan2(t-T3.z,e-T3.x),r=T3.radius*(1+.13*Math.sin(n*3+.6)+.08*Math.sin(n*5+2));return Math.max(0,Math.min(1,(r-Math.hypot(e-T3.x,t-T3.z))/.9))}function e6(e,t){let n=Math.atan2(t-b3.z,e-b3.x),r=b3.radius*(1+.1*Math.sin(n*3+1)+.07*Math.sin(n*5)),i=Math.max(0,Math.min(1,(r-Math.hypot(e-b3.x,t-b3.z))/2.3));return i*i*(3-2*i)}var t6=`
  float shadeOf(vec2 p) {
    vec2 q = p-vec2(${b3.x},${b3.z});
    float a = atan(q.y,q.x);
    return smoothstep(0.,2.3,${b3.radius}*(1.+.1*sin(a*3.+1.)+.07*sin(a*5.))-length(q));
  }
`;function n6(e,t){let n=e>v3(t)?1:-1;return Math.abs(e-v3(t))-1.22-.34*Math.sin(t*.83+n*1.9)-.24*Math.sin(t*2.17+n*4.1)-.1*Math.sin(t*5.3+e*2)}function r6(e,t){let n=Math.sin(e*1.9+t*.7+.6)+Math.sin(t*1.45-e*1.1+2.2)+.6*Math.sin(e*3.7+t*3.1);return Math.max(0,Math.min(1,(n-.55)/1.1))}var i6={start:22,end:30},a6=(e,t,n)=>(n=Math.max(0,Math.min(1,(n-e)/(t-e))))*n*(3-2*n),o6=e=>a6(0,.3,e)*(1-a6(i6.start,i6.end,e)),s6=`
  uniform sampler2D scorch;
  uniform float clock;
  uniform vec4 blast;
  uniform float blastAge;
  uniform float blastLight;
  // x: seconds since ignition, y: strength.
  vec2 burnAt(vec2 p) {
    if (max(abs(p.x),abs(p.y)) > 44.8) return vec2(99.,0.);
    vec2 cell = texelFetch(scorch, ivec2(clamp((p/90.+.5)*768.,vec2(0.),vec2(767.))), 0).rg;
    return vec2(clock-cell.x, clock < cell.x ? 0. : cell.y);
  }
  float charred(float age) {
    return smoothstep(0.,.3,age)*(1.-smoothstep(${i6.start}.,${i6.end}.,age));
  }
  float fromBeam(vec2 p, out vec2 away) {
    vec2 ab = blast.zw-blast.xy;
    vec2 d = p-blast.xy;
    d -= ab*clamp(dot(d,ab)/max(dot(ab,ab),.001),0.,1.);
    float l = length(d);
    away = d/max(l,.01);
    return l;
  }
`,c6=(e,t)=>({center:e,radius:t,gap(n,r,i){let a=n-e.x,o=r-e.z,s=Math.hypot(a,o)||.001;return i?.set(a/s,0,o/s),s-t}}),l6=typeof matchMedia<`u`&&matchMedia(`(pointer: coarse)`).matches,u6=`
  #ifndef BY_HAND
  #define BY_HAND
  float litAt(highp sampler2D depths, vec2 at, float z) {
    vec2 size = vec2(textureSize(depths,0)), p = at*size-.5, f = fract(p);
    ivec2 i = ivec2(floor(p)), most = ivec2(size)-1;
    #define NEARER(x,y) step(z,texelFetch(depths,clamp(i+ivec2(x,y),ivec2(0),most),0).r)
    float lit = mix(mix(NEARER(0,0),NEARER(1,0),f.x),mix(NEARER(0,1),NEARER(1,1),f.x),f.y);
    #undef NEARER
    return lit;
  }
  #endif
`,d6=l6?`
  uniform highp sampler2D shadowMap;
  ${u6}
  float litBy(vec3 s) { return litAt(shadowMap,s.xy,s.z); }`:`
  uniform highp sampler2DShadow shadowMap;
  float litBy(vec3 s) { return textureLod(shadowMap,s,0.); }`;l6&&(fg.shadowmap_pars_fragment=u6+fg.shadowmap_pars_fragment.replace(/float depth = textureLod\( shadowMap, shadowCoord\.xy, 0\.0 \)\.r;[\s\S]*?shadow = step\( shadowCoord\.z, depth \);\s*#endif/,`shadow = litAt(shadowMap,shadowCoord.xy,shadowCoord.z);`));var f6=+!l6,p6=G.lerp,m6=G.smoothstep,h6=e=>new Y(e),g6={day:{sun:h6(`#fffaff`),power:3,above:h6(`#ebf2ff`),below:h6(`#8a7da9`),fill:1.75,ambient:new Y(.56,.59,.66),direct:new Y(.62,.56,.42),haze:h6(`#e6e3de`),from:new q(-6,8,3),shafts:.13,mist:0},golden:{sun:h6(`#ffb277`),power:3.1,above:h6(`#cdb6df`),below:h6(`#80607c`),fill:1.35,ambient:new Y(.5,.42,.5),direct:new Y(1.02,.58,.22),haze:h6(`#f0c6a2`),from:new q(-9,4.6,1.2),shafts:.55,mist:0},night:{sun:h6(`#a9c0ff`),power:.95,above:h6(`#5d7cc9`),below:h6(`#2d2a5c`),fill:.92,ambient:new Y(.13,.19,.34),direct:new Y(.17,.24,.38),haze:h6(`#1a2444`),from:new q(-5,7.5,-5.5),shafts:.11,mist:.006}},_6=`
  uniform float night, shafts, mist, shadowReady, lamp;
  uniform vec3 ambient, direct, toSun, lampAt, lampTo;
  uniform sampler2D cloudMap;
  uniform vec2 cloudDrift;
  ${d6}
  uniform mat4 shadowMatrix;
  uniform vec4 gust;
  uniform vec4 flies[8];
  uniform vec4 fires[6];
  // How much light gets through overhead, followed down the sun's slant.
  float skyGap(vec3 p) {
    vec2 q = (p.xz-toSun.xz/toSun.y*p.y)*.043;
    return textureLod(cloudMap,q+cloudDrift,0.).r*.62+textureLod(cloudMap,q*2.3-cloudDrift*1.7,0.).r*.38;
  }
  float cloudLight(vec3 p) { return smoothstep(.34,.6,skyGap(p)); }
  float shadowAt(vec3 p) {
    if (shadowReady < .5) return 1.;
    vec3 s = (shadowMatrix*vec4(p,1.)).xyz;
    if (any(lessThan(s,vec3(0.))) || any(greaterThan(s,vec3(1.)))) return 1.;
    return litBy(vec3(s.xy,s.z-.0015));
  }
  float lampLight(vec3 p) {
    vec3 v = p-lampAt;
    float d = length(v);
    return lamp*smoothstep(.8,.98,dot(v/max(d,.01),lampTo))/(1.+d*d*.045);
  }
  float flyLight(vec3 p) {
    if (night < .05) return 0.;
    float sum = 0.;
    for (int i = 0; i < 8; i++) {
      vec3 v = p-flies[i].xyz;
      sum += flies[i].w*exp(-dot(v,v)*1.1);
    }
    return sum;
  }
  float fireLight(vec3 p) {
    float sum = 0.;
    for (int i = 0; i < 6; i++) {
      if (fires[i].w < .01) continue;
      vec3 v = p-fires[i].xyz;
      sum += fires[i].w/(1.+dot(v,v)*2.6);
    }
    return max(0.,sum-.07);
  }
  float gustAt(vec2 p) {
    float s = dot(p,gust.xy)-gust.z;
    return gust.w*smoothstep(1.8,-1.2,s)*exp(min(s,0.)*.17);
  }
`,v6=`
  varying vec3 vSpot;
  varying vec3 vHalf;
  varying vec4 vMarks;
  float hash3(vec3 p) { p = fract(p*vec3(.1031,.103,.0973)); p += dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
  float blotch(vec3 p) {
    vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
      mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1)),f.x),f.y),f.z);
  }
  vec3 finished(vec3 paint) {
    vec3 slope = fwidth(vSpot);
    float px = clamp(max(slope.x,max(slope.y,slope.z)),.004,.06);
    vec3 n = abs(normalize(cross(dFdx(vSpot),dFdy(vSpot))));
    float most = max(n.x,max(n.y,n.z));
    vec2 f, e;
    if (most == n.x) { f = vSpot.zy; e = vHalf.zy; }
    else if (most == n.y) { f = vSpot.xz; e = vHalf.xz; }
    else { f = vSpot.xy; e = vHalf.xy; }
    vec2 room = e-abs(f);
    float rim = min(room.x,room.y);
    float small = min(e.x,e.y);
    float grain = blotch(vSpot*7.+vHalf*19.);

    // The bevel catches light as one clean line.
    float bevel = 1.-smoothstep(.9,.97,most);
    paint *= 1.+.2*bevel;
    // Rubbed through to bare metal here and there, mostly at the edges.
    float worn = smoothstep(.56,.74,grain+.16*blotch(vSpot*23.))*(1.-smoothstep(.012,.045,rim));
    paint = mix(paint,vec3(.62,.62,.68),worn*.5*vMarks.w);

    // A line set in from the edge, on faces big enough to carry one.
    float line = (1.-smoothstep(.4*px+.006,1.15*px+.008,abs(rim-vMarks.x)))*step(.001,vMarks.x)*step(vMarks.x*2.1,small);
    // And one straight across the long way, where two plates meet.
    float seam = e.x > e.y ? f.x : f.y;
    line = max(line,(1.-smoothstep(.4*px+.006,1.15*px+.008,abs(seam-vMarks.y)))*step(.001,abs(vMarks.y))*step(.1,small));
    paint *= 1.-.34*line*(1.-bevel);

    // Bolts sit in the corners: a dark ring with a lit lower lip.
    if (vMarks.z > 0. && small > vMarks.z*1.3) {
      vec2 at = room-vMarks.z;
      float d = length(at);
      float hole = 1.-smoothstep(.03,.03+px,d);
      paint *= 1.-.5*hole;
      paint += .12*(1.-smoothstep(.012,.012+px,length(at-vec2(-.012,.02))))*hole;
    }
    return paint;
  }
`,y6=[0,0,0,1],b6={Crown:[0,.26,.075,1],Outrigger:[0,.16,.075,1],Slide:[.07,0,0,1],"Rear casing":[0,0,.07,1],"Cooling grille":[0,0,.06,1],Deck:[.08,0,0,1],"Camera casting":[0,-.1,0,1],Cheek:[0,-.12,0,1]},x6=[`Carbon`,`Emitter`,`Lens bezel`];function S6(e,t,n=1,r=()=>0){let i=e.geometry;i.computeBoundingBox();let a=i.boundingBox.getSize(new q).multiplyScalar(.5),o=i.boundingBox.getCenter(new q),{position:s}=i.attributes,c=new Float32Array(s.count*3),l=new Float32Array(s.count*3),u=new Float32Array(s.count*4),d=new Float32Array(s.count);for(let e=0;e<s.count;e++)c.set([s.getX(e)-o.x,(s.getY(e)-o.y)*n,s.getZ(e)-o.z],e*3),l.set([a.x,a.y*n,a.z],e*3),u.set(t,e*4),d[e]=r(s.getY(e));i.setAttribute(`spot`,new Ca(c,3)),i.setAttribute(`halfSize`,new Ca(l,3)),i.setAttribute(`marks`,new Ca(u,4)),i.setAttribute(`dust`,new Ca(d,1))}var C6=new WeakSet;function w6(e){if(C6.has(e))return;C6.add(e);let t=e.onBeforeCompile;e.onBeforeCompile=(n,r)=>{t?.call(e,n,r),n.vertexShader=n.vertexShader.replace(`#include <common>`,`#include <common>
        attribute vec3 spot; attribute vec3 halfSize; attribute vec4 marks; attribute float dust;
        varying vec3 vSpot; varying vec3 vHalf; varying vec4 vMarks; varying float vDown;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
        vSpot = spot; vHalf = halfSize; vMarks = marks; vDown = dust;`),n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>
        varying float vDown;
        ${v6}`).replace(`#include <color_fragment>`,`#include <color_fragment>
        diffuseColor.rgb = finished(diffuseColor.rgb);
        // Dust and dried mud, thickest at the sole and patchy above it.
        float dirt = smoothstep(.1,.95,vDown+.55*(blotch(vSpot*9.+vHalf*7.)-.5));
        diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.47,.27,.1),dirt*.72);`)},e.customProgramCacheKey=()=>`finish`}var T6=new q;function E6(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;T6.copy(t),T6[r]=0,T6.normalize();let l=.5*o/(o+s),u=1-T6.angleTo(e)/c;return Math.sign(T6[n])===1?u*l:s/(o+s)+l+l*(1-u)}var eb=class e extends mu{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new q,c=new q,l=new q(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new q,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=E6(m,c,`z`,`y`,i,n),f[a+1]=1-E6(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-E6(m,c,`z`,`y`,i,n),f[a+1]=1-E6(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-E6(m,c,`x`,`z`,i,e),f[a+1]=E6(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-E6(m,c,`x`,`z`,i,e),f[a+1]=1-E6(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-E6(m,c,`x`,`y`,i,e),f[a+1]=1-E6(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=E6(m,c,`x`,`y`,i,e),f[a+1]=1-E6(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}},tb=new q(0,1,0),nb=.42,rb=1.25,ib={calm:0,fuss:!1,height:0,twist:0,tilt:new q,shift:new q},ab=(e,t)=>Math.hypot(e.x-t.x,e.z-t.z),ob=e=>Math.atan2(Math.sin(e),Math.cos(e)),sb=G.clamp,cb=14;function lb(e,t,n){let r=2*Math.PI*t;return{value:e,velocity:0,step(e,t,i=1){let a=Math.ceil(e*120),o=e/a,s=r*i;for(let e=0;e<a;e++)this.velocity+=(s*s*(t-this.value)-2*n*s*this.velocity)*o,this.value+=this.velocity*o;return this.value}}}function ub({blaze:e,robot:t,head:n,flock:r,flowers:i,pollen:a,obstacles:o,view:s,yaw:c,pebbles:l,tree:u,swing:d,clocks:f,puddles:p,say:m,dab:h,jaw:g,wind:_,sky:v,random:y=Math.random}){let b=(e,t)=>e+y()*(t-e),x=e=>y()<.5?e:-e,S=Math.atan2(-s.x,-s.z),C=()=>S+x(b(.9,2)),w={yaw:lb(c,3,.72),pitch:lb(0,3,.7),roll:lb(0,2.1,.55)},T={height:lb(0,2,.5),lean:lb(0,2,.7),neck:lb(0,2.4,.55),shift:lb(0,2,.75),eye:lb(1,3,.7)},E={calm:1,fuss:!1,height:0,twist:0,tilt:new q,shift:new q,paw:null},D=new q,O=new q,k=new q,A={yaw:c,pitch:0},j={on:!1,near:0,away:0,called:0,patience:4,familiarity:0,travel:0,limit:3,bored:0},M={},N=null,P=new Map,ee=()=>(e?.burning??[]).filter(e=>P.get(e)!==e.seed).sort((e,t)=>ab(e,z)-ab(t,z)),te=0,F=!1,I=0,ne={x:lb(0,1.7,.42),z:lb(0,1.7,.42)},L=-9,re=[],ie=null,ae=null,oe=3,se=null,ce=0,R,le=null,ue=0,de=0,fe=0,pe=1,me=-.52,he={height:0,shift:0},ge=0,_e={yaw:0,pitch:-.08,timer:0},ve=0,z,ye,be=!1,xe=()=>{R={goal:null,speed:2,reach:.2,gaze:null,yaw:null,pitch:null,face:null,height:0,lean:0,neck:0,roll:0,shift:0,eye:1,fuss:!1,still:!1,slow:!1,squint:!1,lid:1,paw:null,grip:null,nod:null,low:!1,past:null}};xe();let Se=e=>{T.height.velocity+=e},Ce={age:9,next:2,again:!1},we=(e=!1)=>{Ce.age=0,Ce.again=e},Te=(e,t=0)=>Math.hypot(e.x,e.z)<cb&&o.every(n=>n===R.past||n.gap(e.x,e.z)>t)&&!u?.covers(e,.9),Ee=e=>o.every(({center:t,radius:n})=>{let r=(t.x-e.x)*s.x+(t.z-e.z)*s.z,i=(t.x-e.x)*s.z-(t.z-e.z)*s.x;return r<0||r>3.2||Math.abs(i)>n-.9});function*et(e,t){for(let n=0;n<e;)n+=yield,t(G.smoothstep(n/e,0,1))}function*B(e){for(;e>0;)e-=yield}function*tt(e,t,n=.2,r=()=>!1,i=3){R.goal=e,R.speed=t,R.reach=n;let a=1/0,o=0;for(;o<i&&!r();){let t=ab(z,e);if(t<=n+.05)break;t<a-.05&&(a=t,o=0),o+=yield}return R.goal=null,ab(z,e)<=n+.3}let nt=(e,t,n,r=new q)=>{let i=Math.sin(w.yaw.value),a=Math.cos(w.yaw.value);return r.set(z.x-i*e+a*t,0,z.z-a*e-i*t),r.y=Z(r.x,r.z)+n,r};function*rt(e,t){let n=e.next();for(;!n.done;){let r=yield;t(r),n=e.next(r)}return n.value}function*V(e,t=3.4){let n=0;for(let r=0;r<t&&n<.12;){let t=yield;r+=t,n=g.point.distanceTo(R.grip)<e?n+t:0}return n>=.12}function*it(){let e=w.yaw.value;R.still=!1,R.height=-.1,R.pitch=0,de=.9;for(let t=0;t<.85;){R.yaw=e+.42*Math.sin(t*27),R.roll=.34*Math.sin(t*27+1);let n=t;t+=yield,n<.3&&t>=.3&&u?.shed()}R.yaw=e,R.roll=0,R.height=0,R.eye=1.3,Se(1.3),yield*B(.9)}function*at(e,t,n,r,i){let a=new q,o=Math.cos(w.yaw.value),s=Math.sin(w.yaw.value),c=(n,r)=>a.set(e.x+(t*.1+r)*o,e.y+n,e.z-(t*.1+r)*s);E.hasty=!0,R.paw=a,R.roll=-.15*t;try{for(let e=0;e<i&&(e<r||!n());e++){c(e?b(.52,.68):.82,0),a.quick=e?34:24,R.height=e?.03:.1,R.shift=-.08;for(let t=0,n=e?b(.085,.13):.2;t<n;)t+=yield;c(.19,b(-.05,.05)),a.quick=60,R.height=-.17,R.shift=.2,T.height.velocity-=2.6,T.shift.velocity+=.8;for(let e=0;e<.075;)e+=yield;h?.(a,`path`);for(let e=0,t=b(.05,.1);e<t;)e+=yield}}finally{E.hasty=!1}return a}let ot={*scan(){let e=[...r.flock.filter(e=>e.state!==`perch`&&ab(e.position,z)<7).slice(0,2).map(e=>e.position),...u&&ab(u.crown,z)<11&&ab(u.crown,z)>4.5?[u.crown]:[],...l?.placed()>1&&ab(l.pile,z)<6?[l.seat(l.placed()-1,new q)]:[]].filter(e=>e!==ie).sort(()=>y()-.5).slice(0,2);for(let t of e)ie=t,R.gaze=t,R.fuss=!0,R.neck=.08,R.face=Math.atan2(z.x-t.x,z.z-t.z),R.roll=y()<.5?x(.14):0,yield*B(b(.9,1.4));R.gaze=null,R.yaw=R.face=C(),R.pitch=.05,R.roll=0,yield*B(b(.6,1))},*stroll(e){let t=new q,n=e?Math.atan2(e.x-z.x,e.z-z.z):y()*2*Math.PI,r=e?sb(ab(e,z)-2.4,2,7):4;for(let e=0;e<40;e++){let i=n+b(-.35,.35)*(1+e*.2),a=r*b(.75,1);if(t.set(z.x+Math.sin(i)*a,0,z.z+Math.cos(i)*a),Te(t,.15))break}Te(t)&&(R.yaw=Math.atan2(z.x-t.x,z.z-t.z),yield*B(.35),R.yaw=null,yield*tt(t,b(1.5,2.2)),yield*B(b(.3,.8)))},*pause(){R.yaw=R.face=C(),R.pitch=.1,R.slow=!0,yield*B(.7);let e=x(.07),t=b(1.6,3);for(let n=0;n<t;)R.height=-.06+.03*Math.sin(n*1.5),R.roll=e,R.lid=.72,n+=yield;R.lid=1,we(),yield*B(.3)},*follow(e,t){if(!e||!t||!r.lead(e,t.over,13))return;R.gaze=e.position,R.neck=.12,R.eye=1.35,R.roll=x(.18),Se(1.1),yield*B(.45),R.roll=0,R.neck=.06;let n=b(.8,1.6),i=!1;for(let r=12;r>0;){let a=ab(e.position,z);if((i=ab(t.at,z)<t.near)||!e.guide&&a>5||e.fear||a>7)break;R.goal=e.guide?e.position:t.at,R.reach=e.guide?1.2:t.near-.3,R.speed=a>2.6?3:2.2;let o=yield;r-=o,(n-=o)<0&&D.length()>1.4&&(Se(1.7),n=b(.9,2))}R.goal=null,yield*B(i?.5:.8),i?(R.gaze=t.look,R.neck=0,yield*B(.3)):ae=null},*chase(e){if(!e)return;R.gaze=e.position,R.neck=.12,R.roll=x(.2),R.eye=1.45,Se(1.3),yield*B(.65),R.roll=0,R.neck=0,R.height=-.24,R.lean=.08,R.fuss=!0,de=.6,yield*B(.6),R.height=0,R.fuss=!1,Se(1.7);let t=b(4.5,7),n=0,i=.6;for(;t>0;){let a=ab(e.position,z);if(a>8||e.fear>1.2||Math.hypot(e.position.x,e.position.z)>14.5)break;let o=e.state===`perch`;R.goal=e.position,R.reach=o?1.8:1.45,R.speed=o?1.35:a>3?3.6:2.7,R.height=o?-.27:0,R.lean=o?.1:0,R.neck=o?.02:.08;let s=yield;if(t-=s,i-=s,(n=o&&a<2.4||D.length()<.2?n+s:0)>.85){R.height=-.34,yield*B(.2),R.height=.12,T.shift.velocity+=3.4,Se(3),yield*B(.12),r.shoo(e,z);break}!o&&a<2.1&&i<0&&(Se(2.3),i=b(.7,1.5))}if(R.goal=null,R.height=R.lean=0,R.neck=.1,ab(e.position,z)<2.6&&e.state!==`perch`){let e=new q;R.height=.1,R.shift=.12;for(let t=0;t<.9;)nt(1.25,.3*Math.cos(t*9),1.1+.3*Math.sin(t*9),e),R.paw=e,t+=yield;R.paw=null,R.height=R.shift=0}R.roll=x(.16),yield*B(1.4),R.roll=0,R.height=-.07,we(),yield*B(.5)},*guest(e){R.goal=null,R.gaze=e.position,R.height=-.05;{let t=7;for(;e.seat&&e.state!==`perch`&&t>0;)e.position.distanceTo(k)<1.3&&(R.gaze=null,R.still=!0),t-=yield;if(e.state!==`perch`||!e.seat)return;for(R.gaze=null,R.still=!0,R.pitch=.3,R.eye=1.6,yield*B(1.1),R.slow=!0,R.pitch=.1,R.roll=.1;e.seat&&e.state===`perch`;)yield;R.slow=R.still=!1,R.gaze=e.position,R.neck=.14,Se(1.4),yield*B(1.5),de=.5,yield*B(.6)}},*sniff(e){let t=new q,n=new q,r=i.filter(e=>e.length>.66&&e.health===1&&re.every(t=>ab(t,e)>3)&&ab(e,z)>1&&ab(e,z)<7.5&&ab(e,T3)>T3.radius+1.6).sort((e,t)=>ab(e,z)-ab(t,z)),o;for(let i=0;i<80&&!o&&r.length;i++){let a=e&&i<8?e:r[Math.floor(y()*Math.min(r.length,8+i))],c=Math.atan2(s.x,s.z)+x(b(.45,1.05));n.set(Math.sin(c),0,Math.cos(c)),t.set(a.x,0,a.z).addScaledVector(n,-1.5),Te(t,.1)&&Ee(t)&&Ee(a)&&(o=a)}if(!o||(re.push(o),re.length>4&&re.shift(),R.gaze=o.top(new q),R.roll=x(.12),yield*B(.3),R.roll=0,!(yield*tt(t,2.2,.08))))return;R.face=Math.atan2(-n.x,-n.z),R.fuss=!0,yield*B(.45),R.low=!0,yield*et(1,e=>{R.height=-.42*e,R.shift=.34*e}),yield*B(.25);let c=0;yield*et(.95,e=>{R.shift=.34+.1*e,R.lid=1-.72*e,o.nudge(-n.x*(e-c)*2.6,-n.z*(e-c)*2.6),c=e}),yield*B(.5);let l=b(2.6,3.4);o.nudge(n.x*l,n.z*l),a.puff(o.top(new q)),yield*et(.4,e=>{R.shift=.44-.3*e}),yield*B(.35),R.low=!1,R.gaze=null,R.yaw=w.yaw.value+x(.5);let u=x(.2);yield*et(.9,e=>{R.height=-.42*(1-e),R.shift=.14*(1-e),R.pitch=.12*e,R.roll=u*e,R.lid=.28+.3*e}),yield*B(.7),R.lid=1,R.eye=1.25,we(),yield*B(.5),R.roll=0,yield*B(.4)},*greet(){R.yaw=S,R.pitch=.5,R.face=S,R.fuss=!0,R.neck=.1,yield*B(1);let e=x(.24);R.roll=e,R.eye=1.3,yield*B(1.05),we(!0),yield*B(.45),R.roll=-e*.8;let t=new q,n=Math.sign(e)*.55;for(let e=0;e<1.35;)R.paw=nt(1.05,n+.12*Math.sin(e*10),1.12+.07*Math.cos(e*10),t),e+=yield;R.paw=null,yield*B(.35),R.roll=0,R.pitch=.16,yield*B(.17),R.pitch=.5,Se(1),yield*B(.7)},*watch(){Se(1.2),R.neck=.11,R.eye=1.35;let e=.5;for(;j.on;){let t=ye.distance<.6;R.shift=t?-.06:.17,R.height=t?-.1:0,R.fuss=!0,(R.face===null||Math.abs(ob(w.yaw.value-R.face))>.5)&&(R.face=w.yaw.value);let n=yield;(e-=n)<0&&(R.roll=y()<.25?0:-Math.sign(R.roll||y()-.5)*b(.2,.36),R.neck=b(.06,.2),e=b(.55,1.25))}yield*B(.25)},*shrug(){R.yaw=w.yaw.value,R.pitch=-.3,R.height=-.12,yield*B(.45),we(),R.yaw=w.yaw.value+x(b(.8,1.3)),R.pitch=0,yield*B(.65),R.height=0,de=.4,yield*B(.5)},*bored(){let e=R.yaw=w.yaw.value,t=x(1);R.pitch=.05,yield*et(.25,e=>{R.lid=1-.5*e}),yield*B(.2),yield*et(.4,e=>{R.height=-.13*e,R.pitch=.05-.25*e}),we(),R.yaw=e+t*1.5,R.face=R.yaw,R.fuss=!0,R.pitch=0,yield*B(.4),R.yaw=e+t*.7,yield*B(.3),R.yaw=e+t*1.7,R.lid=1,R.height=0,yield*B(.15)},*guilt(e=!0){if(!ee().length)return;let t=new q,n=new q().copy(ee()[0]),r=e=>{R.gaze=t.copy(e),t.y+=.4};r(n),e&&(R.eye=1.7,R.shift=-.36,R.height=.1,Se(3.4),yield*B(.42),R.gaze=null,R.yaw=S,R.pitch=.4,R.shift=-.1,R.height=0,de=.4,yield*B(.36)),R.eye=1.6;let i=ee();if(i.length>1)for(let e of[i.at(-1),i[0],i[Math.floor(i.length/2)]])r(e),Se(1.2),yield*B(.17);R.gaze=t;let a=new q,c=new q,l=x(1),u=null,d=()=>{R.paw=u=null,R.shift=R.height=R.roll=0},f=new Map,p=[],h=(e,t)=>{f.set(e,(f.get(e)??0)+1),f.get(e)>=t&&P.set(e,e.seed)};for(let e;e=ee()[0];){let t=e.seed,i=()=>!e.burning||e.seed!==t,f=Math.atan2(z.x-e.x,z.z-e.z),m=1/0;for(let t=0;t<16;t++){let n=f+Math.ceil(t/2)*.39*(t%2?1:-1);c.set(e.x+Math.sin(n)*1.02,0,e.z+Math.cos(n)*1.02);let r=Math.max(0,(Math.sin(n)*s.x+Math.cos(n)*s.z)/Math.hypot(s.x,s.z)+.35),i=Math.ceil(t/2)*.39+2*r+(Ee(c)?0:1.6)+(p.some(e=>ab(e,c)<.5)?4:0);i<m&&o.every(e=>e.gap(c.x,c.z)>.03)&&(m=i,a.copy(c))}if(m===1/0){P.set(e,t);continue}r(e),n.copy(e);let g=ab(a,z)>1.6;R.face=Math.atan2(a.x-e.x,a.z-e.z),R.fuss=!g;let _=.1,v=yield*rt(tt(a,g?5.4:3.2,g?.14:.08,i,1),e=>{(_-=e)<0&&(Se(.8),_=b(.2,.32))});R.fuss=!1,i()?ab(e,z)<1.25&&(u=yield*at(e,l,i,2,2),ee().length&&d()):!v&&(ab(e,z)>1.18||ab(e,z)<.45)?(p.push(a.clone()),h(e,4)):(R.face=Math.atan2(z.x-e.x,z.z-e.z),T.shift.velocity+=.9,u=yield*at(e,l,i,3+Math.floor(y()*2),7),ee().length&&d(),i()||(p.push(a.clone()),h(e,4)))}if(R.face=null,u){R.gaze=t.copy(u),t.y+=.1,R.eye=1.7,yield*B(.5);let e=u.y;u.quick=9,yield*et(.55,t=>{u.y=e+.5*t,R.height=-.17-.1*t,R.shift=.2-.02*t,R.roll=-.15*l-.1*l*t}),yield*B(.45),d(),yield*B(.18)}else t.copy(n).y+=.15,R.gaze=t,yield*B(.5);R.gaze=null,R.yaw=w.yaw.value,R.eye=1.25,yield*et(.5,e=>{R.height=.15*e,R.pitch=.24*e,R.shift=-.1*e}),yield*B(.12),m?.(`relief`),yield*et(1.05,e=>{R.height=.15-.51*e,R.pitch=.24-.56*e,R.shift=-.1+.12*e,R.lid=1-.72*e,R.eye=1.25-.25*e}),yield*B(.75),R.yaw=C(),yield*et(.55,e=>{R.height=-.36+.36*e,R.pitch=-.32+.4*e,R.lid=.28+.72*e,R.shift=.02*(1-e)}),we(!0),Se(1.5),yield*B(.8),R.pitch=0},*stack(e){if(!e)return;let{pile:t}=l,n=e=>B(e*.42),i=new q,a=new q,c=Math.atan2(s.x,s.z),u=o.find(e=>ab(e.center,t)<.01),d=e=>{let t=1/0;for(let n=0;n<24;n++){let r=n*Math.PI/12;a.set(e.x+Math.sin(r)*1.36,0,e.z+Math.cos(r)*1.36);let o=1.7*Math.max(0,Math.cos(r-c)+.25)+.3*ab(a,z);o<t&&Te(a,.03)&&(t=o,i.copy(a))}return t<1/0},f=e=>sb((e-Z(z.x,z.z)-.1)/1.05,0,1);function*p(e){R.past=u;let t=i.clone().sub(e).setY(0).normalize();R.fuss=!0,yield*tt(a.copy(e).addScaledVector(t,.76),1.5,.05)}function*m(){yield*tt(a.copy(i),1.8,.1),R.past=null}let h=e=>Math.atan2(z.x-e.x,z.z-e.z),_=new q;try{R.gaze=e.position,R.roll=x(.22),R.eye=1.3,yield*n(.8),R.roll=0;let a=0;for(let o=0;o<2&&e;o++){if(!d(e.position)||(R.gaze=e.position,R.eye=1.15,!(yield*tt(i,3.4,.05))))return;R.face=h(e.position),R.fuss=!0,R.neck=.08,R.roll=x(.14),yield*n(.6),yield*p(e.position),R.face=h(e.position),R.roll=R.neck=0,R.squint=!0;let s=f(e.position.y);if(R.nod=G.lerp(-.5,-.14,s),R.low=!0,R.height=G.lerp(-.42,.05,s),g.out=G.lerp(.95,.4,s),g.gap=.36,yield*n(.35),R.grip=e.position,!(yield*V(.06))||(g.hold(e),R.grip=null,yield*n(.3),R.shift=-.1,R.height=-.34,yield*n(.22),R.squint=!1,R.shift=0,R.nod=.1,R.height=0,R.low=!1,g.out=.3,Se(.8),yield*n(.6),R.past=null,!d(t)))return;R.gaze=null,R.nod=.02;let c=!a&&y()<.22?b(.6,1.6):1/0,u=0,v=tt(i,3,.04),S=v.next();for(;!S.done&&u<c;){let e=yield;u+=e,R.roll=.05*Math.sin(ue*7),S=v.next(e)}if(R.roll=0,!S.done){let t=r.flock.filter(e=>ab(e.position,z)<6)[0];R.goal=null,R.nod=null,R.gaze=t?.position??null,t||(R.yaw=w.yaw.value+x(1)),R.eye=1.5,R.neck=.1,yield*n(.55),g.gap=.38,g.drop(),l.release(e),yield*n(.6),R.neck=0,R.gaze=e.position,R.height=-.2,R.eye=.7,g.rest(),yield*n(1),we(!0),R.height=0,a++,o--;continue}if(!S.value)return;let C=l.placed(),T=l.seat(C,new q);R.face=h(t),R.yaw=null,R.gaze=T,yield*p(t),R.face=h(t),R.fuss=!0,R.low=C<3;let E=f(T.y);if(R.nod=G.lerp(-.46,-.1,E),R.height=G.lerp(-.3,.1,E),R.neck=.06*C,R.eye=.9,g.out=G.lerp(.85,.36,E),_.copy(T),_.y+=.2,R.grip=_,yield*n(.5),!(yield*V(.07,3)))return;R.squint=R.still=!0,yield*n(.4);for(let e=0;e<.75;){let t=yield;e+=t,_.y=T.y+.2*(1-G.smoothstep(e,0,.7))}if(yield*V(.035,1.2),g.gap=.37,g.drop(),l.place(e),yield*n(.5),_.y+=.42,yield*n(.65),R.grip=null,R.squint=R.still=R.low=!1,R.nod=null,R.height=0,R.shift=-.16,R.neck=0,g.rest(),R.gaze=T,R.eye=1.15,R.shift=0,yield*m(),R.face=h(t),yield*n(.3),C>2&&y()<.16){l.topple(),R.eye=1.6,R.shift=-.25,Se(1.8),yield*n(.9),R.shift=0,R.height=-.36,R.eye=.55,R.gaze=null,R.pitch=-.42,yield*n(1.7),we(!0),yield*n(.6);return}R.shift=0,e=l.next(z)}let o=l.seat(Math.max(0,l.placed()-1),new q);R.gaze=o,R.neck=.12,R.roll=.24,R.height=-.08,yield*n(.9),R.roll=-.22,R.height=.03,yield*n(.8),R.roll=R.height=0,R.eye=1.4,de=.6,Se(1.5),yield*n(1.2)}finally{g.drop(),g.rest(),l.release(e)}},*home(){let e=Math.atan2(z.x,z.z),t=new q;for(let n=0;n<30;n++){let r=e+b(-.5,.5)*(1+n*.1),i=b(7,11.5);if(t.set(Math.sin(r)*i,0,Math.cos(r)*i),Te(t,.2))break}yield*B(.4),yield*tt(t,2.6,.4),yield*B(.4)},*romp(){let{x:e,z:t,radius:n}=T3,r=new q,i=new q(e,Z(e,t)+.6,t),a=Math.atan2(z.x-e,z.z-t),o=(n,i)=>r.set(e+Math.sin(n)*i,0,t+Math.cos(n)*i),s=e=>{for(let t=0;t<15;t++){let n=a+Math.ceil(t/2)*.35*(t%2?1:-1);if(Te(o(n,e),.1))return a=n,!0}return!1};if(!s(n+.7)||(R.gaze=i,R.eye=1.25,!(yield*tt(r.clone(),2.3,.2))))return;R.face=Math.atan2(z.x-e,z.z-t),R.eye=1.5,R.roll=x(.2),yield*B(.8),R.roll=0,R.height=-.28,R.lean=.1,R.fuss=!0,de=.75,yield*B(.8),R.gaze=null,R.height=R.lean=0,R.fuss=!1,Se(2.4);let c=3+Math.floor(y()*2);for(let e=0;e<c;e++){if(a+=Math.PI+x(b(.35,.95)),!s(e===c-1?n*.35:n*.85))continue;let t=tt(r.clone(),b(3.3,3.9),.35),i=t.next();for(let e=.3;!i.done;){let n=yield;(e-=n)<0&&(Se(2.5),e=b(.45,.8)),i=t.next(n)}T.shift.velocity+=1.6,T.height.velocity-=1.5,T.lean.velocity+=1.1,yield*B(b(.12,.3))}let l=new q;R.face=S+.35,R.eye=1.5,R.neck=.1,R.gaze=l;let u=new q;for(let e=0;e<3.8;)l.set(z.x+.5+e*.75,Z(z.x,z.z)+1.7+e*.5,z.z+1.3-e*.3),R.roll=.14*Math.sin(e*1.3),R.paw=e>.9&&e<2.7?nt(1.15,.45,1.05+.16*Math.sin((e-.9)*7),u):null,e+=yield;if(R.paw=null,R.roll=0,R.gaze=null,R.yaw=w.yaw.value,y()<.65){R.pitch=.35,R.squint=!0,R.shift=-.12,yield*B(.5),R.pitch=.55,R.neck=.2,R.shift=-.2,yield*B(.45),R.pitch=-.5,R.neck=0,R.shift=.45,R.height=-.25,T.lean.velocity+=3,yield*B(.1);let e=new q(z.x-Math.sin(w.yaw.value)*1.5,0,z.z-Math.cos(w.yaw.value)*1.5);f.puff(e,1.5,-Math.sin(w.yaw.value)*4.5,-Math.cos(w.yaw.value)*4.5),yield*B(.35),R.squint=!1,R.shift=R.height=0,R.pitch=.2,R.eye=1.5,Se(1.2),yield*B(.4),we(!0)}de=.6,yield*B(.9)},*mirror(e){if(!e)return;let{stand:t,toward:n,water:r}=e;if(R.gaze=r,R.eye=1.4,R.roll=x(.16),yield*B(.6),R.roll=0,!(yield*tt(t,1.7,.08)))return;let i=Math.atan2(-n.x,-n.z);R.face=i,R.gaze=r,R.lean=.12,R.height=-.12,R.neck=.1,yield*B(1.1),we(),yield*B(.45);let a=x(1);R.eye=1.5,R.roll=.52*a,yield*B(.95),R.roll=-.52*a,yield*B(.8),R.roll=0,R.still=!0,yield*B(.55),R.height=-.48,yield*B(.3),R.height=.16,yield*B(.55),R.still=!1,R.height=-.04,R.lean=0,R.gaze=null,R.yaw=i+a*1.05,R.pitch=.08,R.eye=1,yield*B(1.25),R.yaw=null,R.gaze=r,R.eye=1.65,yield*B(.24),m?.(`startled`),Se(3.6),T.shift.velocity-=5,ne.x.velocity-=n.x*4.5,ne.z.velocity-=n.z*4.5,R.shift=-.45,R.height=.12,R.neck=.16,we(!0),yield*B(.95),R.shift=.3,R.height=-.3,R.lean=.14,R.neck=.06,R.roll=.2*a,yield*B(.95);let o=new q,s=nt(1.3,.3*a,.42,o).clone();R.paw=o.copy(s),yield*B(.6),yield*et(.4,e=>{o.y=s.y-.36*e}),p?.push(o.x,o.z,.2,1.5),h?.(o),yield*B(.12),R.paw=null,R.roll=0,R.eye=1.6,R.shift=-.36,R.height=.05,Se(2.4),yield*B(1.3),R.shift=.06,R.lean=.12,R.height=-.16,R.roll=-.4*a,yield*B(1.2),m?.(`happy`),R.roll=0,R.height=-.05,de=.8,Se(1.3),yield*B(.9)},*bump(){let{base:e,crown:t}=u,n=u.obstacle.radius+.06,r=new q,i=new q,a=1/0,o=Math.atan2(s.x,s.z);for(let t of[-1,1])for(let s of[1.35,1.55,1.75]){let c=o+t*s,l=new q(e.x-Math.sin(c)*n,0,e.z-Math.cos(c)*n),u=ab(l,z);u<a&&Te(l,.05)&&(a=u,i.copy(l),r.set(Math.sin(c),0,Math.cos(c)))}if(a===1/0||(R.gaze=t,R.roll=x(.16),yield*B(.6),R.roll=0,!(yield*tt(i,2.2,.06))))return;R.face=Math.atan2(-r.x,-r.z),R.neck=.1,yield*B(1.1),R.gaze=null,R.neck=0,R.yaw=R.face,R.fuss=!0;let c=y()<.4?2:1;for(let e=0;e<c;e++)R.pitch=-.22,R.height=-.16,R.shift=-.3,yield*B(.42),R.shift=.72,T.shift.velocity+=4.4,yield*B(.15),u.bump(r.x,r.z,e?1.5:1),T.shift.velocity=-3.4,R.shift=0,R.squint=!0,yield*B(.3),R.squint=!1;R.height=0,R.gaze=t,R.eye=1.45,yield*B(.7);for(let e=0;e<3;e++)u.over(k),yield*B(.35);yield*B(.4),R.gaze=null,R.still=!0,R.yaw=C(),R.pitch=.08,R.eye=.85,yield*B(1.5),we(!0),yield*B(.5),yield*it()},*nap(){F=!1;let{base:e}=u,t=new q,n=Math.atan2(s.x,s.z),r=x(1),i=[r,-r].find(r=>{let i=n+r*b(.5,.85);return Te(t.set(e.x+Math.sin(i)*2,0,e.z+Math.cos(i)*2),.05)});if(!i||(R.slow=!0,!(yield*tt(t,1.4,.1))))return;let a=S-i*.45;R.face=R.yaw=a,R.pitch=.1,yield*B(1.2),R.fuss=!0,R.nod=-.35;let o=x(1);for(let e=0;e<4;e++)R.face=R.yaw=a+o*(e+1)*Math.PI/2,R.height=-.05-.03*e,yield*B(.62);R.nod=null,R.face=R.yaw=a,yield*B(.5),R.low=!0,R.height=-.3,R.eye=.8,yield*B(.9),we(),R.height=-.76,R.pitch=-.2,R.lid=.45,yield*B(1.4),R.lid=.75,yield*B(.5),R.lid=.07,R.eye=.5,R.roll=i*.13,R.still=!0;let c=b(10,14)*(1+.4*(v?.night.value??0)),l=b(3,6);F=!0;for(let e=0;e<c;){R.height=-.75+.035*Math.sin(e*1.35);let t=yield;e+=t,l>0&&(l-=t)<=0&&u.over(k,2.2)}F=!1,R.slow=!1,R.lid=1,R.eye=1.6,R.roll=0,R.height=0,R.pitch=.1,Se(1.9),yield*B(.5),R.yaw=a+.9,yield*B(.55),R.yaw=a-.8,yield*B(.6),R.yaw=a,R.pitch=0,R.eye=1,yield*B(.6),R.low=!1,R.slow=!0,R.height=-.4,R.shift=-.34,R.lean=.24,R.pitch=.2,R.lid=.5,R.paw=nt(1.55,.45,.2),yield*B(1.25),R.paw=null,R.slow=!1,R.lid=1,R.height=R.shift=R.lean=0,Se(1),yield*B(.4),yield*it()},*play(){let{way:e,seat:t,rest:n}=d,r=new q,i=new q,a=new q,o=(t,i)=>r.copy(n).setY(0).addScaledVector(e,t*i),s=ab(z,o(1,2))<ab(z,o(-1,2))?1:-1,c=[s,-s].find(e=>Te(o(e,1.42),.02));if(!c)return;o(c,1.42),i.copy(e).multiplyScalar(-c);let l=e=>{a.copy(n).addScaledVector(i,e).y=t.y+.04};function*u(e,t){let n=d.along(i)-.5;l(n),R.paw=a;for(let r=0;r<t;){let i=Math.min(1,r/t);l(n+(e-n)*i*i*(3-2*i)),R.shift=-.1+.3*i,r+=yield}yield*B(.06),R.paw=null,R.shift=-.12}if(R.gaze=t,R.roll=x(.16),yield*B(.4),R.roll=0,!(yield*tt(r,2.2,.05)))return;R.face=Math.atan2(e.x*c,e.z*c),R.fuss=!0,yield*B(.45),R.fuss=!1,R.shift=-.12,yield*B(.25),yield*u(-.16,.5),R.eye=1.45;let f=[.12,.34,.5].slice(+(y()<.4));for(let e of f){for(let e=0;e<3.2&&!((e+=yield)>.5&&d.along(i)<-.04&&d.pace(i)>-.06););yield*u(e,.34),Se(.8)}let p=ue;R.gaze=null,R.yaw=R.face+x(1.3),R.pitch=.06,R.eye=1.3,R.shift=0,R.height=-.12,R.goal=o(c,1.2),R.speed=.9,R.reach=.03;for(let e=0;e<3&&L<p;)R.roll=.14*Math.sin(e*4),e+=yield;R.goal=null,R.roll=0,L>=p&&(R.squint=!0,yield*B(.35),R.squint=!1,R.gaze=t,R.eye=1.6,R.height=0,yield*B(.5),R.neck=.1,yield*tt(o(c,2.5),2,.1),R.gaze=null,R.neck=0),de=.6,Se(1.2),yield*B(.8)},*brace(){let e=new q;R.yaw=Math.atan2(_.direction.x,_.direction.z),R.pitch=.02,R.height=-.3,R.lean=.16,R.shift=.14,R.fuss=!0,R.eye=.75;let t=0;for(;_.at(z)>.42&&t<4;)R.roll=.05*Math.sin(ue*23),t+=yield;R.roll=0,R.lean=R.shift=0,R.height=-.06,R.eye=1.3,R.gaze=e;for(let t=0;t<1.3;){let n=4+t*6;e.set(z.x+_.direction.x*n,Z(z.x,z.z)+2.2,z.z+_.direction.z*n),t+=yield}de=.6,Se(1.2),yield*B(.7)},*settle(){R.height=-.13,R.fuss=!0,yield*B(.4),we(),R.height=0,yield*B(.4)}},H=[`stroll`,`scan`,`pause`,`follow`,`watch`,`shrug`,`bored`,`settle`,`brace`,`home`,`greet`];function st(e,...t){le?.run.return(),xe(),e!==`follow`&&(ae=null),H.includes(e)||(se=e),M[e]=ue;let n=ot[e](...t);le={name:e,run:n},n.next().done&&(le=null)}function ct(){let e=new q(s.x,0,s.z).normalize();return x3.filter(e=>e.rx>1).map(t=>{let n=1/Math.hypot(e.x/t.rx,e.z/t.rz),r=new q(t.x,0,t.z),i=r.clone().addScaledVector(e,-n-1.12),a=r.clone().addScaledVector(e,-n*.3);return a.y=Z(a.x,a.z),{stand:i,toward:e,water:a}}).filter(({stand:e})=>ab(e,z)<9&&Te(e,.02)).sort((e,t)=>ab(e.stand,z)-ab(t.stand,z))[0]}let U={romp:{chase:2.4,mirror:1.8,nap:.3},chase:{sniff:1.5,mirror:1.5,romp:1.5,nap:.4},sniff:{chase:2.4,romp:1.4},mirror:{romp:1.5,stack:1.6,chase:1.6,nap:.4},bump:{play:2.4,nap:1.6,chase:.8},play:{bump:1.6,nap:1.8,stack:1.3},stack:{sniff:1.4,mirror:1.5,chase:1.4,nap:1.5},nap:{play:1.5,mirror:1.6,sniff:1.4,bump:.3},guest:{chase:4,sniff:1.4}};function lt(e,{at:t,with:n}){let r=(e,t,n)=>new q(e,Z(e,t)+n,t),i=new q(s.x,0,s.z).normalize();return e===`mirror`?{at:t,near:1.5,over:n.water.clone().setY(n.water.y+.8),look:n.water}:e===`sniff`?{at:t,near:2.3,over:r(t.x,t.z,1.3),look:r(t.x,t.z,.7)}:e===`romp`?{at:t,near:T3.radius+1.2,over:r(t.x,t.z,1.3),look:r(t.x,t.z,.6)}:e===`play`?{at:t,near:2.7,over:r(t.x,t.z,1.8),look:d.seat}:{at:t,near:3.1,over:r(t.x+i.x*1.7,t.z+i.z*1.7,2.3),look:u.crown}}let ut=()=>r.flock.find(e=>e.seat&&(e.state===`perch`||e.position.distanceTo(k)<1.8)),dt=n.getObjectByName(`Light`),ft=n.children.find(e=>e.isSprite),pt={emissive:dt.material.emissiveIntensity,glow:ft.material.opacity,size:ft.scale.x},mt=n.getObjectByName(`Aerial`),ht=new si;ht.position.copy(mt.position).y-=.228,mt.position.set(0,.228,0),n.add(ht),ht.add(mt);let gt=lb(0,3.4,.13),_t=lb(0,3.4,.13),vt=new uc(new hu(.17,.2,1,8),new sp({color:4208468,roughness:.7,...s2}));vt.castShadow=!0,t.add(vt);let W=n.position.clone(),yt=new ln,bt=new mr(0,0,0,`YXZ`),xt=new q,St=new q,Ct=!1,wt=e=>n.localToWorld(e.set(-.1,.95,-.25)),Tt=0;return{pose:E,velocity:D,attention:j,play:st,reflecting:ct,get seat(){return Tt>1.2&&(le?.name===`guest`||ue-(M.guest??-99)>45)?wt:null},heading:c,lantern:1,get asleep(){return F&&!be&&le?.name===`nap`},get activity(){return be?`controlled`:le?.name??`idle`},update(e,t,a,s,c=0){if(ue+=e,z=t,ye=a,Ct?n.localToWorld(k.set(0,.39,0)):k.copy(z).setY(1.8),(s!==be||ue===e)&&(be=s,le?.run.return(),le=null,xe(),de=0,j.on=!1,j.familiarity=j.bored=0,s?(Se(1.2),T.eye.velocity+=26):(ue>1&&(M.greet??=ue),st(`settle`))),be)D.set(0,0,0),E.calm=0,E.fuss=!1;else{if(le?.name===`guilt`||le?.name===`brace`&&!j.called?j.on=!1:function(e){j.familiarity=Math.max(0,j.familiarity+(j.on?e:-e*1.3)),j.travel+=ye.travel,j.called=Math.max(0,j.called-e);let t=ye.present&&ye.distance<(j.on?2.5:1.7)||j.called>0;if(j.bored>0)j.bored-=t&&ye.still<1?e:e*2.5,j.bored<=0&&(j.travel=0);else if(j.on)j.familiarity>j.limit&&!j.called?(j.on=!1,j.near=j.familiarity=0,j.bored=b(26,38),j.limit=b(1.6,2.2),le&&le.name!==`watch`||st(`bored`)):(j.away=t?0:j.away+e,j.away>.7?j.on=!1:ye.still>j.patience&&(j.on=!1,j.travel=0,le&&le.name!==`watch`||st(`shrug`)),j.on||(j.near=0));else{j.fresh=t?0:(j.fresh??0)+e,j.fresh>6&&(j.limit=3);let n=j.limit===3||!le||[`scan`,`stroll`,`pause`].includes(le.name);t&&n&&ye.still<.15&&j.travel>.5?j.near+=e:j.near=0,j.near>.07&&(j.on=!0,j.away=0,j.patience=b(2,3))}}(e),le?.name!==`guilt`&&ee().length)j.on=!1,st(`guilt`,!!N),N=null;else if(_?.at(z)>.5&&![`brace`,`guilt`].includes(le?.name))j.on=!1,le&&ue-M[le.name]<8&&delete M[le.name],st(`brace`);else if(j.on&&le?.name!==`watch`)st(`watch`);else if(![`guest`,`nap`,`stack`].includes(le?.name)&&!j.on&&ue-(M.guest??-99)>45&&ut())st(`guest`,ut());else if(!le)M.greet===void 0?st(`greet`):(te-=e)<0&&function(){if(Math.hypot(z.x,z.z)>14.6)return st(`home`);let e=e=>ue-(M[e]??-99),t=(t,n,r)=>M[t]===void 0?Number(ue>n):G.smoothstep(e(t),r*.55,r*1.2),n=ue>12&&l?.next(z),a=ct(),o=r.flock.filter(e=>![`dance`].includes(e.state)&&!e.fear&&!e.seat&&ab(e.position,z)<6&&Math.hypot(e.position.x,e.position.z)<13).sort((e,t)=>ab(e.position,z)-ab(t.position,z)),s=o[0],c=i.filter(e=>e.length>.66&&e.health===1&&re.every(t=>ab(t,e)>3)&&ab(e,z)>1.5&&ab(e,z)<7&&ab(e,T3)>T3.radius+1.6&&Math.hypot(e.x,e.z)<13).sort((e,t)=>ab(e,z)-ab(t,z))[0],p={romp:f?.ripeness>.55&&{at:T3,want:t(`romp`,5,115)},mirror:a&&{at:a.stand,want:t(`mirror`,10,120),with:a},bump:u&&{at:u.base,want:t(`bump`,14,120)},play:d&&{at:d.rest,want:t(`play`,22,130)},stack:n&&{at:n.position,want:.8*t(`stack`,14,105),with:n},nap:u&&{at:u.base,want:.45*t(`nap`,110,260)},sniff:c&&{at:c,want:.8*t(`sniff`,4,75)},chase:s&&{at:s.position,want:.7*t(`chase`,3,62),with:s}},m=0;for(let[e,t]of Object.entries(p))t&&(t.score=t.want*(U[se]?.[e]??1)/(1+(ab(t.at,z)/5.5)**2),e===se&&(t.score=0),m+=t.score**1.4);if(ce<2&&oe<=0||m<(ce<2?.05:.004)){let t=Object.entries(p).filter(([e,t])=>t&&e!==`chase`&&e!==se&&t.want>.3&&ab(t.at,z)>3).sort((e,t)=>t[1].want*(.6+y()*.4)-e[1].want*(.6+y()*.4))[0],n=[`pause`,`scan`,`stroll`].filter(t=>e(t)>8&&!(t===`pause`&&e(`pause`)<30)&&!(t!==`stroll`&&e(`bored`)<6)),r=m<.05&&ce<1?`stroll`:n[Math.floor(y()*n.length)]??`stroll`;return ce++,(y()<.7||ce>1)&&(oe=2+Math.floor(y()*3)),st(r,r===`stroll`?t?.[1].at:void 0)}let h=y()*m,[g,_]=Object.entries(p).find(([,e])=>e?.score&&(h-=e.score**1.4)<=0)??[];if(!g)return st(`stroll`);oe--,ce=0;let v=ab(_.at,z),b=g!==`chase`&&g!==`stack`&&g!==`nap`&&v>2.8&&v<13&&e(`follow`)>30&&e(`chase`)>8&&o.find(e=>ab(e.position,z)<5.8&&ab(e.position,z)>.9);b&&y()<.85?(st(`follow`,b,lt(g,_)),le&&(ae={name:g,with:_.with??(g===`sniff`?_.at:void 0)})):st(g,_.with??(g===`sniff`?_.at:void 0))}();else if(le.run.next(e).done){let e=ae;te=e||le.name===`bored`?.05:oe>0?b(.12,.45):b(.6,1.4),le=null,e?(xe(),st(e.name,e.with)):xe()}if(function(e){let t=R.yaw??w.yaw.value,n=R.pitch??0,r=.05,i=j.on?ye.point:R.gaze;if(i){let e=i.x-k.x,a=i.z-k.z;t=Math.atan2(-e,-a),n=Math.atan2(i.y-k.y,Math.max(.25,Math.hypot(e,a))),r=j.on?.025:.1}else if(R.yaw===null&&D.length()>.4){if(_e.timer-=e,_e.timer<0){let e=y()<.4;_e={yaw:e?x(b(.4,.95)):0,pitch:e?b(-.15,.2):-.12,timer:e?b(.5,.9):b(.9,2)}}t=Math.atan2(-D.x,-D.z)+_e.yaw,n=_e.pitch}else R.yaw===null&&(t=A.yaw);R.nod!==null&&!j.on&&(n=R.nod),n=sb(n,-.55,.56);let a=Math.hypot(ob(t-A.yaw),n-A.pitch);a>r&&(a>1&&Ce.age>1&&we(),A.yaw=t,A.pitch=n);let o=R.slow?.28:1;w.yaw.step(e,w.yaw.value+ob(A.yaw-w.yaw.value),o),w.pitch.step(e,A.pitch,o),w.roll.step(e,R.roll)}(e),O.set(0,0,0),R.goal){let e=ab(R.goal,z)-R.reach;if(e>0){let t=function(e){let t=Math.atan2(e.x-z.x,e.z-z.z),n=Math.min(3,ab(e,z)),r=t,i=1/0;for(let e=0;e<19;e++){let a=Math.ceil(e/2)*.3*(e%2?1:-1),s=t+a,c=Math.abs(a)+.3*Math.abs(ob(s-ve));if(c>=i)continue;let l=Math.sin(s),u=Math.cos(s);o.every(e=>{if(e===R.past)return!0;let t=e.gap(z.x,z.z);for(let r=.25;r<=n;r+=.25){let n=e.gap(z.x+l*r,z.z+u*r);if(n>3)return!0;if(n<Math.min(.04,t-.002))return!1}return!0})&&(r=s,i=c)}return ve=r}(R.goal);O.set(Math.sin(t),0,Math.cos(t)).multiplyScalar(Math.max(.35,R.speed*Math.min(1,e/.8)))}}D.lerp(O,1-Math.exp(-6*e)),D.length()>.3?this.heading=Math.atan2(-D.x,-D.z):R.face!==null&&(this.heading=R.face);let t=1-.55*G.smoothstep(D.length(),2.2,3.6);E.calm+=(t-E.calm)*(1-Math.exp(-8*e)),E.fuss=R.fuss}let p=be?0:sb(R.lean-w.pitch.value*.38,-.28,.34);if(Tt=!be&&!j.on&&[`scan`,`pause`,`greet`,`guest`,`settle`,`nap`].includes(le?.name)&&D.length()<.05?Tt+e:0,R.grip&&!be){let t=Math.sin(w.yaw.value),n=Math.cos(w.yaw.value),r=R.grip.x-g.point.x,i=R.grip.z-g.point.z;he.height=sb(he.height+3.4*e*(R.grip.y-g.point.y),-.76-R.height,.24-R.height);let a=R.height+he.height,o=R.grip.y-g.point.y;(o>.02&&a>-.12||o<-.02&&a<-.7)&&(g.out=sb(g.out-o*4*e,.12,1)),he.shift=sb(he.shift+3.4*e*(-r*t-i*n),-.4,sb(.75+.5*a,.42,.7))}else he.height*=Math.exp(-4*e),he.shift*=Math.exp(-4*e);T.height.step(e,R.height+he.height-.2*c),T.lean.step(e,p),T.shift.step(e,R.shift+he.shift-.12*c);let m=Math.abs(w.pitch.value+T.lean.value);T.neck.step(e,R.neck+(be?0:.5*m+.25*Math.abs(w.roll.value))),ge+=((R.still||be?0:1)-ge)*(1-Math.exp(-5*e)),de=Math.max(0,de-e),me+=((R.low&&!be?-.8:-.52)-me)*(1-Math.exp(-5*e)),E.height=sb(T.height.value,me,.26)+.02*ge*Math.sin(ue*2.1),fe=c,E.twist=Math.sin(ue*25)*.085*Math.min(1,de*5);let h=-Math.sin(w.yaw.value),v=-Math.cos(w.yaw.value);E.tilt.set(v,0,-h).multiplyScalar(T.lean.value),E.shift.set(h,0,v).multiplyScalar(T.shift.value),E.shift.x+=sb(ne.x.step(e,0),-.34,.34),E.shift.z+=sb(ne.z.step(e,0),-.34,.34),E.paw=be||j.on&&le?.name!==`watch`?null:R.paw,E.paw&&(O.set(E.paw.x-z.x,0,E.paw.z-z.z).normalize(),E.shift.addScaledVector(O,-.1))},regret(){N=!0,P.clear()},bonk(e){I=1,T.shift.velocity-=4.6,T.lean.velocity-=2.4,T.height.velocity-=1.2,we(!0)},shove(e,t){if(ue-L<.5)return;L=ue;let n=Math.min(t,2.6);ne.x.velocity-=e.x*n*1.5,ne.z.velocity-=e.z*n*1.5,I=Math.max(I,Math.min(.7,n*.35)),we()},recoil(){T.shift.velocity-=6.5,T.lean.velocity-=3.6,T.height.velocity-=1.6},aim(e,t,n=36){w.yaw.velocity=w.pitch.velocity=w.roll.velocity=0;let r=w.yaw.value;t!==null&&(w.yaw.value+=ob(t-w.yaw.value)*(1-Math.exp(-n*e)));let i=Math.exp(-22*e);w.pitch.value*=i;let a=sb(ob(w.yaw.value-r)/e*.035,-.16,.16);w.roll.value+=(a-w.roll.value)*(1-Math.exp(-10*e)),A.yaw=w.yaw.value,A.pitch=0},apply(e,r){let i=sb(T.neck.value,-.015,.34);n.position.copy(W).y+=i,r||(I=Math.max(0,I-e*.95),yt.setFromEuler(bt.set(w.pitch.value+.06*I*Math.sin(ue*31),w.yaw.value,w.roll.value+.2*I*I*Math.sin(ue*19),`YXZ`)),n.quaternion.copy(t.quaternion).invert().multiply(yt)),vt.scale.y=i+.16,vt.position.y=W.y-.1+vt.scale.y/2,g?.update(e),Ce.age>.17&&Ce.again&&we(),Ce.age+=e,Ce.next-=e,Ce.next<0&&!be&&!R.still&&(we(y()<.2),Ce.next=b(2.2,6)),pe+=((be?1:R.squint?.42:R.lid)-pe)*(1-Math.exp(-(R.lid<1?4:14)*e));let a=pe*(Ce.age<.17?1-.92*Math.sin(Math.PI*Ce.age/.17):1),o=Math.max(.4,T.eye.step(e,be?1.15+1.5*fe:R.eye));dt.scale.y=a;let s=v?.night.value??0;dt.material.emissiveIntensity=pt.emissive*o*(1+.5*s),this.lantern=a*o,ft.material.opacity=Math.min(1,pt.glow*(.35+.65*a)*(.55+.45*o)),ft.scale.setScalar(pt.size*(.8+.2*o)),n.updateWorldMatrix(!0,!1),n.localToWorld(St.set(0,.8,0)),Ct||xt.copy(St),Ct=!0,k.copy(St),St.sub(xt).divideScalar(e),xt.copy(k);let c=Math.sin(w.yaw.value),l=Math.cos(w.yaw.value),u=-St.x*c-St.z*l,d=St.x*l-St.z*c;ht.rotation.x=gt.step(e,sb(u*.075+St.y*.05,-.6,.6)),ht.rotation.z=_t.step(e,sb(d*.075-w.yaw.velocity*.035,-.6,.6))},poke(){be||(ee().length?T.eye.velocity+=12:(j.on=!0,j.away=0,j.familiarity=j.bored=0,j.limit=3,j.called=2.2,j.patience=b(3,4.5),T.eye.velocity+=18,Se(1),z&&st(`watch`)))}}}var db=(e,t)=>Math.hypot(e.x-t.x,e.z-t.z),fb=e=>Math.atan2(Math.sin(e),Math.cos(e)),pb=G.clamp;function mb(e){let t=new md;t.moveTo(...e[0]);for(let n of e.slice(1))t.lineTo(...n);return new Cf(t).rotateX(-Math.PI/2)}var hb=mb([[0,.02],[.1,.25],[.27,.33],[.33,.22],[.24,.02],[0,-.03]]),gb=mb([[0,.01],[.22,-.01],[.25,-.13],[.15,-.25],[.05,-.16],[0,-.05]]),_b=mb([[.19,.17],[.25,.26],[.3,.22],[.25,.13]]).translate(0,.004,0),vb=new mu(.045,.045,.3),yb=(e,t)=>Math.hypot(e.x-t.x,e.z-t.z),bb=[[0,0],[.035,-.02],[-.03,.03],[.03,.035],[-.035,-.01],[.01,.02]],xb=G.smoothstep,Sb=new yf(.042,0).scale(1,.9,1.3).translate(0,-.005,.055),Cb=new mu(.05,.045,.09).translate(0,.005,-.02),wb=(e,t,n=1.06)=>x3.find(r=>Math.hypot((e-r.x)/r.rx,(t-r.z)/r.rz)<n),Tb=`
  uniform sampler2D waves;
  float levelAt(vec2 p) {
    for (int i = 0; i < ${x3.length}; i++) {
      vec2 g = (p-pools[i].xy)/vec2(${3.6.toFixed(3)},${(48*.05).toFixed(3)})+.5;
      if (all(greaterThan(g,vec2(.01))) && all(lessThan(g,vec2(.99)))) return textureLod(waves,vec2(g.x,(g.y+float(i))/${x3.length}.),0.).r;
    }
    return 0.;
  }
  vec2 slopeAt(vec2 p) {
    vec2 slope = vec2(levelAt(p+vec2(.05,0.))-levelAt(p-vec2(.05,0.)),levelAt(p+vec2(0.,.05))-levelAt(p-vec2(0.,.05)))/.1;
    return slope/(1.+1.4*length(slope));
  }
`,Eb={bloom:18,close:50,ripe:64},e8=new q(b3.x,Z(b3.x,b3.z),b3.z),t8=[[-2.55,3.75,.6,1.42,.62,.25],[2.5,4.05,.15,1.45,.66,.1],[1.2,3.9,2.05,1.15,.5,.45],[-.45,4.6,-1.95,1.45,.68,.2],[-1.5,4.95,-.3,1.4,.72,0],[1.35,5.25,-.25,1.35,.72,.15],[-.1,6,-.1,1.28,.78,0],[-3.55,3.1,-.35,.8,.38,.7],[3.65,3.3,.7,.74,.36,.6],[-.75,3.95,1.35,.85,.4,.35]],n8=[`#f5c552`,`#eda63c`,`#dd7c2f`,`#b9482a`,`#e8b84a`].map(e=>new Y(e));function r8(e,t,n){return{points:[[0,0,0],[t,.42*e,.12*e],[0,.4*e,0],[-t,.42*e,.12*e],[0,e,n*e]],faces:[[0,1,2],[0,2,3],[2,1,4],[2,4,3]]}}function i8(e){let t=[],n=[];for(let{points:r,faces:i,matrix:a}of e){let e=t.length/3;for(let e of r)t.push(...new q(...e).applyMatrix4(a));for(let t of i)n.push(...t.map(t=>t+e))}let r=new mo;return r.setAttribute(`position`,new Ea(t,3)),r.setIndex(n),r.computeVertexNormals(),r}var a8=(e,t,n,r,i,a,o=1)=>new J().compose(new q(e,t,n),new ln().setFromEuler(new mr(r,i,a,`YXZ`)),new q(o,o,o)),o8=G.clamp,s8=.95,c8=27.95,l8=2*Math.PI*c8,u8=l8/Math.round(l8/.62),d8=12,f8=6,p8=.036,m8=.62,h8=new Y(.09,.08,.085),g8=`Hold<br>to fire`,_8=24e3,v8={air:.047,grass:.016,bird:.044,cricket:.008,owl:.016,rumble:.062,roar:.03,spark:.1,note:.095,pad:.0045},Q=(e,t)=>e+Math.random()*(t-e),y8=e=>e[Math.floor(Math.random()*e.length)],b8=e=>Math.min(1,Math.max(0,e||0)),x8=(e,t,n)=>{let r=b8((n-e)/(t-e));return r*r*(3-2*r)},S8=e=>440*2**((e-69)/12);function C8(e){let t=Math.floor(e.sampleRate*.5),n=e.length;for(let r=0;r<e.numberOfChannels;r++){let i=e.getChannelData(r),a=new Float32Array(n+t),o=0,s=0,c=0;for(let e=0;e<a.length;e++){let t=Math.random()*2-1;o=.99765*o+t*.099046,s=.963*s+t*.2965164,c=.57*c+t*1.0526913,a[e]=(o+s+c+t*.1848)*.2}for(let e=0;e<n;e++){let r=e/t;i[e]=r<1?a[e]*Math.sqrt(r)+a[n+e]*Math.sqrt(1-r):a[e]}}return e}function w8(e,t,n,r=.07){let i=_8,a=e(1,Math.max(...t.map(e=>e.at+e.length))+.03,i),o=a.getChannelData(0);for(let{at:e,length:a,tones:s,loud:c=1,flutter:l=0,depth:u=0}of t){let t=Math.floor(e*i),d=Math.floor(a*i),f=Math.min(.45,.022/a),p=0,m=0,h=0;for(let e=0;e<d;e++){let a=e/d,g=a*(s.length-1),_=Math.min(s.length-2,Math.floor(g)),v=g-_,y=v*(.5+v*(1.5-v));m+=(Math.random()-.5-m)*.004,h+=(Math.random()-.5-h)*.35;let b=1+m*.12+u*Math.sin(2*Math.PI*l*e/i);p+=2*Math.PI*1e3*n*(s[_]+(s[_+1]-s[_])*y)*b/i;let x=Math.min(1,a/f,(1-a)/(f*1.8)),S=x*x*(3-2*x)*(.55+.45*Math.sin(Math.PI*a));o[t+e]+=c*S*(Math.sin(p)+r*Math.sin(p*2)+r*.3*Math.sin(p*3)+h*.08)}}return a}var T8={carol(){let e=[],t=0;for(let n=Math.ceil(Q(3,6));n>0;n--){let n=Q(1.95,2.45),r=Q(2.65,3.25),i=Q(.13,.25),a=y8([[n,r,n*1.08],[r,n,r*.94],[n,r],[r,n*1.05,n]]);e.push({at:t,length:i,tones:a,loud:Q(.6,1)}),t+=i+Q(.05,.17)}return e},whistle(){return[{at:0,length:Q(.32,.4),tones:[3.78,3.74,3.7],loud:.8},{at:Q(.47,.53),length:Q(.36,.44),tones:[3.24,3.2,3.19],loud:.7}]},seesaw(){let e=[],t=Q(.29,.35);for(let n=0,r=Math.ceil(Q(2,5));n<r;n++)e.push({at:n*t,length:.085,tones:[4.7,4.55,4.3],loud:.6+.1*n}),e.push({at:n*t+.12,length:.12,tones:[3.3,3.55,3.4],loud:.75+.06*n});return e},chirps(){let e=[],t=0;for(let n=Math.ceil(Q(1,5));n>0;n--)e.push({at:t,length:Q(.05,.085),tones:[3.1,4.9*Q(.92,1.06),3.9,3.2],loud:Q(.5,1)}),t+=Q(.24,.75);return e},trill(){let e=[],t=Q(.066,.085),n=Math.ceil(Q(9,17));for(let r=0;r<n;r++)e.push({at:r*t*Q(.99,1.01),length:t*.62,tones:[5.1,4.4,3.5],loud:.75*Math.sin(Math.PI*(.12+.8*r/n))});return e},tumble(){let e=[],t=0,n=Q(3,3.8);for(let r=Math.ceil(Q(7,12));r>0;r--){let r=Q(.045,.12),i=Q(2.4,4.6);e.push({at:t,length:r,tones:[n,(n+i)/2*Q(.85,1.2),i],loud:Q(.45,.9)}),t+=r+Q(.012,.05),n=i*Q(.85,1.15)}return e.push({at:t+.02,length:.24,tones:[4.1,3.5,2.7],loud:.6,flutter:62,depth:.045}),e}},E8=()=>[{at:0,length:.34,tones:[.31,.335,.325],loud:.7},{at:.52,length:.13,tones:[.32,.335],loud:.5},{at:.7,length:.46,tones:[.325,.35,.33],loud:1},{at:1.5,length:.4,tones:[.325,.335,.32],loud:.75},{at:2.2,length:.46,tones:[.325,.33,.31],loud:.7}];function*ex(e,t){let n=_8,r=S8(t),i=2.5*2**((48-t)/20),a=e(1,Math.min(5.5,i*3.4),n),o=a.getChannelData(0),s=o.length,c=[1,.42,.17,.085,.035,.016];for(let e=1;e<=c.length;e++){let t=r*e*Math.sqrt(1+4e-4*e*e);if(t>5e3)break;for(let[r,a,l]of[[.68,.3,-.16],[.32,1,.17]]){let u=2*Math.PI*(t+l)/n,d=i*a/(1+.45*(e-1))*n,f=Math.exp(-1/d),p=Math.min(s,Math.ceil(d*9)),m=2*f*Math.cos(u),h=f*f,g=0,_=-c[e-1]*r*Math.sin(u)/f;for(let e=0;e<p;e++){o[e]+=g;let t=m*g-h*_;_=g,g=t}}yield}let l=0,u=0;for(let e=0;e<n*.25;e++){let t=e/n;l+=(Math.random()*2-1-l)*.07,o[e]=o[e]*(1-Math.cos(Math.PI*Math.min(1,t/.011)))*.5+l*.5*Math.min(1,t/.004)*Math.exp(-t/.028),u=Math.max(u,Math.abs(o[e]))}let d=Math.floor(s*.2);for(let e=0;e<s;e++){let t=Math.min(1,(s-e)/d);o[e]*=t*t/u}return a}var tx={home:{hand:[46,53,62],pad:[46,53,58,62],above:[65,67,70,72,74,77]},sixth:{hand:[43,50,58],pad:[43,50,58,65],above:[62,65,67,70,72,74]},fourth:{hand:[39,46,55],pad:[51,55,58,65],above:[65,67,70,72,74,77]},fifth:{hand:[41,48,57],pad:[48,53,57,60],above:[65,67,69,72,74,77]},third:{hand:[38,45,53],pad:[50,57,60,65],above:[65,67,69,72,74,77]},second:{hand:[36,43,58],pad:[48,55,58,62],above:[62,65,67,70,72,74]}},nx=[[`home`,`sixth`,`fourth`,`fifth`],[`fourth`,`home`,`second`,`fifth`],[`home`,`third`,`fourth`,`home`],[`sixth`,`fourth`,`home`,`fifth`]],rx=[[`sixth`,`fourth`,`home`,`second`],[`fourth`,`home`,`sixth`,`second`],[`second`,`fourth`,`sixth`,`home`]],ix=[[2,1,0],[0,2,1],[3,1,2,0],[1,0,2,1],[0,1,3],[2,3,1]],ax=[[1,2],[2,1],[1.5,2.5],[.07,2]],ox=[[0,1,0,-1],[0,-1,1,0],[1,0,-1,0],[0,0,1,-1]],sx=[[0,1,2.5,4],[0,1.5,2.5,4],[0,.5,2,3.5],[0,2,3,4.5]],cx=(e,t)=>e+Math.random()*(t-e),lx=()=>Math.random()+Math.random()+Math.random()-1.5,ux=(e,t,n)=>{let r=1-n;return(e**r+Math.random()*(t**r-e**r))**(1/r)};function dx(e,t,n,r,i){let a=3/r,o=(.13/r+.0072*r**-1.5)/.75,s=Math.floor(n*t),c=Math.min(e.length-s,Math.ceil(5/o*t)),l=Math.max(1,.35/a*t),u=Math.exp(-o/t),d=2*Math.PI*a/t,f=d*.1*o*Math.random()**2/t,p=Math.cos(f),m=Math.sin(f),h=i,g=0,_=Math.cos(d)*u,v=Math.sin(d)*u;for(let t=0;t<c;t++){e[s+t]+=t<l?g*t/l:g;let n=h*_-g*v;g=h*v+g*_,h=n;let r=_*p-v*m;v=_*m+v*p,_=r}}function fx(e,t,n,r){let i=.00113*cx(.5,1.5)*t,a=2*Math.PI*1e3*5**Math.random()/t,o=Math.exp(-1/i),s=2*o*Math.cos(a),c=o*o,l=Math.floor(n*t),u=Math.min(e.length,l+Math.ceil(i*7)),d=0,f=r*(Math.random()<.5?-1:1)*Math.sin(a);for(let t=l;t<u;t++){e[t]+=f;let n=s*f-c*d;d=f,f=n}}function px(e,t,n,r,i,a,o,s){let c=1-Math.exp(-2*Math.PI*i/t),l=1-Math.exp(-2*Math.PI*r/t),u=Math.floor(n*t),d=Math.min(e.length-u,Math.ceil((a+o*7)*t)),f=s*2.6*Math.sqrt(2400/(i-r)),p=0,m=0,h=0,g=0;for(let n=-300;n<d;n++){if(p+=c*(Math.random()*2-1-p),m+=c*(p-m),h+=l*(m-h),g+=l*(m-h-g),n<0)continue;let r=n/t;e[u+n]+=f*(m-h-g)*(r<a?r/a:Math.exp(-(r-a)/o))}}var mx={plish:2,step:0,litter:0,puff:1,knock:2,splash:3,creak:1,rustle:1,pebble:1,barrier:2,tumble:2,stamp:2,press:3,voice:3,dusk:3,begin:4,fire:4},hx={plish:.12,litter:1.1,puff:.16,knock:.18,splash:.4,step:.03,creak:.3,rustle:.12,pebble:.03,barrier:.35,tumble:.3,stamp:.08,press:.04,dusk:.3,begin:1,fire:.1},$=(e,t)=>e+Math.random()*(t-e),gx=(e,t,n)=>Math.min(n,Math.max(t,Number(e)||0)),_x=e=>10**(e/20),vx=e=>.5-.5*Math.cos(Math.PI*gx(e,0,1));function yx(e,t,{at:n=0,pitch:r,to:i=r,bend:a=.03,decay:o,level:s=1,attack:c=4e-4}){let l=Math.max(0,Math.floor(n*t)),u=Math.min(e.length-l,Math.ceil((c+o*7)*t)),d=0;for(let n=0;n<u;n++){let u=n/t;e[l+n]+=s*Math.sin(d)*vx(u/c)*Math.exp(-u/o),d+=2*Math.PI*(i+(r-i)*Math.exp(-u/a))/t}}function bx(e,t,{at:n=0,length:r,pitch:i,width:a=1,level:o=1,shape:s}){let c=Math.floor(n*t),l=Math.min(e.length-c,Math.floor(r*t)),u=2*Math.sin(Math.PI*Math.min(i,t/7)/t),d=0,f=0;for(let t=0;t<l;t++)d+=u*f,f+=u*(Math.random()*2-1-d-a*f),e[c+t]+=o*f*s(t/l)}function xx(e,t,{count:n,from:r=0,over:i,lean:a=1,pitch:o,decay:s,level:c}){for(let l=0;l<n;l++){let n=Math.random()**a,l=$(...s)*t,u=2*Math.PI*$(...o)/t,d=Math.exp(-1/l),f=c*Math.random()**2*(a>1?1.05-n:1)*(Math.random()<.5?-1:1),p=Math.floor((r+i*n)*t),m=Math.min(e.length,p+Math.ceil(l*7)),h=2*d*Math.cos(u),g=d*d,_=0,v=f*d*Math.sin(u);for(let t=p+1;t<m;t++){e[t]+=v;let n=h*v-g*_;_=v,v=n}}}var Sx=e=>t=>t<e?vx(t/e):(1-vx((t-e)/(1-e)))**1.6;function Cx(e,t,{at:n=0,low:r,high:i,rise:a,decay:o,level:s}){let c=$(.9,1.1),l=1-Math.exp(-2*Math.PI*i*c/t),u=1-Math.exp(-2*Math.PI*r*c/t),d=Math.floor(n*t),f=Math.min(e.length-d,Math.ceil((a+o*7)*t)),p=s*2.6*Math.sqrt(2400/(i-r)),m=0,h=0,g=0,_=0;for(let n=-400;n<f;n++){m+=l*(Math.random()*2-1-m),h+=l*(m-h),g+=u*(h-g);let r=h-g;if(_+=u*(r-_),n<0)continue;let i=n/t;e[d+n]+=p*(r-_)*(i<a?vx(i/a):Math.exp(-(i-a)/o))}}var wx={grass:[.44,(e,t)=>{let n=$(.8,1.2),r=$(.032,.044),i=$(.056,.076),a=0,o=0,s=0,c=0;for(let l=0;l<e.length;l++){let u=l/t,d=n*(600+660*Math.exp(-u/.09)),f=2*Math.sin(Math.PI*d/t);a+=f*o,o+=f*(Math.random()*2-1-a-1.25*o),s+=.26*(o-s),c+=.26*(s-c),e[l]+=c*(u<r?vx(u/r):Math.exp(-(u-r)/i))}}],path:[.3,(e,t)=>{let n=$(.95,1.05);yx(e,t,{pitch:98*n,to:62*n,bend:.03,decay:.036,attack:.009,level:.8}),Cx(e,t,{low:60,high:230,rise:.011,decay:.032,level:.55}),Cx(e,t,{low:210,high:430,rise:.009,decay:.022,level:.24})}],litter:[.24,(e,t)=>{Cx(e,t,{low:240,high:1300,rise:.008,decay:.024,level:.7}),Cx(e,t,{at:.004,low:1100,high:3600,rise:.014,decay:.036,level:.6})}],trunk:[.4,(e,t)=>{let n=$(.95,1.05);yx(e,t,{pitch:128*n,to:88*n,bend:.03,decay:.055,attack:.004});for(let[r,i,a]of[[236,.036,.5],[417,.02,.32],[690,.011,.16]])yx(e,t,{pitch:r*n,decay:i,level:a,attack:.002});bx(e,t,{length:.05,pitch:700,width:1,level:.2,shape:Sx(.1)})}],rock:[.22,(e,t)=>{let n=$(.94,1.06);yx(e,t,{pitch:175*n,to:120*n,bend:.015,decay:.028,attack:.002});for(let[r,i,a]of[[620,.009,.3],[1130,.006,.2],[1870,.004,.1]])yx(e,t,{pitch:r*n,decay:i,level:a,attack:.001});bx(e,t,{length:.04,pitch:950,width:1,level:.25,shape:Sx(.08)})}],board:[.25,(e,t)=>{let n=$(.95,1.06);for(let[r,i,a]of[[312,.03,1],[588,.02,.5],[961,.011,.28],[1480,.006,.12]])yx(e,t,{pitch:r*n,decay:i,level:a,attack:.0015})}],water:[.55,(e,t)=>{let n=$(.9,1.1),r=0,i=0;for(let a=0;a<.3*t;a++){let o=a/t,s=1-Math.exp(-2*Math.PI*(420+2300*Math.exp(-o/.045))*n/t);r+=s*(Math.random()*2-1-r),i+=s*(r-i),e[a]+=i*2.2*vx(o/.014)*Math.exp(-o/.06)*(1-vx((o-.2)/.1))}yx(e,t,{at:.035,pitch:330*n,to:560*n,bend:.03,decay:.026,attack:.008,level:.3});for(let n=0;n<2+Math.floor(Math.random()*2);n++){let n=$(900,1500);yx(e,t,{at:$(.13,.4),pitch:n,to:n*1.25,bend:.012,decay:.008,attack:.002,level:$(.03,.09)})}}],plish:[.6,function(e,t){let n=cx(.9,1.12);px(e,t,0,240,2700,.0028,.0032,1.1),px(e,t,.0356*cx(.7,1.3),240,2700,.0028,.0032,.72*cx(.6,1.2));let r=.165*cx(.8,1.25),i=r=>{let i=ux(.00113,.00253,.59)*n;dx(e,t,r,i,.514*(i/.00253)**.625*Math.random()**2*(Math.random()<.5?-1:1))};for(let e=0;e<290;e++)i(.001-Math.log(1-Math.random()*.995)*.0173);for(let e=0;e<116;e++)i(Math.max(.02,r+.081*lx()));dx(e,t,.065*cx(.8,1.2),.0095/n,.16);for(let n=0;n<696;n++)fx(e,t,.002-Math.log(1-Math.random()*.998)*.156,.18*Math.random()**3);for(let n=0;n<418;n++)fx(e,t,Math.max(.02,r+.07*lx()),.209*Math.random()**3);for(let n=41*cx(.7,1.3);n>0;){let r=.055+.405*Math.random()**1.4,i=.5*(.25+.75*Math.random()**2)*(1.1-r/.6);for(let a=Math.random()<.5?1:2;a>0;a--,n--){let n=r+.012*Math.random();dx(e,t,n,ux(.00112,.00457,1.5),i*cx(.3,1)),px(e,t,n,2e3,8e3,3e-4,.0012,i*.73*cx(.2,1))}}}],stone:[.09,(e,t)=>{let n=$(.88,1.14),r=(r,i)=>{for(let[a,o,s]of[[1180,.0045,.5],[2140,.005,1],[3370,.0035,.6],[4890,.0022,.3],[6700,.0014,.14]])yx(e,t,{at:r,pitch:a*n*$(.97,1.03),decay:o,level:i*s*$(.7,1.1),attack:3e-4})};r(0,1),r($(.017,.034),$(.18,.34)),Math.random()<.5&&r($(.042,.056),$(.05,.12))}],crown:[2.6,(e,t)=>{for(let n=0;n<11;n++){let r=n>6,i=r?$(.42,.62):n?$(.02,.24):.015,a=r?$(.22,.42):n?$(.5,.9):1,o=r?$(.12,.2):$(.06,.13),s=r?$(.18,.3):$(.12,.22),c=$(2400,5200)*.85,l=$(500,1100),u=$(22,48),d=1-Math.exp(-2*Math.PI*c/t),f=1-Math.exp(-2*Math.PI*l/t),p=1-Math.exp(-2*Math.PI*u/t),m=0,h=0,g=0,_=0,v=0,y=Math.floor(i*t),b=Math.min(e.length-y,Math.floor((o+s*6)*t));for(let n=0;n<b;n++){let r=n/t,i=Math.random()*2-1;m+=d*(i-m),h+=d*(m-h),g+=f*(h-g),_+=p*((Math.random()*2-1)*Math.sqrt(t/u)*.6-_),v+=p*(_-v);let c=.30000000000000004+.7*Math.min(2.2,Math.abs(v)*2.4);e[y+n]+=(h-g)*a*c*vx(r/o)*(r<o?1:Math.exp(-(r-o)/s))}}xx(e,t,{count:420,from:.07,over:1.3,lean:1.7,pitch:[1700,4760],decay:[8e-4,.0032],level:.3});for(let n=0;n<9;n++){let n=.7+1.6*Math.random();xx(e,t,{count:4,from:n,over:.03,pitch:[1600,3800],decay:[.0015,.004],level:.18*(1.25-n/2.3)})}}],creak:[.85,(e,t)=>{let n=$(.42,.68),r=$(24,34),i=r*$(1.7,2.3),a=[[$(330,390),.012,1],[$(610,700),.009,.75],[$(1080,1250),.006,.42],[$(1900,2200),.003,.16]];for(let o=.01;o<n;){let s=o/n,c=Math.sin(Math.PI*s**.8)**1.4*$(.4,1);for(let[n,r,i]of a)yx(e,t,{at:o,pitch:n,decay:r,level:c*i,attack:.0012});o+=$(.78,1.24)/(r+(i-r)*Math.sin(Math.PI*s*.85))}bx(e,t,{length:n,pitch:900,width:1,level:.1,shape:e=>Math.sin(Math.PI*e)**2})}],glass:[1.1,(e,t)=>{yx(e,t,{pitch:120,to:82,decay:.045,level:.8,attack:.008});let n=$(173,176);for(let[r,i,a]of[[1,.17,.62],[1.006,.15,.3],[2.32,.1,.3],[4.25,.045,.1],[6.63,.02,.04]])yx(e,t,{pitch:n*r,decay:i,level:a,attack:.007})}],tick:[.05,(e,t)=>{yx(e,t,{pitch:$(700,760),decay:.0055,attack:.0014}),yx(e,t,{pitch:$(1650,1800),decay:.003,level:.35,attack:8e-4})}]},Tx={litter:5,trunk:3,rock:4,board:4,grass:14,path:9,water:6,plish:9,stone:6,crown:3,creak:4,glass:2,tick:2},Ex={hello:[[0,.17,[300,311,294],.45,.75],[.21,.38,[349,440,392],.8,1]],curious:[[0,.46,[294,284,330,418],.7,1]],happy:[[0,.13,[294,311],.5,.75],[.16,.14,[349,362],.65,.85],[.33,.36,[420,466,440],.9,1]],sorry:[[0,.3,[318,311,290],.35,.9],[.38,.52,[262,250,218],.22,.8]],sleepy:[[0,1.05,[218,238,206,165],.2,1]],startled:[[0,.2,[330,520,466],.9,1]],relief:[[0,.16,[330,370],.4,.6],[.17,.95,[392,330,262,208],.16,.9]]},e5={watch:`curious`,follow:`curious`,romp:`happy`,chase:`happy`,guilt:`startled`,mirror:`curious`},t5=`modulepreload`,n5={},r5={},i5=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},a5=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=function(e){return`/robot/`+e}(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=i.pathname.endsWith(`.css`);return i5(n5,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?r5[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:t5,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete r5[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(r5[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},o5=new t,s5=matchMedia(`(pointer: coarse)`).matches,c5=new o2({antialias:!1});c5.shadowMap.enabled=!0,c5.shadowMap.type=f6,document.body.prepend(c5.domElement);var l5=new lh(-5,5,5,-5,.1,120),u5=new q(3,5.6,9).setLength(45);l5.position.copy(u5),l5.lookAt(0,0,0);var d5=!1;function f5(){let e=Math.max(6.2,Math.min(11.5,6.8*innerHeight/innerWidth)),t=Math.min(innerWidth,innerHeight)<600&&!d5?1:2,n=Math.ceil(innerWidth/t),r=Math.ceil(innerHeight/t),i=2*e/r;l5.top=i*(r/2+1),l5.bottom=-l5.top,l5.right=i*(n/2+1),l5.left=-l5.right,l5.updateProjectionMatrix(),u7.scale.value=i7.scale.value=1/i;let a=Math.min(2,devicePixelRatio),o=Math.round(innerWidth*a),s=Math.round(innerHeight*a);c5.setSize(o,s,!1),h5.resize(n,r,o,s)}window.addEventListener(`resize`,f5);var p5=function(e,t){let n={night:{value:0},ambient:{value:new Y},direct:{value:new Y},toSun:{value:new q(0,1,0)},shafts:{value:0},mist:{value:0},cloudMap:{value:function(){let e=new Uint8Array(65536),t=9,n=()=>(t=t*16807%0x7fffffff)/0x7fffffff,r=[4,8,16,32].map(e=>({cells:e,values:Array.from({length:e*e},n)}));for(let t=0;t<128;t++)for(let n=0;n<128;n++){let i=0,a=.5;for(let{cells:e,values:o}of r){let r=n/128*e,s=t/128*e,c=Math.floor(r),l=Math.floor(s),u=m6(r-c,0,1),d=m6(s-l,0,1),f=(t,n)=>o[(l+n)%e*e+(c+t)%e];i+=a*p6(p6(f(0,0),f(1,0),u),p6(f(0,1),f(1,1),u),d),a*=.5}e.fill(i/.9375*255,(t*128+n)*4,(t*128+n)*4+4)}let i=new Cc(e,128,128);return i.wrapS=i.wrapT=gi,i.magFilter=i.minFilter=s,i.needsUpdate=!0,i}()},cloudDrift:{value:new K},shadowMap:{value:null},shadowMatrix:{value:new J},shadowReady:{value:0},lampAt:{value:new q},lampTo:{value:new q(0,0,-1)},lamp:{value:0},gust:{value:new er(1,0,-99,0)},flies:{value:Array.from({length:8},()=>new er)},fires:{value:Array.from({length:6},()=>new er(0,-50,0,0))}},r=new dh;r.castShadow=!0,r.shadow.mapSize.setScalar(t?1024:2048),Object.assign(r.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:60}),r.shadow.normalBias=.035;let i=new ym,a=new oh(0xffa866,0,13,.52,.9,1.1);e.add(r,r.target,i,a,a.target),n.shadowMatrix.value=r.shadow.matrix,e.background=new Y,e.fog=new hi(`#fff`,38,82);let o=null,c=null,l=0,u=new q,d=new q,f=new q,p=Number(new URLSearchParams(location.search).get(`hour`)??NaN);function m(){let e=new Date,t=o===`day`?13:o===`night`?0:e.getHours()+e.getMinutes()/60;o===null&&p>=0&&p<=24&&(t=p);let n=Math.cos((e.getMonth()+e.getDate()/31+.35)/12*2*Math.PI),r=6.4+.9*n,i=18.2-1.2*n;return{day:m6(t,r-.7,r+.9)*(1-m6(t,i-.7,i+.9)),golden:Math.max(Math.exp(-(((t-r-.5)/.9)**2)),Math.exp(-(((t-i+.4)/.9)**2)))}}let h=(e,t)=>e.copy(g6.night[t]).lerp(g6.day[t],c).lerp(g6.golden[t],l),g=e=>p6(p6(g6.night[e],g6.day[e],c),g6.golden[e],l);return{uniforms:n,sun:r,get night(){return n.night.value},get dark(){return m().day<.5},toggle(){let e=this.dark?`day`:`night`;o=null,this.dark!==(e===`night`)&&(o=e)},update(t,a,o){let s=m(),p=c===null?1:1-Math.exp(-1.6*t);c=p6(c??0,s.day,p),l=p6(l,s.golden,p),n.night.value=(1-c)*(1-l*.75),h(r.color,`sun`),h(i.color,`above`),h(i.groundColor,`below`),h(n.ambient.value,`ambient`),h(n.direct.value,`direct`),h(e.background,`haze`),e.fog.color.copy(e.background),r.intensity=g(`power`),i.intensity=g(`fill`),n.shafts.value=g(`shafts`),n.mist.value=g(`mist`),h(u,`from`).normalize(),n.toSun.value.copy(u),n.cloudDrift.value.set(a*.0035,a*.0016),d.set(u.z,0,-u.x).normalize(),f.crossVectors(u,d);let _=32/r.shadow.mapSize.x*32;r.target.position.copy(u).multiplyScalar(o.dot(u)).addScaledVector(d,Math.round(o.dot(d)/_)*_).addScaledVector(f,Math.round(o.dot(f)/_)*_),r.position.copy(r.target.position).addScaledVector(u,30),n.shadowMap.value=r.shadow.map?.depthTexture??null,n.shadowReady.value=+!!r.shadow.map},shine(e,t,r){let{lampAt:i,lampTo:o,lamp:s}=n;i.value.copy(e),o.value.copy(t),o.value.y-=.3,o.value.normalize(),s.value=n.night.value*r,a.position.copy(e),a.target.position.copy(e).add(o.value),a.intensity=26*s.value}}}(o5,s5),m5=function(e,t=150+Math.random()*150){let n=new q(.94,0,-.34).normalize(),r=t,i=-99,a=0,o=0,s=!1;return{direction:n,get blowing(){return s},get front(){return i},at(e){if(!s)return 0;let t=e.x*n.x+e.z*n.z-i;return o*(1-G.smoothstep(t,-1.2,1.8))*Math.exp(Math.min(t,0)*.17)},blow(){r=0},update(t,c){if(r-=t,!s&&r<=0){s=!0;let e=c.x*n.x+c.z*n.z;i=e-19,a=e+46,o=.8+Math.random()*.3}s&&(i+=8.5*t)>a&&(s=!1,i=-99,r=270+Math.random()*270),e.gust.value.set(n.x,n.z,i,s?o:0)}}}(p5.uniforms),h5=function(e,t,n,r,i,a){let o=e=>new nr(4,4,{type:_,depthBuffer:e,stencilBuffer:e}),c=o(!0);c.texture.magFilter=c.texture.minFilter=s,c.depthTexture=new du(4,4,b),c.depthTexture.format=D,c.samples=a?2:4;let l=o(!1),u=[o(!1),o(!1)],d={...r,image:{value:c.texture},depth:{value:c.depthTexture},toWorld:{value:new J},toScreen:{value:new J},view:{value:new q},sideways:{value:new q},upward:{value:new q},texel:{value:new K},sunColor:{value:i.color},haze:{value:t.background},clock:{value:0},focus:{value:.4},simple:{value:0}},f=`
    varying vec2 at;
    uniform sampler2D image, depth;
    uniform mat4 toWorld, toScreen;
    uniform vec3 view, sideways, upward, sunColor, haze;
    uniform vec2 texel;
    uniform float clock, focus, simple;
    ${_6}
    vec3 worldAt(vec2 uv, float d) { vec4 p = toWorld*vec4(vec3(uv,d)*2.-1.,1.); return p.xyz/p.w; }
    // An ordered pattern hides the gaps between samples, and suits the pixels.
    float weave(vec2 p) { return fract(52.9829189*fract(dot(floor(p),vec2(.06711056,.00583715)))); }
  `,p=`
    bool broken(vec4 c) { return any(equal(floatBitsToUint(c)&0x7f800000u,uvec4(0x7f800000u))); }
    vec4 seen(vec2 uv) {
      vec4 c = texture2D(image,uv);
      if (!broken(c)) return c;
      vec4 sum = vec4(0.);
      for (int i = 0; i < 8; i++) {
        vec4 n = texture2D(image,uv+texel*float(1+i/4*2)*vec2[](vec2(1,0),vec2(-1,0),vec2(0,1),vec2(0,-1))[i%4]);
        if (!broken(n)) sum += vec4(n.rgb,1.);
      }
      return vec4(sum.rgb/max(1.,sum.a),1.);
    }`,m=(e,t)=>new ap({uniforms:e,fragmentShader:t,vertexShader:`
  varying vec2 at;
  void main() { at = uv; gl_Position = vec4(position.xy,0.,1.); }`,depthTest:!1,depthWrite:!1}),h=m(d,`
    ${f}
    ${p}
    void main() {
      vec3 bright = vec3(0.);
      for (int i = 0; i < 4; i++) {
        vec3 c = seen(at+texel*(vec2(i&1,i>>1)*2.-1.)).rgb;
        float peak = max(c.r,max(c.g,c.b));
        float floorAt = mix(1.25,.5,night);
        bright += min(c,vec3(5.))*smoothstep(floorAt,floorAt+.7,peak)*.25;
      }
      vec3 p = worldAt(at,texture2D(depth,at).r);
      float jitter = weave(gl_FragCoord.xy);
      // Walk back toward the viewer, asking at each step if the sun gets in.
      float shaft = 0.;
      const int steps = ${a?6:10};
      for (int i = 0; i < steps && simple < .99; i++) {
        float t = (float(i)+jitter)/float(steps);
        vec3 q = p+view*t*11.;
        float gap = smoothstep(.47,.6,skyGap(q));
        shaft += gap*shadowAt(q)*(1.-t*.75);
      }
      shaft /= float(steps);
      // Seen side-on, neighboring rays separate along the one direction that
      // is square to both the sun and the eye.
      vec3 across = normalize(cross(toSun,view));
      float ray = dot(p,across);
      float streak = textureLod(cloudMap,vec2(ray*.085+clock*.004,.31+clock*.002),0.).r*.6
        +textureLod(cloudMap,vec2(ray*.21-clock*.006,.77),0.).r*.4;
      // Brightest up where they enter, spent by the time they cross the frame.
      vec3 upstream = toSun-view*dot(toSun,view);
      vec2 entry = normalize(vec2(dot(upstream,sideways),dot(upstream,upward)));
      float fade = smoothstep(-.75,.55,dot(at-.5,entry));
      shaft = (.12+1.5*smoothstep(.47,.64,streak))*shaft*(.1+fade)*(1.-simple);
      // The lantern hangs in the damp air too.
      if (lamp > .01) {
        float nearest = dot(lampAt+lampTo*1.6-p,view);
        float beam = 0.;
        for (int i = 0; i < 6; i++) {
          float t = nearest+((float(i)+jitter)/6.-.5)*4.;
          if (t > 0.) beam += lampLight(p+view*t);
        }
        bright += vec3(1.,.5,.2)*beam*.055;
      }
      gl_FragColor = vec4(bright,shaft);
    }`),g=m({image:{value:null},along:{value:new K}},`
    varying vec2 at;
    uniform sampler2D image;
    uniform vec2 along;
    void main() {
      // True Gaussian weights: anything else leaves glows with square corners.
      vec4 sum = texture2D(image,at)*.227027;
      sum += (texture2D(image,at+along*1.384615)+texture2D(image,at-along*1.384615))*.316216;
      sum += (texture2D(image,at+along*3.230769)+texture2D(image,at-along*3.230769))*.070270;
      gl_FragColor = sum;
    }`),v=m({...d,glow:{value:u[0].texture},waves:{value:null}},`
    ${f}
    ${p}
    uniform sampler2D glow;
    ${C3}
    ${Tb}
    vec3 mirror(vec3 p, vec2 slope) {
      // Barely moving water, ruffled when a gust goes over it.
      float ruffle = .012+.09*gustAt(p.xz);
      vec3 normal = normalize(vec3(sin(p.x*9.+clock*1.3+sin(p.z*7.))*ruffle,1.,cos(p.z*11.-clock*1.1)*ruffle)-vec3(slope.x,0.,slope.y)*.75);
      vec3 ray = reflect(-view,normal);
      vec3 sky = mix(haze,ambient*mix(vec3(.95,1.25,1.6),vec3(1.6),night),.6)*mix(.75,1.,cloudLight(p));
      sky += sunColor*pow(max(0.,dot(ray,normalize(toSun*vec3(1.,.8,1.)))),40.)*mix(.6,1.4,shafts*3.);
      // Fireflies are only points of light, so find them along the ray directly.
      for (int i = 0; i < 8 && night > .05; i++) {
        vec3 v = flies[i].xyz-p;
        float off = length(v-ray*max(0.,dot(v,ray)));
        sky += (vec3(1.,.95,.42)*1.6*(1.-smoothstep(.02,.08,off))+vec3(.62,.8,.14)*.35*exp(-off*off*22.))*flies[i].w;
      }
      float t = .1;
      for (int i = 0; i < 30; i++) {
        t += .17;
        vec4 q = toScreen*vec4(p+ray*t,1.);
        vec3 s = q.xyz/q.w*.5+.5;
        if (s.x < 0. || s.x > 1. || s.y > 1.) break;
        float behind = s.z-texture2D(depth,s.xy).r;
        // Depth covers 120 units; only count things that are close behind.
        if (behind > .0006 && behind < .0055) return mix(texture2D(image,s.xy).rgb,sky,smoothstep(3.,5.,t));
      }
      return sky;
    }
    void main() {
      float d = texture2D(depth,at).r;
      vec4 here = seen(at);
      vec3 color = here.rgb;
      // Focus falls away gently in front of and behind the robot.
      float blur = smoothstep(.055,.14,abs(d-focus))*(1.-simple);
      if (blur > .01) {
        vec2 r = texel*blur*1.15;
        color = color*.36+.16*(seen(at+r*vec2(.9,.4)).rgb+seen(at+r*vec2(-.4,.9)).rgb
          +seen(at+r*vec2(-.9,-.4)).rgb+seen(at+r*vec2(.4,-.9)).rgb);
      }
      float wet = 1.-clamp(here.a,0.,1.);
      if (wet > .02) {
        vec3 p = worldAt(at,d);
        vec2 slope = slopeAt(p.xz);
        color = mix(color,mirror(p,slope),wet*.62);
        // Waves are shaded like any surface: brighter toward the light.
        float facing = -dot(slope,normalize(toSun.xz));
        color *= 1.+wet*clamp(facing*1.5,-.36,.6);
        color += wet*sunColor*pow(max(0.,facing),3.)*.5;
      }
      vec4 light = texture2D(glow,at);
      color += light.rgb*mix(.55,1.1,night);
      color += sunColor*light.a*shafts;
      color = mix(color,haze*1.5,mist);
      // A touch more contrast and color by day.
      color = mix(vec3(dot(color,vec3(.3,.59,.11))),color,1.+.1*(1.-night));
      color = max(vec3(0.),(color-.18)*(1.+.1*(1.-night))+.18);
      vec2 corner = at-.5;
      color *= 1.-dot(corner,corner)*mix(.12,.5,night);
      gl_FragColor = vec4(color+(weave(gl_FragCoord.xy+7.)-.5)*.004,1.);
    }`),y=m({image:{value:l.texture},size:{value:new K},screen:{value:new K},slide:{value:new K}},`
    varying vec2 at;
    uniform sampler2D image;
    uniform vec2 size, screen, slide;
    void main() {
      vec2 grid = size-2.;
      vec2 p = at*grid+1.+slide;
      vec2 whole = floor(p+.5);
      p = whole+clamp((p-whole)*screen/grid,-.5,.5);
      gl_FragColor = vec4(texture2D(image,p/size).rgb,1.);
      #include <colorspace_fragment>
    }`),x=new uc(new xf(2,2),h);x.frustumCulled=!1;let S=new q,C=new q,w=new q,T=new lh(-1,1,1,-1,0,1);function E(t,n){x.material=t,e.setRenderTarget(n),e.render(x,T)}return{simplify(e){d.simple.value=e},frame:c,materials:[h,v],set waves(e){v.uniforms.waves.value=e},steady:!0,get size(){return`${c.width}×${c.height}`},resize(e,t,n,r){e+=2,t+=2,c.setSize(e,t),l.setSize(e,t),y.uniforms.size.value.set(e,t),y.uniforms.screen.value.set(n,r),d.texel.value.set(1/e,1/t);for(let n of u)n.setSize(Math.ceil(e/2),Math.ceil(t/2))},render(r,i){d.clock.value=r;let a=y.uniforms.slide.value.set(0,0);if(this.steady){let e=(n.top-n.bottom)/n.zoom/c.height;n.updateMatrixWorld(),n.matrixWorld.extractBasis(S,C,w);for(let[t,r]of[[S,`x`],[C,`y`]]){let i=n.position.dot(t)/e;a[r]=i-Math.round(i),n.position.addScaledVector(t,-a[r]*e)}n.updateMatrixWorld()}d.toScreen.value.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),d.toWorld.value.copy(d.toScreen.value).invert(),n.matrixWorld.extractBasis(d.sideways.value,d.upward.value,d.view.value),d.focus.value=(n.position.clone().sub(i).dot(d.view.value)-n.near)/(n.far-n.near),e.setRenderTarget(c),e.render(t,n);let o=e.shadowMap.autoUpdate;e.shadowMap.autoUpdate=!1,E(h,u[0]);let{along:s,image:f}=g.uniforms;for(let e of[1,1.8])f.value=u[0].texture,s.value.set(e/u[0].width,0),E(g,u[1]),f.value=u[1].texture,s.value.set(0,e/u[0].height),E(g,u[0]);E(v,l),E(y,null),e.shadowMap.autoUpdate=o}}}(c5,o5,l5,p5.uniforms,p5.sun,s5),g5=function(){let e=new Float32Array(1179648),t=new Cc(e,768,768,A,g);t.needsUpdate=!0;let n={scorch:{value:t},clock:{value:0},blast:{value:new er},blastAge:{value:99},blastLight:{value:0}};function r(t,r,i,a){let o=Math.floor((t/90+.5)*768),s=Math.floor((r/90+.5)*768);if(o<0||s<0||o>=768||s>=768)return;let c=(s*768+o)*2,l=n.clock.value,u=l-e[c];if(e[c+1]&&u<.5){e[c+1]=Math.max(e[c+1],a);return}let d=e[c+1]?o6(u):0;e[c]=d>.05?l-.3*d:i,e[c+1]=Math.max(d*e[c+1],a)}return{uniforms:n,line(e,i,a){let o=n.clock.value;for(let t=.5;t<a;t+=.08203125){let n=e.x+i.x*t,a=e.z+i.z*t,s=Math.max(.35,Math.min(1,1.3-.2*Math.max(0,e.y-Z(n,a)))),c=.72*s+.16*Math.sin(t*1.9)+.1*Math.sin(t*5.3);for(let e=-1;e<=1;e+=.08203125){let l=Math.abs(e)/c;l>1||r(n-i.z*e,a+i.x*e,o+t*.006+l*l*.45,s*(1-.75*l**3))}}t.needsUpdate=!0},disc(e,i){let a=n.clock.value;for(let t=-i;t<=i;t+=.09375)for(let n=-i;n<=i;n+=.09375){let o=Math.hypot(t,n)/(i*(.85+.15*Math.sin(Math.atan2(n,t)*5)));o<1&&r(e.x+t,e.z+n,a+.05+o*.35,1-.7*o**3)}t.needsUpdate=!0}}}();{let e=g5,t=p5.uniforms,n=new sp(c2);n.onBeforeCompile=n=>{Object.assign(n.uniforms,e.uniforms,t),n.vertexShader=`varying vec3 field;
`+n.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
field = vec3(position.x,position.z,-position.y);`),n.fragmentShader=`
      varying vec3 field;
      ${s6}
      ${_6}
      ${C3}
      
  float vergeAt(vec2 p) {
    float middle = .85*sin(p.y*.36)+.3*sin(p.y*.83);
    float side = p.x > middle ? 1. : -1.;
    return abs(p.x-middle)-1.22-.34*sin(p.y*.83+side*1.9)-.24*sin(p.y*2.17+side*4.1)-.1*sin(p.y*5.3+p.x*2.);
  }
  float reclaimedAt(vec2 p) {
    float n = sin(p.x*1.9+p.y*.7+.6)+sin(p.y*1.45-p.x*1.1+2.2)+.6*sin(p.x*3.7+p.y*3.1);
    return clamp((n-.55)/1.1,0.,1.);
  }

      ${t6}
      // How black, how hot, how long a puddle stays boiled away here, and how
      // much soot is still afloat once the water has come back.
      vec4 soot(vec2 p) {
        vec2 f = burnAt(p);
        float lit = f.y*step(0.,f.x);
        return vec4(charred(f.x)*f.y, lit*exp(-f.x*1.5), lit*smoothstep(0.,.25,f.x)*(1.-smoothstep(1.8,6.5,f.x)), lit*(1.-smoothstep(5.,28.,f.x)));
      }
      // The map is coarse, so blend its four nearest cells.
      vec4 smoothSoot(vec2 p) {
        float c = 90./768.;
        vec2 g = p/c-.5, f = fract(g), a = (floor(g)+.5)*c;
        return mix(mix(soot(a),soot(a+vec2(c,0)),f.x),mix(soot(a+vec2(0,c)),soot(a+vec2(c)),f.x),f.y);
      }
      vec3 smolder;
      float wet;
      float hash(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545); }
      float grain(vec2 p) {
        vec2 a = floor(p), f = fract(p);
        f = f*f*(3.-2.*f);
        return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),
                   mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
      }
    `+n.fragmentShader.replace(`#include <color_fragment>`,`
      vec2 p = field.xz;
      float n = grain(p*1.3) + .3*grain(p*8.);
      float edge = vergeAt(p)+.75*(n-.65);
      float moss = reclaimedAt(p)*smoothstep(.35,.95,n+.25*reclaimedAt(p));
      vec3 lawn = mix(vec3(.075,.13,.04),vec3(.25,.31,.085),n*.7);
      diffuseColor.rgb = mix(vec3(.48,.33,.19)*(.75+.36*n),lawn,max(smoothstep(-.5,.3,edge),moss*.7));
      // A patch it has worn bare around the tower.
      diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.46,.33,.2)*(.75+.36*n),1.-smoothstep(.6,1.35,length(p-vec2(${w3.x.toFixed(3)},${w3.z.toFixed(3)}))+.5*(n-.6)));
      // Leaf litter: overlapping flecks, thickest near the trunk.
      float litter = shadeOf(p);
      vec2 fleck = mat2(.8,.6,-.6,.8)*p*6.5;
      float pick = hash(floor(fleck)), pick2 = hash(floor(fleck.yx*.83+4.));
      vec3 leaves = mix(vec3(.2,.105,.045),vec3(.6,.3,.075),pick*pick2);
      leaves = mix(leaves,vec3(.74,.47,.12),step(.86,pick));
      diffuseColor.rgb = mix(diffuseColor.rgb,leaves,smoothstep(.15,.95,litter+.5*(n-.65)+.35*(pick2-.5)));
      vec4 fire = smoothSoot(p+.12*vec2(grain(p*5.)-.5,grain(p*5.+9.)-.5));
      float black = smoothstep(.1,.6,fire.x+.35*(n-.65));
      diffuseColor.rgb = mix(diffuseColor.rgb,mix(vec3(.045,.032,.034),vec3(.15,.125,.125),grain(p*11.)*.55),black*.9);
      // Cloud shadow drifts over; puddles darken the mud around them.
      diffuseColor.rgb *= mix(.68,1.06,cloudLight(field));
      float q = poolAt(p)+.32*(grain(p*2.6)-.5)+.08*(grain(p*9.)-.5);
      diffuseColor.rgb *= mix(.52,1.,smoothstep(.95,1.4,q));
      wet = smoothstep(1.,.93,q);
      // A shot boils its way through a puddle. The burnt bed shows until the
      // water closes over it from both sides, and leaves its soot on top.
      wet *= 1.-smoothstep(.16,.4,fire.z+.34*(grain(p*3.1)-.5));
      diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.055,.05,.042),wet*.8);
      if (wet*fire.w > .01) {
        vec2 drift = p+.09*vec2(sin(clock*.31+p.y*2.3),cos(clock*.27+p.x*1.9));
        float scum = smoothstep(0.,.14,fire.w-.1-.78*(.62*grain(drift*3.6)+.38*grain(drift*12.)));
        float ash = grain(drift*15.+3.);
        diffuseColor.rgb = mix(diffuseColor.rgb,mix(vec3(.045,.036,.038),vec3(.24,.22,.21),ash*ash),scum*wet*.92);
        wet *= 1.-.82*scum;
      }
      float veins = pow(1.-abs(2.*grain(p*4.5+vec2(0.,clock*.25))-1.),5.);
      float patches = smoothstep(.35,.85,grain(p*1.7+3.)+.3*fire.y);
      smolder = vec3(1.,.2,.02)*fire.y*(veins*1.9*patches+.3*fire.y*patches+.08)*(1.-wet);
      smolder += diffuseColor.rgb*vec3(.75,.85,.2)*flyLight(field)*1.6;
      smolder += (diffuseColor.rgb+.015)*vec3(1.,.4,.12)*fireLight(field)*mix(.9,1.3,night);
      vec2 away;
      float beam = fromBeam(p,away);
      smolder += (vec3(1.,.36,.1)*.75*exp(-beam*1.25)+vec3(.8,.12,.2)*.2*exp(-beam*.5))*blastLight;
    `).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
totalEmissiveRadiance += smolder;`).replace(`#include <dithering_fragment>`,`#include <dithering_fragment>
gl_FragColor.a = 1.-wet;`)};let r=new uc(new xf(96,96,480,480),n),i=r.geometry.attributes.position;for(let e=0;e<i.count;e++)i.setZ(e,Z(i.getX(e),-i.getY(e)));r.geometry.computeVertexNormals(),r.rotation.x=-Math.PI/2,r.updateMatrixWorld(),r.receiveShadow=!0,o5.add(r)}var{rocks:_5,flowers:v5,update:y5}=function(e,t){let n=35,r=()=>(n=n*16807%0x7fffffff)/0x7fffffff,i=new oi,a=[`#fbf0cf`,`#f4b94e`,`#e98e6c`],o=new cl(new _u(1),new sp({flatShading:!0}),220),s=new cl(new hu(.014,.018,1,5),new sp({color:`#4a692c`,...s2}),1584),c=new cl(new yf(1),new sp(s2),1584);t&&(c.material.onBeforeCompile=e=>{e.uniforms.night=t.night,e.fragmentShader=`uniform float night;
`+e.fragmentShader.replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
totalEmissiveRadiance += vColor.rgb*night*.13;`)}),e.add(o,s,c),o.castShadow=!0;function l(e,t,n,a,o,s,c,l,u,d){i.position.set(n,a,o),i.scale.set(s,c,l),i.rotation.y=(d??r())*Math.PI,i.updateMatrix(),e.setMatrixAt(t,i.matrix),u&&e.setColorAt(t,new Y(u))}for(let e=0;e<o.count;e++){let t=r()*38-19,n=(r()<.5?-1:1)*(1.7+r()**3*12),i=(.055+r()**3*.26)*(e6(n,t)>0?.001:1);l(o,e,n,Z(n,t),t,i,i*.7,i*.8,`#ada690`)}let u=[],d=new Set,f=0;for(let e=0;e<160;e++){let e=r()*38-19,t=(r()<.5?-1:1)*(2.25+r()*14),n=a[Math.floor(r()*a.length)];for(let i=0;i<6;i++){let i=t+r()-.5,a=e+r()-.5,o=Z(i,a),d=(.38+r()*.46)*(e6(i,a)>.3||S3(i,a)<1.25?.01:1);l(s,f,i,o+d*.5,a,1,d,1,`#ffffff`);let p=d>.1?1:.001;l(c,f,i,o+d,a,.108*p,.078*p,.108*p,n),d>.1&&u.push(h(f,i,o,a,d,n)),f++}}let p=4177,m=()=>(p=p*16807%0x7fffffff)/0x7fffffff;for(let e=0;e<104;e++){let e,t;do{let n=m()*2*Math.PI,r=17+17*Math.sqrt(m());e=Math.sin(n)*r,t=Math.cos(n)*r}while(Math.abs(e-v3(t))<2.4||Math.abs(e)<16.5&&Math.abs(t)<19);let n=a[Math.floor(m()*a.length)];for(let r=0;r<6;r++){let r=e+m()-.5,i=t+m()-.5,a=Z(r,i),o=.38+m()*.46;l(s,f,r,a+o*.5,i,1,o,1,`#ffffff`,0),l(c,f,r,a+o,i,.108,.078,.108,n,0),u.push(h(f,r,a,i,o,n)),f++}}function h(e,t,n,r,a,o){let l=new Y(o),u=new Y,f=new Y(`#1c1517`),p=1/0,m=new q,h=new q,g=new q,_=new ln,v=new q(0,1,0),y=e=>(g.set(m.x,1,m.z).setLength(a*(.28+.72*b.health)),e.copy(g),e.x+=t,e.y+=n,e.z+=r,e),b={x:t,y:n,z:r,length:a,top:y,health:1,burn(e){p=b.health<.5?.3:-e,d.add(b)},nudge(e,t){h.x+=e,h.z+=t,d.add(b)},update(o){h.addScaledVector(m,-130*o).multiplyScalar(Math.exp(-3.2*o)),m.addScaledVector(h,o),p+=o;let x=o6(p);b.health=1-x,m.lengthSq()+h.lengthSq()<2e-5&&p>i6.end+1&&(b.health=1,m.set(0,0,0),h.set(0,0,0),d.delete(b)),y(g),i.position.set(t,n,r).add(g).multiplyScalar(.5),i.quaternion.copy(_.setFromUnitVectors(v,g.sub(i.position).normalize())),i.scale.set(1,a*(.28+.72*b.health),1),i.updateMatrix(),s.setMatrixAt(e,i.matrix),y(i.position);let S=Math.max(.02,p<1?1-.75*x:(b.health-.45)/.55);i.scale.set(.108,.078,.108).multiplyScalar(S),i.updateMatrix(),c.setMatrixAt(e,i.matrix),s.setColorAt(e,u.set(`#ffffff`).lerp(f,x)),c.setColorAt(e,u.copy(l).lerp(f,x)),s.instanceColor.needsUpdate=c.instanceColor.needsUpdate=!0,s.instanceMatrix.needsUpdate=c.instanceMatrix.needsUpdate=!0}};return b}let g=[],_=new _u(1,0),v=[`#938d86`,`#aaa397`,`#777783`];for(let[t,n,i]of[[4.1,-7.8,1.88],[-5.5,5.8,1.46],[-3.3,-7.9,1.32],[-7,-3,1.9],[6,-10,1.68],[-6,-12,1.45],[8,8,1.75],[-9,0,1.24],[8,13,1.52]]){let a=new si;a.position.set(t,Z(t,n),n),a.rotation.y=r()*Math.PI,e.add(a);for(let e=0;e<3;e++){let t=new uc(_,new sp({color:v[e],flatShading:!0,...s2})),n=i*[1,.56,.36][e];t.position.set([0,.8,-.85][e]*i,n*.54,[0,.4,.26][e]*i),t.scale.set(n,n*1.38,n*.86),t.rotation.set(.24,r()*Math.PI,.13),t.castShadow=t.receiveShadow=!0,a.add(t),g.push(t)}a.updateMatrixWorld()}return{rocks:g,flowers:u,update(e){for(let t of d)t.update(e)}}}(o5,p5.uniforms),{move:b5,obstacles:x5,footing:S5}=function(e){let t=new q,n=e.map(e=>{let n=e.getWorldPosition(new q),r=e.geometry.attributes.position,i=[],a=0;for(let o=0;o<r.count;o++)t.fromBufferAttribute(r,o).applyMatrix4(e.matrixWorld),i.push([t.x,t.z]),a=Math.max(a,Math.hypot(t.x-n.x,t.z-n.z));let o=function(e){e.sort((e,t)=>e[0]-t[0]||e[1]-t[1]);let t=(e,t,n)=>(t[0]-e[0])*(n[1]-e[1])-(t[1]-e[1])*(n[0]-e[0]),n=e=>{let n=[];for(let r of e){for(;n.length>1&&t(n.at(-2),n.at(-1),r)<=0;)n.pop();n.push(r)}return n.slice(0,-1)};return[...n(e),...n([...e].reverse())]}(i);return{center:n,far:a,edge:function(e,t,n){let r=-1/0,i=1/0,a=0,s=0,c=0,l=0;for(let n=0;n<o.length;n++){let u=o[n],d=o[(n+1)%o.length],f=d[0]-u[0],p=d[1]-u[1],m=Math.hypot(f,p);if(m<1e-4)continue;let h=((e-u[0])*p-(t-u[1])*f)/m;h>r&&(r=h,c=p/m,l=-f/m);let g=G.clamp(((e-u[0])*f+(t-u[1])*p)/(m*m),0,1),_=e-u[0]-f*g,v=t-u[1]-p*g,y=Math.hypot(_,v);y<i&&(i=y,a=_/(y||1),s=v/(y||1))}return r<=0?(n?.set(c,0,l),r):(n?.set(a,0,s),i)}}}),r=n.map(({center:e,far:t,edge:n})=>({center:e,radius:t+1.26,gap(r,i,a){let o=Math.hypot(r-e.x,i-e.z)-t-.8;return o>.5?(a?.set(1,0,0),o):n(r,i,a)-.8}})),i=new q,a=new q;return{move:function(e,t,n){i.copy(e),e.addScaledVector(t,n);let o=Math.max(0,Math.hypot(e.x,e.z)-27);for(let t=0;t<8;t++){let t=Math.hypot(e.x,e.z);t>27&&e.multiplyScalar(27/t);let n=!0;for(let t of r){let r=t.gap(e.x,e.z,a);r>=-1e-4||(n=!1,e.addScaledVector(a,-r))}if(n)return o}return e.copy(i),o},obstacles:r,footing:function(e,t){for(let{center:r,far:i,edge:a}of n)if(!(Math.hypot(e.x-r.x,e.z-r.z)>i+.3))for(let n=0;n<12&&a(e.x,e.z)<.23;n++)e.x+=(t.x-e.x)*.09,e.z+=(t.z-e.z)*.09}}}(_5),C5=function(e,t,n,r,i=Math.random){let a=4021,o=()=>(a=a*16807%0x7fffffff)/0x7fffffff,s=(e,t)=>e+o()*(t-e),c=new si;c.position.copy(e8),e.add(c);let l={time:{value:0},veil:{value:0},rattle:{value:0},sway:{value:new K},lag:{value:new K}},u=[],d=[`#5d463e`,`#86695a`,`#a98b76`,`#7d8450`].map(e=>new Y(e)),f=new Y;function p(e,t,n=8,r=.13){let i=new ed(e.map(e=>new q(...e))),a=Math.max(6,Math.round(i.getLength()*5)),s=i.computeFrenetFrames(a,!1),c=[],l=[],p=[],m=o()*6;for(let e=0;e<=a;e++){let u=e/a,p=i.getPointAt(u),h=u*(t.length-1),g=Math.min(t.length-2,Math.floor(h)),_=G.lerp(t[g],t[g+1],h-g);for(let t=0;t<n;t++){let i=t/n*2*Math.PI+u*1.7,a=Math.sin(i*3+u*5+m)*.6+Math.sin(i*5-u*9+m*2)*.4,h=_*(1+r*a),g=s.normals[e].clone().multiplyScalar(Math.cos(i)).addScaledVector(s.binormals[e],Math.sin(i));c.push(p.x+g.x*h,p.y+g.y*h,p.z+g.z*h),f.copy(d[0]).lerp(d[1],.5+.5*a).lerp(d[2],Math.max(0,a)*.55*o()+Math.max(0,g.y)*.2);let v=Math.max(0,g.x*.7-g.z*.35+g.y*.5)*G.clamp(1.25-p.y*.55,0,1);f.lerp(d[3],Math.min(.8,v*(.6+.6*o()))),l.push(f.r,f.g,f.b)}}for(let e=0;e<a;e++)for(let t=0;t<n;t++){let r=e*n+t,i=e*n+(t+1)%n;p.push(r,i,r+n,i,i+n,r+n)}let h=new mo;h.setAttribute(`position`,new Ea(c,3)),h.setAttribute(`color`,new Ea(l,3)),h.setIndex(p),u.push(h)}p([[.02,-.35,0],[.06,.35,.02],[-.14,1.05,.06],[.1,1.8,.02],[.06,2.55,-.05]],[.72,.5,.4,.36,.33],12,.16),p([[.04,2.35,-.05],[-.26,3.3,0],[.06,4.25,-.1],[-.08,5.75,-.1]],[.3,.22,.14,.04]),p([[.02,1.6,.03],[-.75,2.4,.2],[-1.6,2.85,.38],[-2.6,3.6,.58]],[.25,.2,.14,.05]),p([[.08,1.95,0],[.85,2.72,.08],[1.7,3.15,.1],[2.55,3.95,.15]],[.26,.2,.14,.05]),p([[.06,1.8,.06],[.5,2.5,.75],[1.02,2.92,1.4],[1.25,3.7,2.1]],[.22,.18,.13,.05]),p([[.05,2.3,-.05],[-.25,3.15,-.9],[-.42,4.4,-1.9]],[.2,.14,.05]),p([[-.2,3.2,0],[-.85,4,-.2],[-1.5,4.8,-.3]],[.15,.1,.04],6),p([[.02,4,-.1],[.7,4.5,-.18],[1.35,5.15,-.25]],[.13,.09,.04],6),p([[-1.5,2.82,.36],[-2.5,2.75,-.02],[-3.5,3,-.35]],[.12,.08,.03],6),p([[1.6,3.1,.1],[2.65,3.02,.42],[3.6,3.2,.7]],[.12,.08,.03],6),p([[-.7,2.35,.2],[-.9,3.05,.85],[-.75,3.85,1.35]],[.11,.07,.03],6);for(let e=0;e<8;e++){let t=e/8*2*Math.PI+s(-.25,.25),n=s(1.15,2.2),r=s(-.45,.45),i=e=>{let i=t+r*e*e,a=Math.cos(i)*(.3+n*e),o=Math.sin(i)*(.3+n*e);return[a,Z(e8.x+a,e8.z+o)-e8.y+[.42,.12,.045,-.14][Math.round(e*3)],o]};p([i(0),i(1/3),i(2/3),i(1)],[.2,.15,.1,.035],7,.1)}let m=new uc(h2(u),new sp({vertexColors:!0,flatShading:!0,roughness:1,...s2}));m.castShadow=m.receiveShadow=!0,m.material.onBeforeCompile=e=>{e.uniforms.sway=l.sway,e.vertexShader=`uniform vec2 sway;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
      float high = max(0.,position.y)/4.4;
      transformed.xz += sway*high*high;`)},m.userData.round=!0,c.add(m);let h=i8(Array.from({length:5},(e,t)=>({...r8(.5,.125,-.16),matrix:a8(0,0,0,.55+t%2*.3,t*1.2566+t%3*.3,0)}))),g=r?1500:2900,_=new cl(h,new sp({side:2,roughness:.85,...s2}),g),v=new Float32Array(g*4),y=new Float32Array(g*2),b=new oi,x=new q,S=new q,C=new q,w=new q(0,1,0),T=t8.reduce((e,t)=>e+t[3]**2,0);for(let e=0;e<g;e++){let t=o()*T,n=t8.find(e=>(t-=e[3]**2)<=0)??t8[0],[r,i,a,c,l,u]=n;do x.set(o()*2-1,o()*2-1,o()*2-1);while(x.lengthSq()>1||x.lengthSq()<.02);x.normalize(),x.y<-.35&&o()<.6&&(x.y*=-1);let d=o()<.24,p=d?.75*Math.cbrt(o()):s(.82,1.04),m=Math.atan2(x.z,x.x),h=1+.17*Math.sin(m*3+r*2.3)+.1*Math.sin(m*7+a*3),g=x.x**2+x.z**2;S.set(r+x.x*c*p*h,i+x.y*l*p*(x.y<0?.6:1)-.24*g*g*p,a+x.z*c*p*h),b.position.copy(S),C.copy(x).multiplyScalar(.75).add(w).normalize(),b.quaternion.setFromUnitVectors(w,C),b.rotateY(o()*6.3),b.rotateX(s(-.35,.35)),b.scale.setScalar(s(.6,1)),b.updateMatrix(),_.setMatrixAt(e,b.matrix);let E=G.clamp(.42+x.y*.42+(S.y-4.3)*.13+s(-.22,.22)-u*.55,0,1);f.copy(n8[3]).lerp(n8[2],Math.min(1,E*2.4)).lerp(n8[1],G.clamp(E*2.4-.8,0,1)).lerp(n8[0],G.clamp(E*2.6-1.7,0,1)),o()<.08&&f.lerp(n8[4],.6),f.multiplyScalar(d?.42:.84+.2*x.y),_.setColorAt(e,f),x.y=x.y*1.3+.25,x.normalize().multiplyScalar(.8).add(C.set(S.x,(S.y-4)*.8,S.z).multiplyScalar(.09)).normalize(),v.set([x.x,x.y,x.z,o()],e*4),y.set([t8.indexOf(n),Math.hypot(r,a)/3.6],e*2)}h.setAttribute(`outward`,new el(v,4)),h.setAttribute(`trait`,new el(y,2)),_.castShadow=_.receiveShadow=!0,_.frustumCulled=!1,_.material.onBeforeCompile=e=>{Object.assign(e.uniforms,t,l),e.vertexShader=`attribute vec4 outward;
attribute vec2 trait;
uniform float time, veil, rattle;
uniform vec2 sway, lag;
${_6}
`+e.vertexShader.replace(`#include <beginnormal_vertex>`,`vec3 objectNormal = outward.xyz;`).replace(`#include <defaultnormal_vertex>`,`vec3 transformedNormal = normalMatrix*objectNormal;`).replace(`#include <begin_vertex>`,`
        float luck = outward.w;
        vec3 transformed = position*(1.-smoothstep(luck-.12,luck,veil));`).replace(`#include <project_vertex>`,`
        vec4 mvPosition = instanceMatrix*vec4(transformed,1.);
        float squall = gustAt((modelMatrix*mvPosition).xz);
        // Every layer rides its own limb, further out swinging wider.
        float ride = time*(.75+.09*trait.x)+trait.x*2.1;
        mvPosition.xyz += trait.y*(.03+.16*squall)*vec3(.9*sin(ride),1.2*sin(ride*1.31+1.),.6*cos(ride));
        mvPosition.xyz += vec3(.94,-.12,-.34)*squall*(.3+.07*sin(time*6.5+luck*9.))*(.4+trait.y);
        // It goes with its limb, and the ends of the limbs arrive late.
        float high = max(0.,mvPosition.y)/4.4;
        vec2 behind = lag-sway;
        mvPosition.y -= dot(normalize(mvPosition.xz+.001),behind)*trait.y*.8;
        mvPosition.xz += sway*high*high+behind*trait.y;
        // Each sprig stirs, and rustles for a moment if the trunk is struck.
        // The speeds never change, only how far: a changing speed would make
        // the whole crown buzz.
        float tip = length(position);
        mvPosition.xyz += (outward.xyz*.6+vec3(luck-.5,.3,.5-luck))*tip*(.05*sin(time*(2.1+2.3*luck)+luck*50.)+(.13*squall+.11*rattle)*sin(time*(7.+2.6*luck)+luck*91.));
        mvPosition = modelViewMatrix*mvPosition;
        gl_Position = projectionMatrix*mvPosition;`),e.fragmentShader=`uniform float night;
`+e.fragmentShader.replace(`#include <normal_fragment_begin>`,`float faceDirection = 1.;
vec3 normal = normalize(vNormal);
vec3 nonPerturbedNormal = normal;`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
totalEmissiveRadiance += diffuseColor.rgb*diffuseColor.rgb*mix(.42,.06,night);`)},c.add(_);let E=(e,n)=>(e.onBeforeCompile=e=>{Object.assign(e.uniforms,t,l),e.vertexShader=`uniform float time;
${_6}
`+e.vertexShader.replace(`#include <project_vertex>`,`
        vec4 mvPosition = instanceMatrix*vec4(transformed,1.);
        float bend = position.y*position.y*${n.toFixed(2)};
        mvPosition.xyz += bend*vec3(.94,-.1,-.34)*(.1+.13*sin(time*1.4+mvPosition.x*1.9+mvPosition.z)+1.3*gustAt(mvPosition.xz));
        mvPosition = modelViewMatrix*mvPosition;
        gl_Position = projectionMatrix*mvPosition;`)},e),D=(e,t)=>{let n=new Y(t),r=[];for(let t=0;t<e.attributes.position.count;t++)r.push(n.r,n.g,n.b);return e.setAttribute(`color`,new Ea(r,3)),e.index?e.toNonIndexed():e},O=[];for(let e=0;e<9;e++){let t=e*.698+s(-.2,.2),n=s(.62,.95);for(let e=0;e<9;e++){let r=(e+1)/9.5,i=n*r,a=n*(.95*r-.72*r*r),o=.27*Math.sin(Math.PI*Math.min(1,r*.86+.14))*n;for(let e of[-1,1])O.push({...r8(o,.055*n,-.25),matrix:new J().makeRotationY(t).multiply(a8(0,a,i,1.45,e*1.15,0))})}}let k=(t,n,r)=>{let i=new cl(t,n,r.length);return r.forEach(([e,t,n],r)=>{b.position.set(e,Z(e,t)-.02,t),b.rotation.set(0,o()*6.3,0),b.scale.setScalar(n),b.updateMatrix(),i.setMatrixAt(r,b.matrix)}),i.castShadow=i.receiveShadow=!0,i.frustumCulled=!1,e.add(i),i},A=(e,t)=>[b3.x+Math.cos(e)*t,b3.z+Math.sin(e)*t];k(i8(O),E(new sp({color:`#5f8a3a`,side:2,...s2}),.5),[[3.5,1.15],[3.95,1.7],[4.45,1.3],[5.2,1.6],[5.75,1.25],[2.85,1.55],[2.35,1.9]].map(([e,t])=>[...A(e,t),s(.75,1.15)]));let j=[D(new hu(.012,.018,.5,4).translate(0,.25,0),`#5b7a3a`)];for(let e=0;e<5;e++){let t=e%2?1:-1,n=.3+e*.055;j.push(D(new hu(.018,.05,.085,5).translate(t*(.075-.008*e),n-.02,.02*t),e>3?`#8f8fe8`:`#6f73d6`))}let M=Array.from({length:11},(e,t)=>A(t*.571+s(-.15,.15),s(2.75,3.95)));k(h2(j),E(new sp({vertexColors:!0,...s2}),1.1),M.flatMap(([e,t])=>Array.from({length:9},()=>[e+s(-.42,.42),t+s(-.42,.42),s(.75,1.25)])));let N=new wf(.1,8,4,0,Math.PI*2,0,Math.PI*.55).scale(1,.72,1).translate(0,.12,0);k(h2([D(new hu(.026,.036,.15,6).translate(0,.07,0),`#eadcc0`),D(N,`#b8442f`)]),new sp({vertexColors:!0,flatShading:!0,...s2}),[[1.05,.98],[1.25,1.12],[1.16,1.3],[2.25,1.05],[2.4,1.22],[.2,1.15],[.05,1.32],[.3,1.4]].map(([e,t],n)=>[...A(e,t),[1.7,1.15,.8,1.5,.95,1.35,.9,.65][n]]));let P=r?260:460,ee=P+110,te=new cl(i8([{...r8(1,.27,.3),matrix:a8(0,-.5,0,0,0,0)}]),new sp({side:2,flatShading:!0,...s2}),ee);te.frustumCulled=!1,te.castShadow=te.receiveShadow=!0,e.add(te);let F=(e,t)=>e+i()*(t-e),I=new J().makeScale(0,0,0),ne=new ln,L=new q,re=new J,ie=(e,t)=>Z(e,t)+.05+.2*(1-e6(e,t)),ae=(e,t,n=e.size)=>te.setMatrixAt(t,re.compose(e.at,ne.setFromEuler(e.turn),L.setScalar(Math.max(1e-4,n)))),oe=Array.from({length:ee},(e,t)=>{let n={stage:`idle`,keeps:t<P,at:new q,speed:new q,turn:new mr(0,0,0,`YXZ`),matrix:new J,local:new J,phase:o()*9,size:s(.17,.28),age:0,rest:0};if(te.setMatrixAt(t,I),te.setColorAt(t,f.copy(n8[Math.floor(o()*5)]).multiplyScalar(s(.72,1))),n.keeps){let[e,r]=A(o()*6.3,.75+3.7*Math.sqrt(o())*s(.7,1.12));n.stage=`rest`,n.at.set(e,ie(e,r)+s(0,.05),r),n.turn.set(-Math.PI/2+s(-.4,.4),o()*6.3,s(-.4,.4)),ae(n,t)}return n}),se=0;function ce(e,t,n,r=0,i=0,a=0){se=(se+1)%(ee-P);let o=oe[P+se];o.stage!==`stuck`&&(Object.assign(o,{stage:`fall`,phase:F(0,9),size:F(.2,.3),age:0,rest:F(6,14)}),o.at.set(e,t,n),o.speed.set(r,i,a),o.turn.set(F(0,6),F(0,6),F(0,6)))}function R([e,t,n,r]){ce(e8.x+e+F(-r,r)*.8,e8.y+t-.2,e8.z+n+F(-r,r)*.8,F(-.4,.4),F(-.6,.2),F(-.4,.4))}function le(e,t,n,r){e.stage=`fall`,e.age=.7,e.speed.set(t,n,r)}let ue={x:0,y:0,vx:0,vy:0},de={x:0,y:0,vx:0,vy:0},fe=new K;function pe(e,t,n,r,i,a){e[`v`+t]+=(r*r*(n-e[t])-2*i*r*e[`v`+t])*a,e[t]+=e[`v`+t]*a}let me=new q(n.z,0,-n.x).normalize(),he=new q().crossVectors(n,me),ge=e8.clone().setY(e8.y+4.4),_e=new q,ve=()=>t8[Math.floor(i()*t8.length)],z=[],ye=2;return{base:e8,crown:ge,girth:.5,trunk:[m],loose:oe,group:c,obstacle:c6(e8,1.48),covers(e,t=0){return C.set(e.x,Z(e.x,e.z)+1,e.z).sub(ge),C.dot(n)<0&&Math.hypot(C.dot(me)/(3.3+t),C.dot(he)/(2+t))<1},shift(e,t){return t.set(ue.x,0,ue.y).multiplyScalar((Math.max(0,e)/`4.4`)**2)},bump(e,t,n=1){ue.vx+=e*n*1.05,ue.vy+=t*n*1.05,l.rattle.value=Math.min(1,n*.8);for(let e=0;e<26*n;e++)z.push({wait:F(.05,1.5)**1.3,pad:ve()})},over(e,t=1.7){ce(e.x+F(-.12,.12),e.y+t,e.z+F(-.12,.12),0,-.3,0)},shed(){for(let e of oe)e.stage===`stuck`&&(e.at.setFromMatrixPosition(e.matrix),le(e,F(-2.6,2.6),F(1.4,2.8),F(-2.6,2.6)))},get riders(){return oe.filter(e=>e.stage===`stuck`).length},update(e,t,n,r,a,o=[n]){l.time.value=t,l.rattle.value*=Math.exp(-1.5*e);let s=a.at(e8);fe.set(a.direction.x,a.direction.z).multiplyScalar(s*.2*(1+.3*Math.sin(t*2.1)+.18*Math.sin(t*3.4+1)));let c=Math.ceil(e*120);for(let t=0;t<c;t++)for(let t of[`x`,`y`])pe(ue,t,fe[t],6.6,.13,e/c),pe(de,t,ue[t],8.4,.17,e/c);l.sway.value.set(ue.x,ue.y),l.lag.value.set(de.x,de.y);let u=this.covers(n)?.74:0;l.veil.value+=G.clamp(u-l.veil.value,-1.4*e,1.4*e),(ye-=e*(1+s*26))<0&&(R(ve()),ye=F(1.3,4)),z=z.filter(t=>(t.wait-=e)>0||R(t.pad));let d=_e.lengthSq()?_e.distanceTo(n)/e:0,f=d>.5&&d<20&&Math.hypot(n.x-e8.x,n.z-e8.z)<6,p=!1;oe.forEach((t,c)=>{let{at:l,speed:u,turn:m}=t;if(t.stage===`idle`)return;if(t.stage===`rest`){if(f||s>.3){let r=9,c=9,u=9;if(f)for(let e of o){let t=l.x-e.x,n=l.z-e.z,i=Math.hypot(t,n);i<u&&(u=i||.01,r=t,c=n)}f&&u<.5&&i()<e*d*2.6?(this.kicked?.(l),le(t,r/u*.8+(n.x-_e.x)/e*.45,F(.7,1.3+.35*d),c/u*.8+(n.z-_e.z)/e*.45)):s>.3&&i()<e*s*.8&&le(t,a.direction.x*4,F(.6,2),a.direction.z*4)}if(t.keeps||t.stage!==`rest`)return}if(p=!0,t.age+=e,t.stage===`stuck`){t.rest-=e*(1+d*1.6+s*8),t.matrix.multiplyMatrices(r.matrixWorld,t.local),t.rest<0&&(l.setFromMatrixPosition(t.matrix),C.set(l.x-n.x,0,l.z-n.z).normalize(),le(t,C.x*1.3-(n.x-_e.x)/e*.2,.35,C.z*1.3-(n.z-_e.z)/e*.2)),te.setMatrixAt(c,t.matrix);return}let h=t.size;if(t.stage===`fall`){let n=t.age*2.6+t.phase;u.y+=(-.95-.4*Math.sin(n*2)-u.y)*(1-Math.exp(-3*e)),u.x+=(.95*Math.sin(n)+.25+a.direction.x*s*6-u.x)*(1-Math.exp(-2.4*e)),u.z+=(.6*Math.cos(n*.8)-.08+a.direction.z*s*6-u.z)*(1-Math.exp(-2.4*e)),l.addScaledVector(u,e),m.x+=e*(1.3+Math.sin(n)),m.z=.8*Math.sin(n),m.y+=e*.9;let i=ie(l.x,l.z);l.y<i&&u.y<0?(l.y=i,t.stage=`rest`,t.age=0,m.set(-Math.PI/2+F(-.35,.35),F(0,6),F(-.35,.35))):r&&!t.keeps&&t.age>.3&&t.age!==.7&&u.y<0&&(r.worldToLocal(C.copy(l)),C.y>.82&&C.y<1.02&&Math.abs(C.x)<.4&&C.z>-.66&&C.z<.55&&this.riders<5&&(t.stage=`stuck`,t.rest=F(4,9),C.y=.925+.012*this.riders,t.local.compose(C,ne.setFromEuler(m.set(-Math.PI/2+F(-.15,.15),F(0,6),F(-.15,.15))),L.setScalar(t.size)),t.matrix.multiplyMatrices(r.matrixWorld,t.local)))}else h*=1-G.smoothstep(t.age,t.rest,t.rest+2),t.age>t.rest+2&&(t.stage=`idle`);ae(t,c,h)}),_e.copy(n),p&&(te.instanceMatrix.needsUpdate=!0)}}}(o5,p5.uniforms,u5.clone().normalize(),s5);x5.push(C5.obstacle);var w5=function(e,t){let n=[new q(.82,2.78,1.12),new q(1.1,2.98,1.6)].map(e=>e.add(t.base)),r=n[0].clone().add(n[1]).multiplyScalar(.5),i=new q().subVectors(n[1],n[0]).setY(0).normalize(),a=new q(i.z,0,-i.x),o=new q(r.x,Z(r.x,r.z)+.72,r.z),s=new sp({color:`#e0c795`,roughness:1,...s2}),c=new uc(new mu(.38,.09,.86),new sp({color:`#bd6a40`,roughness:1,flatShading:!0,...s2}));c.castShadow=c.receiveShadow=!0,e.add(c);let l=n.map((t,n)=>{let r=new uc(new hu(.027,.027,1,5).translate(0,-.5,0),s),a=new uc(new wf(.048,6,4),s);r.castShadow=!0,e.add(r,a);let c=o.clone().addScaledVector(i,n?.33:-.33);return{hook:t,home:t.clone(),line:r,knot:a,at:c,next:c.clone(),velocity:new q,length:c.distanceTo(t)}}),[u,d]=l,f=[];for(let e of[-.42,-.21,0,.21,.42])for(let t of[-.17,.17])f.push([e,t]);let p=[.4,.6,.78,.93],m=o.clone(),h=new q,g=new q,_=new q(0,1,0),v=new q,y=new q,b=new q,x=new q,S=new q,C=new q,w=new ln,T=new J,E=new q(0,-1,0),D={a:t.base,b:t.base.clone().setY(t.base.y+2.2),r:t.girth??.4};function O(){m.copy(u.next).add(d.next).multiplyScalar(.5),g.subVectors(d.next,u.next).normalize(),_.copy(r).sub(m),_.addScaledVector(g,-_.dot(g)).normalize(),v.crossVectors(_,g)}function k({position:e,quaternion:t,size:n},r){C.subVectors(y,e).applyQuaternion(w.copy(t).invert());let i=n.x+r-Math.abs(C.x),a=n.y+r-Math.abs(C.y),o=n.z+r-Math.abs(C.z);if(i<=0||a<=0||o<=0)return 0;let s=Math.min(i,a,o);return b.set(s===i?Math.sign(C.x):0,s===a?Math.sign(C.y):0,s===o?Math.sign(C.z):0).applyQuaternion(t),s}let A=(e,t)=>e.size?k(e,t):function(e,t,n){x.subVectors(t,e);let r=o8(b.subVectors(y,e).dot(x)/Math.max(1e-4,x.lengthSq()),0,1);b.subVectors(y,e).addScaledVector(x,-r);let i=b.length();return i>=n?0:(b.divideScalar(i||1),n-i)}(e.a,e.b,e.r+t);function j(e,t,n){if(!e.body)return;S.copy(u.velocity).multiplyScalar(t).addScaledVector(d.velocity,n).sub(e.velocity);let r=-S.dot(b);r>N.knock&&(N.knock=r,N.from.copy(b))}function M(e){for(let[t,n]of f){y.copy(m).addScaledVector(g,t).addScaledVector(v,n);let r=Math.min(.06,A(e,.05));if(!r)continue;let i=.5-t/.66,a=.5+t/.66;j(e,i,a);let o=r/(i*i+a*a);u.next.addScaledVector(b,o*i),d.next.addScaledVector(b,o*a),O()}for(let t of l)for(let n of p){y.lerpVectors(t.hook,t.next,n);let r=Math.min(.06,A(e,.03));r&&(j(e,t===u?n:0,t===d?n:0),b.y=0,t.next.addScaledVector(b,r/n),O())}}let N={way:a,seat:m,speed:h,rest:o,obstacle:c6(o.clone().setY(0),1.15),core:c6(o.clone().setY(0),.82),knock:0,from:new q,along:e=>(m.x-o.x)*e.x+(m.z-o.z)*e.z,pace:e=>h.x*e.x+h.z*e.z,update(e,n,r,i){let s=Math.ceil(e*120),f=e/s,p=i.at(o),y=.08*Math.sin(n*.7)*Math.sin(n*.23+1),b=r.filter(e=>(e.position??e.a).distanceTo(m)<3);N.knock=0;for(let{hook:e,home:n}of l)e.copy(n).add(t.shift(n.y-t.base.y,x));for(let t of b)t.velocity?.subVectors(t.position,t.was).divideScalar(e);for(let e=1;e<=s;e++){for(let e of l){let{velocity:t,at:r,next:o}=e;t.y-=9.4*f;let s=p*(2.6+1.3*Math.sin(n*2.4+(e===u?0:.7)));t.addScaledVector(a,y*f).addScaledVector(i.direction,s*f),t.multiplyScalar(Math.exp(-.16*f)),o.copy(r).addScaledVector(t,f)}x.subVectors(u.velocity,d.velocity).multiplyScalar(.5*(1-Math.exp(-1.1*f))),u.velocity.sub(x),d.velocity.add(x);for(let e=0;e<5;e++){O();for(let e of b)M(e);M(D),x.subVectors(d.next,u.next);let e=x.length();x.multiplyScalar(.5*(e-.66)/e),u.next.add(x),d.next.sub(x);for(let{next:e,hook:t,length:n}of l){let r=x.subVectors(e,t).length();r>n&&e.copy(t).addScaledVector(x,n/r)}}for(let{velocity:e,at:t,next:n}of l)e.subVectors(n,t).divideScalar(f).clampLength(0,3.3),t.copy(n)}for(let e of r)e.was?.copy(e.position);O(),h.copy(u.velocity).add(d.velocity).multiplyScalar(.5),c.quaternion.setFromRotationMatrix(T.makeBasis(v,_,g)),c.position.copy(m);for(let{hook:e,at:t,line:n,knot:r}of l)n.position.copy(e),x.subVectors(t,e),n.scale.y=x.length(),n.quaternion.setFromUnitVectors(E,x.normalize()),r.position.copy(t).addScaledVector(_,-.07)}};return N}(o5,C5),T5=function(){let e=new Float32Array(168200),t=new Float32Array(84100),n=new Uint8Array(336400);for(let e=0;e<n.length;e+=4)n[e]=n[e+1]=128;let r=new Cc(n,290,290);r.magFilter=r.minFilter=s,r.needsUpdate=!0;let i=new Set,a=0;return{map:r,stamp:function(n,r,a,o,s=0,c=0){let l=Math.ceil(a/.2),u=Math.floor((n+29)/.2),d=Math.floor((r+29)/.2);for(let f=Math.max(1,d-l);f<=Math.min(288,d+l);f++)for(let d=Math.max(1,u-l);d<=Math.min(288,u+l);d++){let l=(d+.5)*.2-29-n,u=(f+.5)*.2-29-r,p=Math.hypot(l,u)/a;if(p>=1)continue;let m=o*(1-p*p),h=f*290+d;if(m<t[h])continue;t[h]=m;let g=l/a+s,_=u/a+c,v=Math.max(.2,Math.hypot(g,_));e[h*2]=g/v,e[h*2+1]=_/v,i.add(h)}},update(o){if(!((a+=o)<.03||!i.size)){for(let r of i)t[r]-=a*(.035+.16*t[r]),t[r]<=0&&(t[r]=0,i.delete(r)),n[r*4]=128+127*e[r*2],n[r*4+1]=128+127*e[r*2+1],n[r*4+2]=255*Math.min(1,t[r]);a=0,r.needsUpdate=!0}}}}(),E5=function(e,t,n,r=Math.random){let i=(e,t)=>e+r()*(t-e),a=e=>new Ca(new Float32Array(2336*e),e).setUsage(pt),o=a(3),s=a(3),c=a(4),l=a(2),u=[];for(let e=0;e<16;e++)for(let t=0;t<=72;t++)for(let n of[0,1]){let r=(e*73+t)*2+n;c.setXYZW(r,t/72,n*2-1,0,0),l.setXY(r,-99,1),t<72&&!n&&u.push(r,r+1,r+2,r+1,r+3,r+2)}let d=new mo;d.setAttribute(`position`,o),d.setAttribute(`way`,s),d.setAttribute(`stroke`,c),d.setAttribute(`birth`,l),d.setIndex(u);let f={clock:{value:0},night:t.night,view:{value:n.clone()}},p=new uc(d,new ap({uniforms:f,transparent:!0,depthWrite:!1,side:2,blending:5,blendSrc:201,blendDst:205,blendSrcAlpha:200,blendDstAlpha:201,vertexShader:`
      attribute vec3 way;
      attribute vec4 stroke;
      attribute vec2 birth;
      uniform float clock;
      uniform vec3 view;
      varying float across, body;
      void main() {
        // The stroke is a window that slides along its path.
        float head = (clock-birth.x)*birth.y;
        float x = (head-stroke.x)/stroke.w;
        body = x > 0. && x < 1. ? pow(max(0.,sin(3.14159*pow(x,.62))),.8) : 0.;
        body *= smoothstep(0.,.1,stroke.x)*(1.-smoothstep(.86,1.,stroke.x));
        across = stroke.y;
        vec3 side = cross(way,view);
        side /= max(length(side),.001);
        gl_Position = projectionMatrix*viewMatrix*vec4(position+side*stroke.y*stroke.z*(.25+.75*body),1.);
      }`,fragmentShader:`
      uniform float night;
      varying float across, body;
      void main() {
        float a = body*(1.-smoothstep(.25,1.,abs(across)));
        if (a < .004) discard;
        a *= mix(.62,.3,night);
        gl_FragColor = vec4(mix(vec3(1.,.995,.96),vec3(.62,.75,1.),night)*a,a*.8);
      }`}));p.frustumCulled=!1,p.renderOrder=4,p.visible=!1,e.add(p);let m=Array.from({length:73},()=>new q),h=new q,g=0,_=0,v=-99,y=new q;return{mesh:p,update(e,t,n,a){if(f.clock.value=t,p.visible=t-v<3.2,!a.blowing){_=0;return}if((_-=e)>0)return;_=i(.08,.2);let{direction:u}=a,d=i(-8,8),b=a.front-n.dot(u)+i(-7,.5);b<-17||b>9||(y.set(n.x+u.x*b-u.z*d,0,n.z+u.z*b+u.x*d),function(e,t,n){let a=g++%16,u=i(9,15),d=+(r()<.36),f=i(.5,.95),p=i(.42,.66),_=i(.5,2.6),y=i(.15,.45),b=i(0,6),x=i(-.5,.5),S=d*2*Math.PI*f,C=u+S;m.forEach((n,r)=>{let i=r/72*C,a=G.clamp(i-u*p,0,S),o=i-a,s=a/f,c=o+Math.sin(s)*f,l=(1-Math.cos(s))*f,m=x*Math.sin(o*.3+b)+.16*s*d;n.set(e.x+t.x*c-t.z*m,0,e.z+t.z*c+t.x*m),n.y=Z(e.x+t.x*o,e.z+t.z*o)+_+l+y*Math.sin(o*.55+b)});let w=i(9.5,12.5),T=i(.05,.105),E=i(.4,.6);m.forEach((e,t)=>{h.subVectors(m[Math.min(72,t+1)],m[Math.max(0,t-1)]).normalize();for(let r of[0,1]){let i=(a*73+t)*2+r;o.setXYZ(i,e.x,e.y,e.z),s.setXYZ(i,h.x,h.y,h.z),c.setZ(i,T),c.setW(i,E),l.setXY(i,n,w/C)}});for(let e of[o,s,c,l])e.needsUpdate=!0;v=n}(y,u,t))}}}(o5,p5.uniforms,u5.clone().normalize()),e7=function(e,t){let n=[],r=[],i=[],a=[[c8,-.15,-.15]];for(let e=1;e<=14;e++){let[t,n,r]=a[e-1],i=1.15*G.smoothstep(r+.25,.9,5);a.push([t-Math.sin(i)*.5,n+Math.cos(i)*.5,r+.5])}for(let e=0;e<=288;e++){let t=e/288*2*Math.PI;for(let o=0;o<=14;o++){let[s,c,l]=a[o],u=Math.cos(t)*s,d=Math.sin(t)*s;if(n.push(u,Z(Math.cos(t)*c8,Math.sin(t)*c8)+c,d),r.push(e/288*l8,l,0),e<288&&o<14){let t=e*15+o,n=t+14+1;i.push(t,n,t+1,n,n+1,t+1)}}}let o=n.length/3;for(let e=0;e<=288;e++){let t=e/288*2*Math.PI;for(let a=0;a<=12;a++){let s=(a/12*2-1)*4.6,c=Math.cos(t)*(c8+s),l=Math.sin(t)*(c8+s);if(n.push(c,Z(c,l)+.34,l),r.push(e/288*l8,s,1),e<288&&a<12){let t=o+e*13+a,n=t+12+1;i.push(t,n,t+1,n,n+1,t+1)}}}let s=new mo;s.setAttribute(`position`,new Ea(n,3)),s.setAttribute(`place`,new Ea(r,3)),s.setIndex(i);let c={clock:{value:0},night:t.night,hits:{value:Array.from({length:8},()=>new er(0,0,-99,0))},near:{value:new q(0,1,0)}},l=new uc(s,new ap({uniforms:c,side:2,transparent:!0,depthWrite:!1,blending:5,blendSrc:201,blendDst:205,blendSrcAlpha:200,blendDstAlpha:201,vertexShader:`attribute vec3 place; varying vec3 at;
      void main() { at = place; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,fragmentShader:`
      uniform float clock, night;
      uniform vec4 hits[8];
      uniform vec3 near;
      varying vec3 at;
      const float around = ${l8.toFixed(4)};
      float hash(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545); }
      float from(vec2 p, vec2 q) {
        return length(vec2(mod(p.x-q.x+around*.5,around)-around*.5,p.y-q.y));
      }
      void main() {
        vec2 r = vec2(1.,1.7320508), h = r*.5;
        vec2 uv = at.xy/${u8.toFixed(5)};
        vec2 a = mod(uv,r)-h, b = mod(uv-h,r)-h;
        vec2 g = dot(a,a) < dot(b,b) ? a : b;
        vec2 cell = (uv-g)*${u8.toFixed(5)};
        vec2 q = abs(g);
        float edge = max(dot(q,vec2(.5,.8660254)),q.x)*2.;
        float luck = hash(floor(vec2(mod(cell.x,around-.01),cell.y)*7.+.5));

        // Awake where something is close by.
        // The ground is only ever lit from the foot of the wall.
        float d = from(cell,at.z > .5 ? vec2(near.x,0.) : near.xy);
        float lit = near.z*exp(-d*d*.28)*(.7+.3*sin(clock*2.1+luck*6.3));
        float spark = 0.;
        for (int i = 0; i < 8; i++) {
          float age = clock-hits[i].z;
          if (age < 0. || age > 2.6) continue;
          float s = at.z > .5 ? length(vec2(from(cell,vec2(hits[i].x,0.)),.6)) : from(cell,hits[i].xy);
          // Each cell takes the push from its neighbour a little unevenly.
          float front = s-age*(7.5-age*1.2)+(luck-.5)*.7;
          float fade = hits[i].w*exp(-age*1.5)*exp(-s*.16);
          lit += fade*(1.25*exp(-front*front*1.9)+.5*exp(-s*1.05)*exp(-age*1.8));
          spark += hits[i].w*exp(-s*s*2.2)*exp(-age*7.);
        }
        if (lit+spark < .004) discard;
        // Lines swell and cells fill as the push goes through.
        float line = smoothstep(.93-.1*min(1.,lit),1.,edge);
        float inner = smoothstep(.2,1.,edge)*.34+.1*step(.72,luck);
        float strength = lit*(line*.95+inner*(.35+.65*min(1.,lit)))+spark*.55;
        // Fades out overhead, brightest where it meets the grass.
        strength *= at.z > .5
          ? .62*(1.-smoothstep(.6,${4.6.toFixed(2)},abs(at.y)))
          : 1.25*(1.-smoothstep(2.4,6.4,at.y))*(1.+.9*exp(-max(0.,at.y)*4.5));
        vec3 cool = mix(vec3(.42,.72,1.),vec3(.7,.58,1.),.5+.5*sin(cell.x*.55+cell.y*.9+clock*.4));
        vec3 color = mix(cool,vec3(1.,.97,.95),min(1.,spark+lit*line*.55));
        strength = min(1.15,strength);
        // By day it has to cover a little as well as glow to be seen.
        gl_FragColor = vec4(color*strength*mix(.95,.8,night),strength*mix(.7,.18,night));
      }`}));l.renderOrder=5,l.frustumCulled=!1,l.visible=!1,e.add(l);let u=0,d=-99,f=(e,t)=>(Math.atan2(t,e)+2*Math.PI)%(2*Math.PI)*c8;return{hit(e,t,n,r=1){let i=Math.atan2(n,e),a=Z(Math.cos(i)*c8,Math.sin(i)*c8);c.hits.value[u++%8].set(f(e,n),Math.max(.1,t-a),c.clock.value,r),d=c.clock.value},update(e,t,n,r){c.clock.value=t;let i=c.near.value;i.x=f(n.x,n.z);let a=.7*r;i.z+=(a-i.z)*(1-Math.exp(-6*e)),l.visible=i.z>.004||t-d<2.7}}}(o5,p5.uniforms),t7=function(e,t,n,r,i,a){let o=721;function s(){return(o=Math.imul(o,1664525)+0x3c6ef35f>>>0)/4294967296}let c={position:[],stem:[],index:[]};for(let e=0;e<9;e++){let t=(e+s()*.8)*2*Math.PI/9,n=Math.cos(t),r=Math.sin(t),i=.04+.2*Math.sqrt(s()),a=n*i,o=r*i,l=.62+s()*.62,u=l*(.075+s()*.05),d=l*(.16+s()*.5),f=s(),p=c.position.length/3;for(let e of[0,.52,1])for(let t of e<1?[-1,1]:[0]){let i=u*(1-e*.55)*t;c.position.push(n*d*e*e-r*i,e*l*(1-.12*e),r*d*e*e+n*i),c.stem.push(a,o,f,e)}c.index.push(p,p+1,p+2,p+2,p+1,p+3,p+2,p+3,p+4)}let l=new Ea(c.position,3),u=new Ea(c.stem,4),d={...t.uniforms,...n,...np.clone(X.fog),density:{value:1},time:{value:0},trailMap:{value:i.map}},f=new ap({uniforms:d,fog:!0,side:2,...c2,vertexShader:`
      #include <fog_pars_vertex>
      uniform float time, density;
      attribute float rank;
      attribute vec4 stem, spot, trait;
      centroid varying vec3 tint;
      ${s6}
      ${_6}
      
  uniform sampler2D trailMap;
  // xy: which way it lies, z: how flat.
  vec3 trailAt(vec2 p) {
    vec3 t = textureLod(trailMap,p/58.+.5,0.).rgb;
    return vec3((t.xy*2.-1.)*t.z,t.z);
  }

      void main() {
        float c = cos(trait.x), s = sin(trait.x);
        mat2 turn = mat2(c,s,-s,c);
        vec2 off = turn*stem.xy;
        vec3 root = vec3(spot.x+off.x,spot.y+dot(trait.zw,off),spot.z+off.y);
        float t = stem.w;
        float luck = fract(stem.z+spot.x*3.7+spot.z*5.3);
        // A few stalks stand above the rest and carry seed.
        float seedling = step(.977,luck)*step(.3,trait.y);
        // Tufts past the density limit shrink away rather than vanish.
        float size = spot.w*(.8+.4*luck)*(1.+.75*seedling)*(1.-smoothstep(density,density+.15,rank));
        vec3 p = root+vec3(turn*position.xz*size*(1.-.5*seedling),position.y*size).xzy;
        float weight = t*t*size*.8;

        // Burn to stubble, hold, then grow back blade by blade.
        vec2 fire = burnAt(root.xz);
        float caught = fire.y > 0. ? smoothstep(.12,.5,fire.y+(luck-.5)*.4) : 0.;
        float age = fire.x-luck*.25;
        float char = charred(age-max(0.,age-3.)*(luck-.5)*.35)*caught;
        p = mix(p,root,char*(.72+.14*luck));

        // Long swells crossing the field, with a quicker shiver on top.
        float swell = textureLod(cloudMap,root.xz*.05-vec2(time*.045,-time*.016),0.).r;
        float shiver = sin(root.x*3.1+root.z*2.3-time*3.4+luck*5.);
        float squall = gustAt(root.xz);
        vec2 breeze = vec2(.94,-.34)*(smoothstep(.35,.75,swell)*.5+.06*shiver+.05);
        breeze += gust.xy*squall*(1.25+.32*sin(time*17.+root.x*2.+luck*6.));
        p.xz += weight*breeze;
        p.y -= weight*squall*.42;
        // Pressed flat where a foot is or was, and lighter for showing its side.
        vec3 flat3 = trailAt(root.xz);
        float laid = flat3.z*(.8+.4*luck);
        p.xz += weight*flat3.xy*1.15;
        p.y -= weight*laid*.72;
        // The shot's pressure wave rolls outward and flattens the field.
        vec2 away;
        float beam = fromBeam(root.xz,away);
        float blastWave = exp(-abs(beam-blastAge*10.)*.9)*exp(-blastAge*2.6);
        p.xz += away*weight*blastWave*2.1;
        p.y -= weight*blastWave*.55;

        // Dark at the root, warmer toward the tip, drier in some patches.
        float dry = trait.y;
        vec3 tip = mix(vec3(.17,.36,.055),vec3(.62,.6,.13),clamp(dry*.75+(luck-.5)*.45,0.,1.));
        tip = mix(tip,vec3(.78,.6,.27),seedling*step(.4,t));
        vec3 color = mix(vec3(.035,.095,.04),tip,.16+.84*pow(t,.85));
        color *= .9+.2*luck;
        color *= 1.+.3*smoothstep(.5,.8,swell)*t+.45*squall*t+.16*laid*t;

        vec3 at = root+vec3(0.,.12+.2*t*size,0.);
        float lit = shadowAt(at)*mix(.3,1.,cloudLight(root));
        // Blades glow a little when the light is behind them.
        float through = 1.+.5*t*smoothstep(.35,-.5,toSun.z);
        tint = color*(ambient*(.72+.28*t)+direct*lit*(.55+.6*t)*through)*1.12;
        tint += color*vec3(1.,.62,.34)*lampLight(at)*3.4*(.3+.7*t);

        tint += (color*2.1+.015)*vec3(.75,.85,.2)*flyLight(at)*(.3+.7*t);

        // Firelight, warm on the tips and brighter in the dark.
        tint += (color+.02)*vec3(1.,.4,.1)*fireLight(at)*mix(1.5,2.9,night)*(.25+.75*t);

        tint = mix(tint,vec3(.03,.022,.024)*(ambient+direct*lit),min(1.,char*1.25));
        // New shoots come in paler before they match the rest.
        float fresh = caught*smoothstep(${i6.start-.5},${i6.start+2}.,age)*(1.-smoothstep(${i6.end-1.5},${i6.end+4}.,age));
        tint = mix(tint,vec3(.36,.6,.12)*(ambient+direct*lit)*(.4+.8*t),fresh*.6*(1.-char));
        tint += vec3(1.,.26,.03)*caught*step(0.,age)*exp(-age*1.9)*(.35+1.3*t)*(.7+.5*sin(clock*17.+luck*40.));
        // Here and there the end of a stalk goes on glowing.
        tint += vec3(1.5,.3,.04)*char*step(.74,luck)*smoothstep(.45,1.,t)*step(0.,age)*exp(-max(0.,age-luck*3.)*.75)*(.6+.4*sin(clock*(3.+4.*luck)+luck*90.));
        tint += (vec3(1.,.33,.08)*exp(-beam*1.15)+vec3(.8,.1,.16)*.4*exp(-beam*.5))*blastLight*(.2+.6*t);
        vec4 mvPosition = modelViewMatrix*vec4(p,1.);
        gl_Position = projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,fragmentShader:`
      #include <fog_pars_fragment>
      centroid varying vec3 tint;
      void main() {
        gl_FragColor = vec4(max(tint,0.),1.);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`}),p=a?.4:.33,m=Array.from({length:196},()=>({spot:[],trait:[],low:99,high:-99})),h=0;for(let e=-41;e<41;e+=p)for(let t=-41;t<41;t+=p){let n=Math.min(40.99,e+s()*p*1.1),i=Math.min(40.99,t+s()*p*1.1),a=s(),o=s(),c=n6(n,i),l=r6(n,i),u=Math.max(G.smoothstep(c,-.55,.4),l*.75,.035),d=E3(n,i),f=e6(n,i);if(s()>u*(1-.3*d)*(1-.8*f))continue;let g=Math.hypot(n-w3.x,i-w3.z);if(g<.75||s()>g-.55||r.some(e=>Math.hypot(e.center.x-n,e.center.z-i)<(e.radius-1.26)*.72)||x3.some(e=>Math.hypot((n-e.x)/e.rx,(i-e.z)/e.rz)<1.15))continue;let _=.5+.28*Math.sin(n*.55+i*.31+1.2)+.22*Math.sin(i*.73-n*.4),v=.5+.25*Math.sin(n*1.3+i)+.25*Math.cos(i*1.8-n),y=(.27+.36*(_*.55+v*.45)+.15*o)*G.clamp(.5+c*.6,.3+.14*l,1)*(1-.45*d)*(1-.42*f),b=Z(n,i),x=m[Math.floor((n+41)/82*14)*14+Math.floor((i+41)/82*14)];x.spot.push(n,b,i,y),x.trait.push(a*2*Math.PI,G.clamp(1.05-_*1.05+(o-.5)*.35,0,1),(Z(n+.1,i)-b)*10,(Z(n,i+.1)-b)*10),x.low=Math.min(x.low,b),x.high=Math.max(x.high,b),h++}let g=82/14,_=[];return m.forEach((t,n)=>{if(!t.spot.length)return;for(let e=t.spot.length/4-1;e>0;e--){let n=Math.floor(s()*(e+1));for(let r of[t.spot,t.trait])for(let t=0;t<4;t++)[r[e*4+t],r[n*4+t]]=[r[n*4+t],r[e*4+t]]}let r=new ph;r.setAttribute(`position`,l),r.setAttribute(`stem`,u),r.setIndex(c.index),r.setAttribute(`spot`,new el(new Float32Array(t.spot),4)),r.setAttribute(`trait`,new el(new Float32Array(t.trait),4));let i=t.spot.length/4;r.setAttribute(`rank`,new el(Float32Array.from({length:i},(e,t)=>t/i),1)),r.instanceCount=i,_.push({geometry:r,full:r.instanceCount}),r.boundingSphere=new ro(new q((Math.floor(n/14)+.5)*g-41,(t.low+t.high)/2+.3,(n%14+.5)*g-41),Math.hypot(g*.71,(t.high-t.low)/2)+1),e.add(new uc(r,f))}),{tufts:h,thin(e){if(e!==d.density.value){d.density.value=e;for(let{geometry:t,full:n}of _)t.instanceCount=Math.ceil(n*Math.min(1,e+.15))}},update(e){d.time.value=e}}}(o5,g5,p5.uniforms,x5,T5,s5),n7=function(e,t,n=Math.random){let r=new q(w3.x,0,w3.z);r.y=Z(r.x,r.z);let i=(e,t)=>e+n()*(t-e),a=new q,o=new ln,s=new ln,c=new q,l=new q(0,1,0),u=new _u(1),d=e=>t.every(t=>yb(t.center,e)>t.radius+.5),f=[`#b9b2ab`,`#d9cfbb`,`#a9a6b2`,`#cbb79c`,`#e2dccf`,`#d2c3a6`].map((t,n)=>{let a=new uc(u,new sp({color:t,flatShading:!0,...s2})),o=.29-.025*n;a.scale.set(o,o*.54,o*.9),a.castShadow=a.receiveShadow=!0;for(let e=0;e<60;e++){let e=r.z+(n%2?i(3.2,5):-i(2.4,6.5));if(a.position.set(v3(e)+i(-1.15,1.15),0,e),d(a.position))break}return e.add(a),{position:a.position,mesh:a,radius:o,velocity:new q,slot:-1,held:!1,settle:0,lift:0,fall:0,angle:i(0,6)}}),p=()=>f.filter(e=>e.slot>=0).length,m=e=>Z(e.position.x,e.position.z)+e.radius*.54*.86,h=[],g=r.y-.02;for(let{radius:e}of f){let t=e*.54*.86;h.push(g+t),g+=t*2}let _=(e,t)=>t.set(r.x+bb[e][0],h[e],r.z+bb[e][1]);function v(e){e.slot=-1,e.held=!1,e.lift=Math.max(0,e.position.y-m(e)),e.fall=e.velocity.y,e.velocity.y=0}let y={stones:f,pile:r,placed:p,seat:_,next(e){let t=f[p()];return t&&t.slot<0&&!t.held&&yb(t.position,e)<12&&d(t.position)?t:void 0},release(e){e?.held&&v(e)},place(e){e.held=!1,e.slot=f.indexOf(e),e.settle=1,e.angle=2*Math.atan2(e.mesh.quaternion.y,e.mesh.quaternion.w),e.velocity.set(0,0,0),e.lift=e.fall=0},topple(){y.disturb(r,1,i(-1,1),i(-1,1),1.7)},disturb(e,t,n,r,a){let o=f.filter(n=>!n.held&&yb(n.position,e)<t&&n.velocity.length()<a*.5),s=o.some(e=>e.slot>=0)?f.filter(e=>e.slot>=0||o.includes(e)):o;for(let e of s){let t=1+.16*Math.max(0,e.slot);e.slot<0&&y.kicked?.(e.position),v(e),e.velocity.set(n+i(-.6,.6),0,r+i(-.6,.6)).setLength(a*t*i(.6,1.1)),e.fall=i(1,2.4)*Math.min(1,a/5)}},update(e){for(let n of f){let{position:r,velocity:i,mesh:u}=n;if(n.slot>=0&&n.settle>0&&(s.setFromAxisAngle(l,n.angle),u.quaternion.slerp(s,1-Math.exp(-12*e))),n.slot>=0){if(n.settle<=0)continue;n.settle-=e,r.lerp(_(n.slot,c),n.settle<=0?1:1-Math.exp(-14*e));continue}if(n.held){n.lift=Math.max(0,r.y-m(n));continue}let d=i.length();if(n.fall-=9*e,n.lift+=n.fall*e,n.lift<=0&&(n.lift=0,n.fall=n.fall<-1.8?-n.fall*.28:0),d>.02){r.addScaledVector(i,e);for(let{center:e,radius:n}of t){let t=yb(e,r)-(n-1.1);if(t>0)continue;a.set(r.x-e.x,0,r.z-e.z).normalize(),r.addScaledVector(a,-t);let o=i.dot(a);o<0&&i.addScaledVector(a,-1.5*o)}a.set(i.z,0,-i.x).normalize(),u.quaternion.premultiply(o.setFromAxisAngle(a,d*e/n.radius)),i.multiplyScalar(Math.exp(-1.9*(n.lift?.3:1)*e))}r.y=m(n)+n.lift}}};return y}(o5,x5);x5.push(w5.core);var r7=function(e,t,n,r,i=Math.random){let a=(e,t)=>e+i()*(t-e),o=e=>e[Math.floor(i()*e.length)],s=new q,c=new q,l=t.filter(e=>Math.max(Math.abs(e.x),Math.abs(e.z))<17&&!(e=>n.some(t=>db(t.center,e)<t.radius-.95))(e)),u=[[`#fff6dc`,`#e9c89a`],[`#fff6dc`,`#f0b27a`],[`#ffd34f`,`#fff1c4`],[`#ffd34f`,`#ef9a3c`],[`#ff9440`,`#5a2f2b`],[`#ff9440`,`#5a2f2b`],[`#8fb4ff`,`#e8f1ff`],[`#fff6dc`,`#e9c89a`],[`#ffd34f`,`#fff1c4`],[`#8fb4ff`,`#e8f1ff`],[`#ff9440`,`#5a2f2b`]],d=new sp({color:`#33263a`}),f=u.map(([t,n])=>{let r=new si,o=e=>new sp({color:e,emissive:e,emissiveIntensity:.24,side:2,roughness:.9}),[s,c]=[o(t),o(n)],l=[1,-1].map(e=>{let t=new si;for(let[e,n]of[[hb,s],[gb,s],[_b,c]]){let r=new uc(e,n);r.castShadow=n===s,t.add(r)}return t.scale.x=e,r.add(t),t});r.add(new uc(vb,d));let u=a(.82,1.12);return r.scale.setScalar(u),e.add(r),{size:u,group:r,wings:l,position:r.position,velocity:new q,state:`perch`,timer:a(1,12),flower:null,seat:null,partner:null,yaw:a(-3,3),pace:a(1.25,1.75),cruise:a(.7,1.5),swerve:0,swerveTimer:0,flapping:!0,stroke:0,beat:i()*9,fold:0,fear:0,from:new q,delay:0,sociable:a(4,20),seed:i()*50}}),p=e=>e.health>.85;function m(e,t){if(e.state=`fly`,e.seat=e.flower=null,e.cruise=a(.65,1.6),t?.seat&&db(e.position,t.position)<4.5&&i()<.85){e.seat=t.seat;return}let n=i(),[r,s]=n<.58?[.4,3]:n<.9?[3,8]:[8,30],c=new Set(f.map(e=>e.flower)),u=l.filter(n=>{let i=db(n,e.position);return i>r&&i<s&&p(n)&&!c.has(n)&&(!t||db(n,t.position)>1.5)});e.flower=o(u.length?u:l)}function h(e,t,n,r=0){e.guide&&n<1||e.fear>n||(e.fear=n,e.from.copy(t),e.delay=r)}function g(e,t,n){if(e.state===`perch`){let r=.5+.5*Math.sin(n*(.9+e.pace*.5)+e.seed);e.fold+=(1.38-1.15*r**3-e.fold)*(1-Math.exp(-6*t))}else e.flapping||e.fear?(e.beat+=t*(e.fear?34:24),e.fold=.3+1.05*Math.sin(e.beat)):e.fold+=(.38-e.fold)*(1-Math.exp(-14*t));e.wings[0].rotation.z=e.fold,e.wings[1].rotation.z=-e.fold}let _=l.filter(e=>db(e,r)>2.6);for(let e of f){let t=_.filter(e=>db(e,r)<10);e.flower=o(i()<.55?t:_),e.flower.top(e.position),i()<.5&&(m(e),e.position.y+=.8)}return{flock:f,update:function(e,t,r){let i=1-(r.night??0),o=G.smoothstep(i,.35,.8),l=.45+.55*i;for(let u of f){let{position:d,velocity:_}=u;u.group.visible=o>.01,u.guide&&(u.guide.left-=e)<0&&(u.guide=null),u.group.scale.setScalar(Math.max(.001,u.size*o)),u.timer-=e,u.sociable-=e,u.delay>0?u.delay-=e:u.fear=Math.max(0,u.fear-e);let v=u.fear>0&&u.delay<=0,y=db(d,r.position);if(u.state===`perch`){u.seat?u.seat(s):u.flower.top(s),d.lerp(s,1-Math.exp(-16*e)),u.group.rotation.set(.12,u.yaw+.25*Math.sin(t*.5+u.seed),0,`YXZ`);let n=u.guide||u.seat?r.speed>.4:y<1||r.speed>1.3&&y<2.2||!p(u.flower);n&&h(u,r.position,.9),(v||n||u.timer<=0)&&(m(u,u.guide?null:r),_.set(0,1.3,0)),g(u,e,t);continue}if(u.state===`dance`){let n=u.partner;if(v||u.timer<=0||n.partner!==u)u.partner=null,u.sociable=a(18,45)*(.4+.6*i),m(u,r);else{let{center:n}=u;u.lead&&n.addScaledVector(c.set(Math.sin(t*.7+u.seed)*.5,.24+.18*i,Math.cos(t*.6)*.5),e);let r=t*(4.6+2.9*i)+(u.lead?0:Math.PI);s.set(n.x+Math.cos(r)*.34,n.y+.12*Math.sin(t*11+r),n.z+Math.sin(r)*.34),c.copy(d),d.lerp(s,1-Math.exp(-9*e)),_.subVectors(d,c).divideScalar(e),u.yaw+=fb(Math.atan2(-_.x,-_.z)-u.yaw)*(1-Math.exp(-14*e)),u.group.rotation.set(.2,u.yaw,0,`YXZ`),u.flapping=!0,g(u,e,t);continue}}r.speed>.3&&y<1.7&&h(u,r.position,.7),u.seat&&(!r.seat||v)&&m(u,r),u.flower&&!p(u.flower)&&m(u,r),u.guide?s.copy(u.guide.point):u.seat?u.seat(s):u.flower.top(s);let b=db(d,s);if(u.guide&&b<.7&&(u.guide=null),u.stroke-=e,u.stroke<0&&(u.flapping=!u.flapping,u.stroke=u.flapping?a(.25,.75):a(.12,.42)),u.swerveTimer-=e,u.swerveTimer<0&&(u.swerve=a(-1,1)*(v?1:pb(b*.5,.25,1.15)),u.swerveTimer=a(.16,.5)),!v&&!u.guide&&b<.55&&d.y-s.y<1){if(c.subVectors(s,d),c.length()<.09){u.state=`perch`,u.timer=u.seat?a(4.5,8):a(3,15),_.set(0,0,0);continue}c.multiplyScalar(4).clampLength(.3,1.1),_.lerp(c,1-Math.exp(-8*e))}else{let t=(v?Math.atan2(d.x-u.from.x,d.z-u.from.z):Math.atan2(s.x-d.x,s.z-d.z))+u.swerve,r=v?4.3:u.guide?G.lerp(3.1,.7,G.smoothstep(y,1.3,4))*(u.flapping?1.1:.85):l*u.pace*(u.flapping?1.2:.8),i=v?Z(d.x,d.z)+2.7:b<1.3?s.y+.12+b*.45:Z(d.x,d.z)+u.cruise;c.set(Math.sin(t)*r,pb((i-d.y)*2.2,-1.3,v?3.4:1.5)+(u.flapping?.65:-.75),Math.cos(t)*r);for(let e of n){let t=db(e.center,d)-e.radius+1.26;if(t>.8)continue;let n=(.8-t)*4.5/Math.max(.1,db(e.center,d));c.x+=(d.x-e.center.x)*n,c.z+=(d.z-e.center.z)*n}_.lerp(c,1-Math.exp(-(v?9:5)*e))}let x=r.wind?.at(d)??0;if(x>.1&&_.addScaledVector(r.wind.direction,x*16*e),d.addScaledVector(_,e),d.y=Math.max(d.y,Z(d.x,d.z)+.3),Math.hypot(_.x,_.z)>.15&&(u.yaw+=fb(Math.atan2(-_.x,-_.z)-u.yaw)*(1-Math.exp(-9*e))),u.group.rotation.set(pb(.1+_.y*.22,-.4,.6),u.yaw,0,`YXZ`),g(u,e,t),u.sociable<0&&!v&&!u.seat&&!u.guide){let e=f.find(e=>e!==u&&e.state===`fly`&&!e.fear&&!e.seat&&!e.guide&&e.sociable<6&&e.position.distanceTo(d)<2.6-1.1*i);if(e){let t=d.clone().lerp(e.position,.5),n=a(1.8,3.6)*(1.6-.6*i);Object.assign(u,{state:`dance`,partner:e,center:t,timer:n,lead:!0}),Object.assign(e,{state:`dance`,partner:u,center:t,timer:n,lead:!1})}}}},lead(e,t,n=12){return e.state!==`dance`&&(e.seat=null,e.guide={point:t.clone(),left:n},!0)},shoo(e,t){h(e,t,a(1.5,2.2),0)},startle(e,t,n){for(let r of f){let i=pb((r.position.x-e.x)*t.x+(r.position.z-e.z)*t.z,0,n);s.set(e.x+t.x*i,0,e.z+t.z*i);let o=db(r.position,s);o<8&&h(r,s,a(1.6,3),o*.045)}}}}(o5,v5,x5,new q(0,0,4)),i7=function(e,t,n,r){let i=(e,t)=>e+Math.random()*(t-e),a=Array.from({length:r?14:24},()=>({x:i(-15,15),z:i(-15,15),y:i(.3,1.5),tone:Math.random(),seed:i(0,99),rate:i(.7,1.2),position:new q,push:new q,glow:0})),o=new sp({color:`#2b2233`,roughness:.8,...s2}),s=new Y(1,.66,.2),c=new Y(.72,.95,.24),l=n.map(t=>{let n=Math.random(),r=s.clone().lerp(c,n),a=new si,l=new ys;return a.add(new uc(Cb,o),new uc(Sb,l)),a.visible=!1,e.add(a),t.glow=0,{fly:t,group:a,light:l,color:r,tone:n,thread:0,rate:i(.8,1.15),past:Array.from({length:84},()=>({x:0,y:0,z:0,at:-99,glow:0})),next:0,last:new q(1e3,0,0)}}),u=a.length+l.length*85,d=e=>new Ca(new Float32Array(u*e),e).setUsage(pt),f=new mo,p=d(3),m=d(4);f.setAttribute(`position`,p),f.setAttribute(`look`,m);let h={value:36},g=new su(f,new ap({uniforms:{scale:h},...l2,vertexShader:`attribute vec4 look; uniform float scale; varying vec4 kind;
      void main(){ kind=look; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_PointSize=max(1.5,look.y*scale); }`,fragmentShader:`varying vec4 kind;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        vec3 color=mix(vec3(1.,.62,.16),vec3(.66,.92,.2),kind.z);
        float halo=pow(max(0.,1.-r),2.2);
        float core=1.-smoothstep(.05,.34,r);
        float thread=1.-smoothstep(.3,1.,r);
        vec3 lit=kind.w < 0. ? color*thread : color*halo*.42+mix(color,vec3(1.,.95,.7),.6)*core*kind.w;
        gl_FragColor=vec4(lit*kind.x,1.);
        #include <colorspace_fragment>
      }`}));g.frustumCulled=!1,g.renderOrder=3,e.add(g);let _=t.flies.value,v=new q,y=(e,t,n)=>{let r=(e*n*.12+t)%1;return xb(r,0,.3)*(1-xb(r,.45,.95))};return{scale:h,startle(e,t,n){for(let r of a){let i=G.clamp((r.position.x-e.x)*t.x+(r.position.z-e.z)*t.z,0,n),a=r.position.x-e.x-t.x*i,o=r.position.z-e.z-t.z*i,s=Math.max(.2,Math.hypot(a,o));s<5&&r.push.set(a/s,.6,o/s).multiplyScalar(6*(1-s/5))}},update(e,r,i,o){let c=xb(t.night.value,.25,.85);g.visible=c>.01;for(let e of _)e.w=0;for(let e of l)e.group.visible=g.visible;if(!g.visible)return;let u=0,d=(e,t,n,r,i,a,o)=>{p.setXYZ(u,e,t,n),m.setXYZW(u++,r,i,a,o)};for(let t of a){t.push.multiplyScalar(Math.exp(-1.6*e));let n=o.at(t.position)*4;t.x+=(t.push.x+o.direction.x*n)*e,t.z+=(t.push.z+o.direction.z*n)*e;for(let e of[`x`,`z`])t[e]-i[e]>15?t[e]-=30:t[e]-i[e]<-15&&(t[e]+=30);let a=t.x+Math.sin(r*.23*t.rate+t.seed)*1.4+.2*Math.sin(r*.9+t.seed*3),s=t.z+Math.cos(r*.19*t.rate+t.seed*2)*1.4+.2*Math.cos(r*.8+t.seed),l=Math.max(Math.abs(a-i.x),Math.abs(s-i.z));t.position.set(a,Z(a,s)+t.y+.25*Math.sin(r*.6+t.seed*5)+Math.max(0,t.push.y)*.3,s),t.glow=(.12+.88*y(r,t.seed,t.rate))*c*(1-xb(l,12,14.8))*.7,d(a,t.position.y,s,t.glow,.36,t.tone,1.5)}for(let t of l){let{fly:n,group:i,past:a,color:o}=t,{x:l,y:u,z:f}=n.position,p=n.state===`dance`?1:.5+.5*y(r,n.seed*.37,t.rate);n.glow+=(p*c-n.glow)*(1-Math.exp(-1.8*e));let m=n.glow;i.position.copy(n.position),i.quaternion.copy(n.group.quaternion),i.scale.setScalar(Math.max(.001,n.size*c)),t.light.color.copy(o).lerp(s,.2).multiplyScalar(.5+3.4*m);let h=.055*n.size,g=n.group.rotation.y;d(l+Math.sin(g)*h,u,f+Math.cos(g)*h,m,.66,t.tone,.25),v.set(l+Math.sin(g)*h,u,f+Math.cos(g)*h);let _=t.last.distanceTo(v);if(_>1.5)t.last.copy(v);else if(_>.032){let n=Math.floor(_/.032);for(let i=1;i<=n;i++){let o=i/n;Object.assign(a[t.next],{x:t.last.x+(v.x-t.last.x)*o,y:t.last.y+(v.y-t.last.y)*o,z:t.last.z+(v.z-t.last.z)*o,at:r-e*(1-o),glow:m}),t.next=(t.next+1)%84}t.last.copy(v)}t.thread+=((n.state===`dance`?.42:.13)-t.thread)*(1-Math.exp(-2*e));for(let e of a){let n=Math.max(0,1-(r-e.at)/1.6);d(e.x,e.y,e.z,e.glow*c*n*n*t.thread,.03+.03*n,t.tone,-1)}}p.needsUpdate=m.needsUpdate=!0,[...n,...a].filter(e=>e.glow>.02).map(e=>({fly:e,score:Math.hypot(e.position.x-i.x,e.position.z-i.z)-(n.includes(e)?6:0)})).sort((e,t)=>e.score-t.score).slice(0,8).forEach(({fly:e,score:t},n)=>{_[n].set(e.position.x,e.position.y,e.position.z,e.glow*.85*(1-xb(t,4,8)))})}}}(o5,p5.uniforms,r7.flock,s5),a7=function(e){let t=new bf(1),n=Array.from({length:14},()=>{let n=new uc(t,new ys({color:0xffe48a,transparent:!0,depthWrite:!1}));return n.visible=!1,e.add(n),{mesh:n,velocity:new q,age:9}}),r=0;return{puff(e){for(let t=0;t<7;t++){let i=n[r++%n.length];i.age=-t*.035,i.mesh.position.copy(e),i.velocity.randomDirection().multiplyScalar(.55).setY(.9)}},update(e){for(let t of n){t.age+=e;let n=t.age/1.5;t.mesh.visible=n>0&&n<1,t.mesh.visible&&(t.velocity.multiplyScalar(Math.exp(-1.6*e)),t.mesh.position.addScaledVector(t.velocity,e),t.mesh.scale.setScalar(.05*Math.sin(Math.PI*Math.sqrt(n))))}}}}(o5),o7=new q(0,0,4),s7=o7.clone().setY(Z(o7.x,o7.z)+.82),c7=new q,l7=new Set,u7=function(e){let t=new Float32Array(3e3),n=new Float32Array(4e3),r=new Float32Array(1e3),i=new mo;for(let[e,a,o]of[[`position`,t,3],[`shade`,n,4],[`width`,r,1]])i.setAttribute(e,new Ca(a,o).setUsage(pt));let a={value:36},o=new su(i,new ap({uniforms:{scale:a},transparent:!0,depthWrite:!1,blending:5,blendSrc:201,blendDst:205,vertexShader:`attribute vec4 shade; attribute float width; uniform float scale; varying vec4 tint; varying float soft, turn;
      void main(){ turn=fract(width*7.); tint=shade; soft=step(5.,width*scale); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_PointSize=width*scale; }`,fragmentShader:`varying vec4 tint; varying float soft, turn;
      void main(){ gl_FragColor=vec4(tint.rgb,1.);
        // Anything big enough to look square, smoke mostly, is a round puff.
        vec2 q = gl_PointCoord-.5;
        // Billows: a few round lobes, lighter on their upper sides.
        float lobes = .45+.022*sin(atan(q.y,q.x)*3.+turn*9.)+.02*sin(atan(q.y,q.x)*2.-turn*5.);
        float puff = mix(1.,smoothstep(lobes,lobes-.34,length(q)),soft);
        gl_FragColor.rgb *= mix(1.,1.35-1.3*q.y-.7*length(q),soft);
        #include <colorspace_fragment>
        gl_FragColor=vec4(gl_FragColor.rgb*max(tint.a,step(tint.a,-.001)*-tint.a),max(tint.a,0.))*puff; }`})),s=new el(new Float32Array(4e3),4).setUsage(pt),c=new el(new Float32Array(4e3),4).setUsage(pt),l=new ph;l.setAttribute(`position`,new Ea([0,-1,0,.5,.25,0,0,1,0,-.5,.25,0],3)),l.setIndex([0,1,2,0,2,3]),l.setAttribute(`flight`,s),l.setAttribute(`speed`,c),l.instanceCount=1;let u=new uc(l,new ap({...l2,side:2,vertexShader:`attribute vec4 flight, speed; varying vec4 tint;
      void main(){
        vec4 at = viewMatrix*vec4(flight.xyz,1.);
        vec2 way = (viewMatrix*vec4(speed.xyz,0.)).xy;
        float pace = length(way);
        way = pace > .01 ? way/pace : vec2(0.,1.);
        float stretch = 1.+min(2.6,pace*.55);
        at.xy += (vec2(way.y,-way.x)*position.x/sqrt(stretch)+way*position.y*.5*stretch)*flight.w;
        float t = speed.w;
        vec3 color = mix(vec3(2.,1.6,.8),vec3(1.9,.72,.1),smoothstep(0.,.28,t));
        color = mix(color,vec3(1.1,.16,.03),smoothstep(.3,.8,t));
        tint = vec4(color*(position.y > .9 ? 1.25 : .85),1.-t*t*t);
        gl_Position = projectionMatrix*at;
      }`,fragmentShader:`varying vec4 tint; void main(){ gl_FragColor=tint; }`}));u.frustumCulled=!1,u.renderOrder=4,e.add(u),o.frustumCulled=!1,o.renderOrder=3,e.add(o);let d=[],f=[],p=(e,t)=>e+Math.random()*(t-e);function m(e){d.length>=1e3&&d.shift(),d.push({age:0,...e})}function h(e,t,n,r=0,i=0,a=0,o=p(.7,1.9)){m({x:e,y:t,z:n,vx:r,vy:i,vz:a,life:o,size:.04+.075*Math.random()**2.2,phase:p(0,9),smoke:!1})}function g(e,t,n,r=p(.12,.26),i=p(.45,.9)){m({x:e,y:t,z:n,vx:p(-.1,.2),vy:i,vz:p(-.1,.1),life:p(1.1,2.4),size:r,phase:p(0,9),smoke:!0})}return{scale:a,ember:h,smoke:g,droplet(e,t,n,r,i,a,o,s=1.2,c=p(.035,.065)){m({x:e,y:t,z:n,vx:r,vy:i,vz:a,life:s,size:c,phase:p(0,9),smoke:!1,tone:o,falls:!0})},landed:null,steam(e,t,n,r,i){m({x:e,y:t,z:n,vx:p(-.2,.3),vy:p(.5,1.3),vz:p(-.2,.2),life:p(.9,1.7),size:i,phase:p(0,9),smoke:!0,tone:r})},petal(e,t,n,r,i,a,o,s=p(.07,.12)){m({x:e,y:t,z:n,vx:r,vy:i,vz:a,life:p(1.6,3),size:s,phase:p(0,9),smoke:!1,tone:o})},smoulder(e,t,n){f.push({x:e.x,z:e.z,dx:t.x,dz:t.z,length:n,age:0,hot:0,grey:0})},burst(e,t,n){for(let r=0;r<n;r++){let n=p(1.5,7),r=p(0,Math.PI*2);h(e.x,e.y,e.z,Math.cos(r)*n-t.x*3,p(1,6),Math.sin(r)*n-t.z*3,p(.4,1.5))}for(let t=0;t<n/4;t++)g(e.x+p(-.4,.4),e.y+p(-.3,.4),e.z+p(-.4,.4),p(.2,.42),p(.7,1.6))},update(e){for(let t=f.length-1;t>=0;t--){let n=f[t];n.age+=e;let r=Math.min(1,n.length/14);n.hot+=e*r*110*Math.exp(-n.age*2.6),n.grey+=e*r*34*Math.exp(-n.age*.6);let i=e=>{let t=.6+Math.random()*(n.length-.6),r=p(-.5,.5),i=n.x+n.dx*t-n.dz*r,a=n.z+n.dz*t+n.dx*r;e(i,Z(i,a)+p(.05,.3),a)};for(;n.hot>1;n.hot--)i((e,t,n)=>h(e,t,n,p(-.3,.4),p(.5,1.8),p(-.3,.3)));for(;n.grey>1;n.grey--)i((e,t,n)=>g(e,t,n));n.age>5&&f.splice(t,1)}let a=0,o=0;for(let i=d.length-1;i>=0;i--){let l=d[i];l.age+=e;let u=l.age/l.life,f=l.falls&&l.vy<0&&l.y<Z(l.x,l.z)+.02;if(f&&this.landed?.(l.x,l.z),u>=1||f){d.splice(i,1);continue}let p=Math.exp(-(l.smoke?.7:l.tone?.35:2.4)*e);if(l.falls?l.vy-=10*e:(l.vx=l.vx*p+(.45+.8*Math.sin(l.age*4+l.phase))*e,l.vz=l.vz*p+.8*Math.cos(l.age*3.3+l.phase)*e,l.vy=l.vy*p+(l.smoke?.1:l.tone?2.2*Math.sin(l.age*5+l.phase)-.5:1.1)*e),l.x+=l.vx*e,l.y+=l.vy*e,l.z+=l.vz*e,t.set([l.x,l.y,l.z],a*3),l.smoke){let{r:e,g:t,b:i}=l.tone??{r:.12,g:.09,b:.13};n.set([e,t,i,(l.tone?.26:.34)*Math.sin(Math.PI*Math.sqrt(u))],a*4),r[a]=l.size*(1+1.6*u)}else if(l.tone)n.set([l.tone.r,l.tone.g,l.tone.b,(l.falls?.82:Math.min(1,u*8))*(1-u**4)],a*4),r[a]=l.size*(l.falls?1-.4*u:.65+.35*Math.sin(l.age*13+l.phase));else{let e=.72+.28*Math.sin(l.age*(17+l.phase*2)+l.phase);s.setXYZW(o,l.x,l.y,l.z,l.size*e*(1-.55*u)),c.setXYZW(o++,l.vx,l.vy,l.vz,u);continue}a++}o||s.setXYZW(0,0,-50,0,0),l.instanceCount=Math.max(1,o),s.needsUpdate=c.needsUpdate=!0,i.setDrawRange(0,a);for(let e of Object.values(i.attributes))e.needsUpdate=!0}}}(o5),d7=function(e,t,n=Math.random,r={}){let i=(e,t)=>e+n()*(t-e),a={value:0},o=r.night??{value:0},s=new el(new Float32Array(256),4),c=new el(new Float32Array(128),2),l=new el(new Float32Array(192),3);for(let e of[s,c,l])e.setUsage(pt);let u=new q(0,.6,.8),d=(e,t,n)=>{let r=new ph;r.setAttribute(`position`,new Ea(e,3));for(let[e,n,i]of t)r.setAttribute(e,new Ea(n,i));return r.setIndex(n),r.setAttribute(`place`,s),r.setAttribute(`trait`,c),r.instanceCount=1,r},f=(t,n,r)=>{let i=new uc(t,new ap({uniforms:{time:a},side:2,...n}));return i.frustumCulled=!1,i.renderOrder=r,e.add(i),i},p=`vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])`,m=911,h=()=>(m=m*16807%0x7fffffff)/0x7fffffff,g=[[0,18],[1,17],[2,12],[3,6]],_=[],v=[],y=[],b=[];for(let[e,t]of g)for(let n=0;n<t;n++){let r=[h(),h(),h(),(n+.5)/t],i=_.length/3;for(let t=0;t<=6;t++)for(let n=-1;n<=1;n++)_.push(n,t/6,0),v.push(...r),y.push(e);for(let e=0;e<6;e++)for(let t=0;t<2;t++){let n=i+e*3+t;b.push(n,n+1,n+4,n,n+4,n+3)}}let x=f(d(_,[[`luck`,v,4],[`coat`,y,1]],b),{...l2,blendDst:205,uniforms:{time:a,night:o},vertexShader:`
      attribute vec4 place, luck;
      attribute vec2 trait;
      attribute float coat;
      uniform float time, night;
      varying vec4 tint;
      float dice(float n) { return fract(sin(n)*43758.545); }
      void main() {
        float size = place.w, left = trait.y;
        // Each tongue lives for under a second, then starts again elsewhere.
        float beat = time*mix(1.05,1.7,luck.x)/(.75+.35*size)+luck.y*7.+trait.x*13.;
        float t = fract(beat), again = floor(beat)+luck.z*91.+trait.x*57.;
        float a = dice(again)*6.283, b = dice(again+3.7), c = dice(again+9.1);
        // Small fires have fewer of them.
        float here = step(luck.w,.3+.8*size);
        float out_ = sqrt(b)*(.47-.09*coat);
        vec2 spot = vec2(cos(a),sin(a))*out_*size*mix(1.,.62,t);
        // Tallest in the middle, and shorter the paler it is.
        float tall = size*(1.42-.31*coat)*(1.-1.35*out_)*(.42+.85*c*c);
        float grow = smoothstep(0.,.42,t), leave = smoothstep(.5,1.,t);
        float s = position.y;
        // Pulls free of the ground at the end and shrinks as it climbs.
        float lift = leave*tall*.72, reach = tall*grow*(1.-.78*leave);
        float y = lift+s*reach;
        float wide = size*(.125-.013*coat)*(.7+.55*b)*(1.-.62*leave)*grow;
        float shape = pow(max(0.,sin(3.1416*pow(mix(.1,1.,s),.62))),.9)*(1.-.25*s);
        // The air it moves through turns it about, all neighbours alike.
        float h = y/max(size,.001);
        float curl = sin(h*5.2-time*7.+trait.x*30.)*.6+sin(h*9.-time*11.3+luck.y*6.3)*.4;
        float lean = (curl*.15*h+.17*h*h)*size*left;
        float hook = (luck.x-.5)*.6*s*s*reach;
        vec3 p = place.xyz+vec3(spot.x,y*left,spot.y)+${p}*(lean+hook+position.x*wide*shape*here*(1.+.7*(1.-left)))+vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])*(.1+.02*coat);
        vec3 deep = vec3(.62,.045,.02), red = vec3(1.02,.17,.025), orange = vec3(1.3,.43,.045), gold = vec3(1.5,.86,.13), cream = vec3(1.65,1.36,.6);
        // Hot at the root, cooling as it rises and ages.
        float cool = clamp(s*.55+t*.6+(c-.5)*.35,0.,1.);
        vec3 color = coat < .5 ? mix(red,deep,cool) : coat < 1.5 ? mix(orange,red,cool*.9) : coat < 2.5 ? mix(gold,orange,cool) : mix(cream,gold,cool);
        // Eyes get used to the dark; without this it burns out to one yellow.
        color *= mix(vec3(1.),vec3(.8,.62,.5),night);
        // One side of the fold catches more light than the other.
        color *= 1.+.24*position.x*(luck.z > .5 ? 1. : -1.);
        tint = vec4(color,mix(.8,.96,min(1.,coat))*(1.-smoothstep(.82,1.,t))*smoothstep(0.,.12,s+.05*coat));
        // One that has gone out is left off the screen altogether.
        gl_Position = size > .001 ? projectionMatrix*viewMatrix*vec4(p,1.) : vec4(2.,2.,2.,1.);
      }`,fragmentShader:`
      varying vec4 tint;
      void main() { gl_FragColor = tint; }`},2);x.onBeforeRender=(e,t,n)=>u.setFromMatrixColumn(n.matrixWorld,2);let S=[],C=[],w=[],T=[],E=new mr,D=new q;for(let e=0;e<17;e++){let t=e>10,n=t?new hu(.022,.034,.34+.2*h(),5):new _u(.055+.05*h(),0),r=n.index?n.toNonIndexed():n,i=h()*6.283,a=t?.1+.1*h():Math.sqrt(h())*.36;E.set(t?1.15+.3*h():h()*6,t?-i+1.57:h()*6,t?0:h()*6,`YXZ`),t&&(E.y=i),r.scale(1,t?1:.75,1),r.computeVertexNormals();let o=S.length/3,s=h();for(let e=0;e<r.attributes.position.count;e++)D.fromBufferAttribute(r.attributes.position,e).applyEuler(E),S.push(D.x+Math.sin(i)*a,D.y+(t?.09:.025),D.z+Math.cos(i)*a),D.fromBufferAttribute(r.attributes.normal,e).applyEuler(E),C.push(D.x,D.y,D.z),w.push(s),T.push(o+e)}let O=f(d(S,[[`normal`,C,3],[`warm`,w,1]],T),{...s2,side:0,uniforms:{time:a,...r},vertexShader:`
      attribute vec4 place;
      attribute vec2 trait;
      attribute vec3 bed;
      attribute float warm;
      varying vec3 at, face;
      varying vec2 heat;
      void main() {
        float c = cos(trait.x*6.28), s = sin(trait.x*6.28);
        mat2 turn = mat2(c,s,-s,c);
        vec3 p = position*bed.x*1.3, n = normal;
        p.xz = turn*p.xz;
        n.xz = turn*n.xz;
        p.y = p.y*bed.z-.07*(1.-bed.z);
        at = position*1.+trait.x*9.;
        face = n;
        heat = vec2(bed.y,warm);
        gl_Position = projectionMatrix*viewMatrix*vec4(place.xyz+p,1.);
      }`,fragmentShader:`
      uniform float time;
      uniform vec3 ambient, direct, toSun;
      varying vec3 at, face;
      varying vec2 heat;
      float dice(vec3 p) { return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.545); }
      float grain(vec3 p) {
        vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
        vec4 low = vec4(dice(i),dice(i+vec3(1,0,0)),dice(i+vec3(0,1,0)),dice(i+vec3(1,1,0)));
        vec4 high = vec4(dice(i+vec3(0,0,1)),dice(i+vec3(1,0,1)),dice(i+vec3(0,1,1)),dice(i+vec3(1,1,1)));
        vec4 m = mix(low,high,f.z);
        return mix(mix(m.x,m.y,f.x),mix(m.z,m.w,f.x),f.y);
      }
      void main() {
        vec3 n = normalize(face);
        // Ash settles on top.
        vec3 color = mix(vec3(.05,.036,.04),vec3(.34,.3,.3),smoothstep(.45,.95,n.y)*smoothstep(.35,.7,grain(at*21.)));
        color *= ambient+direct*max(0.,dot(n,toSun));
        float breath = .72+.28*sin(time*2.1+heat.y*6.3+at.x*3.);
        float crack = 1.-abs(2.*grain(at*13.)-1.);
        float low = 1.-.55*max(0.,n.y);
        float glow = heat.x*breath*low*(smoothstep(.72,.97,crack)*1.3+.12*heat.y);
        color += mix(vec3(.8,.07,.01),vec3(1.7,.62,.1),clamp(glow,0.,1.))*glow;
        gl_FragColor = vec4(color,1.);
        #include <colorspace_fragment>
      }`},0);O.geometry.setAttribute(`bed`,l);let k=((e,t)=>f(d([-1,e,0,1,e,0,1,1,0,-1,1,0],[],[0,1,2,0,2,3]),t,1))(-1,{...l2,depthTest:!1,vertexShader:`
      attribute vec4 place;
      attribute vec2 trait;
      varying vec2 at;
      varying float strong;
      uniform float time;
      void main() {
        at = position.xy;
        strong = trait.y*min(1.,place.w*1.2)*(.85+.15*sin(time*11.+trait.x*40.)*sin(time*6.3+trait.x*17.));
        vec3 upward = vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
        vec3 p = place.xyz+vec3(0.,.22*place.w,0.)+(${p}*at.x+upward*at.y*.75)*(.35+1.25*place.w);
        gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
      }`,fragmentShader:`
      varying vec2 at;
      varying float strong;
      void main() {
        float away = max(0.,1.-length(at));
        gl_FragColor = vec4(vec3(1.,.36,.07),.1*strong*away*away);
      }`}),A=Array.from({length:64},(e,t)=>({x:0,y:0,z:0,age:0,wait:0,lasts:0,size:0,seed:t*.37%1,out:9,burning:!1,holds:!1,due:0})),j=0,M=0,N=new q,P=new q,ee=G.lerp;function te(e,t,r,a,o){if(x3.some(n=>Math.hypot((e-n.x)/n.rx,(t-n.z)/n.rz)<1.15))return!1;for(let e=0;e<64&&A[j%64].burning&&A[j%64].holds;e++)j++;let s=A[j++%64];return Object.assign(s,{x:e,y:Z(e,t),z:t,size:r,wait:a,holds:o,lasts:o?i(13,16):i(1.1,2.4)+r*i(1,4.5),age:0,out:0,burning:!0,due:0,seed:n(),beaten:!1,under:!1}),!0}return{lend(e,t){let n=null,i=.02;for(let e of r.fires?.value??[]){let r=e.w/(1+(e.x-t.x)**2+(e.z-t.z)**2);r>i&&(i=r,n=e)}let a=n?n.w*ee(5,9,o.value):0;n&&N.lerp(P.set(n.x,n.y+.35,n.z),M>.3?.12:1),(M+=(a-M)*.15)<.02||e.intensity>M||(e.position.copy(N),e.intensity=M)},get burning(){return A.filter(e=>e.burning&&e.holds)},light(e,t){let n=i(0,6);for(let r=0;r<3;r++)te(e+Math.sin(n+r*2.1)*(r?.42:.2),t+Math.cos(n+r*2.1)*(r?.42:.2),[1,.8,.62][r],.35+r*.22,!0)},trail(e,t,r,a=()=>!0){let o=Math.min(r,15),s=(n,r)=>[e.x+t.x*n-t.z*r,e.z+t.z*n+t.x*r],c=Math.min(o-.7,7.5),l=i(1.5,Math.max(1.6,c-2.4)),u=2+Math.floor(n()*2.6),d=0;for(let e=0;d<u&&e<14;e++){let[e,t]=s(Math.min(l,c),i(-.25,.25));a(e,t)&&te(e,t,i(.72,1.12),i(.25,.6)+l*.04,!0)&&d++,l+=i(.55,1.25)}for(let e=1;!d&&e<o;e+=.3){let[t,n]=s(e,0);a(t,n)&&te(t,n,.9,.4,!0)&&d++}for(let e=i(.9,1.4);e<o;e+=n()<.3?i(.7,1.4):i(.1,.4)){let[t,r]=s(e,i(-.34,.34));a(t,r)&&te(t,r,i(.2,.42)+.4*n()**3,i(.05,.55)+e*.035,!1)}},update(e,o,d){a.value=o;let f=0,p=[];for(let r of A){if(r.wait>0){r.wait-=e;continue}if(!r.burning&&r.out>(r.holds?5:1))continue;if(r.age+=e,r.burning){let e=d.some(e=>Math.hypot(e.x-r.x,e.z-r.z)<.4&&e.y-r.y<.32),n=e&&!r.under;if(r.under=e,n&&r.holds&&!r.beaten){n=!1,r.beaten=!0,r.size*=.72,this.stamped?.();for(let e=0;e<6;e++)t.ember(r.x,r.y+.1,r.z,i(-2,2),i(.8,2.2),i(-2,2))}if(n||r.age>r.lasts){n&&r.holds&&this.stamped?.(),r.burning=!1,r.out=0;let e=r.holds?n?7:3:1;for(let n=0;n<e;n++)t.smoke(r.x+i(-.22,.22),r.y+i(.08,.3),r.z+i(-.22,.22),i(.14,.3),i(.5,1.3));if(n)for(let e=0;e<4+7*r.size;e++)t.ember(r.x,r.y+.1,r.z,i(-2.4,2.4),i(.8,2.6),i(-2.4,2.4))}}r.burning||(r.out+=e),r.due-=e,r.due<0&&r.holds&&(r.burning||r.out<3.2)&&(r.due=r.burning?i(.16,.4):.2+r.out*.25,r.burning&&n()<.6?t.ember(r.x+i(-.15,.15),r.y+i(.3,.8)*r.size,r.z,i(-.3,.4),i(.9,2),i(-.2,.2)):n()<.3?t.petal?.(r.x,r.y+.5*r.size,r.z,i(-.2,.5),i(.7,1.4),i(-.3,.3),h8,i(.025,.045)):t.smoke(r.x+i(-.06,.06),r.y+(r.burning?1.05*r.size:.1),r.z,i(.09,.17),i(.8,1.2)));let a=G.smoothstep(r.age,0,.45)*(.35+.65*G.smoothstep(r.lasts-r.age,0,r.holds?3:r.lasts*.6)),o=Math.max(0,1-r.out*8),s=r.burning?0:G.smoothstep(r.out,r.holds?2:0,r.holds?5:1);r.glow=r.burning?Math.min(1,r.age*2):Math.exp(-r.out*.5),r.shine=r.size*a*o,r.show=o*a>.02,r.sunk=s,r.grown=a,p.push(r)}p.sort((e,t)=>(e.x-t.x)*u.x+(e.z-t.z)*u.z);for(let e of p){let{x:t,y:n,z:r,size:i,grown:a,out:o,holds:u,sunk:d}=e;s.setXYZW(f,t,n-.03,r,e.show?i*a:0),c.setXY(f,e.seed,Math.max(0,1-o*8)),l.setXYZ(f,u?i:i*.8,e.glow,Math.min(1,e.age*3)*(1-d)),f++}let m=r.fires?.value;if(m){p.sort((e,t)=>t.shine-e.shine);let e=p[m.length]?.shine??0;m.forEach((t,n)=>{let r=p[n];if(!r)return t.set(0,-50,0,0);let i=.84+.1*Math.sin(o*13+r.seed*40)+.06*Math.sin(o*23.7+r.seed*90);t.set(r.x,r.y+.3*r.size,r.z,Math.max(0,r.shine-e)*i)})}f||(s.setXYZW(0,0,-9,0,0),c.setXY(0,0,0),l.setXYZ(0,0,0,0)),s.needsUpdate=c.needsUpdate=l.needsUpdate=!0,x.geometry.instanceCount=O.geometry.instanceCount=k.geometry.instanceCount=Math.max(1,f)}}}(o5,u7,Math.random,p5.uniforms),f7=function(e){let t=document.createElement(`canvas`);t.width=t.height=64;let n=t.getContext(`2d`),r=new Path2D(`M13 13H51V24L30 40H51V51H13V40L34 24H13Z`);n.lineJoin=`round`,n.lineWidth=13,n.strokeStyle=`#403754b0`,n.stroke(r),n.fillStyle=`#fff9e8`,n.fill(r);let i=new uu(t);i.colorSpace=ct;let a=Array.from({length:4},()=>{let t=new fs(new To({map:i,...l2,blendDst:205,depthTest:!1}));return t.visible=!1,t.renderOrder=20,e.add(t),{sprite:t,age:3.4,from:new q,way:1}}),o=new q,s=0,c=0;return{update(e,t,n,r,i){if((s=n?s-e:.5)<0){s=1.15;let e=a[c++%a.length];e.age=0,e.way=c%2?1:-1,t.getWorldPosition(e.from),e.from.y+=.62}o.setFromMatrixColumn(r.matrixWorld,0);for(let{sprite:e,from:t,way:n,...r}of a){if(r.age>=3.4){e.visible=!1;continue}let a=r.age/3.4;e.visible=!0,e.position.copy(t).addScaledVector(o,.25+.75*a+n*.07*Math.sin(a*7)),e.position.y+=1.35*a,e.scale.setScalar(.25+.2*a),e.material.opacity=G.smoothstep(a,0,.1)*(1-G.smoothstep(a,.65,1)),e.material.color.setScalar(1-.3*i)}for(let t of a)t.age+=e*(n?1:3)}}}(o5),p7=function(e,t,n,r,i,a=Math.random){let o=(e,t)=>e+a()*(t-e),s=[],c=i?105:150;for(let e=0;e<6e3&&s.length<c;e++){let t=a()*2*Math.PI,n=Math.sqrt(a())*(e%6?1:1.55),r=T3.x+Math.cos(t)*T3.radius*n,i=T3.z+Math.sin(t)*T3.radius*n;e%6&&E3(r,i)<.4||S3(r,i)<1.5||s.some(e=>Math.hypot(e.x-r,e.z-i)<.3)||s.push({x:r,y:Z(r,i),z:i,length:o(.4,.86),size:o(.13,.185),luck:a(),blown:a()<.2?-o(22,46):-200})}let l=s.length,u={...t.uniforms,...n,scale:r,time:{value:0},feet:{value:[0,1,2,3].map(()=>new K(99,99))}},d=`
    uniform float time, scale;
    uniform vec2 feet[4];
    ${s6}
    ${_6}
    // How far a stalk is pushed over: by the wind, and by any leg beside it.
    // Only a leg pushes a stalk aside; the body passes over the top.
    vec2 pushed(vec2 root, float luck) {
      vec2 lean = gust.xy*gustAt(root)*(.8+.2*sin(time*15.+luck*20.));
      for (int i = 0; i < 4; i++) {
        vec2 off = root-feet[i];
        float d = length(off);
        lean += off/max(d,.05)*1.1*(1.-smoothstep(.14,.48,d));
      }
      return lean;
    }
    vec3 bent(vec4 root, float luck, float t, float when, vec2 push, float tall) {
      vec2 lean = vec2(.94,-.34)*(.05+.06*sin(when*1.3-root.x*.7+root.z*.4)+.03*sin(when*3.1+luck*30.));
      lean += (vec2(luck,fract(luck*7.3))-.5)*.3+push;
      lean *= tall*t*t;
      return vec3(root.x+lean.x,root.y+tall*t-dot(lean,lean)*.45/max(tall,.05),root.z+lean.y);
    }
    // Where a stalk is right now, this far up.
    vec3 stalk(vec4 root, float luck, float t) {
      vec2 fire = burnAt(root.xz);
      return bent(root,luck,t,time,pushed(root.xz,luck),root.w*(1.-.9*charred(fire.x)*step(.12,fire.y)));
    }
    vec3 lightOn(vec3 p) {
      return ambient*.72+direct*shadowAt(p)*mix(.45,1.,cloudLight(p))*.62
        +vec3(1.,.62,.34)*lampLight(p)*.85+vec3(.75,.85,.2)*flyLight(p)*1.2;
    }
  `,f=new hu(.013,.017,1,4,4,!0).translate(0,.5,0),p=new ph;p.setIndex(f.index),p.setAttribute(`position`,f.attributes.position);let m=Float32Array.from(s.flatMap(({x:e,y:t,z:n,length:r})=>[e,t,n,r])),h=Float32Array.from(s.map(e=>e.luck));p.setAttribute(`root`,new el(m,4)),p.setAttribute(`luck`,new el(h,1)),p.instanceCount=l;let g=new uc(p,new ap({uniforms:u,vertexShader:`
      ${d}
      attribute vec4 root;
      attribute float luck;
      varying vec3 tint;
      void main() {
        vec3 p = stalk(root,luck,position.y)+vec3(position.x,0.,position.z);
        tint = mix(vec3(.12,.24,.06),vec3(.45,.5,.2),position.y)*lightOn(p);
        gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
      }`,fragmentShader:`varying vec3 tint; void main() { gl_FragColor = vec4(tint,1.); }`})),_=new Ca(new Float32Array(l),1).setUsage(pt),v=new mo;v.setAttribute(`position`,new Ca(new Float32Array(l*3),3)),v.setAttribute(`root`,new Ca(m,4)),v.setAttribute(`trait`,new Ca(Float32Array.from(s.flatMap(({luck:e,size:t})=>[e,t])),2)),v.setAttribute(`blown`,_);let y=new su(v,new ap({uniforms:u,transparent:!0,depthWrite:!1,vertexShader:`
      ${d}
      attribute vec4 root;
      attribute vec2 trait;
      attribute float blown;
      varying vec4 tint;
      varying float clock01;
      void main() {
        vec3 p = stalk(root,trait.x,1.);
        float age = time-blown;
        float flower = smoothstep(${Eb.bloom}.,${Eb.bloom+9}.,age)*(1.-smoothstep(${Eb.close}.,${Eb.close+5}.,age));
        float puff = smoothstep(${Eb.close+5}.,${Eb.ripe}.,age);
        clock01 = step(flower,puff);
        // What is left after the seeds go is a small pale button.
        vec3 color = mix(mix(vec3(.5,.55,.3),vec3(1.,.72,.1),flower),vec3(.8,.82,.72),puff);
        tint = vec4(color*lightOn(p),mix(1.,.5,puff));
        gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
        gl_PointSize = scale*max(.045,mix(flower*.19,trait.y*2.,puff));
      }`,fragmentShader:`
      varying vec4 tint;
      varying float clock01;
      void main() {
        vec2 q = gl_PointCoord*2.-1.;
        float r = length(q);
        if (r > 1.) discard;
        // Clocks are lit from above and brightest at the rim.
        float shade = mix(1.-.35*r*r,.62+.3*r*r-.34*q.y,clock01);
        gl_FragColor = vec4(tint.rgb*shade,tint.a*(1.-smoothstep(.8,1.,r)*clock01*.6));
      }`})),b=l*26,x=new Float32Array(b*4),S=new Float32Array(b*4),C=new Float32Array(b*2),w=new Ca(new Float32Array(b*3),3).setUsage(pt);s.forEach((e,t)=>{_.setX(t,e.blown);for(let n=0;n<26;n++){let r=t*26+n,i=1-2*(n+.5)/26,s=n*2.39996+e.luck*9,c=Math.sqrt(1-i*i);x.set([e.x,e.y,e.z,e.length],r*4),S.set([Math.cos(s)*c*e.size,i*e.size,Math.sin(s)*c*e.size,a()],r*4),C.set([e.luck,o(.8,1.25)],r*2),w.setXYZ(r,e.blown,0,0)}});let T=new mo;T.setAttribute(`position`,new Ca(new Float32Array(b*3),3)),T.setAttribute(`root`,new Ca(x,4)),T.setAttribute(`spoke`,new Ca(S,4)),T.setAttribute(`trait`,new Ca(C,2)),T.setAttribute(`blown`,w);let E=new Ca(new Float32Array(b*2),2).setUsage(pt);T.setAttribute(`parted`,E);let D=new su(T,new ap({uniforms:u,transparent:!0,depthWrite:!1,vertexShader:`
      ${d}
      attribute vec4 root, spoke;
      attribute vec2 trait;
      attribute vec3 blown;
      attribute vec2 parted;
      varying vec4 tint;
      varying float loose;
      void main() {
        vec3 p = stalk(root,trait.x,1.);
        float luck = spoke.w;
        float since = time-blown.x;
        // They let go over a second or so, not all at once.
        float age = since-luck*luck*1.1;
        // Many settle again quickly; the rest travel.
        float far = fract(luck*13.7);
        float life = 2.6+11.4*far*far;
        float size;
        loose = 0.;
        if (since > 0. && age > 0. && age < life) {
          // Once it lets go it has nothing more to do with the stalk, whatever
          // that does next. The handover takes a moment so nothing jumps.
          loose = smoothstep(0.,.4,age);
          p = mix(p,bent(root,trait.x,1.,blown.x,parted,root.w),loose);
          float swirl = min(1.,age*.8);
          p += spoke.xyz;
          p.xz += blown.yz*(1.-exp(-age*1.3))/1.3;
          p.xz += vec2(.94,-.34)*(.3*age+.055*age*age)*(.65+.7*fract(luck*5.1));
          p.xz += swirl*.34*vec2(sin(age*1.4+luck*40.),cos(age*1.15+luck*23.));
          p.y += (1.+1.1*fract(luck*9.7))*(1.-exp(-age*.75))+.1*age+swirl*.13*sin(age*2.3+luck*31.);
          size = trait.y*mix(.05,.088*(.75+.5*fract(luck*7.7)),loose)*(1.-smoothstep(life*.65,life,age));
        } else {
          float grown = since < 0. || age <= 0. ? 1. : smoothstep(${Eb.close+5}.,${Eb.ripe}.,since);
          p += spoke.xyz*grown;
          size = .05*trait.y*smoothstep(0.,.5,grown);
        }
        // Rounded: the underside of each clock sits in its own shade.
        vec3 light = mix(lightOn(p),ambient*.72+direct*.5,loose*.6)*mix(.92+.42*spoke.y/length(spoke.xyz),1.25,loose);
        // Far-off seeds catch the sun from behind.
        light += direct*loose*.35+night*vec3(.05,.07,.12);
        tint = vec4(vec3(1.,.985,.94)*light,mix(.95,.92,loose));
        gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
        gl_PointSize = size > .004 ? max(1.,size*scale) : 0.;
      }`,fragmentShader:`
      varying vec4 tint;
      varying float loose;
      void main() {
        vec2 q = gl_PointCoord*2.-1.;
        // Loose seeds hang beneath a little parasol.
        float parasol = 1.-smoothstep(.75,1.,length((q-vec2(0.,-.2))*vec2(1.,1.35)));
        float grain = step(abs(q.x),.2)*step(0.,q.y);
        float dot1 = 1.-smoothstep(.7,1.,length(q));
        float a = mix(dot1,max(parasol,grain*.75),loose);
        if (a < .03) discard;
        gl_FragColor = vec4(tint.rgb*mix(1.,.6,loose*grain*(1.-parasol)),tint.a*a);
      }`}));for(let t of[g,y,D])t.frustumCulled=!1,e.add(t);y.renderOrder=1,D.renderOrder=2;let O={x:0,z:0,at:()=>0},k=e=>u.time.value-e.blown>Eb.ripe+2;function A(e,t,n){let r=s.indexOf(e);j.released?.(e),e.blown=u.time.value,_.setX(r,e.blown);let i=O.x*O.at(e)*.8,a=O.z*O.at(e)*.8;for(let t of u.feet.value){let n=e.x-t.x,r=e.z-t.y,o=Math.max(.05,Math.hypot(n,r)),s=1.1*(1-G.smoothstep(o,.14,.48))/o;i+=n*s,a+=r*s}for(let e=r*26;e<(r+1)*26;e++)E.setXY(e,i,a);E.needsUpdate=!0;for(let i=r*26;i<(r+1)*26;i++)w.setXYZ(i,e.blown,t*o(.5,1.4)+o(-.5,.5),n*o(.5,1.4)+o(-.5,.5));_.needsUpdate=w.needsUpdate=!0}let j={heads:s,get ripeness(){return s.filter(k).length/l},puff(e,t,n,r){for(let i of s)k(i)&&Math.hypot(i.x-e.x,i.z-e.z)<t&&A(i,n,r)},shock(e,t,n){for(let r of s){let i=(r.x-e.x)*t.x+(r.z-e.z)*t.z,a=(r.x-e.x)*t.z-(r.z-e.z)*t.x;if(!k(r)||i<-.5||i>n+1||Math.abs(a)>3)continue;let o=Math.sign(a)*4*Math.exp(-Math.abs(a)*.5);A(r,t.z*o+t.x,-t.x*o+t.z)}},update(e,t,n,r,i){u.time.value=t,O.x=i.direction.x,O.z=i.direction.z,O.at=i.blowing?i.at:()=>0,n.forEach((e,t)=>u.feet.value[t].set(e.x,e.z));let o=Math.hypot(r.x,r.z);for(let t of s){let s=1/0,c=0,l=0;for(let e of n){let n=t.x-e.x,r=t.z-e.z,i=Math.hypot(n,r);i<s&&(s=i,c=n,l=r)}let u=i.blowing?i.at(t):0,d=s<.55?.4*o+Math.max(0,o-1.6)*7:0,f=t.luck<.95&&u>.3+.4*t.luck;if(!(d||f)||!k(t))a()<e*35e-5&&k(t)&&A(t,.3,-.1);else if(f||a()<e*d){let e=1.1/Math.max(.3,s);A(t,c*e+r.x*.35+i.direction.x*u*8,l*e+r.z*.35+i.direction.z*u*8)}}}};return j}(o5,g5,p5.uniforms,u7.scale,s5),m7=function(e,t,n){let r=3456,i=new Uint16Array(r*x3.length),a=new Cc(i,72,48*x3.length,O,_);a.minFilter=a.magFilter=s,a.needsUpdate=!0;let o=x3.map((e,t)=>{let n=new Float32Array(r);for(let t=0;t<48;t++)for(let r=0;r<72;r++){let i=Math.hypot((r+.5-36)*.05/e.rx,(t+.5-24)*.05/e.rz),a=r&&t&&r<71&&t<47;n[t*72+r]=a?Math.exp(-(1.5+38*G.smoothstep(i,.86,1.22))/120):0}return{pool:e,index:t,keep:n,level:new Float32Array(r),rise:new Float32Array(r),active:0}}),c=new Map(n.map(e=>[e,{wet:null,at:e.position.clone()}])),l=new Y,u=[],d=[],f=[],p=0;function m(e,t,n,r){for(let i of o){let{pool:a,rise:o}=i,s=(e-a.x)/.05+36-.5,c=(t-a.z)/.05+24-.5,l=n*2.6/.05;if(!(s<-l||c<-l||s>72+l||c>48+l)){for(let e=Math.max(1,Math.ceil(c-l));e<Math.min(47,c+l);e++)for(let t=Math.max(1,Math.ceil(s-l));t<Math.min(71,s+l);t++){let i=((t-s)**2+(e-c)**2)*.05*.05/(n*n);o[e*72+t]-=r*(1-i)*Math.exp(-i)}i.active=4}}}function h(e){let{level:t,rise:n,keep:r}=e;for(let e=1;e<47;e++)for(let i=1,a=e*72+1;i<71;i++,a++){let e=t[a-1]+t[a+1]+t[a-72]+t[a+72]-4*t[a];n[a]=(n[a]+e*4.408333333333331)*r[a]}for(let e=72;e<3384;e++){let i=n[e-1]+n[e+1]+n[e-72]+n[e+72]-4*n[e];t[e]=(t[e]+(n[e]+i*.06)/120)*r[e]}}let g=(t=1)=>l.copy(e.direct.value).multiplyScalar(.28).add(e.ambient.value).multiplyScalar(t).clone();function v(e,n,r,i,a){let o=Z(e,n)+.03;for(let s=0;s<r;s++){let r=Math.random()*Math.PI*2,s=i*(.35+.65*Math.random());t.droplet(e+Math.cos(r)*.1,o,n+Math.sin(r)*.1,Math.cos(r)*s,a*(.4+.6*Math.random()),Math.sin(r)*s,g(.85+.3*Math.random()))}}return t.landed=(e,t)=>{wb(e,t,1)&&m(e,t,.07,.4)},{map:a,push:m,wade(e){f=e.map(e=>({position:e,at:e.clone(),down:!0}))},shock(e,t,n){for(let r of x3){let i=(r.x-e.x)*t.x+(r.z-e.z)*t.z,a=[];for(let r=Math.max(.5,i-2);r<Math.min(n,i+2);r+=.13){let n=e.x+t.x*r,i=e.z+t.z*r;wb(n,i,.95)&&a.push({x:n,z:i,s:r})}if(!a.length){let a=G.clamp(i,0,n),o=e.x+t.x*a,s=e.z+t.z*a;Math.hypot(r.x-o,r.z-s)<r.rx+1&&m(r.x+(o-r.x)*.6,r.z+(s-r.z)*.6,.3,1.1);continue}let o=a[0].s;this.torn?.(r),d.push({spots:a,age:0,due:0});for(let{x:e,z:n,s:r}of a)u.push({x:e,z:n,wait:(r-o)*.035,dx:t.x,dz:t.z,edge:Math.min(1,.45+Math.min(r-o,a.at(-1).s-r)*1.2)})}},update(e,n,s){for(let n=u.length-1;n>=0;n--){let r=u[n];if(r.wait-=e,r.wait>0)continue;u.splice(n,1);let{x:i,z:a,dx:o,dz:s,edge:c}=r;m(i,a,.2,2);let l=Z(i,a)+.03;for(let e=0;e<20;e++){let e=Math.random()+Math.random()-1,n=(7.6-4.6*Math.abs(e))*(.3+.7*Math.sqrt(Math.random()))*c,r=.5+Math.random()*.9;t.droplet(i+(Math.random()-.5)*.14,l,a+(Math.random()-.5)*.14,-s*e*2.3+o*r,n,o*e*2.3+s*r,g(.75+.75*Math.random()**2),1.7,.03+.06*Math.random()**2)}for(let e=0;e<5;e++)t.steam(i+(Math.random()-.5)*.35,l+.1+Math.random()*.9,a+(Math.random()-.5)*.35,g(1.1),.05+.07*Math.random())}for(let n=d.length-1;n>=0;n--){let r=d[n];for(r.age+=e,r.due+=e*Math.min(16,r.spots.length*1.3)*Math.exp(-r.age*.42);r.due>1;r.due--){let{x:e,z:n}=r.spots[Math.floor(Math.random()*r.spots.length)];t.steam(e+(Math.random()-.5)*.5,Z(e,n)+.08,n+(Math.random()-.5)*.5,g(1.05),.15+.11*Math.random())}r.age>6&&d.splice(n,1)}for(let e of f){let{position:t,at:n}=e,r=t.y-Z(t.x,t.z)<.21,i=Math.hypot(t.x-n.x,t.z-n.z);if(r&&i>.06){if(wb(t.x,t.z)){let e=Math.min(1,.25+s*.14);m(t.x,t.z,.16,1.5+2.6*e),e>.4&&v(t.x,t.z,2+e*7,.9*e,2.3*e)}n.copy(t)}else!r&&e.down&&wb(n.x,n.z)&&m(n.x,n.z,.14,-1.2);e.down=r}for(let[t,n]of c){let{position:r,velocity:i}=t,a=!!(t.slot<0&&t.lift<.05&&wb(r.x,r.z)),o=i.length();a&&n.wet===!1?(m(r.x,r.z,.14,Math.min(3.6,1+o*.8)),o>.7&&v(r.x,r.z,2+o*2,.4+o*.15,1+o*.3)):a&&o>.08&&(m(r.x,r.z,.12,o*e*14),m(n.at.x,n.at.z,.12,-o*e*10)),n.at.copy(r),n.wet=a}p=Math.min(p+e*120,8);let l=Math.floor(p);p-=l;let _=!1;for(let t of o){if(t.active<=0)continue;t.active-=e,t.active<=0&&(t.level.fill(0),t.rise.fill(0));for(let e=0;e<l;e++)h(t);let n=Math.min(1,Math.max(0,t.active)/1.2),a=t.index*r;for(let e=0;e<r;e++)i[a+e]=cg.toHalfFloat(G.clamp(t.level[e]*n,-1,1));_=!0}_&&(a.needsUpdate=!0)}}}(p5.uniforms,u7,n7.stones);h5.waves=m7.map;var h7=matchMedia(`(prefers-reduced-motion: reduce)`),g7=new q,_7=0,v7=new q,y7=function({feet:e,side:t,oak:n,plank:r,edge:i,blaze:a,stones:o,clocks:s,puddles:c}){let l=document.querySelector(`#sound`),u=!0;try{u=localStorage.getItem(`sound`)!==`off`}catch{}let d=null,f,p,m,h=!1,g=!1,_=1/0,v=0,y=0,b=!1,x=null,S=-9,C=0,w=null,T=!1,E=0,D=-9,O=1,k=null,A=[],j=e=>Math.max(-1,Math.min(1,t(e)))*.7;function M(){l.setAttribute(`aria-pressed`,u),l.setAttribute(`aria-label`,l.title=u?`Turn sound off`:`Turn sound on`)}M();function N(){if(!d)return;clearTimeout(k);let e=g&&u&&!document.hidden;e&&d.state!==`running`&&d.resume(),f.gain.cancelScheduledValues(d.currentTime),f.gain.setTargetAtTime(+!!e,d.currentTime,e?.35:.12),e||(k=setTimeout(()=>d.suspend(),700))}function P(e){console.warn(`Sound is off:`,e),h=!0,l.hidden=!0,d?.close?.().catch(()=>{}),d=null}let ee=e=>(...t)=>{if(!h)try{return e(...t)}catch(e){P(e)}},te=ee(()=>{if(d||!u)return;let e=window.AudioContext??window.webkitAudioContext;if(!e)return;d=new e({latencyHint:`interactive`}),f=d.createGain(),f.gain.value=0;let t=d.createDynamicsCompressor();t.threshold.value=-10,t.ratio.value=8,t.attack.value=.004,t.release.value=.2,f.connect(t).connect(d.destination),p=function(e,t){let n=e.sampleRate;function r(t,...n){let r=e.createGain();r.gain.value=t;for(let e of n)r.connect(e);return r}function i(t,n,r,i){let a=e.createBiquadFilter();return a.type=t,a.frequency.value=n,a.Q.value=r,a.connect(i),a}function a(t,n){let r=e.createStereoPanner();return r.pan.value=t,r.connect(n),r}function o(t,r,i=n){return e.createBuffer(t,Math.ceil(r*i),i)}let s=new Map;function c(t,n,r,i=e.currentTime){let a=s.get(t);a!==void 0&&Math.abs(a-n)<=Math.abs(n)*.01+1e-6||(s.set(t,n),t.setTargetAtTime(n,i,r))}function l(t,n,i,a,o=1){let s=e.createBufferSource();s.buffer=t,s.playbackRate.value=o;let c=r(i,a);s.connect(c),s.onended=()=>{s.disconnect(),c.disconnect()},s.start(n)}let u=function(e,t){let n=t(2,2.1);for(let e=0;e<2;e++){let t=n.getChannelData(e),r=0,i=Math.floor(n.sampleRate*(.014+e*.005));for(let e=i;e<t.length;e++){let n=(e-i)/(t.length-i);r+=(Math.random()*2-1-r)*(.62*(1-n)**1.5+.06),t[e]=r*Math.exp(-5.2*n)*(1-n)*Math.min(1,n*60)}}let r=e.createConvolver();return r.channelCount=1,r.channelCountMode=`explicit`,r.buffer=n,r}(e,o);u.connect(t);let d=[function(){let n=C8(o(2,6.5,_8)),a=r(0,t),s=r(0,t),l=i(`bandpass`,380,.6,a),u=i(`bandpass`,1700,.5,i(`lowpass`,3200,.3,s));for(let[t,r]of[[l,1],[u,.83]]){let i=e.createBufferSource();i.buffer=n,i.loop=!0,i.playbackRate.value=r,i.connect(t),i.start(0,Q(0,3))}let d=0,f=0,p=.5,m=0;return(e,{wind:t})=>{if(e<d)return;d=e+(t>.02||m>.02?.12:.5);let n=t>.02?.22:m>.02?.8:2.1;m=t,e>f&&(f=e+Q(1.6,5.5),p=Q(.12,1)**1.4);let r=t>.02?Q(-.16,.16)*t:0;c(a.gain,v8.air*(.4+.6*p+t*.8+r),n),c(s.gain,v8.grass*(.16+.84*p*p+t*1.4+r*2),n*.8),c(l.frequency,360+180*p+520*t,n),c(u.frequency,1500+400*p+600*t,n)}}(),function(){let s=C8(o(1,4.3,_8)),u=r(0,t),d=r(0,t),f=e.createBufferSource();f.buffer=s,f.loop=!0,f.connect(i(`lowpass`,150,.5,u)),f.connect(i(`bandpass`,430,.6,d)),f.start();let p=Array.from({length:12},()=>function(e,t){let n=e.getChannelData(0),r=Q(900,3600)*2*Math.PI/t,i=1/(Q(5e-4,.0022)*t),a=1/(Q(.003,.011)*t),o=0,s=0;for(let e=0;e<n.length;e++)o+=(Math.random()*2-1-o)*.55,n[e]=Math.min(1,e/12)*(o*Math.exp(-e*i)+.22*Math.sin(r*e)*Math.exp(-e*a)+.12*o*Math.exp(-e*a)),s=Math.max(s,Math.abs(n[e]));for(let e=0;e<n.length;e++)n[e]*=(1-e/n.length)/s;return e}(o(1,.07),n)),m=[-.4,.05,.45].map(e=>a(e,t)),h=0,g=0,_=!1,v=0;return(e,{fire:t},n)=>{if(t<.01){if(_)for(let e of[u,d])c(e.gain,0,.5);_=!1}else for((!_||n)&&(g=e+Q(.05,.4)),_=!0,e>=h&&(h=e+Q(.08,.24),c(u.gain,v8.rumble*t*Q(.55,1),.1),c(d.gain,v8.roar*t*Q(.4,1),.08)),g<e-.1&&(g=e);g<e+.15;)l(y8(p),g,v8.spark*(.05+.95*Math.random()**4)*(.35+.65*t),y8(m),Q(.65,1.35)),!v&&Math.random()<.22&&(v=Math.ceil(Q(1,6))),v?(v--,g+=Q(.012,.07)):g+=.02-Math.log(1-Math.random())*.26/(.25+.75*t)}}(),function(){let n=r(0),s=i(`lowpass`,5200,.2,r(.62,t));s.connect(r(.85,u)),n.connect(s);let d=null,f=e.currentTime+Q(3,7),p=null;return(e,{night:t},r)=>{let i=1-x8(.2,.6,t);if(c(n.gain,i,1.2),r&&(f=e+Q(2,7),d=null),i<.05){f=Math.max(f,e+3);return}if(e+.1<f)return;d||=(p=y8(Object.keys(T8).filter(e=>e!==p)),{song:T8[p],tune:Q(.93,1.07),at:Q(-.85,.85),far:Q(.3,1),calls:Math.ceil(Q(0,4))});let{song:s,tune:u,at:h,far:g}=d,_=w8(o,s(),u),v=a(h,n);l(_,e+.12,v8.bird*g*Q(.75,1),v);let y=_.duration;m(v,e+y+.3),f=e+y+(--d.calls>0?Q(3.5,10):Q(11,32)),d.calls<=0&&(d=null)}}(),function(){let e=r(0);e.connect(t),e.connect(r(.35,u));let i=[[4350,3,.034,.46,1,-.55],[2850,5,.024,.72,.8,.6],[4020,4,.031,.61,.42,.15]].map(([t,r,i,s,c,l])=>({sound:function(e,t,n,r,i){let a=e.getChannelData(0);for(let e=0;e<r;e++){let r=Math.floor(e*i*t),o=Math.floor(i*.66*t),s=.55+.45*Math.min(1,(e+1)/2.5),c=0;for(let e=0;e<o;e++){let i=e/o;c+=2*Math.PI*n*(1.012-.03*i)/t,a[r+e]=s*Math.sin(Math.PI*i**.8)**2*(Math.sin(c)+.06*Math.sin(c*2))}}return e}(o(1,r*i+.02),n,t,r,i),gap:s,loud:c,at:a(l,e),next:0,until:0,bout:1}));return(t,{night:n},r)=>{let a=x8(.45,.85,n);c(e.gain,a,1.5);for(let e of i)if(a<.02||r||e.next<t-.2)e.next=t+Q(.6,7),e.until=e.next+Q(5,16);else for(;e.next<t+.5;){let t=Math.min(1,.25+(e.until-e.next)*.4);l(e.sound,e.next,v8.cricket*e.loud*t*Q(.7,1),e.at,Q(.995,1.005)),e.next+=e.gap*Q(.95,1.06),e.next>e.until&&(e.next+=Q(3.5,14),e.until=e.next+Q(5,18))}}}(),function(){let e=r(1,r(.5,t),r(1.6,u)),n=0;return(t,{night:r},i)=>{if(r<.8){n=0;return}if((!n||i)&&(n=t+Q(18,60)),t<n)return;let s=w8(o,E8(),Q(.97,1.03),.16),c=a(y8([-.7,.75]),e);l(s,t+.1,v8.owl,c),m(c,t+s.duration+.3),n=t+Q(55,150)}}()],f=function(){let n=r(0,t,r(.5,u)),s=i(`lowpass`,2600,.2,n),d=[-.28,0,.28].map(e=>a(e,s)),f=i(`lowpass`,620,.2,s),p=e.createPeriodicWave(new Float32Array(5),new Float32Array([0,1,.3,.12,.04])),m=new Map,h=!1,g=!1,_=0,v=0,y=0,b=0,x=[],S=0,C=null,w=[],T=[],E=e=>Math.round(e/3)*3;function D(e){let t=E(e);if(!m.has(t)){let e=O?.key===t?O.steps:ex(o,t),n=e.next();for(;!n.done;)n=e.next();m.set(t,n.value),O=null}return m.get(t)}let O=null;function k(){if(!O){let e=w.find(e=>!m.has(E(e.midi)));if(!e)return;O={key:E(e.midi)},O.steps=ex(o,O.key)}let{done:e,value:t}=O.steps.next();e&&(m.set(O.key,t),O=null)}function A(t){let n=v>.5;y===0&&(x=y8(n?rx:nx),C={shape:y8(ix),rhythm:y8(sx),at:Math.floor(Q(0,3)),drift:y8(ox),hand:y8(ax)});let i=tx[x[y]],a=n?1.24:.94,o=a*(n?12:10)*Q(.97,1.05);{let n=i.pad,a=t,s=o,c=r(0,f);c.gain.setValueAtTime(0,a),c.gain.setTargetAtTime(v8.pad,a,1.7),c.gain.setTargetAtTime(0,a+s-1.4,.8);let l=n.map((t,n)=>{let r=e.createOscillator();return r.setPeriodicWave(p),r.frequency.value=S8(t),r.detune.value=(n%2?1:-1)*Q(2,5),r.connect(c),r.start(a),r.stop(a+s+2.6),r}),u={swell:c,voices:l};l[0].onended=()=>{for(let e of[...l,c])e.disconnect();T=T.filter(e=>e!==u)},T.push(u)}let s=(e,n,r)=>w.push({at:t+e*a+Q(-.022,.03),midi:n,loud:r*Q(.82,1.08)}),[c,l,u]=i.hand;s(0,c,.62);let[d,m]=C.hand;if(Math.random()<.8&&s(d*(n?1.5:1),l,.4),Math.random()<(n?.45:.85)&&s(m*(n?1.5:1),u,.44),Math.random()<(n?.6:.8)){let e=y8(n?[4,5]:[3,3.5,4]),t=n?12:0,r=n?2:0,a=C.shape.length-+(y===3||Math.random()<.25);for(let n=0;n<a;n++){let a=i.above.length-1,o=Math.abs(C.at+C.shape[n]+C.drift[y]+r),c=o>a?2*a-o:o;s(e+C.rhythm[n],i.above[c]-t,n?Q(.5,.74):.8)}!n&&Math.random()<.22&&s(e+5.4,i.above[C.at]+12,.26)}w.sort((e,t)=>e.at-t.at),y=(y+1)%4,S=t+o,y===0&&++b>=1+(Math.random()<.7)&&(b=0,S+=Q(12,28))}return{switch(t){if((t=!!t)===h)return;h=t;let r=e.currentTime;c(n.gain,+!!h,h?1.1:.9),_=r+5,h&&!g&&(g=!0,y=b=0,w=[],S=r+1.2)},update(e,{night:t},n){if(v=t,c(s.frequency,2700-1300*t,2),c(f.frequency,640-200*t,2),g){if(!h&&e>_){g=!1,w=[];for(let{voices:e}of T)for(let t of e)t.stop()}else for(n&&(w=w.filter(t=>t.at>e),S<e&&(S=e+Q(1,3),y=0)),h&&S<e+2&&A(Math.max(S,e+.05)),k();w.length&&w[0].at<e+.5;){let{at:t,midi:n,loud:r}=w.shift();if(t<e-.05)continue;let i=d[n<55?0:n<68?1:2];l(D(n),Math.max(t,e),v8.note*r,i,2**((n-E(n))/12))}}}}}(),p=[];function m(e,t){p.push([e,t])}let h=-1;return{update(t,{night:n=0,wind:r=0,fire:i=0}={}){let a=e.currentTime;if(a===h)return;let o=h>=0&&a-h>1;h=a;let s={night:b8(n),wind:b8(r),fire:b8(i)};for(let e of d)e(a,s,o);for(f.update(a,s,o);p.length&&p[0][1]<a;)p.shift()[0].disconnect()},music(e){f.switch(e)}}}(d,f),m=function(e,t){let n=e.sampleRate,r=new Set,i={},a={},o=-1/0,s=e.createGain(),c=e.createGain(),l=e.createConvolver(),u=e.createGain(),d=e.createGain();u.gain.value=.1,d.gain.value=.42,l.buffer=function(){let t=e.createBuffer(2,Math.floor(n*.6),n);for(let e=0;e<2;e++){let r=t.getChannelData(e),i=0;for(let e=0;e<r.length;e++){let t=e/n;i+=.16*(Math.random()*2-1-i),r[e]=t<.012?0:i*.5*Math.exp(-t/.11)*vx((t-.012)/.03)*(1-vx(t/.6))}for(let[t,i]of[[.013,.3],[.021,.22],[.034,.17],[.052,.1]])r[Math.floor((t+e*.0017)*n)]+=i*(e?-1:1)}return t}(),s.connect(t),c.connect(t),s.connect(u).connect(l),c.connect(d).connect(l),l.connect(t);let f=m(!1),p=m(!0);function m(t){let r=Math.floor(n*2),i=Math.floor(n*.05),a=new Float32Array(r+i),o=0,s=0,c=0;for(let e=0;e<a.length;e++){let n=Math.random()*2-1;t?(o=.99765*o+n*.099046,s=.963*s+n*.2965164,c=.57*c+n*1.0526913,a[e]=(o+s+c+n*.1848)*.16):a[e]=n*.5}let l=e.createBuffer(1,r,n),u=l.getChannelData(0);for(let e=0;e<r;e++)u[e]=a[e];for(let e=0;e<i;e++){let t=e/i;u[e]=a[e]*Math.sqrt(t)+a[r+e]*Math.sqrt(1-t)}return l}function h(t,r){let i=e.createBuffer(1,Math.ceil(t*n),n),a=i.getChannelData(0);r(a,n);let o=1e-6;for(let e of a)o=Math.max(o,Math.abs(e));let s=Math.floor(n*.012);for(let e=0;e<a.length;e++)a[e]*=Math.min(1,(a.length-1-e)/s)/o;return i}function g(){return e.state!==`running`&&!e.startRendering&&performance.now()-o>1500}function _(t,{level:n=1,pan:a=0,door:o=s}={}){let c=e.currentTime;if(g()||c-(i[t]??-9)<hx[t]||!function(e){let t=[...r].filter(e=>!e.leaving);if(t.length<24)return!0;let n=t.reduce((e,t)=>mx[t.kind]<mx[e.kind]?t:e);return mx[n.kind]>mx[e]?!1:(n.leave(),!0)}(t))return null;i[t]=c;let l=e.createGain();l.gain.value=n;let u=[l],d=[],f=l;a&&(f=e.createStereoPanner(),f.pan.value=gx(a,-1,1)*.65,l.connect(f),u.push(f)),f.connect(o);let p=0,m={kind:t,start:c+.004,leaving:!1,play(e,t,n,i=0){return p++,u.push(e),d.push(e),e.onended=()=>{if(!--p){for(let e of u)e.disconnect();r.delete(m)}},e.buffer?e.start(t,i):e.start(t),e.stop(n),e},join(...e){for(let t=1;t<e.length;t++)e[t-1].connect(e[t]);for(let t of e)u.includes(t)||u.push(t)},through(...e){m.join(...e,l)},leave(){m.leaving=!0;let t=e.currentTime;l.gain.setTargetAtTime(0,t,.012);for(let e of d)e.stop(t+.08)}};return r.add(m),m}function v(t,n,r=.7,i=0){let a=e.createBiquadFilter();return a.type=t,a.frequency.value=n,a.Q.value=r,a.gain.value=i,a}function y(t){let n=e.createStereoPanner();return n.pan.value=t,n}function b(t,n,r,i){let a=e.createGain();return a.gain.setValueAtTime(0,t),a.gain.linearRampToValueAtTime(r,t+n),a.gain.setTargetAtTime(0,t+n,i),a}function x(t,n){let r=e.createOscillator();return r.type=t,r.frequency.value=n,r}function S(e,t,n,r,i){e.setValueAtTime(n,t),e.setTargetAtTime(r,t,i)}function C(t,n,r,i){let a=e.createBufferSource();return a.buffer=n,a.loop=!0,t.play(a,r,i,Math.random()*1.9)}function w(t,n,r,i=1){let o=e.createBufferSource();return o.buffer=function(e){let t=a[e]??={buffers:[],last:-1},n=Math.floor(Math.random()*Tx[e]);return n===t.last&&(n=(n+1)%Tx[e]),t.last=n,t.buffers[n]??=h(...wx[e])}(n),o.playbackRate.value=i,t.play(o,r,r+o.buffer.duration/i+.02)}let T=null;return{ready(){for(let e of[`crown`,`plish`]){let{buffers:t}=a[e]??={buffers:[],last:-1};if(t.length!==Tx[e])return t.push(h(...wx[e])),!0}return!1},step({pan:t=0,weight:n=0,ground:r=`grass`,extra:i=0,also:a=null}={}){let o=_(`step`,{pan:t,level:_x(({grass:-36.5,path:-30,water:-33,litter:-36.5}[r]??-36.5)+i+3*gx(n,0,1)+$(-1.5,.5))});if(!o||(o.through(w(o,r===`water`?`plish`:r,o.start,$(.94,1.06)),v(`highpass`,r===`path`?38:90,.5)),a===null))return;let s=e.createGain();s.gain.value=$(.55,.85),o.through(w(o,r,o.start+$(.016,.028),$(.86,1.12)),v(`highpass`,90,.5),s,y(gx(a-t,-1,1)))},plish(e=1,t=0,n=0){let r=_(`plish`,{pan:t,level:_x(-33+n+5*gx(e,0,1)+$(-2,0))});r&&r.through(w(r,`plish`,r.start,$(.92,1.08)),v(`lowpass`,7500,.5))},knock(e=`rock`,t=1,n=0){let r=gx(t,0,1),i=_(`knock`,{pan:n,level:_x(({trunk:-24,rock:-21,board:-31}[e]??-21)+9*r)});i&&i.through(w(i,e,i.start,$(.95,1.05)),v(`lowpass`,1100+2600*r,.5))},puff(t=.5,n=0){let r=gx(t,0,1),i=_(`puff`,{pan:n,level:_x(-17+6*r)});if(!i)return;let a=i.start,o=.22+.3*r,s=e.createGain(),c=v(`bandpass`,2300,.8);s.gain.setValueAtTime(0,a),s.gain.linearRampToValueAtTime(.5,a+.05+.04*r),s.gain.setTargetAtTime(0,a+.06+.04*r,o*.4),S(c.frequency,a,$(2300,2900),1e3,o*.6),i.through(C(i,p,a,a+o*3),c,s)},litter(e=0){let t=_(`litter`,{pan:e,level:_x(-24)});t&&t.through(w(t,`litter`,t.start,$(1,1.2)),v(`highpass`,500,.5))},splash(t=0){let n=_(`splash`,{pan:t,level:_x(-10)});if(!n)return;let r=n.start,i=v(`lowpass`,4200,.5);S(i.frequency,r,4600,700,.16),n.through(C(n,p,r,r+1.6),i,b(r,.03,.5,.2));for(let t=0;t<9;t++){let t=e.createGain();t.gain.value=$(.12,.35),n.through(w(n,`water`,r+.25+.75*Math.random(),$(1.1,1.7)),t,y($(-.5,.5)))}},charge(t){let n=e.currentTime,r=Math.round(gx(t,0,1)*64)/64;if(!T){if(!r||g())return;T=function(){let t=e.createConstantSource(),n=e.createGain();t.offset.value=0,n.gain.value=0;let r=(n,r)=>{let i=e.createWaveShaper();return i.curve=Float32Array.from({length:257},(e,t)=>r*Math.max(0,(t-128)/128)**n),t.connect(i),i},i=(n,r)=>{let i=e.createGain();i.gain.value=r,t.connect(i).connect(n)};r(.7,1).connect(n.gain);let a=e.createGain(),o=x(`triangle`,9),s=e.createGain();a.gain.value=.72,s.gain.value=.28,i(o.frequency,34),i(s.gain,-.2),o.connect(s).connect(a.gain),o.start();let c=v(`lowpass`,300,5);i(c.detune,3500);for(let[t,n]of[[116.54,.3],[117.3,.3],[58.27,.2]]){let r=x(`sawtooth`,t),a=e.createGain();a.gain.value=n,i(r.detune,3600),r.connect(a).connect(c),r.start()}c.connect(a);let l=e.createGain();l.gain.value=0,r(1.5,.2).connect(l.gain);for(let e of[349.6,351.4]){let t=x(`sine`,e);i(t.detune,3600),t.connect(l),t.start()}l.connect(a);let u=e.createBufferSource(),d=v(`bandpass`,420,2.2),f=e.createGain();u.buffer=p,u.loop=!0,f.gain.value=0,r(2,.7).connect(f.gain),i(d.detune,3600),u.connect(d).connect(f).connect(a),u.start(),a.connect(n),t.start();let m=e.createGain();return m.gain.value=_x(-25),n.connect(m),{amount:t.offset,volume:m,value:0,since:0,joined:!1}}()}r===T.value?!r&&T.joined&&n-T.since>1&&(T.volume.disconnect(),T.joined=!1):(T.joined||(T.volume.connect(s),T.joined=!0),T.amount.setTargetAtTime(r,n,r?.025:.11),T.value=r,T.since=n)},fire({hit:t=!1}={}){T&&(T.amount.cancelScheduledValues(e.currentTime),T.amount.setTargetAtTime(0,e.currentTime,.012),T.value=0,T.since=e.currentTime);let n=_(`fire`,{level:_x(-13.5),door:c});if(!n)return;let r=n.start,i=x(`sine`,120);S(i.frequency,r,132,43,.075),n.through(n.play(i,r,r+1.5),b(r,.008,.62,t?.2:.16));let a=x(`triangle`,240);S(a.frequency,r,255,88,.07),n.through(n.play(a,r,r+1),v(`lowpass`,620),b(r,.006,.3,.095));for(let e of[-.8,.8]){let t=v(`lowpass`,2600,.5);S(t.frequency,r,3e3,190,.1),n.through(C(n,p,r,r+1.3),t,b(r,.009,.95,.13),y(e)),n.through(C(n,p,r,r+2.6),v(`lowpass`,260,.5),b(r,.09,.34,.38),y(-e))}let o=v(`lowpass`,5200,3);S(o.frequency,r,5200,300,.09);for(let[e,t]of[[1865,.06],[1880,.06],[932,.09]]){let i=x(`sawtooth`,e);S(i.frequency,r,e,e/16,.055),n.through(n.play(i,r,r+.8),o,b(r,.003,t,.1))}let s=v(`bandpass`,2600,3);if(S(s.frequency,r,3400,1300,.2),n.through(C(n,p,r,r+.9),s,b(r,.01,.3,.15)),t){let t=r+.045,i=x(`sine`,90);S(i.frequency,t,96,36,.09),n.through(n.play(i,t,t+1.6),b(t,.01,.36,.2));for(let t=0;t<5;t++){let t=e.createGain();t.gain.value=$(.015,.05),n.through(w(n,`path`,r+.12+.6*Math.random()**1.3,$(.7,1.3)),t,y($(-.7,.7)))}}},stamp(){let e=_(`stamp`,{level:_x(-20),pan:$(-.1,.1)});if(!e)return;let t=e.start,n=t+.03;e.through(w(e,`path`,t,$(1.05,1.2)),v(`lowpass`,2600,.5));let r=v(`bandpass`,4200,.6);S(r.frequency,n,$(4600,5400),2700,.16),e.through(C(e,f,n,n+.9),r,b(n,.035,.75,$(.09,.13)))},voice(t=`hello`,n=0){for(let e of r)e.kind===`voice`&&!e.leaving&&e.leave();let i=_(`voice`,{level:_x(-31),pan:n});if(!i)return;let o=Ex[t]??Ex.hello,s=i.start,c=2**($(-.4,.4)/12),l=$(.94,1.08),u=t===`startled`,d=e.createOscillator(),f=e.createGain(),m=e.createGain(),h=v(`lowpass`,700,1.6),g=v(`bandpass`,900,1.4);d.setPeriodicWave(a.reed??=e.createPeriodicWave(new Float32Array(8),new Float32Array([0,1,.46,.24,.1,.07,.03,.015]))),m.gain.setValueAtTime(0,s);let y=s;for(let[e,t,n,r,i]of o){let a=s+e*l,o=t*l;y=a+o;for(let e=0;e<=12;e++){let t=e/12*(n.length-1),i=Math.min(n.length-2,Math.floor(t)),s=c*n[i]*(n[i+1]/n[i])**vx(t-i),l=a+o*e/12,u=e?`exponentialRampToValueAtTime`:`setValueAtTime`;d.frequency[u](s,l),g.frequency[u](s*2.6,l),h.frequency[u](420+1500*r*(.35+.65*Math.sin(Math.PI*(.12+.76*e/12))),l)}let f=Math.min(u?.018:.06,o*.4);m.gain.setValueAtTime(0,a),m.gain.linearRampToValueAtTime(i,a+f),m.gain.linearRampToValueAtTime(i*.72,a+o*.62),m.gain.linearRampToValueAtTime(0,y)}let b=x(`sine`,$(4.6,5.4)),S=e.createGain();S.gain.setValueAtTime(0,s),S.gain.linearRampToValueAtTime(t===`sleepy`?16:9,y),i.play(b,s,y+.02),i.play(d,s,y+.02),i.join(b,S),S.connect(d.detune),f.gain.value=t===`sleepy`||t===`sorry`?.5:.3,i.join(C(i,p,s,y+.02),g,f,m),i.through(d,h,m,v(`highpass`,170),v(`peaking`,640,1.1,4))},pebble(e=0,t=!1){let n=_(`pebble`,{pan:e,level:_x($(-22,-18.5)-(t?8:0))});n&&n.through(w(n,`stone`,n.start,$(.85,1.12)))},tumble(){let t=_(`tumble`,{level:_x(-16)});if(!t)return;let n=t.start,r=1;for(let i=0;i<8;i++){let a=e.createGain();if(a.gain.value=r*$(.5,1),t.through(w(t,`stone`,n,$(.62,1.05)),a,y($(-.3,.3))),i%3==1){let i=e.createGain();i.gain.value=r*.5,t.through(w(t,`grass`,n+.01,$(1.1,1.4)),i)}n+=$(.035,.075)*(1+i*i*.055),r*=.84}},rustle(e=.5){let t=gx(e,0,1);if(!t)return;let n=_(`rustle`,{level:_x(-28+8*t)});if(n)for(let e of[-.5,.5]){let r=v(`lowpass`,2600+4200*t,.4);n.through(w(n,`crown`,n.start+$(0,.03),$(.92,1.06)),r,y(e))}},creak(e=0){let t=_(`creak`,{pan:e,level:_x($(-30,-27))});t&&t.through(w(t,`creak`,t.start,$(.88,1.1)),v(`lowpass`,2400,.5))},barrier(){let e=_(`barrier`,{level:_x(-18),door:c});e&&e.through(w(e,`glass`,e.start,$(.97,1.03)),v(`lowpass`,1300,.5))},begin(){o=performance.now();let t=_(`begin`,{level:_x(-13.8),door:c});if(!t)return;let n=t.start;for(let r of[-.7,.7]){let i=v(`bandpass`,420,.7),a=e.createGain();i.frequency.setValueAtTime(380,n),i.frequency.linearRampToValueAtTime(1250,n+1.35),i.frequency.linearRampToValueAtTime(520,n+3),E(a.gain,n,1.4,.62,.42),t.through(C(t,p,n,n+4.4),i,a,y(r))}for(let[r,i,a,o]of[[58.27,.13,0,0],[116.54,.25,.05,-.3],[174.61,.21,.12,.3],[233.08,.1,.3,-.45],[293.66,.09,.38,.45],[523.25,.018,.55,0]])for(let s of[-1.6,1.6]){let c=x(`triangle`,r),l=e.createGain();c.detune.value=s,E(l.gain,n+a,1.35,i*.5,.62),t.through(t.play(c,n+a,n+6.4),v(`lowpass`,r*2.4,.5),l,y(o+s*.1))}},press(){o=performance.now();let e=_(`press`,{level:_x(-34)});e&&e.through(w(e,`tick`,e.start,$(.97,1.03)))},dusk(e=!0){let t=_(`dusk`,{level:_x(-27),door:c});t&&(e?[466.16,349.23]:[349.23,466.16]).forEach((e,n)=>{let r=t.start+n*.34;t.through(t.play(x(`sine`,e),r,r+3.4),b(r,.022,n?.62:.55,.42)),t.through(t.play(x(`sine`,e*2.003),r,r+1.4),b(r,.014,.11,.16)),t.through(t.play(x(`sine`,e/2),r,r+3),b(r,.04,.16,.36))})}};function E(e,t,n,r,i){e.setValueAtTime(0,t);for(let i=1;i<=10;i++)e.linearRampToValueAtTime(r*vx(i/10)**1.4,t+n*i/10);e.setTargetAtTime(0,t+n,i)}}(d,f),d.state===`running`&&d.suspend();let n=ee(()=>{d&&m.ready()&&setTimeout(n,250)});setTimeout(n,600)}),F=ee(()=>{te(),d&&!g&&(g=!0,N(),p.music(!0))});l.addEventListener(`click`,()=>{u=!u;try{localStorage.setItem(`sound`,u?`on`:`off`)}catch{}M(),F(),N(),l.blur()}),document.addEventListener(`visibilitychange`,N),addEventListener(`pointerup`,()=>{g&&d&&u&&d.state!==`running`&&N()});let I=()=>g&&d&&u&&d.state===`running`;function ne(e,t,n=9){!I()||C-S<n||(S=C,m.voice(e,j(t)))}let L=(e,t,n)=>{let r=e[t];e[t]=function(...e){return I()&&ee(n)(...e),r.apply(this,e)}};L(n,`bump`,(e,t,r=1)=>{m.knock(`trunk`,Math.min(1,r*.55),j(n.base)),m.rustle(Math.min(1,.35+r*.45))}),L(i,`hit`,(e,t,n,r=1)=>{r>1&&m.barrier()}),s.released=ee(e=>{I()&&(v++,x=e)}),n.kicked=ee(e=>{I()&&m.litter(j(e))}),o.kicked=ee(e=>{I()&&m.pebble(j(e),!0)}),c.torn=ee(e=>{I()&&m.splash(j(e))}),a.stamped=ee(()=>{I()&&m.stamp()});let re=e=>S3(e.x,e.z)<1?`water`:n6(e.x,e.z)<0&&r6(e.x,e.z)<.6?`path`:e6(e.x,e.z)>.35?`litter`:`grass`,ie={prepare:te,begin:F,enter(){F(),g&&(m.begin(),S=C,_=C+2)},press(){I()&&m.press()},dusk(e){I()&&m.dusk(e)},shot(e){I()&&m.fire({hit:e})},dab(e,t=`water`){I()&&m.step({pan:j(e),weight:1,ground:t,extra:t===`path`?11:5})},knock(e,t){I()&&m.knock(`rock`,e,j(t))},say:ne,update(n,{pace:i,night:a,wind:s,fires:c,charge:l,mind:u,player:d}){if(C+=n,!I())return;p.update(n,{night:a,wind:Math.min(1,s),fire:Math.min(1,c.reduce((e,t)=>e+t.w,0)*.4)}),m.charge(l),C>_&&(_=1/0,ne(`hello`,d,0));let f=[];if(y=Math.max(0,y-n*.16),e().forEach((e,t)=>{let n=e.y-Z(e.x,e.z)-.185;A[t]&&n>.1?A[t]=!1:A[t]===void 0?A[t]=n<.1:!A[t]&&n<.03&&(A[t]=!0,f.push(e))}),f.length){let e=f.reduce((e,t)=>({x:e.x+t.x/f.length,z:e.z+t.z/f.length}),{x:0,z:0}),n=f.map(re),r=n.includes(`water`)?`water`:n[0],a=Math.max(-1,Math.min(1,t({x:e.x,y:Z(e.x,e.z),z:e.z})))*.7,o=Math.min(1,i/6);if(r===`water`)b=!b,m.plish(o,a,b?0:-5);else if(r===`path`)b=!b,m.step({pan:a,weight:o,ground:r,extra:b?0:-4});else{let[e,t]=f.map(j);m.step({pan:e,also:t??null,weight:o,ground:r,extra:-3*y+(Math.random()*4-2)}),y=Math.min(1,y+.07)}}v&&=(m.puff(Math.min(1,v/7),j(x)),0),r.knock>.5&&m.knock(`board`,Math.min(1,r.knock*.35),j(r.seat)),u&&u.activity!==w&&(w===`guilt`?ne(`sorry`,d,3):e5[u.activity]&&ne(e5[u.activity],d,u.activity===`guilt`?2:14),w=u.activity),u&&u.asleep!==T&&(T=u.asleep)&&ne(`sleepy`,d,3);let h=o.placed();h>E?m.pebble(j(o.pile)):h<E-1&&m.tumble(),E=h;let g=r.pace(r.way)<0?-1:1;g!==O&&Math.abs(r.along(r.way))>.22&&C-D>1.4&&(D=C,m.creak(j(r.seat))),O=g}};for(let e of Object.keys(ie))ie[e]=ee(ie[e]);return ie}({feet:()=>iS?.feet??[],side:e=>v7.subVectors(e,s7).dot(u9.setFromMatrixColumn(l5.matrixWorld,0))/l5.right,oak:C5,plank:w5,edge:e7,blaze:d7,stones:n7,clocks:p7,puddles:m7}),b7=function({calm:e,enter:t}){let n=document.querySelector(`#intro`),r=n.querySelector(`button`),i=n.querySelector(`b`),a=document.querySelector(`header b`),{body:o}=document,s=+(location.hash===`#debug`),c=!s,l=!1,u=s;function d(){l&&c&&(c=!1,n.inert=!0,o.classList.replace(`intro`,`leaving`),e.matches?(u=1,o.classList.remove(`leaving`)):function(){let e=i.getBoundingClientRect(),t=a.getBoundingClientRect();return i.animate([{transform:`none`},{transform:`translate(${t.x-e.x}px,${t.y-e.y}px) scale(${t.width/e.width},${t.height/e.height})`}],{duration:1150,easing:`cubic-bezier(.6,0,.16,1)`,fill:`forwards`}).finished.catch(()=>{})}().then(()=>o.classList.remove(`leaving`)),t())}return c?n.addEventListener(`click`,d):o.classList.remove(`intro`,`loading`),{go:d,get open(){return c},ready(){l||(l=!0,o.classList.remove(`loading`),r.disabled=!1,r.textContent=`Explore`)},update(e){c||(u=Math.min(1,u+e/1.9)),s=1-(e=>e*e*e*(e*(6*e-15)+10))(u);let t=innerWidth>innerHeight*1.05;return{away:s,x:0,y:s*(t?.02:.1),zoom:1-s*.09}}}}({calm:h7,enter(){y7.enter(),n9?.poke()}});if(!b7.open)for(let e of[`pointerup`,`keydown`])window.addEventListener(e,()=>y7.begin(),{once:!0});var x7=function(e,t=[],{onFire:n,dust:r,wall:i=32}={}){let a=new q,o=new q,s=new ig,c=[],l=[],u=new Sf(.955,1,56),d=new bf(1),f=new fs(new To({color:0xff5a2a,...l2})),p=new ch(0xff5a24,0,6),m=new uc(new Sf(.955,1,40),new ys({color:0xffb070,side:2,...l2})),h=new si;h.add(f,m),p.intensity=0,e.add(h,p);let g=Array.from({length:22},(e,t)=>{let n=new uc(d,new ys({color:t%3?0xffb35c:0xfff0c8}));return h.add(n),{mote:n,angle:t*2.4,tilt:Math.sin(t*5.1),offset:t/22}}),_=[.55,1.5,2.7].map((t,n)=>{let r=new uc(new Sf(.93,1,40),new ys({color:[0xfff0cc,0xffa45a,0xe0507a][n],side:2,...l2}));return r.visible=!1,e.add(r),{mesh:r,distance:t,delay:n*.035}}),v=9,y={width:{value:0},clock:{value:0},span:{value:1},sight:{value:0}},b=new xf(1,1),x=e=>new ap({uniforms:y,vertexShader:`
    varying vec2 at;
    uniform float span;
    void main(){
      vec4 p=modelViewMatrix*vec4(0.,position.y,0.,1.);
      vec2 axis=normalize(modelViewMatrix[1].xy);
      p.xy+=vec2(-axis.y,axis.x)*position.x*3.;
      at=vec2(position.x*3.,uv.y*span);
      gl_Position=projectionMatrix*p;
    }`,fragmentShader:`
    varying vec2 at;
    uniform float width,clock,span,sight;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545);}
    float grain(vec2 p){
      vec2 a=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
    }
    void main(){
      float r=abs(at.x), s=at.y;
      // Narrow at the eye, swelling as it leaves.
      float body=width*mix(.45,1.,smoothstep(0.,1.6,s));
      float flow=grain(vec2(s*1.3-clock*34.,at.x*4.))*.65+grain(vec2(s*3.7-clock*52.,at.x*9.))*.35;
      float edge=.1*body*(.75+.6*flow);
      float core=1.-smoothstep(edge*.55,edge,r);
      float sheath=exp(-r/(.21*body+.004))*(.66+.62*flow);
      // Two filaments wound around the core.
      float turn=s*2.3-clock*26.;
      float swing=.33*body*(.8+.2*sin(s*.7));
      float wind=exp(-abs(at.x-sin(turn)*swing)*30.)*(.6+.4*cos(turn))
                +exp(-abs(at.x+sin(turn)*swing)*30.)*(.6-.4*cos(turn));
      float heat=max(core,sheath*.72)+wind*.5*smoothstep(.25,.8,body);
      heat*=smoothstep(0.,.12,width)*smoothstep(1.5,.7,r);
      heat=max(heat,sight*(1.-smoothstep(.012,.03,r))*(.45+.3*step(.5,fract(s*1.6-clock*5.)))*exp(-s*.07));
      // Step the falloff so it sits with the pixels around it.
      float dither=(mod(floor(gl_FragCoord.x)+2.*floor(gl_FragCoord.y),4.)-1.5)*.012;
      heat=floor(clamp(heat+dither,0.,1.)*9.+.5)/9.;
      if(heat<.05) discard;
      vec3 color=mix(vec3(.3,.03,.3),vec3(.9,.04,.12),smoothstep(.05,.28,heat));
      color=mix(color,vec3(1.,.32,.04),smoothstep(.25,.55,heat));
      color=mix(color,vec3(1.,.8,.4),smoothstep(.5,.78,heat));
      color=mix(color,vec3(1.,.985,.93),smoothstep(.76,.95,heat));
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
      float cover=smoothstep(.02,.42,heat);
      gl_FragColor=vec4(gl_FragColor.rgb*max(cover,heat*.8),cover*.92);
    }`,transparent:!0,depthWrite:!1,side:2,blending:5,blendSrc:201,blendDst:205,...e}),S=new si;for(let e of[x({}),x({depthFunc:6,stencilWrite:!0,stencilRef:0,stencilFunc:514})]){let t=new uc(b,e);t.renderOrder=2,t.frustumCulled=!1,S.add(t)}S.visible=!1,e.add(S);let C=new ch(0xff6b20,0,9);e.add(C);let w=new fs(new To({color:0xffb27a,depthTest:!1,...l2}));w.renderOrder=4,w.visible=!1,e.add(w);let T=9,E=0,D=0,O=i,k=!1,A=new q,j=new q,M=new ln,N=()=>new ap({transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,uniforms:{age:{value:0}},vertexShader:`varying vec2 p;
        void main(){p=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 p;uniform float age;
        void main(){
          float r=length(p)+.035*sin(p.x*61.)*cos(p.y*71.);
          float heat=exp(-age*2.)*(1.-smoothstep(.05,.32,r));
          vec3 c=vec3(.025,.01,.009)+heat*vec3(1.,.19,.01);
          gl_FragColor=vec4(c,(1.-smoothstep(.29,.49,r))*(1.-smoothstep(2.,4.,age)));
          #include <colorspace_fragment>
        }`}),P=()=>new ys({color:0xffc880,...l2,depthTest:!1,side:2}),ee=e=>new ys({color:e,transparent:!0,depthWrite:!1}),te=new si;te.add(new uc(b,N()),new uc(u,P()),new uc(d,ee(0xff631c))),te.visible=!1,e.add(te);function F(){s.set(a,o);let e=a.x*o.x+a.z*o.z,n=a.x**2+a.z**2-i**2,r=Math.max(.05,Math.sqrt(Math.max(0,e**2-n))-e);s.far=r;let c=s.intersectObjects(t,!1)[0];return O=c?c.distance:r,k=!c,c}function I(t){e.remove(t);for(let e of t.children)e.material.dispose()}let ne=0;return{update:(t,i,s)=>{y.clock.value+=t;let b=D;D=Math.max(0,D-t),b&&!D&&(ne=.7),i&&!D&&(i.localToWorld(a.set(0,.39,-.86)),o.set(0,0,-1).transformDirection(i.matrixWorld),o.y=0,o.normalize(),(E=s?E+t:0)>=.7&&function(){D=.4,E=0;let t=F(),r=t?.point??new q().copy(a).addScaledVector(o,O);t&&(function(t){let n=new si;n.position.copy(t).addScaledVector(o,-.08),C.position.copy(t).addScaledVector(o,-.55);let r=new uc(u,P());r.onBeforeRender=(e,t,n)=>{r.quaternion.copy(n.quaternion),r.updateMatrixWorld()},r.renderOrder=2,n.add(r);let i=[];for(let e=0;e<54;e++){let t=e<8,r=t?3812416:e%2?0xff631c:0xfff2ac,a=new uc(d,ee(r)),s=new q().randomDirection();s.addScaledVector(o,-.62).normalize().multiplyScalar(t?1.7:4+Math.random()*10),s.y+=1.2,a.quaternion.setFromUnitVectors(f2,s.clone().normalize()),i.push({fragment:a,velocity:s,smoke:t,life:t?.72:.23+Math.random()*.35}),n.add(a)}e.add(n),l.push({burst:n,shock:r,debris:i,age:0})}(t.point),function(t){let n=t.face.normal.clone().transformDirection(t.object.matrixWorld),r=new mr().setFromQuaternion(new ln().setFromUnitVectors(new q(0,0,1),n)),i=new uc(new u2(t.object,t.point,r,t.object.userData.round?new q(.62,.8,.7):new q(1.35,1.35,.55)),N());e.add(i),c.push(i)}(t)),w.position.copy(r).addScaledVector(o,-.2),T=0,v=0;for(let{mesh:e,distance:t}of _)e.position.copy(a).addScaledVector(o,t),e.quaternion.setFromUnitVectors(p2,o),e.userData.reached=t<O;n?.({origin:a,direction:o,length:O,hit:t?.point??null,barred:k?r:null})}());let x=Math.min(1,E/.7);if(h.visible=!!(i&&s&&!D),p.intensity=0,i&&!f.material.map&&(f.material.map=w.material.map=i.children.find(e=>e.isSprite)?.material.map),h.visible){let e=x<.82?m2(x,0,.82):1-.8*m2(x,.82,1),t=1+.1*Math.sin(y.clock.value*70)*x;h.position.copy(a).addScaledVector(o,.13),p.position.copy(h.position),f.scale.setScalar((.4+2.5*e)*t),p.intensity=26*x*x,M.setFromUnitVectors(p2,o),m.quaternion.copy(M),m.scale.setScalar(.13+1.25*(1-x)**1.6),m.material.opacity=m2(x,.05,.35);for(let{mote:e,angle:t,tilt:n,offset:r}of g){let i=(E*2.1+r)%1,a=1.45*(1-i)**1.5,o=t+i*2.6;e.position.set(Math.cos(o)*a,Math.sin(o)*a,.55*n*a).applyQuaternion(M),e.scale.setScalar((.016+.04*i)*m2(x,0,.2)*(x>.9?0:1))}}let te=h.visible&&x>.35;if(S.visible=D>0||te,y.sight.value=te?m2(x,.35,.8):0,y.width.value=0,te&&(F(),A.copy(a)),D){let e=1-D/.4;y.width.value=(1+.85*Math.exp(-e*13))*(1-.96*m2(e,.5,1))*(1+.07*Math.sin(e*90));let t=.24*Math.exp(-e*4.5)*Math.min(1,e*30);j.copy(o).multiplyScalar(-t),i.position.add(j.applyQuaternion(i.parent.quaternion.clone().invert())),i.updateWorldMatrix(!0,!1),i.localToWorld(A.set(0,.39,-.86)).sub(a);let n=A.dot(o);A.copy(a).addScaledVector(o,n)}if(S.visible){let e=O-A.clone().sub(a).dot(o);S.quaternion.setFromUnitVectors(f2,o),S.position.copy(A).addScaledVector(o,e/2),S.scale.y=e,y.span.value=e}ne>0&&!D&&i&&(ne-=t,Math.random()<t*16&&r?.smoke(a.x,a.y,a.z,.08+Math.random()*.08,.8)),v+=t;for(let{mesh:e,delay:t}of _){let n=(v-t)/.34;e.visible=!!e.userData.reached&&n>0&&n<1,e.visible&&(e.scale.setScalar(.18+1.25*(1-(1-n)**3)),e.material.opacity=(1-n)**2)}T+=t,w.visible=T<.16,w.scale.setScalar(6.5*(1-T/.16)+.5);for(let n=c.length-1;n>=0;n--){let r=c[n];r.material.uniforms.age.value+=t,r.material.uniforms.age.value>=4&&(e.remove(r),r.geometry.dispose(),r.material.dispose(),c.splice(n,1))}C.intensity=0;for(let e=l.length-1;e>=0;e--){let n=l[e];n.age+=t;let r=n.age;C.intensity=Math.max(C.intensity,110*Math.exp(-r*11)),n.shock.scale.setScalar(.2+3.4*(1-Math.exp(-r*6))),n.shock.material.opacity=Math.max(0,1-r*2.6)**2;for(let{fragment:e,velocity:i,smoke:a,life:o}of n.debris){let n=Math.min(1,r/o);if(i.y+=(a?1:-18)*t,e.position.addScaledVector(i,t),a)e.scale.setScalar(.16+.49*n),e.material.opacity=.48*Math.sin(n*Math.PI);else{let t=.105*(1-n);e.scale.set(t,t*3.8,t),e.material.opacity=1-n*n}}r>=.72&&(I(n.burst),l.splice(e,1))}},flash:C,get locked(){return D>0},get charge(){return D?0:Math.min(1,E/.7)},get light(){return S.visible&&D?y.width.value:0}}}(o5,[..._5,...C5.trunk],{dust:u7,wall:c8,onFire({origin:e,direction:t,length:n,hit:r,barred:i}){g5.line(e,t,n),u7.smoulder(e,t,n),g5.uniforms.blast.value.set(e.x,e.z,e.x+t.x*n,e.z+t.z*n),g5.uniforms.blastAge.value=0;for(let i of v5){let a=(i.x-e.x)*t.x+(i.z-e.z)*t.z,o=(i.x-e.x)*t.z-(i.z-e.z)*t.x,s=r?Math.hypot(i.x-r.x,i.z-r.z):1/0;if(a>.4&&a<n&&Math.abs(o)<.72||s<1.7)i.burn(.05+Math.abs(o)*.35);else if(a>-1&&a<n+1&&Math.abs(o)<4){let e=Math.sign(o)*7*Math.exp(-Math.abs(o)*.7);i.nudge(t.z*e,-t.x*e)}}if(r&&(g5.disc(r,1.7),u7.burst(r,t,70)),i){e7.hit(i.x,i.y,i.z,2.4);for(let e=0;e<26;e++)u7.petal(i.x,i.y,i.z,-t.x*(1+Math.random()*4)+Math.random()*4-2,Math.random()*3.5,-t.z*(1+Math.random()*4)+Math.random()*4-2,CS)}r7.startle(e,t,n),i7.startle(e,t,n),m7.shock(e,t,n),p7.shock(e,t,n),r&&Math.hypot(r.x-C5.base.x,r.z-C5.base.z)<1&&C5.bump(t.x,t.z,2.2),r&&n7.disturb(r,2,t.x,t.z,5);for(let{position:r}of n7.stones){let i=(r.x-e.x)*t.x+(r.z-e.z)*t.z,a=(r.x-e.x)*t.z-(r.z-e.z)*t.x;i>.3&&i<n&&Math.abs(a)<.8&&n7.disturb(r,.1,t.z*Math.sign(a)+t.x*.6,-t.x*Math.sign(a)+t.z*.6,5)}let a=r&&n<7?Math.max(1,n-1.2):Math.min(4,n*.6);w7.copy(e).addScaledVector(t,a),w7.y=Z(w7.x,w7.z),d7.trail(e,t,n,(e,t)=>Math.hypot(e,t)<c8-1&&x5.every(n=>n.gap(e,t)>-.2)),n9.regret(w7),n9.recoil(),y7.shot(!!r),h7.matches||(_7=r?1:.8,g7.copy(t).multiplyScalar(-.42))}}),S7=!1,C7=!1,w7=new q,T7=new K,E7=!1,e9=0,t9,n9,r9=new q,i9=new K;function a9(e){T7.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),E7=e.pointerType!==`touch`,e9=0}var o9=u5.clone().normalize(),s9={point:new q,distance:1/0,still:1/0,travel:0,present:!1},c9=new K;function l9(e){s9.present&&(s9.travel+=Math.hypot(e.clientX-c9.x,e.clientY-c9.y)*2*l5.top/innerHeight),c9.set(e.clientX,e.clientY),s9.present=!0,s9.still=0}window.addEventListener(`pointermove`,e=>{e.pointerType!==`touch`&&l9(e)}),document.documentElement.addEventListener(`pointerleave`,()=>{s9.present=!1});var u9=new q,d9=new q,f9=c5.domElement,p9=function(e,{push:t,tapped:n}){let r=document.querySelector(`#stick`),i=document.querySelector(`#fire`),a=r.firstElementChild;i.innerHTML=`<i class="rim"></i><i class="band"></i><b>${g8}</b><b class="ready" aria-hidden="true">${g8}</b>`;let o={x:0,y:0},s=null,c=!1,l=null;function u(e){e.pointerId===s&&(!c&&e.type===`pointerup`&&n(e),d())}function d(){s=null,c=!1,r.classList.remove(`held`),t(0,0)}e.addEventListener(`pointerdown`,t=>{t.pointerType===`touch`&&s===null&&(s=t.pointerId,e.setPointerCapture(s),o.x=t.clientX,o.y=t.clientY)}),e.addEventListener(`pointermove`,e=>{if(e.pointerId!==s)return;let n=e.clientX-o.x,i=e.clientY-o.y,l=Math.hypot(n,i);if(!c){if(l<5)return;c=!0,document.body.classList.add(`thumbs`),r.classList.add(`held`)}l>31&&(o.x+=n*(1-31/l),o.y+=i*(1-31/l),n*=31/l,i*=31/l),r.style.translate=`${o.x}px ${o.y}px`,a.style.translate=`${n}px ${i}px`;let u=1/Math.max(17,Math.hypot(n,i));t(n*u,i*u)}),e.addEventListener(`pointerup`,u),e.addEventListener(`pointercancel`,u),e.addEventListener(`lostpointercapture`,u);let f=e=>{e&&e.pointerId!==l||(l=null,i.classList.remove(`held`))};i.addEventListener(`pointerdown`,e=>{l===null&&(l=e.pointerId,i.setPointerCapture(l),i.classList.add(`held`))});for(let e of[`pointerup`,`pointercancel`,`lostpointercapture`])i.addEventListener(e,f);i.addEventListener(`contextmenu`,e=>e.preventDefault());let p=e=>{e.pointerType!==`touch`&&document.body.classList.remove(`thumbs`)};window.addEventListener(`pointerdown`,p),window.addEventListener(`keydown`,p);let m=-1,h=!1;return i.addEventListener(`animationend`,()=>i.classList.remove(`shot`)),{get firing(){return l!==null},charge(e,t){t&&!h&&l!==null&&i.classList.add(`shot`),h=t,(e=t?1:Math.round(e*40)/40)!==m&&i.style.setProperty(`--charge`,m=e)},release(){d(),f()}}}(f9,{push(e,t){i9.set(e,t)},tapped(e){a9(e),n9?.poke()}});f9.addEventListener(`pointermove`,e=>{e.pointerType!==`touch`&&a9(e)}),f9.addEventListener(`pointerdown`,e=>{l9(e),e.pointerType!==`touch`&&(a9(e),n9?.poke(),e.pointerType===`mouse`&&e.button===0&&(C7=!0,f9.setPointerCapture(e.pointerId)))}),f9.addEventListener(`lostpointercapture`,e=>{e.pointerType!==`touch`&&(C7=!1)}),f9.addEventListener(`contextmenu`,e=>{s5&&e.preventDefault()}),f5(),window.addEventListener(`keydown`,e=>{let t=e.key.toLowerCase();t===`shift`&&l7.add(t),b7.open&&!e.repeat&&[`w`,`a`,`s`,`d`,`arrowup`,`arrowdown`,`arrowleft`,`arrowright`].includes(t)&&b7.go(),[`w`,`a`,`s`,`d`,`arrowup`,`arrowdown`,`arrowleft`,`arrowright`].includes(t)&&(e.preventDefault(),l7.add(t))}),window.addEventListener(`keyup`,e=>l7.delete(e.key.toLowerCase())),window.addEventListener(`blur`,()=>{l7.clear(),C7=!1,p9.release()});var m9=(e,t)=>Number(l7.has(e)||l7.has(`arrow`+t)),h9=new q,g9=new q,_9=new q,v9=new q,y9=new q,b9=Math.atan2(u5.x,u5.z)-Math.PI,x9=1.2,S9=1/0,C9=2.6,w9=!1,T9=1,E9=null,eS=new q,tS=new q,nS=0,rS=performance.now(),iS,aS,oS,sS=o7.clone(),cS=o7.clone(),lS=0,uS=new q,dS=o7.clone(),fS=new q;new b2().load(`/robot/robot.glb`,({scene:e})=>{e.traverse(e=>{if(!e.isMesh)return;e.castShadow=!0,Object.assign(e.material,s2);let t={"Glacier enamel":9606839,Porcelain:0xf1efff,"Brushed titanium":6840448,Emitter:0xffad53}[e.material.name];t&&e.material.color.setHex(t),e.material.name===`Emitter`&&(e.material.emissiveIntensity=1.1)});let t=document.createElement(`canvas`);t.width=t.height=64;let n=t.getContext(`2d`),r=n.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,`#ff192c`),r.addColorStop(.3,`#ff1036b0`),r.addColorStop(1,`#ff411000`),n.fillStyle=r,n.fillRect(0,0,64,64);let i=new fs(new To({map:new uu(t),opacity:.78,...l2}));t9=e.getObjectByName(`HeadRig`),i.position.set(0,.39,-.85),i.scale.setScalar(1.28),t9.add(i),o5.add(e),iS=function(e,t,n){let r=e=>new sp({color:e,roughness:.72,...s2}),i=r(0xadb2d0),a=r(6840709),o=r(0xf6f8ff),s=r(4208468),c=r(0xc4213a),l=r(4208468),u=e=>.95*G.smoothstep(e,.4,.95),d=new wf(.115,10,8);function f(e,t,n,r,i,a,o=0,s=rb,c){let l=new eb(n,r,i,1,.025),u=l.attributes.position;for(let e=0;e<u.count;e++){let t=1+o*u.getY(e)/r;u.setX(e,u.getX(e)*t),u.setZ(e,u.getZ(e)*t)}l.computeVertexNormals();let d=new uc(l,t);d.position.y=a,function(e,t,n){S6(e,y6,t,n),w6(e.material)}(d,s,c&&(e=>c(e+a))),d.castShadow=!0,e.add(d)}let p=[[-1,-1],[1,1],[1,-1],[-1,1]].map(([t,n])=>{let r=new si,p=new si,m=new si;e.add(r,p,m),r.add(new uc(d,l)),p.add(new uc(d,l)),f(r,s,.14,1,.15,.5,0,nb),f(r,i,.26,.55,.23,.53,0,nb),f(r,c,.19,.19,.19,.19,0,nb),f(p,s,.23,1,.22,.5),f(p,o,.48,.69,.385,.37,-.17,rb,u),f(p,n<0?i:a,.49,.62,.4,.36,-.18,rb,u),f(p,s,.32,.055,.29,.74,0,rb,u),f(p,o,.34,.13,.31,.825,0,rb,u),f(m,s,.29,.36,.33,-.005,0,1,()=>1),f(m,i,.32,.105,.36,.13,0,1,()=>.9);let h=new q(0,.3,n).normalize();return{thigh:r,shin:p,ankle:m,out:h,set:new ln().setFromUnitVectors(tb,h),socket:new q(t*.46,0,n*.29),rest:new q(t*1.01,.185,n*.98),pole:new q(-t*.42,.9,n*.42),target:new q,start:new q,end:new q,progress:1,duration:0,lift:.4}}),m=2*Math.PI*2,h=1/m,g=1/(m*m),_=1/m,v=new q,y=new q,b=new q,x=new q,S=new q,C=new q,w=new q,T=new q,E=new q(0,-1,0),D=new ln().setFromAxisAngle(new q(1,0,0),Math.PI),O=new ln,k=new ln,A=!1,j=0,M=0,N=null,P=new q,ee=Math.PI/2,te=0,F=0,I=new q,ne=new q,L=new q;return Object.assign(function(e,r,i,a=ib){let{calm:o}=a;A||(v.copy(r),te=i);let s=i-te-ee*Math.round((i-te)/ee);F+=(G.clamp(s*11,-3,3)-F)*(1-Math.exp(-16*e)),i=te+=F*e,L.subVectors(r,v).divideScalar(e).setY(0),y.lerp(L,1-Math.exp(-30*e)),L.subVectors(y,I),I.lerp(y,1-Math.exp(-7*e)),ne.lerp(L,1-Math.exp(-14*e)),v.copy(r);let c=y.length(),l=Math.min(1,c/6.5),u=G.lerp(G.lerp(.14,.085,l),.19-.05*l,o),d=G.lerp(.065,u*.5,o),f=G.lerp(Math.max(.24,c*d*1.9),.24+.06*l,o);for(let e of p)e.target.copy(e.rest).applyAxisAngle(tb,i).add(r),n?.(e.target,r),e.target.y=Z(e.target.x,e.target.z)+.185,A||(e.ankle.position.copy(e.target),e.ankle.rotation.y=i);let m=o>0&&c<1.1?a.paw:null;if(m&&!N&&p.every(e=>e.progress===1)?N=p.reduce((e,t)=>e.ankle.position.distanceTo(m)<t.ankle.position.distanceTo(m)?e:t):!m&&N&&(N.start.copy(N.ankle.position),N.end.copy(N.target),N.duration=a.hasty?.1:o?.2:.12,N.lift=.08,N.progress=0,N=null),N&&N.ankle.position.lerp(m,1-Math.exp(-(m.quick??13)*e)),p.every(e=>e.progress===1)){let e=e=>e===N?0:L.copy(e.target).addScaledVector(y,d).distanceTo(e.ankle.position),t=Math.max(e(p[0]),e(p[1])),i=Math.max(e(p[2]),e(p[3])),s=[];if(Math.max(t,i)>f)j=t>i?0:1,s=p.slice(j*2,j*2+2).filter(e=>e!==N);else if(a.fuss||!o&&c<.4){let t=p.reduce((t,n)=>e(t)>e(n)?t:n);e(t)>(o?.07:.11)&&(s=[t])}if(s.length)for(let e of s)e.start.copy(e.ankle.position),e.end.copy(e.target).addScaledVector(y,u+d),n?.(e.end,r),e.end.y=Z(e.end.x,e.end.z)+.185,e.duration=u,e.lift=G.lerp(.2+.04*l,.25,o),e.progress=0}let re=1+(1-o)*G.smoothstep(M,1.42,1.62),ie=0;for(let t of p){if(t.progress===1)continue;let a=t.progress=Math.min(1,t.progress+e*re/t.duration),o=t.ankle.position;a<.8&&c>.3&&(L.copy(t.target).addScaledVector(y,t.duration*(1-a)+d),n?.(L,r),t.end.lerp(L,1-Math.exp(-22*e)),t.end.y=Z(t.end.x,t.end.z)+.185),o.lerpVectors(t.start,t.end,a*a*(3-2*a));let s=Math.max(0,t.start.y-Z(t.start.x,t.start.z)-.185);o.y=Z(o.x,o.z)+.185+s*(1-a)**2+t.lift*Math.sin(Math.PI*a),t.ankle.rotation.y+=(i-t.ankle.rotation.y)*(1-Math.exp(-25*e)),ie+=Math.sin(Math.PI*a)*.5*t.lift/.4}x.copy(r),x.add(a.shift),x.y=1.17-.06*l*(1-o)+a.height+.03*ie;for(let{ankle:{position:e}}of p)x.y+=Z(e.x,e.z)*.25;A||=(S.copy(x),t.position.copy(x),!0);let ae=Math.max(g,e*e/2+e*h/2,e*h);if(C.subVectors(x,S).multiplyScalar(_/e).add(x),C.sub(t.position).addScaledVector(b,-h),b.addScaledVector(C,e/ae),t.position.addScaledVector(b,e),S.copy(x),o<1){L.subVectors(t.position,x).setY(0);let e=L.length();e>.001&&t.position.addScaledVector(L,(.34*Math.tanh(e/.34)/e-1)*(1-o))}T.copy(y).applyAxisAngle(tb,-i),L.copy(ne).applyAxisAngle(tb,-i).multiplyScalar(.05).clampLength(0,.16);let oe=(e,t)=>Math.atan2(p[e].target.y-p[t].target.y,2.26),se=.5*(oe(0,3)+oe(2,1)),ce=Math.atan2(p[2].target.y+p[1].target.y-p[0].target.y-p[3].target.y,4.84);t.rotation.set(se*.65+.012*T.z+L.z,i+a.twist,ce*.65-.012*T.x-L.x,`YXZ`);let R=a.tilt.length();if(R>1e-4&&t.quaternion.premultiply(k.setFromAxisAngle(C.copy(a.tilt).divideScalar(R),R)),N){P.copy(N.socket).applyQuaternion(t.quaternion).add(t.position),C.subVectors(N.ankle.position,P);let e=G.clamp(C.length(),.9,1.6);N.ankle.position.copy(P).addScaledVector(C.normalize(),e)}M=0;for(let e of p){P.copy(e.socket).applyQuaternion(t.quaternion).add(t.position),C.subVectors(e.ankle.position,P);let n=C.length();e.progress===1&&(M=Math.max(M,n)),o<1&&n>1.64&&e.ankle.position.addScaledVector(C.normalize(),(1.64-n)*(1-o))}for(let e=0;e<8;e++)for(let e of p){C.copy(e.socket).applyQuaternion(t.quaternion).add(t.position).sub(e.ankle.position);let n=C.length(),r=G.clamp(n,.8500000000000001,1.65);n!==r&&t.position.addScaledVector(C.normalize(),r-n)}for(let e of p){let n=e.thigh.position.copy(e.socket).applyQuaternion(t.quaternion).add(t.position),r=e.ankle.position;C.subVectors(r,n);let i=C.length();C.normalize(),w.copy(e.pole).applyQuaternion(t.quaternion).projectOnPlane(C).normalize();let a=(i**2+nb**2-rb**2)/(2*i),o=e.shin.position.copy(n).addScaledVector(C,a);o.addScaledVector(w,Math.sqrt(Math.max(0,nb**2-a**2)));for(let[n,i]of[[e.thigh,o],[e.shin,r]]){C.subVectors(i,n.position),n.scale.y=C.length(),C.normalize();let r=n===e.shin?E:e.out;r===E?O.setFromAxisAngle(tb,e.ankle.rotation.y):O.copy(t.quaternion),C.applyQuaternion(k.copy(O).invert()),n.quaternion.setFromUnitVectors(r,C).multiply(r===E?D:e.set).premultiply(O)}}},{feet:p.map(e=>e.ankle.position),knees:p.map(e=>e.shin.position),get paw(){return N}})}(o5,e,S5);let a=function(e){let t=(e,t=.6)=>new sp({color:e,roughness:t,...s2}),n=t(6840448),r=t(4208468),i=t(0xc4213a,.9),a=new si;a.position.set(0,.05,-.52),e.add(a);let o=[-1,1].map(e=>{let t=new si,o=(e,n,r,i,a,o,s=0)=>{let c=new uc(new eb(n,r,i,1,.012),e);c.position.set(a,o,s),c.castShadow=!0,t.add(c)};return o(r,.05,1.02,.09,0,.51),o(n,.075,.2,.13,0,.09),o(n,.085,.045,.17,-e*.02,-.015),o(i,.03,.12,.13,-e*.045,.05),a.add(t),{side:e,group:t}}),s=new uc(new eb(.74,.06,.15,1,.02),r);s.position.y=-.055,a.add(s);let c=new q,l=new q,u=new q,d=new q,f=new ln,p=new ln,m=new ln,h={out:0,gap:.3},g=null,_={out:0,gap:.34,point:c,get stone(){return g},get extension(){return h.out},hold(t){g=t,g.held=!0,l.copy(g.position).sub(c),e.getWorldQuaternion(f),p.copy(f).invert().multiply(g.mesh.quaternion),m.setFromAxisAngle(c.clone().set(0,1,0),2*Math.atan2(p.y,p.w))},drop(){g&&=(g.velocity.copy(d).clampLength(0,2.5),null)},rest(){_.out=0,_.gap=.3},update(t){h.out+=(_.out-h.out)*(1-Math.exp(-9*t)),h.gap+=((g?g.radius*.93:_.gap)-h.gap)*(1-Math.exp(-16*t));let n=h.out*s8;a.rotation.x=.78*h.out;for(let{side:e,group:t}of o)t.position.set(e*(h.gap+.055),.02-n-.12*h.out,0),t.rotation.z=e*.12*(h.gap-.26)/.1*h.out,t.visible=h.out>.02;s.visible=h.out>.02,e.updateWorldMatrix(!0,!0),u.copy(c),a.localToWorld(c.set(0,-n-.05,0)),d.subVectors(c,u).divideScalar(t),g&&(l.multiplyScalar(Math.exp(-9*t)),g.position.copy(c).add(l),e.getWorldQuaternion(f),p.slerp(m,1-Math.exp(-4*t)),g.mesh.quaternion.copy(f).multiply(p))}};return _}(t9);aS=function(e,t,n){let r=(e,t,n)=>({part:e,center:t,size:n,body:!0,position:new q,was:new q,velocity:new q,quaternion:new ln}),i=[r(e,new q(0,-.02,0),new q(.5,.21,.55)),r(t,new q(0,.44,-.04),new q(.62,.44,.78))],a=[...i,...n.feet.map((e,t)=>({a:n.knees[t],b:e,r:.2}))];return{list:a,update(){e.updateMatrixWorld(!0);for(let{part:e,center:t,position:n,quaternion:r}of i)n.copy(t).applyMatrix4(e.matrixWorld),e.getWorldQuaternion(r);return a}}}(e,t9,iS),e.traverse(e=>{e.isMesh&&!x6.includes(e.material.name)&&(S6(e,b6[e.name.replace(/[._]?\d+$/,``).replaceAll(`_`,` `)]??y6),w6(e.material))}),oS=function(e,t){let n=new Ca(new Float32Array(234),3),r=new Ca(new Float32Array(234),3),i=[];for(let e=0;e<d8;e++)for(let t=0;t<f8;t++){let n=e*f8+t,r=e*f8+(t+1)%f8;i.push(n,n+f8,r,r,n+f8,r+f8)}let a=new mo;a.setAttribute(`position`,n),a.setAttribute(`normal`,r),a.setIndex(i);let o=new uc(a,new sp({color:9310246,roughness:.6,...s2}));o.castShadow=!0,o.frustumCulled=!1,e.add(o);let s=new uc(new hu(.062,.07,.05,8).rotateZ(Math.PI/2),new sp({color:4208468,roughness:.7,...s2}));s.position.set(.45,.36,.17),s.castShadow=!0,t.add(s);let c=new q,l=new q,u=new q,d=[0,1,2,3].map(()=>new q),f=new q,p=new q,m=new q,h=new q,g=new q,_=new q,v=new q,y=new q,b=new mr(0,0,0,`YXZ`),x=!1;return{update(e){b.setFromQuaternion(t.quaternion,`YXZ`),c.set(.27,.21,.13).applyAxisAngle(h.set(0,1,0),b.y),l.set(.475,.36,.17).applyQuaternion(t.quaternion).add(t.position),u.set(1,0,0).applyQuaternion(t.quaternion),y.subVectors(l,v).divideScalar(e).clampLength(0,6),v.copy(l),x||=(y.set(0,0,0),!0);let i=Math.min(e,.02);_.addScaledVector(g,-190*i).addScaledVector(y,-1.5*i*8).multiplyScalar(Math.exp(-9*i)),g.addScaledVector(_,i).clampLength(0,.09);let a=c.distanceTo(l),o=Math.sqrt(Math.max(.004,m8*m8-a*a));d[0].copy(c),d[1].copy(c).addScaledVector(u,.16+o*.45).add(g),d[2].copy(l).addScaledVector(u,.06+o*.36).add(g),d[2].y-=.05+o*.12,d[3].copy(l);for(let e=0;e<=d8;e++){let i=e/d8,a=1-i;f.set(0,0,0).addScaledVector(d[0],a*a*a).addScaledVector(d[1],3*a*a*i).addScaledVector(d[2],3*a*i*i).addScaledVector(d[3],i*i*i),p.set(0,0,0).addScaledVector(y.subVectors(d[1],d[0]),a*a).addScaledVector(y.subVectors(d[2],d[1]),2*a*i).addScaledVector(y.subVectors(d[3],d[2]),i*i).normalize(),m.set(0,0,1).applyQuaternion(t.quaternion).cross(p).normalize(),h.crossVectors(p,m);for(let t=0;t<f8;t++){let i=t/f8*2*Math.PI,a=Math.cos(i),o=Math.sin(i),s=e*f8+t,c=m.x*a+h.x*o,l=m.y*a+h.y*o,u=m.z*a+h.z*o;r.setXYZ(s,c,l,u),n.setXYZ(s,f.x+c*p8,f.y+l*p8,f.z+u*p8)}}n.needsUpdate=r.needsUpdate=!0}}}(e,t9),m7.wade(iS.feet),n9=ub({blaze:d7,robot:e,head:t9,flock:r7,flowers:v5,pollen:a7,obstacles:[...x5,c6(n7.pile,1.05),w5.obstacle],tree:C5,swing:w5,clocks:p7,puddles:m7,say:e=>y7.say(e,o7,1),dab:(e,t)=>y7.dab(e,t),jaw:a,view:o9,yaw:b9,pebbles:n7,wind:m5,sky:p5.uniforms})},void 0,()=>{document.querySelector(`#error`).textContent=`Could not load the robot.`});var pS=0,mS=[`#fbf0cf`,`#f4b94e`,`#e98e6c`,`#9dbb55`].map(e=>new Y(e)),hS=null,gS=-9,_S=new q,vS=0,yS=0,bS=0,xS=-9;function SS(e,t){if(bS-=t,e<1.5){yS=Math.max(0,yS-3*t);return}let n=Math.hypot(o7.x,o7.z),r=o7.x/n*c8,i=o7.z/n*c8;if(nS-xS>3){xS=nS,e7.hit(r,Z(r,i)+1.15,i,1.5),_S.set(-r/c8,0,-i/c8).multiplyScalar(6.5),vS=.42,bS=.5,n9.bonk(fS.set(r,Z(r,i)+1.1,i)),y7.say(`startled`,o7,4),h7.matches||(_7=.45,g7.set(-r/c8,0,-i/c8).multiplyScalar(-.2));for(let e=0;e<14;e++)u7.petal(r,Z(r,i)+.6+Math.random()*1.3,i,-r/c8*(1+Math.random()*3)+Math.random()*2-1,Math.random()*2.5,-i/c8*(1+Math.random()*3)+Math.random()*2-1,CS)}else bS<0&&(bS=.42,e7.hit(r,Z(r,i)+.5+Math.random()*.9,i,.55));yS=Math.min(1,yS+3*t)}var CS=new Y(.55,.8,1.15),wS=.23,TS=document.querySelector(`#light`);function ES(){let e=p5.dark?`Switch to day`:`Switch to night`;TS.setAttribute(`aria-label`,e),TS.title=e}TS.addEventListener(`click`,()=>{p5.toggle(),ES(),TS.blur(),y7.dusk(p5.dark)}),ES();var eC=!1,tC={grass:1,simple:0},nC=function(e,t=26,n=2){let r=0,i=0,a=!1,o=60,s=0,c=0;return{get level(){return r},frame(l){if(a||o-->0)return;if(l>.25){o=30,s=c=0;return}if(c+=l,++s<100)return;let u=c/s;if(s=c=0,i){if(u>i*.9){a=!0,e(--r);return}i=0}if(u>1/t){if(r===n){a=!0;return}i=u,o=Math.ceil(5/u),e(++r)}}}}(e=>{d5!==e>0&&(d5=e>0,Math.min(innerWidth,innerHeight)<600&&f5())},s5?50:26),rC=null,iC=null;async function aC(){if(location.hash!==`#debug`){rC?.close(),rC=null;return}if(rC)return;let{debug:e}=await a5(async()=>{let{debug:e}=await import(`./debug-B5zeoVnr.js`);return{debug:e}},[]);rC||location.hash!==`#debug`||(rC=e({renderer:c5,state:()=>({picture:h5.size,detail:[`full`,`reduced`,`low`][nC.level],doing:n9?.asleep?`asleep`:n9?.activity??`loading`,speed:`${lS.toFixed(1)} m/s`,at:`${o7.x.toFixed(1)}, ${o7.z.toFixed(1)}`}),acts:[`scan`,`sniff`,`chase`,`romp`,`bump`,`nap`,`stack`,`play`,`mirror`],act(e){S9=1/0,iC=e},tools:{"day / night":()=>TS.click(),gust:()=>m5.blow()}}))}window.addEventListener(`hashchange`,aC),aC(),c5.setAnimationLoop(e=>{rC?.begin(e),nC.frame((e-rS)/1e3),function(e){let t=(t,n)=>t+G.clamp(n-t,-.12*e,.12*e);t7.thin(tC.grass=t(tC.grass,[1,.62,.42][nC.level])),h5.simplify(tC.simple=t(tC.simple,+(nC.level>1)))}(Math.min(.04,(e-rS)/1e3));let t=Math.max(.001,Math.min(.04,(e-rS)/1e3)*(rC?.rate??1));rS=e,nS+=t,h9.set(m9(`d`,`right`)-m9(`a`,`left`),0,m9(`s`,`down`)-m9(`w`,`up`)),h9.x+=i9.x,h9.z+=i9.y,h9.applyAxisAngle(l5.up,Math.atan2(u5.x,u5.z)).clampLength(0,1),b7.open&&h9.set(0,0,0);let n=h9.lengthSq()>.001;S7=C7||p9.firing,S9=n||S7&&S9<x9?0:S9+t;let r=S9<x9;if(r!==w9&&document.body.classList.toggle(`driven`,w9=r),n9){r||function(e){if(s9.still+=e,!s9.present)return;t9.localToWorld(r9.set(0,.39,0)),s9.point.copy(r9),r9.project(l5);let t=(c9.x/innerWidth*2-1-r9.x)*l5.right,n=(1-c9.y/innerHeight*2-r9.y)*l5.top;s9.distance=Math.hypot(t,n),u9.setFromMatrixColumn(l5.matrixWorld,0),d9.setFromMatrixColumn(l5.matrixWorld,1),s9.point.addScaledVector(u9,t).addScaledVector(d9,n).addScaledVector(o9,1.9)}(t),n9.update(t,o7,s9,r,x7.charge),iC&&function(){if(!iC||!n9||n9.activity===`controlled`)return;let e=iC===`chase`?[...r7.flock].sort((e,t)=>e.position.distanceTo(o7)-t.position.distanceTo(o7))[0]:iC===`stack`?n7.next(o7):iC===`mirror`?n9.reflecting():void 0;(e||![`chase`,`stack`,`mirror`].includes(iC))&&n9.play(iC,e),iC=null}(),s9.travel=0;let e=n9.velocity.length();!r&&!x7.locked&&(e>.02&&b5(o7,fS.copy(n9.velocity).divideScalar(e),e*t),b9=n9.heading)}if(vS=Math.max(0,vS-t),r){let e=n&&!x7.locked;(function(e,t,n){let r=_9.length();if(!t)return _9.setLength(Math.max(0,r*Math.exp(-6*e)-3*e));let i=Math.atan2(h9.x,h9.z),a=r>.6?Math.atan2(_9.x,_9.z):i,o=Math.atan2(Math.sin(i-a),Math.cos(i-a));if(Math.abs(o)>2.3)r=Math.max(.59,r-34*e);else{a+=G.clamp(o*12,-9.5,9.5)*e;let t=n*h9.length()*(1-.38*G.smoothstep(Math.abs(o),.25,1.5));r+=(t-r)*(1-Math.exp(-(t>r?5.5:9)*e)),r=Math.max(r,Math.min(t,1.3))}_9.set(Math.sin(a)*r,0,Math.cos(a)*r)})(t,e,(l7.has(`shift`)?9:6.2)*(1-Math.min(1,vS*5))*(n9?G.smoothstep(n9.pose.height,-.75,-.2):1));let r=_9.length(),i=0;r>.03?(fS.copy(o7),i=b5(o7,eS.copy(_9).divideScalar(r),r*t),fS.subVectors(o7,fS).divideScalar(t),fS.length()<r*.7&&r>1.4&&function(e){let t=x5.find(e=>e!==w5.core&&e.gap(o7.x,o7.z)<.08);if(!t)return;if(t===hS&&nS-gS<.6){gS=nS;return}hS=t,gS=nS;let n=Math.min(1,e/6);t===C5.obstacle?C5.bump(h9.x,h9.z,.45+.75*n):y7.knock(n,t.center),!h7.matches&&n>.5&&(_7=Math.max(_7,.22*n),g7.copy(h9).multiplyScalar(.08))}(r),fS.length()<r*.96&&_9.lerp(fS.setY(0),1-Math.exp(-20*t))):_9.set(0,0,0);let a=(h9.x*o7.x+h9.z*o7.z)/Math.max(1,Math.hypot(o7.x,o7.z));SS(e&&i>0?a*7:0,t),e&&(b9=Math.atan2(-h9.x,-h9.z))}else _9.copy(n9?.velocity??g9.set(0,0,0)),SS(0,t);_S.lengthSq()>.01&&(b5(o7,fS.copy(_S).normalize(),_S.length()*t),_S.multiplyScalar(Math.exp(-8*t)));let i=Z(o7.x,o7.z),a=Math.ceil(t*120);for(let e=1;e<=a;e++)fS.lerpVectors(sS,o7,e/a),iS?.(t/a,fS,b9,n9.pose);sS.copy(o7),m5.update(t,s7),t7.update(nS);let o=o7.distanceTo(cS)/t;if(cS.copy(o7),lS+=(o-lS)*(1-Math.exp(-10*t)),r7.update(t,nS,{position:o7,speed:lS,seat:n9?.seat??null,wind:m5,night:p5.night}),m5.blowing&&function(e){let{direction:t}=m5;for(let n of v5){let r=m5.at(n);r>.1&&n.nudge(t.x*r*62*e*(.6+Math.random()*.8),t.z*r*62*e*(.6+Math.random()*.8))}for(pS+=e*120;pS>1;pS--){if(fS.set(s7.x+Math.random()*24-12,0,s7.z+Math.random()*24-12),m5.at(fS)<.3)continue;let e=5+Math.random()*4;u7.petal(fS.x,Z(fS.x,fS.z)+.3+Math.random()*1.4,fS.z,t.x*e,.5+Math.random(),t.z*e,mS[Math.floor(Math.random()*4)])}}(t),E5.update(t,nS,s7,m5),r&&lS>1.5)for(let e of iS?.feet??[])n7.disturb(e,.38,h9.x,h9.z,3);n7.update(t),m5.blowing&&n7.placed()>3&&m5.at(n7.pile)>.8&&Math.random()<t*.5&&n7.topple(),p7.update(t,nS,iS?.feet??[],uS.subVectors(o7,dS).divideScalar(t),m5),w5.update(t,nS,aS?.update()??[],m5),w5.knock>.5&&n9.shove(w5.from,w5.knock),e7.update(t,nS,o7,yS),d7.update(t,nS,iS?.feet??[]),function(e){for(let t of iS?.feet??[]){let n=t.y-Z(t.x,t.z)-.185;if(n<.24&&T5.stamp(t.x,t.z,.4,1-n/.24),n<.5)for(let n of v5){let r=n.x-t.x,i=n.z-t.z,a=Math.hypot(r,i);a<.34&&n.nudge(r/(a||1)*(1-a/.34)*95*e,i/(a||1)*(1-a/.34)*95*e)}}if(aS){let{x:e,y:t,z:n}=aS.list[0].position,r=t-wS-Z(e,n);r<.42&&T5.stamp(e,n,.8,Math.min(.9,(.42-r)*3.2))}T5.update(e)}(t),dS.copy(o7),m7.update(t,nS,lS),g5.uniforms.clock.value=nS,g5.uniforms.blastAge.value+=t,u7.update(t),y5(t),a7.update(t),v9.lerp(g9.copy(r?_9:h9.set(0,0,0)).multiplyScalar(.26),1-Math.exp(-4*t)),c7.copy(o7).add(v9).setY(i+.82),C9+=((r?9:2.6)-C9)*(1-Math.exp(-5*t)),s7.lerp(c7,1-Math.exp(-C9*t)),l5.position.copy(s7).add(u5).add(g7);let s=b7.update(t);if(s.away&&(l5.position.addScaledVector(y9.setFromMatrixColumn(l5.matrixWorld,0),-2*s.x*l5.right/s.zoom),l5.position.addScaledVector(y9.setFromMatrixColumn(l5.matrixWorld,1),-2*s.y*l5.top/s.zoom)),g7.multiplyScalar(Math.exp(-9*t)),_7=Math.max(0,_7-t*1.9)){let e=.34*_7*_7;l5.position.addScaledVector(y9.setFromMatrixColumn(l5.matrixWorld,0),e*(Math.sin(nS*83)+.6*Math.sin(nS*131+1))),l5.position.addScaledVector(y9.setFromMatrixColumn(l5.matrixWorld,1),e*(Math.sin(nS*97+2)+.6*Math.sin(nS*149)))}let c=x7.locked?.965:1+.045*x7.charge;T9+=(c-T9)*(1-Math.exp(-(x7.locked?30:7)*t)),l5.zoom=T9*s.zoom,l5.updateProjectionMatrix(),p5.update(t,nS,s7);let l=p5.night>.5;l!==E9&&document.body.classList.toggle(`night`,E9=l),l5.updateMatrixWorld(),n9&&(r&&!x7.locked&&function(e){t9.getWorldPosition(r9).project(l5);let t=(T7.x-r9.x)*l5.right,n=(r9.y-T7.y)*l5.top*u5.length()/u5.y;e9+=e;let r=E7&&(e9<1.6||S7||x7.charge>0),i=r?Math.hypot(t,n)>.24?Math.atan2(-t,-n)+Math.atan2(u5.x,u5.z):null:_9.length()>.8?Math.atan2(-_9.x,-_9.z):null;n9.aim(e,i,r?30:9)}(t),n9.apply(t,x7.locked),oS.update(t)),x7.update(t,t9,S7&&r),d7.lend(x7.flash,o7),p9.charge(x7.charge,x7.locked),g5.uniforms.blastLight.value=x7.light,t9&&(t9.localToWorld(tS.set(0,.39,-.86)),eS.set(0,0,-1).transformDirection(t9.matrixWorld),p5.shine(tS,eS,n9.lantern),C5.update(t,nS,o7,t9,m5,iS.feet),f7.update(t,t9,n9.asleep,l5,p5.night)),i7.update(t,nS,s7,m5),y7.update(t,{pace:lS,night:p5.night,wind:m5.at(o7),fires:p5.uniforms.fires.value,charge:x7.locked?0:x7.charge,mind:n9,player:o7}),t9&&!eC&&(function(){eC=!0;let e=[];o5.traverse(t=>{t.isLight||(e.push([t,t.visible,t.frustumCulled]),t.visible=!0,t.frustumCulled=!1)});let t=l5.position.clone();h5.render(nS,s7),l5.position.copy(t),l5.updateMatrixWorld();for(let[t,n,r]of e)t.visible=n,t.frustumCulled=r}(),y7.prepare()),h5.render(nS,s7),eC&&b7.ready(),rC?.end()});