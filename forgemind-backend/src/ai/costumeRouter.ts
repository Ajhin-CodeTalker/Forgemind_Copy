import { Router, type Request, type Response } from 'express';
import multer from 'multer';
import { checkPhotoImage, PHOTO_MAX_BYTES } from './photoRouter';
import { geminiCostumeProvider, costumeModel, type CostumeVisionProvider } from './costumeAnalysis';
import { validateCostumeAnalysis } from '../types/costumeAnalysis';
import { logAiUsage, type UsageLogEntry } from '../utils/usageLogger';

export function createCostumeRouter(options: {
  requireUser: (req: Request,res: Response)=>Promise<{user_id:string}|null>;
  provider?: CostumeVisionProvider; timeoutMs?: number;
}) {
  const router=Router(), windows=new Map<string,{until:number;calls:number}>(), active=new Set<string>();
  const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:PHOTO_MAX_BYTES,files:1,fields:3,fieldSize:4096,parts:4}}).single('image');
  router.post('/costume-analysis',async(req,res)=>{
    res.setHeader('Cache-Control','no-store');
    let user: {user_id:string}|null;
    try{user=await options.requireUser(req,res);}catch{res.status(503).json({status:'unavailable'});return;}
    if(!user)return;
    upload(req,res,async error=>{
      const controller=new AbortController();let timer:ReturnType<typeof setTimeout>|undefined;
      const closed=()=>controller.abort();res.on('close',closed);
      const fail=(status:number,reason:string)=>{if(!res.destroyed)res.status(status).json({status:reason});};
      try{
        if(req.body?.consent!=='true'||req.body?.characterArtOnly!=='true'){fail(400,'consent_required');return;}
        if(error||!req.file?.buffer?.length){fail(400,'invalid_or_oversized_image');return;}
        const checked=checkPhotoImage(req.file,{minSide:64});if('error' in checked){fail(400,checked.error);return;}
        let context:any;
        try{context=JSON.parse(req.body.context??'{}');}catch{fail(400,'invalid_context');return;}
        if(!context||Object.keys(context).sort().join(',')!=='skill,tools'||typeof context.skill!=='string'||context.skill.length>80||!Array.isArray(context.tools)||context.tools.length>20||context.tools.some((x:unknown)=>typeof x!=='string'||x.length>120)){fail(400,'invalid_context');return;}
        if(active.has(user!.user_id)){fail(409,'analysis_in_progress');return;}
        const now=Date.now();for(const [id,w]of windows)if(w.until<=now)windows.delete(id);
        const w=windows.get(user!.user_id)??{until:now+60000,calls:0};if(w.calls>=3||!windows.has(user!.user_id)&&windows.size>=1000){fail(429,'rate_limited');return;}w.calls++;windows.set(user!.user_id,w);
        const expired=new Promise<null>(resolve=>{timer=setTimeout(()=>{controller.abort();resolve(null);},options.timeoutMs??60000);});
        const owner=user!.user_id;
        active.add(owner);
        const startTime = Date.now();
        // Hold the duplicate guard until work really settles, even if a provider
        // ignores cancellation after the HTTP deadline.
        const work=Promise.resolve().then(()=>(options.provider??geminiCostumeProvider()).analyze({image:{mime:checked.mime,base64:req.file!.buffer.toString('base64')},context},controller.signal)).finally(()=>active.delete(owner));
        const result=await Promise.race([work,expired]);
        const latency = Date.now() - startTime;
        if(!result){
          // Log timeout
          void logAiUsage({
            timestamp: new Date().toISOString(),
            stage: 'costume_analysis',
            provider: 'unknown',
            model: null,
            status: 504,
            outcome: 'error',
            latency_ms: latency
          });
          fail(504,'timeout');return;
        }
        if(controller.signal.aborted)return;
        if(result.status!=='available'||!result.analysis){
          const reason=result.reason??result.status;
          const statuses:Record<string,number>={provider_disabled:503,provider_not_registered:503,dispatch_blocked:503,not_configured:503,authentication_failed:503,model_unavailable:503,provider_unavailable:503,rate_limited:429,timeout:504,canceled:409,invalid_response:502,refused:422,unsupported_capability:503,output_too_large:502,request_too_large:413,fallback_to_manual:503,unavailable:503};
          const known=Object.prototype.hasOwnProperty.call(statuses,reason);
          const statusCode = known ? statuses[reason] : 503;
          // Log failure
          const providerType = (result.provider === 'gemini' || result.provider === 'groq') ? result.provider : 'unknown';
          void logAiUsage({
            timestamp: new Date().toISOString(),
            stage: 'costume_analysis',
            provider: providerType,
            model: result.model || null,
            status: statusCode,
            outcome: reason === 'rate_limited' ? 'rate_limited' : reason === 'invalid_response' ? 'invalid_response' : 'error',
            latency_ms: latency
          });
          fail(statusCode,known?reason:'unavailable');return;
        }
        let analysis;
        try{analysis=validateCostumeAnalysis(result.analysis);}catch{
          // Log validation failure
          const providerType = (result.provider === 'gemini' || result.provider === 'groq') ? result.provider : 'unknown';
          void logAiUsage({
            timestamp: new Date().toISOString(),
            stage: 'costume_analysis',
            provider: providerType,
            model: result.model || null,
            status: 502,
            outcome: 'invalid_response',
            latency_ms: latency
          });
          fail(502,'invalid_response');return;
        }
        // Log success
        const providerType = (result.provider === 'gemini' || result.provider === 'groq') ? result.provider : 'unknown';
        void logAiUsage({
          timestamp: new Date().toISOString(),
          stage: 'costume_analysis',
          provider: providerType,
          model: result.model || null,
          status: 200,
          outcome: 'success',
          latency_ms: latency
        });
        res.json({status:'available',provider:result.provider??'unknown',model:result.model??'unknown',analysis,usage:{attempts:result.attempts??null,estimated_cost:null,cost_status:'unknown'}});
      }catch{if(!controller.signal.aborted)fail(503,'unavailable');}
      finally{if(timer)clearTimeout(timer);res.off('close',closed);if(req.file){req.file.buffer.fill(0);delete req.file;}}
    });
  });

  return router;
}
