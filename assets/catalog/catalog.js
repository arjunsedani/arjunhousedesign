(() => {
  const clone=value=>JSON.parse(JSON.stringify(value));
  const kinds=['cabinet','drawer','tandem','shelf','panel','rail','assembly','bed','sofa','chair','table','murphy','appliance'];
  const required=['master','bay','seven','open','tandem-bank','hob','sink','upper','pantry','counter','fridge','tv','glass','mandir','sofa','dining','chair','coffee','bed','double','murphy','dresser','desk','window-seat','drawer','tandem','shelf','glass-shelf','panel','rail','custom-module',...[12,16,18].flatMap(thickness=>['side','shelf','back'].map(axis=>`ply-${thickness}-${axis}`))];
  const storageKey='kitc-catalog-v1',scriptURL=new URL(document.currentScript.src),managerURL=new URL('../../catalog.html',scriptURL),jsonURL=new URL('catalog.json',scriptURL);
  function minimumSize(kind) {return ({drawer:[80,50,80],tandem:[80,50,80],bed:[400,300,600],sofa:[800,600,600],chair:[200,500,200],table:[250,100,250],cabinet:[120,150,120],murphy:[500,1000,200]})[kind]||[1,1,1];}
  function stackFor(item,bay=0) {
    if(Array.isArray(item.drawerStack))return clone(item.drawerStack);
    const count=item.pattern?.[bay]??item.drawers,available=item.h-item.plinth-2*item.board;
    return Array.from({length:Math.min(10,Math.max(0,count||0))},()=>({kind:item.tandem?'tandem':'drawer',size:'Standard',h:Math.max(50,Math.min(203.2,(available-12)/Math.max(count,1)))}));
  }
  function validateAppearance(item) {
    for(const name of ['carcassColor','shutterColor','drawerColor','drawerBodyColor','wallColor'])if(item[name]!==undefined&&!/^#[0-9a-f]{6}$/i.test(item[name]))throw new Error('Invalid '+name);
    if(item.doorStyle!==undefined&&!['auto','hinged','glass','none'].includes(item.doorStyle))throw new Error('Invalid shutter style');
    for(const [name,max]of [['doorAngle',120],['drawerOpen',1]])if(item[name]!==undefined&&(!Number.isFinite(item[name])||item[name]<0||item[name]>max))throw new Error('Invalid '+name);
  }
  function validateItem(item) {
    validateAppearance(item);
    if(!item||typeof item.key!=='string'||! /^[a-z0-9][a-z0-9-]{0,79}$/.test(item.key)||!kinds.includes(item.kind))throw new Error('Invalid item key or geometry kind');
    for(const name of ['name','category'])if(typeof item[name]!=='string'||!item[name].trim()||item[name].length>150)throw new Error('Invalid '+name);
    for(const name of ['w','h','d','board','back','front','plinth','bays','drawers','shelves','loft','runner','clearance','y'])if(!Number.isFinite(item[name])||item[name]<0||item[name]>30000)throw new Error(item.name+': invalid '+name);
    for(const name of ['x','z','angle','tiltX','tiltZ'])if(!Number.isFinite(item[name])||Math.abs(item[name])>30000)throw new Error(item.name+': invalid '+name);
    for(const name of ['glass','boxOnly','openFront','tandem','archived','opened'])if(item[name]!==undefined&&typeof item[name]!=='boolean')throw new Error(item.name+': invalid '+name);
    if(item.bottom!==undefined&&(!Number.isFinite(item.bottom)||item.bottom<6||item.bottom>30))throw new Error('Invalid bottom thickness');
    if([item.w,item.h,item.d].some((value,index)=>value<minimumSize(item.kind)[index])||item.board<8||item.board>40||item.back<4||item.front<6||item.bays<1||item.bays>8||item.drawers>10||item.shelves>12||!['bays','drawers','shelves'].every(name=>Number.isInteger(item[name])))throw new Error(item.name+': invalid construction dimensions');
    if(!/^#[0-9a-f]{6}$/i.test(item.color))throw new Error(item.name+': invalid finish');
    if(item.pattern!==undefined&&(!Array.isArray(item.pattern)||item.pattern.length!==item.bays||item.pattern.some(count=>!Number.isInteger(count)||count<0||count>10)))throw new Error(item.name+': bay counts must match the number of bays');
    if(item.drawerStack!==undefined){
      if(item.kind!=='cabinet'||!Array.isArray(item.drawerStack)||item.drawerStack.length>10)throw new Error('Drawer stack requires a cabinet and at most 10 rows');
      for(const row of item.drawerStack)if(!row||!['drawer','tandem'].includes(row.kind)||!Number.isFinite(row.h)||row.h<50||row.h>2000||typeof row.size!=='string'||row.size.length>50)throw new Error('Invalid drawer stack row');
    }
    if(item.kind==='cabinet'){
      const clearWidth=(item.w-(item.bays+1)*item.board)/item.bays,clearDepth=item.d-item.back-item.front,available=item.h-item.plinth-2*item.board-item.loft-(item.loft?item.board:0);
      if(clearWidth<80||clearDepth<80||available<100)throw new Error(item.name+': no usable cabinet cavity');
      if(item.drawerStack?.length){const used=2+item.drawerStack.reduce((sum,row)=>sum+row.h+4,0);if(used>available)throw new Error(item.name+': drawer stack needs '+used+' mm; only '+available+' mm available');if(clearWidth-2*item.runner<80)throw new Error(item.name+': inadequate drawer width after runner allowances');if(item.shelves&&used+item.board*(item.shelves+1)>available)throw new Error(item.name+': insufficient shelf space above stack');}
    }
    if(item.boxOnly&&(item.w<=2*item.board||item.d<=2*item.board||item.h<=(item.bottom||12)))throw new Error('No usable drawer box cavity');
    return item;
  }
  function validate(data) {
    if(!data||data.version!==1||!data.defaults||!Array.isArray(data.items)||data.items.length>500)throw new Error('Expected catalog version 1 with defaults and at most 500 items');
    const result=clone(data),keys=new Set();
    for(const item of result.items){if(keys.has(item.key))throw new Error('Duplicate catalog key: '+item.key);keys.add(item.key);validateItem({...result.defaults,...item});delete item.source;}
    for(const key of required)if(!keys.has(key))throw new Error('Missing built-in template: '+key);
    return result;
  }
  function checks(data) {
    const results=[],test=(name,pass)=>results.push({name,pass:Boolean(pass)}),base={...data.defaults,...data.items.find(item=>item.key==='tandem-bank')};
    test('catalog JSON round trip',validate(clone(data)).items.length===data.items.length);
    const two={...base,drawerStack:[{kind:'tandem',size:'Medium',h:200},{kind:'tandem',size:'Medium',h:200}]};
    test('two medium tandems',validateItem(two)&&stackFor(two).length===2&&stackFor(two).every(row=>row.h===200));
    const mixed={...base,drawerStack:[{kind:'tandem',size:'Large',h:300},{kind:'drawer',size:'Medium',h:200},{kind:'tandem',size:'Small',h:120}]};test('mixed stack keeps order and type',stackFor(mixed).map(row=>row.h).join(',')==='300,200,120'&&stackFor(mixed)[1].kind==='drawer');
    try{validateItem({...two,h:400});test('oversize stack rejected',false);}catch{test('oversize stack rejected',true);}
    try{validate({...clone(data),items:[...data.items,data.items[0]]});test('duplicate keys rejected',false);}catch{test('duplicate keys rejected',true);}
    try{validateItem({...two,drawerStack:[{kind:'tandem',size:'Invalid',h:-1}]});test('invalid stack rejected',false);}catch{test('invalid stack rejected',true);}
    const independent=stackFor(two);independent[0].h=999;test('stack copies independent',two.drawerStack[0].h===200);
    test('no room HTML sources',data.items.every(item=>!item.source));
    const finished={...base,doorStyle:'glass',doorAngle:105,drawerOpen:.5,carcassColor:'#123456',shutterColor:'#abcdef',drawerColor:'#aabbcc',drawerBodyColor:'#998877'};test('mechanisms and finishes JSON',validateItem(clone(finished)).drawerColor==='#aabbcc');
    for(const invalid of [{doorStyle:'sliding'},{doorAngle:121},{doorAngle:-1},{drawerOpen:2},{drawerOpen:'1'},{carcassColor:'red'},{shutterColor:'#xx1122'},{drawerColor:123},{drawerBodyColor:'#fff'}]){try{validateItem({...base,...invalid});test('invalid '+Object.keys(invalid)[0]+' rejected',false);}catch{test('invalid '+Object.keys(invalid)[0]+' rejected',true);}}
    return results;
  }
  if(location.hash==='#catalog-store'&&location.pathname===managerURL.pathname){
    document.documentElement.hidden=true;
    const initial=(async()=>{const saved=localStorage.getItem(storageKey);if(saved)return validate(JSON.parse(saved));if(location.protocol==='file:')return null;const response=await fetch(jsonURL,{cache:'no-store'});if(!response.ok)throw new Error('Catalog HTTP '+response.status);return validate(await response.json());})();
    addEventListener('message',async event=>{
      if(event.source!==parent||event.data?.channel!=='kitc-catalog')return;
      const {id,action,data}=event.data;
      try{let result;if(action==='save'){const saved=localStorage.getItem(storageKey),revision=saved?JSON.parse(saved).revision||0:0;if((data.revision||0)!==revision)throw new Error('Catalog changed in another page. Reload before saving.');result=validate(data);result.revision=revision+1;localStorage.setItem(storageKey,JSON.stringify(result));}else if(action==='get'){const saved=localStorage.getItem(storageKey);result=saved?validate(JSON.parse(saved)):await initial;}else throw new Error('Unknown catalog action');parent.postMessage({channel:'kitc-catalog',id,result},'*');}
      catch(error){parent.postMessage({channel:'kitc-catalog',id,error:error.message},'*');}
    });
    initial.catch(()=>{});
    return;
  }
  let frame,ready,sequence=0;
  function request(action,data) {
    if(!ready){frame=document.createElement('iframe');frame.hidden=true;frame.title='Shared catalog storage';frame.src=managerURL.href+'#catalog-store';ready=new Promise((resolve,reject)=>{frame.onload=resolve;frame.onerror=()=>reject(new Error('Catalog storage page could not load'));});document.body.append(frame);}
    return ready.then(()=>new Promise((resolve,reject)=>{const id=++sequence,timer=setTimeout(()=>{removeEventListener('message',receive);reject(new Error('Catalog storage did not respond'));},15000);function receive(event){if(event.source!==frame.contentWindow||event.data?.channel!=='kitc-catalog'||event.data.id!==id)return;clearTimeout(timer);removeEventListener('message',receive);event.data.error?reject(new Error(event.data.error)):resolve(event.data.result);}addEventListener('message',receive);frame.contentWindow.postMessage({channel:'kitc-catalog',id,action,data},'*');}));
  }
  window.RoomCatalog={load:()=>request('get'),save:data=>request('save',validate(data)),validate,validateItem,validateAppearance,stackFor,minimumSize,kinds,required,checks,jsonURL:jsonURL.href};
})();