const image=await createImageBitmap(await (await fetch('./assets/backdrop.png')).blob());
export function path(c,d,col,weight=0,edge='#403744'){
 const ink=new Path2D(d);c.fillStyle=col;c.fill(ink);if(weight){c.strokeStyle=edge;c.lineWidth=weight;c.lineJoin='round';c.stroke(ink);}
}
export function line(c,d,col,w){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke(new Path2D(d));}
const rect=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
export function oval(c,x,y,rx,ry,col,stroke=0,edge='#403744'){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=edge;c.lineWidth=stroke;c.stroke();}}
function hills(c,cx){
 const far=cx*.951-.0,width=10.5,low=.39,height=4.20;
 for(let i=-1;i<=1;i++){c.save();c.translate(far+width*(i-.43),low+height);c.scale(1,-1);if(i%2){c.translate(width,0);c.scale(-1,1);}c.drawImage(image,0,0,width,height);c.restore();}
}
function bench(c,x,y){
 for(let j=0;j<2;j++){const q=x+j*.82;line(c,'M'+q+' '+y+' l.035 .16 l-.012 .19','#5c6465',.024);}
 for(let j=0;j<3;j++){rect(c,x-.1,y+.19+j*.063,1.02,.044,j===0?'#a48060':'#af8f70');line(c,'M'+(x-.1)+' '+(y+.19+j*.063)+'h1.02','#785c50',.009);}
}
export function stage(c,cx,cy,height,finish,t){
 const half=height*.28125,lo=cx-half,hi=cx+half;
 hills(c,cx);
 rect(c,lo-1,.36,2*half+2,.11,'#91a17e');rect(c,lo-1,.385,2*half+2,.033,'#7d8b6e');
 const mid=cx*.55;
 for(let j=Math.floor((lo-mid)/1.82)-1;j<=Math.ceil((hi-mid)/1.82);j++){
   const x=mid+j*1.82;
   rect(c,x,.40,.032,.33,'#747863');rect(c,x+.005,.4,.008,.33,'#afb198');
   if((j+48)%3===0)bench(c,x+.08,.45);
 }
 for(const y of [.49,.66])line(c,'M'+(lo-.1)+' '+y+'h'+(2*half+.2),'#909383',.015);
 // Pennants are hung behind the running surface; poles never interrupt a runner's silhouette.
 const rail=cx*.63;
 for(let j=Math.floor((lo-rail)/2.8)-1;j<=Math.ceil((hi-rail)/2.8);j++){
  const x=rail+j*2.8;
  line(c,'M'+x+' .42 v.84','#746651',.022);
  line(c,'M'+x+' 1.23 q1.4 -.24 2.8 0','#777968',.010);
  for(let k=0;k<8;k++){
    const u=(k+.28)/8,y=1.23-.48*u*(1-u),x0=x+2.8*u,wind=.014*Math.sin(t*2+j*.8+k);
    path(c,'M'+x0+' '+y+' l.14 -.016 l'+(-.077+wind)+' -.145Z',['#d57c65','#ddb76d','#69a49a','#bd857f'][(k+j+84)%4],.006,'#79766b');
  }
 }
 const ground=c.createLinearGradient(0,.38,0,-1.2);ground.addColorStop(0,'#c0856c');ground.addColorStop(.34,'#ba7861');ground.addColorStop(1,'#945c51');
 rect(c,lo-1,-2.5,2*half+2,2.89,ground);
 for(const y of [.30,.145,-.12,-.54,-1.18]){line(c,'M'+(lo-1)+' '+y+'h'+(2*half+2),'#daae92',.013);line(c,'M'+(lo-1)+' '+(y+.006)+'h'+(2*half+2),'#f1d2a9',.004);}
 for(let j=Math.floor(lo*3)-2;j<=Math.ceil(hi*3)+2;j++){
  const px=j/3;
  for(let k=1;k<9;k++){
    const r=Math.sin(j*12.789+k*18.325)*38797, s=Math.cos(j*9.38+k*14.93)*27981;
    const fx=px+(r-Math.floor(r))*.30,fy=.33-(s-Math.floor(s))*1.55;
    line(c,'M'+fx+' '+fy+' l.022 .002','#a9736160',.005);
  }
 }
 // A stripe crosses the track obliquely. Its flags sit beyond the far lane.
 path(c,'M'+(finish+.34)+' .39 l.11 0 l-.84 -1.6 l-.13 0Z','#f9e8c6');
 for(const [z,y,h] of [[finish+.38,.39,.85],[17.4,.38,.60]]){
   rect(c,z-.014,y,.027,h,'#67534e');const top=y+h;
   if(z>40){
    for(let row=0;row<3;row++)for(let k=0;k<5;k++){
      const x=z+k*.041,fy=top-row*.039+.014*Math.sin(t*2+k*.7);
      path(c,'M'+x+' '+fy+' l.042 .006 v-.041 l-.042 -.006Z',(k+row)%2?'#33404b':'#f7e4c1');
    }
   }else path(c,'M'+z+' '+top+' l.21 -.050 l-.21 -.105Z','#e7ad51',.005);
 }
}
