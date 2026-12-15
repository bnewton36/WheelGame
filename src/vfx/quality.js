// Quality presets and adaptive resolution. Values come from the prototype's PRESETS.

/**
 * @typedef {object} VfxQuality
 * @property {number} octaves        Noise octaves (3–6).
 * @property {number} particleBudget Multiplier on emission rate and particle cap.
 * @property {number} renderScale    Effect render-target scale relative to the canvas.
 * @property {number} dprCap         Device-pixel-ratio ceiling for the effect canvas.
 * @property {number} glowLevels     Bloom mip levels (0 disables glow).
 * @property {number} idleFps        Frame-rate ceiling while the wheel is not spinning (60 = no throttle).
 */

/** @type {Readonly<Record<'low'|'medium'|'high'|'ultra',Readonly<VfxQuality>>>} */
export const VFX_QUALITY=Object.freeze({
 low:Object.freeze({octaves:3,particleBudget:.35,renderScale:.6,dprCap:1,glowLevels:3,idleFps:30}),
 medium:Object.freeze({octaves:4,particleBudget:.6,renderScale:.8,dprCap:1.5,glowLevels:4,idleFps:60}),
 high:Object.freeze({octaves:5,particleBudget:1,renderScale:1,dprCap:2,glowLevels:5,idleFps:60}),
 ultra:Object.freeze({octaves:6,particleBudget:1.4,renderScale:1,dprCap:2,glowLevels:6,idleFps:60}),
});
export const qualityFor=name=>VFX_QUALITY[name]??VFX_QUALITY.high;

/** Particle pool ceiling (all qualities share one pre-allocated pool). */
export const MAX_PARTICLES=7000;
/** Live particle cap for a quality and density, as in the prototype. */
export const particleCap=(quality,density=1)=>Math.min(MAX_PARTICLES,Math.floor(MAX_PARTICLES*Math.max(.15,density*quality.particleBudget)/1.4));

/** Adaptive resolution (prototype: "holds ~60 fps"). */
export const ADAPTIVE=Object.freeze({lowFps:54,highFps:59,downAfter:1.5,upAfter:4,downStep:.1,upStep:.05,minScale:.5});

/** Linear stage level of the prototype's backdrop; escaping light is tone-mapped against it. */
export const BACKDROP_LEVEL=.02;

/** prefers-reduced-motion: calm preset. */
export const CALM=Object.freeze({timeScale:.25,particleBudget:.08,flashes:false,maxFps:30});
