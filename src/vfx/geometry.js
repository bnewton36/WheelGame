// Coordinate bridge between the app's Canvas 2D wheel and the VFX shaders.
//
// The app draws in "wheel units": a 1000×1000 canvas, centre (500,500), y down,
// segments to WHEEL_RADIUS (370), charcoal rim to RIM_RADIUS (387).
// The shaders work in the prototype's "p units": centre (0,0), y up, rim at R1.
// R1 is kept from the prototype so every tuned distance in the shaders stays valid;
// R0 (segment edge) is derived from the app's own geometry so the overlay matches exactly.
import {RIM_RADIUS,WHEEL_RADIUS} from '../wheel/wheel-geometry.js';

export const TAU=Math.PI*2;
export const R1=.605;
export const R0=R1*WHEEL_RADIUS/RIM_RADIUS;
/** Hub radius in p units (the DOM `.wheel-center` covers 12% of the wheel box). */
export const HUB=R1*60/RIM_RADIUS;
/** Wheel-canvas UV per p unit, for sampling the cached base wheel. */
export const UV_PER_UNIT=RIM_RADIUS/(R1*1000);
/** Fraction of the wheel box the effect canvas extends past each edge so energy can escape. */
export const OVERLAY_MARGIN=.24;
/** Pointer direction in p-unit angles (top of the wheel). */
export const POINTER_ANGLE=Math.PI/2;
/** Most segments one wheel may carry (shader uniform array length). */
export const MAX_SEGMENTS=24;

export const wrapPi=a=>a-TAU*Math.floor((a+Math.PI)/TAU);

/**
 * GL-space start angle of an app segment. Canvas angle θ (y down) maps to −θ (y up),
 * so [start,end] becomes [−end, −start]. Rotation maps the same way: uAngle = −rotation.
 * @param {{end:number}} segment
 */
export const glStart=segment=>-segment.end;
