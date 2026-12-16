window.catalogDoorStyle = item => !['cabinet','murphy'].includes(item.kind)||item.openFront?'none':item.doorStyle&&item.doorStyle!=='auto'?item.doorStyle:item.tandem||item.h<650&&item.drawers>0?'none':item.glass?'glass':'hinged';
window.catalogShutters = item => Array.from({length:item.bays},(_,index)=>{const bay=RoomCatalog.bayFor(item,index),left=index?bay.x-bay.w/2-item.board/2:-item.w/2,right=index===item.bays-1?item.w/2:bay.x+bay.w/2+item.board/2,width=(right-left)/2;return [{x:left,width,direction:1},{x:right,width,direction:-1}];}).flat();
window.buildCatalogGeometry = function(THREE,item,{box,material,internals=false,hasChildren=false}) {
  const group=new THREE.Group(),{w,h,d}=item,color=item.carcassColor||item.color,board=item.board;
  const piece=(width,height,depth,x,y,z,tint=color,glass=false,rounded=false)=>box(group,width,height,depth,x,y,z,tint,glass,rounded);
  if(item.kind==='assembly'){
    if(!hasChildren)group.add(new THREE.Box3Helper(new THREE.Box3(new THREE.Vector3(-w/2,0,-d/2),new THREE.Vector3(w/2,h,d/2)),'#779788'));
  }else if(item.kind==='cabinet'||item.kind==='murphy'){
    const base=item.plinth,bodyHeight=h-(item.countertop||0),clearHeight=bodyHeight-base;
    piece(w-60,base,d-50,0,base/2,0,'#666e65');
    for(const direction of [-1,1])piece(board,clearHeight,d,direction*(w-board)/2,base+clearHeight/2,0);
    piece(w-2*board,board,d,0,base+board/2,0);
    if(item.openFront||!internals)piece(w-2*board,board,d,0,bodyHeight-board/2,0);
    if(item.countertop)piece(w,item.countertop,d,0,h-item.countertop/2,0,item.shutterColor||item.color);
    piece(w-2*board,clearHeight,item.back,0,base+clearHeight/2,-(d-item.back)/2);
    for(let index=1;index<item.bays;index++){const bay=RoomCatalog.bayFor(item,index);piece(board,clearHeight-2*board,d-item.back,bay.x-bay.w/2-board/2,base+clearHeight/2,item.back/2);}
    const doorStyle=catalogDoorStyle(item),angle=THREE.MathUtils.degToRad(item.doorAngle||0);
    if(doorStyle!=='none'&&!internals)for(const [index,{width,direction,x}]of catalogShutters(item).entries()){
      const hinge=new THREE.Group();hinge.name='Shutter '+(index+1);hinge.userData.shutter=true;hinge.userData.closedAngle=0;hinge.position.set(x,base,(d-item.front)/2);hinge.rotation.y=-direction*angle;group.add(hinge);
      box(hinge,width-4,clearHeight-4,item.front,direction*width/2,clearHeight/2,0,item.shutterColor||item.color,doorStyle==='glass');
      box(hinge,8,Math.min(150,clearHeight*.5),12,direction*(width-25),clearHeight*.45,item.front/2-6,'#7f7061');
    }
  }else if(item.kind==='drawer'&&item.boxOnly){
    const bottom=item.bottom||12;
    for(const direction of [-1,1]){piece(board,h,d,direction*(w-board)/2,h/2,0,item.drawerBodyColor||color);piece(w-2*board,h,board,0,h/2,direction*(d-board)/2,item.drawerBodyColor||color);}
    piece(w-2*board,bottom,d-2*board,0,bottom/2,0,item.drawerBodyColor||color);
  }else if(item.kind==='drawer'||item.kind==='tandem'){
    const side=item.kind==='tandem'?13:16,bodyWidth=w-26,front=18,depth=d-front;
    piece(bodyWidth,12,depth,0,6,-front/2,item.drawerBodyColor||'#d4c3a9');
    for(const direction of [-1,1])piece(side,Math.max(20,h-30),depth,direction*(bodyWidth-side)/2,(h-30)/2,-front/2,item.drawerBodyColor||(item.kind==='tandem'?'#9aa9ae':'#cfbda3'));
    piece(bodyWidth-2*side,Math.max(20,h-30),16,0,(h-30)/2,-d/2+8,item.drawerBodyColor||'#cfbda3');piece(w,h,front,0,h/2,(d-front)/2,item.drawerColor||item.color);
  }else if(item.kind==='bed'){
    piece(w,h-200,d,0,(h-200)/2,0,'#9eac97',false,true);piece(w-70,150,d-70,0,h-125,0,'#eeece3',false,true);
    for(const direction of [-1,1])piece(w*.35,50,Math.min(330,d*.3),direction*w*.23,h-25,-d/2+Math.min(240,d*.3),color,false,true);
  }else if(item.kind==='sofa'){
    piece(w,330,d-60,0,185,0,color,false,true);piece(w,120,d-250,0,410,125,color,false,true);
    const geometry=new THREE.BoxGeometry(w,h-420,140,64,8,6),positions=geometry.attributes.position;
    for(let index=0;index<positions.count;index++){const ratio=positions.getX(index)/(w/2);positions.setZ(index,positions.getZ(index)+170*ratio*ratio);}
    geometry.computeVertexNormals();const back=new THREE.Mesh(geometry,material(color));back.position.set(0,420+(h-420)/2,-d/2+80);group.add(back);
  }else if(item.kind==='table'){
    piece(w,35,d,0,h-17.5,0,color,false,true);for(const horizontal of [-1,1])for(const vertical of [-1,1])piece(55,h-35,55,horizontal*(w/2-90),(h-35)/2,vertical*(d/2-90),'#8f795c');
  }else if(item.kind==='chair'){
    piece(w,60,d,0,450,0,color,false,true);piece(w,h-480,55,0,480+(h-480)/2,-d/2+30,color,false,true);for(const horizontal of [-1,1])for(const vertical of [-1,1])piece(30,420,30,horizontal*(w/2-50),210,vertical*(d/2-50),'#826b55');
  }else if(item.kind==='rail'){
    const mesh=new THREE.Mesh(new THREE.CylinderGeometry(h/2,h/2,w,16),material(color));mesh.rotation.z=Math.PI/2;mesh.scale.z=d/h;mesh.position.y=h/2;group.add(mesh);
  }else piece(w,h,d,0,h/2,0,color,item.glass);
  return group;
};