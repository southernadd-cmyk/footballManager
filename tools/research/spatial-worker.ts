import {SpatialSession,replaySession,applyEntry,type ReplayEntry} from './spatial-adapter';
let session:SpatialSession|null=null;
let pending:ReplayEntry[]=[];
self.onmessage=(message:MessageEvent)=>{
 const data=message.data;const id=data?.id;
 try{
  if(!Number.isSafeInteger(id))throw Error('Invalid request id');
  let result;
  switch(data.type){
   case 'init':session=new SpatialSession(data.seed,data.homeSkill,data.awaySkill,data.length,data.fixture);pending=[];result=session.start();break;
   case 'replay':{const r=replaySession(data.seed,data.fixture,data.log,data.tick);session=r.session;pending=r.pending;result={frame:r.frame,gate:r.gate,total:r.session.ticks};break;}
   case 'step':{
    if(!session)throw Error('Initialize first');
    // A restored match re-applies a substitution request made ahead of the saved point.
    while(pending.length&&pending[0].at<=session.ticks)applyEntry(session,pending.shift()!);
    const room=pending.length?pending[0].at-session.ticks:data.count;
    result=session.step(Math.max(1,Math.min(data.count,room)));break;
   }
   case 'requestSubstitution':if(!session)throw Error('Initialize first');result=session.requestSubstitution();break;
   case 'substitutions':if(!session)throw Error('Initialize first');result=session.substitutions(data.side);break;
   case 'substitute':if(!session)throw Error('Initialize first');result=session.substitute(data.side,data.outId,data.inId);break;
   case 'resume':if(!session)throw Error('Initialize first');result=session.resume(data.mentality,data.side);break;
   case 'dispose':session=null;result=null;break;
   default:throw Error('Unknown command');
  }
  self.postMessage({id,ok:true,result});
 }catch(e){self.postMessage({id,ok:false,error:e instanceof Error?e.message:String(e)});}
};
