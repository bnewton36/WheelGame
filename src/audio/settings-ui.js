// Volume controls built from director.json's layer list, plus the header mute button.
import {LAYERS} from './registry.js';
const pct=v=>`${Math.round(v*100)}%`;
export function mountAudioSettings(audio,{panel,muteButton}){
 const {director}=audio.engine;
 if(panel){
  panel.innerHTML=`<label class="reaction-check"><input type="checkbox" name="audio-muted"> Mute all sound <span class="reaction-setting-note">(M)</span></label>
   <label class="reaction-field"><span>Master volume <output data-for="master"></output></span><input type="range" name="audio-master" min="0" max="1" step="0.05"></label>
   <div class="audio-layers">${LAYERS.map(l=>`<label class="reaction-field"><span>${director.layers[l].label} <output data-for="${l}"></output></span><input type="range" name="audio-layer-${l}" data-layer="${l}" min="0" max="1" step="0.05"></label>`).join('')}</div>`;
  panel.querySelector('[name=audio-muted]').onchange=e=>audio.setSettings({muted:e.target.checked});
  panel.querySelector('[name=audio-master]').oninput=e=>{audio.unlock();audio.setSettings({master:Number(e.target.value)});};
  for(const input of panel.querySelectorAll('[data-layer]'))input.oninput=e=>{audio.unlock();audio.setSettings({layers:{[e.target.dataset.layer]:Number(e.target.value)}});};
 }
 if(muteButton)muteButton.onclick=()=>{audio.unlock();audio.toggleMute();};
 const sync=s=>{
  if(panel){panel.querySelector('[name=audio-muted]').checked=s.muted;panel.querySelector('[name=audio-master]').value=s.master;panel.querySelector('[data-for=master]').textContent=pct(s.master);
   for(const l of LAYERS){panel.querySelector(`[name=audio-layer-${l}]`).value=s.layers[l];panel.querySelector(`[data-for=${l}]`).textContent=pct(s.layers[l]);}}
  if(muteButton){muteButton.textContent=s.muted?'Sound off':'Sound on';muteButton.title='Mute or unmute all sound (M)';}
 };
 sync(audio.settings);return audio.onChange(sync);
}
