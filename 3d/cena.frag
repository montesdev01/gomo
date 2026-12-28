#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow; precision highp sampler2D;
in vec3 vPos; in vec3 vRep; in vec3 vNRep; in vec4 vCor; in vec4 vLuz; in vec4 vMus; in vec3 vUv; in vec3 vM0; in vec3 vM1; in vec3 vM2; flat in int vId; flat in int vMat;
uniform sampler2DShadow uSombra; uniform vec3 uOlho; uniform vec3 uDir; uniform int uModo; uniform float uAcende; uniform float uEscuro; uniform vec3 uCentro; uniform float uRaio;
uniform uint uPri; uniform uint uSec; uniform sampler2D uPeleN; uniform sampler2D uPeleM; uniform sampler2D uPeleC; uniform sampler2D uPeleF; uniform float uAnat; uniform float uSuor; uniform vec3 uTom[5]; uniform float uCouro; uniform vec2 uCasca; uniform vec4 uPolpa; uniform vec3 uBagaco; uniform vec3 uAba;
uniform vec3 uQuente; uniform vec3 uMorno; uniform sampler2D uAtlas; uniform int uNTat; uniform vec4 uTatO[6]; uniform vec4 uTatU[6]; uniform vec4 uTatV[6]; uniform vec4 uTatR[6]; uniform vec4 uTatC[6];
out vec4 cor;
float sombra(float vies){ vec3 q=vLuz.xyz/vLuz.w*.5+.5; if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) return 1.; q.z-=vies; float s=0.; float t=1./1024.;
  for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++) s+=texture(uSombra,vec3(q.xy+vec2(i,j)*t*1.3,q.z)); return s/9.; }
vec3 fibra(int i){ if(i==1) return vec3(.35,1.,0.); if(i==19) return vec3(.75,.8,0.); if(i==4) return vec3(.8,.75,0.); if(i==3||i==23) return vec3(.7,1.,0.); if(i==6) return vec3(0.); if(i==11) return vec3(.6,1.,0.); if(i==2||i==17||i==18) return vec3(.9,0.,.9); if(i==24) return vec3(.4,1.,0.); return vec3(1.,.12,.8); }
float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ruido(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
// covinhas da casca: distância ao ponto mais perto de uma grade embaralhada
float casca(vec3 x){ vec3 i=floor(x-.5); float d=9.; for(int k=0;k<8;k++){ vec3 g=i+vec3(k&1,(k>>1)&1,(k>>2)&1); vec3 o=g+.5+.38*(vec3(h3(g),h3(g+7.3),h3(g+13.1))*2.-1.); d=min(d,dot(o-x,o-x)); } return smoothstep(.02,.80,sqrt(d)); }
void main(){
  if(vUv.z<0.) discard;
  // cabelo que ficaria por dentro do boné, da touca ou do chapéu
  if(uAba.z>0.&&vMat==4){ vec3 q=(vRep-vec3(0.,uAba.x,uAba.y))/(vec3(.077,.076,.102)*uAba.z); if(q.y>.13&&dot(q,q)<2.2) discard; }
  float fio=1.;
  if(vMat==4){ vec3 q=normalize(vNRep); q*=q; fio=mix(mix(ruido(vRep*vec3(260.,70.,760.)),ruido(vRep*vec3(820.,260.,64.)),q.y),ruido(vRep*vec3(760.,60.,260.)),q.z*.9); float fino=ruido(vec3(vRep.x*1500.,vRep.y*110.,vRep.z*1500.)); if(vUv.z<.96&&vUv.z<mix(fino,fio,.25)*1.02-.06) discard; }
  if(vMus.w>.999) discard; // pele que a roupa já cobre
  if(uModo==1){ cor=vec4(1.); return; }
  if(uModo==2){ float d=length(vPos.xz-uCentro.xz)/uRaio; float s=(1.-sombra(.002))*(1.-smoothstep(.75,1.5,d)); float c=(1.-smoothstep(.0,1.05,d))*.10; float a=clamp(s*.36+c,0.,1.)*mix(.75,1.,uEscuro); cor=vec4(0.,0.,0.,a); return; }
  float pele=vCor.a; float g=vMus.z; vec3 tinta=vCor.rgb; vec3 nr=normalize(vNRep); float pr=smoothstep(.2,.72,vMus.x), se=vMus.y; int id=vId; bool temPele=vUv.x>0.; float solto=0.,fib=0.;
  if(temPele){
    float rosto=smoothstep(1.53,1.58,vRep.y); nr=normalize(nr+(texture(uPeleN,vUv.xy).rgb*2.00787-1.00787)*(1.-.35*rosto*step(.5,uAnat)));
    // mapa dos músculos: quatro leituras misturadas, então a borda fica nítida e sem serrilha
    vec2 st=vUv.xy*2048.; float pe=max(1.,exp2(floor(log2(max(length(dFdx(st)),length(dFdy(st))))+.5))); vec2 q=st/pe-.5, f=fract(q); ivec2 b=ivec2(floor(q)); float c=0.,a=0.,e=0.,m=-1.,co=0.,tq=0.; id=0;
    for(int k=0;k<4;k++){ ivec2 o=ivec2(k&1,k>>1); vec4 t=texelFetch(uPeleM,clamp(ivec2((vec2(b+o)+.5)*pe),ivec2(0),ivec2(2047)),0); float w=(o.x==1?f.x:1.-f.x)*(o.y==1?f.y:1.-f.y); int z=int(t.r*255.+.5)/8; c+=t.g*w; co+=t.b*w; if(z==6) tq+=w; if(z>0){ uint bit=1u<<uint(z); if((uPri&bit)!=0u) a+=w; else if((uSec&bit)!=0u) e+=w; solto+=w; } if(w>m){m=w;id=z;} }
    g=c; pr=a; se=e; if(vMat==5){pr=0.;se=0.;}
    vec3 pc=texture(uPeleC,vUv.xy).rgb; fib=1.-texture(uPeleF,vUv.xy).r;
    if(uAnat>.5) tinta=mix(vec3(.80,.795,.79),vec3(.93,.925,.92),max(solto,rosto*.85))*mix(1.,dot(pc,vec3(.3,.5,.2)),.80); else tinta*=pc;
    // casca da fruta na pele: listras, losangos, pintas ou manchas, sempre discretas no rosto
    if(uCasca.x>1.5&&uAnat<.5){ vec3 r=vRep; float f=uCasca.y; bool braco=abs(r.x)>.20&&r.y>.78;
      if(uCasca.x<2.5){ float o=(ruido(vec3(r.x*9.,r.y*13.,r.z*9.))-.5)*.10+(ruido(r*46.)-.5)*.035; float k=braco?sin((r.y+abs(r.x)*.4+o)*52.):sin((abs(r.x)+o)*66.); float l=smoothstep(.12,.50,k); float cab=smoothstep(1.56,1.64,r.y)*(1.-smoothstep(1.74,1.80,r.y)); tinta*=mix(vec3(1.),vec3(.34,.52,.38),l*f*(1.-.80*cab)); }
      else if(uCasca.x<3.5){ float u=(abs(r.x)*.9+r.z*.55)*17., v=r.y*17.; vec2 g=abs(fract(vec2(u+v,u-v))-.5)*2.; float l=max(g.x,g.y); float cab=smoothstep(1.50,1.58,r.y); float ln=smoothstep(.84,.95,l); vec2 c2=1.-g; float miolo=1.-smoothstep(.02,.11,length(1.-c2)); tinta=mix(tinta,tinta*vec3(.70,.50,.28),ln*.62*f*(1.-.9*cab)); tinta=mix(tinta,tinta*vec3(.62,.66,.38),miolo*.6*f*(1.-.9*cab)); }
      else if(uCasca.x<4.5){ float m=smoothstep(.79,.87,ruido(vec3(r.x*70.,r.y*32.,r.z*70.)))+.6*smoothstep(.80,.88,ruido(r*150.)); tinta*=mix(vec3(1.),vec3(.52,.36,.20),clamp(m,0.,1.)*.62*f*(1.-.72*smoothstep(1.50,1.58,r.y))); }
      else { float m=ruido(r*11.)*.6+ruido(r*31.)*.4; tinta*=mix(vec3(1.),vec3(.66,.52,.60),smoothstep(.45,.75,m)*f); } }
    // raiz do cabelo pintada no couro: é ela que faz o degradê
    if(uCouro>0.&&vMat!=5&&co>.01) tinta=mix(tinta,uTom[2]*.9,clamp(smoothstep(.12,.85,co)*uCouro*(.72+.5*ruido(vRep*vec3(900.,420.,900.))),0.,.96));
    // o tanquinho da fruta é a própria polpa: gomos nos músculos, bagaço nas divisões
    if(uPolpa.a>0.&&uAnat<.5){ float ve=ruido(vRep*vec3(130.,420.,130.)); float bl=max(length(dFdx(vRep)),length(dFdy(vRep)))*420.; ve=mix(ve,.5,smoothstep(.4,1.2,bl)); tinta=mix(tinta,mix(uPolpa.rgb*(.90+.18*ve),uBagaco,smoothstep(.10,.42,c)),tq*uPolpa.a); }
  }
  if(uAnat>.5&&vMat==6) tinta=vec3(dot(tinta,vec3(.3,.55,.15)))*.9;
  bool ossudo=pele>.9;
  // tatuagens e desenhos da fruta: projetados na pele em repouso, acompanham o corpo
  if(ossudo) for(int i=0;i<uNTat;i++){ vec3 d=vRep-uTatO[i].xyz; vec2 q=vec2(dot(d,uTatU[i].xyz)/uTatU[i].w,dot(d,uTatV[i].xyz)/uTatV[i].w); if(abs(q.x)<1.&&abs(q.y)<1.){ vec3 nn=cross(uTatU[i].xyz,uTatV[i].xyz); float f=smoothstep(.05,.30,dot(normalize(vNRep),nn)); if(dot(d,nn)<-.09) f=0.;
      vec4 t=textureGrad(uAtlas,uTatR[i].xy+(q*vec2(.5,-.5)+.5)*uTatR[i].zw,dFdx(q)*.5*uTatR[i].zw,dFdy(q)*.5*uTatR[i].zw); vec3 c=uTatC[i].a>.5?uTatC[i].rgb:t.rgb/max(t.a,.001); tinta=mix(tinta,c,t.a*f*(uTatC[i].a>.5?.88:1.)); } }
  vec3 N=normalize(mat3(vM0,vM1,vM2)*nr), V=normalize(uOlho-vPos); if(!gl_FrontFacing) N=-N;
  // pele de cítrico: poros da casca em relevo, mais leves no rosto
  float poro=1.;
  if(temPele&&uCasca.x>.5&&uCasca.x<1.5&&uAnat<.5){ vec3 x=vRep*330.; float w=length(fwidth(x)); float fo=(1.-smoothstep(.35,.95,w))*uCasca.y*mix(.75,.42,smoothstep(1.50,1.58,vRep.y)); poro=casca(x); vec3 dx=dFdx(vPos),dy=dFdy(vPos),r1=cross(dy,N),r2=cross(N,dx); float dt=dot(dx,r1); float al=poro*.00085*fo; vec3 gr=sign(dt)*(dFdx(al)*r1+dFdy(al)*r2); N=normalize(abs(dt)*N-gr); poro=mix(1.,poro,fo); }
  if(temPele&&fib>0.){ vec3 dx=dFdx(vPos),dy=dFdy(vPos),r1=cross(dy,N),r2=cross(N,dx); float dt=dot(dx,r1); float al=-fib*(uAnat>.5?.00036:.00028); vec3 gr=sign(dt)*(dFdx(al)*r1+dFdy(al)*r2); N=normalize(abs(dt)*N-gr); }
  if(vMat==4){ vec3 dx=dFdx(vPos),dy=dFdy(vPos),r1=cross(dy,N),r2=cross(N,dx); float dt=dot(dx,r1); float al=fio*.0016*(1.-smoothstep(.5,1.6,length(fwidth(vRep))*700.)); vec3 gr=sign(dt)*(dFdx(al)*r1+dFdy(al)*r2); N=normalize(abs(dt)*N-gr); }
  float nl=dot(N,uDir); float s=sombra(.0022+.004*(1.-clamp(nl,0.,1.)));
  vec3 base=pow(max(tinta,vec3(0.)),vec3(2.2));
  bool ehPele=temPele&&vMat!=5;
  if(ehPele) base*=uAnat>.5?(1.-.90*smoothstep(.03,.70,g))*(1.-.40*fib):(1.-.50*smoothstep(.03,.9,g))*(1.-.20*fib); else base*=1.-g*.55;
  if(temPele) base*=.90+.10*poro; if(vMat==4) base*=.55+.75*fio;
  if(vMat==7){ float a=atan(vRep.x,vRep.z-.105)*6.2; float r=abs(fract(a)-.5)*2.; base*=(1.-.62*smoothstep(.80,.98,r))*.80; }
  if(vMat==3) base*=1.-.30*(1.-smoothstep(.10,.16,vUv.z))*step(.085,vUv.z+.085);
  pr*=.97; se*=.80; if(!temPele&&uAnat>.5){ pr*=.72; se=0.; }
  if(pele>.3||ehPele){ float es=ehPele?1.-(1.-.70*smoothstep(.03,.75,g))*(1.-.50*fib):.45*g; vec3 q1=uAnat>.5?vec3(1.,.135,.018):uQuente, m1=uAnat>.5?vec3(1.,.46,.24):uMorno; base=mix(base,mix(m1,m1*vec3(.72,.40,.34),es),se); base=mix(base,mix(q1*(.84+.34*uAcende),q1*vec3(.55,.16,.20),es),pr);
    if(!ehPele&&uAnat<.5){ float x=dot(vec3(abs(vRep.x),vRep.yz),fibra(id))*430.; float w=fwidth(x); base*=1.-.085*max(pr,se*.7)*(sin(x)*.5+.5)*(1.-smoothstep(1.2,3.,w)); } }
  vec3 ab=ehPele&&uAnat<.5?vec3(.24,.09,.05):vec3(.10); vec3 dif=clamp((nl+ab)/(1.+ab),0.,1.)*mix(ehPele?(uAnat>.5?vec3(.40):vec3(.36,.30,.28)):vec3(vMat==5?.46:.32),vec3(1.),s);
  vec3 ceu=mix(vec3(.30,.29,.28),vec3(.66,.68,.72),N.y*.5+.5);
  vec3 lado=vec3(.20,.20,.25)*pow(clamp(dot(N,normalize(vec3(-uDir.x,.25,-uDir.z))),0.,1.),1.4);
  vec3 H=normalize(uDir+V); float nh=clamp(dot(N,H),0.,1.);
  bool apar=vMat>=10; float e=vMat==10?70.:vMat==11?120.:vMat==12?26.:vMat==13?16.:vMat==14?40.:vMat==6?190.:vMat==7?60.:vMat==1?70.:vMat==2?46.:vMat==4?14.:vMat==5?34.:ehPele?22.:14., k=vMat==10?.34:vMat==11?.9:vMat==12?.20:vMat==13?.07:vMat==14?.16:vMat==6?1.1:vMat==7?.30:vMat==1?.42:vMat==2?.55:vMat==4?.05:vMat==5?.20:ehPele?(uAnat>.5?.24:.13):.035; float sp=pow(nh,e)*k*s;
  if(ehPele||vMat==5){ sp*=1.-.8*g; if(uSuor>0.&&vMat!=5){ float r=ruido(vRep*260.); sp+=uSuor*(pow(nh,64.)*.34+pow(nh,240.)*1.1*smoothstep(.66,.80,r))*s; } }
  float borda=pow(1.-clamp(dot(N,V),0.,1.),3.);
  bool an=ehPele&&uAnat>.5; vec3 c=base*(ceu*(an?.40:ehPele?.52:vMat==5?.78:.62)+vec3(1.02,.99,.95)*dif*(an?.98:ehPele?.92:.80)+lado*(an?1.5:1.));
  if(vMat==2||vMat==11){ vec3 r=reflect(-V,N); float h=smoothstep(-.15,.35,r.y+.35*sin(r.x*5.)); c=base*mix(.35,1.55,h)*(.55+.45*dif); c+=sp*mix(vec3(1.),base,.35)*1.6; } else c+=sp*.8;
  // aço pintado reflete um pouco do teto claro da academia
  if(vMat==10){ vec3 r=reflect(-V,N); c+=vec3(.055)*smoothstep(.1,.8,r.y)*(.4+.6*s); }
  // contraluz que recorta o corpo do fundo
  c+=(ehPele||vMat==5?.17:.06)*borda*smoothstep(-.2,.7,dot(N,normalize(vec3(-uDir.x,.55,-uDir.z))))*vec3(1.,.96,.90);
  c*=1.-borda*(an?.62:.30)*(1.-uEscuro*.7); c+=borda*.10*uEscuro*vec3(1.,.95,.9);
  c+=base*pr*uAcende*.12;
  cor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);
}
