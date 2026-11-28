/* Complex-number helpers for the imaginary-number experiment; no DOM dependencies. */
(() => {
  const C = (re, im = 0) => ({re, im});
  const clean = v => Math.abs(v) < 1e-12 ? 0 : v;
  const add = (p, q) => C(p.re + q.re, p.im + q.im);
  const mul = (p, q) => C(clean(p.re * q.re - p.im * q.im), clean(p.re * q.im + p.im * q.re));
  // r·(cos θ + i sin θ) with θ in degrees, so 90° steps land exactly on the axes.
  const polar = (r, deg) => { const t = deg * Math.PI / 180; return C(clean(r * Math.cos(t)), clean(r * Math.sin(t))); };
  // Multiplying by these numbers is a pure rotation by `angle` degrees.
  const MULTIPLIERS = {
    '-1': {value: C(-1, 0), angle: 180, label: '(−1)'},
    'i': {value: C(0, 1), angle: 90, label: 'i'},
    '-i': {value: C(0, -1), angle: -90, label: '(−i)'}
  };
  // f(x) = x² + c for x = a + bi: (a² − b² + c) + 2ab·i
  const quadratic = (x, c) => C(clean(x.re * x.re - x.im * x.im + c), clean(2 * x.re * x.im));
  function quadraticRoots(c) {
    if (Math.abs(c) < 1e-12) return [C(0)];
    const s = Math.sqrt(Math.abs(c));
    return c < 0 ? [C(-s), C(s)] : [C(0, -s), C(0, s)];
  }
  function format(z, digits = 3) {
    const re = Number(clean(z.re).toFixed(digits)) || 0, im = Number(clean(z.im).toFixed(digits)) || 0;
    const num = v => String(Math.abs(v)), imag = v => Math.abs(v) === 1 ? 'i' : num(v) + 'i';
    if (im === 0) return (re < 0 ? '−' : '') + num(re);
    if (re === 0) return (im < 0 ? '−' : '') + imag(im);
    return (re < 0 ? '−' : '') + num(re) + (im < 0 ? ' − ' : ' + ') + imag(im);
  }
  MathRoom.models.complex = {C, add, mul, polar, quadratic, quadraticRoots, format, MULTIPLIERS};
})();
