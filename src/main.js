function main() {
  const canvas = document.getElementById('c');
  const gl     = canvas.getContext('webgl');

  if (!gl) {
    canvas.insertAdjacentHTML('afterend', '<p style="color:red;padding:20px">WebGL not supported in this browser.</p>');
    return;
  }

  const prog = createProgram(gl);
  if (!prog) return;
  gl.useProgram(prog);

  const loc = getLocations(gl, prog);

  const meshes = {
    cube:     buildCube(gl),
    sphere:   buildSphere(gl, 32, 32),
    sphere2:  buildSphere(gl, 24, 24),
    lcube:    buildCube(gl),
    ground:   buildGround(gl),
    wallBack: buildWall(gl, -6,-1,-6,  6,-1,-6,  6,5,-6, -6,5,-6,  0,0,1),
    wallLeft: buildWall(gl, -6,-1,-6, -6,-1,6,  -6,5,6,  -6,5,-6,  1,0,0),
  };

  initControls();

  const render = createRenderer(gl, loc, meshes);
  requestAnimationFrame(render);
}

window.addEventListener('load', main);
