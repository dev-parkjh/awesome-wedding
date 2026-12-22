import{n as tt,s as ot,m as at,a as rt,M as nt,g as it,b as st}from"./cityPainter-X8ayrcdD.js";import"./opening-Dtd2NdEP.js";const M=.007,V=.005,T=(e,F=0,v=1)=>Math.max(F,Math.min(v,Number(e)||0)),y=(e,F,v)=>e+(F-e)*v,B=(e,F,v)=>{const D=T((v-e)/(F-e));return D*D*(3-2*D)},Ie=e=>{let F=2166136261;for(const v of String(e))F=Math.imul(F^v.charCodeAt(0),16777619);return(F>>>0)/4294967295},lt=`
  varying vec3 vDirection;
  void main() {
    vDirection = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    // Fill only samples the opaque ground left at the far depth. Keep w
    // unchanged so the perspective interpolation at the horizon is identical.
    gl_Position.z = gl_Position.w;
  }
`,ct=`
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
`,ut=`
  varying vec2 vGround;
  varying vec3 vGroundView;
  void main() {
    vGround = position.xz;
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vGroundView = view.xyz;
    gl_Position = projectionMatrix * view;
  }
`,pt=`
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
`,dt=`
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
`;function mt(e){return e.reduce((F,v,D)=>{const w=e[(D+1)%e.length];return F+v.x*w.z-w.x*v.z},0)/2}function gt(e,F){const v=parseFloat(e.height),D=parseFloat(e["building:levels"]);return T(v||D*3.2||(e.building==="commercial"?22:12+F*12),3,260)}function vt({THREE:e,quality:F="high",geography:v,reducedMotion:D=!1}={}){if(!e?.Group)throw new TypeError("createCity requires the shared THREE module.");const w=tt(v),xe=ot(v),n=new e.Group;n.name="film-city-shared-geography",n.position.set(0,0,-8),n.visible=!1;const se=new Set,d=t=>(se.add(t),t),le=F!=="high";let I=!1,ce=0,be,ue=0,k;const H=t=>{const a=it(t[0],t[1],w.venue);return{x:a.x*M,z:a.z*M}},P={uTime:{value:0},uNight:{value:0},uPaper:{value:0},uFlatten:{value:0},uAtmosphereColor:{value:new e.Color("#223b50")},uFogDensity:{value:.14}},x={dusk:new e.Color("#263d50"),navy:new e.Color("#142b40"),buildingDusk:new e.Color("#6d8497"),buildingNight:new e.Color("#536e88"),buildingPaper:new e.Color("#ddd3c4"),lineNight:new e.Color("#91a1aa"),linePaper:new e.Color("#b19e84"),lampDusk:new e.Color("#ffd1a0"),lampPaper:new e.Color("#ab7948"),skyBlueHour:new e.Color("#a0b9d1"),skyPaper:new e.Color("#a0b1c6"),groundBlueHour:new e.Color("#1c2835"),groundPaper:new e.Color("#302920"),bounceBlueHour:new e.Color("#bc8b64"),bouncePaper:new e.Color("#7b95bf")};n.userData.palette=x,n.userData.origin=w.venue,n.userData.metresToWorld=M,n.userData.landmarks=xe;const q=new e.HemisphereLight("#a0b9d1","#1c2835",1.7);q.name="city-sky-light";const O=new e.DirectionalLight("#a9bfd7",1.4);O.name="city-evening-sun",O.position.set(-4,5.2,-1),O.target.position.set(0,0,0);const W=new e.DirectionalLight("#bc8b64",.48);W.name="city-sky-bounce",W.position.set(4,2,3),W.target.position.set(0,0,0),n.add(q,O,O.target,W,W.target);const E=new e.Mesh(d(new e.SphereGeometry(70,24,12)),d(new e.ShaderMaterial({uniforms:P,vertexShader:lt,fragmentShader:ct,side:e.BackSide,depthWrite:!1})));E.name="seoul-dusk-sky",E.renderOrder=-9,E.frustumCulled=!1,n.add(E);const we=d(new e.PlaneGeometry(130,130));we.rotateX(-Math.PI/2);const ee=new e.Mesh(we,d(new e.ShaderMaterial({uniforms:P,vertexShader:ut,fragmentShader:pt})));ee.name="same-city-ground",ee.position.y=-.014,ee.renderOrder=-10,n.add(ee);const j=[],Me=[],Fe=[],Pe=[],Ce=[],Se=[],ze=[],Ae=[],_e=[],X=[],pe=[],De=(t,a,o,i,u=1,c=0)=>{j.push(...t),Me.push(...a),Fe.push(...o),Pe.push(i),Ce.push(u,u,u),Se.push(c)};if(w.venue)for(const t of w.buildings){const a=t.coordinates.map((p,h)=>{const l=p.map(H);return l.length>3&&Math.hypot(l[0].x-l.at(-1).x,l[0].z-l.at(-1).z)<1e-7&&l.pop(),mt(l)>0!=(h===0)&&l.reverse(),l}).filter(p=>p.length>=3);if(!a.length)continue;const o=t.properties||{},i=Ie(o.osmId||JSON.stringify(t.coordinates)),u=at(t,v?.metadata),c=u===1,g=c?-1-i:i,s=gt(o,i),r=s*M,f=j.length/3;c&&(ue=r);for(const p of a)for(let h=0;h<p.length;h+=1){const l=p[h],b=p[(h+1)%p.length],R=b.x-l.x,A=b.z-l.z,ie=Math.hypot(R,A);if(ie<1e-6)continue;const Re=[A/ie,0,-R/ie],ye=ie/M,Te=.78+i*.22,He=[[[l.x,0,l.z],[0,0,1]],[[l.x,r,l.z],[0,s,1]],[[b.x,0,b.z],[ye,0,1]],[[b.x,0,b.z],[ye,0,1]],[[l.x,r,l.z],[0,s,1]],[[b.x,r,b.z],[ye,s,1]]];for(const[Ee,et]of He)De(Ee,Re,et,g,Te,u);ze.push(l.x,r+.002,l.z,b.x,r+.002,b.z),Ae.push(u,u)}const S=a.map(p=>p.map(h=>new e.Vector2(h.x,-h.z))),m=e.ShapeUtils.triangulateShape(S[0],S.slice(1)),N=S.flat(),z=[];for(const p of m){let[h,l,b]=p.map(A=>N[A]);const R=(l.x-h.x)*(b.y-h.y)-(l.y-h.y)*(b.x-h.x);R<0&&([l,b]=[b,l]);for(const A of[h,l,b])De([A.x,r,-A.y],[0,1,0],[A.x/M,-A.y/M,0],g,.83+i*.17,u),_e.push(A.x,.001,-A.y);z.push({area:Math.abs(R)/2,x:(h.x+l.x+b.x)/3,z:-(h.y+l.y+b.y)/3})}z.sort((p,h)=>h.area-p.area);for(const p of c?[]:z.slice(0,le?1:2))p.area<.003||X.push({x:p.x,y:r,z:p.z,seed:i,size:Math.min(.035,Math.sqrt(p.area)*.15)});pe.push({osmId:o.osmId??null,start:f,count:j.length/3-f,heightMetres:s,isVenue:c,mapRole:u,heightSource:parseFloat(o.height)?"osm-height":parseFloat(o["building:levels"])?"osm-levels":"diagrammatic"})}const _=d(new e.BufferGeometry);_.setAttribute("position",new e.Float32BufferAttribute(j,3)),_.setAttribute("normal",new e.Float32BufferAttribute(Me,3)),_.setAttribute("aFacade",new e.Float32BufferAttribute(Fe,3)),_.setAttribute("aSeed",new e.Float32BufferAttribute(Pe,1)),_.setAttribute("aMapRole",new e.Float32BufferAttribute(Se,1)),_.setAttribute("color",new e.Float32BufferAttribute(Ce,3));const de=new Float32Array(j);for(let t=1;t<de.length;t+=3)de[t]=V;_.morphAttributes.position=[new e.Float32BufferAttribute(de,3)],j.length&&(_.computeBoundingBox(),_.computeBoundingSphere());const U=d(new e.MeshStandardMaterial({color:x.buildingDusk,roughness:.72,metalness:.19,vertexColors:!0,transparent:!0,polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:1}));U.onBeforeCompile=t=>{Object.assign(t.uniforms,P),t.uniforms.uWindowPitch={value:le?5.5:3.7},t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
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
    `)},U.customProgramCacheKey=()=>`film-city-facade-${le?"medium":"high"}`;const K=new e.Mesh(_,U);K.name="gis-buildings-to-map-footprints",K.userData.featureRanges=pe,n.add(K);const me=d(new e.BufferGeometry);me.setAttribute("position",new e.Float32BufferAttribute(ze,3)),me.setAttribute("aMapRole",new e.Float32BufferAttribute(Ae,1));const Y=d(new e.LineBasicMaterial({color:"#c3c3bb",transparent:!0,opacity:0,depthWrite:!1}));Y.onBeforeCompile=t=>{t.uniforms.uPaper=P.uPaper,t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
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
    `)},Y.customProgramCacheKey=()=>"film-city-outline-paper";const te=new e.LineSegments(me,Y);te.name="same-gis-roof-edges",n.add(te);const Ge=d(new e.BufferGeometry);Ge.setAttribute("position",new e.Float32BufferAttribute(_e,3));const ge=d(new e.MeshBasicMaterial({color:"#101b24",transparent:!0,opacity:0,depthWrite:!1})),oe=new e.Mesh(Ge,ge);oe.name="building-ground-contact",oe.position.set(.018,0,.032),n.add(oe);const ae=d(new e.MeshStandardMaterial({color:"#6b6e70",roughness:.86,metalness:.25,transparent:!0,opacity:0}));ae.onBeforeCompile=t=>{Object.assign(t.uniforms,P),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
      uniform vec3 uAtmosphereColor;
      uniform float uFogDensity;
      uniform float uFlatten;
    `).replace("#include <opaque_fragment>",`
      float haze = (1.0 - exp(-max(0.0, length(vViewPosition) - 2.0) * uFogDensity)) * (1.0 - uFlatten);
      outgoingLight = mix(outgoingLight, uAtmosphereColor, haze);
      #include <opaque_fragment>
    `)},ae.customProgramCacheKey=()=>"film-city-roof-atmosphere";const L=d(new e.InstancedMesh(d(new e.BoxGeometry(1,1,1)),ae,X.length));L.name="instanced-roof-details";const J=new e.Object3D;X.forEach((t,a)=>{J.position.set(t.x,t.y+t.size*.4,t.z),J.scale.set(t.size,t.size*.8,t.size*1.6),J.rotation.y=t.seed*Math.PI,J.updateMatrix(),L.setMatrixAt(a,J.matrix)}),L.instanceMatrix.needsUpdate=!0,X.length&&L.computeBoundingSphere(),n.add(L);const Be=[],Ne=[],ke=[];let Oe=0;if(w.venue)for(const t of w.roads){const{metres:a,major:o}=rt(t.properties.highway),i=a*M,u=Ie(t.properties.osmId||JSON.stringify(t.coordinates));let c=0;for(let g=1;g<t.coordinates.length;g+=1){const s=H(t.coordinates[g-1]),r=H(t.coordinates[g]),f=Math.hypot(r.x-s.x,r.z-s.z);if(f<1e-7)continue;const S=-(r.z-s.z)/f*i/2,m=(r.x-s.x)/f*i/2,N=c+f/M;for(const[z,p,h]of[[s,1,c],[s,-1,c],[r,1,N],[r,1,N],[s,-1,c],[r,-1,N]])Be.push(z.x+S*p,.005,z.z+m*p),Ne.push(z.x,.005,z.z),ke.push(h,p,u,o);Oe+=1,c=N}}const Z=d(new e.BufferGeometry);Z.setAttribute("position",new e.Float32BufferAttribute(Be,3)),Z.setAttribute("aCenter",new e.Float32BufferAttribute(Ne,3)),Z.setAttribute("aRoad",new e.Float32BufferAttribute(ke,4));const Xe=d(new e.ShaderMaterial({uniforms:{...P,uGlow:{value:0}},vertexShader:Ue,fragmentShader:qe,transparent:!0,depthWrite:!1,side:e.DoubleSide})),We=new e.Mesh(Z,Xe);We.name="gis-streets-narrowing-to-vectors",n.add(We);const re=new e.Mesh(Z,d(new e.ShaderMaterial({uniforms:{...P,uGlow:{value:1}},vertexShader:Ue,fragmentShader:qe,transparent:!0,depthWrite:!1,blending:e.AdditiveBlending,side:e.DoubleSide})));re.name="gis-street-light-spill",re.position.y=.001,n.add(re);const G=new e.Group;if(G.name="geographic-venue-anchor",w.venue){const t=H(w.venue);G.position.set(t.x,ue,t.z)}n.add(G);const fe=d(new e.MeshBasicMaterial({color:"#eccb99",transparent:!0,opacity:0,depthWrite:!1})),$=new e.Mesh(d(new e.RingGeometry(.075,.084,48)),fe);$.rotation.x=-Math.PI/2,$.name="venue-ring",G.add($);const he=d(new e.MeshBasicMaterial({color:"#ffdfaa",transparent:!0,opacity:0,depthWrite:!1})),ve=new e.Mesh(d(new e.SphereGeometry(.022,12,8)),he);ve.name="venue-light",G.add(ve);const je={uPresence:{value:0},uPaper:P.uPaper},Q=new e.Mesh(d(new e.PlaneGeometry(.62,.62)),d(new e.ShaderMaterial({uniforms:je,vertexShader:"varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",fragmentShader:dt,transparent:!0,depthWrite:!1,side:e.DoubleSide})));Q.name="venue-pool-of-light",Q.rotation.x=-Math.PI/2,$.position.y=ve.position.y=.035,Q.position.y=$.position.y-.001,G.add(Q);const Le=Object.freeze({buildings:pe.length,roads:w.roads.length,roadSegments:Oe,buildingTriangles:j.length/9,rooftopInstances:X.length,drawCalls:11,metresToWorld:M,origin:w.venue?.slice()||null,source:v?.metadata?.copyright||"© OpenStreetMap contributors",sourceUrl:v?.metadata?.license||"https://www.openstreetmap.org/copyright",heightNote:v?.metadata?.heightNote||"OSM heights where supplied; otherwise diagrammatic estimates, not surveyed."});n.userData.stats=Le;function Ve(t={},a=t.time){if(I)return!1;const o=T(t.cityProgress),i=D||t.reducedMotion,u=i?0:T(t.pointer?.x,-1,1),c=ce!==u&&o<1;ce=u;const g=t.started&&!i&&Number(a)||0;if(g!==P.uTime.value&&(P.uTime.value=g,Q.scale.setScalar(1+Math.sin(g*.8)*.024)),o===be)return c;be=o;const s=B(.09,.46,o)*(1-B(.69,.95,o)),r=B(.69,.97,o),f=B(.32,.91,o);P.uNight.value=s,P.uAtmosphereColor.value.copy(x.dusk).lerp(x.navy,s),P.uFogDensity.value=y(.14,.17,s),P.uPaper.value=r,P.uFlatten.value=f,n.visible=!!w.venue;const S=1-f;K.morphTargetInfluences&&(K.morphTargetInfluences[0]=f),te.scale.y=S,te.position.y=V*f,L.scale.y=S,L.visible=f<.94,U.color.copy(x.buildingDusk).lerp(x.buildingNight,s).lerp(x.buildingPaper,r),U.roughness=y(.72,.98,f),U.metalness=y(.19,.02,f),Y.color.copy(x.lineNight).lerp(x.linePaper,r),Y.opacity=y(.045,y(.55,1,r),f),ae.opacity=1-B(.52,.88,o),ge.opacity=.48*(1-f),oe.visible=ge.opacity>0,q.intensity=y(y(1.7,1.45,s),2.05,r),q.color.copy(x.skyBlueHour).lerp(x.skyPaper,r),q.groundColor.copy(x.groundBlueHour).lerp(x.groundPaper,r),O.intensity=y(y(1.4,.9,s),1.65,r),O.color.set(r>.5?"#fff2db":"#a9bfd7"),W.intensity=y(.48,.32,s)*(1-r*.6),W.color.copy(x.bounceBlueHour).lerp(x.bouncePaper,r);const m=B(.51,.87,o);return G.visible=m>0,G.position.y=ue*S+V*f,fe.opacity=m*.87,he.opacity=m,fe.color.copy(x.lampDusk).lerp(x.lampPaper,r),he.color.copy(x.lampDusk).lerp(x.lampPaper,r),je.uPresence.value=m,re.visible=f<.99,!0}function Ke(t,a,o){if(k&&k.aspect===t&&k.viewportWidth===a&&k.openingAspect===o)return k;const i=B(.86,1.6,Math.max(.2,Number(t)||1)),u=B(.86,1.6,Math.max(.2,Number(o)||1)),c=st(v,t,a),g=y(50,44,i);return k={aspect:t,openingAspect:o,viewportWidth:a,mapFov:g,mapX:c.centerEast*M,mapZ:-8-c.centerNorth*M,mapAltitude:c.metresHigh*M/(2*Math.tan(g*Math.PI/360))+V,startFov:y(47,42,u),orbitRadius:y(.85,-.7,u)},k}function Ye(t=0,a=1,o,i=a){const u=T(t),{mapX:c,mapZ:g,mapFov:s,mapAltitude:r,startFov:f,orbitRadius:S}=Ke(a,o,i),m=B(0,1,u**.72),N=Math.sin(m*Math.PI)*S,z=Math.hypot(1-m,m);return{position:[y(0,c,m)+N+ce*.025*(1-m),y(.2,r,m),y(-3.4,g,m)],target:[y(0,c,m),y(.2,0,m),y(-8,g,m)],fov:y(f,s,m),up:[0,(1-m)/z,-m/z]}}const C=new e.Vector3;function ne(t,a,o){const i=C.toArray();return C.project(t),{x:(C.x*.5+.5)*a,y:(-C.y*.5+.5)*o,visible:n.visible&&C.z>-1&&C.z<1&&Math.abs(C.x)<1.1&&Math.abs(C.y)<1.1,world:i}}function Je(t,a,o){return I||!w.venue||!t?.isCamera||a<=0||o<=0?null:(t.updateWorldMatrix(!0,!1),G.getWorldPosition(C),ne(t,a,o))}function Ze(t,a,o,i){if(I||!w.venue||!a?.isCamera||o<=0||i<=0)return null;const u=typeof t=="number"?t:Number(t?.east)||0,c=typeof t=="number"?0:Number(t?.north)||0;if(!Number.isFinite(u)||!Number.isFinite(c))return null;n.updateWorldMatrix(!0,!1),a.updateWorldMatrix(!0,!1),C.set(u*M,V,-c*M),C.applyMatrix4(n.matrixWorld);const g=ne(a,o,i);C.set(0,V,0),C.applyMatrix4(n.matrixWorld);const s=ne(a,o,i);return{...g,origin:{x:s.x,y:s.y},pixels:Math.hypot(g.x-s.x,g.y-s.y),metres:Math.hypot(u,c)}}function $e(t,a,o){return I||!w.venue||!t?.isCamera||a<=0||o<=0?[]:(n.updateWorldMatrix(!0,!1),t.updateWorldMatrix(!0,!1),xe.map(i=>(C.set(i.east*M,V,-i.north*M),C.applyMatrix4(n.matrixWorld),{...i,...ne(t,a,o)})))}function Qe(){I||(I=!0,se.forEach(t=>t.dispose()),se.clear(),n.clear(),n.removeFromParent())}return Ve(),{group:n,update:Ve,cameraPose:Ye,projectVenue:Je,projectLocalOffset:Ze,projectLandmarks:$e,dispose:Qe,stats:Le}}export{vt as createCity};
