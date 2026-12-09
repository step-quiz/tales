/* View modes (r102, owner): 0 Clàssic = the normal render; 1 B/N = manga page; 2 Híbrid = soft colours with manga
   ink. Every scene; the chosen mode stays when the tab changes (memory only). Modes 1-2: pass 1 renders the
   scene (retro dither off) into a target with a depth texture, pass 2 (MANGA_FRAG) draws the page:
   - contours: second difference of 1/z (exactly 0 on planes), kept only where the depth really jumps
     (silhouettes): low depth precision on some phones turned the tiny depth steps of the ground into parallel
     lines (r103); creases come from the colour lines; fading with distance; detail lines from colour differences (windows, bricks, leaves, faces),
     suppressed on near-horizontal surfaces (normal rebuilt from depth) so grass and paving stay clean;
   - B/N tones = screentone sheets in screen space (45 deg amplitude-modulated dots): white above L .62, then
     light / mid / dark tone, solid black below L .2; floors are shifted lighter (only cast shadows get tone);
     the sky is a gradient tone with white clouds, black at night with white stars and moon; the lamp scene is
     exposed x2.2 first so the lit pool reads white, keeps a dark sky tone and unlightened floors;
   - Híbrid: original colours pulled towards 4 soft luminance bands, dot tone in the shadows, black ink lines;
   - the pink target mark keeps its colour in both modes (the only colour on the B/N page).
   Labels: grey in B/N except the pink "?". Same camera, geometry, Tour.
   PRECISION (r104, owner video): the depth sampler MUST be highp. three r128 only declares the precision of float
   and int; a sampler2D defaults to lowp in GLSL ES, and on phone GPUs a lowp depth read is quantised so coarsely
   that the ground became steps: parallel ink lines and light/dark bands (reproduced here by quantising the depth
   to 10 bits). SwiftShader ignores precision qualifiers, so headless renders never show it. */
const MANGA_FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
uniform highp sampler2D tD;
#else
uniform mediump sampler2D tD;
#endif
uniform sampler2D tC;uniform vec2 rs;uniform float nr,fr,md,ex,nt,mxk;uniform mat4 pm,cw;varying vec2 vU;
float IZ(vec2 u){float d=texture2D(tD,u).x;if(d>=.99999)return 1./fr;return(fr+nr-(2.*d-1.)*(fr-nr))/(2.*nr*fr);}
vec3 VP(vec2 u){float d=texture2D(tD,u).x;vec4 v=pm*vec4(u*2.-1.,d*2.-1.,1.);return v.xyz/v.w;}
vec3 CC(vec2 u){return texture2D(tC,u).rgb;}
float LU(vec3 c){return dot(c,vec3(.299,.587,.114));}
float PK(vec3 c){return step(.22,c.r-c.g)*step(.08,c.b-c.g);}
float TN(vec2 P,float t,float p){if(t<.02)return 0.;if(t>.97)return 1.;vec2 q=vec2(P.x+P.y,P.x-P.y)*(4.4429/p);float s=.5+.25*(cos(q.x)+cos(q.y));return smoothstep(s-.07,s+.07,t);}
float BAND(float L){return L>.62?0.:(L>.47?.2:(L>.33?.4:(L>.2?.64:1.)));}
void main(){
 vec2 P=vU*rs;float u=max(1.,rs.y/700.);vec2 o=1.3*u/rs;
 vec3 cr=CC(vU);float sk=step(.99999,texture2D(tD,vU).x);
 float zc=IZ(vU),za=IZ(vU+vec2(o.x,0.)),zb=IZ(vU-vec2(o.x,0.)),zd=IZ(vU+vec2(0.,o.y)),ze=IZ(vU-vec2(0.,o.y));
 float mx=max(zc,max(max(za,zb),max(zd,ze)));float dist=1./mx;float far=smoothstep(55.,280.,dist);
 float e=smoothstep(.018,.07,max(abs(za+zb-2.*zc),abs(zd+ze-2.*zc))/mx)*(1.-.85*far);
 vec2 o3=3.*o;vec3 pc=VP(vU),px=VP(vU+vec2(o3.x,0.)),py=VP(vU+vec2(0.,o3.y));vec3 nv=normalize(cross(px-pc,py-pc));
 float ny=abs((cw*vec4(nv,0.)).y);float gnd=(1.-sk)*smoothstep(.82,.95,ny);
 float jmp=smoothstep(.012,.035,max(max(abs(za-zc),abs(zb-zc)),max(abs(zd-zc),abs(ze-zc)))/mx);e*=jmp;
 vec3 ca=CC(vU+vec2(o.x,0.)),cb=CC(vU-vec2(o.x,0.)),cd=CC(vU+vec2(0.,o.y)),ce=CC(vU-vec2(0.,o.y));
 float g=max(length(ca-cb),length(cd-ce))*(md>1.5?1.:ex);
 float dl=smoothstep(.12,.27,g)*(1.-.85*gnd)*(1.-.8*far)*(sk>.5?.8:1.);
 float line=max(e,dl*.85);
 vec3 col;
 if(md<1.5){
  vec3 c=cr*ex;float L=(LU(c)*2.+LU(ca)*ex*.5+LU(cb)*ex*.5+LU(cd)*ex*.5+LU(ce)*ex*.5)/4.;L=clamp((L-.03)/.74+.06*(1.-gnd)*(1.-sk),0.,1.);float Ls=LU(cr);
  float t;
  if(sk>.5)t=nt>.5?(Ls>.5?0.:mix(.9,.55,clamp(Ls/.35,0.,1.))):(L<.3?mix(1.,.62,L/.3):clamp((.88-L)*1.3,0.,.55));
  else t=mix(BAND(L),BAND(L+.14*(1.-nt)),gnd)*(1.-.6*far);
  float ink=max(line,TN(P,t,3.4*u));
  col=vec3(mix(.975,.05,ink));
 }else{
  float Lr=LU(cr),Lb=floor(Lr*4.+.5)/4.;
  vec3 cel=sk>.5?cr:cr*mix(1.,(Lb+.05)/(Lr+.05),.45*(1.-gnd));
  cel=mix(vec3(LU(cel)),cel,.88);
  float sh=TN(P,smoothstep(.42,.1,Lr)*.5*(1.-sk),3.4*u);
  cel*=1.-.32*sh;
  col=mix(cel,vec3(.07),line*.88);
  if(md>2.5)col=mix(cr,col,mxk);
 }
 if(PK(cr)>.5)col=cr;
 gl_FragColor=vec4(col,1.);}`;
const manga = { mode: 0, rt: null, sc: null, oc: null, mt: null },
  MGV = new T.Vector2();
function mgInit() {
  const mt = new T.ShaderMaterial({
      uniforms: {
        tC: { value: null },
        tD: { value: null },
        rs: { value: new T.Vector2(1, 1) },
        nr: { value: cam.near },
        fr: { value: cam.far },
        md: { value: 1 },
        mxk: { value: 0.2 },
        ex: { value: 1 },
        nt: { value: 0 },
        pm: { value: cam.projectionMatrixInverse },
        cw: { value: cam.matrixWorld }
      },
      vertexShader: "varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}",
      fragmentShader: MANGA_FRAG,
      depthTest: false,
      depthWrite: false
    }),
    q = new T.Mesh(new T.PlaneBufferGeometry(2, 2), mt);
  q.frustumCulled = false;
  manga.mt = mt;
  manga.sc = new T.Scene();
  manga.sc.add(q);
  manga.oc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
}
function mgDraw() {
  renderer.getDrawingBufferSize(MGV);
  const w = Math.max(1, MGV.x | 0),
    h = Math.max(1, MGV.y | 0),
    U = manga.mt.uniforms;
  if (!manga.rt || manga.rt.width !== w || manga.rt.height !== h) {
    if (manga.rt) {
      manga.rt.depthTexture.dispose();
      manga.rt.dispose();
    }
    const r = new T.WebGLRenderTarget(w, h, {
      minFilter: T.LinearFilter,
      magFilter: T.LinearFilter,
      format: T.RGBAFormat,
      stencilBuffer: true
    });
    /* r113: the scene is ALWAYS drawn into this target (Mix mode), and every cast shadow relies on the stencil test
       (NotEqual 1 + Replace) to darken each pixel once. The target had no stencil, so overlapping hulls (legs/torso,
       head/hat, ...) were drawn twice = darker blobs inside shadows (owner, tab 1). Depth+stencil share one texture:
       DepthStencilFormat / UnsignedInt248Type (24-bit depth; the r103 ink lines were a lowp read, fixed by the highp
       sampler in MANGA_FRAG). */
    r.depthTexture = new T.DepthTexture(
      w,
      h,
      T.UnsignedInt248Type,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      T.DepthStencilFormat
    );
    manga.rt = r;
    U.tC.value = r.texture;
    U.tD.value = r.depthTexture;
    U.rs.value.set(w, h);
  }
  U.md.value = manga.mode;
  U.mxk.value = MIXK[sceneIdx];
  U.ex.value = manga.mode === 1 && sceneIdx === 4 ? 2.2 : 1; /* night scene exposed for the B/N page */
  U.nt.value = sceneIdx === 4 ? 1 : 0; /* night: dark sky tone (stars, moon white), floors not lightened */
  retroOn.value = 0; /* no dither in the source image: it would turn into ink noise */
  renderer.setRenderTarget(manga.rt);
  renderer.render(scene, cam);
  renderer.setRenderTarget(null);
  retroOn.value = 1;
  renderer.render(manga.sc, manga.oc);
}
/* Mode 3 "Mix" (r106, owner): the Clàssic image with a share MIXK[scene] of the Híbrid look blended on top
   (0 = pure Clàssic, 1 = pure Híbrid). One value per scene in code order (tree, river, puddle, chimney, lamp);
   to be chosen by the owner (default .2). */
const MIXK = [0.45, 0.15, 0.4, 0.1, 0, 0, 0]; /* r147: 6 = tab 0 (semàfor) */ /* r127e: scene 6 (playground) had no entry (MIXK[5] undefined); 0 = plain Clàssic, the look the owner has seen so far */
/* r107 (owner): pupils always see Mix with the owner's values above (tree 45 %, river 15 %, puddle 40 %, chimney 10 %,
   lamp 0 % = plain Clàssic). r111 (owner): the mode selector UI (#vm, its CSS, arrow keys) is gone; all four modes stay in
   the code and DEFAULT_MODE picks the one in use (0 Clàssic, 1 B/N, 2 Híbrid, 3 Mix). */
const DEFAULT_MODE = 3;
function mgSet(m) {
  if (m && !manga.mt) mgInit();
  manga.mode = m;
  stage.classList.toggle("mg", m === 1);
  redraw = 2;
}
