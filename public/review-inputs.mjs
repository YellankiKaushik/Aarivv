// Temporary UI edits only. Nothing here writes the canonical workspace or calls a provider.
export class ReviewInputs {
  #values = new Map();
  clear(){this.#values.clear();}
  remember(control){
    if(!control?.matches('input,select,textarea')||!control.closest('#review'))return;
    if(control.type==='checkbox'){
      const group=control.closest('fieldset.prerequisites');
      if(group)this.#values.set(group.id+'::'+control.value,{id:group.id,dependency:control.value,checked:control.checked});
    }else if(control.id)this.#values.set(control.id,{id:control.id,value:control.value});
  }
  restore(find){
    for(const edit of this.#values.values()){
      const element=find(edit.id);
      if(!element?.closest('#review'))continue;
      if(Object.hasOwn(edit,'dependency')){
        for(const input of element.querySelectorAll('input[type=checkbox]'))if(input.value===edit.dependency)input.checked=edit.checked;
      }else if(element.matches('input,select,textarea'))element.value=edit.value;
    }
  }
}

// A smaller visual viewport only indicates a keyboard on an editable, unzoomed mobile screen.
export function keyboardObstructs({editing,mobile,scale=1,baseline,layoutHeight,visualHeight}){
  return Boolean(editing&&mobile&&Math.abs(scale-1)<.05&&Number.isFinite(visualHeight)&&
    (baseline-visualHeight>140||layoutHeight-visualHeight>140));
}
