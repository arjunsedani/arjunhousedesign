window.installModelEditor = async function (options) {
  const {THREE,scene,renderer,roots,getCamera,getControls,prepare=()=>{},curves=[]} = options;
  const {TransformControls} = await import('three/addons/controls/TransformControls.js');
  const entries = new Map(), byObject = new Map(), copies = new Map();
  const storageKey = 'kitc-model-edits-v1:' + location.pathname;
  const panel = document.createElement('details');
  panel.className = 'model-editor';panel.open = true;
  panel.innerHTML = `<summary>Model Editor</summary>
    <div class="edit-bar">
      <label class="edit-toggle"><input id="edit-enabled" type="checkbox">Edit model</label>
      <label class="edit-search">Search parts<input id="edit-search" type="search"></label>
      <label class="edit-object">Module / part<select id="edit-object"><option value="">Select a part</option></select></label>
      <button type="button" data-action="parent" title="Select parent assembly" aria-label="Parent assembly"><i data-lucide="corner-left-up"></i></button>
      <button type="button" data-action="focus" title="Frame selection" aria-label="Focus selection"><i data-lucide="focus"></i></button>
    </div>
    <div class="edit-bar" role="group" aria-label="Edit transforms">
      <button type="button" data-mode="translate" aria-pressed="true" title="Move"><i data-lucide="move-3d"></i>Move</button>
      <button type="button" data-mode="rotate" aria-pressed="false" title="Rotate"><i data-lucide="rotate-3d"></i>Rotate</button>
      <label>Axes<select id="edit-axes"><option>XYZ</option><option>X</option><option>Y</option><option>Z</option></select></label>
      <label>Move snap (mm)<select id="edit-snap"><option value="0">Free</option><option value="1">1</option><option value="10">10</option><option value="25" selected>25</option><option value="100">100</option></select></label>
      <label>Angle snap<select id="edit-angle-snap"><option value="0">Free</option><option value="1">1 deg</option><option value="5">5 deg</option><option value="15" selected>15 deg</option><option value="45">45 deg</option></select></label>
      <button type="button" data-action="copy" title="Copy (Ctrl+C)" aria-label="Copy part"><i data-lucide="copy"></i></button>
      <button type="button" data-action="paste" title="Paste (Ctrl+V)" aria-label="Paste part"><i data-lucide="clipboard-paste"></i></button>
      <button type="button" data-action="duplicate" title="Duplicate (Ctrl+D)" aria-label="Duplicate part"><i data-lucide="copy-plus"></i></button>
      <button type="button" data-action="delete" title="Delete" aria-label="Delete part"><i data-lucide="trash-2"></i></button>
      <button type="button" data-action="undo" title="Undo (Ctrl+Z)" aria-label="Undo edit"><i data-lucide="undo-2"></i></button>
      <button type="button" data-action="redo" title="Redo (Ctrl+Y)" aria-label="Redo edit"><i data-lucide="redo-2"></i></button>
      <button type="button" data-action="save" title="Download editable changes"><i data-lucide="save"></i>Save edits</button>
      <button type="button" data-action="open" title="Open saved changes"><i data-lucide="folder-open"></i>Open edits</button>
      <button type="button" data-action="csv" title="Current edited dimensions"><i data-lucide="sheet"></i>Edited CSV</button>
      <button type="button" data-action="reset" title="Restore original model"><i data-lucide="rotate-ccw"></i>Original</button>
      <button type="button" data-action="checks" title="Run editor geometry checks"><i data-lucide="check-check"></i>Check edits</button>
      <input id="edit-file" type="file" accept=".json,application/json" hidden>
    </div>
    <form id="edit-ply-form" class="edit-bar">
      <label>New plywood<select name="kind"><option value="side">Upright side / partition</option><option value="shelf">Horizontal shelf / top</option><option value="back">Back / front panel</option><option value="carcass">Five-panel carcass</option></select></label>
      <label>Thickness<select name="thickness"><option value="12">12 mm</option><option value="16">16 mm</option><option value="18" selected>18 mm</option></select></label>
      <label>Width (mm)<input name="width" type="number" min="1" max="30000" step="0.1" value="900" required></label>
      <label>Height (mm)<input name="height" type="number" min="1" max="30000" step="0.1" value="2400" required></label>
      <label>Depth (mm)<input name="depth" type="number" min="1" max="30000" step="0.1" value="600" required></label>
      <button type="submit"><i data-lucide="plus"></i>Add plywood</button>
    </form>
    <form id="edit-form"><div class="edit-fields">
      <label class="edit-name">Name<input name="name" maxlength="150" required></label>
      <label>Width (mm)<input name="width" type="number" min="0.1" max="100000" step="0.1" required></label>
      <label>Height (mm)<input name="height" type="number" min="0.1" max="100000" step="0.1" required></label>
      <label>Depth (mm)<input name="depth" type="number" min="0.1" max="100000" step="0.1" required></label>
      <label>Centre X (mm)<input name="x" type="number" min="-100000" max="100000" step="0.1" required></label>
      <label>Centre Y (mm)<input name="y" type="number" min="-100000" max="100000" step="0.1" required></label>
      <label>Centre Z (mm)<input name="z" type="number" min="-100000" max="100000" step="0.1" required></label>
      <label>Local X angle<input name="rx" type="number" min="-360" max="360" step="0.1" required></label>
      <label>Local Y angle<input name="ry" type="number" min="-360" max="360" step="0.1" required></label>
      <label>Local Z angle<input name="rz" type="number" min="-360" max="360" step="0.1" required></label>
      <label id="edit-curve-label" hidden>Corner radius (mm)<input name="curve" type="number" step="1"></label>
      <button type="submit"><i data-lucide="check"></i>Apply</button>
    </div></form>
    <output id="edit-status" class="edit-status" role="status">Original model</output>
    <output id="edit-checks" class="edit-status" role="status"></output>`;
  const viewport = renderer.domElement.parentElement;
  viewport.before(panel);
  const find = selector => panel.querySelector(selector), form = find('#edit-form');
  const status = text => {find('#edit-status').textContent = text;};
  const rounded = value => Math.round(value * 10) / 10;
  const metadata = new Map((options.records||[]).map(record=>[record.source||record.object||record.mesh,record]));
  curves.forEach((curve,index)=>{curve.object.userData.editorCurveKey=index;});
  let selected = null, enabled = false, dirty = false, clipboard = null, sequence = 0;
  let undoStack = [], redoStack = [], outline, press, dragStart, saveTimer;
  const attached = object => {for(let node=object;node;node=node.parent)if(node===scene)return true;return false;};
  function localBounds(object) {
    object.updateWorldMatrix(true,true);
    const inverse = object.matrixWorld.clone().invert(), bounds = new THREE.Box3();
    object.traverse(node=>{
      if(!node.isMesh||!node.visible||!node.geometry?.attributes.position)return;
      node.geometry.computeBoundingBox();
      bounds.union(node.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse,node.matrixWorld)));
    });
    return bounds;
  }
  function worldCenter(object) {return localBounds(object).getCenter(new THREE.Vector3()).applyMatrix4(object.matrixWorld);}
  function dimensions(entry) {const size=localBounds(entry.object).getSize(new THREE.Vector3()).multiply(entry.object.scale);return entry.axis==='z'?[Math.abs(size.z),Math.abs(size.y),Math.abs(size.x)]:[Math.abs(size.x),Math.abs(size.y),Math.abs(size.z)];}
  function registerTree(object,id,parentLabel='') {
    if(object.isSprite||object.isLine||object.isLight||object.isCamera||object.isMesh&&!object.visible)return;
    if(localBounds(object).isEmpty())return;
    const record=metadata.get(object), name=record?.name||object.name||object.userData.module||object.userData.partId||(object.isMesh?'Panel / '+object.geometry.type:'Assembly');
    const recipe=curves[object.userData.editorCurveKey];
    const entry={id,object,parent:object.parent,name,axis:object.userData.editorWidthAxis||record?.axis||'x',label:parentLabel,curve:recipe?{...recipe,value:object.userData.editorCurveValue??recipe.value,apply:value=>{recipe.apply(value,object);object.userData.editorCurveValue=value;}}:null};
    entries.set(id,entry);byObject.set(object,entry);
    object.children.forEach((child,index)=>registerTree(child,id+'/'+index,parentLabel?parentLabel+' / '+name:name));
  }
  for(const [name,root] of Object.entries(roots)){if(!root.name)root.name=name;registerTree(root,name);}
  function capture() {
    return [...entries.values()].filter(entry=>attached(entry.object)).map(entry=>({id:entry.id,name:entry.name,position:entry.object.position.toArray(),quaternion:entry.object.quaternion.toArray(),scale:entry.object.scale.toArray(),curve:entry.curve?.value}));
  }
  const original = capture();
  const originalJSON = JSON.stringify(original);
  function restore(states) {
    const stateMap=new Map(states.map(state=>[state.id,state]));
    for(const entry of entries.values()){
      const state=stateMap.get(entry.id);
      if(!state){entry.object.removeFromParent();continue;}
      if(entry.object.parent!==entry.parent)entry.parent.add(entry.object);
      entry.name=state.name;entry.object.position.fromArray(state.position);entry.object.quaternion.fromArray(state.quaternion);entry.object.scale.fromArray(state.scale);
      if(entry.curve&&state.curve!==undefined&&entry.curve.value!==state.curve){entry.curve.apply(state.curve);entry.curve.value=state.curve;}
    }
    if(selected&&!attached(selected.object))selected=null;
  }
  function remember() {undoStack.push(capture());if(undoStack.length>25)undoStack.shift();redoStack=[];}
  function payload() {return {version:1,page:location.pathname,states:capture(),copies:[...copies.values()].filter(copy=>entries.has(copy.id)&&attached(entries.get(copy.id).object))};}
  function persist() {
    clearTimeout(saveTimer);
    saveTimer=setTimeout(()=>{try{localStorage.setItem(storageKey,JSON.stringify(payload()));}catch{status('Local storage full or unavailable. Use Save edits.');}},300);
  }
  function invalidate() {
    dirty=JSON.stringify(capture())!==originalJSON;
    find('#edit-status').classList.toggle('edit-hold',dirty);
    if(dirty){status('EDITED MODEL / fit, mechanisms and cutting release require review.');for(const id of ['checks','check-status','factory-checks']){const output=document.getElementById(id);if(output)output.textContent='Original-study checks are not valid for edited geometry.';}}
    else status('Original geometry restored / reload to rerun study checks.');
    const exportButton=document.getElementById('parts-csv');if(exportButton){exportButton.disabled=dirty;exportButton.title=dirty?'Original schedule is stale. Use Edited CSV.':'Original study CSV';}
  }
  function render() {gizmo.camera=getCamera();renderer.render(scene,getCamera());}
  const pivot=new THREE.Object3D();scene.add(pivot);
  const gizmo=new TransformControls(getCamera(),renderer.domElement);scene.add(gizmo.getHelper());gizmo.setSize(.85);gizmo.setSpace('world');gizmo.setTranslationSnap(25);gizmo.setRotationSnap(THREE.MathUtils.degToRad(15));
  function updatePivot() {
    gizmo.detach();
    if(outline){scene.remove(outline);outline.geometry.dispose();outline.material.dispose();outline=null;}
    if(!enabled||!selected||!attached(selected.object))return;
    pivot.position.copy(worldCenter(selected.object));pivot.quaternion.identity();pivot.scale.set(1,1,1);pivot.updateMatrixWorld(true);
    gizmo.attach(pivot);outline=new THREE.BoxHelper(selected.object,'#c15d36');outline.material.depthTest=false;outline.renderOrder=999;scene.add(outline);
  }
  function list() {
    const query=find('#edit-search').value.toLowerCase(),selector=find('#edit-object');selector.replaceChildren(new Option('Select a module or part',''));
    for(const entry of entries.values())if(attached(entry.object)&&(entry===selected||(entry.label+' '+entry.name+' '+entry.id).toLowerCase().includes(query))){const label=entry.id+' / '+entry.name;selector.add(new Option(label,entry.id));}
    selector.value=selected?.id||'';
  }
  function fields() {
    for(const control of form.elements)control.disabled=!selected;
    if(!selected)return;
    const size=dimensions(selected),center=worldCenter(selected.object),rotation=selected.object.rotation;
    const values={name:selected.name,width:size[0],height:size[1],depth:size[2],x:center.x,y:center.y,z:center.z,rx:THREE.MathUtils.radToDeg(rotation.x),ry:THREE.MathUtils.radToDeg(rotation.y),rz:THREE.MathUtils.radToDeg(rotation.z)};
    for(const [name,value] of Object.entries(values))form.elements.namedItem(name).value=typeof value==='number'?rounded(value):value;
    find('#edit-curve-label').hidden=!selected.curve;
    const curveInput=form.elements.namedItem('curve');curveInput.required=Boolean(selected.curve);curveInput.disabled=!selected.curve;
    if(selected.curve){curveInput.value=selected.curve.value;curveInput.min=selected.curve.min;curveInput.max=selected.curve.max;}
  }
  function refresh() {list();fields();updatePivot();find('[data-action="undo"]').disabled=!undoStack.length;find('[data-action="redo"]').disabled=!redoStack.length;find('[data-action="paste"]').disabled=!clipboard;render();}
  function enable() {if(!enabled){prepare();enabled=true;find('#edit-enabled').checked=true;}gizmo.camera=getCamera();}
  function select(entry) {selected=entry||null;if(selected)enable();refresh();if(selected)document.dispatchEvent(new Event('studio:selection'));}
  function commit() {invalidate();persist();refresh();}
  function moveCenter(object,center) {const before=worldCenter(object),parent=object.parent;object.position.add(parent.worldToLocal(center.clone()).sub(parent.worldToLocal(before)));object.updateWorldMatrix(true,true);}
  function resizeEntry(entry,desired) {const current=dimensions(entry),order=entry.axis==='z'?['z','y','x']:['x','y','z'];order.forEach((axis,index)=>{if(current[index]>.0001)entry.object.scale[axis]*=desired[index]/current[index];});entry.object.updateWorldMatrix(true,true);}
  form.onsubmit=event=>{
    event.preventDefault();if(!selected)return;enable();remember();
    const value=name=>Number(form.elements.namedItem(name).value),center=new THREE.Vector3(value('x'),value('y'),value('z'));
    selected.name=form.elements.namedItem('name').value.trim()||'Unnamed part';
    if(selected.curve){selected.curve.value=value('curve');selected.curve.apply(selected.curve.value);}
    resizeEntry(selected,[value('width'),value('height'),value('depth')]);
    selected.object.rotation.set(THREE.MathUtils.degToRad(value('rx')),THREE.MathUtils.degToRad(value('ry')),THREE.MathUtils.degToRad(value('rz')));
    moveCenter(selected.object,center);commit();
  };
  gizmo.addEventListener('change',()=>{if(outline)outline.update();render();});
  gizmo.addEventListener('dragging-changed',event=>{getControls().enabled=!event.value;});
  gizmo.addEventListener('mouseDown',()=>{if(!selected)return;press=null;remember();selected.object.updateWorldMatrix(true,true);pivot.updateMatrixWorld(true);dragStart={inverse:pivot.matrixWorld.clone().invert(),world:selected.object.matrixWorld.clone()};});
  function applyDelta(object,delta,world) {object.parent.updateWorldMatrix(true,false);const local=object.parent.matrixWorld.clone().invert().multiply(delta).multiply(world);local.decompose(object.position,object.quaternion,object.scale);object.updateWorldMatrix(true,true);}
  gizmo.addEventListener('objectChange',()=>{if(!selected||!dragStart)return;pivot.updateMatrixWorld(true);applyDelta(selected.object,new THREE.Matrix4().multiplyMatrices(pivot.matrixWorld,dragStart.inverse),dragStart.world);fields();outline?.update();render();});
  gizmo.addEventListener('mouseUp',()=>{dragStart=null;commit();});
  renderer.domElement.addEventListener('pointerdown',event=>{if(enabled&&event.button===0&&!gizmo.axis&&!gizmo.dragging)press={x:event.clientX,y:event.clientY};},true);
  renderer.domElement.addEventListener('pointerup',event=>{
    const start=press;press=null;if(!start||gizmo.dragging||Math.hypot(event.clientX-start.x,event.clientY-start.y)>4)return;
    const bounds=renderer.domElement.getBoundingClientRect(),ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((event.clientX-bounds.left)/bounds.width*2-1,-(event.clientY-bounds.top)/bounds.height*2+1),getCamera());
    const visible=object=>{for(let node=object;node&&node!==scene;node=node.parent)if(!node.visible)return false;return true;};
    const hit=ray.intersectObjects([...entries.values()].filter(entry=>entry.object.isMesh&&attached(entry.object)&&visible(entry.object)).map(entry=>entry.object),false)[0];if(hit)select(byObject.get(hit.object));
  });
  renderer.domElement.addEventListener('pointercancel',()=>{press=null;});
  find('#edit-enabled').onchange=event=>{if(event.target.checked)enable();else{enabled=false;gizmo.detach();getControls().enabled=true;}refresh();};
  find('#edit-object').onchange=event=>select(entries.get(event.target.value));find('#edit-search').oninput=list;
  find('#edit-search').onkeydown=event=>{if(event.key==='Enter'){event.preventDefault();const query=event.target.value.toLowerCase();select([...entries.values()].find(entry=>attached(entry.object)&&(entry.label+' '+entry.name+' '+entry.id).toLowerCase().includes(query)));}};
  for(const button of panel.querySelectorAll('[data-mode]'))button.onclick=()=>{enable();gizmo.setMode(button.dataset.mode);panel.querySelectorAll('[data-mode]').forEach(other=>other.setAttribute('aria-pressed',String(other===button)));updatePivot();render();};
  find('#edit-axes').onchange=()=>{const axes=find('#edit-axes').value;gizmo.showX=axes.includes('X');gizmo.showY=axes.includes('Y');gizmo.showZ=axes.includes('Z');render();};
  find('#edit-snap').onchange=()=>gizmo.setTranslationSnap(Number(find('#edit-snap').value)||null);
  find('#edit-angle-snap').onchange=()=>gizmo.setRotationSnap(THREE.MathUtils.degToRad(Number(find('#edit-angle-snap').value))||null);
  function cloneIndependent(object) {const copy=object.clone(true);copy.traverse(node=>{if(node.geometry)node.geometry=node.geometry.clone();});return copy;}
  function serializeObject(object) {
    const copy=object.clone(true),geometries=[];
    copy.traverse(node=>{if(node.geometry){node.geometry=new THREE.BufferGeometry().copy(node.geometry);geometries.push(node.geometry);}});
    const data=copy.toJSON();geometries.forEach(geometry=>geometry.dispose());return data;
  }
  function copySelection() {
    if(!selected)return;const object=cloneIndependent(selected.object);object.name=selected.name+' copy';
    const originals=[],clones=[];selected.object.traverse(node=>originals.push(node));object.traverse(node=>clones.push(node));
    clones.forEach((node,index)=>{const entry=byObject.get(originals[index]);if(entry){node.name=entry.name+(index===0?' copy':'');node.userData.editorWidthAxis=entry.axis;if(entry.curve)node.userData.editorCurveValue=entry.curve.value;}});
    clipboard={object,parent:selected.parent,axis:selected.axis};find('[data-action="paste"]').disabled=false;status('Copied '+selected.name);
  }
  function pasteSelection() {
    if(!clipboard)return;enable();remember();const object=cloneIndependent(clipboard.object),id='copy-'+(++sequence),parent=attached(clipboard.parent)?clipboard.parent:scene;
    parent.add(object);object.position.x+=100;object.position.z+=100;registerTree(object,id,'Copy');entries.get(id).axis=clipboard.axis;
    copies.set(id,{id,parent:byObject.get(parent)?.id||null,axis:clipboard.axis,object:serializeObject(object)});selected=entries.get(id);commit();
  }
  function plywoodObject(kind,thickness,width,height,depth) {
    const object=new THREE.Group(),finish=new THREE.MeshStandardMaterial({color:'#c7b397',roughness:.8});object.name=`${thickness} mm plywood / ${kind==='carcass'?'custom carcass':kind==='side'?'side panel':kind==='shelf'?'shelf / top':'back / front'}`;
    const piece=(name,size,position)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),finish);mesh.name=name;mesh.position.set(...position);mesh.castShadow=true;mesh.receiveShadow=true;object.add(mesh);};
    if(kind==='carcass'){
      if(Math.min(width,height,depth)<=thickness*2)throw new Error('Carcass dimensions must exceed twice the board thickness');
      for(const direction of [-1,1])piece(direction<0?'Left side':'Right side',[thickness,height,depth],[direction*(width-thickness)/2,height/2,0]);
      for(const level of [thickness/2,height-thickness/2])piece(level<height/2?'Bottom':'Top',[width-2*thickness,thickness,depth-thickness],[0,level,thickness/2]);
      piece('Back',[width-2*thickness,height,thickness],[0,height/2,-(depth-thickness)/2]);
    }else{const size=[kind==='side'?thickness:width,kind==='shelf'?thickness:height,kind==='back'?thickness:depth];piece(object.name,size,[0,size[1]/2,0]);}
    return object;
  }
  const plyForm=find('#edit-ply-form');
  function plywoodInputs() {const kind=plyForm.elements.kind.value,axis=({side:'width',shelf:'height',back:'depth'})[kind];for(const name of ['width','height','depth']){const input=plyForm.elements.namedItem(name);if(input.disabled&&name!==axis)input.value=({width:900,height:2400,depth:600})[name];input.disabled=name===axis;if(input.disabled)input.value=plyForm.elements.thickness.value;}}
  plyForm.elements.kind.onchange=plywoodInputs;plyForm.elements.thickness.onchange=plywoodInputs;plywoodInputs();
  plyForm.onsubmit=event=>{
    event.preventDefault();try{
      const value=name=>Number(plyForm.elements.namedItem(name).value),object=plywoodObject(plyForm.elements.kind.value,value('thickness'),value('width'),value('height'),value('depth'));
      enable();remember();const id='copy-'+(++sequence),target=getControls().target;object.position.set(target.x,0,target.z);scene.add(object);registerTree(object,id,'Custom plywood');copies.set(id,{id,parent:null,axis:'x',object:serializeObject(object)});selected=entries.get(id);commit();
    }catch(error){status(error.message);}
  };
  function undo(redo=false) {const source=redo?redoStack:undoStack,target=redo?undoStack:redoStack;if(!source.length)return;enable();target.push(capture());restore(source.pop());commit();}
  function download(name,data,type) {const url=URL.createObjectURL(new Blob([data],{type})),link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  function validate(data) {
    if(data?.version!==1||data.page!==location.pathname||!Array.isArray(data.states)||data.states.length>20000||!Array.isArray(data.copies)||data.copies.length>200)throw new Error('Wrong page or invalid edit file');
    const ids=new Set();for(const state of data.states){if(typeof state.id!=='string'||ids.has(state.id)||typeof state.name!=='string'||state.name.length>150)throw new Error('Invalid part');ids.add(state.id);for(const [key,length]of [['position',3],['quaternion',4],['scale',3]])if(!Array.isArray(state[key])||state[key].length!==length||state[key].some(value=>!Number.isFinite(value)||Math.abs(value)>100000))throw new Error('Invalid transform');if(state.scale.some(value=>Math.abs(value)<1e-8)||Math.abs(Math.hypot(...state.quaternion)-1)>.001)throw new Error('Invalid scale or rotation');const curve=entries.get(state.id)?.curve;if(curve&&(!Number.isFinite(state.curve)||state.curve<curve.min||state.curve>curve.max))throw new Error('Invalid curve radius');}
    const copyIds=new Set();for(const copy of data.copies){if(typeof copy.id!=='string'||!/^copy-\d+$/.test(copy.id)||copyIds.has(copy.id)||!copy.object?.object||copy.parent!==null&&!ids.has(copy.parent))throw new Error('Invalid copied assembly');copyIds.add(copy.id);}
    return data;
  }
  function load(data) {
    validate(data);
    const mapping=new Map(data.copies.map(copy=>[copy.id,'copy-'+(++sequence)]));
    const mapped=id=>{if(!id)return id;const [root,...tail]=id.split('/');return [mapping.get(root)||root,...tail].join('/');};
    const states=data.states.map(state=>({...state,id:mapped(state.id)}));
    const staged=data.copies.map(copy=>({...copy,id:mapped(copy.id),parent:mapped(copy.parent),parsed:new THREE.ObjectLoader().parse(copy.object)}));
    const incomingIds=new Set(entries.keys());for(const copy of staged){const visit=(object,id)=>{incomingIds.add(id);object.children.forEach((child,index)=>visit(child,id+'/'+index));};visit(copy.parsed,copy.id);}
    if(states.some(state=>!incomingIds.has(state.id)))throw new Error('Part IDs differ from this study revision');
    enable();remember();
    for(const copy of staged){const parent=entries.get(copy.parent)?.object||scene;parent.add(copy.parsed);registerTree(copy.parsed,copy.id,'Copy');entries.get(copy.id).axis=copy.axis;copies.set(copy.id,{id:copy.id,parent:copy.parent,axis:copy.axis,object:copy.object});}
    restore(states);commit();
  }
  function checks() {
    const results=[],test=(name,pass)=>results.push({name,pass:Boolean(pass)});
    const parent=new THREE.Group(),object=new THREE.Mesh(new THREE.BoxGeometry(100,200,300));parent.position.set(900,250,800);parent.rotation.y=Math.PI/2;parent.add(object);scene.add(parent);
    const entry={object,axis:'x'};
    try{
      const center=worldCenter(object);resizeEntry(entry,[80,160,240]);test('local dimension resize',dimensions(entry).every((size,index)=>Math.abs(size-[80,160,240][index])<.001));
      moveCenter(object,new THREE.Vector3(1100,500,1300));test('nested XYZ movement',worldCenter(object).distanceTo(new THREE.Vector3(1100,500,1300))<.001);
      object.updateWorldMatrix(true,true);const before=object.matrixWorld.clone(),delta=new THREE.Matrix4().makeTranslation(30,40,50);applyDelta(object,delta,before);test('gizmo world translation',worldCenter(object).distanceTo(new THREE.Vector3(1130,540,1350))<.001);
      const pivotCenter=worldCenter(object),rotation=new THREE.Matrix4().makeTranslation(...pivotCenter.toArray()).multiply(new THREE.Matrix4().makeRotationY(Math.PI/4)).multiply(new THREE.Matrix4().makeTranslation(...pivotCenter.clone().negate().toArray()));applyDelta(object,rotation,object.matrixWorld.clone());test('rotation keeps centre',worldCenter(object).distanceTo(pivotCenter)<.001);
      const copy=cloneIndependent(object);test('copy geometry independent',copy.geometry!==object.geometry&&copy.uuid!==object.uuid);copy.geometry.dispose();
      const serialized=serializeObject(object),reopened=new THREE.ObjectLoader().parse(JSON.parse(JSON.stringify(serialized)));test('copied geometry JSON round trip',dimensions({object:reopened,axis:'x'}).every((size,index)=>Math.abs(size-dimensions(entry)[index])<.001));reopened.geometry.dispose();reopened.material.dispose();
      const saved=capture();validate(payload());test('save validation',saved.length>0&&saved.every(state=>entries.has(state.id)));test('unique part identities',new Set(saved.map(state=>state.id)).size===saved.length);
      const mirrored=JSON.parse(JSON.stringify(payload()));mirrored.states[0].scale[0]*=-1;validate(mirrored);test('mirrored geometry save',true);
      test('initial centre finite',center.toArray().every(Number.isFinite));
      const live=[...entries.values()].find(candidate=>candidate.object.isMesh&&attached(candidate.object));
      if(live){const initial=dimensions(live),scale=live.object.scale.clone();try{resizeEntry(live,initial.map(size=>size*.9));test('real model part resize',dimensions(live).every((size,index)=>Math.abs(size-initial[index]*.9)<.001));}finally{live.object.scale.copy(scale);live.object.updateWorldMatrix(true,true);}test('real part restored',dimensions(live).every((size,index)=>Math.abs(size-initial[index])<.001));}
      const assembly=[...entries.values()].find(candidate=>/drawer|tandem/i.test(candidate.name)&&candidate.object.isGroup&&attached(candidate.object));
      if(assembly){const restored=new THREE.ObjectLoader().parse(JSON.parse(JSON.stringify(serializeObject(assembly.object))));test('actual assembly JSON round trip',dimensions({object:restored,axis:assembly.axis}).every((size,index)=>Math.abs(size-dimensions(assembly)[index])<.001));restored.traverse(node=>{node.geometry?.dispose();if(node.material)for(const material of Array.isArray(node.material)?node.material:[node.material])material.dispose();});}
      for(const curveEntry of [...entries.values()].filter(candidate=>candidate.curve&&attached(candidate.object))){const value=curveEntry.curve.value;try{curveEntry.curve.apply(Math.max(curveEntry.curve.min,value-100));test('curve rebuild '+curveEntry.id,!localBounds(curveEntry.object).isEmpty()&&dimensions(curveEntry).every(Number.isFinite));}finally{curveEntry.curve.apply(value);}}
      for(const thickness of [12,16,18])for(const kind of ['side','shelf','back','carcass']){const sample=plywoodObject(kind,thickness,900,2400,600),extent=dimensions({object:sample,axis:'x'}),expected=[kind==='side'?thickness:900,kind==='shelf'?thickness:2400,kind==='back'?thickness:600];test(`${thickness} mm ${kind} creation`,extent.every((size,index)=>Math.abs(size-expected[index])<.001));sample.traverse(node=>{node.geometry?.dispose();node.material?.dispose();});}
    }catch(error){test(error.message,false);}finally{parent.removeFromParent();object.geometry.dispose();object.material.dispose();}
    render();const canvas=document.createElement('canvas');canvas.width=32;canvas.height=32;const context=canvas.getContext('2d');context.drawImage(renderer.domElement,0,0,32,32);const pixels=context.getImageData(0,0,32,32).data,colors=new Set();for(let index=0;index<pixels.length;index+=4)colors.add(pixels.slice(index,index+3).join(','));test('nonblank viewport',colors.size>8);
    find('#edit-checks').textContent=`EDITOR ${results.every(result=>result.pass)?'PASS':'FAILED'} / ${results.filter(result=>result.pass).length}/${results.length} / ${colors.size} pixel colors / `+results.filter(result=>!result.pass).map(result=>result.name).join(', ');return results;
  }
  const actions={
    parent:()=>select(byObject.get(selected?.object.parent)),
    focus:()=>{if(!selected)return;const bounds=new THREE.Box3().setFromObject(selected.object),center=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3()),camera=getCamera(),controls=getControls(),aspect=viewport.clientWidth/viewport.clientHeight,distance=Math.max(size.x/Math.min(aspect,1),size.y,size.z,200)*2;controls.target.copy(center);camera.position.copy(center).add(new THREE.Vector3(distance*.65,distance*.45,distance));if(camera.isOrthographicCamera){const span=Math.max(size.y,size.x/aspect,size.z,200)*1.6;camera.left=-span*aspect/2;camera.right=span*aspect/2;camera.top=span/2;camera.bottom=-span/2;camera.zoom=1;camera.updateProjectionMatrix();}controls.update();render();},
    copy:copySelection,paste:pasteSelection,duplicate:()=>{copySelection();if(selected)pasteSelection();},
    delete:()=>{if(!selected)return;enable();remember();selected.object.removeFromParent();selected=null;commit();},
    undo:()=>undo(),redo:()=>undo(true),
    save:()=>download(location.pathname.split('/').pop().replace('.html','')+'-edits.json',JSON.stringify(payload()),'application/json'),
    open:()=>find('#edit-file').click(),
    reset:()=>{if(!confirm('Restore the original model? Undo keeps the current edits.'))return;remember();restore(original);selected=null;commit();},
    csv:()=>{const rows=[['Part','Name','W mm','H mm','D mm','Centre X','Centre Y','Centre Z','Release'],...[...entries.values()].filter(entry=>attached(entry.object)).map(entry=>[entry.id,entry.name,...dimensions(entry).map(rounded),...worldCenter(entry.object).toArray().map(rounded),'EDITED MODEL / NOT FOR CUTTING'])];download('edited-model-dimensions.csv',rows.map(row=>row.map(value=>'"'+String(value).replaceAll('"','""')+'"').join(',')).join('\r\n'),'text/csv');},
    checks:()=>{checks();status((dirty?'EDITED MODEL / fit review required. ':'')+find('#edit-checks').textContent);}
  };
  panel.querySelectorAll('[data-action]').forEach(button=>button.onclick=()=>{try{actions[button.dataset.action]();}catch(error){status(error.message);}});
  find('#edit-file').onchange=async event=>{const file=event.target.files[0];if(!file)return;try{if(file.size>30000000)throw new Error('Edit file exceeds 30 MB');load(JSON.parse(await file.text()));}catch(error){status('Open failed: '+error.message);}event.target.value='';};
  document.addEventListener('keydown',event=>{if(!enabled||['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName)||document.activeElement.isContentEditable)return;const key=event.key.toLowerCase(),command=event.ctrlKey||event.metaKey;if(command&&['c','v','d','z','y'].includes(key)){event.preventDefault();({c:copySelection,v:pasteSelection,d:actions.duplicate,z:()=>undo(event.shiftKey),y:()=>undo(true)})[key]();}else if(event.key==='Delete')actions.delete();});
  document.addEventListener('change',event=>{if(!panel.contains(event.target)){gizmo.camera=getCamera();if(enabled)updatePivot();}});
  const api={get active(){return enabled;},get locked(){return enabled||dirty;},checks,get parts(){return [...entries.values()].filter(entry=>attached(entry.object)).map(entry=>({id:entry.id,name:entry.name}));}};
  window.roomEditor=api;
  try{const saved=localStorage.getItem(storageKey);if(saved){load(JSON.parse(saved));status('Saved edits restored / fit and cutting review required.');}}catch(error){status('Saved edits not restored: '+error.message);}
  refresh();checks();
  import('https://cdn.jsdelivr.net/npm/lucide@0.468.0/+esm').then(({createIcons,icons})=>createIcons({icons})).catch(()=>{});
  return api;
};