// A lab-only emphasis preview. Gameplay reveal choreography waits for visual approval.
export class WheelReveal{
 constructor(renderer,output){this.renderer=renderer;this.output=output;}
 show(segment){clearTimeout(this.timer);this.renderer.winner=segment.option.id;this.renderer.schedule();this.output.textContent=`${segment.option.name} · test result`;this.output.classList.add('lab-revealed');this.timer=setTimeout(()=>this.clear(),1800);}
 clear(){clearTimeout(this.timer);this.renderer.winner=null;this.renderer.schedule();this.output.classList.remove('lab-revealed');}
}
