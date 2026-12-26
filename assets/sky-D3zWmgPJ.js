function v(g){const t=document.createElement("canvas"),e=t.getContext("webgl",{alpha:!0,antialias:!1,premultipliedAlpha:!1});if(!e)throw Error("Static sky");const r=e.createProgram();function s(a,c){const o=e.createShader(a);e.shaderSource(o,c),e.compileShader(o),e.attachShader(r,o),e.deleteShader(o)}if(s(e.VERTEX_SHADER,`
  attribute vec3 star;
  uniform vec4 camera;
  varying float light,stretch;
  void main(){
    float z=.18+fract(star.z-camera.x*.21);
    vec2 pos=(star.xy+vec2(.09*sin(camera.x*3.),camera.x*.32))/z;
    pos=mod(pos+1.,2.)-1.;
    light=(.6+.35*sin(star.x*119.+camera.y*.0008))*smoothstep(.18,.29,z)*(1.-smoothstep(.92,1.18,z));
    stretch=step(.86,star.z)*min(3.,abs(camera.z)*80.);
    gl_PointSize=(.77/z+1.2)*camera.w*(1.+stretch);
    gl_Position=vec4(pos,0.,1.);
  }`),s(e.FRAGMENT_SHADER,`
  precision mediump float;
  varying float light,stretch;
  void main(){
    vec2 v=gl_PointCoord*2.-1.;
    v.x*=1.+stretch;
    gl_FragColor=vec4(.76,.86,1.,light*max(0.,1.-length(v)));
  }`),e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error("Static sky");e.useProgram(r);const l=innerWidth<750?430:1650,n=new Float32Array(l*3);let h=941;for(let a=0;a<n.length;a++)n[a]=(h=h*16807%2147483647)/2147483647*2-1;const m=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,m),e.bufferData(e.ARRAY_BUFFER,n,e.STATIC_DRAW);const d=e.getAttribLocation(r,"star");e.enableVertexAttribArray(d),e.vertexAttribPointer(d,3,e.FLOAT,!1,0,0);const p=e.getUniformLocation(r,"camera");let i=1;function f(){i=Math.min(1.5,devicePixelRatio),t.width=innerWidth*i,t.height=innerHeight*i,e.viewport(0,0,t.width,t.height)}return f(),g.prepend(t),{resize:f,render(a,c,o){e.clear(e.COLOR_BUFFER_BIT),e.uniform4f(p,a,o,c,i),e.drawArrays(e.POINTS,0,l)},dispose(){e.deleteBuffer(m),e.deleteProgram(r),t.remove()}}}export{v as createStars};
