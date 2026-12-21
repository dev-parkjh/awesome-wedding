import{n as et,s as tt,m as ot,a as at,M as nt,g as rt,b as it}from"./FilmPrototype-pAhU6Nm-.js";import"./index-xkwb5zwz.js";import"./InvitationApplication-DI8w4a11.js";const b=.007,V=.005,T=(e,w=0,m=1)=>Math.max(w,Math.min(m,Number(e)||0)),f=(e,w,m)=>e+(w-e)*m,N=(e,w,m)=>{const A=T((m-e)/(w-e));return A*A*(3-2*A)},Ie=e=>{let w=2166136261;for(const m of String(e))w=Math.imul(w^m.charCodeAt(0),16777619);return(w>>>0)/4294967295},st=`
  varying vec3 vDirection;
  void main() {
    vDirection = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    // Fill only samples the opaque ground left at the far depth. Keep w
    // unchanged so the perspective interpolation at the horizon is identical.
    gl_Position.z = gl_Position.w;
  }
`,lt=`
  uniform float uNight;
  uniform float uPaper;
  uniform vec3 uAtmosphereColor;
  varying vec3 vDirection;
  void main() {
    float elevation = smoothstep(0.025, 0.64, vDirection.y);
    vec3 zenith = mix(vec3(0.009, 0.017, 0.032), vec3(0.004, 0.009, 0.02), uNight);
    vec3 blueHour = mix(uAtmosphereColor, zenith, elevation);
    // The last warmth stays near the horizon; the ground fog uses exactly the
    // same horizon color, so the distant plane never ends in a hard seam.
    float afterglow = pow(max(0.0, dot(normalize(vDirection), normalize(vec3(-0.65, 0.04, -0.76)))), 12.0);
    blueHour += vec3(0.009, 0.003, 0.001) * afterglow * elevation * (1.0 - uNight);
    vec3 color = mix(blueHour, vec3(0.878, 0.839, 0.768), uPaper);
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(243.0, 239.0, 229.0) / 255.0, uPaper);
  }
`,ct=`
  varying vec2 vGround;
  varying vec3 vGroundView;
  void main() {
    vGround = position.xz;
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vGroundView = view.xyz;
    gl_Position = projectionMatrix * view;
  }
`,ut=`
  uniform float uNight;
  uniform float uPaper;
  uniform vec3 uAtmosphereColor;
  uniform float uFogDensity;
  varying vec2 vGround;
  varying vec3 vGroundView;
  float grain(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main() {
    float center = exp(-dot(vGround, vGround) * 0.03);
    vec3 dusk = mix(vec3(0.012, 0.022, 0.031), vec3(0.023, 0.035, 0.043), center);
    vec3 night = mix(vec3(0.009, 0.016, 0.026), vec3(0.016, 0.025, 0.036), center);
    vec3 paper = vec3(0.878, 0.839, 0.768) - (1.0 - center) * 0.012;
    float haze = 1.0 - exp(-max(0.0, length(vGroundView) - 2.0) * uFogDensity);
    vec3 blueHour = mix(mix(dusk, night, uNight), uAtmosphereColor, haze);
    vec3 color = mix(blueHour, paper, uPaper);
    color += (grain(floor(vGround * 700.0)) - 0.5) * mix(0.0008, 0.002, uPaper);
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    // Editorial paper is an sRGB output color. The city keeps its exposure and
    // lighting; the final map matches the accessible Canvas edition exactly.
    gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(243.0, 239.0, 229.0) / 255.0, uPaper);
  }
`,Ue=`
  attribute vec3 aCenter;
  attribute vec4 aRoad;
  uniform float uFlatten;
  uniform float uGlow;
  varying vec4 vRoad;
  varying vec3 vRoadView;
  void main() {
    vRoad = aRoad;
    float width = mix(1.0, ${nt}, uFlatten) * mix(1.0, 3.6, uGlow);
    vec3 p = aCenter + (position - aCenter) * width;
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    vRoadView = view.xyz;
    gl_Position = projectionMatrix * view;
  }
`,qe=`
  uniform float uTime;
  uniform float uNight;
  uniform float uPaper;
  uniform float uFlatten;
  uniform float uGlow;
  uniform vec3 uAtmosphereColor;
  uniform float uFogDensity;
  varying vec4 vRoad;
  varying vec3 vRoadView;
  void main() {
    float edge = abs(vRoad.y);
    float major = vRoad.w;
    float curb = smoothstep(0.75, 0.87, edge) * (1.0 - smoothstep(0.94, 1.0, edge));
    float dash = step(0.56, fract(vRoad.x * 0.15));
    float divider = (1.0 - smoothstep(0.017, 0.045, edge)) * dash * major;
    float headlight = pow(max(0.0, sin(vRoad.x * 0.26 - uTime * 0.75 + vRoad.z * 90.0)), 26.0);
    headlight *= smoothstep(0.2, 0.44, edge) * (1.0 - smoothstep(0.54, 0.73, edge)) * major;
    vec3 asphalt = mix(vec3(0.009, 0.015, 0.021), vec3(0.008, 0.015, 0.027), uNight);
    vec3 lamp = mix(vec3(0.72, 0.38, 0.15), vec3(0.92, 0.50, 0.19), uNight);
    vec3 city = asphalt + lamp * curb * (0.12 + major * 0.32) + divider * vec3(0.055, 0.07, 0.075);
    city += vec3(0.75, 0.59, 0.38) * headlight;
    vec3 vector = mix(vec3(0.27, 0.30, 0.32), vec3(0.46, 0.36, 0.245), uPaper);
    vec3 color = mix(city, vector, uFlatten);
    float haze = (1.0 - exp(-max(0.0, length(vRoadView) - 2.0) * uFogDensity)) * (1.0 - uFlatten);
    color = mix(color, uAtmosphereColor, haze);
    float alpha = 1.0;
    if (uGlow > 0.5) {
      color = lamp;
      alpha *= exp(-edge * edge * 5.0) * (0.11 + uNight * 0.035) * (0.15 + major * 0.85) * (1.0 - uFlatten) * (1.0 - haze);
    }
    gl_FragColor = vec4(color, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    if (uGlow < 0.5) {
      vec3 mapRoad = mix(vec3(217.0, 208.0, 194.0), vec3(182.0, 166.0, 140.0), smoothstep(0.15, 0.55, major)) / 255.0;
      gl_FragColor.rgb = mix(gl_FragColor.rgb, mapRoad, uPaper);
    }
  }
`,pt=`
  uniform float uPresence;
  uniform float uPaper;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float alpha = exp(-d * d * 6.5) * (1.0 - smoothstep(0.75, 1.0, d));
    gl_FragColor = vec4(mix(vec3(1.5, 0.74, 0.22), vec3(0.52, 0.29, 0.09), uPaper), alpha * uPresence * 0.46);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;function dt(e){return e.reduce((w,m,A)=>{const x=e[(A+1)%e.length];return w+m.x*x.z-x.x*m.z},0)/2}function mt(e,w){const m=parseFloat(e.height),A=parseFloat(e["building:levels"]);return T(m||A*3.2||(e.building==="commercial"?22:12+w*12),3,260)}function vt({THREE:e,quality:w="high",geography:m,reducedMotion:A=!1}={}){if(!e?.Group)throw new TypeError("createCity requires the shared THREE module.");const x=et(m),xe=tt(m),i=new e.Group;i.name="film-city-shared-geography",i.position.set(0,0,-8),i.visible=!1;const se=new Set,p=t=>(se.add(t),t),le=w!=="high";let L=!1,be=0,P=0,ce=0;const ue=new Map,H=t=>{const o=rt(t[0],t[1],x.venue);return{x:o.x*b,z:o.z*b}},M={uTime:{value:0},uNight:{value:0},uPaper:{value:0},uFlatten:{value:0},uAtmosphereColor:{value:new e.Color("#223b50")},uFogDensity:{value:.14}},h={dusk:new e.Color("#263d50"),navy:new e.Color("#142b40"),buildingDusk:new e.Color("#6d8497"),buildingNight:new e.Color("#536e88"),buildingPaper:new e.Color("#ddd3c4"),lineNight:new e.Color("#91a1aa"),linePaper:new e.Color("#b19e84"),lampDusk:new e.Color("#ffd1a0"),lampPaper:new e.Color("#ab7948"),skyBlueHour:new e.Color("#a0b9d1"),skyPaper:new e.Color("#a0b1c6"),groundBlueHour:new e.Color("#1c2835"),groundPaper:new e.Color("#302920"),bounceBlueHour:new e.Color("#bc8b64"),bouncePaper:new e.Color("#7b95bf")};i.userData.palette=h,i.userData.origin=x.venue,i.userData.metresToWorld=b,i.userData.landmarks=xe;const q=new e.HemisphereLight("#a0b9d1","#1c2835",1.7);q.name="city-sky-light";const k=new e.DirectionalLight("#a9bfd7",1.4);k.name="city-evening-sun",k.position.set(-4,5.2,-1),k.target.position.set(0,0,0);const O=new e.DirectionalLight("#bc8b64",.48);O.name="city-sky-bounce",O.position.set(4,2,3),O.target.position.set(0,0,0),i.add(q,k,k.target,O,O.target);const E=new e.Mesh(p(new e.SphereGeometry(70,24,12)),p(new e.ShaderMaterial({uniforms:M,vertexShader:st,fragmentShader:lt,side:e.BackSide,depthWrite:!1})));E.name="seoul-dusk-sky",E.renderOrder=-9,E.frustumCulled=!1,i.add(E);const we=p(new e.PlaneGeometry(130,130));we.rotateX(-Math.PI/2);const ee=new e.Mesh(we,p(new e.ShaderMaterial({uniforms:M,vertexShader:ct,fragmentShader:ut})));ee.name="same-city-ground",ee.position.y=-.014,ee.renderOrder=-10,i.add(ee);const W=[],Me=[],Fe=[],Pe=[],Ce=[],Se=[],ze=[],Ae=[],_e=[],K=[],pe=[],De=(t,o,s,r,n=1,a=0)=>{W.push(...t),Me.push(...o),Fe.push(...s),Pe.push(r),Ce.push(n,n,n),Se.push(a)};if(x.venue)for(const t of x.buildings){const o=t.coordinates.map((u,d)=>{const l=u.map(H);return l.length>3&&Math.hypot(l[0].x-l.at(-1).x,l[0].z-l.at(-1).z)<1e-7&&l.pop(),dt(l)>0!=(d===0)&&l.reverse(),l}).filter(u=>u.length>=3);if(!o.length)continue;const s=t.properties||{},r=Ie(s.osmId||JSON.stringify(t.coordinates)),n=ot(t,m?.metadata),a=n===1,v=a?-1-r:r,c=mt(s,r),g=c*b,z=W.length/3;a&&(ce=g);for(const u of o)for(let d=0;d<u.length;d+=1){const l=u[d],y=u[(d+1)%u.length],R=y.x-l.x,C=y.z-l.z,ie=Math.hypot(R,C);if(ie<1e-6)continue;const Qe=[C/ie,0,-R/ie],ye=ie/b,Re=.78+r*.22,Te=[[[l.x,0,l.z],[0,0,1]],[[l.x,g,l.z],[0,c,1]],[[y.x,0,y.z],[ye,0,1]],[[y.x,0,y.z],[ye,0,1]],[[l.x,g,l.z],[0,c,1]],[[y.x,g,y.z],[ye,c,1]]];for(const[He,Ee]of Te)De(He,Qe,Ee,v,Re,n);ze.push(l.x,g+.002,l.z,y.x,g+.002,y.z),Ae.push(n,n)}const D=o.map(u=>u.map(d=>new e.Vector2(d.x,-d.z))),U=e.ShapeUtils.triangulateShape(D[0],D.slice(1)),G=D.flat(),B=[];for(const u of U){let[d,l,y]=u.map(C=>G[C]);const R=(l.x-d.x)*(y.y-d.y)-(l.y-d.y)*(y.x-d.x);R<0&&([l,y]=[y,l]);for(const C of[d,l,y])De([C.x,g,-C.y],[0,1,0],[C.x/b,-C.y/b,0],v,.83+r*.17,n),_e.push(C.x,.001,-C.y);B.push({area:Math.abs(R)/2,x:(d.x+l.x+y.x)/3,z:-(d.y+l.y+y.y)/3})}B.sort((u,d)=>d.area-u.area);for(const u of a?[]:B.slice(0,le?1:2))u.area<.003||K.push({x:u.x,y:g,z:u.z,seed:r,size:Math.min(.035,Math.sqrt(u.area)*.15)});pe.push({osmId:s.osmId??null,start:z,count:W.length/3-z,heightMetres:c,isVenue:a,mapRole:n,heightSource:parseFloat(s.height)?"osm-height":parseFloat(s["building:levels"])?"osm-levels":"diagrammatic"})}const S=p(new e.BufferGeometry);S.setAttribute("position",new e.Float32BufferAttribute(W,3)),S.setAttribute("normal",new e.Float32BufferAttribute(Me,3)),S.setAttribute("aFacade",new e.Float32BufferAttribute(Fe,3)),S.setAttribute("aSeed",new e.Float32BufferAttribute(Pe,1)),S.setAttribute("aMapRole",new e.Float32BufferAttribute(Se,1)),S.setAttribute("color",new e.Float32BufferAttribute(Ce,3));const de=new Float32Array(W);for(let t=1;t<de.length;t+=3)de[t]=V;S.morphAttributes.position=[new e.Float32BufferAttribute(de,3)],W.length&&(S.computeBoundingBox(),S.computeBoundingSphere());const I=p(new e.MeshStandardMaterial({color:h.buildingDusk,roughness:.72,metalness:.19,vertexColors:!0,transparent:!0,polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:1}));I.onBeforeCompile=t=>{Object.assign(t.uniforms,M),t.uniforms.uWindowPitch={value:le?5.5:3.7},t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
      attribute vec3 aFacade;
      attribute float aSeed;
      attribute float aMapRole;
      varying vec3 vFacade;
      varying float vSeed;
      varying float vMapRole;
    `).replace("#include <begin_vertex>",`#include <begin_vertex>
      vFacade = aFacade;
      vSeed = aSeed;
      vMapRole = aMapRole;
    `),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
      uniform float uNight;
      uniform float uPaper;
      uniform float uFlatten;
      uniform float uWindowPitch;
      uniform vec3 uAtmosphereColor;
      uniform float uFogDensity;
      varying vec3 vFacade;
      varying float vSeed;
      varying float vMapRole;
      float roomHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7)) + vSeed * 139.7) * 43758.5453); }
    `).replace("#include <color_fragment>",`#include <color_fragment>
      vec2 grid = vFacade.xy / vec2(uWindowPitch, 3.45);
      vec2 cell = fract(grid);
      vec2 aa = max(fwidth(grid) * 0.8, vec2(0.006));
      vec2 pane = smoothstep(vec2(0.15), vec2(0.15) + aa, cell) * (1.0 - smoothstep(vec2(0.73) - aa, vec2(0.73), cell));
      float window = pane.x * pane.y * vFacade.z * step(0.0, vSeed);
      float mullion = smoothstep(0.028, 0.065, abs(cell.x - 0.43));
      window *= mullion;
      // Adjacent rooms share light, giving inhabited floors rather than a
      // regular field of equally bright dots. Distant subpixel panes dissolve.
      float room = roomHash(floor(grid / vec2(3.0, 1.0)));
      float occupied = smoothstep(0.45 + max(vSeed, 0.0) * 0.12, 0.76, room);
      window *= 1.0 - smoothstep(0.4, 1.5, max(fwidth(grid.x), fwidth(grid.y)));
      float baseShade = mix(0.74, 1.0, smoothstep(0.0, 14.0, vFacade.y));
      float floorShade = mix(0.91, 1.0, roomHash(vec2(0.0, floor(grid.y))));
      diffuseColor.rgb *= mix(1.0, baseShade * floorShade * mix(1.0, 0.65, window), (1.0 - uFlatten) * vFacade.z);
    `).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      vec3 tungsten = mix(vec3(0.94, 0.48, 0.18), vec3(0.60, 0.69, 0.75), step(0.96, room));
      float lit = window * occupied * (0.65 + uNight * 0.25) * (1.0 - uFlatten);
      totalEmissiveRadiance += tungsten * lit * 0.66;
    `).replace("#include <opaque_fragment>",`
      float haze = (1.0 - exp(-max(0.0, length(vViewPosition) - 2.0) * uFogDensity)) * (1.0 - uFlatten);
      outgoingLight = mix(outgoingLight, uAtmosphereColor, haze);
      #include <opaque_fragment>
    `).replace("#include <colorspace_fragment>",`#include <colorspace_fragment>
      vec3 mapFill = vec3(232.0, 226.0, 215.0) / 255.0;
      if (vMapRole > 0.5 && vMapRole < 1.5) mapFill = vec3(179.0, 145.0, 86.0) / 255.0;
      if (vMapRole > 1.5) mapFill = vec3(134.0, 170.0, 157.0) / 255.0;
      gl_FragColor.rgb = mix(gl_FragColor.rgb, mapFill, uPaper);
    `)},I.customProgramCacheKey=()=>`film-city-facade-${le?"medium":"high"}`;const X=new e.Mesh(S,I);X.name="gis-buildings-to-map-footprints",X.userData.featureRanges=pe,i.add(X);const me=p(new e.BufferGeometry);me.setAttribute("position",new e.Float32BufferAttribute(ze,3)),me.setAttribute("aMapRole",new e.Float32BufferAttribute(Ae,1));const $=p(new e.LineBasicMaterial({color:"#c3c3bb",transparent:!0,opacity:0,depthWrite:!1}));$.onBeforeCompile=t=>{t.uniforms.uPaper=M.uPaper,t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
      attribute float aMapRole;
      varying float vMapRole;
    `).replace("#include <begin_vertex>",`#include <begin_vertex>
      vMapRole = aMapRole;
    `),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
      uniform float uPaper;
      varying float vMapRole;
    `).replace("#include <colorspace_fragment>",`#include <colorspace_fragment>
      vec3 mapLine = vec3(209.0, 199.0, 183.0) / 255.0;
      if (vMapRole > 0.5 && vMapRole < 1.5) mapLine = vec3(115.0, 83.0, 36.0) / 255.0;
      if (vMapRole > 1.5) mapLine = vec3(66.0, 108.0, 94.0) / 255.0;
      gl_FragColor.rgb = mix(gl_FragColor.rgb, mapLine, uPaper);
    `)},$.customProgramCacheKey=()=>"film-city-outline-paper";const te=new e.LineSegments(me,$);te.name="same-gis-roof-edges",i.add(te);const Ge=p(new e.BufferGeometry);Ge.setAttribute("position",new e.Float32BufferAttribute(_e,3));const ge=p(new e.MeshBasicMaterial({color:"#101b24",transparent:!0,opacity:0,depthWrite:!1})),oe=new e.Mesh(Ge,ge);oe.name="building-ground-contact",oe.position.set(.018,0,.032),i.add(oe);const ae=p(new e.MeshStandardMaterial({color:"#6b6e70",roughness:.86,metalness:.25,transparent:!0,opacity:0}));ae.onBeforeCompile=t=>{Object.assign(t.uniforms,M),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
      uniform vec3 uAtmosphereColor;
      uniform float uFogDensity;
      uniform float uFlatten;
    `).replace("#include <opaque_fragment>",`
      float haze = (1.0 - exp(-max(0.0, length(vViewPosition) - 2.0) * uFogDensity)) * (1.0 - uFlatten);
      outgoingLight = mix(outgoingLight, uAtmosphereColor, haze);
      #include <opaque_fragment>
    `)},ae.customProgramCacheKey=()=>"film-city-roof-atmosphere";const j=p(new e.InstancedMesh(p(new e.BoxGeometry(1,1,1)),ae,K.length));j.name="instanced-roof-details";const Y=new e.Object3D;K.forEach((t,o)=>{Y.position.set(t.x,t.y+t.size*.4,t.z),Y.scale.set(t.size,t.size*.8,t.size*1.6),Y.rotation.y=t.seed*Math.PI,Y.updateMatrix(),j.setMatrixAt(o,Y.matrix)}),j.instanceMatrix.needsUpdate=!0,K.length&&j.computeBoundingSphere(),i.add(j);const Be=[],Ne=[],ke=[];let Oe=0;if(x.venue)for(const t of x.roads){const{metres:o,major:s}=at(t.properties.highway),r=o*b,n=Ie(t.properties.osmId||JSON.stringify(t.coordinates));let a=0;for(let v=1;v<t.coordinates.length;v+=1){const c=H(t.coordinates[v-1]),g=H(t.coordinates[v]),z=Math.hypot(g.x-c.x,g.z-c.z);if(z<1e-7)continue;const D=-(g.z-c.z)/z*r/2,U=(g.x-c.x)/z*r/2,G=a+z/b;for(const[B,u,d]of[[c,1,a],[c,-1,a],[g,1,G],[g,1,G],[c,-1,a],[g,-1,G]])Be.push(B.x+D*u,.005,B.z+U*u),Ne.push(B.x,.005,B.z),ke.push(d,u,n,s);Oe+=1,a=G}}const J=p(new e.BufferGeometry);J.setAttribute("position",new e.Float32BufferAttribute(Be,3)),J.setAttribute("aCenter",new e.Float32BufferAttribute(Ne,3)),J.setAttribute("aRoad",new e.Float32BufferAttribute(ke,4));const Ke=p(new e.ShaderMaterial({uniforms:{...M,uGlow:{value:0}},vertexShader:Ue,fragmentShader:qe,transparent:!0,depthWrite:!1,side:e.DoubleSide})),We=new e.Mesh(J,Ke);We.name="gis-streets-narrowing-to-vectors",i.add(We);const ne=new e.Mesh(J,p(new e.ShaderMaterial({uniforms:{...M,uGlow:{value:1}},vertexShader:Ue,fragmentShader:qe,transparent:!0,depthWrite:!1,blending:e.AdditiveBlending,side:e.DoubleSide})));ne.name="gis-street-light-spill",ne.position.y=.001,i.add(ne);const _=new e.Group;if(_.name="geographic-venue-anchor",x.venue){const t=H(x.venue);_.position.set(t.x,ce,t.z)}i.add(_);const fe=p(new e.MeshBasicMaterial({color:"#eccb99",transparent:!0,opacity:0,depthWrite:!1})),Z=new e.Mesh(p(new e.RingGeometry(.075,.084,48)),fe);Z.rotation.x=-Math.PI/2,Z.name="venue-ring",_.add(Z);const he=p(new e.MeshBasicMaterial({color:"#ffdfaa",transparent:!0,opacity:0,depthWrite:!1})),ve=new e.Mesh(p(new e.SphereGeometry(.022,12,8)),he);ve.name="venue-light",_.add(ve);const je={uPresence:{value:0},uPaper:M.uPaper},Q=new e.Mesh(p(new e.PlaneGeometry(.62,.62)),p(new e.ShaderMaterial({uniforms:je,vertexShader:"varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",fragmentShader:pt,transparent:!0,depthWrite:!1,side:e.DoubleSide})));Q.name="venue-pool-of-light",Q.rotation.x=-Math.PI/2,Z.position.y=ve.position.y=.035,Q.position.y=Z.position.y-.001,_.add(Q);const Ve=Object.freeze({buildings:pe.length,roads:x.roads.length,roadSegments:Oe,buildingTriangles:W.length/9,rooftopInstances:K.length,drawCalls:11,metresToWorld:b,origin:x.venue?.slice()||null,source:m?.metadata?.copyright||"© OpenStreetMap contributors",sourceUrl:m?.metadata?.license||"https://www.openstreetmap.org/copyright",heightNote:m?.metadata?.heightNote||"OSM heights where supplied; otherwise diagrammatic estimates, not surveyed."});i.userData.stats=Ve;function Le(t={}){if(L)return;const o=T(t.cityProgress),s=A||t.reducedMotion,r=N(.09,.46,o)*(1-N(.69,.95,o)),n=N(.69,.97,o);P=N(.32,.91,o),be=s?0:T(t.pointer?.x,-1,1),M.uTime.value=t.started&&!s&&Number(t.time)||0,M.uNight.value=r,M.uAtmosphereColor.value.copy(h.dusk).lerp(h.navy,r),M.uFogDensity.value=f(.14,.17,r),M.uPaper.value=n,M.uFlatten.value=P,i.visible=!!x.venue;const a=1-P;X.morphTargetInfluences&&(X.morphTargetInfluences[0]=P),te.scale.y=a,te.position.y=V*P,j.scale.y=a,j.visible=P<.94,I.color.copy(h.buildingDusk).lerp(h.buildingNight,r).lerp(h.buildingPaper,n),I.roughness=f(.72,.98,P),I.metalness=f(.19,.02,P),$.color.copy(h.lineNight).lerp(h.linePaper,n),$.opacity=f(.045,f(.55,1,n),P),ae.opacity=1-N(.52,.88,o),ge.opacity=.48*(1-P),oe.visible=ge.opacity>0,q.intensity=f(f(1.7,1.45,r),2.05,n),q.color.copy(h.skyBlueHour).lerp(h.skyPaper,n),q.groundColor.copy(h.groundBlueHour).lerp(h.groundPaper,n),k.intensity=f(f(1.4,.9,r),1.65,n),k.color.set(n>.5?"#fff2db":"#a9bfd7"),O.intensity=f(.48,.32,r)*(1-n*.6),O.color.copy(h.bounceBlueHour).lerp(h.bouncePaper,n);const v=N(.51,.87,o);_.visible=v>0,_.position.y=ce*a+V*P;const c=s||!t.started?1:1+Math.sin(M.uTime.value*.8)*.024;Q.scale.setScalar(c),fe.opacity=v*.87,he.opacity=v,fe.color.copy(h.lampDusk).lerp(h.lampPaper,n),he.color.copy(h.lampDusk).lerp(h.lampPaper,n),je.uPresence.value=v,ne.visible=P<.99}function Xe(t=0,o=1,s){const r=T(t),n=N(.86,1.6,Math.max(.2,Number(o)||1)),a=N(0,1,r**.72),v=Math.sin(a*Math.PI)*f(.85,-.7,n),c=`${Math.round(o*1e3)/1e3}:${Math.round(s||0)}`;ue.has(c)||ue.set(c,it(m,o,s));const g=ue.get(c),z=g.centerEast*b,D=-8-g.centerNorth*b,U=f(50,44,n),G=g.metresHigh*b/(2*Math.tan(U*Math.PI/360))+V;return{position:[f(0,z,a)+v+be*.025*(1-a),f(.2,G,a),f(-3.4,D,a)],target:[f(0,z,a),f(.2,0,a),f(-8,D,a)],fov:f(f(47,42,n),U,a),up:[0,(1-a)/Math.hypot(1-a,a),-a/Math.hypot(1-a,a)]}}const F=new e.Vector3;function re(t,o,s){const r=F.toArray();return F.project(t),{x:(F.x*.5+.5)*o,y:(-F.y*.5+.5)*s,visible:i.visible&&F.z>-1&&F.z<1&&Math.abs(F.x)<1.1&&Math.abs(F.y)<1.1,world:r}}function $e(t,o,s){return L||!x.venue||!t?.isCamera||o<=0||s<=0?null:(t.updateWorldMatrix(!0,!1),_.getWorldPosition(F),re(t,o,s))}function Ye(t,o,s,r){if(L||!x.venue||!o?.isCamera||s<=0||r<=0)return null;const n=typeof t=="number"?t:Number(t?.east)||0,a=typeof t=="number"?0:Number(t?.north)||0;if(!Number.isFinite(n)||!Number.isFinite(a))return null;i.updateWorldMatrix(!0,!1),o.updateWorldMatrix(!0,!1),F.set(n*b,V,-a*b),i.localToWorld(F);const v=re(o,s,r);F.set(0,V,0),i.localToWorld(F);const c=re(o,s,r);return{...v,origin:{x:c.x,y:c.y},pixels:Math.hypot(v.x-c.x,v.y-c.y),metres:Math.hypot(n,a)}}function Je(t,o,s){return L||!x.venue||!t?.isCamera||o<=0||s<=0?[]:(i.updateWorldMatrix(!0,!1),t.updateWorldMatrix(!0,!1),xe.map(r=>(F.set(r.east*b,V,-r.north*b),i.localToWorld(F),{...r,...re(t,o,s)})))}function Ze(){L||(L=!0,se.forEach(t=>t.dispose()),se.clear(),i.clear(),i.removeFromParent())}return Le(),{group:i,update:Le,cameraPose:Xe,projectVenue:$e,projectLocalOffset:Ye,projectLandmarks:Je,dispose:Ze,stats:Ve}}export{vt as createCity};
