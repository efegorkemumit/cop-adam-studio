import {Scene} from 'three';
import {U,PI,clamp,mix,E,P,actor,arms,gaze,handle,grip,button,camera,finishX} from './motion.js';
import {stage,path,line,oval} from './park.js';
import {canopy,weather} from './umbrella.js';
const build=new URLSearchParams(location.search).get('build'),{Toon}=await import(build+'toon-local.js');
const voice=await (await fetch(build+'mouth.json')).json();
const canvas=document.getElementById('out'),g=canvas.getContext('2d'),ink='#403341';
const cloth=['#cb625a','#428596'],dark=['#8e454f','#325a73'],trim=['#f5c173','#f6c680'];
const runners=cloth.map((color,i)=>new Toon({cardStyle:true,headW:i?271:280,headH:i?274:265,bodyW:218,cloth:color,clothDark:dark[i],collar:false,hair:i?'#4d3b3d':'#664646'},new Scene()));
runners.forEach((model,i)=>{model.look.drawCostume=(c,w)=>{
 path(c,'M-77 18 Q-49 5 -28 17 Q1 52 29 16 L53 15 Q27 72 0 76 Q-31 65 -58 34Z',trim[i],3);
 path(c,'M-85 27 Q-78 46 -80 82 L-92 139 L-85 210 L-73 257 L-61 254 L-69 191 L-68 127 Q-63 81 -59 63Z',dark[i],3);
 path(c,'M76 27 Q83 31 88 45 L92 94 L75 103 L51 66Z',trim[i],3);
 path(c,'M-47 105 L45 100 L51 171 L-44 177Z','#ffebc6',3);
 c.fillStyle=dark[i];c.font='bold 52px Arial';c.textAlign='center';c.fillText(i?'12':'11',1,154);
 for(const [x,y] of [[-40,112],[39,108],[-37,169],[43,163]])oval(c,x,y,2,2,'#93735d');
 line(c,'M-65 253 Q-23 263 35 255','#edb88b',3);
 };});
function cap(a,t,tilt){
 const x=a.x+a.lean*.8*1000*U,y=a.y+800*U;
 g.save();g.translate(x,y);g.transform(1,0,a.lean,1,0,0);g.rotate(-tilt*PI/180);
 if(!a.i){
  const delta=.019*Math.sin(a.phase)*a.eff-.035*a.duck;
  path(g,'M-.177 .131 Q-.270 .185 -.274 .099 Q-.296 .037 -.354 '+(.043+delta)+' Q-.305 -.080 -.244 -.030 Q-.189 .021 -.174 .089Z','#785250',.011);
  path(g,'M-.216 .101 Q-.126 .270 .020 .273 Q.157 .268 .224 .137 Q.084 .146 .013 .190 Q-.059 .143 -.184 .104Z','#714d50',.009);
  path(g,'M-.23 .096 Q-.002 .183 .228 .116 L.220 .153 Q-.012 .219 -.218 .143Z','#e3aa65',.006);
 }else{
  path(g,'M-.211 .118 Q-.163 .254 -.030 .268 Q.112 .297 .18 .221 L.212 .145 Q.090 .156 -.011 .187 Q-.085 .139 -.211 .118Z','#4a4145',.008);
  path(g,'M-.232 .105 Q-.012 .194 .224 .124 L.228 .161 Q-.002 .226 -.225 .150Z','#72bbc0',.006);
 }g.restore();
}
function body(a,t,aa){
 const i=a.i,e=gaze(t,i),f=gaze(t,i,.14);
 const expr=t<7?(i?'smile':'focused'):t<16?'focused':t<19.85?(i?'worried':'focused'):t<21.34?'surprised':t<25?'worried':t<29?'focused':t<35.6?'smile':t<39.75?'grin':t<40.75?'proud':t<42.45?'surprised':(i?'worried':'smug');
 const blink=[2.67,6.40,10.78,15.85,18.04,20.23,22.94,25.41,30.2,35.2,38.08,40.22,42.26,44.64].some(v=>Math.abs(t-v-.12*i)<.069)||P(t,41.13+.10*i,41.28+.1*i,41.72+.1*i,41.92+.1*i)>.32;
 const tilt=-3*a.eff+5*P(t,16.03,16.54,18.36,19.28)*(i?-1:1)+(i?8:-10)*a.duck;
 const v=voice[i][Math.min(1349,Math.round(t*30))];
 runners[i].draw({feet:a.feet,articulatedFeet:true,bendDirection:1,armL:aa[0].angles,armR:aa[1].angles,expr,blink:blink?1:0,look:f[0]*.94,lookY:f[1]*.65,gazeX:e[0],gazeY:e[1],trackingLook:1,readableGaze:true,tilt,mouth:v[0],viseme:v[1],shade:i?'#dce2e2':'#ecded9'});
 g.save();g.translate(a.x,a.y);g.scale(U,-U);g.transform(1,0,-a.lean,1,0,0);g.drawImage(runners[i].c,-384,-1160,768,1184);g.restore();cap(a,t,tilt);
}
function hand(p,s,spread,skin){
 g.save();g.translate(...p);g.scale(s,1);
 const reach=.070*spread;
 path(g,'M-.043 -.021 Q-.059 .010 -.028 .020 L-.004 .031 Q.012 .044 '+(.032+.022*spread)+' '+(.034+.034*spread)+' Q'+(.042+.024*spread)+' '+(.021+.042*spread)+' .016 .015 L'+(.034+reach)+' '+(.014+.027*spread)+' Q'+(.045+reach)+' '+(.006+.025*spread)+' '+(.033+reach)+' .002 L.015 -.005 L'+(.030+reach*.86)+' '+(-.009-.006*spread)+' Q'+(.045+reach*.81)+' '+(-.019-.014*spread)+' '+(.025+reach*.79)+' '+(-.023-.018*spread)+' L.009 -.023 Q-.013 -.043 -.043 -.021Z',skin,.005,ink);
 line(g,'M-.026 -.015 q.018 .003 .024 .015','#bc9181',.0026);
 g.restore();
}
const openOutline=[[-.048,-.019],[-.052,.006],[-.028,.020],[-.008,.026],[.041,.078],[.057,.075],[.055,.062],[.023,.024],[.100,.052],[.111,.046],[.105,.036],[.028,.007],[.101,.000],[.105,-.012],[.092,-.016],[.025,-.012],[.073,-.039],[.071,-.050],[.054,-.046],[.009,-.026],[-.016,-.036],[-.033,-.028]];
const shutOutline=[[-.048,-.019],[-.052,.006],[-.028,.026],[-.014,.032],[.014,.039],[.027,.035],[.032,.025],[.023,.019],[.034,.024],[.041,.017],[.040,.009],[.031,.006],[.039,.007],[.043,-.004],[.039,-.011],[.028,-.014],[.036,-.015],[.034,-.026],[.023,-.029],[.008,-.030],[-.016,-.036],[-.033,-.028]];
function gripHand(p,s,skin,wrap=1){
 g.save();g.translate(...p);g.scale(s,1);
 const pts=openOutline.map((u,j)=>u.map((v,i)=>mix(v,shutOutline[j][i],wrap)));
 const middle=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 let d='M'+middle(pts.at(-1),pts[0]);
 pts.forEach((v,j)=>{d+=' Q'+v+' '+middle(v,pts[(j+1)%pts.length]);});
 path(g,d+'Z',skin,.005,ink);
 if(wrap>.001){
  g.globalAlpha=wrap;
  for(const [y,dx] of [[.015,.029],[.000,.034],[-.014,.028]])line(g,'M-.001 '+y+' q.013 .006 '+dx+' -.002','#a57568',.0028);
  path(g,'M-.043 .003 Q-.034 .023 -.019 .028 L.001 .034 Q.010 .034 .010 .025 Q.009 .016 -.003 .014 L-.017 .012 L-.028 .000Z',skin,.0036,ink);
 }
 g.restore();
}
function poses(t){const a=[actor(t,0),actor(t,1)],h=handle(t,...a),aa=a.map(p=>arms(t,p,h));return {a,h,aa};}
function press(c,t,p,h){
 const w=P(t,18.97,19.60,19.82,20.07)+P(t,40.08,40.61,40.75,40.96);
 if(w<.001)return;
 const btn=button(h),start=[p[0]+.018,p[1]+.017];
 const tip=[mix(start[0]-.011,btn[0],w),mix(start[1]+.018,btn[1],w)];
 line(c,'M'+start+' Q'+[start[0]+.019,start[1]+.011]+' '+tip,ink,.020);line(c,'M'+start+' Q'+[start[0]+.019,start[1]+.011]+' '+tip,'#f2caa7',.012);
}
const still=poses(40.70).h;
window.drawFrame=n=>{
 const t=n/30,{a,h,aa}=poses(t),cam=camera(t,...a,h),[cx,cy,height]=cam,k=1920/height;
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#bcc6b3';g.fillRect(0,0,1080,1920);
 g.save();g.translate(540,960);g.scale(k,-k);g.translate(-cx,-cy);
 stage(g,cx,cy,height,finishX,t);
 for(const r of a){const air=Math.min(...r.gait.map(f=>f.lift));oval(g,r.x+.01,r.depth+.002,.179-air*.48,.023,'#503b4442');}
 a.forEach((r,i)=>body(r,t,aa[i]));
 canopy(g,t,h);
 for(const r of a){
  const i=r.i;
  aa[i].forEach((joint,j)=>{
   const inner=i?j===0:j===1;
   const open=i&&inner?P(t,4,4.6,15.04,15.58):0;
   const side=inner?(i?-1:1):(j?1:-1),skin=i?'#f2caa7':'#f8d8bb';
   const wrap=inner?(i?E(t,15.16,15.49):1):0;
   if(inner&&(!i||t>=13.30))gripHand(joint.point,side,skin,wrap);
   else hand(joint.point,side,open,skin);
   if(inner&&i)press(g,t,joint.point,h);
  });
 }
 weather(g,t,h,cam,still,a);g.restore();
 return canvas.toDataURL('image/jpeg',.93).split(',')[1];
};
const norm=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
window.sceneMetrics=t=>{
 const {a,h,aa}=poses(t),prev=poses(t-1/30);
 let drift=0;
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){
  const cur=a[i],old=prev.a[i];if(!cur.gait[j].planted||!old.gait[j].planted)continue;
  const foot=p=>[p.x+p.feet[j][0]*U+p.lean*(-p.feet[j][1]*U),p.y-p.feet[j][1]*U];
  drift=Math.max(drift,norm(foot(cur),foot(old)));
 }
 return {freeHandClear:norm(aa[0][0].point,aa[0][1].point),holder:norm(aa[0][1].point,grip(h,0)),jointGrip:Math.max(norm(aa[0][1].point,grip(h,0)),norm(aa[1][0].point,grip(h,1))),soleDrift:drift};
};
window.ready=true;
