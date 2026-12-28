#version 300 es
precision highp float; precision highp int; precision highp isampler2D; precision highp sampler2D;
layout(location=0) in vec3 aPos; layout(location=1) in float aClip; layout(location=2) in vec4 aNor;
layout(location=3) in uvec4 aOsso; layout(location=4) in vec4 aPeso; layout(location=5) in vec4 aCor; layout(location=6) in uvec4 aMus; layout(location=7) in uvec4 aMat; layout(location=8) in vec2 aUv;
uniform isampler2D uAnim; uniform int uF0; uniform int uF1; uniform float uMix; uniform mat4 uVP; uniform mat4 uLuzVP; uniform uint uPri; uniform uint uSec; uniform uint uVeste;
uniform vec3 uTom[5]; uniform vec3 uPecaC; uniform vec3 uPecaE; uniform vec3 uPecaD;
uniform sampler2D uMorfT; uniform int uMorfN; uniform float uMorfE; uniform float uMorf[6]; uniform float uResp;
out vec3 vPos; out vec3 vRep; out vec3 vNRep; out vec4 vCor; out vec4 vLuz; out vec4 vMus; out vec3 vUv; out vec3 vM0; out vec3 vM1; out vec3 vM2; flat out int vId; flat out int vMat;
mat4 osso(int b){ mat4 m=mat4(1.); vec4 r[3]; for(int i=0;i<3;i++){ vec4 a=vec4(texelFetch(uAnim,ivec2(b*3+i,uF0),0)),c=vec4(texelFetch(uAnim,ivec2(b*3+i,uF1),0)); r[i]=mix(a,c,uMix)/4096.; }
  return transpose(mat4(r[0],r[1],r[2],vec4(0,0,0,1))); }
vec3 morfo(int i){ return texelFetch(uMorfT,ivec2(i%1024,i/1024),0).xyz; }
float faixa(float a,float b,float x){ float t=clamp((x-a)/(b-a),0.,1.); return t*t*(3.-2.*t); }
void main(){
  vec3 p=aPos/8192., n=aNor.xyz;
  // expressões do rosto: cada uma soma o seu deslocamento
  if(gl_VertexID<uMorfN) for(int q=0;q<6;q++){ float w=uMorf[q]; if(w>.004){ int i=(q*uMorfN+gl_VertexID)*2; p+=morfo(i)*uMorfE*w; n+=morfo(i+1)*2.*w; } }
  // peito e costelas abrem quando o ar entra
  if(uResp!=0.){ float t=faixa(1.02,1.24,p.y)*(1.-faixa(1.34,1.46,p.y))*(1.-faixa(.13,.20,abs(p.x))); p+=vec3(p.x*.045,.004,sign(p.z)*.0075+.0035)*uResp*t; }
  p=(p-uPecaC)*uPecaE+uPecaC+uPecaD; mat4 m=osso(int(aOsso.x))*aPeso.x;
  if(aPeso.y>0.) m+=osso(int(aOsso.y))*aPeso.y; if(aPeso.z>0.) m+=osso(int(aOsso.z))*aPeso.z; if(aPeso.w>0.) m+=osso(int(aOsso.w))*aPeso.w;
  vec4 w=m*vec4(p,1.); w/=w.w; vPos=w.xyz; vM0=m[0].xyz; vM1=m[1].xyz; vM2=m[2].xyz; vRep=p; vNRep=n/uPecaE; vCor=vec4(aCor.rgb*uTom[int(aMat.y)],aCor.a); vUv=vec3(aUv,aClip); vLuz=uLuzVP*w; gl_Position=uVP*w;
  float a=float(aMus.y)/255., b=float(aMus.w)/255.; uint ia=1u<<aMus.x, ib=1u<<aMus.z;
  float pr=min(1.,((uPri&ia)!=0u&&aMus.x>0u?a:0.)+((uPri&ib)!=0u&&aMus.z>0u?b:0.)), se=min(1.,((uSec&ia)!=0u&&aMus.x>0u?a:0.)+((uSec&ib)!=0u&&aMus.z>0u?b:0.));
  vMus=vec4(pr,se,max(0.,aNor.w),((aMat.z|(aMat.w<<8))&uVeste)!=0u?1.:0.); vId=int(aMus.x); vMat=int(aMat.x);
  // aparelhos: o canal livre da cor diz de que material é a peça (10 a 14)
  if(vMat==0&&aCor.a>.03&&aCor.a<.07){ vMat=int(aCor.a*255.+.5); vCor.a=0.; }
}
