// A bounded reviewed conversation across multiple separately authorized turns.
// Never opens a microphone, calls a model or starts speech on its own.
export class Conversation{
 constructor({maximum=6}={}){this.maximum=maximum;this.reset();}
 reset(){this.turns=[];this.current=null;this.resolved=[];}
 begin(id,language){if(typeof id!=='string'||!id||!['en-IN','hi-IN','te-IN'].includes(language))throw Error('Invalid realtime session.');if(this.current||this.resolved.includes(id))return null;this.current={id,language,question:'',reply:'',state:'listening'};return this.current;}
 receive(id,transcript){if(this.current?.id!==id||this.current.state!=='listening'||typeof transcript!=='string'||!transcript.trim())return false;this.current.question=transcript.trim().slice(0,500);this.current.state='review';return true;}
 approveQuestion(question){if(this.current?.state!=='review'||typeof question!=='string'||!question.trim()||question.length>500)throw Error('Review the question before requesting coaching.');this.current.question=question.trim();this.current.state='answering';return this.current.question;}
 recoverQuestion(id=this.current?.id){if(this.current?.id===id&&this.current?.state==='answering')this.current.state='review';}
 receiveReply(reply,id=this.current?.id){if(this.current?.id!==id)return false;if(this.current?.state!=='answering'||typeof reply!=='string'||!reply.trim())throw Error('Invalid conversation reply.');this.current.reply=reply.trim().slice(0,1000);this.current.state='reply';return true;}
 approveReply(text){if(this.current?.state!=='reply'||typeof text!=='string'||!text.trim()||text.length>1000)throw Error('Review the reply before generating speech.');this.current.reply=text.trim();this.current.state='speaking';return this.current.reply;}
 recoverReply(id=this.current?.id){if(this.current?.id===id&&this.current?.state==='speaking')this.current.state='reply';}
 complete(id=this.current?.id){if(this.current?.id!==id||this.current?.state!=='speaking'&&this.current?.state!=='reply')return false;this.turns.push({...this.current,state:'complete'});this.turns=this.turns.slice(-this.maximum);this.cancel();return true;}
 useForCapture(id,transcript){if(typeof transcript!=='string'||!transcript.trim())return null;if(this.current&&this.current.id!==id)return null;if(this.current&&this.current.state!=='review')return null;this.cancel();return transcript.trim();}
 cancel(){if(this.current){this.resolved.push(this.current.id);this.resolved=this.resolved.slice(-24);}this.current=null;}
 context(){return this.turns.slice(-2).map(({question,reply})=>({question,reply}));}
 // Context is only included after the user's separate history opt-in.
}
