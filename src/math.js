const Mat4 = {
  identity() {
    return new Float32Array([
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1,
    ]);
  },

  multiply(a, b) {
    const r = new Float32Array(16);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++)
        for (let k = 0; k < 4; k++)
          r[i * 4 + j] += a[i * 4 + k] * b[k * 4 + j];
    return r;
  },

  perspective(fov, aspect, near, far) {
    const f = 1 / Math.tan(fov / 2);
    const r = new Float32Array(16);
    r[0]  = f / aspect;
    r[5]  = f;
    r[10] = (far + near) / (near - far);
    r[11] = -1;
    r[14] = (2 * far * near) / (near - far);
    return r;
  },

  lookAt(ex, ey, ez, cx, cy, cz) {
    const fx = cx - ex, fy = cy - ey, fz = cz - ez;
    const fl = Math.sqrt(fx * fx + fy * fy + fz * fz);
    const fxn = fx / fl, fyn = fy / fl, fzn = fz / fl;

    const upx = 0, upy = 1, upz = 0;
    const rx = fyn * upz - fzn * upy;
    const ry = fzn * upx - fxn * upz;
    const rz = fxn * upy - fyn * upx;
    const rl = Math.sqrt(rx * rx + ry * ry + rz * rz) || 1;
    const rxn = rx / rl, ryn = ry / rl, rzn = rz / rl;

    const ux = ryn * fzn - rzn * fyn;
    const uy = rzn * fxn - rxn * fzn;
    const uz = rxn * fyn - ryn * fxn;

    const m = new Float32Array(16);
    m[0]  =  rxn; m[4]  =  ryn; m[8]  =  rzn;
    m[1]  =  ux;  m[5]  =  uy;  m[9]  =  uz;
    m[2]  = -fxn; m[6]  = -fyn; m[10] = -fzn;
    m[12] = -(rxn * ex + ryn * ey + rzn * ez);
    m[13] = -(ux  * ex + uy  * ey + uz  * ez);
    m[14] =  (fxn * ex + fyn * ey + fzn * ez);
    m[15] = 1;
    return m;
  },

  translate(m, tx, ty, tz) {
    const t = Mat4.identity();
    t[12] = tx; t[13] = ty; t[14] = tz;
    return Mat4.multiply(m, t);
  },

  scale(m, sx, sy, sz) {
    const s = Mat4.identity();
    s[0] = sx; s[5] = sy; s[10] = sz;
    return Mat4.multiply(m, s);
  },

  normalMatrix(m) {
    const a = m[0], b = m[1], c = m[2];
    const d = m[4], e = m[5], f = m[6];
    const g = m[8], h = m[9], k = m[10];
    const det = a * (e * k - f * h) - b * (d * k - f * g) + c * (d * h - e * g);
    const inv = 1 / det;
    return new Float32Array([
      (e * k - f * h) * inv, (c * h - b * k) * inv, (b * f - c * e) * inv,
      (f * g - d * k) * inv, (a * k - c * g) * inv, (c * d - a * f) * inv,
      (d * h - e * g) * inv, (b * g - a * h) * inv, (a * e - b * d) * inv,
    ]);
  },
};
