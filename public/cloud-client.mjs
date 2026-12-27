// Cloud saves are serialized and compare-and-swap versioned. No localStorage
// mirror of a signed-in user's data, and no silent overwrite on conflict.
export class CloudWorkspace{
 constructor({send,onStatus=()=>{}}){this.send=send;this.onStatus=onStatus;this.version=null;this.pending=Promise.resolve();this.blocked=false;this.saving=0;}
 init(version){if(!Number.isSafeInteger(version)||version<0)throw Error('Invalid stored workspace version.');this.version=version;this.blocked=false;this.onStatus('Saved to your account');}
 save(state,options={}){if(this.version===null||this.blocked)throw Error('Account storage is locked. Export changes and reload.');const snapshot=structuredClone(state);this.saving++;this.onStatus('Saving to your account…');this.pending=this.pending.then(async()=>{try{if(this.blocked)return;const response=await this.send({version:this.version,state:snapshot,...options});if(!Number.isSafeInteger(response?.version)||response.version!==this.version+1)throw Error('Unexpected workspace version');this.version=response.version;}catch{this.blocked=true;this.onStatus('Save failed. Export your changes and reload; no automatic retry.');}finally{this.saving--;if(!this.blocked&&this.saving===0)this.onStatus('Saved to your account');}});return this.pending;}
 async flush(){await this.pending;if(this.blocked||this.version===null)throw Error('Account storage is locked. Export changes and reload.');}
}
