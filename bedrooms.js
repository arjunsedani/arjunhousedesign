(async function () {
  const roomNumber = Number(document.body.dataset.room);
  const configurations = {
    1: {
      name: 'Bedroom 1', width: 3630, length: 3560, entryWidth: 3790,
      outline: [[0, 0], [3630, 0], [3630, 3560], [-160, 3560], [-160, 2625], [0, 2625]],
      window: {side: 'east', start: 875, width: 1675, sill: 910, height: 1200},
      entrance: {hinge: [-160, 3560], width: 935, closed: -Math.PI / 2, open: 0},
      wardrobe: {position: [0, 920], rotation: Math.PI / 2, width: 880, bays: 1},
      bed: {x: 520, z: 2360, rotation: Math.PI / 2, width: 1300, mattress: 1220, length: 1950, mattressLength: 1880},
      seat: {position: [3630, 875], rotation: -Math.PI / 2, width: 1675},
      dresser: {position: [3630, 2550], rotation: -Math.PI / 2, width: 1000},
      study: {position: [3630, 0], rotation: -Math.PI / 2, width: 875},
      overview: [1900, 6600, 8600], entryCamera: [350, 1650, 3250], entryTarget: [2350, 1250, 1100],
      wardrobeCamera: [2250, 1550, 1100], bedCamera: [1750, 1450, 3450], seatCamera: [900, 1400, 1850],
      palette: {front: '#6e93b3', panel: '#dfa1ab', fabric: '#f0cad2', accent: '#dfa1ab'},
      roomNote: '3630 x 3560 nominal room (carpenter east window run 3550 = 875 NE Study + 1675 Slim-Buffer Bay + 1000 SE Dresser; 2810 slab with 120 curvy perimeter false ceiling -> 2690 soffit). Kids Vastu design aligned to 4-view render in Merino Celestial Blue (21082 #6e93b3), Flamingo Pink (22134 #dfa1ab), Natural Oak & Chalk Cream.',
      openingNote: 'East wall: NE 875 Flamingo Pink/Oak study + 1675 slim-buffer bay window (45mm Chalk + 30mm Oak curved arch = 1525 inner seat, 3 Flamingo Pink loft doors) + expanded SE 1000 Dresser (3 Flamingo Pink drawers w/ Blue stars, symmetric Blue|Pink|Blue 636W door opening from right, 2 Celestial Blue fluted loft doors). West wall: 880 W1 + 1500 Murphy + 160 Chalk-Fluted dummy.',
      clearances: [['Bed foot to window seat', 640], ['Wardrobe to entry recess', 165], ['West run (880 + 1500)', 2380]],
      intent: 'Expanded SE Corner & Blue-Pink-Blue Right-Opening Dresser Door: Reduced bay curved arch side buffer from 135mm to 75mm (1675W outer / 1525W inner bench) so SE Dresser-cum-Wardrobe expands from 875mm to 1000mm (Z 2550..3550). The 636W operable mirror/wardrobe door uses symmetric Blue|Pink|Blue fluted panels hinged left (Bay edge) with a right-edge brass pull opening smoothly from the right, clearing the 340D Pink Bookshelf.'
    },
    2: {
      name: 'Bedroom 2', width: 3300, length: 3560, entryWidth: 5185,
      outline: [[0, 0], [3300, 0], [3300, 2625], [5185, 2625], [5185, 3560], [0, 3560]],
      window: {side: 'north', start: 750, width: 1850, sill: 750, height: 1500},
      entrance: {hinge: [5185, 3560], width: 935, closed: -Math.PI / 2, open: -Math.PI},
      wardrobe: {position: [2300, 3560], rotation: Math.PI, width: 2220, bays: 3},
      bed: {x: 100, z: 2060, rotation: Math.PI / 2, width: 1630, mattress: 1524, length: 2100, mattressLength: 2030},
      seat: {position: [750, 0], rotation: 0, width: 1850},
      dresser: {position: [3300, 300], rotation: -Math.PI / 2, width: 650},
      overview: [6400, 6900, -6600], entryCamera: [4750, 1650, 3100], entryTarget: [1400, 1300, 2050],
      wardrobeCamera: [700, 1500, 1350], bedCamera: [1200, 1500, 700], seatCamera: [1600, 1450, 2850],
      palette: {front: '#d8cab8', panel: '#cbbba6', fabric: '#ebe3d6', accent: '#b39b7e'},
      roomNote: '3300 x 3560 main room, plus a 1885 x 935 entrance return (Parent Room GBR: 2810 slab with 120 dummy false ceiling -> 2690 soffit). Finished in Warm Parent-Room Beige Merino (#d8cab8) across both the 2300 fitted wardrobe & rounded storage bed. The toilet occupies the excluded upper-right area.',
      openingNote: 'Carpenter measurement: Wardrobe fitted run = 2300 W (2220 3-bay carcass + 80 wall scribe) in Warm Parent Beige Merino (#d8cab8), 2690 H under 120 false ceiling drop (2810 slab). North window 1850 W; east entry 935; toilet doorway 750.',
      clearances: [['Bed side to wardrobe', 890], ['Bed to window wall', 430], ['Wardrobe run incl. scribe', 2300]],
      intent: 'Parent Room (GBR, Warm Beige Merino): no mirror cabinet or window seat. 2300-wide fitted wardrobe (2220 three-bay carcass + 80 west wall scribe + R200 curved bullnose entry end) in Warm Beige Merino sits under a 120 false ceiling drop (2690 finished soffit inside 2810 slab), retaining the concealed entrance-side used-clothes pocket, paired with a matching Beige Merino arched storage bed on the west wall.'
    }
  };
  const config = configurations[roomNumber];
  const roomRenders = roomNumber === 1 ? [
    {src: 'renders/bedroom-1/view1-west-murphy-open.jpg', short: 'West (Bed Down)', title: 'View 1 — West Wall: W1 Wardrobe & Murphy Bed (Open)', caption: '880W W1 Wardrobe (Celestial Blue fluted loft, Dual-Tone Outer-Blue / Center-Pink tall doors, Blue + Pink external drawers), 1500W Murphy alcove (4 Flamingo Pink fluted lofts, Blue backing, ribbed Princess headboard) & 160W Chalk Cream fluted entrance dummy pillar.'},
    {src: 'renders/bedroom-1/view2-west-murphy-foldup.jpg', short: 'West (Bed Up)', title: 'View 2 — West Wall: Murphy Bed Folded-Up Fascia Concept', caption: 'Shows the folded-up Concentric Circle Princess front fascia & clear floor opening; pair with View 1 colors (4 Flamingo Pink Murphy lofts, Dual-Tone Blue/Pink W1 doors, bottom Pink drawer).'},
    {src: 'renders/bedroom-1/view3-east-bay-study-dresser.jpg', short: 'East Elevation', title: 'View 3 — East Wall: NE Study, Slim-Buffer Bay & SE 1000W Dresser', caption: '875W NE Study (curved Oak gable, backlit floating Oak shelf, zero upper cabinets) + 1675W Slim-Buffer Bay Window (45mm Chalk + 30mm Oak arch, backlit right cubbies, 2 Chalk drawers, 3 Pink lofts in 3D) + 1000W SE Dresser (2 Blue lofts, Blue|Pink|Blue 636W door opening from right, 3 Pink drawers w/ Blue stars).'},
    {src: 'renders/bedroom-1/view4-north-activity-wall.jpg', short: 'North Activity', title: 'View 4 — North Kids Activity Wall & Transitional Corners', caption: 'Mountain/cloud kids mural with open floor below: Celestial Blue Magnetic Whiteboard, Flamingo Pink Arch Matte Black Chalkboard & 4-Quadrant Pastel LEGO Panel, framed by W1 Left and NE Study + Bay Right.'},
    {src: 'renders/bedroom-1/view5-se-showcase-overview.jpg', short: 'SE Bookshelf', title: 'View 5 — SE Corner Overview & Flamingo Pink Arch Showcase Bookshelf', caption: 'Shows the 420W x 340D x 2690H Flamingo Pink Arch & Clear Glass Showcase Bookshelf on the South wall right beside the SE 1000W Blue|Pink|Blue Dresser, Slim Bay Window, switchboard wall & entrance door under the 120mm curvy LED false ceiling.'}
  ] : roomNumber === 2 ? [
    {src: 'renders/bedroom-2/view1-entry-overview.jpg', short: 'Entry Overview', title: 'View 1 — East Entry Corridor to Parent Room Overview', caption: '2,300 W Warm Parent Beige Merino (#d8cab8) 6-door full-height Wardrobe with 200 mm R200 curved bullnose entrance return under 120 mm cove ceiling, facing matching Warm Beige arched headboard & storage bed, floating bedside lamp & clear North window.'},
    {src: 'renders/bedroom-2/view2-wardrobe-curved-elevation.jpg', short: 'Wardrobe & Curve', title: 'View 2 — South Wall 2,300 W Beige Wardrobe & Concealed Side Pocket', caption: '6 continuous full-height Warm Beige Merino doors up to 2,690 mm soffit (no separate loft), slim brass vertical pulls, 200 mm R200 curved bullnose corner wrapping into concealed entry used-clothes pocket, across 890 mm bed aisle.'},
    {src: 'renders/bedroom-2/view3-bed-north-window.jpg', short: 'Bed & Window', title: 'View 3 — West Backlit Beige Arch Headboard & Clear North Window', caption: '1,830 x 2,400 Warm Beige Merino rounded backlit arch headboard with 6 channel oatmeal cushions, matching Beige storage bed, floating bedside + lamp, and 1,850 W clear North daylight window with zero bay seat or dresser.'}
  ] : [];
  const app = document.getElementById('app');
  if (!config) { app.textContent = 'Unknown room configuration.'; return; }
  const spec = {
    height: 2810,
    soffit: 2690,
    ceilingDrop: 120,
    board: 18,
    depth: 610,
    plinth: 101.6,
    loftClear: roomNumber === 1 ? 562 : 304.8,
    drawerFront: roomNumber === 1 ? 220 : 203.2,
    runner: 508,
    bedWidth: config.bed.width,
    bedLength: config.bed.length,
    mattressLength: config.bed.mattressLength
  };
  const pretty = value => Number(value.toFixed(1)).toLocaleString('en-IN', {maximumFractionDigits: 1});
  app.innerHTML = `
    <header class="page-header"><div><h1>${config.name} / 04${roomNumber === 1 ? ' / Kids Room' : ' / Parent Room'}</h1><p>${config.width} x ${config.length} mm / Carpenter-measured fitout</p></div><nav aria-label="Room models"><a href="index.html">Overview</a><a href="living-dining.html">Living &amp; Dining</a><a href="bedroom-1.html" ${roomNumber === 1 ? 'aria-current="page"' : ''}>Bedroom 1</a><a href="bedroom-2.html" ${roomNumber === 2 ? 'aria-current="page"' : ''}>Bedroom 2</a><a href="master-bedroom.html">Master bedroom</a><a href="kitchen-design.html">Kitchen</a></nav><div class="revision">CARPENTER MEASURED<br>Revision 04</div></header>
    <div class="workbench"><section class="drawing" aria-label="Room drawing"><div class="toolbar"><select id="view" aria-label="Drawing view"><option value="overview">3D overview</option><option value="entry">Entrance perspective</option><option value="plan">Dimensioned plan</option><option value="wardrobe">Wardrobe elevation</option><option value="bed">Bed / headboard</option><option value="window">Window seat</option>${roomNumber === 2 ? '<option value="east_ac">East wall &amp; Split AC (opp. bed)</option>' : ''}<option value="section">Wardrobe section</option><option value="component">Component dimensions</option></select><div class="actions"><button class="icon-button" id="reset" title="Reset room" aria-label="Reset room"><i data-lucide="rotate-ccw"></i></button><button class="icon-button" id="walk" title="Room walkthrough" aria-label="Room walkthrough" aria-pressed="false"><i data-lucide="footprints"></i></button><button class="icon-button" id="png" title="Export current view PNG" aria-label="Export current view PNG"><i data-lucide="camera"></i></button><button class="icon-button" id="print" title="Print coordination drawings" aria-label="Print coordination drawings"><i data-lucide="printer"></i></button></div></div><div id="viewport"><div id="loading" role="status">Loading ${config.name.toLowerCase()}...</div><div class="view-caption" id="view-caption"></div></div><div class="view-footer"><span>Millimetres / X right, Z down the supplied plan</span><span id="view-status" role="status"></span></div></section>
    <aside><section><h3>Room Schedule</h3><dl><div><dt>Main room</dt><dd>${config.width} x ${config.length}</dd></div><div><dt>Wardrobe W x D</dt><dd>${roomNumber === 1 ? '880 x 610 (2380 w/ bed)' : '2300 overall (2220+80) x 610'}</dd></div><div><dt>Wardrobe doors / bays</dt><dd>${config.wardrobe.bays * 2} main${roomNumber === 1 ? ' (to false ceiling)' : ''} / ${config.wardrobe.bays}</dd></div><div><dt>Slab / cabinet top</dt><dd>${spec.height} / ${spec.soffit}${roomNumber === 2 ? ' (120 FC)' : ' (120 curvy FC)'}</dd></div><div><dt>Loft clear height</dt><dd>${spec.loftClear} (${roomNumber === 1 ? 'Murphy & East lofts' : '1 ft*'})</dd></div><div><dt>Drawers per bay</dt><dd>${roomNumber === 1 ? '2 external (W1)' : '4 / 5 / 4'}*</dd></div><div><dt>Drawer fronts W x H</dt><dd>${roomNumber === 1 ? '876 x 220 (out)' : '676 x 203.2*'}</dd></div><div><dt>${roomNumber === 1 ? 'Wall-bed' : 'Storage-bed'} frame</dt><dd>${spec.bedWidth} x ${spec.bedLength}*</dd></div><div><dt>Mattress</dt><dd>${config.bed.mattress} x ${spec.mattressLength}*</dd></div>${roomNumber === 1 ? '<div><dt>East Vastu window run</dt><dd>875 NE Study + 1675 Bay + 1000 SE Dresser</dd></div><div><dt>Bay curve buffer / Dresser door</dt><dd>75/side -> 636W Blue-Pink-Blue (Right Open)</dd></div>' : '<div><dt>Wardrobe clear bay width</dt><dd>716</dd></div><div><dt>Used-clothes side clear</dt><dd>150*</dd></div><div><dt>Mirror / window seat</dt><dd>Removed</dd></div>'}</dl><p class="note">${roomNumber === 1 ? '2810 slab with 120 curvy false ceiling (2690 soffit): Reduced bay window curved buffer (45 Chalk + 30 Oak) gives SE Dresser-cum-Wardrobe 1000mm width and a symmetric Blue|Pink|Blue 636W door opening from the right.' : 'GBR carpenter sheet: 2810 slab with 120 dummy false ceiling (2690 soffit) and 2300 fitted wardrobe run (2220 3-bay carcass + 80 scribe).'}</p></section>
    <section><h3>Model States</h3><label class="toggle"><input type="checkbox" id="dimensions" checked>Dimensions</label><label class="toggle"><input type="checkbox" id="brand-labels" checked>Brand &amp; Color Codes (3D)</label><label class="toggle"><input type="checkbox" id="shell">Full room shell</label><label class="toggle"><input type="checkbox" id="wardrobe-doors">Wardrobe doors open</label><label class="toggle"><input type="checkbox" id="drawers">Wardrobe drawers open</label><label class="toggle"><input type="checkbox" id="bed-storage">${roomNumber === 1 ? 'Wall bed folded up' : 'Bed storage open'}</label><label class="toggle"><input type="checkbox" id="seat-storage">Window seat drawers open</label><label class="toggle"><input type="checkbox" id="dresser-storage">Mirror storage open</label><label class="toggle"><input type="checkbox" id="entry-door" checked>Entrance door open</label><label class="toggle"><input type="checkbox" id="ceiling">Ceiling</label></section>
    <section class="checks-section"><h3>Clearances</h3><dl>${config.clearances.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl><div class="swatches"><span class="swatch"><i style="background:${config.palette.front}"></i>${roomNumber === 1 ? 'Celestial Blue 21082 (#6e93b3)' : 'Parent Beige Merino (#d8cab8)'}</span><span class="swatch"><i style="background:${config.palette.panel}"></i>${roomNumber === 1 ? 'Flamingo Pink 22134 (#dfa1ab)' : 'Warm Sand Taupe (#cbbba6)'}</span><span class="swatch"><i style="background:${roomNumber === 1 ? '#c49e74' : config.palette.fabric}"></i>${roomNumber === 1 ? 'Oak' : 'Oatmeal Linen'}</span></div><div class="checks"><output id="checks" role="status">Checks pending</output><small id="render-status">Renderer pending</small></div><p class="note">${roomNumber === 1 ? 'Kids room aligned to 4-view design: W1 wardrobe (Celestial Blue loft, Dual-Tone Outer-Blue/Center-Pink doors, Blue+Pink drawers), Murphy bed (4 Flamingo Pink fluted loft doors over Blue alcove), Bay window (Oak curved arch, Chalk Cream drawers, 3 Flamingo Pink lofts) & SE Dresser (2 Blue lofts, Dual-Tone doors, 3 Pink drawers w/ Blue stars).' : 'Parent Room (GBR): 2300 W Warm Beige Merino fitted wardrobe + curved end + matching Warm Beige Merino arched storage bed; existing north window retained without bay seat or mirror cabinet.'} Model checks do not certify hardware or accessibility.</p></section></aside></div>
    <section class="doc"><h2>Plan Interpretation</h2><p>${config.roomNote}</p><div class="table-wrap"><table><thead><tr><th>Basis</th><th>Model interpretation / hold</th></tr></thead><tbody><tr><td>Measurement screenshot</td><td>${config.openingNote}</td></tr><tr><td>Revised arrangement</td><td>${config.intent}</td></tr><tr><td>Window wall</td><td>${roomNumber === 1 ? 'Vastu east-wall swap: North-East 875-wide study desk (Z 0..875, 550 deep, top 750, under-desk drawer) beneath a flush closed HDHMR upper dummy panel (Y 2110..2690) and kids sky wallpaper; center 1800-wide bay window seat crowned by a rectangular-with-curved-ends HDHMR dummy pelmet &amp; 3 unified Celestial Blue loft shutters (Y 2110..2690); South-East 875-wide Flamingo Pink hidden-mirror dresser + 2 upper loft doors.' : 'Existing north window only; no bay-seat furniture, overhead window cabinets or separate mirror cabinet. Bed remains X 100-2200, Z 430-2060. Bedside moved to the window end so the west wardrobe drawers can extend without striking it.'}</td></tr><tr><td>Bed and finish</td><td>${roomNumber === 1 ? 'West wall: Celestial Blue 880 wardrobe (2 external drawers Y 105..550 + full-height hinged doors Y 572..2688 up to the 2690 curvy false ceiling, no loft split) + 1500 Celestial Blue Murphy bed (4 unified loft doors 2110..2690) + 160 mm thick curved HDHMR dummy pillar (Z 2460..2620) closing the entrance side of the bed up to ceiling. Frame 1300 x 1950 with 1220 x 1880 mattress; fold pivot 120 clears under the 2110 loft shelf (2070 folded max).' : 'Storage bed 1630 x 2100 with 1524 x 2030 mattress; rounded headboard 1830 W x 2400 H x 100 D. Wardrobe fitted run = 2300 W (2220 three-bay carcass + 80 wall scribe) spanning X 0..2300 under the 120 false ceiling drop (2690 soffit).'}</td></tr><tr><td>Ceiling / Split AC</td><td>${roomNumber === 1 ? 'Oak bed wall &amp; window bay' : 'East wall opposite bed near door (X 3,300, Z 2,050, Y 2,360)'}</td><td>${roomNumber === 1 ? '2810 slab height.' : '920 W x 290 H x 215 D Inverter Split AC mounted on the East wall right beside the entrance corridor opening (`Z = 2,625`), directly opposite the West-wall bed.'}</td></tr>
<tr><td>Slab / ceiling datum</td><td>Carpenter height 2810 mm. ${roomNumber === 1 ? 'In KBR, a 120 mm curvy perimeter false ceiling drops finished soffits to 2690 mm (`2810 - 120`) so W1 wardrobe doors, Murphy loft, SE dresser loft, entrance dummy pillar, and NE study HDHMR dummy align along one sleek horizon.' : 'In GBR, a 120 mm dummy false ceiling drops finished wardrobe soffit to 2690 mm (2688 mm door tops).'} Confirm slab plumbness and ceiling framing before cutting.</td></tr><tr><td>Factory hold</td><td>Clean fitted appearance does not mean zero mechanical clearance. Retain 2-4 mm door joints and supplier movement tolerances. Verify wall plumb, ceiling framing, anchors, laminate thickness, glazing, edge bands, hinges and runners. Model only, not a cutting release.</td></tr></tbody></table></div></section>
    <section class="doc"><h2>Wardrobe / Internal Schedule</h2><p>${roomNumber === 1 ? '880-wide two-door wardrobe with 2110 main doors, 700-high 2-shutter loft, four 8-inch drawers, pull-down hanging rail and right-side 1500 Murphy cabinet (4 loft shutters).' : '2300-wide (2220 + 80 scribe) three-bay wardrobe, six full-height doors up to 2690 false ceiling soffit and 4 / 5 / 4 drawers with concealed entrance-side used-clothes pocket.'}</p><div class="table-wrap"><table><thead><tr><th>Item</th><th>Proposed size / quantity</th><th>Coordination note</th></tr></thead><tbody><tr><td>Carcass / doors</td><td>${roomNumber === 1 ? '880' : '2220 (+80 scribe = 2300)'} W x 610 D x ${spec.soffit} H; 18 panels, 8 back, 101.6 plinth</td><td>${roomNumber === 1 ? 'Main door height 1986.4 (Y 103.6..2090) + 2 loft doors 714 H (2110..2810); each leaf 436 wide.' : 'Full-height door 2584.4 H under 120 false ceiling drop (2690 soffit); each leaf 366 wide.'}</td></tr><tr><td>Clear bays / lofts</td><td>${roomNumber === 1 ? '1 x 844' : '3 x 716'} clear bay width; loft clear ${spec.loftClear}</td><td>Loft shelf 18 thick, top ${spec.soffit - 18 - spec.loftClear}; roof underside ${spec.soffit - 18}.</td></tr><tr><td>Drawer fronts</td><td>${roomNumber === 1 ? '4 x 804' : '13 x 676'} W x 203.2 H x 18</td><td>207.2 pitch with 4 separation. Outer stack allocation top 948.4, cap 966.4; centre top 1155.6, cap 1173.6.</td></tr><tr><td>Outer shelves / hanging</td><td>${roomNumber === 1 ? 'Pull-down rail 2000 (pivot 1580, 420 arms)' : 'Shelf centres 1170, 1390, 1610; rail 2110 / 2210'}</td><td>${roomNumber === 1 ? 'Pull-down rail clears under the 2110 loft datum (lowered ~1300). Short garments only.' : 'Entrance-end upper clear width reduces by 150 side pocket + 18 divider. Short garments only.'}</td></tr>${roomNumber === 2 ? '<tr><td>Hidden used-clothes pocket</td><td>150 clear X-depth x 565 along Z; starts above cap 966.4</td><td>Side door 550 along Z x ' + ((spec.soffit - spec.board - spec.loftClear - 18) - 1100).toFixed(1) + ' H x 18, Y 1100..' + (spec.soffit - spec.board - spec.loftClear - 18).toFixed(1) + ', flush opaque finish.</td></tr>' : ''}<tr><td>Hardware</td><td>${roomNumber === 1 ? '4' : '13'} pairs nominal 508 runners; ${config.wardrobe.bays * 4} straighteners</td><td>Exact Quadro SKU, hinge swing, notching, depth, loads, clips, safety locks and glass specification remain unapproved. No certified drilling or cutting dimensions.</td></tr></tbody></table></div></section>
    <section class="doc" id="factory"><h2>Component Dimensions / Factory Review</h2><p><strong>MODEL ENVELOPES ONLY / NOT RELEASED FOR CUTTING.</strong> W x H x D are in the component's local axes, not the rotated room axes. Assemblies and their constituent panels must not be added together. Grain direction, joints, edge-band deductions, laminate thickness, glass rebates and hardware machining are not defined.</p><div class="part-controls"><select id="part-select" aria-label="Component"></select><button id="inspect-part"><i data-lucide="box"></i>Inspect</button><button id="parts-csv"><i data-lucide="download"></i>Dimensions CSV</button></div><p id="part-size" role="status"></p><div class="table-wrap"><table id="parts-table"><thead><tr><th>ID / module / component</th><th>Type / quantity</th><th>Model W x H x D</th><th>Finish / release</th></tr></thead><tbody id="part-rows"></tbody></table></div></section>
    <section class="doc" id="real-renders"><h2>Real Colored Room Renders (Carpenter Visual Guide)</h2><p>${roomNumber === 1 ? 'Photorealistic architectural views matching Merino Celestial Blue (21082), Flamingo Pink (22134), Natural Oak & Chalk Cream finishes across every wall.' : 'Photorealistic daylight architectural views of the Parent Room (GBR) showing the 2,300 W Warm Beige Merino wardrobe (with R200 curved bullnose corner & concealed side pocket), matching Beige arched backlit headboard, Beige storage bed & clear North window.'} Click any image or click <strong>Real Views (${roomRenders.length})</strong> in the top bar.</p><p class="studio-gallery-launch"><button type="button" id="open-render-gallery"><i data-lucide="images"></i>Preview All ${roomRenders.length} Real Views</button></p><div id="real-renders-grid"></div></section>
    <footer>Revision 03 / Interactive HTML model, not a native SketchUp file. Three.js and icons load from the internet. <a href="floor%20plan%20measurement.pdf">Floor-plan source</a></footer>`;
  const loading = document.getElementById('loading');
  document.getElementById('dresser-storage').closest('section').insertAdjacentHTML('beforeend', `<div ${roomNumber === 2 ? 'hidden' : ''}><label class="toggle"><input type="checkbox" id="pull-down">Lower W1 hanging rail</label><label class="toggle" hidden><input type="checkbox" id="study-glass">Open study glass</label><label class="toggle"><input type="checkbox" id="loft-doors">Open bed &amp; bay/dresser lofts</label></div>`);
  if (roomNumber === 2) {
    for (const name of ['seat-storage', 'dresser-storage']) document.getElementById(name).closest('label').style.display = 'none';
    document.getElementById('wardrobe-doors').closest('section').insertAdjacentHTML('beforeend', '<label class="toggle"><input type="checkbox" id="used-clothes">Open used-clothes side storage</label>');
    document.getElementById('view').insertAdjacentHTML('beforeend', '<option value="side">Entrance-side storage</option>');
  } else document.getElementById('wardrobe-doors').closest('section').insertAdjacentHTML('beforeend', '<input type="checkbox" id="used-clothes" hidden>');
  document.querySelector('#view option[value="window"]').textContent = roomNumber === 1 ? 'Window / study wall' : 'Window elevation';
  document.querySelector('#view option[value="bed"]').textContent = roomNumber === 1 ? 'Murphy / wardrobe wall' : 'Bed / headboard';
  try {
    const THREE = await import('three');
    const {OrbitControls} = await import('three/addons/controls/OrbitControls.js');
    const {RoomEnvironment} = await import('three/addons/environments/RoomEnvironment.js');
    import('https://cdn.jsdelivr.net/npm/lucide@0.468.0/+esm').then(({createIcons, icons}) => createIcons({icons})).catch(() => {});
    const viewport = document.getElementById('viewport');
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#dce5df');
    const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    setInteriorToneMapping(THREE,renderer);
    renderer.toneMappingExposure = 1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.setAttribute('aria-label', `${config.name} interactive 3D interior`);
    viewport.prepend(renderer.domElement);
    const environmentGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = environmentGenerator.fromScene(new RoomEnvironment(), .04).texture;
    scene.environmentIntensity = .52;
    environmentGenerator.dispose();
    const perspective = new THREE.PerspectiveCamera(48, 1, 10, 35000);
    const orthographic = new THREE.OrthographicCamera(-3000, 3000, 3000, -3000, 1, 35000);
    let activeCamera = perspective;
    let controls = new OrbitControls(activeCamera, renderer.domElement);
    controls.enableDamping = true;
    const groups = {};
    for (const name of ['floor', 'walls', 'openings', 'wardrobe', 'bed', 'headboard', 'bedside', 'seat', 'dresser', 'study', 'activity', 'bridge', 'ceiling', 'dimensions', 'brandLabels', 'section', 'component']) {
      groups[name] = new THREE.Group(); groups[name].name = name; scene.add(groups[name]);
    }
    const material = (color, extra = {}) => new THREE.MeshStandardMaterial({color, roughness: .78, ...extra});
    function makeKidsWallpaperMat() {
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512;
      const ctx = cv.getContext('2d');
      const bg = ctx.createLinearGradient(0, 0, 0, 512);
      bg.addColorStop(0, '#d7e8f3'); bg.addColorStop(0.55, '#eef0f2'); bg.addColorStop(1, '#f7e9ee');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 512);
      const drawCloud = (x, y, s, c) => {
        ctx.fillStyle = c; ctx.beginPath();
        ctx.arc(x, y, 26 * s, 0, Math.PI * 2); ctx.arc(x + 24 * s, y - 12 * s, 30 * s, 0, Math.PI * 2);
        ctx.arc(x + 52 * s, y, 24 * s, 0, Math.PI * 2); ctx.fill();
      };
      const drawBalloon = (bx, by, sc, c1, c2) => {
        ctx.save(); ctx.translate(bx, by); ctx.scale(sc, sc);
        ctx.fillStyle = c1; ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = c2; ctx.beginPath(); ctx.ellipse(0, 0, 14, 32, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#9c8669'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-12, 29); ctx.lineTo(-7, 46); ctx.moveTo(12, 29); ctx.lineTo(7, 46); ctx.stroke();
        ctx.fillStyle = '#c49d71'; ctx.fillRect(-9, 46, 18, 13);
        ctx.restore();
      };
      ctx.globalAlpha = 0.62;
      drawCloud(55, 110, 1.05, '#f9f5f2'); drawCloud(295, 88, 0.9, '#fde3ea');
      drawCloud(180, 265, 1.0, '#fde3ea'); drawCloud(365, 315, 1.1, '#f9f5f2');
      drawCloud(75, 425, 0.85, '#f9f5f2'); drawCloud(290, 445, 0.95, '#fde3ea');
      ctx.globalAlpha = 0.78;
      drawBalloon(135, 115, 0.95, '#6daed9', '#fc9db8');
      drawBalloon(405, 195, 0.82, '#fc9db8', '#f5ede7');
      drawBalloon(245, 385, 0.72, '#6daed9', '#f5ede7');
      ctx.globalAlpha = 0.65; ctx.fillStyle = '#d9b56c';
      for (const [sx, sy] of [[45, 55], [225, 65], [465, 95], [60, 245], [310, 225], [460, 395], [130, 470]]) {
        ctx.beginPath(); ctx.arc(sx, sy, 3.2, 0, Math.PI * 2); ctx.fill();
      }
      const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(2.5, 2); tex.colorSpace = THREE.SRGBColorSpace;
      return new THREE.MeshStandardMaterial({map: tex, roughness: .92});
    }
    const finishes = {
      ivory: material('#eeeade'), oak: material('#c49e74'), edge: material('#8c775e'),
      dummy: material('#efe9dd', {roughness: .88}),
      front: material(config.palette.front, {roughness: .88}), panel: material(config.palette.panel, {roughness: .88}),
      blue: material('#6e93b3', {roughness: .88}), pink: material('#dfa1ab', {roughness: .88}),
      kidsWall: roomNumber === 1 ? makeKidsWallpaperMat() : material('#f2f1e9'),
      fabric: material(config.palette.fabric), accent: material(config.palette.accent), linen: material('#f4f3ec'),
      dark: material('#424b46'), wall: material('#f2f1e9'), floor: material('#d6d6cb'),
      metal: material('#9da8a2', {metalness: .7, roughness: .25}), brass: material('#a8864d', {metalness: .65, roughness: .35}),
      glass: material('#c4dedc', {transparent: true, opacity: .23, roughness: .12, depthWrite: false}),
      tint: material('#536e68', {transparent: true, opacity: .48, roughness: .16, depthWrite: false}),
      mirror: material('#bacbc9', {metalness: .96, roughness: .1}), glow: material('#fff4d8', {emissive: '#ffe2a1', emissiveIntensity: 1.5})
    };
    const records = [];
    const moduleCounts = {};
    function register(object, module, name, dims, finish, type = 'Panel') {
      moduleCounts[module] = (moduleCounts[module] || 0) + 1;
      const record = {id: `${module}-${String(moduleCounts[module]).padStart(2, '0')}`, object, module, name, dims, finish, type};
      object.name = name; records.push(record); return object;
    }
    function box(parent, width, height, depth, centerX, centerY, centerZ, finish, name, module) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), finishes[finish] || finish);
      mesh.position.set(centerX, centerY, centerZ); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh);
      if (name && module) register(mesh, module, name, [width, height, depth], finish);
      return mesh;
    }
    function line(parent, points, color = '#3e7258', dashed = false) {
      const geometry = new THREE.BufferGeometry().setFromPoints(points.map(point => new THREE.Vector3(...point)));
      const pen = dashed ? new THREE.LineDashedMaterial({color, dashSize: 50, gapSize: 30}) : new THREE.LineBasicMaterial({color});
      const result = new THREE.Line(geometry, pen); result.computeLineDistances(); parent.add(result); return result;
    }
    function label(parent, text, point, height = 100) {
      const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 128;
      const context = canvas.getContext('2d'); context.font = '54px Georgia';
      const textWidth = Math.min(1020, context.measureText(text).width + 30);
      context.fillStyle = '#fffffff0'; context.fillRect((1024 - textWidth) / 2, 4, textWidth, 120);
      context.fillStyle = '#28583e'; context.textAlign = 'center'; context.textBaseline = 'middle'; context.fillText(text, 512, 64, 1000);
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({map: new THREE.CanvasTexture(canvas), depthTest: false, transparent: true, toneMapped: false}));
      sprite.position.set(...point); sprite.scale.set(height * 8, height, 1); sprite.userData.dimensionLabel = true; sprite.renderOrder = 10; parent.add(sprite); return sprite;
    }
    function dimension(parent, start, end, text, offset = [0, 0, 0], height = 95) {
      const first = start.map((value, index) => value + offset[index]);
      const last = end.map((value, index) => value + offset[index]);
      line(parent, [start, first]); line(parent, [end, last]); line(parent, [first, last]);
      for (const point of [first, last]) line(parent, [[point[0] - 20, point[1] - 20, point[2] - 20], [point[0] + 20, point[1] + 20, point[2] + 20]]);
      label(parent, text, first.map((value, index) => (value + last[index]) / 2), height);
    }
    function rod(parent, start, end, radius, finish) {
      const first = new THREE.Vector3(...start), last = new THREE.Vector3(...end), direction = last.clone().sub(first);
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, direction.length(), 16), finishes[finish]);
      mesh.position.copy(first.add(last).multiplyScalar(.5)); mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize()); parent.add(mesh); return mesh;
    }
    function positionGroup(group, position, rotation) { group.position.set(position[0], 0, position[1]); group.rotation.y = rotation; }
    const shape = new THREE.Shape(config.outline.map(([coordX, coordZ]) => new THREE.Vector2(coordX, -coordZ)));
    const floor = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, {depth: 70, bevelEnabled: false}), finishes.floor);
    floor.rotation.x = -Math.PI / 2; floor.position.y = -70; floor.receiveShadow = true; groups.floor.add(floor);
    line(groups.floor, [...config.outline, config.outline[0]].map(([coordX, coordZ]) => [coordX, 2, coordZ]), '#8a9b8d');
    for (let seam = 200; seam < config.length; seam += 200) {
      const minX = roomNumber === 1 && seam > 2625 ? -160 : 0;
      const maxX = roomNumber === 2 && seam > 2625 ? 5185 : config.width;
      line(groups.floor, [[minX, 1, seam], [maxX, 1, seam]], '#bcc3b8');
    }
    const walls = [];
    function wallSegment(start, end, bottom = 0, top = spec.height) {
      const deltaX = end[0] - start[0], deltaZ = end[1] - start[1];
      const mesh = box(groups.walls, Math.hypot(deltaX, deltaZ), top - bottom, 100, (start[0] + end[0]) / 2, (top + bottom) / 2, (start[1] + end[1]) / 2, 'wall');
      mesh.rotation.y = -Math.atan2(deltaZ, deltaX); walls.push(mesh); return mesh;
    }
    if (roomNumber === 1) {
      wallSegment([0, -50], [3630, -50]); wallSegment([-50, 0], [-50, 2625]);
      wallSegment([-160, 3610], [3630, 3610]); wallSegment([-160, 2625], [0, 2625]);
      wallSegment([-210, 2625], [-210, 3560], 2250);
      wallSegment([3680, 0], [3680, 875]); wallSegment([3680, 2550], [3680, 3560]);
      wallSegment([3680, 875], [3680, 2550], 0, 910); wallSegment([3680, 875], [3680, 2550], 2110);
    } else {
      wallSegment([-50, 0], [-50, 3560]); wallSegment([0, 3610], [5185, 3610]);
      wallSegment([3350, 0], [3350, 2625]); wallSegment([0, -50], [750, -50]); wallSegment([2600, -50], [3300, -50]);
      wallSegment([750, -50], [2600, -50], 0, 750); wallSegment([750, -50], [2600, -50], 2250);
      wallSegment([3300, 2575], [3475, 2575]); wallSegment([4225, 2575], [5185, 2575]);
      wallSegment([3475, 2575], [4225, 2575], 2250); wallSegment([5235, 2625], [5235, 3560], 2250);
      const bath = new THREE.Group(); bath.position.set(3475, 0, 2625); groups.openings.add(bath);
      box(bath, 35, 2210, 715, 18, 1105, -357.5, 'ivory');
      // Split AC Indoor Unit near Entrance Door on East Wall Opposite Bed (X = 3300, Z = 2050, Y = 2360)
      const acMat = material('#f6f4ef', {roughness: .36, metalness: .05}), acTrim = material('#8a918d', {metalness: .55, roughness: .3}), acDisp = material('#7ef0c8', {emissive: '#38d19e', emissiveIntensity: 1.6});
      const br2Ac = box(groups.openings, 215, 290, 920, 3192.5, 2360, 2050, acMat, 'Split AC indoor unit opposite bed near door', 'AC');
      register(br2Ac, 'AC', 'Bedroom 2 Split AC Indoor Unit (East wall near door, opposite bed)', [215, 290, 920], 'Off-white matte chassis', 'Appliance');
      box(groups.openings, 218, 10, 880, 3190, 2320, 2050, acTrim);
      box(groups.openings, 38, 22, 840, 3158, 2228, 2050, acMat);
      box(groups.openings, 6, 18, 64, 3083, 2360, 2410, acDisp);
    }
    const windowGroup = new THREE.Group(); groups.openings.add(windowGroup);
    positionGroup(windowGroup, config.seat.position, config.seat.rotation);
    const windowWidth = config.window.width, winSill = config.window.sill, winH = config.window.height, winTop = winSill + winH, winMid = winSill + winH / 2;
    for (const frameX of [0, windowWidth / 2, windowWidth]) box(windowGroup, 30, winH, 55, frameX, winMid, 0, 'metal');
    for (const frameY of [winSill, winTop]) box(windowGroup, windowWidth + 30, 30, 55, windowWidth / 2, frameY, 0, 'metal');
    for (const paneX of [windowWidth / 4, windowWidth * .75]) box(windowGroup, windowWidth / 2 - 30, winH - 30, 8, paneX, winMid, 0, 'glass');
    const pelmetY = roomNumber === 1 ? winTop - 24 : 2390;
    if (roomNumber !== 1) box(windowGroup, windowWidth + 160, 45, 120, windowWidth / 2, pelmetY, 30, 'oak');
    for (const curtainX of [80, windowWidth - 80]) for (let pleat = 0; pleat < 6; pleat++) {
      const cFin = roomNumber === 1 ? ((curtainX < windowWidth / 2 ? pleat < 3 : pleat >= 3) ? 'blue' : 'pink') : 'linen';
      rod(windowGroup, [curtainX + (pleat - 2.5) * 26, 480, 55], [curtainX + (pleat - 2.5) * 26, pelmetY - 20, 55], 19, cFin);
    }
    if (roomNumber === 1) {
      box(groups.floor, 1750, 4, 1380, 1680, 2, 1720, 'linen');
      box(groups.floor, 1750, 5, 360, 1680, 2.5, 2230, 'pink');
      box(groups.floor, 900, 6, 440, 2105, 3, 1250, 'blue');
    }
    const doorPivot = new THREE.Group(); doorPivot.position.set(config.entrance.hinge[0], 0, config.entrance.hinge[1]); groups.openings.add(doorPivot);
    box(doorPivot, config.entrance.width - 25, 2210, 35, config.entrance.width / 2, 1105, 0, 'ivory');
    box(doorPivot, 110, 22, 20, config.entrance.width - 135, 1000, -28, 'brass');
    const doorArc = [];
    for (let step = 0; step <= 32; step++) {
      const angle = config.entrance.closed + (config.entrance.open - config.entrance.closed) * step / 32;
      doorArc.push([config.entrance.hinge[0] + config.entrance.width * Math.cos(angle), 5, config.entrance.hinge[1] + config.entrance.width * Math.sin(angle)]);
    }
    line(groups.dimensions, doorArc, '#9a743a', true);
    const furnitureBounds = [];
    function footprint(group, width, depth, name, origin = [0, 0]) {
      scene.updateMatrixWorld(true);
      const corners = [[0, 0], [width, 0], [width, depth], [0, depth]].map(([coordX, coordZ]) => group.localToWorld(new THREE.Vector3(coordX + origin[0], 0, coordZ + origin[1])));
      const bounds = {name, minX: Math.min(...corners.map(point => point.x)), maxX: Math.max(...corners.map(point => point.x)), minZ: Math.min(...corners.map(point => point.z)), maxZ: Math.max(...corners.map(point => point.z))};
      furnitureBounds.push(bounds); return bounds;
    }
    const wardrobe = groups.wardrobe;
    positionGroup(wardrobe, config.wardrobe.position, config.wardrobe.rotation);
    const wardrobeWidth = config.wardrobe.width, bayCount = config.wardrobe.bays, clearBay = (wardrobeWidth - (bayCount + 1) * spec.board) / bayCount;
    const loftTop = spec.soffit - spec.board, loftBottom = loftTop - spec.loftClear;
    const carcassHeight = spec.soffit - spec.plinth, carcassCenter = (spec.soffit + spec.plinth) / 2;
    const doorHeight = roomNumber === 1 ? (loftBottom - 20 - 572) : (carcassHeight - 4);
    const wardrobeDoors = [], drawers = [], loftShelves = [], loftDoors = [], studyDoors = [];
    let pullDownPivot = null, pullDownClothes = null, murphyLoftShelf = null, usedClothesPivot = null;
    box(wardrobe, wardrobeWidth, 101.6, 550, wardrobeWidth / 2, 50.8, 275, 'dark', 'Recessed plinth envelope', 'W');
    box(wardrobe, wardrobeWidth, carcassHeight, 8, wardrobeWidth / 2, carcassCenter, 4, 'ivory', 'Back', 'W');
    for (let division = 0; division <= bayCount; division++) {
      if (roomNumber === 2 && division === 0) {
        box(wardrobe, 18, 998.4, 610, 9, 600.8, 305, 'ivory', 'Side pocket lower end panel', 'W');
        box(wardrobe, 18, spec.soffit - (loftBottom - 18), 610, 9, (spec.soffit + loftBottom - 18) / 2, 305, 'ivory', 'Side pocket upper end panel', 'W');
        for (const edgeZ of [10, 590]) box(wardrobe, 18, loftBottom - 18 - 1100, 20, 9, (1100 + loftBottom - 18) / 2, edgeZ, 'ivory', 'Side opening jamb', 'W');
      } else box(wardrobe, 18, carcassHeight, 610, 9 + division * (clearBay + 18), carcassCenter, 305, 'ivory', 'Vertical carcass panel', 'W');
    }
    for (const shelfY of [110.6, spec.soffit - 9]) box(wardrobe, wardrobeWidth - 36, 18, 592, wardrobeWidth / 2, shelfY, 304, 'ivory', 'Base / roof panel', 'W');
    function drawer(parent, module, width, bottom, centerX, frontZ, travel, collection, frontHeight = 203.2, depth = 508, frontFinish = 'ivory', boxWidth = width) {
      const group = new THREE.Group(); parent.add(group); group.position.set(centerX, bottom, 0);
      box(group, width, frontHeight, 18, 0, frontHeight / 2, frontZ, frontFinish, 'Drawer front', module);
      box(group, boxWidth - 36, 12, depth, 0, 24, frontZ - depth / 2 - 9, 'ivory', 'Drawer bottom', module);
      for (const sideX of [-(boxWidth - 18) / 2, (boxWidth - 18) / 2]) box(group, 18, frontHeight - 51, depth, sideX, (frontHeight - 51) / 2 + 30, frontZ - depth / 2 - 9, 'ivory', 'Drawer side', module);
      box(group, boxWidth - 36, frontHeight - 51, 18, 0, (frontHeight - 51) / 2 + 30, frontZ - depth, 'ivory', 'Drawer rear', module);
      if (frontFinish === 'dummy') {
        box(group, 220, 34, 8, 0, frontHeight - 46, frontZ + 10, 'dark');
      } else {
        box(group, width - 30, 22, 8, 0, frontHeight - 25, frontZ + 28, frontFinish === 'ivory' ? 'dark' : 'brass');
      }
      for (const railX of [-(boxWidth - 70) / 2, (boxWidth - 70) / 2]) box(group, 20, 16, depth, railX, 10, frontZ - depth / 2 - 9, 'metal');
      register(group, module, 'Drawer assembly including pull', [width, frontHeight, depth + 41], frontFinish, 'Assembly');
      collection.push({group, travel, width, frontHeight}); return group;
    }
    for (let bay = 0; bay < bayCount; bay++) {
      const left = 18 + bay * (clearBay + 18), center = left + clearBay / 2, count = roomNumber === 1 ? 2 : (bay === 1 ? 5 : 4);
      const capTop = roomNumber === 1 ? 568 : (119.6 + count * 207.2 + 18);
      const upperLeft = left + (roomNumber === 2 && bay === 0 ? 168 : 0), upperWidth = left + clearBay - upperLeft, upperCenter = upperLeft + upperWidth / 2;
      if (roomNumber === 1) {
        for (let index = 0; index < 2; index++) drawer(wardrobe, 'C1', 876, 105.6 + index * 224, center, 602, 508, drawers, 220, 508, index === 0 ? 'pink' : 'blue', clearBay - 40);
        box(wardrobe, clearBay, 18, 565, center, 559, 290.5, 'ivory', 'External drawer cap shelf', 'W');
        loftShelves.push(box(wardrobe, clearBay, 18, 565, center, loftBottom - 9, 290.5, 'ivory', 'W1 Celestial Blue loft shelf', 'W'));
        box(wardrobe, clearBay * .65, 180, 380, center, loftBottom + 90, 230, 'fabric');
      } else {
        for (let index = 0; index < count; index++) drawer(wardrobe, `C${bay + 1}`, clearBay - 40, 121.6 + index * 207.2, center, 550, 508, drawers);
        box(wardrobe, clearBay, 18, 565, center, capTop - 9, 290.5, 'ivory', 'Drawer stack cap', 'W');
        loftShelves.push(box(wardrobe, clearBay, 18, 565, center, loftBottom - 9, 290.5, 'ivory', 'One-foot loft shelf', 'W'));
        box(wardrobe, clearBay * .65, 180, 380, center, loftBottom + 90, 230, 'fabric');
      }
      const railY = roomNumber === 1 ? 1980 : (bay === 1 ? 2110 : 2210);
      if (roomNumber === 1) {
        pullDownPivot = new THREE.Group(); pullDownPivot.position.set(center, 1560, 300); wardrobe.add(pullDownPivot);
        rod(pullDownPivot, [-clearBay / 2 + 35, 420, 0], [clearBay / 2 - 35, 420, 0], 12, 'metal');
        for (const armX of [-clearBay / 2 + 45, clearBay / 2 - 45]) rod(pullDownPivot, [armX, 0, 0], [armX, 420, 0], 12, 'metal');
        rod(pullDownPivot, [0, 420, 0], [0, -100, 0], 9, 'dark');
      } else rod(wardrobe, [upperLeft + 35, railY, 290], [left + clearBay - 35, railY, 290], 12, 'metal');
      if (bay !== 1) for (const shelfY of (roomNumber === 1 ? [860, 1180] : [1170, 1390, 1610])) {
        box(wardrobe, upperWidth, 18, 500, upperCenter, shelfY, 280, 'ivory', 'Outer shelf', 'W');
        box(wardrobe, Math.min(370, upperWidth - 40), 75, 330, upperCenter, shelfY + 47, 240, 'fabric');
      }
      const clothes = new THREE.Group(); wardrobe.add(clothes);
      if (roomNumber === 1) pullDownClothes = clothes;
      for (let garment = 0; garment < 4; garment++) {
        const garmentX = upperLeft + upperWidth * (garment + 1) / 5;
        rod(clothes, [garmentX, railY, 290], [garmentX, railY - 45, 290], 4, 'metal');
        line(clothes, [[garmentX - 60, railY - 100, 290], [garmentX, railY - 45, 290], [garmentX + 60, railY - 100, 290], [garmentX - 60, railY - 100, 290]], '#82705b');
        box(clothes, 90, bay === 1 ? 700 : 500, 25, garmentX, railY - 100 - (bay === 1 ? 350 : 250), 290, garment % 2 ? 'fabric' : 'accent');
      }
      for (let leaf = 0; leaf < 2; leaf++) {
        const doorWidth = wardrobeWidth / (bayCount * 2) - 4;
        const pivot = new THREE.Group(); wardrobe.add(pivot);
        const hingeX = bay * wardrobeWidth / bayCount + (leaf ? wardrobeWidth / bayCount - 2 : 2), direction = leaf ? -1 : 1;
        pivot.position.set(hingeX, roomNumber === 1 ? 572 : 103.6, 602);
        const centerX = direction * doorWidth / 2;
        box(pivot, doorWidth, doorHeight, 19, centerX, doorHeight / 2, 0, roomNumber === 1 ? 'blue' : (bay === 1 ? 'ivory' : 'front'), roomNumber === 1 ? 'W1 Dual-Tone Blue/Pink main door' : 'Full-height door', 'D');
        if (roomNumber === 1) {
          const pinkBandW = 266;
          box(pivot, pinkBandW, doorHeight - 4, 6, direction * (doorWidth - pinkBandW / 2), doorHeight / 2, 12, 'pink');
          for (let fx = 16; fx < doorWidth - 10; fx += 22) {
            box(pivot, 5, doorHeight - 16, 4, direction * fx, doorHeight / 2, 15, fx > (doorWidth - pinkBandW) ? 'pink' : 'blue');
          }
          const loftPivot = new THREE.Group(); wardrobe.add(loftPivot);
          const loftDoorH = spec.soffit - loftBottom + 14;
          loftPivot.position.set(hingeX, loftBottom - 16, 602);
          box(loftPivot, doorWidth, loftDoorH, 19, centerX, loftDoorH / 2, 0, 'blue', 'W1 Celestial Blue fluted loft shutter', 'W');
          for (let fx = 16; fx < doorWidth - 10; fx += 22) box(loftPivot, 5, loftDoorH - 12, 4, direction * fx, loftDoorH / 2, 12, 'blue');
          box(loftPivot, 24, 24, 14, direction * (doorWidth - 36), 60, 16, 'brass');
          loftDoors.push({pivot: loftPivot, angle: direction * -Math.PI * .5});
        }
        box(pivot, 12, 420, 28, direction * (doorWidth - 45), Math.min(920, doorHeight - 300), 25, 'brass');
        const rodLen = Math.min(2000, doorHeight - 160);
        for (const inset of [55, doorWidth - 55]) box(pivot, 14, rodLen, 8, direction * inset, doorHeight / 2, -13.5, 'metal', 'Door straightener envelope', 'H');
        wardrobeDoors.push({pivot, angle: direction * -Math.PI * .5});
      }
    }
    footprint(wardrobe, wardrobeWidth, 641, 'Wardrobe including pulls');
    if (roomNumber === 2) {
      const pocketTop = loftBottom - 18, pocketHeight = pocketTop - 1100;
      box(wardrobe, 18, pocketTop - 966.4, 565, 177, (pocketTop + 966.4) / 2, 290.5, 'ivory', 'Used-clothes pocket divider above drawers', 'U');
      box(wardrobe, 150, pocketTop - 966.4, 18, 93, (pocketTop + 966.4) / 2, 580, 'ivory', 'Concealed pocket front closure', 'U');
      for (const shelfY of [1110, 1390]) box(wardrobe, 150, 18, 550, 93, shelfY, 285, 'ivory', 'Used-clothes pocket shelf', 'U');
      rod(wardrobe, [93, 2230, 85], [93, 2230, 495], 12, 'metal');
      for (const garmentZ of [170, 285, 400]) { rod(wardrobe, [93, 2230, garmentZ], [93, 2170, garmentZ], 4, 'metal'); box(wardrobe, 75, 580, 25, 93, 1880, garmentZ, 'fabric'); }
      usedClothesPivot = new THREE.Group(); wardrobe.add(usedClothesPivot); usedClothesPivot.position.set(0, 1100, 20);
      box(usedClothesPivot, 18, pocketHeight, 375, 9, pocketHeight / 2, 187.5, 'front', 'Flush used-clothes side door', 'U');
      // Full-Height Curved Bullnose End Return on Corridor Entrance Corner (200 W x 2690 H x 200 D, R=200)
      const br2CurveSh = new THREE.Shape();
      br2CurveSh.moveTo(0, -610); br2CurveSh.quadraticCurveTo(-200, -610, -200, -410);
      br2CurveSh.lineTo(0, -410); br2CurveSh.closePath();
      const br2CurveMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(br2CurveSh, {depth: spec.soffit, bevelEnabled: false, curveSegments: 28}), finishes.front);
      br2CurveMesh.rotation.x = -Math.PI / 2; br2CurveMesh.castShadow = true; br2CurveMesh.receiveShadow = true;
      wardrobe.add(br2CurveMesh);
      register(br2CurveMesh, 'W', 'Full-height wardrobe curved entrance end (200 W x 2690 H x 200 D, R=200)', [200, spec.soffit, 200], 'front');
      footprint(wardrobe, 200, 200, 'Wardrobe curved end', [-200, 410]);
      box(wardrobe, 80, spec.soffit, 19, wardrobeWidth + 40, spec.soffit / 2, 602, 'front', 'Wall-end scribe filler', 'F');
    }
    const bed = groups.bed;
    positionGroup(bed, [config.bed.x, config.bed.z], config.bed.rotation);
    const bedWidth = spec.bedWidth, bedLength = spec.bedLength, bedCenter = bedWidth / 2, bedMidZ = bedLength / 2;
    const bedMat = roomNumber === 2 ? 'front' : 'oak';
    box(bed, bedWidth - 36, 18, bedLength - 36, bedCenter, 40, bedMidZ, bedMat, 'Bed underside / base', 'B');
    for (const sideX of [9, bedWidth - 9]) box(bed, 18, 300, bedLength, sideX, 185, bedMidZ, bedMat, 'Long side panel', 'B');
    for (const endZ of [9, bedLength - 9]) box(bed, bedWidth - 36, 300, 18, bedCenter, 185, endZ, bedMat, 'End panel', 'B');
    box(bed, 18, 285, bedLength - 36, bedCenter, 180, bedMidZ, bedMat, 'Central support', 'B');
    if (roomNumber === 2) {
      box(bed, 500, 130, 750, 405, 112, bedMidZ, 'fabric'); box(bed, 500, 130, 750, 1225, 112, bedMidZ, 'linen');
    }
    const bedLift = new THREE.Group(); bed.add(bedLift);
    box(bedLift, bedWidth, 25, bedLength, bedCenter, 337.5, bedMidZ, bedMat, 'Bed deck', 'B');
    box(bedLift, config.bed.mattress, 200, spec.mattressLength, bedCenter, 450, bedMidZ, 'linen');
    box(bedLift, config.bed.mattress + 6, 35, Math.min(820, bedLength * .39), bedCenter, 565, bedLength * .73, 'fabric');
    for (const pillowX of [bedWidth * .26, bedWidth * .74]) { const pillow = box(bedLift, 550, roomNumber === 1 ? 80 : 115, 400, pillowX, roomNumber === 1 ? 565 : 600, 280, 'linen'); pillow.rotation.x = -.08; }
    box(bedLift, 420, roomNumber === 1 ? 75 : 130, 250, bedCenter, roomNumber === 1 ? 575 : 620, 480, 'accent');
    const wallBedFold = new THREE.Group();
    if (roomNumber === 1) {
      const children = [...bed.children]; bed.add(wallBedFold); wallBedFold.position.y = 120;
      for (const child of children) { wallBedFold.add(child); child.position.y -= 120; }
      box(wallBedFold, bedWidth, 14, bedLength, bedCenter, -104, bedMidZ, 'blue', 'Murphy Princess Celestial Blue 21082 backing panel', 'WB');
      // Princess Round-Round Fold-Up Fascia Design (Celestial Blue 21082 + Flamingo Pink 22134 + Chalk + Brass)
      const pArchOuter = new THREE.Shape();
      pArchOuter.moveTo(75, 75); pArchOuter.lineTo(1225, 75); pArchOuter.lineTo(1225, 1270);
      pArchOuter.absarc(bedCenter, 1270, 575, 0, Math.PI, false); pArchOuter.closePath();
      const pArchHole = new THREE.Path();
      pArchHole.moveTo(145, 145); pArchHole.lineTo(1155, 145); pArchHole.lineTo(1155, 1270);
      pArchHole.absarc(bedCenter, 1270, 505, 0, Math.PI, false); pArchHole.closePath();
      pArchOuter.holes.push(pArchHole);
      const pArchMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(pArchOuter, {depth: 4, bevelEnabled: false, curveSegments: 36}), finishes.pink);
      pArchMesh.rotation.x = Math.PI / 2; pArchMesh.position.y = -111;
      wallBedFold.add(pArchMesh);
      register(pArchMesh, 'WB', 'Murphy Princess Flamingo Pink Scalloped Portal Arch', [1150, 4, 1770], 'pink');
      const pInnerSh = new THREE.Shape();
      pInnerSh.moveTo(155, 155); pInnerSh.lineTo(1145, 155); pInnerSh.lineTo(1145, 1270);
      pInnerSh.absarc(bedCenter, 1270, 495, 0, Math.PI, false); pInnerSh.closePath();
      const pInnerMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(pInnerSh, {depth: 2.5, bevelEnabled: false, curveSegments: 32}), finishes.dummy);
      pInnerMesh.rotation.x = Math.PI / 2; pInnerMesh.position.y = -111;
      wallBedFold.add(pInnerMesh);
      // Layered Concentric Round Circles & Princess Cloud Bubbles (y >= -119.5 so clears floor when bed open)
      const roundDiscs = [
        [bedCenter, 1090, 260, 3.5, -112.8, 'blue'],
        [bedCenter, 1090, 205, 3.5, -114.8, 'pink'],
        [bedCenter, 1090, 145, 3.5, -116.5, 'dummy'],
        [bedCenter, 1090, 88, 3.0, -118.0, 'blue'],
        [440, 1510, 95, 3.5, -114.0, 'blue'],
        [860, 1510, 95, 3.5, -114.0, 'blue'],
        [bedCenter, 1585, 122, 4.0, -115.5, 'pink'],
        [305, 1405, 38, 3.0, -114.5, 'brass'],
        [995, 1405, 38, 3.0, -114.5, 'brass'],
        [375, 580, 165, 3.5, -113.8, 'pink'],
        [375, 580, 102, 3.5, -115.8, 'blue'],
        [375, 580, 48, 3.0, -117.5, 'dummy'],
        [915, 620, 180, 3.5, -113.8, 'blue'],
        [915, 620, 112, 3.5, -115.8, 'pink'],
        [915, 620, 52, 3.0, -117.5, 'dummy'],
        [610, 310, 118, 3.5, -113.8, 'pink'],
        [610, 310, 66, 3.0, -116.0, 'blue'],
        [225, 890, 34, 4.0, -116.0, 'brass'],
        [1075, 890, 34, 4.0, -116.0, 'brass']
      ];
      for (const [dx, dz, dr, dh, dy, dmat] of roundDiscs) {
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(dr, dr, dh, 32), finishes[dmat]);
        disc.position.set(dx, dy, dz);
        wallBedFold.add(disc);
      }
      // 3-Peak Princess Tiara Crown Accent at Center of Hero Medallion
      const crownSh = new THREE.Shape();
      crownSh.moveTo(598, 1065); crownSh.lineTo(702, 1065); crownSh.lineTo(712, 1118);
      crownSh.lineTo(680, 1094); crownSh.lineTo(bedCenter, 1132);
      crownSh.lineTo(620, 1094); crownSh.lineTo(588, 1118); crownSh.closePath();
      const crownMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(crownSh, {depth: 2.5, bevelEnabled: false}), finishes.brass);
      crownMesh.rotation.x = Math.PI / 2; crownMesh.position.y = -117.0;
      wallBedFold.add(crownMesh);
    }
    footprint(bed, bedWidth, bedLength, 'Deployed bed frame');
    positionGroup(groups.headboard, [config.bed.x, config.bed.z], config.bed.rotation);
    if (roomNumber === 1) {
      for (const sideX of [-91, bedWidth + 91]) box(groups.headboard, 18, spec.soffit, 740, sideX, spec.soffit / 2, -150, 'oak', 'Wall-bed cabinet side', 'WB');
      box(groups.headboard, bedWidth + 200, 18, 740, bedCenter, spec.soffit - 9, -150, 'oak', 'Wall-bed cabinet roof', 'WB');
      box(groups.headboard, bedWidth + 164, spec.soffit, 18, bedCenter, spec.soffit / 2, -511, 'oak', 'Wall-bed cabinet back', 'WB');
      murphyLoftShelf = box(groups.headboard, bedWidth + 164, 18, 704, bedCenter, loftBottom - 9, -150, 'oak', 'Full-width Murphy loft shelf', 'WB');
      box(groups.headboard, bedWidth, 180, 400, bedCenter, loftBottom + 90, -180, 'fabric');
      const murphyLoftW = bedWidth + 200, murphyLeafW = murphyLoftW / 4 - 4, murphyLoftH = spec.soffit - loftBottom + 14;
      for (let leaf = 0; leaf < 4; leaf++) {
        const pivot = new THREE.Group(); groups.headboard.add(pivot); const direction = leaf < 2 ? 1 : -1;
        pivot.position.set(leaf < 2 ? -100 + leaf * murphyLoftW / 4 + 2 : -100 + (leaf + 1) * murphyLoftW / 4 - 2, loftBottom - 16, 210);
        box(pivot, murphyLeafW, murphyLoftH, 19, direction * murphyLeafW / 2, murphyLoftH / 2, 0, 'pink', 'Murphy Flamingo Pink fluted loft shutter', 'WB');
        for (let fx = 16; fx < murphyLeafW - 10; fx += 20) box(pivot, 5, murphyLoftH - 12, 4, direction * fx, murphyLoftH / 2, 12, 'pink');
        box(pivot, 24, 24, 14, direction * (murphyLeafW - 32), 55, 16, 'brass');
        loftDoors.push({pivot, angle: direction * -Math.PI / 2});
      }
      box(groups.headboard, bedWidth - 20, 430, 30, bedCenter, 650, -490, 'linen', 'Wall-bed horizontal channeled head cushion', 'WB');
      box(groups.headboard, bedWidth + 140, 1210, 6, bedCenter, 1470, -499, 'blue', 'Murphy alcove Celestial Blue 21082 backing panel', 'WB');
      // Princess Concentric Cloud & Ring Arch Headboard Inside Murphy Alcove (Visible when bed folded down)
      const inWing = [
        [240, 620, 155, -482, 'pink'], [1060, 620, 155, -482, 'pink'],
        [430, 690, 195, -484, 'blue'], [870, 690, 195, -484, 'blue'],
        [bedCenter, 1140, 540, -488, 'pink'], [bedCenter, 1140, 465, -484, 'blue'],
        [bedCenter, 1140, 385, -480, 'dummy'], [bedCenter, 1140, 265, -476, 'pink'],
        [bedCenter, 1140, 165, -472, 'blue']
      ];
      for (const [wx, wy, wr, wz, wm] of inWing) {
        const discM = new THREE.Mesh(new THREE.CylinderGeometry(wr, wr, 10, 36), finishes[wm]);
        discM.rotation.x = Math.PI / 2;
        discM.position.set(wx, wy, wz);
        groups.headboard.add(discM);
      }
      const inCrown = new THREE.Shape();
      inCrown.moveTo(570, 1670); inCrown.lineTo(730, 1670); inCrown.lineTo(745, 1750);
      inCrown.lineTo(695, 1715); inCrown.lineTo(bedCenter, 1775);
      inCrown.lineTo(605, 1715); inCrown.lineTo(555, 1750); inCrown.closePath();
      const inCrownM = new THREE.Mesh(new THREE.ExtrudeGeometry(inCrown, {depth: 12, bevelEnabled: false}), finishes.brass);
      inCrownM.position.set(0, 0, -486);
      groups.headboard.add(inCrownM);
      box(groups.headboard, bedWidth + 80, 10, 14, bedCenter, 870, -492, 'glow');
      if (loftBottom - 18 > 2080) box(groups.headboard, bedWidth + 164, loftBottom - 18 - 2080, 19, bedCenter, (loftBottom - 18 + 2080) / 2, 210, 'oak', 'Murphy loft Oak transom closure', 'F');
      for (const sideX of [-42, bedWidth + 42]) box(groups.headboard, 80, 2080, 19, sideX, 1040, 210, 'oak', 'Murphy Oak side closure', 'F');
      box(wardrobe, 40, spec.soffit, 19, wardrobeWidth + 20, spec.soffit / 2, 602, 'blue', 'North wall scribe filler', 'F');
      box(wardrobe, 40, spec.soffit, 19, -20, spec.soffit / 2, 602, 'blue', 'Wardrobe-to-Murphy 40mm hinge clearance strip', 'F');
      // Thicker Curved-Corner Cream-Fluted HDHMR Dummy Pillar on Door-Entrance Side of Bed up to False Ceiling (Z 2460..2620, X 9..740)
      const entPillarSh = new THREE.Shape();
      entPillarSh.moveTo(-100, 511); entPillarSh.lineTo(-260, 511);
      entPillarSh.lineTo(-260, -80); entPillarSh.quadraticCurveTo(-260, -220, -120, -220);
      entPillarSh.lineTo(-100, -220); entPillarSh.closePath();
      const entPillar = new THREE.Mesh(new THREE.ExtrudeGeometry(entPillarSh, {depth: spec.soffit, bevelEnabled: false, curveSegments: 24}), finishes.dummy);
      entPillar.rotation.x = -Math.PI / 2;
      groups.headboard.add(entPillar);
      for (let fx = -246; fx <= -114; fx += 22) box(groups.headboard, 6, spec.soffit - 20, 4, fx, spec.soffit / 2, 222, 'ivory');
      register(entPillar, 'DM', 'Entrance-Side Curved Thick Cream-Fluted HDHMR Dummy Pillar (160x731x2690)', [160, spec.soffit, 731], 'dummy');
      box(groups.headboard, 16, spec.soffit - 60, 8, -245, spec.soffit / 2, 222, 'glow');
    } else {
      const arch = new THREE.Shape(); arch.moveTo(-100, 0); arch.lineTo(1730, 0); arch.lineTo(1730, 1485); arch.absarc(815, 1485, 915, 0, Math.PI, false); arch.lineTo(-100, 0);
      const back = new THREE.Mesh(new THREE.ExtrudeGeometry(arch, {depth: 92, bevelEnabled: false, curveSegments: 48}), finishes.panel); back.position.z = -100; groups.headboard.add(back);
      register(back, 'HB', 'Rounded framed headboard envelope', [1830, 2400, 92], 'panel', 'Profile envelope');
      const outline = arch.getPoints(72).map(point => new THREE.Vector3(point.x, point.y, -6));
      const glowCurve = new THREE.CatmullRomCurve3(outline, true);
      groups.headboard.add(new THREE.Mesh(new THREE.TubeGeometry(glowCurve, 180, 5, 12, true), finishes.glow));
      for (let panel = 0; panel < 6; panel++) box(groups.headboard, 245, 850, 24, 180 + panel * 254, 825, -12, 'fabric', 'Upholstered headboard panel', 'HB');
    }
    const bedside = groups.bedside;
    positionGroup(bedside, [config.bed.x, config.bed.z], config.bed.rotation);
    if (roomNumber === 2) {
      box(bedside, 360, 18, 380, 1850, 440, 190, 'oak', 'Floating bedside top', 'N');
      box(bedside, 360, 170, 360, 1850, 346, 190, 'ivory', 'Bedside cabinet envelope', 'N');
      rod(bedside, [1850, 450, 130], [1850, 700, 130], 10, 'brass');
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(65, 110, 150, 24), finishes.linen); lamp.position.set(1850, 760, 130); bedside.add(lamp);
      footprint(bedside, 360, 380, 'Bedside', [1670, 0]);
    }
    const seat = groups.seat; positionGroup(seat, config.seat.position, config.seat.rotation);
    const seatWidth = config.seat.width, seatDrawers = [];
    if (roomNumber === 1) {
    box(seat, seatWidth, 80, 450, seatWidth / 2, 40, 245, 'dummy', 'Seat plinth', 'S');
    for (const sideX of [9, seatWidth / 2, seatWidth - 9]) box(seat, 18, 332, 500, sideX, 246, 250, 'oak', 'Seat side / divider', 'S');
    box(seat, seatWidth, 18, 500, seatWidth / 2, 403, 250, 'oak', 'Seat top', 'S');
    box(seat, seatWidth - 12, 38, 488, seatWidth / 2, 431, 250, 'linen');
    for (const [bx, rotZ] of [[105, 0.11], [seatWidth - 105, -0.11]]) {
      const sideBack = box(seat, 85, 420, 400, bx, 660, 245, 'linen', 'Bay window padded side backrest', 'S');
      sideBack.rotation.z = rotZ;
      const bolster = new THREE.Mesh(new THREE.CylinderGeometry(52, 52, 340, 16), finishes.blue);
      bolster.rotation.x = Math.PI / 2;
      bolster.position.set(bx + (rotZ > 0 ? 42 : -42), 515, 245);
      seat.add(bolster);
    }
    for (const [pz, pf] of [[240, 'pink'], [400, 'blue'], [1275, 'blue'], [1435, 'pink']]) box(seat, 220, 155, 130, pz, 530, 180, pf);
    for (let index = 0; index < 2; index++) drawer(seat, 'SD', seatWidth / 2 - 30, 91, seatWidth * (index ? .75 : .25), 485, 350, seatDrawers, 290, 400, 'dummy');
    footprint(seat, seatWidth, 520, 'Window seat including pulls');
    }
    const dresser = groups.dresser; positionGroup(dresser, config.dresser.position, config.dresser.rotation);
    const mirrorWidth = config.dresser.width;
    const mirrorPivot = new THREE.Group();
    let hiddenMirror = null;
    if (roomNumber === 1) {
    const mirrorH = loftBottom - 18; // 2092 carcass beneath 2110..2810 rectangular loft
    for (const sideX of [9, mirrorWidth - 9]) box(dresser, 18, mirrorH, 400, sideX, mirrorH / 2, 200, 'oak', 'Mirror cabinet side', 'M');
    box(dresser, mirrorWidth - 36, mirrorH, 8, mirrorWidth / 2, mirrorH / 2, 4, 'oak', 'Mirror cabinet back', 'M');
    for (const shelfY of [760, 1110, 1460, 1810, mirrorH - 9]) box(dresser, mirrorWidth - 36, 18, 370, mirrorWidth / 2, shelfY, 193, 'oak', 'Mirror storage shelf', 'M');
    // Lower 3-Tier Flamingo Pink Chest Drawers (Y 0..760) with Celestial Blue Star Pulls across 1000W
    for (const [dy, dh, kx] of [[10, 240, 185], [258, 240, 185], [506, 240, 185]]) {
      box(dresser, mirrorWidth - 20, dh, 20, mirrorWidth / 2, dy + dh / 2, 408, 'pink', 'Dresser chest drawer front (Flamingo Pink)', 'M');
      for (const nx of [mirrorWidth / 2 - kx, mirrorWidth / 2 + kx]) box(dresser, 42, 42, 16, nx, dy + dh / 2, 424, 'blue');
    }
    // Operable 636W Door (X = 22..658) Hinged LEFT & OPENING FROM RIGHT in Symmetric BLUE | PINK | BLUE Fluted Layout + 335W Recessed Corner Return
    const activeMirrorW = 636, midDoorH = mirrorH - 775;
    box(dresser, 330, midDoorH, 20, 830, 775 + midDoorH / 2, 405, 'pink', 'Dresser SE corner blind pocket return behind bookshelf', 'M');
    dresser.add(mirrorPivot); mirrorPivot.position.set(22, 775, 405);
    const mirrorCenter = activeMirrorW / 2;
    box(mirrorPivot, activeMirrorW, midDoorH, 20, mirrorCenter, midDoorH / 2, 0, 'blue', 'Dresser Mirror door Blue-Pink-Blue (Right-Opening)', 'M');
    box(mirrorPivot, 336, midDoorH - 4, 6, mirrorCenter, midDoorH / 2, 12, 'pink');
    for (let fx = 16; fx < activeMirrorW - 10; fx += 22) box(mirrorPivot, 5, midDoorH - 16, 4, fx, midDoorH / 2, 15, (fx > 150 && fx < 486) ? 'pink' : 'blue');
    box(mirrorPivot, 12, 340, 24, activeMirrorW - 36, midDoorH * 0.45, 22, 'brass');
    hiddenMirror = box(mirrorPivot, activeMirrorW - 24, midDoorH - 24, 6, mirrorCenter, midDoorH / 2, -13, 'mirror', 'Hidden inside-face mirror', 'M');
    footprint(dresser, mirrorWidth, 421, 'Mirror storage');
    // Colorful Flamingo Pink Full-Height Arch Bookshelf on South Wall Adjacent to SE Dresser (420 W x 340 D x 2690 H, X 2780..3200, Z 3220..3560)
    const bs = new THREE.Group();
    bs.position.set(1010, 0, 430);
    bs.rotation.y = -Math.PI / 2;
    dresser.add(bs);
    const bsW = 420, bsD = 340;
    box(bs, bsW, 80, bsD, bsW / 2, 40, bsD / 2, 'pink', 'Bookshelf plinth base', 'BS');
    box(bs, bsW + 24, 48, bsD + 16, bsW / 2, spec.soffit - 24, bsD / 2 + 8, 'pink', 'Bookshelf top stepped cornice', 'BS');
    box(bs, bsW + 12, 34, bsD + 8, bsW / 2, spec.soffit - 65, bsD / 2 + 4, 'pink', 'Bookshelf crown moulding', 'BS');
    for (const bx of [9, bsW - 9]) box(bs, 18, spec.soffit - 80, bsD, bx, (spec.soffit + 80) / 2, bsD / 2, 'pink', 'Bookshelf full-height gable', 'BS');
    box(bs, bsW - 36, spec.soffit - 80, 14, bsW / 2, (spec.soffit + 80) / 2, 7, 'linen', 'Bookshelf crisp bright back panel', 'BS');
    for (const sy of [89, 560, 1035, 1430, 1760, 2055]) box(bs, bsW - 36, 18, bsD - 26, bsW / 2, sy, (bsD - 14) / 2, 'linen', 'Bookshelf interior shelf', 'BS');
    // Arch-Top Open Niche Crown Face (Y 2055..2605) w/ Backlit Chalk Interior & Planter
    const bsArchSh = new THREE.Shape();
    bsArchSh.moveTo(0, 2055); bsArchSh.lineTo(bsW, 2055); bsArchSh.lineTo(bsW, 2605); bsArchSh.lineTo(0, 2605); bsArchSh.closePath();
    const bsArchHole = new THREE.Path();
    bsArchHole.moveTo(54, 2064); bsArchHole.lineTo(54, 2385); bsArchHole.absarc(bsW / 2, 2385, 156, Math.PI, 0, true); bsArchHole.lineTo(bsW - 54, 2064); bsArchHole.closePath();
    bsArchSh.holes.push(bsArchHole);
    const bsArchM = new THREE.Mesh(new THREE.ExtrudeGeometry(bsArchSh, {depth: 20, bevelEnabled: false, curveSegments: 24}), finishes.pink);
    bsArchM.position.set(0, 0, bsD - 20);
    bs.add(bsArchM);
    box(bs, 160, 8, 12, bsW / 2, 2525, bsD - 36, 'glow');
    box(bs, 90, 95, 90, bsW / 2, 2112, bsD / 2, 'dummy');
    box(bs, 120, 110, 110, bsW / 2, 2205, bsD / 2, new THREE.MeshStandardMaterial({color: '#4f7f56', roughness: 0.78}));
    // Middle & Lower Flamingo Pink Framed Glass Showcase Doors w/ Brushed Brass Knobs
    for (const [gy0, gy1] of [[1046, 2046], [88, 1024]]) {
      const gh = gy1 - gy0;
      box(bs, 48, gh, 19, 24, gy0 + gh / 2, bsD - 9.5, 'pink');
      box(bs, 48, gh, 19, bsW - 24, gy0 + gh / 2, bsD - 9.5, 'pink');
      box(bs, bsW - 96, 46, 19, bsW / 2, gy0 + 23, bsD - 9.5, 'pink');
      box(bs, bsW - 96, 46, 19, bsW / 2, gy1 - 23, bsD - 9.5, 'pink');
      box(bs, bsW - 96, gh - 92, 6, bsW / 2, gy0 + gh / 2, bsD - 10, 'glass', 'Bookshelf clear glass display door', 'BS');
      box(bs, 16, 26, 18, bsW - 24, gy0 + gh * 0.48, bsD + 8, 'brass');
    }
    // Colorful Books, Magazine Binders & Vase Inside
    for (const [bx, bw, bh, bf] of [[80, 42, 260, 'blue'], [130, 42, 250, 'pink'], [180, 42, 270, 'accent'], [238, 42, 245, 'oak'], [295, 50, 265, 'blue']]) {
      box(bs, bw, bh, 190, bx, 1044 + bh / 2, bsD / 2 - 15, bf);
    }
    for (const [bx, bh, bf] of [[78, 195, 'pink'], [114, 180, 'blue'], [152, 205, 'linen'], [188, 188, 'oak']]) {
      box(bs, 28, bh, 160, bx, 1439 + bh / 2, bsD / 2 - 15, bf);
    }
    box(bs, 64, 92, 64, 290, 1485, bsD / 2 - 15, 'brass');
    box(bs, 105, 165, 105, bsW / 2, 180, bsD / 2 - 10, 'dummy');
    box(bs, 95, 95, 95, 145, 616, bsD / 2 - 10, 'dummy');
    box(bs, 110, 115, 105, 145, 710, bsD / 2 - 10, new THREE.MeshStandardMaterial({color: '#4f7f56', roughness: 0.78}));
    box(bs, 45, 220, 170, 275, 678, bsD / 2 - 10, 'blue');
    register(bs, 'BS', 'Flamingo Pink Full-Height Arch & Glass Bookshelf (420W x 340D x 2690H)', [bsW, spec.soffit, bsD], 'pink', 'Assembly');
    footprint(bs, bsW, bsD, 'Pink arch bookshelf');
    }
    let rectBayLoft = null;
    if (roomNumber === 1) {
    // 1) Rectangular Loft Bridge above Slim Bay (1675, 3 Flamingo Pink shutters) + Expanded SE Dresser (1000, 2 Celestial Blue fluted shutters) = 2675 W
    positionGroup(groups.bridge, config.seat.position, config.seat.rotation);
    const bridgeWidth = 2675, bridgeHeight = spec.soffit - (loftBottom - 18);
    box(groups.bridge, bridgeWidth, 18, 400, bridgeWidth / 2, loftBottom - 9, 200, 'oak', 'Bay & dresser loft bottom', 'O');
    rectBayLoft = box(groups.bridge, bridgeWidth, 18, 400, bridgeWidth / 2, spec.soffit - 9, 200, 'oak', 'Window bridge roof', 'O');
    const divs = [9, 558.3, 1116.7, 1675, 2175, bridgeWidth - 9];
    for (const dx of divs) box(groups.bridge, 18, bridgeHeight - 36, 400, dx, (loftTop + loftBottom) / 2, 200, 'oak', 'Bridge vertical panel', 'O');
    const bays = [[0, 558.3, false], [558.3, 1116.7, false], [1116.7, 1675, false], [1675, 2175, true], [2175, 2675, true]];
    bays.forEach(([x0, x1, isDresserLoft]) => {
      const leafW = x1 - x0 - 4, pivot = new THREE.Group();
      groups.bridge.add(pivot);
      pivot.position.set(x0 + 2, loftBottom - 16, 405);
      box(pivot, leafW, bridgeHeight - 4, 19, leafW / 2, (bridgeHeight - 4) / 2, 0, isDresserLoft ? 'blue' : 'pink', isDresserLoft ? 'SE Celestial Blue fluted loft shutter' : 'Bay Flamingo Pink loft shutter', 'O');
      if (isDresserLoft) for (let fx = 16; fx < leafW - 10; fx += 22) box(pivot, 5, bridgeHeight - 14, 4, fx, (bridgeHeight - 4) / 2, 12, 'blue');
      box(pivot, 24, 24, 14, leafW * 0.25, 55, 16, 'brass');
      loftDoors.push({pivot, angle: -Math.PI / 2});
    });
    // 2) Slim-Buffer Down-to-Seat Curved Chalk Surround (45mm Chalk + 30mm Oak = 75/side, 1675 W) + Right-Pier Illuminated Oak Book Nook
    const rectCurvSh = new THREE.Shape();
    rectCurvSh.moveTo(0, 450); rectCurvSh.lineTo(1675, 450);
    rectCurvSh.lineTo(1675, 2125); rectCurvSh.lineTo(0, 2125); rectCurvSh.closePath();
    const rectCurvHole = new THREE.Path();
    rectCurvHole.moveTo(45, 450); rectCurvHole.lineTo(45, 1975);
    rectCurvHole.quadraticCurveTo(45, 2085, 165, 2085);
    rectCurvHole.lineTo(1510, 2085);
    rectCurvHole.quadraticCurveTo(1630, 2085, 1630, 1975);
    rectCurvHole.lineTo(1630, 450); rectCurvHole.closePath();
    rectCurvSh.holes.push(rectCurvHole);
    const rectCurvMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(rectCurvSh, {depth: 24, bevelEnabled: false, curveSegments: 28}), finishes.dummy);
    rectCurvMesh.position.set(0, 0, 476);
    groups.bridge.add(rectCurvMesh);
    register(rectCurvMesh, 'DM', 'Bay Window Slim-Buffer Curved HDHMR Surround (1675W x 1675H, 45/side)', [1675, 1675, 24], 'dummy');
    // Natural Oak Curved Inner Trim Sleeve (30mm) & Compact Right-Cheek Illuminated Bookcase Cubbies
    const oakArchSh = new THREE.Shape();
    oakArchSh.moveTo(45, 450); oakArchSh.lineTo(45, 1975); oakArchSh.quadraticCurveTo(45, 2085, 165, 2085);
    oakArchSh.lineTo(1510, 2085); oakArchSh.quadraticCurveTo(1630, 2085, 1630, 1975); oakArchSh.lineTo(1630, 450);
    oakArchSh.lineTo(1600, 450); oakArchSh.lineTo(1600, 1965); oakArchSh.quadraticCurveTo(1600, 2055, 1495, 2055);
    oakArchSh.lineTo(180, 2055); oakArchSh.quadraticCurveTo(75, 2055, 75, 1965); oakArchSh.lineTo(75, 450); oakArchSh.closePath();
    const oakArchM = new THREE.Mesh(new THREE.ExtrudeGeometry(oakArchSh, {depth: 472, bevelEnabled: false, curveSegments: 28}), finishes.oak);
    oakArchM.position.set(0, 0, 8);
    groups.bridge.add(oakArchM);
    for (const pierX of [22.5, 1652.5]) box(groups.bridge, 45, 1675, 476, pierX, 1287.5, 238, 'dummy', 'Bay Window slim 45mm curved return pier (Y 450..2125)', 'DM');
    // Right bay pier compact backlit oak book cubbies
    for (const cy of [760, 1080, 1400, 1720]) {
      box(groups.bridge, 110, 16, 260, 1545, cy, 240, 'oak');
      box(groups.bridge, 44, 120, 150, 1545, cy + 72, 220, cy % 640 ? 'blue' : 'pink');
      box(groups.bridge, 85, 6, 10, 1545, cy - 10, 240, 'glow');
    }
    box(groups.bridge, 1240, 8, 22, 837.5, 2048, 464, 'glow');
    box(groups.bridge, 10, spec.soffit, 19, 2680, spec.soffit / 2, 405, 'pink', 'South wall scribe closure', 'F');
    }
    if (roomNumber === 1) {
      // North-East Vastu Study Desk (Z 0..875) + Curved Bay-Side Ply + Open Floating LED Oak Shelf + Hot-Air Balloon Wallpaper
      const studyWidth = config.study.width;
      positionGroup(groups.study, config.study.position, config.study.rotation);
      box(groups.study, studyWidth, 25, 550, studyWidth / 2, 737.5, 275, 'pink', 'Study desk Flamingo Pink top', 'T');
      box(groups.study, 18, 725, 550, 9, 362.5, 275, 'oak', 'Study desk north gable', 'T');
      const stCurvLegSh = new THREE.Shape();
      stCurvLegSh.moveTo(0, 0); stCurvLegSh.lineTo(360, 0);
      stCurvLegSh.quadraticCurveTo(550, 0, 550, 220);
      stCurvLegSh.lineTo(550, 620);
      stCurvLegSh.quadraticCurveTo(550, 725, 450, 725);
      stCurvLegSh.lineTo(0, 725); stCurvLegSh.closePath();
      const stCurvLeg = new THREE.Mesh(new THREE.ExtrudeGeometry(stCurvLegSh, {depth: 18, bevelEnabled: false, curveSegments: 24}), finishes.oak);
      stCurvLeg.rotation.y = -Math.PI / 2;
      stCurvLeg.position.set(studyWidth, 0, 0);
      groups.study.add(stCurvLeg);
      register(stCurvLeg, 'T', 'Study desk bay-side curved oak gable ply (Z = 875)', [18, 725, 550], 'oak');
      box(groups.study, studyWidth - 36, 110, 420, studyWidth / 2, 670, 240, 'pink', 'Study under-desk drawer Flamingo Pink', 'T');
      box(groups.study, 160, 12, 16, studyWidth / 2, 670, 458, 'brass');
      // Vastu NE Study Open Display Oak Shelf (LED below, zero closed loft/glass box)
      box(groups.study, studyWidth - 40, 24, 220, studyWidth / 2, 1450, 110, 'oak', 'Floating Oak Study Shelf (open Vastu wall)', 'T');
      box(groups.study, studyWidth - 80, 6, 10, studyWidth / 2, 1435, 110, 'glow');
      box(groups.study, studyWidth - 40, spec.soffit - 750, 4, studyWidth / 2, (spec.soffit + 750) / 2, 3, 'kidsWall');
      box(groups.openings, 2500, spec.soffit, 4, 1815, spec.soffit / 2, 3, 'kidsWall');
      footprint(groups.study, studyWidth, 550, 'Study desk');
      // North Wall Kids Activity Wall (X 920..2640, Z 0..45, Open Floor Below): Whiteboard + Arch Chalkboard + 3D LEGO Panel
      box(groups.activity, 560, 720, 22, 1200, 1260, 14, 'blue', 'Magnetic whiteboard Celestial Blue frame', 'A');
      const wbSurf = new THREE.Mesh(new THREE.BoxGeometry(510, 670, 12), finishes.linen);
      wbSurf.position.set(1200, 1260, 23); groups.activity.add(wbSurf);
      register(wbSurf, 'A', 'Magnetic kids whiteboard panel (510 x 670)', [510, 670, 12], 'linen');
      // Arch-Top Matte Chalkboard (Flamingo Pink frame)
      const chOut = new THREE.Shape();
      chOut.moveTo(-260, -360); chOut.lineTo(260, -360); chOut.lineTo(260, 110); chOut.absarc(0, 110, 260, 0, Math.PI, false); chOut.closePath();
      const chFrm = new THREE.Mesh(new THREE.ExtrudeGeometry(chOut, {depth: 22, bevelEnabled: false, curveSegments: 24}), finishes.pink);
      chFrm.position.set(1820, 1260, 4); groups.activity.add(chFrm);
      const chIn = new THREE.Shape();
      chIn.moveTo(-225, -325); chIn.lineTo(225, -325); chIn.lineTo(225, 110); chIn.absarc(0, 110, 225, 0, Math.PI, false); chIn.closePath();
      const chalkMat = new THREE.MeshStandardMaterial({color: '#2b3336', roughness: 0.9});
      const chalkBoard = new THREE.Mesh(new THREE.ExtrudeGeometry(chIn, {depth: 12, bevelEnabled: false, curveSegments: 24}), chalkMat);
      chalkBoard.position.set(1820, 1260, 17); groups.activity.add(chalkBoard);
      register(chalkBoard, 'A', 'Kids matte black arch chalkboard (450 x 685)', [450, 685, 12], 'dark');
      // 4-Quadrant 3D LEGO Baseplate Panel (540 x 720, Pastel Studded Grid)
      box(groups.activity, 540, 720, 18, 2410, 1260, 12, 'oak', 'LEGO activity wall backing', 'A');
      const legoMats = [
        finishes.blue,
        finishes.pink,
        new THREE.MeshStandardMaterial({color: '#f3cf68', roughness: 0.35}),
        new THREE.MeshStandardMaterial({color: '#7ec49c', roughness: 0.35})
      ];
      const quadCoords = [[2285, 1425, 0], [2535, 1425, 1], [2285, 1095, 2], [2535, 1095, 3]];
      for (const [qx, qy, qi] of quadCoords) {
        const quadMesh = new THREE.Mesh(new THREE.BoxGeometry(245, 325, 12), legoMats[qi]);
        quadMesh.position.set(qx, qy, 23);
        groups.activity.add(quadMesh);
        for (let sx = -75; sx <= 75; sx += 50) {
          for (let sy = -110; sy <= 110; sy += 55) {
            const stud = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 10, 10), legoMats[qi]);
            stud.rotation.x = Math.PI / 2;
            stud.position.set(qx + sx, qy + sy, 32);
            groups.activity.add(stud);
          }
        }
      }
      const chair = new THREE.Group(); groups.study.add(chair); chair.position.set(studyWidth / 2, 0, 640);
      box(chair, 370, 65, 360, 0, 445, 0, 'pink'); box(chair, 370, 380, 45, 0, 680, 165, 'pink');
      for (const legX of [-145, 145]) for (const legZ of [-140, 140]) rod(chair, [legX, 0, legZ], [legX, 415, legZ], 15, 'dark');
      footprint(groups.study, 370, 390, 'Study chair parked', [studyWidth / 2 - 185, 460]);
      box(groups.study, 260, 12, 190, studyWidth / 2, 756, 160, 'dark');
      // Small pastel desk lamp on NE study desk
      rod(groups.study, [160, 750, 160], [160, 1020, 160], 8, 'brass');
      box(groups.study, 110, 65, 110, 160, 1040, 185, 'pink');
      box(groups.openings, 200, 110, 18, 2600, 1150, 3551, 'ivory', 'Study south-wall electrical switchboard', 'EL');
    }
    for (let boundary = 0; boundary < config.outline.length; boundary++) {
      const start = config.outline[boundary], end = config.outline[(boundary + 1) % config.outline.length];
      const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
      const ceiling = box(groups.ceiling, length, spec.ceilingDrop, 260, (start[0] + end[0]) / 2, spec.soffit + spec.ceilingDrop / 2, (start[1] + end[1]) / 2, 'dummy'); ceiling.rotation.y = -Math.atan2(end[1] - start[1], end[0] - start[0]);
    }
    if (roomNumber === 1) {
      const fcOut = new THREE.Shape();
      fcOut.moveTo(0, 0); fcOut.lineTo(3630, 0); fcOut.lineTo(3630, -3560); fcOut.lineTo(-160, -3560); fcOut.lineTo(-160, -2625); fcOut.lineTo(0, -2625); fcOut.closePath();
      const fcIn = new THREE.Path();
      fcIn.moveTo(760, -360); fcIn.lineTo(2870, -360); fcIn.quadraticCurveTo(3230, -360, 3230, -720);
      fcIn.lineTo(3230, -2840); fcIn.quadraticCurveTo(3230, -3200, 2870, -3200);
      fcIn.lineTo(760, -3200); fcIn.quadraticCurveTo(400, -3200, 400, -2840);
      fcIn.lineTo(400, -720); fcIn.quadraticCurveTo(400, -360, 760, -360);
      fcOut.holes.push(fcIn);
      const fcMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(fcOut, {depth: spec.ceilingDrop, bevelEnabled: false, curveSegments: 24}), finishes.dummy);
      fcMesh.rotation.x = -Math.PI / 2; fcMesh.position.y = spec.soffit;
      groups.ceiling.add(fcMesh);
    }
    for (const lightX of [config.width * .25, config.width * .75]) box(groups.ceiling, 180, 12, 180, lightX, spec.soffit - 6, 1800, 'glow');
    const ambient = new THREE.HemisphereLight('#f7faff', '#978d80', .7); scene.add(ambient);
    const sun = new THREE.DirectionalLight('#fff5e4', 2); sun.position.set(3000, 7000, 2000); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left: -6500, right: 6500, top: 6500, bottom: -6500, near: 100, far: 15000}); sun.shadow.bias = -.0002; scene.add(sun);
    const fill = new THREE.DirectionalLight('#ebf2fc', .38); fill.position.set(-3000, 4000, 5000); scene.add(fill);
    const planDimensions = new THREE.Group(), wardrobeDimensions = new THREE.Group(), bedDimensions = new THREE.Group(), seatDimensions = new THREE.Group();
    const planFixtures = new THREE.Group(); planDimensions.add(planFixtures);
    if (roomNumber === 2) label(planFixtures, 'TOILET / EXISTING', [4280, 20, 1900]);
    label(planFixtures, roomNumber === 1 ? 'WALL BED' : 'BED', localPoint(bed, [bedCenter, 3000, 1150]));
    label(planFixtures, roomNumber === 1 ? 'W1 / 2 DOORS' : 'W1-3', localPoint(wardrobe, [wardrobeWidth / 2, 3000, 305]));
    if (roomNumber === 1) label(planFixtures, 'SEAT', localPoint(seat, [seatWidth / 2, 3000, 250]));
    if (roomNumber === 1) label(planFixtures, 'NE STUDY', localPoint(groups.study, [437.5, 3000, 275]));
    if (roomNumber === 1) label(planFixtures, 'SE MIRROR', localPoint(dresser, [437.5, 3000, 200]));
    groups.dimensions.add(planDimensions, wardrobeDimensions, bedDimensions, seatDimensions);
    dimension(planDimensions, [0, 15, 0], [config.width, 15, 0], `${config.width} MAIN`, [0, 0, -280], 110);
    dimension(planDimensions, [roomNumber === 1 ? -160 : 0, 15, 3560], [config.entryWidth - (roomNumber === 1 ? 160 : 0), 15, 3560], `${config.entryWidth} LOWER`, [0, 0, 300], 110);
    dimension(planDimensions, [0, 15, 0], [0, 15, 3560], '3560', [-350, 0, 0], 100);
    if (roomNumber === 2) { dimension(planDimensions, [3300, 15, 2625], [5185, 15, 2625], '1885 RETURN', [0, 0, -200]); dimension(planDimensions, [5185, 15, 2625], [5185, 15, 3560], '935*', [230, 0, 0]); }
    positionGroup(wardrobeDimensions, config.wardrobe.position, config.wardrobe.rotation);
    dimension(wardrobeDimensions, [0, 0, 660], [wardrobeWidth, 0, 660], `${wardrobeWidth}`, [0, -180, 0]);
    dimension(wardrobeDimensions, [wardrobeWidth, 0, 660], [wardrobeWidth, spec.soffit, 660], `${spec.soffit}${roomNumber === 2 ? ' (120 FC)' : ''}`, [240, 0, 0]);
    dimension(wardrobeDimensions, [0, loftBottom, 650], [0, loftTop, 650], `${spec.loftClear} CLEAR`, [-260, 0, 0], 80);
    for (let bay = 0; bay < bayCount; bay++) label(wardrobeDimensions, `W${bay + 1}: ${bay === 1 ? 5 : 4}`, [(bay + .5) * wardrobeWidth / bayCount, 2850, 660], 80);
    positionGroup(bedDimensions, [config.bed.x, config.bed.z], config.bed.rotation);
    dimension(bedDimensions, [0, 20, bedLength], [bedWidth, 20, bedLength], `${bedWidth} FRAME`, [0, 0, 180]);
    dimension(bedDimensions, [0, 20, 0], [0, 20, bedLength], `${bedLength}`, [-220, 0, 0]);
    positionGroup(seatDimensions, config.seat.position, config.seat.rotation);
    dimension(seatDimensions, [0, 0, 530], [seatWidth, 0, 530], roomNumber === 1 ? `${seatWidth} SEAT` : `${seatWidth} WINDOW`, [0, -150, 0]);
    if (roomNumber === 1) dimension(seatDimensions, [seatWidth, 0, 0], [seatWidth, 450, 0], '450', [180, 0, 0]);
    const section = groups.section;
    box(section, 18, carcassHeight, 610, 9, carcassCenter, 305, 'ivory');
    for (const shelfY of [110.6, 957.4, 1170, 1390, 1610, loftBottom - 9, spec.soffit - 9]) box(section, 80, 18, 565, 58, shelfY, 290.5, 'ivory');
    for (let index = 0; index < 4; index++) { box(section, 100, 203.2, 18, 50, 223.2 + index * 207.2, 550, 'front'); box(section, 80, 152.2, 508, 50, 227.7 + index * 207.2, 287, 'ivory'); }
    rod(section, [60, roomNumber === 1 ? 2000 : 2210, 220], [60, roomNumber === 1 ? 2000 : 2210, 340], 12, 'metal');
    dimension(section, [100, 0, 0], [100, 0, 610], '610 DEPTH', [0, -200, 0]);
    dimension(section, [100, 0, 610], [100, spec.soffit, 610], `${spec.soffit}`, [0, 0, 240]);
    dimension(section, [100, 119.6, 610], [100, 948.4, 610], '4 x 8 IN', [0, 0, 550], 90);
    dimension(section, [100, loftBottom, 610], [100, loftTop, 610], `${spec.loftClear} CLEAR`, [0, 0, 550], 85);
    const states = Object.fromEntries(['dimensions', 'brand-labels', 'shell', 'wardrobe-doors', 'drawers', 'bed-storage', 'seat-storage', 'dresser-storage', 'entry-door', 'ceiling', 'pull-down', 'study-glass', 'loft-doors', 'used-clothes'].map(name => [name, document.getElementById(name).checked]));
    if (window.makeBrandLabel) {
      if (roomNumber === 1) {
        window.makeBrandLabel(THREE, groups.brandLabels, '#6e93b3', 'Merino 21082 Celestial Blue + 22134 Flamingo Pink', 'Green Gold BWP + HDHMR | 56156 TD Carnaby Wood Inner', [650, 2150, 2100], 110);
        window.makeBrandLabel(THREE, groups.brandLabels, '#c49e74', 'Merino 15506 FNW RH Oak + 27181 LV Chalk', 'Slim Bay Curve + Hettich Tandem | Kids Activity', [3150, 1750, 1750], 105);
      } else {
        window.makeBrandLabel(THREE, groups.brandLabels, '#d8cab8', 'Merino 21054 MR+ TM Light Beige + 22107 VL Buff', 'Action TESA HDHMR | 56156 TD Inner + Side Pocket', [1200, 2150, 620], 110);
        window.makeBrandLabel(THREE, groups.brandLabels, '#cbbba6', 'Merino 21054 Light Beige Arch + Oatmeal Linen', '1630 Storage Bed | Anchor Switch | Philips LED', [650, 1650, 1950], 105);
      }
    }
    let currentView = 'overview', span = 5200, tour = null, lastTime = performance.now();
    let componentCaption = '';
    const roomCenter = [config.width / 2, 1100, 1780];
    function localPoint(group, point) { scene.updateMatrixWorld(true); return group.localToWorld(new THREE.Vector3(...point)).toArray(); }
    function syncVisibility() {
      for (const [name, group] of Object.entries(groups)) group.visible = currentView !== 'component' && currentView !== 'section' && !['component', 'section'].includes(name);
      if (currentView === 'component') groups.component.visible = true;
      else if (currentView === 'section') groups.section.visible = true;
      else {
        groups.ceiling.visible = states.ceiling && !['plan', 'wardrobe', 'bed', 'window'].includes(currentView);
        groups.walls.visible = states.shell && ['overview', 'entry'].includes(currentView);
        groups.dimensions.visible = states.dimensions;
        groups.brandLabels.visible = states['brand-labels'];
        planDimensions.visible = currentView === 'plan';
        planFixtures.visible = currentView === 'plan';
        if (currentView === 'plan') groups.bridge.visible = false;
        wardrobeDimensions.visible = currentView === 'wardrobe'; bedDimensions.visible = currentView === 'bed'; seatDimensions.visible = currentView === 'window';
        if (currentView === 'wardrobe') for (const name of ['bed', 'bedside', 'headboard', 'seat', 'dresser', 'study', 'activity', 'bridge', 'openings']) groups[name].visible = false;
        if (currentView === 'side') for (const name of ['bed', 'bedside', 'headboard', 'seat', 'dresser', 'study', 'activity', 'bridge', 'openings']) groups[name].visible = false;
        if (currentView === 'bed') { for (const name of ['wardrobe', 'seat', 'dresser', 'study', 'activity', 'bridge', 'openings']) groups[name].visible = false; if (roomNumber === 1) groups.wardrobe.visible = true; }
        if (currentView === 'window') for (const name of ['wardrobe', 'bed', 'headboard', 'bedside', 'activity', 'openings']) groups[name].visible = false;
        if (currentView === 'window') groups.openings.visible = true;
        if (currentView === 'east_ac') { groups.openings.visible = true; }
      }
      for (const mesh of walls) { const direction = new THREE.Vector3().subVectors(activeCamera.position, controls.target); const toward = mesh.position.clone().sub(controls.target).dot(direction); mesh.visible = ['entry', 'east_ac'].includes(currentView) || toward < 0; }
    }
    function resize() {
      const width = viewport.clientWidth, height = viewport.clientHeight, aspect = width / height;
      renderer.setSize(width, height); perspective.aspect = aspect; perspective.updateProjectionMatrix();
      const vertical = Math.max(span, span / aspect);
      orthographic.left = -vertical * aspect / 2; orthographic.right = vertical * aspect / 2; orthographic.top = vertical / 2; orthographic.bottom = -vertical / 2; orthographic.updateProjectionMatrix();
    }
    function stopTour() { tour = null; document.getElementById('walk').setAttribute('aria-pressed', 'false'); }
    function setView(view) {
      stopTour(); currentView = view;
      document.getElementById('view').value = view;
      const ortho = ['plan', 'wardrobe', 'bed', 'window', 'section'].includes(view);
      activeCamera = ortho ? orthographic : perspective;
      controls.dispose(); controls = new OrbitControls(activeCamera, renderer.domElement); controls.enableDamping = true; controls.enableRotate = !ortho; controls.addEventListener('start', stopTour);
      activeCamera.up.set(0, 1, 0); span = 5200;
      let position = config.overview, target = roomCenter;
      if (view === 'entry') { position = config.entryCamera; target = config.entryTarget; }
      if (view === 'plan') { position = [config.entryWidth / 2, 10000, 1780]; target = [config.entryWidth / 2, 0, 1780]; activeCamera.up.set(0, 0, -1); span = roomNumber === 2 ? 6350 : 4650; }
      if (view === 'wardrobe') { position = localPoint(wardrobe, [wardrobeWidth / 2, 1400, 6500]); target = localPoint(wardrobe, [wardrobeWidth / 2, 1400, 300]); span = 4100; }
      if (view === 'side') { position = localPoint(wardrobe, [-2500, 2100, 2100]); target = localPoint(wardrobe, [350, 1450, 300]); }
      if (view === 'bed') { const center = bedCenter + (roomNumber === 1 ? 430 : 0); position = localPoint(bed, [center, 1350, 6000]); target = localPoint(bed, [center, 1300, 400]); span = 3700; }
      if (view === 'window') { position = localPoint(seat, [seatWidth / 2, 1400, 6000]); target = localPoint(seat, [seatWidth / 2, 1400, 200]); span = 4150; }
      if (view === 'east_ac') { position = [650, 1520, 2150]; target = [3300, 1850, 2200]; }
      if (view === 'section') { position = [6500, 1350, 500]; target = [0, 1350, 500]; span = 3600; }
      if (view === 'component') { position = [1900, 1500, 2300]; target = [0, 0, 0]; }
      activeCamera.position.set(...position); controls.target.set(...target); activeCamera.lookAt(...target); controls.update(); resize(); syncVisibility();
      const caption = view === 'component' ? componentCaption : `${config.name.toUpperCase()} / ${view.toUpperCase()} / PROPOSED DIMENSIONS`;
      document.getElementById('view-caption').textContent = caption;
      document.getElementById('view-status').textContent = document.getElementById('view').selectedOptions[0].text;
      render();
    }
    function applyStates() {
      for (const name of Object.keys(states)) document.getElementById(name).checked = states[name];
      if (states.drawers) {
        states['wardrobe-doors'] = document.getElementById('wardrobe-doors').checked = true;
        states['pull-down'] = document.getElementById('pull-down').checked = false;
      }
      syncVisibility();
    }
    function pose(factor = 1) {
      if(window.roomEditor?.locked)return;
      const blend = (value, target) => THREE.MathUtils.lerp(value, target, factor);
      for (const door of wardrobeDoors) door.pivot.rotation.y = blend(door.pivot.rotation.y, states['wardrobe-doors'] ? door.angle : 0);
      for (const drawerPart of drawers) drawerPart.group.position.z = blend(drawerPart.group.position.z, states.drawers ? drawerPart.travel : 0);
      for (const drawerPart of seatDrawers) drawerPart.group.position.z = blend(drawerPart.group.position.z, states['seat-storage'] ? drawerPart.travel : 0);
      for (const door of loftDoors) door.pivot.rotation.y = blend(door.pivot.rotation.y, states['loft-doors'] ? door.angle : 0);
      for (const door of studyDoors) door.pivot.rotation.y = blend(door.pivot.rotation.y, states['study-glass'] ? door.angle : 0);
      if (usedClothesPivot) usedClothesPivot.rotation.y = blend(usedClothesPivot.rotation.y, states['used-clothes'] ? -Math.PI / 2 : 0);
      if (pullDownPivot) {
        pullDownPivot.rotation.x = blend(pullDownPivot.rotation.x, states['pull-down'] ? Math.PI * .72 : 0);
        pullDownClothes.position.set(0, 420 * Math.cos(pullDownPivot.rotation.x) - 420, 420 * Math.sin(pullDownPivot.rotation.x));
      }
      mirrorPivot.rotation.y = blend(mirrorPivot.rotation.y, states['dresser-storage'] ? Math.PI * (roomNumber === 1 ? -.48 : -.52) : 0);
      if (roomNumber === 1) wallBedFold.rotation.x = blend(wallBedFold.rotation.x, states['bed-storage'] ? -Math.PI / 2 : 0);
      else bedLift.rotation.x = blend(bedLift.rotation.x, states['bed-storage'] ? -Math.PI / 6 : 0);
      doorPivot.rotation.y = blend(doorPivot.rotation.y, -(states['entry-door'] ? config.entrance.open : config.entrance.closed));
    }
    function disposeInspection() {
      const textures = new Set(), geometry = new Set(), materials = new Set();
      groups.component.traverse(object => { if (object.userData.sourceClone) return; if (object.geometry) geometry.add(object.geometry); if (object.material) { for (const entry of Array.isArray(object.material) ? object.material : [object.material]) { materials.add(entry); if (entry.map) textures.add(entry.map); } } });
      groups.component.clear(); for (const resource of [...textures, ...geometry, ...materials]) resource.dispose();
    }
    function inspectComponent(id) {
      const record = records.find(entry => entry.id === id) || records[0];
      disposeInspection(); const clone = record.object.clone(true);
      clone.traverse(object => { object.userData.sourceClone = true; });
      clone.position.set(0, 0, 0); clone.rotation.set(0, 0, 0); groups.component.add(clone);
      clone.updateMatrixWorld(true); const bounds = new THREE.Box3().setFromObject(clone); clone.position.sub(bounds.getCenter(new THREE.Vector3()));
      const half = record.dims.map(value => value / 2);
      dimension(groups.component, [-half[0], -half[1], half[2]], [half[0], -half[1], half[2]], `W ${pretty(record.dims[0])}`, [0, -100, 100], 65);
      dimension(groups.component, [half[0], -half[1], half[2]], [half[0], half[1], half[2]], `H ${pretty(record.dims[1])}`, [140, 0, 100], 65);
      dimension(groups.component, [-half[0], -half[1], -half[2]], [-half[0], -half[1], half[2]], `D ${pretty(record.dims[2])}`, [-130, -100, 0], 65);
      componentCaption = `${record.id} / ${record.name} / ${record.dims.map(pretty).join(' x ')} mm / MODEL ONLY`;
      document.getElementById('part-select').value = record.id; document.getElementById('part-size').textContent = componentCaption;
      setView('component');
      const distance = Math.max(...record.dims, 550) * 2.4;
      activeCamera.position.set(distance, distance * .8, distance * 1.3); controls.target.set(0, 0, 0); activeCamera.lookAt(0, 0, 0); controls.update(); render();
    }
    const select = document.getElementById('part-select');
    select.innerHTML = records.map(record => `<option value="${record.id}">${record.id} / ${record.name} / ${record.dims.map(pretty).join(' x ')}</option>`).join('');
    document.getElementById('part-rows').innerHTML = records.map(record => `<tr><td>${record.id} / ${record.name}</td><td>${record.type} / 1</td><td>${record.dims.map(pretty).join(' x ')}</td><td>${record.finish} / HOLD</td></tr>`).join('');
    function saveBlob(blob, filename) { const url = URL.createObjectURL(blob), anchor = document.createElement('a'); anchor.href = url; anchor.download = filename; anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
    document.getElementById('parts-csv').addEventListener('click', () => {
      const rows = [['Room', 'Revision', 'ID', 'Name', 'Type', 'Qty', 'Model W mm', 'Model H mm', 'Model D mm', 'Finish', 'Cutting release'], ...records.map(record => [config.name, '03', record.id, record.name, record.type, 1, ...record.dims.map(value => value.toFixed(1)), record.finish, 'HOLD - model only; joints, edging, pressing and drilling unapproved'])];
      saveBlob(new Blob([rows.map(row => row.map(value => '"' + String(value).replaceAll('"', '""') + '"').join(',')).join('\r\n')], {type: 'text/csv;charset=utf-8'}), `bedroom-${roomNumber}-r03-model-NOT-FOR-CUTTING.csv`);
    });
    document.getElementById('inspect-part').addEventListener('click', () => inspectComponent(select.value));
    select.addEventListener('change', () => { const record = records.find(entry => entry.id === select.value); document.getElementById('part-size').textContent = `${record.id} / ${record.name} / ${record.dims.map(pretty).join(' x ')} mm`; });
    document.getElementById('view').addEventListener('change', event => { if (event.target.value === 'component') inspectComponent(select.value); else setView(event.target.value); });
    for (const name of Object.keys(states)) document.getElementById(name).addEventListener('change', event => {
      stopTour(); states[name] = event.target.checked;
      if (name === 'wardrobe-doors' && !states[name]) { states.drawers = false; states['pull-down'] = false; }
      if (name === 'pull-down' && states[name]) { states.drawers = false; states['wardrobe-doors'] = true; }
      if (name === 'used-clothes' && states[name]) { states.drawers = false; states['wardrobe-doors'] = false; }
      if (['drawers', 'wardrobe-doors'].includes(name) && states[name]) states['used-clothes'] = false;
      if (roomNumber === 1 && name === 'bed-storage' && !states[name]) states.drawers = false;
      applyStates(); pose(); render();
    });
    document.getElementById('reset').addEventListener('click', () => { for (const name of Object.keys(states)) states[name] = ['dimensions', 'brand-labels', 'entry-door'].includes(name); applyStates(); pose(); setView('overview'); });
    document.getElementById('png').addEventListener('click', () => { render(); renderer.domElement.toBlob(blob => { if (blob) saveBlob(blob, `bedroom-${roomNumber}-${currentView}-r03.png`); }, 'image/png'); });
    document.getElementById('print').addEventListener('click', () => { render(); window.print(); });
    const tourStops = roomNumber === 1 ? [[350, 1650, 3200], [900, 1650, 2800], [2750, 1650, 2750], [2850, 1650, 1600]] : [[4700, 1650, 3100], [3100, 1650, 3100], [2920, 1650, 2630], [2670, 1650, 1500], [2670, 1650, 750]];
    document.getElementById('walk').addEventListener('click', () => {
      if (tour) { stopTour(); return; }
      for (const name of ['drawers', 'wardrobe-doors', 'bed-storage', 'seat-storage', 'dresser-storage', 'pull-down', 'study-glass', 'loft-doors', 'used-clothes']) states[name] = false;
      states['entry-door'] = true; applyStates(); pose(); setView('entry');
      tour = {started: performance.now()}; document.getElementById('walk').setAttribute('aria-pressed', 'true');
    });
    controls.addEventListener('start', stopTour);
    function inside(pointX, pointZ) {
      const epsilon = .5;
      if (roomNumber === 1) return pointX >= (pointZ > 2625 ? -160 : 0) - epsilon && pointX <= 3630 + epsilon && pointZ >= -epsilon && pointZ <= 3560 + epsilon;
      return pointX >= -epsilon && pointX <= (pointZ >= 2625 ? 5185 : 3300) + epsilon && pointZ >= -epsilon && pointZ <= 3560 + epsilon;
    }
    function distanceToBounds(pointX, pointZ, bounds) { return Math.hypot(Math.max(bounds.minX - pointX, 0, pointX - bounds.maxX), Math.max(bounds.minZ - pointZ, 0, pointZ - bounds.maxZ)); }
    const checks = {room: config.name, drawers: drawers.length, doors: wardrobeDoors.length, lofts: loftShelves.length, records: records.length};
    checks.drawerFronts = drawers.every(part => Math.abs(part.frontHeight - spec.drawerFront) < .01 && Math.abs(part.width - (roomNumber === 1 ? 876 : clearBay - 40)) < .01);
    checks.equalLofts = loftShelves.every(shelf => Math.abs(loftTop - (shelf.position.y + 9) - spec.loftClear) < .01);
    checks.furnitureInside = furnitureBounds.every(bounds => [[bounds.minX, bounds.minZ], [bounds.maxX, bounds.minZ], [bounds.maxX, bounds.maxZ], [bounds.minX, bounds.maxZ]].every(([coordX, coordZ]) => inside(coordX, coordZ)));
    checks.closedFurnitureSeparated = furnitureBounds.every((bounds, index) => furnitureBounds.slice(index + 1).every(other => (bounds.name === 'Study desk' && other.name === 'Study chair parked') || Math.min(bounds.maxX, other.maxX) - Math.max(bounds.minX, other.minX) < 1 || Math.min(bounds.maxZ, other.maxZ) - Math.max(bounds.minZ, other.minZ) < 1));
    checks.entrySwing = furnitureBounds.every(bounds => distanceToBounds(...config.entrance.hinge, bounds) > config.entrance.width);
    checks.walkthrough = tourStops.every((point, index) => {
      const next = tourStops[index + 1] || point;
      return Array.from({length: 41}, (_, step) => { const coordX = point[0] + (next[0] - point[0]) * step / 40, coordZ = point[2] + (next[2] - point[2]) * step / 40; return [[-150, -150], [150, -150], [-150, 150], [150, 150]].every(([offsetX, offsetZ]) => inside(coordX + offsetX, coordZ + offsetZ)) && furnitureBounds.every(bounds => distanceToBounds(coordX, coordZ, bounds) >= 150); }).every(Boolean);
    });
    checks.uniqueIds = new Set(records.map(record => record.id)).size === records.length;
    checks.wardrobeDoorSweep = wardrobeDoors.every(door => {
      let clear = true;
      for (let step = 0; step <= 24; step++) {
        door.pivot.rotation.y = door.angle * step / 24; scene.updateMatrixWorld(true);
        const bounds = new THREE.Box3().setFromObject(door.pivot);
        clear = clear && [[bounds.min.x, bounds.min.z], [bounds.max.x, bounds.max.z]].every(([coordX, coordZ]) => inside(coordX, coordZ));
        for (const obstacle of [groups.seat, groups.dresser, groups.bed, groups.headboard]) clear = clear && !bounds.intersectsBox(new THREE.Box3().setFromObject(obstacle));
      }
      door.pivot.rotation.y = 0; return clear;
    });
    scene.updateMatrixWorld(true);
    checks.wallBedEnvelope = true;
    checks.hiddenMirrorSweep = true;
    if (roomNumber === 1) {
      for (let step = 0; step <= 24; step++) {
        mirrorPivot.rotation.y = -Math.PI * .48 * step / 24; scene.updateMatrixWorld(true);
        const mirrorBounds = new THREE.Box3().setFromObject(mirrorPivot);
        checks.hiddenMirrorSweep = checks.hiddenMirrorSweep && [[mirrorBounds.min.x, mirrorBounds.min.z], [mirrorBounds.max.x, mirrorBounds.max.z]].every(([coordX, coordZ]) => inside(coordX, coordZ));
        for (const obstacle of [groups.bed, groups.seat, groups.study]) checks.hiddenMirrorSweep = checks.hiddenMirrorSweep && !mirrorBounds.intersectsBox(new THREE.Box3().setFromObject(obstacle));
      }
      mirrorPivot.rotation.y = 0;
      wallBedFold.rotation.x = -Math.PI / 2; scene.updateMatrixWorld(true);
      const folded = new THREE.Box3().setFromObject(wallBedFold);
      checks.wallBedEnvelope = folded.max.y < loftBottom - 18 && folded.min.y >= 0 && [[folded.min.x, folded.min.z], [folded.max.x, folded.max.z]].every(([coordX, coordZ]) => inside(coordX, coordZ));
      wallBedFold.rotation.x = 0; scene.updateMatrixWorld(true);
    }
    checks.requestedLayout = roomNumber === 1 ? Math.abs(clearBay - 844) < .01 && config.bed.rotation === config.wardrobe.rotation && config.study.position[1] === 0 && config.dresser.position[1] === 2550 && hiddenMirror.position.z < 0 && studyDoors.length === 0 && loftDoors.length === 11 && !!rectBayLoft && !!murphyLoftShelf : groups.seat.children.length === 0 && groups.bridge.children.length === 0 && groups.dresser.children.length === 0 && wardrobeWidth === 2220 && !!usedClothesPivot && config.wardrobe.rotation === Math.PI && config.bed.rotation === Math.PI / 2;
    checks.usedClothesSweep = true;
    if (usedClothesPivot) {
      for (let step = 0; step <= 24; step++) {
        usedClothesPivot.rotation.y = -Math.PI / 2 * step / 24; scene.updateMatrixWorld(true);
        const bounds = new THREE.Box3().setFromObject(usedClothesPivot);
        checks.usedClothesSweep = checks.usedClothesSweep && [[bounds.min.x, bounds.min.z], [bounds.max.x, bounds.max.z]].every(([coordX, coordZ]) => inside(coordX, coordZ));
        for (const obstacle of [groups.bed, groups.headboard, groups.bedside, ...groups.openings.children]) checks.usedClothesSweep = checks.usedClothesSweep && !bounds.intersectsBox(new THREE.Box3().setFromObject(obstacle));
      }
      usedClothesPivot.rotation.y = 0; scene.updateMatrixWorld(true);
    }
    checks.fullHeight = spec.height === 2810 && records.filter(record => ['Base / roof panel', 'Wall-bed cabinet roof', 'Window bridge roof'].includes(record.name) && record.object.position.y > 2000).every(record => Math.abs(new THREE.Box3().setFromObject(record.object).max.y - spec.soffit) < .01);
    checks.pass = checks.drawers === (roomNumber === 1 ? 2 : 13) && checks.doors === bayCount * 2 && checks.lofts === (roomNumber === 1 ? 1 : bayCount) && ['drawerFronts', 'equalLofts', 'furnitureInside', 'closedFurnitureSeparated', 'entrySwing', 'walkthrough', 'uniqueIds', 'wardrobeDoorSweep', 'wallBedEnvelope', 'hiddenMirrorSweep', 'requestedLayout', 'usedClothesSweep', 'fullHeight'].every(key => checks[key]);
    document.getElementById('checks').textContent = checks.pass ? `STATIC FIT PASS / ${checks.doors} wardrobe doors, ${checks.drawers} drawers. Requested layout, furniture bounds and sampled entry / wardrobe sweeps pass. Hardware approval required.` : 'CHECK FAILED / ' + Object.entries(checks).filter(([key, value]) => key !== 'pass' && value === false).map(([key]) => key).join(', ');
    function render() {
      syncVisibility();
      scene.traverse(object => {
        if (!object.userData.dimensionLabel) return;
        const position = object.getWorldPosition(new THREE.Vector3());
        const visibleHeight = activeCamera.isOrthographicCamera ? (activeCamera.top - activeCamera.bottom) / activeCamera.zoom : 2 * position.distanceTo(activeCamera.position) * Math.tan(THREE.MathUtils.degToRad(activeCamera.fov / 2));
        const labelHeight = 32 * visibleHeight / viewport.clientHeight;
        object.scale.set(labelHeight * 8, labelHeight, 1);
      });
      renderer.render(scene, activeCamera);
    }
    function pixelCheck() {
      render(); const context = renderer.getContext(), pixels = new Uint8Array(4), colors = new Set();
      for (let row = 1; row < 24; row++) for (let column = 1; column < 32; column++) { context.readPixels(Math.floor(context.drawingBufferWidth * column / 32), Math.floor(context.drawingBufferHeight * row / 24), 1, 1, context.RGBA, context.UNSIGNED_BYTE, pixels); colors.add(`${pixels[0]},${pixels[1]},${pixels[2]}`); }
      document.getElementById('render-status').textContent = `${colors.size > 5 ? '3D rendered' : 'RENDER CHECK NEEDED'} / ${viewport.clientWidth} x ${viewport.clientHeight} / ${colors.size} sampled colours`;
      return colors.size;
    }
    new ResizeObserver(() => { resize(); render(); }).observe(viewport);
    const query = new URLSearchParams(location.search);
    if (query.get('doors') === 'open') states['wardrobe-doors'] = true;
    if (query.get('drawers') === 'open') states.drawers = true;
    if (query.get('bed') === 'open') states['bed-storage'] = true;
    if (query.get('seat') === 'open') states['seat-storage'] = true;
    if (query.get('mirror') === 'open') states['dresser-storage'] = true;
    if (query.get('glass') === 'open') states['study-glass'] = true;
    if (query.get('lofts') === 'open') states['loft-doors'] = true;
    if (query.get('side') === 'open' && roomNumber === 2) { states['used-clothes'] = true; states.drawers = false; states['wardrobe-doors'] = false; }
    if (query.get('rail') === 'down' && roomNumber === 1) { states['pull-down'] = true; states.drawers = false; states['wardrobe-doors'] = true; }
    if (query.get('shell') === 'full') states.shell = true;
    applyStates(); pose();
    const requestedView = query.get('view') || 'overview';
    if (requestedView === 'component') inspectComponent(query.get('part'));
    else setView([...document.getElementById('view').options].some(option => option.value === requestedView) ? requestedView : 'overview');
    loading.hidden = true; pixelCheck();
    await window.installModelEditor({THREE,scene,renderer,roots:Object.fromEntries(Object.entries(groups).filter(([name])=>!['dimensions','section','component'].includes(name))),records,getCamera:()=>activeCamera,getControls:()=>controls,prepare:()=>{stopTour();if(currentView==='component')setView('overview');}});
    renderer.setAnimationLoop(time => {
      const delta = Math.min((time - lastTime) / 1000, .1); lastTime = time;
      if (tour) {
        const progress = (time - tour.started) / 5000, index = Math.floor(progress);
        if (index >= tourStops.length - 1) stopTour();
        else { const position = new THREE.Vector3(...tourStops[index]).lerp(new THREE.Vector3(...tourStops[index + 1]), progress - index); activeCamera.position.copy(position); controls.target.set(config.width / 2, 1200, 1750); }
      }
      pose(1 - Math.exp(-delta * 9)); controls.update(); render();
    });
    installInteriorPanorama({THREE,scene,renderer,getCamera:()=>activeCamera,overlays:[groups.dimensions,groups.section],viewpoint:()=>({position:tourStops[0],target:[config.width*.5,1450,1400]})});
    if (window.installRoomRenders && roomRenders.length) {
      window.installRoomRenders(roomRenders, `${config.name} (${roomNumber === 1 ? 'Kids Room' : 'Parent Room'}) — Real Colored Renders`);
    }
    window.bedroomModel = {config, spec, checks, records, furnitureBounds, states, groups, renderer, scene, setView, inspectComponent, pixelCheck, tourStops};
  } catch (error) {
    loading.hidden = false; loading.textContent = `3D could not load: ${error.message}. Internet access and WebGL are required.`;
    document.getElementById('checks').textContent = 'MODEL NOT VALIDATED';
    console.error(error);
  }
})();