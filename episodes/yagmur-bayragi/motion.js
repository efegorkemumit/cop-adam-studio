import {groundStride} from '../../scripts/yumurta/ground-stride.mjs';
import {solveTwoBone} from '../../scripts/yumurta/limb-ik.mjs';
export const U=.00186,PI=Math.PI;
export const clamp=x=>Math.max(0,Math.min(1,x)), mix=(a,b,u)=>a+(b-a)*u;
export const E=(t,a,b)=>{const q=clamp((t-a)/(b-a));return q*q*(3-2*q);};
export const P=(t,a,b,c,d)=>E(t,a,b)*(1-E(t,c,d));
const between=(a,b,w)=>a.map((v,i)=>mix(v,b[i],w));
const main=[[0,0,.9],[4,6.5,1.9],[8,14.5,2],[14,25,1.48],[18,30,1.05],[20,31.15,.22],[21.5,31.3,0],[25.5,31.3,0],[28,32.9,1.3],[32,38.8,1.65],[36.5,46.3,1.5],[38.4,48,.35],[39.5,48.16,0]];
const startB=[[0,17.80,0],[7.65,17.80,0],[9.55,18.98,1.4],[12,22.64,1.55],[14,25.73,1.48]];
function travel(t,keys){
 if(t<=keys[0][0])return keys[0][1];
 for(let j=1;j<keys.length;j++){
  const [t1,b,v1]=keys[j];if(t>t1)continue;
  const [t0,a,v0]=keys[j-1],dt=t1-t0,u=(t-t0)/dt;
  return mix(a,b,u*u*(3-2*u))+dt*(v0*u*(1-u)**2-v1*u*u*(1-u));
 }return keys.at(-1)[1];
}
export function position(t,i){
 const a=travel(t,main);
 return !i?a:t<14?travel(t,startB):a+.73+.040*P(t,26.15,27.08,27.54,28.86);
}
const firstLength=31.30,secondLength=48.16-firstLength;
export function actor(t,i){
 const x=position(t,i),start=i?17.80:0,stop=firstLength+(i?.73:0);
 const second=t>=25.5,origin=second?stop:start,length=second?secondLength:stop-start;
 const dist=Math.max(0,x-origin), cycles=Math.round(length/(i?1.19:1.25)),period=length/cycles;
 const v=Math.max(0,(position(t+.015,i)-position(t-.015,i))/.030);
 const gait=[0,.5].map(k=>groundStride(dist,length,cycles,(k+.20*i)%1,.365,.23));
 const phase=(dist/period+.20*i)*2*PI,eff=clamp(v/1.17);
 const catchUp=P(t,26.25,26.65,27.55,28.50);
 const duck=P(t,19.85+.1*i,20.16+.10*i,20.31+.09*i,21.52+.14*i)+P(t,41.03+.08*i,41.36+.08*i,41.74+.12*i,42.59+.12*i);
 const lean=.105*eff-.07*duck+(i?.065:-.055)*catchUp + (i?-.055:.022)*P(t,14,15.20,19.5,20.13);
 const depth=i?.020:0;
 const y=depth-.09*eff-.03*eff*Math.cos(phase*2-1.6)+Math.min(...gait.map(q=>q.lift))*.60-.107*duck+.007*Math.sin(2.7*t+.8*i);
 const feet=gait.map((q,j)=>{const lift=q.lift,dy=depth+lift-y;return [((j?1:-1)*.065+q.position-dist-lean*dy)/U,-dy/U,30*Math.sin(2*PI*q.swing)*Math.min(1,lift/.035)];});
 return {i,x,y,lean,gait,feet,eff,phase,duck,depth};
}
export function handle(t,a,b){
 const shared=E(t,11.25,14.76),xy=[a.x+.294+a.lean*.63+.062*Math.cos(a.phase+.13)*a.eff,a.y+1.045+.059*Math.sin(a.phase)*a.eff];
 const middle=[(a.x+b.x)/2+.09,1.145+(a.y+b.y)/2*.62+.06*P(t,19.71,19.97,20.34,20.92)+.16*E(t,20.05,21.50)];
 const p=between(xy,middle,shared);
 const angle=mix(.48+.12*Math.sin(a.phase)*a.eff,.062,shared)*(1-E(t,19.17,19.9))+.047*Math.sin(3*t)*P(t,20.01,20.40,35.2,37.1)-.12*P(t,39.45,40.55,41.35,42.25);
 return {x:p[0],y:p[1],angle,open:E(t,19.89,20.15)*(1-E(t,40.70,41.04)),tip:E(t,19.84,20.03)*(1-E(t,40.76,41.08))};
}
export function localProp(h,u,v){return [h.x+u*Math.cos(h.angle)+v*Math.sin(h.angle),h.y-u*Math.sin(h.angle)+v*Math.cos(h.angle)];}
export const grip=(h,i)=>localProp(h,i?.013:-.014,i?.074:-.047);
export const button=h=>localProp(h,.029,.116);
function solve(a,s,target){
 const root=[s*.36*218*U,644*U],local=[target[0]-a.x-a.lean*(target[1]-a.y),target[1]-a.y];
 const ik=solveTwoBone(root,local,120*U,112*U,-s);
 const world=q=>[a.x+q[0]+a.lean*q[1],a.y+q[1]];
 const angle=(p,q)=>Math.atan2(s*(q[0]-p[0]),p[1]-q[1])*180/PI;
 const upper=angle(root,ik.elbow);
 return {point:world(ik.tip),angles:[upper,angle(ik.elbow,ik.tip)-upper]};
}
export function arms(t,a,h){
 const i=a.i,inner=i?-1:1;
 return [-1,1].map((s,j)=>{
  const off=Math.cos(a.phase+(j?0:PI));
  let goal=[a.x+a.lean+.105+s*.045+off*.18*a.eff,a.y+.849+.142*a.eff+.16*Math.max(0,off)*a.eff];
  if(s===inner){
   if(!i)goal=grip(h,0);
   else{
    const request=[a.x-.25,a.y+1.06];
    goal=between(goal,request,P(t,4.10,5.25,14.05,15));
    const away=1-E(t,14.34,15.56),target=grip(h,1);
    goal=between(goal,[target[0]+.209*away,target[1]-.066*away],E(t,11.97,13.45));
   }
  }else{
   if(!i){goal[0]-=.205;goal[1]-=.063;}
   const temple=[a.x+(i?.17:-.16),a.y+1.45];
   goal=between(goal,temple,P(t,20.02+.1*i,20.55+.1*i,21.7+.2*i,22.52+.2*i));
   goal=between(goal,[a.x+(i?.28:-.28),a.y+1.33],P(t,37.01,37.84,39.0,39.72));
   goal=between(goal,temple,P(t,41.02+.08*i,41.49+.08*i,42.3+.15*i,43.12+.15*i));
  }
  return solve(a,s,goal);
 });
}
export function gaze(t,i,delay=0){
 const q=t-delay,back=i?P(q,.1,.5,10.7,11.4)+P(q,12.25,13.42,21.24,22.35):0;
 let g=[mix(.96,-.94,Math.min(1,back)),-.10];
 const hands=P(q,13.9+i*.21,14.62+i*.12,19.78,20.06);
 g=between(g,[i?-.89:.94,.85],hands);
 g=between(g,[i?-.58:.51,-.91],P(q,19.98+i*.1,20.45+i*.1,24.6,25.4)+P(q,39.73,40.29,41.38,42.18));
 g=between(g,[i?-.96:.94,0],P(q,26.95,27.42,29.29,30.53)+E(q,41.98+i*.14,42.56+i*.14));
 return g;
}
export const finishX=45.30;
export function camera(t,a,b,h){
 const mid=(a.x+b.x)*.5+.045;
 if(t<3.9)return [a.x+.18,.91,2.63];
 if(t<7.45)return [b.x-.07,1.29,1.72];
 if(t<10.80)return [a.x+.36,.92,2.75];
 if(t<14.38)return [mid,1.02,3.26];
 if(t<16.20)return [h.x+.07,h.y-.072,.56];
 if(t<18.15)return [b.x-.055,1.35,1.57];
 if(t<19.90)return [h.x+.017,h.y+.105,.63];
 if(t<22.14)return [mid,1.23,3.24];
 if(t<24.27)return [mid,1.97,1.91];
 if(t<27.48)return [mid,1.23,3.20];
 if(t<29.20)return [mid,.43,1.94];
 if(t<33.91)return [mid+.095,1.23,3.32];
 if(t<36.75)return [mid+Math.max(-.13,Math.min(.13,(finishX-mid)*.20)),1.26,3.62];
 if(t<39.47)return [mid,1.57,2.48];
 if(t<40.74){const lip=localProp(h,-.555,.925);return [lip[0]+.015,lip[1]+.035,.99];}
 return [mid,1.44,2.98];
}
