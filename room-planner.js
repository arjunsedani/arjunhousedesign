(async () => {
const [THREE,{OrbitControls},{TransformControls},{OBB},{RoundedBoxGeometry},{RoomEnvironment}] = await Promise.all([
  import('three'),import('three/addons/controls/OrbitControls.js'),import('three/addons/controls/TransformControls.js'),import('three/addons/math/OBB.js'),import('three/addons/geometries/RoundedBoxGeometry.js'),import('three/addons/environments/RoomEnvironment.js')
]);

const element = id => document.getElementById(id);
const clone = value => JSON.parse(JSON.stringify(value));
const number = value => Number(value.toFixed(1));
const radians = degrees => THREE.MathUtils.degToRad(degrees);
const storageKey = 'kitc-room-workshop-v1';
let catalogData=await RoomCatalog.load();
if(!catalogData)throw new Error('Catalog not initialized. Open Catalog Manager, import assets/catalog/catalog.json, then reload this page');
let catalog=catalogData.items;
const roomSpecs = {master:['Master bedroom',4150,4350,'#e1e9e1',2770],bed1:['Bedroom 1',3630,3560,'#e0e9ed',2810],bed2:['Bedroom 2',3300,3560,'#eee3de',2810],kitchen:['Kitchen',2630,3500,'#e6e9df',2790],living:['Living + dining',8975,3300,'#e2e8e5',2790]};
let project = {version:1,rooms:[],walls:[],openings:[],items:[],library:[]};
let selected = null, activeRoom = '', view = 'plan', tool = 'select', anchor = null, drag = null, transformMode = 'xyz', selectionPress = null;
let drawingDraft = null, clipboard = null;
let history = [], future = [], restoring = false, autoTimer, icons;
const groups = new Map(), structural = [], materials = new Map();
const viewport = element('viewport');
const scene = new THREE.Scene();scene.background = new THREE.Color('#e3ece8');
let renderer;
try { renderer = new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); }
catch (error) { element('loading').textContent = 'WebGL is unavailable. Enable browser hardware acceleration and reload.';throw error; }
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace = THREE.SRGBColorSpace;
setInteriorToneMapping(THREE,renderer);renderer.toneMappingExposure = 1;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const environmentScene=new RoomEnvironment(),environmentGenerator=new THREE.PMREMGenerator(renderer),environmentMap=environmentGenerator.fromScene(environmentScene,.04);scene.environment=environmentMap.texture;environmentScene.dispose();environmentGenerator.dispose();
viewport.prepend(renderer.domElement);renderer.domElement.setAttribute('aria-label','Scaled room and furniture drawing');
const perspective = new THREE.PerspectiveCamera(42,1,1,100000);
const planCamera = new THREE.OrthographicCamera(-5000,5000,5000,-5000,1,100000);
planCamera.up.set(0,0,-1);let camera = planCamera, span = 13000;
let controls = new OrbitControls(camera,renderer.domElement);controls.enableRotate = false;controls.enableDamping = false;
const transform = new TransformControls(camera,renderer.domElement);scene.add(transform.getHelper());
transform.setMode('translate');transform.setSpace('world');transform.setSize(.85);
transform.addEventListener('change',render);
const content = new THREE.Group(), annotations = new THREE.Group(), previews = new THREE.Group();scene.add(content,annotations,previews);
const grid = new THREE.GridHelper(40000,400,'#b4c9bf','#d3dfd8');grid.position.set(10000,-1,10000);scene.add(grid);
const skyLight=new THREE.HemisphereLight('#e4f0ff','#8d8a78',1);scene.add(skyLight);
const light = new THREE.DirectionalLight('#fff8eb',2);light.position.set(-6000,15000,6000);scene.add(light);
const fill = new THREE.DirectionalLight('#d9e8ff',.8);fill.position.set(12000,10000,-4000);scene.add(fill);
light.castShadow=true;light.shadow.mapSize.set(2048,2048);light.shadow.normalBias=6;light.shadow.bias=-.00015;scene.add(light.target);
const roomLights=new THREE.Group();scene.add(roomLights);const fixtureMaterial=new THREE.MeshStandardMaterial({color:'#fff1d7',emissive:'#ffe4b2',emissiveIntensity:1,roughness:.5});
const defaultLighting={mode:'day',sunAzimuth:135,sunElevation:40,roomLights:false,brightness:100,exposure:1,presentation:false};
let lightRigSignature='';
function lightingSettings() {return {...defaultLighting,...project.lighting};}
function lightingProfile(settings) {const night=settings.mode==='night';return {sun:night?.035:2.8,sky:night?.14:.52,fill:night?.08:.22,environment:night?.16:.47,background:night?'#222b35':'#d4dbda',room:settings.roomLights?2.8*settings.brightness/100:0};}
function configureLighting() {
  const settings=lightingSettings(),profile=lightingProfile(settings),bounds=new THREE.Box3();
  const signature=JSON.stringify([project.rooms,settings]);if(signature===lightRigSignature)return;lightRigSignature=signature;
  for(const room of project.rooms){bounds.expandByPoint(new THREE.Vector3(room.x,0,room.z));bounds.expandByPoint(new THREE.Vector3(room.x+room.w,room.h,room.z+room.d));}
  if(bounds.isEmpty())bounds.set(new THREE.Vector3(-2500,0,-2500),new THREE.Vector3(2500,3000,2500));
  const center=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3()),extent=Math.max(size.x,size.y,size.z,4000),azimuth=radians(settings.sunAzimuth),elevation=radians(settings.sunElevation);
  light.target.position.copy(center);light.position.copy(center).add(new THREE.Vector3(Math.cos(azimuth)*Math.cos(elevation),Math.sin(elevation),Math.sin(azimuth)*Math.cos(elevation)).multiplyScalar(extent*2));
  Object.assign(light.shadow.camera,{left:-extent*.8,right:extent*.8,top:extent*.8,bottom:-extent*.8,near:10,far:extent*4});light.shadow.camera.updateProjectionMatrix();
  light.intensity=profile.sun;light.color.set(settings.mode==='night'?'#afcaff':'#fff3dc');skyLight.intensity=profile.sky;fill.intensity=profile.fill;scene.environmentIntensity=profile.environment;scene.background.set(profile.background);renderer.toneMappingExposure=settings.exposure;
  roomLights.traverse(child=>child.shadow?.map?.dispose());clean(roomLights);fixtureMaterial.emissiveIntensity=settings.roomLights?2:0;
  for(const [index,room]of project.rooms.entries()){
    const cone=Math.min(1.4,Math.atan2(Math.hypot(room.w,room.d)*.65,Math.max(100,room.h-60))),ceiling=new THREE.SpotLight('#ffe3b5',profile.room,Math.max(room.w,room.d,room.h)*2,cone,.65,0);ceiling.position.set(room.x+room.w/2,Math.max(100,room.h-60),room.z+room.d/2);ceiling.target.position.set(ceiling.position.x,0,ceiling.position.z);ceiling.castShadow=settings.roomLights&&index<6;ceiling.shadow.mapSize.set(1024,1024);ceiling.shadow.camera.near=100;ceiling.shadow.normalBias=10;ceiling.shadow.bias=-.001;roomLights.add(ceiling,ceiling.target);
    const fixture=box(roomLights,240,14,240,ceiling.position.x,room.h-30,ceiling.position.z,'#fff1d7');fixture.material=fixtureMaterial;fixture.castShadow=false;
  }
  grid.visible=!settings.presentation;annotations.visible=!settings.presentation;element('scale').hidden=settings.presentation;
  for(const mode of ['day','night'])element('light-'+mode).setAttribute('aria-pressed',String(settings.mode===mode));
  for(const [id,key]of [['sun-azimuth','sunAzimuth'],['sun-elevation','sunElevation'],['light-brightness','brightness'],['light-exposure','exposure'],['room-lights','roomLights'],['presentation','presentation']]){const input=element(id);if(input.type==='checkbox')input.checked=settings[key];else input.value=settings[key];}
}
const ray = new THREE.Raycaster(), pointer = new THREE.Vector2(), ground = new THREE.Plane(new THREE.Vector3(0,1,0),0);
let outline;
const uid = prefix => prefix + '-' + (globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2,8));
const lookup = id => [...project.rooms,...project.walls,...project.openings,...project.items].find(entry => entry.id === id);
const kindOf = object => object.entityType || (project.rooms.includes(object) ? 'room' : project.walls.includes(object) ? 'wall' : project.openings.includes(object) ? 'opening' : 'item');
const snap = value => Math.round(value / Number(element('snap').value)) * Number(element('snap').value);
const notify = text => {element('message').textContent = text;};
function material(color,glass=false) {
  const key = color + glass;
  if (!materials.has(key)) materials.set(key,new THREE.MeshPhysicalMaterial({color,roughness:glass?.12:.62,metalness:0,clearcoat:glass?.7:.045,clearcoatRoughness:.38,transparent:glass,opacity:glass ? .28 : 1,side:THREE.DoubleSide,shadowSide:THREE.BackSide}));
  return materials.get(key);
}
function box(parent,width,height,depth,x,y,z,color,glass=false,rounded=false) {
  if (Math.min(width,height,depth) <= 0) return null;
  const geometry = rounded ? new RoundedBoxGeometry(width,height,depth,3,Math.min(50,width/3,height/3,depth/3)) : new THREE.BoxGeometry(width,height,depth);
  const mesh = new THREE.Mesh(geometry,material(color,glass));mesh.position.set(x,y,z);mesh.castShadow=!glass;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function clean(group) {
  group.traverse(child => {child.geometry?.dispose();if (child.isSprite) {child.material.map?.dispose();child.material.dispose();}else if(child.isLine)child.material.dispose();});
  group.clear();
}
function textSprite(text,x,y,z,size=160) {
  const canvas = document.createElement('canvas'), context = canvas.getContext('2d');
  context.font = '32px Verdana';canvas.width = Math.ceil(context.measureText(text).width + 30);canvas.height = 54;
  context.fillStyle = '#fffffff0';context.fillRect(0,0,canvas.width,54);context.font = '32px Verdana';context.fillStyle = '#284e42';context.textAlign = 'center';context.fillText(text,canvas.width/2,38);
  const texture = new THREE.CanvasTexture(canvas);texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({map:texture,depthTest:false}));sprite.position.set(x,y,z);sprite.scale.set(size*canvas.width/54,size,1);annotations.add(sprite);
}
function line(parent,points,color='#b96b35') {
  const mesh = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points.map(point => new THREE.Vector3(...point))),new THREE.LineBasicMaterial({color}));parent.add(mesh);return mesh;
}
function remember() {history.push(JSON.stringify(project));if (history.length>40) history.shift();future=[];}
function changed(message='Updated') {rebuild();refresh();scheduleSave();notify(message);}
function scheduleSave() {
  clearTimeout(autoTimer);element('save-status').textContent = 'Saving draft...';
  autoTimer = setTimeout(() => {try {localStorage.setItem(storageKey,JSON.stringify(project));element('save-status').textContent = 'Draft saved locally';} catch {element('save-status').textContent = 'Local save unavailable';}},250);
}
function undo(redo=false) {
  const from = redo ? future : history, to = redo ? history : future;
  if (!from.length) return;to.push(JSON.stringify(project));project=JSON.parse(from.pop());if (!lookup(selected)) selected=null;changed(redo?'Redone':'Undone');
}
function moduleFrom(key,overrides={}) {
  const template = [...catalog,...project.library].find(entry => entry.key===key);if (!template) throw new Error('Unknown module');
  const item={...clone(catalogData.defaults),room:activeRoom,...clone(template),id:uid('M'),...overrides};if(item.drawerStack){item.drawers=item.drawerStack.length;delete item.pattern;}return item;
}
function cabinetBay(host,index) {
  if(host.kind==='assembly')return {w:host.w,x:0,minY:0,maxY:host.h,d:host.d};
  return RoomCatalog.bayFor(host,index);
}
function populate(host,fromLibrary=false) {
  project.items = project.items.filter(item => item.parent!==host.id);
  if(fromLibrary&&host.parts){for(const part of host.parts)project.items.push({...clone(part),id:uid('M'),parent:host.id,room:host.room});delete host.parts;return;}
  for (let bay=0;bay<host.bays;bay++) {
    const cavity=cabinetBay(host,bay),stack=RoomCatalog.stackFor(host,bay),count=stack.length,settings=host.compartments?.[bay],shelves=settings?.shelves??host.shelves;
    let bottom=cavity.minY+2;
    for (let index=0;index<count;index++) {
      const row=stack[index],drawerHeight=row.h;
      project.items.push(moduleFrom(row.kind,{name:`${host.name} / bay ${bay+1} ${row.size} ${row.kind} ${index+1}`,parent:host.id,room:host.room,w:Math.max(80,cavity.w-2*host.runner),h:drawerHeight,d:Math.max(80,Math.min(row.kind==='tandem'?600:552,cavity.d-10)),x:cavity.x,y:bottom,z:(host.back-host.front)/2,color:host.color,drawerColor:undefined,drawerBodyColor:undefined,carcassColor:undefined,opened:false,drawerOpen:0}));bottom+=drawerHeight+4;
    }
    const ceiling=cavity.maxY-host.loft-(host.loft?host.board:0);
    if (count && host.builder!=='tandem-bank' && bottom+host.board<ceiling) {project.items.push(moduleFrom('shelf',{name:`Bay ${bay+1} drawer cap`,parent:host.id,room:host.room,w:cavity.w,h:host.board,d:cavity.d,x:cavity.x,y:bottom,z:(host.back-host.front)/2}));bottom+=host.board;}
    for (let index=0;index<shelves;index++) {
      const elevation=bottom+(ceiling-(settings?.hanging?900:0)-bottom)*(index+1)/(shelves+1);
      project.items.push(moduleFrom('shelf',{name:`Bay ${bay+1} shelf ${index+1}`,parent:host.id,room:host.room,w:cavity.w,h:host.board,d:Math.min(500,cavity.d),x:cavity.x,y:elevation,z:(host.back-host.front)/2}));
    }
    if(settings?.hanging)project.items.push(moduleFrom('rail',{name:`Bay ${bay+1} hanging rail`,parent:host.id,room:host.room,w:cavity.w,h:25,d:25,x:cavity.x,y:ceiling-80,z:(host.back-host.front)/2}));
    if (host.loft) project.items.push(moduleFrom('shelf',{name:`Bay ${bay+1} loft shelf`,parent:host.id,room:host.room,w:cavity.w,h:host.board,d:cavity.d,x:cavity.x,y:ceiling,z:(host.back-host.front)/2}));
  }
}
function makeRoom(name,x,z,width,depth,height=2794,color='#e1e8e1') {
  const room={id:uid('R'),name,x,z,w:width,d:depth,h:height,color};project.rooms.push(room);roomWalls(room);return room;
}
function roomWalls(room) {
  const thickness=150, north={x:room.x-thickness,z:room.z-thickness/2,x2:room.x+room.w+thickness,z2:room.z-thickness/2};
  const paths=[north,{x:room.x+room.w+thickness/2,z:room.z,x2:room.x+room.w+thickness/2,z2:room.z+room.d},{x:room.x+room.w+thickness,z:room.z+room.d+thickness/2,x2:room.x-thickness,z2:room.z+room.d+thickness/2},{x:room.x-thickness/2,z:room.z+room.d,x2:room.x-thickness/2,z2:room.z}];
  const existing=project.walls.filter(wall=>wall.room===room.id);
  paths.forEach((path,index)=>{const data={...path,h:room.h,t:thickness,room:room.id,name:room.name+' / '+['north','east','south','west'][index]};if (existing[index]) Object.assign(existing[index],data);else project.walls.push({...data,id:uid('W')});});
}
function loadPreset(key) {
  project={version:1,rooms:[],walls:[],openings:[],items:[],library:project.library};selected=null;drawingDraft=null;
  const placements=key==='home' ? [['master',0,0],['bed1',4650,0],['bed2',8780,0],['living',0,4900],['kitchen',9475,4900]] : key==='blank'?[]:[[key,0,0]];
  placements.forEach(([preset,x,z])=>{
    const [name,width,depth,color,height]=roomSpecs[preset], room=makeRoom(name,x,z,width,depth,height||2790,color);activeRoom=room.id;
    const wall=project.walls.find(entry=>entry.room===room.id);
    project.openings.push({id:uid('D'),kind:'door',name:'Entrance',wall:wall.id,offset:width-1000,w:915,h:2100,sill:0,side:1,hinge:1,exterior:false});
    const add=(moduleKey,px,pz,angle=0)=>{const item=moduleFrom(moduleKey,{x:x+px,z:z+pz,angle,room:room.id});project.items.push(item);if(item.kind==='cabinet')populate(item);return item;};
    if(preset==='master'){add('master',1475,295);add('bed',3025,2215,90);add('dresser',width-210,depth-475,-90);}
    if(preset==='bed1'){add('bay',505,315);add('murphy',width-800,depth-235,180);add('desk',width-285,3112.5,-90);}
    if(preset==='bed2'){add('seven',1190,depth-315,180);add('double',width-900,1450,0);}
    if(preset==='kitchen'){add('tandem-bank',345,1175,90);add('tandem-bank',345,1925,90);add('sink',width-345,1375,-90);add('fridge',width-410,depth-450,0);add('upper',185,1700,90);}
    if(preset==='living'){add('sofa',3000,depth-510,180);add('tv',2600,220);add('glass',1100,200);add('mandir',width-305,300);add('dining',6850,1850);for(const offset of [-500,500]){add('chair',6850+offset,1050,180);add('chair',6850+offset,2650,0);}add('chair',5700,1850,90);add('chair',8000,1850,-90);}
  });
  activeRoom=project.rooms[0]?.id||'';changed('Layout study loaded / room dimensions from reference models');frame(true);
}
function orientation(item) {return new THREE.Quaternion().setFromEuler(new THREE.Euler(radians(item.tiltX||0),radians(item.angle||0),radians(item.tiltZ||0),'YXZ'));}
function rotationValues(quaternion) {const angles=new THREE.Euler().setFromQuaternion(quaternion,'YXZ');return {tiltX:THREE.MathUtils.radToDeg(angles.x),angle:THREE.MathUtils.radToDeg(angles.y),tiltZ:THREE.MathUtils.radToDeg(angles.z)};}
function drawerFraction(item) {return item.drawerOpen??(item.opened?1:0);}
function localPosition(item) {const extension=['drawer','tandem'].includes(item.kind)?item.d*.9*drawerFraction(item):0,offset=new THREE.Vector3(0,0,extension).applyQuaternion(orientation(item));return {x:item.x+offset.x,y:item.y+offset.y,z:item.z+offset.z};}
function itemMatrix(item) {const local=localPosition(item),matrix=new THREE.Matrix4().compose(new THREE.Vector3(local.x,local.y,local.z),orientation(item),new THREE.Vector3(1,1,1));return item.parent?itemMatrix(lookup(item.parent)).multiply(matrix):matrix;}
function worldPose(item) {const matrix=itemMatrix(item),position=new THREE.Vector3(),quaternion=new THREE.Quaternion();matrix.decompose(position,quaternion,new THREE.Vector3());return {x:position.x,y:position.y,z:position.z,...rotationValues(quaternion)};}
function obbAt(x,y,z,width,height,depth,angle=0,shrink=0) {
  return new OBB(new THREE.Vector3(x,y+height/2,z),new THREE.Vector3(Math.max(.01,width/2-shrink),Math.max(.01,height/2-shrink),Math.max(.01,depth/2-shrink)),new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationY(radians(angle))));
}
function transformOBB(bounds,matrix) {const center=bounds.center.clone().applyMatrix4(matrix);bounds.applyMatrix4(matrix);bounds.center.copy(center);return bounds;}
function itemOBB(item,shrink=.5) {return transformOBB(obbAt(0,0,0,item.w,item.h,item.d,0,shrink),itemMatrix(item));}
function footprint(item) {const matrix=itemMatrix(item);return [-1,1].flatMap(horizontal=>[-1,1].flatMap(depth=>[0,item.h].map(height=>new THREE.Vector3(horizontal*item.w/2,height,depth*item.d/2).applyMatrix4(matrix))));}
function shutterBoxes(item) {
  if(!['cabinet','murphy'].includes(item.kind)||catalogDoorStyle(item)==='none')return [];
  const height=item.h-item.plinth-(item.countertop||0);
  return catalogShutters(item).map(({width,direction,x})=>{const matrix=itemMatrix(item).multiply(new THREE.Matrix4().makeTranslation(x,item.plinth,(item.d-item.front)/2)).multiply(new THREE.Matrix4().makeRotationY(-direction*radians(item.doorAngle||0)));return transformOBB(obbAt(direction*width/2,2,0,width-4,height-4,item.front,0,.5),matrix);});
}
function itemExtents(item) {const bounds=new THREE.Box3().setFromPoints(footprint(item));for(const shutter of shutterBoxes(item))bounds.union(new THREE.Box3(shutter.halfSize.clone().negate(),shutter.halfSize.clone()).applyMatrix4(new THREE.Matrix4().setFromMatrix3(shutter.rotation).setPosition(shutter.center)));return bounds;}
function wallMatrix(wall) {return new THREE.Matrix4().compose(new THREE.Vector3(wall.x,wall.y||0,wall.z),orientation({...wall,angle:wallInfo(wall).angle}),new THREE.Vector3(1,1,1));}
function wallInfo(wall) {const dx=wall.x2-wall.x,dz=wall.z2-wall.z,length=Math.hypot(dx,dz);return {dx:dx/length,dz:dz/length,length,angle:-Math.atan2(dz,dx)*180/Math.PI};}
function wallSolids(wall) {
  const info=wallInfo(wall), openings=project.openings.filter(opening=>opening.wall===wall.id).sort((first,second)=>first.offset-second.offset), result=[];
  const add=(start,end,bottom,top)=>{if(end-start>.1&&top-bottom>.1)result.push({start,end,bottom,top});};
  let end=0;
  for(const opening of openings){const start=Math.max(0,opening.offset),finish=Math.min(info.length,opening.offset+opening.w);add(end,start,0,wall.h);add(start,finish,0,opening.sill);add(start,finish,opening.sill+opening.h,wall.h);end=Math.max(end,finish);}
  add(end,info.length,0,wall.h);return result;
}
function renderWall(wall) {
  const info=wallInfo(wall), group=new THREE.Group();group.position.set(wall.x,wall.y||0,wall.z);group.quaternion.copy(orientation({...wall,angle:info.angle}));group.userData.id=wall.id;content.add(group);groups.set(wall.id,group);
  for(const part of wallSolids(wall)){
    const width=part.end-part.start, center=(part.start+part.end)/2, top=element('cutaway').checked?Math.min(part.top,500):part.top;
    if(top>part.bottom)box(group,width,top-part.bottom,wall.t,center,(top+part.bottom)/2,0,wall.color||lookup(wall.room)?.wallColor||'#dce0db');
    structural.push({id:wall.id,obb:transformOBB(obbAt(center,part.bottom,0,width,part.top-part.bottom,wall.t,0,.5),wallMatrix(wall))});
  }
}
function renderOpening(opening) {
  const wall=lookup(opening.wall);if(!wall)return;const info=wallInfo(wall), center=opening.offset+opening.w/2;
  const group=new THREE.Group();group.position.set(center,opening.sill,0);group.userData.id=opening.id;groups.get(wall.id).add(group);groups.set(opening.id,group);
  const tint=opening.exterior?'#8f6157':'#6b8f91', height=element('cutaway').checked?Math.min(opening.h,500):opening.h;
  for(const direction of [-1,1])box(group,25,height,wall.t+20,direction*(opening.w/2-12.5),height/2,0,tint);
  if(opening.kind==='window'){box(group,opening.w-50,height,10,0,height/2,0,'#9ccbd4',true);return;}
  const hinge=opening.hinge===1?-opening.w/2:opening.w/2, sign=opening.hinge;
  const leaf=new THREE.Group();leaf.position.x=hinge;leaf.rotation.y=-opening.side*sign*radians(opening.doorAngle??90);group.add(leaf);
  box(leaf,opening.w-30,height,35,sign*(opening.w-30)/2,height/2,0,tint);
  if(element('access').checked){const points=[];for(let step=0;step<=24;step++){const angle=step/24*Math.PI/2;points.push([hinge+sign*opening.w*Math.cos(angle),8,opening.side*opening.w*Math.sin(angle)]);}line(group,points,'#be8747');line(group,[[hinge,8,0],[hinge+sign*opening.w,8,0]],'#be8747');}
}
function buildModule(item) {
  const group=buildCatalogGeometry(THREE,appearance(item),{box,material,internals:element('internals').checked,hasChildren:project.items.some(child=>child.parent===item.id)}),local=localPosition(item);group.userData.id=item.id;group.position.set(local.x,local.y,local.z);group.quaternion.copy(orientation(item));
  groups.set(item.id,group);return group;
}
function appearance(item) {const parent=lookup(item.parent);return {...item,carcassColor:item.carcassColor||parent?.carcassColor||item.color,drawerColor:item.drawerColor||parent?.drawerColor||item.color,drawerBodyColor:item.drawerBodyColor||parent?.drawerBodyColor};}
function mechanismControls(form,item) {
  const cabinet=['cabinet','murphy'].includes(item.kind),drawer=['drawer','tandem'].includes(item.kind),door=project.openings.includes(item)&&item.kind==='door';
  if(!cabinet&&!drawer&&!door)return;
  const section=document.createElement('fieldset'),title=document.createElement('legend');title.textContent='Open / Close';section.append(title);form.append(section);
  const control=(label,name,value,min,max,step,apply)=>{const wrapper=document.createElement('label'),output=document.createElement('output'),input=document.createElement('input');wrapper.textContent=label;input.type='range';input.min=min;input.max=max;input.step=step;input.value=value;input.dataset.mechanism=name;input.setAttribute('aria-label',label);output.textContent=value+(max===1?'':' deg');let started=false;input.oninput=()=>{if(!started){remember();started=true;}apply(Number(input.value));output.textContent=input.value+(max===1?'':' deg');rebuild();refreshReview();scheduleSave();};input.onchange=()=>{started=false;renderProperties();element('undo').disabled=!history.length;};wrapper.append(input,output);section.append(wrapper);};
  if(cabinet||door)control('Shutter / door angle','doorAngle',item.doorAngle??(door?90:0),0,120,1,value=>{item.doorAngle=value;element('internals').checked=false;});
  if(drawer)control('Drawer extension','drawerOpen',drawerFraction(item),0,1,.05,value=>{item.drawerOpen=value;item.opened=value>0;const host=lookup(item.parent);if(host&&value>0&&catalogDoorStyle(host)!=='none')host.doorAngle=105;});
  const row=document.createElement('div');row.className='row';
  for(const [label,opened]of [['Open',true],['Close',false]]){const button=document.createElement('button');button.type='button';button.textContent=label;button.dataset.mechanism=opened?'open':'close';button.onclick=()=>{remember();if(cabinet||door)item.doorAngle=opened?105:0;const drawers=drawer?[item]:cabinet?project.items.filter(child=>child.parent===item.id&&['drawer','tandem'].includes(child.kind)):[];for(const child of drawers){child.drawerOpen=opened?1:0;child.opened=opened;}if(drawer&&opened){const host=lookup(item.parent);if(host&&catalogDoorStyle(host)!=='none')host.doorAngle=105;}element('internals').checked=false;changed(opened?'Mechanisms opened':'Mechanisms closed');};row.append(button);}section.append(row);
}
function rebuild() {
  transform.detach();if(outline){scene.remove(outline);outline.geometry.dispose();outline.material.dispose();outline=null;}
  clean(content);clean(annotations);groups.clear();structural.length=0;
  for(const room of project.rooms){const group=new THREE.Group();group.userData.id=room.id;box(group,room.w,8,room.d,room.x+room.w/2,-6,room.z+room.d/2,room.color);content.add(group);groups.set(room.id,group);if(element('dimensions').checked)textSprite(`${room.name} / ${number(room.w)} x ${number(room.d)}`,room.x+room.w/2,12,room.z+room.d*.62,Math.min(180,room.w/20));}
  project.walls.forEach(renderWall);project.openings.forEach(renderOpening);
  project.items.filter(item=>!item.parent).forEach(item=>content.add(buildModule(item)));
  project.items.filter(item=>item.parent).forEach(item=>{const mesh=buildModule(item);groups.get(item.parent)?.add(mesh);});
  content.traverse(child=>{if(child.isMesh){child.receiveShadow=true;child.castShadow=!child.material.transparent;}});configureLighting();
  updateSelection();render();
}
function updateSelection() {
  if(outline){scene.remove(outline);outline.geometry.dispose();outline.material.dispose();outline=null;}
  const group=groups.get(selected), item=lookup(selected);
  if(group){outline=new THREE.BoxHelper(group,'#b35447');scene.add(outline);}
  configureTransform();
  if(item&&project.items.includes(item)&&element('dimensions').checked){const pose=worldPose(item);textSprite(`${number(item.w)} W x ${number(item.h)} H x ${number(item.d)} D`,pose.x,pose.y+item.h+170,pose.z,110);}
}
function transformSettings(mode) {const rotate=mode.startsWith('rotate');return {mode:rotate?'rotate':'translate',showX:mode==='xyz'||mode==='x'||mode==='rotate-all'||mode==='rotate-x',showY:mode==='xyz'||mode==='y'||mode==='rotate'||mode==='rotate-all',showZ:mode==='xyz'||mode==='z'||mode==='rotate-all'||mode==='rotate-z'};}
function configureTransform() {
  const settings=transformSettings(transformMode);transform.setMode(settings.mode);transform.showX=settings.showX;transform.showY=settings.showY;transform.showZ=settings.showZ;
  const item=lookup(selected),group=groups.get(selected);
  if(view==='three'&&tool==='select'&&group&&(project.items.includes(item)||project.walls.includes(item)))transform.attach(group);else transform.detach();
}
function syncTransform(item,group) {
  if(project.walls.includes(item)){
    const length=wallInfo(item).length,angles=rotationValues(group.quaternion);Object.assign(item,{tiltX:angles.tiltX,tiltZ:angles.tiltZ});
    item.x=number(group.position.x);item.y=Math.max(0,number(group.position.y));item.z=number(group.position.z);
    item.x2=item.x+length*Math.cos(radians(angles.angle));item.z2=item.z-length*Math.sin(radians(angles.angle));group.position.y=item.y;
    return;
  }
  Object.assign(item,rotationValues(group.quaternion));
  const local=localPosition(item),offsetX=local.x-item.x,offsetY=local.y-item.y,offsetZ=local.z-item.z;
  item.x=number(group.position.x-offsetX);item.y=Math.max(0,number(group.position.y-offsetY));item.z=number(group.position.z-offsetZ);
  const position=localPosition(item);group.position.set(position.x,position.y,position.z);group.quaternion.copy(orientation(item));
}
function select(id) {if(tool!=='select')setTool('select');selected=id;const item=lookup(id);if(item?.room)activeRoom=item.room;else if(project.rooms.includes(item))activeRoom=id;rebuild();refresh();if(id)document.dispatchEvent(new Event('studio:selection'));}
function frame(all=false) {
  const room=lookup(activeRoom);let bounds=new THREE.Box3();
  if(!all&&room&&project.rooms.includes(room))bounds.set(new THREE.Vector3(room.x,0,room.z),new THREE.Vector3(room.x+room.w,room.h,room.z+room.d));
  else{for(const entry of project.rooms){bounds.expandByPoint(new THREE.Vector3(entry.x,0,entry.z));bounds.expandByPoint(new THREE.Vector3(entry.x+entry.w,entry.h,entry.z+entry.d));}for(const wall of project.walls){bounds.expandByPoint(new THREE.Vector3(wall.x,0,wall.z));bounds.expandByPoint(new THREE.Vector3(wall.x2,wall.h,wall.z2));}for(const item of project.items.filter(entry=>!entry.parent))bounds.union(new THREE.Box3().setFromObject(groups.get(item.id)));}
  if(bounds.isEmpty())bounds.set(new THREE.Vector3(-500,0,-500),new THREE.Vector3(5000,2800,5000));
  const center=bounds.getCenter(new THREE.Vector3()), size=bounds.getSize(new THREE.Vector3()), aspect=viewport.clientWidth/viewport.clientHeight;
  span=Math.max(size.z,size.x/aspect,2500)*1.18;planCamera.zoom=1;
  controls.target.set(center.x,view==='plan'?0:Math.min(600,center.y),center.z);
  if(view==='plan')camera.position.set(center.x,35000,center.z);else {const distance=Math.max(size.x/Math.min(aspect,1),size.z,size.y)*1.7;camera.position.set(center.x+distance*.65,center.y+distance*.85,center.z+distance);}
  resize();controls.update();element('view-badge').textContent=(view==='plan'?'PLAN':'3D')+' / '+(all?'Layout study':room?room.name+' / '+room.w+' x '+room.d+' mm':'mm');render();
}
function setView(next) {
  view=next;controls.dispose();camera=next==='plan'?planCamera:perspective;controls=new OrbitControls(camera,renderer.domElement);controls.enableRotate=next==='three';controls.enableDamping=false;controls.addEventListener('change',()=>{outline?.update();render();});transform.camera=camera;
  element('plan').setAttribute('aria-pressed',String(next==='plan'));element('three').setAttribute('aria-pressed',String(next==='three'));element('view-badge').textContent=(next==='plan'?'PLAN':'3D')+' / mm';rebuild();frame();
}
function resize() {const width=viewport.clientWidth,height=viewport.clientHeight,aspect=width/height;renderer.setSize(width,height);perspective.aspect=aspect;perspective.updateProjectionMatrix();planCamera.left=-span*aspect/2;planCamera.right=span*aspect/2;planCamera.top=span/2;planCamera.bottom=-span/2;planCamera.updateProjectionMatrix();render();}
function render() {renderer.render(scene,camera);}
controls.addEventListener('change',render);new ResizeObserver(resize).observe(viewport);
function toolDraft(next) {
  const room=lookup(activeRoom),height=room?.h||2794;
  if(['wardrobe','tandem-bank'].includes(next)){const bank=next==='tandem-bank';return moduleFrom(bank?'tandem-bank':'master',{entityType:'item',creationTool:next,builder:next,name:bank?'Kitchen tandem bank':'Wardrobe',w:bank?600:1828.8,h:bank?900:2400,d:600,x:snap(room?room.x+room.w/2:controls.target.x),z:snap(room?room.z+room.d/2:controls.target.z),y:0,angle:0,tiltX:0,tiltZ:0,plinth:100,board:18,back:8,front:18,bays:bank?1:3,drawers:0,shelves:0,loft:0,pattern:undefined,drawerStack:undefined,openFront:false,tandem:bank,doorStyle:bank?'none':'hinged',doorAngle:0,countertop:bank?20:undefined,compartments:bank?[newCompartment(true)]:[newCompartment(false),{share:1,drawers:0,shelves:4,hanging:false},{share:1,drawers:0,shelves:0,hanging:true}]});}
  if(['door','window'].includes(next)){const wall=project.walls.find(entry=>entry.room===activeRoom)||project.walls[0];return {entityType:'opening',kind:next,name:next==='door'?'Interior door':'Window',wall:wall?.id||'',offset:50,w:next==='door'?915:1200,h:next==='door'?2100:1200,sill:next==='door'?0:900,side:1,hinge:1,doorAngle:90,exterior:false};}
  if(next==='room')return {entityType:'room',name:'Room '+(project.rooms.length+1),x:snap(controls.target.x-1500),z:snap(controls.target.z-1500),w:3000,h:height,d:3000,color:'#e1e8e1'};
  if(next==='wall')return {entityType:'wall',name:'Custom wall',x:snap(controls.target.x-1500),z:snap(controls.target.z),x2:snap(controls.target.x+1500),z2:snap(controls.target.z),t:150,h:height,y:0};
  if(['carcass','drawer-box','tandem-box'].includes(next))return moduleFrom(next==='carcass'?'open':next==='drawer-box'?'drawer':'tandem',{entityType:'item',creationTool:next,name:next==='carcass'?'Custom wardrobe carcass':next==='drawer-box'?'Custom drawer box':'Custom tandem box',x:snap(room?room.x+room.w/2:controls.target.x),z:snap(room?room.z+room.d/2:controls.target.z),y:0,plinth:0,back:18,board:next==='drawer-box'?16:18,bottom:12,openFront:next==='carcass',boxOnly:next==='drawer-box'});
  return null;
}
function setTool(next) {tool=next;anchor=null;clean(previews);if(next!=='select'&&view!=='plan')setView('plan');controls.enabled=next==='select';drawingDraft=toolDraft(next);document.querySelectorAll('[data-tool]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.tool===next)));renderer.domElement.style.cursor=next==='select'?'default':'crosshair';notify(next==='select'?'Selection':next==='wall'?'Wall / first endpoint':drawingDraft?next+' / first corner':'Opening / wall');renderProperties();render();}
function formChanges(form) {const changes={};for(const input of form.querySelectorAll('input[name],select[name]')){if(!input.name||input.dataset.inherited==='true'&&input.value===input.dataset.initial)continue;changes[input.name]=input.type==='checkbox'?input.checked:input.type==='number'||['side','hinge'].includes(input.name)?Number(input.value):input.value;}if(form.builderState){changes.compartments=clone(form.builderState);changes.bays=changes.compartments.length;}if('parent' in changes)changes.parent=changes.parent||null;return changes;}
function drawnDraft(draft,start,end) {if(draft.entityType==='wall')return {...draft,x:start.x,z:start.z,x2:end.x,z2:end.z};const width=Math.abs(end.x-start.x),depth=Math.abs(end.z-start.z);return {...draft,w:width,d:depth,x:Math.min(start.x,end.x)+(draft.entityType==='item'?width/2:0),z:Math.min(start.z,end.z)+(draft.entityType==='item'?depth/2:0)};}
function createDraft(candidate) {
  const type=kindOf(candidate);
  if(type==='room'){const room=makeRoom(candidate.name,candidate.x,candidate.z,candidate.w,candidate.d,candidate.h,candidate.color);activeRoom=room.id;selected=room.id;}
  else if(type==='wall'){const wall={...candidate,id:uid('W'),room:candidate.room||null};delete wall.entityType;delete wall.angle;project.walls.push(wall);selected=wall.id;}
  else if(type==='opening'){const opening={...candidate,id:uid('O')};delete opening.entityType;project.openings.push(opening);selected=opening.id;}
  else {const item={...candidate,id:uid('M'),parent:candidate.parent||null,room:lookup(candidate.parent)?.room||candidate.room||activeRoom||null};delete item.entityType;delete item.creationTool;project.items.push(item);if(item.kind==='cabinet')populate(item);selected=item.id;}
  if(['room','wall'].includes(type))element('cutaway').checked=false;
  setTool('select');changed('Created '+candidate.name);
}
function cursor(event) {const rectangle=renderer.domElement.getBoundingClientRect();pointer.set((event.clientX-rectangle.left)/rectangle.width*2-1,-(event.clientY-rectangle.top)/rectangle.height*2+1);ray.setFromCamera(pointer,camera);return ray.ray.intersectPlane(ground,new THREE.Vector3());}
function picked() {const hits=ray.intersectObjects(content.children,true);for(const hit of hits){let object=hit.object;while(object&&!object.userData.id)object=object.parent;if(object)return object.userData.id;}return null;}
function parentPoint(item,point) {return item.parent?point.clone().applyMatrix4(itemMatrix(lookup(item.parent)).invert()):point;}
renderer.domElement.addEventListener('pointerdown',event=>{
  if(event.button!==0||transform.dragging)return;const point=cursor(event);if(!point)return;const hit=picked();
  if(tool==='door'||tool==='window'){
    const wall=lookup(hit);if(!project.walls.includes(wall)){notify('Select a wall for the opening');return;}
    const form=element('properties');if(!form.reportValidity())return;
    const candidate={...drawingDraft,...formChanges(form)},info=wallInfo(wall),width=candidate.w;if(info.length<width+100){notify('Wall is too short for this opening');return;}
    if(candidate.sill+candidate.h>wall.h){notify('Opening is taller than the wall');return;}
    const offset=THREE.MathUtils.clamp(snap((point.x-wall.x)*info.dx+(point.z-wall.z)*info.dz-width/2),50,info.length-width-50);
    if(project.openings.some(opening=>opening.wall===wall.id&&offset<opening.offset+opening.w&&offset+width>opening.offset)){notify('Opening overlaps an existing opening');return;}
    remember();createDraft({...candidate,wall:wall.id,offset});document.dispatchEvent(new Event('studio:selection'));return;
  }
  if(drawingDraft){
    const end={x:snap(point.x),z:snap(point.z)};
    if(!anchor){anchor=end;notify(tool==='wall'?'Wall / next endpoint':'Room / opposite corner');return;}
    if(tool==='wall'&&Math.hypot(end.x-anchor.x,end.z-anchor.z)<100)return;
    const form=element('properties');if(!form.reportValidity())return;
    const candidate=drawnDraft({...drawingDraft,...formChanges(form)},anchor,end);
    if(candidate.entityType==='item'){candidate.parent=null;candidate.y=0;}
    if(candidate.entityType!=='wall'&&(candidate.w<(candidate.entityType==='room'?500:minimumSize(candidate.kind)[0])||candidate.d<(candidate.entityType==='room'?500:minimumSize(candidate.kind)[2])))return;
    const error=draftError(candidate);if(error){notify(error);return;}
    remember();createDraft(candidate);return;
  }
  if(view==='three'){selectionPress=transform.axis?null:{id:hit,x:event.clientX,y:event.clientY};return;}
  select(hit);const item=lookup(hit);
  if(project.items.includes(item)||project.walls.includes(item)){const local=parentPoint(item,point);drag={id:hit,start:JSON.stringify(project),dx:local.x-item.x,dz:local.z-item.z,moved:false};controls.enabled=false;renderer.domElement.setPointerCapture(event.pointerId);}
},true);
renderer.domElement.addEventListener('pointermove',event=>{
  const point=cursor(event);if(!point)return;
  if(anchor){clean(previews);const end={x:snap(point.x),z:snap(point.z)},points=tool!=='wall'?[[anchor.x,15,anchor.z],[end.x,15,anchor.z],[end.x,15,end.z],[anchor.x,15,end.z],[anchor.x,15,anchor.z]]:[[anchor.x,15,anchor.z],[end.x,15,end.z]];line(previews,points);notify(`${number(Math.abs(end.x-anchor.x))} X / ${number(Math.abs(end.z-anchor.z))} Z mm`);render();}
  if(drag){const item=lookup(drag.id),local=parentPoint(item,point),group=groups.get(item.id);if(project.walls.includes(item)){group.position.x=snap(local.x-drag.dx);group.position.z=snap(local.z-drag.dz);syncTransform(item,group);}else{item.x=snap(local.x-drag.dx);item.z=snap(local.z-drag.dz);const position=localPosition(item);group.position.x=position.x;group.position.z=position.z;}outline?.update();drag.moved=true;render();}
});
function endDrag(cancel=false) {if(!drag)return;if(cancel)project=JSON.parse(drag.start);else if(drag.moved){history.push(drag.start);future=[];}drag=null;controls.enabled=true;changed(cancel?'Move cancelled':'Position updated');}
renderer.domElement.addEventListener('pointerup',event=>{endDrag();const press=selectionPress;selectionPress=null;if(press&&!transform.dragging&&Math.hypot(event.clientX-press.x,event.clientY-press.y)<4)select(press.id);});
renderer.domElement.addEventListener('pointercancel',()=>{selectionPress=null;endDrag(true);});
transform.addEventListener('dragging-changed',event=>{controls.enabled=!event.value;});
transform.addEventListener('mouseDown',()=>{selectionPress=null;remember();});
transform.addEventListener('objectChange',()=>{
  const item=lookup(selected),group=groups.get(selected);if((!project.items.includes(item)&&!project.walls.includes(item))||!group)return;
  syncTransform(item,group);
  for(const name of ['x','y','z','x2','z2','angle','tiltX','tiltZ']){const input=element('properties').querySelector(`[name="${name}"]`);if(input)input.value=name==='angle'&&project.walls.includes(item)?number(wallInfo(item).angle):number(item[name]||0);}
  outline?.update();render();
});
transform.addEventListener('mouseUp',()=>changed(transformMode.startsWith('rotate')?'Rotation updated':'3D position updated'));
function fitIssues() {
  const issues=[], roots=project.items.filter(item=>!item.parent), add=(id,text,error=false)=>issues.push({id,text,error});
  const bounds=new Map(project.items.map(item=>[item.id,itemOBB(item)]));
  for(const item of project.items){
    const pose=worldPose(item),room=lookup(item.room||lookup(item.parent)?.room)||project.rooms.find(entry=>pose.x>=entry.x&&pose.x<=entry.x+entry.w&&pose.z>=entry.z&&pose.z<=entry.z+entry.d);
    const extent=itemExtents(item);
    if((item.doorAngle||0)>0&&shutterBoxes(item).some(shutter=>structural.some(part=>shutter.intersectsOBB(part.obb))||roots.some(other=>other.id!==item.id&&shutter.intersectsOBB(bounds.get(other.id)))))add(item.id,`${item.name}: open shutter intersects furniture or wall`,true);
    if(room){const limit=roomHeightLimit(room);if(extent.max.y>limit+.5)add(item.id,`${item.name}: top ${number(extent.max.y)} mm exceeds ${room.name} wall height ${number(limit)} mm`,true);}else add(item.id,`${item.name}: no room assigned; room height cannot be checked`);
    if(extent.min.y<-.5)add(item.id,`${item.name}: extends below room floor`,true);
    if(item.parent){const host=lookup(item.parent),cavity=cabinetBay(host,0),points=footprint({...item,parent:null,opened:false,drawerOpen:0}),minX=Math.min(...points.map(point=>point.x)),maxX=Math.max(...points.map(point=>point.x)),minZ=Math.min(...points.map(point=>point.z)),maxZ=Math.max(...points.map(point=>point.z));
      if(['drawer','tandem'].includes(item.kind)&&drawerFraction(item)>0&&catalogDoorStyle(host)!=='none'&&(host.doorAngle||0)<90)add(item.id,`${item.name}: drawer is extended behind closed or partly open shutters`,true);
      if(host.kind==='assembly'){
        if(minX< -host.w/2-.5||maxX>host.w/2+.5||minZ< -host.d/2-.5||maxZ>host.d/2+.5||Math.min(...points.map(point=>point.y))<-.5||Math.max(...points.map(point=>point.y))>host.h+.5)add(item.id,`${item.name}: outside custom module envelope`,true);
        if(drawerFraction(item)>0&&(roots.some(other=>other.id!==host.id&&itemOBB(item).intersectsOBB(itemOBB(other)))||structural.some(part=>itemOBB(item).intersectsOBB(part.obb))))add(item.id,`${item.name}: extended drawer hits furniture or wall`,true);
        continue;
      }
      if(minX< -host.w/2+host.board-.5||maxX>host.w/2-host.board+.5||minZ< -host.d/2+host.back-.5||maxZ>host.d/2-host.front+.5||Math.min(...points.map(point=>point.y))<cavity.minY-.5||Math.max(...points.map(point=>point.y))>cavity.maxY+.5)add(item.id,`${item.name}: outside cabinet clear cavity`,true);
      if(drawerFraction(item)>0&&(roots.some(other=>other.id!==host.id&&itemOBB(item).intersectsOBB(itemOBB(other)))||structural.some(part=>itemOBB(item).intersectsOBB(part.obb))))add(item.id,`${item.name}: extended drawer hits furniture or wall`,true);
      if(['drawer','tandem'].includes(item.kind)){const bay=Array.from({length:host.bays},(_,index)=>cabinetBay(host,index)).reduce((closest,current)=>Math.abs(current.x-item.x)<Math.abs(closest.x-item.x)?current:closest),clearance=Math.min(minX-(bay.x-bay.w/2),bay.x+bay.w/2-maxX);if(clearance<host.runner-.5)add(item.id,`${item.name}: less than ${host.runner} mm proposed runner side allowance`);}
      for(let index=1;index<host.bays;index++){const bay=cabinetBay(host,index),boundary=bay.x-bay.w/2-host.board/2;if(minX<boundary+host.board/2-.5&&maxX>boundary-host.board/2+.5)add(item.id,`${item.name}: intersects bay partition`,true);}
    }else{
      const room=lookup(item.room);if(room){const points=footprint(item);if(points.some(point=>point.x<room.x-.5||point.x>room.x+room.w+.5||point.z<room.z-.5||point.z>room.z+room.d+.5))add(item.id,`${item.name}: extends outside ${room.name}`,true);}
      if(item.y>0)add(item.id,`${item.name}: raised ${number(item.y)} mm; supports / anchors not verified`);
      if(structural.some(part=>itemOBB(item).intersectsOBB(part.obb)))add(item.id,`${item.name}: intersects a wall`,true);
    }
  }
  for(let first=0;first<project.items.length;first++)for(let second=first+1;second<project.items.length;second++){
    const item=project.items[first],other=project.items[second];if(item.parent!==other.parent)continue;
    if(bounds.get(item.id).intersectsOBB(bounds.get(other.id)))add(item.id,`${item.name}: envelope overlaps ${other.name}`,true);
  }
  for(const item of roots){
    if(item.kind!=='cabinet')continue;const depth=item.clearance,reach=transformOBB(obbAt(0,0,(item.d+depth)/2,item.w,Math.min(item.h,1800),depth,0,.5),itemMatrix(item));
    if(roots.some(other=>other.id!==item.id&&reach.intersectsOBB(itemOBB(other)))||structural.some(part=>reach.intersectsOBB(part.obb)))add(item.id,`${item.name}: ${depth} mm front access zone obstructed`);
  }
  for(const opening of project.openings){
    const wall=lookup(opening.wall),info=wallInfo(wall);if(opening.offset<0||opening.offset+opening.w>info.length||opening.sill+opening.h>wall.h)add(opening.id,`${opening.name}: outside wall limits`,true);
    if(opening.kind!=='door')continue;
    const center=opening.offset+opening.w/2,normalX=-info.dz*opening.side,normalZ=info.dx*opening.side;
    const zone=transformOBB(obbAt(center,opening.sill,opening.side*opening.w/2,opening.w,opening.h,opening.w,0,.5),wallMatrix(wall));
    if(roots.some(item=>zone.intersectsOBB(itemOBB(item))))add(opening.id,`${opening.name}: furniture in conservative door-swing envelope`);
  }
  return issues;
}
function refreshReview() {
  const issues=fitIssues(), errors=issues.filter(issue=>issue.error).length;
  element('summary').textContent=`${errors} overlaps / limits; ${issues.length-errors} holds`;
  element('issues').replaceChildren();
  if(!issues.length){const good=document.createElement('div');good.className='good';good.textContent='No modeled overlaps found. Clearances and hardware still require site approval.';element('issues').append(good);}
  for(const issue of issues.slice(0,150)){const button=document.createElement('button');button.className='issue'+(issue.error?' error':'');button.textContent=issue.text;button.onclick=()=>{select(issue.id);frame();};element('issues').append(button);}
}
function roomHeightLimit(room) {return Math.min(room.h,...project.walls.filter(wall=>wall.room===room.id).map(wall=>new THREE.Box3(new THREE.Vector3(0,0,-wall.t/2),new THREE.Vector3(wallInfo(wall).length,wall.h,wall.t/2)).applyMatrix4(wallMatrix(wall)).max.y));}
function setRoomHeight(room,height) {room.h=height;for(const wall of project.walls.filter(entry=>entry.room===room.id))wall.h=height;}
function addModule(key) {
  const template=[...catalog,...project.library].find(entry=>entry.key===key), hostSelection=lookup(selected),host=hostSelection?.parent?lookup(hostSelection.parent):hostSelection;
  if(element('destination').value==='inside'){
    if(!host||!['cabinet','assembly'].includes(host.kind)){notify('Select a cabinet, custom module or one of its parts first');return;}
    if(!['drawer','tandem','shelf','panel','rail'].includes(template.kind)){notify('Only drawers, shelves, panels and rails can be cabinet contents');return;}
    const index=host.kind==='assembly'?0:Number(element('target-bay').value)-1;if(index<0||index>=host.bays){notify('Bay number is outside this cabinet');return;}
    const cavity=cabinetBay(host,index), siblings=project.items.filter(item=>item.parent===host.id&&Math.abs(item.x-cavity.x)<cavity.w/2);
    if(['drawer','tandem'].includes(template.kind)&&cavity.w-2*host.runner<80){notify('Bay is too narrow for a drawer with these side allowances');return;}
    const bottom=Math.max(cavity.minY+2,...siblings.map(item=>item.y+item.h+4));
    const proposed=host.kind==='assembly'||template.plyAxis?{w:template.w,h:template.h,d:template.d,x:0,y:0,z:0}:{w:template.kind==='panel'?template.w:cavity.w-(['drawer','tandem'].includes(template.kind)?2*host.runner:0),d:Math.min(template.d,cavity.d-10),x:cavity.x,z:(host.back-host.front)/2,y:bottom};
    remember();const item=moduleFrom(key,{...proposed,parent:host.id,room:host.room});project.items.push(item);selected=item.id;setTool('select');changed('Module content added; review clearances');return;
  }
  const room=lookup(activeRoom);remember();const item=moduleFrom(key,{x:room?room.x+room.w/2:controls.target.x,z:room?room.z+room.d/2:controls.target.z});project.items.push(item);if(item.kind==='cabinet'||item.kind==='assembly'&&item.parts)populate(item,true);selected=item.id;setTool('select');changed('Module placed');
}
function plywoodDimensions(orientation,thickness,width,height,depth) {return {w:orientation==='side'?thickness:width,h:orientation==='shelf'?thickness:height,d:orientation==='back'?thickness:depth};}
function addPlywood() {
  const orientation=element('ply-orientation').value,thickness=Number(element('ply-thickness').value),dimensions=plywoodDimensions(orientation,thickness,Number(element('ply-width').value),Number(element('ply-height').value),Number(element('ply-depth').value));
  const chosen=lookup(selected),host=chosen?.parent?lookup(chosen.parent):chosen,inside=element('destination').value==='inside',room=lookup(activeRoom);
  if(inside&&!['cabinet','assembly'].includes(host?.kind)){notify('Select a cabinet or custom module first');return;}
  if(project.items.length>=600){notify('Project module limit is 600');return;}
  remember();const item=moduleFrom(`ply-${thickness}-${orientation}`,{...dimensions,name:element('ply-name').value.trim()||`${thickness} mm plywood`,parent:inside?host.id:null,room:inside?host.room:activeRoom||null,x:inside?0:room?room.x+room.w/2:controls.target.x,z:inside?0:room?room.z+room.d/2:controls.target.z,y:inside&&host.kind==='cabinet'?host.plinth+host.board:0});
  project.items.push(item);selected=item.id;setTool('select');changed('Plywood panel added');
}
function updatePlywoodFields() {
  const orientation=element('ply-orientation').value,axis=orientation==='side'?'width':orientation==='shelf'?'height':'depth',thickness=Number(element('ply-thickness').value);
  for(const name of ['width','height','depth']){const input=element('ply-'+name);if(input.disabled&&name!==axis)input.value=({width:900,height:2400,depth:600})[name];input.disabled=name===axis;if(input.disabled)input.value=thickness;}
}
function renderCatalog() {
  const category=element('category').value,query=element('search').value.toLowerCase(),categories=[...new Set([...catalog,...project.library].map(item=>item.category))];element('category').replaceChildren(new Option('All modules','all'),...categories.map(name=>new Option(name,name)));element('category').value=categories.includes(category)?category:'all';element('catalog').replaceChildren();
  for(const entry of [...project.library,...catalog].filter(item=>!item.archived&&(element('category').value==='all'||item.category===element('category').value)&&item.name.toLowerCase().includes(query))){const button=document.createElement('button');button.className='module';button.dataset.category=entry.category;button.dataset.key=entry.key;button.title='Place '+entry.name;const icon=document.createElement('i');icon.dataset.lucide=entry.category==='Contents'?'layers-3':entry.kind==='bed'?'bed-double':entry.kind==='sofa'?'sofa':'archive';const text=document.createElement('span'),name=document.createElement('strong'),size=document.createElement('small');name.textContent=entry.name;size.textContent=`${entry.w} x ${entry.h} x ${entry.d} mm`+(entry.key.startsWith('custom-')?' / Saved':'');text.append(name,size);const plus=document.createElement('i');plus.dataset.lucide='plus';button.append(icon,text,plus);button.onclick=()=>addModule(entry.key);element('catalog').append(button);}icons?.();
}
function field(form,label,name,value,type='number',options={}) {
  const wrapper=document.createElement('label');wrapper.textContent=label;const input=document.createElement('input');input.name=name;input.type=type;if(type==='checkbox')input.checked=Boolean(value);else input.value=value??'';
  if(type==='number'){input.step=options.step||'any';input.min=options.min??'-30000';input.max=options.max??'30000';input.required=true;}if(type==='text'){input.maxLength=100;input.required=true;}wrapper.append(input);if(options.wide)wrapper.className='wide';form.append(wrapper);return input;
}
function choice(form,label,name,value,options) {const wrapper=document.createElement('label');wrapper.textContent=label;const select=document.createElement('select');select.name=name;for(const [key,text]of options){const option=document.createElement('option');option.value=key;option.textContent=text;select.append(option);}select.value=String(value);wrapper.append(select);form.append(wrapper);}
function newCompartment(bank=false) {return {share:1,drawers:2,shelves:0,hanging:!bank};}
function resizeCompartment(item,index,width,neighbor=index===item.bays-1?index-1:index+1) {
  if(neighbor<0||neighbor>=item.bays||!Number.isFinite(width))return false;
  const widths=item.compartments.map((entry,bay)=>cabinetBay(item,bay).w),pair=widths[index]+widths[neighbor];if(pair<300)return false;
  widths[index]=THREE.MathUtils.clamp(width,150,pair-150);widths[neighbor]=pair-widths[index];item.compartments.forEach((entry,bay)=>entry.share=widths[bay]);return true;
}
function builderSignature(item) {return JSON.stringify(['w','h','d','board','back','front','plinth','loft','runner','countertop','compartments'].map(key=>item[key]));}
function renderCabinetBuilder(form,object) {
  const bank=object.builder==='tandem-bank',section=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent=bank?'Tandem bank':'Wardrobe compartments';section.className='cabinet-builder';section.append(legend);form.insertBefore(section,form.querySelector('.fields'));form.builderState=clone(object.compartments);let selectedBay=0;
  function changeCount(count){const average=form.builderState.reduce((sum,entry)=>sum+entry.share,0)/form.builderState.length;form.builderState=Array.from({length:count},(_,index)=>form.builderState[index]?{...form.builderState[index],share:form.builderState[index].share/average}:bank?newCompartment(true):{share:1,drawers:0,shelves:3,hanging:false});selectedBay=Math.min(selectedBay,count-1);}
  const settings=document.createElement('div');settings.className='fields';section.append(settings);
  const selectControl=(parent,label,value,options,handler)=>{choice(parent,label,'',value,options);const select=parent.lastElementChild.querySelector('select');select.removeAttribute('name');select.onchange=()=>handler(select.value);return select;};
  const widthPresets=bank?[[450,'450 mm'],[600,'600 mm'],[750,'750 mm'],[900,'900 mm'],[1000,'1000 mm'],[1200,'1200 mm']]:[[1828.8,'6 ft / 1828.8 mm'],[2438.4,'8 ft / 2438.4 mm']];
  const widthPreset=selectControl(settings,'Overall width',widthPresets.some(([width])=>width===object.w)?object.w:0,[[0,'Custom'],...widthPresets],value=>{if(!Number(value))return;form.elements.namedItem('w').value=value;if(!bank){const count=Number(value)===2438.4?4:3;changeCount(count);columns.value=String(count);}selectedBay=0;paint();});
  const columns=selectControl(settings,bank?'Columns':'Compartments',object.bays,Array.from({length:bank?3:6},(_,index)=>[index+1,String(index+1)]),value=>{changeCount(Number(value));paint();});
  if(bank){selectControl(settings,'Countertop height above floor',object.y===0&&[600,900].includes(object.h)?object.h:0,[[600,'600 mm / low cabinet'],[900,'900 mm / standard'],[0,'Custom']],value=>{if(Number(value)){form.elements.namedItem('h').value=value;form.elements.namedItem('y').value=0;}paint();});field(settings,'Countertop thickness (mm)','countertop',object.countertop,'number',{min:12,max:60,step:1});}
  const palette=document.createElement('div');palette.className='cabinet-palette';palette.setAttribute('role','group');palette.setAttribute('aria-label','Add to selected compartment');section.append(palette);
  if(!bank)for(const [key,label,icon]of [['drawers','Drawer','archive'],['shelves','Shelf','minus'],['hanging','Hanger','shirt']]){const button=document.createElement('button');button.type='button';button.title='Add '+label.toLowerCase()+' to selected compartment';button.innerHTML='<i data-lucide="'+icon+'"></i><span>'+label+'</span>';let press=null,suppressClick=false;button.onclick=()=>{if(suppressClick){suppressClick=false;return;}addContent(key,selectedBay);};button.onpointerdown=event=>{if(event.button!==0)return;press={x:event.clientX,y:event.clientY};suppressClick=false;button.setPointerCapture(event.pointerId);};button.onpointerup=event=>{if(!press)return;suppressClick=Math.hypot(event.clientX-press.x,event.clientY-press.y)>5;press=null;if(!suppressClick)return;const cell=document.elementFromPoint(event.clientX,event.clientY)?.closest('.cabinet-compartment');if(cell&&diagram.contains(cell))addContent(key,Number(cell.dataset.bay));};button.onpointercancel=()=>{press=null;suppressClick=false;};palette.append(button);}
  const diagram=document.createElement('div');diagram.className='cabinet-diagram';diagram.setAttribute('aria-label','Cabinet front elevation');section.append(diagram);const details=document.createElement('div');details.className='fields cabinet-bay-settings';section.append(details);const status=document.createElement('output');status.id='cabinet-builder-status';status.setAttribute('role','status');section.append(status);
  const candidate=()=>({...object,...formChanges(form)});
  function addContent(key,index){if(!['drawers','shelves','hanging'].includes(key))return;const compartment=form.builderState[index];if(key==='hanging')compartment.hanging=true;else compartment[key]=Math.min(key==='drawers'?10:12,compartment[key]+1);selectedBay=index;paint();}
  function updateDrawing(){const item=candidate(),count=item.bays;diagram.style.gridTemplateColumns=item.compartments.map(entry=>entry.share+'fr').join(' ');const total=item.compartments.reduce((sum,entry)=>sum+entry.share,0);for(const [index,cell]of [...diagram.querySelectorAll('.cabinet-compartment')].entries())cell.querySelector('small').textContent=number(cabinetBay(item,index).w)+' mm';for(const [index,divider]of [...diagram.querySelectorAll('.cabinet-divider')].entries()){divider.style.left=100*item.compartments.slice(0,index+1).reduce((sum,entry)=>sum+entry.share,0)/total+'%';divider.setAttribute('aria-valuenow',number(cabinetBay(item,index).w));}const error=draftError(item);status.textContent=error||`${count} ${bank?'columns':'compartments'} / ${item.compartments.reduce((sum,entry)=>sum+entry.drawers,0)} ${bank?'tandems':'drawers'}`;status.className=error?'error':'good';}
  function paint(){
    diagram.replaceChildren();details.replaceChildren();const item=candidate();
    for(const [index,compartment]of form.builderState.entries()){
      const cell=document.createElement('button');cell.type='button';cell.className='cabinet-compartment';cell.dataset.bay=index;cell.setAttribute('aria-label','Compartment '+(index+1));cell.setAttribute('aria-pressed',String(index===selectedBay));cell.innerHTML='<strong>'+(index+1)+'</strong><small></small><span class="cabinet-mini"></span>';const mini=cell.querySelector('.cabinet-mini');
      if(compartment.hanging){const rail=document.createElement('span');rail.className='mini-hanger';rail.innerHTML='<i data-lucide="shirt"></i>';mini.append(rail);}
      for(let shelf=0;shelf<compartment.shelves;shelf++){const line=document.createElement('span');line.className='mini-shelf';mini.append(line);}
      for(let drawer=0;drawer<compartment.drawers;drawer++){const front=document.createElement('span');front.className='mini-drawer';mini.append(front);}
      cell.onclick=()=>{selectedBay=index;paint();};diagram.append(cell);
    }
    for(let index=0;index<item.bays-1;index++){
      const divider=document.createElement('button');divider.type='button';divider.className='cabinet-divider';divider.setAttribute('role','separator');divider.setAttribute('aria-orientation','vertical');divider.setAttribute('aria-label',`Resize compartments ${index+1} and ${index+2}`);divider.setAttribute('aria-valuemin','150');divider.setAttribute('aria-valuemax',String(number(cabinetBay(item,index).w+cabinetBay(item,index+1).w-150)));divider.title='Resize adjacent compartments';divider.dataset.divider=index;let start;
      divider.onpointerdown=event=>{event.preventDefault();const current=candidate();start={pointer:event.clientX,width:cabinetBay(current,index).w,available:current.w-(current.bays+1)*current.board};divider.setPointerCapture(event.pointerId);};
      divider.onpointermove=event=>{if(!start)return;const current=candidate();resizeCompartment(current,index,start.width+(event.clientX-start.pointer)*start.available/diagram.clientWidth,index+1);form.builderState=current.compartments;updateDrawing();};
      divider.onpointerup=divider.onpointercancel=()=>{if(!start)return;start=null;paint();};
      divider.onkeydown=event=>{if(!['ArrowLeft','ArrowRight'].includes(event.key))return;event.preventDefault();const current=candidate();resizeCompartment(current,index,cabinetBay(current,index).w+(event.key==='ArrowRight'?1:-1)*(event.shiftKey?25:5),index+1);form.builderState=current.compartments;paint();diagram.querySelector(`[data-divider="${index}"]`).focus();};diagram.append(divider);
    }
    const heading=document.createElement('h3');heading.className='wide';heading.textContent=(bank?'Column ':'Compartment ')+(selectedBay+1);details.append(heading);const current=form.builderState[selectedBay],width=field(details,'Clear width (mm)','',number(cabinetBay(item,selectedBay).w),'number',{min:150,step:.1});width.removeAttribute('name');width.disabled=item.bays===1;width.onchange=()=>{const resized=candidate();resizeCompartment(resized,selectedBay,Number(width.value));form.builderState=resized.compartments;paint();};
    if(bank)selectControl(details,'Tandems in column',current.drawers,[[2,'2 tandems'],[3,'3 tandems']],value=>{current.drawers=Number(value);paint();});
    else {for(const [key,label,max]of [['drawers','Drawers',10],['shelves','Shelves',12]]){const input=field(details,label,'',current[key],'number',{min:0,max,step:1});input.removeAttribute('name');input.onchange=()=>{if(input.checkValidity()){current[key]=Number(input.value);paint();}};}const hanger=field(details,'Hanging rail','',current.hanging,'checkbox');hanger.removeAttribute('name');hanger.onchange=()=>{current.hanging=hanger.checked;paint();};}
    updateDrawing();icons?.();
  }
  form.oninput=event=>{if(['w','h','d','countertop','board','back','front','plinth','runner'].includes(event.target.name)){if(event.target.name==='w')widthPreset.value='0';updateDrawing();}};paint();
}
function draftError(candidate) {
  try{RoomCatalog.validateLayout(candidate);}catch(error){return error.message;}
  if(candidate.drawerStack){try{RoomCatalog.validateItem(candidate);}catch(error){return error.message;}}
  if(candidate.kind==='cabinet'&&(cabinetBay(candidate,0).w<80||candidate.d-candidate.back-candidate.front<80||candidate.h-candidate.plinth-2*candidate.board<100||candidate.loft>candidate.h-candidate.plinth-3*candidate.board))return 'Cabinet dimensions or loft leave no usable cavity';
  if(candidate.boxOnly&&(candidate.w<=2*candidate.board||candidate.d<=2*candidate.board||candidate.h<=(candidate.bottom||12)))return 'Drawer dimensions leave no usable box cavity';
  const contents=candidate.compartments?candidate.compartments.reduce((sum,entry)=>sum+entry.drawers+entry.shelves+(entry.hanging?1:0)+(entry.drawers?1:0),0):candidate.bays*(candidate.drawers+candidate.shelves+2);
  if(kindOf(candidate)==='item'&&project.items.length-project.items.filter(item=>item.parent===candidate.id).length+(drawingDraft?1:0)+contents>600)return 'Project module limit is 600';
  return '';
}
function renderProperties() {
  const form=element('properties'),object=drawingDraft||lookup(selected);form.replaceChildren();delete form.builderState;form.oninput=null;element('copy').disabled=element('duplicate').disabled=!project.items.includes(object);element('paste').disabled=!clipboard;element('delete').disabled=!object||Boolean(drawingDraft);if(!object){const text=document.createElement('p');text.className='muted';text.textContent='No object selected';form.append(text);return;}
  if(drawingDraft){const heading=document.createElement('h3');heading.textContent='New '+(drawingDraft.creationTool||drawingDraft.entityType);form.append(heading);}
  field(form,'Name','name',object.name,'text');const fields=document.createElement('div');fields.className='fields';form.append(fields);const kind=kindOf(object);
  if(object.builder)renderCabinetBuilder(form,object);
  if(kind==='opening'){
    choice(form,'Wall','wall',object.wall,project.walls.map(wall=>[wall.id,wall.name+' / '+(lookup(wall.room)?.name||'Partition')]));
    if(!drawingDraft)mechanismControls(form,object);else if(object.kind==='door')field(fields,'Opening angle (degrees)','doorAngle',object.doorAngle,'number',{min:0,max:120});
    for(const [name,label,min]of [['w','Width',100],['h','Height',100],['offset','Wall offset',0],['sill','Sill / floor height',0]])field(fields,label+' (mm)',name,object[name],'number',{min});
    if(object.kind==='door'){choice(form,'Swing toward','side',object.side,[[1,'Left side of wall direction'],[-1,'Right side of wall direction']]);choice(form,'Hinge edge (wall start to end)','hinge',object.hinge,[[1,'Left / start edge'],[-1,'Right / end edge']]);field(form,'Exterior entrance','exterior',object.exterior,'checkbox');}
  }else if(kind==='wall'){
    const finish=field(form,'Wall finish','color',object.color||lookup(object.room)?.wallColor||'#dce0db','color');finish.dataset.inherited=object.color===undefined?'true':'false';finish.dataset.initial=finish.value;
    for(const [name,label]of [['x','Start X'],['z','Start Z'],['x2','Untilted end X'],['z2','Untilted end Z'],['t','Thickness'],['h','Height']])field(fields,label+' (mm)',name,object[name],'number',{min:name==='h'?100:name==='t'?20:-30000});
    field(fields,'Base height (mm)','y',object.y||0,'number',{min:0});
    field(fields,'Y rotation (degrees)','angle',wallInfo(object).angle,'number',{min:-360,max:360,step:'any'});
    for(const [name,label]of [['tiltX','X tilt (degrees)'],['tiltZ','Z tilt (degrees)']])field(fields,label,name,object[name]||0,'number',{min:-360,max:360,step:'any'});
    choice(form,'Room height boundary','room',object.room||'',[['','Unassigned / partition'],...project.rooms.map(room=>[room.id,room.name])]);
  }else{
    for(const [name,label]of [['w','Width'],['h',object.builder==='tandem-bank'?'Height including countertop':'Height'],['d','Depth'],['x','X position'],['z','Z position']])field(fields,label+' (mm)',name,object[name],'number',{min:['w','h','d'].includes(name)?kind==='room'?500:minimumSize(object.kind)[['w','h','d'].indexOf(name)]:-30000});
    if(kind==='item'){field(fields,object.parent?'Base above cabinet floor origin':'Base above room floor (mm)','y',object.y,'number',{min:0});field(fields,'Y rotation (degrees)','angle',object.angle,'number',{min:-360,max:360,step:'any'});
      for(const [name,label]of [['tiltX','X tilt (degrees)'],['tiltZ','Z tilt (degrees)']])field(fields,label,name,object[name]||0,'number',{min:-360,max:360,step:'any'});
      if(!object.parent)choice(form,'Room','room',object.room||'', [['','Unassigned'],...project.rooms.map(room=>[room.id,room.name])]);
      if(['drawer','tandem','shelf','panel','rail'].includes(object.kind))choice(form,'Container','parent',object.parent||'',[['','Room / unattached'],...project.items.filter(item=>['cabinet','assembly'].includes(item.kind)&&!item.parent).map(item=>[item.id,item.name])]);
      if(object.parent){const info=document.createElement('div');info.className='measure';info.textContent='Parent: '+lookup(object.parent).name+' / positions relative to cabinet base';form.append(info);}
      if(!drawingDraft)mechanismControls(form,object);
      if(['cabinet','murphy'].includes(object.kind))choice(form,'Shutters','doorStyle',object.doorStyle||'auto',[['auto','Automatic'],['hinged','Hinged pair / bay'],['glass','Glass hinged pair / bay'],['none','No shutters']]);
      if(object.kind==='drawer'){field(form,'Open-top drawer box','boxOnly',object.boxOnly,'checkbox');field(fields,'Box side thickness (mm)','board',object.board,'number',{min:8,max:40});field(fields,'Box bottom thickness (mm)','bottom',object.bottom||12,'number',{min:6,max:30});}
      if(object.kind==='cabinet'){
        field(form,'Open-front carcass','openFront',object.openFront,'checkbox');
        const title=document.createElement('h3');title.textContent='Cabinet Internals';form.append(title);const internals=document.createElement('div');internals.className='fields';form.append(internals);
        for(const [name,label,min,max]of [['board','Panel thickness',8,40],['back','Back thickness',4,30],['front','Front thickness',6,40],['plinth','Plinth height',0,500],['bays','Bays',1,8],['drawers','Drawers / bay',0,10],['shelves','Shelves / bay',0,12],['loft','Loft clear height',0,700],['runner','Side allowance',5,50],['clearance','Front access',100,2000]]){if(object.builder&&['bays','drawers','shelves','loft'].includes(name))continue;field(internals,label,name,object[name],'number',{min,max,step:['bays','drawers','shelves'].includes(name)?1:.1});}
        const cavity=cabinetBay(object,0), info=document.createElement('div');info.className='measure';info.textContent=`Clear bay: ${number(cavity.w)} W x ${number(cavity.maxY-cavity.minY)} H x ${number(cavity.d)} D mm. Drawer target: ${number(cavity.w-2*object.runner)} mm wide.`;form.append(info);
      }
    }
    field(form,'Finish','color',object.color,'color');
    if(kind==='room')field(form,'Room wall finish','wallColor',object.wallColor||'#dce0db','color');
    if(kind==='item'){const finishes=appearance(object);for(const [name,label,fallback]of [['carcassColor','Carcass / plywood',object.color],['shutterColor','Shutters',object.color],['drawerColor','Drawer fronts',object.color],['drawerBodyColor','Drawer box / sides','#cfbda3']]){const input=field(form,label,name,finishes[name]||fallback,'color');input.dataset.inherited=object[name]===undefined?'true':'false';input.dataset.initial=input.value;}}
  }
  const apply=document.createElement('button');apply.type='submit';apply.textContent=drawingDraft?'Create '+(drawingDraft.creationTool||drawingDraft.kind||drawingDraft.entityType):object.builder?'Apply cabinet design':'Apply dimensions';form.append(apply);
  if(object.builder){const placement=document.createElement('details'),summary=document.createElement('summary');placement.className='studio-group';summary.textContent='Size, position & rotation';fields.before(placement);placement.append(summary,fields);}
  if(kind==='item'&&!drawingDraft){const save=document.createElement('button');save.type='button';save.textContent='Save as library module';save.style.marginTop='8px';save.onclick=()=>{if(project.library.length>=40){notify('Saved module limit is 40');return;}remember();const saved={...clone(object),id:uid('T'),key:uid('custom'),parent:null,room:null,x:0,y:0,z:0,angle:0,tiltX:0,tiltZ:0,opened:false,drawerOpen:0,doorAngle:0};delete saved.parts;saved.parts=project.items.filter(item=>item.parent===object.id).map(item=>({...clone(item),parent:saved.id,room:null,opened:false,drawerOpen:0,doorAngle:0}));project.library.push(saved);renderCatalog();changed('Module saved in project library');};form.append(save);}
  if(object.kind==='cabinet'&&!drawingDraft){const button=document.createElement('button');button.type='button';button.textContent='Regenerate shelves + drawers';button.style.marginTop='8px';button.onclick=()=>{if(confirm('Replace this cabinet\'s internal shelves and drawers using the current bay settings?')){remember();populate(object);changed('Internals regenerated');}};form.append(button);}
  if(kind==='item'&&!object.parent&&!drawingDraft){const row=document.createElement('div');row.className='row';for(const [text,handler]of [['Floor',()=>{remember();object.y-=itemExtents(object).min.y;changed('Placed on floor');}],['Align to wall',()=>alignToWall(object)]]){const button=document.createElement('button');button.type='button';button.textContent=text;button.onclick=handler;row.append(button);}form.append(row);}
}
element('properties').onsubmit=event=>{
  event.preventDefault();const object=drawingDraft||lookup(selected);if(!object)return;const changes=formChanges(element('properties'));
  const kind=kindOf(object);
  if(kind==='wall'&&Math.abs(changes.angle-wallInfo(object).angle)>1e-8){const length=Math.hypot(changes.x2-changes.x,changes.z2-changes.z);changes.x2=changes.x+length*Math.cos(radians(changes.angle));changes.z2=changes.z-length*Math.sin(radians(changes.angle));}if(kind==='wall')delete changes.angle;
  const candidate={...object,...changes};if(candidate.drawers!==object.drawers){delete candidate.drawerStack;delete candidate.pattern;}
  if(kind==='wall'&&Math.hypot(candidate.x2-candidate.x,candidate.z2-candidate.z)<100){notify('Wall length must be at least 100 mm');return;}
  const error=draftError(candidate);if(error){notify(error);return;}
  if(['room','wall'].includes(kind)&&project.openings.some(opening=>(kind==='wall'?opening.wall===object.id:lookup(opening.wall)?.room===object.id)&&opening.sill+opening.h>candidate.h)){notify('Height is below an existing opening; resize the opening first');return;}
  if(kind==='opening'){const wall=lookup(candidate.wall);if(!project.walls.includes(wall)){notify('Create a wall before adding an opening');return;}if(candidate.offset+candidate.w>wallInfo(wall).length||candidate.sill+candidate.h>wall.h||project.openings.some(other=>other.id!==candidate.id&&other.wall===candidate.wall&&candidate.offset<other.offset+other.w&&candidate.offset+candidate.w>other.offset)){notify('Opening is outside wall limits or overlaps another opening');return;}}
  if(drawingDraft){remember();createDraft(candidate);if(kind!=='item')frame(kind==='wall');return;}
  const heightChanged=candidate.h!==object.h,roomFootprintChanged=kind==='room'&&['x','z','w','d'].some(name=>candidate[name]!==object[name]);
  const rebuildContents=object.builder&&builderSignature(candidate)!==builderSignature(object);if(rebuildContents&&project.items.some(item=>item.parent===object.id)&&!confirm('Rebuild this cabinet with the new compartment design? Manual changes to its internal parts will be replaced.'))return;
  remember();const previousX=object.x,previousZ=object.z,previousParent=object.parent,previousMatrix=kind==='item'?itemMatrix({...object,opened:false,drawerOpen:0}):null;if(candidate.drawers!==object.drawers){delete object.pattern;delete object.drawerStack;}Object.assign(object,changes);
  if(kind==='item'&&object.parent!==previousParent){const host=lookup(object.parent),matrix=host?itemMatrix(host).invert().multiply(previousMatrix):previousMatrix,position=new THREE.Vector3(),quaternion=new THREE.Quaternion();matrix.decompose(position,quaternion,new THREE.Vector3());Object.assign(object,{parent:host?.id||null,room:host?.room||object.room,x:number(position.x),y:Math.max(0,number(position.y)),z:number(position.z),...rotationValues(quaternion)});}
  if(kind==='item'&&['cabinet','assembly'].includes(object.kind))for(const child of project.items.filter(item=>item.parent===object.id))child.room=object.room;
  if(rebuildContents)populate(object);
  if(kind==='room'){for(const item of project.items.filter(entry=>entry.room===object.id&&!entry.parent)){item.x+=object.x-previousX;item.z+=object.z-previousZ;}if(roomFootprintChanged)roomWalls(object);else if(heightChanged)setRoomHeight(object,object.h);}
  if(heightChanged&&['room','wall'].includes(kind))element('cutaway').checked=false;
  changed(rebuildContents?'Cabinet design updated':'Dimensions updated; existing contents retained');
};
function alignToWall(item) {
  let closest;
  for(const wall of project.walls.filter(entry=>!item.room||entry.room===item.room)){const info=wallInfo(wall);if(info.length<item.w)continue;const distance=THREE.MathUtils.clamp((item.x-wall.x)*info.dx+(item.z-wall.z)*info.dz,item.w/2,info.length-item.w/2),x=wall.x+info.dx*distance-info.dz*(wall.t/2+item.d/2+10),z=wall.z+info.dz*distance+info.dx*(wall.t/2+item.d/2+10),gap=Math.hypot(x-item.x,z-item.z);if(!closest||gap<closest.gap)closest={x,z,gap,angle:info.angle};}
  if(!closest){notify('No sufficiently long wall found');return;}remember();Object.assign(item,{x:number(closest.x),z:number(closest.z),angle:number(closest.angle)});changed('Aligned to nearest wall / 10 mm rear gap');
}
function refresh() {
  if(!project.rooms.some(room=>room.id===activeRoom))activeRoom=project.rooms[0]?.id||'';
  element('room-height').value=lookup(activeRoom)?.h||2794;
  element('active-room').replaceChildren();for(const room of project.rooms){const option=document.createElement('option');option.value=room.id;option.textContent=room.name;element('active-room').append(option);}element('active-room').value=activeRoom;
  const objects=element('objects');objects.replaceChildren();const visible=project.items.filter(item=>!activeRoom||item.room===activeRoom);
  for(const item of visible){const button=document.createElement('button');button.className='object'+(item.parent?' child':'')+(selected===item.id?' active':'');button.textContent=item.name;button.onclick=()=>select(item.id);objects.append(button);}element('object-count').textContent=String(visible.length);
  const selector=element('object-select');selector.replaceChildren();const blank=document.createElement('option');blank.value='';blank.textContent='No selection';selector.append(blank);
  for(const entry of [...project.rooms,...project.walls,...project.openings,...project.items].filter(entry=>!activeRoom||entry.id===activeRoom||entry.id===selected||entry.room===activeRoom||project.walls.includes(entry)&&!entry.room||project.openings.includes(entry)&&(!lookup(entry.wall)?.room||lookup(entry.wall)?.room===activeRoom))){const option=document.createElement('option');option.value=entry.id;option.textContent=(entry.parent?'  ':'')+entry.name;selector.append(option);}selector.value=selected||'';
  element('undo').disabled=!history.length;element('redo').disabled=!future.length;renderCatalog();renderProperties();refreshReview();capacity();
}
function capacity() {const length=Number(element('run-length').value),width=Number(element('run-width').value),gap=Number(element('run-gap').value);if(!Number.isFinite(length+width+gap)||width<=0||gap<0){element('capacity').textContent='Enter valid dimensions';return 0;}const count=Math.max(0,Math.floor((length+gap)/(width+gap)));element('capacity').textContent=`${count} modules / ${number(length-(count?count*width+(count-1)*gap:0))} mm remaining. Width only; door swing and access reviewed after placement.`;return count;}
function deleteSelected() {
  const object=lookup(selected);if(!object)return;remember();const ids=new Set([object.id]);if(project.rooms.includes(object)){project.walls.filter(wall=>wall.room===object.id).forEach(wall=>ids.add(wall.id));project.items.filter(item=>item.room===object.id).forEach(item=>ids.add(item.id));}project.items.filter(item=>ids.has(item.parent)).forEach(item=>ids.add(item.id));project.openings.filter(opening=>ids.has(opening.wall)).forEach(opening=>ids.add(opening.id));for(const key of ['rooms','walls','openings','items'])project[key]=project[key].filter(entry=>!ids.has(entry.id));selected=null;changed('Deleted / Undo available');
}
function copiedItems(item,children) {const copy={...clone(item),id:uid('M'),name:item.name+' copy',x:item.x+(item.parent?0:item.w+100),y:item.y+(item.parent?item.h+4:0)};return [copy,...children.map(child=>({...clone(child),id:uid('M'),parent:copy.id,name:child.name.replace(item.name,copy.name)}))];}
function copySelected() {const item=lookup(selected);if(!project.items.includes(item))return;clipboard={item:clone(item),children:clone(project.items.filter(entry=>entry.parent===item.id))};element('paste').disabled=false;notify('Copied '+item.name);}
function pasteSelected() {
  if(!clipboard)return;
  const entries=copiedItems(clipboard.item,clipboard.children),root=entries[0];
  if(root.parent&&!project.items.some(item=>item.id===root.parent)){root.parent=null;root.x=controls.target.x;root.z=controls.target.z;root.y=0;}
  for(const item of entries)if(!project.rooms.some(room=>room.id===item.room))item.room=activeRoom||null;
  if(project.items.length+entries.length>600){notify('Project module limit is 600');return;}
  remember();project.items.push(...entries);selected=root.id;setTool('select');changed('Pasted / edit Name to rename');
}
function duplicateSelected() {copySelected();if(project.items.includes(lookup(selected)))pasteSelected();}
function download(name,data,type) {const url=URL.createObjectURL(new Blob([data],{type})),link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function minimumSize(kind) {return RoomCatalog.minimumSize(kind);}
function validateProject(data) {
  if(!data||data.version!==1)throw new Error('Unsupported project version');
  if(data.lighting){const settings=data.lighting;if(!['day','night'].includes(settings.mode)||typeof settings.roomLights!=='boolean'||typeof settings.presentation!=='boolean')throw new Error('Invalid lighting mode');for(const [name,min,max]of [['sunAzimuth',0,360],['sunElevation',10,80],['brightness',0,200],['exposure',.5,2]])if(!Number.isFinite(settings[name])||settings[name]<min||settings[name]>max)throw new Error('Invalid lighting '+name);}
  data.library??=[];if(!Array.isArray(data.library)||data.library.length>40)throw new Error('Invalid saved library');
  const limits={rooms:30,walls:200,openings:150,items:600};for(const [key,limit]of Object.entries(limits))if(!Array.isArray(data[key])||data[key].length>limit)throw new Error('Invalid '+key+' collection');
  const entries=[...data.rooms,...data.walls,...data.openings,...data.items],ids=new Set();
  for(const entry of entries){if(typeof entry.id!=='string'||ids.has(entry.id)||typeof entry.name!=='string'||entry.name.length>150)throw new Error('Invalid or duplicate object ID / name');ids.add(entry.id);}
  const finite=(entry,names)=>{for(const name of names)if(!Number.isFinite(entry[name])||Math.abs(entry[name])>100000)throw new Error('Invalid '+name+' on '+entry.name);};
  for(const entry of entries){RoomCatalog.validateAppearance(entry);if(entry.color!==undefined&&!/^#[0-9a-f]{6}$/i.test(entry.color))throw new Error('Invalid finish color');}
  for(const entry of [...data.items,...data.walls]){entry.tiltX??=0;entry.tiltZ??=0;finite(entry,['tiltX','tiltZ']);}
  for(const item of data.items)if(item.drawerStack){if(!Array.isArray(item.drawerStack)||item.drawerStack.length>10||item.drawerStack.some(row=>!row||!['drawer','tandem'].includes(row.kind)||!Number.isFinite(row.h)||row.h<50||row.h>2000||typeof row.size!=='string'||row.size.length>50))throw new Error('Invalid saved drawer recipe');}
  for(const item of data.items)RoomCatalog.validateLayout(item);
  for(const item of data.items){item.bottom??=12;finite(item,['bottom']);if(item.bottom<6||item.bottom>30||item.boxOnly&&(typeof item.boxOnly!=='boolean'||item.w<=2*item.board||item.d<=2*item.board||item.h<=item.bottom))throw new Error('Invalid drawer box dimensions');}
  for(const room of data.rooms){finite(room,['x','z','w','h','d']);if(Math.min(room.w,room.h,room.d)<100)throw new Error('Invalid room size');}
  for(const wall of data.walls){wall.y??=0;finite(wall,['x','y','z','x2','z2','t','h']);if(Math.hypot(wall.x2-wall.x,wall.z2-wall.z)<100||wall.t<20||wall.h<100||wall.y<0)throw new Error('Invalid wall size');}
  for(const opening of data.openings){finite(opening,['w','h','offset','sill','side','hinge']);if(!data.walls.some(wall=>wall.id===opening.wall)||!['door','window'].includes(opening.kind)||opening.w<100||opening.h<100||opening.sill<0||opening.offset<0||![1,-1].includes(opening.side)||![1,-1].includes(opening.hinge))throw new Error('Invalid opening');}
  for(const item of data.items){finite(item,['w','h','d','x','y','z','angle','board','back','front','plinth','bays','drawers','shelves','loft','runner','clearance']);if(!catalog.some(entry=>entry.kind===item.kind)||Math.min(item.w,item.h,item.d)<1||item.y<0||item.bays<1||item.bays>8||!Number.isInteger(item.bays)||item.drawers<0||item.drawers>10||item.shelves<0||item.shelves>12)throw new Error('Invalid module parameters');if(item.parent){const parent=data.items.find(entry=>entry.id===item.parent);if(!parent||parent.parent||!['cabinet','assembly'].includes(parent.kind)||!['drawer','tandem','shelf','panel','rail'].includes(item.kind))throw new Error('Invalid cabinet parent');}if(item.room&&!data.rooms.some(room=>room.id===item.room))throw new Error('Missing room');if(item.kind==='cabinet'&&(cabinetBay(item,0).w<80||item.d-item.back-item.front<80||item.h-item.plinth-2*item.board<100))throw new Error('Invalid cabinet cavity');}
  for(const item of data.items){const minimum=minimumSize(item.kind);if([item.w,item.h,item.d].some((value,index)=>value<minimum[index])||!Number.isInteger(item.drawers)||!Number.isInteger(item.shelves)||item.board<8||item.board>40||item.back<4||item.front<6||item.plinth<0||item.loft<0||item.runner<0)throw new Error('Invalid construction dimensions');}
  for(const entry of [...data.rooms,...data.items])if(typeof entry.color!=='string'||!/^#[0-9a-f]{6}$/i.test(entry.color))throw new Error('Invalid finish color');
  for(const wall of data.walls)if(wall.room&&!data.rooms.some(room=>room.id===wall.room))throw new Error('Missing wall room');
  for(const opening of data.openings){const wall=data.walls.find(entry=>entry.id===opening.wall);if(opening.offset+opening.w>wallInfo(wall).length||opening.sill+opening.h>wall.h||data.openings.some(other=>other.id!==opening.id&&other.wall===opening.wall&&opening.offset<other.offset+other.w&&opening.offset+opening.w>other.offset))throw new Error('Overlapping or out-of-wall opening');}
  for(const item of data.items)if(item.kind==='cabinet'&&item.loft>item.h-item.plinth-3*item.board)throw new Error('Loft does not fit');
  const libraryKeys=new Set();for(const template of data.library){if(typeof template.key!=='string'||!template.key.startsWith('custom-')||libraryKeys.has(template.key)||!Array.isArray(template.parts)||template.parts.length>150)throw new Error('Invalid saved module');libraryKeys.add(template.key);validateProject({version:1,rooms:[],walls:[],openings:[],items:[template,...template.parts],library:[]});}
  return clone(data);
}
function runChecks() {
  const results=[],test=(name,condition)=>results.push({name,pass:Boolean(condition)});
  const shutterItem=moduleFrom('master',{doorAngle:0}),closedDoors=buildCatalogGeometry(THREE,shutterItem,{box,material}),hinges=closedDoors.children.filter(child=>child.userData.shutter);test('default wardrobe shutters',hinges.length===shutterItem.bays*2);test('closed hinges',hinges.every(hinge=>hinge.rotation.y===0));
  const openDoors=buildCatalogGeometry(THREE,{...shutterItem,doorAngle:105},{box,material});test('shutters rotate at hinges',openDoors.children.filter(child=>child.userData.shutter).every(hinge=>Math.abs(Math.abs(hinge.rotation.y)-radians(105))<.001));test('open shutters project forward',new THREE.Box3().setFromObject(openDoors).max.z>shutterItem.d/2+100);clean(closedDoors);clean(openDoors);
  const colored=buildCatalogGeometry(THREE,{...shutterItem,carcassColor:'#223344',shutterColor:'#cc5544'},{box,material});test('independent shutter finish',colored.children.find(child=>child.userData.shutter).children[0].material.color.getHexString()==='cc5544');test('independent carcass finish',colored.children.some(child=>child.isMesh&&child.material.color.getHexString()==='223344'));clean(colored);
  const partial=moduleFrom('tandem',{opened:true,drawerOpen:.5});test('half drawer travel',Math.abs(localPosition(partial).z-partial.z-partial.d*.45)<.001);test('legacy drawer opening',Math.abs(localPosition({...partial,drawerOpen:undefined}).z-partial.z-partial.d*.9)<.001);
  test('tandem banks have drawer fronts only',catalogDoorStyle(moduleFrom('tandem-bank',{doorStyle:'auto'}))==='none');test('open carcass stays doorless',catalogDoorStyle({...shutterItem,openFront:true})==='none');test('glass cabinet defaults to glass shutters',catalogDoorStyle({...shutterItem,doorStyle:'auto',glass:true})==='glass');test('explicit shutters override tandem default',catalogDoorStyle(moduleFrom('tandem-bank',{doorStyle:'hinged'}))==='hinged');
  test('day and night sun differ',lightingProfile(defaultLighting).sun>lightingProfile({...defaultLighting,mode:'night'}).sun*10);test('night room lights available',lightingProfile({...defaultLighting,mode:'night',roomLights:true}).room>0);test('interior lights switch off',lightingProfile({...defaultLighting,roomLights:false}).room===0);test('soft shadows enabled',renderer.shadowMap.enabled&&light.castShadow&&renderer.shadowMap.type===THREE.PCFSoftShadowMap);test('environment reflections loaded',Boolean(scene.environment?.isTexture));
  results.push(...RoomCatalog.checks(catalogData));
  const formProbe=document.createElement('form');choice(formProbe,'Container','parent','',[['','Unattached']]);const rotationField=field(formProbe,'X tilt','tiltX',17.123,'number',{min:-360,max:360});test('unattached form preserves null parent',formChanges(formProbe).parent===null);test('fractional angle form valid',rotationField.checkValidity()&&formChanges(formProbe).tiltX===17.123);
  choice(formProbe,'Hinge','hinge',-1,[[1,'Left'],[-1,'Right']]);choice(formProbe,'Swing','side',-1,[[1,'Left'],[-1,'Right']]);test('door choices remain numeric',formChanges(formProbe).hinge===-1&&formChanges(formProbe).side===-1);test('door build exposes opening draft',toolDraft('door').entityType==='opening'&&toolDraft('door').doorAngle===90);
  const inheritedField=field(formProbe,'Inherited drawer finish','drawerColor','#abcdef','color');inheritedField.dataset.inherited='true';inheritedField.dataset.initial='#abcdef';test('unchanged inherited finish stays inherited',!('drawerColor' in formChanges(formProbe)));inheritedField.value='#123456';test('edited finish becomes override',formChanges(formProbe).drawerColor==='#123456');
  const transformed=transformOBB(obbAt(1000,0,0,200,400,100),new THREE.Matrix4().makeRotationY(Math.PI/2));test('rotated wall collision centre',transformed.center.distanceTo(new THREE.Vector3(0,200,-1000))<.001);
  const sample=moduleFrom('drawer',{x:0,y:0,z:0,angle:0,tiltX:0,tiltZ:0}),mesh=buildModule(sample),size=new THREE.Box3().setFromObject(mesh,true).getSize(new THREE.Vector3());test('drawer geometry in mm',Math.abs(size.x-sample.w)<.01&&Math.abs(size.y-sample.h)<.01&&Math.abs(size.z-sample.d)<.01);clean(mesh);groups.delete(sample.id);
  for(const template of catalog){const item=moduleFrom(template.key,{doorAngle:0}),group=buildModule(item),extent=new THREE.Box3().setFromObject(group,true).getSize(new THREE.Vector3());test(template.name+' envelope',extent.x<=item.w+.1&&extent.y<=item.h+.1&&extent.z<=item.d+.1);clean(group);groups.delete(item.id);}
  const host=moduleFrom('master',{w:3048,bays:4,board:18,runner:20}),bay=cabinetBay(host,0);test('master clear bay',Math.abs(bay.w-739.5)<.01);test('drawer runner allowance',Math.abs(bay.w-2*host.runner-699.5)<.01);
  const first=obbAt(0,0,0,1000,1000,400,45),near=obbAt(100,0,100,100,100,100),far=obbAt(3000,0,3000,100,100,100),above=obbAt(0,1100,0,100,100,100);test('rotated collision',first.intersectsOBB(near));test('separated objects',!first.intersectsOBB(far));test('raised object clearance',!first.intersectsOBB(above));
  const original=project;
  try{
    project={version:1,rooms:[],walls:[],openings:[],items:[],library:[]};const room=makeRoom('Check room',0,0,4150,4350),wall=project.walls[0];
    const finishHost=moduleFrom('master',{room:room.id,drawerColor:'#123456',drawerBodyColor:'#abcdef',shutterColor:'#654321',carcassColor:'#112233',doorAngle:105}),finishChild=moduleFrom('drawer',{parent:finishHost.id,room:room.id,drawerOpen:.5});project.items.push(finishHost,finishChild);project.lighting={...defaultLighting,mode:'night',roomLights:true};
    test('nested drawer inherits cabinet finish',appearance(finishChild).drawerColor==='#123456'&&appearance(finishChild).drawerBodyColor==='#abcdef');finishChild.drawerColor='#332211';test('child finish override retained',appearance(finishChild).drawerColor==='#332211');
    const finishGeometry=buildCatalogGeometry(THREE,appearance(finishChild),{box,material});test('drawer front uses separate finish',finishGeometry.children.at(-1).material.color.getHexString()==='332211');test('drawer sides use inherited box finish',finishGeometry.children[1].material.color.getHexString()==='abcdef');clean(finishGeometry);
    const finishRoundTrip=validateProject(clone(project));test('finishes and mechanisms survive JSON',finishRoundTrip.items[0].shutterColor==='#654321'&&finishRoundTrip.items[0].doorAngle===105&&finishRoundTrip.items[1].drawerOpen===.5);test('night settings survive JSON',finishRoundTrip.lighting.roomLights&&finishRoundTrip.lighting.mode==='night');
    const blockedShutter=shutterBoxes(finishHost)[0];structural.push({obb:blockedShutter.clone()});test('open shutter collision reported',fitIssues().some(issue=>issue.id===finishHost.id&&issue.text.includes('open shutter intersects')));structural.pop();
    finishHost.doorAngle=0;test('drawer behind closed shutter reported',fitIssues().some(issue=>issue.id===finishChild.id&&issue.text.includes('behind closed')));populate(finishHost);const generatedDrawer=project.items.find(item=>item.parent===finishHost.id&&item.kind==='drawer');test('generated drawers inherit finishes',generatedDrawer.drawerColor===undefined&&appearance(generatedDrawer).drawerColor===finishHost.drawerColor);project.items=[];delete project.lighting;
    for(const settings of [{...defaultLighting,exposure:10},{...defaultLighting,mode:'invalid'}]){try{validateProject({...clone(project),lighting:settings});test('invalid lighting rejected',false);}catch{test('invalid lighting rejected',true);}}
    for(const recipe of [[{kind:'tandem',size:'Medium',h:200},{kind:'tandem',size:'Medium',h:200}],[{kind:'tandem',size:'Large',h:300},{kind:'drawer',size:'Medium',h:200},{kind:'tandem',size:'Small',h:120}]]){const bank=moduleFrom('tandem-bank',{w:750,h:920,d:670,plinth:150,board:18,back:8,front:20,bays:1,shelves:0,loft:0,room:room.id,drawerStack:recipe});project.items.push(bank);populate(bank);const children=project.items.filter(item=>item.parent===bank.id&&['drawer','tandem'].includes(item.kind));test('recipe generates '+recipe.length+' exact drawers',children.length===recipe.length&&children.every((item,index)=>item.h===recipe[index].h&&item.kind===recipe[index].kind));test('recipe stack positions',children.every((item,index)=>index===0||Math.abs(item.y-children[index-1].y-children[index-1].h-4)<.001));const exported=validateProject(clone(project));test('recipe project JSON survives',exported.items.find(item=>item.id===bank.id).drawerStack.length===recipe.length);project.items=project.items.filter(item=>item.id!==bank.id&&item.parent!==bank.id);}
    for(const width of [1828.8,2438.4]){
      const wardrobe={...toolDraft('wardrobe'),w:width,room:room.id,x:2000,z:2000};delete wardrobe.entityType;delete wardrobe.creationTool;project.items.push(wardrobe);const before=cabinetBay(wardrobe,0).w;resizeCompartment(wardrobe,0,before+100);test(width+' wardrobe divider keeps total',Math.abs(cabinetBay(wardrobe,0).w-before-100)<.001&&Math.abs(Array.from({length:wardrobe.bays},(_,index)=>cabinetBay(wardrobe,index).w).reduce((sum,value)=>sum+value,0)+(wardrobe.bays+1)*wardrobe.board-width)<.001);populate(wardrobe);
      const contents=project.items.filter(item=>item.parent===wardrobe.id);test(width+' wardrobe complete contents',contents.filter(item=>item.kind==='rail').length===2&&contents.filter(item=>item.kind==='drawer').length===2&&contents.filter(item=>item.kind==='shelf').length===5);test(width+' wardrobe drawer fits resized bay',Math.abs(contents.find(item=>item.kind==='drawer').w-(cabinetBay(wardrobe,0).w-2*wardrobe.runner))<.001);test(width+' wardrobe no partition conflicts',!fitIssues().some(issue=>contents.some(item=>item.id===issue.id)&&/partition|clear cavity|runner/.test(issue.text)));
      wardrobe.doorAngle=105;const geometry=buildCatalogGeometry(THREE,wardrobe,{box,material});geometry.applyMatrix4(itemMatrix(wardrobe));geometry.updateMatrixWorld(true);const doors=geometry.children.filter(child=>child.userData.shutter),bounds=shutterBoxes(wardrobe);test(width+' unequal shutters match collision centres',doors.every((hinge,index)=>new THREE.Box3().setFromObject(hinge.children[0]).getCenter(new THREE.Vector3()).distanceTo(bounds[index].center)<.001));clean(geometry);
      const saved=validateProject(clone(project)).items.find(item=>item.id===wardrobe.id);test(width+' wardrobe configuration persists',saved.compartments[0].share===wardrobe.compartments[0].share&&saved.doorAngle===105);const copies=copiedItems(wardrobe,contents);copies[0].compartments[0].drawers=9;test('wardrobe copy settings independent',wardrobe.compartments[0].drawers===2);
      project.items=project.items.filter(item=>item.id!==wardrobe.id&&item.parent!==wardrobe.id);
    }
    for(const height of [600,900])for(const count of [2,3]){
      const bank={...toolDraft('tandem-bank'),room:room.id,h:height};delete bank.entityType;delete bank.creationTool;bank.compartments[0].drawers=count;project.items.push(bank);populate(bank);const drawers=project.items.filter(item=>item.parent===bank.id);test(height+' mm bank generates '+count+' tandems',drawers.length===count&&drawers.every(item=>item.kind==='tandem'&&item.y+item.h<=cabinetBay(bank,0).maxY));const geometry=buildCatalogGeometry(THREE,bank,{box,material}),bounds=new THREE.Box3().setFromObject(geometry);test(height+' mm finished countertop elevation',Math.abs(bounds.max.y-height)<.001&&bounds.min.y===0);clean(geometry);test('tandem builder project round trip',validateProject(clone(project)).items.find(item=>item.id===bank.id).countertop===20);project.items=project.items.filter(item=>item.id!==bank.id&&item.parent!==bank.id);
    }
    test('room clear width',Math.abs(project.walls[1].x-project.walls[1].t/2-4150)<.01&&wall.z+wall.t/2===0);
    project.openings.push({id:'check-door',wall:wall.id,offset:500,w:915,h:2100,sill:0,kind:'door'});const solids=wallSolids(wall);
    test('door opening and lintel',!solids.some(part=>1000>part.start&&1000<part.end&&1000>part.bottom&&1000<part.top)&&solids.some(part=>part.bottom===2100));
    const parent=moduleFrom('open',{id:'check-parent',x:1000,z:1500,y:250,angle:90,room:room.id}),drawer=moduleFrom('drawer',{parent:parent.id,x:0,y:121.6,z:-5,room:room.id});project.items.push(parent,drawer);const closed=worldPose(drawer);drawer.opened=true;const opened=worldPose(drawer);
    test('rotated nested placement',Math.abs(closed.x-995)<.01&&Math.abs(closed.y-371.6)<.01&&Math.abs(closed.z-1500)<.01);test('drawer extension follows parent',Math.abs(opened.x-closed.x-drawer.d*.9)<.01&&Math.abs(opened.z-closed.z)<.01);
    const handle=new THREE.Group();handle.position.set(140,310,-255);syncTransform(drawer,handle);
    const translated=localPosition(drawer);test('XYZ gizmo position round trip',Math.abs(translated.x-140)<.1&&drawer.y===310&&Math.abs(translated.z+255)<.1);
    handle.rotation.set(0,radians(225),0);syncTransform(drawer,handle);const rotated=localPosition(drawer);
    test('rotation beyond 180 degrees',Math.abs(drawer.angle+135)<.001);test('open drawer rotation keeps pivot',Math.abs(rotated.x-140)<.1&&Math.abs(rotated.z+255)<.1);
    const expected=parentPoint(drawer,new THREE.Vector3(1750,700,1100));handle.position.copy(expected);syncTransform(drawer,handle);const actual=worldPose(drawer);
    test('nested gizmo world position',Math.abs(actual.x-1750)<.1&&Math.abs(actual.y-700)<.1&&Math.abs(actual.z-1100)<.1);
    handle.position.y=-20;syncTransform(drawer,handle);test('gizmo floor clamp',drawer.y===0);
    const wallLength=wallInfo(wall).length;handle.position.set(200,150,300);handle.rotation.set(0,radians(90),0);syncTransform(wall,handle);
    test('wall XYZ movement',wall.x===200&&wall.y===150&&wall.z===300);
    test('wall rotation preserves length',Math.abs(wallInfo(wall).length-wallLength)<.001&&Math.abs(wall.x2-200)<.001&&Math.abs(wall.z2-(300-wallLength))<.001);
    test('wall opening retained',project.openings[0].wall===wall.id&&project.openings[0].offset===500&&wallSolids(wall).some(part=>part.bottom===2100));
    const copies=copiedItems(parent,[drawer]);test('copy keeps cabinet contents',copies.length===2&&copies[1].parent===copies[0].id&&copies[0].id!==parent.id&&copies[1].id!==drawer.id);
    copies[1].w=100;test('copy dimensions independent',drawer.w!==copies[1].w&&copies[0].name===parent.name+' copy');
    for(const thickness of [12,16,18])for(const orientation of ['side','shelf','back']){const dims=plywoodDimensions(orientation,thickness,900,2400,600);test(`${thickness} mm ${orientation} plywood`,dims[orientation==='side'?'w':orientation==='shelf'?'h':'d']===thickness&&Math.max(dims.w,dims.h,dims.d)>=600);}
    const assembly=moduleFrom('custom-module',{room:room.id}),panel=moduleFrom('ply-16-side',{parent:assembly.id,room:room.id,x:-442});project.items.push(assembly,panel);
    project.openings=[];test('custom plywood module round trip',validateProject(clone(project)).items.some(item=>item.parent===assembly.id&&item.w===16));
    const template={...clone(assembly),key:uid('custom'),parent:null,room:null,parts:[{...clone(panel),room:null}]};project.library.push(template);const placed=moduleFrom(template.key,{room:room.id});project.items.push(placed);populate(placed,true);test('custom library preserves plywood',project.items.some(item=>item.parent===placed.id&&item.w===16&&item.x===-442));
    for(const mode of ['xyz','x','y','z','rotate']){const settings=transformSettings(mode),axes=[settings.showX,settings.showY,settings.showZ];test(mode+' gizmo axes',axes.join(',')===({xyz:'true,true,true',x:'true,false,false',y:'false,true,false',z:'false,false,true',rotate:'false,true,false'})[mode]&&settings.mode===(mode==='rotate'?'rotate':'translate'));}
    for(const mode of ['rotate-x','rotate-z','rotate-all']){const settings=transformSettings(mode);test(mode+' rings',settings.mode==='rotate'&&settings.showX===(mode!=='rotate-z')&&settings.showY===(mode==='rotate-all')&&settings.showZ===(mode!=='rotate-x'));}
    const tilted=moduleFrom('ply-18-side',{room:room.id,x:2000,y:500,z:2000,w:18,h:2400,d:600,tiltZ:90}),tiltedBounds=itemExtents(tilted);project.items.push(tilted);
    test('sideways plywood vertical bounds',Math.abs(tiltedBounds.max.y-509)<.001&&Math.abs(tiltedBounds.min.y-491)<.001);
    test('tilted OBB matches corner centre',itemOBB(tilted).center.distanceTo(tiltedBounds.getCenter(new THREE.Vector3()))<.001);
    const tiltedMesh=buildModule(tilted),renderedBounds=new THREE.Box3().setFromObject(tiltedMesh,true);test('tilted geometry matches fit bounds',renderedBounds.min.distanceTo(tiltedBounds.min)<.001&&renderedBounds.max.distanceTo(tiltedBounds.max)<.001);clean(tiltedMesh);groups.delete(tilted.id);
    for(const axis of ['tiltX','tiltZ'])for(const angle of [90,180,270,360]){const rotatedItem={...tilted,tiltX:0,tiltZ:0,[axis]:angle},gizmo=new THREE.Group();gizmo.position.set(1000,3000,1000);gizmo.quaternion.copy(orientation(rotatedItem));const expectedRotation=gizmo.quaternion.clone();syncTransform(rotatedItem,gizmo);test(`${axis} ${angle} degree gizmo`,Math.abs(expectedRotation.dot(orientation(rotatedItem)))>1-.000001);}
    const freeRotation={...tilted,tiltX:17.123,angle:28.456,tiltZ:39.789};test('free rotation precision',Math.abs(orientation(freeRotation).dot(orientation(rotationValues(orientation(freeRotation)))))>1-1e-12);
    parent.tiltX=35;parent.tiltZ=20;parent.y=1000;drawer.opened=false;drawer.y=120;const nestedBefore=worldPose(drawer);drawer.opened=true;const nestedAfter=worldPose(drawer),extension=new THREE.Vector3(0,0,drawer.d*.9).applyQuaternion(orientation(drawer)).applyQuaternion(orientation(parent));test('tilted nested drawer extension',new THREE.Vector3(nestedAfter.x-nestedBefore.x,nestedAfter.y-nestedBefore.y,nestedAfter.z-nestedBefore.z).distanceTo(extension)<.001);
    const nestedPoint=new THREE.Vector3(1500,2000,1800);test('tilted parent inverse coordinates',parentPoint(drawer,nestedPoint).applyMatrix4(itemMatrix(parent)).distanceTo(nestedPoint)<.001);
    parent.tiltX=0;parent.tiltZ=0;parent.y=0;drawer.opened=false;drawer.angle=0;drawer.tiltX=0;drawer.tiltZ=0;drawer.y=3100;
    test('nested parts exceed room height',fitIssues().some(issue=>issue.id===drawer.id&&issue.text.includes('wall height')));
    wall.y=0;wall.tiltX=0;wall.tiltZ=0;wall.h=2300;tilted.tiltZ=0;tilted.y=0;
    test('shorter wall limits furniture',fitIssues().some(issue=>issue.id===tilted.id&&issue.text.includes('wall height 2300')));
    const preservedEndpoints=[wall.x,wall.z,wall.x2,wall.z2].join(',');setRoomHeight(room,3500);
    test('room height updates every wall',room.h===3500&&project.walls.every(entry=>entry.h===3500));test('height edit preserves wall endpoints',[wall.x,wall.z,wall.x2,wall.z2].join(',')===preservedEndpoints);
    test('raised room resolves nested height',!fitIssues().some(issue=>issue.id===drawer.id&&issue.text.includes('wall height')));
    tilted.tiltZ=90;tilted.y=0;test('tilted part below floor',fitIssues().some(issue=>issue.id===tilted.id&&issue.text.includes('below room floor')));
    tilted.tiltZ=180;tilted.y=2400;test('upside-down part fits at ceiling',!fitIssues().some(issue=>issue.id===tilted.id&&issue.text.includes('wall height')));
    const wallGizmo=new THREE.Group();wallGizmo.position.set(300,500,400);wallGizmo.quaternion.copy(orientation({angle:33,tiltX:45,tiltZ:90}));const wallQuaternion=wallGizmo.quaternion.clone(),beforeLength=wallInfo(wall).length;syncTransform(wall,wallGizmo);
    test('tilted wall preserves length',Math.abs(wallInfo(wall).length-beforeLength)<.001);test('tilted wall preserves full orientation',Math.abs(orientation({...wall,angle:wallInfo(wall).angle}).dot(wallQuaternion))>1-.000001);
    const openingProbe={id:'opening-probe',name:'Test window',kind:'window',wall:wall.id,offset:100,w:800,h:600,sill:500};project.openings.push(openingProbe);const structuralCount=structural.length;renderWall(wall);renderOpening(openingProbe);const wallMesh=groups.get(wall.id),openingMesh=groups.get(openingProbe.id),expectedOpening=new THREE.Vector3(500,500,0).applyMatrix4(wallMatrix(wall));wallMesh.updateMatrixWorld(true);test('opening follows tilted wall',openingMesh.getWorldPosition(new THREE.Vector3()).distanceTo(expectedOpening)<.001);
    content.remove(wallMesh);clean(wallMesh);groups.delete(wall.id);groups.delete(openingProbe.id);structural.length=structuralCount;project.openings=[];
    for(const creationTool of ['room','wall','carcass','drawer-box','tandem-box']){const draft={...toolDraft(creationTool),h:creationTool.includes('box')?250:3200},drawn=drawnDraft(draft,{x:100,z:200},{x:1300,z:1000});test(creationTool+' drawing retains height',drawn.h===draft.h);test(creationTool+' draft classification',kindOf(drawn)===(creationTool==='room'?'room':creationTool==='wall'?'wall':'item'));if(kindOf(drawn)==='item'){test(creationTool+' drawn dimensions',drawn.w===1200&&drawn.d===800&&drawn.x===700&&drawn.z===600);const built=buildModule({...drawn,x:0,y:0,z:0}),bounds=new THREE.Box3().setFromObject(built,true).getSize(new THREE.Vector3());test(creationTool+' exact geometry',Math.abs(bounds.x-1200)<.001&&Math.abs(bounds.y-draft.h)<.001&&Math.abs(bounds.z-800)<.001);clean(built);groups.delete(drawn.id);}}
    const savedBox={...toolDraft('drawer-box'),room:room.id,tiltX:123,tiltZ:234};delete savedBox.entityType;delete savedBox.creationTool;project.items.push(savedBox);const roundTrip=validateProject(clone(project)).items.find(item=>item.id===savedBox.id);test('box and rotations persist',roundTrip.boxOnly&&roundTrip.bottom===12&&roundTrip.tiltX===123&&roundTrip.tiltZ===234);
  }finally{project=original;}
  try{const imported=validateProject(JSON.parse(JSON.stringify(project)));test('project round trip',imported.items.length===project.items.length);}catch{test('project round trip',false);}
  render();const canvas=document.createElement('canvas');canvas.width=32;canvas.height=32;const context=canvas.getContext('2d');context.drawImage(renderer.domElement,0,0,32,32);const pixels=context.getImageData(0,0,32,32).data,colors=new Set();for(let index=0;index<pixels.length;index+=4)colors.add(`${pixels[index]},${pixels[index+1]},${pixels[index+2]}`);test('nonblank WebGL',colors.size>8);
  element('test-status').textContent=`${results.every(result=>result.pass)?'CHECKS PASS':'CHECKS FAILED'} / ${results.filter(result=>result.pass).length}/${results.length} / ${colors.size} pixel colors / `+results.filter(result=>!result.pass).map(result=>result.name).join(', ')+' / MODEL ONLY';
  return results;
}
element('plan').onclick=()=>setView('plan');element('three').onclick=()=>setView('three');document.querySelectorAll('[data-tool]').forEach(button=>button.onclick=()=>setTool(button.dataset.tool));
element('object-select').onchange=event=>{setTool('select');select(event.target.value||null);};
element('focus-selection').onclick=()=>{const group=groups.get(selected);if(!group){frame();return;}const bounds=new THREE.Box3().setFromObject(group),center=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3()),aspect=viewport.clientWidth/viewport.clientHeight;span=Math.max(size.z,size.x/aspect,600)*1.6;planCamera.zoom=1;controls.target.copy(center);if(view==='plan'){controls.target.y=0;camera.position.set(center.x,35000,center.z);}else{const distance=Math.max(size.x/Math.min(aspect,1),size.z,size.y,500)*1.8;camera.position.set(center.x+distance*.65,center.y+distance*.5,center.z+distance);}resize();controls.update();render();};
document.querySelectorAll('[data-transform]').forEach(button=>button.onclick=()=>{
  transformMode=button.dataset.transform;setTool('select');
  document.querySelectorAll('[data-transform]').forEach(control=>control.setAttribute('aria-pressed',String(control.dataset.transform===transformMode)));
  if(view!=='three')setView('three');else{configureTransform();render();}
  if(!project.items.includes(lookup(selected))&&!project.walls.includes(lookup(selected)))notify('Select a module, cabinet component or wall');
});
element('angle-snap').onchange=()=>{const step=Number(element('angle-snap').value);transform.setRotationSnap(step?radians(step):null);};transform.setRotationSnap(radians(15));
for(const mode of ['day','night'])element('light-'+mode).onclick=()=>{remember();project.lighting={...lightingSettings(),mode,roomLights:mode==='night'};changed(mode==='night'?'Night lighting':'Daylight');};
for(const [id,key]of [['sun-azimuth','sunAzimuth'],['sun-elevation','sunElevation'],['light-brightness','brightness'],['light-exposure','exposure'],['room-lights','roomLights'],['presentation','presentation']])element(id).onchange=event=>{remember();project.lighting={...lightingSettings(),[key]:event.target.type==='checkbox'?event.target.checked:Number(event.target.value)};changed('Lighting updated');};
element('snap').onchange=()=>transform.setTranslationSnap(Number(element('snap').value));transform.setTranslationSnap(25);
for(const id of ['cutaway','internals','dimensions','access'])element(id).onchange=()=>{rebuild();refreshReview();};
element('active-room').onchange=()=>{activeRoom=element('active-room').value;select(activeRoom);frame();};element('focus-room').onclick=()=>frame();element('fit-all').onclick=()=>frame(true);
element('category').onchange=renderCatalog;element('search').oninput=renderCatalog;
element('reload-catalog').onclick=async()=>{try{const loaded=await RoomCatalog.load();if(!loaded)throw new Error('Initialize the catalog in Catalog Manager first');catalogData=loaded;catalog=loaded.items;renderCatalog();notify('Catalog reloaded; placed furniture unchanged');}catch(error){notify(error.message);}};
element('room-height-form').onsubmit=event=>{event.preventDefault();const room=lookup(activeRoom);if(!room)return;const height=Number(element('room-height').value);if(project.openings.some(opening=>lookup(opening.wall)?.room===room.id&&opening.sill+opening.h>height)){notify('Room height is below an existing opening; resize the opening first');return;}remember();setRoomHeight(room,height);element('cutaway').checked=false;changed('Room and wall height updated / full walls shown');};
element('ply-form').onsubmit=event=>{event.preventDefault();addPlywood();};element('ply-orientation').onchange=updatePlywoodFields;element('ply-thickness').onchange=updatePlywoodFields;updatePlywoodFields();
element('custom-module').onclick=()=>{element('destination').value='room';addModule('custom-module');element('destination').value='inside';};
element('undo').onclick=()=>undo();element('redo').onclick=()=>undo(true);element('delete').onclick=deleteSelected;element('duplicate').onclick=duplicateSelected;
element('copy').onclick=copySelected;element('paste').onclick=pasteSelected;
element('new-project').onclick=()=>{if(confirm('Replace the current layout? Download Save first to keep a separate project. Undo remains available.')){remember();loadPreset(element('preset').value);}};
element('save').onclick=()=>{download('room-workshop-project.json',JSON.stringify(project,null,2),'application/json');notify('Project download requested');};
element('load').onclick=()=>element('file').click();element('file').onchange=async event=>{const file=event.target.files[0];if(!file)return;try{if(file.size>3000000)throw new Error('Project exceeds 3 MB');const loaded=validateProject(JSON.parse(await file.text()));remember();project=loaded;selected=null;activeRoom=project.rooms[0]?.id||'';changed('Project opened');frame(true);}catch(error){notify('Open failed: '+error.message);}event.target.value='';};
element('csv').onclick=()=>{const rows=[['ID','Name','Kind','Parent','Room','W mm','H mm','D mm','X mm','Base Y mm','Z mm','Rotation Y','Tilt X','Tilt Z','Release'],...project.items.map(item=>[item.id,item.name,item.kind,item.parent||'',lookup(item.room)?.name||'',item.w,item.h,item.d,item.x,item.y,item.z,item.angle,item.tiltX||0,item.tiltZ||0,'MODEL ONLY / NOT FOR CUTTING'])];download('room-workshop-schedule.csv',rows.map(row=>row.map(value=>'"'+String(value).replaceAll('"','""')+'"').join(',')).join('\r\n'),'text/csv');};
element('png').onclick=()=>{render();const link=document.createElement('a');link.download='room-workshop-'+view+'.png';link.href=renderer.domElement.toDataURL();link.click();};element('checks').onclick=runChecks;
for(const id of ['run-length','run-width','run-gap'])element(id).oninput=capacity;
element('place-row').onclick=()=>{const room=lookup(activeRoom),count=capacity(),width=Number(element('run-width').value),gap=Number(element('run-gap').value);if(!room||!count||count>20||width<120){notify('Select a room and a run of 1-20 valid bays');return;}remember();for(let index=0;index<count;index++){const item=moduleFrom('bay',{w:width,x:room.x+width/2+index*(width+gap),z:room.z+315,room:room.id});project.items.push(item);populate(item);}changed('Wardrobe row placed along room north wall');};
document.addEventListener('keydown',event=>{if(['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName)||document.activeElement.isContentEditable)return;const command=event.ctrlKey||event.metaKey,key=event.key.toLowerCase();if(command&&['c','v','d'].includes(key)){event.preventDefault();({c:copySelected,v:pasteSelected,d:duplicateSelected})[key]();}if(event.key==='Escape'){endDrag(true);setTool('select');}if(event.key==='Delete')deleteSelected();if(command&&key==='z'){event.preventDefault();undo(event.shiftKey);}if(command&&key==='y'){event.preventDefault();undo(true);}});
import('https://cdn.jsdelivr.net/npm/lucide@0.468.0/+esm').then(({createIcons,icons:iconSet})=>{icons=()=>createIcons({icons:iconSet});icons();}).catch(()=>{});
try{const saved=localStorage.getItem(storageKey);if(saved){project=validateProject(JSON.parse(saved));activeRoom=project.rooms[0]?.id||'';restoring=true;}}catch{notify('Saved draft could not be restored; starting a new layout');}
if(restoring){changed('Local draft restored');frame(true);}else loadPreset('home');
renderCatalog();element('loading').hidden=true;runChecks();
window.roomWorkshop={runChecks,get project(){return clone(project);}};
installInteriorPanorama({THREE,scene,renderer,getCamera:()=>camera,overlays:[grid,annotations,previews,transform.getHelper()],viewpoint:()=>{
  const room=lookup(activeRoom)||project.rooms[0];if(!room){notify('Create a room before opening its panorama');return null;}
  const height=Math.min(1600,room.h*.75),solids=project.items.filter(item=>!item.parent&&item.room===room.id).map(item=>itemExtents(item).expandByScalar(120));
  const candidates=[[.5,.82],[.25,.78],[.75,.78],[.5,.18],[.18,.5],[.82,.5],[.5,.5]].map(([horizontal,depth])=>new THREE.Vector3(room.x+room.w*horizontal,height,room.z+room.d*depth));const position=candidates.find(point=>!solids.some(bounds=>bounds.containsPoint(point)))||candidates[0];
  return {position:position.toArray(),target:[room.x+room.w*.5,height*.85,room.z+room.d*.4]};
},prepare:()=>{const toggles=['cutaway','dimensions','access','internals'].map(id=>element(id)),values=toggles.map(input=>input.checked);toggles.forEach(input=>input.checked=false);rebuild();if(outline)outline.visible=false;return ()=>{toggles.forEach((input,index)=>input.checked=values[index]);rebuild();};}});
window.addEventListener('error',event=>{element('loading').hidden=false;element('loading').textContent='Drawing error: '+event.message;});
})().catch(error=>{const loading=document.getElementById('loading');loading.hidden=false;loading.textContent='Unable to load Room Workshop: '+error.message;const link=document.createElement('a');link.href='catalog.html';link.textContent=' Open Catalog Manager';loading.append(link);});