/** Spatial plan for the new wing. Until the manual game engines are connected,
 * these are inspection/approach points, not paid or simulated games. */
export const ARENA_ZONES={
 darts:{name:'Дартс',sign:'DARTS',x:12.9,z:-3.5,w:4.2,d:4.4,color:0x547f85},
 gallery:{name:'Интерактивный тир',sign:'TARGET LAB',x:18.5,z:-3.5,w:4.2,d:4.4,color:0x5577a4},
 archery:{name:'Стрельба из лука',sign:'ARCHERY',x:26.9,z:-3.5,w:9.4,d:4.4,color:0x6e8d70},
 dance:{name:'Танцевальная дуэль',sign:'DANCE DUEL',x:15.8,z:3.3,w:9.4,d:3.7,color:0x8e699d},
 gladiator:{name:'Гладиаторская дуэль',sign:'GLADIATOR',x:27.3,z:3.3,w:10.2,d:4.5,color:0xa66472}
} as const;
export type ArenaZone=keyof typeof ARENA_ZONES;
export const ARENA_ZONE_IDS=Object.keys(ARENA_ZONES) as ArenaZone[];
