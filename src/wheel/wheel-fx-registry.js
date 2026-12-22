// Presentation tiers derived from eligible-pool odds, never character stats or RNG.
export const RARITY_FX=Object.freeze({
 common:{label:'Common',color:'#e7413f',kind:'flat',rate:0},
 uncommon:{label:'Uncommon',color:'#54df40',kind:'bright',rate:0},
 rare:{label:'Rare',color:'#29d8fa',kind:'shimmer',rate:5},
 epic:{label:'Epic',color:'#ee43c4',kind:'pulse',rate:7},
 legendary:{label:'Legendary',color:'#ffba23',kind:'flame',rate:16},
 mythic:{label:'Mythic',color:'#ae55ff',kind:'pressure',rate:10},
 divine:{label:'Divine',color:'#ffe6a2',kind:'rays',rate:8},
 multiversal:{label:'Multiversal',color:'#6c8dff',kind:'vortex',rate:14},
 outerversal:{label:'Outerversal',color:'#94edff',kind:'lightning',rate:18},
 boundless:{label:'Boundless',color:'#ffffff',kind:'prism',rate:20},
});
export const FX_QUALITY=Object.freeze({low:{particles:48,detail:1,dpr:1},medium:{particles:110,detail:2,dpr:1.25},high:{particles:220,detail:3,dpr:1.5},ultra:{particles:360,detail:4,dpr:2}});
export const DEFAULT_FX={quality:'high',internal:true,external:true,intensity:1,density:1,auraLength:1,glow:1};
export function rarityForProbability(p){
 if(p<=.0002)return 'boundless';if(p<=.001)return 'outerversal';if(p<=.002)return 'multiversal';if(p<=.005)return 'divine';if(p<=.01)return 'mythic';if(p<=.02)return 'legendary';if(p<=.04)return 'epic';if(p<=.08)return 'rare';if(p<=.18)return 'uncommon';return 'common';
}
export function readFXSettings(){try{const value=JSON.parse(localStorage.getItem('fatebound.wheel-fx.v1'));return {...DEFAULT_FX,quality:FX_QUALITY[value?.quality]?value.quality:'high'};}catch{return {...DEFAULT_FX};}}
