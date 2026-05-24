function drawMesh(gl, loc, mesh, model, diffuse) {
  gl.uniformMatrix4fv(loc.uModel,   false, model);
  gl.uniformMatrix3fv(loc.uNormMat, false, Mat4.normalMatrix(model));
  gl.uniform3fv(loc.uDiffuse, diffuse);

  gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vBuf);
  gl.enableVertexAttribArray(loc.aPos);
  gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 0, 0);

  gl.bindBuffer(gl.ARRAY_BUFFER, mesh.nBuf);
  gl.enableVertexAttribArray(loc.aNorm);
  gl.vertexAttribPointer(loc.aNorm, 3, gl.FLOAT, false, 0, 0);

  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.idxBuf);
  gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
}

function setLightingUniforms(gl, loc, lx, ly, lz, spotPos) {
  gl.uniform3f(loc.uLightPos,   lx, ly, lz);
  gl.uniform3f(loc.uLightColor, state.lightR2, state.lightG, state.lightB);
  gl.uniform1f(loc.uAmbient,    0.12);
  gl.uniform1f(loc.uSpecPow,    32);
  gl.uniform1i(loc.uLightOn,    state.lightOn  ? 1 : 0);
  gl.uniform1i(loc.uSpotOn,     state.spotOn   ? 1 : 0);
  gl.uniform1i(loc.uNormVis,    state.normVis  ? 1 : 0);
  gl.uniform3fv(loc.uSpotPos,   spotPos);
  gl.uniform3f(loc.uSpotDir,    0, -1, 0);
  gl.uniform1f(loc.uSpotCutoff, Math.cos(state.spotAngle * Math.PI / 180));
}

function drawLightMarker(gl, loc, mesh, x, y, z, color) {
  gl.uniform1i(loc.uLightOn, 0);
  gl.uniform1i(loc.uSpotOn,  0);
  gl.uniform1i(loc.uNormVis, 0);
  const m = Mat4.scale(Mat4.translate(Mat4.identity(), x, y, z), 0.15, 0.15, 0.15);
  drawMesh(gl, loc, mesh, m, color);
  gl.uniform1i(loc.uLightOn, state.lightOn ? 1 : 0);
  gl.uniform1i(loc.uSpotOn,  state.spotOn  ? 1 : 0);
  gl.uniform1i(loc.uNormVis, state.normVis ? 1 : 0);
}

function createRenderer(gl, loc, meshes) {
  let last = null;

  return function render(ts) {
    if (!last) last = ts;
    const dt = (ts - last) / 1000;
    last = ts;

    if (state.animate) {
      state.lightAngle = (state.lightAngle + state.animSpeed * dt * 30) % 360;
    }

    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    gl.clearColor(0.05, 0.05, 0.08, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);

    const proj    = Mat4.perspective(Math.PI / 4, gl.canvas.width / gl.canvas.height, 0.1, 100);
    const camRad  = state.camAngle * Math.PI / 180;
    const view    = Mat4.lookAt(
      Math.cos(camRad) * 10, state.camH, Math.sin(camRad) * 10,
      0, 0, 0
    );

    const lRad    = state.lightAngle * Math.PI / 180;
    const lx      = Math.cos(lRad) * state.lightR;
    const lz      = Math.sin(lRad) * state.lightR;
    const ly      = state.lightY;
    const spotPos = new Float32Array([0, 5, 0]);

    gl.uniformMatrix4fv(loc.uProj, false, proj);
    gl.uniformMatrix4fv(loc.uView, false, view);
    setLightingUniforms(gl, loc, lx, ly, lz, spotPos);

    drawMesh(gl, loc, meshes.ground,   Mat4.identity(), [0.15, 0.45, 0.10]);
    drawMesh(gl, loc, meshes.wallBack, Mat4.identity(), [0.50, 0.38, 0.22]);
    drawMesh(gl, loc, meshes.wallLeft, Mat4.identity(), [0.45, 0.34, 0.20]);

    let m;
    m = Mat4.scale(Mat4.translate(Mat4.identity(),  0.0, 0.0, 0.0), 1.2, 1.2, 1.2);
    drawMesh(gl, loc, meshes.sphere,  m, [0.80, 0.15, 0.05]);

    m = Mat4.scale(Mat4.translate(Mat4.identity(), -2.5, 0.0, 1.0), 0.7, 0.7, 0.7);
    drawMesh(gl, loc, meshes.sphere2, m, [0.15, 0.35, 0.75]);

    m = Mat4.scale(Mat4.translate(Mat4.identity(),  2.5, 0.0, 0.5), 0.9, 0.9, 0.9);
    drawMesh(gl, loc, meshes.cube,    m, [0.60, 0.55, 0.10]);

    drawLightMarker(gl, loc, meshes.lcube, lx, ly, lz,
      [state.lightR2, state.lightG, state.lightB]);
    drawLightMarker(gl, loc, meshes.lcube, spotPos[0], spotPos[1], spotPos[2],
      [0.4, 0.7, 1.0]);

    requestAnimationFrame(render);
  };
}
