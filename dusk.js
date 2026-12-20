import * as T from './three.module.js'
// Distant concept sky. Use the same world directions in the glazing and pavement passes.
export function environment(scene) {
  const shader = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { mode },
    vertexShader: `varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);}`,
    fragmentShader:
      skyGLSL +
      `
 varying vec3 ray;
 void main(){
 vec3 c=skyColor(normalize(ray));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
  })
  const dome = new T.Mesh(new T.SphereGeometry(9800, 48, 24), shader)
  dome.frustumCulled = false
  dome.renderOrder = -10
  scene.add(dome)
  return mode
}

const skyGLSL = ` uniform float mode;

 float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
 float cloud(vec2 p){float s=0.,a=.52;for(int i=0;i<6;i++){s+=a*noise(p);p=mat2(1.7,1.1,-1.1,1.7)*p+2.23;a*=.5;}return s;}
vec3 skyColor(vec3 d){ float y=max(.0,d.y);
 vec2 uv=d.xz/(.16+y);
 float n=cloud(uv*vec2(2.3,5.2));
 vec3 high=mode==3.?vec3(.004,.007,.021):mode==2.?vec3(.043,.085,.222):vec3(.16,.39,.74);
 vec3 horizon=mode==3.?vec3(.059,.051,.085):mode==2.?vec3(1.,.49,.215):vec3(.95,.83,.71);
 vec3 c=mix(horizon,high,smoothstep(-.03,.63,y));
 c=mix(c,mix(horizon,high,.65),smoothstep(.38,.81,n)*.77);
 if(mode==2.)c+=vec3(.35,.083,.027)*smoothstep(.45,.66,n)*exp(-y*2.1);
 float a=atan(d.z,d.x);
 float silhouette=.018+.035*noise(vec2(a*72.,.1))+.011*noise(vec2(a*470.,.1));
 float ridge=.05+.087*noise(vec2(a*6.,.4))+.022*noise(vec2(a*27.,.2));
 if(d.y<ridge)c=mix(vec3(.035,.04,.072),horizon,mode==3.?.07:.21);
 if(d.y<silhouette)c=mix(vec3(.022,.025,.034),horizon,mode==3.?.035:.06);
 if(d.y<0.)c=mix(c,vec3(.051,.042,.051),smoothstep(0.,.065,-d.y));

 return c;
}
`
export const mode = { value: 2 }
// View-dependent sky plus a virtual room behind each window. Ray intersections
// keep the ceiling lights and blinds behind the mullions during an orbit.
export function windows() {
  return new T.ShaderMaterial({
    uniforms: { mode },
    vertexShader: `varying vec3 p,n;
 void main(){
 vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);
 p=w.xyz;n=normalize(mat3(modelMatrix*instanceMatrix)*normal);
 gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:
      skyGLSL +
      `
 varying vec3 p,n;
 void main(){
 vec3 v=normalize(p-cameraPosition),r=reflect(v,n);
 float facing=max(.08,abs(dot(n,v)));
 vec3 along=cross(vec3(0,1,0),n);
 float u=dot(p,along);
 float row=step(669.,p.y);
 float id=hash(vec2(floor((u+463.)/303.),row));
 float h=p.y-532.-268.*row;
 float depth=min(280.,(104.-h)*facing/max(.001,v.y));
 vec2 room=vec2(u,h)+depth*vec2(dot(v,along),v.y)/facing;
 float panel=abs(mod(room.x,118.)-59.);
 float warm=step(.49,id);
 vec3 inside=mix(vec3(.013,.016,.025),vec3(.052,.031,.019),warm);
 inside*=.58+.42*smoothstep(0.,16.,panel);
 if(depth<280.){
 inside*=1.45;
 inside+=vec3(1.,.68,.36)*warm*(1.-smoothstep(22.,26.,panel))*(1.-smoothstep(2.,5.,abs(mod(depth,110.)-55.)));
 }
 if(h>84.-70.*smoothstep(.63,.99,id))inside=vec3(.06,.051,.046)*(.78+.19*cos(h*1.32));
 vec3 reflected=skyColor(r)*vec3(.46,.62,.86);
 if(r.y<0.)reflected=vec3(.032,.034,.047)*(.45+noise((p.xz-r.xz*p.y/r.y)*.005));
 if(n.z>.99&&p.z>1540.)reflected*=.085;
 vec3 c=inside+reflected*(.33+.58*pow(1.-facing,3.));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
  })
}
