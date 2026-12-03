import {E,P,PI,mix,localProp} from './motion.js';
import {path,line,oval} from './park.js';
const ink='#403341';
export function canopy(c,t,h){
 c.save();c.translate(h.x,h.y);c.rotate(-h.angle);
 const o=h.open,stem=.44+.73*h.tip,rx=.041+.79*o,skirt=.15+.18*o;
 line(c,'M0 -.082 L0 '+stem,'#513d46',.021);
 line(c,'M.004 .046 L.004 '+(stem-.03),'#d9c8aa',.008);
 path(c,'M-.030 -.096 Q-.041 -.118 -.009 -.128 Q.022 -.132 .034 -.107 L.031 .143 Q.014 .174 -.028 .158Z','#455964',.008,ink);
 for(let n=0;n<3;n++)line(c,'M-.024 '+(-.075+n*.025)+' l.051 .002','#95a4a2',.004);
 const btn=P(t,19.30,19.59,19.84,20.05)+P(t,40.25,40.62,40.81,41.13);
 oval(c,.025,.116,.019-.006*btn,.016,'#efbe66',.006,ink);
 const closed=1-o,lower=.149,top=stem;
 const bottom=mix(lower,stem-skirt,o),color=['#b64e4b','#e98662','#c45a57','#ef9169','#aa4650','#d97160'];
 for(let k=0;k<6;k++){
  const a=-1+k/3,b=a+1/3,ex=b*rx,sx=a*rx;
  const y1=bottom+.066*o*Math.sin(PI*(a+1)/2),y2=bottom+.066*o*Math.sin(PI*(b+1)/2);
  const bulge=rx*.20;
  const d='M0 '+top+' Q'+(sx*.63)+' '+(top+.017)+' '+sx+' '+y1+' Q'+((sx+ex)/2)+' '+(Math.max(y1,y2)+.062*o)+' '+ex+' '+y2+' Q'+(ex*.63)+' '+(top+.017)+' 0 '+top+'Z';
  path(c,d,color[k],.006,ink);
 }
 if(closed>.12){
  c.globalAlpha=closed;line(c,'M-.035 .260 q.026 -.024 .072 -.007','#846156',.013);
  line(c,'M-.019 .171 q.01 .07 .014 .185','#fac39d',.005);c.globalAlpha=1;
 }
 line(c,'M0 '+top+'v.017','#50464c',.015);
 const fold=E(t,31.15,33.17)*(1-E(t,40.71,40.98));
 if(fold>.005){
   c.save();c.globalAlpha=fold;
   // The upturned lip gathers rain on the left panel; the highlight grows with its level.
   const y=bottom+.045, slosh=.012*Math.sin(12*t)*P(t,38.95,39.48,40.74,41.04);
   path(c,'M-.673 '+(y+.039)+' Q-.610 '+(y-.066)+' -.406 '+(y+.027)+' Q-.508 '+(y+.044)+' -.608 '+(y+.102)+'Z','#943e4c',.010,ink);
   const level=.34+.66*E(t,32.4,37.72);
   oval(c,-.557+slosh,y+.029,.094*level,.017*level,'#89cbd0',.004,'#526e81');
   line(c,'M'+(-.59+slosh)+' '+(y+.030)+' q.024 .007 .049 .004','#e7faf0',.004);
   if(t>39.45&&t<40.78){const lift=.008+.020*Math.sin(t*11)**2;oval(c,-.647+slosh,y+.042+lift,.011,.015,'#a4d9db',.003,'#657f91');}
   c.restore();
 }
 c.restore();
}
const rng=n=>{const z=Math.sin(n*87.713+52.421)*45725;return z-Math.floor(z);};
export function weather(c,t,h,cam,freezeHandle,actors){
 const [cx,cy,height]=cam,w=height*9/16;
 const rain=E(t,20.91,23.9)*(1-E(t,36.70,38.32));
 if(rain){
  c.save();c.globalAlpha=.56*rain;
  for(let j=0;j<90;j++){let x=(rng(j)*w*1.6+cx*.21-t*.19)%(w*1.6);if(x<0)x+=w*1.6;
   x+=cx-w*.8;const y=cy+height*(.53-((rng(j+131)+t*(.93+rng(j+80)*.41))%1));
   if(Math.abs(x-h.x)<.79&&y<h.y+1.01)continue;
   line(c,'M'+x+' '+y+' l-.012 -.040','#d1e2dd',.005);
  }
  c.restore();
 }
 if(t>40.78&&t<41.94){
  const origin=localProp(freezeHandle,-.54,.93);
  for(let j=0;j<78;j++){
   const i=j%2,target=actors[i],delay=.31*rng(j),u=(t-40.79-delay)/.48;if(u<0||u>1.40)continue;
   const x=mix(origin[0]+(rng(j+80)-.5)*.10,target.x+(rng(j+82)-.5)*.38,u);
   const y=mix(origin[1],target.y+1.53+(rng(j+71)-.5)*.32,u*u)+.13*Math.sin(PI*u);
   if(y<target.y+1.08)continue;
   oval(c,x,y,.009+.008*rng(j+30),.020+.018*rng(j+40),'#94d7dc',.002,'#5e8b9a');
  }
 }
 if(t>41.21){
  for(const a of actors){
   const wet=E(t,41.21+.06*a.i,41.63+.06*a.i);
   c.save();c.globalAlpha=.83*wet;c.translate(a.x+a.lean*1.11,a.y+1.16);
   path(c,'M-.148 .024 Q-.115 .034 -.084 .017 Q-.074 .000 -.081 -.019 Q-.091 -.038 -.111 -.029 L-.121 -.060 Q-.145 -.061 -.146 -.035Z',a.i?'#345f75':'#813d52');
   for(let j=0;j<4;j++){let x=-.115+j*.067,y=.35+(j%2)*.06-.025*Math.sin(t*3+j);oval(c,x,y,.009,.022,'#9dd5d7',.002,'#5c8b9a');}c.restore();
  }
 }
}
