// Project free-floating points through a moving perspective camera.
export function createStars(parent: HTMLElement) {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    premultipliedAlpha: false,
  })
  if (!gl) throw Error('Static sky')
  const program = gl.createProgram()!
  function shader(type: number, source: string) {
    const shader = gl!.createShader(type)!
    gl!.shaderSource(shader, source)
    gl!.compileShader(shader)
    gl!.attachShader(program, shader)
    gl!.deleteShader(shader)
  }
  shader(
    gl.VERTEX_SHADER,
    `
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
  }`,
  )
  shader(
    gl.FRAGMENT_SHADER,
    `
  precision mediump float;
  varying float light,stretch;
  void main(){
    vec2 v=gl_PointCoord*2.-1.;
    v.x*=1.+stretch;
    gl_FragColor=vec4(.76,.86,1.,light*max(0.,1.-length(v)));
  }`,
  )
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error('Static sky')
  gl.useProgram(program)
  const count = innerWidth < 750 ? 430 : 1650
  const data = new Float32Array(count * 3)
  let seed = 941
  for (let i = 0; i < data.length; i++)
    data[i] = ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
  const location = gl.getAttribLocation(program, 'star')
  gl.enableVertexAttribArray(location)
  gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 0, 0)
  const camera = gl.getUniformLocation(program, 'camera')
  let ratio = 1
  function resize() {
    ratio = Math.min(1.5, devicePixelRatio)
    canvas.width = innerWidth * ratio
    canvas.height = innerHeight * ratio
    gl!.viewport(0, 0, canvas.width, canvas.height)
  }
  resize()
  parent.prepend(canvas)
  return {
    resize,
    render(p: number, speed: number, time: number) {
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform4f(camera, p, time, speed, ratio)
      gl.drawArrays(gl.POINTS, 0, count)
    },
    dispose() {
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      canvas.remove()
    },
  }
}
