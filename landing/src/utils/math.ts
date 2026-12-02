export const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const degToRad = (d: number) => (d * Math.PI) / 180;
export const viewportScale = () => clamp(window.innerWidth / 1200, 0.6, 1.0);
export const scalePos = (pos: { x: number; y: number; z: number }, scale: number) => ({
    x: pos.x * scale,
    y: pos.y,
    z: pos.z * scale,
});
