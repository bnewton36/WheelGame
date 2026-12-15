// Rarity presets for the approved "Dimensional" look (prototype approach C).
// Every tunable lives here or in quality.js. The shader constants that define each
// look's shape are the prototype's tuned values and are kept as-is in shaders.js.

/** Shader tier ids. They match the `tier` branches in shaders.js. */
export const SHADER_TIER=Object.freeze({FLAT:0,SHEEN:1,RARE:2,EPIC:3,SOLAR:4,LICHTENBERG:5,TEAR:6});

/**
 * @typedef {object} VfxTierPreset
 * @property {string} label
 * @property {number} shaderTier   Which shader treatment draws it (SHADER_TIER).
 * @property {number} intensity    Overall multiplier for internal and external energy.
 * @property {number} internal     Inside-the-segment material strength.
 * @property {number} external     Rim and escaping energy strength.
 * @property {number} length       How far energy travels outward (prototype "Energy length").
 * @property {number} emit         Emission width across the rim arc.
 * @property {number} turbulence   Noise displacement of plumes and loops.
 * @property {number} distortion   Screen-space displacement strength.
 * @property {number} density      Particle density multiplier.
 * @property {number} speed        Animation speed multiplier.
 * @property {number} reach        Shader reach in p units: how far the effect quad extends past the rim.
 * @property {number} emitRate     Particles per second per segment at density 1.
 * @property {number} landBurst    Particles thrown when a spin lands here.
 * @property {string} [todo]       Present while a tier still borrows another tier's look.
 */

const neutral={intensity:1,internal:1,external:1,length:1,emit:1,turbulence:1,distortion:1,density:1,speed:1};
const epic={...neutral,label:'Epic',shaderTier:SHADER_TIER.EPIC,reach:.16,emitRate:6,landBurst:0};

/** @type {Readonly<Record<string,Readonly<VfxTierPreset>>>} */
export const VFX_PRESETS=Object.freeze({
 common:Object.freeze({...neutral,label:'Common',shaderTier:SHADER_TIER.FLAT,reach:0,emitRate:0,landBurst:0}),
 uncommon:Object.freeze({...neutral,label:'Uncommon',shaderTier:SHADER_TIER.SHEEN,reach:0,emitRate:0,landBurst:0}),
 rare:Object.freeze({...neutral,label:'Rare',shaderTier:SHADER_TIER.RARE,reach:.16,emitRate:1.6,landBurst:0}),
 epic:Object.freeze(epic),
 legendary:Object.freeze({...neutral,label:'Legendary · Solar Surface',shaderTier:SHADER_TIER.SOLAR,reach:.45,emitRate:14,landBurst:60}),
 // TODO: awaiting design. Mythic, Divine and Multiversal reuse the Epic treatment until approved.
 mythic:Object.freeze({...epic,label:'Mythic',todo:'awaiting design'}),
 divine:Object.freeze({...epic,label:'Divine',todo:'awaiting design'}),
 multiversal:Object.freeze({...epic,label:'Multiversal',todo:'awaiting design'}),
 outerversal:Object.freeze({...neutral,label:'Outerversal · Lichtenberg Rupture',shaderTier:SHADER_TIER.LICHTENBERG,reach:.45,emitRate:0,landBurst:0}),
 boundless:Object.freeze({...neutral,label:'Boundless · Reality Tear',shaderTier:SHADER_TIER.TEAR,reach:.55,emitRate:20,landBurst:40}),
});

export const presetFor=rarity=>VFX_PRESETS[rarity]??VFX_PRESETS.common;

/** Anticipation: ported from the prototype's frame(). */
export const ANTICIPATION=Object.freeze({
 reach:.9,          // radians past the segment edge where excitement starts
 idle:.45,          // gain while not spinning
 spinBase:1.6,spinPerRad:1/6,spinMin:.3,spinMax:1.2, // gain rises as the spin slows
 landBoost:1.2,     // extra excite on the landed segment
 landDecay:3,       // seconds for the landing boost to fade
});

/** Lichtenberg charge cycle (prototype approach C). */
export const DISCHARGE=Object.freeze({
 rateMin:.55,rateSpread:1.2, // charge per second after each discharge
 exciteGain:1.6,              // excite speeds charging
 flashDecay:4,                // flash fade per second
 sparks:14,                   // sparks per discharge at density 1
 growth:.35,                  // seconds for the branching tree to reach the rim
 scorch:2.4,                  // seconds the scorch mark lasts after growth
 life:2.8,
});

/** Global tuning applied on top of the presets (the preview page's sliders). */
// octaves/renderScale/idleFps 0 = use the quality preset. adaptive: lower render scale when FPS drops.
export const DEFAULT_TUNING=Object.freeze({intensity:1,internal:1,external:1,length:1,emit:1,turbulence:1,distortion:1,density:1,speed:1,bloom:1,octaves:0,renderScale:0,idleFps:0,adaptive:true,syncTiming:false});
