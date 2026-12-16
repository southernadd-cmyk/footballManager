import {SpatialSession} from './spatial-adapter';
let session:SpatialSession|null=null;
self.onmessage=(message:MessageEvent)=>{
 const data=message.data;const id=data?.id;
 try{
  if(!Number.isSafeInteger(id))throw Error('Invalid request id');
  let result;
  switch(data.type){
   case 'init':session=new SpatialSession(data.seed,data.homeSkill,data.awaySkill,data.length,data.fixture);result=session.start();break;
   case 'step':if(!session)throw Error('Initialize first');result=session.step(data.count);break;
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
