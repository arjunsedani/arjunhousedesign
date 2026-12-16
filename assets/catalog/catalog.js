(() => {
  const clone=value=>JSON.parse(JSON.stringify(value));
  const kinds=['cabinet','drawer','tandem','shelf','panel','rail','assembly','bed','sofa','chair','table','murphy','appliance'];
  const required=['master','bay','seven','open','tandem-bank','hob','sink','upper','pantry','counter','fridge','tv','glass','mandir','sofa','dining','chair','coffee','bed','double','murphy','dresser','desk','window-seat','drawer','tandem','shelf','glass-shelf','panel','rail','custom-module',...[12,16,18].flatMap(thickness=>['side','shelf','back'].map(axis=>`ply-${thickness}-${axis}`))];
  const storageKey='kitc-catalog-v1',scriptURL=new URL(document.currentScript.src),managerURL=new URL('../../catalog.html',scriptURL),jsonURL=new URL('catalog.json',scriptURL);
  function minimumSize(kind) {return ({drawer:[80,50,80],tandem:[80,50,80],bed:[400,300,600],sofa:[800,600,600],chair:[200,500,200],table:[250,100,250],cabinet:[120,150,120],murphy:[500,1000,200]})[kind]||[1,1,1];}
  function bayFor(item,index) {
    const available=item.w-(item.bays+1)*item.board,weights=Array.from({length:item.bays},(_,bay)=>item.compartments?.[bay]?.share??1),total=weights.reduce((sum,value)=>sum+value,0),width=available*weights[index]/total,left=-item.w/2+item.board+index*item.board+available*weights.slice(0,index).reduce((sum,value)=>sum+value,0)/total;
    return {w:width,x:left+width/2,minY:item.plinth+item.board,maxY:item.h-(item.countertop||0)-item.board,d:item.d-item.back-item.front};
  }
  function stackFor(item,bay=0) {
    if(item.compartments){const count=item.compartments[bay].drawers,cavity=bayFor(item,bay),height=item.builder==='tandem-bank'?(cavity.maxY-cavity.minY-2-count*4)/Math.max(count,1):180;return Array.from({length:count},()=>({kind:item.builder==='tandem-bank'?'tandem':'drawer',size:'Configured',h:height}));}
    if(Array.isArray(item.drawerStack))return clone(item.drawerStack);
    const count=item.pattern?.[bay]??item.drawers,available=item.h-item.plinth-2*item.board;
    return Array.from({length:Math.min(10,Math.max(0,count||0))},()=>({kind:item.tandem?'tandem':'drawer',size:'Standard',h:Math.max(50,Math.min(203.2,(available-12)/Math.max(count,1)))}));
  }
  function validateAppearance(item) {
    for(const name of ['carcassColor','shutterColor','drawerColor','drawerBodyColor','wallColor'])if(item[name]!==undefined&&!/^#[0-9a-f]{6}$/i.test(item[name]))throw new Error('Invalid '+name);
    if(item.doorStyle!==undefined&&!['auto','hinged','glass','none'].includes(item.doorStyle))throw new Error('Invalid shutter style');
    for(const [name,max]of [['doorAngle',120],['drawerOpen',1]])if(item[name]!==undefined&&(!Number.isFinite(item[name])||item[name]<0||item[name]>max))throw new Error('Invalid '+name);
  }
  function validateLayout(item) {
    if(item.builder!==undefined&&!['wardrobe','tandem-bank'].includes(item.builder))throw new Error('Invalid cabinet builder');
    if(item.countertop!==undefined&&(!Number.isFinite(item.countertop)||item.countertop<12||item.countertop>60))throw new Error('Countertop thickness must be 12-60 mm');
    if(item.compartments===undefined){if(item.builder)throw new Error('Cabinet builder requires compartments');return;}
    if(item.kind!=='cabinet'||!Array.isArray(item.compartments)||item.compartments.length!==item.bays||item.bays<1||item.bays>8)throw new Error('Compartment count must match cabinet bays');
    for(const compartment of item.compartments)if(!compartment||!Number.isFinite(compartment.share)||compartment.share<=0||compartment.share>30000||!Number.isInteger(compartment.drawers)||compartment.drawers<0||compartment.drawers>10||!Number.isInteger(compartment.shelves)||compartment.shelves<0||compartment.shelves>12||typeof compartment.hanging!=='boolean')throw new Error('Invalid compartment settings');
    for(const [index,compartment]of item.compartments.entries()){
      const cavity=bayFor(item,index),available=cavity.maxY-cavity.minY-item.loft-(item.loft?item.board:0),stack=stackFor(item,index),used=2+stack.reduce((sum,row)=>sum+row.h+4,0)+(stack.length&&item.builder!=='tandem-bank'?item.board:0)+compartment.shelves*(180+item.board)+(compartment.hanging?900:0);
      if(cavity.w<150||cavity.d<80||compartment.drawers&&cavity.w-2*item.runner<80)throw new Error('Compartment '+(index+1)+' is too narrow');
      if(stack.some(row=>row.h<50)||used>available+.001)throw new Error('Compartment '+(index+1)+' contents exceed its usable height');
      if(item.builder==='tandem-bank'&&(compartment.hanging||compartment.shelves||![2,3].includes(compartment.drawers)))throw new Error('Tandem columns require two or three drawers');
    }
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
    validateLayout(item);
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
    const configured={...base,w:1828.8,h:2400,plinth:100,loft:0,bays:2,drawers:0,shelves:0,drawerStack:undefined,builder:'wardrobe',compartments:[{share:1,drawers:2,shelves:0,hanging:true},{share:2,drawers:0,shelves:4,hanging:false}]};
    test('unequal compartments validate',Boolean(validateItem(configured)));test('compartment widths follow shares',Math.abs(bayFor(configured,1).w-2*bayFor(configured,0).w)<.001);test('compartments fill cabinet width',Math.abs(bayFor(configured,0).w+bayFor(configured,1).w+3*configured.board-configured.w)<.001);test('independent bay drawer counts',stackFor(configured,0).length===2&&stackFor(configured,1).length===0);
    for(const height of [600,900])for(const count of [2,3]){const bank={...configured,w:600,h:height,bays:1,builder:'tandem-bank',countertop:20,compartments:[{share:1,drawers:count,shelves:0,hanging:false}]};test(height+' mm / '+count+' tandem layout',Boolean(validateItem(bank))&&stackFor(bank).length===count&&stackFor(bank).every(row=>row.h>=50));}
    for(const compartments of [[{share:0,drawers:0,shelves:0,hanging:false}],[{share:1,drawers:10,shelves:12,hanging:true}]]){try{validateItem({...configured,bays:1,compartments});test('invalid compartment rejected',false);}catch{test('invalid compartment rejected',true);}}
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
  window.RoomCatalog={load:()=>request('get'),save:data=>request('save',validate(data)),validate,validateItem,validateAppearance,validateLayout,bayFor,stackFor,minimumSize,kinds,required,checks,jsonURL:jsonURL.href};
})();