// Villa layout data in metres. x: kitchen wall -> entry wall, y: up, z: back wall -> pool.
// Dimensions were solved from the listing photos (scale: 43" TV and 72" beds).
export const H = 3.25;

export const ROOMS = [
  { id: 'hall', name: 'Living & dining', box: [0, 6.02, -4.32, 0], label: [4.4, -0.55] },
  { id: 'corr', name: 'Hallway', box: [-2.53, 0, -2.95, 0.2], label: [-1.3, -1.5] },
  { id: 'bedA', name: 'Bedroom 1', box: [-6.78, -2.68, -5.23, -1.13], label: [-4.7, -3.8] },
  { id: 'bA', name: 'Bath 1', box: [-2.53, -0.3, -5.23, -3.1], label: [-1.4, -4.1] },
  { id: 'bedB', name: 'Bedroom 2', box: [-6.28, -2.68, -0.98, 3.25], label: [-4.5, 0.6] },
  { id: 'bB', name: 'Bath 2', box: [-2.53, -0.15, 0.35, 2.25], label: [-1.33, 1.35] },
  { id: 'court', name: 'Pool court', box: [0, 6.02, 0.2, 4.28], label: [0.75, 2.4] },
];

// pos, yaw (deg, 0 = towards back wall, + = towards kitchen), pitch
export const SPOTS = [
  { id: 'arrive', name: 'Arrival', p: [15.6, -3.2, -2.6], yaw: 88, pitch: 9 },
  { id: 'entry', name: 'Front door', p: [7.3, -1.07, -4.3], yaw: 163, pitch: 7 },
  { id: 'living', name: 'Living room', p: [2.95, 0, -0.75], yaw: -42, pitch: -17 },
  { id: 'lounge', name: 'In the lounge', p: [5.58, -0.83, -3.05], yaw: 146, pitch: 4 },
  { id: 'kitchen', name: 'Kitchen', p: [3.2, 0, -0.95], yaw: 62, pitch: -7 },
  { id: 'pool', name: 'Pool', p: [0.75, -0.185, 3.5], yaw: -52, pitch: -13 },
  { id: 'hallway', name: 'Hallway', p: [-0.45, 0, -0.55], yaw: 72, pitch: -5, fov: 72 },
  { id: 'bed1', name: 'Bedroom 1', p: [-3.35, 0, -4.35], yaw: 142, pitch: -12 },
  { id: 'bath1', name: 'Bath 1', p: [-1.12, 0, -4.7], yaw: 146, pitch: -13, fov: 76 },
  { id: 'bed2', name: 'Bedroom 2', p: [-3.2, 0, -0.15], yaw: 152, pitch: -10 },
  { id: 'bath2', name: 'Bath 2', p: [-0.75, 0, 1.4], yaw: 116, pitch: -13, fov: 76 },
  { id: 'garden', name: 'Garden', p: [-7.5, -0.09, 3.4], yaw: 4, pitch: -10 },
];

// Walkable areas: [x0,x1,z0,z1,height or fn(x,z)], later entries win.
const ramp = (a, b, ya, yb, ax) => (x, z) => { const t = Math.min(1, Math.max(0, ((ax === 'x' ? x : z) - a) / (b - a))); return ya + (yb - ya) * t; };
export const WALK = [
  [0.2, 5.82, -4.12, -0.12, 0], [-0.35, 0.3, -1.12, -0.1, 0], [-2.35, -0.2, -2.2, 0.08, 0],
  [1.98, 3.68, -0.2, 0.4, 0], [0.2, 5.82, 0.38, 1.08, -0.185], [0.2, 1.42, 0.38, 4.0, -0.185],
  [5.7, 6.5, -1.05, -0.42, 0], [6.35, 7.5, -1.65, 3.0, -0.02], [6.35, 7.45, -3.45, -1.62, ramp(-1.62, -3.45, -0.02, -1.07, 'z')],
  [6.35, 7.6, -6.05, -3.42, -1.07], [7.5, 7.95, -6.05, -4.95, -0.95], [7.9, 10.95, -6.05, -4.95, ramp(7.95, 10.9, -0.95, -1.95, 'x')],
  [10.9, 12.3, -6.05, -4.78, -1.99], [11.05, 12.25, -4.8, -2.95, ramp(-4.75, -2.95, -2.0, -3.2, 'z')], [11.05, 12.3, -3.0, 9, -3.2], [12.3, 18.5, -6.0, 9, -3.2],
  [-2.95, -2.3, -0.68, 0.02, 0], [-6.0, -2.86, -0.38, 3.1, 0], [-2.95, -2.3, 0.55, 1.08, 0], [-2.4, -0.95, 0.55, 1.62, 0], [-1.3, -0.35, 1.3, 2.05, 0],
  [-2.95, -2.3, -2.08, -1.54, 0], [-6.45, -2.86, -4.65, -1.3, 0], [-2.95, -2.3, -4.38, -3.92, 0], [-2.4, -1.05, -4.85, -3.75, 0],
  [4.4, 5.75, -3.3, -1.6, -0.83], [5.05, 5.75, -2.36, -1.3, ramp(-2.36, -1.5, -0.83, 0, 'z')],
  [-8.4, -7.0, -5.3, 4.0, -0.09],
];
export const BLOCK = [
  [1.4, 3.02, -4.32, -1.3], [0, 0.78, -4.32, -1.18], [3.24, 4.4, -4.32, -1.27], [4.3, 6.02, -4.32, -3.28], [4.4, 5.03, -1.62, -1.27], [5.76, 6.02, -4.32, -1.3],
  [4.55, 5.36, -3.28, -2.44], [0.2, 1.0, 1.35, 3.1], [-5.82, -3.72, 0.98, 3.3], [-6.3, -5.72, 2.3, 3.3], [-3.32, -2.6, 1.2, 2.45], [-5.95, -5.15, -0.5, 0.4],
  [-6.4, -4.3, -3.35, -1.1], [-4.32, -3.72, -1.65, -1.1], [-3.32, -2.6, -3.66, -2.38], [-6.45, -5.6, -4.8, -3.8],
];

// Which room or outside area a point belongs to.
export function zoneAt(x, z) {
  for (const r of ROOMS) { const b = r.box; if (x > b[0] - .02 && x < b[1] + .02 && z > b[2] - .02 && z < b[3] + .02) return r.id; }
  return x < -6.2 ? 'ext' : x > 6 ? 'front' : z > 0 ? 'court' : 'ext';
}
