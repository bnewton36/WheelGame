const KEY='fatebound.collection.v1';
const ACTIVE='fatebound.active.v1';
export function readCollection(storage=localStorage){
 const raw=storage.getItem(KEY);if(!raw)return [];
 const parsed=JSON.parse(raw);
 if(!parsed||parsed.version!==1||!Array.isArray(parsed.characters))throw new Error('Collection format is not supported. Existing data was not overwritten.');
 return parsed.characters;
}
export function writeCollection(characters,storage=localStorage){storage.setItem(KEY,JSON.stringify({version:1,characters}));}
export function readActive(storage=localStorage){const raw=storage.getItem(ACTIVE);return raw?JSON.parse(raw):null;}
export function writeActive(character,storage=localStorage){storage.setItem(ACTIVE,JSON.stringify(character));}
export function upsert(characters,character){return [character,...characters.filter(c=>c.id!==character.id)];}
