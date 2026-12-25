'use strict'
const get=id=>document.getElementById(id),screenEl=get('scene'),g=screenEl.getContext('2d',{alpha:false}),stage=get('stage'),hit=get('hit'),muter=get('mute')
const {PI,sin,cos,exp,min,max,sqrt,pow,abs,hypot,atan2,floor}=Math,tau=2*PI
const sat=t=>min(1,max(0,t)),lin=(a,b,t)=>sat((t-a)/(b-a)),s=(a,b,t)=>{const f=lin(a,b,t);return f*f*(3-2*f)},q=(a,b,t)=>{const f=lin(a,b,t);return f*f*f*(10+f*(6*f-15))},gauss=(u,v,r)=>exp(-(((u-v)/r)**2)),mix=(a,b,f)=>a+(b-a)*f,frac=x=>x-floor(x)
const W=540,H=960,imgs={},stops=[3.15,8.27,14.3,17.65,25.10,32.12],labels=['轻触火漆，拆开来信','轻触金种子，种下心愿','点亮树顶的星','按住月亮，许个愿','轻触星光，打开贺卡']
let clock=0,t=0,cue=0,paused=false,age=0,charge=0,holding=false,px=0,py=0,tx=0,ty=0,press=0,now=0,aim=[270,460],preview=false,frame=0,saving=false,scale=1,carry=0
let seed=1743;function random(){seed=seed*16807%2147483647;return seed/2147483647}
const rnd=Array.from({length:260},()=>Array.from({length:6},random))
const sprite=(color,sharp)=>{let c=document.createElement('canvas');c.width=c.height=96;let a=c.getContext('2d'),r=a.createRadialGradient(48,48,0,48,48,48);for(let [f,l] of [[0,1],[.17,sharp?.9:.54],[.45,sharp?.74:.22],[.77,.05],[1,0]])r.addColorStop(f,'rgba('+color+','+l+')');a.fillStyle=r;a.fillRect(0,0,96,96);return c}
const honey=sprite('255,164,64'),milk=sprite('255,241,201'),ice=sprite('223,232,255',true),ink=sprite('28,9,18'),rose=sprite('255,166,164')
function local(x,y,r,z,fn,zy=z){g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(z,zy);fn();g.restore()}
function alpha(v,fn){if(v<=0)return;g.save();g.globalAlpha*=min(1,v);fn();g.restore()}
function place(n,x,y,w,h){let i=imgs[n]||n;g.drawImage(i,x,y,w||i.width,h||i.height)}
function object(n,x,y,z,ax,ay,r=0){local(x,y,r,z,()=>place(n,-ax,-ay))}
function light(x,y,r,f=.8,color=honey,stretch=1){
 if(f<=0||r<.25||x< -r||x>540+r||y< -r*stretch||y>960+r*stretch)return
 let a=g.globalAlpha;g.globalAlpha=a*sat(f);g.drawImage(color,x-r,y-r*stretch,2*r,2*r*stretch);g.globalAlpha=a
}
function gem(x,y,r,p=1,rot=0){
 if(p<.005||r<=.01||x< -r*2||x>540+r*2||y< -r*2||y>960+r*2)return
 light(x,y,r*2.2,p*.68)
 alpha(p,()=>local(x,y,rot,r,()=>{g.fillStyle='#fff9da';for(let i=0;i<2;i++){g.beginPath();g.moveTo(0,-1)
 for(let k=0;k<4;k++){g.quadraticCurveTo(.043,-.043,1,0);g.rotate(PI/2)}
 g.fill();g.scale(.51,.51);g.rotate(PI/4)}}));light(x,y,r*.45,p,milk)
}
function shine(x,y,r,f){if(f<=.01)return;g.save();g.globalCompositeOperation='lighter';light(x,y,r*2,.53*f);light(x,y,r,1*f,milk);light(x,y,r*2.8,.55*f,milk,.06);gem(x,y,r*.55,f,.08*clock);g.restore()}
function goldtrail(fn,d,opacity=1,width=1,count=110){
 if(opacity<.008)return
 g.save();g.globalCompositeOperation='lighter'
 for(let i=0;i<count;i++){
 let [u,b,v,z,k]=rnd[i],j=d-u,[x,y]=fn(j),fl=(.55+.45*sin(k*63+clock*6))*(1-u)*opacity
 x+=(b-.5)*width*(8+35*u);y+=(v-.47)*width*(11+47*u)
 if(i%16==0)gem(x,y,(3+7*z)*width,fl*1.45,k+clock*.4)
 else light(x,y,1.6+4*z*width,fl*1.65,i%4?milk:honey)
 }
 g.restore()
}
function flakes(k=1,wind=0,drop=0){
 for(let i=0;i<123;i++){
 let [x,y,z,v,j]=rnd[i],r=1/(.29+z*2.56),f=frac(y+(.041+v*.015)*clock*r-drop*r),fx=frac(x+.023*r*sin(.6*clock+v*27)+wind*r)
 let rad=(1.9+v)*r,op=k*(.47+.22*sin(v*28+clock*2))
 if(z<.048){rad*=2.6;op*=.48}
 light(-55+fx*650,-55+1080*f,rad,op,ice,1+min(3,drop*2))
 }
}
function layer(n,amount,x=0,y=0){let a=imgs[n],r=max(540/a.width,960/a.height)*amount
 object(n,270+x,480+y,r,a.width/2,a.height/2)}
function silk(x,y,len,a){
 let prev;g.save()
 for(let i=0;i<=97;i++){
 const u=i/97,f=10*u-2.94*clock,xx=x+len*(.47*sin(f)*u-.31*u),yy=y+u*len*(1+.09*cos(f)),w=(.011+.034*u)*len*(.26+.74*abs(cos(f)))
 let edge=[xx-w,yy+.45*w,xx+w,yy-.45*w]
 if(prev){let h=Math.round(41+19*sin(f+.27)+8*sin(f*2))
 g.fillStyle='hsl(350,53%,'+h+'%)';g.beginPath();g.moveTo(...prev.slice(0,2));g.lineTo(...prev.slice(2));g.lineTo(edge[2],edge[3]+1);g.lineTo(edge[0],edge[1]+1);g.fill()
 g.strokeStyle='rgba(255,207,171,.83)';g.lineWidth=max(.45,w*.12);g.beginPath();g.moveTo(...prev.slice(0,2));g.lineTo(...edge.slice(0,2));g.stroke()}
 prev=edge
 }
 g.restore()
}
function world(x,y,z,offx=0){g.translate(x,y);g.scale(z,z);g.translate(-270+offx,-480)}
function flap(a){
 if(a<.001){place('lid',0,0);return}
 let b=imgs.lid
 const proj=y=>{let d=y-95,f=1/(1-d*sin(a)/800);return [285*(1-f),95+cos(a)*d*f,577*f]}
 if(abs(cos(a))>.006)for(let y=18;y<355;y+=4){
 let [x,dy,w]=proj(y),h=proj(y+4)[1]-dy
 g.save();g.translate(x,dy);if(h<0)g.scale(1,-1)
 g.drawImage(b,0,y,577,4,0,0,w,abs(h)+.66);g.restore()}
}
function mail(){
 let approach=q(.22,3.10,t),f=q(3.15,4.32,t),push=q(3.97,5.84,t)
 layer('sky',1.1+.14*approach,10*px+10*sin(clock*.23),20*py+17*sin(clock*.25))
 let x=270+128*sin(t*2.5-2.1)*sin(PI*approach)+px*15*(1-push), y=456+7*sin(clock*1.52)+39*(1-approach)-117*sin(PI*approach)+13*py
 let z=(.09+.675*approach)*(1-.032*press)*(1+.004*cos(clock*2)),r=(-.115+sin(3.61*t)*.41*(1-approach)+sin(clock*.87)*.023+px*.035)*(1-f)
 let rise=q(3.6,5.72,t)
 y=mix(y,480,rise)
 z*=1+8.8*push
 let pivot=296-110*rise
 aim=[x-48*z,y-6*z]
 if(t<4.5){
 alpha(s(.2,1.4,t)*s(4.49,3.72,t),()=>silk(x-230*z,y+49*z,368*z))
 goldtrail(k=>{let tt=max(0,t+(k-1)*.9),u=q(.22,3.1,tt);return [270+128*sin(tt*2.5-2.1)*sin(PI*u),456+39*(1-u)-117*sin(PI*u)]},1,s(.4,1,t)*s(3.1,2.25,t))
 }
 local(x,y,r,z,()=>{
 g.translate(-289,-pivot)
 if(t<=3.17){object('env',285,95,1,262,116,.261);gem(238,278,19+sin(clock*2)*4,.53*s(.83,2,t),.11);return}
 g.save();g.beginPath();g.moveTo(25,95);g.lineTo(548,95);g.lineTo(508,424);g.lineTo(0,423);g.closePath();g.clip()
 g.fillStyle='#f1d3a9';g.fillRect(0,60,577,430)
 if(t>3.16){g.translate(289,pivot);g.scale(1/z,1/z);g.translate(-x,-y);alpha(s(3.24,3.73,t),()=>village())}
 g.restore()
 place('paper',0,0)
 flap(2.86*f)
 alpha(s(3.54,3.17,t),()=>object('env',285,95,1,262,116,.261))
 if(t<3.92)gem(238,278,21+sin(clock*2)*5,.67*s(.87,2,t)*s(3.8,3.25,t),.11)
 })
 let fg=q(0,1.97,t)
 object('cloud',270+26*px,343+fg*967,1.64+fg*.48,274,470)
 shine(x-39,y-12,112,gauss(t,3.52,.21)*.74)
}
function village(){
 let p=lin(3.2,8.1,t),k=q(4.64,7.72,t)
 layer('village',1.04+.3*p,-80*p,80*p)
 let path=a=>{let u=lin(4.14,7.86,a),v=q(4.14,7.86,a)
 return [-109+404*v+285*q(6.58,7.75,a),527-208*u+39*sin(6*u)+6*sin(9*a),.10+.45*pow(v,1.35)+.95*q(6.73,7.94,a)]}
 const [x,y,z]=path(t)
 goldtrail(b=>{let [X,Y,Z]=path(t-(1-b)*1.04);return [X-447*Z-157*(1-b),Y+214*Z+20*sin(clock*5+b*7)*(1-b)]},1,.94,1.12,185)
 local(x,y,-.29+.04*cos(t*4.2),z,()=>{
 let beat=clock*1.66
 for(let i=1;i>=0;i--){
 let phase=frac(beat+i*.34),br=308+i*340,dy=28*sin(phase*tau)-32*i
 let a=floor(phase*4),pin=[[350,185],[220,181],[211,189],[258,189]][a]
 g.lineWidth=3;g.strokeStyle='#f5ca86';g.beginPath();g.moveTo(350,-10)
 g.quadraticCurveTo(455+br*.44,119+25*cos(phase*tau),370+br,dy);g.stroke()
 object('d'+a,br+263,dy,.78-i*.075,...pin,.06*sin(phase*tau))
 }
 object('coach',0,0,1,509,263,.035*sin(beat*4))
 })
 let slide=q(5.35,7.96,t)
 object('cloud',390-260*slide,1054+154*slide,1.8,274,470)
}
function pass(time,duration,axis=0){
 let p=lin(time-duration,time+duration,t)
 if(p<=0||p>=1)return
 const angle=axis===0?-1.36:axis===1?.05:-1.65
 const shift=2050*(q(0,1,p)*2-1)*(axis===1?-1:1)
 local(270,480,angle,1,()=>{
 object('fog',-240,shift-130,3.94,274,600)
 object('fog',221,shift+120,3.82,274,600)
 object('fog',91,shift-50,2.65,274,620)
 })
}
function santa(){
 let into=q(6.92,8.28,t),toss=q(8.32,9.39,t),leave=q(9.31,10.76,t)
 let z=1.31-.233*into+.056*toss
 let baseX=270-72*(1-into)+7*px,baseY=480+145*(1-into)+7*py+3*cos(clock*1.18)-1150*leave
 local(baseX,baseY,.008*sin(clock*1.42),z,()=>{
 g.translate(-274,-470);place('sleep',0,0)
 let blink=1-gauss(frac(clock/3.46),.54,.019)
 let wink=1-gauss(t,8.82,.144)
 alpha(blink*wink,()=>place('eye1',0,0));alpha(blink,()=>place('eye2',0,0))
 gem(323,269,13,.89*gauss(frac(clock*.39),.36,.079),.26)
 let wave=8*sin(clock*1.97),push=gauss(t,8.69,.19)
 let angle=-.20*(1-into)+wave*.001-.133*push+.179*toss
 object('arm',-20,630+195*(1-into)+wave-44*push+138*toss,1.057+.02*sin(clock*1.96),0,589,angle)
 })
}
function garden(){
 let tall=q(11.19,14.19,t),zoom=q(14.31,16.85,t)
 let arrival=q(9.52,10.80,t)
 let gy=480+(1-arrival)*1110+88*tall-77*zoom
 let root=gy+231-48*tall
 let x=270+px*6
 if(arrival<1)layer('drop',1.52,0,-140)
 if(t<10.98){
 let yy=mix(1090,0,q(9.84,10.82,t))
 let scene=imgs.garden
 g.save()
 let off=gy-480-22+(1-arrival)*120
 let z=1.21*960/941,y0=480+off-470.5*z
 let x0=265+px*9-scene.width*z/2
 g.beginPath();g.rect(0,y0+132,540,1160);g.clip()
 place('garden',x0,y0,scene.width*z,941*z);g.restore()
 for(let i=0;i<132;i+=3){
 alpha(s(0,131,i),()=>g.drawImage(scene,0,i/z,scene.width,3/z,x0,y0+i,scene.width*z,3.4))
 }
 }else layer('garden',1.21+.025*tall,-5+px*9,gy-480-22)
 if(t<10.82){return}
 let split=q(10.94,11.53,t),ck=1-.74*tall
 local(x,root,0,ck,()=>{
 light(13,36,236,.7,ink,.26)
 alpha(s(10.91,11.27,t),()=>{
 object('cap',-86,23,1,208,699,1.25*(1-split)-.12*gauss(t,11.55,.12))
 object('bowl',0,0,1,300,675,.54*(1-split))
 light(0,-12,152,.76)
 })
 })
 const burst=t-10.8
 if(burst>0&&burst<1.7)for(let i=0;i<157;i++){
 let [a,b,c,d]=rnd[i],k=burst-a*.12
 if(k<0)continue
 let y=31-(174+357*b)*k+458*k*k
 light(x+(c-.5)*(99+738*k),y+root,2+6*d,s(50,2,y),i%3?ice:milk)}
 if(t>=11.11)grow(x,root,tall)
}
function seedFall(){
 let up=q(6.96,8.21,t),rise=q(8.27,9.56,t),v=lin(9.37,10.84,t)
 const pos=a=>{
 let u=lin(9.37,10.84,a),r=q(8.27,9.56,a)
 let y=550+13*sin(clock*1.96)*(1-r)-224*r+302*u*u+117*(1-up)-21*gauss(a,10.965,.066)
 let x=335+px*10*(1-r)-67*r-120*sin(r*PI)-50*sin(u*PI)
 return [x,y]}
 let [x,y]=pos(t)
 aim=[x,y]
 const m=q(10.97,11.36,t)
 let z=.93+.29*rise+.44*gauss(t,10.13,.34)-.24*v
 goldtrail(k=>{let [a,b]=pos(t-(1-k)*.82);return [a+(1-k)*41*cos(t*10+k*10),b-205*(1-k)*v]},1,.81*rise*(1-m),1.1,149)
 alpha((1-m)*s(7.38,7.91,t),()=>{
 light(x,y,149,.7)
 object('nut',x,y,z*(1-.073*press),77,141,.11*sin(clock*2)-.91*rise+1.48*q(9.61,10.89,t))
 gem(x,y,27+4*sin(clock*3),.74,.16*clock)
 })
 shine(x,y,134,.86*gauss(t,11.16,.185))
}
const fires=[[493,160],[547,226],[450,279],[590,347],[442,418],[591,468],[694,512],[405,607],[568,646],[351,641],[321,669],[807,744],[303,856],[261,881],[550,886],[503,910],[421,989],[369,1010],[771,983],[171,1063],[894,1088],[681,1185],[730,1203],[598,1225],[848,1227],[541,1256]]
function grow(x,root,tall){
 let z=.038+.357*tall,zoom=q(14.30,16.68,t)
 let h=1510*z,starY=root-h-34
 let starX=x+4
 let micro=1+.002*sin(clock*2.31)
 let tx=532,ty=655
 let moveX=tx*z+x-512*z,moveY=ty*z+root-h
 function center(){
 g.translate(mix(moveX,270,zoom),mix(moveY,530,zoom))
 g.scale(1+6.7*zoom,1+6.7*zoom)
 g.translate(-moveX,-moveY)}
 g.save();center()
 if(t<16.74){
 let begin=lin(11.14,11.46,t)
 alpha(begin,()=>{
 local(x,root,.022*(1-tall)*sin(t*8),z*micro,()=>{
 g.scale(1024/imgs.pine.width,1536/imgs.pine.height);place('pine',-512*imgs.pine.width/1024,-1510*imgs.pine.height/1536)
 })
 const spiral=k=>{let f=lin(11.27,14.05,t-(1-k)*1.32),a=f*22-1,r=(1-f)*178+18;return [x+cos(a)*r*begin,root-(h+31)*f+22*sin(a)]}
 goldtrail(spiral,1,1.2*s(14.72,14.08,t),1,179)
 gem(...spiral(1),16,s(14.34,14.17,t))
 fires.forEach(([a,b],j)=>{
 let xx=x+(a-512)*z,yy=root+(b-1510)*z,p=s(.47,.95,tall+b/3920),tw=.5+.26*sin(clock*7+j*19)+.17*sin(clock*13+j*3)
 light(xx,yy,19+tw*18,p*tw)
 light(xx+sin(tw*8)*1.2,yy-1,3+p*1.3,p,milk,1.63+.59*tw)
 })
 })
 }
 let f=s(13.19,14.26,t)
 aim=[starX,starY]
 gem(starX,starY,(39+11*f+5*sin(clock*2))*(1-.12*press),f,0)
 shine(starX,starY,172,gauss(t,14.63,.27))
 g.restore()

 if(t>14.31){
  const focus=q(14.97,16.49,t)
  alpha(focus,()=>layer('fir',1.22-.18*zoom,8*px,9*py))
 }
 if(t>=13.18&&t<16.68)pendantIn()
}
const cast=[
 ['deer','财富','金角驯鹿','金钥匙','轻触钥匙，推开金门',374,760,'#ffdf91'],
 ['swan','爱情','玫瑰天鹅','玫瑰','轻触玫瑰，让它盛开',287,640,'#ffafc3'],
 ['hare','健康','冰晶雪兔','怀表','轻触表冠，唤醒春天',383,595,'#afe6c6'],
 ['bear','家庭','琥珀小熊','珍珠','轻触珍珠，点亮小屋',365,635,'#ffe5ad'],
 ['fox','好运','极光雪狐','星星','轻触星盘，转动好运',409,795,'#d9afff'],
 ['owl','学业','星辰雪鸮','书本','轻触书签，翻开新一页',387,757,'#95eee9'],
 ['unicorn','梦想','月光独角兽','月亮','轻触星光，打开贺卡',329,377,'#ffe3ab'],
 ['phoenix','事业','星焰凤凰','羽毛','轻触羽毛，写下祝福',380,723,'#ffb38e']
]
const order=[6,0,7,1,2,3,4,5],gift=new URLSearchParams(location.search).get('gift')
const fixed=cast.findIndex(r=>r[0]===gift)
let choice=fixed<0?6:fixed,drag=null,swipe=0,swing=0,going=false,failed=false,requests=new Map()
const pinned=fixed>=0,selecting=()=>paused&&cue===3&&!pinned&&!going
const choiceName=()=>cast[choice][1]+' · '+cast[choice][2]
const selectors=get('choose')
function setChoice(i){
 choice=i
 let [slug,wish,guardian,pendant,text]=cast[i]
 document.title=(pinned?guardian:'星光来信')+' · 给你的圣诞贺卡'
 screenEl.setAttribute('aria-label',guardian+'的圣诞来信')
 labels[3]='按住'+pendant+'，许个愿'
 labels[4]=text
 get('still').alt=guardian+' · Merry Christmas, with love.🎄'
 get('saveFile').download=guardian+'·圣诞快乐.png'
 get('identity').textContent=choiceName()
 get('instruction').textContent=pinned?'送给你的守护神':'左右滑动，挑选守护神'
 get('count').textContent=pinned?'':(order.indexOf(i)+1)+' / 8'
 if(cue===3)hit.setAttribute('aria-label',labels[3])
}
function file(n){
 if(imgs[n])return Promise.resolve()
 if(!requests.has(n))requests.set(n,paintPart(n).catch(e=>{requests.delete(n);throw e}))
 return requests.get(n)
}
function assets(i){
 if(i===6)return ['cover','letter','words','moon',...Array.from({length:9},(_,j)=>'h'+j)]
 return ['act','card','ink','gem'].map(n=>'wishes/'+n+i)
 .concat(Array.from({length:[0,3,4,3,4,4,0,4][i]},(_,j)=>'wishes/s'+i+'-'+j))
 .concat([0,1,7].includes(i)?['wishes/token'+i]:[])
}
function warm(i){
 return Promise.all(assets(i).map(file))
}
function chooseStep(d){
 if(!selecting()||!d)return
 holding=false;charge=0;failed=false;sparkFrom=null
 const i=order[(order.indexOf(choice)+8+d)%8]
 setChoice(i)
 swipe=d*255;swing=d*.16
 warm(choice).catch(()=>{})
}
function unlock(){
 if(going)return
 const i=choice
 if(assets(i).every(n=>imgs[n])){forward();return}
 going=true;holding=false;failed=false;selectors.classList.add('busy')
 warm(i).then(()=>{going=false;selectors.classList.remove('busy');forward()},()=>{going=false;failed=true;charge=0;selectors.classList.remove('busy')})
}
function revealSelection(b){
 selectors.hidden=!b
 get('other').hidden=pinned
 if(b){
  get('prev').hidden=get('next').hidden=pinned
  selectors.classList.toggle('fixed',pinned)
  get('count').hidden=pinned
  warm(choice).catch(()=>{})
 }
}
function wardrobeTick(dt){
 swipe*=exp(-dt*10)
 swing*=exp(-dt*4.7)
 if(abs(swipe)<.2)swipe=0
}
get('prev').onclick=()=>chooseStep(-1)
get('next').onclick=()=>chooseStep(1)
get('other').onclick=()=>{
 if(pinned)return
 silence();get('done').classList.remove('show');cue=3;t=stops[3];tx=ty=px=py=0
 waitHere();chooseStep(1)
}
function startTouch(e){
 if(!e.isPrimary||e.button!==0||going)return
 if(!selecting()){begin(e);return}
 drag={x:e.clientX,y:e.clientY,d:0}
 try{hit.setPointerCapture(e.pointerId)}catch{}
 begin(e)
}
function moveTouch(e){
 if(!drag||!selecting())return
 const delta=e.clientX-drag.x
 if(abs(delta)>10&&abs(delta)>abs(e.clientY-drag.y)*.74)drag.slide=true
 if(!drag.slide)return
 sparkFrom=null;holding=false;charge=0;drag.d=delta;swipe=delta*225/hit.clientWidth
}
function stopTouch(e,cancel=false){
 const d=drag;drag=null
 if(d&&d.slide&&selecting()){
 if(!cancel&&abs(d.d)>min(37,hit.clientWidth*.09))chooseStep(d.d>0?-1:1)
 tx=ty=0;return
 }
 finish(cancel)
}
setChoice(choice)
window.addEventListener('keydown',e=>{
 if(!selecting())return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();chooseStep(e.key==='ArrowLeft'?-1:1)}
})

function art(kind,i=choice){return 'wishes/'+kind+i}
function playPose(j,x,y,z,ox,oy,angle=0,reflect=false){
 let image=imgs[art('s')+'-'+j]
 local(x,y,angle,z,()=>place(image,-ox,-oy),reflect?-z:z)
}
function shimmer(x,y,tint,p=1){
 g.save();g.globalCompositeOperation='lighter';light(x,y,86,p*.37,tint);gem(x,y,22+5*sin(clock*3.4),p*.95,clock*.09);g.restore()
}
function pearl(x,y,r,f){
 alpha(f,()=>local(x,y,0,r,()=>{
 const b=g.createRadialGradient(-.38,-.46,.01,0,0,1)
 ;['#fffef8','#ffebd1','#eebdbe','#b9b5e7','#ffffd7'].forEach((v,j)=>b.addColorStop(j/4,v))
 g.fillStyle=b;g.beginPath();g.arc(0,0,1,0,tau);g.fill()
 }));light(x,y,r*2.46,.26*f,milk)
}
function botanical(x,y,z,r,c){
 local(x,y,r,z,()=>{
 for(let j=0;j<6;j++){
 g.rotate(PI/3);g.beginPath();g.ellipse(0,-9,5,10,0,0,tau)
 const b=g.createLinearGradient(0,0,0,-19);b.addColorStop(0,'#ebcb7f');b.addColorStop(.4,c);b.addColorStop(1,'#fff6ef')
 g.fillStyle=b;g.fill()}
 light(0,0,7,1,honey)
 })
}
function rosePetals(f){
 for(let j=0;j<31;j++){
 let [x,y,u,z,p]=rnd[j],v=frac(y+clock*(.10+.14*z))
 let X=620*x-40+54*sin(7*v+u*5),Y=v*1100-70
 local(X,Y,u+clock*(z-.5)*3,.32+z*.63,()=>{
 const a=g.createLinearGradient(-11,0,17,0);a.addColorStop(0,'#ffa0ad');a.addColorStop(.6,'#e68492');a.addColorStop(1,'#ffe3ca')
 g.beginPath();g.moveTo(-14,4);g.bezierCurveTo(-9,-13,11,-12,11,-5);g.quadraticCurveTo(20,-2,8,7);g.quadraticCurveTo(-4,14,-14,4)
 g.fillStyle=a;alpha(f*(.53+p*.42),()=>g.fill())},(.3+.63*abs(cos(clock*3+p*18)))*(.27+z))
 }
}
function aurora(f){
 g.save();g.globalCompositeOperation='screen'
 for(let k=0;k<2;k++)for(let j=0;j<29;j++){
 let a=j/29;g.beginPath()
 for(let i=-1;i<44;i++){
 let x=i*14,y=146+sin(x*.009+clock*1.74+k)*47+32*cos(x*.023+clock*1.2)+k*93
 g.lineTo(x,y-a*(113+54*cos(x*.022+clock*1.4)))}
 g.strokeStyle=k?'#e888ff':'#4fffe0';g.lineWidth=3+j*.3;g.globalAlpha=.098*(1-a)*f;g.stroke()
 }
 g.restore()
}
function starsky(f){
 for(let i=0;i<44;i++){
 let [x,y,a,b]=rnd[i]
 gem(600*x-35,660*y,3+6*b,.66*f*(.5+.5*sin(clock*3+a*39)),clock*.12)}
}
function ripple(x,y,r,level){
 for(let j=0;j<4;j++){
 let k=frac(level*.54+j*.25)
 alpha(.68*(1-k),()=>{g.strokeStyle='#ffe3ba';g.lineWidth=2-k
 g.beginPath();g.ellipse(x,y,3+k*r,1+k*r*.20,0,0,tau);g.stroke()})}
}
function swanRun(f){
 layer('garden',1.10,12-32*f,20)
 let h=609
 g.save();g.beginPath();g.rect(0,h,540,380);g.clip()
 local(270,h,0,1,()=>{object('garden',0,0,1.12,265,576)},-1)
 g.fillStyle='rgba(17,43,69,.63)';g.fillRect(0,h,540,400)
 for(let i=0;i<108;i++){let [x,y,a,u]=rnd[i]
 light(x*560+5*cos(clock*3.8+a*18),610+y*340,8+51*u,.17+.12*sin(clock*4+a*9),milk,.06)}
 g.restore()
 let x=1+218*q(18.41,21.56,t),y=600+5*sin(clock*1.98)
 let z=.88+.13*f
 let id=t<20.26?0:t<20.82?1:2
 alpha(.46,()=>playPose(id,x,y+7,z,206,314,0,true))
 ripple(x,y,300,clock)
 playPose(id,x,y,z,206,314)
 if(id===2){let h1=x+205*z
 ripple(h1,y,112,(t-20.82)*2)
 shimmer(h1,y,rose,s(20.82,21.6,t))
 }
 rosePetals(.91)
}
function bearRun(f){
 layer('garden',1.07+.19*f,0,-12*f)
 let base=777+sin(clock*1.7)*3
 let z=.98+.30*f
 let k=t<19.93?0:t<20.76?1:2
 let cy=[124,196,220][k]
 light(270,base,290,.67,ink,.27)
 playPose(k,270,base,z,189,402)
 light(270,base-cy*z,144,.64)
 let a=q(20.89,22.16,t),y=base-cy*z-185*a
 let u=1.2+2*f
 for(let i=0;i<27;i++){
 let [x,b,v]=rnd[i],h=frac(b+.5*clock)
 gem(270+(1-h)*180*cos(8*x+u),base-h*280-y*.1,3+5*v,sin(PI*h)*.77,clock*.41)
 }
 pearl(270,y,36*z+111*a,s(20.82,21.15,t))
 shimmer(254-34*a,y-19-34*a,milk,.75)
}
function aerial(f){
 const fiery=choice===7
 layer('night',1.3-.18*f,61-80*f,107-83*f)
 starsky(1)
 let p=a=>{let u=q(18.23,22.16,a)
 return [-139+694*u,579-245*u+132*cos(u*6.6)-32*sin(4*u),.5+.91*sin(u*PI)]}
 let [x,y,z]=p(t)
 let v=frac((t-18)*1.2),k=[0,3,1,2,1,3][floor(6*v)%6]
 let anchors=fiery?[[204,153],[205,119],[174,144],[185,164]]:[[178,222],[177,156],[144,88],[166,136]]
 goldtrail(m=>{let [x,y,z]=p(t-(1-m)*1.16);return [x-93*z,y+45*z+(1-m)*28*sin(m*11+clock*3)]},1,.96,1.42,203)
 light(x,y,284*z,.49,fiery?honey:milk)
 playPose(k,x,y+14*sin(tau*v),z,...anchors[k],-.14+.11*sin(t*3))
 if(fiery){let b=q(20.74,22.68,t);object(art('token'),mix(x-70,345,b),mix(y,722,b),.08+.44*b,102,304,1.79*(1-b))}
 else{
 for(let j=0;j<7;j++){
 let r=frac(f*.88+j/7)
 gem(x-88-r*270,y+258*r+37*cos(r*10+j),14*sin(PI*r),.8,clock)
 }}
}
function gallop(f){
 const fox=choice===4,hare=choice===2
 if(fox){layer('night',1.23,46-89*f,24);aurora(1)}
 else layer(hare?'garden':'village',1.23,45-98*f,7)
 const pos=a=>{
 let u=q(18.1,22.66,a),v=frac(a*(hare?1.11:1.46))
 let z=.43+.73*sin(PI*u)
 let y=hare?697-126*sin(v*PI)**2:fox?694-83*sin(v*PI)**2:643-324*u+78*sin(u*5.7)+17*cos(9*a)
 return [-120+747*u,y,z,v]}
 let [x,y,z,v]=pos(t),j=floor(v*4)%4
 goldtrail(a=>{let [x,y,z]=pos(t-(1-a)*1.18);return [x-107*z,y+28*z]},1,1,1.09,151)
 if(hare||fox){
 light(x,741,182*z,.5,ink,.14)
 let anchor=(hare?[[152,153],[143,147],[148,123],[136,143]]:[[169,110],[170,108],[180,128],[191,134]])[j]
 playPose(j,x,y,z,...anchor)
 if(hare){
 for(let i=0;i<26;i++){let [u,b,c]=rnd[i],k=q(0,.27,f-u*.85);if(k)botanical(590*u-26-36*f,751+145*b,k*(.59+c*.7),u*4,'#e4f2d8')}}
 else{let angle=f*7;gem(x-103*z,y-54*z+13*sin(angle),22,.87,angle*.2)}
 }else{
 const anchors=[[350,185],[220,181],[211,189],[258,189]]
 object('d'+j,x,y,z*.76,...anchors[j],-.14+.05*cos(clock*4))
 light(x,y,145,.28)
 let k=q(19.85,21.62,t)
 if(k>0){let xx=mix(x,293,k),yy=mix(y,662,k)
 object(art('token'),xx,yy,k*.42,187,191,.66*cos(t*5)*(1-k))
 gem(xx+35*k,yy+63*k,21*k,.89,t)}
 }
}
function clockRing(x,y,r,f,watch){
 alpha(f,()=>local(x,y,0,1,()=>{
 g.strokeStyle='#ffecb7';g.lineWidth=1.3
 for(let i=0;i<48;i++)local(0,0,tau*i/48+.32*clock,1,()=>{
 if(i%4&& !watch)return
 g.beginPath();g.moveTo(0,r);g.lineTo(0,r-(i%4?4:13));g.stroke()
 if(!watch)gem(0,r,7,.95,clock)})
 if(watch)for(let i=0;i<2;i++)local(0,0,clock*(i===0?1.16:3.2),1,()=>{
 g.lineWidth=2.25;g.strokeStyle='#ffdf9e';g.beginPath();g.moveTo(0,0);g.lineTo(0,-r*(i?.79:.55));g.stroke()})
 }))
}
function focusScene(opening=0){
 const i=choice,[,,,,,ax,ay]=cast[i]
 const zoom=1+.145*(1-q(21.6,24.99,t))+.105*opening
 const z=.825*zoom
 let drift=sin(clock*.82)*1.5
 local(270,480+drift,0,z,()=>{
 g.translate(-329,-591)
 place(art('act'),0,0)
 const strength=s(21.56,23.69,t)
 if(i===0){
 light(507,724,272,.48+.2*sin(clock*2),honey,.096)
 for(let k=0;k<7;k++)gem(512,987-frac(k/7+clock*.26)*495,8+6*cos(clock*3+k),.82,.3)
 shimmer(325,706,honey,.88)
 }else if(i===1){
 ripple(286,674,306,clock);ripple(196,555,141,clock+.6)
 light(288,653,164,.61+.15*cos(clock*3),rose)
 }else if(i===2){
 clockRing(284,753,135,.55*strength,true)
 for(let n=0;n<10;n++){
 let [u,b,c]=rnd[n],a=frac(u+.22*clock)
 botanical(397+143*sin(u*8+a*3),783-418*a,sin(a*PI)*c*1.65,u*7+t,'#ffefd0')}
 }else if(i===3){
 light(362,658,178,.62+.15*sin(clock*3))
 gem(333,582,24,.84,clock*.47)
 for(let j=0;j<45;j++){let [x,y,k]=rnd[j];let a=frac(y+.22*clock)
 if(hypot(x-.5,a-.5)<.443)light(365+(x-.5)*182,638+(a-.5)*182,2+3*k,.78,ice)}
 }else if(i===4){
 local(410,801,-.10,1,()=>clockRing(0,0,172,.84,false),.48)
 goldtrail(u=>[411+184*sin(9*u+t)*u,771-427*u],1,.71,1.22,170)
 }else if(i===5){
 light(87,814,104,.61+.18*cos(7*clock))
 gem(88,808,20,.9,clock)
 goldtrail(u=>[421+164*sin(6*u-1.17*clock)*u,773-388*u],1,.91,1.11)
 }else{
 for(let n=0;n<2;n++)for(let j=0;j<19;j++){
 let f=frac(j/19+.3*clock)
 light(111+115*n+18*sin(8*f+clock*1.5+n),899-n*60-135*f,17+f*39,.16*(1-f),ice)}
 light(388,794,107,.68);light(540,683,77,.53+.12*sin(clock*6))
 }
 shimmer(ax,ay,i===1?rose:honey,.66+.25*sin(clock*3))
 })
 if(i===4)aurora(.38)
 if(i===1)rosePetals(.85)
 aim=[270+(ax-329)*z,480+(ay-591)*z+drift]
}
function story(){
 if(choice===6){skyRide();return}
 const f=lin(18.35,22.24,t),edge=q(21.15,22.98,t)
 if(edge<1){
 if(choice===1)swanRun(f)
 else if(choice===3)bearRun(f)
 else if(choice===5||choice===7)aerial(f)
 else gallop(f)
 }
 if(edge>0){
 let [cx,cy]=[[316,645],[391,583],[329,604],[270,445],[323,680],[312,557],[270,480],[346,681]][choice]
 let radius=3+edge*901
 g.save();g.beginPath();g.arc(cx,cy,radius,0,tau);g.clip();focusScene();g.restore()
 if(edge<1){
 let b=sin(edge*PI)
 for(let j=0;j<100;j++){let [x,y,r,u]=rnd[j],a=x*tau+edge*3,z=radius+(y-.5)*49
 light(cx+cos(a)*z,cy+sin(a)*z,12+r*41,b*.79,j%3?milk:honey)}
 shine(cx,cy,179,gauss(t,21.54,.235))
 }
 }
}

const layouts=[
 [439,58,332,843,37,'#884424'],
 [441,41,331,741,30,'#903249'],
 [473,47,332,789,32,'#225440'],
 [334,55,332,712,36,'#8c4545'],
 [421,58,332,818,36,'#593171'],
 [414,57,318,816,35,'#155266'],
 [374,52,369,736,37,'#814234'],
 [419,49,322,746,34,'#9b3430']
]
function words(){
 if(choice===6)return writing()
 const [y0,d,c,sign,font,color]=layouts[choice]
 const b=imgs[art('ink')]
 for(let j=0;j<6;j++){
 let y=Math.round(y0+d*(j+(j>=3?.56:0))),a=27.02+j*.49+(j>2?.24:0),u=s(a,a+.97,t)
 if(u<=0)continue
 let x=75+539*u
 g.drawImage(b,41,y-31,x-41,39,41,y-31,x-41,39)
 if(u<1){light(x,y-14,33,.64);gem(x,y-13,5,.86)}
 }
 let f=q(30.49,32.1,t)
 if(f>0){
 g.save();g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=color;g.font=font+'px Noel'
 let msg='Merry Christmas, with love.',w=g.measureText(msg).width,x=c-w/2-16
 g.beginPath();g.rect(x-12,sign-44,(w+65)*f,80);g.clip();g.fillText(msg,c-16,sign)
 g.font='24px "Apple Color Emoji","Segoe UI Emoji",sans-serif';g.fillText('🎄',c+w/2+8,sign-3);g.restore()
 if(f<1)gem(x+(w+44)*f,sign-10,9,.81)
 }
}
function paintedLetter(p){
 const z=.832+.079*(1-p)
 local(270,480,0,z,()=>{
 g.translate(-329,-591)
 place(art('card'),0,0)
 if(t>27)words()
 const hot=[[333,999],[319,916],[327,153],[328,951],[326,98],[364,172],[385,150],[521,272]][choice]
 gem(hot[0],hot[1],11+3*sin(clock*3),.66,clock*.38)
 for(let j=0;j<39;j++){
 let [x,y,r]=rnd[j],v=frac(y-.033*clock)
 if(x<.13||x>.89||v>.76||v<.19)light(x*658,v*1182,3+6*r,.52+.27*cos(5*clock+j),milk)
 }
 })
}
function uniqueCard(){
 const p=q(25.1,27.18,t)
 if(p===0){focusScene();flakes(.56);return}
 if(p>=1){paintedLetter(1);return}
 const i=choice,fracOpen=sin(PI*p)
 let [X,Y]=aim
 if(i===0||i===5){
 paintedLetter(p)
 if(i===0){
 local(270,480,0,.829,()=>{panelFold(1.75*p,-1,imgs[art('act')]);panelFold(1.75*p,1,imgs[art('act')])})
 shine(270,488,228,fracOpen*.66)
 }else{
 const w=540*(1-p)
 g.save();g.beginPath();g.rect(0,0,w,960);g.clip();focusScene(0);g.restore()
 let flap=sin(p*PI)*122
 if(flap>0){
 const sh=g.createLinearGradient(w-flap,0,w,0)
 sh.addColorStop(0,'#804831');sh.addColorStop(.12,'#d99b50');sh.addColorStop(.36,'#fff7da');sh.addColorStop(1,'#e1bd8d')
 g.fillStyle=sh;g.beginPath();g.moveTo(w,0);g.quadraticCurveTo(w-2*flap,410,w-flap,990);g.lineTo(w,960);g.fill()
 g.fillStyle='#331a1238';g.fillRect(w,0,flap*.11,960)
 }
 }
 }else{
 focusScene(p)
 let x=mix(X,270,p),y=mix(Y,480,p)
 g.save();g.beginPath()
 if(i===1){
 for(let n=0;n<=160;n++){
 let a=tau*n/160,r=p*(747+92*sin(7*a+5*p))
 g.lineTo(x+r*cos(a),y+r*sin(a))}
 g.closePath()
 }else if(i===7){
 const top=960-p*1140
 g.moveTo(-10,top);g.quadraticCurveTo(246,top+112,550,top-83);g.lineTo(550,980);g.lineTo(-10,980);g.closePath()
 }else if(i===2){
 g.ellipse(x,y,634*p,680*p,0,0,tau)
 }else g.arc(x,y,p*693,0,tau)
 g.clip();paintedLetter(p);g.restore()
 if(i===1){
 for(let j=0;j<12;j++){
 const a=j*PI/6+1.7*p,r=625*p
 object(art('token'),x+r*cos(a),y+r*sin(a),fracOpen*.36,226,214,a)}
 }else if(i===2||i===4){
 clockRing(x,y,p*657,fracOpen,i===2)
 if(i===4)aurora(fracOpen)
 }else if(i===3){
 g.strokeStyle='rgba(255,235,203,.86)';g.lineWidth=7*(1-p);g.beginPath();g.arc(x,y,p*693,0,tau);g.stroke()
 pearl(x-310*p,y-575*p,91*fracOpen,.42)
 }else if(i===7){
 const tipY=960-p*1140,tipX=268-178*cos(p*5*PI)
 object(art('token'),tipX,tipY,.71*fracOpen,18,402,.13*cos(4*p))
 goldtrail(u=>[tipX-46*(1-u),tipY+(1-u)*125],1,.78*fracOpen,1.2)
 }
 }
 shine(X,Y,111,.81*gauss(t,25.49,.22))
}

function pendantIn(){
 const zoom=q(14.30,16.68,t)
 const radius=.083+.787*zoom
 let off=16.68-t,phase=6.1*(t-16.31)
 const phi=.205*exp(-max(t-16.32,0)*1.3)*sin(phase)+.053*sin(clock*1.72)+.084*px
 let cy=474-33*zoom+38*(1-q(13.18,14.31,t))
 let cx=270+39*(1-zoom)
 alpha(s(13.18,14.13,t),()=>drawPendant(cx,cy-512*radius,radius,phi,0))
}
function drawPendant(x,y,z,r,fly){
 const ax=183,ay=500
 local(x,y,r,z,()=>{
 let a=sin(clock*2.2)*.32
 g.scale(cos(a),1)
 if(choice===6) place('gem',-ax,0); else place(art('gem'),-250,0)
 let points=[[231,472],[248,541],[180,330],[178,685],[61,512]]
 if(choice!==6)points=[[211,473],[136,588],[181,294],[177,718],[80,396]];points.forEach(([u,v],i)=>gem(u-ax,v,7+(i<2?16:1),.72+.28*sin(clock*3+i*13),.12*clock))
 light(-15,507,99,.29+.1*cos(3*clock))
 const u=charge||fly
 if(u>0){g.globalCompositeOperation='lighter'
 for(let j=0;j<76;j++){
 let [a,b,v]=rnd[j],f=frac(clock*.53+a),rad=210*(1-f)+12
 light(cos(7*b+f*4)*rad,496+sin(7*b+f*4)*rad,1+v*5,u*f,milk)
 }
 light(-4,492,207,u*.73,milk)
 }
 })
}
function jewel(){
 let into=q(15.23,16.67,t),fly=q(17.65,19.73,t)
 let stretch=1+.12*fly
 layer('fir',1.04+.1*fly,8*px,9*py)
 for(let i=0;i<3;i++)light(465+i*32,309-i*46,37,.29+.19*cos(clock*6+i))
 let radius=.87+.024*(paused?charge:s(17.88,17.65,t)*Number(t>=17.65))
 let top=456-15*into-512*.87-418*(1-q(14.77,16.67,t))
 let r=.205*exp(-max(t-16.32,0)*1.3)*sin(6.1*(t-16.31))+.053*sin(clock*1.72)+.084*px
 if(paused&&cue===3)r=carry*exp(-age*1.4)+.053*sin(clock*1.72)+.084*px
 r=(r+swing)*(1-fly)
 const cx=270+swipe-500*radius*sin(r),cy=top+500*radius*cos(r)
 aim=[cx,cy]
 local(270,434,0,1+fly*8.65,()=>{
 g.translate(-270,-434)
 drawPendant(270+swipe,top,radius,r,paused?0:s(18.46,17.79,t)*Number(t>=17.65))
 })
 if(t>=17.78){
 let rr=q(17.78,19.54,t),X=mix(cx,270,rr),Y=mix(cy,480,rr)
 let rad=8+rr*729
 g.save()
 g.beginPath();g.ellipse(X,Y,rad*.86,rad,0,0,tau);g.clip();story();g.restore()
 if(rad<650){
 for(let j=0;j<33;j++){let a=t*2+j*2.4;light(X+cos(a)*rad*.86,Y+sin(a)*rad,3+12*(j%3),.52)}
 }
 }
 shine(cx,cy,137,gauss(t,17.95,.21))
}
function skyRide(){
 let k=lin(18,24.6,t),end=q(22.73,24.91,t),touch=q(21.46,22.82,t)
 let distance=q(18,22.76,t)
 layer('night',1.47-.40*distance,95-107*distance,131-152*distance)
 for(let j=0;j<46;j++){
 const [a,b,v,u]=rnd[j];gem(620*a+24*v-94*distance,669*b+65*k,2+7*v,.45+.41*sin(clock*3+j*36),u)}
 if(t<24.93){
 let appear=q(19.88,22.56,t)
 let tipX=496-169*appear,tipY=-20+354*appear
 let r=(1-appear)*.75+end*1.86,z=.24+.63*appear
 const moonX=mix(tipX,122,end),moonY=mix(tipY,536,end)
 alpha(s(19.88,20.74,t),()=>object('moon',moonX,moonY,z,223,395,r))
 const endtime=q(22.88,24.40,t)
 const pos=a=>{
 const f=q(18.85,21.37,a),j=q(21.08,22.65,a),swing=sin(PI*j)
 return [-105+436*f-145*j-46*endtime,590-95*f+43*cos(5*f)-46*swing+6*sin(10.6*a)*(1-j)+552*endtime]
 }
 let [x,y]=pos(t)
 let size=.21+.91*q(18.78,21.03,t)-.28*q(21.07,22.36,t)
 const phase=floor(15.1*(t-18.63))
 let id=(phase%8+8)%8
 if(t>=21.41)id=8
 const body=[[238,208],[222,197],[227,205],[219,189],[237,182],[216,169],[225,194],[231,155],[210,204]]
 let tilt=-.18+.14*cos(3*t)
 if(id===8){
 let lift=q(21.38,22.57,t)
 tilt=mix(-.133,.17,lift)
 let dx=125*cos(tilt)+192*sin(tilt),dy=125*sin(tilt)-192*cos(tilt)
 x=mix(x,tipX-size*dx,lift)-112*endtime
 y=mix(y,tipY-size*dy,lift)+584*endtime
 }
 goldtrail(u=>{let [a,b]=pos(t-(1-u)*1.32);return [a-150*size-122*(1-u),b+41*size+32*sin(9*u+clock*3)]},1,s(22.85,21.4,t)*.88,1.37)
 if(t<24.65){
 light(x,y,179*size,.4)
 object('h'+id,x,y,size,...body[id],tilt)
 }
 let hit=gauss(t,22.81,.36)
 shine(tipX,tipY,96,.79*hit)
 for(let j=0;j<68;j++){
 let [a,b,v,z]=rnd[j],p=lin(22.49+v*.25,23.81,t),rad=p*(132+b*430)
 if(p>0&&p<1)gem(tipX+cos(a*tau)*rad,tipY+sin(a*tau)*rad+139*p*p,2+13*z,sin(PI*p),p+j)
 }
 let fog=q(22.99,24.92,t)
 alpha(s(24.87,24.14,t),()=>object('cloud',365-182*k,1058-fog*280,1.91,274,470))
 if(end>0){
 let centerX=mix(tipX,270,end),centerY=mix(tipY,469,end)
 local(centerX,centerY,-.43*(1-end),.723*end,()=>{
 g.shadowColor='#140b33';g.shadowBlur=33;g.shadowOffsetY=14
 place('cover',-329,-591)
 g.shadowBlur=0;g.shadowOffsetY=0
 gem(0,-214,59,.9,clock*.07)
 })
 shine(centerX,centerY,114,.61*gauss(t,23.53,.34))
 }
 }
}
function panelFold(angle,sign,b=imgs.cover){
 const co=cos(angle),si=sin(angle),edge=329*sign
 if(abs(co)<.003)return
 const proj=u=>{let f=1/(1-u*si/1194);return [edge-sign*co*u*f,591*f]}
 for(let i=0;i<329;i+=4){
 let ww=min(4,329-i)
 let [x,y]=proj(i),[u]=proj(i+ww)
 let clipX=sign===1?658-i-ww:i
 g.save();g.translate(x,-y)
 if(co<0)g.scale(-1,1)
 g.drawImage(b,clipX,0,ww,1182,sign<0?-.2:-abs(u-x)-.5,0,abs(u-x)+1,2*y+.4)
 g.restore()
 }
 let [x,y]=proj(329)
 let sh=g.createLinearGradient(edge,0,x,0)
 sh.addColorStop(0,'rgba(21,9,40,'+.75*si+')')
 sh.addColorStop(.79,'rgba(43,14,36,'+.13*si+')')
 sh.addColorStop(1,'rgba(255,217,101,'+.28*si+')')
 g.fillStyle=sh;g.beginPath();g.moveTo(edge,-591);g.lineTo(x,-y);g.lineTo(x,y);g.lineTo(edge,591);g.fill()
 g.lineWidth=2;g.strokeStyle='#f6ca84';g.beginPath();g.moveTo(x,-y);g.lineTo(x,y);g.stroke()
}
function writing(){
 const b=imgs.words
 const lines=[374,426,478,559,611,663]
 for(let j=0;j<6;j++){
 let a=27.02+j*.49+(j>2?.24:0),u=s(a,a+.97,t),y=lines[j]-36
 if(u<=0)continue
 let x=105+526*u
 g.drawImage(b,0,y,x,48,0,y,x,48)
 if(u<1){light(x,y+20,33,.59);gem(x,y+21,5,.8)}
 }
 let f=q(30.49,32.1,t)
 if(f>0){
 g.save();g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle='#814234';g.font='37px Noel'
 let msg='Merry Christmas, with love.',w=g.measureText(msg).width,x=367-w/2-16
 g.beginPath();g.rect(x-12,680,(w+65)*f,96);g.clip();g.fillText(msg,351,736)
 g.font='25px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';g.fillText('🎄',351+w/2+24,733)
 g.restore()
 if(f<1)gem(x+(w+44)*f,721,9,.81)
 }
}
function card(){
 let opening=q(25.1,27.27,t),unfold=1.89*opening,near=q(25.73,28.36,t)
 let dst=saving?540/658:.723+.107*near,center=saving?480:469+11*near
 if(saving){dst=960/1182}
 aim=[270,center-214*dst]
 layer('night',1.07,-12,-21)
 if(!saving)flakes(.65)
 local(270,center,0,dst,()=>{
 g.shadowBlur=saving?0:27;g.shadowColor='#0e081c';place('letter',-329,-591)
 g.shadowBlur=0
 g.fillStyle='rgba(45,12,34,'+.42*(1-s(.02,.66,opening))+')';g.fillRect(-329,-591,658,1182)
 if(t>26.1){
 g.save();g.translate(-329,-591)
 writing()
 if(!saving)gem(385,150,19+4*sin(clock*3),.9,.055*sin(clock*2))
 g.restore()}
 if(t<=25.1){place('cover',-329,-591)}
 else if(opening<.99){panelFold(unfold,-1);panelFold(unfold,1)}
 if(opening<.38){
 gem(0,-214,57,.87,clock*.07)
 shine(0,-214,123,gauss(t,25.40,.18))}
 light(0,0,363,.68*gauss(t,26.23,.29),milk)
 if(t>26.38&&!saving){
 for(let j=0;j<53;j++){
 let [x,y,r,h]=rnd[j],u=frac(y-.017*clock)
 let X=622*x-302,Y=1177*u-585
 if(Y< -317||Y>196||abs(X)>263){
 light(X+sin(clock+5*r)*14,Y,4+3*h,.7*(.56+.44*sin(clock*3+j*8)),milk)
 if(j%4===0)gem(X,Y,8,.52*cos(j+clock*1.7)+.48)}}
 }
 })
}
function ambient(){
 if(t<5.63)mail()
 else if(t<7.24)village()
 else if(t<16.68){
 if(t<10.05){layer('drop',1.45,0,184-351*q(9.07,10.01,t));santa()}
 else garden()
 if(t<11.40&&(t<=9.45||t>=10.67))seedFall()
 }else if(t<19.54)jewel()
 else if(t<24.91)story()
 else if(choice===6)card();else uniqueCard()
 if(t<24.91){
 flakes(.82,.162*q(4.59,7.3,t)-.15*q(18.8,22.1,t),.97*q(9.05,10.73,t))
 if(t>6.53&&t<7.94)pass(7.24,.70)
 if(t>9.45&&t<10.67){
 pass(10.05,.59,1)
 seedFall()
 }

 }
}
let sparkFrom=null,hintTime=-10,buttonY=812,lastTouch=-10
function contact(e){
 const rect=hit.getBoundingClientRect(),sz=max(rect.width/540,rect.height/960)
 let x=270+(e.clientX-rect.left-rect.width/2)/sz,y=480+(e.clientY-rect.top-rect.height/2)/sz
 let [a,b]=aim
 const [w,h]=[[139,116],[114,149],[109,113],[153,211],[169,165]][cue]||[0,0]
 if(((x-a)/w)**2+((y-b)/h)**2<=1||(abs(y-buttonY)<55&&abs(x-270)<198))return true
 sparkFrom=[x,y];hintTime=clock;return false
}
function guide(){
 if(!paused||cue>=5)return
 let c=s(0,.37,age),[x,y]=aim,phase=frac(clock*.65)
 let f=cue===3?charge:0
 alpha(c,()=>{
 let r=[66,78,47,96,49][cue]
 g.save();g.lineCap='round';g.strokeStyle='#fff8cd';g.shadowBlur=8;g.shadowColor='#a75b2e';g.lineWidth=1.75
 for(let j=0;j<2;j++){let u=frac(phase+.5*j)
 alpha(.86*(1-u),()=>{g.beginPath();g.arc(x,y,r+u*28,0,tau);g.stroke()})}
 if(f>0){g.lineWidth=3;g.beginPath();g.arc(x,y,r+6,-PI/2,-PI/2+tau*f);g.stroke()}
 g.restore()
 let yy=(2===cue?835:812)
 
 yy=min(yy,480+270*stage.clientHeight/stage.clientWidth-95)
 buttonY=yy
 if(sparkFrom&&clock-hintTime<1.25){
 let [ox,oy]=sparkFrom,elapsed=clock-hintTime
 for(let j=0;j<20;j++){
 let u=q(0,.78,elapsed-j*.012),p=sin(PI*u)
 gem(mix(ox,x,u)+39*p,mix(oy,y,u)-71*p,2+8*(1-j/20),s(1.24,.68,elapsed)*(1-.028*j),4*u)
 }
 }
 let text=failed?'轻触重新加载':pending||going?'星光正在赶来…':cue===3&&holding?'在心里许个愿…':labels[cue]
 g.save()
 g.font='500 21px "Songti SC","STSong","Noto Serif CJK SC",serif'
 g.textAlign='center';g.textBaseline='middle'
 let w=g.measureText(text).width+98
 let boxX=270-w/2
 g.beginPath();g.roundRect?g.roundRect(boxX,yy-26,w,52,26):g.rect(boxX,yy-26,w,52);g.fillStyle='rgba(20,27,51,.79)';g.fill()
 g.lineWidth=1;g.strokeStyle='rgba(255,225,156,.76)';g.stroke()
 g.fillStyle='#fff4db';g.fillText(text,270,yy+1)
 gem(boxX+26,yy,8,.9,0);gem(540-boxX-26,yy,8,.9,0)
 g.restore()
 })
}
function draw(){
 let a=screenEl.width/540
 g.setTransform(a,0,0,a,0,0);g.globalAlpha=1;g.fillStyle='#0e1930';g.fillRect(0,0,540,960)
 ambient()
 if(!saving)guide()
}
let ac,buffer,desired=true,playing=null,vol=null,loaded=false,was=false,keyboard=false
function icon(){
 const on=!!(ac&&desired&&ac.state==='running')
 muter.classList.toggle('audible',on);muter.setAttribute('aria-label',on?'关闭声音':'开启声音')
}
async function sound(){
 if(!desired)return
 try{
 if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();ac.onstatechange=icon}
 await ac.resume();icon()
 if(!buffer){let b=await score
 buffer=await ac.decodeAudioData(b.slice(0))}
 if(!paused)music()
 }catch(e){console.warn('音频暂不可用');icon()}
}
function silence(sec=.23){
 if(!playing)return
 let a=ac.currentTime
 try{vol.gain.cancelScheduledValues(a);vol.gain.setTargetAtTime(0,a,sec/5);playing.stop(a+sec+.03)}catch{}
 playing=null
}
function music(){
 if(!buffer||!ac||!desired||t>35.9)return
 silence(.18)
 let end=stops[cue]||36,start=t
 let time=ac.currentTime
 playing=ac.createBufferSource();vol=ac.createGain();playing.buffer=buffer;playing.connect(vol);vol.connect(ac.destination)
 vol.gain.value=0;vol.gain.linearRampToValueAtTime(.89,time+.23)
 if(cue<5){vol.gain.setTargetAtTime(0,time+max(.25,end-start-.44),.26)}
 playing.start(time,start,min(36-start,end-start+1.55))
}
function waitHere(){
 paused=true;age=0;carry=.205*exp(-max(t-16.32,0)*1.3)*sin(6.1*(t-16.31));holding=false;charge=0
 hit.disabled=cue===5
 hit.classList.toggle('ready',cue<5);hit.setAttribute('aria-label',labels[cue]||'Merry Christmas, with love.🎄')
 sparkFrom=null;revealSelection(cue===3);if(cue===5)get('done').classList.add('show')
}
function next(){if(cue===3){unlock();return} forward()}
function forward(){
 if(!paused||cue===5)return
 revealSelection(false);drag=null;failed=false;going=false;swipe=swing=0
 if(!loaded){ pending=true; holding=false; return }
 paused=false;charge=0;holding=false;cue++;age=0
 hit.disabled=true;hit.classList.remove('ready')
 if(desired){if(!buffer||ac?.state!=='running')sound();else music()}
}
function advance(dt){
 clock+=dt;wardrobeTick(dt)
 px+=(tx-px)*(1-exp(-dt*5));py+=(ty-py)*(1-exp(-dt*5));press+=((holding?1:0)-press)*(1-exp(-dt*14))
 if(!paused){
 t=min(stops[cue],t+dt)
 if(t>=stops[cue])waitHere()
 }else{
 age+=dt
 if(cue===3){
 charge=sat(charge+(holding?dt/.97:-dt*1.22))
 if(charge>=1)next()
 }}
 draw()
}
function loop(stamp){
 if(preview)return
 const dt=min(.064,max(0,(stamp-now)*.001||0));now=stamp
 if(!document.hidden&&get('preview').hidden)advance(dt)
 frame=requestAnimationFrame(loop)
}
function track(e){const b=hit.getBoundingClientRect();tx=2*(e.clientX-b.left)/b.width-1;ty=2*(e.clientY-b.top)/b.height-1}
stage.addEventListener('pointermove',track)
stage.onpointerleave=()=>{tx=ty=0}
function begin(e){
 if(!paused||cue>=5)return
 if(e&&!contact(e))return
 sparkFrom=null;holding=true;lastTouch=clock
 if(e&&e.pointerId!==undefined){try{hit.setPointerCapture(e.pointerId)}catch{}track(e)}
 if(desired&&!ac)sound()
}
function finish(cancel=false){
 if(!holding)return
 holding=false;tx=ty=0
 if(!cancel&&cue!==3)next()
}
hit.onpointerdown=startTouch;hit.onpointermove=moveTouch
hit.onpointerup=e=>stopTouch(e);hit.onpointercancel=e=>stopTouch(e,true)
hit.oncontextmenu=e=>e.preventDefault()
hit.onclick=e=>{if(e.detail===0&&!keyboard&&paused&&!holding)next()}
window.addEventListener('keydown',e=>{
 if(e.target.closest?.('#choose,#done,#preview'))return; if(![' ','Enter'].includes(e.key)||e.repeat||!get('preview').hidden||[muter,get('save'),get('again')].includes(document.activeElement))return
 e.preventDefault();keyboard=true;begin()
})
window.addEventListener('keyup',e=>{if(keyboard&&[' ','Enter'].includes(e.key)){e.preventDefault();finish();keyboard=false}})
muter.onclick=()=>{if(!ac&&desired){sound();return}desired=!desired;if(desired)sound();else silence();icon()}
get('again').onclick=()=>{silence();cue=0;age=0;charge=0;px=py=tx=ty=0;paused=false;t=clock=0;get('done').classList.remove('show');if(desired)sound()}
function photo(){
 let w=screenEl.width,h=screenEl.height
 saving=true;screenEl.width=1316;screenEl.height=2364
 g.setTransform(2,0,0,2,0,0);place(choice===6?'letter':art('card'),0,0);words()
 let url=screenEl.toDataURL('image/png')
 screenEl.width=w;screenEl.height=h;saving=false;draw();return url
}
get('save').onclick=()=>{get('still').src=get('saveFile').href=photo();get('preview').hidden=false}
get('back').onclick=()=>{get('preview').hidden=true}
document.addEventListener('visibilitychange',()=>{if(document.hidden){finish(true);silence(.12)}else if(!paused&&desired)music()})
function resize(){
 if(preview)return
 let d=max(stage.clientWidth,stage.clientHeight*9/16)
 screenEl.width=Math.round(min(1080,max(540,d*min(2,window.devicePixelRatio||1)))/9)*9;screenEl.height=screenEl.width*16/9
}
window.addEventListener('resize',resize)

let pending=false,score;const parts=["sky","cloud","env","village","lid","paper","garden","gem","fir","drop","nut","bowl","cap","night","cover","letter","words","moon","h0","h1","h2","h3","h4","h5","h6","h7","h8","pine","coach","d0","d1","d2","d3","sleep","eye1","eye2","arm","cuff","fog"];


const slices={"wishes/act0":["deer",0,262362],"wishes/card0":["deer",262362,173412],"wishes/ink0":["deer",435774,248434],"wishes/token0":["deer",684208,88094],"wishes/act1":["swan",0,236454],"wishes/card1":["swan",236454,174304],"wishes/ink1":["swan",410758,248824],"wishes/s1-0":["swan",659582,82212],"wishes/s1-1":["swan",741794,79340],"wishes/s1-2":["swan",821134,79656],"wishes/token1":["swan",900790,97936],"wishes/act2":["hare",0,247064],"wishes/card2":["hare",247064,228544],"wishes/ink2":["hare",475608,298630],"wishes/s2-0":["hare",774238,53738],"wishes/s2-1":["hare",827976,54634],"wishes/s2-2":["hare",882610,50816],"wishes/s2-3":["hare",933426,52232],"wishes/act3":["bear",0,245106],"wishes/card3":["bear",245106,166436],"wishes/ink3":["bear",411542,245244],"wishes/s3-0":["bear",656786,82206],"wishes/s3-1":["bear",738992,78024],"wishes/s3-2":["bear",817016,81796],"wishes/act4":["fox",0,235786],"wishes/card4":["fox",235786,222950],"wishes/ink4":["fox",458736,290454],"wishes/s4-0":["fox",749190,47176],"wishes/s4-1":["fox",796366,50630],"wishes/s4-2":["fox",846996,47170],"wishes/s4-3":["fox",894166,51952],"wishes/act5":["owl",0,242194],"wishes/card5":["owl",242194,183190],"wishes/ink5":["owl",425384,263276],"wishes/s5-0":["owl",688660,62930],"wishes/s5-1":["owl",751590,55026],"wishes/s5-2":["owl",806616,46084],"wishes/s5-3":["owl",852700,46662],"cover":["unicorn",0,195372],"letter":["unicorn",195372,272370],"words":["unicorn",467742,253444],"moon":["unicorn",721186,42670],"h0":["unicorn",763856,71082],"h1":["unicorn",834938,69904],"h2":["unicorn",904842,72516],"h3":["unicorn",977358,71526],"h4":["unicorn",1048884,67884],"h5":["unicorn",1116768,70554],"h6":["unicorn",1187322,66786],"h7":["unicorn",1254108,63698],"h8":["unicorn",1317806,78412],"wishes/act7":["phoenix",0,280356],"wishes/card7":["phoenix",280356,202180],"wishes/ink7":["phoenix",482536,281186],"wishes/s7-0":["phoenix",763722,75276],"wishes/s7-1":["phoenix",838998,69324],"wishes/s7-2":["phoenix",908322,67178],"wishes/s7-3":["phoenix",975500,71426],"wishes/token7":["phoenix",1046926,93680],"wishes/gem0":["pendants",0,73962],"wishes/gem1":["pendants",73962,74580],"wishes/gem2":["pendants",148542,76764],"wishes/gem3":["pendants",225306,71402],"wishes/gem4":["pendants",296708,73028],"wishes/gem5":["pendants",369736,80066],"wishes/gem7":["pendants",449802,53246],"village":["snow",0,122352],"lid":["snow",122352,40928],"paper":["snow",163280,30432],"garden":["snow",193712,123968],"gem":["snow",317680,78626],"fir":["snow",396306,71846],"drop":["snow",468152,121552],"nut":["snow",589704,12706],"bowl":["snow",602410,19514],"cap":["snow",621924,16048],"night":["snow",637972,153616],"pine":["snow",791588,431370],"coach":["snow",1222958,267658],"d0":["snow",1490616,75216],"d1":["snow",1565832,69452],"d2":["snow",1635284,65846],"d3":["snow",1701130,68772],"sleep":["snow",1769902,177704],"eye1":["snow",1947606,5908],"eye2":["snow",1953514,5282],"arm":["snow",1958796,54476],"fog":["snow",2013272,74544]}, lengths={"deer":772302,"swan":998726,"hare":985658,"bear":898812,"fox":946118,"owl":899362,"unicorn":1396218,"phoenix":1140606,"pendants":503048,"snow":2087816}
const bundles=new Map()
async function loadPack(name){
 const ctl=new AbortController(), timer=setTimeout(()=>ctl.abort(),35000)
 try {
  let response=await fetch(name+'.bin',{signal:ctl.signal})
  if(!response.ok)throw Error('pack unavailable')
  let data=await response.blob()
  if(data.size!==lengths[name])throw Error('incomplete pack')
  return data
 }finally{clearTimeout(timer)}
}
async function loadWebp(key,img,retry){
 let url=key+'.webp'+(retry?'?v='+retry:'')
 if(slices[key]){
  const [name,start,count]=slices[key]
  if(!bundles.has(name))bundles.set(name,loadPack(name).catch(e=>{bundles.delete(name);throw e}))
  const data=await bundles.get(name)
  url=URL.createObjectURL(data.slice(start,start+count,'image/webp'))
 }
 try{await new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src=url})}
 finally{if(slices[key])URL.revokeObjectURL(url)}
}
async function paintPart(n){
 for(let retry=0;retry<3;retry++){
 try{
 const im=new Image()
 await loadWebp(n,im,retry)
 if(im.decode)await im.decode().catch(()=>{})
 imgs[n]=im;return
 }catch{await new Promise(ok=>setTimeout(ok,450))}
 }
 throw Error('asset')
}
async function init(){
 resize()
 try{
 await Promise.all(parts.slice(0,3).map(paintPart))
 const label=get('load')
 label.style.display='none'
 now=performance.now();draw();frame=requestAnimationFrame(loop)
 score=fetch('chimes.mp3').then(r=>r.arrayBuffer()).catch(()=>null)
 const basic=parts.slice(3).filter(n=>!['cover','letter','words','moon','cuff'].includes(n)&&!/^h[0-9]/.test(n))
 const jewels=(pinned?[choice]:order).filter(i=>i!==6).map(i=>art('gem',i))
 await Promise.all([...basic.map(file),...jewels.map(file),document.fonts.load('37px Noel').catch(()=>{})])
 warm(choice).catch(()=>{})
 loaded=true
 if(pending){pending=false;next()}
 }catch{cancelAnimationFrame(frame);let l=get('load');l.textContent='轻触重新加载';l.style.cssText='display:grid;font:18px serif;pointer-events:auto;z-index:10';l.onclick=()=>location.reload()}
}
window.ready=init()
