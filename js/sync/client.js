{
  const S=TT.syncDemo;
  const distinct = xs => [...new Map(xs.map(x=>[JSON.stringify(x),x])).values()];
  // Chỉ dùng cho mẫu thử. Không phải quy tắc API của Supabase.
  S.apply = (data, op) => {
    const {state,runs} = data;
    if (op.type==='done') state.done[op.lesson]=op.day;
    else if (op.type==='delete') {
      delete state.notes[op.word]; delete data.notes[op.word]; data.deleted[op.word]=true;
    } else if (op.type==='chooseNote') {
      if (data.notes[op.word]?.includes(op.value)) {
        state.notes[op.word]=op.value; delete data.notes[op.word];
      }
    } else if (op.type==='chooseRun') {
      const variants=data.branches[op.key];
      if (variants?.some(x=>JSON.stringify(x)===JSON.stringify(op.run))) {
        runs[op.key]=op.run; delete data.branches[op.key];
      }
    } else if (op.type==='import') {
      const other=op.file.state;
      const merged=TT.merge(state,other);
      for (const [word,value] of Object.entries(other.notes)) {
        if (data.deleted[word]) { delete merged.notes[word]; continue; }
        if (state.notes[word] && state.notes[word]!==value) {
          data.notes[word]=distinct([...(data.notes[word]||[]),state.notes[word],value]);
          merged.notes[word]=state.notes[word];
        }
      }
      for (const plan of [state.plan,other.plan]) if (plan)
        data.plans[plan.day]=distinct([...(data.plans[plan.day]||[]),plan]);
      data.state=merged;
      for(const [key,run] of Object.entries(op.file.runs)){
        const variants=distinct([...(data.branches[key]||[]),runs[key],run].filter(Boolean));
        if(variants.length>1)data.branches[key]=variants;
        runs[key] ||= run;
      }
    } else throw Error('Thao tác không hỗ trợ');
  };
  S.client = ({adapter,disk,exchange,uuid}) => {
    let session, serial=0;
    const guard = token => {
      if (!token || token!==session || token.controller.signal.aborted) throw Error('Phiên đã thay đổi');
    };
    const enqueue = (bucket,op) => {
      const item={...structuredClone(op),id:uuid()};
      S.apply(bucket.data,item);
      bucket.queue.push(item);
    };
    const api = {
      get uid(){return session?.uid;},
      read(){guard(session);return adapter.read(session.uid);},
      logout(){session?.controller.abort();session=null;serial++;},
      async open(uid){
        api.logout();
        const token=session={uid,controller:new AbortController()};
        if (!api.read().consent) {
          const guest=S.guest(disk);
          S.backup(disk,uid,guest);
          token.guest=guest;
        }
        await api.sync();
        guard(token);
        if(!api.read().consent)return token.guest;
      },
      consent(include){
        const token=session; guard(token);
        return adapter.update(token.uid,b=>{
          guard(token);
          if (b.consent) return;
          const guest=token.guest;
          if(!guest || disk.getItem('sync5.before.'+token.uid)!==guest.body)
            throw Error('Cần kiểm tra lại bản sao');
          if (include) {
            const current=S.guest(disk).file;
            if (JSON.stringify([current.state,current.runs])!==JSON.stringify([guest.file.state,guest.file.runs]))
              throw Error('Tiến độ khách đã thay đổi. Hãy xem lại trước khi nhập.');
          }
          if(include&&!guest.empty) enqueue(b,{type:'import',file:guest.file});
          b.consent=true;
        });
      },
      edit(op){
        const token=session; guard(token);
        return adapter.update(token.uid,b=>{
          guard(token); if(!b.consent)throw Error('Chưa chọn cách nhập');
          enqueue(b,op);
        });
      },
      sync(){
        const token=session; guard(token);
        if(token.running)return token.running;
        const n=++serial;
        token.running=(async()=>{
          const snapshot=api.read();
          const ops=snapshot.consent?snapshot.queue:[];
          const response=await exchange(token.uid,ops,snapshot.cursor,token.controller.signal);
          guard(token);
          if(response.uid!==token.uid || !Number.isSafeInteger(response.cursor) ||
             response.cursor<snapshot.cursor || !Array.isArray(response.ack)) throw Error('Phản hồi sai');
          return adapter.update(token.uid,b=>{
            guard(token);
            if (response.cursor<b.cursor) return;
            const sent=new Set(ops.map(x=>x.id));
            b.queue=b.queue.filter(x=>!sent.has(x.id)||!response.ack.includes(x.id));
            b.data=structuredClone(response.data);
            for(const item of b.queue)S.apply(b.data,item);
            b.cursor=response.cursor;
            b.last=Date.now();
          });
        })().finally(()=>{if(n===serial)token.running=null;});
        return token.running;
      }
    };
    return api;
  };
}
