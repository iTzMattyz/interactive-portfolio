/**
 * Analog touch joystick (also works with a mouse). Reports throttle (up = +1)
 * and steer (right = +1) in -1..1 via `onChange`. Uses Pointer Events so a
 * single code path covers touch and mouse. The DOM lives in index.html and is
 * shown only on touch devices (see CSS `body.touch.playing #joystick`).
 */
export function setupJoystick(onChange) {
  const base = document.getElementById('joystick');
  const knob = document.getElementById('joystick-knob');
  if (!base || !knob) return;

  let pointerId = null;
  let cx = 0;
  let cy = 0;
  let radius = 46;

  const reset = () => {
    knob.style.transform = 'translate(-50%, -50%)';
    onChange(0, 0);
  };

  const place = (e) => {
    let dx = e.clientX - cx;
    let dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > radius) {
      dx = (dx / dist) * radius;
      dy = (dy / dist) * radius;
    }
    knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    onChange(-dy / radius, dx / radius);
  };

  base.addEventListener('pointerdown', (e) => {
    pointerId = e.pointerId;
    const r = base.getBoundingClientRect();
    cx = r.left + r.width / 2;
    cy = r.top + r.height / 2;
    radius = r.width / 2 - 8;
    base.setPointerCapture(pointerId);
    place(e);
    e.preventDefault();
  });
  base.addEventListener('pointermove', (e) => {
    if (e.pointerId === pointerId) place(e);
  });
  const end = (e) => {
    if (e.pointerId !== pointerId) return;
    pointerId = null;
    reset();
  };
  base.addEventListener('pointerup', end);
  base.addEventListener('pointercancel', end);
  base.addEventListener('lostpointercapture', end);

  reset();
}
