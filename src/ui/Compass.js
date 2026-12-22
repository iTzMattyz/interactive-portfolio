/**
 * Angle from the boat's heading to a target, in -PI..PI. Positive is to the
 * right, i.e. the way the player has to steer.
 */
export function bearing(from, yaw, to) {
  const angle = yaw - Math.atan2(to.x - from.x, to.z - from.z);
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

const HALF_SPAN = (100 * Math.PI) / 180; // beyond this, markers wait at the edge

/** A strip with one marker per island, in the colour of its beacon. */
export class Compass {
  constructor(entries) {
    const strip = document.getElementById('compass-strip');
    this.marks = entries.map((entry) => {
      const el = document.createElement('span');
      el.className = 'compass-mark';
      el.style.setProperty('--accent', `#${entry.data.accent.toString(16).padStart(6, '0')}`);
      strip.append(el);
      return { entry, el };
    });
    this.distance = document.getElementById('compass-distance');
  }

  update(position, yaw) {
    let nearest = Infinity;
    let nearestMark = null;

    for (const mark of this.marks) {
      const { entry, el } = mark;
      const side = Math.max(-1, Math.min(1, bearing(position, yaw, entry.position) / HALF_SPAN));
      el.style.left = `${50 + side * 50}%`;
      el.classList.toggle('found', entry.discovered);

      const away = Math.hypot(entry.position.x - position.x, entry.position.z - position.z);
      if (!entry.discovered && away < nearest) {
        nearest = away;
        nearestMark = mark;
      }
    }

    for (const mark of this.marks) mark.el.classList.toggle('next', mark === nearestMark);
    const text = nearestMark ? `${Math.round(nearest)} m` : '';
    if (this.distance.textContent !== text) this.distance.textContent = text;
  }
}
