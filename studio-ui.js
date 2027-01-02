(() => {
  if(location.hash==='#catalog-store')return;
  window.setInteriorToneMapping=(THREE,renderer)=>{
    const chunk=THREE.ShaderChunk.tonemapping_pars_fragment;
    if(!chunk.includes('StudioInteriorToneMapping'))THREE.ShaderChunk.tonemapping_pars_fragment=chunk+`
vec3 StudioInteriorToneMapping(vec3 light) {
  vec3 color = NeutralToneMapping(light);
  float luminance = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color = clamp(mix(vec3(luminance), color, 1.10), 0.0, 1.0);
  return color + 0.18 * color * (1.0-color) * (2.0*color-1.0);
}
#define CustomToneMapping StudioInteriorToneMapping
`;
    renderer.toneMapping=THREE.CustomToneMapping;
  };
  const pages=[['index.html','Overview'],['room-planner.html','Layout planner'],['catalog.html','Furniture catalog'],['cutlist.html','19mm Ply Cutout'],['fullhouse3d.html','Full house'],['master-bedroom.html','Master bedroom'],['bedroom-1.html','Bedroom 1'],['bedroom-2.html','Bedroom 2'],['kitchen-design.html','Kitchen'],['living-dining.html','Living & dining'],['source-review.html','Source review']];
  const filename=location.pathname.split('/').pop()||'index.html',current=pages.find(([path])=>path===filename),panels=new Map();
  if(filename==='index.html')document.body.classList.add('studio-overview');
  if(filename==='source-review.html')document.body.classList.add('studio-source');
  const navigation=document.createElement('nav');navigation.id='studio-nav';navigation.setAttribute('aria-label','Application');
  navigation.innerHTML='<a class="studio-brand" href="index.html">Sarang House</a><span id="studio-current"></span><a class="studio-primary" href="room-planner.html">Planner</a><a class="studio-primary" href="catalog.html">Catalog</a><a class="studio-primary" href="cutlist.html">Cutouts</a><button type="button" class="studio-pages-button" popovertarget="studio-pages" aria-label="All pages" title="All pages"><i data-lucide="menu"></i><span>Pages</span></button>';
  navigation.querySelector('#studio-current').textContent=current?.[1]||'House design';
  const pageMenu=document.createElement('section');pageMenu.id='studio-pages';pageMenu.className='studio-panel studio-page-menu';pageMenu.setAttribute('popover','auto');pageMenu.setAttribute('aria-label','All pages');
  pageMenu.innerHTML='<div class="studio-panel-heading"><h2>Pages</h2><button type="button" popovertarget="studio-pages" popovertargetaction="hide" aria-label="Close Pages" title="Close Pages"><i data-lucide="x"></i></button></div>';
  const pageLinks=document.createElement('nav');pageLinks.setAttribute('aria-label','Pages');
  for(const [path,label]of pages){const link=document.createElement('a');link.href=path;link.textContent=label;if(path===filename)link.setAttribute('aria-current','page');pageLinks.append(link);}
  pageMenu.append(pageLinks);
  const checkButton=document.createElement('button');checkButton.type='button';checkButton.textContent='Check interface';checkButton.id='studio-check-button';const checkOutput=document.createElement('output');checkOutput.id='studio-checks';checkOutput.setAttribute('role','status');pageMenu.append(checkButton,checkOutput);
  if(window.self===window.top){
    const previewButton=document.createElement('button');previewButton.type='button';previewButton.id='studio-phone-button';previewButton.textContent='Phone preview';pageMenu.append(previewButton);
    const preview=document.createElement('dialog');preview.id='studio-phone-preview';preview.setAttribute('aria-label','Phone layout preview');preview.innerHTML='<form method="dialog"><strong>Phone preview / 390 px</strong><button aria-label="Close phone preview" title="Close phone preview"><i data-lucide="x"></i></button></form><iframe id="studio-phone-frame" title="Phone layout preview"></iframe>';document.body.append(preview);
    previewButton.onclick=()=>{pageMenu.hidePopover();const url=new URL(location.href);url.hash='';preview.querySelector('iframe').src=url.href;preview.showModal();};preview.addEventListener('close',()=>{preview.querySelector('iframe').removeAttribute('src');});
  }
  const actions=document.createElement('nav');actions.id='studio-actions';actions.setAttribute('aria-label','Workspace tools');
  window.installInteriorPanorama=({THREE,renderer,scene,getCamera,viewpoint,prepare,overlays=[]})=>{
    const button=document.createElement('button');button.type='button';button.title='Eye-level room panorama';button.innerHTML='<i data-lucide="view"></i><span>Panorama</span>';actions.append(button);
    const dialog=document.createElement('dialog');dialog.className='studio-panorama';dialog.setAttribute('aria-label','Room panorama');dialog.innerHTML='<canvas tabindex="0" aria-label="Room panorama: drag or use arrow keys to look around"></canvas><div class="studio-pano-tools"><strong>Room panorama</strong><button type="button" aria-label="Turn left" title="Turn left"><i data-lucide="rotate-ccw"></i></button><button type="button" aria-label="Turn right" title="Turn right"><i data-lucide="rotate-cw"></i></button><button type="button" aria-label="Close panorama" title="Close panorama"><i data-lucide="x"></i></button></div>';document.body.append(dialog);icons();
    const canvas=dialog.querySelector('canvas'),context=canvas.getContext('2d'),eye=new THREE.PerspectiveCamera(78,1,8,100000),direction=new THREE.Vector3();let yaw=0,pitch=0,drag=null,restore=null,presentationOverlays=[];
    function draw(){if(!dialog.open)return;const width=Math.max(1,canvas.clientWidth),height=Math.max(1,canvas.clientHeight),ratio=Math.min(2,devicePixelRatio);if(canvas.width!==Math.round(width*ratio))canvas.width=Math.round(width*ratio);if(canvas.height!==Math.round(height*ratio))canvas.height=Math.round(height*ratio);
      eye.aspect=width/height;eye.updateProjectionMatrix();eye.rotation.set(pitch,yaw,0,'YXZ');const hidden=presentationOverlays.filter(node=>node?.visible);hidden.forEach(node=>node.visible=false);
      try{renderer.render(scene,eye);context.drawImage(renderer.domElement,0,0,canvas.width,canvas.height);}finally{hidden.forEach(node=>node.visible=true);renderer.render(scene,getCamera());}
    }
    const turn=(horizontal,vertical=0)=>{yaw+=horizontal;pitch=THREE.MathUtils.clamp(pitch+vertical,-1.48,1.48);draw();};
    const [left,right,close]=dialog.querySelectorAll('button');left.onclick=()=>turn(Math.PI/6);right.onclick=()=>turn(-Math.PI/6);close.onclick=()=>dialog.close();
    canvas.onpointerdown=event=>{if(drag||event.button!==0)return;drag={id:event.pointerId,x:event.clientX,y:event.clientY};canvas.setPointerCapture(event.pointerId);};
    canvas.onpointermove=event=>{if(drag?.id!==event.pointerId)return;turn((event.clientX-drag.x)*.005,(event.clientY-drag.y)*.005);drag.x=event.clientX;drag.y=event.clientY;};canvas.onlostpointercapture=()=>{drag=null;};
    dialog.onkeydown=event=>{event.stopPropagation();const angles={ArrowLeft:[.15,0],ArrowRight:[-.15,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]};if(angles[event.key]){event.preventDefault();turn(...angles[event.key]);}else if(event.key==='Escape'){event.preventDefault();dialog.close();}};
    const observer=new ResizeObserver(draw);button.onclick=()=>{const pose=viewpoint();if(!pose)return;restore=prepare?.();presentationOverlays=[...overlays];scene.traverse(node=>{if(node.isSprite)presentationOverlays.push(node);});eye.position.fromArray(pose.position);direction.fromArray(pose.target).sub(eye.position).normalize();yaw=Math.atan2(-direction.x,-direction.z);pitch=Math.asin(direction.y);dialog.showModal();canvas.focus();observer.observe(canvas);draw();};dialog.onclose=()=>{observer.disconnect();drag=null;presentationOverlays=[];restore?.();restore=null;button.focus({preventScroll:true});};
  };
  window.installRoomRenders=(renders,heading='Real colored room views',buttonLabel)=>{
    if(!Array.isArray(renders)||!renders.length)return null;
    const button=document.createElement('button');button.type='button';button.className='studio-renders-btn';button.title='Preview realistic colored architectural renders';button.innerHTML=`<i data-lucide="images"></i><span>${buttonLabel||`Real Views (${renders.length})`}</span>`;actions.append(button);
    const dialog=document.createElement('dialog');dialog.className='studio-gallery-modal';dialog.setAttribute('aria-label',heading);
    dialog.innerHTML=`<div class="studio-gal-head"><div class="studio-gal-title"><strong>${heading}</strong><span class="studio-gal-count">1 / ${renders.length}</span></div><div class="studio-gal-nav"><button type="button" data-act="prev" aria-label="Previous render" title="Previous (Left Arrow)"><i data-lucide="chevron-left"></i><span>Prev</span></button><button type="button" data-act="next" aria-label="Next render" title="Next (Right Arrow)"><span>Next</span><i data-lucide="chevron-right"></i></button><a class="studio-gal-ext" href="${renders[0].src}" target="_blank" rel="noopener" title="Open full resolution image"><i data-lucide="external-link"></i><span>Full size</span></a><button type="button" data-act="close" aria-label="Close render preview" title="Close (Esc)"><i data-lucide="x"></i></button></div></div><figure class="studio-gal-stage"><img src="" alt=""><figcaption><strong class="studio-gal-cap-title"></strong><span class="studio-gal-cap-desc"></span></figcaption></figure><div class="studio-gal-thumbs" role="list"></div>`;
    document.body.append(dialog);icons();
    const img=dialog.querySelector('.studio-gal-stage img'),capTitle=dialog.querySelector('.studio-gal-cap-title'),capDesc=dialog.querySelector('.studio-gal-cap-desc'),countEl=dialog.querySelector('.studio-gal-count'),extLink=dialog.querySelector('.studio-gal-ext'),thumbs=dialog.querySelector('.studio-gal-thumbs');
    let index=0;
    const thumbButtons=renders.map((item,i)=>{
      const tb=document.createElement('button');tb.type='button';tb.className='studio-gal-thumb';tb.setAttribute('role','listitem');
      tb.innerHTML=`<img src="${item.src}" alt="" loading="lazy"><span>${item.short||item.title}</span>`;
      tb.onclick=()=>select(i);thumbs.append(tb);return tb;
    });
    function select(next){
      index=(next+renders.length)%renders.length;const item=renders[index];
      img.src=item.src;img.alt=item.alt||item.title;capTitle.textContent=item.title;capDesc.textContent=item.caption||'';
      countEl.textContent=`${index+1} / ${renders.length}`;extLink.href=item.src;
      thumbButtons.forEach((tb,i)=>{tb.setAttribute('aria-current',i===index?'true':'false');if(i===index)tb.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'});});
    }
    const openAt=(i=0)=>{select(i);dialog.showModal();};
    button.onclick=()=>openAt(0);
    dialog.querySelector('[data-act="prev"]').onclick=()=>select(index-1);
    dialog.querySelector('[data-act="next"]').onclick=()=>select(index+1);
    dialog.querySelector('[data-act="close"]').onclick=()=>dialog.close();
    dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
    dialog.onkeydown=e=>{if(e.key==='ArrowLeft'){e.preventDefault();select(index-1);}else if(e.key==='ArrowRight'){e.preventDefault();select(index+1);}};
    const mount=document.getElementById('real-renders-grid');
    if(mount){
      mount.classList.add('studio-room-gallery');
      mount.innerHTML='';
      renders.forEach((item,i)=>{
        const fig=document.createElement('figure');fig.className='studio-render-card';
        const link=document.createElement('a');link.href=item.src;link.innerHTML=`<img src="${item.src}" alt="${item.alt||item.title}" loading="lazy">`;
        link.onclick=e=>{e.preventDefault();openAt(i);};
        const cap=document.createElement('figcaption');cap.innerHTML=`<strong>${item.title}</strong><span>${item.caption||''}</span>`;
        fig.append(link,cap);mount.append(fig);
      });
    }
    const trigger=document.getElementById('open-render-gallery');
    if(trigger)trigger.onclick=()=>openAt(0);
    return {openAt};
  };
  const skip=document.createElement('a');skip.className='studio-skip';skip.href='#studio-workspace';skip.textContent='Skip to workspace';
  document.body.prepend(skip,navigation,actions);document.body.append(pageMenu);document.body.classList.add('studio-app');
  function icons(){import('https://cdn.jsdelivr.net/npm/lucide@0.468.0/+esm').then(({createIcons,icons})=>createIcons({icons})).catch(()=>{});}
  function panel(key,label,icon){
    if(panels.has(key))return panels.get(key);
    const region=document.createElement('section');region.id='studio-'+key;region.className='studio-panel';region.setAttribute('popover','auto');region.setAttribute('aria-labelledby',region.id+'-title');
    const heading=document.createElement('div');heading.className='studio-panel-heading';const title=document.createElement('h2');title.id=region.id+'-title';title.textContent=label;
    const close=document.createElement('button');close.type='button';close.setAttribute('popovertarget',region.id);close.setAttribute('popovertargetaction','hide');close.title='Close '+label;close.setAttribute('aria-label','Close '+label);close.innerHTML='<i data-lucide="x"></i>';heading.append(title,close);region.append(heading);document.body.append(region);
    const button=document.createElement('button');button.type='button';button.setAttribute('popovertarget',region.id);button.setAttribute('aria-controls',region.id);button.setAttribute('aria-expanded','false');button.innerHTML='<i data-lucide="'+icon+'"></i><span></span>';button.querySelector('span').textContent=label;button.title=label;actions.append(button);
    region.addEventListener('toggle',event=>button.setAttribute('aria-expanded',String(event.newState==='open')));panels.set(key,region);return region;
  }
  function show(key){const region=panels.get(key);if(!region)return;region.showPopover();region.scrollTop=0;}
  function move(nodes,target){for(const node of nodes)if(node)target.append(node);}
  function group(node,label){const details=document.createElement('details');details.className='studio-group';const summary=document.createElement('summary');summary.textContent=label;node.before(details);details.append(summary,node);return details;}
  function prepareStudy(){
    const viewport=document.getElementById('viewport'),stage=viewport?.parentElement;
    if(!stage||filename==='room-planner.html'||document.body.dataset.studioReady)return;
    document.body.dataset.studioReady='study';document.body.classList.add('studio-study');stage.parentElement.classList.add('studio-stage-layout');stage.id=stage.id||'studio-workspace';stage.tabIndex=-1;
    const view=panel('view','View','orbit');move([...stage.children].filter(node=>node.classList.contains('toolbar')),view);
    const aside=stage.parentElement.querySelector(':scope > aside');
    if(aside){const controls=panel('room','Room','sliders-horizontal'),states=aside.querySelector('#aside-controls')||[...aside.querySelectorAll('section')].find(section=>section.querySelector('input,select'));if(states)aside.prepend(states);controls.append(aside);for(const section of aside.querySelectorAll(':scope > section'))if(section!==states&&!section.querySelector('input,select,button'))group(section,section.querySelector('h2,h3')?.textContent||'Model details');}
    const inspector=panel('inspect','Inspect & edit','mouse-pointer-2'),loading=document.createElement('p');loading.className='studio-editor-loading';loading.textContent='Loading model editor...';inspector.append(loading);
    const roomCutMap={'living-dining.html':'living','kitchen-design.html':'kitchen','master-bedroom.html':'master','bedroom-1.html':'bedroom1','bedroom-2.html':'bedroom2','fullhouse3d.html':'all'};
    if(roomCutMap[filename]){
      const cutRoom=roomCutMap[filename],cutPanel=panel('cutouts','Ply Cutouts','scissors');
      const cutBody=document.createElement('div');cutBody.className='studio-cutout-body';cutBody.innerHTML='<p style="font:11px Verdana,sans-serif;color:#556b60">Open panel to calculate Green Gold BWP 19mm ply cutouts &amp; 1mm edge banding...</p>';
      cutPanel.append(cutBody);
      let loadedCut=false;
      cutPanel.addEventListener('toggle',async e=>{
        if(e.newState!=='open'||loadedCut)return;
        loadedCut=true;
        if(!window.CutoutEngine){
          await new Promise((res,rej)=>{const s=document.createElement('script');s.src='cutlist-data.js';s.onload=res;s.onerror=rej;document.head.append(s);});
        }
        const plan=window.CutoutEngine.computeProjectCutPlan({boardThick:19,ebThick:1,sheetMode:'mixed',scope:cutRoom==='all'?'laminate-pooled':'room-laminate',room:cutRoom});
        const pBB=plan.packs['19mm BB'],p19=plan.packs['19mm'],pH=plan.packs['HDHMR'],p12=plan.packs['12mm'],p8=plan.packs['8mm'];
        cutBody.innerHTML=`
          <div style="background:#f3f8f4;border:1px solid #c4d5c8;border-radius:4px;padding:9px 11px;margin-bottom:10px;font:11px/1.6 Verdana,sans-serif">
            <strong>Block Board, BWP Ply, HDHMR (&gt;8ft) &amp; Merino 56156 TD (${cutRoom==='all'?'Full Apartment':plan.ROOM_META[cutRoom].name}):</strong><br>
            ${pBB.totalSheets?`&bull; <b>19mm Block Board (&le;8ft Doors/Drawers):</b> ${pBB.totalSheets} sheets (${pBB.sheetCount8}x 8x4${pBB.sheetCount10?` + ${pBB.sheetCount10}x 10x4`:''})<br>`:''}
            &bull; <b>19mm BWP Carcass (56156 TD Inner):</b> ${p19.totalSheets} sheets (${p19.sheetCount8}x 8x4${p19.sheetCount10?` + ${p19.sheetCount10}x 10x4`:''}, ${p19.wastePct.toFixed(1)}% waste)<br>
            ${pH.totalSheets?`&bull; <b>HDHMR (&gt;8ft Doors &amp; CNC):</b> ${pH.totalSheets} sheets (${pH.sheetCount8}x 8x4${pH.sheetCount10?` + ${pH.sheetCount10}x 10x4`:''})<br>`:''}
            &bull; <b>12mm Drw Bottom:</b> ${p12.totalSheets} sheets &bull; <b>8mm Back:</b> ${p8.totalSheets} sheets<br>
            &bull; <b>1mm PVC Edge Banding:</b> ${plan.totalEbMetres} m (${plan.totalPieces} labeled pieces)<br>
            <a href="cutlist.html?room=${cutRoom}" style="display:inline-block;margin-top:6px;padding:5px 10px;background:#1f4336;color:#fff;text-decoration:none;border-radius:3px;font-weight:bold">Open Laminate-Colored Sheet Maps &amp; CSV &rarr;</a>
          </div>
          <div style="max-height:48vh;overflow:auto;border:1px solid #d8e1da;border-radius:4px">
            <table style="width:100%;border-collapse:collapse;font:10.5px/1.45 Verdana,sans-serif">
              <thead><tr style="background:#edf3ee;position:sticky;top:0"><th style="padding:5px;text-align:left">Label / Element &amp; Laminate</th><th style="padding:5px">Qty</th><th style="padding:5px">Core</th><th style="padding:5px">Cutout (mm)</th></tr></thead>
              <tbody>${plan.catalog.map(i=>`<tr style="border-bottom:1px solid #e9eeea"><td style="padding:5px"><code style="font:bold 10px monospace;color:#1b4335">${i.label}</code><br>${i.name}<br><small style="color:#6c482c"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${i.lamHex};border:1px solid #0003;margin-right:4px"></span>${i.lamShort} &bull; ${i.ebCode}</small></td><td style="padding:5px;text-align:center"><b>${i.qty}</b></td><td style="padding:5px">${i.thick}</td><td style="padding:5px;white-space:nowrap"><b>${i.cutL}&times;${i.cutW}</b></td></tr>`).join('')}</tbody>
            </table>
          </div>`;
      });
    }
    const docs=document.getElementById('factory');if(docs){const link=document.createElement('a');link.href='#factory';link.textContent='Component register';link.className='studio-register';actions.append(link);}
  }
  function prepareEditor(){
    const editor=document.querySelector('.model-editor');if(!editor||editor.dataset.studioReady)return;
    editor.dataset.studioReady='true';editor.open=true;const inspector=panels.get('inspect');if(!inspector)return;inspector.querySelector('.studio-editor-loading')?.remove();inspector.append(editor);
    const form=editor.querySelector('#edit-form'),transforms=editor.querySelector('[aria-label="Edit transforms"]'),plywood=editor.querySelector('#edit-ply-form');
    if(form&&transforms)transforms.before(form);
    if(transforms)group(transforms,'Move, rotate & project actions');if(plywood)group(plywood,'Add plywood or carcass');
  }
  function preparePlanner(){
    if(filename!=='room-planner.html'||document.body.dataset.studioReady)return;
    const drawing=document.querySelector('.drawing'),library=document.querySelector('aside.library'),properties=document.querySelector('aside.properties');if(!drawing||!library||!properties)return;
    document.body.dataset.studioReady='planner';document.body.classList.add('studio-planner');drawing.id='studio-workspace';drawing.tabIndex=-1;
    const project=panel('project','Project','folder-open'),build=panel('build','Build','square-dashed'),furniture=panel('furniture','Furniture','armchair'),inspect=panel('inspect','Inspect','mouse-pointer-2'),view=panel('view','View & light','sun');
    const sections=[...library.children],toolbars=[...drawing.querySelectorAll(':scope > .tools')];
    move([document.querySelector('body > header nav'),sections[0],document.querySelector('.catalog-nav')],project);
    move([sections[3],sections[2]],furniture);if(sections[2])group(sections[2],'Plywood & custom modules');move([properties],inspect);const propertySections=[...properties.children];if(sections[1])propertySections[0].after(sections[1]);for(const section of propertySections.slice(1))group(section,section.querySelector('h2')?.textContent||'More options');if(sections[4]){inspect.append(sections[4]);group(sections[4],'Placed objects');}
    for(const toolbar of toolbars){for(const button of [...toolbar.querySelectorAll('[data-tool]')])build.append(button);for(const node of [...toolbar.children])if(node.querySelector('button,select')||node.matches('button'))view.append(node);toolbar.remove();}
    move([...drawing.querySelectorAll(':scope > .display')],view);
    const review=drawing.querySelector('.review');if(review){const checks=panel('review','Review','list-checks');checks.append(review);}
    const quick=document.createElement('div');quick.className='studio-quick';for(const id of ['undo','redo','plan','three','focus-room','fit-all']){const button=document.getElementById(id);if(button)quick.append(button);}drawing.prepend(quick);
    library.remove();
    build.addEventListener('click',event=>{if(event.target.closest('[data-tool]'))queueMicrotask(()=>show('inspect'));});
    furniture.addEventListener('click',event=>{if(event.target.closest('#catalog button,#custom-module'))queueMicrotask(()=>show('inspect'));});
  }
  function prepareCatalog(){
    if(filename!=='catalog.html'||document.body.dataset.studioReady)return;
    const editor=document.querySelector('.editor'),list=document.querySelector('main > aside'),preview=document.querySelector('.preview');if(!editor||!list)return;
    document.body.dataset.studioReady='catalog';document.body.classList.add('studio-catalog');editor.id='studio-workspace';editor.tabIndex=-1;
    const project=panel('project','Catalog files','folder-open'),items=panel('items','Browse items','list'),details=panel('preview','Preview','scan');move([document.querySelector('body > header nav')],project);items.append(list);move([preview],details);const record=preview?.querySelector('#record');if(record){preview.querySelector('h3')?.remove();group(record,'JSON record');}
    items.addEventListener('click',event=>{if(event.target.closest('#items button,#new')){items.hidePopover();editor.scrollIntoView({block:'start'});editor.focus({preventScroll:true});}});
  }
  function integrate(){prepareStudy();preparePlanner();prepareCatalog();prepareEditor();const workspace=document.querySelector('#studio-workspace')||document.querySelector('main');if(workspace){workspace.id=workspace.id||'studio-workspace';workspace.tabIndex=-1;skip.href='#'+workspace.id;}icons();}
  let scheduled=false;
  const observer=new MutationObserver(records=>{if(!records.some(record=>[...record.addedNodes].some(node=>node.nodeType===1&&(node.matches('.model-editor,.workbench')||node.querySelector('.model-editor,.workbench')))))return;if(!scheduled){scheduled=true;queueMicrotask(()=>{scheduled=false;integrate();});}});
  observer.observe(document.body,{childList:true,subtree:true});integrate();
  document.addEventListener('studio:selection',()=>show('inspect'));
  document.addEventListener('click',event=>{const link=event.target.closest('a[href^="#"]'),inside=event.composedPath().some(node=>node instanceof Element&&node.matches('.studio-panel,[popovertarget]'));if(link&&!link.classList.contains('studio-skip')||!inside)for(const region of [pageMenu,...panels.values()])if(region.matches(':popover-open'))region.hidePopover();});
  document.addEventListener('keydown',event=>{if(event.key!=='Escape')return;const opened=[pageMenu,...panels.values()].find(region=>region.matches(':popover-open'));if(!opened)return;event.preventDefault();event.stopPropagation();opened.hidePopover();document.querySelector(`#studio-nav [popovertarget="${opened.id}"],#studio-actions [popovertarget="${opened.id}"]`)?.focus({preventScroll:true});},true);
  checkButton.onclick=()=>{
    const results=[],test=(name,pass)=>results.push({name,pass:Boolean(pass)});
    test('current page marked',pageLinks.querySelectorAll('[aria-current=page]').length===1);test('all pages linked',pageLinks.querySelectorAll('a').length===pages.length);test('keyboard workspace target',Boolean(document.getElementById(skip.hash.slice(1))));
    for(const button of actions.querySelectorAll('[popovertarget]'))test(button.textContent+' panel',Boolean(document.getElementById(button.getAttribute('popovertarget'))));
    const editor=document.querySelector('.model-editor');if(editor){test('editor form retained',Boolean(editor.querySelector('#edit-form')));test('editor selection retained',Boolean(editor.querySelector('#edit-object')));test('editor add-parts retained',Boolean(editor.querySelector('#edit-ply-form')));}
    if(document.body.dataset.studioReady==='study')test('model editor loaded',Boolean(editor?.dataset.studioReady));
    if(filename==='room-planner.html')for(const id of ['properties','room-height-form','catalog','active-room','plan','three','save','checks'])test(id+' retained',Boolean(document.getElementById(id)));
    test('no horizontal overflow',document.documentElement.scrollWidth<=document.documentElement.clientWidth+1);
    checkOutput.textContent=results.filter(result=>result.pass).length+'/'+results.length+' interface checks passed'+(results.some(result=>!result.pass)?': '+results.filter(result=>!result.pass).map(result=>result.name).join(', '):'');
    return results;
  };
  // Shared 3D Material Color-Code & Brand Badge Builder (used across all 3D room views)
  window.makeBrandLabel = function(THREE, parent, hex, codeLine, brandLine, pos, size = 110) {
    const cv = document.createElement('canvas');
    cv.width = 1024; cv.height = 176;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#fcfcfaf2';
    ctx.strokeStyle = '#1f4336d0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(14, 10, 996, 156, 22);
    else ctx.rect(14, 10, 996, 156);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = hex || '#8e6548';
    ctx.fillRect(36, 32, 112, 112);
    ctx.strokeStyle = '#22262466'; ctx.lineWidth = 3;
    ctx.strokeRect(36, 32, 112, 112);
    ctx.fillStyle = '#17382b';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 40px Verdana, sans-serif';
    ctx.fillText(codeLine, 170, 62, 816);
    ctx.fillStyle = '#4c5f55';
    ctx.font = '31px Verdana, sans-serif';
    ctx.fillText(brandLine, 170, 116, 816);
    const tx = new THREE.CanvasTexture(cv);
    tx.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, depthTest: false, transparent: true, toneMapped: false }));
    sp.position.set(...pos);
    sp.scale.set(size * 6.8, size * 1.17, 1);
    sp.renderOrder = 12;
    parent.add(sp);
    return sp;
  };
})();