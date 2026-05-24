function makeBuf(gl, data) {
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  return buf;
}

function makeIdxBuf(gl, data) {
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(data), gl.STATIC_DRAW);
  return buf;
}

function buildCube(gl) {
  const verts = [], norms = [], idx = [];

  const faces = [
    [[ -.5,-.5, .5],[ .5,-.5, .5],[ .5, .5, .5],[-.5, .5, .5],[0,0,1]],
    [[ .5,-.5,-.5],[-.5,-.5,-.5],[-.5, .5,-.5],[ .5, .5,-.5],[0,0,-1]],
    [[-.5,-.5,-.5],[ .5,-.5,-.5],[ .5,-.5, .5],[-.5,-.5, .5],[0,-1,0]],
    [[-.5, .5, .5],[ .5, .5, .5],[ .5, .5,-.5],[-.5, .5,-.5],[0,1,0]],
    [[-.5,-.5,-.5],[-.5,-.5, .5],[-.5, .5, .5],[-.5, .5,-.5],[-1,0,0]],
    [[ .5,-.5, .5],[ .5,-.5,-.5],[ .5, .5,-.5],[ .5, .5, .5],[1,0,0]],
  ];

  faces.forEach((face, fi) => {
    const base = fi * 4;
    for (let i = 0; i < 4; i++) {
      verts.push(...face[i]);
      norms.push(...face[4]);
    }
    idx.push(base, base+1, base+2, base, base+2, base+3);
  });

  return {
    vBuf:  makeBuf(gl, verts),
    nBuf:  makeBuf(gl, norms),
    idxBuf: makeIdxBuf(gl, idx),
    count: idx.length,
  };
}

function buildSphere(gl, stacks, slices) {
  const verts = [], norms = [], idx = [];

  for (let i = 0; i <= stacks; i++) {
    const phi = Math.PI * i / stacks;
    for (let j = 0; j <= slices; j++) {
      const theta = 2 * Math.PI * j / slices;
      const x = Math.sin(phi) * Math.cos(theta);
      const y = Math.cos(phi);
      const z = Math.sin(phi) * Math.sin(theta);
      verts.push(x, y, z);
      norms.push(x, y, z);
    }
  }

  for (let i = 0; i < stacks; i++) {
    for (let j = 0; j < slices; j++) {
      const a = i * (slices + 1) + j;
      const b = a + slices + 1;
      idx.push(a, b, a+1, b, b+1, a+1);
    }
  }

  return {
    vBuf:  makeBuf(gl, verts),
    nBuf:  makeBuf(gl, norms),
    idxBuf: makeIdxBuf(gl, idx),
    count: idx.length,
  };
}

function buildGround(gl) {
  const verts = [-6,-1,-6,  6,-1,-6,  6,-1,6,  -6,-1,6];
  const norms = [0,1,0, 0,1,0, 0,1,0, 0,1,0];
  return {
    vBuf:  makeBuf(gl, verts),
    nBuf:  makeBuf(gl, norms),
    idxBuf: makeIdxBuf(gl, [0,1,2, 0,2,3]),
    count: 6,
  };
}

function buildWall(gl, x0,y0,z0, x1,y1,z1, x2,y2,z2, x3,y3,z3, nx,ny,nz) {
  const verts = [x0,y0,z0, x1,y1,z1, x2,y2,z2, x3,y3,z3];
  const norms = [nx,ny,nz, nx,ny,nz, nx,ny,nz, nx,ny,nz];
  return {
    vBuf:  makeBuf(gl, verts),
    nBuf:  makeBuf(gl, norms),
    idxBuf: makeIdxBuf(gl, [0,1,2, 0,2,3]),
    count: 6,
  };
}
