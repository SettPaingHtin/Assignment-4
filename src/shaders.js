const VERT_SRC = `
attribute vec3 aPos;
attribute vec3 aNorm;

uniform mat4 uProj;
uniform mat4 uView;
uniform mat4 uModel;
uniform mat3 uNormMat;
uniform vec3 uLightPos;
uniform vec3 uSpotPos;

varying vec3 vNorm;
varying vec3 vLightVec;
varying vec3 vSpotVec;
varying vec3 vViewVec;
varying vec3 vWorldPos;

void main() {
  vec4 world  = uModel * vec4(aPos, 1.0);
  vWorldPos   = world.xyz;
  vNorm       = normalize(uNormMat * aNorm);
  vLightVec   = uLightPos - world.xyz;
  vSpotVec    = uSpotPos  - world.xyz;
  vViewVec    = -world.xyz;
  gl_Position = uProj * uView * world;
}`;

const FRAG_SRC = `
precision mediump float;

varying vec3 vNorm;
varying vec3 vLightVec;
varying vec3 vSpotVec;
varying vec3 vViewVec;
varying vec3 vWorldPos;

uniform vec3  uDiffuse;
uniform vec3  uLightColor;
uniform float uAmbient;
uniform float uSpecPow;
uniform int   uLightOn;
uniform int   uSpotOn;
uniform int   uNormVis;
uniform vec3  uSpotDir;
uniform float uSpotCutoff;

vec3 phong(vec3 N, vec3 L, vec3 V, vec3 diff, vec3 lc) {
  float d  = max(dot(N, normalize(L)), 0.0);
  vec3  R  = reflect(-normalize(L), N);
  float s  = pow(max(dot(normalize(V), R), 0.0), uSpecPow);
  return lc * (diff * d + vec3(s * 0.5));
}

void main() {
  vec3 N = normalize(vNorm);

  if (uNormVis == 1) {
    gl_FragColor = vec4(N * 0.5 + 0.5, 1.0);
    return;
  }

  vec3 col = uDiffuse * uAmbient;

  if (uLightOn == 1) {
    col += phong(N, vLightVec, vViewVec, uDiffuse, uLightColor);
  }

  if (uSpotOn == 1) {
    vec3  SL    = normalize(vSpotVec);
    float theta = dot(SL, -normalize(uSpotDir));
    if (theta > uSpotCutoff) {
      float edge = clamp((theta - uSpotCutoff) / 0.05, 0.0, 1.0);
      vec3  sc   = phong(N, vSpotVec, vViewVec, uDiffuse, vec3(0.4, 0.7, 1.0));
      col += sc * edge;
    }
  }

  gl_FragColor = vec4(col, 1.0);
}`;

function compileShader(gl, src, type) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error('Shader compile error:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl) {
  const vs   = compileShader(gl, VERT_SRC, gl.VERTEX_SHADER);
  const fs   = compileShader(gl, FRAG_SRC, gl.FRAGMENT_SHADER);
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error('Program link error:', gl.getProgramInfoLog(prog));
    return null;
  }
  return prog;
}

function getLocations(gl, prog) {
  return {
    aPos:        gl.getAttribLocation(prog,  'aPos'),
    aNorm:       gl.getAttribLocation(prog,  'aNorm'),
    uProj:       gl.getUniformLocation(prog, 'uProj'),
    uView:       gl.getUniformLocation(prog, 'uView'),
    uModel:      gl.getUniformLocation(prog, 'uModel'),
    uNormMat:    gl.getUniformLocation(prog, 'uNormMat'),
    uLightPos:   gl.getUniformLocation(prog, 'uLightPos'),
    uSpotPos:    gl.getUniformLocation(prog, 'uSpotPos'),
    uSpotDir:    gl.getUniformLocation(prog, 'uSpotDir'),
    uSpotCutoff: gl.getUniformLocation(prog, 'uSpotCutoff'),
    uDiffuse:    gl.getUniformLocation(prog, 'uDiffuse'),
    uLightColor: gl.getUniformLocation(prog, 'uLightColor'),
    uAmbient:    gl.getUniformLocation(prog, 'uAmbient'),
    uSpecPow:    gl.getUniformLocation(prog, 'uSpecPow'),
    uLightOn:    gl.getUniformLocation(prog, 'uLightOn'),
    uSpotOn:     gl.getUniformLocation(prog, 'uSpotOn'),
    uNormVis:    gl.getUniformLocation(prog, 'uNormVis'),
  };
}
