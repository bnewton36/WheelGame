const database='fatebound-reaction-media';
async function db(){return new Promise((resolve,reject)=>{const request=indexedDB.open(database,1);request.onupgradeneeded=()=>request.result.createObjectStore('assets',{keyPath:'id'});request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});}
async function transaction(mode,run){const database=await db();return new Promise((resolve,reject)=>{const tx=database.transaction('assets',mode);let request;try{request=run(tx.objectStore('assets'));}catch(error){database.close();reject(error);return;}tx.oncomplete=()=>{database.close();resolve(request.result);};tx.onerror=()=>{database.close();reject(tx.error);};tx.onabort=tx.onerror;});}
export const readCustomReactions=()=>transaction('readonly',store=>store.getAll());
export const removeCustomReaction=id=>transaction('readwrite',store=>store.delete(id));
export async function saveCustomReaction({media,poster,sound,category,caption,style,rights,credit}){
 if(!media||!category||!caption.trim())throw new Error('Choose a file, category and caption.');
 if(!/\.(png|jpe?g|webp|gif|mp4|webm|wav|mp3|ogg|m4a|aac|flac)$/i.test(media.name))throw new Error('Use PNG, JPG, WebP, GIF, MP4, WebM or an audio file.');
 if(/\.(gif|mp4|webm|wav|mp3|ogg|m4a|aac|flac)$/i.test(media.name)&&!poster)throw new Error('Add a still poster so reduced-motion players can see this reaction.');
 if(poster&&!/\.(png|jpe?g|webp)$/i.test(poster.name))throw new Error('The poster must be PNG, JPG or WebP.');
 if(sound&&!/\.(wav|mp3|ogg|m4a|aac|flac)$/i.test(sound.name))throw new Error('Use a WAV, MP3, Ogg, M4A, AAC or FLAC sound.');
 if([media,poster,sound].filter(Boolean).some(f=>f.size>20*1024*1024||!f.size))throw new Error('Each file must be nonempty and no larger than 20 MB.');
 const record={id:crypto.randomUUID(),category,caption:caption.trim().slice(0,240),style,media,poster:poster??media,sound,rights,credit:credit.trim().slice(0,250),name:media.name};
 await transaction('readwrite',store=>store.put(record));return record;
}
export function materializeReaction(record){
 const src=URL.createObjectURL(record.media),poster=URL.createObjectURL(record.poster),sound=record.sound?URL.createObjectURL(record.sound):undefined;
 return {id:record.id,family:record.id,custom:true,src,poster,sound,category:record.category,tags:[],weight:2,cooldown:5,wheelCategories:['*'],raceConditions:{},preset:record.style==='cinematic'?'animated-lightning':record.style==='deadpan'?'freeze-frame':'meme-cutaway',mediaType:/\.(mp4|webm)$/i.test(record.name)?'video':/\.(wav|mp3|ogg|m4a|aac|flac)$/i.test(record.name)?'audio':/\.gif$/i.test(record.name)?'gif':'image',durationMs:record.style==='cinematic'?8000:6000,motion:record.style==='deadpan'?'freeze':'impact',style:record.style,alt:record.caption,captions:[record.caption],license:{name:record.rights==='owned'?'User-created / permission stated by uploader':'User-provided media; rights unverified',source:record.credit||record.name,author:record.credit||'Local import'}};
}
export function releaseCustomReaction(asset){for(const url of [asset.src,asset.poster,asset.sound].filter(Boolean))URL.revokeObjectURL(url);}
